// Lullock boot and the one loop: input every frame, the puzzle advances
// in fixed 1/60 s steps, the renderer paints what is there. Screens:
// title, play, breathing. ?shot=start|play|dim|breath stages a scene
// instead of running the loop, paints it twice and sets __shotReady.
import { PETALS, SHOT_SEED, STEP } from './config.js';
import { createPuzzle, stepPuzzle } from './puzzle.js';
import { createBreath, stepBreath } from './breathing.js';
import { createRenderer, drawBreath, drawPlay, drawTitle } from './render.js';
import { createAudio, bell, setProgress, startAudio } from './audio.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : SHOT_SEED;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const puzzle = createPuzzle();
const breath = createBreath();
const audio = createAudio();
const renderer = createRenderer(canvas);

function runShot(name) {
  const scene = stageShot(name, puzzle, breath);
  let painted = 0;
  function paint() {
    if (scene.screen === 'title') drawTitle(renderer, scene.puzzle);
    else if (scene.screen === 'play') drawPlay(renderer, scene.puzzle, seed);
    else drawBreath(renderer, scene.breath);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = 'title';
  let last = performance.now();
  let accumulator = 0;
  let lastSettled = 0;
  function announce(message) { status.textContent = message; }
  function startGame() {
    screen = 'play'; announce('Bermain. Seret cincinnya, pelan-pelan.');
  }
  createInput(canvas, puzzle, () => startAudio(audio), () => { if (screen === 'title') startGame(); });
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, 0.25); last = now;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      if (screen === 'play') {
        stepPuzzle(puzzle, STEP);
        if (puzzle.settled > lastSettled) { bell(audio, puzzle.settled); lastSettled = puzzle.settled; }
        setProgress(audio, puzzle.settled, PETALS);
        if (puzzle.done) { screen = 'breath'; announce('Semua kelopak pulang. Saatnya bernapas.'); }
      } else if (screen === 'breath') stepBreath(breath, STEP);
    }
    if (screen === 'title') drawTitle(renderer, puzzle);
    else if (screen === 'play') drawPlay(renderer, puzzle, seed);
    else drawBreath(renderer, breath);
  }
  announce('Lullock. Satu puzzle pelan sebelum tidur. Klik untuk mulai meredup.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot); else runGame();

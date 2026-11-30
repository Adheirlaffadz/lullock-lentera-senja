// Lullock screenshot scenes: ?shot=start|play|dim|breath with &seed=N
// stages that scene deterministically and sets window.__shotReady.
// start: dusk title, petals scattered. play: half the petals home, sky
// darker. dim: almost all home, very dark. breath: the breathing screen.
import { createPuzzle } from './puzzle.js';
import { createBreath, stepBreath } from './breathing.js';

export function stageShot(name, puzzle, breath) {
  if (name === 'start') return { screen: 'title', puzzle, breath };
  if (name === 'play') {
    for (let i = 0; i < 4; i++) { puzzle.petals[i].home = true; puzzle.settled = 4; }
    return { screen: 'play', puzzle, breath };
  }
  if (name === 'dim') {
    for (let i = 0; i < 7; i++) { puzzle.petals[i].home = true; puzzle.settled = 7; }
    return { screen: 'play', puzzle, breath };
  }
  if (name === 'breath') {
    for (const petal of puzzle.petals) petal.home = true;
    puzzle.settled = 8; puzzle.done = true;
    stepBreath(breath, 2); // mid-inhale, circle half grown
    return { screen: 'breath', puzzle, breath };
  }
  return { screen: 'title', puzzle: createPuzzle(), breath: createBreath() };
}

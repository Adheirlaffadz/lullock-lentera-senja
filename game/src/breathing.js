// Lullock breathing cue: one slow breath in, a short hold, a long breath
// out, repeated three times. The circle grows as you breathe in and
// shrinks as you breathe out; nothing else moves.
import { BREATH } from './config.js';

export function createBreath() {
  return { elapsed: 0, cycle: 0, finished: false };
}

export function stepBreath(b, dt) {
  if (b.finished) return;
  b.elapsed += dt;
  const total = BREATH.inhale + BREATH.hold + BREATH.exhale;
  if (b.elapsed >= total) {
    b.elapsed -= total; b.cycle += 1;
    if (b.cycle >= BREATH.cycles) b.finished = true;
  }
}

export function breathPhase(b) {
  const t = b.elapsed;
  if (t < BREATH.inhale) return { label: 'Tarik napas…', size: 0.45 + 0.55 * (t / BREATH.inhale) };
  if (t < BREATH.inhale + BREATH.hold) return { label: 'Tahan…', size: 1 };
  const out = t - BREATH.inhale - BREATH.hold;
  return { label: 'Hembuskan…', size: 1 - 0.55 * (out / BREATH.exhale) };
}

export function breathText(b) {
  if (b.finished) return 'Selamat tidur.';
  return breathPhase(b).label;
}

// Lullock puzzle state: one ring, eight light petals, eight star slots.
// There is no score, no timer and no fail state. A petal is "home" when
// the ring has been turned until it rests on its slot; home petals stay
// home and the sky darkens one gentle step for each of them.
import { DIM, PETALS, RING } from './config.js';

function slotAngle(i) { return (i / PETALS) * Math.PI * 2 - Math.PI / 2; }
function wrap(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function createPuzzle() {
  // Petals start scattered: each one a fixed offset away from its slot,
  // so every petal needs a slow turn to come home.
  const offsets = [1.9, -1.4, 2.6, -2.2, 1.1, -0.9, 2.9, -1.8];
  return {
    angle: 0, velocity: 0, dragging: false,
    petals: offsets.map((off, i) => ({ slot: slotAngle(i), offset: off, home: false, glow: 0 })),
    settled: 0, done: false,
  };
}

export function turnRing(p, delta) {
  p.velocity += delta;
  const cap = RING.maxSpeed * (1 / 60);
  if (p.velocity > cap) p.velocity = cap;
  if (p.velocity < -cap) p.velocity = -cap;
}

export function stepPuzzle(p, dt) {
  if (p.done) return;
  if (!p.dragging) p.velocity *= Math.pow(RING.drag, dt * 60);
  p.angle = wrap(p.angle + p.velocity * dt * 60);
  let changed = false;
  for (const petal of p.petals) {
    if (petal.home) { petal.glow = Math.min(1, petal.glow + dt * 0.5); continue; }
    const diff = wrap(petal.slot - wrap(p.angle + petal.offset));
    if (Math.abs(diff) < RING.snapWindow) {
      petal.offset = wrap(petal.offset + diff * RING.snapEase);
      if (Math.abs(diff) < 0.02) { petal.home = true; p.settled += 1; changed = true; }
    }
  }
  if (p.settled >= PETALS) p.done = true;
  return changed;
}

export function dimLevel(p) { return Math.min(1, p.settled * DIM.perPetal + (p.done ? 0.28 : 0)); }
export function petalAngle(petal, ringAngle) { return wrap(ringAngle + petal.offset); }
export { slotAngle, wrap };

// Lullock input: drag the ring with the mouse, or nudge it with the
// left / right arrows. No fast action exists: every drag is clamped to
// the ring's slow maximum speed by the puzzle itself.
import { turnRing } from './puzzle.js';

export function createInput(canvas, puzzle, onFirstTouch, onConfirm) {
  let lastX = 0;
  function angleOf(e) {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (1280 / rect.width) - 640;
    const y = (e.clientY - rect.top) * (720 / rect.height) - 360;
    return Math.atan2(y, x);
  }
  canvas.addEventListener('pointerdown', (e) => {
    onFirstTouch(); puzzle.dragging = true; lastX = angleOf(e); canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!puzzle.dragging) return;
    const a = angleOf(e);
    let d = a - lastX;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    lastX = a; turnRing(puzzle, d * 0.12);
  });
  canvas.addEventListener('pointerup', () => { puzzle.dragging = false; });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { onFirstTouch(); turnRing(puzzle, -0.03); }
    if (e.key === 'ArrowRight') { onFirstTouch(); turnRing(puzzle, 0.03); }
    if (e.key === ' ' || e.key === 'Enter') { onFirstTouch(); onConfirm(); }
    if (e.key === 'm' || e.key === 'M') onFirstTouch();
  });
  return {};
}

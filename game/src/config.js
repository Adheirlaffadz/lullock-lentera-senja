// Lullock — Lentera Senja: every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it
// to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const RING = {
  cx: 640, cy: 360, radius: 190,
  maxSpeed: 0.55, // radians per second, deliberately slow
  drag: 0.92, // per-step velocity retention while coasting
  snapWindow: 0.16, // radians: a petal this close eases home
  snapEase: 0.08,
};
export const PETALS = 8;
export const DIM = { perPetal: 0.09 }; // sky darkens this much per settled petal
export const BREATH = {
  inhale: 4, hold: 2, exhale: 6, cycles: 3,
};
export const AUDIO = { startVolume: 0.22, endVolume: 0.04 };
export const PALETTE = {
  duskTop: '#7a6aa8', duskBottom: '#e8b48a',
  nightTop: '#0d1230', nightBottom: '#1c2450',
  gold: '#f2c94c', warmText: '#fdf3d8', mutedText: '#c9c2e8',
  petal: '#ffd98a', star: '#fff6d8', ring: '#e8d9b0',
};
export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const SHOT_SEED = 7;

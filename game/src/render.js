// Lullock renderer: one canvas, dusk-to-night sky, the moon ring, the
// light petals, slowly appearing stars, then the breathing screen.
// Everything is drawn big and simple so it stays readable when a
// screenshot is shrunk to a contact sheet. No flashes, no sudden moves.
import { FIELD, FONT, PALETTE, RING } from './config.js';
import { dimLevel, petalAngle } from './puzzle.js';
import { breathPhase } from './breathing.js';

function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
  const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
  const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
  return `rgb(${r},${g},${bl})`;
}

export function createRenderer(canvas) {
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

function drawSky(r, dim, seed) {
  const { ctx } = r;
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  grad.addColorStop(0, mix(PALETTE.duskTop, PALETTE.nightTop, dim));
  grad.addColorStop(1, mix(PALETTE.duskBottom, PALETTE.nightBottom, dim));
  ctx.fillStyle = grad; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Stars fade in slowly as the sky darkens, never popping.
  let s = seed;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 90; i++) {
    const x = rnd() * FIELD.width, y = rnd() * 420, size = 0.8 + rnd() * 1.8;
    ctx.globalAlpha = Math.max(0, dim - 0.15) * (0.4 + rnd() * 0.6);
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath(); ctx.arc(x, y, size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawRing(r, p, dim) {
  const { ctx } = r;
  ctx.save();
  ctx.translate(RING.cx, RING.cy);
  ctx.strokeStyle = PALETTE.ring; ctx.globalAlpha = 0.9 - dim * 0.25; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(0, 0, RING.radius, 0, Math.PI * 2); ctx.stroke();
  // The moon lantern in the middle, dimming as petals come home.
  const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 130);
  glow.addColorStop(0, `rgba(255, 220, 140, ${0.95 - dim * 0.55})`);
  glow.addColorStop(1, 'rgba(255, 220, 140, 0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 130, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = mix('#ffe9a8', '#8a7fb0', dim);
  ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.fill();
  for (const petal of p.petals) {
    const a = petalAngle(petal, p.angle);
    const x = Math.cos(a) * RING.radius, y = Math.sin(a) * RING.radius;
    ctx.fillStyle = petal.home ? PALETTE.gold : PALETTE.petal;
    ctx.globalAlpha = petal.home ? 0.95 : 0.75;
    ctx.beginPath(); ctx.arc(x, y, petal.home ? 17 : 14, 0, Math.PI * 2); ctx.fill();
    // Its star slot, a small quiet outline.
    const sa = petal.slot;
    ctx.globalAlpha = 0.5; ctx.strokeStyle = PALETTE.star; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(Math.cos(sa) * (RING.radius + 42), Math.sin(sa) * (RING.radius + 42), 8, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore(); ctx.globalAlpha = 1;
}

function drawText(r, lines) {
  const { ctx } = r;
  ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.warmText;
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 12;
  lines.forEach(([size, text, y]) => {
    ctx.font = `${size}px ${FONT}`; ctx.fillText(text, FIELD.width / 2, y);
  });
  ctx.shadowBlur = 0;
}

export function drawTitle(r, p) {
  const { ctx } = r;
  drawSky(r, 0, 7);
  ctx.save(); ctx.translate(RING.cx, RING.cy); ctx.scale(0.92, 0.92); ctx.translate(-RING.cx, -RING.cy);
  drawRing(r, p, 0); ctx.restore();
  drawText(r, [[64, 'Lullock', 96], [26, 'satu puzzle pelan sebelum tidur', 138]]);
  drawText(r, [[22, 'Seret cincinnya, pelan-pelan — atau pakai panah kiri / kanan', 668]]);
}

export function drawPlay(r, p, seed) {
  const dim = dimLevel(p);
  drawSky(r, dim, seed);
  drawRing(r, p, dim);
  const left = p.petals.length - p.settled;
  drawText(r, [[24, left === 0 ? 'Semua kelopak sudah pulang.' : `${left} kelopak lagi, pelan-pelan.`, 96]]);
  drawText(r, [[18, 'Tanpa skor. Tanpa timer. Hanya meredup.', 668]]);
}

export function drawBreath(r, b) {
  const { ctx } = r;
  drawSky(r, 1, 11);
  const ph = breathPhase(b);
  const radius = 90 + 110 * ph.size;
  ctx.fillStyle = 'rgba(242, 201, 76, 0.16)';
  ctx.beginPath(); ctx.arc(FIELD.width / 2, 330, radius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(FIELD.width / 2, 330, radius, 0, Math.PI * 2); ctx.stroke();
  if (b.finished) {
    drawText(r, [[44, 'Selamat tidur.', 340], [22, 'Main lagi — tombol di bawah, sangat redup.', 668]]);
  } else {
    drawText(r, [[40, ph.label, 340], [22, `Napas ${Math.min(b.cycle + 1, 3)} dari 3`, 400]]);
  }
}

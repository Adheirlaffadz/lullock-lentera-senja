// Lullock sound, synthesised only: a soft two-oscillator pad, a low hum,
// and one gentle bell when a petal comes home. No audio files anywhere.
// The master volume fades smoothly from loud-ish to almost silent as
// petals settle. Audio starts only after the first interaction.
import { AUDIO } from './config.js';

export function createAudio() {
  return { ctx: null, master: null, pad: null, started: false, muted: false };
}

function ensure(a) {
  if (a.ctx) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  a.ctx = new Ctx();
  a.master = a.ctx.createGain();
  a.master.gain.value = AUDIO.startVolume;
  a.master.connect(a.ctx.destination);
  const osc1 = a.ctx.createOscillator(); osc1.type = 'sine'; osc1.frequency.value = 220;
  const osc2 = a.ctx.createOscillator(); osc2.type = 'sine'; osc2.frequency.value = 330;
  const hum = a.ctx.createOscillator(); hum.type = 'sine'; hum.frequency.value = 110;
  const padGain = a.ctx.createGain(); padGain.gain.value = 0.5;
  const humGain = a.ctx.createGain(); humGain.gain.value = 0.25;
  osc1.connect(padGain); osc2.connect(padGain); hum.connect(humGain);
  padGain.connect(a.master); humGain.connect(a.master);
  osc1.start(); osc2.start(); hum.start();
  a.started = true;
}

export function startAudio(a) { ensure(a); if (a.ctx && a.ctx.state === 'suspended') a.ctx.resume(); }
export function setProgress(a, settled, total) {
  if (!a.master || !a.ctx) return;
  const target = AUDIO.startVolume - (AUDIO.startVolume - AUDIO.endVolume) * (settled / total);
  a.master.gain.setTargetAtTime(a.muted ? 0 : target, a.ctx.currentTime, 1.2);
}
export function bell(a, settled) {
  if (!a.ctx || !a.master) return;
  const osc = a.ctx.createOscillator(); osc.type = 'sine';
  osc.frequency.value = 660 - settled * 40; // lower and softer as the night deepens
  const g = a.ctx.createGain();
  g.gain.setValueAtTime(0.0001, a.ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.18 - settled * 0.015, a.ctx.currentTime + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, a.ctx.currentTime + 2.5);
  osc.connect(g); g.connect(a.master); osc.start(); osc.stop(a.ctx.currentTime + 2.6);
}
export function toggleMute(a) { a.muted = !a.muted; setProgress(a, 0, 8); return a.muted; }

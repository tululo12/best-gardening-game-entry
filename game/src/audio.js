// Tiny WebAudio synth: soft plucks for planting, water noise, coin chimes.
// No audio files — every sound is generated, so the game stays offline.

let ctx = null;

function ensureCtx() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensureCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export function playPlant() { tone(330, 0.12, 'sine', 0.12, 520); }
export function playWater() { tone(700, 0.25, 'triangle', 0.06, 240); }
export function playHarvest() { tone(523, 0.1, 'sine', 0.1); setTimeout(() => tone(784, 0.14, 'sine', 0.1), 70); }
export function playCoin() { tone(988, 0.08, 'square', 0.05); setTimeout(() => tone(1319, 0.16, 'square', 0.05), 60); }
export function playDay() { tone(392, 0.3, 'sine', 0.08, 587); }
export function playError() { tone(160, 0.15, 'sawtooth', 0.05, 120); }

// VERDANT VALE — boot, fixed-step loop and screen composition.
// Screenshot mode (?shot=cover|grow|market|festival&seed=1) stages a
// deterministic garden and holds it still for the camera.

import { newGame } from './state.js';
import { handleClick, handleHover, handleKey } from './input.js';
import { drawBackdrop, drawBeds, drawPopups } from './render.js';
import { drawBanner, drawCoverTitle, drawFestival, drawSidePanel, drawToolbar, drawTopHud } from './hud.js';
import { applyShotPreset } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot');

let state = newGame(seed);
state.showCover = true;
if (shot) {
  state.time = 2.5;
  applyShotPreset(state, shot);
}

function startSeason() {
  state = newGame(seed + Math.floor(Math.random() * 100000));
  state.showCover = false;
}

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = toGameCoords(event);
  handleHover(state, p.x, p.y);
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toGameCoords(event);
  if (state.showCover) { state.showCover = false; return; }
  if (state.phase === 'festival') { startSeason(); return; }
  handleClick(state, p.x, p.y);
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  if (state.showCover) { state.showCover = false; return; }
  if (state.phase === 'festival') {
    if (event.key === 'Enter') startSeason();
    return;
  }
  handleKey(state, event.key);
});

function draw() {
  drawBackdrop(ctx, state);
  drawBeds(ctx, state);
  drawTopHud(ctx, state);
  drawSidePanel(ctx, state);
  drawToolbar(ctx, state);
  drawPopups(ctx, state);
  drawBanner(ctx, state);
  if (state.showCover && state.phase === 'play') drawCoverTitle(ctx, state);
  if (state.phase === 'festival') drawFestival(ctx, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) state.time += dt;
  draw();
  requestAnimationFrame(frame);
}

draw();
requestAnimationFrame(frame);

// Exposed for the local playtest harness (read-only inspection).
window.__verdant = { get state() { return state; } };

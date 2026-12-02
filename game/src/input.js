// Mouse and keyboard input: click a bed to use the held tool, click the
// toolbar or market rows to switch tools, buy seeds and sell the basket.

import { buySeed, endDay, feedBed, harvestBed, plantCrop, sellBasket, waterBed } from './sim.js';
import { playCoin, playDay, playError, playHarvest, playPlant, playWater } from './audio.js';

export const LAYOUT = {
  bedX: 36, bedY: 174, bedW: 176, bedH: 120, gapX: 16, gapY: 14,
  panelX: 812, panelW: 432,
  toolbarY: 606,
};

export function bedRect(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  return {
    x: LAYOUT.bedX + col * (LAYOUT.bedW + LAYOUT.gapX),
    y: LAYOUT.bedY + row * (LAYOUT.bedH + LAYOUT.gapY),
    w: LAYOUT.bedW,
    h: LAYOUT.bedH,
  };
}

export function toolRect(i) {
  return { x: 36 + i * 150, y: LAYOUT.toolbarY, w: 138, h: 76 };
}

export function endDayRect() {
  return { x: 640, y: LAYOUT.toolbarY, w: 150, h: 76 };
}

export function marketRowRect(i) {
  return { x: LAYOUT.panelX + 16, y: 386 + i * 48, w: LAYOUT.panelW - 32, h: 42 };
}

function inside(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function flash(state, text) {
  state.banner = text;
  state.bannerUntil = state.time + 1.8;
}

function addPopup(state, x, y, text, color) {
  state.popups.push({ x, y, text, color, born: state.time });
}

export function applyBedAction(state, bedIndex) {
  const r = bedRect(bedIndex);
  const cx = r.x + r.w / 2;
  // reward popups rise from low on the soil, clear of the stage pill
  const cy = r.y + 104;
  if (state.tool === 'plant') {
    const err = plantCrop(state, bedIndex);
    if (err) { flash(state, err); playError(); } else { playPlant(); addPopup(state, cx, cy, 'PLANTED', '#b7f0a0'); }
  } else if (state.tool === 'water') {
    const err = waterBed(state, bedIndex);
    if (err) { flash(state, err); playError(); } else { playWater(); addPopup(state, cx, cy, '+WATER', '#9fd8ff'); }
  } else if (state.tool === 'feed') {
    const err = feedBed(state, bedIndex);
    if (err) { flash(state, err); playError(); } else { playPlant(); addPopup(state, cx, cy, 'FED +30%', '#ffe08a'); }
  } else if (state.tool === 'harvest') {
    const res = harvestBed(state, bedIndex);
    if (res && res.includes('+')) { playHarvest(); addPopup(state, cx, cy, res.toUpperCase(), '#ffd166'); }
    else { flash(state, res || 'Nothing to harvest'); playError(); }
  }
}

export function handleClick(state, px, py) {
  if (state.phase !== 'play') return;
  const tools = ['plant', 'water', 'feed', 'harvest'];
  for (let i = 0; i < tools.length; i++) {
    if (inside(px, py, toolRect(i))) { state.tool = tools[i]; return; }
  }
  if (inside(px, py, endDayRect())) {
    endDay(state);
    playDay();
    flash(state, state.phase === 'festival' ? 'FESTIVAL DAY!' : `Day ${state.day} — ${state.weather.toUpperCase()}`);
    return;
  }
  const order = ['radish', 'sunflower', 'tomato', 'pumpkin'];
  for (let i = 0; i < order.length; i++) {
    const r = marketRowRect(i);
    if (inside(px, py, r)) {
      const buyZone = px < r.x + r.w / 2;
      if (buyZone) {
        const err = buySeed(state, order[i]);
        if (err) { flash(state, err); playError(); } else { playCoin(); state.selectedCrop = order[i]; state.tool = 'plant'; }
      } else {
        const gain = sellBasket(state, order[i]);
        if (typeof gain === 'number') { playCoin(); addPopup(state, r.x + r.w - 60, r.y, `+${gain}c`, '#ffd166'); }
        else { flash(state, gain); playError(); }
      }
      return;
    }
  }
  for (let i = 0; i < state.beds.length; i++) {
    if (inside(px, py, bedRect(i))) { applyBedAction(state, i); return; }
  }
}

export function handleHover(state, px, py) {
  state.hoverBed = -1;
  for (let i = 0; i < state.beds.length; i++) {
    if (inside(px, py, bedRect(i))) { state.hoverBed = i; return; }
  }
}

export function handleKey(state, key) {
  if (key === '1') state.tool = 'plant';
  else if (key === '2') state.tool = 'water';
  else if (key === '3') state.tool = 'feed';
  else if (key === '4') state.tool = 'harvest';
  else if (key === ' ' || key === 'Enter') {
    endDay(state);
    playDay();
    flash(state, state.phase === 'festival' ? 'FESTIVAL DAY!' : `Day ${state.day}`);
  } else if (key === 'q') state.selectedCrop = 'radish';
  else if (key === 'w') state.selectedCrop = 'sunflower';
  else if (key === 'e') state.selectedCrop = 'tomato';
  else if (key === 'r') state.selectedCrop = 'pumpkin';
}

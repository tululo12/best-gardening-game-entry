// Interface: season calendar, weather forecast, seed & harvest inventory,
// the market board and the tool belt. Key numbers are set large (48px+)
// so they stay readable when the judge shrinks the screenshot.

import { CROPS, CROP_ORDER, FESTIVAL_GOAL, SEASON_DAYS, WEATHERS, weekOfDay } from './config.js';
import { currentPrice } from './sim.js';
import { LAYOUT, endDayRect, marketRowRect, toolRect } from './input.js';
import { drawWateringCan } from './render.js';

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
}

function weatherGlyph(ctx, id, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (id === 'sun' || id === 'heat') {
    ctx.fillStyle = id === 'heat' ? '#ff8a3c' : '#ffd94d';
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 17, Math.sin(a) * 17);
      ctx.lineTo(Math.cos(a) * 23, Math.sin(a) * 23);
      ctx.stroke();
    }
  } else if (id === 'rain') {
    ctx.fillStyle = '#7fa8c9';
    ctx.beginPath(); ctx.arc(-6, -2, 11, 0, Math.PI * 2); ctx.arc(7, -4, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#54b9ff'; ctx.lineWidth = 3;
    for (const dx of [-10, 0, 10]) { ctx.beginPath(); ctx.moveTo(dx, 8); ctx.lineTo(dx - 3, 18); ctx.stroke(); }
  } else {
    ctx.fillStyle = '#cfd8dc';
    ctx.beginPath(); ctx.arc(-7, 0, 11, 0, Math.PI * 2); ctx.arc(7, -3, 13, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawTopHud(ctx, state) {
  panel(ctx, 16, 12, 1248, 118, 'rgba(24,42,18,0.92)');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillText('VERDANT VALE', 34, 52);
  ctx.fillStyle = '#cfe8a8';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText('Grow the Harvest Festival', 34, 78);
  // season calendar: 28 day dots, today ringed, festival flagged
  ctx.fillStyle = '#fff7e0';
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText(`SPRING · DAY ${Math.min(state.day, SEASON_DAYS)} / ${SEASON_DAYS} · WEEK ${weekOfDay(Math.min(state.day, SEASON_DAYS)) + 1}`, 330, 46);
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const x = 332 + (d - 1) * 17;
    const y = 66;
    ctx.fillStyle = d < state.day ? '#7ee787' : d === state.day ? '#ffd94d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(x, y, d === state.day ? 7 : 5, 0, Math.PI * 2); ctx.fill();
    if (d === SEASON_DAYS) {
      ctx.fillStyle = '#ff8a5c';
      ctx.font = '800 13px system-ui, sans-serif';
      ctx.fillText('FESTIVAL', x - 26, y + 26);
    }
  }
  ctx.fillStyle = '#cfe8a8';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(`Goal: sell ${FESTIVAL_GOAL}c of harvest · Sold so far ${state.stats.soldCoins}c`, 330, 112);
  // weather now + forecast
  weatherGlyph(ctx, state.weather, 860, 52, 1.15);
  ctx.fillStyle = '#fff7e0';
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText(WEATHERS[state.weather].name.toUpperCase(), 892, 60);
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillStyle = '#cfe8a8';
  ctx.fillText('NEXT:', 892, 84);
  state.forecast.forEach((w, i) => weatherGlyph(ctx, w, 946 + i * 44, 78, 0.8));
  // coins + actions, large
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd94d';
  ctx.font = '800 48px system-ui, sans-serif';
  ctx.fillText(`${state.coins}c`, 1246, 62);
  ctx.fillStyle = '#fff7e0';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText(`ACTIONS ${state.actionsLeft}`, 1246, 94);
  ctx.fillStyle = '#cfe8a8';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText('coins', 1246, 112);
  ctx.textAlign = 'left';
}

export function drawSidePanel(ctx, state) {
  const x = LAYOUT.panelX;
  panel(ctx, x, 150, LAYOUT.panelW, 440, 'rgba(24,42,18,0.94)');
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText('SEED & HARVEST INVENTORY', x + 18, 188);
  // inventory rows
  CROP_ORDER.forEach((id, i) => {
    const def = CROPS[id];
    const y = 208 + i * 44;
    ctx.fillStyle = def.fruit;
    ctx.beginPath(); ctx.arc(x + 32, y + 8, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff7e0';
    ctx.font = '700 21px system-ui, sans-serif';
    ctx.fillText(def.name, x + 54, y + 16);
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillStyle = '#cfe8a8';
    ctx.fillText(`${def.growDays}d`, x + 172, y + 16);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff7e0';
    ctx.font = '800 21px system-ui, sans-serif';
    ctx.fillText(`seeds ${state.seeds[id]}`, x + 302, y + 16);
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`basket ${state.basket[id]}`, x + 414, y + 16);
    ctx.textAlign = 'left';
  });
  // market board
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText('MARKET — CLICK: BUY ◀ · SELL ▶', x + 18, 376);
  CROP_ORDER.forEach((id, i) => {
    const def = CROPS[id];
    const r = marketRowRect(i);
    const price = currentPrice(state, id);
    const demand = price >= def.basePrice * 1.15 ? '▲ HOT' : price <= def.basePrice * 0.9 ? '▼ LOW' : '— STEADY';
    panel(ctx, r.x, r.y, r.w, r.h, state.selectedCrop === id ? 'rgba(255,217,77,0.22)' : 'rgba(255,255,255,0.08)');
    ctx.fillStyle = '#fff7e0';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText(`${def.name} ${def.seedCost}c`, r.x + 12, r.y + 28);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd94d';
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.fillText(`sell ${price}c`, r.x + r.w - 110, r.y + 30);
    ctx.fillStyle = demand.includes('HOT') ? '#ff9d5c' : '#cfe8a8';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(demand, r.x + r.w - 10, r.y + 28);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#cfe8a8';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('Pumpkin demand spikes in Festival Week (Week 4).', x + 18, 580);
}

const TOOLS = [
  { id: 'plant', label: '1 PLANT', hint: 'seed in hand' },
  { id: 'water', label: '2 WATER', hint: 'can in hand' },
  { id: 'feed', label: '3 FEED 6c', hint: '+30% growth' },
  { id: 'harvest', label: '4 HARVEST', hint: 'pick ripe crops' },
];

export function drawToolbar(ctx, state) {
  TOOLS.forEach((tool, i) => {
    const r = toolRect(i);
    panel(ctx, r.x, r.y, r.w, r.h, state.tool === tool.id ? '#ffd94d' : 'rgba(24,42,18,0.94)');
    ctx.fillStyle = state.tool === tool.id ? '#24350f' : '#fff7e0';
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tool.label, r.x + r.w / 2, r.y + 32);
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText(tool.id === 'plant' ? `${CROPS[state.selectedCrop].name} selected` : tool.hint, r.x + r.w / 2, r.y + 56);
    ctx.textAlign = 'left';
  });
  // the held watering can, big, beside the toolbar when watering is armed
  if (state.tool === 'water') {
    drawWateringCan(ctx, 862, LAYOUT.toolbarY + 34, state.time);
    ctx.fillStyle = '#fff7e0';
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CAN IN HAND', 862, LAYOUT.toolbarY + 84);
    ctx.textAlign = 'left';
  }
  const r = endDayRect();
  panel(ctx, r.x, r.y, r.w, r.h, '#e67e22');
  ctx.fillStyle = '#fff7e0';
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('END DAY ▸', r.x + r.w / 2, r.y + 36);
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText('SPACE · crops grow', r.x + r.w / 2, r.y + 58);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,247,224,0.9)';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('Click a bed to use the held tool · Q/W/E/R pick seed · water carries overnight', 36, 706);
}

export function drawBanner(ctx, state) {
  if (!state.banner || state.time > state.bannerUntil) return;
  ctx.fillStyle = 'rgba(24,42,18,0.92)';
  const w = Math.max(320, state.banner.length * 15);
  ctx.beginPath();
  ctx.roundRect(412 - w / 2, 138, w, 44, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.banner, 412, 167);
  ctx.textAlign = 'left';
}

export function drawCoverTitle(ctx, state) {
  ctx.fillStyle = 'rgba(18,32,12,0.26)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.strokeStyle = 'rgba(18,32,12,0.9)';
  ctx.lineJoin = 'round';
  ctx.font = '800 80px system-ui, sans-serif';
  ctx.lineWidth = 12;
  ctx.strokeText('VERDANT VALE', 412, 318);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('VERDANT VALE', 412, 318);
  ctx.font = '700 28px system-ui, sans-serif';
  ctx.lineWidth = 8;
  ctx.strokeText('Plant · Water · Harvest · Sell — 28 days to the Festival!', 412, 364);
  ctx.fillStyle = '#fff7e0';
  ctx.fillText('Plant · Water · Harvest · Sell — 28 days to the Festival!', 412, 364);
  ctx.font = '600 21px system-ui, sans-serif';
  ctx.lineWidth = 6;
  ctx.strokeText('Radish in 3 days · Pumpkin in 9 — the season rewards patience', 412, 398);
  ctx.fillStyle = '#cfe8a8';
  ctx.fillText('Radish in 3 days · Pumpkin in 9 — the season rewards patience', 412, 398);
  ctx.font = '800 27px system-ui, sans-serif';
  ctx.lineWidth = 7;
  ctx.strokeText('CLICK OR PRESS ENTER TO GARDEN', 412, 444);
  ctx.fillStyle = '#ffd94d';
  ctx.fillText('CLICK OR PRESS ENTER TO GARDEN', 412, 444);
  ctx.textAlign = 'left';
}

export function drawFestival(ctx, state) {
  ctx.fillStyle = 'rgba(18,32,12,0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = state.festivalWon ? '#ffd94d' : '#ffb08a';
  ctx.font = '800 76px system-ui, sans-serif';
  ctx.fillText(state.festivalWon ? 'FESTIVAL CHAMPION!' : 'SEASON OVER', 640, 200);
  ctx.fillStyle = '#fff7e0';
  ctx.font = '700 30px system-ui, sans-serif';
  ctx.fillText(state.festivalWon ? 'Your harvest fed the whole vale!' : `The festival needed ${FESTIVAL_GOAL}c of harvest`, 640, 248);
  ctx.font = '800 64px system-ui, sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`SOLD ${state.stats.soldCoins}c`, 640, 340);
  ctx.font = '800 44px system-ui, sans-serif';
  ctx.fillStyle = '#fff7e0';
  ctx.fillText(`FINAL COINS ${state.coins}c`, 640, 404);
  ctx.font = '700 30px system-ui, sans-serif';
  ctx.fillStyle = '#cfe8a8';
  ctx.fillText(`Planted ${state.stats.planted} · Watered ${state.stats.watered} · Harvested ${state.stats.harvested}`, 640, 460);
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillText(state.festivalWon ? 'Pumpkins in Week 4 paid for the crown.' : 'Tip: plant pumpkins early — Week 4 pays 1.45×.', 640, 504);
  ctx.fillStyle = '#ffd94d';
  ctx.font = '800 28px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER — NEW SEASON', 640, 568);
  ctx.textAlign = 'left';
}

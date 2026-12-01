// Garden rendering: raised beds, procedural plants at every growth stage,
// the watering can in hand, and weather you can see. Beds are the hero —
// the interface stays at the edges so the crops fill the frame.

import { CROPS } from './config.js';
import { growthStage } from './state.js';
import { bedRect } from './input.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackdrop(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, 150);
  if (state.weather === 'rain') { sky.addColorStop(0, '#5b7a99'); sky.addColorStop(1, '#8fae8f'); }
  else if (state.weather === 'heat') { sky.addColorStop(0, '#f2a541'); sky.addColorStop(1, '#d9c27a'); }
  else if (state.weather === 'cloud') { sky.addColorStop(0, '#9db8c9'); sky.addColorStop(1, '#b9cfa4'); }
  else { sky.addColorStop(0, '#7ec8e3'); sky.addColorStop(1, '#cfe8a8'); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 150);
  const grass = ctx.createLinearGradient(0, 150, 0, 720);
  grass.addColorStop(0, '#5da24a');
  grass.addColorStop(1, '#3d7a33');
  ctx.fillStyle = grass;
  ctx.fillRect(0, 150, 1280, 570);
  // sun or rain streaks
  if (state.weather === 'sun' || state.weather === 'heat') {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(1180, 62, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,217,77,0.35)';
    ctx.beginPath(); ctx.arc(1180, 62, 52, 0, Math.PI * 2); ctx.fill();
  }
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(210,235,255,0.75)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 46; i++) {
      const x = ((i * 173 + Math.floor(state.time * 260)) % 1280);
      const y = ((i * 97 + Math.floor(state.time * 420)) % 700);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 22); ctx.stroke();
    }
  }
  // fence line behind the beds
  ctx.fillStyle = '#8a623d';
  for (let x = 20; x < 790; x += 46) ctx.fillRect(x, 128, 12, 34);
  ctx.fillRect(14, 138, 786, 8);
}

function drawLeaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, bed, cx, baseY, t) {
  const def = CROPS[bed.crop];
  const stage = growthStage(bed, def);
  const sway = Math.sin(t * 1.6 + bed.wobble) * 2;
  const dry = bed.wilted ? '#9a8f5a' : def.leaf;
  if (stage === 'seed') {
    ctx.fillStyle = '#d9c27a';
    for (const dx of [-16, 0, 16]) { ctx.beginPath(); ctx.arc(cx + dx, baseY - 4, 4, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#6b4a2b';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SEEDS', cx, baseY + 16);
    return;
  }
  if (stage === 'sprout') {
    ctx.strokeStyle = dry; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.quadraticCurveTo(cx + sway, baseY - 14, cx + sway, baseY - 24); ctx.stroke();
    drawLeaf(ctx, cx + sway, baseY - 24, 16, -0.5, dry);
    drawLeaf(ctx, cx + sway, baseY - 24, 16, Math.PI + 0.5, dry);
    return;
  }
  if (bed.crop === 'radish') {
    // Radish stays low: a leafy rosette with the red bulb at the soil line.
    for (let i = 0; i < 4; i++) {
      drawLeaf(ctx, cx + sway * 0.4, baseY - 8, 24, -0.9 + i * 0.55, dry);
    }
    if (stage === 'mature' || stage === 'ripe') {
      ctx.fillStyle = def.fruit;
      ctx.beginPath(); ctx.ellipse(cx, baseY - 5, 13, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff1f2';
      ctx.beginPath();
      ctx.moveTo(cx - 4, baseY + 3); ctx.lineTo(cx + 4, baseY + 3); ctx.lineTo(cx, baseY + 11);
      ctx.closePath(); ctx.fill();
    }
    return;
  }
  const h = stage === 'young' ? 34 : stage === 'mature' ? 52 : 60;
  ctx.strokeStyle = dry; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.quadraticCurveTo(cx + sway, baseY - h * 0.6, cx + sway * 1.4, baseY - h); ctx.stroke();
  const leaves = stage === 'young' ? 3 : 5;
  for (let i = 0; i < leaves; i++) {
    const ly = baseY - 10 - i * (h / (leaves + 1));
    drawLeaf(ctx, cx + sway * 0.6, ly, 20 + (i % 2) * 6, i % 2 ? 0.4 : Math.PI - 0.4, dry);
  }
  if (stage === 'mature' || stage === 'ripe') {
    if (bed.crop === 'sunflower') {
      const hx = cx + sway * 1.4, hy = baseY - h - 8;
      ctx.fillStyle = def.fruit;
      for (let p = 0; p < 10; p++) {
        const a = (p / 10) * Math.PI * 2;
        ctx.beginPath(); ctx.ellipse(hx + Math.cos(a) * 13, hy + Math.sin(a) * 13, 8, 5, a, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#6b4a2b';
      ctx.beginPath(); ctx.arc(hx, hy, 9, 0, Math.PI * 2); ctx.fill();
    } else if (bed.crop === 'pumpkin') {
      ctx.fillStyle = def.fruit;
      ctx.beginPath(); ctx.ellipse(cx + 16, baseY - 8, 17, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b85c14'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx + 16, baseY - 8, 9, 12, 0, 0, Math.PI * 2); ctx.stroke();
      if (stage === 'ripe') { ctx.beginPath(); ctx.ellipse(cx - 14, baseY - 6, 12, 9, 0, 0, Math.PI * 2); ctx.fillStyle = def.fruit; ctx.fill(); }
    } else if (bed.crop === 'tomato') {
      ctx.fillStyle = def.fruit;
      const spots = stage === 'ripe' ? [[-12, -34], [10, -44], [2, -22]] : [[-10, -30], [8, -38]];
      for (const [dx, dy] of spots) { ctx.beginPath(); ctx.arc(cx + dx + sway, baseY + dy, 8, 0, Math.PI * 2); ctx.fill(); }
    }
  }
}

export function drawWateringCan(ctx, x, y, t) {
  // A hand holding a blue watering can, pouring droplets onto the bed.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.32 + Math.sin(t * 3) * 0.04);
  // arm + hand
  ctx.fillStyle = '#e8b08a';
  ctx.fillRect(34, -52, 16, 44);
  ctx.beginPath(); ctx.arc(42, -6, 11, 0, Math.PI * 2); ctx.fill();
  // can body
  ctx.fillStyle = '#2f7fc4';
  roundRect(ctx, -26, -14, 58, 40, 8); ctx.fill();
  ctx.fillStyle = '#256aa6';
  ctx.fillRect(-26, 12, 58, 6);
  // handle
  ctx.strokeStyle = '#256aa6'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(8, -14, 16, Math.PI, 0); ctx.stroke();
  // spout + rose
  ctx.strokeStyle = '#2f7fc4'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-24, 4); ctx.lineTo(-52, -10); ctx.stroke();
  ctx.fillStyle = '#256aa6';
  ctx.beginPath(); ctx.ellipse(-56, -12, 10, 6, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // droplets
  ctx.fillStyle = 'rgba(140,210,255,0.9)';
  for (let i = 0; i < 12; i++) {
    const dx = x - 62 + ((i * 13) % 34);
    const dy = y - 6 + ((i * 29 + Math.floor(t * 160)) % 52);
    ctx.beginPath(); ctx.arc(dx, dy, 3, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawBeds(ctx, state) {
  for (const bed of state.beds) {
    const r = bedRect(bed.index);
    // wooden planter
    ctx.fillStyle = '#7a5230';
    roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10); ctx.fill();
    ctx.fillStyle = '#96683f';
    roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, 12, 6); ctx.fill();
    // soil shade follows moisture: dark when wet, pale when dry
    const m = bed.moisture;
    ctx.fillStyle = m > 60 ? '#4a3220' : m > 30 ? '#6b4a2b' : '#9a7a52';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
    for (let gy = r.y + 26; gy < r.y + r.h - 10; gy += 24) {
      ctx.beginPath(); ctx.moveTo(r.x + 10, gy); ctx.lineTo(r.x + r.w - 10, gy); ctx.stroke();
    }
    if (state.hoverBed === bed.index && state.phase === 'play') {
      ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 4;
      roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10); ctx.stroke();
    }
    const cx = r.x + r.w / 2;
    const baseY = r.y + r.h - 34;
    if (bed.crop) {
      drawPlant(ctx, bed, cx - 30, baseY, state.time);
      drawPlant(ctx, bed, cx + 32, baseY + 6, state.time + 0.7);
      const def = CROPS[bed.crop];
      ctx.fillStyle = '#fff7e0';
      ctx.font = '700 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      const stage = growthStage(bed, def);
      ctx.fillText(`${def.name} · ${stage.toUpperCase()}`, cx - 8, r.y + 22);
      if (stage === 'ripe') {
        ctx.fillStyle = '#ffd94d';
        ctx.font = '800 16px system-ui, sans-serif';
        ctx.fillText('READY!', cx - 8, r.y + r.h - 30);
      }
      // growth progress bar
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      roundRect(ctx, r.x + 14, r.y + r.h - 22, r.w - 28, 9, 4); ctx.fill();
      ctx.fillStyle = stage === 'ripe' ? '#ffd94d' : '#7ee787';
      roundRect(ctx, r.x + 14, r.y + r.h - 22, (r.w - 28) * Math.min(1, bed.age / def.growDays), 9, 4); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,247,224,0.85)';
      ctx.font = '700 16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('EMPTY — PLANT!', cx - 8, r.y + r.h / 2 + 6);
    }
    // moisture meter
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, r.x + r.w - 30, r.y + 10, 16, 52, 5); ctx.fill();
    ctx.fillStyle = m > 30 ? '#54b9ff' : '#ff8a5c';
    const mh = 48 * (m / 100);
    roundRect(ctx, r.x + r.w - 28, r.y + 12 + (48 - mh), 12, mh, 4); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('H2O', r.x + r.w - 22, r.y + 74);
    if (bed.fertilized) {
      ctx.fillStyle = '#ffe08a';
      ctx.font = '800 13px system-ui, sans-serif';
      ctx.fillText('FED', r.x + 24, r.y + 44);
    }
    if (bed.wilted) {
      ctx.fillStyle = '#ff8a5c';
      ctx.font = '800 14px system-ui, sans-serif';
      ctx.fillText('THIRSTY!', r.x + 46, r.y + 62);
    }
  }
  if (state.wateringBed >= 0 && state.time < state.waterUntil) {
    const r = bedRect(state.wateringBed);
    drawWateringCan(ctx, r.x + r.w / 2 + 44, r.y + 46, state.time);
  }
}

export function drawPopups(ctx, state) {
  ctx.textAlign = 'center';
  for (const p of state.popups) {
    const age = state.time - p.born;
    if (age > 1.4) continue;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.4);
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y - age * 34);
  }
  ctx.globalAlpha = 1;
  state.popups = state.popups.filter((p) => state.time - p.born <= 1.4);
}

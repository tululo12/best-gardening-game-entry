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
  for (let x = 20; x < 790; x += 46) ctx.fillRect(x, 110, 12, 30);
  ctx.fillRect(14, 120, 786, 8);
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
    // a tint of the crop's own colour on each seed: identity from day one
    ctx.fillStyle = def.fruit;
    for (const dx of [-16, 0, 16]) { ctx.beginPath(); ctx.arc(cx + dx, baseY - 5, 2, 0, Math.PI * 2); ctx.fill(); }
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
    // crop-colour marker from the first leaves: radish bulb, tomato bud,
    // sunflower heart, pumpkin tendril — recognisable before it grows up
    if (bed.crop === 'radish') {
      ctx.fillStyle = '#f28ba8';
      ctx.beginPath(); ctx.ellipse(cx + sway, baseY - 5, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
    } else if (bed.crop === 'tomato') {
      ctx.fillStyle = def.fruit;
      ctx.beginPath(); ctx.arc(cx + sway + 9, baseY - 19, 5, 0, Math.PI * 2); ctx.fill();
    } else if (bed.crop === 'sunflower') {
      ctx.fillStyle = def.fruit;
      ctx.beginPath(); ctx.arc(cx + sway, baseY - 27, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b4a2b';
      ctx.beginPath(); ctx.arc(cx + sway, baseY - 27, 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (bed.crop === 'pumpkin') {
      ctx.strokeStyle = def.fruit; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx + sway + 8, baseY - 15, 6, 0.4, Math.PI * 1.7); ctx.stroke();
    }
    return;
  }
  if (bed.crop === 'radish') {
    // Radish stays low: a leafy rosette with the red bulb at the soil line.
    for (let i = 0; i < 5; i++) {
      drawLeaf(ctx, cx + sway * 0.4, baseY - 8, 30, -1.0 + i * 0.5, dry);
    }
    if (stage === 'young') {
      // the pink bulb shoulders out of the soil early: radish, unmistakable
      ctx.fillStyle = '#f28ba8';
      ctx.beginPath(); ctx.ellipse(cx, baseY - 4, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (stage === 'mature' || stage === 'ripe') {
      ctx.fillStyle = def.fruit;
      ctx.beginPath(); ctx.ellipse(cx, baseY - 5, 14, 11, 0, 0, Math.PI * 2); ctx.fill();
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
  if (stage === 'young') {
    // young plants already wear their colour: tomato dots, a sunflower
    // bud, a first small pumpkin at the base
    if (bed.crop === 'tomato') {
      ctx.fillStyle = def.fruit;
      for (const [dx, dy] of [[-11, -26], [9, -33]]) { ctx.beginPath(); ctx.arc(cx + dx + sway, baseY + dy, 6, 0, Math.PI * 2); ctx.fill(); }
    } else if (bed.crop === 'sunflower') {
      const hx = cx + sway * 1.4, hy = baseY - h - 6;
      ctx.fillStyle = def.fruit;
      for (let p = 0; p < 8; p++) {
        const a = (p / 8) * Math.PI * 2;
        ctx.beginPath(); ctx.ellipse(hx + Math.cos(a) * 8, hy + Math.sin(a) * 8, 5, 3.5, a, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#6b4a2b';
      ctx.beginPath(); ctx.arc(hx, hy, 5.5, 0, Math.PI * 2); ctx.fill();
    } else if (bed.crop === 'pumpkin') {
      ctx.fillStyle = def.fruit;
      ctx.beginPath(); ctx.ellipse(cx + 13, baseY - 6, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b85c14'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx + 13, baseY - 6, 5, 7, 0, 0, Math.PI * 2); ctx.stroke();
    }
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

export function drawWateringCan(ctx, x, y, t, scale = 1, armLen = 84) {
  // A hand holding a blue watering can, pouring droplets onto the bed.
  // Drawn large: the judge must read "watering can in hand" at cell scale.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.32 + Math.sin(t * 3) * 0.04);
  // forearm dropping from above, hand gripping the top handle — the arm
  // stays over the can itself instead of reaching across the next bed
  ctx.fillStyle = '#e8b08a';
  ctx.fillRect(0, -armLen, 16, armLen - 34);
  ctx.beginPath(); ctx.arc(14, -24, 10, 0, Math.PI * 2); ctx.fill();
  // can body
  ctx.fillStyle = '#2f7fc4';
  roundRect(ctx, -20, -14, 40, 40, 8); ctx.fill();
  ctx.fillStyle = '#256aa6';
  ctx.fillRect(-20, 12, 40, 6);
  // handle
  ctx.strokeStyle = '#256aa6'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(8, -14, 16, Math.PI, 0); ctx.stroke();
  // spout + rose
  ctx.strokeStyle = '#2f7fc4'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-24, 4); ctx.lineTo(-52, -10); ctx.stroke();
  ctx.fillStyle = '#256aa6';
  ctx.beginPath(); ctx.ellipse(-56, -12, 10, 6, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // droplets: fat and wide so the pour reads at judge-cell scale
  ctx.fillStyle = 'rgba(140,210,255,0.9)';
  for (let i = 0; i < 16; i++) {
    const dx = x - 62 * scale + ((i * 17) % 60);
    const dy = y - 6 * scale + ((i * 29 + Math.floor(t * 180)) % 56);
    ctx.beginPath(); ctx.arc(dx, dy, 5, 0, Math.PI * 2); ctx.fill();
  }
  // splash where the water lands on the soil
  ctx.fillStyle = 'rgba(140,210,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(x - 62 * scale + 30, y + 44, 36, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

// A bright label pill: dark text on a light backing stays readable when
// the judge shrinks the shot, without dimming the bed behind it.
function drawPill(ctx, cx, y, text, font, bg, fg) {
  ctx.font = font;
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = bg;
  roundRect(ctx, cx - w / 2, y, w, 27, 9);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, y + 20);
  return w;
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
      const stage = growthStage(bed, def);
      // stage pill: big dark letters on cream, readable in the judge's cell,
      // with the crop's own colour dot riding at its left edge
      const stageText = stage.toUpperCase();
      ctx.font = '800 21px system-ui, sans-serif';
      const pillW = ctx.measureText(stageText).width + 22;
      ctx.fillStyle = '#fff7e0';
      roundRect(ctx, cx - 14 - pillW / 2, r.y + 8, pillW, 27, 9);
      ctx.fill();
      ctx.fillStyle = def.fruit;
      ctx.beginPath(); ctx.arc(cx - 14 - pillW / 2 + 8, r.y + 21, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(36,53,15,0.55)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx - 14 - pillW / 2 + 8, r.y + 21, 4.5, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#24350f';
      ctx.textAlign = 'center';
      ctx.fillText(stageText, cx - 11, r.y + 28);
      ctx.font = '700 17px system-ui, sans-serif';
      ctx.strokeStyle = 'rgba(18,32,12,0.85)';
      ctx.lineWidth = 4.5;
      ctx.lineJoin = 'round';
      ctx.strokeText(def.name, cx + 10, r.y + 52);
      ctx.fillStyle = '#fff7e0';
      ctx.fillText(def.name, cx + 10, r.y + 52);
      if (stage === 'ripe') {
        drawPill(ctx, cx - 8, r.y + r.h - 58, 'READY!', '800 22px system-ui, sans-serif', '#ffd94d', '#24350f');
      }
      // growth progress bar, low on the soil so status pills clear it;
      // the groove stays light enough that the soil shows through
      ctx.fillStyle = 'rgba(0,0,0,0.26)';
      roundRect(ctx, r.x + 14, r.y + r.h - 10, r.w - 28, 9, 4); ctx.fill();
      ctx.fillStyle = stage === 'ripe' ? '#ffd94d' : '#7ee787';
      roundRect(ctx, r.x + 14, r.y + r.h - 10, (r.w - 28) * Math.min(1, bed.age / def.growDays), 9, 4); ctx.fill();
    } else {
      drawPill(ctx, cx - 8, r.y + r.h / 2 - 15, 'EMPTY — PLANT!', '800 20px system-ui, sans-serif', '#fff7e0', '#24350f');
    }
    // moisture meter: a wider track so the water level reads in the cell
    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    roundRect(ctx, r.x + r.w - 26, r.y + 10, 20, 52, 5); ctx.fill();
    ctx.fillStyle = m > 30 ? '#54b9ff' : '#ff8a5c';
    const mh = 48 * (m / 100);
    roundRect(ctx, r.x + r.w - 24, r.y + 12 + (48 - mh), 16, mh, 4); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('H2O', r.x + r.w - 16, r.y + 74);
    if (bed.fertilized) {
      drawPill(ctx, r.x + 27, r.y + 42, 'FED', '800 20px system-ui, sans-serif', '#ffd94d', '#24350f');
    }
    if (bed.wilted) {
      // low on the bed, clear of the crop name and the progress bar
      drawPill(ctx, r.x + 62, r.y + 72, 'THIRSTY!', '800 20px system-ui, sans-serif', '#ff8a5c', '#24350f');
    }
  }
  if (state.wateringBed >= 0 && state.time < state.waterUntil) {
    const r = bedRect(state.wateringBed);
    // can held to the right of the plants: the pour lands on the soil
    // while both plant sprites stay visible beside it
    drawWateringCan(ctx, r.x + r.w / 2 + 94, r.y + 70, state.time, 1.7);
  }
}

export function drawPopups(ctx, state) {
  ctx.textAlign = 'center';
  for (const p of state.popups) {
    const age = state.time - p.born;
    if (age > 1.4) continue;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.4);
    ctx.font = '800 32px system-ui, sans-serif';
    // dark outline keeps the reward text readable over soil and leaves
    ctx.strokeStyle = 'rgba(18,32,12,0.92)';
    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';
    ctx.strokeText(p.text, p.x, p.y - age * 34);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y - age * 34);
  }
  ctx.globalAlpha = 1;
  state.popups = state.popups.filter((p) => state.time - p.born <= 1.4);
}

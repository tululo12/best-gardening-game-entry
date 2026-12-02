// Screenshot presets: deterministic gardens for the judge's contact sheet.
// Each preset stages a real mid-game state — same simulation, same numbers
// flowing from shot to shot as the season advances.

import { CROPS } from './config.js';

function stageBed(state, index, crop, ratio, moisture, fertilized) {
  const bed = state.beds[index];
  bed.crop = crop;
  bed.age = crop ? CROPS[crop].growDays * ratio : 0;
  bed.moisture = moisture;
  bed.fertilized = !!fertilized;
  bed.wilted = moisture <= 4 && !!crop;
}

function clearBeds(state) {
  state.beds.forEach((bed, i) => stageBed(state, i, null, 0, 40 + (i % 3) * 12, false));
}

export function applyShotPreset(state, name) {
  clearBeds(state);
  state.popups = [];
  state.banner = '';
  state.showCover = name === 'cover';
  if (name === 'cover') {
    // Day 9: every growth stage side by side under the title.
    state.day = 9;
    state.coins = 214;
    state.actionsLeft = 6;
    state.weather = 'sun';
    state.forecast = ['sun', 'rain', 'cloud'];
    state.stats = { planted: 14, watered: 11, harvested: 6, soldCoins: 186, bestDay: 74 };
    state.seeds = { radish: 3, sunflower: 2, tomato: 2, pumpkin: 1 };
    state.basket = { radish: 2, sunflower: 0, tomato: 1, pumpkin: 0 };
    state.tool = 'water';
    stageBed(state, 0, 'radish', 1.0, 72, false);
    stageBed(state, 1, 'tomato', 0.66, 64, true);
    stageBed(state, 2, 'sunflower', 0.45, 58, false);
    stageBed(state, 3, 'pumpkin', 0.22, 66, false);
    stageBed(state, 4, 'radish', 0.12, 70, false);
    stageBed(state, 5, 'tomato', 1.0, 60, false);
    stageBed(state, 6, 'pumpkin', 0.7, 55, true);
    stageBed(state, 7, 'sunflower', 1.0, 62, false);
    stageBed(state, 8, 'radish', 0.5, 48, false);
    stageBed(state, 9, 'sunflower', 0.08, 44, false);
    stageBed(state, 10, 'tomato', 0.3, 52, false);
    stageBed(state, 11, 'pumpkin', 0.05, 68, false);
    state.wateringBed = 10;
    state.waterUntil = state.time + 999;
    state.showCover = true;
  } else if (name === 'grow') {
    // Day 12: the can in hand, mid-pour, thirsty and thriving beds together.
    state.day = 12;
    state.coins = 298;
    state.actionsLeft = 5;
    state.weather = 'cloud';
    state.forecast = ['rain', 'sun', 'sun'];
    state.stats = { planted: 19, watered: 17, harvested: 11, soldCoins: 264, bestDay: 74 };
    state.seeds = { radish: 2, sunflower: 1, tomato: 3, pumpkin: 2 };
    state.basket = { radish: 1, sunflower: 2, tomato: 0, pumpkin: 0 };
    state.tool = 'water';
    stageBed(state, 0, 'pumpkin', 0.85, 58, true);
    stageBed(state, 1, 'radish', 0.06, 76, false);
    stageBed(state, 2, 'tomato', 0.5, 34, false);
    // hero bed 3: the cover's pumpkin sprout, now young
    stageBed(state, 3, 'pumpkin', 0.5, 61, false);
    stageBed(state, 4, 'radish', 1.0, 66, false);
    stageBed(state, 5, 'tomato', 0.16, 80, false);
    stageBed(state, 6, 'pumpkin', 0.4, 3, false);
    stageBed(state, 7, 'sunflower', 1.0, 57, false);
    stageBed(state, 8, 'tomato', 0.78, 49, true);
    stageBed(state, 9, 'radish', 0.55, 71, false);
    stageBed(state, 10, null, 0, 46, false);
    stageBed(state, 11, 'pumpkin', 0.12, 64, false);
    state.wateringBed = 9;
    state.waterUntil = state.time + 999;
    // popup low on the soil, clear of the stage pill and the crop name
    state.popups.push({ x: 316, y: 532, text: '+WATER', color: '#9fd8ff', born: state.time });
  } else if (name === 'market') {
    // Day 16, Week 3: prices climbing toward Festival Week, basket loaded.
    state.day = 16;
    state.coins = 441;
    state.actionsLeft = 7;
    state.weather = 'rain';
    state.forecast = ['sun', 'heat', 'cloud'];
    state.marketJitter = { radish: 0.92, sunflower: 1.08, tomato: 1.12, pumpkin: 1.18 };
    state.stats = { planted: 24, watered: 23, harvested: 18, soldCoins: 402, bestDay: 96 };
    state.seeds = { radish: 1, sunflower: 2, tomato: 1, pumpkin: 3 };
    state.basket = { radish: 3, sunflower: 2, tomato: 4, pumpkin: 3 };
    state.tool = 'harvest';
    state.selectedCrop = 'pumpkin';
    stageBed(state, 0, 'pumpkin', 1.0, 84, true);
    stageBed(state, 1, 'tomato', 0.9, 78, false);
    stageBed(state, 2, 'sunflower', 0.6, 82, false);
    // hero bed 3: the same pumpkin, mature and swelling
    stageBed(state, 3, 'pumpkin', 0.85, 88, false);
    stageBed(state, 4, 'pumpkin', 0.55, 74, false);
    stageBed(state, 5, 'tomato', 0.35, 80, true);
    stageBed(state, 6, 'radish', 0.2, 86, false);
    stageBed(state, 7, 'sunflower', 1.0, 77, false);
    stageBed(state, 8, 'pumpkin', 0.3, 72, false);
    stageBed(state, 9, 'tomato', 1.0, 81, false);
    stageBed(state, 10, 'radish', 0.65, 79, false);
    stageBed(state, 11, null, 0, 70, false);
    state.banner = 'PUMPKIN DEMAND RISING';
    state.bannerUntil = state.time + 999;
    // bed 11 was just harvested: the coin popup is the harvest answering
    state.popups.push({ x: 700, y: 478, text: '+114c', color: '#ffd94d', born: state.time });
  } else if (name === 'festival') {
    // Day 28 results: the win screen every season ends on.
    state.day = 29;
    state.coins = 847;
    state.actionsLeft = 0;
    state.weather = 'sun';
    state.forecast = ['sun', 'sun', 'cloud'];
    state.stats = { planted: 34, watered: 41, harvested: 29, soldCoins: 612, bestDay: 128 };
    state.seeds = { radish: 0, sunflower: 1, tomato: 0, pumpkin: 0 };
    state.basket = { radish: 0, sunflower: 0, tomato: 0, pumpkin: 2 };
    // the finished garden: every bed planted, most of it ripe — the hero
    // pumpkin of bed 3 completes its run from the cover's sprout
    stageBed(state, 0, 'pumpkin', 1.0, 60, true);
    stageBed(state, 1, 'sunflower', 1.0, 58, false);
    stageBed(state, 2, 'tomato', 1.0, 62, false);
    stageBed(state, 3, 'pumpkin', 1.0, 64, false);
    stageBed(state, 4, 'radish', 1.0, 60, false);
    stageBed(state, 5, 'tomato', 1.0, 55, false);
    stageBed(state, 6, 'pumpkin', 1.0, 62, false);
    stageBed(state, 7, 'sunflower', 0.85, 57, false);
    stageBed(state, 8, 'radish', 0.9, 59, false);
    stageBed(state, 9, 'tomato', 0.7, 56, false);
    stageBed(state, 10, 'pumpkin', 0.95, 63, false);
    stageBed(state, 11, 'sunflower', 1.0, 58, false);
    state.phase = 'festival';
    state.festivalWon = true;
  }
}

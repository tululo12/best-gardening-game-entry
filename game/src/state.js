// Game state: beds, wallet, inventories and the day counter.
// Soil moisture and plant age live on each bed and carry between days.

import { ACTIONS_PER_DAY, BED_COLS, BED_ROWS, CROP_ORDER, START_COINS } from './config.js';
import { makeRng } from './rng.js';

export function emptyBed(index) {
  return {
    index,
    crop: null,       // crop id or null when the bed is empty soil
    age: 0,           // days of growth banked so far (fractional)
    moisture: 45,     // 0..100, carries between days
    fertilized: false,
    wilted: false,    // moisture hit zero: growth stalls until watered
    wobble: (index * 37) % 10,
  };
}

export function newGame(seed) {
  const rng = makeRng(seed);
  const beds = [];
  for (let i = 0; i < BED_COLS * BED_ROWS; i++) beds.push(emptyBed(i));
  const seeds = {};
  const basket = {};
  for (const id of CROP_ORDER) { seeds[id] = 0; basket[id] = 0; }
  seeds.radish = 4;
  seeds.tomato = 2;
  return {
    seed,
    rng,
    day: 1,
    coins: START_COINS,
    actionsLeft: ACTIONS_PER_DAY,
    beds,
    seeds,
    basket,
    tool: 'water',        // 'plant' | 'water' | 'feed' | 'harvest'
    selectedCrop: 'radish',
    weather: 'sun',
    forecast: ['sun', 'cloud', 'rain'],
    marketJitter: { radish: 1, sunflower: 1, tomato: 1, pumpkin: 1 },
    stats: { planted: 0, watered: 0, harvested: 0, soldCoins: 0, bestDay: 0 },
    phase: 'play',        // 'play' | 'festival'
    festivalWon: false,
    banner: '',
    bannerUntil: 0,
    wateringBed: -1,      // bed index currently showing the watering can
    waterUntil: 0,
    popups: [],
    hoverBed: -1,
    time: 0,
  };
}

export function growthStage(bed, cropDef) {
  if (!bed.crop) return 'empty';
  const ratio = bed.age / cropDef.growDays;
  if (ratio >= 1) return 'ripe';
  if (ratio >= 0.62) return 'mature';
  if (ratio >= 0.3) return 'young';
  if (ratio >= 0.08) return 'sprout';
  return 'seed';
}

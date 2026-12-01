// VERDANT VALE — crop catalogue, season calendar and market rules.
// One season is 28 days. Each crop pays off on its own schedule, so the
// player always chooses between a fast small harvest and a slow rich one.

export const SEASON_DAYS = 28;
export const FESTIVAL_GOAL = 500; // coins of harvest sold by Day 28
export const START_COINS = 120;
export const ACTIONS_PER_DAY = 8;
export const BED_COLS = 4;
export const BED_ROWS = 3;

export const CROPS = {
  radish: {
    id: 'radish', name: 'Radish', growDays: 3, seedCost: 4, basePrice: 14,
    thirst: 14, leaf: '#3f9e4d', fruit: '#e5484d', note: 'Fast cash, thirsty soil',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', growDays: 5, seedCost: 7, basePrice: 32,
    thirst: 10, leaf: '#4c9a3f', fruit: '#f5b921', note: 'Loves sunny days',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', growDays: 6, seedCost: 8, basePrice: 38,
    thirst: 18, leaf: '#2e7d46', fruit: '#d93b2b', note: 'Steady earner',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', growDays: 9, seedCost: 15, basePrice: 88,
    thirst: 12, leaf: '#357a3a', fruit: '#e67e22', note: 'Slow, festival favourite',
  },
};

export const CROP_ORDER = ['radish', 'sunflower', 'tomato', 'pumpkin'];

// Weather kinds. Rain waters every bed for free; heat dries soil twice as
// fast; sun speeds sunflowers. The forecast is seeded, so a player can plan.
export const WEATHERS = {
  sun: { id: 'sun', name: 'Sunny', icon: 'SUN', moisture: -6, growth: 1.0 },
  rain: { id: 'rain', name: 'Rain', icon: 'RAIN', moisture: 34, growth: 1.0 },
  cloud: { id: 'cloud', name: 'Cloudy', icon: 'CLOUD', moisture: -2, growth: 0.9 },
  heat: { id: 'heat', name: 'Heatwave', icon: 'HEAT', moisture: -16, growth: 1.1 },
};

// Market demand drifts with the season week: pumpkins spike before the
// festival, radishes sell best early. Price = base * week demand * jitter.
export const WEEK_DEMAND = [
  { radish: 1.25, sunflower: 1.0, tomato: 1.0, pumpkin: 0.8 },
  { radish: 1.0, sunflower: 1.15, tomato: 1.1, pumpkin: 0.9 },
  { radish: 0.9, sunflower: 1.1, tomato: 1.2, pumpkin: 1.1 },
  { radish: 0.85, sunflower: 1.0, tomato: 1.05, pumpkin: 1.45 },
];

export function weekOfDay(day) {
  return Math.min(3, Math.floor((day - 1) / 7));
}

export function priceFor(cropId, day, jitter) {
  const crop = CROPS[cropId];
  const demand = WEEK_DEMAND[weekOfDay(day)][cropId];
  return Math.max(1, Math.round(crop.basePrice * demand * jitter));
}

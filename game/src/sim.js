// Day simulation: weather, soil moisture, growth and the market.
// Water and soil carry between days, so yesterday's watering still matters.

import { ACTIONS_PER_DAY, CROPS, CROP_ORDER, FESTIVAL_GOAL, SEASON_DAYS, WEATHERS, priceFor } from './config.js';
import { rngPick } from './rng.js';

const WEATHER_BAG = ['sun', 'sun', 'cloud', 'rain', 'sun', 'cloud', 'heat', 'rain'];

export function rollWeather(state) {
  state.weather = state.forecast[0];
  state.forecast = [state.forecast[1], state.forecast[2], rngPick(state.rng, WEATHER_BAG)];
}

export function rollMarket(state) {
  for (const id of CROP_ORDER) {
    state.marketJitter[id] = 0.9 + state.rng() * 0.25;
  }
}

export function currentPrice(state, cropId) {
  return priceFor(cropId, state.day, state.marketJitter[cropId]);
}

function spendAction(state) {
  if (state.actionsLeft <= 0) return false;
  state.actionsLeft -= 1;
  return true;
}

export function plantCrop(state, bedIndex) {
  const bed = state.beds[bedIndex];
  const cropId = state.selectedCrop;
  if (!bed || bed.crop) return 'Bed is full';
  if (state.seeds[cropId] <= 0) return 'No seeds — buy at market';
  if (!spendAction(state)) return 'No actions left — end the day';
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.age = 0;
  bed.wilted = false;
  bed.fertilized = false;
  state.stats.planted += 1;
  return null;
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return 'Pick a bed';
  if (!spendAction(state)) return 'No actions left — end the day';
  bed.moisture = Math.min(100, bed.moisture + 38);
  bed.wilted = false;
  state.wateringBed = bedIndex;
  state.waterUntil = state.time + 1.4;
  state.stats.watered += 1;
  return null;
}

export function feedBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop) return 'Feed a growing crop';
  if (bed.fertilized) return 'Already fed';
  if (state.coins < 6) return 'Fertilizer costs 6c';
  if (!spendAction(state)) return 'No actions left — end the day';
  state.coins -= 6;
  bed.fertilized = true;
  return null;
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop) return 'Nothing to harvest';
  const def = CROPS[bed.crop];
  if (bed.age < def.growDays) return 'Not ripe yet';
  if (!spendAction(state)) return 'No actions left — end the day';
  const yieldCount = bed.fertilized ? 2 : 1;
  state.basket[bed.crop] += yieldCount;
  state.stats.harvested += yieldCount;
  const label = `${def.name} +${yieldCount}`;
  bed.crop = null;
  bed.age = 0;
  bed.fertilized = false;
  bed.wilted = false;
  return label;
}

export function buySeed(state, cropId) {
  const def = CROPS[cropId];
  if (state.coins < def.seedCost) return 'Not enough coins';
  state.coins -= def.seedCost;
  state.seeds[cropId] += 1;
  return null;
}

export function sellBasket(state, cropId) {
  const count = state.basket[cropId];
  if (count <= 0) return 'Basket is empty';
  const gain = count * currentPrice(state, cropId);
  state.coins += gain;
  state.stats.soldCoins += gain;
  state.basket[cropId] = 0;
  return gain;
}

export function endDay(state) {
  if (state.phase !== 'play') return;
  const weather = WEATHERS[state.weather];
  let soldToday = 0;
  for (const bed of state.beds) {
    bed.moisture = Math.max(0, Math.min(100, bed.moisture + weather.moisture));
    if (bed.crop) {
      const def = CROPS[bed.crop];
      bed.moisture = Math.max(0, bed.moisture - def.thirst);
      if (bed.moisture <= 0) {
        bed.wilted = true;
      } else {
        let grow = weather.growth;
        if (bed.crop === 'sunflower' && state.weather === 'sun') grow *= 1.35;
        if (bed.fertilized) grow *= 1.3;
        bed.age = Math.min(def.growDays, bed.age + grow);
        bed.wilted = false;
      }
    }
  }
  state.stats.bestDay = Math.max(state.stats.bestDay, soldToday);
  state.day += 1;
  state.actionsLeft = ACTIONS_PER_DAY;
  rollWeather(state);
  rollMarket(state);
  if (state.day > SEASON_DAYS) {
    state.phase = 'festival';
    state.festivalWon = state.stats.soldCoins >= FESTIVAL_GOAL;
  }
}

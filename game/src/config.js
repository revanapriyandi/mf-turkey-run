// Tuning, palette, and the obstacle patterns. One place so a run can be rebalanced
// without hunting through the simulation.

export const VIEW = { width: 1280, height: 720 };
export const GROUND = 624;
export const METER = 32;
export const PLAYER_X = 318;

export const STAGE = {
  yardEnd: 220,
  barnEnd: 440,
  escape: 660,
  clear: 18,
};

export const PHYS = {
  gravity: 1938,
  jumpV: -824,
  flapV: -520,
  maxFlaps: 2,
  coyote: 0.12,
  buffer: 0.14,
  baseSpeed: 300,
  sprint: 1.5,
  mud: 0.56,
  stumble: 0.6,
  standW: 76,
  standH: 108,
  slideW: 96,
  slideH: 44,
};

export const FARMER = {
  startGap: 15.5,
  maxGap: 18,
  caught: 0.35,
  close: { yard: 0.2, barn: 0.46, kitchen: 0.64 },
  sprintOpen: 1.25,
  hitLoss: 3.4,
  hideGain: 4.2,
  hideFloor: 11,
  spotGap: 5.2,
  cornerGap: 7.4,
  grace: 7.5,
};

export const SCORE = {
  perMeter: 10,
  corn: 40,
  berry: 70,
  near: 25,
  hide: 160,
  escape: 2500,
  comboTime: 2.25,
  comboMax: 8,
};

export const TIMING = {
  step: 1 / 60,
  invuln: 1.15,
  stumble: 0.42,
  hideNeed: 0.95,
  staminaDrain: 0.4,
  staminaRegen: 0.24,
  staminaDelay: 0.32,
};

export const BEST_KEY = 'feastbreak.best';

export const INK = '#2a1812';
export const CREAM = '#f4e6c8';
export const GOLD = '#f0c36a';
export const CRANBERRY = '#9a3040';
export const LEAF = '#6d8a3c';
export const SOIL = '#6b412c';
export const DENIM = '#3a5274';

export const FONT_DISPLAY = 'Georgia, "Palatino Linotype", Palatino, "Times New Roman", serif';
export const FONT_UI = '"Trebuchet MS", "Segoe UI", sans-serif';

export const PROP = {
  hay: { w: 84, h: 68 },
  fence: { w: 40, h: 86 },
  mud: { w: 210, h: 26 },
  bush: { w: 108, h: 90 },
  beam: { w: 236, h: 552 },
  fork: { w: 40, h: 104 },
  sack: { w: 74, h: 66 },
  stall: { w: 128, h: 156 },
  oven: { w: 132, h: 96 },
  pot: { w: 50, h: 54 },
  'knife-high': { w: 86, h: 46 },
  'knife-low': { w: 86, h: 40 },
  corn: { w: 46, h: 46 },
  berry: { w: 34, h: 34 },
  pantry: { w: 118, h: 148 },
};

const yard = [
  { len: 740, items: [{ kind: 'hay', at: 80 }, { kind: 'corn', at: 200, lift: 150 }, { kind: 'fence', at: 460 }] },
  { len: 800, items: [{ kind: 'mud', at: 40 }, { kind: 'corn', at: 360, lift: 50 }, { kind: 'hay', at: 540 }] },
  { len: 980, items: [{ kind: 'bush', at: 70 }, { kind: 'fence', at: 400 }, { kind: 'hay', at: 720 }, { kind: 'corn', at: 860, lift: 160 }] },
  { len: 860, items: [{ kind: 'hay', at: 50 }, { kind: 'hay', at: 460 }, { kind: 'corn', at: 240, lift: 170 }] },
  { len: 780, items: [{ kind: 'fence', at: 60 }, { kind: 'mud', at: 280 }, { kind: 'bush', at: 560 }] },
];

const barn = [
  { len: 780, items: [{ kind: 'beam', at: 30 }, { kind: 'corn', at: 390, lift: 70 }, { kind: 'sack', at: 540 }] },
  { len: 900, items: [{ kind: 'fork', at: 40 }, { kind: 'beam', at: 300 }, { kind: 'stall', at: 590 }] },
  { len: 840, items: [{ kind: 'beam', at: 20 }, { kind: 'beam', at: 360 }, { kind: 'corn', at: 640, lift: 40 }] },
  { len: 860, items: [{ kind: 'sack', at: 50 }, { kind: 'fork', at: 380 }, { kind: 'stall', at: 620 }] },
  { len: 900, items: [{ kind: 'fork', at: 30 }, { kind: 'sack', at: 400 }, { kind: 'beam', at: 640 }] },
];

const kitchen = [
  { len: 880, items: [{ kind: 'oven', at: 40 }, { kind: 'knife-high', at: 430 }, { kind: 'berry', at: 650, lift: 80 }] },
  { len: 920, items: [{ kind: 'knife-low', at: 40 }, { kind: 'pantry', at: 280 }, { kind: 'oven', at: 560 }] },
  { len: 980, items: [{ kind: 'pot', at: 30 }, { kind: 'knife-high', at: 340 }, { kind: 'knife-low', at: 560 }, { kind: 'berry', at: 800, lift: 140 }] },
  { len: 900, items: [{ kind: 'oven', at: 50 }, { kind: 'knife-high', at: 390 }, { kind: 'pantry', at: 640 }] },
  { len: 980, items: [{ kind: 'knife-low', at: 20 }, { kind: 'pot', at: 260 }, { kind: 'oven', at: 560 }, { kind: 'berry', at: 820, lift: 60 }] },
];

export const PATTERNS = { yard, barn, kitchen };

export const INTRO = [
  { len: 680, items: [{ kind: 'hay', at: 260 }] },
  { len: 720, items: [{ kind: 'fence', at: 200 }, { kind: 'corn', at: 340, lift: 140 }] },
  { len: 780, items: [{ kind: 'mud', at: 80 }, { kind: 'bush', at: 460 }] },
];

export function stageOf(meters) {
  if (meters < STAGE.yardEnd) return 'yard';
  if (meters < STAGE.barnEnd) return 'barn';
  return 'kitchen';
}

export function stageLabel(stage) {
  if (stage === 'yard') return 'THE YARD';
  if (stage === 'barn') return 'THE BARN';
  return 'THE KITCHEN';
}

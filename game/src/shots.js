// Posed frames for screenshots, built from the same run, props, and drawers as play.
// Also a small autopilot so a seeded run can be driven without a person at the keys.

import { GROUND, METER, PLAYER_X, STAGE } from './config.js';
import { createRun } from './run.js';
import { placeProp, screenX } from './obstacles.js';

export function poseRun(seed, name) {
  const run = createRun(seed || 7);
  run.best = 9840;
  if (name === 'farmyard') poseFarm(run);
  else if (name === 'kitchen') poseKitchen(run);
  else if (name === 'escaped' || name === 'end') poseEscaped(run);
  else if (name === 'caught') poseCaught(run);
  else {
    run.phase = 'title';
    run.time = 1.35;
  }
  return run;
}

function at(run, screen, kind, lift) {
  const item = placeProp(kind, run.distance - PLAYER_X + screen, lift || 0, run.nextId);
  run.nextId += 1;
  run.obstacles.push(item);
  return item;
}

function poseFarm(run) {
  run.phase = 'play';
  run.time = 18;
  run.distance = 148 * METER;
  run.scoredMeters = 148;
  run.score = 2140;
  run.combo = 3;
  run.comboLeft = 1.4;
  run.feathers = 3;
  run.stamina = 0.62;
  run.stage = 'yard';
  run.farmer.gap = 4.4;
  run.farmer.mode = 'chase';
  run.farmer.spotted = true;
  run.banner = { text: 'SPOTTED', life: 2, kind: 'bad' };
  run.player.y = 624 - run.player.h;
  at(run, 560, 'hay');
  at(run, 680, 'corn', 96);
  at(run, 860, 'fence');
  at(run, 1080, 'bush');
}

function poseKitchen(run) {
  run.phase = 'play';
  run.time = 48;
  run.distance = 548 * METER;
  run.scoredMeters = 548;
  run.score = 6720;
  run.combo = 4;
  run.comboLeft = 1.2;
  run.feathers = 2;
  run.stamina = 0.34;
  run.stage = 'kitchen';
  run.farmer.gap = 6.1;
  run.farmer.mode = 'corner';
  run.farmer.cornered = true;
  run.banner = { text: 'CORNERED', life: 2, kind: 'bad' };
  run.player.sliding = 0.4;
  run.player.h = 44;
  run.player.w = 96;
  run.player.y = 624 - 44;
  run.player.grounded = true;
  at(run, 430, 'knife-high');
  at(run, 760, 'oven');
  at(run, 980, 'berry', 70);
}

function poseEscaped(run) {
  run.phase = 'end';
  run.ending = 'free';
  run.time = 70;
  run.distance = STAGE.escape * METER;
  run.score = 9840;
  run.best = 9840;
  run.feathers = 1;
  run.stage = 'kitchen';
  run.farmer.gap = 2.8;
  run.player.grounded = false;
  run.player.y = 624 - 108 - 70;
  run.player.vy = -80;
}

function poseCaught(run) {
  run.phase = 'end';
  run.ending = 'grabbed';
  run.time = 40;
  run.distance = 380 * METER;
  run.score = 4210;
  run.best = 9840;
  run.feathers = 0;
  run.stage = 'barn';
  run.farmer.gap = 0.2;
}

const HAZARD = new Set(['hay', 'fence', 'oven', 'pot', 'sack', 'fork', 'knife-low']);
const SLIDE = new Set(['beam', 'knife-high']);

export function decide(run) {
  let jump = false;
  let flap = false;
  let down = false;
  let sprint = run.farmer.gap < 9 && run.stamina > 0.25;
  const boxFront = PLAYER_X + 36;
  const lift = GROUND - (run.player.y + run.player.h);
  for (let i = 0; i < run.obstacles.length; i += 1) {
    const item = run.obstacles[i];
    const sx = screenX(item.x, run.distance);
    const ahead = sx - boxFront;
    if (ahead < -item.w - 56 || ahead > 340) continue;
    if (item.kind === 'bush' || item.kind === 'stall' || item.kind === 'pantry') {
      if (run.farmer.gap < 6.5 && ahead < 70 && ahead > -item.w && run.player.grounded) down = true;
      continue;
    }
    if (SLIDE.has(item.kind) && ahead < 160 && ahead > -item.w - 56) down = true;
    const need = item.kind === 'oven' ? 112 : item.kind === 'fence' || item.kind === 'fork' ? 96 : 78;
    if (item.kind === 'mud' && run.player.grounded && ahead < 110 && ahead > 60) jump = true;
    if (HAZARD.has(item.kind)) {
      if (run.player.grounded && ahead < (item.kind === 'oven' ? 96 : 70) && ahead > (item.kind === 'oven' ? 64 : 40)) jump = true;
      if (!run.player.grounded && ahead < 100 && ahead > -20 && lift < need && run.player.vy > -40) flap = true;
    }
  }
  if (down) {
    jump = false;
    flap = false;
  }
  if (run.player.hiding > 0) {
    down = true;
    jump = false;
    flap = false;
    sprint = false;
  }
  return { jump, flap, down, sprint };
}

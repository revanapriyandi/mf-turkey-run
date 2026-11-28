// Hollis. He chases in the yard, searches the barn, and corners Pip in the kitchen.
// Gap is meters of daylight between his hands and the tail feathers.

import { FARMER, METER, PLAYER_X, stageOf } from './config.js';

export function createFarmer() {
  return {
    gap: FARMER.startGap,
    mode: 'chase',
    spotted: false,
    cornered: false,
  };
}

export function hollisScreenX(gap) {
  return PLAYER_X - 124 - gap * 22;
}

export function stepFarmer(farmer, run, dt, pulse) {
  const meters = run.distance / METER;
  const stage = stageOf(meters);
  let mode = 'chase';
  if (stage === 'barn') mode = 'search';
  if (stage === 'kitchen') mode = 'corner';
  if (run.player.hiding > 0) mode = 'search';
  farmer.mode = mode;

  if (pulse.hurt) farmer.gap -= FARMER.hitLoss;
  if (pulse.hideDone) farmer.gap = Math.max(farmer.gap + FARMER.hideGain, FARMER.hideFloor);

  let close = FARMER.close[stage] || FARMER.close.yard;
  if (run.time < FARMER.grace) close = 0;
  if (run.player.hiding > 0) close = -1.7;
  if (run.sprinting) close -= FARMER.sprintOpen;
  if (pulse.mud && run.player.hiding <= 0) close += 0.45;

  farmer.gap -= close * dt;
  if (farmer.gap > FARMER.maxGap) farmer.gap = FARMER.maxGap;
  if (farmer.gap < 0) farmer.gap = 0;

  const wasSpot = farmer.spotted;
  farmer.spotted = farmer.gap < FARMER.spotGap && run.player.hiding <= 0;
  farmer.cornered = stage === 'kitchen' && farmer.gap < FARMER.cornerGap && run.player.hiding <= 0;
  return { justSpotted: farmer.spotted && !wasSpot };
}

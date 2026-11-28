// One Thursday morning, stepped at a fixed tick. Input comes in as edges;
// sound cues go out as names on run.sfx for the audio module to play.

import {
  FARMER,
  METER,
  PHYS,
  SCORE,
  STAGE,
  TIMING,
  stageLabel,
  stageOf,
} from './config.js';
import { createPlayer, resolveDown, stepPlayer } from './player.js';
import { createFarmer, stepFarmer } from './farmer.js';
import { collide, freshIntro, hideUnder, stepObstacles } from './obstacles.js';

export function createRng(seed) {
  let state = seed >>> 0 || 1;
  return function rng() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function createRun(seed) {
  return {
    seed: seed >>> 0,
    rng: createRng(seed),
    phase: 'title',
    ending: '',
    time: 0,
    distance: 0,
    score: 0,
    scoredMeters: 0,
    combo: 1,
    comboLeft: 0,
    feathers: 3,
    invuln: 0,
    stamina: 1,
    staminaWait: 0,
    sprinting: false,
    mud: false,
    stage: 'yard',
    banner: null,
    tutorial: '',
    shake: 0,
    player: createPlayer(),
    farmer: createFarmer(),
    obstacles: [],
    motes: [],
    popups: [],
    sfx: [],
    spawnX: 860,
    intro: freshIntro(),
    lastPattern: -1,
    nextId: 1,
    best: 0,
    hideTicked: false,
  };
}

function cue(run, name) {
  run.sfx.push(name);
}

function banner(run, text, life, kind) {
  run.banner = { text, life: life ?? 0.9, kind: kind || 'info' };
}

function popup(run, text, worldX, y, color) {
  run.popups.push({ text, x: worldX, y, vy: -36, life: 0.8, color });
  if (run.popups.length > 8) run.popups.shift();
}

function motes(run, worldX, y, color, count) {
  for (let i = 0; i < count; i += 1) {
    run.motes.push({
      x: worldX + (run.rng() - 0.5) * 24,
      y: y + (run.rng() - 0.5) * 12,
      vx: (run.rng() - 0.5) * 160,
      vy: -30 - run.rng() * 140,
      life: 0.35 + run.rng() * 0.35,
      r: 2 + run.rng() * 3.2,
      color,
    });
  }
  if (run.motes.length > 90) run.motes.splice(0, run.motes.length - 90);
}

export function startPlaying(run) {
  const best = run.best;
  const seed = run.seed;
  const next = createRun(seed);
  next.best = best;
  next.phase = 'play';
  next.seed = seed;
  Object.assign(run, next);
  run.phase = 'play';
  cue(run, 'start');
}

export function metersOf(run) {
  return run.distance / METER;
}

function bumpCombo(run) {
  run.combo = Math.min(SCORE.comboMax, run.combo + 1);
  run.comboLeft = SCORE.comboTime;
}

function beginHide(run, actions) {
  const player = run.player;
  const down = resolveDown(player, actions);
  if (player.hiding > 0 && (actions.jumpEdge || !down || !hideUnder(run))) {
    player.hiding = 0;
    if (!actions.jumpEdge && run.farmer.gap < FARMER.spotGap + 1.2) {
      run.farmer.gap = Math.max(0, run.farmer.gap - 1.4);
      banner(run, 'SEEN', 0.7, 'bad');
      cue(run, 'spot');
    }
    return;
  }
  if (player.hiding > 0 || !down || actions.jumpEdge || !player.grounded) return;
  if (!hideUnder(run)) return;
  if (run.farmer.gap <= 1.05) {
    banner(run, 'TOO CLOSE', 0.6, 'bad');
    return;
  }
  player.hiding = 0.001;
  player.sliding = 0;
  cue(run, 'duck');
}

function finishHide(run, dt) {
  const player = run.player;
  if (player.hiding <= 0) return false;
  player.hiding += dt;
  if (player.hiding < TIMING.hideNeed) return false;
  player.hiding = 0;
  player.ignoreDown = true;
  run.invuln = Math.max(run.invuln, 0.45);
  banner(run, 'LOST HIM', 0.85, 'good');
  const gained = SCORE.hide * run.combo;
  run.score += gained;
  popup(run, `+${gained}`, run.distance, 430, '#f4e6c8');
  cue(run, 'hide');
  motes(run, run.distance - 40, GROUND_Y(), '#c9a15b', 8);
  return true;
}

function GROUND_Y() {
  return 624;
}

function applySpeed(run, dt) {
  const stage = stageOf(metersOf(run));
  const stageMul = stage === 'kitchen' ? 1.1 : stage === 'barn' ? 1.05 : 1;
  const player = run.player;
  if (player.stumble > 0) player.stumble -= dt;
  const wantSprint = run.sprintHeld && player.hiding <= 0 && player.stumble <= 0 && run.stamina > 0.02;
  if (wantSprint) {
    run.sprinting = true;
    run.stamina = Math.max(0, run.stamina - TIMING.staminaDrain * dt);
    run.staminaWait = TIMING.staminaDelay;
  } else {
    run.sprinting = false;
    run.staminaWait = Math.max(0, run.staminaWait - dt);
    if (run.staminaWait <= 0) run.stamina = Math.min(1, run.stamina + TIMING.staminaRegen * dt);
  }
  let speed = PHYS.baseSpeed * stageMul;
  if (run.sprinting) speed *= PHYS.sprint;
  if (run.mud && player.grounded) speed *= PHYS.mud;
  if (player.stumble > 0) speed *= PHYS.stumble;
  if (player.hiding > 0) speed = 0;
  run.speed = speed;
  run.distance += speed * dt;
}

function hurt(run, item) {
  run.feathers -= 1;
  run.invuln = TIMING.invuln;
  run.player.stumble = TIMING.stumble;
  run.combo = 1;
  run.comboLeft = 0;
  run.shake = 0.22;
  banner(run, run.feathers <= 0 ? 'DOWN' : 'HIT', 0.75, 'bad');
  cue(run, 'hit');
  motes(run, run.distance + 10, run.player.y + 40, '#f4e6c8', 10);
  if (item && (item.kind === 'knife-high' || item.kind === 'knife-low')) cue(run, 'knife');
  if (item && item.kind === 'oven') cue(run, 'oven');
}

export function stepRun(run, dt, actions) {
  if (run.phase !== 'play') {
    run.time += dt;
    return;
  }
  run.time += dt;
  run.sprintHeld = !!actions.sprintHeld;
  if (run.invuln > 0) run.invuln -= dt;
  if (run.shake > 0) run.shake -= dt;
  if (run.comboLeft > 0) {
    run.comboLeft -= dt;
    if (run.comboLeft <= 0) run.combo = 1;
  }

  beginHide(run, actions);
  const motion = stepPlayer(run.player, dt, actions);
  if (motion.jumped) cue(run, 'jump');
  if (motion.flapped) cue(run, 'flap');
  if (motion.slid) cue(run, 'slide');

  const hideDone = finishHide(run, dt);
  applySpeed(run, dt);
  stepObstacles(run, dt);
  const hit = collide(run);
  run.mud = hit.mud;

  if (hit.hurt) hurt(run, hit.hurt);
  for (let i = 0; i < hit.picks.length; i += 1) {
    const item = hit.picks[i];
    const base = item.kind === 'berry' ? SCORE.berry : SCORE.corn;
    const gained = base * run.combo;
    run.score += gained;
    popup(run, `+${gained}`, item.x, item.y, item.kind === 'berry' ? '#e7a0a8' : '#f0c36a');
    bumpCombo(run);
    cue(run, item.kind === 'berry' ? 'berry' : 'corn');
    motes(run, item.x, item.y, '#f0c36a', 6);
  }
  for (let i = 0; i < hit.nears.length; i += 1) {
    run.score += SCORE.near;
    banner(run, 'CLOSE', 0.45, 'good');
    cue(run, 'near');
  }

  const wasCornered = run.farmer.cornered;
  const farmerPulse = stepFarmer(run.farmer, run, dt, {
    hurt: !!hit.hurt,
    hideDone,
    mud: hit.mud,
  });
  if (farmerPulse.justSpotted) {
    banner(run, 'SPOTTED', 0.8, 'bad');
    cue(run, 'spot');
  } else if (run.farmer.cornered && !wasCornered) {
    banner(run, 'CORNERED', 0.9, 'bad');
  }

  const stage = stageOf(metersOf(run));
  if (stage !== run.stage) {
    run.stage = stage;
    banner(run, stageLabel(stage), 1.15, 'stage');
    cue(run, 'stage');
  }

  const whole = Math.floor(metersOf(run));
  if (whole > run.scoredMeters) {
    run.score += (whole - run.scoredMeters) * SCORE.perMeter;
    run.scoredMeters = whole;
  }

  const meters = metersOf(run);
  if (meters < 14) run.tutorial = 'JUMP  —  Space, W, or click';
  else if (meters < 32) run.tutorial = 'SLIDE  —  Down, S, or right-click';
  else if (meters < 52) run.tutorial = 'SPRINT  —  Shift     HIDE  —  hold Down in a bush';
  else run.tutorial = '';

  if (run.sprinting && run.player.grounded && run.player.hiding <= 0 && Math.floor(run.time * 18) % 2 === 0) {
    motes(run, run.distance - 20, GROUND_Y() - 4, '#c4a574', 1);
  }

  for (let i = run.motes.length - 1; i >= 0; i -= 1) {
    const mote = run.motes[i];
    mote.life -= dt;
    mote.x += mote.vx * dt;
    mote.y += mote.vy * dt;
    mote.vy += 280 * dt;
    if (mote.life <= 0) run.motes.splice(i, 1);
  }
  for (let i = run.popups.length - 1; i >= 0; i -= 1) {
    const pop = run.popups[i];
    pop.life -= dt;
    pop.y += pop.vy * dt;
    if (pop.life <= 0) run.popups.splice(i, 1);
  }
  if (run.banner) {
    run.banner.life -= dt;
    if (run.banner.life <= 0) run.banner = null;
  }

  if (run.feathers <= 0 || run.farmer.gap <= FARMER.caught) {
    run.phase = 'end';
    run.ending = run.feathers <= 0 ? 'downed' : 'grabbed';
    cue(run, 'caught');
    return;
  }
  if (meters >= STAGE.escape) {
    run.score += SCORE.escape;
    run.phase = 'end';
    run.ending = 'free';
    cue(run, 'escape');
  }
}

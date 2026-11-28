// Boot, fixed-step loop, and the frame that stacks world, cast, HUD, and screens.

import { BEST_KEY, GROUND, PLAYER_X, TIMING, VIEW } from './config.js';
import { createAudio } from './audio.js';
import { drawHollis, } from './draw-hollis.js';
import { drawPip, } from './draw-pip.js';
import { drawProp } from './draw-props.js';
import { hollisScreenX } from './farmer.js';
import { drawHud, drawMotes } from './hud.js';
import { createInput, hitButton } from './input.js';
import { pipPose } from './player.js';
import { createRun, startPlaying, stepRun } from './run.js';
import { againButton, drawEnding, drawPause, drawTitle, runButton } from './screens.js';
import { decide, poseRun } from './shots.js';
import { drawWorld } from './world.js';
import { screenX } from './obstacles.js';

const canvas = document.getElementById('playfield');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
const bot = params.get('bot') === '1';
const debug = params.get('debug') === '1';

const audio = createAudio();
const input = createInput(canvas);
const run = shotName ? poseRun(seed, shotName) : createRun(seed);
if (!shotName) run.best = readBest();

let screen = shotName ? run.phase : 'title';
let accumulator = 0;
let last = 0;
let botHold = 0;
let flapLatch = false;
let ended = false;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function writeBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Private windows can refuse storage. The best score still lasts this visit.
  }
}

function say(text) {
  status.textContent = text;
}

function beginRun() {
  audio.unlock();
  run.best = Math.max(run.best, readBest());
  startPlaying(run);
  run.best = Math.max(run.best, readBest());
  screen = 'play';
  ended = false;
  accumulator = 0;
  say('Running. Three feathers. Hollis is behind you.');
}

function finishRun() {
  if (ended) return;
  ended = true;
  screen = 'end';
  if (run.score > run.best) {
    run.best = run.score;
    writeBest(run.best);
  }
  say(run.ending === 'free' ? `Escaped. Score ${run.score}.` : `Caught. Score ${run.score}.`);
}

function controls(dt) {
  if (bot && screen === 'play') {
    const choice = decide(run);
    const was = botHold;
    if (choice.jump && botHold <= 0) botHold = 0.48;
    else botHold = Math.max(0, botHold - dt);
    const flapEdge = choice.flap && !flapLatch;
    flapLatch = choice.flap;
    return {
      jumpEdge: (choice.jump && was <= 0) || flapEdge,
      jumpRelease: !choice.jump && was > 0 && botHold <= 0,
      jumpHeld: botHold > 0,
      downHeld: choice.down,
      downEdge: false,
      sprintHeld: choice.sprint,
      confirmEdge: false,
      pauseEdge: false,
      restartEdge: false,
      muteEdge: false,
      click: null,
    };
  }
  return input.take();
}

function drawActors(ctx) {
  const tool = run.stage === 'kitchen' ? 'knife' : 'fork';
  const mood = run.farmer.mode === 'search' ? 'search' : 'chase';
  drawHollis(ctx, hollisScreenX(run.farmer.gap), GROUND, run.time, tool, mood, 1);
  const pose = pipPose(run.player);
  const flash = run.invuln > 0 && Math.floor(run.time * 16) % 2 === 0;
  drawPip(ctx, PLAYER_X + (pose === 'slide' ? 8 : 0), run.player.y + run.player.h, pose, run.time, flash, 1);
  if (run.player.hiding > 0) {
    for (let i = 0; i < run.obstacles.length; i += 1) {
      const item = run.obstacles[i];
      if (item.kind === 'bush' || item.kind === 'stall' || item.kind === 'pantry') {
        drawProp(ctx, item, screenX(item.x, run.distance), run.time);
      }
    }
  }
}

function drawProps(ctx) {
  for (let i = 0; i < run.obstacles.length; i += 1) {
    const item = run.obstacles[i];
    drawProp(ctx, item, screenX(item.x, run.distance), run.time);
  }
}

function drawDebug(ctx) {
  if (!debug) return;
  ctx.strokeStyle = '#ff00aa';
  ctx.lineWidth = 2;
  const box = { x: PLAYER_X - 20, y: run.player.y + 14, w: 40, h: run.player.h - 20 };
  ctx.strokeRect(box.x, box.y, box.w, box.h);
}

function drawFrame() {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  const kick = run.shake > 0 ? Math.sin(run.time * 90) * 7 : 0;
  ctx.setTransform(1, 0, 0, 1, kick, 0);
  drawWorld(ctx, run);
  if (screen === 'title') {
    drawTitle(ctx, run.time);
    return;
  }
  drawProps(ctx);
  if (screen !== 'end') drawActors(ctx);
  drawMotes(ctx, run);
  if (screen === 'play' || screen === 'pause') drawHud(ctx, run);
  drawDebug(ctx);
  if (audio.muted()) {
    ctx.fillStyle = '#f4e6c8';
    ctx.font = '700 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('MUTED', 28, 100);
  }
  if (screen === 'pause') drawPause(ctx);
  if (screen === 'end') drawEnding(ctx, run, run.time);
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = last === 0 ? TIMING.step : Math.min(0.05, (now - last) / 1000);
  last = now;
  const actions = controls(dt);
  if (actions.muteEdge) {
    audio.unlock();
    audio.toggle();
  }
  if (screen === 'title') {
    run.time += dt;
    if (actions.confirmEdge || hitButton(runButton(), actions.click)) beginRun();
  } else if (screen === 'end') {
    run.time += dt;
    if (actions.restartEdge || actions.confirmEdge || hitButton(againButton(), actions.click)) beginRun();
  } else if (screen === 'pause') {
    if (actions.pauseEdge || actions.confirmEdge) {
      screen = 'play';
      say('Running.');
    }
  } else {
    if (actions.pauseEdge) {
      screen = 'pause';
      say('Paused.');
    } else {
      if (actions.jumpEdge || actions.downEdge || actions.sprintHeld) audio.unlock();
      accumulator += dt;
      let firstStep = true;
      while (accumulator >= TIMING.step && screen === 'play') {
        const stepActions = firstStep ? actions : { ...actions, jumpEdge: false, jumpRelease: false };
        firstStep = false;
        stepRun(run, TIMING.step, stepActions);
        audio.setStage(run.stage);
        accumulator -= TIMING.step;
        if (run.phase === 'end') finishRun();
      }
      for (let i = 0; i < run.sfx.length; i += 1) audio.play(run.sfx[i]);
      run.sfx.length = 0;
    }
  }
  drawFrame();
}

function paintShot() {
  drawFrame();
  requestAnimationFrame(() => {
    drawFrame();
    window.__shotReady = true;
    say(shotName === 'title' || !shotName ? 'Title.' : shotName);
  });
}

canvas.width = VIEW.width;
canvas.height = VIEW.height;

if (shotName) {
  screen = run.phase === 'end' ? 'end' : run.phase === 'play' ? 'play' : 'title';
  paintShot();
} else if (bot) {
  beginRun();
  say('Autopilot.');
  requestAnimationFrame(frame);
} else {
  say('Feastbreak. Space or click to run.');
  requestAnimationFrame(frame);
}

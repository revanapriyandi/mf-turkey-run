// What the yard, the barn, and the kitchen throw at Pip. Patterns are data in config.js.

import { GROUND, INTRO, METER, PATTERNS, PLAYER_X, PROP, STAGE, stageOf } from './config.js';
import { hitbox } from './player.js';

const HIDES = new Set(['bush', 'stall', 'pantry']);
const PICKUPS = new Set(['corn', 'berry']);
const HAZARDS = new Set(['hay', 'fence', 'beam', 'fork', 'sack', 'oven', 'pot', 'knife-high', 'knife-low']);
const NEAR = new Set(['knife-high', 'knife-low', 'oven', 'fork', 'beam']);

export function screenX(worldX, distance) {
  return worldX - distance + PLAYER_X;
}

export function placeProp(kind, worldX, lift, id) {
  const spec = PROP[kind];
  let y = GROUND - spec.h;
  if (kind === 'beam') y = 0;
  else if (kind === 'knife-high') y = 496;
  else if (kind === 'knife-low') y = 582;
  else if (kind === 'corn' || kind === 'berry') y = GROUND - spec.h - (lift || 0);
  else if (kind === 'mud') y = GROUND - 18;
  return {
    id,
    kind,
    x: worldX,
    y,
    w: spec.w,
    h: spec.h,
    vx: 0,
    taken: false,
    struck: false,
    near: false,
  };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function rectOf(item, distance) {
  return { x: screenX(item.x, distance), y: item.y, w: item.w, h: item.h };
}

function padBox(rect) {
  return { x: rect.x + 8, y: rect.y + 6, w: Math.max(12, rect.w - 16), h: Math.max(12, rect.h - 8) };
}

export function hideUnder(run) {
  const box = hitbox(run.player);
  const pads = { x: box.x - 12, y: box.y, w: box.w + 24, h: box.h };
  for (let i = 0; i < run.obstacles.length; i += 1) {
    const item = run.obstacles[i];
    if (!HIDES.has(item.kind)) continue;
    if (overlaps(pads, rectOf(item, run.distance))) return item;
  }
  return null;
}

export function collide(run) {
  const box = hitbox(run.player);
  const feet = { x: PLAYER_X - 10, y: GROUND - 16, w: 20, h: 16 };
  const wide = { x: box.x - 22, y: box.y - 18, w: box.w + 44, h: box.h + 28 };
  const out = { hurt: null, mud: false, picks: [], nears: [] };
  const hiding = run.player.hiding > 0;
  for (let i = 0; i < run.obstacles.length; i += 1) {
    const item = run.obstacles[i];
    const rect = rectOf(item, run.distance);
    if (item.kind === 'mud') {
      if (run.player.grounded && overlaps(feet, rect)) out.mud = true;
      continue;
    }
    if (PICKUPS.has(item.kind) && !item.taken && overlaps(box, rect)) {
      item.taken = true;
      out.picks.push(item);
      continue;
    }
    if (hiding || run.invuln > 0) continue;
    if (HAZARDS.has(item.kind) && !item.struck && overlaps(box, padBox(rect))) {
      item.struck = true;
      out.hurt = item;
      continue;
    }
    if (NEAR.has(item.kind) && !item.near && !overlaps(box, rect) && overlaps(wide, rect)) {
      item.near = true;
      out.nears.push(item);
    }
  }
  return out;
}

function patternStage(worldX) {
  return stageOf(worldX / METER);
}

export function stepObstacles(run, dt) {
  if (run.player.hiding <= 0) {
    for (let i = 0; i < run.obstacles.length; i += 1) {
      const item = run.obstacles[i];
      if (item.vx) item.x += item.vx * dt;
    }
  }
  const keep = [];
  for (let i = 0; i < run.obstacles.length; i += 1) {
    const item = run.obstacles[i];
    if (item.taken) continue;
    if (screenX(item.x, run.distance) > -280) keep.push(item);
  }
  run.obstacles = keep;

  const ahead = run.distance + 1100;
  const stop = (STAGE.escape - STAGE.clear) * METER;
  while (run.spawnX < ahead && run.spawnX < stop) {
    const pattern = takePattern(run);
    for (let i = 0; i < pattern.items.length; i += 1) {
      const spec = pattern.items[i];
      run.obstacles.push(placeProp(spec.kind, run.spawnX + spec.at, spec.lift || 0, run.nextId));
      run.nextId += 1;
    }
    const gap = 200 + Math.floor(run.rng() * 140);
    run.spawnX += pattern.len + gap;
  }
}

function takePattern(run) {
  if (run.intro.length) return run.intro.shift();
  const key = patternStage(run.spawnX);
  const list = PATTERNS[key] || PATTERNS.yard;
  let index = Math.floor(run.rng() * list.length);
  if (list.length > 1 && index === run.lastPattern) index = (index + 1) % list.length;
  run.lastPattern = index;
  return list[index];
}

export function freshIntro() {
  return INTRO.map((pattern) => ({
    len: pattern.len,
    items: pattern.items.map((item) => ({ ...item })),
  }));
}

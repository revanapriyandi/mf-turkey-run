// Pip's body: jump, flap, slide, fast-fall. Hide and the farmer live outside this file.

import { GROUND, PHYS, PLAYER_X } from './config.js';

export function createPlayer() {
  return {
    y: GROUND - PHYS.standH,
    w: PHYS.standW,
    h: PHYS.standH,
    vy: 0,
    grounded: true,
    coyote: PHYS.coyote,
    buffer: 0,
    flaps: PHYS.maxFlaps,
    sliding: 0,
    hiding: 0,
    stumble: 0,
    flapAnim: 0,
    ignoreDown: false,
  };
}

export function pipPose(player) {
  if (player.hiding > 0) return 'hide';
  if (player.sliding > 0) return 'slide';
  if (!player.grounded && player.flapAnim > 0) return 'flap';
  if (!player.grounded) return 'jump';
  if (player.stumble > 0) return 'hurt';
  return 'run';
}

export function hitbox(player) {
  const sliding = player.sliding > 0 || player.hiding > 0;
  const boxW = Math.max(24, player.w - (sliding ? 20 : 36));
  const boxH = Math.max(20, player.h - (sliding ? 8 : 22));
  const top = player.y + (sliding ? 4 : 14);
  const cx = PLAYER_X + (sliding ? 12 : 0);
  return { x: cx - boxW / 2, y: top, w: boxW, h: boxH };
}

export function resolveDown(player, actions) {
  if (actions.jumpEdge) player.ignoreDown = true;
  if (!actions.downHeld) player.ignoreDown = false;
  return actions.downHeld && !player.ignoreDown;
}

export function stepPlayer(player, dt, actions) {
  const events = { jumped: false, flapped: false, slid: false };

  const down = resolveDown(player, actions);

  if (player.hiding > 0) {
    player.vy = 0;
    player.grounded = true;
    player.sliding = 0;
    player.h = PHYS.slideH;
    player.w = PHYS.slideW;
    player.y = GROUND - player.h;
    return events;
  }

  if (player.grounded) {
    player.coyote = PHYS.coyote;
    player.flaps = PHYS.maxFlaps;
  } else {
    player.coyote -= dt;
  }

  if (actions.jumpEdge) player.buffer = PHYS.buffer;
  else player.buffer = Math.max(0, player.buffer - dt);

  if (player.buffer > 0 && (player.grounded || player.coyote > 0)) {
    player.vy = PHYS.jumpV;
    player.grounded = false;
    player.coyote = 0;
    player.buffer = 0;
    player.sliding = 0;
    events.jumped = true;
  } else if (actions.jumpEdge && !player.grounded && player.flaps > 0) {
    player.vy = Math.min(player.vy, PHYS.flapV);
    player.flaps -= 1;
    player.flapAnim = 0.3;
    events.flapped = true;
  }

  if (actions.jumpRelease && !actions.jumpEdge && player.vy < 0) player.vy *= 0.46;

  if (!events.jumped && down && player.grounded) {
    const was = player.sliding;
    player.sliding = Math.min(0.85, player.sliding + dt);
    player.h = PHYS.slideH;
    player.w = PHYS.slideW;
    player.y = GROUND - player.h;
    player.vy = 0;
    player.grounded = true;
    events.slid = was === 0;
  } else if (!events.jumped && down && !player.grounded) {
    player.vy = Math.max(player.vy, 760);
    player.sliding = 0;
  } else {
    player.sliding = 0;
  }

  player.vy = Math.min(1100, player.vy + PHYS.gravity * dt);
  if (!player.grounded || player.vy < 0) player.y += player.vy * dt;

  const sliding = player.sliding > 0;
  player.h = sliding ? PHYS.slideH : PHYS.standH;
  player.w = sliding ? PHYS.slideW : PHYS.standW;
  const floor = GROUND - player.h;
  if (player.y >= floor && player.vy >= 0) {
    player.y = floor;
    player.vy = 0;
    player.grounded = true;
    if (down && player.hiding <= 0) {
      player.sliding = Math.max(player.sliding, dt);
      player.h = PHYS.slideH;
      player.w = PHYS.slideW;
      player.y = GROUND - player.h;
    }
  } else {
    player.grounded = player.sliding > 0 && player.vy === 0;
  }

  if (player.flapAnim > 0) player.flapAnim -= dt;
  return events;
}

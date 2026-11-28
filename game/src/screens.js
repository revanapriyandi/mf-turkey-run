// Title, pause, and the two endings. The cast is the same drawing code as the run.

import { CREAM, FONT_DISPLAY, FONT_UI, GOLD, PLAYER_X } from './config.js';
import { drawHollis } from './draw-hollis.js';
import { drawPip } from './draw-pip.js';
import { drawProp } from './draw-props.js';
import { strokeText } from './ink.js';

export function runButton() {
  return { x: 72, y: 300, w: 250, h: 72 };
}

export function againButton() {
  return { x: 500, y: 500, w: 280, h: 74 };
}

export function drawTitle(ctx, time) {
  strokeText(ctx, 'THANKSGIVING MORNING', 72, 150, 22, FONT_UI, CREAM, 'left');
  strokeText(ctx, 'FEASTBREAK', 68, 230, 92, FONT_DISPLAY, CREAM, 'left');
  strokeText(ctx, 'Outrun Hollis. Reach the woods.', 72, 276, 24, FONT_DISPLAY, GOLD, 'left');

  const oven = { kind: 'oven', y: 500, w: 176, h: 124 };
  drawProp(ctx, oven, 590, time);
  const knife = { kind: 'knife-high', y: 548, w: 110, h: 52 };
  drawProp(ctx, knife, 800, time);

  drawPip(ctx, 250, 624, 'run', time, false, 1.7);
  drawHollis(ctx, 1088, 624, time, 'knife', 'chase', 1.45);

  button(ctx, runButton(), 'RUN');
  const lines = [
    'Jump the hay and the oven.',
    'Slide under the carving knife.',
    'Sprint, or hide in a bush.',
  ];
  for (let i = 0; i < lines.length; i += 1) {
    strokeText(ctx, lines[i], 760, 168 + i * 28, 20, FONT_UI, CREAM, 'left');
  }
  strokeText(ctx, 'Space or click.   M mutes.   Esc pauses.', 72, 690, 18, FONT_UI, CREAM, 'left');
}

export function drawPause(ctx) {
  dim(ctx);
  strokeText(ctx, 'PAUSED', 640, 300, 84, FONT_DISPLAY, CREAM, 'center');
  strokeText(ctx, 'Esc or Space — back to the run', 640, 360, 24, FONT_UI, GOLD, 'center');
}

export function drawEnding(ctx, run, time) {
  dim(ctx);
  const free = run.ending === 'free';
  if (free) {
    drawPip(ctx, PLAYER_X, 560, 'jump', time, false);
    strokeText(ctx, 'ESCAPED', 640, 250, 92, FONT_DISPLAY, CREAM, 'center');
    const gap = run.farmer.gap.toFixed(1);
    strokeText(ctx, `The woods. Hollis was ${gap}m back.`, 640, 310, 28, FONT_DISPLAY, GOLD, 'center');
    if (run.feathers === 1 || run.farmer.gap < 4) {
      strokeText(ctx, 'A NARROW ESCAPE', 640, 356, 22, FONT_UI, '#f4e6c8', 'center');
    }
  } else {
    drawHollis(ctx, 840, 600, time, 'knife', 'chase');
    drawPip(ctx, 460, 610, 'hurt', time, false);
    strokeText(ctx, 'CAUGHT', 640, 230, 92, FONT_DISPLAY, CREAM, 'center');
    const line = run.ending === 'downed'
      ? 'No feathers left. The oven is still lit.'
      : 'Hollis got the tail. Dinner is on.';
    strokeText(ctx, line, 640, 292, 26, FONT_DISPLAY, GOLD, 'center');
  }
  strokeText(ctx, `SCORE  ${run.score}`, 640, 430, 36, FONT_DISPLAY, CREAM, 'center');
  strokeText(ctx, `BEST  ${Math.max(run.best, run.score)}`, 640, 474, 22, FONT_UI, GOLD, 'center');
  button(ctx, againButton(), 'RUN AGAIN');
  ctx.fillStyle = CREAM;
  ctx.font = `700 16px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText('The yard deals a new path every run.', 640, 670);
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(42, 24, 18, 0.45)';
  ctx.fillRect(0, 0, 1280, 720);
}

function button(ctx, box, label) {
  ctx.fillStyle = '#9a3040';
  ctx.fillRect(box.x + 4, box.y + 5, box.w, box.h);
  ctx.fillStyle = '#b84352';
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.strokeStyle = '#2a1812';
  ctx.lineWidth = 3;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  ctx.fillStyle = '#f4e6c8';
  ctx.font = `700 32px ${FONT_DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, box.x + box.w / 2, box.y + box.h / 2 + 2);
  ctx.textBaseline = 'alphabetic';
}

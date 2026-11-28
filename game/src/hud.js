// The run's instruments: feathers, stage, score, sprint, and how far Hollis is behind.

import { CREAM, FONT_DISPLAY, FONT_UI, INK, METER, STAGE, stageLabel } from './config.js';
import { strokeText } from './ink.js';
import { screenX } from './obstacles.js';

export function drawHud(ctx, run) {
  ctx.fillStyle = '#6b412c';
  ctx.fillRect(0, 0, 1280, 78);
  ctx.fillStyle = '#f4e6c8';
  ctx.fillRect(0, 74, 1280, 4);

  for (let i = 0; i < 3; i += 1) {
    drawFeather(ctx, 28 + i * 28, 38, i < run.feathers);
  }
  ctx.fillStyle = CREAM;
  ctx.font = `700 14px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.fillText('FEATHERS', 112, 32);

  const sprintW = 150;
  ctx.fillStyle = '#3a2618';
  ctx.fillRect(28, 48, sprintW, 10);
  ctx.fillStyle = run.sprinting ? '#f0c36a' : '#e8943a';
  ctx.fillRect(28, 48, sprintW * run.stamina, 10);
  ctx.strokeStyle = INK;
  ctx.strokeRect(28, 48, sprintW, 10);
  ctx.fillStyle = CREAM;
  ctx.font = `700 11px ${FONT_UI}`;
  ctx.fillText('SPRINT', 186, 58);

  strokeText(ctx, stageLabel(run.stage), 640, 48, 32, FONT_DISPLAY, CREAM, 'center');

  ctx.textAlign = 'right';
  ctx.fillStyle = CREAM;
  ctx.font = `700 14px ${FONT_UI}`;
  ctx.fillText('SCORE', 1248, 26);
  ctx.font = `700 28px ${FONT_DISPLAY}`;
  ctx.fillText(String(run.score), 1248, 58);
  if (run.combo > 1) {
    ctx.fillStyle = '#f0c36a';
    ctx.font = `700 16px ${FONT_UI}`;
    ctx.fillText(`x${run.combo}`, 1100, 58);
  }

  drawTrack(ctx, run);

  if (run.tutorial) {
    strokeText(ctx, run.tutorial, 640, 118, 22, FONT_UI, CREAM, 'center');
  }
  if (run.banner && run.banner.life > 0) {
    const size = run.banner.kind === 'stage' ? 64 : 54;
    strokeText(ctx, run.banner.text, 640, 210, size, FONT_DISPLAY, run.banner.kind === 'good' ? '#f0c36a' : '#fff4ea', 'center');
  }

  for (let i = 0; i < run.popups.length; i += 1) {
    const pop = run.popups[i];
    ctx.globalAlpha = Math.max(0, pop.life);
    ctx.font = `700 20px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, screenX(pop.x, run.distance), pop.y);
    ctx.globalAlpha = 1;
  }
}

function drawFeather(ctx, x, y, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.4);
  ctx.fillStyle = full ? '#f4e6c8' : '#3a2618';
  ctx.strokeStyle = full ? INK : '#2a1812';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawTrack(ctx, run) {
  const x = 220;
  const y = 688;
  const w = 840;
  ctx.fillStyle = 'rgba(42, 24, 18, 0.55)';
  ctx.fillRect(x, y, w, 16);
  const meters = run.distance / METER;
  const t = Math.min(1, meters / STAGE.escape);
  ctx.fillStyle = '#f0c36a';
  ctx.fillRect(x, y, w * t, 16);
  ctx.strokeStyle = CREAM;
  ctx.strokeRect(x, y, w, 16);

  const marks = [
    ['YARD', 0],
    ['BARN', STAGE.yardEnd / STAGE.escape],
    ['KITCHEN', STAGE.barnEnd / STAGE.escape],
    ['WOODS', 1],
  ];
  ctx.font = `700 12px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = CREAM;
  for (let i = 0; i < marks.length; i += 1) {
    const mx = x + w * marks[i][1];
    ctx.fillRect(mx - 1, y - 3, 2, 22);
    ctx.fillText(marks[i][0], mx, y - 8);
  }

  const pip = x + w * t;
  ctx.fillStyle = '#c47a45';
  ctx.beginPath();
  ctx.arc(pip, y + 8, 7, 0, Math.PI * 2);
  ctx.fill();
  const farmerT = Math.max(0, (meters - run.farmer.gap) / STAGE.escape);
  const fx = x + w * farmerT;
  ctx.fillStyle = '#3a5274';
  ctx.beginPath();
  ctx.arc(fx, y + 8, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = `700 14px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = CREAM;
  ctx.fillText(`${Math.floor(meters)}m`, 28, 702);
  ctx.textAlign = 'right';
  ctx.fillText(`Hollis ${run.farmer.gap.toFixed(1)}m`, 1252, 702);
}

export function drawMotes(ctx, run) {
  for (let i = 0; i < run.motes.length; i += 1) {
    const mote = run.motes[i];
    ctx.globalAlpha = Math.max(0, mote.life * 2);
    ctx.fillStyle = mote.color;
    ctx.beginPath();
    ctx.arc(screenX(mote.x, run.distance), mote.y, mote.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

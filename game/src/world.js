// Backdrops for the yard, the barn, the kitchen, and the woods past the door.
// The foreground props are separate; this is only the place Pip is running through.

import { GROUND, METER, PLAYER_X, STAGE, stageOf } from './config.js';
import { paint } from './ink.js';

export function drawWorld(ctx, run) {
  const meters = run.distance / METER;
  let stage = 'yard';
  if (run.phase === 'end' && run.ending === 'free') stage = 'woods';
  else if (run.phase === 'play' || run.phase === 'pause' || run.phase === 'end') stage = stageOf(meters);
  if (run.phase === 'title') stage = 'yard';

  if (stage === 'yard' || stage === 'title') drawYard(ctx, run.distance);
  else if (stage === 'barn') drawBarn(ctx, run.distance);
  else if (stage === 'woods') drawWoods(ctx, run.distance);
  else drawKitchen(ctx, run.distance, meters);

  if (stage === 'kitchen' && meters > STAGE.escape - STAGE.clear) {
    drawWoodsDoor(ctx, run.distance, meters);
  }
}

function sky(ctx, top, mid, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, GROUND);
}

function band(distance, spacing, draw) {
  const left = distance - PLAYER_X - 40;
  const start = Math.floor(left / spacing) * spacing;
  for (let world = start; world < distance + 1280; world += spacing) {
    draw(world - distance + PLAYER_X, world);
  }
}

function drawYard(ctx, distance) {
  sky(ctx, '#f3b183', '#f7d3a8', '#ffe6c2');
  ctx.fillStyle = '#fff4df';
  ctx.beginPath();
  ctx.arc(1040, 120, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 244, 223, 0.45)';
  ctx.beginPath();
  ctx.arc(1040, 120, 70, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#c47a8a';
  band(distance * 0.12, 420, (sx) => {
    ctx.beginPath();
    ctx.moveTo(sx, 360);
    ctx.lineTo(sx + 180, 250);
    ctx.lineTo(sx + 360, 360);
    ctx.fill();
  });
  ctx.fillStyle = '#8d4a55';
  band(distance * 0.28, 360, (sx) => {
    ctx.beginPath();
    ctx.moveTo(sx, 430);
    ctx.quadraticCurveTo(sx + 80, 300, sx + 200, 430);
    ctx.fill();
  });

  band(distance * 0.45, 520, (sx, world) => {
    if (Math.floor(world / 520) % 3 === 0 && sx > 720) drawHouse(ctx, sx + 40, 250);
    else if (sx > 460) drawTree(ctx, sx + 80, 300, 1);
  });

  ctx.fillStyle = '#6d8a3c';
  ctx.fillRect(0, GROUND - 18, 1280, 28);
  ctx.fillStyle = '#6b412c';
  ctx.fillRect(0, GROUND, 1280, 720 - GROUND);
  ctx.fillStyle = '#7d5338';
  band(distance, 48, (sx) => {
    ctx.fillRect(sx, GROUND + 8, 22, 4);
  });
  band(distance * 0.8, 220, (sx, world) => {
    if (Math.floor(world / 220) % 2 === 0) drawPumpkin(ctx, sx, GROUND - 8);
  });
}

function drawHouse(ctx, x, y) {
  paint(ctx, '#f4e6c8', () => ctx.rect(x, y + 40, 150, 120));
  paint(ctx, '#8d3a32', () => {
    ctx.moveTo(x - 16, y + 48);
    ctx.lineTo(x + 75, y);
    ctx.lineTo(x + 166, y + 48);
    ctx.closePath();
  });
  ctx.fillStyle = '#f0c36a';
  ctx.fillRect(x + 28, y + 70, 28, 34);
  ctx.fillStyle = '#ff7a2a';
  ctx.globalAlpha = 0.85;
  ctx.fillRect(x + 96, y + 78, 30, 26);
  ctx.globalAlpha = 1;
  paint(ctx, '#5c3a28', () => ctx.rect(x + 108, y + 18, 12, 28));
  ctx.fillStyle = 'rgba(90, 90, 90, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x + 114, y - 10, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawTree(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  paint(ctx, '#5c3a28', () => ctx.rect(-8, 20, 16, 70));
  paint(ctx, '#c45c28', () => ctx.arc(0, 10, 36, 0, Math.PI * 2));
  paint(ctx, '#e8943a', () => ctx.arc(24, 18, 22, 0, Math.PI * 2));
  ctx.restore();
}

function drawPumpkin(ctx, x, y) {
  paint(ctx, '#d97830', () => ctx.ellipse(x, y - 12, 16, 12, 0, 0, Math.PI * 2));
  ctx.strokeStyle = '#8d3a32';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 22);
  ctx.lineTo(x, y - 4);
  ctx.stroke();
  paint(ctx, '#3f5a2a', () => ctx.rect(x - 2, y - 28, 4, 8));
}

function drawBarn(ctx, distance) {
  sky(ctx, '#3a241c', '#6b3a28', '#a86848');
  ctx.fillStyle = 'rgba(244, 214, 160, 0.13)';
  ctx.beginPath();
  ctx.moveTo(180, 0);
  ctx.lineTo(300, 0);
  ctx.lineTo(250, GROUND);
  ctx.lineTo(150, GROUND);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(860, 0);
  ctx.lineTo(980, 0);
  ctx.lineTo(940, GROUND);
  ctx.lineTo(820, GROUND);
  ctx.fill();

  ctx.fillStyle = '#4a2c22';
  band(distance * 0.4, 280, (sx) => {
    ctx.fillRect(sx, 70, 26, GROUND - 70);
  });
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(0, 86, 1280, 18);

  ctx.fillStyle = '#c4a574';
  band(distance * 0.55, 300, (sx) => {
    ctx.fillRect(sx, GROUND - 70, 70, 36);
  });

  ctx.fillStyle = '#8d6a3a';
  ctx.fillRect(0, GROUND - 8, 1280, 720 - GROUND + 8);
  ctx.fillStyle = '#c9a15b';
  band(distance, 36, (sx) => ctx.fillRect(sx, GROUND + 16, 16, 3));
}

function drawKitchen(ctx, distance, meters) {
  sky(ctx, '#6e2434', '#9a3040', '#c46a62');
  ctx.fillStyle = '#f4e6c8';
  ctx.fillRect(0, 300, 1280, GROUND - 300);
  ctx.strokeStyle = '#e4d2b0';
  ctx.lineWidth = 2;
  for (let y = 320; y < GROUND; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }

  band(distance * 0.35, 240, (sx) => {
    paint(ctx, '#b8734a', () => ctx.ellipse(sx + 30, 150, 26, 18, 0, 0, Math.PI * 2));
    ctx.strokeStyle = '#2a1812';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx + 30, 40);
    ctx.lineTo(sx + 30, 132);
    ctx.stroke();
  });

  ctx.fillStyle = '#2e2926';
  ctx.fillRect(0, GROUND, 1280, 720 - GROUND);
  const tile = 40;
  band(distance, tile, (sx, world) => {
    const alt = Math.floor(world / tile) % 2;
    ctx.fillStyle = alt ? '#3a3330' : '#4a403c';
    ctx.fillRect(sx, GROUND, tile, 28);
  });
  ctx.fillStyle = '#2e2926';
  ctx.fillRect(0, GROUND + 28, 1280, 720 - GROUND - 28);

  if (meters > STAGE.escape - 40) {
    ctx.fillStyle = '#f4e6c8';
    ctx.font = '700 18px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('the woods are ahead', 1240, 270);
  }
}

function drawWoodsDoor(ctx, distance, meters) {
  const open = (meters - (STAGE.escape - STAGE.clear)) / STAGE.clear;
  const x = 980 + (1 - Math.min(1, open)) * 200 - (distance % 1);
  ctx.fillStyle = '#1e3a24';
  ctx.fillRect(x, 180, 320, GROUND - 180);
  ctx.fillStyle = '#6d8a3c';
  ctx.beginPath();
  ctx.arc(x + 70, 250, 50, 0, Math.PI * 2);
  ctx.arc(x + 150, 230, 60, 0, Math.PI * 2);
  ctx.arc(x + 230, 260, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4e6c8';
  ctx.font = '700 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WOODS', x + 150, 420);
}

function drawWoods(ctx, distance) {
  sky(ctx, '#f7d7a8', '#d7e2b4', '#b7c98a');
  band(distance * 0.2, 180, (sx) => {
    paint(ctx, '#2f4a28', () => ctx.arc(sx, 250, 70, 0, Math.PI * 2));
  });
  band(distance * 0.45, 150, (sx) => {
    paint(ctx, '#3f5a2a', () => ctx.arc(sx, 320, 54, 0, Math.PI * 2));
    paint(ctx, '#5c3a28', () => ctx.rect(sx - 8, 340, 16, GROUND - 340));
  });
  ctx.fillStyle = '#6d8a3c';
  ctx.fillRect(0, GROUND - 10, 1280, 720 - GROUND + 10);
  ctx.fillStyle = '#f6e2b8';
  ctx.beginPath();
  ctx.arc(180, 140, 36, 0, Math.PI * 2);
  ctx.fill();
}

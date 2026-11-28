// Hollis the farmer. Pitchfork on the farm, carving knife once the kitchen starts.

import { paint } from './ink.js';

export function drawHollis(ctx, footX, footY, time, tool, mood, scale) {
  ctx.save();
  ctx.translate(footX, footY);
  ctx.scale(scale || 1, scale || 1);
  const step = Math.sin(time * 11);
  ctx.fillStyle = 'rgba(42, 24, 18, 0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 28, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  drawBoot(ctx, -12, step);
  drawBoot(ctx, 10, -step);

  paint(ctx, '#3a5274', () => {
    ctx.moveTo(-22, -78);
    ctx.lineTo(22, -78);
    ctx.lineTo(18, -18);
    ctx.lineTo(-16, -18);
    ctx.closePath();
  });
  paint(ctx, '#f4e6c8', () => {
    ctx.roundRect(-16, -96, 32, 28, 4);
  });
  ctx.strokeStyle = '#2a1812';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.lineTo(0, -70);
  ctx.stroke();

  paint(ctx, '#f0c8a4', () => {
    ctx.arc(2, -112, 16, 0, Math.PI * 2);
  });
  paint(ctx, '#5c4636', () => {
    ctx.ellipse(2, -100, 14, 7, 0, 0, Math.PI);
  });
  paint(ctx, '#c9a15b', () => {
    ctx.ellipse(2, -128, 22, 8, 0, 0, Math.PI * 2);
    ctx.rect(-20, -128, 44, 8);
  });
  paint(ctx, '#8d5a2b', () => {
    ctx.rect(-2, -146, 6, 18);
  });

  ctx.fillStyle = '#2a1812';
  ctx.fillRect(-6, -116, 4, 3);
  ctx.fillRect(6, -116, 4, 3);
  if (mood === 'search') {
    ctx.strokeStyle = '#2a1812';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(8, -108, 6, 0.2, 1.2);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(20, -88);
  ctx.rotate(tool === 'knife' ? 0.95 : 0.45 + Math.sin(time * 11) * 0.08);
  if (tool === 'knife') drawCarver(ctx);
  else drawFork(ctx);
  ctx.restore();

  ctx.restore();
}

function drawBoot(ctx, x, swing) {
  ctx.save();
  ctx.translate(x, -16);
  ctx.rotate(swing * 0.35);
  paint(ctx, '#3a2618', () => {
    ctx.roundRect(-8, 0, 16, 16, 3);
    ctx.roundRect(-4, 12, 18, 6, 2);
  });
  ctx.restore();
}

function drawFork(ctx) {
  paint(ctx, '#6b4226', () => {
    ctx.roundRect(-3, 0, 6, 78, 2);
  });
  paint(ctx, '#d5d8df', () => {
    ctx.rect(-16, -28, 4, 32);
    ctx.rect(-2, -36, 4, 40);
    ctx.rect(12, -28, 4, 32);
    ctx.rect(-16, -4, 32, 5);
  });
}

function drawCarver(ctx) {
  paint(ctx, '#6b4226', () => {
    ctx.roundRect(-4, 8, 10, 28, 2);
  });
  paint(ctx, '#e7ebf2', () => {
    ctx.moveTo(-6, 10);
    ctx.lineTo(8, 8);
    ctx.lineTo(4, -48);
    ctx.lineTo(-4, -36);
    ctx.closePath();
  });
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-2, -30, 2, 24);
}

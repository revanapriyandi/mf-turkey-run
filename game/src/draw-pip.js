// Pip, the turkey, drawn from the feet up. Poses match the hitbox in player.js.

import { paint } from './ink.js';

const TAIL = ['#7a3030', '#a84428', '#d97830', '#e7b04a', '#f6e2b8'];

export function drawPip(ctx, footX, footY, pose, time, flash, scale) {
  ctx.save();
  ctx.translate(footX, footY);
  ctx.scale(scale || 1, scale || 1);
  if (flash) ctx.globalAlpha = 0.45 + (Math.sin(time * 36) > 0 ? 0.4 : 0);
  const bob = pose === 'run' ? Math.sin(time * 14) * 3.2 : 0;
  ctx.translate(pose === 'slide' || pose === 'hide' ? 20 : 0, bob);
  if (pose === 'slide' || pose === 'hide') ctx.rotate(-0.42);
  if (pose === 'hurt') ctx.rotate(0.2);
  if (pose === 'jump') ctx.rotate(-0.08);

  ctx.fillStyle = 'rgba(42, 24, 18, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 4, pose === 'slide' ? 34 : 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const leg = pose === 'run' ? Math.sin(time * 14) : pose === 'jump' || pose === 'flap' ? 0.6 : 0;
  if (pose !== 'slide' && pose !== 'hide') {
    drawLeg(ctx, -8, leg);
    drawLeg(ctx, 10, -leg);
  }

  for (let i = 0; i < TAIL.length; i += 1) {
    ctx.save();
    ctx.translate(-16, -50);
    ctx.rotate(-1.05 + i * 0.32);
    paint(ctx, TAIL[i], () => {
      ctx.ellipse(0, -22, 11, 24, 0, 0, Math.PI * 2);
    });
    ctx.restore();
  }

  paint(ctx, '#c47a45', () => {
    ctx.ellipse(2, -46, 34, 26, 0, 0, Math.PI * 2);
  });
  paint(ctx, '#f4e6c8', () => {
    ctx.ellipse(8, -40, 16, 14, 0.2, 0, Math.PI * 2);
  });

  const wingLift = pose === 'flap' ? -0.9 : pose === 'jump' ? -0.35 : Math.sin(time * 14) * 0.15;
  ctx.save();
  ctx.translate(4, -48);
  ctx.rotate(0.4 + wingLift);
  paint(ctx, '#a86432', () => {
    ctx.ellipse(16, 6, 18, 10, 0, 0, Math.PI * 2);
  });
  ctx.restore();

  paint(ctx, '#e0b07a', () => {
    ctx.moveTo(20, -58);
    ctx.quadraticCurveTo(28, -78, 30, -86);
    ctx.lineTo(22, -84);
    ctx.quadraticCurveTo(18, -70, 16, -58);
    ctx.closePath();
  });

  paint(ctx, '#f0d2a4', () => {
    ctx.arc(36, -92, 13, 0, Math.PI * 2);
  });
  paint(ctx, '#9a3040', () => {
    ctx.ellipse(40, -80, 5, 8, 0.3, 0, Math.PI * 2);
  });
  paint(ctx, '#e7b04a', () => {
    ctx.moveTo(46, -94);
    ctx.lineTo(62, -90);
    ctx.lineTo(46, -86);
    ctx.closePath();
  });
  ctx.fillStyle = '#2a1812';
  ctx.beginPath();
  ctx.arc(40, -95, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff8ea';
  ctx.beginPath();
  ctx.arc(39, -96, 0.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawLeg(ctx, x, swing) {
  ctx.save();
  ctx.translate(x, -16);
  ctx.rotate(swing * 0.6);
  ctx.strokeStyle = '#e7b04a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 16);
  ctx.lineTo(8, 16);
  ctx.stroke();
  ctx.restore();
}

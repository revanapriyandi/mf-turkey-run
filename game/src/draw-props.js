// Obstacles and pickups. The drawing sits inside the same box the collision uses.

import { paint } from './ink.js';

export function drawProp(ctx, item, sx, time) {
  const { kind, y, w, h } = item;
  ctx.save();
  ctx.translate(sx, y);
  if (kind === 'hay') drawHay(ctx, w, h);
  else if (kind === 'fence') drawFence(ctx, w, h);
  else if (kind === 'mud') drawMud(ctx, w, h);
  else if (kind === 'bush') drawBush(ctx, w, h, time);
  else if (kind === 'beam') drawBeam(ctx, w, h);
  else if (kind === 'fork') drawPlantedFork(ctx, w, h);
  else if (kind === 'sack') drawSack(ctx, w, h);
  else if (kind === 'stall') drawStall(ctx, w, h);
  else if (kind === 'oven') drawOven(ctx, w, h, time);
  else if (kind === 'pot') drawPot(ctx, w, h);
  else if (kind === 'knife-high' || kind === 'knife-low') drawFlyingKnife(ctx, w, h, time);
  else if (kind === 'corn') drawCorn(ctx, w, h);
  else if (kind === 'berry') drawBerry(ctx, w, h);
  else if (kind === 'pantry') drawPantry(ctx, w, h);
  ctx.restore();
}

function drawHay(ctx, w, h) {
  paint(ctx, '#e0b15a', () => ctx.roundRect(0, 0, w, h, 8));
  ctx.strokeStyle = '#8d6230';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(8, (h / 4) * i);
    ctx.lineTo(w - 8, (h / 4) * i);
    ctx.stroke();
  }
}

function drawFence(ctx, w, h) {
  paint(ctx, '#f4e6c8', () => {
    ctx.rect(4, 0, w - 8, h);
  });
  paint(ctx, '#8d6230', () => {
    ctx.rect(-6, 18, w + 12, 8);
    ctx.rect(-6, h - 36, w + 12, 8);
  });
}

function drawMud(ctx, w, h) {
  ctx.fillStyle = '#5c3a28';
  ctx.beginPath();
  ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5340';
  ctx.beginPath();
  ctx.ellipse(w * 0.35, h * 0.45, w * 0.18, h * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBush(ctx, w, h, time) {
  const sway = Math.sin(time * 2) * 2;
  paint(ctx, '#3f5a2a', () => ctx.ellipse(w * 0.5 + sway, h * 0.62, w * 0.48, h * 0.4, 0, 0, Math.PI * 2));
  paint(ctx, '#6d8a3c', () => ctx.ellipse(w * 0.32, h * 0.48, w * 0.28, h * 0.32, 0, 0, Math.PI * 2));
  paint(ctx, '#87a34e', () => ctx.ellipse(w * 0.68, h * 0.42, w * 0.26, h * 0.28, 0, 0, Math.PI * 2));
  paint(ctx, '#c45c28', () => ctx.arc(w * 0.7, h * 0.3, 5, 0, Math.PI * 2));
}

function drawBeam(ctx, w, h) {
  ctx.fillStyle = 'rgba(58, 28, 18, 0.28)';
  ctx.fillRect(0, 0, w, h - 22);
  paint(ctx, '#6b4226', () => ctx.rect(0, h - 28, w, 28));
  paint(ctx, '#8d5a32', () => {
    ctx.rect(18, 0, 14, h - 22);
    ctx.rect(w - 32, 0, 14, h - 22);
  });
}

function drawPlantedFork(ctx, w, h) {
  paint(ctx, '#6b4226', () => ctx.rect(w / 2 - 3, 20, 6, h - 20));
  paint(ctx, '#d5d8df', () => {
    ctx.rect(w / 2 - 16, 0, 4, 28);
    ctx.rect(w / 2 - 2, -6, 4, 34);
    ctx.rect(w / 2 + 12, 0, 4, 28);
    ctx.rect(w / 2 - 16, 22, 32, 5);
  });
}

function drawSack(ctx, w, h) {
  paint(ctx, '#c4a574', () => ctx.roundRect(0, 10, w, h - 10, 10));
  paint(ctx, '#a68455', () => {
    ctx.moveTo(w * 0.3, 10);
    ctx.lineTo(w * 0.5, 0);
    ctx.lineTo(w * 0.7, 10);
    ctx.closePath();
  });
  ctx.fillStyle = '#9a3040';
  ctx.font = '700 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FEED', w / 2, h * 0.62);
}

function drawStall(ctx, w, h) {
  paint(ctx, '#6b3a28', () => ctx.rect(0, 20, w, h - 20));
  paint(ctx, '#4a2818', () => {
    ctx.rect(0, 20, 10, h - 20);
    ctx.rect(w - 10, 20, 10, h - 20);
  });
  paint(ctx, '#8d5a32', () => ctx.rect(8, 0, w - 16, 16));
  ctx.fillStyle = '#2a1812';
  ctx.fillRect(w / 2 - 3, h * 0.55, 6, 10);
}

function drawOven(ctx, w, h, time) {
  paint(ctx, '#2e2926', () => ctx.roundRect(8, 16, w - 16, h - 28, 6));
  paint(ctx, '#1c1917', () => {
    ctx.rect(18, h - 16, 8, 16);
    ctx.rect(w - 26, h - 16, 8, 16);
  });
  const glow = 0.65 + Math.sin(time * 8) * 0.35;
  ctx.fillStyle = `rgba(255, 122, 42, ${glow})`;
  ctx.beginPath();
  ctx.roundRect(28, h * 0.42, w - 56, h * 0.38, 4);
  ctx.fill();
  ctx.strokeStyle = '#2a1812';
  ctx.stroke();
  paint(ctx, '#8d6230', () => ctx.rect(w - 22, h * 0.48, 8, 18));
  ctx.fillStyle = '#f4e6c8';
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN', w / 2, 36);
}

function drawPot(ctx, w, h) {
  paint(ctx, '#b8734a', () => ctx.ellipse(w / 2, h * 0.58, w * 0.42, h * 0.36, 0, 0, Math.PI * 2));
  paint(ctx, '#8d5434', () => ctx.rect(w / 2 - 8, 4, 16, 14));
  ctx.strokeStyle = '#2a1812';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(w * 0.08, h * 0.5, 8, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
}

function drawFlyingKnife(ctx, w, h, time) {
  const bob = Math.sin(time * 10) * 2;
  const mid = h * 0.5 + bob;
  ctx.strokeStyle = 'rgba(244, 230, 200, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, mid - 6);
  ctx.lineTo(6, mid);
  ctx.moveTo(-14, mid + 6);
  ctx.lineTo(8, mid + 1);
  ctx.stroke();
  paint(ctx, '#eef2f7', () => {
    ctx.moveTo(4, mid);
    ctx.lineTo(w - 24, mid - 6);
    ctx.lineTo(w - 20, mid + 6);
    ctx.closePath();
  });
  paint(ctx, '#6b4226', () => ctx.roundRect(w - 22, mid - 5, 20, 10, 2));
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(16, mid - 1.5, w * 0.28, 2);
}

function drawCorn(ctx, w, h) {
  paint(ctx, '#3f5a2a', () => ctx.ellipse(w * 0.5, h * 0.2, 6, 10, 0, 0, Math.PI * 2));
  paint(ctx, '#f0c36a', () => ctx.ellipse(w * 0.5, h * 0.58, w * 0.26, h * 0.34, 0.2, 0, Math.PI * 2));
  ctx.strokeStyle = '#c48a28';
  ctx.lineWidth = 1.4;
  for (let row = 0; row < 3; row += 1) {
    ctx.beginPath();
    ctx.moveTo(w * 0.34, h * (0.42 + row * 0.12));
    ctx.lineTo(w * 0.68, h * (0.38 + row * 0.12));
    ctx.stroke();
  }
}

function drawBerry(ctx, w, h) {
  const spots = [[0.35, 0.45], [0.58, 0.4], [0.46, 0.62], [0.66, 0.62]];
  for (let i = 0; i < spots.length; i += 1) {
    paint(ctx, '#9a3040', () => ctx.arc(spots[i][0] * w, spots[i][1] * h, 8, 0, Math.PI * 2));
  }
  ctx.strokeStyle = '#3f5a2a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.28);
  ctx.lineTo(w * 0.5, 2);
  ctx.stroke();
}

function drawPantry(ctx, w, h) {
  paint(ctx, '#f4e6c8', () => ctx.rect(0, 16, w, h - 16));
  paint(ctx, '#6b4226', () => ctx.rect(0, 0, w, 18));
  ctx.strokeStyle = '#2a1812';
  ctx.beginPath();
  ctx.moveTo(w / 2, 18);
  ctx.lineTo(w / 2, h);
  ctx.stroke();
  ctx.fillStyle = '#c9a15b';
  ctx.beginPath();
  ctx.arc(w * 0.38, h * 0.55, 3, 0, Math.PI * 2);
  ctx.arc(w * 0.62, h * 0.55, 3, 0, Math.PI * 2);
  ctx.fill();
}

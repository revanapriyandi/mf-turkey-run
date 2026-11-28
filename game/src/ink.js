// Shared stroke so Pip, Hollis, and the props sit in the same ink.

export const INK = '#2a1812';

export function paint(ctx, fill, build) {
  ctx.beginPath();
  build();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.stroke();
}

export function strokeText(ctx, text, x, y, size, font, fill, align) {
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = align || 'left';
  ctx.lineWidth = Math.max(3, size / 14);
  ctx.strokeStyle = INK;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

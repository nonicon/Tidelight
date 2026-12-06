// Mara, the lighthouse keeper's apprentice: a small cloaked figure who walks
// where the player clicks, drawn with simple shapes so she reads clearly by
// silhouette against every backdrop.

import { PALETTE } from './config.js';

// Mara's height in canvas pixels; her feet sit at (x, y).
export const MARA_HEIGHT = 86;

function drawCloak(ctx, bob, facing) {
  ctx.save();
  ctx.translate(0, bob);
  ctx.scale(facing, 1);
  // Cloak: a deep teal bell shape with a brass clasp.
  ctx.fillStyle = '#2e6b6b';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-20, -44, -8, -58);
  ctx.lineTo(8, -58);
  ctx.quadraticCurveTo(20, -44, 16, 0);
  ctx.quadraticCurveTo(0, 6, -16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#245454';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-12, -20, -6, -34);
  ctx.lineTo(-2, -10);
  ctx.quadraticCurveTo(-6, 4, -16, 0);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = '#2e6b6b';
  ctx.beginPath();
  ctx.arc(0, -66, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(3, -65, 8.5, 0, Math.PI * 2);
  ctx.fill();
  // Hair escaping the hood, and a red scarf.
  ctx.fillStyle = '#4a2f28';
  ctx.beginPath();
  ctx.arc(-2, -74, 7, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b34a3c';
  ctx.fillRect(-9, -56, 18, 5);
  ctx.beginPath();
  ctx.moveTo(8, -54);
  ctx.lineTo(16, -44);
  ctx.lineTo(12, -42);
  ctx.lineTo(7, -51);
  ctx.closePath();
  ctx.fill();
  // Brass clasp.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, -52, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Arms: one holds the satchel strap.
  ctx.strokeStyle = '#245454';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -46);
  ctx.lineTo(-14, -28);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, -46);
  ctx.lineTo(13, -30);
  ctx.stroke();
  // Satchel at her hip.
  ctx.fillStyle = '#7a5a3c';
  ctx.fillRect(-22, -30, 12, 14);
  ctx.strokeStyle = '#4a3226';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-22, -30, 12, 14);
  ctx.restore();
}

function drawLegs(ctx, walkPhase, moving) {
  const swing = moving ? Math.sin(walkPhase) * 7 : 0;
  ctx.strokeStyle = '#3a2f3d';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, -4);
  ctx.lineTo(-5 + swing, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(5, -4);
  ctx.lineTo(5 - swing, 0);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#241d2b';
  ctx.beginPath();
  ctx.ellipse(-5 + swing, 0, 6, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(5 - swing, 0, 6, 3, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Draw Mara standing at (x, y) with her feet at y. */
export function drawMara(ctx, x, y, facing, walkPhase, moving) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * -3 : 0;
  ctx.save();
  ctx.translate(x, y);
  // Soft shadow on the ground.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  drawLegs(ctx, walkPhase, moving);
  drawCloak(ctx, bob, facing);
  ctx.restore();
}

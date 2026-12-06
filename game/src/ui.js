// On-screen interface for Tidelight: the top bar with the objective, the
// dialogue bar, the title and ending screens, and the custom cursor that
// says what Mara will do where the mouse rests.

import { DIALOGUE, PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { roundRect } from './art.js';

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** The top bar: game title on the left, current objective, mute button. */
export function drawTopBar(ctx, objective, muted) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,14,28,0.72)';
  ctx.fillRect(0, 0, VIEW_WIDTH, 44);
  ctx.fillStyle = PALETTE.uiEdge;
  ctx.fillRect(0, 44, VIEW_WIDTH, 2);
  ctx.fillStyle = PALETTE.uiEdge;
  ctx.font = '700 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TIDELIGHT', 24, 24);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText(objective, 190, 24);
  // Mute button, top right: a small speaker drawn with paths, so it never
  // depends on a music glyph being in the font.
  ctx.fillStyle = 'rgba(244,234,210,0.12)';
  roundRect(ctx, VIEW_WIDTH - 52, 8, 30, 28, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(244,234,210,0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.uiText;
  ctx.beginPath();
  ctx.moveTo(VIEW_WIDTH - 44, 17);
  ctx.lineTo(VIEW_WIDTH - 38, 17);
  ctx.lineTo(VIEW_WIDTH - 33, 13);
  ctx.lineTo(VIEW_WIDTH - 33, 31);
  ctx.lineTo(VIEW_WIDTH - 38, 27);
  ctx.lineTo(VIEW_WIDTH - 44, 27);
  ctx.closePath();
  ctx.fill();
  if (muted) {
    ctx.strokeStyle = PALETTE.uiText;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(VIEW_WIDTH - 30, 16);
    ctx.lineTo(VIEW_WIDTH - 24, 28);
    ctx.moveTo(VIEW_WIDTH - 24, 16);
    ctx.lineTo(VIEW_WIDTH - 30, 28);
    ctx.stroke();
  } else {
    ctx.strokeStyle = PALETTE.uiText;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(VIEW_WIDTH - 31, 22, 4, -0.9, 0.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(VIEW_WIDTH - 31, 22, 7, -0.9, 0.9);
    ctx.stroke();
  }
  ctx.restore();
}

/** The dialogue bar with the speaker's name and the current line. */
export function drawDialogueBar(ctx, dialogue) {
  const line = dialogue.line;
  if (line === null) return;
  ctx.save();
  ctx.fillStyle = PALETTE.uiPanel;
  roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.uiEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const speakerColor = line.speaker === 'Bram' ? '#9fc4e8' : PALETTE.uiEdge;
  ctx.fillStyle = speakerColor;
  ctx.font = '700 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(line.speaker, DIALOGUE.x + 24, DIALOGUE.y + 28);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, line.text, DIALOGUE.width - 48);
  lines.forEach((text, index) => {
    ctx.fillText(text, DIALOGUE.x + 24, DIALOGUE.y + 56 + index * 22);
  });
  ctx.fillStyle = PALETTE.uiMuted;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', DIALOGUE.x + DIALOGUE.width - 20, DIALOGUE.y + DIALOGUE.height - 12);
  ctx.restore();
}

/** A small hint chip in the bottom-right corner. */
export function drawHintButton(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,14,28,0.72)';
  roundRect(ctx, VIEW_WIDTH - 120, VIEW_HEIGHT - 48, 104, 32, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = '600 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?  Hint', VIEW_WIDTH - 68, VIEW_HEIGHT - 31);
  ctx.restore();
}

/** The label chip that follows the cursor over a hotspot. */
export function drawCursorLabel(ctx, x, y, verb, label, selectedItemName) {
  const text = selectedItemName !== null
    ? `Use ${selectedItemName} on ${label}`
    : `${verb} ${label}`;
  ctx.save();
  ctx.font = '600 14px Georgia, serif';
  const width = ctx.measureText(text).width + 24;
  const chipX = Math.min(Math.max(8, x + 18), VIEW_WIDTH - width - 8);
  const chipY = Math.max(56, y - 40);
  ctx.fillStyle = 'rgba(20,14,28,0.88)';
  roundRect(ctx, chipX, chipY, width, 28, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.uiEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.uiText;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, chipX + 12, chipY + 15);
  ctx.restore();
}

/** A small golden pointer drawn at the mouse position. */
export function drawCursor(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = PALETTE.uiEdge;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 13, y + 15);
  ctx.lineTo(x + 8, y + 16);
  ctx.lineTo(x + 5, y + 22);
  ctx.lineTo(x + 2, y + 21);
  ctx.lineTo(x + 5, y + 15);
  ctx.lineTo(x, y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#241d2b';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

/** The title screen: the game's name over the painted cliff at dusk. */
export function drawTitleScreen(ctx, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,14,28,0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.glassGlow;
  ctx.font = '700 84px Georgia, serif';
  ctx.fillText('TIDELIGHT', VIEW_WIDTH / 2, 250);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('A point-and-click adventure on the edge of the sea', VIEW_WIDTH / 2, 300);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = PALETTE.uiMuted;
  ctx.fillText('The great lamp has gone dark, and the fishing fleet is coming home on this tide.', VIEW_WIDTH / 2, 360);
  ctx.fillText('Click to walk. Click people and things to talk, take and use. Your satchel is below.', VIEW_WIDTH / 2, 388);
  const pulse = 0.65 + 0.35 * Math.sin(time * 2.5);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.uiEdge;
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('— Click to begin —', VIEW_WIDTH / 2, 470);
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.uiMuted;
  ctx.font = '14px Georgia, serif';
  ctx.fillText('An original game. Painted and scored by hand, in the browser, with no downloads.', VIEW_WIDTH / 2, 640);
  ctx.restore();
}

/** The ending screen after the lamp is lit. */
export function drawEndingScreen(ctx, stats) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,14,28,0.45)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.glassGlow;
  ctx.font = '700 56px Georgia, serif';
  ctx.fillText('The Light Is Home', VIEW_WIDTH / 2, 250);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('The beam turns over the dark water, and every boat on the point finds its way in.', VIEW_WIDTH / 2, 300);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = PALETTE.uiMuted;
  ctx.fillText(`Mara lit the lamp in ${stats.minutes} minute${stats.minutes === 1 ? '' : 's'} and ${stats.clicks} clicks.`, VIEW_WIDTH / 2, 350);
  ctx.fillStyle = PALETTE.uiEdge;
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText('— Click to play again —', VIEW_WIDTH / 2, 430);
  ctx.restore();
}

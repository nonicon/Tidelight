// Painted backgrounds and item icons for Tidelight. Every backdrop is drawn
// fresh on the canvas with gradients and soft shapes — no image files are
// shipped — so the game has a hand-painted look and loads nothing.

import { GROUND_TOP, PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

// A small reusable grain tile, stamped faintly over each scene for texture.
let grainTile = null;
function getGrainTile() {
  if (grainTile !== null) return grainTile;
  const tile = document.createElement('canvas');
  tile.width = 128;
  tile.height = 128;
  const g = tile.getContext('2d');
  const image = g.createImageData(128, 128);
  for (let i = 0; i < image.data.length; i += 4) {
    const value = 110 + Math.floor(Math.random() * 40);
    image.data[i] = value;
    image.data[i + 1] = value;
    image.data[i + 2] = value;
    image.data[i + 3] = 14;
  }
  g.putImageData(image, 0, 0);
  grainTile = tile;
  return tile;
}

export function applyGrain(ctx) {
  const tile = getGrainTile();
  const pattern = ctx.createPattern(tile, 'repeat');
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.restore();
}

export function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function ellipse(ctx, x, y, radiusX, radiusY) {
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
  ctx.fill();
}

function softGlow(ctx, x, y, radius, color, alpha) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Sky, sea and cliffs (shared by the outdoor scene and the lamp-room window)
// ---------------------------------------------------------------------------

function paintSky(ctx, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 460);
  gradient.addColorStop(0, PALETTE.skyTop);
  gradient.addColorStop(0.55, PALETTE.skyMid);
  gradient.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_WIDTH, 460);
  // Low sun, half sunk behind the sea.
  softGlow(ctx, 980, 400, 220, PALETTE.sunCore, 0.9);
  ctx.fillStyle = PALETTE.sunCore;
  ellipse(ctx, 980, 400, 54, 54);
  // Early stars fading in overhead.
  ctx.fillStyle = 'rgba(255,244,214,0.85)';
  const stars = [[90, 70], [210, 130], [330, 60], [470, 110], [620, 55], [760, 120], [1120, 80], [1210, 160], [60, 200], [540, 180]];
  for (const [x, y] of stars) {
    const twinkle = 0.5 + 0.4 * Math.sin(time * 1.4 + x);
    ctx.globalAlpha = twinkle;
    ctx.fillRect(x, y, 2.5, 2.5);
  }
  ctx.globalAlpha = 1;
  // Slow clouds catching the last light.
  ctx.fillStyle = 'rgba(224,138,90,0.35)';
  ellipse(ctx, 300 + Math.sin(time * 0.05) * 12, 150, 150, 26);
  ellipse(ctx, 700 - Math.sin(time * 0.04) * 10, 110, 190, 30);
  ellipse(ctx, 1080, 200, 130, 22);
}

function paintSea(ctx, time) {
  const gradient = ctx.createLinearGradient(0, 420, 0, 620);
  gradient.addColorStop(0, PALETTE.seaLight);
  gradient.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 420, VIEW_WIDTH, 200);
  // Sun path glittering on the water.
  ctx.fillStyle = 'rgba(255,217,160,0.5)';
  for (let row = 0; row < 7; row += 1) {
    const y = 440 + row * 22;
    const width = 120 - row * 8 + Math.sin(time * 1.2 + row) * 14;
    const x = 980 - width / 2 + Math.sin(time * 0.8 + row * 2) * 8;
    ctx.fillRect(x, y, width, 3);
  }
  // Rolling wave lines.
  ctx.strokeStyle = 'rgba(220,235,245,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    const y = 455 + row * 30;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_WIDTH; x += 16) {
      const wave = Math.sin(x * 0.02 + time * 1.1 + row * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
}

function paintGulls(ctx, time) {
  ctx.strokeStyle = 'rgba(30,20,40,0.8)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  const gulls = [
    { x: 240 + Math.sin(time * 0.12) * 30, y: 130 + Math.sin(time * 0.5) * 8, size: 14 },
    { x: 420 + Math.sin(time * 0.09 + 2) * 24, y: 90 + Math.cos(time * 0.4) * 6, size: 11 },
    { x: 860 + Math.sin(time * 0.11 + 4) * 28, y: 170 + Math.sin(time * 0.6) * 7, size: 12 },
  ];
  for (const gull of gulls) {
    const flap = Math.sin(time * 6 + gull.x) * 4;
    ctx.beginPath();
    ctx.moveTo(gull.x - gull.size, gull.y + flap);
    ctx.quadraticCurveTo(gull.x - gull.size / 2, gull.y - 4, gull.x, gull.y);
    ctx.quadraticCurveTo(gull.x + gull.size / 2, gull.y - 4, gull.x + gull.size, gull.y + flap);
    ctx.stroke();
  }
}

function paintLighthouse(ctx, lit) {
  // Tower with red bands, a gallery and the lamp room at the top.
  const x = 150;
  const top = 150;
  const bottom = 580;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ellipse(ctx, x + 90, bottom + 4, 130, 14);
  ctx.fillStyle = PALETTE.lighthouseWhite;
  ctx.beginPath();
  ctx.moveTo(x - 18, bottom);
  ctx.lineTo(x + 8, top);
  ctx.lineTo(x + 96, top);
  ctx.lineTo(x + 122, bottom);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lighthouseRed;
  ctx.beginPath();
  ctx.moveTo(x - 8, 470);
  ctx.lineTo(x + 2, 380);
  ctx.lineTo(x + 102, 380);
  ctx.lineTo(x + 112, 470);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 2, 300);
  ctx.lineTo(x + 10, 230);
  ctx.lineTo(x + 94, 230);
  ctx.lineTo(x + 102, 300);
  ctx.closePath();
  ctx.fill();
  // Gallery railing and lamp room.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 6, top - 8, 116, 10);
  ctx.fillStyle = lit ? PALETTE.glassGlow : '#3a3348';
  roundRect(ctx, x + 18, top - 62, 68, 56, 6);
  ctx.fill();
  if (lit) softGlow(ctx, x + 52, top - 34, 90, PALETTE.glassGlow, 0.9);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.moveTo(x + 8, top - 62);
  ctx.lineTo(x + 52, top - 92);
  ctx.lineTo(x + 96, top - 62);
  ctx.closePath();
  ctx.fill();
  // Small round window and the tower door.
  ctx.fillStyle = '#2c2438';
  ellipse(ctx, x + 52, 330, 10, 14);
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, x + 34, bottom - 62, 36, 62, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x + 62, bottom - 34, 5, 5);
}

function paintCottage(ctx) {
  const x = 900;
  const y = 430;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ellipse(ctx, x + 110, y + 150, 150, 14);
  // Walls, roof and chimney with a wisp of smoke.
  ctx.fillStyle = PALETTE.cottageWall;
  ctx.fillRect(x, y, 220, 150);
  ctx.fillStyle = PALETTE.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(x - 24, y + 6);
  ctx.lineTo(x + 110, y - 84);
  ctx.lineTo(x + 244, y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b3a30';
  ctx.fillRect(x + 168, y - 118, 26, 60);
  ctx.fillStyle = 'rgba(230,220,205,0.5)';
  ellipse(ctx, x + 181, y - 138, 10, 16);
  ellipse(ctx, x + 186, y - 162, 13, 18);
  // Warm windows.
  ctx.fillStyle = PALETTE.glassGlow;
  roundRect(ctx, x + 24, y + 40, 44, 44, 4);
  ctx.fill();
  roundRect(ctx, x + 152, y + 40, 44, 44, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 24, y + 40, 44, 44);
  ctx.strokeRect(x + 152, y + 40, 44, 44);
  ctx.beginPath();
  ctx.moveTo(x + 46, y + 40);
  ctx.lineTo(x + 46, y + 84);
  ctx.moveTo(x + 174, y + 40);
  ctx.lineTo(x + 174, y + 84);
  ctx.stroke();
  // Door with a brass knob and a doormat.
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, x + 92, y + 62, 52, 88, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x + 132, y + 106, 6, 6);
  ctx.fillStyle = '#7a5a44';
  roundRect(ctx, x + 86, y + 152, 64, 12, 4);
  ctx.fill();
}

// ---------------------------------------------------------------------------
// Scenes
// ---------------------------------------------------------------------------

export function paintCliff(ctx, time, lit) {
  paintSky(ctx, time);
  paintSea(ctx, time);
  paintGulls(ctx, time);
  // Headland: dark cliff the cottage and lighthouse stand on.
  const gradient = ctx.createLinearGradient(0, 480, 0, VIEW_HEIGHT);
  gradient.addColorStop(0, PALETTE.cliffLight);
  gradient.addColorStop(1, PALETTE.cliffDark);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(300, 470, 640, 520);
  ctx.quadraticCurveTo(980, 560, VIEW_WIDTH, 510);
  ctx.lineTo(VIEW_WIDTH, VIEW_HEIGHT);
  ctx.lineTo(0, VIEW_HEIGHT);
  ctx.closePath();
  ctx.fill();
  // Tufts of grass and a winding path.
  ctx.fillStyle = PALETTE.grass;
  for (const [x, y, size] of [[120, 640, 26], [330, 620, 20], [560, 660, 24], [760, 630, 18], [1180, 640, 22], [60, 690, 20]]) {
    ellipse(ctx, x, y, size, size * 0.35);
  }
  ctx.fillStyle = '#8a7355';
  ctx.beginPath();
  ctx.moveTo(420, 700);
  ctx.quadraticCurveTo(560, 600, 700, 690);
  ctx.quadraticCurveTo(820, 640, 940, 690);
  ctx.lineTo(940, 720);
  ctx.lineTo(420, 720);
  ctx.closePath();
  ctx.fill();
  // A tide pool catching the sunset.
  ctx.fillStyle = 'rgba(77,126,166,0.85)';
  ellipse(ctx, 1150, 690, 90, 16);
  ctx.fillStyle = 'rgba(255,217,160,0.5)';
  ellipse(ctx, 1150, 688, 50, 7);
  paintLighthouse(ctx, lit);
  paintCottage(ctx);
  // The old lantern post by the path.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(640, 500, 8, 90);
  ctx.fillStyle = lit ? PALETTE.glassGlow : '#3a3348';
  roundRect(ctx, 628, 470, 32, 34, 4);
  ctx.fill();
  if (lit) softGlow(ctx, 644, 487, 60, PALETTE.glassGlow, 0.7);
  applyGrain(ctx);
}

export function paintCottageInterior(ctx, time) {
  // Warm lamplight interior.
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  gradient.addColorStop(0, '#3a2a33');
  gradient.addColorStop(0.6, '#6b4a38');
  gradient.addColorStop(1, '#4a3226');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // Wooden floorboards.
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(0, 560, VIEW_WIDTH, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 580; y < VIEW_HEIGHT; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_WIDTH, y);
    ctx.stroke();
  }
  // A round window with the dusk sea beyond it.
  ctx.fillStyle = '#241d2b';
  ellipse(ctx, 640, 170, 120, 120);
  ctx.fillStyle = PALETTE.skyLow;
  ellipse(ctx, 640, 170, 104, 104);
  ctx.fillStyle = PALETTE.seaDeep;
  ctx.beginPath();
  ctx.ellipse(640, 205, 104, 60, 0, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(640, 170, 112, 112, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(640, 58);
  ctx.lineTo(640, 282);
  ctx.moveTo(528, 170);
  ctx.lineTo(752, 170);
  ctx.stroke();
  // Framed portrait of Mara's mother, the keeper before Bram.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(180, 110, 110, 140);
  ctx.fillStyle = '#2b4a5c';
  ctx.fillRect(190, 120, 90, 120);
  ctx.fillStyle = '#e8c9a0';
  ellipse(ctx, 235, 165, 22, 26);
  ctx.fillStyle = '#7a4a52';
  ellipse(ctx, 235, 215, 34, 26);
  ctx.fillStyle = '#3a2f3d';
  ellipse(ctx, 235, 148, 26, 12);
  // The desk with the letter, an inkwell and a candle.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(880, 420, 300, 26);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(900, 446, 18, 130);
  ctx.fillRect(1142, 446, 18, 130);
  ctx.fillStyle = PALETTE.paper;
  ctx.save();
  ctx.translate(990, 400);
  ctx.rotate(-0.06);
  ctx.fillRect(0, 0, 110, 70);
  ctx.strokeStyle = '#5a4a3a';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(10, 14 + i * 13);
    ctx.lineTo(100 - i * 12, 14 + i * 13);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#2c2438';
  ellipse(ctx, 1130, 410, 12, 14);
  softGlow(ctx, 1080, 380, 70, '#ffb45e', 0.55);
  ctx.fillStyle = '#f4ead2';
  ellipse(ctx, 1080, 396, 5, 14);
  ctx.fillStyle = '#ffb45e';
  ellipse(ctx, 1080, 384, 4, 8);
  // The drawer chest.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(120, 420, 170, 150);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(132, 434, 146, 58);
  ctx.strokeRect(132, 500, 146, 58);
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, 205, 463, 8, 6);
  ellipse(ctx, 205, 529, 8, 6);
  // The oil can on the floor by the stove.
  ctx.fillStyle = '#3c3a44';
  ellipse(ctx, 460, 540, 34, 26);
  ctx.fillRect(486, 500, 10, 44);
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, 462, 512, 10, 6);
  // The old stove with a kettle.
  ctx.fillStyle = '#2c2c34';
  roundRect(ctx, 380, 430, 130, 140, 10);
  ctx.fill();
  ctx.fillStyle = '#1d1d24';
  roundRect(ctx, 405, 470, 80, 60, 6);
  ctx.fill();
  ctx.fillStyle = '#ff9a4a';
  ellipse(ctx, 445, 520, 22, 8);
  ctx.fillStyle = '#4a4a55';
  ellipse(ctx, 445, 420, 26, 20);
  // A woven rug.
  ctx.fillStyle = '#8a4a3c';
  ellipse(ctx, 640, 640, 190, 34);
  ctx.fillStyle = '#b34a3c';
  ellipse(ctx, 640, 640, 140, 24);
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, 640, 640, 90, 15);
  applyGrain(ctx);
}

export function paintLampRoom(ctx, time, lit) {
  // Night-blue tower room with the great lens in the middle.
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  gradient.addColorStop(0, '#141126');
  gradient.addColorStop(1, '#2b2350');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // Arched windows: the sea and the fleet's lights outside.
  for (const x of [150, 1130]) {
    ctx.fillStyle = '#0e0c1d';
    roundRect(ctx, x - 70, 90, 140, 260, 70);
    ctx.fill();
    ctx.fillStyle = PALETTE.skyMid;
    roundRect(ctx, x - 58, 102, 116, 236, 60);
    ctx.fill();
    ctx.fillStyle = PALETTE.seaDeep;
    ctx.fillRect(x - 58, 250, 116, 88);
    ctx.fillStyle = 'rgba(255,217,160,0.8)';
    for (const [lx, ly] of [[-30, 300], [10, 315], [35, 295]]) {
      ctx.fillRect(x + lx, ly, 4, 4);
    }
    ctx.strokeStyle = '#141126';
    ctx.lineWidth = 8;
    ctx.strokeRect(x - 70, 90, 140, 260);
  }
  // Stone floor and iron ribs.
  ctx.fillStyle = '#3a3348';
  ctx.fillRect(0, 560, VIEW_WIDTH, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW_WIDTH; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 40, VIEW_HEIGHT);
    ctx.stroke();
  }
  ctx.strokeStyle = '#241d2b';
  ctx.lineWidth = 14;
  for (const x of [320, 960]) {
    ctx.beginPath();
    ctx.moveTo(x, 60);
    ctx.lineTo(x - 60, 560);
    ctx.stroke();
  }
  // The great lamp: a bronze pedestal, a brass collar, and a tall Fresnel
  // lens of ringed glass with the wick at its heart.
  ctx.fillStyle = '#6b5a2e';
  ellipse(ctx, 640, 542, 120, 22);
  // Pedestal: dark bronze column with panels and rivets.
  ctx.fillStyle = '#4a3d24';
  ctx.fillRect(598, 428, 84, 112);
  ctx.fillStyle = '#5c4d2e';
  ctx.fillRect(606, 436, 68, 96);
  ctx.strokeStyle = '#2c2414';
  ctx.lineWidth = 2;
  ctx.strokeRect(606, 436, 68, 96);
  ctx.beginPath();
  ctx.moveTo(640, 436);
  ctx.lineTo(640, 532);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  for (const [rx, ry] of [[614, 444], [666, 444], [614, 524], [666, 524]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass collar under the lens.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(590, 408, 100, 22);
  ctx.fillStyle = '#8a6f35';
  ctx.fillRect(590, 408, 100, 6);
  if (lit) {
    softGlow(ctx, 640, 320, 260, PALETTE.glassGlow, 0.95);
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = PALETTE.glassGlow;
    ctx.beginPath();
    ctx.moveTo(640, 320);
    ctx.lineTo(150, 180);
    ctx.lineTo(150, 470);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(640, 320);
    ctx.lineTo(1130, 180);
    ctx.lineTo(1130, 470);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // The lens: a tall rounded glass, ringed like a Fresnel lens.
  ctx.fillStyle = lit ? PALETTE.glassGlow : '#4a4458';
  ctx.beginPath();
  ctx.moveTo(640, 228);
  ctx.bezierCurveTo(706, 250, 712, 300, 700, 348);
  ctx.bezierCurveTo(690, 388, 668, 408, 640, 408);
  ctx.bezierCurveTo(612, 408, 590, 388, 580, 348);
  ctx.bezierCurveTo(568, 300, 574, 250, 640, 228);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = lit ? 'rgba(120,90,20,0.7)' : 'rgba(20,16,30,0.8)';
  ctx.lineWidth = 2.5;
  for (const y of [268, 300, 332, 364, 392]) {
    ctx.beginPath();
    ctx.moveTo(588, y);
    ctx.quadraticCurveTo(640, y + 14, 692, y);
    ctx.stroke();
  }
  ctx.strokeStyle = '#2c2438';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 228);
  ctx.lineTo(640, 408);
  ctx.stroke();
  // The wick and its flame.
  ctx.strokeStyle = lit ? '#ffb45e' : '#d9c9a8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(640, 408);
  ctx.lineTo(640, 428);
  ctx.stroke();
  if (lit) {
    softGlow(ctx, 640, 396, 46, '#ffb45e', 0.9);
    ctx.fillStyle = '#ffe9a8';
    ellipse(ctx, 640, 396, 9, 15);
  }
  // The spiral stair down, half in shadow.
  ctx.fillStyle = '#241d2b';
  ellipse(ctx, 1080, 640, 110, 40);
  ctx.strokeStyle = '#4a4458';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(1080, 640, 110, 40, 0, Math.PI, Math.PI * 2);
  ctx.stroke();
  applyGrain(ctx);
}

// ---------------------------------------------------------------------------
// Item icons, drawn small for the inventory strip
// ---------------------------------------------------------------------------

export function drawItemIcon(ctx, itemId, x, y, size) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (itemId === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(26, 24, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(34, 34);
    ctx.lineTo(52, 52);
    ctx.moveTo(44, 42);
    ctx.lineTo(50, 36);
    ctx.moveTo(50, 48);
    ctx.lineTo(56, 42);
    ctx.stroke();
  } else if (itemId === 'letter') {
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(10, 14, 44, 36);
    ctx.strokeStyle = '#5a4a3a';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(16, 24 + i * 9);
      ctx.lineTo(48, 24 + i * 9);
      ctx.stroke();
    }
    ctx.fillStyle = '#b34a3c';
    ctx.beginPath();
    ctx.arc(48, 42, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'oilcan') {
    ctx.fillStyle = '#3c3a44';
    ctx.beginPath();
    ctx.ellipse(28, 40, 16, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(20, 22, 16, 20);
    ctx.strokeStyle = '#3c3a44';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(40, 28);
    ctx.lineTo(54, 14);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(28, 18, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'matches') {
    ctx.fillStyle = '#8a4a3c';
    ctx.fillRect(16, 16, 32, 34);
    ctx.strokeStyle = '#f4ead2';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(20 + i * 7, 22);
      ctx.lineTo(20 + i * 7, 44);
      ctx.stroke();
    }
    ctx.fillStyle = '#b34a3c';
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(20 + i * 7, 20, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (itemId === 'stairkey') {
    ctx.strokeStyle = '#c9d4de';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(24, 22, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(32, 32);
    ctx.lineTo(50, 50);
    ctx.moveTo(42, 40);
    ctx.lineTo(48, 34);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(24, 22, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'lantern') {
    ctx.strokeStyle = '#2c2438';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(32, 16, 8, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = litLanternFill;
    ctx.fillRect(18, 22, 28, 30);
    ctx.strokeStyle = '#2c2438';
    ctx.strokeRect(18, 22, 28, 30);
    ctx.fillStyle = '#2c2438';
    ctx.fillRect(14, 52, 36, 5);
  }
  ctx.restore();
}

// Used by drawItemIcon for the storm lantern's glass; kept as a module value
// so the icon reads the same in every scene.
const litLanternFill = '#ffe9a8';

// A pulsing sparkle that marks a hotspot as usable.
export function drawSparkle(ctx, x, y, time, scale) {
  const pulse = 0.6 + 0.4 * Math.sin(time * 3 + x);
  const size = (scale || 1) * (7 + 3 * pulse);
  ctx.save();
  ctx.globalAlpha = 0.75 + 0.25 * pulse;
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y + size);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(x, y, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

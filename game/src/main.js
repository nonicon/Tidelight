// Boot for Tidelight: size the canvas, build the game, start the loop, and
// stage a screenshot scene when the page is opened with ?shot=.

import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { Game } from './engine.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

const game = new Game(canvas);
bindInput(canvas, game);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot !== null) {
  // A screenshot frame: stage the scene, draw it once right away, and keep
  // the clock frozen so the frame is identical every time it is taken.
  stageShot(shot, game);
  game.render();
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.update(dt);
    game.render();
    requestAnimationFrame(frame);
  };
  // Draw once immediately so the first paint never waits for the loop.
  game.render();
  requestAnimationFrame(frame);
}

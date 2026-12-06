// Pointer and keyboard input for Tidelight. The canvas is drawn at a fixed
// 1280x720 and scaled to fit the window, so every pointer position is mapped
// back into game coordinates before the engine sees it.

import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

/** Map a client (window) point onto the game's 1280x720 coordinates. */
export function toGameCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = VIEW_WIDTH / rect.width;
  const scaleY = VIEW_HEIGHT / rect.height;
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY,
  };
}

/** True when the point (x, y) lies inside the rectangle. */
export function insideRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/**
 * Wire the canvas and keyboard to the engine's handlers. Returns a cleanup
 * function that removes the listeners.
 */
export function bindInput(canvas, engine) {
  const onPointerMove = (event) => {
    const point = toGameCoords(canvas, event.clientX, event.clientY);
    engine.onHover(point.x, point.y);
  };
  const onPointerDown = (event) => {
    event.preventDefault();
    const point = toGameCoords(canvas, event.clientX, event.clientY);
    engine.onClick(point.x, point.y);
  };
  const onKeyDown = (event) => {
    if (event.key === 'Escape') engine.onEscape();
    else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      engine.onAdvance();
    } else if (event.key === 'm' || event.key === 'M') {
      engine.onToggleMute();
    } else if (event.key >= '1' && event.key <= '6') {
      engine.onSelectSlot(Number(event.key) - 1);
    }
  };
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('keydown', onKeyDown);
  return () => {
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('keydown', onKeyDown);
  };
}

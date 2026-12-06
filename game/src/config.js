// Shared constants for Tidelight: canvas size, palette, movement and timing.
// Every scene, system and screenshot preset reads these values from here.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

// The walkable ground band on the outdoor scene (y range where Mara can stand).
export const GROUND_TOP = 560;
export const GROUND_BOTTOM = 668;

// Mara walks at this speed in canvas pixels per second.
export const WALK_SPEED = 210;

// How close Mara must get to a target before she stops.
export const ARRIVE_EPSILON = 6;

// Dusk palette for the cliff scene.
export const PALETTE = {
  skyTop: '#2b2350',
  skyMid: '#7a4a72',
  skyLow: '#e08a5a',
  sunCore: '#ffd9a0',
  seaDeep: '#1d3a5c',
  seaLight: '#4d7ea6',
  cliffDark: '#3a2f3d',
  cliffLight: '#6b4a52',
  grass: '#4f6b4a',
  lighthouseWhite: '#f2e8d8',
  lighthouseRed: '#b34a3c',
  cottageWall: '#d9c39a',
  cottageRoof: '#8a4a3c',
  woodDark: '#4a3226',
  woodLight: '#7a5a3c',
  brass: '#d9a441',
  glassGlow: '#ffe9a8',
  ink: '#241d2b',
  paper: '#f4ead2',
  uiPanel: 'rgba(24, 16, 32, 0.88)',
  uiEdge: '#d9a441',
  uiText: '#f4ead2',
  uiMuted: '#c9b8a3',
};

// Inventory slot geometry for the strip at the bottom of the screen.
export const INVENTORY = {
  x: 24,
  y: 636,
  slot: 64,
  gap: 10,
  slots: 6,
};

// Dialogue bar geometry (sits just under the top bar, so it never covers
// Mara, Bram or the hotspots standing on the ground below).
export const DIALOGUE = {
  x: 24,
  y: 52,
  width: 1232,
  height: 104,
};

// The world of Tidelight: its three scenes, the objects in Mara's inventory,
// and every hotspot the player can click — what it looks like, what Mara
// says about it, and what happens when she uses it.

export const ITEMS = {
  key: {
    id: 'key',
    name: 'Brass Key',
    description: 'A small brass key, green at the edges from the sea air.',
  },
  letter: {
    id: 'letter',
    name: "Mother's Letter",
    description: 'A letter in a careful hand, sealed with red wax.',
  },
  oilcan: {
    id: 'oilcan',
    name: 'Oil Can',
    description: 'Heavy with lamp oil. It sloshes when shaken.',
  },
  matches: {
    id: 'matches',
    name: 'Box of Matches',
    description: 'A box of long matches, kept dry in waxed paper.',
  },
  stairkey: {
    id: 'stairkey',
    name: 'Stair Key',
    description: 'A long iron key for the lighthouse stair door.',
  },
};

// Walkable ground band per scene: Mara's feet stay inside it.
export const WALK_BANDS = {
  cliff: { top: 566, bottom: 668 },
  cottage: { top: 584, bottom: 664 },
  lamp: { top: 596, bottom: 664 },
};

// Starting position of Mara in each scene.
export const SCENE_ENTRANCES = {
  cliff: { x: 480, y: 640 },
  cottage: { x: 640, y: 640 },
  lamp: { x: 900, y: 640 },
};

/**
 * A hotspot: a clickable rectangle in a scene.
 *  label  — the name shown under the cursor.
 *  verb   — what Mara does when it is clicked with empty hands.
 *  look   — the line Mara says when she examines it.
 *  approach — where Mara walks before acting.
 *  action — an optional action id the engine runs after she arrives.
 *  visible(game) — whether the hotspot can be clicked right now.
 */
export const HOTSPOTS = [
  // ---- The cliff outside ----
  {
    id: 'bram', scene: 'cliff', x: 700, y: 470, w: 84, h: 150,
    label: 'Bram, the old keeper', verb: 'Talk to',
    look: 'Bram has kept this light for forty years. Tonight his hands shake too much to climb.',
    approach: { x: 690, y: 620 },
    action: 'talkBram',
  },
  {
    id: 'cottageDoor', scene: 'cliff', x: 992, y: 492, w: 52, h: 88,
    label: 'Cottage door', verb: 'Open',
    look: 'The cottage door is shut tight against the wind. It is locked.',
    approach: { x: 1018, y: 606 },
    action: 'openCottageDoor',
  },
  {
    id: 'doormat', scene: 'cliff', x: 984, y: 580, w: 66, h: 16,
    label: 'Doormat', verb: 'Lift',
    look: 'A worn mat, stiff with salt. Something hard sits underneath it.',
    approach: { x: 1018, y: 612 },
    action: 'takeKey',
  },
  {
    id: 'lighthouseDoor', scene: 'cliff', x: 184, y: 518, w: 36, h: 62,
    label: 'Lighthouse door', verb: 'Open',
    look: 'The iron-bound door to the tower stair. It is locked from the outside.',
    approach: { x: 202, y: 606 },
    action: 'openLighthouseDoor',
  },
  {
    id: 'lanternPost', scene: 'cliff', x: 626, y: 468, w: 36, h: 122,
    label: 'Lantern post', verb: 'Look at',
    look: 'The path lantern is dark. It will burn again once the great lamp does.',
    approach: { x: 644, y: 612 },
  },
  {
    id: 'tidepool', scene: 'cliff', x: 1060, y: 672, w: 180, h: 34,
    label: 'Tide pool', verb: 'Look at',
    look: 'A still pool full of sunset. A tiny crab waves one claw at me, then thinks better of it.',
    approach: { x: 1150, y: 664 },
  },
  {
    id: 'cottageWindow', scene: 'cliff', x: 924, y: 470, w: 44, h: 44,
    label: 'Cottage window', verb: 'Look at',
    look: 'Warm light inside. Mother used to read by that window while the lamp turned overhead.',
    approach: { x: 950, y: 612 },
  },
  // ---- Inside the cottage ----
  {
    id: 'letter', scene: 'cottage', x: 988, y: 392, w: 112, h: 72,
    label: "Mother's letter", verb: 'Read',
    look: 'A letter on the desk, weighted down by the inkwell. The seal is unbroken.',
    approach: { x: 1040, y: 600 },
    action: 'takeLetter',
  },
  {
    id: 'drawer', scene: 'cottage', x: 120, y: 420, w: 170, h: 150,
    label: 'Drawer chest', verb: 'Open',
    look: 'A chest of drawers, its brass handles polished by forty years of hands.',
    approach: { x: 205, y: 600 },
    action: 'openDrawer',
  },
  {
    id: 'oilcan', scene: 'cottage', x: 424, y: 498, w: 74, h: 72,
    label: 'Oil can', verb: 'Take',
    look: 'The oil can by the stove, still half full. The lamp drinks a lot on storm nights.',
    approach: { x: 460, y: 600 },
    action: 'takeOil',
  },
  {
    id: 'portrait', scene: 'cottage', x: 180, y: 110, w: 110, h: 140,
    label: 'Portrait', verb: 'Look at',
    look: 'Mother, painted the year she first lit the lamp alone. She is smiling at something past the painter.',
    approach: { x: 235, y: 600 },
  },
  {
    id: 'stove', scene: 'cottage', x: 380, y: 430, w: 130, h: 140,
    label: 'Stove', verb: 'Look at',
    look: 'The stove ticks as it cools. A kettle waits for a morning that has not come yet.',
    approach: { x: 445, y: 600 },
  },
  {
    id: 'cottageExit', scene: 'cottage', x: 28, y: 400, w: 72, h: 180,
    label: 'Door to the cliff', verb: 'Go out',
    look: 'The door back to the cliff path, where the wind is waiting.',
    approach: { x: 80, y: 600 },
    action: 'exitCottage',
  },
  // ---- The lamp room ----
  {
    id: 'lamp', scene: 'lamp', x: 556, y: 240, w: 168, h: 300,
    label: 'The great lamp', verb: 'Look at',
    look: 'The great lamp, cold and dark. Its lens is clean; only oil and a flame are missing.',
    approach: { x: 640, y: 620 },
    action: 'inspectLamp',
  },
  {
    id: 'lampWindow', scene: 'lamp', x: 80, y: 90, w: 140, h: 260,
    label: 'Tower window', verb: 'Look at',
    look: 'Through the glass, the fishing fleet waits beyond the point, lamps lit, afraid to come home in the dark.',
    approach: { x: 150, y: 620 },
  },
  {
    id: 'lampStairs', scene: 'lamp', x: 970, y: 600, w: 220, h: 80,
    label: 'Stair down', verb: 'Go down',
    look: 'The spiral stair winds down into the dark tower.',
    approach: { x: 1080, y: 640 },
    action: 'goDownStairs',
  },
];

// What happens when an inventory item is used on a hotspot.
// Each rule names the item, the hotspot, the flag it needs, and the effect.
export const USE_RULES = [
  {
    item: 'key', hotspot: 'cottageDoor', needs: null,
    success: 'The brass key turns with a soft click. The cottage door swings open.',
    effect: 'unlockCottage',
  },
  {
    item: 'letter', hotspot: 'bram', needs: null,
    success: "Bram takes the letter with both hands, and his eyes go wet. 'Your mother's hand... I kept the stair key for this day.'",
    effect: 'giveLetter',
  },
  {
    item: 'stairkey', hotspot: 'lighthouseDoor', needs: null,
    success: 'The long iron key turns. The tower stair is open — the lamp room waits above.',
    effect: 'unlockTower',
  },
  {
    item: 'oilcan', hotspot: 'lamp', needs: null,
    success: 'Mara pours oil into the lamp until it brims. The wick drinks it in, dark and ready.',
    effect: 'oilLamp',
  },
  {
    item: 'matches', hotspot: 'lamp', needs: 'lampOiled',
    success: 'The match flares. The wick catches — and the great lamp wakes, gold and roaring.',
    effect: 'lightLamp',
  },
];

// Lines Mara says when a use makes no sense.
export const USE_FAILURES = {
  matchesLampDry: 'The wick is dry as old paper. It needs oil first, or the flame will die at once.',
  alreadyOiled: 'The lamp is already full of oil. It only wants a flame now.',
  wrongItem: 'That does not belong there.',
  wrongPlace: 'Nothing here needs that.',
};

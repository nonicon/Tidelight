// Screenshot scenes for Tidelight, behind ?shot=start|play|lamp|end.
// Each preset sets the game to a real, reachable state — the same flags,
// inventory and dialogue a player would have at that moment — and freezes
// the clock, so the same shot always renders the same frame. No state here
// is faked: every preset is a position the rules can reach.

import { Dialogue, NARRATOR, BRAM } from './dialogue.js';

/**
 * Stage the named shot on `game` and return nothing. Unknown names stage
 * the start scene. Shot mode hides the custom cursor so it never covers
 * the scene, and pins the mouse where no label is drawn.
 */
export function stageShot(name, game) {
  game.shotMode = true;
  game.reset();
  game.mode = 'play';
  game.time = 42;
  game.startTime = 0;
  game.mouse = { x: -100, y: -100 };
  game.hover = null;
  if (name === 'play') {
    // Inside the cottage: the letter read, oil and matches in hand.
    game.scene = 'cottage';
    game.flags.talkedBram = true;
    game.flags.cottageUnlocked = true;
    game.flags.keyTaken = true;
    game.flags.letterTaken = true;
    game.flags.letterRead = true;
    game.flags.drawerOpen = true;
    game.flags.oilTaken = true;
    game.flags.matchesTaken = true;
    game.inventory.add('oilcan');
    game.inventory.add('matches');
    game.mara.x = 640;
    game.mara.y = 630;
    game.mara.targetX = 640;
    game.mara.targetY = 630;
    game.mara.facing = 1;
    game.dialogue.say([
      { speaker: NARRATOR, text: '"The lamp is not afraid of the dark. It only waits for someone who is not. Oil first. Then a match."' },
    ]);
    return;
  }
  if (name === 'lamp') {
    // The lamp room before lighting: oil poured, match in hand.
    game.scene = 'lamp';
    game.flags.talkedBram = true;
    game.flags.cottageUnlocked = true;
    game.flags.keyTaken = true;
    game.flags.letterTaken = true;
    game.flags.letterRead = true;
    game.flags.letterShown = true;
    game.flags.stairKeyGiven = true;
    game.flags.towerUnlocked = true;
    game.flags.drawerOpen = true;
    game.flags.oilTaken = true;
    game.flags.matchesTaken = true;
    game.flags.lampOiled = true;
    game.inventory.add('matches');
    game.inventory.add('stairkey');
    game.mara.x = 520;
    game.mara.y = 615;
    game.mara.targetX = 520;
    game.mara.targetY = 615;
    game.mara.facing = 1;
    game.dialogue.say([
      { speaker: NARRATOR, text: 'The wick is soaked and ready. It only wants a flame now.' },
    ]);
    return;
  }
  if (name === 'end') {
    // The lamp lit: the beam turns and the ending lines are spoken.
    game.scene = 'lamp';
    game.flags.talkedBram = true;
    game.flags.cottageUnlocked = true;
    game.flags.keyTaken = true;
    game.flags.letterTaken = true;
    game.flags.letterRead = true;
    game.flags.letterShown = true;
    game.flags.stairKeyGiven = true;
    game.flags.towerUnlocked = true;
    game.flags.drawerOpen = true;
    game.flags.oilTaken = true;
    game.flags.matchesTaken = true;
    game.flags.lampOiled = true;
    game.flags.lampLit = true;
    game.inventory.add('letter');
    game.inventory.add('stairkey');
    game.mara.x = 520;
    game.mara.y = 615;
    game.mara.targetX = 520;
    game.mara.targetY = 615;
    game.mara.facing = 1;
    game.dialogue.say([
      { speaker: BRAM, text: 'There she burns! Look at her, Mara — the whole point is gold again.' },
    ]);
    return;
  }
  // Start: the cliff at dusk, Bram waiting, key and letter in the satchel.
  game.scene = 'cliff';
  game.flags.talkedBram = true;
  game.flags.keyTaken = true;
  game.inventory.add('key');
  game.inventory.add('letter');
  game.mara.x = 480;
  game.mara.y = 640;
  game.mara.targetX = 480;
  game.mara.targetY = 640;
  game.mara.facing = 1;
  game.dialogue.say([
    { speaker: BRAM, text: 'The cottage, Mara. Oil in the can by the stove, matches in the drawer. Your mother kept everything where it belongs.' },
  ]);
}

// Dialogue for Tidelight: a small queue of spoken lines shown in the bar
// above the inventory. Bram remembers what Mara has done, so his lines
// change as the story moves forward.

export const NARRATOR = 'Mara';
export const BRAM = 'Bram';

// Bram's talk, chosen by what has already happened. He remembers.
export function bramLines(flags) {
  if (!flags.talkedBram) {
    return [
      { speaker: BRAM, text: 'Mara! The storm took the lamp at dusk, and these old knees will not climb the stair.' },
      { speaker: BRAM, text: 'The fleet comes home on this tide. If the light stays dark, they will not find the point.' },
      { speaker: NARRATOR, text: 'Then I will climb it, Bram. Tell me what the lamp needs.' },
      { speaker: BRAM, text: 'Oil and a flame, and the stair key — but first, the cottage key. Your mother hid it under the doormat, as always.' },
    ];
  }
  if (!flags.letterShown) {
    return [
      { speaker: BRAM, text: 'The cottage, Mara. Oil in the can by the stove, matches in the drawer. Your mother kept everything where it belongs.' },
      { speaker: NARRATOR, text: 'And the letter on the desk — did she mean it for me?' },
      { speaker: BRAM, text: 'Read it, child. Then bring it to me, and I will tell you the rest.' },
    ];
  }
  if (!flags.stairKeyGiven) {
    return [
      { speaker: BRAM, text: 'You read it, then. She wrote that letter the night she first lit the lamp alone.' },
      { speaker: BRAM, text: 'She asked me to keep the stair key until you were ready. You are ready, Mara. Take it — and light our light.' },
    ];
  }
  if (!flags.lampLit) {
    return [
      { speaker: BRAM, text: 'The stair is open, the lamp waits. Oil first, then a match. I will watch the beam from here, child.' },
    ];
  }
  return [
    { speaker: BRAM, text: 'There she burns! Look at her, Mara — the whole point is gold again.' },
  ];
}

// The letter's text, read aloud when Mara opens it.
export const LETTER_LINES = [
  { speaker: NARRATOR, text: '"My dearest Mara — if you are reading this, the lamp has gone dark and Bram has sent for you, as I asked him to."' },
  { speaker: NARRATOR, text: '"The lamp is not afraid of the dark. It only waits for someone who is not. Oil first. Then a match. Then do not look back."' },
  { speaker: NARRATOR, text: '"Light it, love. And remember: the sea gives back what the light brings home. — Mother"' },
];

// Lines for the ending, once the lamp is lit.
export const ENDING_LINES = [
  { speaker: NARRATOR, text: 'The beam turns, slow and gold, and the fleet answers with a chorus of horns from the dark water.' },
  { speaker: BRAM, text: 'Your mother would be proud, keeper. The light is yours now.' },
];

/** A first-in-first-out queue of dialogue lines with a speaker and text. */
export class Dialogue {
  constructor() {
    this.queue = [];
    this.current = null;
  }

  /** Replace the queue with a fresh set of lines and show the first. */
  say(lines) {
    this.queue = lines.slice();
    this.current = this.queue.shift() || null;
  }

  /** Say a single line from a speaker. */
  sayOne(speaker, text) {
    this.say([{ speaker, text }]);
  }

  /** Move to the next line; returns true while dialogue is still open. */
  advance() {
    this.current = this.queue.shift() || null;
    return this.current !== null;
  }

  get active() {
    return this.current !== null;
  }

  get line() {
    return this.current;
  }

  clear() {
    this.queue = [];
    this.current = null;
  }
}

// Every tuning number, colour and layout constant for ECHO WORDS, in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Rounds in one game. Rounds 3 and 6 are mirror rounds (the echo runs backwards). */
export const ROUNDS = 6;
export const MIRROR_ROUNDS = [3, 6];

/** A played word must be at least this long, and the echo is always two letters. */
export const MIN_WORD = 3;
export const ECHO_LEN = 2;

/** Scoring: a word earns length points, a rare-letter bonus, and an echo-position bonus. */
export const SCORE = {
  perLetter: 10,
  echoStart: 10,
  echoMiddle: 20,
  echoEnd: 30,
  mirrorMultiplier: 2,
  hintPenalty: 0,
  wrongGuessPenalty: 5,
};

/** Rare letters pay extra when they appear in a played word. */
export const RARE_LETTERS = { j: 15, q: 15, x: 15, z: 15, k: 5, v: 5, w: 5, y: 5, f: 5, b: 5, g: 5, p: 5 };

export const PALETTE = {
  backdrop: '#141126',
  panel: '#221e3d',
  panelEdge: '#3a3468',
  card: '#2c2850',
  text: '#f4efe4',
  muted: '#a49ec7',
  gold: '#f2c94c',
  goldDeep: '#c99a1e',
  teal: '#4fd1c5',
  coral: '#ff7a6b',
  violet: '#9b8cf2',
  tile: '#3d3670',
  tileEdge: '#5a5194',
  tileUsed: '#2a2450',
  good: '#7ee787',
  bad: '#ff7a6b',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'echo-words.best';

/** On-screen keyboard geometry (logical pixels). Rows are centred on the field. */
export const KEYBOARD = {
  keyWidth: 62,
  keyHeight: 54,
  gap: 8,
  rows: ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'],
  top: 486,
};

/** The hint button sits to the right of the keyboard's bottom row. */
export const HINT_BUTTON = { width: 150, height: 54 };

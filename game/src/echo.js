// The wordplay rules of ECHO WORDS: what an echo is, whether a word hides
// one, how a word scores, and what the hint button may offer. No state lives
// here — only pure checks on words, so the same code judges the player, the
// hint button and the screenshot autopilot.
import { ECHO_LEN, MIN_WORD, RARE_LETTERS, SCORE } from './config.js';
import { WORDS } from './words.js';

/** The dictionary as a set, for one-step lookups. */
export const DICTIONARY = new Set(WORDS);

/** The echo a word leaves behind: its last two letters, lowercase. */
export function echoOf(word) {
  return word.slice(-ECHO_LEN).toLowerCase();
}

/** Where `echo` hides inside `word`: 'start', 'middle', 'end', or null. */
export function echoPosition(word, echo) {
  const at = word.indexOf(echo);
  if (at === -1) return null;
  if (at === 0) return 'start';
  if (at + ECHO_LEN === word.length) return 'end';
  return 'middle';
}

/** The points a word earns for hiding `echo`, before the mirror multiplier. */
export function scoreWord(word, echo) {
  const position = echoPosition(word, echo);
  if (position === null) return 0;
  let points = word.length * SCORE.perLetter;
  for (const letter of word) points += RARE_LETTERS[letter] ?? 0;
  points += position === 'start' ? SCORE.echoStart : position === 'middle' ? SCORE.echoMiddle : SCORE.echoEnd;
  return points;
}

/**
 * Why `word` cannot be played against `echo`, or null when it can. Checks run
 * cheapest first so the feedback names the first thing wrong with the guess.
 */
export function rejection(word, echo, played) {
  if (word.length < MIN_WORD) return `too short — words need ${MIN_WORD}+ letters`;
  if (!DICTIONARY.has(word)) return 'not a word I know — try another';
  if (echoPosition(word, echo) === null) return `no echo — hide “${echo.toUpperCase()}” inside your word`;
  if (played.has(word)) return 'already played this game';
  return null;
}

/** Every dictionary word that hides `echo`, longest first, in list order. */
export function candidatesFor(echo, played) {
  const found = [];
  for (const word of WORDS) {
    if (word.length < MIN_WORD || played.has(word)) continue;
    if (word.indexOf(echo) !== -1) found.push(word);
  }
  found.sort((a, b) => b.length - a.length);
  return found;
}

/** Three hint words for `echo`, or fewer when the echo is nearly exhausted. */
export function hintWords(echo, played, random) {
  const candidates = candidatesFor(echo, played);
  const hints = [];
  const pool = candidates.slice();
  while (hints.length < 3 && pool.length > 0) {
    hints.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
  }
  return hints;
}

// The game itself: screens, rounds, score, history and feedback. One game is
// six rounds; each round leaves an echo (the last two letters of the word just
// played), and the next word must hide that echo. Rounds 3 and 6 are mirror
// rounds, where the echo runs backwards. Nothing here draws anything — the
// renderer reads this state and paints it.
import { MIRROR_ROUNDS, ROUNDS, SCORE } from './config.js';
import { candidatesFor, echoOf, echoPosition, hintWords, rejection, scoreWord } from './echo.js';
import { pick } from './random.js';
import { STARTERS } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** A fresh game: title screen, no rounds played, waiting for the player. */
export function createGame(random) {
  return {
    random,
    screen: SCREEN_TITLE,
    round: 1,
    score: 0,
    best: 0,
    // The word the current round echoes from (a starter on round 1, the last
    // played word after that), and the echo the player must hide.
    previousWord: pick(random, STARTERS),
    echo: '',
    mirror: false,
    // What the player has typed so far, and the last feedback line.
    input: '',
    feedback: '',
    feedbackGood: false,
    // One hint per round; the hint words shown, if any.
    hintLeft: true,
    hints: [],
    // Every round played: { word, echo, position, points, mirror }.
    history: [],
    played: new Set(),
    // How many wrong guesses this round (each costs points).
    wrong: 0,
    // True when the echo had no hiding place and a fresh word dropped in.
    echoDead: false,
    // A short-lived celebration line after a good play ("+90!").
    cheer: '',
    cheerTime: 0,
  };
}

/** The echo for `round`: reversed on mirror rounds, straight otherwise. */
function echoForRound(game, round) {
  const raw = echoOf(game.previousWord);
  return MIRROR_ROUNDS.includes(round) ? raw.split('').reverse().join('') : raw;
}

/** Start (or restart) a round: fresh input, a new echo, hint restored. */
export function beginRound(game) {
  game.echo = echoForRound(game, game.round);
  game.mirror = MIRROR_ROUNDS.includes(game.round);
  game.input = '';
  game.feedback = game.mirror
    ? 'MIRROR ROUND — the echo runs backwards: hide it reversed!'
    : `Hide “${game.echo.toUpperCase()}” inside your word.`;
  game.feedbackGood = false;
  game.hintLeft = true;
  game.hints = [];
  game.wrong = 0;
  game.echoDead = false;
  // An echo with nowhere to hide ends the chain, so keep drawing fresh
  // starters until the echo has at least one hiding place.
  for (let tries = 0; tries < 5 && candidatesFor(game.echo, game.played).length === 0; tries += 1) {
    game.echoDead = true;
    game.previousWord = pick(game.random, STARTERS);
    game.echo = echoForRound(game, game.round);
    game.mirror = MIRROR_ROUNDS.includes(game.round);
  }
  if (game.echoDead) game.feedback = 'That echo had nowhere to hide — a fresh word drops in!';
}

/** Leave the title screen and start round 1, from a fresh starter word. */
export function startGame(game) {
  game.screen = SCREEN_PLAY;
  game.round = 1;
  game.score = 0;
  game.history = [];
  game.played = new Set();
  game.cheer = '';
  game.previousWord = pick(game.random, STARTERS);
  beginRound(game);
}

/** Back to the title screen, keeping the best score. */
export function toTitle(game) {
  game.screen = SCREEN_TITLE;
  game.input = '';
  game.feedback = '';
  game.hints = [];
}

/** Type one letter (a–z only, at most 8 letters on the rack). */
export function typeLetter(game, letter) {
  if (game.screen !== SCREEN_PLAY) return;
  if (game.input.length >= 8) return;
  game.input += letter.toLowerCase();
  game.cheer = '';
}

/** Delete the last typed letter. */
export function backspace(game) {
  if (game.screen !== SCREEN_PLAY) return;
  game.input = game.input.slice(0, -1);
  game.cheer = '';
}

/** Show up to three words that hide the echo. One hint per round. */
export function useHint(game) {
  if (game.screen !== SCREEN_PLAY || !game.hintLeft) return;
  game.hints = hintWords(game.echo, game.played, game.random);
  game.hintLeft = false;
  game.feedback = game.hints.length > 0
    ? 'Hint — these hide the echo. Pick one, or find your own!'
    : 'No hint left for this echo.';
  game.feedbackGood = game.hints.length > 0;
}

/**
 * Play the typed word. A good word scores, joins the chain and starts the
 * next round (or ends the game); a bad one explains itself and costs points.
 */
export function submitWord(game) {
  if (game.screen !== SCREEN_PLAY) return;
  const word = game.input.trim().toLowerCase();
  const problem = rejection(word, game.echo, game.played);
  if (problem !== null) {
    game.wrong += 1;
    game.score = Math.max(0, game.score - SCORE.wrongGuessPenalty);
    game.feedback = `✕ ${problem}  (−${SCORE.wrongGuessPenalty} pts)`;
    game.feedbackGood = false;
    return;
  }
  const position = echoPosition(word, game.echo);
  let points = scoreWord(word, game.echo);
  if (game.mirror) points *= SCORE.mirrorMultiplier;
  game.score += points;
  game.history.push({ word, echo: game.echo, position, points, mirror: game.mirror });
  game.played.add(word);
  game.cheer = `+${points} — “${word.toUpperCase()}” hides “${game.echo.toUpperCase()}” ${position === 'start' ? 'up front' : position === 'end' ? 'at the tail' : 'in the middle'}!`;
  game.cheerTime = 1.6;
  game.previousWord = word;
  game.input = '';
  game.hints = [];
  if (game.round >= ROUNDS) {
    game.screen = SCREEN_OVER;
    game.feedback = '';
    return;
  }
  game.round += 1;
  beginRound(game);
}

/** Advance timers (the cheer line fades after a couple of seconds). */
export function step(game, dt) {
  if (game.cheerTime > 0) {
    game.cheerTime -= dt;
    if (game.cheerTime <= 0) game.cheer = '';
  }
}

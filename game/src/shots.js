// The screenshot scenes behind ?shot=start|play|chain|end. Each one plays the
// real rules forward from a fresh game, steered by a simple autopilot (take a
// long word that hides the echo), so the frame is what a short game really
// looks like and the same seed always gives the same frame.
import { candidatesFor } from './echo.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, startGame, submitWord, typeLetter } from './state.js';

/** One autopilot move: type a long word that hides the echo, then play it. */
function autopilotMove(game) {
  const candidates = candidatesFor(game.echo, game.played);
  if (candidates.length === 0) return false;
  // Vary the pick by round so the chain does not always take the longest word.
  const word = candidates[(game.round - 1) % candidates.length];
  for (const letter of word) typeLetter(game, letter);
  submitWord(game);
  return true;
}

/** Play `rounds` rounds with the autopilot, re-rolling a dead echo if needed. */
function autopilotRounds(game, rounds) {
  for (let i = 0; i < rounds; i += 1) {
    if (!autopilotMove(game)) break;
    if (game.screen === SCREEN_OVER) break;
  }
}

/**
 * Set `game` to the named scene (start, play, chain or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, game) {
  if (name !== 'play' && name !== 'chain' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  startGame(game);
  if (name === 'play') {
    // Two rounds played, now mid-word on round 3 — a mirror round.
    autopilotRounds(game, 2);
    const candidates = candidatesFor(game.echo, game.played);
    if (candidates.length > 0) {
      const word = candidates[0];
      for (const letter of word.slice(0, 3)) typeLetter(game, letter);
    }
    return { screen: SCREEN_PLAY, best: game.score };
  }
  if (name === 'chain') {
    // Four rounds played: a long chain, mid-word on round 5.
    autopilotRounds(game, 4);
    const candidates = candidatesFor(game.echo, game.played);
    if (candidates.length > 0) {
      const word = candidates[0];
      for (const letter of word.slice(0, 4)) typeLetter(game, letter);
    }
    return { screen: SCREEN_PLAY, best: game.score };
  }
  // end: all six rounds, mirror rounds included.
  autopilotRounds(game, 6);
  const over = game.screen === SCREEN_OVER;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: game.score };
}

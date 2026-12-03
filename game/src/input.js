// Keyboard and mouse for ECHO WORDS: typing letters, Backspace, Enter to play,
// H for a hint, and clicks on the on-screen keyboard, the hint button, or
// anywhere on the title / game-over screens. Mouse positions are converted
// from the page into the renderer's fixed logical field.
import { FIELD } from './config.js';
import { backspace, startGame, submitWord, toTitle, typeLetter, useHint, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './state.js';

export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';

/**
 * Wire input to `canvas` and `game`, with `renderer` for the key rectangles.
 * `onConfirm` runs when Enter (or a click) starts or restarts the game, so the
 * main loop can record the new best score; `onExit` runs when the player
 * leaves the game-over screen for the title.
 */
export function createInput(canvas, game, renderer, onConfirm) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  function inside(point, rect) {
    return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
  }

  function confirm() {
    if (game.screen === SCREEN_TITLE) {
      startGame(game);
      if (onConfirm) onConfirm();
    } else if (game.screen === SCREEN_OVER) {
      startGame(game);
      if (onConfirm) onConfirm();
    } else if (game.screen === SCREEN_PLAY) {
      submitWord(game);
    }
  }

  function onKeyDown(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (key === 'Enter') {
      event.preventDefault();
      confirm();
    } else if (key === 'Backspace') {
      event.preventDefault();
      backspace(game);
    } else if (key === 'Escape') {
      if (game.screen === SCREEN_PLAY) toTitle(game);
    } else if (key === 'h' || key === 'H') {
      // H is the hint key, checked before the letter branch so it never types.
      useHint(game);
    } else if (/^[a-zA-Z]$/.test(key)) {
      if (game.screen === SCREEN_PLAY) typeLetter(game, key);
    }
  }

  function onClick(event) {
    const point = toLogical(event);
    if (game.screen === SCREEN_TITLE || game.screen === SCREEN_OVER) {
      confirm();
      return;
    }
    if (game.screen !== SCREEN_PLAY) return;
    for (const key of renderer.keyRects()) {
      if (!inside(point, key)) continue;
      if (key.letter === 'ENTER') submitWord(game);
      else if (key.letter === 'DEL') backspace(game);
      else typeLetter(game, key.letter);
      return;
    }
    if (inside(point, renderer.hintRect())) useHint(game);
  }

  window.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('click', onClick);
}

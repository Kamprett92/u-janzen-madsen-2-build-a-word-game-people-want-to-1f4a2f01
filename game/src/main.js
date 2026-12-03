// Boot and the one loop: input is read every frame, the game advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between
// three screens: title, play and game over.
//
// ?seed=N fixes the starting word. ?shot=start|play|chain|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createGame, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, startGame, step } from './state.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const renderer = createRenderer(canvas);
// Handle for headless play-tests: lets a test drive the real game and read it back.
window.__echoGame = game;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function announce() {
  if (game.screen === SCREEN_TITLE) status.textContent = 'ECHO WORDS. Press Enter to start. Round 1 begins with ' + game.previousWord + '.';
  else if (game.screen === SCREEN_PLAY) status.textContent = `Round ${game.round} of 6. Hide the echo ${game.echo} inside your word. Score ${game.score}.`;
  else status.textContent = `Game over. You scored ${game.score} points. Press Enter to play again.`;
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(canvas, game, renderer, () => {
    announce();
  });
  let best = readBest();
  game.best = best;
  let accumulator = 0;
  let last = performance.now();
  let lastScreen = game.screen;

  function frame(now) {
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += elapsed;
    while (accumulator >= STEP) {
      step(game, STEP);
      accumulator -= STEP;
    }
    if (game.screen !== lastScreen) {
      lastScreen = game.screen;
      announce();
      if (game.screen === SCREEN_OVER && game.score > best) {
        best = game.score;
        game.best = best;
        saveBest(best);
      }
    }
    renderer.draw(game, game.screen, best);
    requestAnimationFrame(frame);
  }
  announce();
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

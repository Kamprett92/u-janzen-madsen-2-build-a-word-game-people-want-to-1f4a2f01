// Painting for ECHO WORDS: one canvas, one fixed 1280x720 logical field, three
// screens (title, play, over). Every rule the player needs is drawn on screen —
// the title screen carries the how-to-play panel and a worked example, the play
// screen carries the echo, the chain and the points, and the end screen carries
// the round-by-round table — so the screenshots alone explain the game.
import { BEST_KEY, FIELD, FONT, HINT_BUTTON, KEYBOARD, PALETTE } from './config.js';
import { echoOf } from './echo.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './state.js';

export { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE };

/** The echo's two letters, as indexes inside `word` (its last two). */
function echoIndexes(word) {
  return [word.length - 2, word.length - 1];
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;

  function fit() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
    canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
  }
  window.addEventListener('resize', fit);
  fit();

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function text(str, x, y, size, color, weight = 600, align = 'left') {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function panel(x, y, w, h, fill = PALETTE.panel, edge = PALETTE.panelEdge) {
    ctx.fillStyle = fill;
    rr(x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  /** One letter tile; `gold` paints it as an echo letter. */
  function tile(letter, x, y, size, gold = false, dim = false) {
    ctx.fillStyle = gold ? PALETTE.gold : dim ? PALETTE.tileUsed : PALETTE.tile;
    rr(x, y, size, size, 10);
    ctx.fill();
    ctx.strokeStyle = gold ? PALETTE.goldDeep : PALETTE.tileEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (letter) text(letter, x + size / 2, y + size / 2 + 1, Math.floor(size * 0.52), gold ? '#241d05' : PALETTE.text, 700, 'center');
  }

  /** A word as tiles, its echo letters (by index) painted gold. */
  function wordTiles(word, x, y, size, gap = 6) {
    const indexes = echoIndexes(word);
    const upper = word.toUpperCase();
    for (let i = 0; i < upper.length; i += 1) {
      tile(upper[i], x + i * (size + gap), y, size, i === indexes[0] || i === indexes[1]);
    }
    return x + upper.length * (size + gap) - gap;
  }

  /** A word as plain text, its echo letters painted gold inline. */
  function wordText(word, x, y, size, baseColor = PALETTE.text) {
    const upper = word.toUpperCase();
    const indexes = echoIndexes(word);
    ctx.font = `700 ${size}px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    let cursor = x;
    for (let i = 0; i < upper.length; i += 1) {
      const gold = i === indexes[0] || i === indexes[1];
      ctx.fillStyle = gold ? PALETTE.gold : baseColor;
      ctx.fillText(upper[i], cursor, y);
      cursor += ctx.measureText(upper[i]).width;
    }
    return cursor;
  }

  function backdrop() {
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    grad.addColorStop(0, '#1b1740');
    grad.addColorStop(1, PALETTE.backdrop);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Faint decorative rings, top corners only — never behind text.
    ctx.strokeStyle = 'rgba(155, 140, 242, 0.10)';
    ctx.lineWidth = 3;
    for (const [cx, cy, r] of [[1180, -40, 180], [60, -60, 140], [1240, 760, 200]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawTitle(game) {
    backdrop();
    text('ECHO WORDS', FIELD.width / 2, 78, 72, PALETTE.text, 800, 'center');
    text('the word game that talks back', FIELD.width / 2, 128, 24, PALETTE.muted, 500, 'center');
    text('Every word you play leaves an echo — and your next word must hide it.', FIELD.width / 2, 158, 19, PALETTE.teal, 600, 'center');

    panel(190, 186, 900, 330);
    text('HOW TO PLAY', 230, 216, 22, PALETTE.gold, 800);
    const rules = [
      ['1', 'Each round leaves an ECHO — the last two letters of the word just played.'],
      ['2', 'Your word must HIDE the echo inside it, in order — at the start, in the middle, or at the end.'],
      ['3', 'MIRROR rounds (3 and 6) flip the echo backwards — and pay DOUBLE points.'],
      ['4', 'Longer words, rare letters (J Q X Z) and an echo buried deep earn more.'],
    ];
    rules.forEach(([num, rule], i) => {
      const y = 252 + i * 34;
      ctx.fillStyle = PALETTE.violet;
      ctx.beginPath();
      ctx.arc(246, y, 13, 0, Math.PI * 2);
      ctx.fill();
      text(num, 246, y + 1, 16, '#fff', 800, 'center');
      text(rule, 270, y, 18, PALETTE.text, 500);
    });
    // Worked example, two lines: PLANET leaves ET; LETTER hides it in the middle.
    text('EXAMPLE', 230, 396, 16, PALETTE.muted, 800);
    wordTiles('planet', 230, 412, 34);
    text('leaves the echo', 486, 429, 18, PALETTE.muted, 500);
    tile('E', 660, 412, 34, true);
    tile('T', 700, 412, 34, true);
    wordTiles('letter', 230, 454, 34);
    text('hides ET in the middle  ·  +90 pts', 486, 471, 18, PALETTE.good, 700);

    text('CONTROLS — type letters or click the keys  ·  ENTER plays your word  ·  BACKSPACE deletes  ·  H hints', FIELD.width / 2, 552, 18, PALETTE.text, 600, 'center');
    text(`Round 1 begins with  ${game.previousWord.toUpperCase()}  — its echo is  ${echoOf(game.previousWord).toUpperCase()}`, FIELD.width / 2, 586, 18, PALETTE.teal, 600, 'center');
    const pulse = 0.85 + 0.15 * Math.sin(Date.now() / 400);
    ctx.globalAlpha = pulse;
    text('Press ENTER or click anywhere to start', FIELD.width / 2, 640, 24, PALETTE.gold, 800, 'center');
    ctx.globalAlpha = 1;
    if (game.best > 0) text(`Best score: ${game.best}`, FIELD.width / 2, 676, 16, PALETTE.muted, 500, 'center');
  }

  return { draw, keyRects, hintRect };

  function draw(game, screen, best) {
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    if (screen === SCREEN_TITLE) drawTitle(game);
    else if (screen === SCREEN_PLAY) drawPlay(game, best);
    else drawOver(game, best);
  }

  /** Every on-screen key as a hit rectangle: { letter, x, y, w, h }. */
  function keyRects() {
    const rects = [];
    KEYBOARD.rows.forEach((row, rowIndex) => {
      const rowWidth = row.length * KEYBOARD.keyWidth + (row.length - 1) * KEYBOARD.gap;
      let x = (FIELD.width - rowWidth) / 2;
      const y = KEYBOARD.top + rowIndex * (KEYBOARD.keyHeight + KEYBOARD.gap);
      for (const letter of row) {
        rects.push({ letter, x, y, w: KEYBOARD.keyWidth, h: KEYBOARD.keyHeight });
        x += KEYBOARD.keyWidth + KEYBOARD.gap;
      }
    });
    // DEL and ENTER ride on the bottom row, to the right of the letters.
    const bottomY = KEYBOARD.top + 2 * (KEYBOARD.keyHeight + KEYBOARD.gap);
    const rowWidth = 7 * KEYBOARD.keyWidth + 6 * KEYBOARD.gap;
    let x = (FIELD.width - rowWidth) / 2 + rowWidth + KEYBOARD.gap;
    rects.push({ letter: 'DEL', x, y: bottomY, w: KEYBOARD.keyWidth, h: KEYBOARD.keyHeight });
    x += KEYBOARD.keyWidth + KEYBOARD.gap;
    rects.push({ letter: 'ENTER', x, y: bottomY, w: 110, h: KEYBOARD.keyHeight });
    return rects;
  }

  /** The hint button's hit rectangle. */
  function hintRect() {
    return { x: 1006, y: KEYBOARD.top, w: HINT_BUTTON.width, h: HINT_BUTTON.height };
  }

  function drawPlay(game, best) {
    backdrop();
    // Top bar: title, round, score.
    text('ECHO WORDS', 36, 32, 22, PALETTE.text, 800);
    text(`ROUND ${game.round} / 6${game.mirror ? '  ·  MIRROR' : ''}`, FIELD.width / 2, 32, 22, game.mirror ? PALETTE.gold : PALETTE.text, 800, 'center');
    text(`SCORE ${game.score}   ·   BEST ${Math.max(best, game.score)}`, 1244, 32, 20, PALETTE.muted, 600, 'right');

    // Echo banner: the word that left the echo, and the echo itself.
    panel(36, 66, 1208, 84);
    text('ECHO FROM', 64, 92, 14, PALETTE.muted, 800);
    wordText(game.previousWord, 64, 122, 30);
    text('→  YOUR WORD MUST HIDE', 300, 108, 17, PALETTE.muted, 600);
    // The echo chip: two big gold tiles, fixed clear of the middle text.
    const chipX = 620;
    text('ECHO', chipX, 92, 14, PALETTE.muted, 800);
    tile(game.echo[0].toUpperCase(), chipX, 100, 40, true);
    tile(game.echo[1].toUpperCase(), chipX + 46, 100, 40, true);
    if (game.mirror) {
      ctx.fillStyle = PALETTE.gold;
      rr(740, 100, 150, 40, 10);
      ctx.fill();
      text('MIRROR ×2', 815, 121, 18, '#241d05', 800, 'center');
      text('the echo runs backwards!', 910, 121, 17, PALETTE.gold, 600);
    } else {
      text('at the start, in the middle, or at the end', 740, 121, 17, PALETTE.teal, 600);
    }

    // The word being typed: eight tile slots, centred.
    const slot = 62;
    const slotsWidth = 8 * slot + 7 * 8;
    const slotsX = (FIELD.width - slotsWidth) / 2;
    const slotsY = 172;
    for (let i = 0; i < 8; i += 1) {
      const x = slotsX + i * (slot + 8);
      if (i < game.input.length) tile(game.input[i].toUpperCase(), x, slotsY, slot);
      else {
        ctx.strokeStyle = PALETTE.tileEdge;
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 2;
        rr(x, slotsY, slot, slot, 10);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    // Blinking caret after the last typed letter.
    if (game.input.length < 8 && Math.floor(Date.now() / 500) % 2 === 0) {
      const caretX = slotsX + game.input.length * (slot + 8) + slot / 2;
      ctx.fillStyle = PALETTE.gold;
      ctx.fillRect(caretX - 2, slotsY + 10, 4, slot - 20);
    }

    // Feedback and cheer lines under the rack.
    const fbColor = game.feedbackGood ? PALETTE.good : game.feedback.startsWith('✕') ? PALETTE.bad : PALETTE.muted;
    text(game.feedback, FIELD.width / 2, 262, 19, fbColor, 600, 'center');
    if (game.cheer) text(game.cheer, FIELD.width / 2, 292, 20, PALETTE.gold, 800, 'center');
    if (game.hints.length > 0) {
      text('HINT — these hide the echo:', FIELD.width / 2, 322, 17, PALETTE.teal, 600, 'center');
      const totalW = game.hints.reduce((sum, w) => sum + w.length * 30 + 30, 0);
      let hx = (FIELD.width - totalW) / 2;
      for (const hint of game.hints) {
        const w = hint.length * 30 + 20;
        panel(hx, 336, w, 34, PALETTE.card, PALETTE.teal);
        text(hint.toUpperCase(), hx + w / 2, 354, 19, PALETTE.text, 700, 'center');
        hx += w + 10;
      }
    }

    // The chain so far, left; how points work, right.
    panel(36, 386, 600, 84);
    text('THE CHAIN SO FAR', 60, 406, 15, PALETTE.muted, 800);
    if (game.history.length === 0) {
      text('No words yet — play your first word to start the chain.', 60, 440, 17, PALETTE.text, 500);
    } else {
      game.history.forEach((entry, i) => {
        const col = i < 3 ? 0 : 1;
        const row = i % 3;
        const x = 60 + col * 300;
        const y = 428 + row * 16 - 8;
        ctx.font = `600 15px ${FONT}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = PALETTE.muted;
        ctx.fillText(`${i + 1}.`, x, y + 8);
        const after = wordText(entry.word, x + 24, y + 8, 15);
        ctx.fillStyle = entry.mirror ? PALETTE.gold : PALETTE.good;
        ctx.fillText(`+${entry.points}${entry.mirror ? ' ×2' : ''}`, after + 10, y + 8);
      });
    }
    panel(660, 386, 584, 84);
    text('HOW POINTS WORK', 684, 406, 15, PALETTE.muted, 800);
    text('10 pts per letter  ·  J Q X Z pay +15  ·  echo start +10', 684, 432, 16, PALETTE.text, 500);
    text('echo middle +20  ·  end +30  ·  wrong guess −5  ·  mirror ×2', 684, 456, 16, PALETTE.text, 500);

    // On-screen keyboard.
    for (const key of keyRects()) {
      if (key.letter === 'ENTER') {
        ctx.fillStyle = PALETTE.teal;
        rr(key.x, key.y, key.w, key.h, 10);
        ctx.fill();
        text('ENTER ↵', key.x + key.w / 2, key.y + key.h / 2 + 1, 17, '#0b2b28', 800, 'center');
      } else if (key.letter === 'DEL') {
        ctx.fillStyle = PALETTE.card;
        rr(key.x, key.y, key.w, key.h, 10);
        ctx.fill();
        ctx.strokeStyle = PALETTE.tileEdge;
        ctx.lineWidth = 2;
        ctx.stroke();
        text('DEL ⌫', key.x + key.w / 2, key.y + key.h / 2 + 1, 15, PALETTE.text, 700, 'center');
      } else {
        ctx.fillStyle = PALETTE.tile;
        rr(key.x, key.y, key.w, key.h, 10);
        ctx.fill();
        ctx.strokeStyle = PALETTE.tileEdge;
        ctx.lineWidth = 2;
        ctx.stroke();
        text(key.letter, key.x + key.w / 2, key.y + key.h / 2 + 1, 22, PALETTE.text, 700, 'center');
      }
    }
    const hint = hintRect();
    ctx.fillStyle = game.hintLeft ? PALETTE.violet : PALETTE.tileUsed;
    rr(hint.x, hint.y, hint.w, hint.h, 10);
    ctx.fill();
    ctx.strokeStyle = game.hintLeft ? '#c9bfff' : PALETTE.tileEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(game.hintLeft ? 'HINT  (H)' : 'HINT USED', hint.x + hint.w / 2, hint.y + hint.h / 2 + 1, 17, '#fff', 800, 'center');
  }

  function drawOver(game, best) {
    backdrop();
    text('GAME OVER', FIELD.width / 2, 78, 56, PALETTE.text, 800, 'center');
    text('Six rounds, six echoes hidden.', FIELD.width / 2, 122, 20, PALETTE.muted, 500, 'center');
    text(`${game.score}`, FIELD.width / 2, 196, 84, PALETTE.gold, 800, 'center');
    text('TOTAL POINTS', FIELD.width / 2, 246, 16, PALETTE.muted, 800, 'center');
    const bestWord = game.history.reduce((top, e) => (top === null || e.points > top.points ? e : top), null);
    if (bestWord) {
      text(`Best word: ${bestWord.word.toUpperCase()}  (+${bestWord.points} pts, echo “${bestWord.echo.toUpperCase()}” ${bestWord.position})`, FIELD.width / 2, 282, 19, PALETTE.teal, 700, 'center');
    }
    if (game.score >= best && game.score > 0) text('★ A new best score! ★', FIELD.width / 2, 312, 19, PALETTE.gold, 800, 'center');

    // Round-by-round table.
    panel(340, 336, 600, 240);
    text('ROUND BY ROUND', 370, 362, 16, PALETTE.muted, 800);
    game.history.forEach((entry, i) => {
      const y = 392 + i * 30;
      ctx.font = `600 17px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText(`${i + 1}.`, 370, y);
      const after = wordText(entry.word, 400, y, 17);
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText(`echo “${entry.echo.toUpperCase()}” ${entry.position}${entry.mirror ? ' · MIRROR ×2' : ''}`, after + 14, y);
      ctx.fillStyle = PALETTE.good;
      ctx.textAlign = 'right';
      ctx.fillText(`+${entry.points}`, 910, y);
      ctx.textAlign = 'left';
    });
    const pulse = 0.85 + 0.15 * Math.sin(Date.now() / 400);
    ctx.globalAlpha = pulse;
    text('Press ENTER or click anywhere to play again', FIELD.width / 2, 622, 24, PALETTE.gold, 800, 'center');
    ctx.globalAlpha = 1;
    text(`Best score: ${Math.max(best, game.score)}`, FIELD.width / 2, 658, 16, PALETTE.muted, 500, 'center');
  }
}

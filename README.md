# ECHO WORDS — the word game that talks back

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Kamprett92/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Kamprett92/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game for the make.fun bounty **"Build a Word Game People Want to Play"**. No install, no network — open `game/index.html` in desktop Chrome (or run `node serve.ts` and visit http://localhost:8080) and play.

## The twist: every word leaves an echo

Each word you play leaves behind an **echo** — its last two letters. Your next word must **hide that echo inside it**, in order, anywhere: at the start, in the middle, or at the end.

> `PLANET` leaves the echo `ET` — so `LETTER` hides `ET` in the middle and scores.

That one rule turns every round into a small hunt: the echo you leave behind decides what you can play next, so a clever word is one that leaves an echo your *next* word can hide. The chain of six rounds is the whole game — there is no board, no tiles to place, only the echo talking back.

Rounds 3 and 6 are **mirror rounds**: the echo runs backwards and pays **double points**. If an echo ever has nowhere to hide, a fresh word drops in and the chain carries on.

## How points work

- 10 points per letter
- Rare letters pay extra: J, Q, X, Z +15 each; K, V, W, Y, F, B, G, P +5 each
- Echo position: at the start +10, in the middle +20, at the end +30
- Mirror rounds pay double
- A wrong guess costs 5 points and tells you exactly why: too short, not a word the game knows, missing the echo, or already played

## Controls

- **Type letters** on your keyboard, or **click the on-screen keys**
- **ENTER** plays your word · **BACKSPACE** deletes a letter
- **H** (or the HINT button) shows three words that hide the echo — once per round
- **ENTER / click** starts the game and plays again after the final round
- **ESC** returns to the title screen

## What you see

- **Title screen** — the full rules, a worked example (`PLANET → LETTER`), and the controls
- **Play screen** — the echo banner with the echo in gold tiles, your word as it is typed, live feedback on every guess, the chain so far, and the points table
- **Game-over screen** — total score, best word, and a round-by-round table

Six rounds, about three minutes a game. The best score is kept in your browser between visits.

## Files

- `game/index.html` + `game/src/*.js` — the whole game, plain static files, no libraries, no network requests
- `game/src/words.js` — the dictionary (1,804 common English words) the game judges, hints, and plays from
- `game/src/echo.js` — the echo rules: finding, hiding, and scoring
- `game/src/state.js` — rounds, score, history, and feedback
- `game/src/render.js` — the canvas painter for all three screens
- `game/src/input.js` — keyboard and mouse
- `game/src/shots.js` — the staged scenes behind `?shot=start|play|chain|end`
- `?seed=N` fixes the starting word, so every screenshot is reproducible from the same seed
- `main.ts` — hands `game/` and `screenshots/` in and writes `dossier.json`
- `screenshots/` — four real renders of the game: title, mirror round in play, game over, and a long chain

## License

MIT — see `LICENSE`.

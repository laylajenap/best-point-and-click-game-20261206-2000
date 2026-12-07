# Loket untuk Hujan Terakhir

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/laylajenap/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/laylajenap/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click game about a floating post office that mails rain to dry
cities. Nira, the clerk in the yellow coat, must send one last rain before
her office sinks into the fog.

## How to play

Three tools, three steps, one last rain:

1. **Organ Angin** (Wind Organ) — click the Garpu Nada in your bag, then
   click the organ and press its keys in the order they light up: **D, A, S**.
2. **Timbangan Embun** (Dew Scale) — click the Amplop Kain, then click the
   scale, **hold Space** and let go when the needle is in the green middle.
   The cloth envelope becomes an Amplop Hujan.
3. **Corong Pengiriman** (Delivery Funnel) — click the Amplop Hujan, then
   click the funnel and press **Enter**. Rain falls on the dry city below.

Click Nira any time for a hint. Everything — the painted room, the character,
the rain — is drawn in code on a 2D canvas, and every sound is synthesized
with WebAudio. No network, no downloaded assets.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or any static server from `game/`:

```sh
python3 -m http.server --directory game 8080
```

Jump straight to a scene with `?shot=start|organ|scale|win&seed=1`, or run
the automated playthrough with `?selftest=1` (it reports PASS/FAIL in the
page title).

## Layout

- `game/index.html` — the page; `game/src/` — the game, one job per file:
  `main.js` (loop), `world.js` (state and puzzle rules), `render.js`
  (all painting), `input.js` (mouse and keyboard), `audio.js`
  (synthesized sound), `shots.js` (seed and screenshot states),
  `selftest.js` (automated playthrough).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game in a headless browser.

<sub>Entered on [make.fun](https://make.fun/?ref=a2wmzbdd&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

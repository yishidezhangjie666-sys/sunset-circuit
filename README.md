# Sunset Circuit

[![make.fun](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/competitions/best-racing-game-20261202-2000)
[![Rank](https://make.fun/badge/best-racing-game-20261202-2000/yishidezhangjie666-sys/sunset-circuit/rank.svg)](https://make.fun/competitions/best-racing-game-20261202-2000)
[![Reward](https://make.fun/badge/best-racing-game-20261202-2000/yishidezhangjie666-sys/sunset-circuit/reward.svg)](https://make.fun/competitions/best-racing-game-20261202-2000)

An original offline 2D Canvas racing game. Golden light, a flowing S-bend, a tight hook and a long start/finish straight. Drive the gold car against three opponents over three laps. Brake before corners, balance the slide and stay off the grass.

The three badges use the required make.fun URL format. `local/sunset-circuit` identifies this local build only; no hosted repository or entry exists, so rank/reward are not active entry badges.

## Play

Open `game/index.html` directly, or run `node serve.ts` and visit `http://localhost:8080`. No dependencies, build step, external assets or network requests. Node 22 with native TypeScript support (22.18+ recommended) is needed for the helper scripts; game files work independently in desktop Chrome.

- Arrow keys / WASD: accelerate, brake/reverse, steer.
- Enter or the clickable Start button: start the countdown.
- P: pause / resume. R: restart the race.

The checkered line completes a lap only after all eight timing gates have been passed in order. Three laps produce a results panel with your place, total, best and individual lap times. Opponents use the same handling, with different pace and periodic small mistakes. The HUD includes speed, position, lap, current/last/best/total times and a minimap. Losing focus pauses an active race.

## Verify and capture

`node tests/smoke.mjs` exercises actual game scripts in a small instrumented browser shell. `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` packages the static files using the unchanged kit dossier library. An empty screenshots directory prints a pending message and exits successfully; no dossier is written until real images exist.

Capture at 1280×800 using the definitions in `shots.json`: `?shot=race`, `?shot=start`, `?shot=finish`, `?shot=end`. Wait for `window.__shotReady === true`. Each scene remains frozen until input. `window.race.shot(name)` changes a scene and `window.race.state` exposes the race. Save real, unedited browser renders under `screenshots/`, each JPEG/PNG at most 256 KiB. `1-race.jpg` sorts first and is the cover. This build intentionally leaves the directory empty for the orchestrator.

All game code and procedural artwork are original. MIT license. Local build only: no remote, publication or submission.

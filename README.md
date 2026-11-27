[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Albertard/makefun-turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Albertard/makefun-turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Gobble's Great Escape

A turkey escape game for the [make.fun "Make the best turkey escape game" bounty](https://make.fun/bounty/turkey-run-game-01) ($250).

Thanksgiving dinner is tonight — and **you** are the main course. Outrun Farmer Gus from the farmyard, through the barn and the kitchen, to the woods 1000 metres away. Jump the fences, duck the flying carving knives, dodge the oven, hide in the haystacks, and grab the corn on the way.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open http://localhost:8080). No build step, no network — every file is local.

- **Space / ↑ / click** — jump (also starts the game and restarts after the end)
- **↓** — duck under flying knives; press it next to a haystack to hide from the farmer
- **← / →** — slow down / urge the turkey on
- **P / Esc** — pause, **M** — mute, **R** — run again after being caught

## The run

- **HUD:** score, distance to the woods, 3 lives (tail feathers), the zone, and a farmer-proximity bar — when it fills red, Gus is right behind you.
- **Zones:** The Farmyard (fences, gravy), The Barn (flying carving knives), The Kitchen (ovens, carving knives) — then freedom in the woods.
- **Endings:** caught by Gus, or escaped at 1000 m. Best score is kept in the browser.

## The game

- `game/index.html` — the page; `game/src/` is the whole game, one file per job:
  - `config.js` — tuning numbers and the autumn palette
  - `world.js` — the escape: turkey, farmer, obstacles, zones, collisions
  - `render.js` — all the canvas art (turkey, farmer, farm, barn, kitchen)
  - `audio.js` — synthesised WebAudio sounds and music (no audio files)
  - `input.js` — keyboard + mouse
  - `shots.js` — staged screenshot scenes (`?shot=start|play|kitchen|end&seed=N`)
  - `main.js` — boot and the fixed-step game loop
- `screenshots/` — 4 real renders of the game in a browser: title, farmyard run, kitchen run, caught.
- `main.ts` — the make.fun hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`.

Original art, sounds, music and names, drawn and synthesised for this game. No engine, no copied assets.

## License

MIT — see [LICENSE](LICENSE).

[![Tidelight](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/nonicon/Tidelight/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/nonicon/Tidelight/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

# Tidelight

A complete, original point-and-click adventure game that runs entirely in the browser from static files — no build step, no network requests.

## The story

The great lamp of the Tidelight lighthouse has gone dark in a storm, and the fishing fleet is coming home on the tide. Mara, the keeper's apprentice, must relight it before the boats reach the point. Talk to Bram, the old keeper; search the cottage for oil and matches; read the letter her mother left behind; climb the tower stair and bring the light home.

## How to play

- **Click the ground** to walk there. Mara walks to what you click before she uses it.
- **Click people and things** to talk, take, open and read. Hovering a hotspot shows what Mara will do there.
- **Click an item in the satchel** to pick it up, then click a hotspot to use it there — a key on a door, oil on the lamp, a letter on an old friend.
- **Space / click** advances dialogue, **Esc** closes it, **M** mutes the sea, **1–6** select satchel items.
- The **? Hint** button always knows what to do next.

The game has three painted scenes (the cliff at dusk, the cottage, the lamp room), an NPC who remembers what you have done, a small chain of story-driven puzzles, synthesised sea ambience and sound effects, and a proper ending with your time and click count.

## Play it

Serve `game/` with any static server and open `index.html`:

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser. Everything the game loads — scripts, art and sound — lives under `game/` or is generated at runtime; it makes no network requests.

## Screenshots

The four screenshots in `screenshots/` are real renders of the game's own code, staged with `?shot=start|play|lamp|end` (see `shots.json`). The cover shows the cliff at dusk: Mara, Bram, the lighthouse and cottage, with a dialogue line and two objects in the satchel.

## Layout

- `game/index.html` — the page; `game/src/` holds the game's own source, one job per file:
  - `config.js` — canvas size, palette, layout
  - `art.js` — painted backgrounds and item icons
  - `character.js` — Mara's walk and silhouette
  - `world.js` — scenes, hotspots, items and use rules
  - `dialogue.js` — the dialogue queue and Bram's memory
  - `inventory.js` — the satchel strip
  - `input.js` — pointer and keyboard mapping
  - `ui.js` — top bar, dialogue bar, title and ending screens, cursor
  - `engine.js` — state, walking, actions, puzzles, ending
  - `shots.js` — deterministic screenshot scenes
  - `main.js` — boot and game loop
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see `LICENSE`.

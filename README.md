# Glassmere Angler — One Dawn, Twelve Fish

Spend one quiet day on a mountain lake. Land fish to earn coins, meet the day’s quota, and fill a field journal of twelve original species. Upgrade your tackle at the dock and decide how much line tension you dare.

[![Best fishing game](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![Current rank](https://make.fun/badge/best-fishing-game-20261213-1200/g90306863-bot/glassmere-angler-bot/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![Reward](https://make.fun/badge/best-fishing-game-20261213-1200/g90306863-bot/glassmere-angler-bot/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

## How to play

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Start / continue | Space or Enter | Click |
| Aim, charge, cast | ← / → to aim, hold Space, release | Aim with pointer, hold and release |
| Choose lure depth | Q / E or ↑ / ↓ | Scroll wheel |
| Hook a bite | Space | Click |
| Reel during a fight | Hold Space | Hold mouse button |
| Counter a fish’s run | A / D | Move pointer toward the fish’s pull |
| Dock shop | B | Use the shop cards |
| Pause / help / sound | P or Esc / H / M | — |

The bobber dips before a bite. Hook after the bite signal for a better hook; a very early or late hook loses the fish. Keep tension in the safe band while reeling, ease off during a run, and steer against the fish. Too much tension snaps the line; too little lets the fish escape. Casts move the day toward dusk. The prize fish pays a one-time bonus. At day’s end, start another dawn with your journal and upgrades or begin fresh.

## Features

- A complete dawn-to-dusk fishing day with quota, catch values, prize fish, and day summary.
- Twelve hand-drawn species with distinct silhouettes, patterns, depth ranges, rarity, and fight strength.
- Four tackle upgrades with visible levels and meaningful effects on casts, fights, bite rate, and deep-water visibility.
- A field journal, catch cards, tackle shop, fish runs, hook timing grades, combo value bonus, and synthesized sound.
- Canvas 2D rendering, WebAudio synthesis, seeded scenes, and no runtime network dependencies.
- Screenshot scenes: `?shot=start`, `?shot=play`, `?shot=catch`, and `?shot=shop`. Add `&seed=1` to make a scene repeatable.

## The twelve species

Glassfin Minnow, Sunscale Perch, Reedrunner, Bluebell Char, Moonray, Copperjaw, Needleback Pike, Ribbonfin, Lanternling, Stoneback, Crown Trout, and Dawnkeeper.

## Run locally

Use Node 22 or newer and run `node serve.ts` from the repository root. Open the local address printed by the server. The static game lives in `game/` and works offline after it is served.

To build the make.fun dossier locally, run `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## License

The game source is provided under the license in [LICENSE](LICENSE). The make.fun dossier builder in `vendor/` retains its included license and was not modified.

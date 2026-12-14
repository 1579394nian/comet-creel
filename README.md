# Comet Creel — night fishing under a comet sky

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/1579394nian/comet-creel/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/1579394nian/comet-creel/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

An original fishing game that plays offline in a desktop browser. You fish
one night from a lantern-lit dock under a comet: cast into the Lantern
Shallows, the Reed Beds or the deep Comet Channel, tempt the shadows
cruising each water, strike the bite, and fight the fish home on a line
that snaps if you bully it and goes slack if you daydream. Sell every
catch, upgrade your rod, line and lure at the Lantern Shop, and fill the
catch log — earn the 400-coin quota before dawn.

Built for the make.fun bounty
[Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200)
($100, 50 paid places).

## Play it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
node serve.ts
# then open http://localhost:8080
```

No build step, no network request, no library: plain static files under
`game/` (HTML, ES modules, canvas, WebAudio).

## Controls

- **Mouse** — aim the cast
- **Hold SPACE / mouse, release** — charge and cast (power meter ping-pongs)
- **R (hold) or mouse (hold)** — reel the lure in slowly; during a fight, gain line
- **J** — jig the lure to spark interest
- **SPACE / click** — strike when the bite prompt flashes
- **X** — retrieve the lure and cast again
- **B** — Lantern Shop (rod / line / lure upgrades, keys 1–3 or click)
- **L** — catch log
- **P / ESC** — pause · **M** — mute

## How a night works

1. **Cast.** Angle and power decide where the lure lands. Short casts stay
   in the Lantern Shallows (small, eager fish); full-power casts reach the
   Comet Channel, where the heavy, valuable species cruise — and fight
   hardest.
2. **Tempt.** Fish shadows gain interest as the lure works near them.
   Reeling slowly and jigging raise the bite rate; better lures charm
   rarer species, and soft rain brings everything up.
3. **Strike.** When a fish commits, a short bite window opens. Miss it and
   it spits the lure — tempt it again.
4. **Fight.** Hold to reel and gain line, but tension climbs — fastest
   while the fish runs. Max tension snaps the line; too long slack and it
   shakes free. Stronger line forgives greed; a better rod gains line
   faster and casts farther.
5. **Sell and upgrade.** Every catch is weighed, priced and logged, then
   sold on the spot. Spend coins between casts: the shop is where a
   400-coin night becomes possible.
6. **Dawn.** Five minutes of night. Meet the quota and the creel is heavy;
   miss it and the comet fades on an empty basket. Either way the log
   remembers all 14 species you found.

## The waters and the fish

14 original species across three waters, from the Candle Minnow in the
shallows to the legendary Cometfin Leviathan in the channel — each with
its own silhouette, markings, weight range, value and fight strength.
Weather shifts through the night (calm, breeze, soft rain) and changes
how boldly fish bite and how often the rare ones rise. Fireflies drift
over the reeds, the lantern flickers on the dock, and the comet's
reflection shivers on the channel — the interface stays at the edges and
leaves the water to the fish.

## Screenshots

`screenshots/` holds four real renders of the game (see `shots.json`):
a Starfall Trout on the line mid-fight, the bite moment in the Reed Beds,
a counted Moonspot Koi catch, and the catch log with the night's worth.
Deterministic scenes live behind `?shot=fight|bite|caught|log&seed=N`.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored `buildDossier` from `vendor/makefun-game.ts`.

## Layout

- `game/index.html` — the page and canvas
- `game/src/config.js` — zones, species, gear, weather, tuning
- `game/src/world.js` — the night: cast, tempt, strike, fight, sell, upgrade
- `game/src/render.js` — comet sky, dock, water, fish, panels
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — generated WebAudio sounds, no files
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/main.js` — boot and the one game loop
- `main.ts` / `serve.ts` — hand-in and local server

# Terrasaura

(Formerly Tooth & Claw: the repository and the address below keep the old name.)

A 3D pixel-art dinosaur survival game by SuperBusy Studios. It runs in the browser and can be added to a phone's
home screen, where it opens full screen and plays offline.

**Play:** https://galileo88.github.io/Tooth-Claw/

## On a phone

- **iPhone / iPad:** open the link in Safari, tap Share, then **Add to Home Screen**. Open it from the new icon.
- **Android:** open the link in Chrome and tap **Install app** (or menu, then Add to Home screen).

The first launch downloads the game (about 50 MB, mostly sounds and music) in the background; after that it plays
without a connection. Saves are kept on the device, and a home-screen copy keeps its own saves, separate from the
browser's.

## Publishing (GitHub Pages)

The site is this repository as it is: `index.html` at the top, with `sw.js`, `manifest.webmanifest`, `icons/`, `img/`,
`video/` and `sfx/` beside it. To put it online once: on GitHub, **Settings > Pages**, Source **Deploy from a branch**,
branch **main**, folder **/ (root)**. Every push after that updates the site within a minute or two.

After changing anything, run `python build.py` before committing: it rebuilds `index.html` and `sw.js`. The new
`sw.js` is what tells installed copies there's an update (they pick it up the next time they're opened online).

## Source

The game's source is split into files by system under `src/`. `build.py` joins them back into the one
playable page, **index.html**.

## Building

```
python build.py
```

That writes `index.html` next to `build.py` (in this folder), and `sw.js` from `src/sw.js`, the service worker
that makes the game installable and playable offline, with the list of the game's files and a version hash. It needs only Python 3,
with nothing to install. `python build.py --check "some old copy.html"` also says whether the
build matches that file byte for byte.

## How it fits together

`src/index.html` is the page: its markup, with one line per source file:

```
<!--@include js/06-cliffs.js-->
```

The build replaces each such line with that file's contents, exactly as they are, and changes
nothing else. So the order of those lines is the order the code runs in.

All the files in `src/js/00`–`22` and `99` go into **one** `<script>`, and share one scope, as they did
in the single file. A name defined in one file can be used in any later one, and functions in
any of them. This first split moved no code and renamed nothing; its build is identical to the
single file it came from.

| File | What's in it |
|---|---|
| `css/base.css`, `hud.css`, `touch.css`, `menus.css` | page, HUD, touch controls, menu styles |
| `css/stone-ui.css`, `stone-menus.css` | the stone pixel-art panels, buttons and menus (embedded images) |
| `css/phone-hud.css`, `ochre-panels.css` | phone-sized HUD, the painted title panel |
| `css/boot.css` | the splash, logo and loading screen |
| `html/menus.html` | every menu screen's markup (title, New Game, Options, Save/Load, Craft, Bag...) |
| `js/00-sprites.js` | the pixel sprite generator (shaded ellipsoid models to outlined pixel art) |
| `js/01-models-creatures.js` | dinosaur, animal and human models and poses |
| `js/02-models-props.js` | trees, rocks, bushes, buildings and other props |
| `js/03-sprites-2d.js` | 2D pixel sprites (decor, icons) |
| `js/04-game-core.js` | species stats, world sizes, game state, model baking at start-up |
| `js/05-worldgen.js` | the island: terrain, biomes, islets |
| `js/06-cliffs.js` | cliffs, gullies (ramps) and vines |
| `js/07-ground.js` | ground drawing and tiles |
| `js/08-movement-nav.js` | movement, collision, chase routes, wandering and herds |
| `js/09-creatures.js` | creatures: babies, nests, calls, the food chain, pterodactyl hunting |
| `js/10-sea-and-birds.js` | the sea, fish, birds, flying pterodactyls |
| `js/11-player.js` | the player, hotbar, bow, waterskin, torches, the lean-to |
| `js/12-weather-time.js` | weather, day and night, the world's clock |
| `js/13-render-2d.js` | the 2D fallback renderer |
| `js/14-render-3d-setup.js` | WebGL2 renderer: atlas, models, shaders, buffers |
| `js/15-render-3d-frame.js` | each frame: instances, sun, camera, drawing |
| `js/16-hud.js` | fog of war, health and stamina, HUD, inventory, basket |
| `js/17-audio.js` | volume, sounds, ambience, music, footsteps |
| `js/18-perf-debug.js` | the performance readout (F3) and the debug log (F4) |
| `js/19-input.js` | keyboard, mouse, touch, gamepad |
| `js/20-menus.js` | menu navigation and screens |
| `js/21-saving.js` | saves, loading, autosave |
| `js/22-splash-loading.js` | the splash ("Press any button"), the studio logo video and the loading screen |
| `js/99-start.js` | the line that starts it all (kept last) |
| `sw.js` | the service worker template (offline play); `build.py` writes the real `sw.js` from it |
| `js/cave-walls.js`, `cave-art.js` | the cave-wall panels and title cave art (separate scripts) |

## Sounds and music

The page loads them at run time from the `sfx/` folder next to it (music is in `sfx/m`), so keep
that folder beside the built `index.html`. Its folders: `a` ambience loops, `m` music, `n` and `u` player and world
sounds, `v` creature voices.

The studio logo is `video/superbusy_logo.mp4` (720p, from the 1080p original), also loaded from
beside the page, so keep the `video/` folder there too. The splash art is `img/splash.webp` (made from `splash_art.png`) with the studio mark
`img/studio_mark.webp` drawn separately in the corner (so it's never trimmed),
loaded the same way, so keep `img/` beside the page as well.

## Fonts

Both fonts are built into the page (inside `src/css/stone-ui.css`), so the game needs no font files to run.
Copies are kept in `fonts/` (`.ttf` to install on your computer, `.woff2` as used in the page):

- **Kindlewild**: the custom font (titles, tagline, menu headings, the splash). Full set of 217 characters,
  including accented letters.
- **Tooth and Claw Carved**: the button and label font. It is a cut-down copy of Barlow (SIL Open Font License),
  with only 88 characters (A-Z, a-z, 0-9 and common punctuation).

## License

`LICENSE.txt`: (c) 2026 SuperBusy Studios, all rights reserved. The Barlow-based button font is the one
exception, under the SIL Open Font License (`fonts/LICENSE-Barlow-OFL.txt`).

The sounds come from licensed libraries for use inside this game only. They are not for reuse.

## Address options (add after `#` in the address bar)

- `size=small|medium|large|xl` builds that size when going straight into a game
- `nocliffs` turns cliffs off (for testing); worlds from saves made before cliffs stay flat anyway
- `perf` shows the performance readout
- `animaldebug` enables detailed creature logs and T-rex GPU checks. Tapping the compass five times also enables these checks while animal markers are visible.

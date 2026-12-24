# Building toys: the technical guide

Follow the [collision rules](collisions.md) for every level, set, prop and scripted route.


Where the code lives and the rules that keep it working on her iPad. 3D has its own guide: `docs/3d.md`.

## Where things live

```
src/world/places/<id>/   # one country per folder, found automatically (docs/code-map.md)
src/world/kit/           # shared country pieces: stampFlow, sections, StoryBeat, Stage, Guide, Hud, MapPin, knobs, clips, ...
src/world/engine3d/      # the shared 3D engine and the chibi rig (characters/)
src/world/labs/          # the camera, feel and dialogue labs (#/world/lab)
src/world/labs/ui/       # the labs' UI kit: buttons, sliders, cards, menus, drawers (ui.css holds its --lab-* colors)
.dimsum/extensions/lab/  # the same labs as DimSum tabs: a wrapper per lab (views/) around one shell (shell/)
src/sdk/                 # shared building blocks: say, sounds, puppets, drag and drop, math (below)
src/shell/               # the app wrapper: splash, trophy ceremony, seasonal/
src/world/home/          # the home screen: wide banners, rows of games by kind of play (its tiles and rows: src/world/catalog.ts)
src/world/shelf/         # the games' icons and the places' banners, hand-drawn SVG (shelf/STYLE.md)
art/STYLE.md             # the prompt for the few pictures still generated; art/source/ holds originals
scripts/                 # verify checks, QA robots, art and voice pipelines, review tools (scripts/README.md)
review/                  # (not in git) review pages; published to the review-pages branch
```

## Code rules

- **Reuse before you write.** Number helpers are `src/sdk/math.ts`, the sound context is `audio()`
  (`src/sdk/sounds.ts`; never `new AudioContext()`), the stamp → video → map flow is `useStampFlow`
  (`kit/stampFlow.tsx`), scenery she can poke is `<Poke>` (`kit/Poke.tsx`; `<TapPad />` gives a tappable thing of your
  own the same finger-sized target, `tapMin()` is the 64/88 px rule), 3D has `engine3d/`. A private copy at the top of
  a file drifts (one file's `DEG` meant radians-to-degrees, another's the reverse).
- **Delays end with their game.** Never `setTimeout`/`setInterval` in a game: they kept firing after she left.
  Components use `const timers = useTimers(); timers.later(fn, ms)`; a 3D world or class owns `new Timers()` and
  disposes it (a `Stage` subclass has `this.timers`). `scripts/check-timers.mjs`.
- **The way back undoes her last choice.** A game opened by its home screen card ends at home, and its top-left button
  goes there in one press (`src/world/home/from-home.ts`, `home` in `PlaceProps`). A game picked on a map ends on that
  map; a pin, a door or a table inside a trip goes back one level (`useOnCard` tells the two apart). Count the presses
  home from where a new card drops her.
- **Controls are one family.** Back is the top-left button (`useTopLeft`), progress is the one pill
  (`setProgress`), everything else is a `<HudButton role slot />` with a drawn icon (`docs/hud.md`,
  `scripts/check-hud.mjs`).
- **Lab controls come from `src/world/labs/ui/`**, on the web and in DimSum. The kit imports only React and itself,
  because DimSum bundles it into its extension (`scripts/bake.test.mjs` checks).
- **Every lab fits a phone the same way** (`labs/ui/layout.tsx`): `useLabLayout()` says `wide`, `side` or `sheet`,
  and a lab's panel is a `<Sheet>`: a card beside the stage, or on a phone or an upright iPad a sheet under it with
  three stops (peek, half, full). The stage ends at `--sheet-rest`, so the game or character is never under the
  controls. Under a finger the kit's controls grow to 40 px and more (`@media (pointer: coarse)` in `ui.css`).
- **Heavy libraries** (`three`, `perfect-freehand`) only inside a country folder or `src/world/engine3d/`, never from
  a file that loads at startup (`meta.ts`, `*sections.ts`, `puppets/index.ts`), so only that country downloads them
  (`scripts/check-heavy-imports.mjs`).
- **Dependencies:** installed are `three` (3D: toon bands, blob shadows, no post-processing) and
  `perfect-freehand` (finger strokes). Anything else: ask the user first, with what it enables that the SDK can't and
  what it costs.

## SDK: `import { ... } from '../../sdk'`

Read `src/sdk/index.ts`. The main pieces:

| Import | What it does |
|---|---|
| `say(text, opts?) → Promise` | Speak (awaitable); interrupts unless `{ interrupt: false }` |
| `sounds.*`, `audio()` | Synth sounds (`pop`, `correct`, `sparkle`, `whoosh`, `fanfare`, `note(0..10)`, `pickup`, `place`, `snap`); the one AudioContext. Recorded sounds: `kit/clips.ts` (`sfx` skill) |
| `clamp`, `lerp`, `smoothstep`, `damp(dt, rate)`, `wrapAngle`, `DEG`, `TO_DEG` | `sdk/math.ts`. `x += (target - x) * damp(dt, 8)` eases at any frame rate |
| `burst()`, `bigCelebration()` | Confetti |
| `useAlive()`, `useTimers()`, `useSayOnMount(text)` | Async scripts that stop when she leaves; delays; speak on mount |
| `<SparklePuppet>`, `<Buddy img voice>`, `usePuppet`, `spring`, ... | Live Sparkle, a flat sprite brought to life, your own 2D puppet (`docs/characters.md`) |
| `Line`, `lineText`, `speechLevel(voice)` | A spoken line (`string` or `{ text, voice }`), its text, how loud a voice is now |
| `<SayButton>`, `<BigButton>` | Hear-it-again; chunky pill button |
| `<PlayArea>`, `<Piece>`, `<Target>` | Pick up and put down (below) |
| `<JigsawPuzzle>`, `<StickerBoard>` | A real jigsaw from any picture; place-anywhere stickers from a tray |
| `usePointerDrag`, `toLocal`, `centerOf`, `distance` | Low-level dragging and coordinates |
| `useLandscape`, `useElementSize`, `useGameLoop`, `useSaved`, `useOnline` | Orientation, size, per-frame loop (write to refs), saved state, online check |
| `<ChoiceCards>`, `<Draggable>`/`<DropZone>` | Older quiz-style pieces: a small part at most, never the core |

Styling: inline styles + CSS variables from `src/theme.css` (`--pink`, `--lavender`, `--ink`, ...) and the size
variables in `src/world/world.css` (`--top-clear`, `--target`, the `--z-*` layers). Font is Fredoka. Animation:
`motion` (`motion/react`).

## Interactions: what to reach for

| She should... | Reach for |
|---|---|
| Drag something to one of a few places, sort into baskets | `PlayArea` + `Piece` + `Target` |
| Put pieces in exact spots | `JigsawPuzzle` (start 2×2, end 3×3), or `PlayArea` with `snapTo` |
| Place things anywhere (pizza, cake, stickers) | `StickerBoard` (positions are fractions of the surface) |
| Build a look (dress-up) | Big option buttons + `useSaved`; layered SVG whose colors are fills |
| Trace or draw | `usePointerDrag` + `perfect-freehand` |
| Scratch or paint to reveal | Canvas + `usePointerDrag` (`kit/ColoringPage`, `kit/ScratchReveal`) |
| Steer or catch something moving | `useGameLoop` + refs, writing to `el.style` |
| Walk, drive or play in 3D | `three` + `engine3d/` (`docs/3d.md`) |

`PlayArea` notes: `onPlace` returns `'snap'`, `'stay'`, `'home'` or `'reset'`; keep the same `id` and a piece glides
to its new spot even in a new parent; `snapTo` + `snapRadius` pull it in; `Target hint` pulses gold (turn it on
after a miss). Real uses: Italy's and China's activities, `StickerBoard` in Italy's pizzeria, `JigsawPuzzle` in
`src/world/PuzzleBook.tsx`.

Pitfalls:
- Motion's `drag` can lock up in iPad Safari when an element unmounts right after a drop. For many quick drags use
  `Piece` or `usePointerDrag`.
- Never `setState` 60 times a second: in `useGameLoop` and `onMove`, write to refs and `el.style`.
- Store positions as fractions (0..1), never px, so rotating the iPad doesn't scramble her work.
- A tap alternative for every drag (tap shows the spot, or places it for her). `touch-action: none` only on
  draggable things.
- **Steering feel** (learned on the Nan mountain road): the delays add up, so count them all: finger smoothing (0.03 s is
  enough), the time the nose takes to swing (`Feel.snap`) and the chase point (~10 m or more ahead, for no wobble).
  Together they were 0.4 s, which feels like lag at a steady 60 fps. A `lead` (a push aims further over at once) hides
  the wait without wobble; `touch_ms` doesn't see any of this. `verify` holds every steering knob to limits that answer
  at once (`docs/3d.md`, Steering limits): don't widen them. A push curve (power 1.2-1.6) keeps small pushes gentle; a
  camera that turns with the car amplifies wobble. Put the numbers on knobs (the feel lab) and let the user find the
  middle.

## A country's folder

```
src/world/places/<id>/
  meta.ts          # PlaceMeta: name, emoji, flag, friend, activities[], inTheWorks[], facts[], videos
  Place.tsx        # the hub, its activities and the finale; useStampFlow handles stamp → video → map
  lines.ts         # every phrase that can be spoken, tagged by speaker (docs/voices.md)
  cast.json        # the friends' voices
  qa.mjs           # QA scenarios: screens, pacing, motion (docs/qa.md)
  activities/      # one folder per activity, each with its sections.ts
  puppets/         # 2D: live SVG puppets, plus index.ts for #/world/puppets
  characters/      # 3D: the family's looks and models
  assets/          # hand-drawn SVG; the few generated pictures as webp (docs/art.md)
```

Also in `src/world/kit/`: `StoryBeat` (pass `friend={<Pip height="100%" />}` so the friend talks), `StampEarned`,
`ColoringPage`, `Flag` (SVG flags: add new ones there, never generate a flag), `Chrome` (`TopBar`, `FitBox`: keeps
map pins on the art), `MapPin`, and `Theater`/`VideoBreak` for real-world YouTube videos (`meta.videos`, `after:
'<activity>'` offers one after that stamp; hidden offline).

**Adding an activity** (`docs/code-map.md` shows where a sibling's pieces live):
1. `activities/<id>/` with its component and `sections.ts` (Deep links, below).
2. `meta.ts`: list it under `inTheWorks` (links and tests reach it; she can't) until the Ship check-in, then move it
   to `activities`.
3. `Place.tsx`: add it to `ACTIVITIES`; it only calls `onDone`.
4. Its lines in `lines.ts`, the sticker fact, and its home screen card's name in `src/world/lines.ts`
   (`WORLD_LINES.shelf.games['<place>/<id>']`); add it to `src/world/catalog.ts` with its tile and tags (they put it in its rows); then `node scripts/world-voice-lines.mjs`.
5. Its card on the home screen: the game's friend cut out (`scripts/shelf-art.mjs`) and a color (`src/world/shelf/tones.ts`), both in `shelf/STYLE.md`; its 2D art drawn by hand (`docs/art.md`).
6. A QA motion scenario for its core verb (`docs/qa.md`).
7. `npm run sections-readme`, `npm run verify`, then the `ship-pr` skill.

**Adding a country:** the same, plus its map card (`countryTile` in `src/world/catalog.ts`, `node scripts/map-shots.mjs`, and `HomeMap.tsx` for the live tile), its spoken name (`WORLD_LINES.shelf.places`), its friends' puppets and voices.

## Screens, scenes and deep links

**Screens.** Every iPad size must look great; iPhones must work (nothing cut off, targets ≥ 64 px); the Mac too.
Keep clear of the top bar (`--top-clear`). Lay each 2D scene out on a **logical stage** (one for wide, one for tall)
that scales to fit, with the extra edge filled by more scene. Never cover-crop a painting and place things by
per-device fractions (Etna's summit ended up under the top bar). What the activity is about stays inside the stage's
safe zone.

**Scenes are worlds, not pictures.** Layers (sky, far, mid, near, foreground) that move at different speeds; a strip
that scrolls tiles seamlessly. What she touches or follows is part of the art, not lines drawn over it. No emoji as
objects in a scene (fine in UI chips). Two different things must not look alike.

**Deep links: every section has a URL**, so nobody replays three pizzas to check the fourth:
`#/world/<place>/<activity>/<section>?<state>` (e.g. `#/world/italy/pizzeria/own?at=oven&sauce=pink`).
- Each activity has `sections.ts`: `defineSections(place, activity, { params, sections })`, sections in play order
  (a flat-file activity uses `<Name>.sections.ts`; a walkable hub declares activity `HUB`). Details:
  `src/world/kit/sections.ts`.
- **State passes through the URL.** Anything a later section reads from an earlier one is a param with a default, so
  a bare link works and a link with params reproduces an exact case. A param overrides the matching `useSaved`.
- The activity calls `useSections(SECTIONS)`: `start` skips the story and sets up state; `enter(id, state)` keeps the
  address bar on the current moment. Never a `window.__xxxQA.jump` hook: QA opens section URLs.
- `docs/game-sections.html` (generated, linked from the README) lists every link. Never edit it by hand: a section's
  `name`, `group`, `links` (a step per round, `also` variants, `flags` like `feel`), `title` and `note` in
  `sections.ts` decide what it shows. `tests/sections.spec.ts` fails if a link doesn't land.

## Offline

The main deploy plays offline (`src/offline/sw.js`, its file list written by `scripts/vite-offline.ts`). PR previews
never do: a preview build (`BASE_PATH` `/<repo>/pr-preview/pr-<n>/`) writes no `sw.js` and registers no worker, and
opening one removes a worker and copies an older preview build left (`src/offline/preview.ts`). Saving every
preview's 3,500 files got GitHub Pages to rate-limit whoever tested them.
- `index.html` is **network first**, never cache-first: the saved copy answers only when the network fails, returns
  something that isn't the app (a hotel wifi login page; every build's `index.html` carries
  `<meta name="gamepack-offline">`), or takes over 4 s.
- Hashed files (`assets/<name>-<hash>.<ext>`) answer from the cache first.
- Each build saves into its own cache, beside the last complete one, and only a whole copy (right size, not
  redirected, not HTML) is ever saved. `tests/offline-worker.spec.ts` covers this.
- It doesn't run in `npm run dev` or tests (`?sw=1` on `npm run preview` to try it). Anything that needs the internet
  checks `useOnline()` and hides itself offline.

## Local commands

```
npm run dev              # http://localhost:5173 (#/world, #/world/sections, #/world/puppets, #/world/lab)
npm run typecheck        # fast check while you iterate
npm run verify           # before every PR (AGENTS.md, Checks)
npm run sections-readme  # rewrite docs/game-sections.html and docs/code-map.md
npm run art -- world     # generated PNGs -> cut-out webp
npm run icons            # app icons from art/source/icon-1024.png
node scripts/world-voice-lines.mjs && node scripts/generate-voice.mjs   # lines.ts -> voice-lines.json -> clips
```

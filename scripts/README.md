# Scripts

One line each; the header comment at the top of every script says how to run it. QA scripts serve `dist/`, so run
`npm run build` first, and they share `qa-lib.mjs` (the preview server, the browser, the two machine-wide QA slots).

## Checks (`npm run verify`, the list is in AGENTS.md)

| Script | What it does |
|---|---|
| `check-player-name.mjs` (+ `player-name-policy.mjs`, `.test.mjs`) | Her name only in the three allowed places (AGENTS.md rule 5), in both device variants |
| `world-voice-lines.mjs` | Writes each folder's `voice-lines.json` from its `lines.ts`; `--check` fails when one is out of date |
| `generate-voice.mjs` | Records missing or changed voice clips with OpenAI TTS; `--check` fails when a line has no clip |
| `check-heavy-imports.mjs` | three and perfect-freehand only inside a country folder, the 3D engine or the labs |
| `check-case.mjs` | No two files that differ only in case (a Mac finds the wrong one) |
| `check-timers.mjs` | No raw `setTimeout`/`setInterval` in a game (`useTimers`, `Timers`) |
| `check-hud.mjs` | Controls are `HudButton`s with drawn icons (`docs/hud.md`) |
| `check-knobs.mjs` (+ `knobs-scan.mjs`) | Feel-lab knob ids, files, sections, at most six `main` (`docs/3d.md`) |
| `sections-readme.mjs` (+ `world-registry.mjs`) | Writes `docs/game-sections.html` and `docs/code-map.md` from every `meta.ts` and `sections.ts`; `--check` |
| `changed-specs.mjs` | `npm run test:changed`: only the specs this branch affects (opt-in; CI runs them all) |

## QA robots (`docs/qa.md`)

| Script | What it does |
|---|---|
| `qa-screens.mjs` | Every screen at 4 iPad and 3 iPhone sizes (`--routes`, `--only`) |
| `qa-sheets.mjs` | Tiles those screenshots onto captioned contact sheets |
| `qa-art-pass.mjs` | One sheet per polish round of a 3D character: turntable, face, actions, references and the last round (`character-artist` agent) |
| `qa-flicker.mjs` (+ `lib/level-faces.mjs`, `level-faces.test.mjs`) | Faces of two colors on one plane that will flicker as the camera moves (z-fighting), in the 3D activities a branch changes, with a close-up of each (`docs/3d.md`) |
| `qa-motion.mjs` | Filmstrips and GIFs of puppet actions and play moments |
| `qa-mom.mjs` | A 3D character (`--who=<id>`) outlined in every Thailand section, with close-ups (`docs/3d-models.md`) |
| `film-strip.mjs` | A contact sheet of any film link, to check its shots without a reel (`docs/films.md`) |
| `qa-samet-walk.mjs` | Koh Samet: does Mom or Dad get stuck following her through the tight spots |
| `qa-pacing.mjs` | Seconds of talk before her first touch, talk per touch, a play strip (`--video`) |
| `qa-art.mjs` (+ `qa-art-reviewed.json`) | White patches left inside sprite cutouts; `clear-white.mjs` fixes one in place |
| `qa-perf.mjs` | How hard each heavy 3D section works: draw calls, triangles, GPU bytes, late shader compiles |
| `qa-sparkle.mjs` | Sparkle's Safari review and her reference pose exports (`--export-reference`) |
| `qa-posthog.mjs` | The play-diary events, the performance reports and what a tester or a preview may send, without sending anything to PostHog (CI) |
| `qa-oddities.mjs` (+ `oddities/`) | Opt-in: Jev (TypeSafe) boxes 3D oddities in the screenshots (sunk into the ground, a pale water edge, detached props, ghost rings); `--eval` scores it on known bugs. Paid API, cents a run, $0.75 cap; only when asked |

## Review tools (the `ship-pr`, `reel` and `table-read` skills)

| Script | What it does |
|---|---|
| `review.mjs` | Builds a PR's review page from `review/review.json` |
| `reel.mjs` | Films the game being played (a robot finger, title cards) as mp4 and GIF |
| `table-read.mjs` | A toy's whole script in play order, in the real voices |
| `pr-links.mjs` | Drafts the PR's "Test this" links from the files it changes |
| `watch-review.mjs` | Waits for the bot review (Codex or Copilot) of the latest commit and prints it |

## Voices, sounds and art

| Script | What it does |
|---|---|
| `voice-audition.mjs` | Hear a speaker in a few voices before picking one for `cast.json` |
| `generate-sfx.mjs`, `sfx-listens.mjs` | ElevenLabs sound effects from a folder's `sfx.json`, and their listen tracks (`sfx` skill); `mcp/elevenlabs.sh` starts the MCP server |
| `optimize-art.mjs` | `npm run art`: PNGs in `art/source/` to small cut-out webp files |
| `build-icons.mjs` | `npm run icons`: the app icons from `art/source/icon-1024.png` |
| `contact-sheet.mjs` | Every image in a folder on one sheet, to check cutouts |
| `map-shots.mjs` | The home screen's country tiles: each country's own map, shot from the game (`src/world/shelf/maps/`) |
| `cup-posters.mjs` | The Nan Mountain Cup's three race posters, each shot on its own track (`nan-trip/cup/posters/`) |
| `shelf-art.mjs` | The home screen's cards: each game's friend, posed and cut out (`shelf-art/`, `src/world/shelf/STYLE.md`) |
| `table-art.mjs` | Game night's cousins (in loose layers for their puppet) and box pictures, shot in the same studio (`table-art/`) |
| `shelf-sheet.mjs` | The game shelf's banners and icons on one sheet (`src/world/shelf/STYLE.md`) |
| `thailand-map-land.mjs` | Writes the 3D Thailand map's coasts and borders from Natural Earth |
| `bangkok-map-land.mjs` | Writes the Bangkok map's river, khlongs, main roads and parks from OpenStreetMap |
| `peru-map.mjs` | Draws Peru's hub map (the SVG and `mapLand.ts`): the real outline, rivers and lake from Natural Earth, the rest by hand |
| `australia-map.mjs` | Draws Australia's hub map (SVG, its webp copy and `mapLand.ts`) |
| `egypt-map.mjs` | Draws Egypt's hub map the same way: the real outline, the Nile, its delta and Lake Nasser from Natural Earth, the rest by hand |
| `italy-map.mjs` | Draws Italy's hub map the same way: the real outline, islands and the Po from Natural Earth, the rest by hand |
| `krabi-map-land.mjs` | Writes the Krabi map's coasts from Natural Earth |
| `venice-art.mjs` | Writes Venice's 34 SVG pictures (change the drawing here, not the files) |

## Build plugins (`vite.config.ts`)

| Script | What it does |
|---|---|
| `vite-offline.ts` | Writes `dist/sw.js` so the app plays offline |
| `vite-docs.ts` | Publishes the game-sections page beside the app |

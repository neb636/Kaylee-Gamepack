# Art style for Kaylee's Gamepack

**Only for stickers, puzzle pictures** (jigsaws, coloring pages) **and 2D characters** (puppets' reference pictures,
never shown in the game, and `Buddy` sprites; `docs/characters.md`, issue #630). Scenes and props are drawn by hand
in SVG, never generated (`docs/art.md`); 3D follows `docs/3d-characters.md`.

Paste the **Style prompt** at the top of every image-generation request. Attach
`app-styling-inspiration-images/style-1.png` for mood. When the mascot appears,
attach `art/source/mascot/wave.png` as the character reference.

## Style prompt

> STYLE: flat vector illustration for a 5-year-old girl's iPad learning app. Bold simple
> rounded shapes, flat colors, no gradients, no textures, **no text, no letters, no numbers,
> no watermark**. Very thin dark (#2B2330) line details only where needed. Cute friendly faces
> where it makes sense (small dark dot or closed-arc happy eyes, pink blush cheeks).
> Palette: pink #FF8FB8, hot pink #FF4F9A, lavender #D9CCFF / #B9A6F5, butter yellow #FBEA9A,
> mint #8FE3C8, sky #A8DCFF, peach #FFC2A8, cream #FFF7F0, gold #FFC83D, ink #2B2330.
> The attached reference is only for mood/style (flat, bold, playful). Do not copy it.

### Camera (every image)

> CAMERA: straight-on, eye-level side view, like a flat theater stage. Objects stand on a ground line and are seen
> from the front or the side. No top-down view, no bird's-eye view, no 3/4 view, no perspective tilt, no looking down
> into bowls, plates or boxes.

Every picture used together in one scene (background, props, sprites) must share the same camera. If a scene really
needs another camera (a map seen from above), then every sprite on it uses that camera instead. Check sprites on their
background before committing.

### Stickers

> Draw a single isolated object centered on a completely plain solid pure white (#FFFFFF)
> background with generous empty margin (object fills about 75% of the canvas), no ground shadow,
> no scenery, and a clear dark outline around the whole object so it can be cut out.
> The object itself must NOT be white or near-white (use cream #FFF7F0 or a pastel instead).
> Square 1024x1024.

### Puzzle and coloring pictures (file name starts with `scene`, `cover` or `bg`)

> Full-bleed illustration, no white border. Scenes: 1536x1024 landscape, calm and uncluttered,
> keep the lower-middle area fairly empty so game items can sit on top. Covers: square 1024x1024.

## Mascot: Sparkle 🦄
A chubby kawaii pink unicorn: pink #FF8FB8 body, cream muzzle, hot-pink + lavender mane and tail,
white/ink striped horn, big dark eyes with tiny lashes, blush cheeks. The canonical design lives in
`src/sdk/puppet/Sparkle.tsx`. Use `<SparklePuppet>` for every live character;
`<Mascot pose=... />` uses that same puppet with a square layout and resting expression.
Do not copy Sparkle SVG paths into a game or draw a separate live version.
The PNG references in `art/source/mascot/` and WebP copies in `src/assets/mascot/`
(wave, cheer, think) are exports of this puppet, not independently generated characters.
After changing her design, refresh them with `node scripts/qa-sparkle.mjs --export-reference`
against a current production preview (see the command at the top of that script).
Always attach `art/source/mascot/wave.png` when drawing Sparkle in a new pose or scene.

## Pipeline
1. Save generated PNGs to `art/source/world/<place>/<name>.png` (shared world art: `art/source/world/_shared/`). Scratch space, git-ignored; only the webp copies are committed.
2. `npm run art -- world` (or `-- <place>`) cuts out white backgrounds and writes `src/world/places/<place>/assets/<name>.webp`.
3. `node scripts/contact-sheet.mjs src/world/places/<place>/assets` makes `/tmp/contact-sheet.png`
   (sprites on purple). Look at it: if a sprite lost part of its body (white areas leaking), regenerate
   that sprite with a stronger outline or a non-white color.
4. `node scripts/qa-art.mjs <place>` finds the opposite problem: white the drawing encloses (between legs, inside a
   handle or ring, between railings) can't be reached from the edge, so it stays white and shows as a blob over the
   scene. Open each sheet in `qa-output/art/`, clear every hole (see `AGENTS.md`), and mark sprites whose white is real
   (eye whites, clouds) with `--ok`.

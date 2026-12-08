# Art

## 2D is drawn by hand

**Scenes, props and characters are SVG, drawn in code or written by a script, never generated** (the user,
2026-12-02: the hand-drawn levels looked far better than the generated pictures they replaced).

- **The look:** the flat travel-app style of `src/world/shelf/STYLE.md` for scenery (no outlines; a base, a shade and
  a light tone; light from the top left), and the country's ink line on what she plays with and on the puppets.
  Countries with their own palette and line: `src/world/places/<id>/STYLE.md` (China, Italy).
- **The bar is the best we've drawn, and new art should beat it.** The levels below are where to see the style
  (palette, ink line, camera, shading); they are the floor for craft, not the target. Copy their look, not their level
  of detail: a new drawing should look better than them side by side (cleaner silhouettes, truer anatomy, richer
  shapes, more life), and a level drawn "as good as Peru" is not done.
- **Style references:** Peru (all of it), Italy's levels, Australia, China's hub (its map and the Shanghai riverside, `china/BundScene.tsx`), Bamboo Forest and Dragon Parade (a night square drawn from the game's layout, `china/activities/parade/Scene.tsx`), and Egypt's Nile, Sphinx desert, Giza (`egypt/GizaScene.tsx`) and Market, and the Poles' Snow Coats tundra are drawn by hand. Their
  code shows how a scene is built (layers, the shared layout, what moves): `peru/activities/penguins/Coast.tsx` and
  `Critters.tsx`, `italy/activities/pizzeria/scenes/`, `china/activities/bamboo/Scene.tsx`, and for a shop counter
  with a street behind it `egypt/activities/market/` (the scene and the play share `layout.ts`). Borrow the structure;
  draw the shapes fresh rather than reusing their paths.
- **Polish until it looks better, not until it works.** Screenshot every round, put the drawing beside the best
  existing level in the same style, name the three weakest things about it, fix them, and repeat. Characters usually
  need about five rounds, a scene's props about three. Stop when another round wouldn't make it look better, not
  after the first round that has nothing broken.
- **Draw from the game's own numbers.** A scene drawn from the same layout the game uses (`reef/layout.ts`,
  `trevi/geo.ts`) keeps the anemone under the clownfish and the water where the game thinks it is.
- **Big drawings that a script writes** (Peru's, Australia's, China's, Egypt's and Italy's maps, Venice's 34 pictures, Snow Coats' tundra in three seasons):
  change the script (`scripts/peru-map.mjs`, `australia-map.mjs`, `china-map.mjs`, `egypt-map.mjs`, `italy-map.mjs`,
  `venice-art.mjs`, `poles-coats-art.mjs`) and run it again; never edit its output. Real geography comes from Natural Earth through `scripts/lib/map-draw.mjs`.
- **Stickers of a puppet friend are stills of the puppet** (`scripts/puppet-still.mjs`; name the file `.svg` to keep the drawing). Little pictures on buttons and bars are drawn, not emoji.
- **A level that still has generated pictures:** redraw it by hand when you next change it.

**Generated pictures we keep:** stickers with no puppet to take them from, puzzle pictures (jigsaws, coloring pages'
line art), a 2D puppet's reference picture (never shown in the game; issue #630 is testing whether it helps), `Buddy`
sprites and Italy's old olive tree (the user preferred it to a redraw: ask before redrawing it). For these, follow
`art/STYLE.md`.

**Redrawing a character the user cares about** (Shelly the sea turtle, 2026-12-07): two puppets of her were turned
down before one stayed (`australia/puppets/Shelly.tsx`). What was wrong both times was anatomy, not polish: a flat
round head stuck on a ball. Ask for reference pictures early and draw their structure (the neck, the head's turn, the
dome of the shell, pointed flippers, big glossy eyes), in our own palette and ink line. Put the puppet next to the
reference in every screenshot round. Reference pictures the user sends stay out of the repo and off review pages.

**3D** is built from code; a modelled character starts from a generated concept picture (`docs/3d-models.md`).

## The art crew

New characters, props and scenes are made by agents, each polished on one contact sheet per round
(`scripts/qa-art-pass.mjs`: a 3D character's turntable and actions, a puppet's actions, or a scene's links, with the
reference pictures and the previous round beside it). The `level-art` skill says when to use each:

- **`character-artist`** (Fable): every character, 2D puppet or 3D Look.
- **`scene-artist`** (Fable): a 2D scene's props and background together, drawn from the game's layout.
- **`prop-builder`** (Opus): 3D props in batches of related ones, on the engine.
- **`art-director`** (Fable, never edits code): briefs before, lineup reviews after.

## Every 2D scene

- **One camera per scene** (this keeps going wrong: check it every time). Pick it before drawing, usually straight-on
  eye-level side view, things standing on a ground line. Every background, prop and puppet in the scene uses it: no
  top-down plate in a side-view scene, no 3/4 building beside flat props. Look at each piece on its background in a
  real screenshot.
- **No CSS `filter` over a scene that things move on** (a `sepia()` on the 1889 street cost eight frames a second at
  4x CPU slowdown). Draw the tinted version as a second copy and fade it.
- **Don't redraw a big SVG every frame** (Peru got slower after its redraw). The scaled stage box gets
  `willChange: 'transform'`; anything that loops forever (a cloud, a bob, a pulse) gets `willChange` so it's its own
  layer; a part that sways inside a picture (kelp, tentacles) is its own small `<svg>` moved whole, never a `motion.g`
  inside a big drawing. A map that pins bob over is shown as a `.webp` copy of its SVG. Check the frame rate at 4x CPU
  slowdown before and after.
- Ripples and pops are transforms, never animated SVG sizes (WebKit logs an error).
- Under water: draw what stands there in cool tones and put the sea's tint over it; draw what should stay bright in
  front of the tint.

## Generated pictures (stickers, puzzles, references)

- Save to `art/source/world/<id>/<name>.png`, run `npm run art -- world`, then
  `node scripts/contact-sheet.mjs src/world/places/<id>/assets` and look at `/tmp/contact-sheet.png`.
- **White patches inside cutouts** (this keeps reaching PR review): the cutout only clears white touching the edge, so
  white between legs or inside a handle stays. Run `node scripts/qa-art.mjs <place>`, open each sheet in
  `qa-output/art/`, fix every hole (regenerate, name it `*-hd`, or `node scripts/clear-white.mjs <sprite.webp> x,y`),
  and mark real white (eye whites, clouds) with `node scripts/qa-art.mjs --ok <sprite.webp> "eye whites"`.
- Never text, letters or numbers inside a generated image; render them as HTML text.

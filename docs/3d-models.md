# Modelled 3D characters (Tripo → Blender → the rig)

Kaylee (`characters/model.ts`), Mom (`characters/mom-model.ts`) and Dad (`characters/dad-model.ts`) are modelled vinyl
toys. Everyone else is code-built
(`docs/characters.md`), which costs no credits; sculpting a code-built head is often enough. A modelled character must
plug into the **same `Rig`** (body, head, arms, legs, tail, eyes, mouth on their own pivots) so every walk, wave, wai,
outfit and voice keeps working. Tripo credits cost money: ask the user first (AGENTS.md).

**Where the files live.** While a character is still being decided, everything (concept pictures, every Tripo
generation, trial `.blend`s) stays in `~/repos/KayleeGamepack-planning-assets/models/<id>/`. Once the user has picked
it and it's in the game, its final source goes in this repo, and a later redesign replaces it there:

| `art/source/models/<id>/` (`kaylee`, `mom`, `dad`) | |
|---|---|
| `<id>-rig.blend` | The final rig only: no candidates, cameras or old pieces |
| `<id>-texture.jpg` / `.png` | Its texture, which the `.blend` reads from beside it (paint on this file) |
| `<id>-head.blend`, `<id>-body.blend` | Dad and Mom: what their scripts wrote (see Dad and Mom, below). Their `-rig.blend` is the Tripo model the scripts trace, not the game's |

This repo is public: family photos (`photos/family/<id>/`) never come here, nor packed inside a `.blend`.

**To tweak one:** edit the `.blend` or the texture, then export (the settings are in the script):

```
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/export-model.py -- <id>
```

This is Kaylee. Dad and Mom come from two scripts each (see Dad and Mom, below). Then QA as in step 5. Commit the source and the GLB
together.

## 1. The concept picture (Codex image gen, one image at a time)

- **The look:** a soft-vinyl designer toy (Pop Mart-style): smooth matte plastic, puffy rounded shapes, glossy eyes, a
  very simple face. One color per animal.
- **One image per run**, iterating on the last: attach it and say "redraw the SAME character, change only X". Batches
  of variations come out alike and are hard to steer.
- **Describe the person in words.** A family photo only as a narrow reference ("ONLY a color reference for her hair").
- **Say proportions as numbers** (head about a third of the height).
- **The Tripo input:** front-facing, symmetrical **A-pose** (arms ~40° out with a gap, legs apart), eyes forward, even
  light, no floor or shadow, **transparent background** (check `hasAlpha: true`). For a talking character, a last
  version with **no mouth and no glasses** (the code draws both; Tripo makes wire glasses blobby).

```
codex exec -m gpt-6.1-sol -c model_reasoning_effort="low" --sandbox workspace-write --skip-git-repo-check \
  -C <scratch> -i <last-picture.png> - < prompt.md
```

Every prompt includes "Do not run git or gh; do not commit, push or open PRs" and "No text, no letters, no numbers."

## 2. Tripo3D

| Setting | Pick | Why |
|---|---|---|
| Generate | **Smart Mesh**, **Quad**, polycount **5000** | Clean low-poly topology (~10.7k triangles in game) |
| Generations | **4** | They look alike in Tripo; compare in Blender |
| Texture | only the chosen mesh, **1k**, export **GLB** | Texturing costs credits; 4k is ~64 MB of GPU memory |
| Rigging | **none** | We cut it into rigid pivots (step 4) |
| Privacy | private | It's a likeness of the family |

## 3. Pick the best of four (Blender MCP)

Import all four side by side and render front / 3/4 / side / back. Check the back first (Tripo invents it: holes,
stray knobs), then gaps at arms and legs, small parts (horn, ears), the side silhouette. The face matters least. Count
triangles, loose pieces and non-manifold edges.

## 4. Split it into the rig (no skeleton)

The family moves by code turning rigid pivots, so cut the mesh into pieces instead of skinning it.
1. Merge by distance, **separate by loose parts**, name the pieces. **Hair must be its own `hair*` piece** (a `face*`
   hull stands 4 mm off the surface and draws a thick band round any hair left in it). If Tripo fused them, split the
   hair by texture color.
2. **Cut arms and legs off with a clean plane** (`bmesh.ops.bisect_plane`) and **cap the holes**
   (`bmesh.ops.holes_fill`): a jagged cut shows frayed sleeves and black holes. Cut legs just under the hem so the cut
   hides and the leg can swing to sit. Check for open ends (`is_boundary` edges) before anything waves; plug them.
   **A sleeve that is part of the shirt becomes a ball joint** (Dad's tee): a sleeve cut off with a flat plane shows
   two flat caps folding into a wedge at the armpit when the arm bends. Rebuild it as a capsule round the top of the
   arm whose inner end is a ball centered on the shoulder pivot, and pull the shirt just inside that ball, so the line
   where sleeve meets shirt is the same at every angle. Give a leg cut inside shorts a dome for the same reason. With
   a ball joint the rest angle is yours to pick: Dad's arms hang 34° out, not Tripo's 47°.
3. **Pivots as empties** with meshes parented under them: `root` (at the feet) → `body` → `head` @ neck (hair, face,
   ears; `eyes` @ eye center), `armL`/`armR` @ shoulders (three.js −x / +x), `legL`/`legR` @ hips, `tail` @ root.
4. Test a pose and render it.
5. Export GLB with `scripts/export-model.py` (+Y up, the rig only, no animations, JPEG quality 92, or the texture grows
   to PNG). A new character: add its id to the script once its source is in `art/source/models/`.
6. **Check the colors against the concept picture.** Tripo paints darker and stronger than the picture. Shift the texture's
   color families to colors measured on the picture, not the material or the lights, which every toy shares. The game's
   light mutes a color, so go a little richer than the picture, and judge it in a scene, not as swatches.

## 5. Into the game

- The GLB goes in `places/thailand/characters/models/` and loads lazily (`kayleeModel()`/`kayleeReady()`,
  `dadReady()`, `momReady()`; never from `meta.ts`/`sections.ts`). Thailand's `Place.tsx` waits for all three before any
  scene builds. There's no code-built fallback.
- **Look** (Kaylee): her texture on a `MeshToonMaterial` with `toonGradient()`; the highlight's hull per piece
  via `glowPieces` (a **smoothed hull** for scanned-looking meshes; none on the cut caps).
- **What it's made of** (Dad and Mom): `characters/finish.ts` gives each piece its own answer to the light, on top of the scene's
  look: a knitted tee, twill shorts, satin skin, glossy hooves and horn. Keep the weave faint and the hair plain.
- **Caps on cut limbs:** give their faces one point of the texture each. Left alone, their UVs smear across the whole
  atlas and spoil any bake or repaint.
- **Walking.** Keep the hip pivots for sitting and kicks. Clone each moving leg's geometry per actor before
  binding it to the gait. The walk updates positions and normals on that copy, including the highlight.
  Keep static meshes shared. Check that another copy stays still while the first one runs.
- **Blink and mouth.** On a painted face, `model-face.ts` covers the baked ink and traces curved eye
  surfaces at the original sockets. Use `bindLids` to control a model's own eyelids when it has them.
  `FaceLife` drives the gaze, brow poses and projected lips. Keep the highlight off the sockets
  (`glowPieces`' `onCut`), or it draws heavy lashes.
  Dad and Mom have no painted face: they wear the eyes every code-built animal has (`eyes.ts`). Mom's are the `vinyl`
  style, traced off the eyes baked on her first model.
- **Arms:** big hair hides arms raised to the side, so the swing plane tilts forward (`ARM_TILT`). Check a new model's
  arms in the poses the scenes actually use (a reach forward, a wave), not only the lab's buttons.
- **Glasses go on the face:** trace the rims on the face mesh (rays, pushed out along the normal), no arms.
- **What scenes hang on it** goes through the rig: `Rig.hands`, `Rig.waist`, `Rig.front`, `Rig.spots` (`crown`, `hat`,
  `nose`, `eyes`), `Rig.wardrobe` (outfits fitted to the model's measured shape in `model-wear.ts`).
- **QA:** the lab (`#/world/characters/<id>`) from every side, then `node scripts/qa-mom.mjs --who=<id>` (after a
  build) for every Thailand section with the character outlined and close-ups.

## Dad: smooth pieces, no texture

Tripo's Dad was one 1024 px picture on a rough mesh, so close up every color edge was a row of pixels. Dad is now made of
smooth pieces of one plain color each (`characters/dad-model.ts` is his rig), about 40,000 triangles.

- **Head:** `scripts/dad-head.py` (Blender) measures the Tripo head in `dad-rig.blend`, fits one smooth surface to it and
  cuts the pieces along exact outlines. The numbers at its top move the hairline, muzzle, cheeks, ears, horn, brows and
  nose. It rewrites `dad-head.blend` and `dad-head.glb`, so change the script, not the `.blend`:
  `/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/dad-head.py`
- **Body:** `scripts/dad-body.py` draws it from the measurements at its top (tee, arms, legs, shorts, cuffs, tail) and
  writes `dad-body.blend` and `dad-body.glb`, with the pivots he moves by. The fly and pocket lines are thin threads laid
  on the shorts (`FLY`, `POCKET`).
- **Triangles:** small ones only along edges and creases, with exact normals everywhere, so the wide smooth parts need few.
- **Color:** the main ones are in `models/dad-colors.json`. Inside DimSum, the character lab's Colors (Dad, the Look tab)
  saves that file and he changes at once. The small ones (brows, nose, thread), the eyes and the smile are in
  `characters/dad-head.ts` and `characters/dad-body.ts`. His blush fades out, so it isn't a piece: `BLUSH` in
  `dad-head.ts` says where, and `finish.ts` works it out at every pixel.
- **The barber** (`Rig.barber`, `games/barber/mane.ts`) works on this same head. Two things in `dad-head.glb` are for him:
  `scalp`, the skin under the hair, cut from the same points as the face so no seam shows, and the hair's `down` shape,
  just under the scalp. `games/barber/cap.ts` moves every point of the hair between the two, colors it and puffs it,
  following the strands rooted nearest: at his own length no strands show and he looks like himself, a snip on hair at his
  own length shaves that patch, the tonic grows it back. Other scenes show the hair as it is unless he wears a hairdo from
  the barber (`hair` param).
- **After a change to his shape**, copy what `dad-head.py` prints about his hair and head into `DOME` and `HAT`
  (`dad-head.ts`).
- **Shared with Mom and Kaylee:** `scripts/toy_shapes.py` has the surfaces, cuts, limbs, ears and brows; `light=True` draws them in his
  fewer triangles. After changing it, run his and Mom's scripts too: their GLBs should come out byte for byte the same.

## Mom: smooth pieces too

Mom is made the way Dad is: smooth one-color pieces and no texture, so nothing turns to pixels up close, about 66,000
triangles. `characters/mom-model.ts` is her rig, on `rebuilt.ts`; her GLBs load in `mom-glb.ts`.

`scripts/mom-head.py` and `scripts/mom-body.py` trace the Tripo model in `mom-rig.blend`, and each write a `.blend` beside it
and a GLB for the game. Change the numbers at a script's top, not the `.blend`:

`/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/mom-<head|body>.py`

- **Face:** the script measures the old face, fits one smooth surface to it (leaving out the eyes, nose and brows) and
  cuts the pieces along exact outlines.
- **Hair:** hers stands well off her head, so it is traced as a solid, softened (`SOFT`) and drawn again; her curls and the
  point of her parting are softened less (`CURL_SOFT`). `PART` is her hairline. The bun and the twisted horn are drawn on
  their own.
- **Body:** drawn from the old body's measurements, listed at the top. The pivots are the old model's. Her chest, shoulders
  and cap sleeves are traced like her hair and stay put, so they flow like the old ones; the skirt eases onto that surface.
- **Triangles:** a traced surface's come from the last number in its `surface(...)` call, how far apart its points are. Keep
  them even: thinning her hair where it's flat (a decimate) left dents in its shine.
- **Compare by outline:** draw the old and new models from the same side and lay one outline over the other. It shows
  what the eye misses (a straight arm where the old one bows). Then look at her running: a skirt a few millimeters too
  narrow lets a knee through.
- **Color, eyes and smile:** at the top of `characters/mom-model.ts`. Her blush (`BLUSH`) is worked out like Dad's. Her
  glasses are traced on her face there too (`RIM`).

## Kaylee, rebuilt (on trial)

`#/world/characters/kaylee-rebuilt` is Kaylee made the same way. Only the lab builds her. The game still uses the Tripo one.

`scripts/kaylee-head.py` and `scripts/kaylee-body.py` each write a `.blend` beside the old source and the lab's GLB:

`/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/kaylee-<head|body>.py`

- **Face:** fitted like Mom's, then cut along the outline of her cream mask (`MASK`, seen from the front).
- **Hair:** traced as a solid, softened more along the strands than across them (`FINE`), with the creases between the curls
  dug out again (`CREASE`). `SHARE` is how many triangles are kept. The mint lock is cut out of it (`MINT_LOCK`).
- **Bangs:** softening melts bangs into one scalloped cap, so these are drawn: four brown locks and the pink one, each a roll
  between two `SEAMS` (seen from the front, from the horn down), with gaps at the bottom where her forehead shows. The
  traced hair is sunk under them, starting a little way in from the outer seams: sink it right at a seam and its edge shows
  as a sawtooth.
- **Dress:** one surface from the hem to the sleeves, cut into its stripes at `STRIPES`. Her sleeves bend with her arms:
  `bendSleeves` (`characters/kaylee-rebuilt.ts`) makes the dress a skin over her body and both arms. A sleeve that stays
  put is left empty when she reaches forward.
- **Matte:** her finishes have no shine of their own (`SKIN`, `STRANDS`, `HORN`, `CLOTH`): with Dad's and Mom's satin she
  looked like plastic beside the old one.
- **Linings:** a hem or cuff is an open ring, so tell `piece` which way it faces (`forward=(0, 0, -1)`). Guessed, it came out
  inside out, and from a low camera you could see through it.
- **Color, eyes and smile:** `characters/kaylee-rebuilt.ts`. Her eyes are the `doll` style in `eyes.ts` (`TOY_EYES`), measured
  off the old ones like Mom's `vinyl`. Her paint pots work: `painter` moves each point's color the
  way the texture's recolor does. The pieces keep the old names' beginnings (`hair`, `body`, `arm`...), because the pots
  and the wardrobe go by them.

For the wai, `waiHands` in `model.ts` turns each hoof toward the middle of her chest in the shoulder's
tilted frame. Check the pose with and without a hat from the front and side (`?pose=wai&yaw=45`).

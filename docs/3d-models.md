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
| `dad-rig.glb` | Dad only: his export before the recolor, which `dad-texture.mjs` and the lab's Colors read |
| `dad-shade.png` | Dad only: his creases, baked by `scripts/dad-shade.py` |

This repo is public: family photos (`photos/family/<id>/`) never come here, nor packed inside a `.blend`.

**To tweak one:** edit the `.blend` or the texture, then export (the settings are in the script):

```
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/export-model.py -- <id>
```

Kaylee and Mom go straight to the game's GLB. Dad goes to `dad-rig.glb`; then run the recolor (step 4.6). Then QA as in
step 5. Commit the source and the GLB together.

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
6. **Check the colors against the concept picture.** Tripo paints darker and stronger than the picture (Dad's shirt
   came out orange, his lilac magenta). Shift the texture's color families to colors measured on the picture
   (`scripts/dad-texture.mjs`, run on the Blender export), not the material or the lights, which every toy shares.
   Dad's targets are `models/dad-colors.json`; his Blender export (`dad-rig.glb`, with the barber head) lives in
   `art/source/models/dad/`. The recolor is the last step, and it shifts the scalp's vertex color with the mint:

   ```
   M=src/world/places/thailand/characters/models
   node scripts/dad-texture.mjs art/source/models/dad/dad-rig.glb $M/dad.glb --colors=$M/dad-colors.json
   ```

   The same script then cleans Tripo's paint (`scripts/lib/dad-paint.mjs`: fringes, dashes along seams and smudges go,
   sock lines turn crisp) and darkens his creases from `art/source/models/dad/dad-shade.png`, baked from his shape. After
   changing his shape or UVs, bake it again before the recolor (about 10 s):

   ```
   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/dad-shade.py
   ```

   His hair and face are cut along jagged triangles, so both are painted from one hairline found by position (`FRINGE`
   in `dad-paint.mjs`): move the line there, not on the texture. The shaved head (`head_bald`) shares the face's paint, so
   its scalp faces that would show hair paint all read one plain mint point.

   The game's light mutes a color, so the targets are richer than the picture's. Judge them in a scene, not as swatches.

   Inside DimSum, the character lab's Colors (Dad, the Look tab) saves that file and Recolor runs it (`dad.texture`),
   showing the new Dad beside the old one; his lids' mint (`LID` in `dad-model.ts`) is matched by eye, so match it
   after a new mint.

## 5. Into the game

- The GLB goes in `places/thailand/characters/models/` and loads lazily (`kayleeModel()`/`kayleeReady()`,
  `momModel()`/`momReady()`; never from `meta.ts`/`sections.ts`). Thailand's `Place.tsx` waits for both before any
  scene builds. There's no code-built fallback.
- **Look:** each texture on a `MeshToonMaterial` with `toonGradient()`; the highlight's hull per piece
  via `glowPieces` (a **smoothed hull** for scanned-looking meshes; none on the cut caps).
- **What it's made of** (Dad): `characters/finish.ts` gives each piece its own answer to the light, on top of the scene's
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
  Round eyeballs get lids that hug them (Dad's): an upper and a lower shell on the eyeball's middle that turn shut and
  meet low, the lash one tapered stroke on the upper lid's edge, the lids a little wider than the eye to cover the
  socket's painted rim, and their mint matched to the face on a screenshot (the toon light lands differently).
- **Arms:** big hair hides arms raised to the side, so the swing plane tilts forward (`ARM_TILT`). Check a new model's
  arms in the poses the scenes actually use (a reach forward, a wave), not only the lab's buttons.
- **Glasses go on the face:** trace the rims on the face mesh (rays, pushed out along the normal), no arms.
- **What scenes hang on it** goes through the rig: `Rig.hands`, `Rig.waist`, `Rig.front`, `Rig.spots` (`crown`, `hat`,
  `nose`, `eyes`), `Rig.wardrobe` (outfits fitted to the model's measured shape in `model-wear.ts`).
- **QA:** the lab (`#/world/characters/<id>`) from every side, then `node scripts/qa-mom.mjs --who=<id>` (after a
  build) for every Thailand section with the character outlined and close-ups.

## A head the barber can work on (Dad)

Tripo's hair is the outside of the head painted brown: take the hair piece off and there is a hole. For the Barber
Salon, `scripts/dad-barber-head.py` (run in Blender on `dad-rig.blend`, before the export) adds two pieces under `head`,
hidden until the barber's hair is worn (`Rig.barber`, `games/barber/mane.ts`):

- `head_bald`: the face and a scalp as one welded skin. The scalp is the hair's surface smoothed and sunk 9 mm, and the
  ridge the fringe sat on is smoothed away. The scalp is a second material with vertex colors (the forehead's mint
  measured on the recolored texture), so no seam shows.
- `hair_cap`: the hair, finer and welded (no UVs, so no split vertices), with a skirt round its edge and a `down` shape
  key just under the scalp. `games/barber/cap.ts` moves every point between the two, colors it and puffs it, following
  the strands rooted nearest: at his own length no strands show and he looks like himself, a snip on hair at his own
  length shaves that patch, the tonic grows it back.

`export-model.py` exports the shape key and the vertex colors. Other scenes are untouched:
they show `face_mesh` and `hair_mesh` as before unless he wears a hairdo from the barber (`hair` param).

## Dad and Mom, rebuilt (on trial)

`#/world/characters/dad-head` and `#/world/characters/mom-rebuilt` are Dad and Mom made of smooth one-color pieces and no
texture, so nothing turns to pixels up close. Only the lab builds them. The game and the barber still use the Tripo ones.

Each has two scripts that write a `.blend` beside the old source and the lab's GLB. Change the numbers at a script's top,
not the `.blend` (a run takes seconds; Dad's head about a minute):

`/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/<dad|mom>-<head|body>.py`

- **Faces:** the script measures the old face, fits one smooth surface to it (leaving out the eyes, nose and brows) and
  cuts the pieces along exact outlines.
- **Hair:** Dad's is a shell on that surface. Mom's stands well off her head, so it is traced as a solid, softened (`SOFT`)
  and drawn again; her curls and the point of her parting are softened less (`CURL_SOFT`). `PART` is her hairline. The bun
  and the twisted horn are drawn on their own.
- **Bodies:** drawn from the old body's measurements, listed at the top. The pivots are the old model's. Dad's sleeves turn
  with his arms. Mom's chest, shoulders and cap sleeves are traced like her hair and stay put, so they flow like the old
  ones; the skirt eases onto that surface.
- **Compare by outline:** draw the old and new models from the same side and lay one outline over the other. It shows
  what the eye misses (a straight arm where the old one bows). Then look at her running: a skirt a few millimeters too
  narrow lets a knee through.
- **Shared:** `scripts/toy_shapes.py` has the surfaces, cuts, limbs, ears and brows. After changing it, run Dad's scripts
  too: his GLBs should come out byte for byte the same.
- **Color, eyes and smile:** `characters/dad-head.ts`, `dad-body.ts` and `mom-rebuilt.ts`, on `rebuilt.ts`. A blush fades
  out, so it isn't a piece: `BLUSH` says where, and `finish.ts` works it out at every pixel. Mom's glasses are the game's,
  traced on the new face.

For the wai, `waiHands` in `model.ts` turns each hoof toward the middle of her chest in the shoulder's
tilted frame. Check the pose with and without a hat from the front and side (`?pose=wai&yaw=45`).

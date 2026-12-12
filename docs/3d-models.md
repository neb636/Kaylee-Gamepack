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

   Inside DimSum, the character lab's Colors (Dad, Design tab) saves that file and Recolor runs it (`dad.texture`),
   showing the new Dad beside the old one; his lids' mint (`LID` in `dad-model.ts`) is matched by eye, so match it
   after a new mint.
7. **A cleaner texture (Dad).** Tripo's texture is 1024 px cut into hundreds of scraps, with fuzzy, haloed edges
   between colors and eyes a few dozen pixels across. `scripts/dad-atlas.py` (run once; Dad's source files are its
   output) gave him new UVs (each piece a front and a back, the face one island, more texels on the eyes and face),
   baked the old texture onto them and drew every hard color edge again as a clean line, at 2048 px. Soft fades (the
   blush) stay soft. So paint on `dad-texture.png` as a picture now: the face is in one piece. A generic upscaler on
   Tripo's own atlas can't do this: the scraps' borders are not edges of anything.

## 5. Into the game

- The GLB goes in `places/thailand/characters/models/` and loads lazily (`kayleeModel()`/`kayleeReady()`,
  `momModel()`/`momReady()`; never from `meta.ts`/`sections.ts`). Thailand's `Place.tsx` waits for both before any
  scene builds. There's no code-built fallback.
- **Look:** each texture on a `MeshToonMaterial` with `toonGradient()`; ink hulls per piece via `inkPieces` (a
  **smoothed hull** for scanned-looking meshes; no ink on the cut caps).
- **Blink and mouth:** Tripo paints the eyes, so the model draws its own lids (`Rig.blink`). A talking character's mouth
  is drawn in code on the muzzle. Separate eyeball meshes (Dad's) hang on the head, not the `eyes` pivot: squashing
  them bares the dark sockets. Keep the face's ink off the sockets (`inkPieces`' `onCut`), or it draws heavy lashes.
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

Open: the wai's hands don't meet with tilted arms; the painted mouth looks a little toothy close up.

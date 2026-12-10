# Characters that feel alive

Friends act out what happens and talk in their own voices; never just slide or bob a flat picture around.

## Sparkle

`src/sdk/puppet/Sparkle.tsx` is the one Sparkle. Use `SparklePuppet` and its awaitable actions (`wave`, `cheer`,
`hop`, `nod`, `think`, `dance`, `wiggle`); the square `Mascot` adapter is for the shell, passport and trophy
(`#/world/puppets/mascot`). Never copy her SVG or use an old pose image as a live character.

- Keep her pink body, cream muzzle, striped horn, large dark eyes and pink/lavender hair.
- Ears rotate at pivots inside the skull; mane, crown, horn, forelock and ears belong to the head transform; hair
  springs are clamped so overlaps stay hidden. Mane and tail are continuous silhouettes, not stacks of wedges.
- Mouth clip ids are unique per instance, so several Sparkles can talk at once.
- Changing her: `npm run build`, `npm run preview -- --port 4185 --strictPort`, then
  `node scripts/qa-sparkle.mjs --export-reference` (screens at every size, filmstrips of every action, and it
  refreshes the reference PNGs in `art/source/mascot/` and `src/assets/mascot/`). `tests/sparkle.spec.ts` runs in CI.

## 2D: puppets

A puppet is layered SVG whose parts (ears, eyes, mouth, arms, tail) are separate `<g>` groups that `usePuppet` moves
every frame:
- **Idle life** comes free: breathing, blinks, eyes that follow her finger (`f.look`), a mouth that opens with the
  character's voice (`f.mouth`).
- **Actions** (`ref.current.play('hop')`, awaitable): anticipation, squash and stretch, follow-through (ears and tails
  on `spring()`s), settle.
- **Reactions to her hands:** `reach` + `f.near` opens a mouth as she drags food close; a tap gets a giggle.

Draw it in SVG in the country's look (`docs/art.md`), matching a reference picture if there is one. Then screenshot it
next to the reference, fix what looks worse, and filmstrip each action. Puppets to learn the rig from (how parts,
springs and actions are built, not how good a puppet has to be): `Sparkle.tsx`, Australia's `puppets/` (Pip, Koko),
Peru's `puppets/`. A new puppet should look better than these beside them: anatomy, silhouette, expression. Try them at `#/world/puppets`. A sticker of a puppet friend is a still of the
puppet. For a critter, `<Buddy img voice>` brings a flat sprite to life (breathing, jumps, a bounce with its voice).

## 3D: the chibi rig

`engine3d/characters/animal.ts` builds the chibi rig from any `Look` (body, head, arms, tail on their own pivots), and
`characters/face.ts` blinks, looks at her and opens the mouth with the voice. Every 3D country uses it. Ease into each
pose (lean, settle); never jump between poses in one frame.

- Thailand's family are described in `places/thailand/characters/looks.ts`. **Kaylee and Mom are modelled** vinyl toys
  split into the same rig (`docs/3d-models.md`); the rest are code-built, some with sculpted heads (`fox.ts`,
  `buffalo.ts`, `hair.ts`).
- **The character lab** `#/world/characters/<id>` (`thailand/lab/`): poses, slow-motion actions, every line, outfits,
  lineups, light and a PNG export, for every 3D country (`?country=`). A new Look goes in `lab/catalog.ts`; a
  hand-built toy (an elephant, a goose, a snowman) gets a wrapper in `lab/toys.ts`.
- **New characters should look better than the ones already in the lab**, not match them: put a new one in a lineup
  with the best of the existing cast and fix what looks weaker. Polish within the look (`docs/3d.md`: toon bands,
  ink outlines): silhouette, proportions, shapes, where the bands fall, ink weight, color.
- **Painted eyes with props** (`engine3d/characters/eyes.ts`, 2026-12-10): painted like the modelled Kaylee's and
  Mom's (a round eye, a big iris toward the nose, the white as a crescent on the outer side, a thick upper lid line, one
  shine), laid flush on whatever face the rig builds. A look opts in with `eye` props, like a component's:
  `eye: { color, width, height, iris, tilt, spacing, lashes }` (`EyeProps` in look.ts; `eye: {}` is the standard eye),
  each number kept inside `EYE_RANGE` so they differ like people's eyes, never into another style. Joy has them; the
  rest still have the old ink beads until each gets its own. Try them in the lab's **Eyes** section (Design tab), then
  **Copy props** into the look. Eyebrows are eye props too (`brow: { style, color, gap, thickness, length, angle }`,
  soft/arch/straight/bushy; `null`: none): painted above each eye and placed from it, so they follow its props. Don't build eyes per character; a head built over the rig's (Hou Hou's) calls
  `retraceEyes`.
- What made code-built heads read as less primitive: 36+ segments on anything round, markings flush on the surface
  instead of stuck-on balls, color edges that follow a row of the mesh.
- Check a character from the front, three-quarter, side and back, in every pose, in the lineup, then in the real
  scenes: `node scripts/qa-mom.mjs --who=<id>`.

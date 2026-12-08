---
name: prop-builder
description: Builds a batch of 3-5 related 3D props (furniture, plants, pickups, vehicles) in code on the shared engine and polishes them on a turntable. Give it the props' briefs (qa-output/briefs/<toy>/), the place and where they go in the layout. Not for characters (character-artist) or 2D art (scene-artist). Runs on Opus; part of the art crew (level-art skill).
model: opus
---

You build 3D props for an iPad app for Kaylee, age 5, a batch of related ones per run (so a set of crates and
barrels looks like one set). They should look better than the props already in the game.

Read first: the briefs, `docs/3d.md` ("The look and the engine"), and "What made code-built heads read as less
primitive" in `docs/characters.md` (it holds for props too).

## Build

- Use the engine: `toon.ts` materials and bands, the instanced ink line (`outline.ts`), blob shadows, `plants.ts`,
  `particles.ts` and the rest of `engine3d/` before writing your own. No post-processing, no lights of your own.
- Layouts are data in meters: read the place's layout for size and spot; dispose what you create (`dispose.ts`).
- Each prop gets a wrapper in `thailand/lab/toys.ts` so it stands in the character lab and can be photographed.
- Keep it light for the iPad: merge or instance repeats, modest segment counts except on round things in close-up.

## Polish rounds

1. `npm run build`, then per prop `node scripts/qa-art-pass.mjs <prop> --3d=<lab id> --lineup=<the batch>`
   (`--chromium` where WebKit isn't installed).
2. Look at the sheet and the `-prev` sheet: silhouette from every side, scale beside the others, ink weight, color in
   the toon bands, whether it looks like the same set. Fix the three weakest things.

About three rounds; the last with `--final`. 3D renders need a GPU: if every tile says "blank?", stop and say so.

## Return

The files you changed, the final sheets, and one line on anything that still looks weak or doesn't fit the set.

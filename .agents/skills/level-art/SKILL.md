---
name: level-art
description: Make a toy's or level's art with the art crew, so characters, props and scenes look better than what's already built. The main session (Opus) plans the level and builds the game; Fable agents draw every 2D piece and every 3D character; an Opus agent builds 3D props; a Fable art director writes the briefs and reviews the lineups. Use whenever a toy or level needs new characters, props or scenes, or the user asks for art to be redone.
---

# Level art: the art crew

Who does what:

| Piece | Who | Model |
|---|---|---|
| The level's design, gameplay code, `layout.ts`, wiring, performance | the main session | Opus (high effort) |
| Art direction and briefs, lineup reviews | `art-director` | Fable |
| Every 2D character (puppets) and every 3D character (Looks) | `character-artist` | Fable |
| 2D props and backgrounds, one scene per run | `scene-artist` | Fable |
| 3D props, 3-5 related ones per run | `prop-builder` | Opus |

The agents are Claude Code's (`.claude/agents/`). In Codex, do the same steps yourself in this order.

## 1. Plan

- The level's design comes first, as always (`docs/play-design.md`, `AGENTS.md`). Planning it in a Fable session and
  building in an Opus one is fine: the plan lives in the toy's code and its briefs, not in the chat.
- Spawn `art-director` for the **brief** job: it writes `qa-output/briefs/<toy>/` (the direction and one brief per
  character, scene and prop batch). Briefs are for the agents, never for the user (no plan documents, `AGENTS.md`).
- Taste the user should pick (a character's look, a scene's mood) goes on the review page as two or three options, a
  line each. Family members and their animals are always the user's.

## 2. Build the bones first (main session)

The gameplay, the `layout.ts` the art is drawn from, and the section links, so every artist has real numbers and a
real link to photograph. Grey stand-ins are fine here: nobody sees them.

## 3. The first character sets the bar

Spawn `character-artist` for the toy's main character alone and wait for it. Its final sheet is the bar for the rest:
pass it to every later artist as `--ref`.

## 4. The rest, in batches

- At most **two artist agents at once**: the QA scripts share two machine-wide slots, so a third just waits.
- 3D renders need a GPU: run 3D characters and props on the Mac (or a cloud session linked to it). 2D works anywhere.
  A sheet full of "blank?" tiles means no GPU, not finished art.
- After each batch, build a lineup sheet of the new pieces with the best existing ones and spawn `art-director` for
  the **review** job. Send each artist its fixes (a new run with the brief, the fixes and its last sheet).
- Each agent returns what was unclear in its brief or `STYLE.md`: fix the brief before the next batch.

## 5. Assemble and look at the whole

Wire everything into the scenes (main session), then look at the toy as she sees it: the camera, what stands out,
depth, clutter, every orientation. Optimize without changing the look (render before and after). Then the usual QA,
`fresh-eyes` and the `ship` skill; the review page shows the new characters' final sheets as pictures.

## Budget

Fable runs cost more than Opus ones. Spend them where she looks most: about five rounds for characters, three for a
scene or a prop batch, small sheets until the last round (`--final`). Filler props in the background can be a single
round, or batched with the main session's work.

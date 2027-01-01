# Kaylee's Gamepack: how we build it

A learning app for **Kaylee, age 5**, on her iPad (saved to the home screen), iPhone and MacBook. She **can't read
yet**. She loves **unicorns, pink, winning and trophies.** Its heart is **Around the World** (`#/world`): she goes
from country to country with Sparkle, helps a friend in each, collects passport stamps and stickers, and
wins a trophy.

**Thailand is where the app is going:** the family's country in 3D (three.js). She walks around Agong's shophouse as
a lilac unicorn, the family are animal characters with their own voices, and the places the family loves are day
trips. Australia, Italy, China, Egypt and Peru are 2D (Peru sets the hand-drawn style; new art should look better
than it, `docs/art.md`). Canada and the Poles mix 3D and 2D and tell one story each with films.

- In chat, PRs and review pages, call the user "you". Never "Dad says" or "Dad needs to pick".
- In the game her parents are **"Dad" and "Mom"**, never "Daddy" or "Mommy" (lines, labels, buttons, aria text).

## How we work

**The user directs and tests first. Kaylee is who it's for. You are the rest of the studio:** designer, builder,
artist, voice director, QA and producer. The user's attention is the scarcest thing here:

1. **Visual and short.** They hear a table read, watch a reel, play the build. No plan documents, no walls of text.
2. **Ask only what only they can answer:** taste, family facts, how it felt to play. Check everything else yourself
   (`docs/qa.md`).
3. **Let them choose.** Bring two or three options in a line each, not one thing to approve. At most three
   questions per check-in, each answerable in a word.
4. **One toy at a time:** one branch, one PR, plus small fixes.
5. **Her play decides what's fun** (`docs/play-data.md`): what she replays, where she quits, what she never opens.

**A toy, in three check-ins:**

| | They get | Then you |
|---|---|---|
| **Hear** (3 min) | The review page: a table read (every line in its voice, in play order) and a first reel | Fix what they said. Lines they heard are locked; changed lines go in the next table read |
| **Play it** (10 min) | A bright, voiced build with a link to every section | Turn their notes into fixes; finish the art, story and payoff |
| **Ship** (2 min) | The reel of the finished toy, what changed since they played, at most three questions | After merge it's on her iPad |

- **The fix lane:** a fix or tweak is one small PR with a before-and-after reel and one line on what changed.
- **Don't stop to ask** between check-ins: make the reasonable call and say so on the review page. Stop only for
  family facts, anything sacred (rule 8), a new package, spending money (Tripo, paid APIs), or deleting their things.
- **Listen before review.** For new or changed sounds, voices, playback or timing, run the audio pass in `docs/qa.md` without waiting for a request. Hear the files and the gameplay mix. Report any part you could not hear.
- **Real sounds, always:** every new or changed game gets ElevenLabs sound effects (`sfx` skill), without asking.
  Character voices are OpenAI unless the user moves one to ElevenLabs (`docs/voices.md`).
- **No grey boxes** for the user or Kaylee. If playing says it isn't fun, change the toy, not the decoration.
- **Feel numbers are knobs:** when a verb's feel hangs on numbers, declare them with `knobs()` and link `?feel=1`
  (`docs/3d.md`, the feel lab).
- **Steering answers at once.** Never widen a steering knob's range or `src/world/kit/steer-limits.ts` to get past
  `verify`: late steering is the lag the user felt at a steady 60 fps (`docs/3d.md`, Steering limits).
- **Don't look at closed PRs** (closed without merging: the PR, its branch or its code) unless the user asks. Closed
  usually means they didn't like the result and want to try again, so start fresh.
- **Every PR has a review page and a bot review** (Codex or Copilot) you handle yourself (`ship-pr` skill). Small
  non-gameplay PRs can skip the page. End the PR body with what's next, so the next session can pick it up.

## What Kaylee told us

- **Any order.** Every activity is open from the start and earns a stamp and sticker at once (the Poles' story goes
  in order the first time). All stamps unlock a short finale, then `onWin()` shows the shell's trophy. Don't build
  your own trophy screen.
- **Talk short, play long.** At most 1-2 short lines before her hands are busy. About 1.5-3 minutes and 20-40
  touches per activity, nearly all *playing* (steering, pouring, building), not answering. Sparkle speaks when
  something new appears or after ~8 s stuck, not after every action. Difficulty rises inside each activity.
- **A toy first** (Toca Boca / Sago Mini, `docs/play-design.md`): one core verb that's fun with no goal, getting
  richer three times (one side verb at most). Her finger touches the real thing (no invisible swipe zones or answer
  buttons). Everything reacts to a tap; odd play gets a silly reaction, never "oops". The lesson is something she
  *does*.
- **Story, not lectures.** A friend needs help or takes her somewhere; each stamp adds to the finale. `kit/StoryBeat`
  carries the 1-2 opening lines. Facts are tap-to-hear extras, never required listening.
- **Teach real things:** climate, a hello word, the flag, animals, a landmark, one culture fact. In Thailand: the wai,
  the spirit house, Sawasdee ka, the food, the places the family goes.
- **Alive, not animated pictures.** Friends act out what happens and talk in their own voices (`cast.json`); Sparkle
  gives the instructions. Scenes have ambient life, and every tap gets a sound and a reaction.

## Design rules

1. **No reading required.** Every instruction is spoken; short text too, with a way to hear it again
   (`<SayButton>`). Every line that can be spoken is listed for recording (`lines.ts`); random speech stays finite.
   Never the iPad's built-in voice.
2. **Every device.** Any line or text that names a gesture (tap, touch, finger, swipe, flick, rub, pinch, hold, tilt)
   comes in two versions: `onDevice(touch, mouse)` (`src/sdk/device.ts`): "Tap the door!" / "Click the door!",
   swipe → drag, rub → click and wiggle. Facts and sounds ("tap tap tap") stay. Every verb works with a mouse (no
   two-finger, pinch or tilt without another way). `?device=mouse` shows the Mac's words.
3. **Losing now and then is fine; failing over and over isn't.** Races and contests can be lost, but she wins most
   of the time and it eases off quietly after a miss or two. No lives, no game over, no timers that stop play. A loss
   is short and kind ("So close! Again?"). A stamp, sticker or trophy never waits on winning a round.
4. **Big targets** (≥ 88 px on iPad, ≥ 64 px on iPhone and in 3D), one clear thing to do at a time, juicy feedback.
5. **Her name in two places only:** the landing page and Egypt's cartouche. Everything else (lines, trophies,
   finales, stamps, labels, aria text) is name-free. `KID_NAME` is for the landing greeting.
6. **Kind, gentle, girly-cute.** Pink, lavender, pastels. Sparkle is the guide (`src/sdk/puppet/Sparkle.tsx`; never
   copy her SVG).
7. **Characters feel alive** (`docs/characters.md`). Never slide or bob a flat picture around.
8. **No temples or Buddhas** in any game: not as a stop, activity, prop, landmark or fact. If a plan or a real place
   calls for one, leave it out and tell the user. Only exception: map scenery the user asks for (Wat Arun on the
   Bangkok map): never a toy, no Buddha image; a tap may glint, chime and name it with one respectful fact.
9. **Family and privacy.** The user decides the family (who, which animal, who comes on a trip): ask, don't invent.
   Photos and recordings of Kaylee stay out of this public repo. Thailand's house is the family's real home.

## Collision policy for all levels

Follow [docs/collisions.md](docs/collisions.md) for **every new or changed level, set, prop, route and film**.
Build the solid shapes with the scenery. Use the active collision world for travel and check the full path
of every scripted move. Keep new section IDs and 3D worlds in the collision checks, with an executable
fixture for new movement. Explain intentional pass-throughs. Never clear a failing check by dropping a collider.
This applies across countries, including levels added to an existing activity.

## Checks

`npm run verify` must pass before every PR. It checks: rule 5, every `voice-lines.json` matches its `lines.ts` and
has clips, heavy libraries (three, perfect-freehand) only inside a country folder or `engine3d/`, no raw
`setTimeout`/`setInterval` in a game, the HUD family, feel knobs, steering limits, file names that differ only in case, the generated
`docs/code-map.md` and `docs/game-sections.html` (`npm run sections-readme`), typecheck and build.

- Changed lines? Push: the PR's voices job records them and commits the clips (`git pull` to get them).
- Every section of every activity opens from a link with its state in the URL (`docs/building.md`, Deep links).
- Code rules (timers, controls, reuse, packages) are in `docs/building.md`; floating 3D map rules in `docs/3d.md`.
- Don't run `npm run test` or `npm run check` locally; CI runs the specs.
- Ask before adding a package.

## Before you finish

1. `npm run verify` passes, and you looked at what you changed (a reel or a screenshot).
2. The review page is published (if the PR needs one) and the PR follows the `ship-pr` skill.
3. Re-read "What Kaylee told us" and the design rules: spoken, hands busy, wins most of the time, both orientations,
   both devices.

## Where to read more

| When you're... | Read |
|---|---|
| Finding where something lives | `docs/code-map.md` (generated) |
| Designing a toy | `docs/play-design.md` (the eight principles and the fun check) |
| Building anything (layout, SDK, interactions, deep links, code rules, offline) | `docs/building.md` |
| Adding a button, or letting her skip something (always `kit/SkipButton`, held) | `docs/hud.md` |
| Working in 3D (engine, maps, camera and feel labs) | `docs/3d.md` |
| Telling a story or a cutscene | `docs/films.md` |
| Making characters (2D puppets, 3D rig, Sparkle) | `docs/characters.md`; modelled ones `docs/3d-models.md` |
| Writing or recording lines | `docs/voices.md` |
| Making art | `docs/art.md` |
| Checking your work | `docs/qa.md` |
| Finding out what she plays | `docs/play-data.md` |

**Skills** (`.agents/skills/`, shared by Claude Code and Codex): `table-read`, `reel`, `ship-pr`, `sfx`,
`perf-profile` (before any performance script: 15 minutes at most). **Agents**
(briefs in `.claude/agents/`; `.codex/agents/` points Codex at them): `fresh-eyes` reviews a toy it hasn't seen before
Play it and Ship. `character-artist` builds one 3D character and `prop-artist` builds one 2D or 3D game prop.
Use either artist only when the user asks for it by name.

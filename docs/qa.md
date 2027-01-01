# QA: what the robots check, and what only playing can

The robots make sure the user and Kaylee never meet a broken, confusing or talky build, so nobody spends their few minutes
on something a script could have caught. **Passing QA means it works, not that it's fun.** Fun is for playing it
(the Play it check-in) and, once it ships, her play data (`docs/play-data.md`). Check the final speaker balance and lip sync on the iPad.

## Every change, however small

1. `npm run verify` must pass (AGENTS.md, Checks; about 2 minutes). Its voice-clip check fails while new lines have
   no clips: push, and the PR's voices job records them (`docs/voices.md`).
2. Look at what you changed: open its section link, or screenshot it
   (`node scripts/qa-screens.mjs --only=ipad-portrait,ipad-landscape --routes=<activity id>`). Shared code
   (`src/world/kit`, `src/sdk`, `src/shell`): also two or three screens that use it.
   **Changed anything 3D?** After the build, run `node scripts/qa-flicker.mjs`: it opens the 3D activities the branch
   changes and lists faces that will flicker when the camera moves (`docs/3d.md`, Nothing level with anything else),
   with a close-up of each (`qa-output/flicker/`). Fix the ones on screen and any she can walk to. Shared 3D code:
   name two or three places that use it (`--routes=thailand/hub,sea-house`). It can't see moving water or leaves
   (shaders), see-through things, or modelled characters with bones. A clash it lists that doesn't show in play (a
   sliver, a far backdrop) can stay: say so in the PR.
3. **Don't run `npm run test` or `npm run check` locally.** CI runs the Playwright specs on the PR. If CI is red, read
   `gh run view --log-failed`, check whether the same spec fails on `main`, then fix only that spec.
   `npm run test:changed` runs just what your branch affects (opt-in).
4. New toys get no bespoke e2e spec: `tests/sections.spec.ts` finds every section by itself. A bespoke spec is for a
   non-visual contract only (voice plays, GPU memory, a deep link lands). No step-by-step walkthrough specs: they broke
   on every UI tweak, and the nightly run that held them was removed (2026-11-17).

## Listen before review

For new or changed audio, including timing and mix changes, the session does this automatically as part of QA.
The listener is the agent with audio input. Running a shell command or CI alone cannot judge sound.

1. Hear each new or changed effect and voice take. Use the original files for levels and seams (the review tracks
   fade and shorten clips). For loops use `--loop` with a start about three seconds before the end to hear the join.
2. After `npm run build`, record the affected section with `node scripts/qa-audio.mjs '#/world/australia/outback/pack' 8`
   (substitute its hash and 1–60 seconds). Then use a matching robot run, e.g. `node scripts/qa-audio.mjs outback-dress`,
   to hear repeated actions. Append seconds to extend a slow run. Compare with the hands-off take and check timing against the same action in the reel.
   Real speech can change robot timing. If a run skips, reloads or misses the action, use the section link and
   report the gap. The script captures Web Audio in Chromium, including the speech and effects contexts. It can't
   hear HTML media elements, device speakers or the microphone. Keep captures local in `qa-output/audio/`.
3. **Deliver the sound to the model.** In a session with functions.exec and audio input, use this for both files
   and mixes. Replace the sample path with the printed WAV or the source file. Advance by 8 seconds until done.
   Use trusted paths and quote shell arguments. Never print the base64 as text.

```js
const result = await tools.exec_command({
  cmd: "node scripts/listen.mjs 'qa-output/audio/run-EXAMPLE/mix.wav' 0",
  max_output_tokens: 600000,
})
if (result.exit_code !== 0 || !/^[A-Za-z0-9+/]+=*$/.test(result.output)) throw new Error('Audio export failed')
audio({ audio_url: 'data:audio/wav;base64,' + result.output })
```

4. Listen for harsh attacks, distortion, fake or repetitive sounds, loop clicks, missing cues, voices buried or cut
   off, and sounds that don't fit the action. Check that the instruction is understandable with eyes closed. Record
   the route, time and what you heard in the PR. Fix issues in scope and listen again. If clips are pending, audio
   input is unavailable, or the recording is silent, mark that part **unheard** and say why. Retry after clips arrive.
   No new service or credentials are needed to listen.

## A toy, before each check-in

Run the robots on the toy's own routes, read their numbers, and fix what they find before the user sees anything:

After `npm run build`; WebKit, because the iPad runs Safari (`npx playwright install webkit` once):
- `node scripts/qa-screens.mjs`: every screen at 4 iPad + 3 iPhone sizes with touch emulation (`qa-output/webkit-*/`).
- `node scripts/qa-motion.mjs`: filmstrips + gifs of character actions and play moments (`qa-output/motion/`). Still
  screenshots can't show whether something feels alive; filmstrips can.
- `node scripts/qa-mom.mjs --who=<id>`: a 3D character, scene by scene: every Thailand section with them outlined and
  three close-ups from the game's own scene (`qa-output/mom/`, `docs/3d-models.md`).
- `node scripts/qa-art.mjs`: white patches left inside sprite cutouts (`qa-output/art/`). Every hole is a major finding.
- `node scripts/qa-pacing.mjs`: seconds of talk before her first touch and in total, from the real clip lengths, plus
  the fun numbers: talk per touch, seconds with nothing to touch, how many different things she touched, and a play
  strip (12 frames across a whole auto-played run, `qa-output/play/`). `--video` also records each run
  (`qa-output/video/`). Keep talk before the first touch under ~6 seconds and talk per touch under ~1.5 s.
- `node scripts/qa-oddities.mjs --routes=<the same>` (**only when asked**: the "Jev 3D glitch check" toggle in DimSum's
  Instructions menu, or the user says so): TypeSafe's Jev looks at each screenshot for 3D oddities (things sunk into
  the ground, a pale band at the water's edge, detached or broken props, ghost rings, dither, the camera inside
  scenery, floating things) and draws red boxes (`qa-output/oddities/summary.md` and `sheet-*.png`). It's a paid API
  (cents a run, set with `npm run keys -- set TYPESAFE_API_KEY`), so it isn't part of verify or CI. A run stops at $0.75; past that,
  ask the user before going on. A box is a lead, not a verdict: look at it. A screen can tell it who holds what
  (`oddities: { held: [{ holder: 'the beaver', prop: 'hockey stick' }] }` on the screen in its qa.mjs). Changed a
  question in `scripts/oddities/questions.mjs`? Run `--eval` before and after and keep the better.
- **The scenarios live with the country, not in the scripts:** `src/world/places/<id>/qa.mjs` exports `screens`,
  `pacing` and `motion` (a new activity can keep its own in `activities/<id>/qa.mjs`; helpers like `vp`, `skip`,
  `tapAnchor` and `seedWall` come from `scripts/qa-lib.mjs`). An activity with none still gets a screenshot per section
  and a plain pacing run, but every new activity adds a motion scenario for its core verb and the screens and runs that
  need a finger. A screen QA never looked at is a screen nobody checked.

Then, before the Play it and Ship check-ins, the **`fresh-eyes` agent** reviews it: it hasn't seen the work
being made, so it doesn't grade its own homework. It looks at the reel's frames, the contact sheets, the pacing numbers
and the table read's flags against `docs/play-design.md` and the design rules, and writes at most ten ranked findings to
`qa-output/fresh-eyes.md`. Fix the blockers. Anything the user must know goes on the review page as one line; fix the small things
or leave them out.

## Time budget (a session should take about an hour, not ten)

This budget is for checking and QA. **Drawing and polishing art is not QA**: its screenshot rounds are how the art
gets good (`docs/art.md`), so don't cut them short to save time. Keep each round cheap instead: screenshot only the
piece being drawn, small until the last round.

- Never poll with `until ! pgrep ...; sleep` loops. Start long jobs with `run_in_background` and wait for the completion notice.
- Anything that may take over 5 minutes goes in the background; never run a foreground command near the 10-minute timeout.
- The QA scripts take one of 2 machine-wide slots (`scripts/qa-lib.mjs`, `kaylee-gamepack-qa-<n>.lock` in the temp
  dir) when they start their preview server, so agents in different worktrees queue instead of piling on CPU. The
  second slot serves on port +100. A script that prints "QA is busy" is waiting its turn: let it wait.
- One heavy job at a time: the fresh-eyes agent, timed robot play, reels and builds fight for CPU, and a rebuild changes
  `dist/` under them.
- Iterate with `npm run dev` and `npm run typecheck`; `npm run build` only before QA or the final `verify`.
- The main thread looks at no more than ~3 images itself. Look at contact sheets (`npm run qa:sheets`) and reel
  frames, and hand anything bigger to the `fresh-eyes` agent.
- Fix-up rounds re-screenshot only the changed screens (`--routes`, `--only`); never a second full QA pass.
- 3D reels need a real GPU: film them on the Mac (or a cloud session linked to it). In the cloud `reel.mjs` skips a
  scene that films under 4 fps and says so; say it in the review page instead of waiting.
- Check whether a failing spec also fails on `main` before debugging it.

## The weekly code-health look

`.github/workflows/code-health.yml` runs on Sundays (skipped on weeks with under 25 merged PRs). Claude reads what
changed and opens one issue labelled `code-health` with at most three refactors worth doing now, each with a one-line
prompt to hand an agent. Closing an issue as "not planned", or the owner replying "no to 2", keeps that finding from
coming back. Picking one up: a small fix-lane PR that says `Part of #<issue>`.

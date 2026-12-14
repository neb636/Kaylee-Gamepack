---
name: perf-profile
description: Measure whether a rendering or performance change helps, in 15 minutes or less. Use before running gpu-perf.mjs, qa-perf.mjs or any other timing, frame-comparison or profiling script, locally or in the cloud, even when a brief lists its own test matrix.
---

# Performance profiling

**15 minutes is the limit** for all performance scripts in a task together: every size, rerun and picture comparison,
on the user's computer or in the cloud. In the rare case more would change the decision, stop and ask the user first:
what it would answer and how many minutes. A long test list in a brief is not that permission: pick what matters, and
say what you skipped.

1. **Plan it.** Write down the question and what saving would be worth keeping. Time one scene, multiply by scenes ×
   sizes × builds × rounds, and cut until it fits. Give each command a timeout for the minutes left.
2. **Quiet machine.** Check the load first. If other work is busy, wait or say the numbers are noisy; don't add passes.
3. **Scout:** three contrasting scenes, one phone size (`--size=393x793`), only the old build and each change.
   `gpu-perf.mjs` needs a real GPU; in the cloud use only `qa-perf.mjs`'s counts (draws, triangles, compiles).
4. **Stop early.** A saving under about 5% and 0.3 ms, or within the noise, is an answer: report it and stop.
5. **Other sizes only for a reason.** A window size changes the pixel count, not the hardware. Add one iPad-size scene if
   the cost is per pixel (smoothing, resolution, full-screen passes). Portrait and landscape cost about the same.
6. **A laptop is a quick look, not a phone.** Neither is the iOS Simulator: it runs on the Mac's own chip. Never report
   either as iPhone or iPad speed. The verdict is the user playing **New vs live** on the review page (`ship-pr` skill)
   on a real device; label it pending until then.
7. **Only ask for that play when it can answer the question.** Play new opens with no URL switches, so a saving behind a
   switch is off there. Make it the default in the PR first, or leave the card out (`"scenes": false`). If step 4 said
   it isn't worth keeping, don't ask the user to play it at all.

Report the saving in ms and %, the noise, the minutes used and what's still untested.

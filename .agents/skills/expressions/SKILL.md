---
name: expressions
description: Direct a 3D character's reaction in Kaylee's Gamepack, preview the shared expressions or the living feelings in the character lab, or export a labelled PNG sheet. Use for gaze, eyelids, brows, mouth shapes and acting during speech on the shared eyes.
---

# Give the character something to notice

**Koh Samet has living faces** (`docs/characters.md`, Living faces): there, write the feeling per line in
`activities/samet-trip/acting.ts` and use `life.feel`, `life.join` and `life.keep` for wordless moments. Preview a
feeling with `?feeling=laugh&shot=face` on a Koh Samet character. Everywhere else, use the nine expressions below.

1. Open `#/world/characters/patient-puppy?expression=worried&shot=face&zoom=1.35&pitch=2&bg=lavender`.
   Substitute the cast ID from `src/world/places/thailand/lab/catalog.ts`. On the **Face** tab, use **Play all**, choose a
   pose, adjust **Strength**, then try a line or an action. **Share** keeps the pose and strength. **Sheet PNG**
   saves all the full-strength portraits. Check the actor's own eyes and muzzle from the side too.
2. Pick a cause, a change and a release. Let the eyes find the object, follow with a head tip, then let the
   body respond. Save a full squeeze or wide gasp for the instant something happens. Watch a listener too.
3. Cue the actor's existing `FaceLife` before its usual update. Each cue holds until replaced. Return to neutral
   on release, skip and replay. For a moving target, set the gaze each frame. The last two arguments range
   from −1 to 1, positive toward camera-right on a front-facing actor and up.

```ts
member.life.express('curious', 0.7, 0.6, -0.3) // notices the tool
// On the catch
member.life.express('wince')
// On release
member.life.express('relieved')
// When the beat ends
member.life.express('neutral')
```

The poses live in `src/world/engine3d/characters/expressions.ts`. Use `new Expressions({ eyes })`
for a hand-built pair from `toyEyes` without FaceLife. Call `.set(...)` on a cue and `.update(dt)` in its frame.
Open or squash a mouth by hand with `life.mouth(open)` and `life.shape(width, height)`, never through `rig.mouth`,
`rig.talk` or `rig.beak` (`docs/characters.md`, Mouths). Keep the actor's blink, speech and hinged jaw running. Special muzzles keep their own mouth. Modelled faces
and simple ink eyes have their own controls. Read `docs/characters.md` before extending the rig.

Check the patient in `activities/mall-trip/games/vet/patient.ts` and the geckos in
`activities/samet-trip/finale/story.ts` under Thailand for examples. Film the actual gesture or story beat
with the reel skill on both screen shapes. Check the eyes are visible, the mouth still speaks and a quick second
gesture can interrupt the first. For the lab alone run `node scripts/reel.mjs faces expression-sheet` after a build.

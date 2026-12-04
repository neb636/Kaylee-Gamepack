# Play design: make a toy first, then the game

Read this before planning or building an activity. `AGENTS.md` has the hard rules; this file says what makes an
activity *fun*.

The model is **Toca Boca** and **Sago Mini**: apps that 3-5 year olds play for ages without being able to read.
Sago Mini Boats is the closest to us: Harvey the dog drives a boat (you can pick a pickle boat or a bathtub), you
grab the boat and steer it yourself, it dives underwater and flies over waves, and you stop to collect treasure,
share an ice cream and meet friends. Toca Boca calls its apps *digital toys*: props with no script, no score, no wrong
way to play, things that behave roughly like real things but allow the absurd (put the cake on the toilet and
nothing says "wrong").

We keep our story, learning and stamps, but the minute-to-minute play should feel like those apps.

## The eight principles

1. **A toy before a game.** Every activity has one *core verb* (row, pour, steer, spin, squish, stack) that is fun
   with no goal at all. Test: would she keep doing it for 30 seconds if nobody asked her to? If not, the rest of the
   activity can't save it. Build this first and robot-play it yourself; then the user plays it, and once it ships her play data
   answers the question (`docs/play-data.md`).
2. **Deepen the verb; don't swap it.** The same verb, three ways harder or richer (new obstacles, new places, new
   combinations, a twist), not four different one-off verbs. At most one side verb per activity. Kids master a verb
   and then love showing off with it.
3. **Touch the real thing.** Her finger grabs the boat, pulls the oar, tilts the jug. No invisible swipe zones, no
   arrow buttons, no "tap the sign" when she could steer there herself. If the thing she should touch isn't obvious,
   it pulses or a friend points at it; there is no text to read.
4. **Everything reacts.** Every object on screen answers a tap with motion + sound (and sometimes a word): windows
   open and a cat waves, pigeons scatter, a duck quacks and dives, a boat toots. Hidden surprises reward curiosity.
   A scene with nothing to poke except the "right answer" is a worksheet.
5. **Goals are invitations, not quizzes.** A friend wants something ("Lupa wants to go to the pink house!") and she
   gets there by playing. The learning is in the doing: she steers left to reach the left canal, so she *uses* left
   and right; she climbs and gets cold, so she *feels* higher is colder. Picking the right card is a small extra at
   most.
6. **Silly is good, and nothing is wrong.** Odd play gets a funny reaction, not an "oops": bump a bridge and the hat
   pops off, overfill the cup and it's a fountain. Offer absurd choices (a bathtub gondola). Wrong-answer hints are
   for the few real questions, not for play. A real contest is different: a race or a game *can* be lost now and
   then, and that makes winning feel earned. Keep losses rare (she wins most of the time, and it gets easier after a
   miss), short and kind, with "again!" right away. What she must never meet is a wall she fails at over and over.
7. **A quiet guide.** Sparkle speaks when something new appears, or when Kaylee hasn't made progress for about 8
   seconds. Not after every action. Friends react with short lines and sounds. Silence while her hands are busy is
   fine; she's playing.
8. **A world, not a picture.** The scene is made of layers that move at different speeds (sky, far houses, near
   houses, water, foreground), so moving through it feels like travelling. Things she uses are part of the art (a
   trail painted into the mountain), not lines drawn by code over a painting.

## What went wrong in Italy's first Venice and Etna

Both followed the plan and passed QA, but weren't fun: she swiped an empty zone instead of grabbing the boat, picked
"left" from two arrow signs instead of steering into the left canal, traced a line drawn over a painting, heard
"higher is colder" from a thermometer instead of watching her friend shiver until she gave him a scarf, and listened
to about one line per touch. Four one-off mechanics per activity, built without a playable prototype. Hence the
principles above.

## The fun check (planner, builder and QA all use it)

For each activity, answer honestly:

- **Core verb:** what is it, and is it fun with no goal? (Only playing it can say, and then her play data; the reel shows it moving.)
- **Hands busy:** after the first 1-2 lines, what share of the time is she doing something rather than listening or
  waiting? Aim for most of it. `qa-pacing.mjs` reports talk per touch and seconds with nothing to touch.
- **Touches:** about 20-40 in 1.5-3 minutes, nearly all of them *playing* (steering, pouring, building), not answering.
- **Choices:** at least a few moments where *she* decides (which way, which color, which friend first, how big).
- **Pokeables:** at least 5 things in each scene that react to a tap and aren't the answer.
- **Grows:** does the verb get richer three times? Does something visibly build up (the payoff)?
- **Surprise:** at least one funny or magical moment she'll want to show the user.
- **Learning by doing:** is the country's lesson something she *does*, not just hears?
- **Replay:** would she want to play it again tomorrow? What's different the second time (random friends, a new boat)?

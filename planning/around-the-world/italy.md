# Italy: toy notes

Italy's first plan is retired (git history). These are the notes of toys rebuilt since.

### The Trevi Fountain ⛲ (Rome: aqueducts, water flows downhill, the coin toss) — rebuilt 2026-12-02

**Why rebuilt:** the user closed the hand-drawn redo (PR #618): "Game still lame and looks bad." The old level was
four one-off mechanics (tap to listen, drag the arch that fits, trace the water, flick a coin). The user gave full
freedom to change it and asked to keep what it teaches. No pitch cards: straight to a playable build (as with Muay Thai).
Her play data has no Italy visits (as of 2026-12-02), so the design leans on what the user said she replays: a finger
on a character, nothing that can be missed, results that stay.

**One-line pitch:** the fountain is dry; she leads the water from a spring in the hills all the way to Rome.

**The toy (core verb):** put a finger on the water drop and pull: the stream follows, down or sideways, never up.
- How it feels: the drop chases her finger (1700 units/s), squashes with speed, runs round rocks and along walls,
  wobbles and blubs when pulled uphill. Everything it reaches comes alive and stays that way.
- No goal needed: it is finger-painting with a stream.

**How the verb deepens:**
1. Hill (`spring`, `hill`): knock the rock off the spring (3 taps), then open ground with boulders. Thirsty: sunflowers,
   the duck's pond, a dusty sheep.
2. Valley (`valley`): lead it across and a stone bay rises under each stretch (a note up the scale each time; tall
   bays get two rows of arches). The channel only sinks gently and never below Rome's lip, so it always arrives. Let
   go, or point far below, and it pours off the end as a waterfall: the mill turns, the sheep gets a shower, the frogs'
   pond fills.
3. Rome (`rome`): streets between houses. Thirsty: the lemon tree, Cesare's bathtub, Gino's bird bath. The fountain's
   pipe is at the bottom. A missed friend: start another stream from the spring (up to 6).
Side verb (`fountain`): coins. Pick one off the pile and let go anywhere (or just tap): it always lands in the basin
and stays on the bottom. Two coins, then Lupa's coin, her wish and the wishing star for the opera.

**Her choices:** the route, who gets water and in what order, when to make a waterfall, how many coins.
**Pokeables:** sun, cloud, boulders, sheep, duck, frogs, mill, houses (bell), Cesare, Gino, lemon tree, Lupa (howls);
at the fountain the two jets (squirt Lupa or Sparkle), the sea king (spouts), the pigeons.
**Silly, not failure:** uphill = blub and wobble; letting go mid-bridge = waterfall; a jet squirts Lupa.
**Can she lose?** No. Every route reaches the goal; only the friends are optional.
**Talk:** story 2 lines (Lupa); each level one prompt, gone at her first grab; hints after 8 s idle (`spendHint`).
Facts are said while her hands are already busy or as the level ends.
**Teaches by doing:** water only flows downhill (it won't follow her up); the Romans carried water to Rome over a
bridge of arches, an aqueduct (she builds it by carrying the water); it still fills the fountain; the coin means you
come back to Rome. Words: acqua, perfetto, bellissima.
**Numbers (robot runs, iPad landscape):** about 2 to 3 minutes; 3 knocks + 4 to 8 long drags + 2 or more coins + pokes.
Stars: spring, hill, half bridge, bridge, Rome, fountain full, two coins (8).

**Code:** `activities/trevi/`: `Trevi.tsx` (director), `Lead.tsx` (the verb, all three levels), `geo.ts` (layout per
screen + the two movement rules `flow` and `span`), `scenes/` (drawings), `Fountain.tsx` + `FountainScene.tsx`,
`spray.ts` (canvas drops), `sfx.ts` + `sfx/` (26 ElevenLabs clips, 90 s), `qa.mjs` (five filmed robot runs; the level
tells robots where things are through `window.__trevi`).

**Log**
- 2026-12-02: built in one session, check-in 3 (PR for `neb636/trevi-water`). Checked by robot on iPad both ways and
  iPhone both ways. Ten new lines wait for CI to record them (no working OpenAI key locally).
- Not done / ideas: feel knobs for the water's speed and grab size (`WATER` in `geo.ts`) if the user wants to tune;
  her verdict on the fountain's sea king; branching a stream from its middle.

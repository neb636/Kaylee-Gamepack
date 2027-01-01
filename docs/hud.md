# The controls: one family, six places

The same job looks the same and sits in the same place in every game. `scripts/check-hud.mjs` (in `npm run verify`)
checks every country (a new country's folder goes in its `UPGRADED` list).

## Where things live

| Place | What goes there | How |
|---|---|---|
| Top left | **Leave.** The only back button. One level up per tap; its picture says where it goes | The shell draws it (`PlaceFrame`). A game inside a trip or a room takes it over with `useTopLeft` (`kit/topLeft.ts`) |
| Beside it | **Progress.** One pill, never a second row of the game's own | `setProgress(done, total)`; a game in parts passes `parts` and they show as dashes under the stars |
| Top right | **Tools** she opens and closes (dress-up, the games shelf) | `<HudButton role="open" size="sm" slot="top-right" />` |
| Bottom left | **Sparkle** and her bubble; tap her to hear it again | `kit/Guide.tsx` |
| Bottom centre | **The end card**, only when a round is over: a small again, a big way on | `<EndCard>` with `<HudButton role="again" />` and `<HudButton role="go" size="lg" pulse />` |
| Bottom right | **The way on, done or again**, when it's the only one; or **skip** | `<HudButton slot="bottom-right" />`; `<SkipButton onSkip />` |

Only one thing on a screen breathes (`pulse`): the way on.

## The buttons

`<HudButton role icon label slot />` from `src/world/kit/Hud.tsx`. One size (`--target`; `sm` is the top bar's, `lg`
the end card's way on), one white ring, one press lip. A small one still takes a full-size finger.

| `role` | Colour | For |
|---|---|---|
| `leave` | white | going back (the top-left button) |
| `go` | pink | the way on |
| `done` | mint | finishing something she chose to do (the wardrobe, the album, the suitcase) |
| `again` | lavender | one more round |
| `open` | gold, white picture | opening something: a map, an album, the party, another road |
| `skip` | quiet white | only inside `<SkipButton>` (below) |

Pictures are drawn, in `src/sdk/components/HudIcons.tsx` (`HUD_ICONS`): back, map, play, check, again, skip, sound,
close, home, party, mirror, dice, album, brush. Add one there when a control needs a new picture. **Never a system emoji
for a control** (🔁 ↩️ ⏩ ⏭ 👋 ↻): they are Apple's art, not the game's, and differ on every device. A picture of the
thing itself (a stop on a road, the sun coming back) may still be an emoji as the button's child. Inside a pill
(`BigButton`) or a line of text, use `<HudGlyph icon="again" />`.

`aria-label` (`label`) is what the robots and the tests click: keep a button's label when you restyle it.

A button that should wait a moment before it pops in passes `delay` (seconds); a press is never delayed.

## Skip

Every ⏭ in the game is `<SkipButton onSkip={...} />` from `src/world/kit/SkipButton.tsx`: films (`FilmOverlay` has it
already), rides, drives, arrivals, videos. Never draw another or make one that skips on a tap; `check-hud.mjs` fails it.

- **It's held, not tapped:** a pink ring fills round it in 0.7 s, then it skips. A stray tap does nothing. The time, the
  sound, the picture and the corner are the component's, so change them there and they change everywhere.
- `slot={null}` puts it in the layout around it (beside a video) instead of the bottom right corner.
- **When to show it:** always on a film or a video. A ride or drive she steers shows it only once she has finished it
  (`canSkip` in the Nan `Drive.tsx`). Not on something that is a game itself (the "number 3" road).
- **Robots and tests** find it by `Hold to skip` and hold it: `click({ delay: 900 })`.
- A story beat's ▶ (`kit/StoryBeat`) isn't a skip: a tap anywhere starts the play.

## Layers

`--z-guide` (25) < `--z-hud` (45) < `--z-bar` (50) < `--z-sheet` (60), in `world.css`. Use these instead of a new number.

## Still to move

The shared screens (the stamp screen, story beat, trophy, colouring undo, puzzle book, `SayButton`)
still draw their own controls: move them in their own PR (#566 has a first try to borrow from).

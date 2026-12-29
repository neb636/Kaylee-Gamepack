// The feelings a living face can act (living.ts plays them). A feeling here is a little performance, not a pose: it
// starts (often with a blink and a dip the other way), peaks, settles into something quieter that keeps moving, and
// lets go. The eyes get there first, then the brows, then the mouth and the head: that order is most of what makes a
// face look like it means it.
//
// `keys` are [seconds, channels]: each key adds to the ones before it. `alive` moves things for as long as it lasts (a
// laugh's bounce, a sob, a shiver). Add a feeling by adding a score; the character lab shows it at once.
import type { Expression } from '../expressions'

const TAU = Math.PI * 2

/** Everything a face can do, all 0 at rest. Mostly 0..1 (a little over is fine); `side` ones lean to this
 *  character's own side, so two friends smirking don't match. */
export const still = {
  // Brows: both up, the inner ends up (grief), down and together, one of them up.
  lift: 0, grief: 0, frown: 0, quirk: 0,
  // Eyes: lids wide, lids heavy, lower lids up, shut (on a happy or sad curve), one shut, pupils, tears, the gaze.
  wide: 0, droop: 0, squint: 0, shut: 0, arc: 0, wink: 0, pupil: 0, wet: 0, x: 0, y: 0,
  // Cheeks raised, blown out, blushing; the nose scrunched.
  cheek: 0, puff: 0, blush: 0, scrunch: 0,
  // Mouth: corners up (-1 down), more on one side, wider, drawn in, open, flat-topped, teeth, teeth shut together,
  // pressed, trembling, tongue out.
  smile: 0, lop: 0, broad: 0, pucker: 0, open: 0, grin: 0, teeth: 0, grit: 0, press: 0, quiver: 0, poke: 0,
  // The head: down (+), turned and tipped to their side, taller (+) or squashed (-), forward (+) or drawn back.
  nod: 0, turn: 0, tip: 0, tall: 0, crane: 0,
  // Ears out and down (+) or pricked (-). The chest: leaning in (+), risen, shoulders up. Arms: forward, out.
  ears: 0, lean: 0, chest: 0, reach: 0, spread: 0,
}
export type Channel = keyof typeof still
export type Feel = Record<Channel, number>
export const CHANNELS = Object.keys(still) as Channel[]

export interface Score {
  keys: readonly (readonly [at: number, feel: Partial<Feel>])[]
  /** Added on top every frame: `t` seconds in, `f` the frame's channels to add to, `seed` this face's own number. */
  alive?: (t: number, f: Feel, seed: number) => void
  /** How long it plays when nobody says (seconds). */
  lasts: number
  /** What it leaves on the face for a while after. */
  after?: Partial<Feel>
  /** What a friend who's watching feels (a Feeling: `caught`). */
  catches?: string
}

const wave = (t: number, hz: number, phase = 0) => Math.sin(t * hz * TAU + phase)
const pulse = (t: number, hz: number) => Math.max(0, wave(t, hz)) ** 1.5
const fade = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)))

const glow: Partial<Feel> = { smile: 0.35, cheek: 0.2, squint: 0.1, lift: 0.1 }
const gloom: Partial<Feel> = { grief: 0.3, droop: 0.15, smile: -0.2 }

export const SCORES = {
  joy: {
    keys: [
      [0, { shut: 0.7, tall: -0.5, nod: 0.1, press: 0.4 }],
      [0.11, { shut: 0, press: 0, wide: 0.7, lift: 0.8, smile: 1, open: 0.75, grin: 1, teeth: 1, cheek: 0.8, broad: 0.3, tall: 0.7, nod: -0.13, ears: -0.4, reach: 0.35, spread: 0.45, chest: 0.6, pupil: 0.12 }],
      [0.5, { wide: 0, squint: 0.55, lift: 0.45, cheek: 1, open: 0.6, tall: 0.15, nod: -0.05, tip: 0.09, reach: 0.2, spread: 0.2, chest: 0.3 }],
    ],
    alive: (t, f) => {
      const bob = fade(t, 0.3, 0.6) * (1 - 0.7 * fade(t, 1.6, 3))
      f.tall += 0.22 * bob * wave(t, 2.4)
      f.tip += 0.05 * bob * wave(t, 1.2)
      f.cheek += 0.1 * bob * wave(t, 2.4, 0.6)
    },
    lasts: 1.9, after: glow, catches: 'glad',
  },
  // A small warm smile, eyes and all.
  glad: {
    keys: [[0, { smile: 0.75, cheek: 0.55, squint: 0.32, lift: 0.2, tip: 0.05, ears: -0.15, pupil: 0.08 }]],
    lasts: 2.2, after: glow, catches: 'glad',
  },
  // Eyes shut tight with happiness, then open and shining.
  delight: {
    keys: [
      [0, { tall: -0.45, press: 0.3 }],
      [0.09, { press: 0, shut: 1, arc: 0.55, lift: 0.75, smile: 1, open: 0.85, grin: 1, teeth: 1, cheek: 1, scrunch: 0.25, tall: 0.5, nod: -0.12, ears: -0.35, spread: 0.55, reach: 0.4, chest: 0.6 }],
      [1.15, { shut: 0, arc: 0, squint: 0.55, open: 0.55, pupil: 0.16, lift: 0.4, tall: 0.1, nod: -0.03, tip: 0.1, spread: 0.15, reach: 0.15, chest: 0.2, scrunch: 0 }],
    ],
    alive: (t, f) => {
      const giggle = fade(t, 0.12, 0.3) * (1 - fade(t, 0.9, 1.3))
      f.tall += 0.3 * giggle * wave(t, 4.6)
      f.open += 0.13 * giggle * wave(t, 4.6, 0.7)
    },
    lasts: 2, after: glow, catches: 'glad',
  },
  laugh: {
    keys: [
      [0, { press: 0.8, puff: 0.7, squint: 0.7, cheek: 0.6, smile: 0.6, tall: -0.3, nod: 0.08 }],
      [0.24, { press: 0, puff: 0, shut: 1, arc: 0.6, squint: 0, lift: 0.55, smile: 1, open: 1, grin: 0.85, teeth: 1, cheek: 1, scrunch: 0.5, nod: -0.24, tip: 0.1, ears: 0.2, chest: 0.8, reach: 0.25, spread: 0.3 }],
      [1.5, { nod: 0.1, tip: -0.12, open: 0.7, chest: 0.4 }],
      [2.1, { shut: 0, arc: 0, squint: 0.7, open: 0.35, nod: 0, tip: 0.05, scrunch: 0.1, wet: 0.35, chest: 0.2, reach: 0, spread: 0 }],
    ],
    alive: (t, f, seed) => {
      const k = fade(t, 0.2, 0.35) * (1 - 0.72 * fade(t, 1.4, 2.4))
      const ha = pulse(t, 4.3 + 0.4 * wave(t, 0.5, seed))
      f.tall += 0.5 * k * (ha - 0.4)
      f.open += 0.28 * k * (ha - 0.6)
      f.chest += 0.7 * k * (ha - 0.4)
      f.nod -= 0.05 * k * ha
    },
    lasts: 2.7, after: { ...glow, smile: 0.5 }, catches: 'laugh',
  },
  // Melting: big dark eyes, head to one side.
  love: {
    keys: [
      [0, { wide: 0.4, lift: 0.4, pupil: 0.2 }],
      [0.25, { wide: 0, pupil: 0.42, grief: 0.55, lift: 0.25, squint: 0.35, cheek: 0.75, smile: 0.85, blush: 0.75, wet: 0.45, tip: 0.2, nod: 0.03, crane: 0.2, reach: 0.5, chest: 0.4 }],
      [1.2, { tip: 0.14, reach: 0.35 }],
    ],
    alive: (t, f) => { f.tip += 0.035 * wave(t, 0.45); f.tall += 0.05 * wave(t, 0.9) },
    lasts: 2.6, after: glow, catches: 'glad',
  },
  proud: {
    keys: [
      [0, { shut: 0.6, nod: 0.1 }],
      [0.18, { shut: 0, droop: 0.28, lift: 0.55, smile: 0.95, lop: 0.25, press: 0.35, cheek: 0.6, squint: 0.2, nod: -0.17, tall: 0.35, chest: 1, ears: -0.2, tip: 0.05 }],
      [0.9, { shut: 1, arc: 0.35, nod: -0.12 }],
      [1.6, { shut: 0, arc: 0, chest: 0.7 }],
    ],
    lasts: 2.2, after: glow, catches: 'glad',
  },
  hope: {
    keys: [
      [0, { lift: 0.4, wide: 0.45 }],
      [0.3, { grief: 0.75, lift: 0.4, wide: 0.35, pupil: 0.3, wet: 0.45, smile: 0.4, open: 0.12, crane: 0.35, lean: 0.35, reach: 0.55, ears: -0.35, nod: -0.05 }],
    ],
    alive: (t, f) => { f.smile += 0.1 * wave(t, 0.7); f.grief += 0.12 * wave(t, 0.5) },
    lasts: 2.4, catches: 'glad',
  },
  curious: {
    keys: [
      [0, { shut: 0.55, tip: -0.03 }],
      [0.12, { shut: 0, quirk: 1, wide: 0.35, pupil: 0.16, tip: 0.2, crane: 0.35, lean: 0.25, ears: -0.55, pucker: 0.22, lop: 0.2, open: 0.08 }],
      [1, { tip: 0.15, smile: 0.25, pucker: 0.05, open: 0.05, quirk: 0.75 }],
    ],
    lasts: 1.9, catches: 'curious',
  },
  // Looking up and off for the answer, mouth pushed over.
  think: {
    keys: [
      [0, { x: 0.75, y: 0.8, quirk: 0.6, frown: 0.2, press: 0.55, pucker: 0.4, lop: 0.8, tip: 0.13, nod: -0.05, squint: 0.2, reach: 0.2 }],
      [1.1, { x: -0.65, y: 0.7, lop: -0.6, tip: -0.07 }],
      [2, { x: 0.35, y: 0.5, lop: 0.4, tip: 0.05 }],
    ],
    lasts: 2.6, catches: 'curious',
  },
  idea: {
    keys: [
      [0, { shut: 0.8, tall: -0.45, nod: 0.12, press: 0.5 }],
      [0.13, { shut: 0, press: 0, wide: 1, lift: 1, pupil: -0.06, open: 0.42, smile: 0.55, tall: 0.95, nod: -0.13, ears: -0.7, crane: 0.2, spread: 0.45, reach: 0.4 }],
      [0.55, { wide: 0.1, squint: 0.45, smile: 1, open: 0.55, grin: 1, teeth: 1, cheek: 0.9, lift: 0.55, tall: 0.15, spread: 0.15, reach: 0.25, nod: 0 }],
    ],
    lasts: 1.9, after: glow, catches: 'curious',
  },
  // Working on something small. The tip of the tongue comes out.
  focus: {
    keys: [
      [0, { frown: 0.6, squint: 0.45, droop: 0.15, press: 0.5, pupil: -0.06, crane: 0.35, nod: 0.06, lean: 0.2, ears: -0.15, smile: 0.05 }],
      [0.7, { press: 0.1, poke: 1, lop: 0.35, tip: 0.07 }],
    ],
    alive: (t, f, seed) => { f.poke *= 0.75 + 0.25 * wave(t, 0.8, seed); f.frown += 0.1 * wave(t, 0.6, seed) },
    lasts: 2.4,
  },
  determined: {
    keys: [
      [0, { shut: 0.8, nod: 0.12, press: 0.5 }],
      [0.16, { shut: 0, frown: 0.95, squint: 0.4, press: 0.9, smile: 0.4, scrunch: 0.35, nod: 0.09, crane: 0.25, chest: 0.8, tall: 0.15, ears: -0.2 }],
      [0.6, { smile: 0.6, lop: 0.3, frown: 0.7 }],
    ],
    alive: (t, f) => { f.nod += 0.1 * Math.max(0, wave(t, 1.9)) * (1 - fade(t, 0.8, 1.2)) },
    lasts: 1.9, after: { frown: 0.2, press: 0.2 }, catches: 'determined',
  },
  surprise: {
    keys: [
      [0, { shut: 0.75, tall: -0.6, nod: 0.09, press: 0.4 }],
      [0.085, { shut: 0, press: 0, wide: 1.15, lift: 1.15, pupil: -0.2, open: 0.85, pucker: 0.35, tall: 0.95, nod: -0.16, crane: -0.45, ears: -0.75, chest: 0.9, spread: 0.55, reach: 0.25 }],
      [0.6, { wide: 0.75, lift: 0.85, open: 0.5, pucker: 0.25, tall: 0.2, nod: -0.06, crane: -0.15, chest: 0.4, spread: 0.2 }],
    ],
    lasts: 1.5, after: { lift: 0.25, wide: 0.15 }, catches: 'surprise',
  },
  // Wonder: slower than surprise, and it leans in.
  awe: {
    keys: [
      [0, { shut: 0.5 }],
      [0.14, { shut: 0, wide: 0.75, lift: 0.7, open: 0.25, pupil: 0.18 }],
      [0.6, { wide: 0.6, lift: 0.75, grief: 0.3, pupil: 0.45, wet: 0.5, open: 0.48, smile: 0.35, cheek: 0.25, nod: -0.13, crane: 0.25, chest: 0.6, ears: -0.35 }],
      [2, { smile: 0.75, open: 0.4, grin: 0.6, teeth: 0.7, cheek: 0.55, squint: 0.2 }],
    ],
    alive: (t, f) => { f.x += 0.35 * wave(t, 0.23); f.y += 0.12 * wave(t, 0.31, 1); f.tall += 0.05 * wave(t, 0.5) },
    lasts: 3, after: glow, catches: 'awe',
  },
  // Uh-oh: every tooth showing, eyes darting.
  nervous: {
    keys: [
      [0, { wide: 0.7, lift: 0.4, crane: -0.3 }],
      [0.14, { grief: 0.9, wide: 0.55, lift: 0.3, pupil: -0.16, open: 0.24, grit: 1, broad: 0.8, smile: 0.12, cheek: 0.3, crane: -0.4, tall: -0.25, ears: 0.6, nod: 0.03, reach: 0.4, chest: 0.4 }],
    ],
    alive: (t, f, seed) => {
      f.quiver += 0.35
      f.turn += 0.012 * wave(t, 9, seed)
      // The eyes dart to the side and back.
      f.x += t % 1.3 > 0.85 ? 0.85 * (Math.floor(t / 1.3) % 2 ? -1 : 1) : 0
    },
    lasts: 2, after: gloom, catches: 'worry',
  },
  worry: {
    keys: [
      [0, { grief: 0.6, lift: 0.3, wide: 0.25 }],
      [0.25, { grief: 1, lift: 0.15, wide: 0.1, squint: 0.15, smile: -0.55, press: 0.3, broad: 0.2, pupil: 0.06, wet: 0.2, tip: -0.09, nod: 0.05, ears: 0.45, reach: 0.45 }],
    ],
    alive: (t, f, seed) => {
      f.quiver += 0.3 * pulse(t, 0.4)
      f.press += 0.35 * pulse(t, 0.55)
      f.x += t % 2.4 > 1.7 ? 0.55 * Math.sign(wave(seed, 1) || 1) : 0
      f.y += t % 2.4 > 1.7 ? -0.35 : 0
    },
    lasts: 2.6, after: gloom, catches: 'worry',
  },
  sad: {
    keys: [
      [0, { grief: 0.7, press: 0.35, droop: 0.15, smile: -0.35 }],
      [0.35, { grief: 1.15, droop: 0.42, smile: -0.95, press: 0.2, wet: 0.6, y: -0.6, nod: 0.17, tip: -0.09, ears: 0.9, tall: -0.18, chest: -0.6, lean: 0.2 }],
    ],
    alive: (t, f, seed) => {
      // The lip trembles, a slow sigh goes through, and they look up for a second.
      f.quiver += 0.5 * pulse(t, 0.35)
      const sigh = pulse(t + seed, 0.24)
      f.chest += 0.7 * sigh
      f.nod -= 0.06 * sigh
      if (t % 3.4 > 2.5) { f.y += 0.65; f.grief += 0.15 }
    },
    lasts: 3, after: gloom, catches: 'worry',
  },
  cry: {
    keys: [
      [0, { grief: 1, press: 0.6, scrunch: 0.3, smile: -0.7, wet: 0.7, puff: 0.2 }],
      [0.45, { press: 0, grief: 1.25, shut: 0.8, arc: -0.3, squint: 0.4, wet: 1, smile: -1.1, broad: 0.45, open: 0.42, cheek: 0.5, scrunch: 0.5, nod: 0.1, ears: 1, tall: -0.2, blush: 0.4 }],
    ],
    alive: (t, f) => {
      const sob = pulse(t, 1.6)
      f.quiver += 1
      f.chest += 0.8 * sob
      f.tall += 0.28 * sob
      f.open += 0.16 * sob
    },
    lasts: 3, after: { ...gloom, wet: 0.6 }, catches: 'worry',
  },
  // Phew: eyes shut, cheeks full, a long breath out through round lips, and then the smile.
  relief: {
    keys: [
      [0, { shut: 1, arc: -0.2, grief: 0.5, puff: 0.95, press: 0.3, chest: 1, tall: 0.35, nod: -0.05 }],
      [0.38, { puff: 0.15, press: 0, pucker: 0.95, open: 0.22, chest: -0.4, tall: -0.28, nod: 0.13, ears: 0.45, grief: 0.4 }],
      [0.95, { shut: 0, arc: 0, puff: 0, pucker: 0, open: 0, smile: 0.9, cheek: 0.65, squint: 0.4, grief: 0.25, tall: 0, nod: 0.02, tip: 0.1, ears: 0, chest: 0.1 }],
    ],
    lasts: 2.2, after: glow, catches: 'glad',
  },
  shy: {
    keys: [
      [0, { x: 0.9, y: -0.65, blush: 0.6, press: 0.5, smile: 0.35 }],
      [0.2, { blush: 1, grief: 0.4, droop: 0.2, smile: 0.7, lop: 0.4, press: 0.35, cheek: 0.6, squint: 0.2, nod: 0.18, turn: 0.2, tip: 0.13, ears: 0.45, tall: -0.12, chest: 0.3, reach: 0.4 }],
      [1.2, { x: -0.6, y: 0.45, nod: 0.13 }],
      [1.9, { x: 0.8, y: -0.5, nod: 0.17 }],
    ],
    lasts: 2.7, after: { ...glow, blush: 0.35 }, catches: 'glad',
  },
  sleepy: {
    keys: [
      [0, { droop: 0.75, grief: 0.2, y: -0.2, nod: 0.1, ears: 0.5, tall: -0.1 }],
      // The yawn.
      [0.9, { shut: 1, arc: -0.25, droop: 0, open: 1.05, pucker: 0.35, lift: 0.6, scrunch: 0.45, nod: -0.2, tall: 0.55, chest: 1, puff: 0.1 }],
      [2, { shut: 0, droop: 0.85, open: 0, pucker: 0, lift: 0.1, scrunch: 0, nod: 0.12, tall: -0.12, chest: 0, smile: 0.25, wet: 0.25 }],
    ],
    alive: (t, f) => { f.droop += 0.14 * wave(t, 0.4); f.tip += 0.04 * wave(t, 0.25) },
    lasts: 3, after: { droop: 0.3 }, catches: 'sleepy',
  },
  // Up to something.
  mischief: {
    keys: [
      [0, { x: 0.9, y: 0.05, squint: 0.35, droop: 0.2 }],
      [0.22, { quirk: 0.9, frown: 0.25, squint: 0.5, droop: 0.25, smile: 0.8, lop: 0.85, press: 0.2, cheek: 0.55, nod: 0.08, tip: 0.1, ears: 0.15, reach: 0.4 }],
      [0.95, { x: 0, smile: 0.95, open: 0.12, teeth: 1, grin: 1 }],
    ],
    alive: (t, f) => { f.lift += 0.45 * pulse(Math.max(0, t - 1), 1.9) * (1 - fade(t, 1.9, 2.1)) },
    lasts: 2.2, after: glow, catches: 'mischief',
  },
  skeptical: {
    keys: [[0, { quirk: 1, frown: 0.3, droop: 0.38, squint: 0.3, press: 0.5, smile: -0.2, lop: 0.6, tip: -0.09, crane: -0.2, nod: 0.03, x: 0.15 }]],
    lasts: 1.8, catches: 'curious',
  },
  wince: {
    keys: [
      [0, { wide: 0.5, lift: 0.3 }],
      [0.07, { wide: 0, shut: 1, arc: -0.22, grief: 0.6, frown: 0.4, squint: 0.5, cheek: 0.9, scrunch: 1, open: 0.2, grit: 1, broad: 0.7, crane: -0.4, turn: -0.22, tip: -0.13, tall: -0.45, ears: 0.95, chest: 0.6, reach: 0.4 }],
      // One eye checks.
      [0.85, { shut: 0, wink: 0.9, scrunch: 0.5, tall: -0.2, turn: -0.1 }],
    ],
    lasts: 1.5, after: gloom, catches: 'wince',
  },
  // Delicious.
  yum: {
    keys: [
      [0, { shut: 0.4, open: 0.35, crane: 0.25 }],
      [0.2, { shut: 1, arc: 0.4, lift: 0.5, puff: 0.6, press: 0.35, open: 0, smile: 0.55, cheek: 0.6, crane: 0, ears: -0.1 }],
      [1.7, { shut: 0, arc: 0, puff: 0, press: 0, wide: 0.25, pupil: 0.25, smile: 1, poke: 0.85, cheek: 0.85, squint: 0.35, tip: 0.1 }],
      [2.4, { poke: 0 }],
    ],
    alive: (t, f) => {
      const chew = fade(t, 0.25, 0.4) * (1 - fade(t, 1.5, 1.7))
      f.puff += 0.35 * chew * wave(t, 2.1)
      f.lop += 0.6 * chew * wave(t, 1.05)
      f.nod += 0.05 * chew * wave(t, 2.1)
      f.tip += 0.07 * chew * wave(t, 1.05)
    },
    lasts: 2.8, after: glow, catches: 'glad',
  },
  // Nose up at a smell.
  yuck: {
    keys: [
      [0, { scrunch: 0.9, squint: 0.5, frown: 0.4, wide: 0.1 }],
      [0.15, { scrunch: 1.1, squint: 0.7, frown: 0.5, grief: 0.3, smile: -0.7, open: 0.28, broad: 0.35, poke: 1, crane: -0.45, turn: -0.18, ears: 0.6, reach: 0.4 }],
    ],
    lasts: 1.6, catches: 'yuck',
  },
  wink: {
    keys: [
      [0, { lift: 0.35, wide: 0.25 }],
      [0.09, { wide: 0, wink: 1, arc: 0.4, quirk: 0.7, smile: 0.9, lop: 0.55, open: 0.25, grin: 1, teeth: 1, cheek: 0.75, tip: 0.13, nod: -0.03 }],
      [0.62, { wink: 0, squint: 0.35, arc: 0 }],
    ],
    lasts: 1.2, after: glow,
  },
} satisfies Record<string, Score>

export type Feeling = keyof typeof SCORES
export const FEELINGS = Object.keys(SCORES) as Feeling[]
/** The scores by name, for looking one up with any feeling. */
export const scoreOf = (name: Feeling): Score => SCORES[name]
export const caught = (name: Feeling) => scoreOf(name).catches as Feeling | undefined

/** The nine expressions every other place uses, as feelings: a scene that still asks for one of those gets this. */
export const FROM_EXPRESSION: Record<Exclude<Expression, 'neutral'>, Feeling> = {
  curious: 'curious', focused: 'focus', worried: 'worry', wince: 'wince', surprised: 'surprise', relieved: 'relief', delighted: 'delight', wink: 'wink',
}
/** And back, for a character who isn't living yet. */
export const TO_EXPRESSION: Record<Feeling, Expression> = {
  joy: 'delighted', glad: 'relieved', delight: 'delighted', laugh: 'delighted', love: 'relieved', proud: 'relieved', hope: 'curious', curious: 'curious',
  think: 'curious', idea: 'surprised', focus: 'focused', determined: 'focused', surprise: 'surprised', awe: 'surprised', nervous: 'worried', worry: 'worried',
  sad: 'worried', cry: 'worried', relief: 'relieved', shy: 'relieved', sleepy: 'relieved', mischief: 'wink', skeptical: 'focused', wince: 'wince', yum: 'delighted',
  yuck: 'wince', wink: 'wink',
}

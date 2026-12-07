// The Dumpling House's sounds. Each is a recorded clip (sfx/sfx.json, made by scripts/generate-sfx.mjs) with a synth
// sound behind it for tests and slow downloads. The counting notes (pieces, pin passes, pleats, steam puffs) and the
// "well done" chimes stay the kit's tuned ones and play along with the clips.
import { sounds } from '../../../../../sdk'
import { bed, clip, playClip } from '../../../../kit/clips'
import { noise, sfx as kit, tone } from '../../../../kit/sfx'

const urls = import.meta.glob<string>('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./sfx/${id}.mp3`] ?? ''

/** Where she is: each has its own ambience. */
export type DumplingPlace = 'bund' | 'town' | 'kitchen' | 'dining'
const BEDS: Record<DumplingPlace, [id: string, vol: number]> = {
  bund: ['bund-bed', 0.2], // the river at dusk, a far boat horn
  town: ['town-bed', 0.24], // the pond, wind chimes, a far bicycle bell
  kitchen: ['k-bed', 0.16], // a soft simmer and a kettle
  dining: ['d-bed', 0.18], // a calm tea house: china and chopsticks, nobody talking
}

/** A soft metal clink (the tools hanging from the hood): `hz` sets which. */
const clink = (hz: number) => () => {
  noise(0.04, 0.12, 'highpass', 3000, 5000)
  tone(hz, hz * 0.98, 0.3, 0.05, 'sine', 0.01)
}
const TOOLS: Record<string, () => void> = {
  ladle: clip(u('k-ladle'), clink(880), { vol: 0.8 }),
  spatula: clip(u('k-spatula'), clink(1320), { vol: 0.8 }),
  skimmer: clip(u('k-skimmer'), clink(1760), { vol: 0.8 }),
}
clip(u('k-lantern'), () => {}) // loads it: the lanterns below play it at their own pitch

export const dsfx = {
  /** The place's ambience, until the returned stop(). */
  bed: (place: DumplingPlace) => bed(u(BEDS[place][0]), BEDS[place][1]),

  // --- the old town ---
  /** Little feet trot over the zig-zag bridge. */
  trot: clip(u('town-trot'), () => [0, 0.2, 0.4, 0.6, 0.8, 1].forEach((d) => tone(520, 380, 0.07, 0.07, 'triangle', d)), { vol: 0.8 }),
  /** The dumpling house doors swing open (a creak and a little bell). */
  door: clip(u('town-door'), () => sounds.whoosh()),
  /** Chef Fu bursts out. */
  burst: clip(u('town-burst'), () => kit.boing(), { vol: 0.8 }),

  // --- the kitchen ---
  /** A push into the dough. */
  squish: clip(u('k-squish'), () => kit.thump(), { jitter: 0.1 }),
  /** The dough stretches a little longer. */
  stretch: clip(u('k-stretch'), () => kit.fwip(), { jitter: 0.1 }),
  /** The cleaver comes down. */
  chop: clip(u('k-chop'), () => {
    kit.thump()
    kit.crack()
  }),
  /** One pass of the rolling pin. */
  roll: clip(u('k-roll'), () => kit.fwip(), { vol: 0.8, jitter: 0.08 }),
  /** A spoonful of filling. */
  spoon: clip(u('k-spoon'), () => sounds.place(), { jitter: 0.1 }),
  /** Too much filling: it blorps out of the side. */
  blorp: clip(u('k-blorp'), () => kit.splash()),
  /** One pleat pinched (its counting note plays along). */
  fold: clip(u('k-fold'), () => {}, { vol: 0.7, jitter: 0.1 }),
  /** A new dumpling or wrapper lands on the counter (Chef Fu's quick hands, Bao Bao's six). */
  land: clip(u('k-land'), () => sounds.pop(), { jitter: 0.12 }),
  /** A dough colour bowl, picked. */
  bowl: clip(u('k-bowl'), () => sounds.pop(), { vol: 0.8, jitter: 0.08 }),
  /** A dumpling set in the bamboo basket. */
  basket: clip(u('k-basket'), () => sounds.place(), { jitter: 0.1 }),
  /** The bamboo lid closes. */
  lid: clip(u('k-lid'), () => sounds.place()),
  /** A basket stacks on the wok. */
  stack: clip(u('k-stack'), () => sounds.snap()),
  /** The stove knob clicks and the flame lights. */
  knob: clip(u('k-knob'), () => {
    sounds.pop()
    noise(0.3, 0.1, 'lowpass', 300, 900, 0.08)
  }),
  /** The baskets steaming on the wok, until the returned stop(). */
  steam: () => bed(u('k-steam'), 0.3, { fadeIn: 0.6, fadeOut: 0.5 }),
  /** A steam puff, popped (its counting note plays along). */
  puff: clip(u('k-puff'), () => noise(0.12, 0.08, 'bandpass', 1400, 600), { vol: 0.6, jitter: 0.12 }),
  /** The lid lifts with a rush of steam. */
  liftLid: clip(u('k-liftlid'), () => sounds.whoosh()),
  /** Ding ding: the door bell, someone is here. */
  doorbell: clip(u('k-doorbell'), () => sounds.sparkle()),
  /** Hou Hou tiptoes up to the basket. */
  sneak: clip(u('k-sneak'), () => [0, 0.22, 0.44, 0.66].forEach((d) => tone(300, 240, 0.06, 0.06, 'sine', d)), { vol: 0.8 }),
  /** Hou Hou, caught. */
  caught: clip(u('k-caught'), () => kit.boing(), { vol: 0.8 }),
  /** A paper lantern, poked (in the kitchen and the dining room): each lantern has its own pitch. */
  lantern: (step: number) => {
    if (!playClip(u('k-lantern'), { rate: 0.84 + step * 0.04 })) sounds.note(step)
  },
  /** One of the three tools hanging from the hood (ladle, spatula, skimmer): each its own soft metal clink. */
  tool: (id: string) => (TOOLS[id] ?? TOOLS.ladle)(),

  // --- the dining room ---
  /** A basket set down on a table. */
  serve: clip(u('d-serve'), () => kit.thump()),
  /** A tiny nibble. */
  nibble: clip(u('d-nibble'), () => kit.munch()),
  /** A sip of soup. */
  sip: clip(u('d-sip'), () => kit.fwip()),
  /** A happy chomp. */
  chomp: clip(u('d-chomp'), () => kit.chomp()),
  /** Bao Bao gobbles all six. */
  gobble: clip(u('d-gobble'), () => kit.chomp()),
  /** Tea pours into the cups. */
  pour: clip(u('d-pour'), () => noise(1.2, 0.06, 'bandpass', 900, 1600), { vol: 0.8 }),
  /** The thank-you tap on the table. */
  knock: clip(u('d-knock'), () => kit.thump(), { jitter: 0.08 }),
  /** The restaurant claps (the fanfare plays along). */
  clap: clip(u('d-clap'), () => {}, { vol: 0.7 }),
  /** The dim sum cart rolls in. */
  cart: clip(u('d-cart'), () => noise(0.9, 0.05, 'lowpass', 500, 300), { vol: 0.8 }),
  /** A dish on the cart, tapped. */
  dish: clip(u('d-dish'), () => sounds.pop(), { vol: 0.8, jitter: 0.12 }),
  /** The chef hat flies over and lands. */
  hat: clip(u('d-hat'), () => kit.fwip()),
  /** Lulu's call pops up. */
  call: clip(u('d-call'), () => sounds.pop(), { vol: 0.8 }),
}

// The sea house's sounds. Its own recorded clips are listed in sfx/sfx.json (ElevenLabs); until one is made, a clip
// another toy already has stands in for it (or the synthesized sound). Notes and tunes stay synthesized, in tune.
import soap from '../../../canada/sfx/bath-soap.mp3'
import squeak from '../../../canada/sfx/bath-squeak.mp3'
import brush from '../../../canada/sfx/bath-paint.mp3'
import clack from '../../../canada/sfx/hub-move-clack.mp3'
import rain from '../../../canada/sfx/bath-rain.mp3'
import sprinkle from '../../../china/activities/hotpot/sfx/sprinkle.mp3'
import seedling from '../nan-trip/sfx/rice-seedling.mp3'
import pluck from '../nan-trip/sfx/rice-pluck.mp3'
import shroom from '../nan-trip/sfx/shroom-pop.mp3'
import bunny from '../boat-trip/sfx/hill-bunny.mp3'
import latch from '../../trip/sfx/house-latch.mp3'
import plopIn from '../../../peru/activities/river/sfx/plop.mp3'
import nibble from '../../../peru/activities/river/sfx/nibble.mp3'
import catchFish from '../../../egypt/activities/nile/sfx/nile-catch.mp3'
import leap from '../../../canada/sfx/salmon-leap.mp3'
import duck from '../../../canada/sfx/bath-duck.mp3'
import puffUp from '../../../australia/activities/reef/sfx/puff.mp3'
import whirr from '../../../canada/sfx/hub-move-spin.mp3'
import sputter from '../mall-trip/sfx/boxing-bonk.mp3'
import blow from '../../../canada/sfx/whales-blow.mp3'
import breach from '../../../canada/sfx/whales-breach.mp3'
import bigSplash from '../../../canada/sfx/whales-splash.mp3'
import whaleSong from '../../../canada/sfx/whales-song.mp3'
import snip from '../boat-trip/sfx/bay-crab.mp3'
import hoof from '../samet-trip/sfx/speedboat-hoof.mp3'
import toot from '../boat-trip/sfx/bay-toot.mp3'
import pour from '../boat-trip/sfx/cafe-pour.mp3'
import slurp from '../boat-trip/sfx/cafe-slurp.mp3'
import gecko from '../boat-trip/sfx/chang-gecko.mp3'
import creak from '../samet-trip/sfx/sunset-creak.mp3'
import whoop from '../mall-trip/sfx/boxing-whoop.mp3'
import { bed, clip, held, playClip } from '../../../../kit/clips'
import { noise, tone } from '../../../../kit/sfx'
import { sametClip } from '../samet-trip/sfx'
import { beachBed, sametSfx } from '../samet-trip/sfx/common'
import { houseClip } from './sfx'

/** Its own clip if it's been made, else the stand-in. */
const own = (id: string, standIn = '') => houseClip(id) || standIn
/** How long `pfft` is quiet before it sputters (the stand-in has a pause first): ask for it this much early. */
export const PFFT_LEAD = houseClip('fish-pfft') ? 0 : 0.5
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093]
const hiss = (vol = 0.05) => noise(0.12, vol, 'bandpass', 900, 1400)

export const sfx = {
  ...sametSfx,
  hammer: clip(own('sea-hammer', clack), () => {
    tone(420, 180, 0.08, 0.16, 'triangle')
    noise(0.05, 0.2, 'bandpass', 2200, 1500)
  }),
  plank: clip(own('sea-plank', sametClip('island-step-wood')), () => tone(190, 110, 0.16, 0.18, 'triangle')),
  roll: held(own('sea-roller', brush), (_v: number) => hiss(0.04), (v: number) => ({ rate: 0.9 + v * 0.3, vol: 0.35 + v * 0.35 })),
  scrub: held(own('sea-scrub', soap), (_v: number) => hiss(0.05), (v: number) => ({ rate: 0.9 + v * 0.3, vol: 0.4 + v * 0.3 })),
  squeak: clip(squeak, () => tone(1200, 1900, 0.14, 0.07), { vol: 0.6 }),
  shingle: clip(own('sea-shingle', clack), () => tone(1300, 1290, 0.3, 0.07)),
  roof: clip(own('sea-roof', sametClip('samet-whoosh')), sametSfx.whoosh, { vol: 0.7 }),
  fridge: clip(own('sea-fridge', latch), () => tone(220, 160, 0.12, 0.12, 'triangle')),
  pour: held(own('sea-coffee', pour), () => hiss(0.05), () => ({ vol: 0.7 })),
  slurp: clip(slurp, sametSfx.munch, { vol: 0.8 }),
  zoom: clip(own('sea-zoom', whoop), sametSfx.whoosh, { vol: 0.7 }),
  cannonball: () => {
    if (playClip(own('sea-cannonball', sametClip('snorkel-jump')), { vol: 1.1 })) playClip(sametClip('samet-splash'), { rate: 0.7, vol: 0.8, delay: 0.06 })
    else sametSfx.splash()
  },
  board: clip(own('sea-board', sametClip('samet-boing')), sametSfx.boing, { vol: 0.7 }),
  shower: held(own('sea-shower', rain), () => hiss(0.03), () => ({ vol: 0.5 })),
  box: clip(own('sea-box', sametClip('samet-pop')), sametSfx.pop, { vol: 0.8 }),
  gecko: clip(gecko, sametSfx.tukkae, { vol: 0.6 }),
  creak: clip(creak, () => tone(300, 340, 0.4, 0.04, 'sawtooth'), { vol: 0.5 }),
  boat: clip(toot, sametSfx.toot, { vol: 0.7 }),
  under: clip(sametClip('snorkel-bubbles'), () => [0, 0.1, 0.22].forEach((d) => tone(500, 900, 0.09, 0.05, 'sine', d)), { vol: 0.7 }),
  paddle: clip(sametClip('island-paddle'), () => noise(0.2, 0.05, 'lowpass', 900, 400), { vol: 0.5 }),
  // ---- the garden
  seed: clip(own('garden-seed', sprinkle), () => tone(700, 420, 0.08, 0.1, 'triangle'), { vol: 0.6, jitter: 0.1 }),
  water: held(own('garden-water', rain), () => hiss(0.04), () => ({ vol: 0.55 })),
  sprout: clip(own('garden-sprout', seedling), () => tone(420, 900, 0.14, 0.08, 'triangle'), { vol: 0.7, jitter: 0.1 }),
  bloom: clip(own('garden-bloom', shroom), () => tone(600, 1300, 0.18, 0.08, 'sine'), { vol: 0.75, jitter: 0.08 }),
  pluck: clip(own('garden-pluck', pluck), () => tone(260, 760, 0.12, 0.14, 'triangle'), { vol: 0.9, jitter: 0.08 }),
  bunny: clip(own('garden-bunny', bunny), () => tone(1300, 1800, 0.12, 0.05), { vol: 0.6 }),
  rainbow: clip(own('garden-rainbow'), () => SCALE.slice(0, 8).forEach((n, i) => tone(n, n, 0.5, 0.05, 'sine', i * 0.07)), { vol: 0.8 }),
  shell: clip(sametClip('snorkel-clam'), () => tone(900, 1500, 0.2, 0.07), { vol: 0.7 }),
  // ---- fishing
  cast: clip(own('fish-cast', sametClip('samet-whoosh')), sametSfx.whoosh, { vol: 0.5 }),
  plop: clip(own('fish-plop', plopIn), () => tone(420, 160, 0.12, 0.14), { vol: 0.8, jitter: 0.08 }),
  nibble: clip(own('fish-nibble', nibble), () => tone(700, 500, 0.07, 0.1), { vol: 0.9, jitter: 0.1 }),
  gulp: clip(own('fish-gulp', sametClip('samet-pop')), () => tone(300, 90, 0.2, 0.2), { vol: 0.9 }),
  /** The line running through the rod: higher, the harder it pulls (0..1). */
  reel: held(own('fish-reel', whirr), (_v: number) => tone(900, 880, 0.03, 0.03, 'square'), (v: number) => ({ rate: 0.9 + v * 0.35, vol: houseClip('fish-reel') ? 0.4 : 0.25 })),
  thrash: clip(own('fish-thrash', sametClip('samet-splash')), sametSfx.splash, { vol: 0.5, jitter: 0.15 }),
  leap: clip(leap, sametSfx.splash, { vol: 0.7, jitter: 0.06 }),
  landed: clip(own('fish-landed', catchFish), sametSfx.splash, { vol: 0.9 }),
  honk: clip(duck, () => tone(420, 360, 0.16, 0.12, 'sawtooth'), { vol: 0.8 }),
  puffUp: clip(own('fish-puff', puffUp), () => tone(200, 620, 0.5, 0.12, 'triangle'), { vol: 0.8 }),
  pfft: clip(own('fish-pfft', sputter), () => noise(0.9, 0.16, 'bandpass', 1900, 300, PFFT_LEAD), { vol: 0.8 }),
  sand: clip(own('fish-sand', sprinkle), () => noise(0.4, 0.06, 'highpass', 4000, 3000), { vol: 0.8 }),
  snip: clip(own('fish-snip', snip), () => tone(1600, 1200, 0.05, 0.1, 'square'), { vol: 0.8, jitter: 0.1 }),
  hoof: clip(hoof, () => tone(500, 300, 0.06, 0.12, 'triangle'), { vol: 0.7, jitter: 0.1 }),
  flap: clip(sametClip('samet-fwip'), sametSfx.fwip, { vol: 0.7, jitter: 0.1 }),
  /** The big one: its song from down below, a heave on the line, its leap, its splash, a squirt. */
  deep: clip(own('fish-deep', whaleSong), () => tone(90, 70, 1.4, 0.16), { vol: 0.8 }),
  heave: clip(own('fish-heave', creak), () => tone(180, 260, 0.25, 0.1, 'sawtooth'), { vol: 0.8, jitter: 0.1 }),
  breach: clip(own('fish-breach', breach), sametSfx.whoosh, { vol: 1 }),
  mega: clip(own('fish-mega', bigSplash), sametSfx.splash, { vol: 1.1 }),
  squirt: clip(own('fish-squirt', blow), sametSfx.splash, { vol: 0.9 }),
  firework: () => {
    if (playClip(houseClip('sea-firework'), { rate: 0.9 + Math.random() * 0.25, vol: 0.8 })) return
    tone(500, 1700, 0.45, 0.03, 'sine')
    noise(0.5, 0.12, 'lowpass', 1400, 200, 0.45)
    ;[0, 0.06, 0.13, 0.2].forEach((d, i) => tone(SCALE[5 + i], SCALE[5 + i], 0.3, 0.04, 'sine', 0.5 + d))
  },
  /** A note up the scale (each plank, each bulb, each treasure plays the next). */
  note: (k: number) => tone(SCALE[k % SCALE.length], SCALE[k % SCALE.length], 0.35, 0.09, 'triangle'),
  tada: () => [0, 2, 4, 7].forEach((n, i) => tone(SCALE[n], SCALE[n], 0.4, 0.07, 'triangle', i * 0.09)),
  snore: () => {
    tone(140, 100, 0.7, 0.06, 'sawtooth')
    tone(900, 1300, 0.3, 0.03, 'sine', 0.9)
  },
}

/** The lagoon under the house, until stop(). */
export const lagoonBed = () => {
  const url = houseClip('sea-lagoon')
  return url ? bed(url, 0.3) : beachBed(0.22)
}

/** One beat of the radio's tune (the world calls it 4 times a second while the radio is on): a bouncy little loop with
 *  a bass, a clap and a melody she can dance to. */
const TUNE = [0, 2, 4, 2, 5, 4, 2, -1, 0, 2, 4, 5, 7, 5, 4, -1, 4, 5, 7, 5, 4, 2, 0, -1, 2, 4, 2, 1, 0, -1, 0, -1]
const BASS = [131, 131, 175, 175, 196, 196, 131, 196]
export function radioBeat(i: number) {
  const n = TUNE[i % TUNE.length]
  if (n >= 0) tone(SCALE[n], SCALE[n], 0.2, 0.05, 'triangle')
  if (i % 2 === 0) tone(BASS[(i >> 2) % BASS.length], BASS[(i >> 2) % BASS.length] * 0.98, 0.16, 0.08, 'sine')
  if (i % 4 === 2) noise(0.05, 0.09, 'highpass', 2600, 3200)
}

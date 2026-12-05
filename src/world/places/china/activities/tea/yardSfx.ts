// The farmyard's sounds (the toss, the wok, the hiding). Each is a recorded clip (sfx/sfx.json, ids toss-*, wok-*,
// hide-*, made by scripts/generate-sfx.mjs) with a synth sound behind it for tests and slow downloads.
import { sounds } from '../../../../../sdk'
import { bed, clip, held } from '../../../../kit/clips'
import { noise, sfx as kit, tone } from '../../../../kit/sfx'

const urls = import.meta.glob<string>('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./sfx/${id}.mp3`] ?? ''

export const ysfx = {
  /** The farmyard all round her, until the returned stop(). */
  bed: () => bed(u('toss-bed'), 0.2),
  /** The fire under the wok, until the returned stop(). */
  fire: () => bed(u('wok-fire'), 0.22),
  /** Po Po tips the basket out onto the tray. */
  tip: clip(u('toss-tip'), () => noise(0.6, 0.08, 'bandpass', 2400, 1200)),
  /** The tray is flicked up. */
  whoosh: clip(u('toss-whoosh'), () => sounds.whoosh()),
  /** The leaves land back on the tray. */
  land: clip(u('toss-land'), () => noise(0.3, 0.07, 'highpass', 3000, 4200)),
  /** Bao Bao's sneeze blows the leaves into the air. */
  gust: clip(u('toss-gust'), () => noise(0.6, 0.12, 'bandpass', 900, 2600)),
  /** A drifting leaf is caught on the tray. */
  caught: clip(u('toss-catch'), () => tone(900, 1100, 0.05, 0.05, 'sine'), { jitter: 0.12 }),
  /** A leaf that missed hops back onto the tray; a leaf flung from the wok hops back in. */
  hop: clip(u('toss-hop'), () => kit.boing(), { jitter: 0.1 }),
  cluck: clip(u('toss-cluck'), () => [0, 0.12, 0.24].forEach((d) => tone(520, 420, 0.06, 0.1, 'square', d))),
  meow: clip(u('toss-meow'), () => tone(700, 1000, 0.3, 0.1, 'triangle')),
  /** Leaves swirled in the hot wok: called on every move of her finger, faster = higher. Fades when she stops. */
  sizzle: held(
    u('wok-sizzle'),
    (_speed: number) => noise(0.12, 0.04, 'highpass', 4200, 5200),
    (speed: number) => ({ rate: 0.9 + Math.min(1, speed) * 0.35, vol: 0.35 + Math.min(1, speed) * 0.5 }),
    { linger: 0.25, fade: 0.3 },
  ),
  /** A leaf drops back onto the hot iron. */
  tss: clip(u('wok-hop'), () => noise(0.08, 0.06, 'highpass', 5000, 6000), { jitter: 0.1 }),
  /** The leaves are pressed flat. */
  press: clip(u('wok-press'), () => noise(1.1, 0.1, 'highpass', 2600, 6000)),
  /** Po Po shakes her hot paw. */
  flap: clip(u('wok-ouch'), () => [0, 0.1, 0.2, 0.3].forEach((d) => noise(0.05, 0.08, 'bandpass', 1200, 800, d))),
  /** The cloth drops over the basket. */
  cloth: clip(u('hide-cloth'), () => noise(0.3, 0.1, 'lowpass', 900, 300)),
  /** Po Po curls up on the wok. */
  curl: clip(u('hide-curl'), () => tone(220, 160, 0.2, 0.14, 'triangle')),
  /** Bao Bao dives into the bush. */
  dive: clip(u('hide-dive'), () => noise(0.4, 0.12, 'bandpass', 1800, 700)),
  /** Nai Nai's footsteps: called while she walks. */
  steps: held(u('hide-steps'), () => noise(0.06, 0.08, 'lowpass', 700, 300), () => ({ vol: 0.6 }), { linger: 0.5, fade: 0.4 }),
  /** Something hidden wobbles. */
  wobble: clip(u('hide-wobble'), () => noise(0.3, 0.08, 'bandpass', 2400, 1200)),
  /** Nai Nai sits down at the tea table. */
  sit: clip(u('hide-sit'), () => tone(260, 200, 0.15, 0.08, 'triangle')),
}

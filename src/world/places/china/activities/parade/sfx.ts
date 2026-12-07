// The Dragon Parade's sounds. Each is a recorded clip (sfx/sfx.json, made by scripts/generate-sfx.mjs) with a synth
// sound behind it for tests and slow downloads. The drum's rising notes stay the kit's tuned ones.
import { sounds } from '../../../../../sdk'
import { bed, clip } from '../../../../kit/clips'
import { noise, sfx as kit, tone } from '../../../../kit/sfx'

const urls = import.meta.glob<string>('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./sfx/${id}.mp3`] ?? ''

export const psfx = {
  /** New Year night in the square, until the returned stop(). */
  bed: () => bed(u('bed'), 0.22),
  /** A friend pops in under the dragon. */
  pop: () => kit.pop(),
  /** The big drum. */
  drum: clip(u('drum'), () => kit.thump()),
  /** The gong. */
  gong: clip(u('gong'), () => {
    kit.thump()
    sounds.sparkle()
  }),
  /** She takes hold of the dragon: silk and little bells. */
  cloth: clip(u('cloth'), () => sounds.pop(), { vol: 0.8 }),
  /** A firework flies up; the flag's rope runs. */
  rocket: clip(u('rocket'), () => kit.fwip()),
  /** A firework blooms. */
  boom: clip(u('boom'), () => {
    kit.crack()
    kit.thump()
    sounds.sparkle()
  }),
  /** The flag goes up its pole. */
  flag: clip(u('flag'), () => [0, 0.5, 1, 1.5].forEach((d) => noise(0.14, 0.08, 'bandpass', 1200, 4000, d, 2))),
  /** The red envelope opens. */
  envelope: clip(u('envelope'), () => sounds.pop()),
  /** A paper lantern swings. */
  lantern: clip(u('lantern'), () => noise(0.3, 0.07, 'bandpass', 1800, 900)),
  /** A stone lamp flickers. */
  lamp: clip(u('lamp'), () => tone(1100, 1040, 0.3, 0.1, 'sine')),
  /** A blossom tree shakes. */
  blossom: clip(u('blossom'), () => noise(0.35, 0.08, 'highpass', 2600, 3600)),
  /** The moon twinkles. */
  twinkle: () => sounds.sparkle(),
}

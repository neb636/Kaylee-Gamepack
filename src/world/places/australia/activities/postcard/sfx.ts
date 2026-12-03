// The beach's sounds. Each is a recorded clip (sfx/sfx.json, made by scripts/generate-sfx.mjs) with a synth sound
// behind it for tests and slow downloads. The sun's twinkle and the cloud's puff stay synthesized.
import { sounds } from '../../../../../sdk'
import { bed, clip } from '../../../../kit/clips'
import { noise, sfx as kit, tone } from '../../../../kit/sfx'

const urls = import.meta.glob<string>('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./sfx/${id}.mp3`] ?? ''

export const bsfx = {
  /** Small waves, a breeze and far gulls, until the returned stop(). */
  bed: () => bed(u('bed'), 0.22),
  /** The sun twinkles. */
  twinkle: () => sounds.sparkle(),
  /** A cloud squashed by a finger. */
  puff: () => noise(0.22, 0.07, 'lowpass', 1400, 500),
  /** The umbrella or the flag flaps. */
  flap: clip(u('flap'), () => [0, 0.09].forEach((d) => noise(0.1, 0.09, 'bandpass', 900, 2600, d, 1.4))),
  /** A shell or the starfish hops in the sand. */
  boop: clip(u('shell'), () => kit.pop()),
  /** A gull's call. */
  gull: clip(u('gull'), () => [0, 0.2].forEach((d) => tone(1300, 900, 0.16, 0.07, 'triangle', d, { vibrato: 30, rate: 22 }))),
}

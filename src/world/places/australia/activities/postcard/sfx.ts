// The beach's sounds. Synthesized for now (the kit's tones and noise); recorded ElevenLabs clips go in behind the same
// names later, the way the outback's and the reef's are wired (activities/outback/sfx.ts).
import { sounds } from '../../../../../sdk'
import { noise, sfx as kit, tone } from '../../../../kit/sfx'

export const bsfx = {
  /** The sun twinkles. */
  twinkle: () => sounds.sparkle(),
  /** A cloud squashed by a finger. */
  puff: () => noise(0.22, 0.07, 'lowpass', 1400, 500),
  /** The umbrella or the flag flaps. */
  flap: () => [0, 0.09].forEach((d) => noise(0.1, 0.09, 'bandpass', 900, 2600, d, 1.4)),
  /** A shell or the starfish hops in the sand. */
  boop: () => kit.pop(),
  /** A gull's call. */
  gull: () => [0, 0.2].forEach((d) => tone(1300, 900, 0.16, 0.07, 'triangle', d, { vibrato: 30, rate: 22 })),
  /** A little wave washes in. */
  wash: () => noise(0.7, 0.07, 'lowpass', 2200, 600, 0, 0.6),
}

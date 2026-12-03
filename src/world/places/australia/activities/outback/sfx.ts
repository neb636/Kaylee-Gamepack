// The Red Outback's sounds. Each is a recorded clip (sfx/sfx.json, made by scripts/generate-sfx.mjs) with a synth
// sound behind it for tests and slow downloads. The hop's boing and the counting notes stay synthesized.
import { sounds } from '../../../../../sdk'
import { bed, clip } from '../../../../kit/clips'
import { noise, sfx as kit, tone } from '../../../../kit/sfx'

const urls = import.meta.glob<string>('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./sfx/${id}.mp3`] ?? ''

export const osfx = {
  /** A dry breeze, cicadas and far-off birds, until the returned stop(). */
  bed: () => bed(u('bed'), 0.22),
  /** Pip lands in the dust. */
  thump: clip(u('thump'), () => kit.thump()),
  splash: clip(u('splash'), () => kit.splash()),
  galah: clip(u('galah'), () => [0, 0.16].forEach((d) => tone(1500, 2300, 0.12, 0.09, 'sawtooth', d))),
  /** The lizard's quick feet. */
  skitter: clip(u('skitter'), () => [0, 0.06, 0.12, 0.18, 0.24].forEach((d) => noise(0.04, 0.16, 'highpass', 2600, 4200, d))),
  /** Gum leaves, spinifex. */
  rustle: clip(u('rustle'), () => noise(0.3, 0.1, 'bandpass', 2400, 5200, 0, 1.2)),
  /** A knock on the termite mound or a rock. */
  tok: clip(u('tok'), () => tone(210, 120, 0.1, 0.16, 'triangle')),
  /** A cloud squashed by a finger. */
  puff: () => noise(0.22, 0.07, 'lowpass', 1400, 500),
  /** The sun twinkles. */
  twinkle: () => sounds.sparkle(),
  /** A flower bobs. */
  boop: () => kit.pop(),
}

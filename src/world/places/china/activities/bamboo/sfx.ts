// The Bamboo Forest's sounds. Each is a recorded clip (sfx/sfx.json, made by scripts/generate-sfx.mjs) with a synth
// sound behind it for tests and slow downloads. The counting notes and the "well done" chime stay the kit's tuned ones.
import { sounds } from '../../../../../sdk'
import { bed, clip } from '../../../../kit/clips'
import { noise, sfx as kit, tone } from '../../../../kit/sfx'

const urls = import.meta.glob<string>('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./sfx/${id}.mp3`] ?? ''

export const bsfx = {
  /** A breeze in the leaves, the stream and far-off birds, until the returned stop(). */
  bed: () => bed(u('bed'), 0.22),
  /** A shoot pops up one more piece. */
  grow: clip(u('grow'), () => kit.pop()),
  /** One bite of bamboo. */
  munch: clip(u('munch'), () => noise(0.11, 0.35, 'bandpass', 900 + Math.random() * 500, 900, 0, 1.2), { jitter: 0.1 }),
  /** The tall bamboo bends under Bao Bao. */
  creak: clip(u('creak'), () => kit.boing()),
  /** She lands in the leaves. */
  flump: clip(u('flump'), () => kit.thump()),
  /** A knock on the tall bamboo at the edge of the screen. */
  knock: clip(u('knock'), () => [0, 0.16].forEach((d) => tone(420, 300, 0.09, 0.16, 'triangle', d))),
  /** Bushes, grass. */
  rustle: clip(u('rustle'), () => noise(0.3, 0.1, 'bandpass', 2400, 5200, 0, 1.2)),
  /** A knock on a rock. */
  tok: clip(u('tok'), () => tone(210, 120, 0.1, 0.16, 'triangle')),
  splash: clip(u('splash'), () => kit.splash()),
  ribbit: clip(u('ribbit'), () => [0, 0.14].forEach((d) => tone(180, 320, 0.11, 0.14, 'square', d))),
  flutter: clip(u('flutter'), () => [0, 0.07, 0.14].forEach((d) => noise(0.05, 0.08, 'highpass', 3000, 4000, d))),
  /** A cloud squashed by a finger. */
  puff: () => noise(0.22, 0.07, 'lowpass', 1400, 500),
  /** The sun twinkles. */
  twinkle: () => sounds.sparkle(),
  /** A flower bobs. */
  boop: () => kit.pop(),
}

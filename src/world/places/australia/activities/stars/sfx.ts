// Starry Night's sounds. Each is a recorded clip (sfx/sfx.json, made by scripts/generate-sfx.mjs) with a synth sound
// behind it for tests and slow downloads. The counting notes for the stars stay synthesized (they are a tune).
import { sounds } from '../../../../../sdk'
import { bed, clip } from '../../../../kit/clips'
import { noise, tone } from '../../../../kit/sfx'

const urls = import.meta.glob<string>('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./sfx/${id}.mp3`] ?? ''

export const nsfx = {
  /** Crickets and a cool breeze, until the returned stop(). */
  bed: () => bed(u('bed'), 0.2),
  /** Kooky's kookaburra laugh. */
  laugh: clip(u('laugh'), () => [0, 0.12, 0.24, 0.38, 0.52].forEach((d, i) => tone(700 + i * 90, 900 + i * 60, 0.1, 0.08, 'triangle', d))),
  /** A shooting star she poked. */
  whoosh: clip(u('whoosh'), () => noise(0.5, 0.06, 'bandpass', 5200, 1800)),
  /** The moon glints. */
  moon: clip(u('moon'), () => sounds.sparkle()),
  /** Spinifex, a bush, the gum tree. */
  rustle: clip(u('rustle'), () => noise(0.3, 0.1, 'bandpass', 2400, 5200, 0, 1.2)),
  /** A knock on Uluru. */
  tok: clip(u('tok'), () => tone(180, 110, 0.12, 0.16, 'triangle')),
}

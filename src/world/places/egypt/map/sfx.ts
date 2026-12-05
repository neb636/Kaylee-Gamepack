// The map's sounds: one for each part's little surprise. Each is a recorded clip (sfx/sfx.json, made by
// scripts/generate-sfx.mjs) with a synth sound behind it for tests and slow downloads.
import { clip } from '../../../kit/clips'
import { noise, sfx as kit, tone } from '../../../kit/sfx'

const urls = import.meta.glob<string>('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./sfx/${id}.mp3`] ?? ''

export const msfx = {
  /** The sun glints on the tallest pyramid. */
  glint: clip(u('glint'), () => [0, 0.09, 0.18].forEach((d, i) => tone(1320 + i * 440, 1760 + i * 440, 0.22, 0.07, 'sine', d))),
  /** A fish jumps in the Nile. */
  fish: clip(u('fish'), () => kit.splash()),
  /** A fennec fox pops out of the sand. */
  fox: clip(u('fox'), () => noise(0.3, 0.1, 'bandpass', 1800, 4200, 0, 1.2)),
  /** A wave rolls up the Red Sea. */
  wave: clip(u('wave'), () => noise(1.2, 0.08, 'lowpass', 900, 400)),
}

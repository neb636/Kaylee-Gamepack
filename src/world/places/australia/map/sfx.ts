// The map's sounds: one for each region's little surprise. Each is a recorded clip (sfx/sfx.json, made by
// scripts/generate-sfx.mjs) with a synth sound behind it for tests and slow downloads.
import { clip } from '../../../kit/clips'
import { noise, sfx as kit, tone } from '../../../kit/sfx'

const urls = import.meta.glob<string>('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./sfx/${id}.mp3`] ?? ''

export const msfx = {
  /** A kangaroo hops across the red centre. */
  hop: clip(u('hop'), () => [0, 0.3, 0.6].forEach((d) => tone(260, 420, 0.14, 0.12, 'triangle', d))),
  /** A koala peeks out of the gum trees. */
  peek: clip(u('peek'), () => noise(0.3, 0.1, 'bandpass', 2400, 5200, 0, 1.2)),
  /** A splash in the billabong. */
  plop: clip(u('plop'), () => kit.splash()),
  /** A fish jumps on the reef. */
  fish: clip(u('fish'), () => kit.splash()),
  /** A wave rolls in. */
  wave: clip(u('wave'), () => noise(1.2, 0.08, 'lowpass', 900, 400)),
}

// The map's sounds: one for each part's little surprise. Each is a recorded clip (sfx/sfx.json, made by
// scripts/generate-sfx.mjs) with a synth sound behind it for tests and slow downloads.
import { clip } from '../../../kit/clips'
import { noise, sfx as kit, tone } from '../../../kit/sfx'

const urls = import.meta.glob<string>('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./sfx/${id}.mp3`] ?? ''

export const msfx = {
  /** A marmot pops out of the snow in the Alps and whistles. */
  marmot: clip(u('marmot'), () => tone(1700, 2300, 0.22, 0.08, 'sine')),
  /** A volcano puffs. */
  puff: clip(u('puff'), () => noise(0.7, 0.12, 'lowpass', 600, 180)),
  /** Pigeons flutter up over Venice. */
  pigeons: clip(u('pigeons'), () => [0, 0.08, 0.16, 0.24].forEach((d) => noise(0.07, 0.08, 'bandpass', 1400, 900, d, 1.4))),
  /** The sun glints on the Colosseum. */
  glint: clip(u('glint'), () => [0, 0.09, 0.18].forEach((d, i) => tone(1320 + i * 440, 1760 + i * 440, 0.22, 0.07, 'sine', d))),
  /** Olives drop off a tree. */
  olives: clip(u('olives'), () => [0, 0.16, 0.3].forEach((d) => tone(520, 300, 0.08, 0.1, 'sine', d))),
  /** Flowers pop up in the grass. */
  flowers: clip(u('flowers'), () => kit.pop()),
  /** A wave rolls in. */
  wave: clip(u('wave'), () => noise(1.2, 0.08, 'lowpass', 900, 400)),
  /** The boot kicks a ball. */
  kick: clip(u('kick'), () => kit.boing()),
}

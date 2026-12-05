// The map's sounds: one for each world's little surprise. Each is a recorded clip (sfx/sfx.json, made by
// scripts/generate-sfx.mjs) with a synth sound behind it for tests and slow downloads.
import { clip } from '../../../kit/clips'
import { noise, sfx as kit, tone } from '../../../kit/sfx'

const urls = import.meta.glob<string>('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./sfx/${id}.mp3`] ?? ''

export const msfx = {
  /** The camels trot a few steps across the sand. */
  camel: clip(u('camel'), () => [0, 0.16, 0.32, 0.48].forEach((d) => tone(180, 140, 0.1, 0.1, 'triangle', d))),
  /** The panda munches her bamboo. */
  panda: clip(u('panda'), () => [0, 0.22].forEach((d) => noise(0.12, 0.12, 'bandpass', 1800, 900, d, 1.4))),
  /** A sheep hops on the grasslands. */
  sheep: clip(u('sheep'), () => tone(420, 360, 0.32, 0.1, 'sawtooth')),
  /** The Great Wall's towers light up one after another. */
  wall: clip(u('wall'), () => [0, 0.18, 0.36].forEach((d, i) => tone(660 + i * 110, 660 + i * 110, 0.3, 0.1, 'sine', d))),
  /** A flurry of snow. */
  snow: clip(u('snow'), () => noise(0.9, 0.06, 'highpass', 3600, 6200)),
  /** A little firework over the fields. */
  firework: clip(u('firework'), () => {
    tone(500, 1300, 0.35, 0.07, 'sine')
    noise(0.5, 0.08, 'bandpass', 3200, 5200, 0.36, 1.2)
  }),
  /** The dragon leaps out of the sea and back in. */
  dragon: clip(u('dragon'), () => kit.splash()),
}

// The reef's sounds. Each is a recorded clip (sfx/sfx.json, made by scripts/generate-sfx.mjs) with a synth sound
// behind it for tests and slow downloads. The "found it" chime stays the kit's tuned one.
import { sounds } from '../../../../../sdk'
import { bed, clip } from '../../../../kit/clips'
import { noise, tone } from '../../../../kit/sfx'
import type { CritterId } from './layout'

const urls = import.meta.glob<string>('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./sfx/${id}.mp3`] ?? ''
const bloops = (n: number) => {
  for (let i = 0; i < n; i++) {
    const f = 260 + Math.random() * 300
    tone(f, f * 1.8, 0.08, 0.07, 'sine', i * 0.08)
  }
}
const swish = clip(u('swish'), () => noise(0.25, 0.08, 'bandpass', 700, 1200))

export const rsfx = {
  /** The sea all round her, until the returned stop(). */
  bed: () => bed(u('bed'), 0.3),
  /** She pokes the water. */
  bubbles: clip(u('bubbles'), () => bloops(3), { vol: 0.7, jitter: 0.1 }),
  /** Each friend's own hello when she pokes them. */
  hello: {
    turtle: swish,
    clownfish: swish,
    puffer: clip(u('puff'), () => tone(200, 520, 0.35, 0.12, 'sine')),
    crab: clip(u('snap'), () => [0, 0.16].forEach((d) => tone(900, 700, 0.05, 0.14, 'square', d))),
    shell: clip(u('clam'), () => sounds.sparkle()),
    octopus: clip(u('squish'), () => tone(300, 180, 0.2, 0.12, 'sine', 0, { vibrato: 40, rate: 16 })),
    starfish: clip(u('shuffle'), () => noise(0.2, 0.08, 'lowpass', 900, 500)),
  } satisfies Record<CritterId, () => void>,
}

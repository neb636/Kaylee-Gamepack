// The Secret Passage's sounds. Recorded clips (ElevenLabs, sfx.json here, made by scripts/generate-sfx.mjs) with a synth
// sound as the fallback (tests, slow downloads). The scarab's rising notes stay synthesized.
import { bed, clip, held } from '../../../../../kit/clips'
import { noise, sfx, tone } from '../../../../../kit/sfx'

const files = import.meta.glob('./*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const passageClip = (id: string) => files[`./${id}.mp3`] ?? ''

const synth = {
  door: () => {
    noise(0.7, 0.1, 'lowpass', 500, 200)
    tone(110, 90, 0.6, 0.08, 'triangle')
  },
  bat: () => [0, 0.09].forEach((d) => tone(1900, 2600, 0.06, 0.05, 'sine', d)),
  pots: () => [0, 0.14, 0.3].forEach((d, i) => tone(620 - i * 60, 560 - i * 60, 0.09, 0.08, 'triangle', d)),
  torch: () => noise(0.4, 0.08, 'bandpass', 700, 1600, 0, 0.9),
  lid: () => {
    sfx.pop()
    noise(0.25, 0.06, 'lowpass', 1200, 300, 0.05)
  },
  snore: () => noise(1, 0.04, 'lowpass', 300, 500, 0, 0.8),
  coins: () => [0, 0.07, 0.16, 0.24].forEach((d, i) => tone(2400 - i * 180, 2300 - i * 180, 0.08, 0.04, 'sine', d)),
  chest: () => {
    noise(0.2, 0.05, 'lowpass', 900, 400)
    tone(300, 220, 0.12, 0.06, 'triangle', 0.25)
  },
  quack: () => tone(520, 380, 0.16, 0.07, 'sawtooth'),
}

export const psfx = {
  door: clip(passageClip('passage-door'), synth.door, { vol: 0.8 }),
  bat: clip(passageClip('passage-bat'), synth.bat, { vol: 0.7, jitter: 0.08 }),
  pots: clip(passageClip('passage-pots'), synth.pots, { vol: 0.8 }),
  torch: clip(passageClip('passage-torch'), synth.torch, { vol: 0.7 }),
  lid: clip(passageClip('passage-lid'), synth.lid, { vol: 0.8 }),
  snore: clip(passageClip('passage-snore'), synth.snore, { vol: 0.6 }),
  coins: clip(passageClip('passage-coins'), synth.coins, { vol: 0.7, jitter: 0.08 }),
  chest: clip(passageClip('passage-chest'), synth.chest, { vol: 0.75 }),
  quack: clip(passageClip('passage-quack'), synth.quack, { vol: 0.7, jitter: 0.06 }),
  /** Miu's paws while she trots: call every frame she moves. No synth version: it was silent before. */
  paws: held(passageClip('passage-paws'), () => {}, () => ({ vol: 0.45 }), { linger: 0.25, fade: 0.3 }),
  /** The tunnels' quiet ambience: returns its stop. */
  tunnels: () => bed(passageClip('passage-tunnels'), 0.3),
  /** The treasure room's torches crackling: returns its stop. */
  treasure: () => bed(passageClip('passage-treasure'), 0.3),
}

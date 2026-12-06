// Pyramid Builders' sounds: recorded clips (ElevenLabs, sfx.json here, made by scripts/generate-sfx.mjs) with the app's
// synth sound as the fallback (tests, slow downloads). The capstone's sparkle and the row notes stay synthesized.
import { bed, clip } from '../../../../../kit/clips'
import { noise, sfx, tone } from '../../../../../kit/sfx'

const files = import.meta.glob('./*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const at = (id: string) => files[`./${id}.mp3`] ?? ''

const synth = {
  /** The sled hissing over the sand. */
  sled: () => noise(0.9, 0.06, 'bandpass', 1400, 700, 0, 0.7),
  /** A clay jar: a hollow tonk. */
  jar: () => {
    tone(330, 300, 0.18, 0.12, 'triangle')
    tone(660, 600, 0.12, 0.04, 'sine', 0.02)
  },
  flap: () => noise(0.3, 0.06, 'highpass', 1800, 3200, 0, 0.8),
}

export const psfx = {
  /** Jamal walks in pulling the sled. */
  sled: clip(at('pyramid-sled'), synth.sled, { vol: 0.7 }),
  /** A stone drops into its place. */
  thump: clip(at('pyramid-thump'), sfx.thump, { vol: 0.9 }),
  jar: clip(at('pyramid-jar'), synth.jar, { vol: 0.8, jitter: 0.1 }),
  flap: clip(at('pyramid-flap'), synth.flap, { vol: 0.6 }),
  /** The building site's ambient bed (breeze, palms, far-off birds): returns its stop. */
  desert: () => bed(at('pyramid-desert'), 0.25),
}

// The light show's sounds: recorded clips (ElevenLabs, sfx.json here, made by scripts/generate-sfx.mjs) with the app's
// synth sound as the fallback (tests, slow downloads). The sparkle on each light, the friends' notes and the fanfare
// stay synthesized.
import { bed, clip } from '../../../../../kit/clips'
import { sfx } from '../../../../../kit/sfx'

const files = import.meta.glob('./*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const at = (id: string) => files[`./${id}.mp3`] ?? ''

export const showSfx = {
  /** A light switches on and shines on a pyramid. */
  light: clip(at('show-light'), sfx.fwip, { vol: 0.8 }),
  /** One pull on the flag's rope. */
  rope: clip(at('show-rope'), sfx.fwip, { vol: 0.8, jitter: 0.08 }),
  firework: clip(at('show-firework'), sfx.pop, { vol: 0.7, jitter: 0.12 }),
  /** The night at Giza (crickets, a breeze, the Nile lapping): returns its stop. */
  night: () => bed(at('show-night'), 0.22),
}

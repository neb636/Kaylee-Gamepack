// Miu's market's sounds: recorded clips (ElevenLabs, sfx.json here, made by scripts/generate-sfx.mjs) with a synth
// sound as the fallback (tests, slow downloads). The recipe's rising notes stay synthesized.
import { bed, clip, held } from '../../../../../kit/clips'
import { noise, sfx, tone } from '../../../../../kit/sfx'

const files = import.meta.glob('./*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const marketClip = (id: string) => files[`./${id}.mp3`] ?? ''

const synth = {
  plop: () => {
    tone(420, 180, 0.14, 0.14)
    noise(0.14, 0.06, 'lowpass', 1400, 500)
  },
  sprinkle: () => [0, 0.06, 0.11, 0.17, 0.24].forEach((d) => noise(0.05, 0.06, 'bandpass', 2600 + Math.random() * 1600, 2600, d, 2)),
  chime: () => [0, 0.08, 0.17].forEach((d, i) => tone(1318 * (1 + i * 0.25), 1330 * (1 + i * 0.25), 0.5, 0.04, 'sine', d)),
  clink: () => {
    tone(2093, 2100, 0.22, 0.06, 'sine')
    tone(3136, 3140, 0.16, 0.03, 'sine', 0.01)
  },
  spice: () => noise(0.3, 0.06, 'lowpass', 1800, 400, 0, 0.7),
  steps: () => [0, 0.2, 0.4, 0.6].forEach((d) => noise(0.07, 0.07, 'lowpass', 700, 300, d)),
}

/** The synth pour is a soft trickle every beat; it is called every frame until the clip loads. */
let lastTrickle = 0
const pourFallback = () => {
  const now = performance.now()
  if (now - lastTrickle < 180) return
  lastTrickle = now
  noise(0.2, 0.04, 'bandpass', 1600 + Math.random() * 600, 1200, 0, 1.4)
}

export const msfx = {
  /** Food tumbling into the bowl. */
  plop: clip(marketClip('market-plop'), synth.plop, { vol: 0.8 }),
  /** A pinch of crispy onions. */
  sprinkle: clip(marketClip('market-sprinkle'), synth.sprinkle, { vol: 0.8 }),
  /** Tea pouring while she holds the pot: call every frame. */
  pour: held(marketClip('market-pour'), pourFallback, () => ({ vol: 0.7 }), { linger: 0.12, fade: 0.2 }),
  /** Too much tea, dripping over the side. */
  drip: clip(marketClip('market-drip'), sfx.splash, { vol: 0.8 }),
  /** The glass set down, ready to serve. */
  clink: clip(marketClip('market-clink'), synth.clink, { vol: 0.7 }),
  /** A lantern swinging. */
  chime: clip(marketClip('market-chime'), synth.chime, { vol: 0.7, jitter: 0.08 }),
  /** A puff of spice from the spice stall. */
  spice: clip(marketClip('market-spice'), synth.spice, { vol: 0.7 }),
  /** A customer walking up to the counter. */
  steps: clip(marketClip('market-steps'), synth.steps, { vol: 0.6 }),
  /** The market's ambient bed: returns its stop. */
  market: () => bed(marketClip('market-bed'), 0.28),
}

// The salon's own sound effects (synthesized, like ../../../../kit/sfx.ts): the clippers' buzzy snip, a brush swish,
// a happy alpaca hum, the cold mountain wind, Abuela's snore and the camera click.
import { noise as kitNoise, tone as kitTone } from '../../../../kit/sfx'

// The shared kit's tone and noise, with this place's softer attack and its vibrato speed.
const tone = (freq: number, to: number, dur: number, vol: number, type: OscillatorType = 'sine', delay = 0, vibrato = 0) =>
  kitTone(freq, to, dur, vol, type, delay, { vibrato, rate: 6, attack: Math.min(0.08, dur / 3) })
const noise = (dur: number, vol: number, filter: BiquadFilterType, freq: number, toFreq = freq, delay = 0, q = 1) =>
  kitNoise(dur, vol, filter, freq, toFreq, delay, q, { attack: Math.min(0.15, dur / 3) })

export const fsfx = {
  /** Clippers: a short buzzy "bzzt-snip". */
  snip: () => {
    tone(140, 150, 0.09, 0.05, 'sawtooth')
    noise(0.06, 0.12, 'highpass', 3500, 5000, 0.03, 1.2)
  },
  /** Brush: a soft swish. */
  swish: () => noise(0.18, 0.06, 'bandpass', 1800, 900, 0, 0.9),
  /** A happy alpaca hum: "mmmm" with a wobble. */
  hum: () => tone(210, 240, 0.7, 0.07, 'triangle', 0, 9),
  /** A gust of cold mountain wind. */
  wind: () => {
    noise(1.8, 0.12, 'bandpass', 400, 1400, 0, 0.7)
    noise(1.4, 0.06, 'bandpass', 900, 500, 0.4, 1.5)
  },
  /** Abuela's snore; louder when she's poked. */
  snore: (loud = false) => {
    tone(90, 70, 0.9, loud ? 0.14 : 0.07, 'sawtooth')
    noise(0.9, loud ? 0.08 : 0.04, 'lowpass', 500, 250)
  },
  /** Camera shutter. */
  click: () => {
    noise(0.04, 0.3, 'highpass', 2000, 3000)
    noise(0.05, 0.25, 'highpass', 1500, 2500, 0.09)
  },
  /** A drop of color going "bloop". */
  drop: () => tone(900, 300, 0.25, 0.12, 'sine'),
  /** Baby bird peeps. */
  peep: () => [0, 0.12, 0.24].forEach((d) => tone(2200, 3000, 0.07, 0.06, 'triangle', d)),
  /** Hummingbird zip. */
  zip: () => tone(700, 2400, 0.22, 0.06, 'sine', 0, 40),
  /** Water ripple. */
  plip: () => [0, 0.14].forEach((d) => tone(700, 1300, 0.12, 0.08, 'sine', d)),
  /** Hat lands: a soft woolly "fwump". */
  fwump: () => {
    tone(300, 160, 0.14, 0.12)
    noise(0.12, 0.06, 'lowpass', 1200, 400)
  },
}

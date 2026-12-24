// The beach house's sounds: recorded ones (sfx/, ElevenLabs) with a synthesized stand-in behind each, and a few that are
// only ever synthesized (notes that climb, tiny ticks).
import { bed, clip, held, playClip } from '../../../../kit/clips'
import { noise, tone } from '../../../../kit/sfx'
import { sfx } from '../../../thailand/sfx'
import { houseClip } from './sfx'

const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568]
const jitter = () => 0.94 + Math.random() * 0.12

/** The stand-ins, and the sounds that are always notes. */
const synth = {
  ...sfx,
  /** A hoof on a wooden step. */
  step: () => {
    noise(0.05, 0.08, 'lowpass', 700 * jitter(), 260)
    tone(190 * jitter(), 120, 0.07, 0.07, 'triangle')
  },
  /** The loose step: it squeaks and tips. */
  creak: () => {
    tone(320, 560, 0.22, 0.05, 'sawtooth', 0, { vibrato: 20, rate: 14 })
    tone(480, 300, 0.18, 0.04, 'sawtooth', 0.18, { vibrato: 16, rate: 12 })
  },
  /** Up a ladder, one note a rung. */
  rung: (i: number) => tone(SCALE[Math.max(0, i) % SCALE.length], SCALE[Math.max(0, i) % SCALE.length] * 1.01, 0.18, 0.07, 'triangle'),
  /** An egg going down: gulp. */
  gulp: () => {
    tone(260, 120, 0.16, 0.16, 'sine')
    tone(180, 420, 0.14, 0.1, 'sine', 0.14)
  },
  /** The bump sliding along: a soft note that goes down with it (`k` 0 at her head .. 1 at her tail). */
  bump: (k: number) => tone(620 - 330 * k, 560 - 320 * k, 0.12, 0.06, 'sine'),
  burp: () => {
    tone(120, 84, 0.34, 0.15, 'sawtooth', 0, { vibrato: 22, rate: 24 })
    tone(700, 1250, 0.1, 0.05, 'sine', 0.36)
  },
  /** Her tongue: thlp. */
  hiss: () => noise(0.22, 0.05, 'highpass', 3600, 5200, 0, 1, { attack: 0.05 }),
  /** The roller on the wall, one bit of it. */
  roll: () => noise(0.12, 0.05, 'bandpass', 900 * jitter(), 1500, 0, 1.3, { attack: 0.03 }),
  /** A pot of paint picked: a note of its own. */
  dip: (i: number) => {
    tone(SCALE[i % SCALE.length], SCALE[i % SCALE.length], 0.24, 0.1, 'triangle')
    noise(0.12, 0.08, 'lowpass', 900, 300)
  },
  print: () => {
    noise(0.07, 0.14, 'lowpass', 1100, 300)
    tone(420, 260, 0.1, 0.1, 'sine')
  },
  /** Pouring: a run of blips that climbs as the cup fills (`k` 0..1). */
  pour: (k: number) => {
    noise(0.14, 0.06, 'bandpass', 700 + 900 * k, 900 + 1100 * k, 0, 2.4, { attack: 0.03 })
    tone(300 + 500 * k, 330 + 540 * k, 0.09, 0.03, 'sine')
  },
  froth: () => noise(0.16, 0.06, 'highpass', 2600, 3600, 0, 1, { attack: 0.04 }),
  shake: () => [0, 0.06].forEach((d) => noise(0.04, 0.09, 'highpass', 4200, 5200, d)),
  slurp: () => {
    noise(0.5, 0.12, 'bandpass', 600, 2200, 0, 3, { attack: 0.08 })
    tone(240, 620, 0.42, 0.05, 'sine')
  },
  ahh: () => tone(520, 340, 0.5, 0.06, 'triangle', 0, { attack: 0.08 }),
  hammer: () => {
    noise(0.05, 0.2, 'bandpass', 1500 * jitter(), 900, 0, 1.4)
    tone(240, 150, 0.08, 0.14, 'square')
  },
  /** The sheet of blanket sliding. */
  blanket: () => noise(0.2, 0.05, 'lowpass', 900, 600, 0, 1, { attack: 0.06 }),
  yawn: () => tone(340, 210, 0.9, 0.08, 'triangle', 0, { attack: 0.25 }),
  /** A lullaby as the sun goes down. */
  lullaby: () => [784, 659, 523, 587, 659, 523, 392].forEach((f, i) => tone(f, f, 0.85, 0.055, 'sine', i * 0.62, { attack: 0.06 })),
  morning: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.42, 0.075, 'triangle', i * 0.13)),
  squawk: () => {
    tone(420, 260, 0.2, 0.09, 'sawtooth', 0, { vibrato: 30, rate: 26 })
    tone(460, 300, 0.16, 0.07, 'sawtooth', 0.24, { vibrato: 26, rate: 26 })
  },
  /** Down the chute, up in the air: wheee! */
  whee: () => {
    tone(420, 1500, 0.5, 0.08, 'triangle', 0, { attack: 0.05 })
    noise(0.5, 0.05, 'bandpass', 500, 2200, 0, 0.9, { attack: 0.08 })
  },
  /** The manatee: a round happy squeak. */
  squeak: () => {
    tone(680 * jitter(), 1180, 0.16, 0.09, 'sine')
    tone(1100, 760, 0.2, 0.07, 'sine', 0.15)
  },
  blow: () => noise(0.42, 0.12, 'bandpass', 700, 1700, 0, 1, { attack: 0.05 }),
  rub: () => noise(0.1, 0.035, 'lowpass', 1400 * jitter(), 800, 0, 1, { attack: 0.03 }),
  /** The bar going up: a slide whistle (`k` 0..1). */
  lift: (k: number) => tone(280 + 520 * k, 300 + 560 * k, 0.1, 0.05, 'triangle'),
  grunt: () => tone(210, 160, 0.2, 0.09, 'sawtooth', 0, { vibrato: 10, rate: 30 }),
  quack: () => tone(720 * jitter(), 430, 0.14, 0.07, 'sawtooth', 0, { vibrato: 20, rate: 30 }),
  bubble: () => tone(620 * jitter(), 1500, 0.08, 0.09, 'sine'),
  /** The wind chime: a handful of shells. */
  chime: () => [0, 2, 4, 6, 5, 3].forEach((n, i) => tone(SCALE[n] * 2, SCALE[n] * 2, 0.6, 0.035, 'sine', i * 0.09 + Math.random() * 0.03)),
  /** The sea inside the shell. */
  ocean: () => noise(1.6, 0.08, 'lowpass', 500, 1500, 0, 1, { attack: 0.7 }),
}

const plop = clip(houseClip('dip'), () => noise(0.12, 0.08, 'lowpass', 900, 300), { vol: 0.7 })

export const houseSfx = {
  ...synth,
  gulp: clip(houseClip('gulp'), synth.gulp, { vol: 0.9 }),
  burp: clip(houseClip('burp'), synth.burp, { vol: 0.8 }),
  hiss: clip(houseClip('tongue'), synth.hiss, { vol: 0.5 }),
  slither: clip(houseClip('slither'), synth.fwip, { vol: 0.7 }),
  roll: held(houseClip('roller'), synth.roll, () => ({ vol: 0.6 })),
  /** The plop, and the pot's own note over it. */
  dip: (i: number) => {
    plop()
    tone(SCALE[i % SCALE.length], SCALE[i % SCALE.length], 0.24, 0.07, 'triangle')
  },
  print: clip(houseClip('handprint'), synth.print, { vol: 0.8 }),
  /** Its pitch climbs as the cup fills (`k` 0..1). */
  pour: held(houseClip('pour'), synth.pour, (k: number) => ({ rate: 0.85 + 0.5 * k, vol: 0.75 })),
  froth: held(houseClip('froth'), synth.froth, () => ({ vol: 0.5 })),
  shake: clip(houseClip('shaker'), synth.shake, { vol: 0.7 }),
  slurp: clip(houseClip('slurp'), synth.slurp, { vol: 0.85 }),
  fountain: clip(houseClip('fountain'), () => synth.splash(0.7), { vol: 0.8 }),
  hammer: clip(houseClip('hammer'), synth.hammer, { vol: 0.75 }),
  creak: clip(houseClip('creak'), synth.creak, { vol: 0.6 }),
  clonk: clip(houseClip('clonk'), synth.thump, { vol: 0.7 }),
  radio: clip(houseClip('radio-click'), synth.rattle, { vol: 0.7 }),
  nut: clip(houseClip('coconut'), synth.thump, { vol: 0.75 }),
  grunt: clip(houseClip('bamboo'), synth.grunt, { vol: 0.35 }),
  squawk: clip(houseClip('pelican'), synth.squawk, { vol: 0.6 }),
  wings: clip(houseClip('wings'), synth.fwip, { vol: 0.6 }),
  honk: clip(houseClip('flamingo'), synth.squawk, { vol: 0.6 }),
  dolphin: clip(houseClip('dolphin'), synth.squeak, { vol: 0.55 }),
  squeak: clip(houseClip('manatee'), synth.squeak, { vol: 0.8, jitter: 0.1 }),
  blow: clip(houseClip('manatee-breath'), synth.blow, { vol: 0.7 }),
  rub: held(houseClip('tummy-rub'), synth.rub, () => ({ vol: 0.55 })),
  splash: (big = 1) => {
    if (!playClip(houseClip('splash'), { vol: 0.35 + 0.4 * big, rate: 1.25 - 0.2 * big })) synth.splash(big)
  },
  paddle: clip(houseClip('paddle'), synth.paddle, { vol: 0.45, jitter: 0.12 }),
  blanket: held(houseClip('blanket'), synth.blanket, () => ({ vol: 0.7 })),
  unwrap: clip(houseClip('parcel'), synth.rattle, { vol: 0.8 }),
  shells: clip(houseClip('shell-chime'), synth.chime, { vol: 0.7 }),
  ocean: clip(houseClip('shell-ear'), synth.ocean, { vol: 0.55 }),
  slide: clip(houseClip('chute'), synth.whee, { vol: 0.75 }),
  quack: clip(houseClip('ducks'), synth.quack, { vol: 0.6, jitter: 0.12 }),
}
/** The sea and the breeze, by day and by night (kit/clips.ts `bed`). */
export const seaBed = (night: boolean) => bed(houseClip(night ? 'sea-night' : 'sea-day'), night ? 0.32 : 0.28)

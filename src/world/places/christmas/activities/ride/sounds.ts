// The sleigh ride's sounds. Each is a recorded clip from sfx/ once it has been made (sfx/sfx.json lists them) over a
// synth stand-in, and the music: Jingle Bells (1857, anyone's to play) on a toy music box with sleigh bells, scheduled
// a little ahead from the world's own update. It thins out while someone talks, and grows with the ride.
import { sounds, speakingVoice } from '../../../../../sdk'
import { bed, clip } from '../../../../kit/clips'
import { audio, noise, sfx, tone } from '../../../../kit/sfx'
import { url } from '../../sfx'

const bell = (f: number, vol = 0.08, delay = 0, dur = 0.5) => {
  tone(f, f, dur, vol, 'sine', delay)
  tone(f * 2.76, f * 2.76, dur * 0.5, vol * 0.22, 'sine', delay)
}
const jingle = (vol = 0.05, delay = 0) => {
  noise(0.09, vol, 'highpass', 6500, 7800, delay, 3)
  tone(4200, 4100, 0.08, vol * 0.3, 'triangle', delay)
}
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760]

export const rideSfx = {
  /** One more on the tower: each note a step higher, round again at ten. */
  plus: (n: number) => {
    sfx.pop()
    bell(SCALE[n % 10], 0.1)
  },
  /** Ten turn into one golden box. */
  golden: clip(url('golden'), () => SCALE.slice(3, 9).forEach((f, i) => bell(f, 0.08, i * 0.06, 0.7))),
  gate: clip(url('gate'), () => {
    sounds.whoosh()
    SCALE.slice(2, 10).forEach((f, i) => bell(f * 2, 0.035, i * 0.045, 0.4))
  }),
  snowman: clip(url('snowman'), () => {
    sfx.boing()
    noise(0.2, 0.18, 'lowpass', 900, 250)
  }),
  poof: clip(url('poof'), () => {
    noise(0.28, 0.24, 'lowpass', 1100, 260)
    sfx.thump()
  }),
  penguin: clip(url('penguin'), () => [0, 0.11].forEach((d) => tone(620, 430, 0.12, 0.07, 'square', d))),
  munch: clip(url('munch'), () => sfx.munch()),
  grow: clip(url('grow'), () => tone(180, 880, 0.7, 0.13, 'triangle', 0, { vibrato: 24, rate: 9 })),
  shrink: clip(url('shrink'), () => tone(880, 260, 0.45, 0.1, 'triangle')),
  train: clip(url('train'), () => {
    for (const f of [392, 494, 587]) tone(f, f * 0.98, 0.55, 0.055, 'triangle')
    for (let i = 0; i < 6; i++) noise(0.1, 0.07, 'bandpass', 900, 500, 0.6 + i * 0.16)
  }),
  takeoff: clip(url('takeoff'), () => {
    noise(1.1, 0.14, 'bandpass', 400, 2600, 0, 0.8)
    for (let i = 0; i < 10; i++) jingle(0.06, i * 0.09)
  }),
  drop: clip(url('drop'), () => tone(1200, 500, 0.35, 0.05, 'sine')),
  /** A house wakes up: a chord, a step up the scale each time. */
  house: (n: number) => [0, 2, 4].forEach((k, i) => bell(SCALE[(n + k) % 10], 0.085, i * 0.07, 0.8)),
  star: (n: number) => bell(SCALE[n % 10] * 2, 0.05, 0, 0.35),
  /** A ring of the big tree lights up. */
  ring: (n: number) => {
    noise(0.5, 0.05, 'highpass', 3000, 8000)
    ;[0, 2, 4, 7].forEach((k, i) => bell(SCALE[Math.min(9, n + k)], 0.09, i * 0.08, 1.1))
  },
  top: clip(url('top'), () => {
    sounds.fanfare()
    SCALE.forEach((f, i) => bell(f * 2, 0.04, i * 0.07, 1))
  }),
  firework: clip(url('firework'), () => {
    noise(0.5, 0.16, 'lowpass', 1400, 200)
    for (let i = 0; i < 5; i++) noise(0.06, 0.05, 'highpass', 5000, 7000, 0.18 + i * 0.07)
  }),
  reindeer: clip(url('reindeer'), () => {
    tone(300, 220, 0.2, 0.07, 'sawtooth')
    ;[0, 0.1, 0.2].forEach((d) => jingle(0.07, d))
  }),
  knock: clip(url('knock'), () => [0, 0.14].forEach((d) => tone(210, 150, 0.07, 0.16, 'square', d))),
  snow: clip(url('snow'), () => sfx.fwip()),
  cheer: clip(url('cheer'), () => sounds.fanfare()),
  bells: () => [0, 0.09, 0.2].forEach((d) => jingle(0.06, d)),
}
export const windBed = () => bed(url('wind'), 0.16)

// [step (eighths from the start of the bar), semitones from C5] per bar, in C.
const TUNE: [number, number, number][][] = (() => {
  const E = 4, G = 7, Cc = 0, D = 2, F = 5
  const bars: [number, number][][] = [
    [[E, 2], [E, 2], [E, 4]], [[E, 2], [E, 2], [E, 4]], [[E, 2], [G, 2], [Cc, 3], [D, 1]], [[E, 8]],
    [[F, 2], [F, 2], [F, 3], [F, 1]], [[F, 2], [E, 2], [E, 2], [E, 1], [E, 1]], [[E, 2], [D, 2], [D, 2], [E, 2]], [[D, 4], [G, 4]],
    [[E, 2], [E, 2], [E, 4]], [[E, 2], [E, 2], [E, 4]], [[E, 2], [G, 2], [Cc, 3], [D, 1]], [[E, 8]],
    [[F, 2], [F, 2], [F, 3], [F, 1]], [[F, 2], [E, 2], [E, 2], [E, 1], [E, 1]], [[G, 2], [G, 2], [F, 2], [D, 2]], [[Cc, 8]],
  ]
  return bars.map((bar) => {
    let at = 0
    return bar.map(([n, len]) => {
      const x: [number, number, number] = [at, n, len]
      at += len
      return x
    })
  })
})()
const CHORD: [number, number, number][] = [[0, 4, 7], [0, 4, 7], [0, 4, 7], [0, 4, 7], [-7, -3, 0], [0, 4, 7], [-10, -5, -1], [-5, -1, 2], [0, 4, 7], [0, 4, 7], [0, 4, 7], [0, 4, 7], [-7, -3, 0], [0, 4, 7], [-5, -1, 2], [0, 4, 7]]
const hz = (n: number) => 523.25 * 2 ** (n / 12)

export class Carol {
  private step = 0
  private next = 0
  /** 0 the lane .. 3 the tree: more bells, a touch quicker. */
  energy = 0
  update() {
    const a = audio()
    if (!a || a.state !== 'running') return
    const eighth = 0.176 - 0.008 * this.energy
    if (this.next < a.currentTime) this.next = a.currentTime + 0.05
    while (this.next < a.currentTime + 0.18) {
      const wait = this.next - a.currentTime
      const quiet = speakingVoice() ? 0.3 : 1
      const bar = Math.floor(this.step / 8) % 16
      const beat = this.step % 8
      for (const [at, n] of TUNE[bar]) if (at === beat) {
        tone(hz(n), hz(n), 0.5, 0.05 * quiet, 'sine', wait)
        tone(hz(n + 12), hz(n + 12), 0.3, 0.016 * quiet, 'triangle', wait)
        if (this.energy >= 2) tone(hz(n + 24), hz(n + 24), 0.22, 0.01 * quiet, 'sine', wait)
      }
      const chord = CHORD[bar]
      if (beat === 0 || beat === 4) tone(hz(chord[beat ? 2 : 0] - 24), hz(chord[beat ? 2 : 0] - 24), 0.28, 0.05 * quiet, 'triangle', wait)
      if (beat % 4 === 2) for (const n of chord) tone(hz(n - 12), hz(n - 12), 0.13, 0.012 * quiet, 'triangle', wait)
      if (beat % 2 === 0) jingle((beat % 4 ? 0.02 : 0.03) * quiet * (1 + 0.25 * this.energy), wait)
      this.step++
      this.next += eighth
    }
  }
}

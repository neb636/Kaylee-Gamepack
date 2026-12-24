// The porch radio's songs: little loops played by the app's own synth (kit/sfx.ts), one bar at a time, so they keep the
// beat she dances to and stop the moment she turns them off. A song is a tune, a bass and a beat, in half beats.
import { noise, tone } from '../../../../kit/sfx'

export interface Tune {
  id: string
  /** Beats per minute. */
  bpm: number
  /** The tune: a note (semitones over C4, null: rest) for each half beat; bars of 8. */
  tune: (number | null)[]
  /** One bass note per bar. */
  bass: number[]
  voice: OscillatorType
  /** The beat's feel: which half beats get the drum and the shaker. */
  drum: number[]
  shake: number[]
}
const _ = null
export const TUNES: Tune[] = [
  { id: 'island', bpm: 104, voice: 'triangle', bass: [0, 5, 7, 0], drum: [0, 4], shake: [0, 2, 3, 4, 6, 7], tune: [12, _, 16, 19, _, 16, 19, _, 17, _, 21, 24, _, 21, 17, _, 19, _, 23, 26, _, 23, 19, _, 24, 19, 16, 19, 12, _, _, _] },
  { id: 'bounce', bpm: 126, voice: 'square', bass: [0, 9, 5, 7], drum: [0, 2, 4, 6], shake: [1, 3, 5, 7], tune: [12, 12, _, 16, _, 19, 16, _, 9, 9, _, 12, _, 16, 12, _, 17, 17, _, 21, _, 24, 21, _, 19, 21, 23, 26, _, 23, 19, _] },
  { id: 'waltz', bpm: 88, voice: 'sine', bass: [0, 7, 9, 5], drum: [0], shake: [3, 6], tune: [16, _, _, 19, _, _, 24, _, 23, _, _, 19, _, _, 14, _, 21, _, _, 24, _, _, 28, _, 26, 24, _, 21, _, _, 17, _] },
  { id: 'twirl', bpm: 116, voice: 'triangle', bass: [0, 0, 5, 7], drum: [0, 3, 6], shake: [0, 1, 2, 3, 4, 5, 6, 7], tune: [19, 21, 24, _, 28, _, 24, 21, 19, 21, 24, _, 21, _, 19, 16, 17, 21, 24, _, 29, _, 26, 24, 23, _, 26, _, 31, _, _, _] },
  // From a parcel: steel drums.
  { id: 'steel', bpm: 112, voice: 'sine', bass: [0, 5, 0, 7], drum: [0, 4, 7], shake: [2, 3, 6, 7], tune: [24, _, 19, 24, 28, _, 24, _, 29, _, 24, 29, 33, _, 29, _, 31, 28, 24, 28, 31, _, 28, _, 26, _, 23, 26, 19, 23, 26, _] },
]
/** The parcel that brings the last song. */
export const SONG_PARCEL = 3
export const tunesAt = (parcels: number) => TUNES.length - (parcels >= SONG_PARCEL ? 0 : 1)

const hz = (n: number) => 261.63 * 2 ** (n / 12)

export class Player {
  /** The song playing, or -1. */
  now = -1
  private beat = 0
  private step = 0

  play(i: number) {
    this.now = i
    this.beat = 0
    this.step = 0
  }
  stop() {
    this.now = -1
  }
  /** 0..1 through the beat (she bobs to it). */
  get phase() {
    return this.beat % 1
  }
  get beats() {
    return Math.floor(this.step / 2)
  }
  update(dt: number) {
    if (this.now < 0) return
    const s = TUNES[this.now]
    this.beat += (dt * s.bpm) / 60
    while (this.step / 2 <= this.beat) {
      const i = this.step % s.tune.length
      const n = s.tune[i]
      const half = 30 / s.bpm
      if (n !== null) {
        tone(hz(n), hz(n), half * 1.7, s.voice === 'square' ? 0.028 : 0.07, s.voice)
        if (s.id === 'steel') tone(hz(n) * 2.01, hz(n) * 2.01, half * 0.9, 0.03, 'sine')
      }
      const b = s.bass[Math.floor(i / 8)]
      if (i % 4 === 0) tone(hz(b - 12), hz(b - 12), half * 1.6, 0.07, 'triangle')
      if (i % 8 === 6) tone(hz(b - 5), hz(b - 5), half, 0.05, 'triangle')
      if (s.drum.includes(i % 8)) tone(150, 55, 0.11, 0.1, 'sine')
      if (s.shake.includes(i % 8)) noise(0.03, 0.022, 'highpass', 5200, 6400)
      this.step++
    }
  }
}

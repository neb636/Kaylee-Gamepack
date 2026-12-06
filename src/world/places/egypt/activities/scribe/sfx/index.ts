// The scribe's room's sounds: recorded clips (ElevenLabs, sfx.json here, made by scripts/generate-sfx.mjs) with the
// app's synth sound as the fallback (tests, slow downloads). The press-and-hold rising note stays synthesized.
import { sounds } from '../../../../../../sdk'
import { bed, clip } from '../../../../../kit/clips'
import { noise, sfx, tone } from '../../../../../kit/sfx'

const files = import.meta.glob('./*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const scribeClip = (id: string) => files[`./${id}.mp3`] ?? ''

const synth = {
  rustle: () => {
    noise(0.36, 0.1, 'highpass', 2600, 5200, 0, 0.7)
    noise(0.22, 0.07, 'bandpass', 1800, 3000, 0.12, 1.2)
  },
  lamp: () => noise(0.4, 0.08, 'lowpass', 700, 300),
  brushes: () => [0, 0.06, 0.13].forEach((d) => tone(1400 + Math.random() * 400, 1200, 0.04, 0.05, 'triangle', d)),
  pot: () => tone(260, 180, 0.2, 0.14, 'sine'),
  flap: () => [0, 0.12, 0.24].forEach((d) => noise(0.09, 0.07, 'bandpass', 900, 600, d, 1)),
  purr: () => tone(40, 44, 1, 0.1, 'sawtooth', 0, { vibrato: 6, rate: 24 }),
  gold: () => {
    sounds.sparkle()
    sounds.correct()
  },
}

export const ssfx = {
  /** The stamp lands on the papyrus. */
  stamp: clip(scribeClip('scribe-stamp'), sfx.thump, { vol: 0.9, jitter: 0.06 }),
  rustle: clip(scribeClip('scribe-rustle'), synth.rustle, { vol: 0.7 }),
  lamp: clip(scribeClip('scribe-lamp'), synth.lamp, { vol: 0.7 }),
  brushes: clip(scribeClip('scribe-brushes'), synth.brushes, { vol: 0.7, jitter: 0.08 }),
  pot: clip(scribeClip('scribe-pot'), synth.pot, { vol: 0.8, jitter: 0.08 }),
  flap: clip(scribeClip('scribe-flap'), synth.flap, { vol: 0.7 }),
  purr: clip(scribeClip('scribe-purr'), synth.purr, { vol: 0.8 }),
  gold: clip(scribeClip('scribe-gold'), synth.gold, { vol: 0.8 }),
  /** A wrong stamp: a silly boing, never an "oops". */
  boing: sfx.boing,
  /** The room's ambient bed: returns its stop. */
  room: () => bed(scribeClip('scribe-room'), 0.25),
}

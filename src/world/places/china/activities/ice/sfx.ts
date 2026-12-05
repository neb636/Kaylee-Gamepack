// The Ice Castle's sounds. Each is a recorded clip (sfx/sfx.json, made by scripts/generate-sfx.mjs) with a synth sound
// behind it for tests and slow downloads. The rising notes of the lights stay the kit's tuned ones.
import { sounds } from '../../../../../sdk'
import { bed, clip, playClip } from '../../../../kit/clips'
import { noise, sfx as kit, tone } from '../../../../kit/sfx'

const urls = import.meta.glob<string>('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./sfx/${id}.mp3`] ?? ''
const synthTing = (rate = 1) => tone(1250 * rate, 1180 * rate, 0.3, 0.12, 'sine')

export const isfx = {
  /** Wind, snow and far-off ice, until the returned stop(). */
  bed: () => bed(u('bed'), 0.2),
  /** She lifts a block off the sled. */
  pick: clip(u('pick'), () => sounds.pickup()),
  /** A block lands. */
  clink: clip(u('clink'), () => {
    tone(700, 520, 0.09, 0.16, 'triangle')
    noise(0.08, 0.1, 'highpass', 3200, 4000)
  }),
  /** A tap on the ice: higher up the tower rings higher (rate 1 is the bottom block). */
  ting: (rate = 1) => {
    if (!playClip(u('ting'), { rate })) synthTing(rate)
  },
  /** A block lights up; each colour has its own pitch. */
  glow: (rate = 1) => {
    if (!playClip(u('glow'), { rate, vol: 0.8 })) sounds.sparkle()
  },
  /** The sled slides in, or away. */
  sled: clip(u('sled'), () => noise(0.7, 0.1, 'bandpass', 1800, 700, 0, 0.8)),
  /** Night falls. */
  dusk: clip(u('dusk'), () => sounds.sparkle()),
  /** A block bounces off a tower that's full. */
  boing: () => kit.boing(),
  /** Snow slides off a pine, or the tiger lands in it. */
  poof: clip(u('poof'), () => noise(0.3, 0.12, 'lowpass', 1200, 300)),
  pat: clip(u('pat'), () => [0, 0.14].forEach((d) => noise(0.08, 0.14, 'bandpass', 900, 600, d))),
  lantern: clip(u('lantern'), () => tone(520, 400, 0.12, 0.12, 'triangle')),
  wheel: clip(u('wheel'), () => [0, 0.2, 0.4].forEach((d) => tone(300, 260, 0.05, 0.1, 'square', d))),
  crack: clip(u('crack'), () => noise(0.25, 0.1, 'highpass', 4000, 6000)),
  toot: clip(u('toot'), () => [0, 0.22].forEach((d) => tone(620, 620, 0.16, 0.12, 'triangle', d))),
  /** The tiger slides down. */
  whoosh: clip(u('whoosh'), () => sounds.whoosh()),
  firework: clip(u('firework'), () => {
    noise(0.5, 0.1, 'highpass', 2500, 6000, 0.2)
    tone(500, 1400, 0.2, 0.06, 'sine')
  }),
  /** The moon and the stars twinkle. */
  twinkle: () => sounds.sparkle(),
}

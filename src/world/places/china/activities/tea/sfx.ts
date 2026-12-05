// The Tea Hill's sounds. Each is a recorded clip (sfx/sfx.json, made by scripts/generate-sfx.mjs) with a synth sound
// behind it for tests and slow downloads.
import { sounds } from '../../../../../sdk'
import { bed, clip, playClip } from '../../../../kit/clips'
import { noise, sfx as kit, tone } from '../../../../kit/sfx'

const urls = import.meta.glob<string>('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./sfx/${id}.mp3`] ?? ''

export const tsfx = {
  /** A spring morning on the hill, until the returned stop(). */
  bed: () => bed(u('bed'), 0.22),
  /** A tip is tugged: higher the further it stretches (rate 1..1.5). */
  tug: (rate = 1) => {
    if (!playClip(u('tug'), { rate, vol: 0.7 })) tone(380 * rate, 460 * rate, 0.07, 0.07, 'sine')
  },
  /** A tip snaps off the bush. */
  pluck: clip(u('pluck'), () => sounds.pop()),
  /** A tip lands in the basket. */
  drop: clip(u('drop'), () => sounds.place()),
  /** A tip flutters down onto the path. */
  flutter: clip(u('flutter'), () => noise(0.25, 0.05, 'highpass', 2500, 4000)),
  /** A bush is shaken (a big old leaf was pulled). */
  rustle: clip(u('rustle'), () => noise(0.35, 0.09, 'bandpass', 2200, 900)),
  /** A tip pushes out of the bush. */
  sprout: clip(u('sprout'), () => tone(520, 900, 0.12, 0.06, 'sine')),
  /** Po Po curls up and rolls. */
  roll: clip(u('roll'), () => [0, 0.2, 0.4, 0.6].forEach((d) => noise(0.12, 0.1, 'lowpass', 500, 200, d))),
  /** Bao Bao eats a leaf. */
  munch: clip(u('munch'), () => [0, 0.18].forEach((d) => noise(0.07, 0.12, 'bandpass', 1400, 900, d))),
  /** A puff of mist is wiped away. */
  poof: clip(u('poof'), () => noise(0.3, 0.07, 'lowpass', 1500, 400)),
  /** Po Po swings the basket onto her back. */
  hoist: clip(u('hoist'), () => sounds.whoosh()),
  /** The basket is full. */
  full: clip(u('full'), () => sounds.correct()),
  /** The film: a page turns. */
  page: clip(u('page'), () => sounds.whoosh()),
  /** The film: last year's tea is sipped. */
  slurp: clip(u('slurp'), () => tone(300, 520, 0.4, 0.08, 'sawtooth')),
  /** The film: Po Po pops up out of the tea bush. */
  popUp: clip(u('pop-up'), () => kit.boing()),
  boing: () => kit.boing(),
}

// Hotpot Night's sounds. Each is a recorded clip (sfx/sfx.json, made by scripts/generate-sfx.mjs) with a synth sound
// behind it for tests and slow downloads. The counting notes and the "well done" chime stay the kit's tuned ones.
import { sounds } from '../../../../../sdk'
import { bed, clip } from '../../../../kit/clips'
import { noise, sfx as kit, tone } from '../../../../kit/sfx'

const urls = import.meta.glob<string>('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./sfx/${id}.mp3`] ?? ''

export const hsfx = {
  /** The hillside at night: crickets, a breeze, the city far below. Until the returned stop(). */
  city: () => bed(u('city'), 0.22),
  /** The cable car glides over the river and docks. */
  cable: clip(u('cable'), () => tone(180, 240, 1.6, 0.06, 'triangle')),
  /** Nai Nai's door opens. */
  door: clip(u('door'), () => kit.fwip()),
  /** The pot simmering in the room, until the returned stop(). */
  bed: () => bed(u('bed'), 0.2),
  /** The knob clicks and the fire lights. */
  knob: clip(u('knob'), () => {
    tone(900, 700, 0.04, 0.12, 'square')
    noise(0.3, 0.1, 'lowpass', 500, 1400, 0.06)
  }),
  /** Food drops into the soup. */
  plop: clip(u('plop'), () => kit.splash(), { jitter: 0.12 }),
  /** Chilies, mushrooms and dates go into the water. */
  sprinkle: clip(u('sprinkle'), () => noise(0.25, 0.12, 'highpass', 2800, 4200)),
  /** Cooked food bobs up. */
  bloop: clip(u('bloop'), () => {
    tone(320, 640, 0.14, 0.14, 'sine')
    tone(1500, 1500, 0.2, 0.07, 'sine', 0.14)
  }),
  /** Chopsticks lift food out of the soup. */
  lift: clip(u('lift'), () => sounds.pickup()),
  /** A poke at the soup. */
  blub: clip(u('blub'), () => [0, 0.13].forEach((d) => tone(240, 420, 0.1, 0.14, 'sine', d)), { jitter: 0.15 }),
  /** The fire turned up: a big rolling boil. */
  boil: clip(u('boil'), () => noise(1.2, 0.12, 'lowpass', 700, 1600)),
  /** A friend eats. */
  slurp: clip(u('slurp'), () => kit.munch(), { jitter: 0.1 }),
  /** Too spicy: a puff of fire. */
  fire: clip(u('fire'), () => noise(0.5, 0.12, 'bandpass', 900, 2600, 0, 0.8)),
  /** Plum juice pours into a cup. */
  pour: clip(u('pour'), () => [0, 0.16, 0.32].forEach((d) => tone(380, 300, 0.1, 0.12, 'sine', d))),
  /** The cups clink. */
  clink: clip(u('clink'), () => [0, 0.12, 0.2].forEach((d) => tone(1900, 1800, 0.12, 0.1, 'sine', d))),
  /** A lantern, poked. */
  lantern: clip(u('lantern'), () => {
    noise(0.1, 0.1, 'lowpass', 600, 300)
    tone(1700, 1650, 0.18, 0.05, 'sine', 0.08)
  }),
  /** The turning tray brings new plates round. */
  susan: clip(u('susan'), () => noise(0.9, 0.08, 'bandpass', 500, 300, 0, 0.8)),
  /** Something hops (a chili over the wall in the pot). */
  hop: clip(u('hop'), () => kit.boing()),
}

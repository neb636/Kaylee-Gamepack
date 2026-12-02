// The Trevi level's sounds. Each is a recorded clip (sfx/sfx.json, made by scripts/generate-sfx.mjs) with a synth
// sound behind it for tests and slow downloads. The arches' rising notes stay synthesized so they are in tune.
import { sounds } from '../../../../../sdk'
import { bed, clip, held } from '../../../../kit/clips'
import { noise, sfx as kit, tone } from '../../../../kit/sfx'

const urls = import.meta.glob<string>('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./sfx/${id}.mp3`] ?? ''
const bubbles = (n: number, vol: number) => {
  for (let i = 0; i < n; i++) {
    const f = 260 + Math.random() * 320
    tone(f, f * (1.7 + Math.random()), 0.07 + Math.random() * 0.05, vol, 'sine', i * 0.07 + Math.random() * 0.03)
  }
}

export const wsfx = {
  /** The spring bubbling under its rock; louder with each knock. */
  gurgle: clip(u('gurgle'), (level: number) => bubbles(4 + level * 2, 0.06 + level * 0.04)),
  knock: clip(u('knock'), () => (tone(150, 80, 0.12, 0.2), noise(0.08, 0.12, 'lowpass', 900, 300))),
  /** The rock pops off and the water jumps out. */
  burst: clip(u('burst'), () => (kit.pop(), kit.splash())),
  /** The stream running while she leads it (called every frame it moves; faster water sounds brighter). */
  stream: held(u('stream'), (_speed: number) => {}, (speed: number) => ({ rate: 0.9 + speed * 0.3, vol: 0.45 + speed * 0.4 })),
  /** Water that can't climb: a wobbly "blub". */
  blub: clip(u('blub'), () => (tone(240, 120, 0.22, 0.16, 'sine', 0, { vibrato: 30, rate: 14 }), bubbles(3, 0.05))),
  /** A stone arch landing in place, and its note (one step up the scale each time). */
  arch: (i: number) => {
    stone()
    sounds.note(i)
  },
  waterfall: held(u('waterfall'), () => {}, () => ({ vol: 0.7 })),
  splash: clip(u('splash'), () => kit.splash()),
  /** Something drinks its fill. */
  bloom: clip(u('bloom'), () => sounds.sparkle()),
  baa: clip(u('baa'), () => tone(520, 420, 0.4, 0.12, 'sawtooth', 0, { vibrato: 40, rate: 9 })),
  quack: clip(u('quack'), () => [0, 0.16].forEach((d) => tone(700, 520, 0.11, 0.12, 'square', d))),
  ribbit: clip(u('ribbit'), () => [0, 0.14].forEach((d) => tone(180, 320, 0.1, 0.14, 'square', d))),
  mill: clip(u('mill'), () => [0, 0.2, 0.4].forEach((d) => (tone(170, 120, 0.12, 0.1, 'triangle', d), noise(0.1, 0.06, 'lowpass', 700, 300, d)))),
  /** A boulder knocked by a tap. */
  rock: clip(u('rock'), () => tone(190, 110, 0.1, 0.16, 'triangle')),
  /** Water filling a tub or a bowl. */
  fill: clip(u('fill'), () => (bubbles(6, 0.07), kit.splash())),
  /** Lemons popping out on a tree. */
  pop: clip(u('pop'), () => kit.pop()),
  bell: clip(u('bell'), () => (tone(1320, 1300, 0.9, 0.1, 'sine'), tone(1980, 1960, 0.6, 0.04, 'sine'))),
  /** The fountain coming alive: a rush, then falling water. */
  rush: clip(u('rush'), () => (noise(1.4, 0.2, 'bandpass', 500, 2600), kit.splash())),
  /** A coin landing in the water. */
  coin: clip(u('coin'), () => (tone(1760, 1500, 0.35, 0.09, 'triangle'), tone(2640, 2400, 0.25, 0.04, 'sine', 0.01), tone(420, 900, 0.09, 0.12, 'sine', 0.05))),
  coinUp: clip(u('coin-up'), () => tone(1500, 2100, 0.12, 0.06, 'triangle')),
  /** A jet squirting when it's poked. */
  squirt: clip(u('squirt'), () => noise(0.35, 0.14, 'highpass', 1800, 4200)),
  flap: clip(u('flap'), () => [0, 0.07, 0.14, 0.21].forEach((d) => noise(0.05, 0.1, 'bandpass', 1200, 800, d))),
}
const stone = clip(u('stone'), () => (tone(210, 120, 0.09, 0.18, 'triangle'), noise(0.07, 0.1, 'lowpass', 1400, 500)))

/** Each stage's ambience; the returned function stops it. */
export const beds = {
  hill: () => bed(u('bed-hill'), 0.3),
  valley: () => bed(u('bed-valley'), 0.3),
  rome: () => bed(u('bed-rome'), 0.28),
  fountain: () => bed(u('bed-fountain'), 0.34),
}

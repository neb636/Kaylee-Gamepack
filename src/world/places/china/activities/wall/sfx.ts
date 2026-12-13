// The Great Wall's sounds. Each is a recorded clip (sfx/sfx.json, made by scripts/generate-sfx.mjs) with a synth sound
// behind it for tests and slow downloads. The lanterns he scoops keep the kit's tuned notes (a rising scale).
import { sounds } from '../../../../../sdk'
import { bed, clip, cue, held, playClip } from '../../../../kit/clips'
import { noise, sfx as kit, tone } from '../../../../kit/sfx'

const urls = import.meta.glob<string>('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./sfx/${id}.mp3`] ?? ''

/** A little higher on each consecutive landing. Preload via clip, retaining the synth fallback. */
function linked(id: string, synth: () => void) {
  const fallback = clip(u(id), synth)
  return (chain: number) => {
    if (!playClip(u(id), { rate: 1 + Math.min(4, chain - 1) * 0.065, vol: 0.85 })) fallback()
  }
}

export const wsfx = {
  /** The ridge at golden hour (the run), or the summit at night (the sky lanterns, the party), until stop(). */
  bed: () => bed(u('bed'), 0.22),
  night: () => bed(u('bed-dusk'), 0.24),
  /** The run's music, looping quietly under the play, until stop(). */
  runMusic: () => bed(u('music-run'), 0.26, { fadeIn: 1.2, fadeOut: 1.2 }),
  /** A film's score (plays once, or until stop()). */
  music: (id: 'intro' | 'shadow' | 'memory' | 'summit' | 'party') => cue(u(`music-${id}`), id === 'memory' || id === 'shadow' ? 0.42 : 0.38),
  /** His feet on the stones while he runs (call every frame; `speed` m/s sets the pace). */
  steps: held(
    u('steps'),
    (_speed: number) => {},
    (speed: number) => ({ rate: Math.max(0.7, Math.min(1.35, speed / 9)), vol: 0.5 }),
    { linger: 0.12, fade: 0.1 },
  ),
  /** Flying on the kite: the wind in the paper (call every frame while he flies). */
  kiteWind: held(u('kite-wind'), () => {}, () => ({ vol: 0.5 }), { linger: 0.2, fade: 0.5 }),
  swish: clip(u('swish'), () => kit.fwip(), { vol: 0.7 }),
  hop: clip(u('hop'), () => tone(380, 720, 0.12, 0.12, 'sine')),
  /** The second jump in the air: a springier hop with a twirl. */
  double: clip(u('double'), () => tone(520, 1200, 0.18, 0.12, 'sine')),
  /** The kung fu moves: his foot off the side wall, a drum throwing him, his hand through the air and the boards
   *  splitting. */
  kick: clip(u('kick'), () => {
    kit.thump()
    tone(300, 900, 0.16, 0.1, 'sine')
  }),
  boing: linked('boing', () => {
    tone(110, 70, 0.35, 0.2, 'sine')
    tone(260, 620, 0.22, 0.1, 'sine')
  }),
  swing: clip(u('swing'), () => noise(0.18, 0.1, 'bandpass', 1400, 500), { vol: 0.8 }),
  chop: linked('chop', () => {
    noise(0.09, 0.2, 'highpass', 1800, 4200)
    ;[0, 0.05, 0.11].forEach((d) => tone(620 - d * 1500, 360, 0.05, 0.12, 'triangle', d))
  }),
  land: clip(u('land'), () => kit.thump(), { vol: 0.6 }),
  roll: clip(u('roll'), () => noise(0.3, 0.1, 'bandpass', 700, 300)),
  drop: clip(u('drop'), () => tone(800, 300, 0.18, 0.1, 'sine')),
  fireball: clip(u('fireball'), () => noise(0.4, 0.1, 'bandpass', 900, 2400)),
  light: clip(u('light'), () => sounds.sparkle()),
  bonk: clip(u('bonk'), () => kit.boing()),
  stumble: clip(u('stumble'), () => noise(0.15, 0.1, 'highpass', 2000, 3000)),
  /** What he bonked: each thing has its own. */
  thing: {
    drum: clip(u('drum'), () => tone(90, 60, 0.4, 0.2, 'sine')),
    baskets: clip(u('oranges'), () => kit.pop()),
    oranges: clip(u('oranges'), () => kit.pop()),
    bamboo: clip(u('bamboo'), () => [0, 0.1, 0.2].forEach((d) => tone(500, 460, 0.05, 0.1, 'triangle', d))),
    bricks: clip(u('bricks'), () => kit.thump()),
    barrel: clip(u('drum'), () => kit.thump()),
    banner: clip(u('banner'), () => kit.fwip()),
    lanterns: clip(u('banner'), () => kit.fwip()),
    cart: clip(u('hay'), () => kit.fwip()),
    ox: clip(u('ox'), () => tone(160, 130, 0.5, 0.12, 'sawtooth')),
    chests: clip(u('chests'), () => kit.thump()),
    boards: clip(u('boards'), () => [0, 0.08].forEach((d) => tone(420, 380, 0.05, 0.12, 'triangle', d))),
  } as Record<string, () => void>,
  ramp: clip(u('ramp'), () => [0, 0.1, 0.2].forEach((d) => tone(300, 280, 0.05, 0.1, 'triangle', d))),
  ox: clip(u('ox'), () => tone(160, 130, 0.5, 0.12, 'sawtooth'), { vol: 0.6 }),
  cart: clip(u('cart'), () => {}, { vol: 0.5 }),
  kite: clip(u('kite'), () => noise(0.6, 0.12, 'bandpass', 600, 1800)),
  gust: clip(u('gust'), () => noise(0.7, 0.12, 'lowpass', 1500, 400)),
  page: clip(u('page'), () => noise(0.25, 0.08, 'highpass', 3000, 5000)),
  fire: clip(u('fire'), () => noise(0.6, 0.12, 'bandpass', 600, 1500)),
  gallop: clip(u('gallop'), () => [0, 0.15, 0.3, 0.45].forEach((d) => tone(220, 200, 0.05, 0.1, 'triangle', d))),
  /** The shadow-puppet show: the riders' horses coming, their drum, a sack snatched, the bricks stacking, the horses
   *  skidding to a stop at the wall and trotting slowly home. */
  hooves: clip(u('hooves'), () => [0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84].forEach((d) => tone(190 + (d * 100) % 40, 170, 0.05, 0.09, 'triangle', d)), { vol: 0.8 }),
  drums: clip(u('drums'), () => [0, 0.25, 0.5, 0.75].forEach((d) => tone(95, 70, 0.18, 0.16, 'sine', d)), { vol: 0.8 }),
  grab: clip(u('grab'), () => kit.fwip(), { vol: 0.8 }),
  stack: clip(u('stack'), () => [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 1.6, 1.8, 2.0, 2.2, 2.4, 2.6].forEach((d, i) => tone(420 + i * 22, 380 + i * 22, 0.05, 0.1, 'triangle', d))),
  skid: clip(u('skid'), () => noise(0.5, 0.12, 'bandpass', 1800, 500)),
  trot: clip(u('trot'), () => [0, 0.35, 0.7, 1.05, 1.4, 1.75].forEach((d) => tone(200, 180, 0.05, 0.08, 'triangle', d)), { vol: 0.7 }),
  firework: clip(u('firework'), () => {
    noise(0.5, 0.1, 'highpass', 2500, 6000, 0.2)
    tone(500, 1400, 0.2, 0.06, 'sine')
  }),
  skylantern: clip(u('skylantern'), () => sounds.sparkle(), { vol: 0.8 }),
  bells: clip(u('bells'), () => sounds.fanfare()),
  /** A lantern scooped: the next note up the scale. */
  note: (n: number) => sounds.note(n),
}

// The tea party's sounds. Each is a recorded clip (party-sfx/sfx.json, made by scripts/generate-sfx.mjs) with a synth
// sound behind it for tests and slow downloads.
import { sounds } from '../../../../../sdk'
import { bed, clip, held, playClip } from '../../../../kit/clips'
import { noise, sfx as kit, tone } from '../../../../kit/sfx'

const urls = import.meta.glob<string>('./party-sfx/*.mp3', { eager: true, query: '?url', import: 'default' })
const u = (id: string) => urls[`./party-sfx/${id}.mp3`] ?? ''
let lastTrickle = 0

export const psfx = {
  /** Late morning in the yard, until the returned stop(). */
  bed: () => bed(u('bed'), 0.2),
  /** The pot leaves the table. */
  lift: clip(u('lift'), () => sounds.pickup()),
  /** The pot is set back down. */
  set: clip(u('set'), () => sounds.place()),
  /** Tea pouring, called every frame while it runs: the pitch climbs as the cup fills (level 0..1). */
  pour: held(
    u('pour'),
    (level: number) => {
      const now = performance.now()
      if (now - lastTrickle < 110) return
      lastTrickle = now
      tone(500 + level * 500, 560 + level * 520, 0.08, 0.04, 'sine')
    },
    (level: number) => ({ rate: 0.85 + level * 0.5, vol: 0.8 }),
  ),
  /** A cup runs over. */
  spill: clip(u('spill'), () => noise(0.3, 0.1, 'bandpass', 1800, 900)),
  /** The glass is tapped. */
  ting: (rate = 1) => {
    if (!playClip(u('ting'), { rate })) tone(1500 * rate, 1400 * rate, 0.3, 0.1, 'sine')
  },
  /** A leaf twirls in the glass. */
  twirl: (rate = 1) => {
    if (!playClip(u('twirl'), { rate, vol: 0.8 })) sounds.sparkle()
  },
  /** A friend drinks. */
  sip: clip(u('sip'), () => tone(320, 480, 0.25, 0.07, 'sawtooth')),
  /** Hou Hou slurps up a spill. */
  slurp: clip(u('slurp'), () => tone(300, 620, 0.5, 0.08, 'sawtooth')),
  /** Two fingers knock on the table. */
  knock: clip(u('knock'), () => tone(180, 120, 0.08, 0.3, 'triangle')),
  /** The best tea she ever had: everyone cheers. */
  cheer: clip(u('cheer'), () => sounds.fanfare()),
  /** Nai Nai's sun hat flies off; Bao Bao pops up. */
  pop: clip(u('pop'), () => kit.boing()),
  /** Po Po rolls round the table. */
  roll: clip(u('roll'), () => [0, 0.2, 0.4, 0.6].forEach((d) => noise(0.12, 0.1, 'lowpass', 500, 200, d))),
  /** The plum branch is shaken. */
  petals: clip(u('petals'), () => noise(0.4, 0.06, 'highpass', 2600, 4000)),
  /** The little bird. */
  tweet: clip(u('tweet'), () => [0, 0.12].forEach((d) => tone(2200, 2900, 0.08, 0.06, 'sine', d))),
  /** A paper lantern swings. */
  lantern: clip(u('lantern'), () => noise(0.25, 0.06, 'bandpass', 1200, 600)),
  boing: () => kit.boing(),
}

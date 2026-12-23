import { sounds } from '../../../../../../../sdk'
import { clip, playClip } from '../../../../../../kit/clips'
import { sfx } from '../../../../sfx'
import shimmer from '../../../mall-trip/sfx/boxing-ready.mp3?url'
import swish from '../../../samet-trip/sfx/samet-fwip.mp3?url'
import bite from '../../../samet-trip/sfx/samet-munch.mp3?url'
import pop from '../../../samet-trip/sfx/samet-pop.mp3?url'
import roll from '../sfx/dash-roll.mp3?url'
import { fx } from '../sounds'

const crunch = clip(bite, sfx.crunch, { jitter: 0.12 })
const snap = clip(pop, sounds.pop, { vol: 0.39, jitter: 0.12 })

export const hungryFx = {
  lunge: clip(swish, () => sfx.whoosh(0.13), { vol: 0.4, jitter: 0.14 }),
  munch() {
    // The pop lands on contact, just ahead of the crunch in the recording.
    snap()
    crunch()
  },
  pour() {
    // Stagger the tray bounces so they tumble in as a handful.
    fx.roll()
    playClip(roll, { rate: 1.34, delay: 0.07, vol: 0.65 })
    playClip(roll, { rate: 1.16, delay: 0.18, vol: 0.51 })
  },
  star: clip(shimmer, sounds.sparkle, { vol: 0.9 }),
}

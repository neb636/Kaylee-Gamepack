import { sounds } from '../../../../../../sdk'
import { bed, clip, playClip } from '../../../../../kit/clips'
import { sfx } from '../../../sfx'
import night from './sfx/table-night.mp3?url'
import box from './sfx/table-box.mp3?url'
import lift from './sfx/table-lift.mp3?url'
import clack from './sfx/table-clack.mp3?url'
import prize from './sfx/table-prize.mp3?url'
import roll from './sfx/dash-roll.mp3?url'
import snooze from './sfx/dash-snooze.mp3?url'
import flip from './sfx/sugar-flip.mp3?url'
import scoop from './sfx/sugar-scoop.mp3?url'
import tick from './sfx/slides-tick.mp3?url'
import swish from './sfx/slides-swish.mp3?url'
import splash from './sfx/slides-splash.mp3?url'

export const fx = {
  evening: () => bed(night, 0.17),
  box: clip(box, sounds.pop),
  lift: clip(lift, sounds.pickup),
  land: clip(clack, sounds.place),
  step: (n: number) => {
    if (!playClip(clack, { rate: 0.9 + n * 0.07, vol: 0.55 })) sounds.place()
    sounds.note(Math.min(10, n))
  },
  prize: clip(prize, sounds.sparkle),
  roll: clip(roll, sfx.rattle),
  nap: clip(snooze, sfx.flop),
  flip: clip(flip, sounds.whoosh),
  scoop: clip(scoop, sfx.plink),
  tick: clip(tick, sounds.pop, { vol: 0.38 }),
  swish: clip(swish, sfx.whoosh),
  splash: clip(splash, sfx.splash),
}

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
// Until Hungry Unicorns' own sounds are made (sfx/sfx.json, hungry-*), it borrows other places' snacks.
import crunch from '../../boat-trip/sfx/hill-crunch.mp3?url'
import burp from '../../boat-trip/sfx/chang-burp.mp3?url'
import boing from '../../samet-trip/sfx/samet-boing.mp3?url'
import stretch from '../../nan-trip/sfx/shroom-stretch.mp3?url'
import bubble from '../../nan-trip/sfx/salt-bubble.mp3?url'
import gulp from '../../../../poles/sfx/slide-gulp.mp3?url'
import giggle from '../../../../canada/sfx/whales-giggle.mp3?url'

/** Hungry Unicorns' own clips, by id. One that isn't made yet is missing here, and the borrowed sound plays. */
const own = import.meta.glob<string>('./sfx/hungry-*.mp3', { eager: true, import: 'default', query: '?url' })
const hungry = (id: string) => own[`./sfx/hungry-${id}.mp3`] ?? ''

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
  // Hungry Unicorns.
  popOut: clip(hungry('pop'), clip(lift, sounds.pop, { vol: 0.5, jitter: 0.2 }), { vol: 0.5, jitter: 0.2 }),
  pour: clip(hungry('pour'), clip(box, sounds.whoosh)),
  stretch: () => {
    if (playClip(hungry('stretch'), { rate: 0.95 + Math.random() * 0.15, vol: 0.45 })) return
    if (!playClip(stretch, { rate: 1.7 + Math.random() * 0.3, vol: 0.35 })) sfx.fwip()
  },
  munch: (n: number) => {
    const up = Math.min(10, n) * 0.03
    if (!playClip(hungry('munch'), { rate: 1 + up }) && !playClip(crunch, { rate: 1.25 + up })) sfx.chomp()
    sounds.note(Math.min(10, n))
  },
  nibble: clip(hungry('nibble'), clip(gulp, sounds.pop, { vol: 0.35, jitter: 0.15 }), { vol: 0.35, jitter: 0.15 }),
  boing: clip(hungry('boing'), clip(boing, sfx.boing, { vol: 0.6, jitter: 0.1 }), { vol: 0.6, jitter: 0.1 }),
  hiccup: clip(hungry('hiccup'), () => {
    sfx.hiccup()
    if (!playClip(bubble, { rate: 1.3 })) sounds.pop()
  }),
  burp: clip(hungry('burp'), clip(burp, sfx.burp, { vol: 0.7, jitter: 0.08 }), { vol: 0.7, jitter: 0.08 }),
  giggle: clip(hungry('giggle'), clip(giggle, sfx.giggle, { vol: 0.7, jitter: 0.12 }), { vol: 0.7, jitter: 0.12 }),
}

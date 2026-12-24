// New house and shop foley, with the sound of the Krabi coast, the Samet taxi and the café.
import { bed, clip, held } from '../../../../../kit/clips'
import { sametClip as island } from '../../samet-trip/sfx'
import { boatClip as bay } from '../../boat-trip/sfx'
import { sounds } from '../../../../../../sdk'
import tire from '../../../../canada/sfx/bike-roll.mp3'
import bikeBell from '../../../../canada/sfx/bike-bell.mp3'
import boards from '../../../../canada/sfx/bike-bridge.mp3'
import hop from '../../../../canada/sfx/bike-hop.mp3'
import blow from '../../../../canada/sfx/whales-blow.mp3'
import knock from './sfx/tools-knock.mp3'
import screw from './sfx/tools-screw.mp3'
import water from './sfx/tools-water.mp3'
import quack from './sfx/path-duck.mp3'
import puff from './sfx/shop-pump.mp3'
import honk from './sfx/shop-honk.mp3'
import blend from './sfx/shop-blend.mp3'
import dial from './sfx/porch-dial.mp3'
import sugarShell from './sugar-shell.mp3'
import bubbleBay from './bubble-bay.mp3'
import lift from './sfx/porch-lift.mp3'
import zoom from './sfx/roof-focus.mp3'
import roller from './sfx/home-roller.mp3'
import wiggle from './sfx/home-wiggle.mp3'
import gulp from './sfx/home-gulp.mp3'
import rock from './sfx/home-rock.mp3'
import bell from './sfx/shop-bell.mp3'
import bag from './sfx/shop-bag.mp3'
import snore from '../../nan-trip/sfx/shroom-snore.mp3'

export const sfx = {
  radio: (station: number, clock: (seconds: () => number) => void) =>
    bed(station ? bubbleBay : sugarShell, 0.84, { fadeIn: 0.104, fadeOut: 0.186, clock }),
  bell: clip(bikeBell, () => {}, { vol: 0.73 }),
  roll: held(tire, (_speed: number) => {}, speed => ({ vol: Math.min(0.37, speed * 0.075), rate: 0.79 + speed * 0.052 }), { linger: 0.1, fade: 0.13 }),
  bridge: clip(boards, () => {}, { vol: 0.49 }), hop: clip(hop, sounds.pop, { vol: 0.53 }),
  duck: clip(quack, () => {}, { vol: 0.56 }), pump: clip(puff, sounds.whoosh, { vol: 0.61 }), honk: clip(honk, sounds.pop, { vol: 0.54 }),
  knock: clip(knock, sounds.place), screw: clip(screw, sounds.place), water: clip(water, sounds.whoosh),
  blend: clip(blend, sounds.whoosh, { vol: 0.4 }), dial: clip(dial, sounds.place), lift: clip(lift, sounds.place),
  zoom: clip(zoom, sounds.place), blow: clip(blow, () => {}, { vol: 0.53 }),
  paint: clip(roller, sounds.place), wiggle: clip(wiggle, sounds.pop), gulp: clip(gulp, sounds.pop),
  sway: clip(rock, sounds.whoosh, { vol: 0.54 }), door: clip(bell, sounds.pop), bag: clip(bag, sounds.pickup),
  splash: clip(island('samet-splash'), sounds.pop, { vol: 0.67 }),
  sand: clip(island('island-step-sand'), () => {}, { vol: 0.48 }),
  wood: clip(island('island-step-wood'), () => {}, { vol: 0.46 }),
  toot: clip(island('island-taxi-horn'), sounds.pop, { vol: 0.6 }),
  paddles: clip(island('island-paddle'), () => {}, { vol: 0.45 }),
  engine: held(island('island-taxi-engine'), () => {}, () => ({ vol: 0.34 })),
  flutter: clip(bay('bay-flutter'), sounds.whoosh), rustle: clip(island('island-rustle'), sounds.whoosh),
  snore: clip(snore, sounds.pop, { vol: 0.58 }),
  plop: clip(bay('bay-plop'), sounds.pop), creak: clip(bay('bay-creak'), sounds.place),
  pour: clip(bay('cafe-pour'), sounds.place), squeeze: clip(bay('cafe-squeeze'), sounds.pop),
  stir: clip(bay('cafe-stir'), sounds.whoosh), sip: clip(bay('cafe-slurp'), sounds.pop),
  straw: clip(bay('cafe-slurp'), sounds.pop, { vol: 0.58 }),
  shop: () => bed(bay('cafe-life'), 0.16),
  surf: (set: string) => bed(bay('bay-sea'), set === 'outside' ? 0.29 : set === 'room' ? 0.1 : 0.147),
}

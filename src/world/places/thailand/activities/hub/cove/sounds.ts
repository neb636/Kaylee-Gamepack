// New house and shop foley, with the sound of the Krabi coast, the Samet taxi and the café.
import { bed, clip, held } from '../../../../../kit/clips'
import { sametClip as island } from '../../samet-trip/sfx'
import { boatClip as bay } from '../../boat-trip/sfx'
import { sounds } from '../../../../../../sdk'
import roller from './sfx/home-roller.mp3'
import wiggle from './sfx/home-wiggle.mp3'
import gulp from './sfx/home-gulp.mp3'
import rock from './sfx/home-rock.mp3'
import bell from './sfx/shop-bell.mp3'
import bag from './sfx/shop-bag.mp3'
import snore from '../../nan-trip/sfx/shroom-snore.mp3'

export const sfx = {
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
  shop: () => bed(bay('cafe-life'), 0.16),
  surf: (indoors: boolean) => bed(bay('bay-sea'), indoors ? 0.1 : 0.29),
}

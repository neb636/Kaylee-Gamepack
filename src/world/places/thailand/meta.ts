import type { PlaceMeta } from '../../types'
import { art } from './art'
import { L } from './lines'
import { MALL_FACTS, NAN_FACTS, SAMET_FACTS, TRIP_FACTS } from './trip/facts'

// Thailand is Kaylee's family's country, built in 3D. She lands on the
// Thailand map (thailand-map.md in git history) and taps Agong's shophouse in Bangkok, where she walks
// around, or Krabi or Nan; the places the family loves become activities, one per PR. The first is
// the boat trip (thailand/boat-trip.md (retired; in git history)), the whole loop from Mom's question to her photo on Agong's wall: it earns
// the fiddler crab sticker, and its tap-to-hear facts are on the stamp screen and the passport. The second is the mall
// day at ICONSIAM (thailand/mall-trip.md (retired; in git history)): it earns the pizza slice sticker. The third is the Nan road trip
// (nan-trip.md in git history), the pink mushroom sticker. The fourth is the Koh Samet island trip (thailand/samet-trip.md (retired; in git history)),
// the pink mermaid sticker. The fifth is the sea house (activities/sea-house/), opened from the home screen. Krabi's, Nan's and Koh Samet's pins on the map start those three; Bangkok's pin opens the
// Bangkok map, where the house and ICONSIAM (the mall day) each have a pin.
const meta: PlaceMeta = {
  id: 'thailand',
  name: 'Thailand',
  emoji: '🐘',
  flag: 'thailand',
  friend: { name: 'Agong', img: art.balloon },
  trophyTitle: 'Thailand Explorer',
  // The Thailand map; the house's back button goes there.
  hubHome: 'map',
  activities: [
    { id: 'boat-trip', name: "The Captain's Boat Trip", icon: '🚤', pos: { x: 27, y: 81 }, sticker: { name: 'Fiddler crab', img: art.crab, fact: L.home.sticker } },
    { id: 'mall-trip', name: 'Mall Day at ICONSIAM', icon: '🛝', pos: { x: 43, y: 45 }, sticker: { name: 'Pizza slice', img: art.pizza, fact: L.mall.trip.sticker } },
    { id: 'nan-trip', name: 'Road Trip to Nan', icon: '🚙', pos: { x: 45, y: 14 }, sticker: { name: 'Pink mushroom', img: art.mushroom, fact: L.nan.trip.sticker } },
    { id: 'samet-trip', name: 'Koh Samet Island', icon: '🏝️', pos: { x: 52, y: 62 }, sticker: { name: 'Pink mermaid', img: art.mermaid, fact: L.samet.trip.sticker } },
    // (Opens from its tile on the home screen; it has no pin on the Thailand map.)
    { id: 'sea-house', name: 'The Sea House', icon: '🏠', pos: { x: 62, y: 70 }, sticker: { name: 'Sea house', img: art.seaHouse, fact: L.seaHouse.sticker } },
  ],
  facts: [
    { icon: '👋', label: 'Sawasdee!', say: L.facts.hello },
    { icon: '🐘', label: 'Elephants', say: L.facts.elephant },
    { icon: '💬', label: 'Chang', say: L.facts.chang },
    { icon: '🚩', label: 'Flag', say: L.facts.flag },
    ...TRIP_FACTS,
    // (The passport already has the elephant.)
    ...MALL_FACTS.filter((f) => f.label !== 'Elephants'),
    // (The passport already has driving on the left.)
    ...NAN_FACTS.filter((f) => f.label !== 'Drive on the left'),
    ...SAMET_FACTS,
  ],
  coloringPages: [],
  passportLine: L.passport,
  createdAt: '2026-10-17',
}
export default meta

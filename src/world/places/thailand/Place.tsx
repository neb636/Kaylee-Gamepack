// Thailand: Kaylee's family's country, in 3D. She lands on the Thailand
// map (activities/hub/map/, plan: thailand-map.md in git history) and taps Bangkok, Krabi, Nan or Koh Samet. Bangkok
// opens the Bangkok map (activities/hub/bangkok/): the house (activities/hub/, where
// she walks around, meets her family and pokes everything) and ICONSIAM (the mall day) each have a pin there. The places the family
// loves become activities, five of them, all built and on for Kaylee: the boat trip in Krabi (activities/boat-trip/: the
// bay, the stamp and the fiddler crab sticker); the mall day (activities/mall-trip/: Mom's question, the Veloz,
// ICONSIAM, HarborLand's hall of mini games, the pizza table, home with the pizza box for Agong, the pizza slice
// sticker); the Nan road trip (activities/nan-trip/: the Nan map, the mushroom farm, the rice farm, the salt wells, the
// Nan Mountain Cup, the pink mushroom sticker); and the Koh Samet trip (activities/samet-trip/: the Lost Fireflies
// story, four stops and the fire show, the pink mermaid sticker); and the sea house (activities/sea-house/). The finale (route `party`), the family party, isn't
// built yet: it shows `PartySoon`.
import { lazy, use } from 'react'
import { useStampFlow } from '../../kit/stampFlow'
import { worldLink } from '../../../router'
import { useSections } from '../../kit/sections'
import type { PlaceProps } from '../../types'
import { BoatTrip } from './activities/boat-trip/BoatTrip'
import { kayleeReady } from './characters/kaylee-glb'
import { dadReady } from './characters/dad-glb'
import { momReady } from './characters/mom-glb'
import { Hub } from './activities/hub/Hub'
import { BangkokMap } from './activities/hub/bangkok/BangkokMap'
import { ThaiMap } from './activities/hub/map/ThaiMap'
import HUB_SECTIONS from './activities/hub/sections'
import { isCove } from './activities/hub/cove/list'
import { MallTrip } from './activities/mall-trip/MallTrip'
import { NanTrip } from './activities/nan-trip/NanTrip'
import { PartySoon } from './PartySoon'
import { SeaHouse } from './activities/sea-house/SeaHouse'
import { SametTrip } from './activities/samet-trip/SametTrip'
import { saidYes } from './trip/legs/Ask'
import { MALL_FACTS, NAN_FACTS, SAMET_FACTS, SEA_HOUSE_FACTS, TRIP_FACTS } from './trip/facts'

const Cove = lazy(() => import('./activities/hub/cove/Cove'))

export default function Place(props: PlaceProps) {
  const { meta, activity, backToMap, openActivity } = props
  // Kaylee, Mom and Dad are modelled vinyl toys: their GLBs load before any scene builds (PlaceFrame's Suspense shows
  // Sparkle thinking meanwhile), so every Avatar is her, every Mom the cream unicorn and every Dad the mint one from the
  // first frame.
  use(kayleeReady())
  use(momReady())
  use(dadReady())
  // The boat, Nan and Koh Samet trips end on the Thailand map, after the stamp screen. The mall day ends on Agong's
  // wall: the stamp, then back in the house downstairs, by her photo.
  const stamps = useStampFlow(props, {
    closeIcon: '🏠 ▶',
    closeLabel: (info) => (info.id === 'mall-trip' ? "Back to Agong's house" : 'Back to the map'),
    layer: true,
    facts: (info) => (info.id === 'boat-trip' ? TRIP_FACTS : info.id === 'nan-trip' ? NAN_FACTS : info.id === 'samet-trip' ? SAMET_FACTS : info.id === 'sea-house' ? SEA_HOUSE_FACTS : MALL_FACTS),
    after: (info) => {
      // Opened from the home screen: back there, to the next pick (PlaceFrame).
      if (props.home) return backToMap()
      location.hash = info.id === 'mall-trip' ? worldLink(meta.id, 'hub', 'downstairs', { at: 'photos' }) : worldLink(meta.id, 'hub', 'map')
    },
  })
  if (activity === 'party') return <PartySoon backToMap={backToMap} />
  const info = meta.activities.find((a) => a.id === activity) ?? meta.inTheWorks?.find((a) => a.id === activity)
  // (An activity still in the works has no recorded sticker line.)
  const finish = info ? stamps.finishFor(info, { live: meta.activities.includes(info) }) : () => {}
  const stamp = stamps.overlay
  // Another trip picked on Mom's card inside a trip: it opens straight on its first leg.
  const otherTrip = (id: string) => {
    saidYes.at = performance.now()
    saidYes.trip = id
    openActivity(id)
  }
  if (activity === 'mall-trip' && info) {
    return (
      <>
        <MallTrip home={props.home} onExit={props.home ? backToMap : () => (location.hash = worldLink(meta.id, 'hub', 'bangkok'))} onTrip={otherTrip} onDone={finish} />
        {stamp}
      </>
    )
  }
  // The Nan road trip, from the map's Nan pin.
  if (activity === 'nan-trip' && info) {
    return (
      <>
        <NanTrip home={props.home} onExit={backToMap} onTrip={otherTrip} onDone={finish} />
        {stamp}
      </>
    )
  }
  // The Koh Samet trip, from the map's 🏝️ pin. Home from
  // the island (Mom's photo on Agong's wall), the stamp, then the map. The speedboat home
  // before the island is done (its home picture at Na Dan pier) goes back to the map, the trip kept.
  if (activity === 'samet-trip' && info) {
    return (
      <>
        <SametTrip onDone={finish} onExit={backToMap} />
        {stamp}
      </>
    )
  }
  // The sea house on stilts: hers to fix, decorate and live in, with Mom and Dad (from its home screen tile: no pin on the map).
  if (activity === 'sea-house' && info) {
    return (
      <>
        <SeaHouse onDone={finish} />
        {stamp}
      </>
    )
  }
  if (activity === 'boat-trip' && info) {
    return (
      <>
        <BoatTrip home={props.home} onExit={backToMap} onDone={finish} />
        {stamp}
      </>
    )
  }
  return <Home {...props} />
}

/** No activity: the Thailand map, the Bangkok map (its Bangkok pin), or (a house link: arrive, street, downstairs,
 *  ...) the Thailand house. */
function Home(props: PlaceProps) {
  const { start } = useSections(HUB_SECTIONS)
  if (start === 'bangkok') return <BangkokMap {...props} />
  if (isCove(start)) return <Cove start={start} />
  return start && start !== 'map' ? <Hub {...props} /> : <ThaiMap {...props} />
}

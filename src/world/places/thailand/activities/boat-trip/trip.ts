// The boat trip as a trip (trip/types.ts): Mom, Dad and Kaylee, Aunty Sri's van to the airport, a window seat to Krabi,
// then the Krabi map (map/), where she picks the elephants, the longtail at the pier or Khaothong Hill. Pure data.
import { L } from '../../lines'
import { PLACES } from '../../trip/outline'
import type { TripDef } from '../../trip/types'
import type { BoatSection } from './sections'

export const BOAT_TRIP: TripDef = {
  id: 'boat-trip',
  who: ['ji', 'nick'],
  pack: { hint: 'sun', fits: 5 },
  legs: [
    { kind: 'van', driver: 'sri' },
    { kind: 'airport' },
    { kind: 'fly', from: PLACES.bangkok, to: PLACES.krabi, seat: 'window' },
  ],
  // The window seat's whole ride in seconds; on a replay (she has done the trip before) it's shorter.
  caps: { fly: 35, replayFly: 24 },
  arrive: 'pier',
  // (Dad, 2026-10-20: the rest of the family stay in.)
  goodbye: 'parents',
  gift: 'photo',
  lines: {
    ready: L.trip.goodbye.van,
    horn: L.trip.goodbye.horn,
    home: L.home.sri,
    agong: L.home.agong,
    thanks: L.home.thanks,
    cousins: { gan: L.home.gan, ken: L.home.ken, bb: L.home.bb },
    pick: L.home.pick,
    give: L.home.give,
  },
}

/** Which 3D world each section runs in (one mount each; switching worlds goes behind the boarding pass). */
export type TripWorld = 'house' | 'airport' | 'plane' | 'map' | 'bay' | 'race' | 'chang' | 'truck' | 'hill'
export const WORLD_OF: Record<BoatSection, TripWorld> = {
  invite: 'house',
  pack: 'house',
  goodbye: 'house',
  airport: 'airport',
  takeoff: 'plane',
  fly: 'plane',
  land: 'plane',
  map: 'map',
  chang: 'chang',
  sign: 'chang',
  drinks: 'chang',
  boardwalk: 'chang',
  feed: 'chang',
  favorites: 'chang',
  lamyai: 'chang',
  splash: 'chang',
  truck: 'truck',
  summit: 'truck',
  hill: 'hill',
  juices: 'hill',
  clouds: 'hill',
  stars: 'hill',
  pier: 'bay',
  bay: 'bay',
  village: 'bay',
  cave: 'bay',
  hong: 'bay',
  race: 'race',
  podium: 'race',
  nail: 'bay',
  sunset: 'bay',
  home: 'house',
}

/** The legs on the boarding pass, each punched when she finishes it. */
export const PASS: { id: BoatSection; icon: string; label: string }[] = [
  { id: 'pack', icon: '🧳', label: 'Pack' },
  { id: 'goodbye', icon: '🚐', label: 'Goodbye' },
  { id: 'airport', icon: '🛄', label: 'Airport' },
  { id: 'fly', icon: '✈️', label: 'Fly' },
  { id: 'pier', icon: '🚤', label: 'Boat' },
  { id: 'chang', icon: '🐘', label: 'Elephants' },
  { id: 'hill', icon: '🌅', label: 'Sunset' },
  { id: 'home', icon: '🏠', label: 'Home' },
]
/** Krabi's places, done in any order (the `been` param): the boarding pass's leg for each. */
export type Been = 'chang' | 'bay' | 'hill'
export const BEEN: Been[] = ['chang', 'bay', 'hill']
export const LEG_OF_BEEN: Record<Been, BoatSection> = { chang: 'chang', bay: 'pier', hill: 'hill' }
/** A punch on the boarding pass for the leg a section belongs to (home's is never punched: the stamp is its end). */
export const PUNCH: Partial<Record<BoatSection, BoatSection>> = { pack: 'pack', goodbye: 'goodbye', airport: 'airport', takeoff: 'fly', fly: 'fly', land: 'fly', home: 'home' }

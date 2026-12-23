// Captain Kaylee's boat trip (plan: planning/around-the-world/thailand/boat-trip.md (retired; in git history)). It runs the trip's legs in order,
// each its own 3D world in the shared view:
//
//   invite, pack, goodbye   Agong's own house (activities/hub/house.ts) with the trip's plugin (trip/legs/house-plugin.ts):
//                           Mom asks (Ask.tsx) by the elephant map, packing (with the suitcase card and ✅ here),
//                           the goodbye at the shutter and Aunty Sri's van
//   airport                 the van pulls away and they're at the airport: the x-ray belt (trip/legs/airport.ts)
//   takeoff, fly, land      the window seat (trip/legs/plane.ts), down into Krabi, then
//   map                     the Krabi map (map/, notes: krabi-map.md in git history), the trip's hub: a toy diorama of
//                           Krabi and Phang Nga Bay in the sky. She taps a pin to go to Baan Chang or the
//                           pier (either first), comes back to the map after each (its stamp lands), and after one the
//                           airport opens: the tiny plane takes off for home (endTrip). Away from the map, the top-left
//                           button and the browser's Back go back to it
//   pier ... sunset         Phang Nga Bay by longtail boat (bay/bay.ts and its parts): the ribbons, open water, the
//                           village, the cave and the hong, the Nail Island photo, the sunset ride back; at the pier her
//                           album opens and a big 🗺️ takes her back to the Krabi map
//   truck, hill ... stars   Khaothong Hill: the hill's truck up from the parking lot, a short film (ride/ride.ts),
//                           then a cafe on a cliff over the bay (hill/hill.ts), where she dips a french fry in juice
//                           and paints the sunset
//   chang ... splash        Baan Chang Cafe in Krabi (chang/chang.ts, plan: thailand/baan-chang.md (retired; in git history)): the
//                           songthaew to the entrance and a pose photo at the bamboo sign (🥤 after it), the cafe,
//                           where she makes her chocolate milk (chang/cafe.ts; a big 🐘 when it's ready), down the
//                           boardwalk to the elephants' yard, where she holds bananas and sugarcane out to the trunks;
//                           then their favorites, Lamyai and Khanom's sneaky sips, and the rainbow splash (Dad's photo
//                           and Khanom's sticker, then 🗺️ back to the Krabi map, after a video of real elephants,
//                           chang/video.ts). `been` says which of Krabi's two places are done
//   race, podium            through the bay's rainbow gate (bay/race-gate.ts), behind a checkered flag: the boat race
//                           in its own lagoon (race/race.ts, its screen race/RaceLayer.tsx), three laps against the
//                           village kids and the macaque; she always wins, lifts the trophy on the podium (it goes in
//                           her Trophy Room and rides in the bow), and 🚤 takes her back out of the gate
//   (the end)               The airport on the Krabi map ends the trip (endTrip): her best photo goes on Agong's wall
//                           by itself, then the stamp, and back to the Thailand map. The Thailand map's Krabi pin opens
//                           straight on the Krabi map.
//   home                    (only its links now) Agong's house again (the plugin's `home` leg): the flight home, Aunty Sri's van at the door,
//                           the photo she picks (PhotoFan.tsx) goes on Agong's wall (saved on the iPad, trip/wall-photos.ts),
//                           the cousins look up from their phones, and the stamp (onDone)
//
// Everyone speaks in their own recorded voice (lines.ts; trip/legs/Guide.tsx shows the words with who said them, and
// Sparkle in the corner). Between legs the boarding pass slides up and hides the next world being built. From the
// moment the suitcase clicks shut Kaylee wears what she packed, in every leg and in the bay. What she packs (`packed`) rides along the whole
// trip (the URL param, then what she saved); in the bay her ribbons, the stops she visited, her photos and the stickers
// she found ride along in the URL too. The trip saves after each leg (useSaved), and saying yes to Mom again offers to
// keep going from there; after her first whole trip it offers 🧳 the whole trip again or 🚤 straight to the boat with what
// she packed last time, and the flight is shorter (`replay=1` in a link plays it that way). A `home` link without
// photos from the bay builds the bay behind the boarding pass first and takes a fresh Nail Island photo.
import { HudButton } from '../../../../kit/Hud'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { WebGLRenderer } from 'three'
import { sounds, useSaved, type Line, useTimers } from '../../../../../sdk'
import { useSections } from '../../../../kit/sections'
import { VideoBreak } from '../../../../kit/Theater'
import { awardTrophy } from '../../../../../sdk/trophies'
import { L } from '../../lines'
import { Anchors } from '../../../../engine3d/Anchors'
import { flag } from '../../../../engine3d/flags'
import { FLAGS, useFlag } from '../../../../../flags'
import { View3D, type RenderMode, type World3D } from '../../../../engine3d/View3D'
import { ANCHORS as HOUSE_ANCHORS, House } from '../hub/house'
import { AIRPORT_ANCHORS, Airport } from '../../trip/legs/airport'
import { Ask, justSaidYes, saidYes } from '../../trip/legs/Ask'
import { BoardingPass, type PassChoice } from '../../trip/legs/BoardingPass'
import { TripGuide, WHO, type TripGuideHandle } from '../../trip/legs/Guide'
import { TRIP_HOUSE_ANCHORS, TripHouse, type HouseLeg, type Phase } from '../../trip/legs/house-plugin'
import { PackCard } from '../../trip/legs/PackCard'
import { PLANE_ANCHORS, PlaneRide, type FlySection } from '../../trip/legs/plane'
import type { LegEvents } from '../../trip/legs/stage'
import { DEFAULT_PACKED, formatPacked, parsePacked } from '../../trip/packing'
import { addWallPhoto, newestByTrip, shrinkPhoto, today, useWallPhotos } from '../../trip/wall-photos'
import { Album, PhotoDrop, StickerFlight, type AlbumPhoto } from './bay/Album'
import { ARROW_ICONS, Bay, BAY_ANCHORS, type BayStart } from './bay/bay'
import { CRITTERS, STICKERS, type CritterId, type StickerId } from './bay/critters'
import type { PhotoKind, Stop } from './bay/part'
import { PoseButtons } from './bay/PoseButtons'
import { Chang, CHANG_ANCHORS, type ChangSection } from './chang/chang'
import { ChangDebug } from './chang/ChangDebug'
import { ChangLayer } from './chang/ChangLayer'
import { CHANG_VIDEO } from './chang/video'
import { isStraw, type StrawColor } from './chang/layout'
import { Debug } from './Debug'
import { HILL_ANCHORS, HillTerrace } from './hill/hill'
import type { HillSection } from './hill/layout'
import type { FilmState } from '../../../../engine3d/film'
import { FilmOverlay } from '../../../../engine3d/FilmOverlay'
import { TRUCK_ANCHORS, TruckRide } from './ride/ride'
import { KrabiMap } from './map/KrabiMap'
import type { PlaceId as MapPlace } from './map/layout'
import { useInnerBack } from '../../../../kit/innerBack'
import { useTopLeft } from '../../../../kit/topLeft'
import { ends } from '../../../../ends'
import { useOnCard } from '../../../../home/from-home'
import { MapIcon } from '../../../../HomeIcons'
import { PhotoFan } from './PhotoFan'
import { Race, RACE_ANCHORS, type RaceHud, type RaceSection } from './race/race'
import { RACE_TROPHY, RaceFlag, RaceLayer } from './race/RaceLayer'
import BOAT_SECTIONS, { type BoatSection } from './sections'
import { BEEN, BOAT_TRIP, LEG_OF_BEEN, PASS, PUNCH, WORLD_OF, type Been, type TripWorld } from './trip'

/** Where the trip picks up next time (the start of a leg), and what was in her suitcase. */
interface Progress {
  at: BoatSection | null
  packed: string
  /** Whole trips done, Mom's question to the photo on Agong's wall (after the first, replays are shorter). */
  trips?: number
  /** Krabi's places done on this trip (the pier, then 🐘 still to come; cleared at home). */
  been?: Been[]
}
const RESUME: BoatSection[] = ['goodbye', 'airport', 'takeoff', 'map', 'chang', 'pier', 'truck', 'summit', 'hill']
const RESUME_AT: Partial<Record<BoatSection, BoatSection>> = {
  fly: 'takeoff',
  land: 'takeoff',
  sign: 'chang',
  drinks: 'chang',
  boardwalk: 'chang',
  feed: 'chang',
  favorites: 'chang',
  lamyai: 'chang',
  splash: 'chang',
  bay: 'pier',
  village: 'pier',
  cave: 'pier',
  hong: 'pier',
  race: 'pier',
  podium: 'pier',
  nail: 'pier',
  sunset: 'pier',
  juices: 'hill',
  clouds: 'hill',
  stars: 'hill',
}
const DEFAULT_RIBBONS = BOAT_SECTIONS.params.ribbons.default
/** A comma list from the URL, kept to the values it may have. */
const list = <T extends string>(s: string | null, ok: readonly T[]) => (s ?? '').split(',').filter((x): x is T => (ok as readonly string[]).includes(x))
const STOPS: Stop[] = ['village', 'cave', 'race']
const KINDS: PhotoKind[] = ['village', 'hong', 'nail']
const GLOWS = Object.keys(ARROW_ICONS)

/** The trip's flight (the plane leg flies its route). */
const FLIGHT = BOAT_TRIP.legs.find((l) => l.kind === 'fly') as { from: [number, number]; to: [number, number] }

/** The boarding pass's leg for a section (the bay's sections are all the boat, Baan Chang's all the elephants). */
const legOf = (s: BoatSection) => PUNCH[s] ?? (WORLD_OF[s] === 'bay' ? 'pier' : WORLD_OF[s] === 'chang' ? 'chang' : WORLD_OF[s] === 'hill' || WORLD_OF[s] === 'truck' ? 'hill' : null)
/** The legs already punched before `next` (leaving out the one being punched now). Krabi's places go in any
 *  order, so each counts only once `been` says it's done. */
function doneBefore(legs: typeof PASS, next: BoatSection, punch: string | null, been: Been[]) {
  // (The Krabi map comes after the way there: everything up to Krabi's places is done.)
  const upto = legs.findIndex((p) => p.id === (next === 'map' ? 'pier' : legOf(next)))
  const krabi = BEEN.map((b) => LEG_OF_BEEN[b])
  const before = legs.slice(0, Math.max(0, upto)).map((p) => p.id).filter((id) => !krabi.includes(id))
  return [...before, ...been.map((b) => LEG_OF_BEEN[b])].filter((id) => id !== punch && id !== legOf(next) && legs.some((p) => p.id === id))
}

const ANCHORS_OF: Record<TripWorld, typeof BAY_ANCHORS> = {
  // (No name pills on the trip: the whole family crowds round at the goodbye and coming home, and the guide's bubble
  // says who's talking.)
  house: [...HOUSE_ANCHORS.map((a) => ({ ...a, name: undefined, thai: undefined })), ...TRIP_HOUSE_ANCHORS],
  airport: AIRPORT_ANCHORS,
  plane: PLANE_ANCHORS,
  // (The Krabi map is its own screen, KrabiMap.tsx, with its own anchors.)
  map: [],
  bay: BAY_ANCHORS,
  race: RACE_ANCHORS,
  chang: CHANG_ANCHORS,
  truck: TRUCK_ANCHORS,
  hill: HILL_ANCHORS,
}

/** `home`: she came by a card on the home screen, so the way back is there. */
export function BoatTrip({ home, onExit, onDone }: { home?: boolean; onExit: () => void; onDone: () => void }) {
  const timers = useTimers()
  const { start, enter } = useSections(BOAT_SECTIONS)
  // Khaothong Hill is behind a flag: off, it isn't on the Krabi map or the boarding pass. (Its own links still open it.)
  const hillOn = useFlag(FLAGS.khaothongHill)
  const [stored, setSaved] = useSaved<Progress>('thailand-boat-trip', { at: null, packed: DEFAULT_PACKED })
  // A trip saved before a leg was cut (Aunty Sri's car ride) starts over.
  const saved = stored.at && !(stored.at in WORLD_OF) ? { ...stored, at: null } : stored
  const first: BoatSection = start ?? 'invite'
  // She has been on the whole trip before (or the link says so): replays go straight to the fun.
  const [replay] = useState(() => flag('replay') === '1' || (saved.trips ?? 0) > 0)
  /** Her last painted sky from Khaothong Hill (a tiny picture): it hangs over the hill on the Krabi map. */
  const [sunset, setSunset] = useSaved<string | null>('thailand-hill-sunset', null)
  const [wallPhotos, setWallPhotos] = useWallPhotos()
  // A `packed` link sets what's in the suitcase; otherwise a new packing starts empty and later legs use what she
  // packed last time.
  const [packed, setPacked] = useState<string[]>(() => {
    const url = flag('packed')
    return parsePacked(url ?? (first === 'invite' || first === 'pack' ? '' : saved.packed))
  })
  const [section, setSection] = useState<BoatSection>(first)
  const legs = hillOn || legOf(section) === 'hill' ? PASS : PASS.filter((p) => p.id !== 'hill')
  // A `home` link: the bay builds first (behind the boarding pass) to take her photos, then home.
  const prep = useRef(first === 'home')
  const [mount, setMount] = useState<{ world: TripWorld; section: BoatSection; key: number }>(() => (prep.current ? { world: 'bay', section: 'nail', key: 0 } : { world: WORLD_OF[first], section: first, key: 0 }))
  const [mode, setMode] = useState<RenderMode>('webgl')
  const [pass, setPass] = useState<{ punch: string | null; done: string[]; choices?: PassChoice[]; flag?: boolean } | null>(() => (prep.current ? { punch: null, done: legs.map((p) => p.id).filter((id) => id !== 'home') } : null))
  /** Back at the pier at sunset: the way home is open. */
  const [atPier, setAtPier] = useState(false)
  const [landed, setLanded] = useState(false)
  const [phase, setPhase] = useState<Phase | null>(null)
  // Her photos fan out once Agong has asked for his (the fan would cover his words).
  const [fanReady, setFanReady] = useState(false)
  useEffect(() => {
    if (phase !== 'pick') return setFanReady(false)
    const t = timers.later(() => setFanReady(true), 2000)
    return () => clearTimeout(t)
  }, [phase])
  const [flash, setFlash] = useState(0)
  /** On the Krabi map: the place she just came back from (its stamp lands). */
  const [mapFrom, setMapFrom] = useState<MapPlace | null>(null)
  // The bay: her ribbons, the stops she's been to, the album's photos and stickers.
  const [ribbons, setRibbons] = useState<string[]>(() => list(flag('ribbons'), ['pink', 'butter', 'mint', 'sky', 'lavender', 'hotpink']).slice(0, 3))
  const tied = useRef(flag('ribbons') !== null)
  // (A podium link: she has won the race.)
  const [stops, setStops] = useState<Stop[]>(() => [...new Set([...list(flag('stops'), STOPS), ...(first === 'podium' ? (['race'] as Stop[]) : [])])])
  const [photos, setPhotos] = useState<AlbumPhoto[]>([])
  const [found, setFound] = useState<StickerId[]>(() => list(flag('found'), STICKERS))
  // Krabi's places done (a link's, else the trip she's picking up again).
  // (The Krabi map from the Thailand map, no `been` in the link: the places she'd done on this trip so far.)
  const [been, setBeen] = useState<Been[]>(() => list(flag('been') ?? (start && start !== 'map' ? '' : (saved.been ?? []).join(',')), BEEN))
  // Baan Chang: how many foods the elephants have had (a link's bellies are that round).
  const [fed, setFed] = useState(() => Math.max(0, Math.floor(Number(flag('fed') ?? 0)) || 0))
  // Her straw from the cafe (it's in her glass in the yard), and whether her chocolate milk is ready (the 🐘 shows).
  const [straw, setStraw] = useState<StrawColor>(() => {
    const s = flag('straw')
    return isStraw(s) ? s : 'pink'
  })
  // Baan Chang's way on is open (ChangLayer's button).
  const [onward, setOnward] = useState(false)
  // After the splash, the way on plays the real elephants' video first (chang/video.ts), then leaves for here.
  const [changVideo, setChangVideo] = useState(false)
  // The drink is made, or the elephants are fed and splashed: that game is done.
  useEffect(() => {
    if (onward && (section === 'drinks' || section === 'splash')) ends.finished()
  }, [onward, section])
  const [albumOpen, setAlbumOpen] = useState(false)
  const [bump, setBump] = useState(0)
  const [flights, setFlights] = useState<{ key: number; id: StickerId; x: number; y: number }[]>([])
  const [drops, setDrops] = useState<{ key: number; src: string }[]>([])
  const guideRef = useRef<TripGuideHandle>(null)
  // The boat race: what its screen shows, the minimap's dots, and whether the bay is being built for the way back out
  // of its gate.
  const [raceHud, setRaceHud] = useState<RaceHud | null>(null)
  const mapEls = useRef(new Map<string, SVGElement>())
  const fromRace = useRef(false)
  /** Races won this visit (a rematch skips the kids' "race you!"). */
  const raced = useRef(0)
  // A race link's lap (read once: the address bar drops it as soon as the trip starts).
  const [lapLink] = useState(() => Number(flag('lap') ?? 1))
  const arrowEls = useRef(new Map<string, HTMLElement>())
  // A link into the bay with photos: they're staged and taken when the bay is first built (a `home` link's and a
  // `sunset` link's too, with at least the Nail Island's, so there's always one to give Agong).
  const linkPhotos = useRef(((): PhotoKind[] => {
    const asked = list(flag('photos'), KINDS)
    if (asked.length || (!prep.current && start !== 'sunset')) return WORLD_OF[start ?? 'invite'] === 'bay' || prep.current ? asked : []
    return ['nail']
  })())
  const prepWant = useRef(linkPhotos.current.length)
  const worldRef = useRef<World3D | null>(null)
  const tripRef = useRef<TripHouse | null>(null)
  const hintRef = useRef<HTMLDivElement>(null)
  // The truck up Khaothong Hill is a film: what's on, and the words being said.
  const [film, setFilm] = useState<FilmState | null>(null)
  const [filmLine, setFilmLine] = useState<Line | null>(null)
  const state = useRef({ section, packed, mount, busy: false, saved, ribbons, stops, photos, found, fed, straw, been })
  state.current = { ...state.current, section, packed, mount, saved, ribbons, stops, photos, found, fed, straw, been }
  // Read once, when the world opens.
  const [debug] = useState(() => flag('debug') !== null)

  const params = (ids: string[]) => {
    const st = state.current
    return {
      packed: formatPacked(ids) || DEFAULT_PACKED,
      ribbons: st.ribbons.length ? st.ribbons.join(',') : DEFAULT_RIBBONS,
      stops: st.stops.join(','),
      // (Only the bay's: Baan Chang's photos can't be taken again from a link.)
      photos: [...new Set(st.photos.map((p) => p.kind).filter((k) => KINDS.includes(k)))].join(','),
      been: WORLD_OF[st.section] === 'house' ? undefined : st.been.join(','),
      found: st.found.join(','),
      fed: WORLD_OF[st.section] === 'chang' ? String(st.fed) : undefined,
      straw: WORLD_OF[st.section] === 'chang' ? st.straw : undefined,
      replay: replay ? '1' : '',
    }
  }
  useEffect(() => enter(first, first === 'invite' ? (replay ? { replay: '1' } : {}) : params(packed)), [])
  // The address bar keeps up with what she's done in the bay.
  const ready = useRef(false)
  useEffect(() => {
    if (!ready.current) {
      ready.current = true
      return
    }
    const world = WORLD_OF[state.current.section]
    if (world === 'bay' || world === 'chang' || world === 'truck' || world === 'hill') enter(state.current.section, params(state.current.packed))
  }, [ribbons, stops, photos, found, fed, straw, been])

  // Someone says something, out loud (Sparkle in the corner shows the words for Dad). Not while the bay is only
  // building behind the boarding pass for a `home` link.
  const say = (l: Line) => !prep.current && guideRef.current?.speak(l)

  const moveTo = (s: BoatSection) => {
    if (prep.current) return
    setSection(s)
    enter(s, s === 'invite' ? {} : params(state.current.packed))
  }

  /** A leg is over: the boarding pass slides up (punching that leg), the next world is built behind it, and it goes.
   *  In and out of the boat race, a checkered flag instead. */
  const finish = (next: BoatSection, punchLeg?: string | null, flagCover = false) => {
    const st = state.current
    if (st.busy) return
    st.busy = true
    const from = st.section
    const punch = punchLeg !== undefined ? punchLeg : legOf(from)
    setPass({ punch, done: doneBefore(legs, next, punch, st.been), flag: flagCover })
    if (WORLD_OF[next] !== 'race') setRaceHud(null)
    // (Kept until the next leg: React may build a world twice in development.)
    if (next !== 'bay') fromRace.current = false
    const at = RESUME.includes(next) ? next : (RESUME_AT[next] ?? null)
    if (at) setSaved((p) => ({ ...p, at, packed: formatPacked(st.packed), been: st.been }))
    const old = worldRef.current
    timers.later(() => {
      const world = WORLD_OF[next]
      if (world === st.mount.world && world === 'house') tripRef.current?.goTo(next as HouseLeg)
      else setMount((m) => ({ world, section: next, key: m.key + 1 }))
      setLanded(false)
      prep.current = false
      moveTo(next)
      // Away once the new world has drawn its first frame (or after a while, whatever happens).
      const t0 = performance.now()
      const wait = timers.every(() => {
        const w = worldRef.current
        // (The Krabi map is its own screen with its own loading cover: the pass can go as soon as it's mounted.)
        const ready = world === 'map' || (w && (w !== old || world === 'house') && w.stats.fps > 0)
        if ((ready && performance.now() - t0 > 700) || performance.now() - t0 > 2600) {
          clearInterval(wait)
          setPass(null)
          state.current.busy = false
        }
      }, 100)
    }, 900)
  }

  /** She said yes to Mom: straight to packing; or, with a trip half done or after her first whole trip, where to
   *  start (🧳 a new trip, the next leg's icon to keep going, 🚤 straight to the boat). */
  const yes = () => {
    if (state.current.busy) return
    const at = state.current.saved.at
    const half = at && at !== 'pack' ? at : null
    if (!half && !replay) {
      tripRef.current?.startPack()
      return
    }
    const choices: PassChoice[] = [{ label: 'A new trip', icon: '🧳', on: () => choose('again') }]
    if (half && half !== 'pier') choices.push({ label: 'Keep going', icon: half === 'map' ? '🗺️' : (legs.find((p) => p.id === legOf(half))?.icon ?? '🧳'), on: () => choose('resume') })
    if (replay || half === 'pier') choices.push({ label: 'Straight to the boat', icon: '🚤', on: () => choose('boat') })
    if (replay && half !== 'chang') choices.push({ label: 'Straight to the elephants', icon: '🐘', on: () => choose('chang') })
    setPass({ punch: null, done: half ? doneBefore(legs, half, null, state.current.saved.been ?? []) : [], choices })
    if (choices.length > 1 && choices.at(-1)!.icon === '🚤') timers.later(() => say(L.home.again), 600)
  }
  // Mom asks in her room (the trip's first section); a yes back in the house goes straight on to packing.
  const asking = mode === 'webgl' && section === 'invite' && phase === 'invite' && !pass
  useEffect(() => {
    if (phase !== 'invite' || !justSaidYes()) return
    saidYes.at = 0
    const t = timers.later(yes, 300)
    return () => clearTimeout(t)
  }, [phase])

  const choose = (how: 'again' | 'resume' | 'boat' | 'chang') => {
    sounds.pop()
    // A new trip (or straight to one place) starts with nothing done in Krabi; keeping going, what was (🚤 with a trip
    // saved at the pier is keeping going too: the elephants she has fed stay done).
    const keep = how === 'resume' || (how === 'boat' && state.current.saved.at === 'pier')
    const b = keep ? (state.current.saved.been ?? []) : []
    setBeen(b)
    state.current.been = b
    if (how === 'again') {
      setPass(null)
      setPacked([])
      tripRef.current?.startPack()
      return
    }
    // Keep going from the leg she stopped at, or straight to the pier (or the elephants) with what she packed last time.
    const at = how === 'boat' ? 'pier' : how === 'chang' ? 'chang' : state.current.saved.at!
    setPacked(parsePacked(state.current.saved.packed))
    state.current.packed = parsePacked(state.current.saved.packed)
    setPass(null)
    timers.later(() => finish(at), 50)
  }

  const t0 = useRef(performance.now())
  /** Krabi's places done: one more (the address bar and the next save keep it). */
  const addBeen = (b: Been) => {
    const next = state.current.been.includes(b) ? state.current.been : [...state.current.been, b]
    state.current.been = next
    setBeen(next)
    return next
  }

  /** Back at the pier at sunset: the boarding pass's punch for the boat, then her album opens by itself. */
  const docked = () => {
    ends.finished()
    sounds.sparkle()
    setPass({ punch: 'pier', done: doneBefore(legs, 'home', 'pier', addBeen('bay')) })
    timers.later(() => {
      setPass(null)
      setAlbumOpen(true)
      setAtPier(true)
    }, 2400)
  }

  /** Baan Chang is still to do. */
  const changNext = !been.includes('chang')
  // At the pier, nothing done for ~8 s, Baan Chang still to do: Sparkle says the elephants are waiting (the pulsing 🗺️
  // goes back to the map, where they are). Twice at most; a finger held down (driving back out for more sunset) counts
  // as playing.
  useEffect(() => {
    if (!atPier || mount.world !== 'bay' || !changNext) return
    let last = performance.now()
    let down = false
    let said = 0
    const press = () => ((down = true), (last = performance.now()))
    const lift = () => ((down = false), (last = performance.now()))
    window.addEventListener('pointerdown', press)
    window.addEventListener('pointerup', lift)
    window.addEventListener('pointercancel', lift)
    const id = timers.every(() => {
      if (down) last = performance.now()
      if (said >= 2 || performance.now() - last < 8000) return
      last = performance.now() + 12000
      said++
      say(L.chang.waiting)
    }, 1000)
    return () => {
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('pointerup', lift)
      window.removeEventListener('pointercancel', lift)
      clearInterval(id)
    }
  }, [atPier, mount.world, changNext])

  /** The trip is over (✈️🏠): her best photo goes on Agong's wall by itself (the Nail Island's, else the newest that
   *  isn't a selfie), the trip counts as done, then the stamp and back to the Thailand map (Place.tsx). */
  const endTrip = () => {
    const st = state.current
    if (st.busy || finished.current) return
    finished.current = true
    const ps = st.photos
    const best = ps.find((p) => p.kind === 'nail') ?? [...ps].reverse().find((p) => p.kind !== 'selfie') ?? ps.at(-1)
    if (best) void shrinkPhoto(best.src).then((small) => setWallPhotos((list) => addWallPhoto(list, { trip: 'boat-trip', src: small, at: today() })))
    setSaved((p) => ({ at: null, packed: formatPacked(st.packed) || p.packed, trips: (p.trips ?? 0) + 1 }))
    sounds.sparkle()
    onDone()
  }
  /** The big 🗺️ at the pier: back to the Krabi map, where the boat's stamp lands. */
  const pierToMap = () => {
    if (!atPier) return
    sounds.pop()
    setAtPier(false)
    setAlbumOpen(false)
    setMapFrom('pier')
    finish('map', null)
  }
  /** After the splash (and the elephants' video): back to the Krabi map, where Baan Chang's stamp lands. */
  const leaveChang = () => {
    if (state.current.busy) return
    setOnward(false)
    setAlbumOpen(false)
    addBeen('chang')
    setMapFrom('chang')
    finish('map', 'chang')
  }
  /** Her sunset is done: back to the Krabi map, where the hill's stamp lands and her sky hangs over it. */
  const leaveHill = () => {
    if (state.current.busy) return
    setOnward(false)
    setAlbumOpen(false)
    addBeen('hill')
    setMapFrom('hill')
    finish('map', 'hill')
  }
  /** A place picked on the Krabi map (its pin tapped): that part of the trip, or (the airport) home. */
  const fromMap = (place: 'chang' | 'pier' | 'hill' | 'airport') => {
    if (place === 'airport') return endTrip()
    // (The hill starts with its truck, down in the parking lot.)
    finish(place === 'hill' ? 'truck' : place, null)
  }
  // Away from the Krabi map (at Baan Chang, in the bay, at the race, up on the hill): the top-left button and the browser's Back go back
  // to the map, not off to the Thailand map. (Not on the way there or at home.) Still in the part her card on the home screen opened: both go home instead.
  const onCard = useOnCard(home, first, section === 'map')
  const awayFromMap = !onCard && mode === 'webgl' && (mount.world === 'bay' || mount.world === 'chang' || mount.world === 'race' || mount.world === 'truck' || mount.world === 'hill') && !prep.current
  const backToMap = () => {
    if (state.current.busy) return
    sounds.pop()
    setAtPier(false)
    setAlbumOpen(false)
    setChangVideo(false)
    setMapFrom(null)
    finish('map', null)
  }
  useInnerBack(awayFromMap, backToMap)
  useTopLeft(
    awayFromMap
      ? {
          icon: (
            <span style={{ width: '58%', height: '58%' }}>
              <MapIcon color="var(--lavender-dark)" />
            </span>
          ),
          label: 'Back to the Krabi map',
          onBack: backToMap,
        }
      : null,
  )
  /** A photo for the album (the bay's, the race's, Baan Chang's): at most 12, the oldest selfie goes first. */
  const addPhoto = (kind: PhotoKind, src: string) =>
    setPhotos((ps) => {
      const n = (ps[ps.length - 1]?.n ?? 0) + 1
      let next = [...ps, { n, kind, src }]
      while (next.length > 12) {
        const i = next.findIndex((p) => p.kind === 'selfie')
        next = next.filter((_, k) => k !== (i >= 0 && i < next.length - 1 ? i : 0))
      }
      return next
    })

  // Home: the photo she picked goes on Agong's wall (saved on the iPad), the trip counts as done, then the stamp.
  const chosen = useRef<string | null>(null)
  const finished = useRef(false)
  useEffect(() => {
    if (section !== 'home') return
    if (phase === 'gather' && chosen.current && !finished.current) {
      finished.current = true
      const src = chosen.current
      void shrinkPhoto(src).then((small) => setWallPhotos((list) => addWallPhoto(list, { trip: 'boat-trip', src: small, at: today() })))
      setSaved((p) => ({ at: null, packed: formatPacked(state.current.packed) || p.packed, trips: (p.trips ?? 0) + 1 }))
    }
    if (phase === 'home') {
      const t = timers.later(onDone, 1800)
      return () => clearTimeout(t)
    }
  }, [phase, section])
  // A `home` link: once the bay has taken the photos it was asked for, on home.
  useEffect(() => {
    if (prep.current && prepWant.current && photos.length >= prepWant.current) finish('home', null)
  }, [photos])

  const leg: LegEvents & { flash(): void } = {
    say,
    section: (s) => moveTo(s as BoatSection),
    done: (next) => finish(next as BoatSection),
    flash: () => setFlash((n) => n + 1),
  }

  const make = (renderer: WebGLRenderer): World3D => {
    const { world, section: s } = state.current.mount
    const items = state.current.packed
    let w: World3D & { setHintElement?(el: HTMLElement | null): void }
    if (world === 'house') {
      const trip = new TripHouse(s as HouseLeg, items, {
        say,
        phase: setPhase,
        section: (x) => moveTo(x),
        done: (next) => finish(next as BoatSection),
        packed: (ids) => {
          state.current.packed = ids
          setPacked(ids)
          enter(state.current.section, params(ids))
        },
        flash: () => setFlash((n) => n + 1),
      }, BOAT_TRIP, replay)
      tripRef.current = trip
      trip.setHintElement(() => hintRef.current)
      // Coming home: last trip's photo is still on the wall, until Agong hangs the new one.
      trip.setWall(newestByTrip(wallPhotos).get('boat-trip')?.src ?? null)
      w = new House(renderer, { section: s === 'goodbye' || s === 'home' ? 'street' : 'upstairs' }, { onSpot: () => {}, onArrived: () => {} }, trip)
    } else if (world === 'airport') w = new Airport(renderer, leg, items)
    else if (world === 'plane') w = new PlaneRide(renderer, leg, s as FlySection, items, FLIGHT, replay ? (BOAT_TRIP.caps.replayFly ?? BOAT_TRIP.caps.fly) : BOAT_TRIP.caps.fly, 'krabi')
    else if (world === 'chang') {
      setOnward(false)
      w = new Chang(
        renderer,
        {
          ...leg,
          fed: setFed,
          straw: setStraw,
          ready: setOnward,
          flash: () => setFlash((n) => n + 1),
          photo: (kind, src) => {
            addPhoto(kind, src)
            setDrops((d) => [...d, { key: performance.now(), src }])
          },
          sticker: (x, y) => {
            setFound((f) => (f.includes('elephant') ? f : [...f, 'elephant']))
            setFlights((f) => [...f, { key: performance.now() + Math.random(), id: 'elephant', x, y }])
          },
        },
        s as ChangSection,
        items,
        state.current.fed,
        state.current.straw,
      )
    }
    else if (world === 'truck') {
      // (The hill is one leg on the boarding pass: it's punched when her sunset is done.)
      w = new TruckRide(renderer, { packed: items, summit: s === 'summit' }, {
        ...leg, state: setFilm, line: setFilmLine,
        section: () => {
          moveTo('summit')
          setSaved((p) => ({ ...p, at: 'summit', packed: formatPacked(items), been: state.current.been }))
        },
        done: () => finish('hill', null),
      })
    }
    else if (world === 'hill') {
      setOnward(false)
      w = new HillTerrace(
        renderer,
        {
          ...leg,
          ready: setOnward,
          painted: setSunset,
          photo: (src) => {
            addPhoto('hill', src)
            setDrops((d) => [...d, { key: performance.now(), src }])
          },
        },
        s as HillSection,
        items,
      )
    }
    else if (world === 'race') {
      const st = state.current
      // A link's `lap` counts for the first race only (a rematch starts at lap 1).
      const lap = raced.current === 0 && start === 'race' ? lapLink : 1
      const race = new Race(renderer, { section: s as RaceSection, packed: items, ribbons: st.ribbons.length ? st.ribbons : DEFAULT_RIBBONS.split(','), lap, again: raced.current > 0 }, {
        onSection: (x) => moveTo(x),
        say,
        onHud: setRaceHud,
        onWin: () => {
          raced.current++
          setStops((x) => (x.includes('race') ? x : [...x, 'race']))
          // Her race trophy goes in the Trophy Room (the same as a game's: the trophy title on it, ×2 after a rematch).
          awardTrophy({ gameId: 'world-thailand-boat-race', gameTitle: 'Thailand', trophyTitle: RACE_TROPHY, emoji: '🚤' })
        },
        onPhoto: (src) => {
          setPhotos((ps) => [...ps, { n: (ps[ps.length - 1]?.n ?? 0) + 1, kind: 'race' as const, src }].slice(-12))
          setDrops((d) => [...d, { key: performance.now(), src }])
        },
        onFlash: () => setFlash((n) => n + 1),
      })
      race.setMapElements(mapEls.current)
      w = race
    } else {
      const st = state.current
      // (Kept until they're taken: a bay built twice, as React does in development, takes them in the second one.)
      const staged = linkPhotos.current
      const start: BayStart = {
        section: s,
        packed: items,
        ribbons: s === 'pier' && !tied.current ? null : st.ribbons.length ? st.ribbons : DEFAULT_RIBBONS.split(','),
        stops: st.stops,
        photos: staged,
        album: st.photos.map((p) => p.kind),
        found: st.found.filter((f): f is CritterId => (CRITTERS as readonly string[]).includes(f)),
        from: fromRace.current ? 'race' : undefined,
      }
      const bay = new Bay(renderer, start, {
        onSection: (x) => moveTo(x),
        say,
        onFound: (id, x, y) => {
          setFound((f) => (f.includes(id) ? f : [...f, id]))
          setFlights((f) => [...f, { key: performance.now() + Math.random(), id, x, y }])
        },
        onPhoto: (kind, src) => {
          linkPhotos.current = linkPhotos.current.filter((k) => k !== kind)
          addPhoto(kind, src)
          // A deep link's staged photos go straight in (a `home` link's quietly); new ones print out big first.
          if (prep.current) return
          if (staged.includes(kind) && performance.now() - t0.current < 4000) setBump((b) => b + 1)
          else setDrops((d) => [...d, { key: performance.now(), src }])
        },
        onStops: (x) => setStops(x),
        onRibbons: (x) => {
          tied.current = true
          setRibbons(x)
        },
        onLanded: setLanded,
        onFlash: () => setFlash((n) => n + 1),
        onDocked: docked,
        onRace: () => finish('race', null, true),
      })
      bay.setArrowElements(arrowEls.current)
      w = bay
    }
    w.setHintElement?.(hintRef.current)
    return w
  }

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#A8DCFF', overflow: 'clip' }}>
      {mount.world === 'map' ? (
        <KrabiMap key={`${mount.key}-${hillOn}`} hill={hillOn} been={been} sunset={sunset} from={mapFrom} say={say} onGo={fromMap} onMode={setMode} />
      ) : (
      <View3D
        key={mount.key}
        name={`The boat trip (${mount.world})`}
        tabletStart={{ fxaa: mount.section === 'pier' }}
        qaKey="__thaiBoatQA"
        worldRef={worldRef}
        onMode={setMode}
        // Baan Chang holds still under the elephants' video (no splashes, trumpets or hints over it), like the rice farm.
        paused={!!changVideo}
        make={make}
        anchors={(input, els) => (
          <>
            <Anchors list={ANCHORS_OF[mount.world]} els={els} {...input} />
            {/* The bay: arrows at the screen's edge toward glows that are off screen. */}
            {mount.world === 'bay' &&
              GLOWS.map((g) => (
                <div
                  key={g}
                  role="button"
                  aria-label={`Go to: ${g}`}
                  ref={(el) => {
                    if (el) arrowEls.current.set(g, el)
                    else arrowEls.current.delete(g)
                  }}
                  // Tap the badge: the boat sets off there.
                  onPointerDown={(e) => {
                    e.stopPropagation()
                    sounds.pop()
                    worldRef.current?.tap(0, 0, `glow:${g}`)
                  }}
                  style={{ position: 'absolute', left: 0, top: 0, display: 'none', zIndex: 19000, cursor: 'pointer' }}
                >
                  {/* The pointer (bay.ts turns it toward the glow), then the glow's little badge. */}
                  <div style={{ position: 'absolute', left: -34, top: -34, width: 68, height: 68 }}>
                    <div style={{ position: 'absolute', left: 22, top: -18, width: 0, height: 0, borderLeft: '12px solid transparent', borderRight: '12px solid transparent', borderBottom: '18px solid #fff' }} />
                  </div>
                  <div style={{ position: 'absolute', left: -34, top: -34, width: 68, height: 68, display: 'grid', placeItems: 'center', borderRadius: '50%', background: 'rgba(255,200,61,.9)', border: '4px solid #fff', boxShadow: '0 0 16px 4px rgba(255,200,61,.6)', fontSize: 30 }}>{ARROW_ICONS[g]}</div>
                </div>
              ))}
            {/* After a while with nothing touched: a finger pressing where to touch. */}
            <div ref={hintRef} aria-hidden style={{ position: 'absolute', left: 0, top: 0, display: 'none', pointerEvents: 'none', zIndex: 20000 }}>
              <motion.div
                animate={{ y: [0, 14, 0], scale: [1, 0.9, 1] }}
                transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut' }}
                style={{ fontSize: 'clamp(48px, 7vw, 72px)', translate: '-30% -10%', filter: 'drop-shadow(0 4px 6px rgba(43,35,48,.35))' }}
              >
                👆
              </motion.div>
            </div>
          </>
        )}
      />
      )}
      {mode === 'lost' && mount.world !== 'map' && (
        <button
          onClick={() => {
            setMode('webgl')
            setMount((m) => ({ ...m, section: state.current.section, key: m.key + 1 }))
          }}
          style={{ position: 'absolute', inset: 0, background: 'rgba(168,220,255,.85)', border: 'none', fontSize: 'clamp(24px, 5vw, 40px)', fontWeight: 700, color: 'var(--ink)', zIndex: 70 }}
        >
          🚤 Tap to wake the trip
        </button>
      )}
      {mount.world === 'chang' && mode === 'webgl' && <PoseButtons show={section === 'sign' && !pass && !albumOpen} onPose={(p) => (worldRef.current as Chang | null)?.pose(p)} />}
      {/* (At Baan Chang the album shows where photos are taken: the sign and the splash.) */}
      {(mount.world === 'bay' || (mount.world === 'chang' && (section === 'sign' || section === 'splash')) || (mount.world === 'hill' && section === 'stars' && photos.some((p) => p.kind === 'hill'))) && mode === 'webgl' && (
        <>
          {mount.world === 'bay' && <PoseButtons show={landed && !pass && !albumOpen} onPose={(p) => (worldRef.current as Bay | null)?.pose(p)} />}
          <Album
            photos={photos}
            found={found}
            open={albumOpen}
            bump={bump}
            onOpen={() => setAlbumOpen(true)}
            onClose={() => setAlbumOpen(false)}
            onFact={(l) => guideRef.current?.speak(l)}
          />
          {flights.map((f) => (
            <StickerFlight
              key={f.key}
              id={f.id}
              x={f.x}
              y={f.y}
              onDone={() => {
                setFlights((all) => all.filter((x) => x.key !== f.key))
                setBump((b) => b + 1)
              }}
            />
          ))}
        </>
      )}
      {(mount.world === 'bay' || mount.world === 'race' || mount.world === 'chang' || mount.world === 'hill') &&
        mode === 'webgl' &&
        drops.map((d) => (
          <PhotoDrop
            key={d.key}
            src={d.src}
            onDone={() => {
              setDrops((all) => all.filter((x) => x.key !== d.key))
              setBump((b) => b + 1)
            }}
          />
        ))}
      {mount.world === 'race' && mode === 'webgl' && raceHud && !pass && (
        <RaceLayer
          hud={raceHud}
          mapEls={mapEls.current}
          onAgain={() => {
            ends.again()
            sounds.pop()
            finish('race', null, true)
          }}
          onBay={() => {
            sounds.pop()
            fromRace.current = true
            finish('bay', null, true)
          }}
        />
      )}
      {/* At the pier at sunset: 🗺️ back to the Krabi map (also over the album that opens there, to the right of its ✓). */}
      <div
        style={{
          position: 'absolute',
          bottom: 'calc(var(--safe-bottom) + 18px)',
          zIndex: albumOpen ? 61 : 33,
          pointerEvents: 'none',
          left: '50%',
          translate: albumOpen ? '64px 0' : '-50% 0',
        }}
      >
        <AnimatePresence>
          {mount.world === 'bay' && atPier && !pass && mode === 'webgl' && (
            <motion.button
              key="map"
              aria-label="Back to the Krabi map"
              initial={{ scale: 0, y: 40 }}
              animate={{ scale: [1, 1.1, 1], y: 0 }}
              exit={{ scale: 0, transition: { duration: 0.2 } }}
              transition={{ scale: { repeat: Infinity, duration: 1.2, ease: 'easeInOut' }, y: { type: 'spring' } }}
              whileTap={{ scale: 0.9 }}
              onClick={pierToMap}
              style={{ pointerEvents: 'auto', minWidth: 'clamp(120px, 22vw, 170px)', height: 'clamp(88px, 13vmin, 110px)', borderRadius: 999, border: '5px solid #fff', background: 'var(--butter)', fontSize: 'clamp(40px, 7vmin, 56px)', boxShadow: '0 0 0 6px rgba(255,79,154,.45), var(--shadow)', padding: '0 20px' }}
            >
              🗺️
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      {/* At Baan Chang: the way on (🥤 to the cafe, 🐘 to the elephants, 🗺️ back to the Krabi map after the splash). */}
      {mount.world === 'chang' && mode === 'webgl' && (
        <ChangLayer section={section} ready={onward && !pass && !changVideo} onOnward={() => (worldRef.current as Chang | null)?.onward()} onMap={() => setChangVideo(true)} />
      )}
      {mount.world === 'hill' && mode === 'webgl' && <ChangLayer section={section} ready={onward && !pass && !albumOpen} onOnward={() => (worldRef.current as HillTerrace | null)?.onward()} onMap={leaveHill} />}
      {/* The end of Baan Chang: real elephants on video (skippable: ⏭ then the way she picked), then the way on. */}
      {changVideo && (
        <VideoBreak
          video={CHANG_VIDEO}
          next="🗺️"
          onDone={() => {
            setChangVideo(false)
            leaveChang()
          }}
        />
      )}
      {/* On the plane: skip ahead (the cabin to the landing, the landing to Krabi) if the ride gets long. */}
      {mount.world === 'plane' && !pass && mode === 'webgl' && (
        <HudButton role="skip" icon="skip" slot="bottom-right" label="Skip ahead" pop={false} onClick={() => { sounds.whoosh(); (worldRef.current as PlaneRide | null)?.skip() }} style={{ zIndex: 33 }} />
      )}
      {/* She has painted a sunset up there before: the truck ride can be skipped. */}
      {section === 'truck' && sunset && !film && !pass && mode === 'webgl' && (
        <HudButton role="skip" icon="skip" slot="bottom-right" label="Skip ahead" pop={false} onClick={() => { sounds.whoosh(); (worldRef.current as TruckRide | null)?.skipRide() }} style={{ zIndex: 33 }} />
      )}
      <PhotoFan
        photos={photos}
        open={mount.world === 'house' && section === 'home' && phase === 'pick' && fanReady && !pass}
        onPick={(p) => {
          chosen.current = p.src
          tripRef.current?.choose(p.src)
        }}
      />
      {mode === 'webgl' && <TripGuide ref={guideRef} hidden={!!pass || asking || !!changVideo || !!film} patio={mount.world === 'hill'} raised={(mount.world === 'bay' && landed) || (mount.world === 'race' && raceHud?.phase === 'podium') || (mount.world === 'chang' && section === 'sign')} idle={mount.world === 'bay' ? L.bay.hint.drive : mount.world === 'race' ? L.race.start : undefined} />}
      {mode === 'webgl' && <FilmOverlay state={film} line={filmLine} speaker={(v) => WHO[v]} onSkip={() => (worldRef.current as TruckRide | null)?.skipFilm()} />}
      <Ask open={asking} onYes={yes} onNotYet={onExit} />
      <PackCard open={!pass && mount.world === 'house' && (phase === 'pack' || phase === 'sitting')} packed={packed} sitting={phase === 'sitting'} onClose={() => tripRef.current?.closeTap()} />
      <AnimatePresence>
        {flash > 0 && (
          <motion.div key={flash} initial={{ opacity: 0.95 }} animate={{ opacity: 0 }} transition={{ duration: 0.6 }} style={{ position: 'absolute', inset: 0, background: '#fff', pointerEvents: 'none', zIndex: 40 }} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {pass &&
          (pass.flag ? (
            <RaceFlag key="flag" />
          ) : (
            <BoardingPass
              legs={legs}
              done={pass.done}
              punch={pass.punch}
              choices={pass.choices}
            />
          ))}
      </AnimatePresence>
      {debug && mount.world === 'bay' && <Debug bayRef={worldRef as never} />}
      {debug && mount.world === 'chang' && <ChangDebug changRef={worldRef as never} />}
    </div>
  )
}


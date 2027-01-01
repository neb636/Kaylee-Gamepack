// The Nan road trip (plan: nan-trip.md in git history), Thailand's third trip (meta.ts
// `activities`), with its look and voices. The whole trip:
//   the way there and home (Loop.tsx, the trip kit's legs): Mom asks where to (invite, 🏔️🚙), packing for the
//   mountains (pack), the goodbye and Aunty Sri's van (goodbye), the x-ray belt (airport), the window seat north to Nan
//   (takeoff, fly, land), then off the plane straight to
//   the Nan map (map/, section map), the trip's hub: tap a place (or drag the little Pajero there) and it drives there
//   on the diorama, then the mountain road (drive/, section drive) to it: the valley road to Baan Huanam Mushroom Farm
//   (mushrooms/), the sky road to Kaylee's rice farm under Stop Time Cafe (rice/) or to Bo Kluea's salt wells (salt/),
//   the city road through Nan town and back. Each stop's end card goes back to the map, where its stamp lands. After
//   two stops the airport opens: the 3 road, and at its viewpoint the 3 from above (section three), Mom takes their
//   photo and ✈️🏠 ends the trip (endTrip): the 3's photo goes on Agong's wall by itself, then the stamp, and the plane
//   flies home on the Thailand map (Dad, 2026-10-27; section home, the flight home and picking a photo for Agong, is
//   only reached by its link now). The lookout on the 3's top bend (map place `lookout`, open from the start, never a
//   stop) drives the same 3 road to the same viewpoint (`three?to=lookout`): Mom's photo, then 🔁 or 🗺️ back to the
//   map, no ✈️🏠. The trips start on the Thailand map: the first of a session packs and goes down
//   the stairs straight to the window seat; later ones open straight on the Nan map.
//   The Nan Mountain Cup (cup/, plan: nan-cup.md in git history; rules in cup/rules.ts): the
//   city road ends at its race ground (section cup: the board), a kart race on each of three tracks (race), a podium
//   after each (podium), the Cup ceremony after the third (cup-win), and its stamp on Nan town (stop `cup`). The Cup's
//   record and the rolled loss ride along in the link (`cup`, `lose`) and are saved with the trip.
// Between the trip kit's legs a boarding pass slides up (punching the leg she finished) and hides the next world being
// built. The trip saves at each leg (useSaved): saying yes to the mountains again offers to keep going and, after a
// whole trip, 🗺️ straight to the Nan map with the Pajero ready.
import { AnimatePresence } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { sounds, useSaved, useTimers } from '../../../../../sdk'
import { useSections } from '../../../../kit/sections'
import { flag } from '../../../../engine3d/flags'
import { useInnerBack } from '../../../../kit/innerBack'
import { useTopLeft } from '../../../../kit/topLeft'
import { useOnCard } from '../../../../home/from-home'
import { MapIcon } from '../../../../HomeIcons'
import { BoardingPass, type PassChoice } from '../../trip/legs/BoardingPass'
import { formatPacked, parsePacked } from '../../trip/packing'
import { Drive } from './drive/Drive'
import type { RoadId } from './drive/roads'
import { NanLoop, type NanLoopHandle } from './Loop'
import { PLACES, STOPS, type PlaceId, type Stop } from './map/layout'
import { NanMap } from './map/NanMap'
import { BASKET_SEED, ROUNDS as FARM_ROUNDS, type Round } from './mushrooms/layout'
import { Mushrooms } from './mushrooms/Mushrooms'
import { awardTrophy } from '../../../../../sdk/trophies'
import { Cup } from './cup/Cup'
import { addRace, CUP_TROPHY, cupDone, formatCup, FULL_CUP, giftsOf, isTrack, parseCup, resultFor, rollLose, type CupRecord, type Place } from './cup/rules'
import { Ground } from './cup/Ground'
import { RESULTS, type Result } from './cup/rivals'
import { TRACK_IDS, type TrackId } from './cup/track'
import { drawPhoto, parsePhotos, PHOTO_OF, type PhotoId } from './photo'
import { addWallPhoto, shrinkPhoto, today, useWallPhotos } from '../../trip/wall-photos'
import { ROUNDS as RICE_ROUNDS, type Round as RiceRound } from './rice/layout'
import { Rice } from './rice/Rice'
import { ROUNDS as SALT_ROUNDS, type Round as SaltRound } from './salt/layout'
import { Salt } from './salt/Salt'
import NAN_SECTIONS, { type NanSection } from './sections'
import { isLoop, legOf, PASS, RESUME, RESUME_AT, type LoopSection } from './trip'

type At =
  | { section: LoopSection }
  | { section: 'map' }
  | { section: 'drive'; road: RoadId; to: string }
  /** The 3 from the viewpoint; `to: 'lookout'` when she drove there from the lookout (back to the map, not home). */
  | { section: 'three'; to?: string }
  | { section: 'mushrooms'; round: Round; basket: string }
  | { section: 'rice'; round: RiceRound }
  | { section: 'salt'; round: SaltRound }
  | { section: 'race'; track: TrackId; result: Result }
  | { section: 'cup'; fresh?: TrackId }
  | { section: 'podium'; track: TrackId; place: Place; last: boolean }
  | { section: 'cup-win' }

/** The Cup's sections (on the race ground or racing). */
const CUP_SECTIONS: string[] = ['cup', 'race', 'podium', 'cup-win']
/** Where the trip picks up next time (the start of a leg), what was in her suitcase and the stops done. */
interface Progress {
  at: NanSection | null
  packed: string
  stops: string
  /** Whole trips done (after the first, 🗺️ straight to the map and a shorter flight). */
  trips?: number
  /** The Nan Mountain Cup on this trip: the races done (`cup` param) and the rolled loss. */
  cup?: string
  lose?: string
}

/** The `stops` param: the stops done so far, in order (anything else dropped). */
const parseStops = (s: string) => [...new Set(s.split(',').filter((x): x is Stop => (STOPS as readonly string[]).includes(x)))]
const DEFAULT_PACKED = NAN_SECTIONS.params.packed.default

/** Where a place on the map leads: the road there, and where that road's end goes. */
function driveTo(place: PlaceId): At {
  // (The airport is home, down the 3 road: it ends at the viewpoint. The lookout drives the 3 road too, back to the map
  // from its viewpoint. Nan town's road ends at the Cup's race ground.)
  return { section: 'drive', road: PLACES[place].road, to: place === 'airport' ? '' : place === 'town' ? 'cup' : place }
}

/** Which drive it is, for remembering the ones she has done: where it goes (a road from a bare link goes by the road).
 *  Empty on the 3 road: counting its bends is a game of its own, so it never gets a ⏭. */
const driveId = (road: RoadId, to: string) => (road === 'three' ? '' : to || road)

/** The legs punched on the boarding pass before `next`'s: the way there up to it, and the stops done. */
function doneBefore(next: NanSection, stops: Stop[], punch: string | null) {
  const way = isLoop(next) && next !== 'home' ? ['pack', 'fly'].slice(0, next === 'invite' || next === 'pack' ? 0 : next === 'goodbye' ? 1 : 2) : ['pack', 'fly']
  return [...way, ...stops].filter((id) => id !== punch && id !== legOf(next))
}

interface Props {
  /** She came by a card on the home screen: the way back is there. */
  home?: boolean
  /** ✋ Not yet on Mom's card. */
  onExit?: () => void
  /** Another trip on Mom's card (🚤, 🛝🍕): that one instead. */
  onTrip?: (id: string) => void
  /** Home, the photo on the wall: the stamp. */
  onDone?: () => void
}

export function NanTrip({ home, onExit, onTrip, onDone }: Props = {}) {
  const timers = useTimers()
  const { start, param, enter } = useSections(NAN_SECTIONS)
  const first: NanSection = start ?? 'invite'
  const legs = PASS
  const [saved, setSaved] = useSaved<Progress>('thailand-nan-trip', { at: null, packed: DEFAULT_PACKED, stops: '' })
  // She has done the whole trip before (or the link says so).
  const [replay] = useState(() => param('replay') === '1' || (saved.trips ?? 0) > 0)
  // What's in the suitcase comes from the link (its default when it has none), so a link opens the same trip on any
  // iPad; a new packing starts empty. (Keeping going from Mom's card reads what she saved: `choose`.)
  const [packed, setPacked] = useState<string[]>(() => parsePacked(flag('packed') ?? (first === 'invite' || first === 'pack' ? '' : DEFAULT_PACKED)))
  // (Read once: the address changes as she plays.)
  const [stops, setStops] = useState<Stop[]>(() => parseStops(param('stops')))
  // The Cup: the races done (the ceremony's link with none: the whole Cup), and the track she'll lose (the link's, or
  // rolled; saved with the trip, rolled again for a new trip).
  // (A podium link's race is in its record, at the link's place, unless the record already has that track: then it's a
  // race for fun after the Cup, and the record keeps the place she first got there.)
  const [linkPodium] = useState(() => {
    if (first !== 'podium') return null
    const track = param('track') as TrackId
    return { track: TRACK_IDS.includes(track) ? track : 'forest', place: (param('place') === '2' ? 2 : 1) as Place }
  })
  const [cup, setCup] = useState<CupRecord>(() => {
    const c = parseCup(param('cup') || (first === 'cup-win' ? FULL_CUP : ''))
    return linkPodium && !c.some((x) => x.track === linkPodium.track) ? [...c, linkPodium] : c
  })
  const [lose, setLose] = useState<TrackId>(() => {
    const l = param('lose')
    return isTrack(l) ? l : rollLose()
  })
  const [racedHere, setRacedHere] = useState(0)
  // The photos from the trip: a link's, or one for each stop done and the 3 once Mom took it.
  const [linkPhotos] = useState(() => parsePhotos(param('photos')))
  const [saw3, setSaw3] = useState(false)
  // Where she last drove to from the map: the little Pajero waits there when she's back (Nan town after the city road).
  const [from, setFrom] = useState<PlaceId | null>(null)
  const photos: PhotoId[] = linkPhotos.length ? linkPhotos : [...stops.map((s) => PHOTO_OF[s]), ...(saw3 ? (['three'] as const) : [])]
  const homePhotos: PhotoId[] = photos.length ? photos : ['deck', 'three']
  const [at, setAt] = useState<At>(() => {
    const round = param('round')
    if (isLoop(first)) return { section: first }
    if (first === 'mushrooms') {
      // (The round param is shared with the other stops: one of their rounds starts the farm from the top.)
      const r = ((FARM_ROUNDS as readonly string[]).includes(round) ? round : '1') as Round
      return { section: 'mushrooms', round: r, basket: param('basket') || BASKET_SEED[r] }
    }
    if (first === 'salt') return { section: 'salt', round: (SALT_ROUNDS as readonly string[]).includes(round) ? (round as SaltRound) : '1' }
    if (first === 'rice') return { section: 'rice', round: ((RICE_ROUNDS as readonly string[]).includes(round) ? round : 'plant') as RiceRound }
    if (first === 'drive') return { section: 'drive', road: param('road') as RoadId, to: param('to') }
    if (first === 'race') {
      const track = param('track') as TrackId
      const result = param('result') as Result
      return { section: 'race', track: TRACK_IDS.includes(track) ? track : 'forest', result: RESULTS.includes(result) ? result : 'win' }
    }
    if (first === 'three') return { section: 'three', to: param('to') === 'lookout' ? 'lookout' : '' }
    if (first === 'cup') return { section: 'cup' }
    if (first === 'cup-win') return { section: 'cup-win' }
    if (linkPodium) {
      // (The last race, if it's the one that makes the Cup: the last one in the record, and the Cup's done.)
      const last = cupDone(cup) && cup[cup.length - 1].track === linkPodium.track && cup[cup.length - 1].place === linkPodium.place
      return { section: 'podium', ...linkPodium, last }
    }
    return { section: 'map' }
  })
  // The drives she has done, each to the end of its road (kept from trip to trip): ⏭ shows on them from then on. A stop
  // done on this trip counts, and so does the link's `driven=1` for the drive it opens.
  const [drives, setDrives] = useSaved<string[]>('thailand-nan-drives', [])
  const [linkDriven] = useState(() => (at.section === 'drive' && param('driven') === '1' ? driveId(at.road, at.to) : ''))
  const driven = (id: string) => !!id && (drives.includes(id) || id === linkDriven || (stops as string[]).includes(id))
  // Away from the Nan map (on a road, at a stop, at the Cup, at the viewpoint): the browser's Back and the top-left map
  // button both go back to the Nan map, not off to the Thailand map. (Before the enter effect below: the map's entry
  // is kept behind the first away section's.)
  // (Still in the part her card on the home screen opened: both go home instead.)
  const onCard = useOnCard(home, first, at.section === 'map')
  const away = !isLoop(at.section) && at.section !== 'map' && !onCard
  // (From the Cup's ground with the Cup won, its stamp lands on Nan town on the way.)
  const toMap = () => (CUP_SECTIONS.includes(state.current.at.section) ? leaveCup() : setAt({ section: 'map' }))
  useInnerBack(away, toMap)
  useTopLeft(
    away
      ? {
          icon: (
            <span style={{ width: '58%', height: '58%' }}>
              <MapIcon color="var(--lavender-dark)" />
            </span>
          ),
          label: 'Back to the Nan map',
          onBack: () => {
            sounds.pop()
            toMap()
          },
        }
      : null,
  )
  useEffect(() => {
    const p = formatPacked(packed)
    // (What's in her suitcase rides along in every link: home reads it.)
    // (The Cup's record, or `1` before any race, and the rolled loss ride along on the trip's other sections too, so a
    // link reproduces its medals and gifts.)
    const s = { stops: stops.join(','), packed: p, cup: formatCup(cup) || '1', lose }
    if (at.section === 'invite') enter('invite', replay ? { replay: '1' } : {})
    else if (at.section === 'home') enter('home', { packed: p, photos: homePhotos.join(',') })
    else if (isLoop(at.section)) enter(at.section, { packed: p, ...(at.section === 'goodbye' || at.section === 'takeoff' || at.section === 'fly' ? { replay: replay ? '1' : '' } : {}) })
    else if (at.section === 'drive') enter('drive', { road: at.road, ...(at.to ? { to: at.to } : {}), driven: driven(driveId(at.road, at.to)) ? '1' : '', ...s })
    else if (at.section === 'three') enter('three', { ...(at.to ? { to: at.to } : {}), ...s })
    else if (at.section === 'map') enter('map', s)
    else if (at.section === 'mushrooms') enter('mushrooms', { round: at.round, basket: at.basket, ...s })
    else if (at.section === 'race') enter('race', { track: at.track, result: at.result, ...s })
    else if (at.section === 'cup') enter('cup', s)
    else if (at.section === 'podium') enter('podium', { track: at.track, place: String(at.place), ...s })
    else if (at.section === 'cup-win') enter('cup-win', s)
    else if ('round' in at) enter(at.section, { round: at.round, ...s })
  }, [at, stops, packed, cup, lose])

  // ---- The trip around the stops: the boarding pass between legs, resume and replays ----
  const loop = useRef<NanLoopHandle>(null)
  const [passUp, setPass] = useState<{ punch: string | null; done: string[]; choices?: PassChoice[] } | null>(null)
  const moving = useRef(false)
  const state = useRef({ at, packed, stops, cup, lose })
  state.current = { at, packed, stops, cup, lose }
  /** Remember where the trip picks up next time (and the Cup so far). */
  const save = (s: NanSection) => {
    const st = state.current
    const resume = RESUME.includes(s) ? s : RESUME_AT[s]
    if (resume) setSaved((p) => ({ ...p, at: resume, packed: formatPacked(st.packed) || p.packed, stops: st.stops.join(','), cup: formatCup(st.cup), lose: st.lose }))
  }
  /** A leg is over: the boarding pass slides up (punching it), the next leg starts behind it, and it goes. */
  const go = (next: At) => {
    if (moving.current) return
    moving.current = true
    const was = legOf(state.current.at.section)
    const leg = legOf(next.section)
    const punch = was && was !== leg ? was : null
    setPass({ punch, done: doneBefore(next.section, state.current.stops, punch) })
    save(next.section)
    timers.later(() => setAt(next), 900)
    timers.later(() => {
      setPass(null)
      moving.current = false
    }, 2300)
  }
  /** The legs of the trip kit end in one of these. */
  const onLeg = (next: string) => go(isLoop(next) ? { section: next } : { section: 'map' })

  /** 🏔️🚙 on Mom's card: straight to packing; or, with a trip half done or after her first whole trip, where to start
   *  (🧳 a new trip, the next leg's icon to keep going, 🗺️ straight to the Nan map). */
  const yes = () => {
    if (moving.current) return
    const half = saved.at && saved.at !== 'pack' ? saved.at : null
    if (!half && !replay) return loop.current?.startPack()
    const choices: PassChoice[] = [{ label: 'A new trip', icon: '🧳', on: () => choose('again') }]
    if (half && half !== 'map') choices.push({ label: 'Keep going', icon: legs.find((p) => p.id === legOf(half))?.icon ?? '🧳', on: () => choose('resume') })
    if (replay || half === 'map') choices.push({ label: 'Straight to the Nan map', icon: '🗺️', on: () => choose('map') })
    setPass({ punch: null, done: half ? doneBefore(half, parseStops(saved.stops), null) : [], choices })
  }
  const choose = (how: 'again' | 'resume' | 'map') => {
    sounds.pop()
    setPass(null)
    if (how === 'again') {
      setPacked([])
      setStops([])
      // (A new trip rolls the Cup's loss again.)
      setCup([])
      setLose(rollLose())
      return loop.current?.startPack()
    }
    // Keep going from the leg she stopped at (with the stops she'd done), or straight to the map with what she packed
    // last time (the stops cleared on a replay, kept when the trip was saved there).
    const keep = how === 'resume' || saved.at === 'map'
    const ids = parsePacked(saved.packed || DEFAULT_PACKED)
    const st = keep ? parseStops(saved.stops) : []
    const c = keep ? parseCup(saved.cup ?? '') : []
    const l = keep && isTrack(saved.lose) ? saved.lose : rollLose()
    setPacked(ids)
    setStops(st)
    setCup(c)
    setLose(l)
    state.current = { ...state.current, packed: ids, stops: st, cup: c, lose: l }
    const to = how === 'map' ? 'map' : saved.at!
    timers.later(() => go(isLoop(to) ? { section: to } : { section: 'map' }), 50)
  }

  /** Back to the map from a stop: its stamp lands there (the trip saves there). */
  const done = (stop: Stop) => () => {
    const next = stops.includes(stop) ? stops : [...stops, stop]
    setStops(next)
    setSaved((p) => ({ ...p, at: 'map', packed: formatPacked(state.current.packed) || p.packed, stops: next.join(','), cup: formatCup(state.current.cup), lose: state.current.lose }))
    setAt({ section: 'map' })
  }

  // ---- The Nan Mountain Cup ----
  /** Remember the Cup so far (the trip picks up on the map). */
  const saveCup = (c: CupRecord, l: TrackId) => setSaved((p) => ({ ...p, cup: formatCup(c), lose: l }))
  /** A track picked on the board: the roll says how it ends (the loss is never the last race). */
  const race = (track: TrackId) => {
    const r = resultFor(track, cup, lose)
    setLose(r.lose)
    saveCup(cup, r.lose)
    setAt({ section: 'race', track, result: r.result })
  }
  /** The race is over: to the podium (the record gets this race, unless it was one for fun). */
  const raced = (track: TrackId, result: Result) => {
    const place: Place = result === 'lose' ? 2 : 1
    const next = addRace(cup, track, place)
    // The Cup won: it goes in her Trophy Room (the trophy title on it, ×2 on another trip's Cup).
    if (!cupDone(cup) && cupDone(next)) awardTrophy({ gameId: 'world-thailand-nan-cup', gameTitle: 'Thailand', trophyTitle: CUP_TROPHY, emoji: '🏆' })
    setCup(next)
    saveCup(next, lose)
    // (The trip keeps the won Cup's stop now: from its card on the home screen she can go home without crossing the map.)
    if (cupDone(next)) setSaved((p) => ({ ...p, at: 'map', stops: [...new Set([...stops, 'cup'])].join(',') }))
    setRacedHere((n) => n + 1)
    setAt({ section: 'podium', track, place, last: !cupDone(cup) && cupDone(next) })
  }
  /** Back to the map from the race ground: with the Cup won, its stamp lands on Nan town. */
  const leaveCup = () => (cupDone(state.current.cup) ? done('cup')() : setAt({ section: 'map' }))
  const [, setWallPhotos] = useWallPhotos()
  /** ✈️🏠 at the viewpoint: the 3's photo (or the newest) goes on Agong's wall by itself, then the stamp. */
  const ended = useRef(false)
  const endTrip = () => {
    if (ended.current) return
    ended.current = true
    const id = homePhotos.includes('three') ? 'three' : homePhotos[homePhotos.length - 1]
    void shrinkPhoto(drawPhoto(id)).then((small) => setWallPhotos((list) => addWallPhoto(list, { trip: 'nan-trip', src: small, at: today() })))
    sounds.sparkle()
    finished()
  }
  const finished = () => {
    setSaved((p) => ({ at: null, packed: formatPacked(state.current.packed) || p.packed, stops: '', trips: (p.trips ?? 0) + 1 }))
    onDone?.()
  }

  const passEl = <AnimatePresence>{passUp && <BoardingPass key="pass" legs={legs} done={passUp.done} punch={passUp.punch} choices={passUp.choices} badge="✈️ 🏔️" route="BKK → NNT · 1A 🪟" />}</AnimatePresence>
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#D5DCEA', overflow: 'clip' }}>
      {screen()}
      {passEl}
    </div>
  )

  /** The screen for where she is (called, not mounted as a component: each render keeps the same worlds). */
  function screen() {
    if (isLoop(at.section))
      return (
        <NanLoop
          ref={loop}
          section={at.section}
          packed={packed}
          photos={homePhotos}
          replay={replay}
          covered={!!passUp}
          onYes={yes}
          onTrip={(id) => onTrip?.(id)}
          onNotYet={() => onExit?.()}
          onSection={(s) => setAt({ section: s })}
          onLeg={onLeg}
          onPacked={setPacked}
          onDone={finished}
        />
      )
    if (at.section === 'map')
      return (
        <NanMap
          key={`map:${stops.join(',')}`}
          stops={stops}
          from={from}
          onGo={(place) => {
            setFrom(place)
            setAt(driveTo(place))
          }}
        />
      )
    if (at.section === 'mushrooms')
      return (
        <Mushrooms
          key="mushrooms"
          round={at.round}
          basket={at.basket}
          onRound={(round, basket) => setAt({ section: 'mushrooms', round, basket })}
          onBasket={(basket) => setAt((a) => (a.section === 'mushrooms' ? { ...a, basket } : a))}
          onMap={done('mushrooms')}
        />
      )
    if (at.section === 'salt') return <Salt key="salt" round={at.round} onRound={(round) => setAt({ section: 'salt', round })} onMap={done('salt')} />
    if (at.section === 'race') {
      const { track, result } = at
      return <Cup key="race" track={track} result={result} packed={packed} gifts={giftsOf(cup)} again={racedHere > 0} onFinish={() => raced(track, result)} />
    }
    if (at.section === 'cup' || at.section === 'podium' || at.section === 'cup-win') {
      const p = packed
      const start =
        at.section === 'cup'
          ? { mode: 'board' as const, record: cup, packed: p, fresh: at.fresh ?? null }
          : at.section === 'podium'
            ? { mode: 'podium' as const, record: cup, packed: p, track: at.track, place: at.place }
            : { mode: 'cup' as const, record: cup, packed: p }
      return (
        <Ground
          key="ground"
          start={start}
          last={at.section === 'podium' && at.last}
          onRace={race}
          onNext={() => setAt(at.section === 'podium' && at.last ? { section: 'cup-win' } : { section: 'cup', fresh: at.section === 'podium' ? at.track : undefined })}
          onMap={at.section === 'cup-win' ? done('cup') : leaveCup}
        />
      )
    }
    if (at.section === 'rice') return <Rice key="rice" round={at.round} onRound={(round) => setAt({ section: 'rice', round })} onMap={done('rice')} />
    // The 3 from above is the 3 road's world, parked at the viewpoint (the same Drive, so it doesn't rebuild when the
    // road gets there).
    const three = at.section === 'three'
    // From the lookout (not the airport): the 3 road and its viewpoint, then back to the map, not home.
    const lookout = (at.section === 'three' || at.section === 'drive') && at.to === 'lookout'
    const drive = at.section === 'drive' ? driveId(at.road, at.to) : ''
    return (
      <Drive
        key="drive"
        road={three ? 'three' : at.section === 'drive' ? at.road : 'valley'}
        view={three}
        to={three || at.section !== 'drive' ? '' : at.to}
        canSkip={driven(drive)}
        onArrive={() => drive && setDrives((d) => (d.includes(drive) ? d : [...d, drive]))}
        onRoad={(road) => setAt({ section: 'drive', road, to: road === 'three' && lookout ? 'lookout' : '' })}
        onStop={(road, stop) => {
          const s = (stop ?? (road === 'sky' ? 'rice' : 'mushrooms')) as Stop
          setAt(s === 'cup' ? { section: 'cup' } : s === 'salt' ? { section: 'salt', round: 'story' } : s === 'rice' ? { section: 'rice', round: 'story' } : { section: 'mushrooms', round: '1', basket: '' })
        }}
        onMap={() => setAt({ section: 'map' })}
        onView={() => setAt({ section: 'three', to: lookout ? 'lookout' : '' })}
        onPhoto={() => setSaw3(true)}
        onHome={lookout ? undefined : endTrip}
      />
    )
  }
}

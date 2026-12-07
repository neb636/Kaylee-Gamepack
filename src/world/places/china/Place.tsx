// China: "Bao Bao's Dragon Parade" (plan: planning/around-the-world/china.md (retired; in git history)). Built in stages: the map and the
// Shanghai Dumpling House came first, then the Bamboo Forest and the Great Wall (rebuilt in 3D as a runner), then Hotpot Night,
// the Ice Castle (it took the Bullet Train's place) and the Dragon Parade finale; the Tea Hill (Hangzhou, in the Magic Brush's old place) is being built. Every pin is open from the start; each stamp brings a friend to the parade.
// The hub's map is drawn by hand (ChinaMap.tsx, from scripts/china-map.mjs), with a round picture pin for each place.
import { motion } from 'motion/react'
import { lazy, Suspense, useEffect, useState, type ComponentType, type ReactNode } from 'react'
import { firstTime, HudGlyph, say, sounds } from '../../../sdk'
import { FitBox } from '../../kit/Chrome'
import { MapPin, PinPicture } from '../../kit/MapPin'
import { useStampFlow, type ActivityProps } from '../../kit/stampFlow'
import { VideoBreak } from '../../kit/Theater'
import { StoryBeat } from '../../kit/StoryBeat'
import type { PlaceProps, PlaceVideo } from '../../types'
import { BambooForest } from './activities/bamboo/BambooForest'
import { DumplingHouse } from './activities/dumplings/DumplingHouse'
import { IceCastle } from './activities/ice/IceCastle'
import { Hotpot } from './activities/hotpot/Hotpot'
import { Parade } from './activities/parade/Parade'
import { TeaHill } from './activities/tea/TeaHill'
import { GreatWallClassic } from './activities/wall/classic/GreatWallClassic'
import { flagOn, FLAGS } from '../../../flags'
import { art } from './art'
import { BundScene } from './BundScene'
import { ChinaMap, MAP_RATIO } from './ChinaMap'
import { L } from './lines'
import { Lantern } from './props'
import { LongLong } from './puppets/LongLong'
import { INK } from './puppets/ink'

export type { ActivityProps } from '../../kit/stampFlow'

// The Great Wall is China's one 3D game: loaded on its own, so three.js only downloads when she opens it.
const GreatWall = lazy(() => import('./activities/wall/GreatWall').then((m) => ({ default: m.GreatWall })))

/** The 3D runner is behind the `great-wall-runner` flag (testers only) until it ships; everyone else plays the 2D wall.
 *  Decided once when the wall opens, so flags loading mid-game never swap it. Ship it: delete this and wallClassic. */
function WallGate(p: ActivityProps) {
  const [runner] = useState(() => flagOn(FLAGS.greatWallRunner))
  if (!runner) return <GreatWallClassic {...p} />
  return (
    <Suspense fallback={<div style={{ position: 'absolute', inset: 0, background: '#F6D9B8' }} />}>
      <GreatWall {...p} />
    </Suspense>
  )
}

const ACTIVITIES: Record<string, ComponentType<ActivityProps>> = {
  bamboo: BambooForest,
  wall: WallGate,
  hotpot: Hotpot,
  ice: IceCastle,
  dumplings: DumplingHouse,
  tea: TeaHill,
}

/** Each pin's round picture: its place, drawn by hand (assets/pin-*.svg). The pins' spots come with the map (meta.ts). */
const PIN_IMG: Record<string, string> = { bamboo: art.pinBamboo, wall: art.pinWall, hotpot: art.pinHotpot, ice: art.pinIce, dumplings: art.pinDumplings, tea: art.pinTea }

export default function Place(props: PlaceProps) {
  const { meta, activity, stamps, setProgress, onWin } = props
  const stamp = useStampFlow(props)

  if (activity === 'party') {
    const ready = meta.activities.every((a) => stamps.includes(a.id))
    if (!ready) return <Hub {...props} />
    return <Parade setProgress={setProgress} onDone={onWin} />
  }

  const Activity = activity ? ACTIVITIES[activity] : undefined
  const info = [...meta.activities, ...(meta.inTheWorks ?? [])].find((a) => a.id === activity)
  if (Activity && info)
    return (
      <>
        <Activity key={activity} setProgress={setProgress} onDone={stamp.finishFor(info)} />
        {stamp.overlay}
      </>
    )
  return <Hub {...props} />
}

// Sparkle says hello once per visit to the app.
let introSeen = false

function Hub({ meta, stamps, openActivity }: PlaceProps) {
  const [intro, setIntro] = useState(stamps.length === 0 && !introSeen)
  const [postcard, setPostcard] = useState<PlaceVideo | null>(null)
  const allDone = meta.activities.every((a) => stamps.includes(a.id))

  useEffect(() => {
    // Only when something is new (her first look, a new stamp, the party): coming back with nothing new is quiet.
    if (intro || !firstTime(`china:hub:${allDone ? 'party' : stamps.length}`)) return
    void say(allDone ? L.hubParty : stamps.length === 0 ? L.hubFirst : L.hubNext)
  }, [intro, allDone, stamps.length])

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#BFE8D6', padding: 'var(--top-clear) 12px calc(var(--safe-bottom) + 12px)', display: 'flex', overflow: 'hidden' }}>
      <Petals />
      <div className="world-split" style={{ flex: 1, minHeight: 0, gap: 'min(14px, 2vh)', alignItems: 'center', position: 'relative' }}>
        <FitBox ratio={MAP_RATIO}>
          <ChinaMap />
          {/* The places, each a round picture in a gold ring that pulses until its stamp is hers. */}
          {meta.activities.map((spot, i) => (
            <MapPin key={spot.id} label={spot.name} x={spot.pos.x} y={spot.pos.y} index={i} done={stamps.includes(spot.id)} onTap={() => openActivity(spot.id)}>
              <PinPicture src={PIN_IMG[spot.id]} fill />
            </MapPin>
          ))}
          {POSTCARDS.map((p, i) => {
            const video = meta.videos?.find((v) => v.id === p.video)
            return (
              video && (
                <Postcard key={p.video} video={video} x={p.x} y={p.y} delay={0.5 + i * 0.08} onOpen={() => setPostcard(video)}>
                  {p.picture}
                </Postcard>
              )
            )
          })}
        </FitBox>
        <ParadePanel lit={stamps.length} total={meta.activities.length} ready={allDone} onOpen={() => (allDone ? openActivity('party') : void say(L.partyLocked))} />
      </div>
      {intro && (
        <StoryBeat
          lines={L.intro}
          scene={<BundScene />}
          onDone={() => {
            introSeen = true
            setIntro(false)
          }}
        />
      )}
      {postcard && <VideoBreak video={postcard} onDone={() => setPostcard(null)} />}
    </div>
  )
}

/** A postcard's little picture: the world with China on it. */
const GLOBE = (
  <svg viewBox="0 0 40 40" aria-hidden style={{ width: '78%' }}>
    <circle cx="20" cy="20" r="17" fill="#8ccfff" />
    <path d="M20 3A17 17 0 0 1 20 37C27 32 30 26 30 20C30 14 27 8 20 3Z" fill="#5fb0ea" opacity="0.6" />
    <path d="M9 13C12 9 17 8 21 10C25 9 29 11 30 15C32 19 29 22 26 22C25 26 22 28 19 26C15 27 13 24 14 21C10 20 7 17 9 13Z" fill="#73cf86" />
    <path d="M11 29C13 27 16 28 17 30C16 33 13 33 11 31Z" fill="#73cf86" />
    <circle cx="24" cy="17" r="3.2" fill="#ff4f9a" />
    <circle cx="24" cy="17" r="1.3" fill="#fff" />
    <ellipse cx="13" cy="11" rx="4" ry="2" fill="#fff" opacity="0.6" />
  </svg>
)
/** A postcard's little picture: the head of a New Year dancing dragon. */
const DANCER = (
  <svg viewBox="0 0 40 40" aria-hidden style={{ width: '84%' }}>
    <path d="M9 9L5 2L13 6ZM31 9L35 2L27 6Z" fill="#ffc83d" />
    <path d="M6 20C6 11 12 6 20 6C28 6 34 11 34 20C34 29 28 35 20 35C12 35 6 29 6 20Z" fill="#ff6b6b" />
    <path d="M20 6C28 6 34 11 34 20C34 29 28 35 20 35C26 31 29 26 29 20C29 14 26 9 20 6Z" fill="#d9485e" />
    <path d="M7 15Q13 9 20 12Q27 9 33 15Q27 13 20 16Q13 13 7 15Z" fill="#fff" />
    <circle cx="13.500" cy="19" r="4.300" fill="#fff" />
    <circle cx="26.500" cy="19" r="4.300" fill="#fff" />
    <circle cx="14" cy="19.500" r="2.200" fill="#2b2330" />
    <circle cx="26" cy="19.500" r="2.200" fill="#2b2330" />
    <ellipse cx="20" cy="24" rx="3.200" ry="2.200" fill="#ffc83d" />
    <path d="M11 27Q20 36 29 27Q20 30 11 27Z" fill="#fff" />
    <circle cx="8.500" cy="25" r="2.200" fill="#ff8fb8" />
    <circle cx="31.500" cy="25" r="2.200" fill="#ff8fb8" />
  </svg>
)

/** Real-world video postcards on the quiet corners of the map (videos from meta.videos). */
const POSTCARDS: { video: string; x: number; y: number; picture: ReactNode }[] = [
  // The dragon dance sits in the sea off the south-east coast. The map draws no land under it: Taiwan is neither
  // coloured as China nor as a neighbour, so the map takes no side.
  { video: 'dragon-dance', x: 73.2, y: 82.4, picture: DANCER },
  { video: 'overview', x: 94, y: 40, picture: GLOBE }, // out at sea in the east: where is China?
]
/** A postcard's touch target: 88 px on iPad, 64 px on iPhone (the card drawn in it is smaller). */
const POSTCARD_TARGET = 'max(64px, min(88px, 13cqw, calc(var(--target) - 8px)))'

function Postcard({ video, x, y, delay, onOpen, children }: { video: PlaceVideo; x: number; y: number; delay: number; onOpen: () => void; children: ReactNode }) {
  return (
    <motion.button
      aria-label={`Video: ${video.title}`}
      initial={{ scale: 0 }}
      animate={{ scale: 1, rotate: [-5, 3, -5] }}
      transition={{ scale: { delay, type: 'spring', duration: 0.5 }, rotate: { repeat: Infinity, duration: 3.4, ease: 'easeInOut' } }}
      whileTap={{ scale: 0.85 }}
      onClick={() => {
        sounds.pop()
        onOpen()
      }}
      style={{
        position: 'absolute',
        left: `${x}%`,
        top: `${y}%`,
        translate: '-50% -50%',
        width: POSTCARD_TARGET,
        height: POSTCARD_TARGET,
        padding: 0,
        border: 'none',
        background: 'none',
        display: 'grid',
        placeItems: 'center',
        willChange: 'transform',
        zIndex: 3,
      }}
    >
      {/* A white card with a picture and a pink play badge, flat like the pins. */}
      <span style={{ position: 'relative', width: 'clamp(40px, 6cqw, 64px)', aspectRatio: '1.12', pointerEvents: 'none', borderRadius: '22%', border: '3px solid #fff', background: '#fff7f0', boxShadow: '0 5px 0 rgba(75, 58, 140, 0.22)', display: 'grid', placeItems: 'center' }}>
        {children}
        <span style={{ position: 'absolute', right: '-20%', bottom: '-20%', width: '50%', aspectRatio: '1', borderRadius: '50%', background: '#ff4f9a', border: '2.5px solid #fff', color: '#fff', display: 'grid', placeItems: 'center' }}>
          <HudGlyph icon="play" size="62%" />
        </span>
      </span>
    </motion.button>
  )
}

/** Plum blossom petals drifting down over the hub. */
function Petals() {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 2 }}>
      {Array.from({ length: 9 }, (_, i) => (
        <motion.div
          key={i}
          initial={{ y: '-10vh', x: 0, rotate: 0 }}
          animate={{ y: '110vh', x: [0, 30, -20, 25, 0], rotate: [0, 180, 360] }}
          transition={{ repeat: Infinity, duration: 11 + (i % 4) * 2.5, delay: i * 1.7, ease: 'linear' }}
          style={{ position: 'absolute', left: `${(i * 37 + 7) % 100}%`, width: 16, height: 12, borderRadius: '60% 0 60% 0', background: i % 2 ? '#FF8FB8' : '#FFC4DA', opacity: 0.9, willChange: 'transform' }}
        />
      ))}
    </div>
  )
}

/** The dragon parade: one lantern lights up for every stamp; when they all glow, the finale opens. */
function ParadePanel({ lit, total, ready, onOpen }: { lit: number; total: number; ready: boolean; onOpen: () => void }) {
  return (
    <motion.button
      aria-label="Party"
      className={ready ? 'party-panel world-glow' : 'party-panel'}
      whileTap={{ scale: 0.95 }}
      onClick={() => {
        sounds.pop()
        onOpen()
      }}
      style={{ position: 'relative', flexShrink: 0, borderRadius: 28, border: `5px solid ${INK}`, boxShadow: 'var(--shadow)', background: '#4B3B7A', overflow: 'hidden', containerType: 'size', padding: 0 }}
    >
      <div style={{ position: 'absolute', left: '4%', right: '4%', top: '6%', display: 'flex', justifyContent: 'space-between' }}>
        {Array.from({ length: total }, (_, i) => (
          <motion.div key={i} animate={{ rotate: [-6, 6, -6] }} transition={{ repeat: Infinity, duration: 2 + i * 0.2 }} style={{ width: `min(${88 / total}%, 26cqh)`, transformOrigin: '50% 0%' }}>
            <Lantern lit={i < lit} dim={i >= lit} />
          </motion.div>
        ))}
      </div>
      {/* Long Long, the dragon who leads the parade, waiting for the lanterns. */}
      <motion.div animate={{ y: [0, -5, 0], rotate: [-3, 3, -3] }} transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }} style={{ position: 'absolute', left: 0, right: 0, bottom: '17%', display: 'flex', justifyContent: 'center', pointerEvents: 'none', willChange: 'transform' }}>
        <LongLong height="min(44cqh, 74cqw, 250px)" />
      </motion.div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: '5%', display: 'flex', justifyContent: 'center' }}>
        <span style={{ background: '#FFC83D', color: INK, borderRadius: 999, padding: '4px 16px 4px 12px', fontWeight: 700, fontSize: 'clamp(18px, 3vmin, 28px)', border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', gap: '0.3em' }}>
          <Lantern style={{ width: '0.8em', flex: 'none' }} />
          {lit}/{total}
        </span>
      </div>
    </motion.button>
  )
}

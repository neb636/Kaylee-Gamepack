// Italy: "Lupa Sings at the Opera" (plan: planning/around-the-world/italy.md (retired; in git history)). Built in stages: the boot map and the
// Pizzeria in Naples came first; pins whose activities aren't built yet say "coming soon". The hub's map is drawn by
// hand (ItalyMap.tsx, from scripts/italy-map.mjs), with a round picture pin for each place.
import { motion } from 'motion/react'
import { useEffect, useRef, useState, type ComponentType } from 'react'
import { BigButton, firstTime, say, SparklePuppet, sounds, type PuppetHandle, useTimers } from '../../../sdk'
import { FitBox } from '../../kit/Chrome'
import { MapPin, PinPicture } from '../../kit/MapPin'
import { useStampFlow, type ActivityProps } from '../../kit/stampFlow'
import pinColosseum from '../../shelf/icons/italy/colosseum.svg'
import pinEtna from '../../shelf/icons/italy/etna.svg'
import pinOlives from '../../shelf/icons/italy/olives.svg'
import pinPizzeria from '../../shelf/icons/italy/pizzeria.svg'
import pinTrevi from '../../shelf/icons/italy/trevi.svg'
import pinVenice from '../../shelf/icons/italy/venice.svg'
import { StoryBeat } from '../../kit/StoryBeat'
import type { PlaceProps } from '../../types'
import { Colosseum } from './activities/colosseum/Colosseum'
import { Etna } from './activities/etna/Etna'
import { OliveGrove } from './activities/olives/OliveGrove'
import { Opera } from './activities/opera/Opera'
import { Pizzeria } from './activities/pizzeria/Pizzeria'
import { NaplesBayScene } from './activities/pizzeria/scenes/Bay'
import { Trevi } from './activities/trevi/Trevi'
import { Venice } from './activities/venice/Venice'
import { art } from './art'
import { ItalyMap, MAP_RATIO } from './ItalyMap'
import { L } from './lines'
import { PINS } from './mapLand'
import { INK } from './puppets/ink'
import { Lupa } from './puppets/Lupa'

export type { ActivityProps } from '../../kit/stampFlow'

/** The opera waits until the band is full (all six stamps). Test links skip the wait: #/world/italy/party?stamps=all. */
const OPERA_LOCKED = true

const ACTIVITIES: Record<string, ComponentType<ActivityProps>> = { pizzeria: Pizzeria, olives: OliveGrove, trevi: Trevi, colosseum: Colosseum, venice: Venice, etna: Etna }

/**
 * The pins stand on their real places, and Rome's two and Naples' are close together, so each is an eighth of the map
 * wide (of the map itself, which FitBox makes min(100cqw, 100cqh x its ratio)), never under 44 px on a phone's small
 * map: a little smaller than other places' pins there. The touch target stays finger-sized; iPads get the usual size.
 */
const PIN_SIZE = `clamp(44px, min(12cqw, ${12 * MAP_RATIO}cqh), 88px)`

/** The six places on the map (their pins' spots come from mapLand.ts through meta), each pin's picture until its stamp
 *  is hers (the game's own drawing from the shelf), and the instrument each friend brings to Lupa's band. Only
 *  activities listed in meta.activities are playable; the rest say "coming soon". */
const SPOTS: { id: keyof typeof PINS; name: string; pin: string; face: string; band: string }[] = [
  { id: 'venice', name: 'Venice', pin: pinVenice, face: art.gino, band: '🪗' },
  { id: 'colosseum', name: 'The Colosseum', pin: pinColosseum, face: art.cesare, band: art.romanHorn },
  { id: 'trevi', name: 'Trevi Fountain', pin: pinTrevi, face: art.lupa, band: '⭐' },
  { id: 'pizzeria', name: 'Pizzeria in Naples', pin: pinPizzeria, face: art.bruno, band: art.mandolin },
  { id: 'olives', name: 'Olive Grove', pin: pinOlives, face: art.spina, band: art.tambourine },
  { id: 'etna', name: 'Snow on a Volcano', pin: pinEtna, face: art.nino, band: '🎹' },
]

export default function Place(props: PlaceProps) {
  const { meta, activity, stamps, setProgress, backToMap, onWin } = props
  const stamp = useStampFlow(props)

  if (activity === 'party') {
    const ready = meta.activities.every((a) => stamps.includes(a.id))
    if (OPERA_LOCKED && !ready) return <OperaSoon backToMap={backToMap} />
    return <Opera setProgress={setProgress} onDone={onWin} />
  }

  const Activity = activity ? ACTIVITIES[activity] : undefined
  const info = meta.activities.find((a) => a.id === activity)
  if (Activity && info)
    return (
      <>
        <Activity key={activity} setProgress={setProgress} onDone={stamp.finishFor(info)} />
        {stamp.overlay}
      </>
    )
  return <Hub {...props} />
}

// Lupa says hello once per visit to the app.
let introSeen = false

function Hub({ meta, stamps, openActivity }: PlaceProps) {
  const timers = useTimers()
  const [intro, setIntro] = useState(stamps.length === 0 && !introSeen)
  const [wiggle, setWiggle] = useState<string | null>(null)
  const playable = new Set(meta.activities.map((a) => a.id))

  useEffect(() => {
    // Only when something is new (her first look, a new stamp, the party): coming back with nothing new is quiet.
    if (intro || stamps.length === 0 || !firstTime(`italy:hub:${stamps.length}`)) return
    void say(L.hubNext)
  }, [intro, stamps.length])

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#92d8fb', padding: 'var(--top-clear) 12px calc(var(--safe-bottom) + 12px)', display: 'flex', overflow: 'hidden' }}>
      <div className="world-split" style={{ flex: 1, minHeight: 0, gap: 'min(14px, 2vh)', alignItems: 'center', position: 'relative' }}>
        <FitBox ratio={MAP_RATIO}>
          <ItalyMap />
          {/* The six places: the game's picture in a gold ring that pulses until its stamp is hers, then the friend who joined the band. */}
          {SPOTS.map((spot, i) => {
            const open = playable.has(spot.id)
            const done = stamps.includes(spot.id)
            return (
              <MapPin
                key={spot.id}
                label={open ? spot.name : `${spot.name} coming soon`}
                x={PINS[spot.id][0]}
                y={PINS[spot.id][1]}
                index={i}
                size={PIN_SIZE}
                done={done}
                dim={!open}
                wiggle={wiggle === spot.id}
                onTap={() => {
                  if (open) return openActivity(spot.id)
                  setWiggle(spot.id)
                  timers.later(() => setWiggle(null), 650)
                  void say(L.soon)
                }}
              >
                {done ? <PinPicture src={spot.face} /> : <PinPicture src={spot.pin} fill />}
              </MapPin>
            )
          })}
        </FitBox>
        <BandPanel done={SPOTS.filter((s) => stamps.includes(s.id))} total={SPOTS.length} onOpen={() => openActivity('party')} />
      </div>
      {intro && (
        <StoryBeat
          lines={L.intro}
          friend={<Lupa height="100%" />}
          scene={<NaplesBayScene />}
          onDone={() => {
            introSeen = true
            setIntro(false)
          }}
        />
      )}
    </div>
  )
}

/** Lupa's band: a little stage where one friend's instrument appears for every stamp. Tap it for the opera finale. */
function BandPanel({ done, total, onOpen }: { done: typeof SPOTS; total: number; onOpen: () => void }) {
  const seats = Array.from({ length: total - 1 }, (_, i) => done[i])
  const timers = useTimers()
  const lupa = useRef<PuppetHandle>(null)
  useEffect(() => {
    const t = timers.later(() => void lupa.current?.play(done.length ? 'cheer' : 'wave'), 700)
    return () => clearTimeout(t)
  }, [done.length])
  return (
    <motion.button
      aria-label="Party"
      whileTap={{ scale: 0.95 }}
      onClick={() => {
        sounds.pop()
        onOpen()
      }}
      className="party-panel"
      style={{ position: 'relative', flexShrink: 0, borderRadius: 28, border: `5px solid ${INK}`, boxShadow: 'var(--shadow)', background: '#6B4F8F', overflow: 'hidden', containerType: 'size', padding: 0 }}
    >
      {/* Stage curtains and boards */}
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '12%', background: '#E8574F', borderRight: `4px solid ${INK}` }} />
      <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '12%', background: '#E8574F', borderLeft: `4px solid ${INK}` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '22%', background: '#C98B5B', borderTop: `4px solid ${INK}` }} />
      <div style={{ position: 'absolute', left: '15%', right: '15%', top: '8%', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4%' }}>
        {seats.map((s, i) => (
          <motion.div
            key={i}
            animate={s ? { y: [0, -5, 0] } : {}}
            transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.15 }}
            style={{ width: 'min(20cqw, 17cqh)', aspectRatio: '1', borderRadius: '50%', background: s ? '#FFF4E4' : 'rgba(255,255,255,.18)', border: `3px ${s ? 'solid' : 'dashed'} ${s ? INK : 'rgba(255,255,255,.6)'}`, display: 'grid', placeItems: 'center', fontSize: 'min(11cqw, 10cqh)' }}
          >
            {s && (s.band.includes('/') || s.band.startsWith('data:') ? <img src={s.band} alt="" style={{ width: '80%' }} /> : s.band)}
          </motion.div>
        ))}
      </div>
      {/* Lupa herself, alive on her stage (her puppet, not a picture): she waves hello, and cheers once friends have joined. */}
      <div style={{ position: 'absolute', left: '50%', bottom: '12%', translate: '-50% 0', height: 'min(46cqh, 40cqw)', pointerEvents: 'none' }}>
        <Lupa ref={lupa} height="100%" />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: '3%', display: 'flex', justifyContent: 'center' }}>
        <span style={{ background: '#FFC83D', color: INK, borderRadius: 999, padding: '2px 14px', fontWeight: 700, fontSize: 'clamp(16px, 2.6vmin, 24px)', border: `4px solid ${INK}` }}>
          🎵 {done.length}/{total}
        </span>
      </div>
    </motion.button>
  )
}

/** Before the band is full (route `party`): Lupa's opera night arrives when every stamp is collected. */
function OperaSoon({ backToMap }: { backToMap: () => void }) {
  const timers = useTimers()
  const sparkle = useRef<PuppetHandle>(null)
  const lupa = useRef<PuppetHandle>(null)
  useEffect(() => {
    void say(L.bandSoon)
    const t = timers.later(() => {
      void sparkle.current?.play('wave')
      void lupa.current?.play('howl')
    }, 400)
    return () => clearTimeout(t)
  }, [])
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: 'min(20px, 3vh)', padding: 'var(--top-clear) 20px calc(var(--safe-bottom) + 28px)' }}>
      <NaplesBayScene />
      <div style={{ position: 'relative', background: '#fff', borderRadius: 'var(--radius)', padding: '12px 26px', boxShadow: 'var(--shadow)', fontSize: 'clamp(22px, min(4vw, 5vh), 38px)', fontWeight: 600, textAlign: 'center' }}>🎭 {L.bandSoon}</div>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', gap: 'min(20px, 3vw)' }}>
        <SparklePuppet ref={sparkle} height="min(300px, 34vh, 40vw)" lookToward={0.5} />
        <Lupa ref={lupa} height="min(260px, 30vh, 36vw)" onTap={() => void lupa.current?.play('howl')} />
      </div>
      <BigButton onClick={backToMap} ariaLabel="Return to Italy" style={{ position: 'relative' }}>
        🍕 ▶
      </BigButton>
    </div>
  )
}

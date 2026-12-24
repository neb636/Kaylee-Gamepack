// Santa's Sleigh Ride on screen (ride.ts is the world): the 3D view, the steering circle under her finger, Sparkle in
// the corner with what to do, and Santa and Pip saying their own lines when something happens. In the corner at the
// top, what she's filling: her tower of presents, then the houses she has lit, then the rings of the big tree. The
// address bar follows her (sections.ts).
import { motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { WebGLRenderer } from 'three'
import { burst, say, speakingVoice, type Line, useTimers } from '../../../../../sdk'
import { Anchors } from '../../../../engine3d/Anchors'
import { SteerHint, SteerWheel } from '../../../../engine3d/SteerWheel'
import { View3D, type RenderMode } from '../../../../engine3d/View3D'
import { afterTalk, Guide, type GuideHandle } from '../../../../kit/Guide'
import { useSections } from '../../../../kit/sections'
import { L } from '../../lines'
import { CHIMNEYS } from './course'
import { RIDE_ANCHORS, RideWorld, type Moment, type Poke, type RideEvents, type RideStart } from './ride'
import RIDE_SECTIONS, { type RideSection } from './sections'

const RINGS = 5
/** Seconds between two of the friends' own remarks, so nobody chatters over the play. */
const GAP_S = 5
/** The cheer, the fireworks and her curtsy before the stamp. */
const DONE_MS = 6500

const whole = (v: string, max: number) => Math.max(0, Math.min(max, Math.floor(+v) || 0))

export function SantaRide({ onDone }: { onDone: () => void }) {
  const timers = useTimers()
  const { start, param, enter } = useSections(RIDE_SECTIONS)
  const [run, setRun] = useState<RideStart & { n: number }>(() => ({
    section: (start ?? 'lane') as RideSection,
    gifts: whole(param('gifts'), 150),
    wear: param('wear').replace(/[^rshawc]/g, ''),
    lit: whole(param('lit'), RINGS),
    n: 0,
  }))
  const [section, setSection] = useState<RideSection>(run.section)
  const [now, setNow] = useState({ gifts: run.gifts, wear: run.wear, houses: 0, lit: run.lit })
  const [mode, setMode] = useState<RenderMode>('webgl')
  const worldRef = useRef<RideWorld | null>(null)
  const wheelRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLDivElement>(null)
  const guide = useRef<GuideHandle>(null)
  const said = useRef<Record<string, number>>({})
  const lastSaid = useRef(-Infinity)
  const live = useRef({ section: run.section, ...now })
  const cancel = useRef<() => void>(undefined)

  const address = () => {
    const { section: s, gifts, wear, lit } = live.current
    enter(s, s === 'tree' ? { wear, lit: String(lit) } : { gifts: String(gifts), wear })
  }
  useEffect(() => address(), [run])
  useEffect(() => () => cancel.current?.(), [])

  /** Something a friend says about what just happened: in turn, a few times each, never over anyone. */
  const chat = (key: string, lines: Line | Line[], max = 2, gap = GAP_S) => {
    const t = performance.now() / 1000
    const n = said.current[key] ?? 0
    if (n >= max || t - lastSaid.current < gap || speakingVoice()) return
    said.current[key] = n + 1
    lastSaid.current = t
    void say(Array.isArray(lines) ? lines[n % lines.length] : lines)
  }
  const arrive = (s: RideSection) => {
    const g = guide.current
    if (s === 'lane') {
      void say(L.ride.spill)
      void say(L.ride.why, { interrupt: false })
    } else if (s === 'ice') g?.once('ride:ice', L.ride.hints.ice, true)
    else if (s === 'tree' && live.current.lit < RINGS) {
      void say(L.ride.dark)
      g?.speak(L.ride.hints.tree, true)
    }
  }
  useEffect(() => arrive(run.section), [])

  const moment = (m: Moment, detail?: string | number) => {
    // (She's off: Santa's story first, then Sparkle's how-to in the bubble and out loud.)
    if (m === 'go') guide.current?.speak(L.ride.hints.lane, true)
    else if (m === 'golden') {
      const n = said.current.golden ?? 0
      if (!n) guide.current?.speak(L.ride.golden[0], true)
      else chat('golden2', L.ride.golden[1])
      said.current.golden = n + 1
    } else if (m === 'gate') {
      lastSaid.current = performance.now() / 1000
      void say(L.ride.wear[detail as keyof typeof L.ride.wear])
    } else if (m === 'bump') chat('bump', L.ride.bump)
    else if (m === 'snowball') chat('snowball', L.ride.snowball, 1)
    else if (m === 'cookie') void say(L.ride.cookie)
    else if (m === 'train') chat('train', L.ride.train, 1, 2)
    else if (m === 'aboard') void say(L.ride.aboard)
    else if (m === 'job') void say(L.ride.job, { interrupt: false })
    else if (m === 'takeoff') guide.current?.speak(L.ride.hints.fly, true)
    else if (m === 'house') chat('house', L.ride.houses, 3, 7)
    else if (m === 'halfway') chat('halfway', L.ride.halfway, 1, 1)
    else if (m === 'arrive') void say(L.ride.arrive)
    else if (m === 'ring') chat('ring', L.ride.rings, 3, 2.5)
    else if (m === 'star') void say(L.ride.star)
  }

  const events = useRef<RideEvents>({
    section: (s) => {
      live.current.section = s
      setSection(s)
      address()
      arrive(s)
    },
    state: (n) => {
      live.current = { ...live.current, ...n }
      setNow(n)
      if (live.current.section === 'lane' && n.gifts === 4) guide.current?.once('ride:gate', L.ride.gate, true)
      address()
    },
    moment,
    poke: (id: Poke) => {
      const p = L.ride.pokes
      if (id === 'santa') chat('poke:santa', p.santa, 6, 1)
      else if (id === 'pip') chat('poke:pip', p.pip, 6, 1)
      else if (id === 'reindeer' || id === 'snowman' || id === 'house' || id === 'penguin') guide.current?.once(`ride:${id}`, p[id])
    },
    finale: () => {
      burst()
      void say(L.ride.finale)
      timers.later(() => (cancel.current = afterTalk(() => {
        worldRef.current?.hush()
        onDone()
      }, 4000)), DONE_MS)
    },
  })

  const make = (renderer: WebGLRenderer) => {
    const w = new RideWorld(renderer, run, events.current)
    w.setWheelElement(wheelRef.current)
    w.setHintElement(hintRef.current)
    return w
  }

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#33387F', overflow: 'clip' }}>
      <View3D
        key={run.n}
        name="Santa's Village"
        qaKey="__christmasQA"
        worldRef={worldRef}
        onMode={setMode}
        make={make}
        anchors={(input, els) => (
          <>
            <Anchors list={RIDE_ANCHORS} els={els} {...input} />
            <SteerWheel ref={wheelRef} />
            <SteerHint ref={hintRef} />
          </>
        )}
      />
      {mode === 'lost' && (
        <button
          onClick={() => {
            setMode('webgl')
            setRun((r) => ({ section, gifts: now.gifts, wear: now.wear, lit: now.lit, n: r.n + 1 }))
          }}
          style={{ position: 'absolute', inset: 0, zIndex: 30, background: 'rgba(233,236,255,.9)', border: 'none', fontSize: 'clamp(24px, 5vw, 40px)', fontWeight: 700, color: 'var(--ink)' }}
        >
          🎅 Wake Santa
        </button>
      )}
      <div style={{ position: 'absolute', right: 16, top: 'calc(var(--top-clear) + 8px)', zIndex: 20, pointerEvents: 'none' }}>
        {section === 'lane' || section === 'ice' ? (
          <Count n={now.gifts} label={`${now.gifts} presents`} picture={<GiftIcon />} />
        ) : section === 'fly' ? (
          <Count n={now.houses} of={CHIMNEYS.length} label={`${now.houses} of ${CHIMNEYS.length} houses`} picture={<HouseIcon on={now.houses > 0} />} />
        ) : (
          <Rings n={now.lit} />
        )}
      </div>
      <Guide ref={guide} santaHat hint={section === 'tree' && now.lit >= RINGS ? null : L.ride.hints[section]} />
    </div>
  )
}

const pill = { display: 'flex', alignItems: 'center', gap: 10, padding: '6px 16px 6px 8px', borderRadius: 999, background: 'rgba(255,255,255,.94)', border: '4px solid #fff', boxShadow: 'var(--shadow)', color: 'var(--ink)', fontWeight: 800 } as const

function Count({ n, of, label, picture }: { n: number; of?: number; label: string; picture: ReactNode }) {
  return (
    <div aria-label={label} style={pill}>
      <motion.span key={n} initial={{ scale: n ? 1.5 : 1, rotate: n ? -14 : 0 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 12 }} style={{ display: 'block', width: 'clamp(38px, 6.4vmin, 58px)', lineHeight: 0 }}>
        {picture}
      </motion.span>
      <span style={{ fontSize: 'clamp(26px, 5vmin, 44px)', lineHeight: 1, minWidth: '1.2em', textAlign: 'center' }}>{n}</span>
      {of !== undefined && (
        <span style={{ width: 'clamp(54px, 10vmin, 96px)', height: 12, borderRadius: 9, background: '#E3E4F8', overflow: 'hidden' }}>
          <span style={{ display: 'block', height: '100%', width: `${(n / of) * 100}%`, background: 'linear-gradient(90deg,#FFC83D,#FF8FB8)', borderRadius: 9, transition: 'width .4s' }} />
        </span>
      )}
    </div>
  )
}
function Rings({ n }: { n: number }) {
  return (
    <div aria-label={`${n} of ${RINGS} lights`} style={{ ...pill, padding: '8px 14px', gap: 8 }}>
      {Array.from({ length: RINGS }, (_, i) => (
        <motion.svg key={i} viewBox="0 0 24 24" animate={{ scale: i < n ? [1.7, 1] : 1 }} transition={{ type: 'spring', stiffness: 380, damping: 12 }} style={{ width: 'clamp(20px, 3.6vmin, 32px)' }}>
          <path d="M12 1.8l3 6.5 7.1.8-5.3 4.8 1.5 7L12 17.3 5.7 20.9l1.5-7L1.9 9.1 9 8.3z" fill={i < n ? '#FFC83D' : '#E3E4F8'} stroke={i < n ? '#E79A12' : '#C3C6EA'} strokeWidth="1.6" strokeLinejoin="round" />
        </motion.svg>
      ))}
    </div>
  )
}
const GiftIcon = () => (
  <svg viewBox="0 0 60 60" aria-hidden>
    <rect x="9" y="27" width="42" height="27" rx="5" fill="#FF6FA5" />
    <rect x="5" y="18" width="50" height="13" rx="5" fill="#FF8FB8" />
    <rect x="25" y="18" width="10" height="36" fill="#FFF6D8" />
    <path d="M30 18C20 18 13 15 14 9s11-5 16 9c5-14 15-15 16-9s-6 9-16 9z" fill="#FFC83D" stroke="#E79A12" strokeWidth="2" strokeLinejoin="round" />
  </svg>
)
const HouseIcon = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 60 60" aria-hidden>
    <rect x="40" y="8" width="9" height="18" rx="2" fill="#C4574F" />
    <rect x="11" y="27" width="38" height="28" rx="4" fill="#F2A7B8" />
    <path d="M4 31L30 7l26 24c1 5-5 6-8 3L30 18 12 34c-3 3-9 2-8-3z" fill="#fff" stroke="#C9CEF2" strokeWidth="2" strokeLinejoin="round" />
    <rect x="16" y="35" width="11" height="11" rx="2" fill={on ? '#FFD24A' : '#59609E'} />
    <rect x="33" y="35" width="11" height="20" rx="3" fill="#E8344E" />
  </svg>
)

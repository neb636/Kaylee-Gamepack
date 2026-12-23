// The Poles' home base: the globe (globe/globe.ts), and the map of the story, "Pebble's Long Way Home". It shows once,
// on the world itself: a ribbon winds from the top of the globe to the bottom with a snow globe at each chapter, the
// friend she'll meet alive inside (globe/trail.ts, globe/snowGlobe.ts), and Sparkle's balloon sits on the next one. All
// five show from the start, so she can see how far Pebble has to go: finished ones stand on gold with a stamp, the next
// one glows, and the ones after it are frosted over (a tap rattles the snow, and the balloon jumps on the one that's
// next). The first time through, the story goes in order; once every chapter's stamp is in she can pick any game at any
// time. (Starting the story over puts it back in order.) Picking one flies the camera into its snow globe, then opens it.
// Once the whole story is told (the ending's stamp, and the trophy that comes with it), a movie ticket pops up in the
// corner: the real animals from the story, in the Theater. (No video plays after a chapter: it broke up the story.) Pola
// and Pebble stand at the North Pole and Papa looks for him down south. The globe is still a toy: she spins it (it comes
// back to the trail by itself), drags the sun so summer and night swap between the poles, and pokes what lives on it. The
// address bar follows her (sections.ts): which side faces her and where the summer is. Sparkle in the corner (kit/Guide)
// speaks only when something is new (her first look, a new stamp, every stamp); the friends answer a tap in their own
// voices.
import { useEffect, useRef, useState } from 'react'
import { onDevice, say, type Line, useTimers } from '../../../../../sdk'
import { Guide, type GuideHandle } from '../../../../kit/Guide'
import { HudButton } from '../../../../kit/Hud'
import { useSections } from '../../../../kit/sections'
import type { PlaceProps } from '../../../../types'
import { Anchors } from '../../../../engine3d/Anchors'
import { View3D, type AnchorInput, type RenderMode } from '../../../../engine3d/View3D'
import { L } from '../../lines'
import { GLOBE_ANCHORS, PolesGlobe, type GlobeEvents, type Side } from '../../globe/globe'
import { hubSfx } from '../../globe/sounds'
import HUB_SECTIONS, { type HubSection } from './sections'
import type { StopState } from '../../globe/snowGlobe'
import { HOME, trail, type Stop } from './stops'

// Per visit to the app: which friend line comes next when she taps them.
const taps = { pola: 0, pebble: 0, papa: 0, terry: 0 }
type Talker = keyof typeof taps
const isTalker = (id: string): id is Talker => id in taps
/** How long the camera flies into a picked snow globe before its chapter opens. */
const DIVE_MS = 950
/** The movie ticket's id while its Theater opens. */
const MOVIES = 'movies'

export function Hub({ meta, stamps, openActivity }: PlaceProps) {
  const timers = useTimers()
  const { start, param, enter } = useSections(HUB_SECTIONS)
  const [initial] = useState(() => {
    const section = (start ?? 'globe') as HubSection
    // (A link to one of the globe's views holds still; arriving from the map or a chapter, the globe shows the way.)
    return { section, side: param('side') as Side, summer: param('summer') as Side, arrive: !location.hash.includes('/hub') }
  })
  const [mode, setMode] = useState<RenderMode>('webgl')
  const [engine, setEngine] = useState(0)
  const [side, setSide] = useState<Side>(initial.side)
  const [sunOut, setSunOut] = useState(initial.section !== 'globe')
  const [summer, setSummer] = useState<Side>(initial.section !== 'globe' ? initial.summer : 'middle')
  const [going, setGoing] = useState<string | null>(null)
  const worldRef = useRef<PolesGlobe | null>(null)
  const guide = useRef<GuideHandle>(null)
  const goTimer = useRef<number>(undefined)
  // The whole story told: home (the ending) has its stamp too, and the trophy came with it.
  const { stops, next, all, told } = trail(meta, stamps)
  // Each stop's look: done, next (the balloon's on it), or frosted until its turn. With every chapter's stamp in, nothing
  // is frosted: she can pick any of them.
  const looks: (Stop & { state: StopState })[] = stops.map((s, i) => ({ ...s, state: s.done ? 'done' : i === next ? 'next' : 'later' }))
  // A friend says it (their mouth moves on the globe), not Sparkle: no bubble in her corner.
  const friend = (l: Line) => void say(l)
  // What the address bar shows (so a copied link reproduces the moment).
  const now = useRef({ section: initial.section, side: initial.side, summer: initial.section !== 'globe' ? initial.summer : 'middle' })
  const show = () => {
    const n = now.current
    enter(n.section, n.section === 'sun' ? { side: n.side, summer: n.summer } : { side: n.side })
  }
  useEffect(show, [])
  // Sparkle speaks when something is new, once each: her first look, a new stamp (where the balloon is now), every stamp.
  useEffect(() => {
    const t = timers.later(() => {
      const id = stops[next].id
      if (told) guide.current?.once('hub:movies', L.hub.movies)
      else if (all) guide.current?.once('hub:home', L.hub.home)
      else if (stamps.length === 0) guide.current?.once('hub:welcome', L.hub.welcome)
      else if (id in L.hub.next) guide.current?.once(`hub:next:${id}`, L.hub.next[id as keyof typeof L.hub.next])
    }, 600)
    const stopWind = hubSfx.wind()
    return () => {
      clearTimeout(t)
      clearTimeout(goTimer.current)
      stopWind()
    }
  }, [])

  // (The globe keeps the first `events` it's given: the stops go through a ref, so a tap always sees this render's.)
  const pickRef = useRef<(id: string) => void>(() => {})
  const events = useRef<GlobeEvents>({
    side: (s) => {
      now.current.side = s
      setSide(s)
      show()
    },
    sunOut: () => {
      now.current.section = 'sun'
      setSunOut(true)
      show()
      guide.current?.once('sunOut', L.hub.sunOut)
    },
    summer: (s) => {
      now.current.summer = s
      setSummer(s)
      if (now.current.section !== 'globe') show()
      if (s !== 'middle' && now.current.section === 'sun') guide.current?.once(`summer-${s}`, L.hub.summer[s])
    },
    poke: (id) => {
      if (id.startsWith('stop:')) pickRef.current(id.slice(5))
      else if (isTalker(id)) {
        const lines = L.hub[id]
        friend(lines[taps[id]++ % lines.length])
      } else if (id in L.hub.pokes) guide.current?.once(`poke:${id}`, L.hub.pokes[id as keyof typeof L.hub.pokes])
    },
  })

  /** A snow globe: the camera flies in, then its chapter opens. One still frosted over only rattles (home: Papa, still
   *  looking, says so). */
  const pick = (id: string) => {
    const s = looks.find((x) => x.id === id)
    if (!s || going) return
    if (s.state === 'later') {
      worldRef.current?.notYet(id)
      hubSfx.snow()
      if (id === HOME) friend(L.hub.papa[0])
      return
    }
    hubSfx.pick()
    worldRef.current?.dive(id)
    setGoing(id)
    goTimer.current = timers.later(() => openActivity(id), DIVE_MS)
  }
  pickRef.current = pick

  // What she's stuck on, for Sparkle's hint (shown in her bubble, not said: the globe is a toy).
  const hint: Line = told ? L.hub.movies : all ? L.hub.home : sunOut && summer === 'middle' ? L.hub.sun : stamps.length > 0 && !sunOut && side === 'middle' ? L.hub.spin : L.hub.spots

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(#7E78D8, #BFA3EE 50%, #FFC6DF)', overflow: 'clip' }}>
      <View3D
        key={engine}
        name="The globe"
        qaKey="__polesGlobeQA"
        worldRef={worldRef}
        onMode={setMode}
        make={(renderer) =>
          new PolesGlobe(
            renderer,
            { side: now.current.side, sun: now.current.section !== 'globe', summer: now.current.summer, stops: looks, next, arrive: initial.arrive && engine === 0 },
            events.current,
          )
        }
        anchors={(input, els) => (
          <>
            <Anchors list={GLOBE_ANCHORS} els={els} {...input} />
            <StopButtons stops={looks} els={els} going={!!going} {...input} />
          </>
        )}
      />
      {mode === 'lost' && (
        <button
          onClick={() => {
            setMode('webgl')
            setEngine((n) => n + 1)
          }}
          style={{ position: 'absolute', inset: 0, zIndex: 30, background: 'rgba(246,238,255,.88)', border: 'none', fontSize: 'clamp(24px, 5vw, 40px)', fontWeight: 700, color: 'var(--ink)' }}
        >
          {onDevice('Tap to wake the globe', 'Click to wake the globe')}
        </button>
      )}
      {told && !going && (
        <HudButton role="open" slot="bottom-right" size="lg" pulse label="Real animals movies" data-activity={MOVIES} onClick={() => openActivity('theater')}>
          <Ticket />
        </HudButton>
      )}
      <Guide ref={guide} hint={hint} voice={false} />
    </div>
  )
}

/** The snow globes' buttons, laid over them by the globe every frame (globe.ts placeAnchors): their names for VoiceOver
 *  and the robots, and a finished one's stamp. A press can still turn into a spin of the globe. */
function StopButtons({ stops, els, going, onDown, onKey }: AnchorInput & { stops: (Stop & { state: StopState })[]; els: Map<string, HTMLElement>; going: boolean }) {
  return stops.map((s) => (
    <button
      key={s.id}
      ref={(el) => {
        if (el) els.set(`stop:${s.id}`, el)
        else els.delete(`stop:${s.id}`)
      }}
      aria-label={s.name}
      data-anchor={`stop:${s.id}`}
      data-activity={s.id}
      data-finale={s.id === HOME || undefined}
      data-next={s.state === 'next' || undefined}
      data-done={s.done || undefined}
      data-later={s.state === 'later' || undefined}
      onPointerDown={(e) => {
        e.preventDefault()
        onDown(e, `stop:${s.id}`)
      }}
      // Keyboard (Enter/Space) only: pointer taps are handled on pointer up by the tracker.
      onClick={(e) => e.detail === 0 && onKey(`stop:${s.id}`)}
      style={{ position: 'absolute', left: 0, top: 0, display: 'none', padding: 0, border: 'none', borderRadius: '50%', background: 'transparent', touchAction: 'none', cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}
    >
      {s.done && !going && <StampMark />}
    </button>
  ))
}

/** A finished stop's mark: a round pink stamp with a white tick, pressed on a little askew. */
function StampMark() {
  return (
    <svg viewBox="0 0 40 40" style={{ position: 'absolute', right: '2%', bottom: '2%', width: '36%', transform: 'rotate(-12deg)', pointerEvents: 'none' }} aria-hidden>
      <circle cx="20" cy="20" r="17" fill="#FF4F9A" stroke="#fff" strokeWidth="4" />
      <circle cx="20" cy="20" r="12.5" fill="none" stroke="#fff" strokeWidth="1.5" strokeDasharray="2 2.6" />
      <path d="M12.5 20.5l5 5.2 10-11" fill="none" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** The movie ticket at the end of the told story: a pink ticket with a play button (the Theater's real animals). */
function Ticket() {
  return (
    <svg viewBox="0 0 100 100" style={{ width: '82%', height: '82%', pointerEvents: 'none' }} aria-hidden>
      <g transform="rotate(-10 50 50)">
        <path d="M14 28h72a4 4 0 0 1 4 4v10a8 8 0 0 0 0 16v10a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V58a8 8 0 0 0 0-16V32a4 4 0 0 1 4-4z" fill="#FF8FB8" stroke="#2B2330" strokeWidth="3" strokeLinejoin="round" />
        <path d="M70 31v38" stroke="#fff" strokeWidth="2.5" strokeDasharray="4 4" />
        <circle cx="42" cy="50" r="15" fill="#fff" stroke="#2B2330" strokeWidth="2.5" />
        <path d="M37 42.5l13 7.5-13 7.5z" fill="#FF4F9A" stroke="#2B2330" strokeWidth="2" strokeLinejoin="round" />
        <path d="M80 44l1.8 3.7 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#FFC83D" stroke="#2B2330" strokeWidth="1.2" strokeLinejoin="round" />
      </g>
    </svg>
  )
}

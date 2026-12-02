// The toy: her finger leads the water. She puts a finger on the water drop and the stream follows it, down or
// sideways, never up (water can't climb: it wobbles, blubs and stays put). The same verb in three places:
//   hill    open ground: round the boulders, past whoever is thirsty, down to the stone channel.
//   valley  the bridge: lead it out over the valley and stone arches rise under it, one per pier. Let go, or point
//           far below, and it pours off the end as a waterfall onto whatever stands underneath.
//   rome    streets between the houses, a friend in each little square, the fountain's pipe at the bottom.
// Nothing can be missed and nothing is wrong: every route gets there, and she can start another stream from the
// spring any time. Everything per frame (the stream, the drop, the spray) is written straight to the DOM.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { burst, pick, say, sounds, spendHint, SparklePuppet, useAlive, useElementSize, useGameLoop, useTimers, type Line, type PuppetHandle } from '../../../../../sdk'
import { PromptBubble } from '../../../../kit/Stage'
import { L } from '../../lines'
import { Cesare } from '../../puppets/Cesare'
import { Gino } from '../../puppets/Gino'
import { Lupa } from '../../puppets/Lupa'
import type { WordId } from '../../WordCard'
import { flow, geoFor, span, WATER, type Box, type Geo, type LevelId, type Pt } from './geo'
import { Bays, SceneBack, SceneFront, TONE } from './scenes'
import { beds, wsfx } from './sfx'
import { Spray } from './spray'

const T = L.trevi
const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y)
const f1 = (n: number) => n.toFixed(1)
/** Most streams she can have going in one level (a new one starts at the spring). */
const MAX_STREAMS = 6

export interface LeadProps {
  level: LevelId
  /** The hill only: the spring is still under its rock. */
  sealed?: boolean
  /** One more star (the director counts them). */
  onStar: () => void
  /** The hill's spring is open: the leading starts. */
  onOpen?: () => void
  onDone: () => void
  showWord: (w: WordId) => void
}

interface Stream {
  pts: Pt[]
  d: string
}

export function Lead({ level, sealed = false, onStar, onOpen, onDone, showWord }: LeadProps) {
  const timers = useTimers()
  const alive = useAlive()
  const root = useRef<HTMLDivElement>(null)
  const probe = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const { width, height } = useElementSize(root)
  const u = Math.min(width, height) / 1000
  const box = useMemo<Box | null>(() => (u > 0 ? { W: width / u, H: height / u, top: (probe.current?.offsetHeight ?? 80) / u + 10 } : null), [width, height, u])
  const geo = useMemo(() => (box ? geoFor(level, box) : null), [level, box])

  const [wet, setWet] = useState<ReadonlySet<string>>(new Set())
  const [decks, setDecks] = useState<Pt[][]>([])
  const [poke, setPoke] = useState({ id: '', n: 0 })
  const [knocks, setKnocks] = useState(sealed ? 0 : 3)
  const [streams, setStreams] = useState(1)
  // `speak: false` is an idle hint: spendHint() decides whether it's heard, not the bubble.
  const [prompt, setPrompt] = useState<{ line: Line; speak: boolean } | null>(null)
  const [over, setOver] = useState(false)
  const lupa = useRef<PuppetHandle>(null)
  const sparkle = useRef<PuppetHandle>(null)
  const cesare = useRef<PuppetHandle>(null)
  const gino = useRef<PuppetHandle>(null)

  // Everything the loop reads and writes.
  const st = useRef({
    geo: null as Geo | null,
    streams: [] as Stream[],
    head: { x: 0, y: 0 },
    finger: null as Pt | null,
    grabbed: false,
    sealed,
    knocks: sealed ? 0 : 3,
    done: false,
    speed: 0,
    upT: 0,
    upCool: 0,
    idle: 0,
    flash: 0,
    strain: 0,
    fall: 0,
    fallen: false,
    told: new Set<string>(),
    wet: new Set<string>(),
    decks: [] as Pt[][],
    bay: [] as Pt[],
    led: 0,
    halfStar: false, // the bridge's halfway star, once: a resize rebuilds the decks but her stars stay
  })
  const el = useRef({ paths: [] as (SVGPathElement | null)[][], head: null as SVGGElement | null, face: null as SVGGElement | null, ring: null as SVGCircleElement | null, fall: null as SVGGElement | null, fallRect: null as SVGRectElement | null, shine: 0 })
  const spray = useRef(new Spray())

  // A new screen shape lays the level out again: the water starts over at the spring (her stars stay).
  useEffect(() => {
    if (!geo) return
    const s = st.current
    s.geo = geo
    s.streams = [{ pts: [{ ...geo.src }], d: `M${f1(geo.src.x)} ${f1(geo.src.y)}` }]
    s.head = { ...geo.src }
    s.grabbed = false
    s.decks = []
    s.bay = geo.bridge ? [{ x: geo.bridge.x0, y: geo.bridge.y0 }] : []
    setDecks(s.decks)
    setStreams(1)
  }, [geo])

  // For the QA robots (activities/trevi/qa.mjs): where things are on the screen, in px.
  useEffect(() => {
    const w = window as unknown as { __trevi?: () => unknown }
    w.__trevi = () => {
      const g = st.current.geo
      const r = root.current?.getBoundingClientRect()
      if (!g || !r) return null
      const px = (p: Pt) => ({ x: r.left + p.x * u, y: r.top + p.y * u })
      return { head: px(st.current.head), src: px(g.src), goal: px(g.goal), done: st.current.done, sealed: st.current.sealed, bridge: g.bridge ? { x0: px({ x: g.bridge.x0, y: 0 }).x, x1: px({ x: g.bridge.x1, y: 0 }).x } : null, things: g.things.filter((t) => !t.toy).map((t) => ({ id: t.id, below: !!t.below, ...px(t) })) }
    }
    return () => void delete w.__trevi
  }, [u])

  // The stage's ambience.
  useEffect(() => beds[level](), [level])

  // The opening line or two, then her hands are busy.
  useEffect(() => {
    void (async () => {
      if (level === 'hill' && sealed) {
        await say(T.hear)
        if (alive() && st.current.sealed) setPrompt({ line: T.tapRocks, speak: true })
      } else setPrompt({ line: level === 'hill' ? T.grab : level === 'valley' ? T.bridge : T.thirsty, speak: true })
    })()
  }, [])

  const cheer = () => {
    void lupa.current?.play(pick(['cheer', 'hop', 'wag']))
    void sparkle.current?.play('cheer')
  }
  const tell = (key: string, line: Line) => {
    const s = st.current
    if (s.told.has(key)) return false
    s.told.add(key)
    void say(line, { interrupt: false })
    return true
  }

  /** Something got its water. */
  const soak = (id: string) => {
    const s = st.current
    if (s.wet.has(id)) return
    s.wet = new Set(s.wet).add(id)
    setWet(s.wet)
    const g = s.geo!
    const t = g.things.find((x) => x.id === id)!
    burst(t.x / g.box.W, t.y / g.box.H)
    spray.current.splash(t.x, t.y, 16, TONE.waterLight)
    cheer()
    if (id === 'flowers' || id === 'lemons') (id === 'lemons' ? wsfx.pop : wsfx.bloom)()
    else if (id === 'pond') (wsfx.fill(), timers.later(wsfx.quack, 500))
    else if (id === 'sheep') (wsfx.splash(), timers.later(wsfx.baa, 350))
    else if (id === 'mill') wsfx.mill()
    else if (id === 'frogs') (wsfx.fill(), timers.later(wsfx.ribbit, 450))
    else if (id === 'tub') {
      wsfx.fill()
      void cesare.current?.play('cheer')
      void say(T.tub, { interrupt: false })
    } else if (id === 'bath') {
      wsfx.fill()
      void gino.current?.play('giggle')
      void say(T.bath, { interrupt: false })
    }
  }

  /** A tap on something that isn't the water. */
  const prod = (id: string) => {
    setPoke((p) => ({ id, n: p.n + 1 }))
    if (id === 'sheep') wsfx.baa()
    else if (id === 'pond') wsfx.quack()
    else if (id === 'frogs') wsfx.ribbit()
    else if (id === 'mill') wsfx.mill()
    else if (id === 'tub') void cesare.current?.play('flick')
    else if (id === 'bath') (wsfx.flap(), void gino.current?.play('hop'))
    else if (id === 'sun') sounds.sparkle()
    else if (id.startsWith('rock')) wsfx.rock()
    else if (id.startsWith('house')) wsfx.bell()
    else sounds.pop()
  }

  const finish = () => {
    const s = st.current
    if (s.done) return
    s.done = true
    s.grabbed = false
    setOver(true)
    setPrompt(null)
    onStar()
    const g = s.geo!
    burst(g.goal.x / g.box.W, g.goal.y / g.box.H)
    wsfx.splash()
    sounds.correct()
    cheer()
    void (async () => {
      if (level === 'hill') {
        await say(T.girl1)
        if (alive()) await say(T.girl2)
      } else if (level === 'valley') {
        await say(T.toRome)
        if (alive()) await say(T.aqueduct)
      } else await new Promise<void>((r) => timers.later(() => r(), 900))
      if (alive()) onDone()
    })()
  }

  /** A knock on the spring's rock: the third one pops it off. */
  const knock = () => {
    const s = st.current
    const g = s.geo!
    const n = (s.knocks += 1)
    setKnocks(n)
    if (n >= 3) {
      s.sealed = false
      wsfx.burst()
      spray.current.splash(g.src.x, g.src.y, 30, TONE.water, 620)
      onStar()
      cheer()
      showWord('acqua')
      setPrompt(null)
      onOpen?.()
      void say(T.found).then(() => alive() && !st.current.led && setPrompt({ line: T.grab, speak: true }))
    } else {
      wsfx.knock()
      wsfx.gurgle(n)
      spray.current.splash(g.src.x, g.src.y - 30, 5 + n * 3, TONE.waterLight, 260)
    }
  }

  const toUnits = (e: RPointerEvent): Pt => {
    const r = root.current!.getBoundingClientRect()
    return { x: (e.clientX - r.left) / u, y: (e.clientY - r.top) / u }
  }
  const down = (e: RPointerEvent) => {
    const s = st.current
    const g = s.geo
    if (!g || s.done) return
    const p = toUnits(e)
    s.idle = 0
    if (s.sealed) {
      if (dist(p, g.src) < 190) return knock()
    } else if (dist(p, s.head) < WATER.grab) {
      s.grabbed = true
      s.finger = p
      root.current!.setPointerCapture(e.pointerId)
      sounds.pickup()
      if (!s.led) setPrompt(null)
      return
    } else if (!g.bridge && dist(p, g.src) < WATER.grab && s.streams.length < MAX_STREAMS) {
      // Another stream from the spring.
      s.streams.push({ pts: [{ ...g.src }], d: `M${f1(g.src.x)} ${f1(g.src.y)}` })
      setStreams(s.streams.length)
      s.head = { ...g.src }
      s.grabbed = true
      s.finger = p
      root.current!.setPointerCapture(e.pointerId)
      wsfx.gurgle(1)
      return
    }
    const rock = g.rocks.findIndex((r) => dist(p, r) < r.r + 14)
    const house = g.blocks.findIndex((b) => p.x > b.x0 && p.x < b.x1 && p.y > b.y0 && p.y < b.y1)
    const thing = g.things.find((t) => dist(p, t) < t.r * 1.05)
    if (thing) prod(thing.id)
    else if (rock >= 0) prod(`rock${rock}`)
    else if (house >= 0) prod(`house${house}`)
    else if (!s.sealed) {
      // A touch on nothing: the drop waves so she sees where the water is.
      s.flash = 1
      spray.current.ripple(p.x, p.y)
      sounds.pop()
    }
  }
  const move = (e: RPointerEvent) => {
    const s = st.current
    if (s.grabbed) s.finger = toUnits(e)
  }
  const up = () => {
    st.current.grabbed = false
    st.current.finger = null
  }

  useGameLoop((dt, time) => {
    const s = st.current
    const g = s.geo
    const E = el.current
    if (!g) return
    const b = g.bridge
    let moved = 0
    if (s.grabbed && s.finger && !s.done) {
      const next = b ? span(b, s.head, s.finger, WATER.speed * dt) : flow(g, s.head, s.finger, WATER.speed * dt)
      moved = dist(next, s.head)
      if (moved > 0.01) {
        s.head = next
        s.led += moved
        const cur = s.streams[s.streams.length - 1]
        const last = cur.pts[cur.pts.length - 1]
        if (dist(last, next) >= WATER.step) {
          cur.pts.push(next)
          cur.d += `L${f1(next.x)} ${f1(next.y)}`
        }
        const d = `${cur.d}L${f1(next.x)} ${f1(next.y)}`
        for (const p of E.paths[s.streams.length - 1] ?? []) p?.setAttribute('d', d)
        if (b && next.x > b.x0 && next.x < b.x1 && dist(s.bay[s.bay.length - 1], next) > 14) s.bay.push(next)
        if (Math.random() < moved / 40) spray.current.drip(next.x, next.y, TONE.waterLight)
      }
      // Water can't climb: pulling it up the hill gets a wobble and a blub, and the first time Sparkle says why.
      const up = b ? false : s.finger.y < s.head.y - 90 && moved < 1
      s.upT = up ? s.upT + dt : 0
      s.strain = up ? 1 : s.strain
      if (s.upT > 0.45 && s.upCool <= 0) {
        s.upCool = 2.6
        s.upT = 0
        wsfx.blub()
        spray.current.splash(s.head.x, s.head.y, 6, TONE.waterLight, 200)
        if (!tell('downhill', T.downhill) && spendHint(T.downhill)) void say(T.downhill, { interrupt: false })
      }
    }
    s.upCool -= dt
    s.strain = Math.max(0, s.strain - dt * 2.5)
    s.speed += (Math.min(1, moved / dt / WATER.speed) - s.speed) * Math.min(1, dt * 10)
    if (s.speed > 0.04) wsfx.stream(s.speed)

    if (!s.done && !s.sealed) {
      // Who got water, and is it there yet?
      for (const t of g.things) if (!t.below && !t.toy && !s.wet.has(t.id) && dist(s.head, t) < t.r) soak(t.id)
      if (b) {
        // A pier under the water every time it passes a slot: the bay behind it stands up.
        while (s.decks.length < b.slots.length - 1 && s.head.x >= b.slots[s.decks.length + 1]) {
          const end = { x: b.slots[s.decks.length + 1], y: s.head.y }
          s.decks = [...s.decks, [...s.bay, end]]
          s.bay = [end]
          setDecks(s.decks)
          const n = s.decks.length
          wsfx.arch(n - 1)
          spray.current.dust(end.x - (b.slots[1] - b.slots[0]) / 2, b.floor)
          if (n === 2) void say(pick(T.fits), { interrupt: false }).then(() => showWord('perfetto'))
          if (n === Math.ceil((b.slots.length - 1) / 2) && !s.halfStar) {
            s.halfStar = true
            onStar()
          }
        }
        if (s.head.x >= b.x1 + 20) finish()
      } else if (dist(s.head, g.goal) < g.goal.r) finish()
    }

    // The waterfall off the end of the bridge.
    const over = !!b && !s.done && s.head.x > b.x0 + 30 && s.head.x < b.x1 - 10
    const falling = over && (!s.grabbed || (!!s.finger && s.finger.y > s.head.y + 190))
    s.fall += ((falling ? 1 : 0) - s.fall) * Math.min(1, dt * 7)
    if (b && E.fall && E.fallRect) {
      E.fall.style.display = s.fall > 0.03 ? '' : 'none'
      if (s.fall > 0.03) {
        const hgt = (b.floor - s.head.y) * s.fall
        E.fall.setAttribute('transform', `translate(${f1(s.head.x)} ${f1(s.head.y)})`)
        E.fallRect.setAttribute('height', f1(hgt))
        E.fallRect.setAttribute('stroke-dashoffset', f1(-time * 520))
      }
    }
    if (b && falling) {
      wsfx.waterfall()
      if (s.fall > 0.9) {
        if (Math.random() < dt * 40) spray.current.splash(s.head.x, b.floor, 2, TONE.waterLight, 300)
        for (const t of g.things) if (t.below && !s.wet.has(t.id) && Math.abs(t.x - s.head.x) < t.r) soak(t.id)
        if (!s.fallen) {
          s.fallen = true
          void lupa.current?.play('howl')
          tell('wheee', T.wheee)
        }
      }
    } else if (b && over && s.grabbed && !s.fallen && g.things.some((t) => t.below && Math.abs(t.x - s.head.x) < t.r * 0.7)) tell('letGo', T.letGo)

    // The drop: it squashes along with its speed, looks at her finger, and waves when it's waiting to be picked up.
    s.idle = s.grabbed || s.done || s.sealed ? 0 : s.idle + dt
    s.flash = Math.max(0, s.flash - dt * 1.6)
    if (s.idle > 8) {
      s.idle = 0
      s.flash = 1
      const line = b ? T.across : T.grab
      setPrompt({ line, speak: false })
      if (spendHint(line)) void say(line, { interrupt: false })
      timers.later(() => !st.current.done && setPrompt(null), 3600)
    }
    if (E.head) {
      const wob = s.strain * Math.sin(time * 34) * 0.12
      const bob = s.grabbed ? 0 : Math.sin(time * 3.2) * 0.05 + s.flash * Math.sin(time * 16) * 0.14
      const sx = 1 + s.speed * 0.16 + wob - bob
      const sy = 1 - s.speed * 0.12 - wob + bob
      E.head.style.display = s.sealed ? 'none' : ''
      E.head.setAttribute('transform', `translate(${f1(s.head.x)} ${f1(s.head.y)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`)
      const look = s.finger ?? { x: s.head.x, y: s.head.y + 40 }
      const lx = Math.max(-1, Math.min(1, (look.x - s.head.x) / 120))
      const ly = Math.max(-1, Math.min(1, (look.y - s.head.y) / 120))
      E.face?.setAttribute('transform', `translate(${f1(lx * 7)} ${f1(ly * 6 - s.strain * 4)})`)
    }
    if (E.ring) {
      const show = !s.grabbed && !s.done && !s.sealed
      E.ring.style.display = show ? '' : 'none'
      if (show) {
        const k = (time * 0.9) % 1
        E.ring.setAttribute('cx', f1(s.head.x))
        E.ring.setAttribute('cy', f1(s.head.y))
        E.ring.setAttribute('r', f1(52 + k * (44 + s.flash * 30)))
        E.ring.setAttribute('opacity', (0.75 * (1 - k)).toFixed(2))
      }
    }
    // The stream's glints run along it.
    E.shine = (E.shine - dt * (120 + s.speed * 260)) % 600
    for (const set of E.paths) set?.[2]?.setAttribute('stroke-dashoffset', f1(E.shine))

    const c = canvas.current
    if (c) spray.current.frame(c, dt, u)
  })

  const friendPx = geo ? geo.friends.h * u : 0
  const tub = geo?.things.find((t) => t.id === 'tub')
  const bath = geo?.things.find((t) => t.id === 'bath')
  const wide = width > height
  return (
    <div ref={root} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ position: 'absolute', inset: 0, overflow: 'hidden', touchAction: 'none', userSelect: 'none', background: TONE.sky }}>
      <div ref={probe} style={{ position: 'absolute', height: 'var(--top-clear)', width: 1, visibility: 'hidden' }} />
      {geo && box && (
        <>
          {/* The ground is its own layer, so the stream moving over it doesn't make it draw again. */}
          <svg viewBox={`0 0 ${box.W} ${box.H}`} width="100%" height="100%" style={{ position: 'absolute', inset: 0, display: 'block', willChange: 'transform' }}>
            <SceneBack level={level} geo={geo} wet={wet} poke={poke} knocks={knocks} />
          </svg>
          <svg viewBox={`0 0 ${box.W} ${box.H}`} width="100%" height="100%" style={{ position: 'absolute', inset: 0, display: 'block' }}>
            {geo.bridge && <Bays bridge={geo.bridge} decks={decks} />}
            {/* Each stream: its banks, the water, and the glints that run along it. */}
            {Array.from({ length: streams }, (_, i) => (
              <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
                {[
                  { stroke: level === 'hill' ? TONE.bank : TONE.trough, strokeWidth: WATER.width + 16 },
                  { stroke: TONE.water, strokeWidth: WATER.width },
                  { stroke: TONE.waterLight, strokeWidth: 6, strokeDasharray: '22 78', opacity: 0.9 },
                ].map((p, j) => (
                  <path key={j} ref={(n) => void ((el.current.paths[i] ??= [])[j] = n)} d={st.current.streams[i]?.d} {...p} />
                ))}
              </g>
            ))}
          </svg>
          {/* The friends who live in Rome's squares (the scene's front layer draws the tub over Cesare's legs). */}
          {level === 'rome' && tub && bath && (
            <>
              <div style={{ position: 'absolute', left: tub.x * u, top: (tub.y + 26) * u, transform: 'translate(-50%, -100%)', pointerEvents: 'none' }}>
                <Cesare ref={cesare} height={`${150 * u}px`} hot={!wet.has('tub')} />
              </div>
              <div style={{ position: 'absolute', left: (bath.x + 6) * u, top: (bath.y - 18) * u, transform: 'translate(-50%, -100%)', pointerEvents: 'none' }}>
                <Gino ref={gino} height={`${104 * u}px`} />
              </div>
            </>
          )}
          <svg viewBox={`0 0 ${box.W} ${box.H}`} width="100%" height="100%" style={{ position: 'absolute', inset: 0, display: 'block', pointerEvents: 'none' }}>
            <SceneFront level={level} geo={geo} wet={wet} poke={poke} knocks={knocks} />
            {geo.bridge && (
              <g ref={(n) => void (el.current.fall = n)} style={{ display: 'none' }}>
                <rect ref={(n) => void (el.current.fallRect = n)} x={-15} y={0} width={30} height={10} rx={12} fill={TONE.water} stroke={TONE.waterLight} strokeWidth={5} strokeDasharray="30 50" />
              </g>
            )}
            <circle ref={(n) => void (el.current.ring = n)} r={60} fill="none" stroke="#fff" strokeWidth={7} />
            <g ref={(n) => void (el.current.head = n)}>
              <Drop grabbed={false} />
              <g ref={(n) => void (el.current.face = n)}>
                <ellipse cx={-13} cy={-2} rx={4.6} ry={6} fill={TONE.ink} />
                <ellipse cx={13} cy={-2} rx={4.6} ry={6} fill={TONE.ink} />
                <circle cx={-11.4} cy={-4.4} r={1.7} fill="#fff" />
                <circle cx={14.6} cy={-4.4} r={1.7} fill="#fff" />
                <ellipse cx={-23} cy={8} rx={6} ry={3.6} fill="#FF8FB8" opacity={0.6} />
                <ellipse cx={23} cy={8} rx={6} ry={3.6} fill="#FF8FB8" opacity={0.6} />
                <path d="M-6 9Q0 15 6 9" fill="none" stroke={TONE.ink} strokeWidth={3.2} strokeLinecap="round" />
              </g>
            </g>
          </svg>
          <canvas ref={canvas} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', left: (geo.friends.x - geo.friends.h * 0.36) * u, top: geo.friends.y * u, transform: 'translateY(-100%)', display: 'flex', alignItems: 'flex-end', gap: 2 * u }}>
            <div onPointerDown={(e) => e.stopPropagation()}>
              <Lupa ref={lupa} height={`${friendPx}px`} onTap={() => void lupa.current?.play('howl')} />
            </div>
            <div style={{ pointerEvents: 'none' }}>
              <SparklePuppet ref={sparkle} height={`${friendPx * 0.86}px`} flip lookToward={0.5} />
            </div>
          </div>
          <AnimatePresence>
            {prompt && !over && (
              <motion.div key="prompt" exit={{ opacity: 0, y: 20 }} style={{ position: 'absolute', left: wide ? (geo.friends.x + geo.friends.h * 1.25) * u : 12, right: 12, bottom: wide ? 'calc(var(--safe-bottom) + 14px)' : (geo.friends.h + 40) * u, display: 'flex', justifyContent: wide ? 'flex-start' : 'center', pointerEvents: 'none' }}>
                <div style={{ pointerEvents: 'auto' }} onPointerDown={(e) => e.stopPropagation()}>
                  <PromptBubble text={prompt.line} speak={prompt.speak} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  )
}

/** The water drop she holds: round, shiny, a little point on top. */
function Drop(_: { grabbed: boolean }) {
  return (
    <g>
      <path d="M0-58C10-40 44-22 44 6A44 42 0 0 1-44 6C-44-22-10-40 0-58Z" fill={TONE.waterDeep} />
      <path d="M0-52C9-36 38-20 38 5A38 36 0 0 1-38 5C-38-20-9-36 0-52Z" fill={TONE.water} />
      <path d="M-24-8C-22-20-12-28-4-34" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.85} />
    </g>
  )
}

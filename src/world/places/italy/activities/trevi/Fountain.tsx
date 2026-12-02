// The fountain fills, and then it's a toy: she picks a gold coin off the pile and lets it go, and it flips through
// the air into the water. It can't miss (wherever she lets go, it lands in the basin), a plain tap tosses one too,
// and the pile never runs out. Her coins stay on the bottom, glinting. Two coins and she'll come back to Rome one
// day; then Lupa tosses hers and wishes she could sing, and the wishing star rises for the opera night.
// Pokes: the jets squirt Lupa or Sparkle, the sea king spouts, the pigeons flap off the roof.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { bigCelebration, burst, say, sounds, spendHint, SparklePuppet, useAlive, useElementSize, useGameLoop, useTimers, wait, type Line, type PuppetHandle } from '../../../../../sdk'
import { PromptBubble } from '../../../../kit/Stage'
import { L } from '../../lines'
import { Lupa } from '../../puppets/Lupa'
import type { WordId } from '../../WordCard'
import { StarFace } from '../opera/art'
import { FountainArt, fountainLayout } from './FountainScene'
import type { Pt } from './geo'
import { Ink, TONE } from './scenes/tones'
import { beds, wsfx } from './sfx'
import { Spray } from './spray'

const T = L.trevi
const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y)
/** Most coins drawn on the bottom (the oldest go when there are more). */
const SUNK = 14
const FLIGHTS = 4

interface Flight {
  from: Pt
  to: Pt
  t: number
  dur: number
  hers: boolean
}

/** A gold coin around (0, 0), 34 across, with Italy's ink line (she plays with it). */
function Coin() {
  return (
    <Ink w={4}>
      <ellipse cx={0} cy={5} rx={34} ry={34} fill={TONE.goldShade} />
      <circle r={34} fill={TONE.gold} />
      <circle r={24} fill={TONE.goldLight} />
      <path d="M0-14l4 9l10 1l-8 7l3 10l-9-6l-9 6l3-10l-8-7l10-1Z" fill={TONE.gold} />
    </Ink>
  )
}

export function Fountain({ onStar, onDone, showWord }: { onStar: () => void; onDone: () => void; showWord: (w: WordId) => void }) {
  const timers = useTimers()
  const alive = useAlive()
  const root = useRef<HTMLDivElement>(null)
  const probe = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const { width, height } = useElementSize(root)
  const u = Math.min(width, height) / 1000
  const lay = useMemo(() => (u > 0 ? fountainLayout(width / u, height / u, (probe.current?.offsetHeight ?? 80) / u) : null), [width, height, u])
  const lupa = useRef<PuppetHandle>(null)
  const sparkle = useRef<PuppetHandle>(null)
  const [full, setFull] = useState(false)
  const [sunk, setSunk] = useState<Pt[]>([])
  const [poke, setPoke] = useState({ id: '', n: 0 })
  const [prompt, setPrompt] = useState<Line | null>(null)
  const [squirt, setSquirt] = useState<{ side: number; n: number } | null>(null)
  const [star, setStar] = useState(false)
  const [birds, setBirds] = useState(0)
  const st = useRef({ lay, full: false, held: null as Pt | null, flights: [] as Flight[], tossed: 0, idle: 0, tickled: false, ending: false })
  st.current.lay = lay
  const el = useRef({ held: null as SVGGElement | null, fly: [] as (SVGGElement | null)[] })
  const spray = useRef(new Spray())

  useEffect(() => beds.fountain(), [])

  // The water she brought arrives: a rush, the basin fills, everybody cheers. Then the coins are hers.
  useEffect(() => {
    void (async () => {
      await wait(900)
      if (!alive()) return
      wsfx.rush()
      st.current.full = true
      setFull(true)
      bigCelebration(1500)
      void lupa.current?.play('cheer')
      void sparkle.current?.play('cheer')
      onStar()
      showWord('bellissima')
      await say(T.full)
      if (!alive()) return
      setPrompt(T.coins)
      for (const line of [T.romans, T.longAgo, T.still]) {
        await wait(400)
        if (!alive() || st.current.tossed > 0) return
        await say(line, { interrupt: false })
      }
    })()
  }, [])

  /** A coin leaves `from` and lands in the basin under where it was let go. */
  const toss = (from: Pt, hers = true) => {
    const s = st.current
    const g = s.lay!
    if (s.flights.length >= FLIGHTS) return
    const half = g.bw / 2 - 90
    const x = Math.min(g.cx + half, Math.max(g.cx - half, from.x + (Math.random() - 0.5) * 60))
    const k = 1 - ((x - g.cx) / (g.bw / 2 - 30)) ** 2
    const to = { x, y: g.rimY + 6 + (Math.random() - 0.3) * 30 * Math.sqrt(Math.max(0.1, k)) }
    s.flights.push({ from, to, t: 0, dur: 0.75, hers })
    wsfx.coinUp()
  }

  const landed = (f: Flight) => {
    const s = st.current
    wsfx.coin()
    spray.current.splash(f.to.x, f.to.y, 12, TONE.waterLight, 380)
    spray.current.ripple(f.to.x, f.to.y)
    setSunk((c) => [...c.slice(-(SUNK - 1)), f.to])
    if (!f.hers) return
    const n = (s.tossed += 1)
    void lupa.current?.play('hop')
    if (n > 2) return
    onStar()
    setPrompt(null)
    burst(f.to.x / s.lay!.W, f.to.y / s.lay!.H)
    void (async () => {
      if (n === 1) {
        await say(T.one)
        return
      }
      // Two coins: she'll come back to Rome. Then it's Lupa's turn, and her wish.
      s.ending = true
      await say(T.two)
      if (!alive()) return
      await say(T.comeBack)
      if (!alive()) return
      void lupa.current?.play('wave')
      await say(T.lupaTurn)
      if (!alive()) return
      const g = s.lay!
      void lupa.current?.play('hop')
      toss({ x: g.friendH * 0.55, y: g.H - g.friendH * 0.8 }, false)
      await wait(1200)
      if (!alive()) return
      void lupa.current?.play('howl')
      await say(T.wish)
      if (!alive()) return
      setStar(true)
      sounds.sparkle()
      void sparkle.current?.play('cheer')
      await wait(900)
      for (const line of [T.star, T.starWaits, T.help]) {
        if (!alive()) return
        await say(line)
      }
      await wait(500)
      if (alive()) onDone()
    })()
  }

  const prod = (id: string) => {
    const s = st.current
    setPoke((p) => ({ id, n: p.n + 1 }))
    if (id === 'jet0' || id === 'jet1') {
      const side = id === 'jet0' ? -1 : 1
      wsfx.squirt()
      setSquirt((q) => ({ side, n: (q?.n ?? 0) + 1 }))
      timers.later(() => {
        if (side < 0) {
          void lupa.current?.play('shake')
          if (!s.tickled && !s.ending) {
            s.tickled = true
            void say(T.tickles, { interrupt: false })
          }
        } else void sparkle.current?.play('cheer')
        wsfx.splash()
      }, 380)
    } else if (id === 'king') wsfx.squirt()
    else if (id === 'birds') {
      wsfx.flap()
      setBirds((n) => n + 1)
    }
  }

  const toUnits = (e: RPointerEvent): Pt => {
    const r = root.current!.getBoundingClientRect()
    return { x: (e.clientX - r.left) / u, y: (e.clientY - r.top) / u }
  }
  const down = (e: RPointerEvent) => {
    const s = st.current
    const g = s.lay
    if (!g || !s.full) return
    const p = toUnits(e)
    s.idle = 0
    if (dist(p, g.pile) < 150) {
      s.held = p
      root.current!.setPointerCapture(e.pointerId)
      sounds.pickup()
      return
    }
    const hit = g.jets.findIndex((j) => dist(p, j) < 120)
    if (hit >= 0) prod(`jet${hit}`)
    else if (dist(p, g.king) < 130) prod('king')
    else if (dist(p, g.birds) < 130) prod('birds')
    else {
      spray.current.ripple(p.x, p.y)
      sounds.pop()
    }
  }
  const move = (e: RPointerEvent) => {
    if (st.current.held) st.current.held = toUnits(e)
  }
  const up = () => {
    const s = st.current
    if (!s.held) return
    toss(s.held)
    s.held = null
  }

  useGameLoop((dt, time) => {
    const s = st.current
    const E = el.current
    if (!s.lay) return
    if (E.held) {
      E.held.style.display = s.held ? '' : 'none'
      if (s.held) E.held.setAttribute('transform', `translate(${s.held.x.toFixed(1)} ${(s.held.y - 30).toFixed(1)}) scale(1.25)`)
    }
    for (const f of s.flights) f.t += dt / f.dur
    for (const f of s.flights.filter((x) => x.t >= 1)) landed(f)
    s.flights = s.flights.filter((x) => x.t < 1)
    for (let i = 0; i < FLIGHTS; i++) {
      const n = E.fly[i]
      const f = s.flights[i]
      if (!n) continue
      n.style.display = f ? '' : 'none'
      if (!f) continue
      // Up and over: a tall arc, the coin flipping and getting smaller as it flies away from her.
      const k = f.t
      const x = f.from.x + (f.to.x - f.from.x) * k
      const y = f.from.y + (f.to.y - f.from.y) * k - Math.sin(k * Math.PI) * (260 + Math.max(0, f.from.y - f.to.y) * 0.25)
      const size = 1.25 - k * 0.8
      n.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${size.toFixed(3)} ${(size * Math.cos(k * Math.PI * 5)).toFixed(3)})`)
    }
    // Nothing tossed for a while: Sparkle says how, and a coin hops on the pile.
    s.idle = s.full && !s.held && !s.ending && s.tossed < 2 ? s.idle + dt : 0
    if (s.idle > 8) {
      s.idle = 0
      setPrompt(T.coins)
      setPoke((p) => ({ id: 'pile', n: p.n + 1 }))
      if (spendHint(T.coins)) void say(T.coins, { interrupt: false })
    }
    const c = canvas.current
    if (c) spray.current.frame(c, dt, u)
    void time
  })

  const wide = width > height
  return (
    <div ref={root} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ position: 'absolute', inset: 0, overflow: 'hidden', touchAction: 'none', userSelect: 'none', background: TONE.sky }}>
      <div ref={probe} style={{ position: 'absolute', height: 'var(--top-clear)', width: 1, visibility: 'hidden' }} />
      {lay && (
        <>
          <svg viewBox={`0 0 ${lay.W} ${lay.H}`} width="100%" height="100%" style={{ position: 'absolute', inset: 0, display: 'block' }}>
            <FountainArt L={lay} full={full} poke={poke} coins={sunk} />
            {/* Two pigeons on the roof: a tap and they flap off and come back. */}
            <motion.g key={birds} animate={birds ? { y: [0, -160, -120, 0], x: [0, 70, -40, 0] } : undefined} transition={{ duration: 1.8 }}>
              {[0, 56].map((dx) => (
                <g key={dx} transform={`translate(${lay.birds.x + dx - 28} ${lay.birds.y})`}>
                  <ellipse cx={0} cy={-14} rx={20} ry={14} fill="#B9B4D6" />
                  <circle cx={14} cy={-30} r={11} fill="#B9B4D6" />
                  <path d="M24-30l10 3l-10 3Z" fill="#F29A3D" />
                  <circle cx={17} cy={-32} r={2.4} fill={TONE.ink} />
                  <path d="M-18-14l-14 8l14 2Z" fill="#9C96C2" />
                </g>
              ))}
            </motion.g>
            {/* A poked jet squirts right over to whoever stands on that side. */}
            {squirt && (
              <motion.path key={squirt.n} d={`M${lay.cx + squirt.side * lay.bw * 0.3} ${lay.rimY}Q${lay.cx + squirt.side * lay.bw * 0.46} ${lay.rimY - 420} ${squirt.side < 0 ? lay.friendH * 0.5 : lay.W - lay.friendH * 0.5} ${lay.H - lay.friendH * 0.72}`} fill="none" stroke={TONE.water} strokeWidth={16} strokeLinecap="round" strokeDasharray="40 18" initial={{ pathLength: 0, opacity: 1 }} animate={{ pathLength: 1, opacity: [1, 1, 0] }} transition={{ duration: 0.7 }} />
            )}
          </svg>
          <div style={{ position: 'absolute', left: 8 * u, bottom: 20 * u }}>
            <Lupa ref={lupa} height={`${lay.friendH * u}px`} onTap={() => void lupa.current?.play('howl')} />
          </div>
          <div style={{ position: 'absolute', right: 8 * u, bottom: 20 * u, pointerEvents: 'none' }}>
            <SparklePuppet ref={sparkle} height={`${lay.friendH * 0.9 * u}px`} lookToward={-0.5} />
          </div>
          <svg viewBox={`0 0 ${lay.W} ${lay.H}`} width="100%" height="100%" style={{ position: 'absolute', inset: 0, display: 'block', pointerEvents: 'none' }}>
            {/* The pile of coins, on a little pink cloth. */}
            {full && (
              <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.5, delay: 1 }} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
                <g transform={`translate(${lay.pile.x} ${lay.pile.y})`}>
                  <ellipse cx={0} cy={34} rx={150} ry={36} fill="#F29CBC" />
                  <ellipse cx={0} cy={28} rx={150} ry={36} fill="#FFC4DA" />
                  {[[-78, 18, 0.8], [70, 20, 0.8], [-34, -4, 0.9], [36, -2, 0.9]].map(([x, y, k], i) => (
                    <g key={i} transform={`translate(${x} ${y}) scale(${k} ${k * 0.72})`}>
                      <Coin />
                    </g>
                  ))}
                  <motion.g key={poke.id === 'pile' ? poke.n : 0} animate={poke.id === 'pile' ? { y: [0, -50, 0, -20, 0] } : { y: [0, -8, 0] }} transition={poke.id === 'pile' ? { duration: 0.7 } : { repeat: Infinity, duration: 1.2 }}>
                    <g transform="translate(0 -30)">
                      <Coin />
                    </g>
                  </motion.g>
                </g>
              </motion.g>
            )}
            {Array.from({ length: FLIGHTS }, (_, i) => (
              <g key={i} ref={(n) => void (el.current.fly[i] = n)} style={{ display: 'none' }}>
                <Coin />
              </g>
            ))}
            <g ref={(n) => void (el.current.held = n)} style={{ display: 'none' }}>
              <Coin />
            </g>
          </svg>
          <canvas ref={canvas} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />
          <AnimatePresence>
            {star && (
              <motion.div initial={{ left: lay.cx * 0.5 * u, top: lay.rimY * u, scale: 0 }} animate={{ left: lay.cx * u, top: (lay.rimY - lay.fh * 0.86) * u, scale: 1, rotate: [0, -10, 10, 0] }} transition={{ duration: 1.4 }} style={{ position: 'absolute', translate: '-50% -50%', pointerEvents: 'none' }}>
                <StarFace size={150 * u} />
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {prompt && (
              <motion.div key="prompt" exit={{ opacity: 0, y: -20 }} style={{ position: 'absolute', left: 12, right: 12, top: wide ? 'calc(var(--top-clear) + 4px)' : 'calc(var(--top-clear) + 12px)', display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
                <div style={{ pointerEvents: 'auto' }} onPointerDown={(e) => e.stopPropagation()}>
                  <PromptBubble text={prompt} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  )
}

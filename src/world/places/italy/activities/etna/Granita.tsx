// The granita stand on the beach (Snow on a Volcano's side verb, then the payoff).
// Three friends are melting behind the counter: Lupa, Marina the monk seal and Pina the piglet. Kaylee picks a
// cup (any order), taps the snow in Nino's cart to scoop it in (each friend wants a different number of scoops: one,
// two, three; extra scoops make a silly snow mountain, never a mistake), then presses and holds a lemon or an orange
// to squeeze it over the snow (her choice). The friend eats it: brain freeze, giggles, cool at last.
// Then the history line (donkeys really carried Etna's snow down for granita), and Nino's piano for Lupa's band: tap
// the keys to play.
import { AnimatePresence, motion } from 'motion/react'
import { memo, useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { burst, say, sounds, SparklePuppet, type Line, type PuppetHandle, useTimers } from '../../../../../sdk'
import { sfx } from '../../../../kit/sfx'
import { L as LINES } from '../../lines'
import { INK } from '../../puppets/ink'
import { Lupa } from '../../puppets/Lupa'
import { Marina } from '../../puppets/Marina'
import { Nino } from '../../puppets/Nino'
import { Pina } from '../../puppets/Pina'
import { ASPECT, etnaArt, STAND_BANDS } from './art'
import { Boat } from '../pizzeria/scenes/Bay'
import { C, Cloud } from '../pizzeria/scenes/stage'
import { CART, CartArt, type Fruit } from './Cart'
import { esfx } from './sfx'

const E = LINES.etna
export const FRIENDS = ['lupa', 'marina', 'pina'] as const
export type FriendId = (typeof FRIENDS)[number]
const ORDER: Record<FriendId, number> = { lupa: 1, marina: 2, pina: 3 }
const MAX_SCOOPS = 5
const FLAVOR: Record<Fruit, string> = { lemon: '#FFE27A', orange: '#FFB25B' }

/** Logical stages (units); everything is laid out in them and scaled to fit under the top bar. */
const WIDE = {
  w: 1400,
  h: 760,
  stand: { x: 720, bottom: 640, h: 560 },
  friendX: [-200, 0, 180],
  cart: { x: 320, y: 740 },
  nino: { x: 95, y: 740 },
  fruit: { lemon: [1170, 660], orange: [1310, 660] },
  piano: { x: 720, y: 650 },
} as const
const TALL = {
  w: 900,
  h: 1120,
  stand: { x: 450, bottom: 620, h: 560 },
  friendX: [-205, 0, 185],
  cart: { x: 330, y: 1000 },
  nino: { x: 100, y: 1000 },
  fruit: { lemon: [610, 930], orange: [770, 930] },
  piano: { x: 450, y: 840 },
} as const
type Layout = typeof WIDE | typeof TALL

/** How tall each friend is drawn: her head and shoulders show in the stand's window, the rest is behind the counter. */
const FRIEND_H: Record<FriendId, number> = { lupa: 230, marina: 240, pina: 240 }
/** Marina and Pina are short: they stand a little higher, so their faces show over the cups on the counter. */
const FRIEND_UP: Record<FriendId, number> = { lupa: 0, marina: 36, pina: 36 }

type CupState = { scoops: number; fruit: Fruit | null; k: number; served: boolean }

const mixHex = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16))
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16))
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',')})`
}

export function Granita({ fruit: picked, served: servedBefore = [], payoff: atPayoff = false, onSection, onStar, onDone }: {
  fruit: Fruit[]
  /** Friends who already got their granita (a deep link into the middle of the stand). */
  served?: readonly FriendId[]
  /** Start straight at the piano (a deep link to the payoff). */
  payoff?: boolean
  /** A section begins: the stand (again after each friend is served, with who's done) or the piano. */
  onSection: (id: 'granita' | 'payoff', served: FriendId[]) => void
  onStar: (n: number) => void
  onDone: () => void
}) {
  const timers = useTimers()
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ W: 1180, H: 820 })
  useEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setSize({ W: el.clientWidth, H: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const P: Layout = size.W >= size.H ? WIDE : TALL
  const topClear = size.H < 560 ? 64 : 110
  const s = Math.min(size.W / P.w, (size.H - topClear - 8) / P.h)
  const stageTop = topClear + (size.H - topClear - P.h * s) / 2
  // The beach and the sea line up with the stand (not with the screen), so the stand always sits on the sand.
  const sandY = stageTop + (P.stand.bottom - 190) * s
  const seaY = sandY - 125 * s

  // Never all three already served at the stand: that would be the payoff.
  const [cups, setCups] = useState<CupState[]>(() => {
    const done = atPayoff ? FRIENDS : servedBefore.length >= FRIENDS.length ? servedBefore.slice(0, FRIENDS.length - 1) : servedBefore
    return FRIENDS.map((id) => (done.includes(id) ? { scoops: ORDER[id], fruit: 'lemon', k: 1, served: true } : { scoops: 0, fruit: null, k: 0, served: false }))
  })
  const cupsRef = useRef(cups)
  cupsRef.current = cups
  const [sel, setSel] = useState<number | null>(null)
  const [squeezing, setSqueezing] = useState<Fruit | null>(null)
  const [eating, setEating] = useState<number | null>(null)
  const [scoopFly, setScoopFly] = useState<{ id: number; to: number }[]>([])
  const [payoff, setPayoff] = useState(atPayoff)
  const [keysPlayed, setKeysPlayed] = useState(0)
  const friendRefs = useRef<(PuppetHandle | null)[]>([])
  const ninoRef = useRef<PuppetHandle>(null)
  const sparkleRef = useRef<PuppetHandle>(null)
  const wheel = useRef<SVGGElement>(null)
  const said = useRef(new Set<string>())
  const nextId = useRef(1)
  const hold = useRef<{ fruit: Fruit; cup: number; raf: number; last: number; drip: number } | null>(null)

  const talk = (line: Line) => void say(line, { interrupt: false })
  const once = (key: string, line: Line) => {
    if (said.current.has(key)) return
    said.current.add(key)
    talk(line)
  }

  useEffect(() => {
    if (payoff) return startPayoff()
    onSection('granita', FRIENDS.filter((_, i) => cupsRef.current[i].served))
    talk(E.granita)
    talk(E.tapCup)
  }, [])

  const choose = (i: number) => {
    const c = cupsRef.current[i]
    if (c.served || eating !== null || squeezing) return
    sounds.pop()
    setSel(i)
    void friendRefs.current[i]?.play(i === 0 ? 'hop' : 'jump')
    void say(E.order[FRIENDS[i]])
  }
  const tapSnow = () => {
    if (eating !== null || squeezing) return
    let i = sel
    if (i === null || cupsRef.current[i].served) {
      // No cup picked yet: the first friend still waiting (she never gets "wrong").
      i = cupsRef.current.findIndex((c) => !c.served)
      if (i < 0) return
      setSel(i)
      void say(E.order[FRIENDS[i]])
    }
    const c = cupsRef.current[i]
    if (c.scoops >= MAX_SCOOPS) {
      esfx.crunch()
      return
    }
    esfx.scoop()
    void ninoRef.current?.play('nod')
    const id = nextId.current++
    const n = c.scoops + 1
    setScoopFly((f) => [...f, { id, to: i! }])
    timers.later(() => {
      setCups((cs) => cs.map((x, j) => (j === i ? { ...x, scoops: n } : x)))
      esfx.pomf()
    }, 520)
    const want = ORDER[FRIENDS[i]]
    if (n <= want) talk(E.count[n - 1])
    if (n === want) {
      timers.later(() => once('squeeze', E.squeeze), 300)
    } else if (n > want && n === want + 1) once(`more${i}`, E.more[FRIENDS[i]])
  }

  const startSqueeze = (f: Fruit) => {
    if (eating !== null || hold.current) return
    const i = sel !== null && !cupsRef.current[sel].served ? sel : cupsRef.current.findIndex((c) => !c.served && c.scoops > 0)
    if (i < 0 || cupsRef.current[i].scoops === 0) {
      sfx.boing()
      once('tapSnowHint', E.tapSnow)
      return
    }
    setSel(i)
    setSqueezing(f)
    esfx.squish()
    const h = { fruit: f, cup: i, raf: 0, last: performance.now(), drip: 0 }
    hold.current = h
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - h.last) / 1000)
      h.last = now
      h.drip -= dt
      if (h.drip < 0) {
        h.drip = 0.22
        esfx.drip()
      }
      let k = 0
      setCups((cs) =>
        cs.map((x, j) => {
          if (j !== i) return x
          k = Math.min(1, (x.fruit === f ? x.k : x.fruit ? x.k * 0.5 : 0) + dt / 1.3)
          return { ...x, fruit: f, k }
        }),
      )
      if (cupsRef.current[i].k >= 1) return void endSqueeze()
      h.raf = requestAnimationFrame(step)
    }
    h.raf = requestAnimationFrame(step)
  }
  const endSqueeze = () => {
    const h = hold.current
    if (!h) return
    cancelAnimationFrame(h.raf)
    hold.current = null
    setSqueezing(null)
    const i = h.cup
    if (cupsRef.current[i].k >= 0.3) serve(i)
    else once('hold', E.hold)
  }
  const serve = (i: number) => {
    setEating(i)
    sounds.correct()
    const id = FRIENDS[i]
    timers.later(() => {
      esfx.crunch()
      void friendRefs.current[i]?.play(i === 0 ? 'shake' : 'wiggle')
      talk(E.eat[id])
    }, 700)
    timers.later(() => {
      void friendRefs.current[i]?.play(i === 0 ? 'cheer' : 'cheer')
      const r = box.current?.getBoundingClientRect()
      if (r) burst(0.5 + (P.friendX[i] * s) / r.width, 0.42)
      setCups((cs) => cs.map((x, j) => (j === i ? { ...x, served: true } : x)))
      setEating(null)
      setSel(null)
      const n = cupsRef.current.filter((c) => c.served).length + 1
      onStar(n)
      if (n < FRIENDS.length) onSection('granita', FRIENDS.filter((_, j) => j === i || cupsRef.current[j].served))
      else {
        talk(E.history)
        timers.later(startPayoff, 2600)
      }
    }, 2200)
  }

  function startPayoff() {
    setPayoff(true)
    onSection('payoff', [...FRIENDS])
    timers.later(() => {
      void ninoRef.current?.play('bray')
      sounds.fanfare()
      talk(E.piano)
      talk(E.tapPiano)
    }, 600)
  }
  const playKey = (k: number) => {
    sounds.note(k)
    void sparkleRef.current?.play(k % 2 ? 'dance' : 'hop')
    friendRefs.current.forEach((f, i) => (k + i) % 3 === 0 && void f?.play(i === 0 ? 'howl' : 'dance'))
    const n = keysPlayed + 1
    setKeysPlayed(n)
    if (n === 1) talk(E.pianoFact)
    if (n === 8) {
      talk(E.band)
      timers.later(onDone, 3500)
    }
  }
  // If she stops playing, the stamp still comes.
  useEffect(() => {
    if (!payoff) return
    const t = timers.later(() => {
      if (keysPlayed < 8) {
        talk(E.band)
        timers.later(onDone, 3500)
      }
    }, 20000)
    return () => clearTimeout(t)
  }, [payoff])

  const st = P.stand
  const standW = st.h * ASPECT.stand
  const standTop = st.bottom - st.h
  // The cups stand at the counter's front edge, low enough that the friends' faces show above them.
  const shelfY = standTop + st.h * 0.6
  const windowTop = standTop + st.h * STAND_BANDS.window
  const glowCups = sel === null && eating === null && !payoff
  const ready = sel !== null && cups[sel].scoops >= ORDER[FRIENDS[sel]] && !cups[sel].served
  const abs = (x: number, y: number, w: number, h: number): CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, height: h })

  return (
    <div ref={box} style={{ position: 'absolute', inset: 0, zIndex: 20, overflow: 'hidden', background: C.sand, touchAction: 'none' }} onPointerUp={endSqueeze} onPointerCancel={endSqueeze}>
      <Beach W={size.W} H={size.H} seaY={seaY} sandY={sandY} u={s} />
      <div style={{ position: 'absolute', left: (size.W - P.w * s) / 2, top: stageTop, width: P.w, height: P.h, transform: `scale(${s})`, transformOrigin: '0 0' }}>
        {/* The stand, the friends standing inside it (their feet hidden), then its counter and awning again in front. */}
        <img src={etnaArt.standBack} alt="" draggable={false} style={{ ...abs(st.x - standW / 2, standTop, standW, st.h), pointerEvents: 'none' }} />
        {FRIENDS.map((id, i) => {
          const h = FRIEND_H[id]
          return (
            <button key={id} aria-label={id} onClick={() => choose(i)} style={{ ...abs(st.x + P.friendX[i] - h * 0.62, windowTop + 4 - FRIEND_UP[id], h * 1.24, h), padding: 0, border: 'none', background: 'none', display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
              {id === 'lupa' ? <Lupa ref={(r) => void (friendRefs.current[i] = r)} height="100%" /> : id === 'marina' ? <Marina ref={(r) => void (friendRefs.current[i] = r)} height="100%" /> : <Pina ref={(r) => void (friendRefs.current[i] = r)} height="100%" />}
            </button>
          )
        })}
        <img src={etnaArt.standFront} alt="" draggable={false} style={{ ...abs(st.x - standW / 2, standTop, standW, st.h), pointerEvents: 'none' }} />
        {/* The cups on the counter, one per friend. */}
        {FRIENDS.map((id, i) => {
          const c = cups[i]
          const cx = st.x + P.friendX[i]
          return (
            <motion.button
              key={id}
              aria-label={`${id} cup`}
              className={glowCups && !c.served ? 'world-glow' : undefined}
              onClick={() => choose(i)}
              animate={eating === i ? { y: -170, scale: 0.6, opacity: 0 } : c.served ? { opacity: 0.0, y: 0, scale: 1 } : { y: 0, scale: 1, opacity: 1 }}
              transition={{ duration: eating === i ? 0.6 : 0.3, delay: eating === i ? 0.2 : 0 }}
              style={{ ...abs(cx - 58, shelfY - 140, 116, 146), padding: '0 16px 6px', border: 'none', background: 'none', borderRadius: 24, boxShadow: sel === i ? '0 0 0 7px #FFC83D' : undefined }}
            >
              <Cup scoops={c.scoops} color={c.fruit ? mixHex('#F4F8FF', FLAVOR[c.fruit], c.k) : '#F4F8FF'} />
            </motion.button>
          )
        })}
        {/* How many scoops the chosen friend wants: that many snowballs in a bubble above the cup. */}
        <AnimatePresence>
          {sel !== null && !cups[sel].served && eating === null && (
            <motion.div key={sel} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} style={{ position: 'absolute', left: st.x + P.friendX[sel] - 80, top: shelfY + 20, width: 160, zIndex: 4, display: 'flex', justifyContent: 'center', gap: 8, padding: '10px 12px', background: '#FFF7F0', border: `5px solid ${INK}`, borderRadius: 30, pointerEvents: 'none' }}>
              {Array.from({ length: ORDER[FRIENDS[sel]] }, (_, k) => (
                <div key={k} style={{ width: 30, height: 30, borderRadius: '50%', background: k < cups[sel].scoops ? '#EEF5FF' : 'transparent', border: `4px ${k < cups[sel].scoops ? 'solid' : 'dashed'} ${INK}` }} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        {/* Nino and his cart full of Etna snow (tap the snow to scoop). */}
        <div style={{ position: 'absolute', left: P.nino.x, top: P.nino.y, zIndex: 2 }}>
          <div style={{ position: 'absolute', left: -88, top: -186, width: 192, height: 190 }}>
            <Nino ref={ninoRef} height="100%" onTap={() => (void ninoRef.current?.play('giggle'), sfx.chirp())} />
          </div>
        </div>
        <div style={{ position: 'absolute', left: P.cart.x, top: P.cart.y, zIndex: 1 }}>
          <div style={{ transform: 'scaleX(-1)' }}>
            <CartArt wheelRef={wheel} hitch={[P.cart.x - P.nino.x - 34, -60]} fruit={picked} snow={payoff ? 0 : Math.max(1, Math.ceil(5 - cups.reduce((n, c) => n + c.scoops, 0) / 2))} piano={payoff} rider={
              <div style={{ position: 'absolute', left: -42, top: -CART.floor - 55 - 96, height: 96 }}>
                <SparklePuppet ref={sparkleRef} height="96px" lookToward={0.5} />
              </div>
            } />
          </div>
          {!payoff && (
            <motion.button
              aria-label="snow in the cart"
              className={ready || eating !== null ? undefined : 'world-glow'}
              whileTap={{ scale: 0.92 }}
              onClick={tapSnow}
              style={{ position: 'absolute', left: -CART.w / 2 + 10, top: -CART.floor - 210, width: CART.w - 20, height: 150, padding: 0, border: 'none', background: 'none', borderRadius: '50% 50% 20px 20px' }}
            />
          )}
        </div>
        {/* Scoops of snow flying from the cart to the cup. */}
        {scoopFly.map((f) => {
          const to = [st.x + P.friendX[f.to], shelfY - 75] as const
          const from = [P.cart.x, P.cart.y - CART.floor - 120] as const
          return (
            <motion.div
              key={f.id}
              initial={{ x: from[0], y: from[1] }}
              animate={{ x: [from[0], (from[0] + to[0]) / 2, to[0]], y: [from[1], Math.min(from[1], to[1]) - 140, to[1]] }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
              onAnimationComplete={() => setScoopFly((l) => l.filter((x) => x.id !== f.id))}
              style={{ position: 'absolute', left: -26, top: -26, width: 52, height: 52, borderRadius: '50%', background: '#EEF5FF', border: `5px solid ${INK}`, pointerEvents: 'none', zIndex: 5 }}
            />
          )
        })}
        {/* The fruit: press and hold to squeeze it over the cup. */}
        {!payoff && (['lemon', 'orange'] as const).map((f) => {
          const [fx, fy] = P.fruit[f]
          const over = squeezing === f && sel !== null
          const tx = over ? st.x + P.friendX[sel!] : fx
          const ty = over ? shelfY - 225 : fy
          return (
            <motion.button
              key={f}
              aria-label={f}
              className={ready && !squeezing ? 'world-glow' : undefined}
              onPointerDown={(e) => {
                ;(e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId)
                startSqueeze(f)
              }}
              animate={{ x: tx - fx, y: ty - fy, scaleX: over ? [1, 1.18, 1] : 1, scaleY: over ? [1, 0.78, 1] : 1, rotate: over ? 90 : 0 }}
              transition={over ? { x: { duration: 0.25 }, y: { duration: 0.25 }, rotate: { duration: 0.25 }, scaleX: { repeat: Infinity, duration: 0.35 }, scaleY: { repeat: Infinity, duration: 0.35 } } : { duration: 0.3 }}
              style={{ ...abs(fx - 85, fy - 85, 170, 170), padding: 0, border: 'none', background: 'none', borderRadius: '50%', zIndex: 6, touchAction: 'none' }}
            >
              <img src={f === 'lemon' ? etnaArt.lemon : etnaArt.orange} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'contain', pointerEvents: 'none' }} />
              {over && (
                <motion.div animate={{ y: [0, 120], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.5 }} style={{ position: 'absolute', left: 64, top: 120, width: 18, height: 26, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: FLAVOR[f], border: `3px solid ${INK}` }} />
              )}
            </motion.button>
          )
        })}
        {/* Payoff: Nino's toy piano. Tap the keys. */}
        <AnimatePresence>
          {payoff && (
            <motion.div initial={{ y: 300, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', bounce: 0.4 }} style={{ position: 'absolute', left: P.piano.x - 330, top: P.piano.y - 230, width: 660, height: 230, zIndex: 8 }}>
              <div style={{ position: 'absolute', inset: 0, background: '#E8574F', border: `6px solid ${INK}`, borderRadius: 26 }} />
              <div style={{ position: 'absolute', left: 24, right: 24, top: 70, bottom: 24, display: 'flex', gap: 6 }}>
                {Array.from({ length: 8 }, (_, k) => (
                  <motion.button key={k} aria-label={`piano key ${k + 1}`} whileTap={{ y: 8, backgroundColor: '#FFE27A' }} onClick={() => playKey(k)} style={{ flex: 1, background: '#FFF7F0', border: `5px solid ${INK}`, borderRadius: '0 0 16px 16px', padding: 0 }} />
                ))}
              </div>
              {[0, 1, 3, 4, 5].map((k) => (
                <div key={k} style={{ position: 'absolute', left: 24 + ((k + 1) * 612) / 8 - 22, top: 70, width: 40, height: 80, background: INK, borderRadius: '0 0 10px 10px', pointerEvents: 'none' }} />
              ))}
              <div style={{ position: 'absolute', left: 40, top: 16, right: 40, height: 34, background: '#FFC83D', border: `5px solid ${INK}`, borderRadius: 14 }} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/** The beach behind the stand, drawn by hand for the screen it is on (the shelf's flat look, like the pizzeria's bay):
 *  the sky, the sea out to the horizon with two little boats, and the sand. `u` is the stage's scale. Its own layer,
 *  so the friends and the fruit moving over it don't make it draw again. */
const Beach = memo(function Beach({ W, H, seaY, sandY, u }: { W: number; H: number; seaY: number; sandY: number; u: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const sea = sandY - seaY
  const streaks: [number, number, number][] = [[0.04, 0.2, 90], [0.24, 0.5, 120], [0.4, 0.16, 70], [0.56, 0.62, 130], [0.7, 0.3, 90], [0.88, 0.5, 110], [0.14, 0.8, 100], [0.8, 0.84, 80]]
  const shells: [number, number, number][] = [[0.06, 0.2, 0], [0.2, 0.62, 1], [0.34, 0.86, 2], [0.62, 0.9, 0], [0.86, 0.3, 1], [0.94, 0.74, 2], [0.48, 0.5, 1]]
  return (
    <svg aria-hidden viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', willChange: 'transform' }}>
      <defs>
        <linearGradient id={`${id}-sky`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={seaY}>
          <stop offset="0" stopColor={C.sky} />
          <stop offset="0.7" stopColor={C.skyLow} />
          <stop offset="1" stopColor={C.haze} />
        </linearGradient>
        <linearGradient id={`${id}-sea`} gradientUnits="userSpaceOnUse" x1="0" y1={seaY} x2="0" y2={sandY}>
          <stop offset="0" stopColor="#8AD3EE" />
          <stop offset="0.4" stopColor={C.sea} />
          <stop offset="1" stopColor={C.seaDeep} />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFF6CC" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={seaY + 2} fill={`url(#${id}-sky)`} />
      <circle cx={W * 0.86} cy={seaY * 0.42} r={seaY * 0.42} fill={`url(#${id}-sun)`} />
      <circle cx={W * 0.86} cy={seaY * 0.42} r={Math.max(18, seaY * 0.09)} fill="#FFFBE8" />
      <Cloud x={W * 0.14} y={seaY * 0.5} s={u * 1.5} />
      <Cloud x={W * 0.66} y={seaY * 0.3} s={u * 1.1} opacity={0.9} />
      <rect y={seaY} width={W} height={sea + 2} fill={`url(#${id}-sea)`} />
      <rect y={seaY} width={W} height={Math.max(3, 5 * u)} fill="#D9F3FB" opacity="0.8" />
      {streaks.map(([px, py, len], i) => (
        <rect key={i} x={W * px} y={seaY + sea * (0.12 + py * 0.8)} width={len * u * (0.6 + py * 0.7)} height={Math.max(3, 5 * u)} rx="3" fill={C.seaLight} opacity={0.5 + (i % 3) * 0.12} />
      ))}
      <Boat x={W * 0.1} y={seaY + sea * 0.3} s={u * 0.9} />
      <Boat x={W * 0.9} y={seaY + sea * 0.48} s={u * 1.1} sail="#FFE9F1" flip />
      {/* The sand: a pale wet edge where the water laps, a far band of shade, shells and pebbles. */}
      <rect y={sandY} width={W} height={H - sandY} fill={C.sand} />
      <rect y={sandY} width={W} height={26 * u} fill={C.sandShade} opacity="0.45" />
      <rect y={sandY - 3 * u} width={W} height={7 * u} rx={3 * u} fill="#fff" opacity="0.85" />
      {shells.map(([px, py, kind], i) => {
        const x = W * px
        const y = sandY + 60 * u + (H - sandY - 80 * u) * py
        return kind === 0 ? (
          <g key={i} transform={`translate(${x} ${y}) scale(${u})`}>
            <path d="M-16 6C-16-8-6-14 0-14C6-14 16-8 16 6C8 10-8 10-16 6Z" fill={C.pink} />
            <path d="M2-14C8-12 16-6 16 6C12 8 8 9 4 9C8 2 8-8 2-14Z" fill={C.pinkShade} />
          </g>
        ) : kind === 1 ? (
          <g key={i} transform={`translate(${x} ${y}) scale(${u})`}>
            <ellipse rx="13" ry="8" fill={C.sandShade} />
            <ellipse cx="-2" cy="-2" rx="9" ry="5" fill={C.sandLight} />
          </g>
        ) : (
          <g key={i} transform={`translate(${x} ${y}) scale(${u}) rotate(${i * 31})`}>
            <path d="M0-16L4-5L16-5L7 3L10 15L0 8L-10 15L-7 3L-16-5L-4-5Z" fill="#FFB25B" strokeLinejoin="round" stroke="#FFB25B" strokeWidth="5" />
            <circle r="3" fill="#FFD3A0" />
          </g>
        )
      })}
    </svg>
  )
})

/** A glass of granita, side view: snow piles up in scoops, and takes the fruit's color as she squeezes. */
function Cup({ scoops, color }: { scoops: number; color: string }) {
  const n = Math.min(MAX_SCOOPS, scoops)
  return (
    <svg viewBox="0 0 120 160" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
      {Array.from({ length: n }, (_, k) => {
        const row = k < 2 ? 0 : k < 4 ? 1 : 2
        const col = k < 2 ? k : k < 4 ? k - 2 : 0.5
        const cx = row === 2 ? 60 : 40 + col * 40 - (row === 1 ? 0 : 0)
        const cy = 78 - row * 30
        return <circle key={k} cx={n === 1 ? 60 : cx} cy={cy} r={26} fill={color} stroke={INK} strokeWidth="5" />
      })}
      <path d="M14 70 L106 70 L94 150 C92 156 88 158 82 158 L38 158 C32 158 28 156 26 150Z" fill="#DDEFFF" stroke={INK} strokeWidth="5" strokeLinejoin="round" opacity="0.92" />
      {n > 0 && <path d="M20 84 L100 84 L92 146 L28 146Z" fill={color} opacity="0.9" />}
      <path d="M30 80 L36 140" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.8" />
    </svg>
  )
}

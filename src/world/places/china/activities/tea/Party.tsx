// The tea party: pouring, and the payoff of "Nai Nai's birthday tea". The verb is pouring: she presses the pot and it
// lifts and tips, tea runs for as long as she holds, and it goes wherever she carries it (near a cup it settles over
// the cup, so holding still is enough; a tap on a cup brings the pot to it). It gets richer three times after the
// first tall glass, where the roasted leaves stand up and dance: Hou Hou's cup won't keep still, Bao Bao's mug takes a
// long pour, Po Po's tiny cup is full in a blink. Nothing is wrong: any amount is a cup of tea, a cup that runs over
// gets slurped off the table by Hou Hou, tea poured on the table is a puddle. Then the story pays off with a cup she
// pours herself: Nai Nai's. A sip, a held breath, "The best tea I ever had!", and the two-finger thank-you on the
// table, which she does too. (Nai Nai has been resting at the table under her sun hat since she came up the hill.)
import { animate, AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useRef, useState, type RefObject } from 'react'
import { burst, clamp, damp, say, spendHint, useAlive, useElementSize, useLandscape, useTimers, type Line, type PuppetHandle } from '../../../../../sdk'
import { afterTalk } from '../../../../kit/Guide'
import { knobs } from '../../../../kit/knobs'
import { PromptBubble } from '../../../../kit/Stage'
import { tapMin } from '../../../../kit/tapMin'
import { L } from '../../lines'
import { BaoBao } from '../../puppets/BaoBao'
import { HouHou } from '../../puppets/HouHou'
import { NaiNai } from '../../puppets/NaiNai'
import { PoPo } from '../../puppets/PoPo'
import type { ActivityProps } from '../../Place'
import { BootVase, FlatLeaf, Kettle, Stool, PIVOT, POT_H, POT_W, SPOUT, STREAM, Table, Teapot, Vessel, VESSELS, type VesselKind } from './partyProps'
import { PartyScene } from './PartyScene'
import { psfx } from './partySfx'

const T = L.tea
export type Phase = 'pour' | 'party'
const TOTAL = 6
/** Where the party is up to: the glass, the leaves dancing, the surprise, the three friends' cups, Nai Nai's cup, her
 *  sip and the verdict, the thank-you taps, the end. */
type Step = 'glass' | 'dance' | 'surprise' | 'cups' | 'last' | 'sip' | 'tap' | 'end'

const FILE = 'src/world/places/china/activities/tea/Party.tsx'
const FEEL = knobs('teaPour', 'Pouring tea', FILE, {
  fill: { value: 3.2, min: 1, max: 8, step: 0.1, label: 'Glass fill', unit: 's', note: 'how long the tall glass takes to fill; the cups are parts of this', main: true },
  tip: { value: 42, min: 15, max: 75, step: 1, label: 'Tip', unit: 'deg', note: 'how far the pot tips to pour', main: true },
  follow: { value: 11, min: 3, max: 30, step: 1, label: 'Follow', note: 'how quickly the pot follows her finger (higher is tighter)', main: true },
  magnet: { value: 1.1, min: 0, max: 3, step: 0.05, label: 'Settle over a cup', unit: '× pot', note: 'how near a cup the pot has to be to settle over it', main: true },
  wobble: { value: 0.055, min: 0, max: 0.15, step: 0.005, label: "Hou Hou's cup travel", unit: '× width', note: 'how far his cup slides to each side', main: true },
  wobbleSpeed: { value: 2.3, min: 0.5, max: 6, step: 0.1, label: "Hou Hou's cup speed", note: 'how fast his cup slides back and forth' },
  sip: { value: 2.8, min: 1.5, max: 5, step: 0.1, label: 'A drink', unit: 's', note: 'how long a friend takes to lift a cup, drink and put it down' },
  aim: { value: 1.3, min: 0.6, max: 3, step: 0.05, label: 'Aim', unit: '× mouth', note: 'how forgiving a cup is about where the stream lands' },
})

type Key = 'glass' | 'c0' | 'c1' | 'c2' | 'c3'
const KIND: Record<Key, VesselKind> = { glass: 'glass', c0: 'cup', c1: 'mug', c2: 'tiny', c3: 'flower' }
/** How long each takes to fill, as a part of the glass's time, and how big it is next to the glass's height. */
const CAP: Record<Key, number> = { glass: 1, c0: 0.5, c1: 1, c2: 0.16, c3: 0.55 }
const SIZE: Record<Key, number> = { glass: 1, c0: 0.4, c1: 0.56, c2: 0.26, c3: 0.44 }
/** Who sits where behind the table, left to right; the cups c0..c3 stand in front of them in that order. */
const FRIENDS = ['houhou', 'baobao', 'popo', 'nainai'] as const
type Who = (typeof FRIENDS)[number]
const SEATS = [0.09, 0.3, 0.545, 0.75]
/** Each cup stands beside its friend (to our right of them), this part of the width along. */
const CUP_DX = 0.108
const LEAVES = 7
const ORDER: Step[] = ['glass', 'dance', 'surprise', 'cups', 'last', 'sip', 'tap', 'end']
const from = (s: Step, at: Step) => ORDER.indexOf(s) >= ORDER.indexOf(at)

export function Party({ start, onSection, onDone, setProgress }: ActivityProps & { start?: Phase | null; onSection?: (id: Phase) => void }) {
  const timers = useTimers()
  const alive = useAlive()
  const landscape = useLandscape()
  const uid = useId().replace(/:/g, '')
  const field = useRef<HTMLDivElement>(null)
  const { width: fw, height: fh } = useElementSize(field)
  const late = start === 'party'

  const [step, setStep] = useState<Step>(late ? 'last' : 'glass')
  const [cupI, setCupI] = useState(late ? 3 : 0)
  const [prompt, setPrompt] = useState<Line | null>(null)
  const [spilled, setSpilled] = useState<Key | null>(null)
  const [puddle, setPuddle] = useState<number | null>(null)
  const [taps, setTaps] = useState(0)
  const stepRef = useRef(step)
  stepRef.current = step
  const cupRef = useRef(cupI)
  cupRef.current = cupI
  const busy = useRef(false)
  const idleAt = useRef(Date.now())
  const hint = useRef<Line | null>(null)
  const slurps = useRef(0)
  const twirls = useRef(0)

  const puppets = useRef<Record<Who, PuppetHandle | null>>({ houhou: null, baobao: null, popo: null, nainai: null })
  const seats = useRef<Record<Who, HTMLDivElement | null>>({ houhou: null, baobao: null, popo: null, nainai: null })
  const level = useRef<Record<Key, number>>({ glass: late ? 1 : 0, c0: late ? 0.35 : 0, c1: late ? 0.35 : 0, c2: late ? 0.35 : 0, c3: 0 })
  const liquid = useRef<Record<Key, SVGRectElement | null>>({ glass: null, c0: null, c1: null, c2: null, c3: null })
  const boxes = useRef<Record<Key, HTMLDivElement | null>>({ glass: null, c0: null, c1: null, c2: null, c3: null })
  const lifts = useRef<Record<Key, HTMLDivElement | null>>({ glass: null, c0: null, c1: null, c2: null, c3: null })
  const leaves = useRef<(HTMLDivElement | null)[]>([])
  const potEl = useRef<HTMLDivElement>(null)
  const stream = useRef<SVGPathElement>(null)
  const steam = useRef<HTMLDivElement>(null)
  const pot = useRef({ x: 0, y: 0, tilt: 0, holding: false, id: -1, grab: 0, finger: 0, moved: false, set: false, wasPouring: false })
  const twirlAt = useRef(-10)
  const overAt = useRef<Partial<Record<Key, boolean>>>({})
  /** How far each cup is tipped right now (deg), while its friend drinks. */
  const tiltNow = useRef<Partial<Record<Key, number>>>({})

  // --- layout, from the field's size ---------------------------------------------------------------------------
  const ready = fw > 0 && fh > 0
  const target = tapMin(fw, fh)
  const tableTop = fh * 0.7
  const tableL = fw * 0.04
  const tableW = fw * 0.92
  const tableH = Math.min(fh * 0.22, fw * 0.2)
  const who = Math.min(fh * 0.34, fw * 0.215)
  const unit = Math.min(fh * 0.26, fw * 0.2) // the tall glass's height
  const potW = Math.max(target * 1.2, Math.min(fw * 0.17, fh * 0.25))
  const s = potW / POT_W
  const potH = POT_H * s
  const seatX = (i: number) => fw * SEATS[i]
  const visible = (k: Key, st = step, ci = cupI) => (k === 'glass' ? true : from(st, 'cups') && (k === 'c3' ? from(st, 'last') : Number(k[1]) <= ci))
  const geo = (k: Key, st: Step = stepRef.current) => {
    const v = VESSELS[KIND[k]]
    const h = unit * SIZE[k]
    const w = (h * v.w) / v.h
    const x = k === 'glass' ? (from(st, 'surprise') ? Math.min(fw * 0.95, fw - w / 2 - 8) : fw * 0.34) : seatX(Number(k[1])) + fw * CUP_DX
    return { x, w, h, v }
  }
  /** The vessel she's meant to be filling now. */
  const active = (): Key | null => (stepRef.current === 'glass' ? 'glass' : stepRef.current === 'cups' ? (`c${cupRef.current}` as Key) : stepRef.current === 'last' ? 'c3' : null)
  // The pot turns about PIVOT; `reach` is how far left of it the tipped spout pours, `drop` how far below.
  const tipped = (deg: number) => {
    const a = (deg * Math.PI) / 180
    const [vx, vy] = [(SPOUT[0] - PIVOT[0]) * s, (SPOUT[1] - PIVOT[1]) * s]
    return { reach: -(vx * Math.cos(a) + vy * Math.sin(a)), drop: -vx * Math.sin(a) + vy * Math.cos(a) }
  }
  // The kettle stands on the table by the glass; the teapot on a little stool in front of the table, clear of everyone.
  const onTable = (st: Step) => st === 'glass' || st === 'dance'
  const stoolTop = tableTop + 138 * s // low enough that the pot's lid stays below the table top, under the friends' chins
  const restFor = (st: Step) => (onTable(st) ? tableTop : stoolTop) - (150 - PIVOT[1]) * s
  const homeFor = (st: Step) => (onTable(st) ? geo('glass', st).x + tipped(FEEL.tip).reach + potW * 0.5 : fw * 0.5 + potW * 0.06)

  const touch = () => (idleAt.current = Date.now())
  const show = (l: Line | null) => {
    hint.current = l
    setPrompt(l)
  }
  const act = (w: Who, action: string) => puppets.current[w]?.play(action)

  // --- the story, step by step ---------------------------------------------------------------------------------
  useEffect(() => {
    onSection?.(late ? 'party' : 'pour')
    setProgress(late ? 5 : 4, TOTAL)
    if (late) show(T.last)
    else {
      busy.current = true
      void (async () => {
        await timers.wait(500)
        void act('popo', 'wave')
        await say(T.wake)
        if (!alive()) return
        busy.current = false
        show(T.pour)
      })()
    }
    return psfx.bed()
  }, [])
  // A quiet hint if nothing has been touched for a while.
  useEffect(() => {
    const t = timers.every(() => {
      if (busy.current || !hint.current || Date.now() - idleAt.current < 9000) return
      idleAt.current = Date.now() + 16000
      if (spendHint(hint.current)) setPrompt(hint.current)
    }, 1000)
    return () => clearInterval(t)
  }, [])

  /** The glass is full: the leaves dance, then the surprise, then the first cup comes up. */
  const dance = async () => {
    busy.current = true
    pot.current.holding = false
    setStep('dance')
    setProgress(5, TOTAL)
    show(null)
    psfx.ting(1.2)
    void act('popo', 'cheer')
    await timers.wait(700)
    busy.current = false // she can poke the leaves while they dance
    setPrompt(T.dance)
    await timers.wait(5200)
    if (!alive()) return
    busy.current = true
    setPrompt(null)
    setStep('surprise')
    psfx.pop()
    await timers.wait(450)
    void act('baobao', 'cheer')
    await say(T.surprise)
    if (!alive()) return
    void act('nainai', 'wiggle')
    void act('houhou', 'hop')
    await say(T.forMe)
    if (!alive()) return
    setStep('cups')
    await timers.wait(300)
    show(T.cups)
    await timers.wait(1700)
    await ask(0)
    busy.current = false
    touch()
  }
  const ask = async (i: number) => {
    psfx.boing()
    void act(FRIENDS[i], i === 0 ? 'giggle' : 'wave')
    await say(T.ask[i], { interrupt: false })
  }

  /** She stopped pouring with tea in the cup: its friend drinks. Then the next cup, or the next part of the story. */
  const serve = async (k: Key) => {
    busy.current = true
    const i = Number(k[1])
    const w = FRIENDS[i]
    const over = !!overAt.current[k]
    setPrompt(null)
    hint.current = null
    if (i === 3) return void verdict()
    await drink(k, w)
    void say(T.thanks[i])
    if (over && slurps.current < 2) {
      slurps.current++
      await timers.wait(900)
      psfx.slurp()
      void act('houhou', 'giggle')
      const hh = seats.current.houhou
      if (hh) void animate(hh, { x: [0, (seatX(i) - seatX(0)) * 0.6 + fw * CUP_DX * 0.5, 0], rotate: [0, 16, 0] }, { duration: 1.3, ease: 'easeInOut' })
      await say(T.slurp)
    } else await timers.wait(1300)
    setSpilled(null)
    if (!alive()) return
    if (i < 2) {
      setCupI(i + 1)
      await timers.wait(350)
      await ask(i + 1)
    } else {
      setStep('last')
      setCupI(3)
      onSection?.('party')
      show(T.last)
    }
    busy.current = false
    touch()
  }
  /** A cup goes up to its friend's mouth and comes back down with less in it: the friend sits up tall, the cup comes
   *  up beside her face and tips so its rim meets her mouth, two gulps while the tea drains (its surface stays level as
   *  the cup tips), then down. */
  const drink = async (k: Key, w: Who) => {
    setSpilled(null)
    const el = lifts.current[k]
    const seat = seats.current[w]
    const g = geo(k)
    const h = who * HEIGHT[w]
    const tilt = KIND[k] === 'tiny' ? -50 : -42
    const a = (tilt * Math.PI) / 180
    // Her mouth is only just above the table, so she sits up to drink; the rim's middle comes to her mouth (about
    // halfway down the puppet), a little to the cup's side so her face stays in view.
    const rise = h * 0.2
    const rimX = seatX(FRIENDS.indexOf(w)) + h * 0.07
    const rimY = tableTop + h * 0.36 - h + h * 0.5 - rise
    const tx = rimX - g.h * Math.sin(a) - g.x
    const ty = rimY + g.h * Math.cos(a) - tableTop
    const full = Math.min(level.current[k], 1)
    const D = FEEL.sip
    const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2)
    const seg = (t: number, a0: number, a1: number) => ease(clamp((t - a0) / (a1 - a0), 0, 1))
    // Up 0-0.3, tip in to 0.4, two gulps 0.42-0.72, tip back and down to the end.
    void animate(0, 1, {
      duration: D,
      ease: 'linear',
      onUpdate: (t) => {
        const lift = seg(t, 0, 0.3) * (1 - seg(t, 0.74, 1))
        const tip = seg(t, 0.12, 0.4) * (1 - seg(t, 0.7, 0.92))
        const gulp = t > 0.42 && t < 0.72 ? Math.sin(((t - 0.42) / 0.3) * Math.PI * 2) ** 2 * 7 : 0
        const rot = (tilt - gulp) * tip
        tiltNow.current[k] = rot
        if (el) el.style.transform = `translate(${(tx * lift).toFixed(1)}px, ${(ty * lift).toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`
        level.current[k] = full - full * 0.65 * seg(t, 0.42, 0.72)
        // She sits up to the cup, leans into it a little and bobs with each gulp.
        if (seat) seat.style.transform = `translateY(${(-rise * lift - (h * 0.015 * gulp) / 7).toFixed(1)}px) rotate(${(3 * tip).toFixed(2)}deg)`
      },
      onComplete: () => {
        tiltNow.current[k] = 0
        if (el) el.style.transform = ''
        if (seat) seat.style.transform = ''
      },
    })
    await timers.wait(D * 450)
    psfx.sip()
    void act(w, w === 'houhou' ? 'nod' : 'munch')
    await timers.wait(D * 420)
    psfx.sip()
    overAt.current[k] = false
    await timers.wait(D * 130)
  }

  /** Nai Nai's cup: the sip, the held breath, the verdict, the thank-you. */
  const verdict = async () => {
    setStep('sip')
    await timers.wait(500)
    for (const w of ['houhou', 'baobao', 'popo'] as const) {
      const el = seats.current[w]
      if (el) void animate(el, { rotate: 7, x: who * 0.08 }, { duration: 0.8 })
    }
    await drink('c3', 'nainai')
    await timers.wait(1700) // everyone holds their breath
    await say(T.hmm)
    await timers.wait(900)
    if (!alive()) return
    for (const w of ['houhou', 'baobao', 'popo'] as const) {
      const el = seats.current[w]
      if (el) void animate(el, { rotate: 0, x: 0 }, { type: 'spring', bounce: 0.5, duration: 0.6 })
    }
    psfx.cheer()
    burst(0.5, 0.5)
    for (const w of FRIENDS) void act(w, 'cheer')
    await say(T.bestTea)
    if (!alive()) return
    void act('baobao', 'hop')
    await say(T.noSocks)
    if (!alive()) return
    void act('nainai', 'nod')
    knock()
    timers.later(knock, 280)
    await say(T.tapTap)
    if (!alive()) return
    setStep('tap')
    show(T.tapToo)
    busy.current = false
    touch()
  }
  const knock = () => {
    psfx.knock()
    for (const k of ['c0', 'c1', 'c2', 'c3', 'glass'] as const) {
      const el = lifts.current[k]
      if (el) void animate(el, { y: [0, -unit * 0.07, 0] }, { duration: 0.22 })
    }
    if (potEl.current) void animate(potEl.current, { translateY: [0, -6, 0] }, { duration: 0.22 })
  }
  const tapTable = () => {
    if (stepRef.current !== 'tap' || busy.current) return
    touch()
    knock()
    for (const w of FRIENDS) void act(w, 'nod')
    const n = taps + 1
    setTaps(n)
    if (n >= 2) void end()
  }
  const end = async () => {
    busy.current = true
    setStep('end')
    show(null)
    await timers.wait(500)
    timers.later(knock, 0)
    timers.later(knock, 260)
    await timers.wait(700)
    // Po Po rolls along behind the table and back, with joy.
    psfx.roll()
    const p = seats.current.popo
    if (p) void animate(p, { x: [0, -(seatX(2) - seatX(0)) * 0.9, 0] }, { duration: 1.9, times: [0, 0.5, 1], ease: 'easeInOut' })
    void act('popo', 'roll')
    await say(T.end)
    if (!alive()) return
    void act('nainai', 'wave')
    void act('baobao', 'cheer')
    burst(0.5, 0.4)
    await say(T.birthday)
    setProgress(TOTAL, TOTAL)
    afterTalk(() => alive() && onDone(), 4000)
  }

  // --- the pot in her hand ---------------------------------------------------------------------------------------
  const canPour = () => !busy.current && active() !== null
  const local = (cx: number) => cx - (field.current?.getBoundingClientRect().left ?? 0)
  const down = (e: React.PointerEvent) => {
    if (!canPour()) return
    touch()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const p = pot.current
    Object.assign(p, { holding: true, id: e.pointerId, finger: local(e.clientX), grab: p.x - local(e.clientX), moved: false })
    psfx.lift()
    setPrompt(null)
  }
  const release = () => {
    const p = pot.current
    if (!p.holding) return
    p.holding = false
    timers.later(() => psfx.set(), 220)
    const k = active()
    if (!k || busy.current) return
    if (k === 'glass') {
      if (level.current.glass >= 0.9) void dance()
    } else if (level.current[k] > 0.12) void serve(k)
  }
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const p = pot.current
      if (!p.holding || e.pointerId !== p.id) return
      const x = local(e.clientX)
      if (Math.abs(x - p.finger) > 10) p.moved = true
      p.finger = x
      idleAt.current = Date.now()
    }
    const up = (e: PointerEvent) => e.pointerId === pot.current.id && release()
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  })
  /** A tap on a cup: it hops and rings, and its friend wiggles. */
  const poke = (k: Key) => {
    touch()
    const i = Number(k[1])
    psfx.ting(1.3 + i * 0.12)
    const el = lifts.current[k]
    if (el) void animate(el, { y: [0, -unit * 0.1, 0], rotate: [0, -8, 6, 0] }, { duration: 0.4 })
    void act(FRIENDS[i], 'wiggle')
  }
  /** A tap on the tall glass: it rings and the leaves twirl. */
  const ting = () => {
    touch()
    const n = twirls.current++
    psfx.ting(1 + (n % 5) * 0.08)
    if (level.current.glass > 0.2) {
      twirlAt.current = performance.now() / 1000
      psfx.twirl(1 + (n % 4) * 0.12)
    }
  }

  // --- every frame: the pot, the stream, the tea's levels, the leaves ---------------------------------------------
  useEffect(() => {
    if (!ready) return
    const p = pot.current
    if (!p.set) Object.assign(p, { x: homeFor(stepRef.current), y: restFor(stepRef.current), set: true })
    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = now / 1000
      const st = stepRef.current
      const k = active()
      const tip = tipped(FEEL.tip)

      // Hou Hou's cup slides from side to side until it has tea in it.
      const slide = st === 'cups' && cupRef.current === 0 && !busy.current ? Math.sin(t * FEEL.wobbleSpeed) * fw * FEEL.wobble : 0
      const c0 = boxes.current.c0
      if (c0) c0.style.transform = `translateX(${slide.toFixed(1)}px)`
      const xOf = (key: Key) => geo(key, st).x + (key === 'c0' ? slide : 0)

      // Where the pot wants to be: over the cup if it is near one, else where her finger carries it.
      let tx = homeFor(st)
      let ty = restFor(st)
      let tilt = 0
      if (p.holding) {
        const tallest = Math.max(...(Object.keys(KIND) as Key[]).filter((key) => visible(key, st, cupRef.current)).map((key) => geo(key, st).h))
        tx = clamp(p.finger + p.grab, tableL + tip.reach, fw - potW * 0.3)
        if (k && Math.abs(tx - tip.reach - xOf(k)) < potW * FEEL.magnet * (k === 'c0' && p.moved ? 0.25 : 1)) tx = xOf(k) + tip.reach
        ty = tableTop - tallest - potH * 0.14 - tip.drop
        tilt = FEEL.tip
      }
      const ease = damp(dt, FEEL.follow)
      p.x += (tx - p.x) * ease
      p.y += (ty - p.y) * ease
      p.tilt += (tilt - p.tilt) * damp(dt, 9)
      const el = potEl.current
      if (el) el.style.transform = `translate(${(p.x - PIVOT[0] * s).toFixed(1)}px, ${(p.y - PIVOT[1] * s).toFixed(1)}px) rotate(${(-p.tilt).toFixed(1)}deg)`

      // The stream, and whatever is under it.
      const pouring = p.holding && p.tilt > FEEL.tip * 0.8
      const now2 = tipped(p.tilt)
      const sx = p.x - now2.reach
      const sy = p.y + now2.drop
      let endY = tableTop
      let into: Key | null = null
      if (pouring) {
        for (const key of Object.keys(KIND) as Key[]) {
          if (!visible(key, st, cupRef.current)) continue
          const g = geo(key, st)
          if (Math.abs(sx - xOf(key)) < (g.w * g.v.mouth * FEEL.aim) / 2) into = key
        }
        if (into) {
          const g = geo(into, st)
          const full = into === 'glass' ? 1 : 1.25
          level.current[into] = Math.min(full, level.current[into] + dt / (FEEL.fill * CAP[into]))
          const l = Math.min(1, level.current[into])
          endY = tableTop - g.h + ((g.v.empty - l * (g.v.empty - g.v.full)) / g.v.h) * g.h
          psfx.pour(l)
          if (level.current[into] > 1.03 && !overAt.current[into]) {
            overAt.current[into] = true
            psfx.spill()
            setSpilled(into)
          }
          if (into === 'glass' && level.current.glass >= 1 && st === 'glass' && !busy.current) release()
        } else psfx.pour(0.2)
      }
      if (pouring && !into && !p.wasPouring) setPuddle(sx)
      p.wasPouring = pouring && !into
      const path = stream.current
      if (path) {
        path.style.opacity = pouring ? '1' : '0'
        if (pouring) path.setAttribute('d', `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${(sx - potW * 0.06).toFixed(1)} ${(sy + (endY - sy) * 0.3).toFixed(1)} ${(sx - potW * 0.05 + Math.sin(t * 30) * 1.2).toFixed(1)} ${endY.toFixed(1)}`)
      }

      // The tea in each glass.
      for (const key of Object.keys(KIND) as Key[]) {
        const r = liquid.current[key]
        if (!r) continue
        const v = VESSELS[KIND[key]]
        const y = v.empty - Math.min(1, level.current[key]) * (v.empty - v.full)
        const was = Number(r.getAttribute('y'))
        const now = was + (y - was) * damp(dt, 14)
        r.setAttribute('y', now.toFixed(2))
        // A tipped cup keeps its tea level: the surface turns back against the cup.
        const tilt = tiltNow.current[key]
        r.setAttribute('transform', tilt ? `rotate(${(-tilt).toFixed(1)} ${v.w / 2} ${now.toFixed(1)})` : '')
      }

      // The leaves: lying at the bottom of the dry glass, then standing up and drifting between the bottom and the top.
      const g = geo('glass', st)
      const lv = level.current.glass
      const twirl = clamp(1 - (t - twirlAt.current) / 0.9, 0, 1)
      const stir = pouring && into === 'glass' ? 1 : 0
      for (let i = 0; i < LEAVES; i++) {
        const leaf = leaves.current[i]
        if (!leaf) continue
        const up = clamp((lv - 0.12) * 4, 0, 1)
        const lane = 0.26 + (i / (LEAVES - 1)) * 0.48 + Math.sin(t * (1 + stir * 5) + i * 2.1) * (0.03 + stir * 0.05) * up
        const floor = g.v.empty / g.v.h - 0.07
        const top = (g.v.empty - lv * (g.v.empty - g.v.full)) / g.v.h + 0.12
        const ride = 0.5 + 0.5 * Math.sin(t * (0.5 + (i % 3) * 0.17 + stir) + i * 1.7)
        const y = floor + (Math.min(top, floor) - floor) * ride * up
        const lean = (1 - up) * (i % 2 ? 80 : -80) + Math.sin(t * 1.3 + i) * 8 * up
        leaf.style.transform = `translate(${(lane * g.w).toFixed(1)}px, ${(y * g.h).toFixed(1)}px) translate(-50%, -50%) rotate(${lean.toFixed(1)}deg) scaleX(${Math.cos(twirl * twirl * 14 + i).toFixed(2)})`
      }
      if (steam.current) steam.current.style.opacity = String(clamp(lv * 1.4, 0, 0.9))
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [ready, fw, fh, landscape])

  const k = step === 'glass' ? 'glass' : step === 'cups' ? `c${cupI}` : step === 'last' ? 'c3' : null
  const here = (w: Who) => w === 'popo' || w === 'nainai' || from(step, 'surprise')
  const hat = !from(step, 'surprise')
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#CDEBD2' }}>
      <div ref={field} data-party-step={step} data-party-cup={cupI} style={{ position: 'absolute', inset: 0, containerType: 'size' }}>
        <PartyScene onFact={(what) => void say(what === 'hill' ? T.factHill : T.factWell)} />
        {ready && (
          <>
            {/* Bao Bao's rain boot from last year, with blossom in it. */}
            <div aria-hidden style={{ position: 'absolute', left: tableL + tableW * (landscape ? 0.985 : 0.97), top: tableTop + tableH * 0.98, height: tableH * 0.95, translate: '-50% -100%', zIndex: 4, pointerEvents: 'none' }}>
              <BootVase style={{ height: '100%' }} />
            </div>
            {/* The friends, sitting behind the table: it hides their laps (and Bao Bao, until the surprise). */}
            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: tableTop + 6, overflow: 'hidden', zIndex: 2, pointerEvents: 'none' }}>
              {FRIENDS.map((w, i) => {
                const h = who * HEIGHT[w]
                return (
                  <motion.div key={w} initial={false} animate={{ y: here(w) ? 0 : h * 1.1 }} transition={{ type: 'spring', bounce: 0.5, duration: 0.7, delay: w === 'houhou' ? 0.5 : 0 }} style={{ position: 'absolute', left: seatX(i), top: tableTop + h * 0.36 - h, height: h, translate: '-50% 0', pointerEvents: 'auto' }}>
                    <div ref={(el) => void (seats.current[w] = el)} style={{ position: 'relative', height: '100%', transformOrigin: '50% 90%', willChange: 'transform' }}>
                      <Friend who={w} height={h} hat={hat ? 'on' : 'away'} handle={(hd) => void (puppets.current[w] = hd)} onTap={() => (touch(), psfx.boing(), void act(w, w === 'popo' ? 'wiggle' : w === 'houhou' ? 'giggle' : 'wiggle'))} />
                    </div>
                  </motion.div>
                )
              })}
            </div>
            <div style={{ position: 'absolute', left: tableL, top: tableTop, width: tableW, height: tableH, zIndex: 3, pointerEvents: 'none' }}>
              <Table style={{ width: '100%', height: '100%' }} />
            </div>
            {from(step, 'surprise') && (
              <motion.div aria-hidden initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.5, duration: 0.5 }} style={{ position: 'absolute', left: homeFor(step) - potW * 0.46, top: stoolTop - 3, width: potW * 0.86, height: Math.max(tableTop + tableH * 1.12 - stoolTop, potH * 0.32), zIndex: 4, transformOrigin: '50% 100%', pointerEvents: 'none' }}>
                <Stool style={{ width: '100%', height: '100%' }} />
              </motion.div>
            )}
            {/* The thank-you: the table glows and takes her two taps. */}
            {step === 'tap' && (
              <motion.button aria-label="The tea table" data-tea-table onClick={tapTable} animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1.1 }} style={{ position: 'absolute', left: tableL, top: tableTop - target * 0.2, width: tableW, height: Math.max(target, tableH * 0.5) + target * 0.2, zIndex: 8, border: 'none', padding: 0, borderRadius: 24, background: 'rgba(255,236,150,0.6)', boxShadow: '0 0 26px 12px rgba(255,214,90,0.9)', cursor: 'pointer' }} />
            )}

            {/* The glasses. */}
            {(Object.keys(KIND) as Key[]).map((key) => {
              if (!visible(key)) return null
              const g = geo(key, step)
              const hit = Math.max(g.w, target)
              return (
                <motion.div key={key} initial={key === 'glass' ? false : { y: unit * 0.5, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', bounce: 0.5, duration: 0.5 }} style={{ position: 'absolute', left: g.x - g.w / 2, top: tableTop - g.h + 2, width: g.w, height: g.h, zIndex: 4, transition: 'left 0.9s ease-in-out' }}>
                  <div ref={(el) => void (boxes.current[key] = el)} style={{ width: '100%', height: '100%', willChange: 'transform' }}>
                    <div ref={(el) => void (lifts.current[key] = el)} style={{ position: 'relative', width: '100%', height: '100%', transformOrigin: '50% 100%', willChange: 'transform' }}>
                      <Vessel kind={KIND[key]} id={`${uid}${key}`} liquid={(el) => void (liquid.current[key] = el)} style={{ width: '100%', height: '100%' }} />
                      {key === 'glass' && (
                        <>
                          {Array.from({ length: LEAVES }, (_, i) => (
                            <div key={i} ref={(el) => void (leaves.current[i] = el)} aria-hidden style={{ position: 'absolute', left: 0, top: 0, width: g.w * 0.085, willChange: 'transform', pointerEvents: 'none' }}>
                              <FlatLeaf style={{ width: '100%' }} />
                            </div>
                          ))}
                          <div ref={steam} aria-hidden style={{ position: 'absolute', left: '15%', right: '15%', bottom: '100%', height: '45%', opacity: 0, pointerEvents: 'none' }}>
                            {[0, 1].map((i) => (
                              <motion.div key={i} animate={{ y: ['20%', '-60%'], opacity: [0.9, 0], scale: [0.7, 1.3] }} transition={{ repeat: Infinity, duration: 2.2, delay: i * 1.1, ease: 'easeOut' }} style={{ position: 'absolute', left: `${20 + i * 34}%`, bottom: 0, width: '34%', aspectRatio: '1', borderRadius: '50%', background: 'rgba(255,255,255,0.85)', willChange: 'transform, opacity' }} />
                            ))}
                          </div>
                        </>
                      )}
                      {spilled === key && (
                        <motion.div aria-hidden initial={{ scaleX: 0.2, opacity: 0 }} animate={{ scaleX: 1, opacity: 0.9 }} style={{ position: 'absolute', left: '-45%', right: '-45%', bottom: -4, height: Math.max(8, g.h * 0.1), borderRadius: '50%', background: STREAM, border: '2px solid #A9C46C' }} />
                      )}
                    </div>
                  </div>
                  <button aria-label={key === 'glass' ? 'The tall glass' : `${NAME[FRIENDS[Number(key[1])]]}'s cup`} data-vessel={key} onClick={() => (key === 'glass' ? ting() : poke(key))} style={{ position: 'absolute', left: (g.w - hit) / 2, bottom: 0, width: hit, height: Math.max(g.h, target), border: 'none', background: 'none', padding: 0, cursor: 'pointer' }} />
                </motion.div>
              )
            })}
            {puddle !== null && <motion.div key={puddle} aria-hidden initial={{ scaleX: 0.2, opacity: 0.9 }} animate={{ scaleX: 1, opacity: 0 }} transition={{ duration: 2.4 }} style={{ position: 'absolute', left: puddle - potW * 0.25, top: tableTop - 5, width: potW * 0.4, height: 10, borderRadius: '50%', background: STREAM, zIndex: 4, pointerEvents: 'none' }} />}

            <svg aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 5, pointerEvents: 'none', overflow: 'visible' }}>
              <path ref={stream} d="" fill="none" stroke={STREAM} strokeWidth={Math.max(5, potW * 0.045)} strokeLinecap="round" style={{ opacity: 0 }} />
            </svg>

            {/* The pot: the clay kettle of hot water for the glass, then the little teapot for the cups. */}
            <div ref={potEl} role="button" aria-label={from(step, 'surprise') ? 'The teapot' : 'The kettle'} data-pot onPointerDown={down} style={{ position: 'absolute', left: 0, top: 0, width: potW, height: potH, transformOrigin: `${(PIVOT[0] / POT_W) * 100}% ${(PIVOT[1] / POT_H) * 100}%`, zIndex: 6, touchAction: 'none', cursor: 'grab', willChange: 'transform' }}>
              <AnimatePresence initial={false}>
                <motion.div key={from(step, 'surprise') ? 'teapot' : 'kettle'} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={{ type: 'spring', bounce: 0.5, duration: 0.5 }} style={{ position: 'absolute', inset: 0 }}>
                  {from(step, 'surprise') ? <Teapot style={{ width: '100%', height: '100%' }} /> : <Kettle style={{ width: '100%', height: '100%' }} />}
                </motion.div>
              </AnimatePresence>
              {k && !busy.current && prompt && <div aria-hidden className="world-glow" style={{ position: 'absolute', inset: '8%', borderRadius: '50%', pointerEvents: 'none' }} />}
            </div>
          </>
        )}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 'var(--top-clear)', display: 'flex', justifyContent: 'center', pointerEvents: 'none', zIndex: 9, padding: '0 12px' }}>
        <div style={{ pointerEvents: 'auto' }}>{prompt && <PromptBubble text={prompt} />}</div>
      </div>
    </div>
  )
}

/** Each friend's height next to `who`. */
const HEIGHT: Record<Who, number> = { houhou: 1, baobao: 1, popo: 1.02, nainai: 1.06 }
const NAME: Record<Who, string> = { houhou: 'Hou Hou', baobao: 'Bao Bao', popo: 'Po Po', nainai: 'Nai Nai' }

function Friend({ who, height, hat, handle, onTap }: { who: Who; height: number; hat: 'on' | 'away'; handle: (h: PuppetHandle | null) => void; onTap: () => void }) {
  const ref = handle as unknown as RefObject<PuppetHandle>
  const h = `${height}px`
  if (who === 'houhou') return <HouHou ref={ref} height={h} onTap={onTap} />
  if (who === 'baobao') return <BaoBao ref={ref} height={h} onTap={onTap} />
  if (who === 'popo') return <PoPo ref={ref} height={h} onTap={onTap} />
  return <NaiNai ref={ref} height={h} hat={hat} onTap={onTap} />
}

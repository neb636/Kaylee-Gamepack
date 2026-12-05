// Po Po's farmyard: the tea is made by hand, the old way, in three short rounds on one stage.
//   Toss:  the picked leaves "nap in the sun" on a big round bamboo tray. She flicks the tray up and the leaves fly,
//          tumble and land spread wider and softer each time. Then Bao Bao sneezes: the leaves blow high and float
//          down, and the tray slides under her finger to catch them (missed ones hop back by themselves).
//   Roast: the leaves jump into the hot iron wok. No spoon, just her hand: she presses and swirls and the leaves
//          tumble after her finger, sizzle, steam and turn deep green. A resting finger gets "Hot hot hot!" and a
//          paw-flap, nothing more. Last, she holds them down and they squish flat, as Dragon Well leaves are.
//   Hide:  Nai Nai is coming up the hill and the tea is a surprise. Three things glow: a cloth drops over the basket,
//          Po Po curls up on the wok (a "round rock") and Bao Bao dives into the tea bush, feet in the air. Nai Nai
//          walks through, wonders at the rock and the fluffy bush, sits down at the tea table and pulls her sun hat over her
//          eyes for a rest (the party finds her there).
// Nothing can go wrong in any of it. The leaves are plain divs moved by one game loop (no state per frame).
import { animate, motion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'
import { burst, clamp, say, sounds, spendHint, useAlive, useElementSize, useGameLoop, useLandscape, usePointerDrag, useTimers, type DragInfo, type Line, type PuppetHandle } from '../../../../../sdk'
import { knobs } from '../../../../kit/knobs'
import { PromptBubble } from '../../../../kit/Stage'
import { L } from '../../lines'
import { BaoBao } from '../../puppets/BaoBao'
import { NaiNai } from '../../puppets/NaiNai'
import { PoPo } from '../../puppets/PoPo'
import type { ActivityProps } from '../../Place'
import { Basket, Bush } from './props'
import { tsfx } from './sfx'
import { SunHat } from './partyProps'
import { Cloth, Flame, Leaf, TeaTable, Tray, TRAY, Trestle, Wok, WOK } from './yardProps'
import { YardScene } from './YardScene'
import { ysfx } from './yardSfx'

const T = L.tea
export type Phase = 'toss' | 'roast' | 'hide'
type Step = 'intro' | 'toss' | 'sneeze' | 'catch' | 'swirl' | 'press' | 'hide' | 'visit' | 'done'
type Thing = 'basket' | 'wok' | 'bao'
/** The activity's stars (the pill): two for picking, one each for the toss and the wok, the rest for the party. */
const TOTAL = 6
const LEAVES = 26

const FILE = 'src/world/places/china/activities/tea/Yard.tsx'
const TOSS = knobs('teaToss', 'Tossing the tray', FILE, {
  flick: { value: 1.5, min: 0.4, max: 4, step: 0.1, label: 'Full flick', unit: '× screen/s', note: 'how fast she flicks the tray up for the highest toss (screen heights a second)', main: true },
  height: { value: 0.5, min: 0.15, max: 0.8, step: 0.05, label: 'Toss height', unit: '× screen', note: 'how high a full flick throws the leaves', main: true },
  gravity: { value: 2.2, min: 0.8, max: 6, step: 0.1, label: 'Fall', unit: '× screen/s²', note: 'how fast tossed leaves come back down', main: true },
  drift: { value: 0.16, min: 0.05, max: 0.5, step: 0.01, label: 'Float down', unit: '× screen/s', note: 'how fast the sneezed leaves float down to be caught', main: true },
  tosses: { value: 2, min: 1, max: 6, step: 1, label: 'Tosses', note: 'tosses before Bao Bao sneezes' },
})
const ROAST = knobs('teaWok', 'Swirling the wok', FILE, {
  swirl: { value: 14, min: 3, max: 40, step: 1, label: 'Swirl to roast', unit: '× wok', note: 'how far her finger travels, in wok widths, to roast the leaves', main: true },
  reach: { value: 0.3, min: 0.1, max: 0.7, step: 0.02, label: 'Finger reach', unit: '× wok', note: 'how near her finger a leaf has to be to get pushed', main: true },
  carry: { value: 0.75, min: 0.2, max: 1.4, step: 0.05, label: 'Leaves follow', note: 'how much of her finger speed the leaves take', main: true },
  fling: { value: 4.5, min: 1.5, max: 12, step: 0.5, label: 'Fling out', unit: '× wok/s', note: 'finger speed that flings leaves out of the wok (they hop back)', main: true },
  press: { value: 1.2, min: 0.4, max: 3, step: 0.1, label: 'Press flat', unit: 's', note: 'how long she holds to squish the leaves flat', main: true },
  rest: { value: 1.2, min: 0.5, max: 4, step: 0.1, label: 'Hot hot hot', unit: 's', note: 'how long a finger rests in the wok before Po Po flaps her paw' },
})

const FRESH = [198, 236, 98]
const SOFT = [171, 208, 98]
const DEEP = [84, 148, 84]
const FLAT = [66, 128, 74]
const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * clamp(k, 0, 1))).join(',')})`
const rand = (a = 0, b = 1) => a + Math.random() * (b - a)

interface P {
  el: HTMLDivElement | null
  mode: 'wait' | 'tray' | 'air' | 'drift' | 'wok'
  shown: boolean
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vr: number
  flip: number
  vf: number
  /** Where it lies on the tray (a point in the unit circle), and how high in the heap. */
  u: number
  v: number
  pile: number
  /** Waiting: seconds left, then it jumps to `land` with an arc `h` high. */
  t: number
  h: number
  land: 'tray' | 'wok' | 'ground'
  tx: number
  ty: number
  /** Landed on the ground or on Bao Bao: where it hops back to. */
  back: 'tray' | 'wok'
  hop: boolean
  out: boolean
  missed: boolean
  fall: number
  sway: number
}
const disc = () => {
  const a = rand(0, Math.PI * 2)
  const r = Math.sqrt(rand()) * 0.95
  return [Math.cos(a) * r, Math.sin(a) * r] as const
}
const newLeaf = (): P => {
  const [u, v] = disc()
  return { el: null, mode: 'wait', shown: false, x: 0, y: 0, vx: 0, vy: 0, rot: rand(0, 360), vr: rand(-300, 300), flip: 0, vf: 0, u, v, pile: rand(), t: 1e9, h: 0, land: 'tray', tx: 0, ty: 0, back: 'tray', hop: false, out: false, missed: false, fall: 0, sway: rand(0, 6) }
}

const BARE: CSSProperties = { border: 'none', background: 'none', padding: 0, display: 'block', cursor: 'pointer' }
const CSS = `
@keyframes yard-glow { from { transform: scale(0.94); opacity: 0.55 } to { transform: scale(1.06); opacity: 1 } }
@keyframes yard-feet { from { transform: rotate(-7deg) } to { transform: rotate(7deg) } }
@keyframes yard-walk { from { transform: translateY(0) rotate(-3deg) } to { transform: translateY(-5%) rotate(3deg) } }
`

export function Yard({ start, onSection, onDone, setProgress }: ActivityProps & { start?: Phase | null; onSection?: (id: Phase) => void }) {
  const timers = useTimers()
  const alive = useAlive()
  const landscape = useLandscape()
  const field = useRef<HTMLDivElement>(null)
  const { width: fw, height: fh } = useElementSize(field)
  const ready = fw > 0 && fh > 0

  const [phase, setPhase] = useState<Phase>(start ?? 'toss')
  const [step, setStepState] = useState<Step>('intro')
  const [prompt, setPrompt] = useState<Line | null>(null)
  const [popoAt, setPopoAt] = useState<'toss' | 'roast' | 'wok'>(start && start !== 'toss' ? 'roast' : 'toss')
  const [fill, setFill] = useState(start && start !== 'toss' ? 0.35 : 1)
  const [hid, setHid] = useState<Record<Thing, boolean>>({ basket: false, wok: false, bao: false })
  const [baoBehind, setBaoBehind] = useState(false)
  const [nai, setNai] = useState<'away' | 'walk' | 'stand' | 'sat'>('away')
  const [flatLeaf, setFlatLeaf] = useState(false)
  const [fire, setFire] = useState(false)

  const popo = useRef<PuppetHandle>(null)
  const bao = useRef<PuppetHandle>(null)
  const naiPuppet = useRef<PuppetHandle>(null)
  const trayEl = useRef<HTMLDivElement>(null)
  const basketEl = useRef<HTMLDivElement>(null)
  const clothEl = useRef<HTMLDivElement>(null)
  const wokEl = useRef<HTMLDivElement>(null)
  const popoInner = useRef<HTMLDivElement>(null)
  const baoBox = useRef<HTMLDivElement>(null)
  const bushEl = useRef<HTMLDivElement>(null)
  const naiEl = useRef<HTMLDivElement>(null)
  const leafLayer = useRef<HTMLDivElement>(null)
  const steamEl = useRef<HTMLDivElement>(null)
  const ringEl = useRef<SVGCircleElement>(null)

  const leaves = useRef<P[]>([])
  if (!leaves.current.length) leaves.current = Array.from({ length: LEAVES }, newLeaf)
  const S = useRef({
    step: 'intro' as Step,
    tosses: 0,
    spread: 0.3,
    flying: false,
    dragging: false,
    spent: false,
    trayDx: 0,
    trayDy: 0,
    trayV: 0,
    dx0: 0,
    samples: [] as { t: number; y: number }[],
    finger: { down: false, x: 0, y: 0, vx: 0, vy: 0, t: 0 },
    still: 0,
    hots: 0,
    dist: 0,
    smelled: false,
    pressT: 0,
    pressAt: 0,
    flat: 0,
    out: 0,
    lastTick: 0,
    walking: false,
    color: '',
    hidden: { basket: false, wok: false, bao: false } as Record<Thing, boolean>,
  })
  const run = useRef(0)
  const idleAt = useRef(Date.now())
  const touch = () => (idleAt.current = Date.now())
  const setStep = (s: Step) => {
    S.current.step = s
    setStepState(s)
    touch()
  }

  // ---- where everything stands (px in the field) ----
  const target = Math.min(fw, fh) < 500 ? 64 : 88
  const F = fh * 0.955
  const B = fh * (landscape ? 0.8 : 0.7)
  const who = Math.min(fh * (landscape ? (fh < 500 ? 0.4 : 0.3) : 0.2), fw * 0.28)
  const popoH = who * 0.86
  const trayW = landscape ? Math.min(fw * 0.32, fh * 0.9) : fw * 0.46
  const trayH = (trayW * TRAY.h) / TRAY.w
  const trayX = fw * (landscape ? 0.33 : 0.28)
  const legH = fh * (landscape ? 0.15 : 0.11)
  const trayTop = F - legH - trayH * 0.72
  const wokW = landscape ? Math.min(fw * 0.3, fh * 0.75) : fw * 0.42
  const wokH = (wokW * WOK.h) / WOK.w
  const wokX = fw * (landscape ? 0.73 : 0.75)
  const wokTop = F - wokH
  const baoX = fw * (landscape ? 0.53 : 0.58)
  const bushW = who * 1.15
  const bushH = bushW * 0.7
  const basketW = Math.max(who * 0.5, target)
  const basketX = trayX - trayW * (landscape ? 0.46 : 0.3)
  const tableW = who * 0.95
  const tableX = fw * (landscape ? 0.1 : 0.13)
  const tableFoot = B - fh * 0.02
  const lw = trayW * 0.12
  const lh = (lw * 20) / 44
  const POPO = {
    toss: { x: fw * (landscape ? 0.08 : 0.34), y: landscape ? F : B },
    roast: { x: fw * (landscape ? 0.915 : 0.88), y: landscape ? F : B },
    wok: { x: wokX, y: wokTop + (wokW * 78) / WOK.w + popoH * 0.035 },
  }
  const G = useRef({ fw: 1, fh: 1, F: 1, B: 1, who: 1, lw: 1, lh: 1, grav: 1, lift: 1, trayX: 0, trayCy: 0, trx: 1, try_: 1, wokW: 1, wcx: 0, wcy: 0, wrx: 1, wry: 1, baoX: 0, basketX: 0, basketW: 1, trayTop: 0 })
  G.current = {
    fw,
    fh,
    F,
    B,
    who,
    lw,
    lh,
    grav: fh * TOSS.gravity,
    lift: fh * 0.14,
    trayX,
    trayCy: trayTop + (trayW * TRAY.c[1]) / TRAY.w,
    trx: (trayW * TRAY.r[0]) / TRAY.w,
    try_: (trayW * TRAY.r[1]) / TRAY.w,
    wokW,
    wcx: wokX,
    wcy: wokTop + (wokW * WOK.c[1]) / WOK.w,
    wrx: (wokW * WOK.r[0]) / WOK.w,
    wry: (wokW * WOK.r[1]) / WOK.w,
    baoX,
    basketX,
    basketW,
    trayTop,
  }

  // ---- the leaves ----
  const paint = (c: string) => {
    if (S.current.color === c) return
    S.current.color = c
    if (leafLayer.current) leafLayer.current.style.color = c
  }
  const restAt = (p: P) => {
    const g = G.current
    const s = S.current
    const k = s.spread
    return { x: g.trayX + s.trayDx + p.u * g.trx * k, y: g.trayCy + s.trayDy + p.v * g.try_ * (0.45 + 0.55 * k) - (1 - k) * g.try_ * 1.3 * p.pile * (1 - Math.abs(p.u)) }
  }
  const wokSpot = (k = 0.7) => {
    const g = G.current
    const [u, v] = disc()
    return { x: g.wcx + u * g.wrx * k, y: g.wcy + v * g.wry * k }
  }
  /** Throws a leaf from where it is to (tx, ty) on an arc at least `h` high. */
  const launch = (p: P, tx: number, ty: number, h: number) => {
    const g = G.current
    const up = Math.max(h, p.y - ty + g.lw)
    const vy = -Math.sqrt(2 * g.grav * up)
    const t = (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * g.grav * (ty - p.y)))) / g.grav
    p.vx = (tx - p.x) / Math.max(0.1, t)
    p.vy = vy
    p.vr = rand(-540, 540)
    p.vf = rand(6, 14)
    p.tx = tx
    p.ty = ty
    p.mode = 'air'
  }
  const tick = (fn: () => void, gap = 70) => {
    const now = performance.now()
    if (now - S.current.lastTick < gap) return
    S.current.lastTick = now
    fn()
  }
  const settle = (p: P) => {
    const s = S.current
    if (p.land === 'tray') {
      p.mode = 'tray'
      p.flip = 0
      if (p.hop) tick(ysfx.caught)
      p.hop = false
    } else if (p.land === 'wok') {
      p.mode = 'wok'
      p.vx = p.vy = 0
      if (p.out) s.out = Math.max(0, s.out - 1)
      p.out = false
      p.hop = false
      tick(ysfx.tss)
    } else {
      // On the ground: it lies there a moment, then hops back by itself.
      p.mode = 'wait'
      p.t = 0.7
      p.land = p.back
      p.h = G.current.fh * 0.14
      p.hop = true
      p.flip = 0
    }
  }

  const speak = (l: Line) => Promise.race([say(l), timers.wait(8000)])

  // ---- the toss ----
  const toss = (k: number) => {
    const s = S.current
    const g = G.current
    if (s.step !== 'toss' || s.flying) return
    touch()
    s.flying = true
    ysfx.whoosh()
    s.spread = Math.min(1, s.spread + 0.16 + 0.24 * k)
    for (const p of leaves.current) {
      if (p.mode !== 'tray') continue
      const [u, v] = disc()
      p.u = u
      p.v = v
      const home = { x: g.trayX + u * g.trx * s.spread, y: g.trayCy + v * g.try_ * (0.45 + 0.55 * s.spread) }
      launch(p, home.x, home.y, Math.max(g.fh * 0.07, g.fh * TOSS.height * k * rand(0.55, 1)))
    }
    s.trayV = -g.fh * 0.5 * k
  }
  const flickPower = () => {
    const s = S.current
    const g = G.current
    const now = performance.now()
    const recent = s.samples.filter((m) => now - m.t < 140)
    let speed = 0
    if (recent.length >= 2) {
      const a = recent[0]
      const b = recent[recent.length - 1]
      speed = (a.y - b.y) / Math.max(0.016, (b.t - a.t) / 1000)
    }
    return clamp(Math.max(speed / (g.fh * TOSS.flick), 0.2 + 0.3 * clamp(-s.trayDy / g.lift, 0, 1)), 0.25, 1)
  }
  const trayDrag = {
    onStart: () => {
      const s = S.current
      touch()
      s.dragging = true
      s.spent = false
      s.dx0 = s.trayDx
      s.samples = []
    },
    onMove: (i: DragInfo) => {
      const s = S.current
      const g = G.current
      touch()
      if (s.step === 'catch') {
        s.trayDx = clamp(s.dx0 + i.dx, g.trx * 1.2 - g.trayX, g.fw - g.trx * 1.2 - g.trayX)
        return
      }
      if (s.spent) return
      s.trayDy = clamp(i.dy, -g.lift, g.lift * 0.2)
      s.trayV = 0
      s.samples.push({ t: performance.now(), y: i.y })
      if (s.samples.length > 8) s.samples.shift()
      // A flick that reaches the top goes off by itself: she needn't let go at the right moment.
      if (s.step === 'toss' && i.dy <= -g.lift) {
        s.spent = true
        s.dragging = false
        toss(flickPower())
      }
    },
    onEnd: () => {
      const s = S.current
      const was = s.dragging
      s.dragging = false
      if (was && !s.spent && s.step === 'toss') toss(flickPower())
    },
    onTap: () => {
      const s = S.current
      touch()
      if (s.step === 'toss') return toss(0.25)
      if (S.current.hidden.basket && s.step === 'hide') return
      s.trayV = -G.current.fh * 0.35
      ysfx.land()
    },
    onCancel: () => void (S.current.dragging = false),
  }
  const sneeze = async (me: number) => {
    const s = S.current
    const g = G.current
    setStep('sneeze')
    setPrompt(null)
    void bao.current?.play('sneeze')
    void say(T.achoo)
    await timers.wait(950)
    if (!ok(me)) return
    ysfx.gust()
    s.spread = 1
    for (const p of leaves.current) {
      p.mode = 'drift'
      p.missed = false
      p.vy = -g.fh * rand(1.25, 2)
      p.vx = g.fw * rand(-0.42, 0.24)
      p.fall = g.fh * TOSS.drift * rand(0.75, 1.3)
      p.vr = rand(-200, 200)
      p.vf = rand(2, 5)
    }
    s.trayV = g.fh * 0.4
    setStep('catch')
    setPrompt(T.catch)
  }
  const spreadOut = async (me: number) => {
    setStep('intro')
    setPrompt(null)
    ysfx.land()
    burst(G.current.trayX / G.current.fw, 0.6)
    void popo.current?.play('nod')
    void bao.current?.play('cheer')
    await speak(T.spread)
    if (!ok(me)) return
    setProgress(3, TOTAL)
    void enterRoast(me, true)
  }

  // ---- the wok ----
  const enterRoast = async (me: number, fromToss: boolean) => {
    const s = S.current
    const g = G.current
    setPhase('roast')
    onSection?.('roast')
    setStep('intro')
    setPrompt(null)
    setFire(true)
    setFill(0.35)
    s.dist = 0
    s.flat = 0
    s.spread = 1
    paint(mix(FRESH, SOFT, 1))
    if (!fromToss) setProgress(3, TOTAL)
    leaves.current.forEach((p, i) => {
      const to = wokSpot()
      if (fromToss) {
        p.mode = 'wait'
        p.t = 0.5 + i * 0.05
        p.land = 'wok'
        p.tx = to.x
        p.ty = to.y
        p.h = g.fh * rand(0.16, 0.26)
        p.hop = false
      } else {
        p.mode = 'wok'
        p.x = to.x
        p.y = to.y
        p.vx = p.vy = 0
      }
      p.shown = true
    })
    setPopoAt('roast')
    if (fromToss) {
      tsfx.roll()
      void popo.current?.play('roll')
      await timers.wait(1900)
      if (!ok(me)) return
    }
    await speak(T.wok)
    if (!ok(me)) return
    setStep('swirl')
    setPrompt(T.swirl)
  }
  const hot = () => {
    const s = S.current
    s.hots++
    s.still = -4
    ysfx.flap()
    void popo.current?.play('flap')
    void say(T.hot)
  }
  const toPress = () => {
    setStep('press')
    S.current.pressT = 0
    setPrompt(T.press)
  }
  const pressed = async (me: number) => {
    setStep('intro')
    setPrompt(null)
    S.current.flat = 1
    paint(mix(DEEP, FLAT, 1))
    sounds.sparkle()
    burst(G.current.wcx / G.current.fw, G.current.wcy / G.current.fh)
    setFlatLeaf(true)
    void popo.current?.play('cheer')
    void bao.current?.play('cheer')
    await speak(T.flat)
    if (!ok(me)) return
    setProgress(4, TOTAL)
    await timers.wait(400)
    if (!ok(me)) return
    setFlatLeaf(false)
    void enterHide(me, true)
  }
  const fingerAt = (e: ReactPointerEvent) => {
    const r = field.current?.getBoundingClientRect()
    return { x: e.clientX - (r?.left ?? 0), y: e.clientY - (r?.top ?? 0) }
  }
  const wokDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = S.current
    if (e.pointerType === 'mouse' && e.button !== 0) return
    touch()
    if (s.step === 'hide') return hideThing('wok')
    if (s.step !== 'swirl' && s.step !== 'press') {
      if (wokEl.current) void animate(wokEl.current, { rotate: [0, -2, 1.5, 0] }, { duration: 0.4 })
      tick(ysfx.tss)
      return
    }
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const at = fingerAt(e)
    s.finger = { down: true, x: at.x, y: at.y, vx: 0, vy: 0, t: performance.now() }
    s.still = Math.min(s.still, 0)
    if (s.step === 'press' && performance.now() - s.pressAt > 1500) {
      s.pressAt = performance.now()
      ysfx.press()
    }
  }
  const wokMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = S.current
    const f = s.finger
    if (!f.down) return
    const at = fingerAt(e)
    const now = performance.now()
    const dt = Math.max(0.004, (now - f.t) / 1000)
    const dx = at.x - f.x
    const dy = at.y - f.y
    const k = Math.min(1, dt * 18)
    f.vx += (dx / dt - f.vx) * k
    f.vy += (dy / dt - f.vy) * k
    f.x = at.x
    f.y = at.y
    f.t = now
    if (s.step !== 'swirl') return
    const d = Math.hypot(dx, dy)
    if (d > 0.5) touch()
    s.dist += d
    ysfx.sizzle(Math.hypot(f.vx, f.vy) / (G.current.wokW * 3))
  }
  const wokUp = () => {
    S.current.finger.down = false
  }

  // ---- the hiding ----
  const enterHide = async (me: number, fromRoast: boolean) => {
    const s = S.current
    setPhase('hide')
    onSection?.('hide')
    setStep('intro')
    setPrompt(null)
    setFire(false)
    if (!fromRoast) {
      setProgress(4, TOTAL)
      setFill(0.35)
      setPopoAt('roast')
      s.flat = 1
      paint(mix(DEEP, FLAT, 1))
      for (const p of leaves.current) {
        const to = wokSpot(0.6)
        p.mode = 'wok'
        p.shown = true
        p.x = to.x
        p.y = to.y
      }
    }
    void popo.current?.play('hop')
    await speak(T.coming)
    if (!ok(me)) return
    void bao.current?.play('hop')
    await speak(T.hide)
    if (!ok(me)) return
    setStep('hide')
    setPrompt(T.hideAll)
  }
  const wobble = (el: Element | null) => {
    ysfx.wobble()
    if (el) void animate(el, { rotate: [0, -6, 5, -3, 0] }, { duration: 0.6 })
  }
  const hideThing = (what: Thing) => {
    const s = S.current
    touch()
    if (s.hidden[what]) return wobble(what === 'basket' ? clothEl.current : what === 'wok' ? popoInner.current : bushEl.current)
    if (s.step !== 'hide') return
    s.hidden[what] = true
    setHid({ ...s.hidden })
    if (what === 'basket') ysfx.cloth()
    else if (what === 'wok') {
      ysfx.curl()
      setPopoAt('wok')
    } else {
      ysfx.dive()
      const g = G.current
      if (baoBox.current) void animate(baoBox.current, { y: [0, -g.who * 0.75, -g.who * 0.03], rotate: [0, 110, 180] }, { duration: 0.75, times: [0, 0.5, 1], ease: 'easeInOut' })
      timers.later(() => setBaoBehind(true), 380)
      timers.later(() => bushEl.current && void animate(bushEl.current, { scaleX: [1, 1.12, 0.96, 1], scaleY: [1, 0.9, 1.05, 1] }, { duration: 0.5 }), 640)
    }
    if (s.hidden.basket && s.hidden.wok && s.hidden.bao) void visit(run.current)
  }
  const walkTo = async (x: number, secs: number) => {
    const el = naiEl.current
    S.current.walking = true
    setNai('walk')
    if (el) void animate(el, { x }, { duration: secs, ease: 'linear' })
    await timers.wait(secs * 1000)
    S.current.walking = false
    setNai('stand')
  }
  const visit = async (me: number) => {
    const g = G.current
    setStep('visit')
    setPrompt(null)
    await timers.wait(900)
    if (!ok(me)) return
    await walkTo(Math.min(g.fw * 0.94, g.wcx + g.wokW * 0.6), 2.2)
    if (!ok(me)) return
    timers.later(() => wobble(popoInner.current), 1100)
    await speak(T.rock)
    if (!ok(me)) return
    await walkTo(g.baoX + bushW * 0.72, 1.3)
    if (!ok(me)) return
    timers.later(() => wobble(bushEl.current), 1300)
    await speak(T.bush)
    if (!ok(me)) return
    await walkTo(tableX + tableW * 0.16, 2.6)
    if (!ok(me)) return
    ysfx.sit()
    setNai('sat')
    await timers.wait(700)
    if (!ok(me)) return
    wobble(bushEl.current)
    await speak(T.phew)
    if (!ok(me)) return
    await timers.wait(500)
    if (!ok(me)) return
    setStep('done')
    onDone()
  }

  // ---- start, and start again from a link ----
  const ok = (me: number) => alive() && me === run.current
  const enterToss = async (me: number) => {
    const s = S.current
    const g = G.current
    setPhase('toss')
    onSection?.('toss')
    setProgress(2, TOTAL)
    setStep('intro')
    s.tosses = 0
    s.spread = 0.3
    paint(mix(FRESH, SOFT, 0))
    const mouth = { x: g.trayX - g.trx * 0.35, y: g.trayTop - g.basketW * 0.2 }
    leaves.current.forEach((p, i) => {
      p.mode = 'wait'
      p.shown = false
      p.x = mouth.x + rand(-1, 1) * g.basketW * 0.2
      p.y = mouth.y
      p.t = 1.15 + i * 0.045
      p.land = 'tray'
      p.h = g.fh * 0.03
      p.hop = false
    })
    // Po Po's basket lifts, tips over the tray and pours.
    if (basketEl.current) void animate(basketEl.current, { x: [0, mouth.x - g.basketX - g.basketW * 0.3, mouth.x - g.basketX - g.basketW * 0.3, 0], y: [0, mouth.y - g.F + g.basketW * 0.3, mouth.y - g.F + g.basketW * 0.3, 0], rotate: [0, 115, 115, 0] }, { duration: 3.2, times: [0, 0.3, 0.75, 1], ease: 'easeInOut' })
    timers.later(() => ok(me) && (ysfx.tip(), setFill(0.35)), 1150)
    void popo.current?.play('pick')
    await Promise.all([speak(T.nap), timers.wait(3200)])
    if (!ok(me)) return
    setStep('toss')
    setPrompt(T.toss)
  }
  useEffect(() => {
    if (!ready) return
    const me = ++run.current
    const first = start ?? 'toss'
    if (first === 'toss') void enterToss(me)
    else if (first === 'roast') void enterRoast(me, false)
    else void enterHide(me, false)
    return () => void run.current++
    // The round starts once, when the stage has a size.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])
  useEffect(() => ysfx.bed(), [])
  useEffect(() => (fire ? ysfx.fire() : undefined), [fire])
  useEffect(() => {
    const line: Partial<Record<Step, Line>> = { toss: T.toss, catch: T.catch, swirl: T.swirl, press: T.press, hide: T.hideAll }
    const id = timers.every(() => {
      const s = S.current
      const l = line[s.step]
      if (!l || s.finger.down || s.dragging || Date.now() - idleAt.current < 9000) return
      idleAt.current = Date.now() + 14000
      if (spendHint(l)) void say(l, { interrupt: false })
      if (s.step === 'toss' || s.step === 'catch') s.trayV = -G.current.fh * 0.4
      else if (s.step !== 'hide' && wokEl.current) void animate(wokEl.current, { rotate: [0, -2, 1.5, 0] }, { duration: 0.4 })
    }, 1000)
    return () => clearInterval(id)
  }, [timers])

  // ---- every frame ----
  useGameLoop((dt, time) => {
    const s = S.current
    const g = G.current
    const all = leaves.current
    // The tray springs back to rest when she lets go.
    if (!s.dragging) {
      s.trayV += (-140 * s.trayDy - 13 * s.trayV) * dt
      s.trayDy += s.trayV * dt
      if (s.step !== 'catch') s.trayDx += (0 - s.trayDx) * Math.min(1, dt * 5)
    }
    if (trayEl.current) trayEl.current.style.transform = `translate3d(${s.trayDx.toFixed(1)}px, ${s.trayDy.toFixed(1)}px, 0)`
    const tcx = g.trayX + s.trayDx
    const tcy = g.trayCy + s.trayDy
    const f = s.finger
    const fspeed = f.down ? Math.hypot(f.vx, f.vy) : 0
    if (f.down && performance.now() - f.t > 80) f.vx = f.vy = 0

    let onTray = 0
    let airborne = 0
    for (const p of all) {
      let sx = 1
      let sy = 1
      if (p.mode === 'wait') {
        p.t -= dt
        if (p.t <= 0) {
          p.shown = true
          if (p.hop) ysfx.hop()
          if (p.land === 'tray') {
            const r = restAt(p)
            launch(p, r.x, r.y, p.h)
          } else if (p.land === 'wok') {
            if (p.hop) {
              const to = wokSpot()
              p.tx = to.x
              p.ty = to.y
            }
            launch(p, p.tx, p.ty, p.h)
          }
        }
        airborne++
      } else if (p.mode === 'tray') {
        const r = restAt(p)
        p.x = r.x
        p.y = r.y
        onTray++
      } else if (p.mode === 'air') {
        p.vy += g.grav * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.rot += p.vr * dt
        p.flip += p.vf * dt
        sy = Math.cos(p.flip)
        const ty = p.land === 'tray' ? restAt(p).y : p.ty
        if (p.vy > 0 && p.y >= ty) settle(p)
        airborne++
      } else if (p.mode === 'drift') {
        p.vy += (p.fall - p.vy) * 3 * dt
        p.vx *= Math.exp(-1.8 * dt)
        p.x = clamp(p.x + (p.vx + Math.sin(time * 2.2 + p.sway) * g.fw * 0.035) * dt, g.lw, g.fw - g.lw)
        p.y += p.vy * dt
        if (p.y < g.fh * 0.05) p.vy = Math.abs(p.vy) * 0.3
        p.rot += (p.vr + Math.sin(time * 3 + p.sway) * 120) * dt
        p.flip += p.vf * dt
        sy = Math.cos(p.flip)
        if (p.vy > 0) {
          const onBao = Math.abs(p.x - g.baoX) < g.who * 0.28 && p.y >= g.B - g.who * 0.93
          if (!p.missed && p.y >= tcy - g.try_ * 0.5 && Math.abs(p.x - tcx) <= g.trx * 1.12) {
            // Caught: it lies where it landed.
            p.u = clamp((p.x - tcx) / g.trx, -0.92, 0.92)
            p.v = rand(-1, 1) * Math.sqrt(1 - p.u * p.u) * 0.9
            p.mode = 'tray'
            p.flip = 0
            s.trayV += g.fh * 0.05
            tick(ysfx.caught, 90)
          } else if (onBao || p.y >= g.F - g.lw * 0.4) {
            p.land = 'ground'
            p.back = 'tray'
            settle(p)
            if (onBao) p.t = 1.1
          } else if (p.y > tcy + g.try_) p.missed = true
        }
        airborne++
      } else {
        // In the wok: the bowl slides leaves gently back to the middle; her finger carries the near ones along.
        const pull = s.step === 'press' ? 2 + s.flat * 6 : 1.2
        p.vx -= (p.x - g.wcx) * pull * dt
        p.vy -= (p.y - g.wcy) * pull * dt
        if (f.down && s.step === 'swirl') {
          const dx = p.x - f.x
          const dy = ((p.y - f.y) * g.wrx) / g.wry
          const d = Math.hypot(dx, dy)
          const R = g.wokW * ROAST.reach
          if (d < R) {
            const w = 1 - d / R
            const k = Math.min(1, w * 16 * dt)
            p.vx += (f.vx * ROAST.carry - p.vx) * k
            p.vy += (f.vy * ROAST.carry - p.vy) * k
            if (d > 1) {
              p.vx += (dx / d) * g.wokW * 1.4 * w * dt
              p.vy += (dy / d) * g.wokW * 0.5 * w * dt
            }
            // A wild swirl flings a few out of the wok; they hop back.
            if (fspeed > ROAST.fling * g.wokW && w > 0.35 && s.out < 5 && Math.random() < dt * 7) {
              const side = f.vx < 0 ? -1 : 1
              p.out = true
              s.out++
              p.land = 'ground'
              p.back = 'wok'
              launch(p, clamp(g.wcx + side * g.wokW * rand(0.6, 0.8), g.lw, g.fw - g.lw), g.F - g.lw * 0.4, g.fh * rand(0.14, 0.24))
              tick(ysfx.whoosh, 300)
            }
          }
        }
        if (p.mode === 'wok') {
          const fr = Math.exp(-3.5 * dt)
          p.vx *= fr
          p.vy *= fr
          p.x += p.vx * dt
          p.y += p.vy * dt
          const ex = (p.x - g.wcx) / g.wrx
          const ey = (p.y - g.wcy) / g.wry
          const e = ex * ex + ey * ey
          if (e > 1) {
            const k = 1 / Math.sqrt(e)
            p.x = g.wcx + ex * k * g.wrx
            p.y = g.wcy + ey * k * g.wry
            p.vx *= -0.3
            p.vy *= -0.3
          }
          const sp = Math.hypot(p.vx, p.vy)
          p.rot += p.vr * Math.min(1.5, sp / (g.wokW * 0.6)) * dt
          p.flip += (sp / g.lw) * 1.1 * dt
          sy = 0.55 + 0.45 * Math.abs(Math.cos(p.flip))
          sy += (0.42 - sy) * s.flat
          sx = 1 + 0.22 * s.flat
        }
      }
      const el = p.el
      if (el) {
        if (Math.abs(sy) < 0.18) sy = sy < 0 ? -0.18 : 0.18
        el.style.opacity = p.shown ? '1' : '0'
        el.style.transform = `translate3d(${(p.x - g.lw / 2).toFixed(1)}px, ${(p.y - g.lh / 2).toFixed(1)}px, 0) rotate(${p.rot.toFixed(0)}deg) scale(${sx.toFixed(2)}, ${sy.toFixed(2)})`
      }
    }
    // Leaves in the wok don't pile on one spot.
    if (s.step === 'swirl' || s.step === 'press') {
      const near = g.lw * 0.62
      for (let i = 0; i < all.length; i++) {
        const a = all[i]
        if (a.mode !== 'wok') continue
        for (let j = i + 1; j < all.length; j++) {
          const b = all[j]
          if (b.mode !== 'wok') continue
          const dx = b.x - a.x
          const dy = (b.y - a.y) * 2
          const d = Math.hypot(dx, dy)
          if (d >= near) continue
          const push = (1 - d / near) * g.wokW * 2.2 * dt * (1 - s.flat * 0.7)
          const nx = d > 0.01 ? dx / d : Math.cos(i + j)
          const ny = d > 0.01 ? dy / d : Math.sin(i + j)
          a.vx -= nx * push
          a.vy -= ny * push * 0.5
          b.vx += nx * push
          b.vy += ny * push * 0.5
        }
      }
    }

    // What the round is waiting for.
    if (s.step === 'toss') {
      paint(mix(FRESH, SOFT, (s.spread - 0.3) / 0.6))
      if (s.flying && airborne === 0) {
        s.flying = false
        s.tosses++
        ysfx.land()
        if (field.current) field.current.dataset.yardTosses = String(s.tosses)
        if (s.tosses >= TOSS.tosses) void sneeze(run.current)
      }
    } else if (s.step === 'catch') {
      if (onTray === all.length) void spreadOut(run.current)
    } else if (s.step === 'swirl') {
      const k = clamp(s.dist / (ROAST.swirl * g.wokW), 0, 1)
      paint(mix(SOFT, DEEP, k))
      if (steamEl.current) steamEl.current.style.opacity = (0.2 + 0.8 * k).toFixed(2)
      if (field.current) field.current.dataset.yardRoast = k.toFixed(2)
      if (k >= 0.5 && !s.smelled) {
        s.smelled = true
        void bao.current?.play('nod')
        void say(T.smell, { interrupt: false })
      }
      // A finger that rests gets a "Hot hot hot!" (twice at most): nothing is lost.
      if (f.down && fspeed < g.wokW * 0.08) s.still += dt
      else if (s.still > 0) s.still = 0
      else s.still = Math.min(0, s.still + dt)
      if (s.still > ROAST.rest && s.hots < 2) hot()
      if (k >= 1) toPress()
    } else if (s.step === 'press') {
      s.pressT = clamp(s.pressT + (f.down ? dt : -dt * 0.4), 0, ROAST.press)
      const k = s.pressT / ROAST.press
      s.flat = k
      paint(mix(DEEP, FLAT, k))
      if (ringEl.current) ringEl.current.style.strokeDashoffset = String(289 * (1 - k))
      if (f.down) ysfx.sizzle(0.2)
      if (k >= 1) {
        f.down = false
        void pressed(run.current)
      }
    }
    if (s.walking) ysfx.steps()
  }, ready)

  const glow = step === 'hide'
  const popoPos = POPO[popoAt]
  const ringD = Math.max(target, wokW * 0.3)
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#F3E3C0' }}>
      <style>{CSS}</style>
      <div ref={field} data-yard-phase={phase} data-yard-step={step} data-yard-hidden={Object.values(hid).filter(Boolean).length} style={{ position: 'absolute', inset: 0, containerType: 'size', userSelect: 'none', WebkitUserSelect: 'none' }}>
        <YardScene />
        {ready && (
          <>
            {/* The tea table at the back, where Nai Nai sits down in the end. */}
            <motion.button aria-label="The tea table" data-poke="table" whileTap={{ scaleY: 0.92, scaleX: 1.05 }} onClick={() => (touch(), sounds.pop())} style={{ ...BARE, position: 'absolute', left: tableX - tableW / 2, top: tableFoot - tableW * (190 / 300), width: tableW, zIndex: 2, transformOrigin: '50% 100%' }}>
              <TeaTable style={{ width: '100%' }} />
            </motion.button>

            {/* The tea bush Bao Bao stands in front of, and dives into. */}
            <div ref={bushEl} data-poke="bush" onClick={() => (hid.bao || step === 'hide' ? hideThing('bao') : (touch(), tsfx.rustle(), wobble(bushEl.current)))} style={{ position: 'absolute', left: baoX - bushW / 2, top: B - bushH * 0.96, width: bushW, height: bushH, zIndex: 2, transformOrigin: '50% 100%', willChange: 'transform', cursor: 'pointer' }}>
              <Bush style={{ width: '100%', height: '100%' }} />
            </div>
            <div ref={baoBox} data-hide="bao" style={{ position: 'absolute', left: baoX - (who * 400) / 480 / 2, top: B - who, height: who, zIndex: baoBehind ? 1 : 3, willChange: 'transform' }}>
              <div style={{ height: '100%', animation: hid.bao ? 'yard-feet 0.5s ease-in-out infinite alternate' : undefined, willChange: 'transform' }}>
                <BaoBao ref={bao} height={`${who}px`} flip onTap={() => (S.current.step === 'hide' || hid.bao ? hideThing('bao') : (touch(), tsfx.boing(), void bao.current?.play('wiggle')))} />
              </div>
            </div>

            {/* Nai Nai, walking in from the gate. */}
            <div ref={naiEl} data-nainai={nai} style={{ position: 'absolute', left: -(who * 0.9 * 400) / 480 / 2, top: B - who * 0.9 - fh * 0.01, height: who * 0.9, zIndex: nai === 'sat' ? 1 : 3, transform: `translateX(${fw + who}px)`, visibility: nai === 'away' ? 'hidden' : undefined, willChange: 'transform', pointerEvents: 'none' }}>
              <div style={{ height: '100%', transformOrigin: '50% 100%', animation: nai === 'walk' ? 'yard-walk 0.32s ease-in-out infinite alternate' : undefined, willChange: 'transform' }}>
                {/* Sitting down behind the table, her sun hat pulled over her eyes: how the party finds her. */}
                <motion.div initial={false} animate={{ y: nai === 'sat' ? [0, -who * 0.16, -who * 0.07] : 0 }} transition={{ duration: 0.45, ease: 'easeOut' }} style={{ height: '100%', position: 'relative', willChange: 'transform' }}>
                  <NaiNai ref={naiPuppet} height={`${who * 0.9}px`} />
                  <motion.div aria-hidden initial={false} animate={nai === 'sat' ? { y: 0, rotate: -5, opacity: 1 } : { y: -who * 0.5, rotate: 12, opacity: 0 }} transition={{ duration: 0.45, ease: 'easeOut', delay: nai === 'sat' ? 0.25 : 0 }} style={{ position: 'absolute', left: '50%', top: '10%', width: '82%', marginLeft: '-41%', pointerEvents: 'none', willChange: 'transform' }}>
                    <SunHat style={{ width: '100%' }} />
                  </motion.div>
                </motion.div>
              </div>
            </div>

            {/* The tray on its trestle. */}
            <div style={{ position: 'absolute', left: trayX - trayW * 0.34, top: trayTop + trayH * 0.6, width: trayW * 0.68, height: F - (trayTop + trayH * 0.6), zIndex: 4, pointerEvents: 'none' }}>
              <Trestle style={{ width: '100%', height: '100%' }} />
            </div>
            <TrayView innerRef={trayEl} style={{ position: 'absolute', left: trayX - trayW / 2, top: trayTop, width: trayW, height: trayH, zIndex: 6, willChange: 'transform', cursor: 'grab' }} drag={trayDrag} />

            {/* Po Po's basket, and the cloth that hides it. */}
            <div ref={basketEl} style={{ position: 'absolute', left: basketX - basketW / 2, top: F - basketW * 0.9, width: basketW, zIndex: 7, willChange: 'transform' }}>
              <motion.button aria-label="The tea basket" data-hide="basket" whileTap={{ scale: 0.94 }} onClick={() => (S.current.step === 'hide' || hid.basket ? hideThing('basket') : (touch(), sounds.pop()))} style={{ ...BARE, width: '100%', position: 'relative' }}>
                <Basket fill={fill} style={{ width: '100%' }} />
                {hid.basket && (
                  <motion.div ref={clothEl} initial={{ y: -fh * 0.3, opacity: 0, rotate: -12 }} animate={{ y: 0, opacity: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 16 }} style={{ position: 'absolute', left: '-8%', top: '-12%', width: '116%', transformOrigin: '50% 20%', willChange: 'transform' }}>
                    <Cloth style={{ width: '100%' }} />
                  </motion.div>
                )}
                <div style={{ position: 'absolute', inset: `min(0px, ${(basketW - target) / 2}px)` }} />
              </motion.button>
            </div>

            {/* The wok on its stove, the fire under it and the steam over it. */}
            <div ref={wokEl} style={{ position: 'absolute', left: wokX - wokW / 2, top: wokTop, width: wokW, height: wokH, zIndex: 5, transformOrigin: '50% 100%', willChange: 'transform' }}>
              <Wok style={{ width: '100%', height: '100%' }} />
              {[0.41, 0.5, 0.59].map((x, i) => (
                <motion.div key={i} animate={{ scaleY: [1, 1.3, 0.85, 1.15, 1], scaleX: [1, 0.9, 1.08, 0.95, 1] }} transition={{ duration: 0.7 + i * 0.13, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'absolute', left: `${x * 100}%`, top: `${(316 / WOK.h) * 100}%`, width: '11%', translate: '-50% -100%', transformOrigin: '50% 100%', willChange: 'transform', pointerEvents: 'none' }}>
                  <Flame style={{ width: '100%' }} />
                </motion.div>
              ))}
              <div data-wok data-hide="wok" role="button" aria-label="The wok" onPointerDown={wokDown} onPointerMove={wokMove} onPointerUp={wokUp} onPointerCancel={wokUp} style={{ position: 'absolute', left: '-2%', right: '-2%', top: '-6%', height: `${(190 / WOK.h) * 100}%`, borderRadius: '50%', touchAction: 'none', cursor: 'pointer' }} />
            </div>
            <div ref={steamEl} style={{ position: 'absolute', left: wokX - wokW * 0.3, top: wokTop - wokW * 0.2, width: wokW * 0.6, height: wokW * 0.4, zIndex: 9, opacity: 0.2, display: phase === 'roast' ? undefined : 'none', pointerEvents: 'none' }}>
              {[0.15, 0.45, 0.72].map((x, i) => (
                <motion.div key={i} animate={{ y: ['60%', '-70%'], x: ['0%', i % 2 ? '18%' : '-18%'], opacity: [0, 0.75, 0], scale: [0.6, 1.5] }} transition={{ duration: 2.4, delay: i * 0.8, repeat: Infinity, ease: 'easeOut' }} style={{ position: 'absolute', left: `${x * 100}%`, top: '30%', width: '26%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,255,255,0.95), rgba(255,255,255,0))', willChange: 'transform, opacity' }} />
              ))}
            </div>

            {/* Po Po: by the tray, by the wok, then curled up on it. */}
            <motion.div initial={false} animate={{ x: popoPos.x - (popoH * 400) / 480 / 2, y: popoPos.y - popoH }} transition={{ duration: popoAt === 'wok' ? 0.55 : 1.9, ease: 'easeInOut' }} style={{ position: 'absolute', left: 0, top: 0, height: popoH, zIndex: popoAt === 'wok' ? 9 : landscape ? 7 : 3, willChange: 'transform' }}>
              <div ref={popoInner} style={{ height: '100%', transformOrigin: '50% 80%', willChange: 'transform' }}>
                <PoPo ref={popo} height={`${popoH}px`} ball={popoAt === 'wok'} onTap={() => (S.current.step === 'hide' || hid.wok ? hideThing('wok') : (touch(), tsfx.roll(), void popo.current?.play('roll')))} />
              </div>
            </motion.div>

            {/* The leaves: one game loop moves them all. */}
            <div ref={leafLayer} style={{ position: 'absolute', inset: 0, zIndex: 8, pointerEvents: 'none', color: mix(FRESH, SOFT, 0) }}>
              {leaves.current.map((p, i) => (
                <div key={i} ref={(el) => void (p.el = el)} style={{ position: 'absolute', left: 0, top: 0, width: lw, height: lh, opacity: 0, willChange: 'transform' }}>
                  <Leaf style={{ width: '100%', height: '100%' }} />
                </div>
              ))}
            </div>

            {/* Press and hold: the ring fills while the leaves squish flat. */}
            {step === 'press' && (
              <svg viewBox="-50 -50 100 100" aria-hidden style={{ position: 'absolute', left: wokX - ringD / 2, top: G.current.wcy - ringD / 2, width: ringD, height: ringD, zIndex: 10, pointerEvents: 'none', animation: 'yard-glow 0.7s ease-in-out infinite alternate', willChange: 'transform, opacity' }}>
                <circle r="46" fill="rgba(255,255,255,0.25)" stroke="#fff" strokeWidth="6" opacity="0.8" />
                <circle ref={ringEl} r="46" fill="none" stroke="#FF8FB8" strokeWidth="8" strokeLinecap="round" strokeDasharray="289" strokeDashoffset="289" transform="rotate(-90)" />
              </svg>
            )}
            {flatLeaf && (
              <motion.div initial={{ scale: 0.2, y: 0, opacity: 0 }} animate={{ scale: 1, y: -wokW * 0.42, opacity: 1, rotate: [-20, 8, -4] }} transition={{ type: 'spring', stiffness: 160, damping: 12 }} style={{ position: 'absolute', left: wokX - wokW * 0.22, top: G.current.wcy - wokW * 0.1, width: wokW * 0.44, zIndex: 10, color: mix(DEEP, FLAT, 1), pointerEvents: 'none', willChange: 'transform' }}>
                <Leaf style={{ width: '100%' }} />
              </motion.div>
            )}

            {/* The three things to hide glow until they are hidden. */}
            {glow && !hid.basket && <Glow x={basketX} y={F - basketW * 0.45} w={basketW * 1.35} h={basketW * 1.25} />}
            {glow && !hid.wok && <Glow x={wokX} y={G.current.wcy} w={wokW * 1.04} h={wokW * 0.42} />}
            {glow && !hid.bao && <Glow x={baoX} y={B - who * 0.5} w={who * 0.95} h={who * 1.08} />}
          </>
        )}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 'var(--top-clear)', display: 'flex', justifyContent: 'center', pointerEvents: 'none', zIndex: 12, padding: '0 12px' }}>
          <div style={{ pointerEvents: 'auto' }}>{prompt && <PromptBubble text={prompt} />}</div>
        </div>
      </div>
    </div>
  )
}

/** A soft pulsing ring round something she can hide. */
function Glow({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: '50%', border: '5px solid #FFF6B8', boxShadow: '0 0 18px 7px rgba(255,236,140,0.85), inset 0 0 16px rgba(255,244,170,0.7)', animation: 'yard-glow 0.8s ease-in-out infinite alternate', willChange: 'transform, opacity', pointerEvents: 'none', zIndex: 10 }} />
}

/** The bamboo tray: her finger lifts it, flicks it and slides it. Its own component so the drag binds when it mounts. */
function TrayView({ innerRef, style, drag }: { innerRef: RefObject<HTMLDivElement | null>; style: CSSProperties; drag: Parameters<typeof usePointerDrag>[1] }) {
  usePointerDrag(innerRef, drag)
  return (
    <div ref={innerRef} role="button" aria-label="The bamboo tray" data-tray style={style}>
      <Tray style={{ width: '100%', height: '100%' }} />
    </div>
  )
}

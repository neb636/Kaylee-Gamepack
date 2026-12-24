// Chongqing at night, drawn by hand (no generated pictures, docs/art.md): a mountain city where two rivers meet. Seen
// from the side, looking up the river: a hillside platform on the left with the cable-car station, the river down in
// the valley, the far city stacked up its hills with every window lit, a bridge, a moon. On the right bank, over the
// water, Nai Nai's stilt house (a diaojiaolou: dark timber on a deck on stilts, tiled eaves that curl up a little,
// red lanterns, a round-topped red door). The real Yangtze River Cableway's little cabin hangs on its cable between
// the two stations.
//
// One camera: straight on, everything standing on its ground line. Scenery is flat with no outline (a base, a shade
// and a light tone, lit from the top left); the cable car and the door, which she taps, carry China's brown ink line.
// Layers pan at different speeds as the ride moves (`ride`, 0 = the left bank, 1 = the right bank), each its own
// transformed box driven by a motion value, so nothing redraws while it moves. Lots of it answers a tap; none of it
// is an answer to anything.
import { motion, useAnimationControls, useMotionValue, type MotionValue, type TargetAndTransition } from 'motion/react'
import { memo, useEffect, useId, useMemo, useRef, type CSSProperties, type ReactNode } from 'react'
import { lerp, say, sounds, useElementSize } from '../../../../../sdk'
import { Poke } from '../../../../kit/Poke'
import { tapMin } from '../../../../kit/tapMin'
import { L } from '../../lines'
import { INK } from '../../puppets/ink'
import { isfx } from '../ice/sfx'
import { hsfx } from './sfx'

const f = (v: number) => v.toFixed(1)
const rnd = (i: number, n: number) => {
  const v = Math.sin((i + 1) * 12.9898 * n) * 43758.5453
  return v - Math.floor(v)
}

// The night's colors: flat bands, deep blue at the top to lavender at the horizon.
const SKY = ['#2C2770', '#352F7E', '#3F378A', '#4B3F8F', '#5E4FA6', '#7563BE', '#8E7BD6', '#AE9BE4', '#C9B3F0']
const LIT = '#FFE08A'
const LIT_PALE = '#FFF3C8'
const RED = '#E8504F'
const PINK = '#FF8FB8'
const JADE = '#7CCBA2'
const GOLD = '#FFC83D'
// The near hillsides.
const HILL = '#4B3F8F'
const HILL_SHADE = '#3B3278'
const DECK = '#8E7BD6'
const DECK_LIP = '#5B4C9E'
// Timber.
const WOOD = '#7A4E5E'
const WOOD_SHADE = '#613C4E'
const WOOD_LIGHT = '#956478'
const BEAM = '#4A2E40'

/** How fast each layer pans, as a share of the near layer's pan. */
const SPEED = { sky: 0.06, far2: 0.16, far: 0.32, mid: 0.62 }

/** Where everything is, in px of the scene's box. The scene is a world wider than the screen: the left bank, the river,
 *  the right bank; `P` is how far the near layer pans from the left bank to the right. `s` is the scene's size unit
 *  (the height on a wide screen, a bit less than the width on a tall one). */
export function cityLayout(W: number, H: number) {
  // A tall phone: the scene grows to the screen's width and stands higher, with more river, cliff and stilts below it
  // and the far city rising up into the sky, so it isn't a strip along the bottom of an empty sky.
  const tall = H > W * 1.25
  const s = Math.min(H, W * (tall ? 1 : 0.9))
  const gy = H - (tall ? Math.max(H * 0.34, s * 0.2) : Math.max(Math.min(H * 0.26, s * 0.36), s * 0.2)) // the platforms' top, where everyone stands
  const BL = Math.max(0.84 * s, 0.45 * W) // the left bank's width
  const BR = Math.max(0.92 * s, 0.45 * W) // the right bank's width
  const R = Math.max(0.9 * W, s) // the river between them
  const world = BL + R + BR
  const XR = world - BR // where the right bank starts
  const P = world - W
  const yF = gy + 0.1 * s // the far shore
  const fh = Math.max(0.4 * s, (yF - 120) * (tall ? 0.62 : 0.5)) // how high the far hills rise
  // The cable, wheel to wheel, sagging a little in the middle.
  const xa = BL - 0.04 * s
  const xb = XR + 0.04 * s
  const sag = 0.05 * s
  const cw = 0.22 * s // the cabin, 200x260 units, hanging from its grip at (100, 6)
  const ch = cw * 1.3
  const gripY = (6 / 260) * ch
  const x0 = xa + 0.13 * s // where the cabin waits on the left, just off the cliff
  const x1 = xb - 0.115 * s // and where it docks on the right
  const bump = (x: number) => {
    const u = (x - xa) / (xb - xa)
    return sag * 4 * u * (1 - u)
  }
  // The cabin's floor is level with the platform where it waits.
  const yA = gy - (236 / 260) * ch + gripY - bump(x0) + 0.004 * s
  const cable = (x: number) => yA + bump(x)
  const back = (x: number) => yA - 0.035 * s + bump(x) * 0.9
  const hw = 0.54 * s // Nai Nai's house, a 300x300 drawing standing on the deck
  const hx = XR + 0.34 * s
  const door = { x: hx + (168 / 300) * hw, y: gy - (84 / 300) * hw, w: (60 / 300) * hw, h: (84 / 300) * hw }
  const cabinMid = (gx: number) => ({ x: gx, y: cable(gx) - gripY + ch * 0.6 })
  return {
    W, H, s, gy, BL, BR, R, world, XR, P, yF, fh, xa, xb, sag, yA, cw, ch, gripY, x0, x1, cable, back, hw, hx, door,
    /** Where the friends stand: on the left platform, then on the right bank after the ride. */
    spots: {
      sparkleL: BL - 0.66 * s,
      hongL: BL - 0.4 * s,
      sparkleR: XR + 0.03 * s,
      hongR: XR + 0.26 * s,
      naiX: door.x + door.w / 2,
    },
    /** The middle of the cabin when it waits on the left and when it has docked on the right. */
    carIn: cabinMid(x0),
    carOut: cabinMid(x1),
  }
}
export type CityLayout = ReturnType<typeof cityLayout>

const TWINKLE: TargetAndTransition = { scale: [1, 1.16, 0.95, 1], rotate: [0, -6, 4, 0], transition: { duration: 0.6 } }
const SWING: TargetAndTransition = { rotate: [0, 16, -11, 6, -3, 0], transition: { duration: 1.3, ease: 'easeOut' } }
const TOOT: TargetAndTransition = { y: [0, -8, 0, -4, 0], rotate: [0, -3, 2, 0], transition: { duration: 0.6 } }
const BLINK: TargetAndTransition = { opacity: [1, 0.25, 1, 0.4, 1], transition: { duration: 0.9 } }
const CAT_HOP: TargetAndTransition = { y: ['0%', '-55%', '0%', '-12%', '0%'], scaleY: [1, 1.08, 0.9, 1, 1], transition: { duration: 0.7 } }
const SWAY: TargetAndTransition = { rotate: [0, -5, 3.5, -1.5, 0], transition: { duration: 1.2, ease: 'easeOut' } }

// ---------------------------------------------------------------- the sky

function Moon() {
  return (
    <svg viewBox="-65 -65 130 130" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
      <circle r="64" fill="#FFF6D6" opacity="0.18" />
      <circle r="54" fill="#FFF6D6" opacity="0.22" />
      <circle r="44" fill="#FFF0C0" />
      <circle cx="-5" cy="-5" r="37" fill="#FFF8DC" />
      <circle cx="14" cy="10" r="8" fill="#F4E2A6" opacity="0.7" />
      <circle cx="-14" cy="17" r="5" fill="#F4E2A6" opacity="0.7" />
      <circle cx="4" cy="-20" r="4" fill="#F4E2A6" opacity="0.6" />
    </svg>
  )
}

/** The stars, a layer that barely moves. A few of them twinkle (their own little layers). */
const Stars = memo(function Stars({ w, top, bottom, s }: { w: number; top: number; bottom: number; s: number }) {
  const dots = Array.from({ length: Math.round(w / 26) }, (_, i) => ({ x: rnd(i, 1.7) * w, y: top + rnd(i, 2.9) * (bottom - top), r: s * (0.0025 + rnd(i, 4.3) * 0.004) }))
  return (
    <svg width={w} height={bottom} viewBox={`0 0 ${f(w)} ${f(bottom)}`} aria-hidden style={{ position: 'absolute', left: 0, top: 0, display: 'block', overflow: 'visible' }}>
      {dots.map((d, i) => (
        <circle key={i} cx={f(d.x)} cy={f(d.y)} r={f(d.r)} fill={LIT_PALE} opacity={0.45 + (i % 3) * 0.2} />
      ))}
    </svg>
  )
})

function Sparkle4({ size }: { size: number }) {
  return (
    <svg viewBox="-10 -10 20 20" width={size} height={size} aria-hidden style={{ display: 'block' }}>
      <path d="M0 -10 Q1.6 -1.6 10 0 Q1.6 1.6 0 10 Q-1.6 1.6 -10 0 Q-1.6 -1.6 0 -10Z" fill={LIT_PALE} />
    </svg>
  )
}

// ---------------------------------------------------------------- the far city

type Bump = [c: number, w: number, a: number]
/** A hill line: the highest of a few round humps, from the shore at `base`. */
const hillAt = (bumps: Bump[]) => (x: number) => Math.max(0, ...bumps.map(([c, w, a]) => (Math.abs(x - c) >= w ? 0 : a * (0.5 + 0.5 * Math.cos((Math.PI * (x - c)) / w)))))
function hillPath(h: (x: number) => number, w: number, base: number, dx = 0, dy = 0) {
  let d = `M-40 ${f(base + 40)} L-40 ${f(base - h(-40) + dy)}`
  for (let x = -40; x <= w + 40; x += 8) d += ` L${f(x + dx)} ${f(base - h(x) + dy)}`
  return d + ` L${f(w + 40)} ${f(base + 40)}Z`
}

type TowerSpec = { x: number; y: number; w: number; h: number; tone: number; cap?: string; seed: number }

/** One tower: a rounded top, a lit left edge and a shaded right side. */
function Tower({ x, y, w, h, s, tone, cap }: TowerSpec & { s: number }) {
  const base = ['#7A69C8', '#7262C0', '#8676D2', '#6F78CC'][tone]
  const shade = ['#6656B4', '#5F50AC', '#7060BE', '#5C66B8'][tone]
  const light = ['#9282DA', '#8A7AD4', '#A090E2', '#8A92DC'][tone]
  const r = Math.min(w * 0.3, s * 0.014)
  return (
    <g>
      <rect x={f(x)} y={f(y - h)} width={f(w)} height={f(h + s * 0.02)} rx={f(r)} fill={base} />
      <rect x={f(x + w * 0.66)} y={f(y - h + r * 0.6)} width={f(w * 0.34)} height={f(h + s * 0.02 - r * 0.6)} fill={shade} />
      <rect x={f(x + w * 0.08)} y={f(y - h + r)} width={f(Math.max(1.5, w * 0.1))} height={f(h - r)} fill={light} opacity="0.8" />
      {cap && <rect x={f(x - w * 0.04)} y={f(y - h - s * 0.004)} width={f(w * 1.08)} height={f(s * 0.012)} rx={f(s * 0.006)} fill={cap} />}
    </g>
  )
}

/** A tower's windows, about half of them lit. */
function towerWindows({ x, y, w, h, seed }: TowerSpec, s: number) {
  const ww = s * 0.0085
  const wh = s * 0.012
  const cols = Math.max(1, Math.floor((w - s * 0.012) / (s * 0.016)))
  const rows = Math.max(1, Math.floor((h - s * 0.03) / (s * 0.022)))
  const gx = (w - cols * ww) / (cols + 1)
  const wins: ReactNode[] = []
  for (let rI = 0; rI < rows; rI++)
    for (let c = 0; c < cols; c++) {
      const k = seed * 31 + rI * 7 + c
      if (rnd(k, 5.3) > 0.6) continue
      wins.push(<rect key={k} x={f(x + gx + c * (ww + gx))} y={f(y - h + s * 0.024 + rI * s * 0.022)} width={f(ww)} height={f(wh)} rx={f(ww * 0.3)} fill={rnd(k, 8.1) > 0.8 ? LIT_PALE : LIT} />)
    }
  return wins
}

/** The farthest hills, pale in the city glow, with a few dim towers. */
const Far2 = memo(function Far2({ w, yF, fh, s }: { w: number; yF: number; fh: number; s: number }) {
  const bumps: Bump[] = Array.from({ length: Math.ceil(w / (s * 0.5)) + 2 }, (_, i) => [i * s * 0.5 - s * 0.2 + rnd(i, 3.3) * s * 0.2, s * (0.35 + rnd(i, 1.1) * 0.2), fh * (0.42 + rnd(i, 2.2) * 0.3)])
  const h = hillAt(bumps)
  const towers = Array.from({ length: Math.ceil(w / (s * 0.06)) }, (_, i) => {
    const x = i * s * 0.06 + rnd(i, 4.4) * s * 0.03
    const tw = s * (0.026 + rnd(i, 5.5) * 0.02)
    return { x, tw, th: s * (0.04 + rnd(i, 6.6) * 0.09), y: yF - h(x + tw / 2) + s * 0.01 }
  }).filter((_, i) => rnd(i, 7.7) > 0.35)
  return (
    <svg width={w} height={yF + 2} viewBox={`0 0 ${f(w)} ${f(yF + 2)}`} aria-hidden style={{ position: 'absolute', left: 0, top: 0, display: 'block', overflow: 'visible' }}>
      {towers.map((t, i) => (
        <g key={i}>
          <rect x={f(t.x)} y={f(t.y - t.th)} width={f(t.tw)} height={f(t.th)} rx={f(t.tw * 0.25)} fill="#9C8AD9" />
          {rnd(i, 9.1) > 0.4 && <rect x={f(t.x + t.tw * 0.4)} y={f(t.y - t.th + s * 0.02)} width={f(s * 0.007)} height={f(s * 0.01)} fill={LIT} opacity="0.55" />}
        </g>
      ))}
      <path d={hillPath(h, w, yF)} fill="#A08EDC" />
    </svg>
  )
})

/** The far city: two hills packed with towers and houses up to their tops, the bridge between them, lights along the
 *  riverside and their reflections on the water. `part` is the hills alone or the lit city on them (her tap makes it
 *  blink). */
function farCity(w: number, yF: number, fh: number, s: number) {
  const gapA = w * 0.4
  const gapB = w * 0.6
  const h = hillAt([
    [w * 0.17, w * 0.27, fh],
    [w * 0.05, w * 0.2, fh * 0.7],
    [w * 0.84, w * 0.29, fh * 0.9],
    [w * 0.98, w * 0.2, fh * 0.75],
    [w * 0.5, w * 0.16, fh * 0.12],
  ])
  const towers: TowerSpec[] = []
  // The back row first, up near the ridge; then the front row lower down the slope.
  for (const row of [0, 1]) {
    const step = s * (row ? 0.05 : 0.055)
    for (let i = 0, x = -s * 0.04 + row * step * 0.5; x < w + s * 0.04; i++, x += step * (0.8 + rnd(i + row * 99, 1.9) * 0.5)) {
      const k = i + row * 100
      const tw = s * (0.03 + rnd(k, 2.3) * 0.028)
      const hx = h(x + tw / 2)
      if (hx < fh * (row ? 0.16 : 0.3)) continue
      const sink = row ? hx * (0.25 + rnd(k, 3.1) * 0.25) : 0.02 * s
      const th = s * (0.04 + rnd(k, 4.7) * 0.09) * (row ? 0.7 : 0.55 + (hx / fh) * 0.6)
      const cap = rnd(k, 6.3) > 0.86 ? (rnd(k, 7.2) > 0.5 ? PINK : JADE) : undefined
      towers.push({ x, y: yF - hx + sink, w: tw, h: th, tone: row ? 1 + (k % 3) : 0, cap, seed: k })
    }
  }
  // The bridge: a long arch across the river in the distance, its deck lit with little lamps.
  const deckY = yF - s * 0.055
  const archTop = deckY - s * 0.1
  const bx0 = gapA - s * 0.02
  const bx1 = gapB + s * 0.02
  const mid = (bx0 + bx1) / 2
  const archA = bx0 + (bx1 - bx0) * 0.12
  const archB = bx1 - (bx1 - bx0) * 0.12
  const arch = (x: number) => {
    const u = (x - archA) / (archB - archA)
    return deckY - (deckY - archTop) * 4 * u * (1 - u)
  }
  const lamps = Array.from({ length: Math.floor((bx1 - bx0) / (s * 0.025)) }, (_, i) => bx0 + s * 0.012 + i * s * 0.025)
  const hangers = Array.from({ length: 9 }, (_, i) => archA + ((i + 1) * (archB - archA)) / 10)
  const shore = Array.from({ length: Math.floor(w / (s * 0.035)) }, (_, i) => i * s * 0.035 + s * 0.015)
  const dashes = Array.from({ length: Math.floor(w / (s * 0.05)) }, (_, i) => ({
    x: i * s * 0.05 + rnd(i, 2.7) * s * 0.03,
    y: yF + s * (0.016 + rnd(i, 3.9) * 0.05),
    l: s * (0.018 + rnd(i, 4.1) * 0.04),
    pink: rnd(i, 5.9) > 0.75,
  }))
  return { h, towers, deckY, archTop, bx0, bx1, mid, arch, archA, archB, lamps, hangers, shore, dashes }
}

const FarHills = memo(function FarHills({ w, yF, fh, s }: { w: number; yF: number; fh: number; s: number }) {
  const c = useMemo(() => farCity(w, yF, fh, s), [w, yF, fh, s])
  const t = s * 0.008
  return (
    <svg width={w} height={yF + s * 0.1} viewBox={`0 0 ${f(w)} ${f(yF + s * 0.1)}`} aria-hidden style={{ position: 'absolute', left: 0, top: 0, display: 'block', overflow: 'visible' }}>
      {/* the bridge, behind the hills' shoulders */}
      <path d={`M${f(c.archA)} ${f(c.deckY)} Q${f(c.mid)} ${f(c.archTop * 2 - c.deckY)} ${f(c.archB)} ${f(c.deckY)}`} fill="none" stroke="#C9B3F0" strokeWidth={f(t * 1.4)} strokeLinecap="round" />
      {c.hangers.map((x, i) => (
        <rect key={i} x={f(x - t * 0.2)} y={f(c.arch(x))} width={f(t * 0.4)} height={f(c.deckY - c.arch(x))} fill="#B9A6F5" />
      ))}
      {[c.archA, c.archB].map((x, i) => (
        <rect key={i} x={f(x - t * 0.9)} y={f(c.deckY)} width={f(t * 1.8)} height={f(yF - c.deckY)} fill="#6E5EBC" />
      ))}
      <rect x={f(c.bx0)} y={f(c.deckY - t * 0.4)} width={f(c.bx1 - c.bx0)} height={f(t * 1.3)} rx={f(t * 0.5)} fill="#8E7BD6" />
      {c.lamps.map((x, i) => (
        <circle key={i} cx={f(x)} cy={f(c.deckY - t * 0.9)} r={f(t * 0.42)} fill={i % 4 ? LIT : PINK} />
      ))}
      {/* the hills, with a lit rim on their top-left edges */}
      <path d={hillPath(c.h, w, yF)} fill="#7565C2" />
      <path d={hillPath(c.h, w, yF, s * 0.012, s * 0.008)} fill="#5A4BA6" />
      {c.towers.map((tw, i) => (
        <Tower key={i} {...tw} s={s} />
      ))}
      {/* the riverside road along the far shore, its lamps and their reflections */}
      <rect x="-40" y={f(yF - s * 0.012)} width={f(w + 80)} height={f(s * 0.018)} fill="#4F4296" />
      {c.shore.map((x, i) => (
        <circle key={i} cx={f(x)} cy={f(yF - s * 0.004)} r={f(s * 0.0032)} fill={i % 5 ? LIT : PINK} />
      ))}
      {c.dashes.map((d, i) => (
        <rect key={i} x={f(d.x)} y={f(d.y)} width={f(d.l)} height={f(s * 0.0055)} rx={f(s * 0.003)} fill={d.pink ? PINK : LIT} opacity={d.pink ? 0.45 : 0.55} />
      ))}
      {/* the bridge lamps in the water */}
      {c.lamps.filter((_, i) => i % 2 === 0).map((x, i) => (
        <rect key={i} x={f(x - s * 0.006)} y={f(yF + s * (0.012 + (i % 3) * 0.012))} width={f(s * 0.012)} height={f(s * 0.004)} rx={f(s * 0.002)} fill={LIT} opacity="0.5" />
      ))}
    </svg>
  )
})

/** The far city's lit windows. Their own layer, so her tap can make them blink. */
const FarWindows = memo(function FarWindows({ w, yF, fh, s }: { w: number; yF: number; fh: number; s: number }) {
  const c = useMemo(() => farCity(w, yF, fh, s), [w, yF, fh, s])
  return (
    <svg width={w} height={yF} viewBox={`0 0 ${f(w)} ${f(yF)}`} aria-hidden style={{ position: 'absolute', left: 0, top: 0, display: 'block', overflow: 'visible', pointerEvents: 'none' }}>
      {c.towers.map((tw) => towerWindows(tw, s))}
    </svg>
  )
})

// ---------------------------------------------------------------- the river

/** A little river boat with a row of lit windows: it bobs on the water and toots when poked. */
function Boat() {
  return (
    <svg viewBox="0 0 220 110" aria-hidden style={{ width: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="110" cy="104" rx="104" ry="6" fill={LIT} opacity="0.3" />
      <path d="M8 66 L212 66 Q206 98 178 100 L40 100 Q14 98 8 66Z" fill="#F7EEFF" />
      <path d="M150 66 L212 66 Q206 98 178 100 L140 100Z" fill="#D9CCF6" />
      <rect x="8" y="76" width="204" height="8" fill={PINK} />
      <rect x="40" y="34" width="132" height="34" rx="10" fill="#E6DCFA" />
      <rect x="136" y="34" width="36" height="34" rx="8" fill="#CBBDF0" />
      <rect x="34" y="28" width="144" height="10" rx="5" fill={JADE} />
      {[52, 78, 104, 130, 152].map((x) => (
        <rect key={x} x={x} y="44" width="16" height="14" rx="5" fill={LIT} />
      ))}
      <rect x="146" y="6" width="16" height="24" rx="6" fill={RED} />
      <rect x="146" y="6" width="16" height="6" rx="3" fill="#F27C78" />
      <circle cx="30" cy="58" r="4" fill={LIT} />
    </svg>
  )
}

// ---------------------------------------------------------------- the near banks

/** A lantern: a red round with gold caps and a tassel, lit from the left. Hangs from its top middle. */
function Lantern() {
  return (
    <svg viewBox="0 0 60 96" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <rect x="28.5" y="0" width="3" height="12" fill={GOLD} />
      <circle cx="30" cy="42" r="38" fill={LIT} opacity="0.14" />
      <rect x="18" y="10" width="24" height="7" rx="3" fill={GOLD} />
      <ellipse cx="30" cy="42" rx="25" ry="26" fill={RED} />
      <path d="M38 17.5 C52 22 56 34 55 42 C56 52 50 62 38 66.5 C44 58 46 50 46 42 C46 32 43 24 38 17.5Z" fill="#C93E45" />
      <path d="M17 24 C11 30 9 38 10 46" stroke="#F79A8F" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M30 16 C24 26 22 34 22 42 C22 50 24 58 30 68 M30 16 C36 26 38 34 38 42 C38 50 36 58 30 68" stroke="#C93E45" strokeWidth="2" fill="none" opacity="0.6" />
      <rect x="18" y="66" width="24" height="7" rx="3" fill={GOLD} />
      <path d="M30 73 L30 92 M26 76 L25 90 M34 76 L35 90" stroke={GOLD} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  )
}

/** The station's cat, a chubby cream one with ginger patches, sitting on the roof: flat tones, no outline. */
const CAT = '#FBEDE0'
const CAT_SHADE = '#EBCBBE'
const CAT_DEEP = '#D9AFA8'
const GINGER = '#F9B27A'
const GINGER_SHADE = '#E8945C'
function Cat() {
  return (
    <svg viewBox="0 0 90 80" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      {/* the tail, curling up behind her, with a ginger tip */}
      <path d="M60 73 C86 74 95 50 83 38 C78 33 71 38 75 44 C81 52 76 62 60 63Z" fill="#DDB8B0" />
      <path d="M88 47 C87.5 43.5 86 40.5 83 38 C78 33 71 38 75 44 C76.5 46 77.3 48 77.5 50 C81 51 85 50 88 47Z" fill={GINGER_SHADE} />
      {/* the body, darker under the chin and down the right */}
      <path d="M22 73 C13 73 13 62 15 54 C18 42 28 34 44 34 C60 34 70 42 73 54 C75 62 75 73 66 73Z" fill={CAT} />
      <path d="M58 38 C67 42 71 47 73 54 C75 62 75 73 66 73 H56 C63 64 64 50 58 38Z" fill={CAT_SHADE} />
      <path d="M17 50 C24 73 64 73 71 50 L62 40 H26Z" fill={CAT_DEEP} />
      {/* the front paws */}
      <path d="M29 60 C36 58 39 63 39 67.5 C39 72.5 36 73.6 31 73.6 C25 73.6 23 71.5 24 67.5 C24.5 64.5 26 61 29 60Z M59 60 C52 58 49 63 49 67.5 C49 72.5 52 73.6 57 73.6 C63 73.6 65 71.5 64 67.5 C63.5 64.5 62 61 59 60Z" fill={CAT} />
      <path d="M29.5 72.5 V69.5 M34 72.5 V69.5 M54 72.5 V69.5 M58.5 72.5 V69.5" stroke={CAT_DEEP} strokeWidth="1.8" strokeLinecap="round" />
      {/* the ears, the right one ginger */}
      <path d="M15.8 42 C13.8 32 14.6 22 17 15 C18 12 20 12 22 13.5 C28 17 34 22 39 28Z" fill={CAT} />
      <path d="M72.2 42 C74.2 32 73.4 22 71 15 C70 12 68 12 66 13.5 C60 17 54 22 49 28Z" fill={GINGER_SHADE} />
      <path d="M21 33 C19.5 27 19.5 22 20.5 18.5 C25 21 29 24.5 32 28Z M67 33 C68.5 27 68.5 22 67.5 18.5 C63 21 59 24.5 56 28Z" fill="#F7A9A9" />
      {/* the head, with her patch and its shade */}
      <ellipse cx="44" cy="44" rx="28.5" ry="21.5" fill={CAT} />
      <path d="M61 26.8 C68 30.5 72.5 37 72.5 44 C72.5 56 60 65.5 44 65.5 C35 65.5 27 62.5 22 57.7 C40 64 58 60 64 48 C67 41 65.5 33 61 26.8Z" fill={CAT_SHADE} />
      <path d="M49 22.9 C62.5 24.5 72.5 33 72.5 44 C62 43 53 35 49 22.9Z" fill={GINGER} />
      <path d="M61 26.8 C68 30.5 72.5 37 72.5 44 C70 43.8 68 43.2 65.8 42.2 C66 37 64.5 31.5 61 26.8Z" fill={GINGER_SHADE} />
      <ellipse cx="33.5" cy="45" rx="4" ry="4.8" fill="#4A2616" />
      <ellipse cx="54.5" cy="45" rx="4" ry="4.8" fill="#4A2616" />
      <circle cx="35" cy="43" r="1.6" fill="#fff" />
      <circle cx="56" cy="43" r="1.6" fill="#fff" />
      <ellipse cx="26" cy="52.5" rx="5" ry="3" fill="#F9B7B7" />
      <ellipse cx="62" cy="52.5" rx="5" ry="3" fill="#F9B7B7" />
      <path d="M41.8 49 H46.2 C46.2 50.5 45 51.7 44 51.7 C43 51.7 41.8 50.5 41.8 49Z" fill="#EE8790" />
      <path d="M38.5 53 C39.5 56 43 56 44 52.8 C45 56 48.5 56 49.5 53" stroke="#4A2616" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  )
}

/** A cable-car station: a pastel block with a jade roof, a warm lit hall and the big pink wheel the cable runs round.
 *  `flip` is the right bank's (its wheel on its left). Drawn into the near layer at x..x+w, standing on `gy`. */
function Station({ x, gy, s, wy, flip }: { x: number; gy: number; s: number; wy: number; flip?: boolean }) {
  const w = 0.28 * s
  const h = 0.3 * s
  const top = gy - h
  const wheelX = flip ? x - 0.0 * s + 0.02 * s : x + w - 0.02 * s
  const r = 0.032 * s
  const g = (dx: number) => (flip ? x + w - dx : x + dx) // mirror inside the station
  const openX = Math.min(g(0.07 * s), g(0.21 * s))
  return (
    <g>
      {/* body */}
      <rect x={f(x)} y={f(top + 0.03 * s)} width={f(w)} height={f(h - 0.03 * s)} rx={f(0.02 * s)} fill="#9D8BDD" />
      <rect x={f(flip ? x : x + w * 0.7)} y={f(top + 0.03 * s)} width={f(w * 0.3)} height={f(h - 0.03 * s)} rx={f(0.02 * s)} fill="#8573CF" />
      <rect x={f(x + w * 0.05)} y={f(top + 0.05 * s)} width={f(0.012 * s)} height={f(h - 0.06 * s)} rx={f(0.006 * s)} fill="#B7A7EA" />
      {/* the lit hall, open toward the river */}
      <path d={`M${f(openX)} ${f(gy)} V${f(top + 0.14 * s)} Q${f(openX)} ${f(top + 0.1 * s)} ${f(openX + 0.04 * s)} ${f(top + 0.1 * s)} H${f(openX + 0.1 * s)} Q${f(openX + 0.14 * s)} ${f(top + 0.1 * s)} ${f(openX + 0.14 * s)} ${f(top + 0.14 * s)} V${f(gy)}Z`} fill={LIT} />
      <rect x={f(openX)} y={f(gy - 0.05 * s)} width={f(0.14 * s)} height={f(0.05 * s)} fill="#FFD06A" />
      {/* roof */}
      <rect x={f(x - 0.025 * s)} y={f(top)} width={f(w + 0.05 * s)} height={f(0.05 * s)} rx={f(0.025 * s)} fill={JADE} />
      <rect x={f(x - 0.025 * s)} y={f(top + 0.03 * s)} width={f(w + 0.05 * s)} height={f(0.02 * s)} rx={f(0.01 * s)} fill="#5FB088" />
      <rect x={f(x)} y={f(top + 0.008 * s)} width={f(w * 0.5)} height={f(0.008 * s)} rx={f(0.004 * s)} fill="#A9E2C4" />
      {/* the wheel on its arm */}
      <rect x={f(Math.min(wheelX, flip ? x : x + w - 0.04 * s))} y={f(wy - 0.008 * s)} width={f(0.04 * s)} height={f(0.016 * s)} fill="#6E5EBC" />
      <circle cx={f(wheelX)} cy={f(wy)} r={f(r)} fill={PINK} />
      <circle cx={f(wheelX)} cy={f(wy)} r={f(r * 0.62)} fill="#E86C9E" />
      <circle cx={f(wheelX)} cy={f(wy)} r={f(r * 0.28)} fill="#FFD3E4" />
    </g>
  )
}

/** The banks, the stations, the cables and the stilts: one drawing of the near layer, redrawn only on a resize. */
const NearDrawing = memo(function NearDrawing({ lay }: { lay: CityLayout }) {
  const { world, H, s, gy, BL, XR, yA, xa, xb, cable, back } = lay
  const lip = 0.03 * s
  // The left bank: a flat platform on the hilltop, its cliff dropping to the river.
  const cliffL = (dx: number) => `M-40 ${f(H + 4)} L-40 ${f(gy)} L${f(BL + dx)} ${f(gy)} C${f(BL + dx + 0.06 * s)} ${f(gy)} ${f(BL + dx + 0.07 * s)} ${f(gy + (H - gy) * 0.45)} ${f(BL + dx + 0.1 * s)} ${f(gy + (H - gy) * 0.7)} C${f(BL + dx + 0.12 * s)} ${f(gy + (H - gy) * 0.9)} ${f(BL + dx + 0.16 * s)} ${f(H)} ${f(BL + dx + 0.2 * s)} ${f(H + 4)}Z`
  // The right bank: the hill falls away under the house, and the deck stands on stilts over it.
  const hillR = (dx: number) => `M${f(world + 40)} ${f(H + 4)} L${f(world + 40)} ${f(gy + 0.08 * s)} C${f(XR + 0.6 * s)} ${f(gy + 0.1 * s)} ${f(XR + 0.25 * s)} ${f(gy + (H - gy) * 0.55)} ${f(XR + 0.02 * s + dx)} ${f(H - (H - gy) * 0.12)} C${f(XR - 0.06 * s + dx)} ${f(H)} ${f(XR - 0.1 * s + dx)} ${f(H)} ${f(XR - 0.14 * s + dx)} ${f(H + 4)}Z`
  // Little houses stacked on the left hillside below the platform.
  // On a tall phone the hillside is deep, so the houses go on down it in rows, each a little further left (it slopes
  // down to the river on the right), every window lit.
  const homeRows = Math.max(1, Math.floor((H - gy - 0.06 * s) / (0.15 * s)))
  const homes = Array.from({ length: homeRows }, (_, r) =>
    [0.06, 0.22, 0.4, 0.58].map((u, i) => ({ x: BL * u + (i % 2) * 0.03 * s - (r % 2) * 0.08 * s, y: gy + lip + 0.04 * s + (i % 2) * 0.06 * s + r * 0.15 * s, w: 0.13 * s, h: 0.07 * s })),
  ).flat()
  // Stilts under the right deck.
  const stiltTop = gy + lip
  const hillRY = (x: number) => {
    const u = Math.min(1, Math.max(0, (x - XR) / (world - XR)))
    return H - (H - gy) * 0.12 - (H - gy - 0.08 * s - (H - gy) * 0.12) * Math.pow(u, 0.6) * 1.05
  }
  const stilts = Array.from({ length: Math.max(4, Math.round((world - XR) / (0.12 * s))) }, (_, i) => XR + 0.03 * s + i * 0.12 * s).filter((x) => x < world - 0.02 * s)
  const cableD = (fn: (x: number) => number, a: number, b: number) => {
    let d = `M${f(a)} ${f(fn(a))}`
    for (let i = 1; i <= 24; i++) {
      const x = a + ((b - a) * i) / 24
      d += ` L${f(x)} ${f(fn(x))}`
    }
    return d
  }
  return (
    <svg width={world} height={H} viewBox={`0 0 ${f(world)} ${f(H)}`} aria-hidden style={{ position: 'absolute', left: 0, top: 0, display: 'block', overflow: 'visible' }}>
      {/* the back cable, for the cabin that comes the other way */}
      <path d={cableD(back, xa, xb)} stroke="#B9A6F5" strokeWidth={f(0.005 * s)} fill="none" opacity="0.8" />
      {/* left bank */}
      <path d={cliffL(0)} fill={HILL_SHADE} />
      <path d={cliffL(-0.05 * s)} fill={HILL} />
      {homes.map((h, i) => (
        <g key={i}>
          <rect x={f(h.x)} y={f(h.y)} width={f(h.w)} height={f(H - h.y + 4)} fill={i % 2 ? '#56489C' : '#5D4FA4'} />
          <rect x={f(h.x + h.w * 0.68)} y={f(h.y)} width={f(h.w * 0.32)} height={f(H - h.y + 4)} fill="#4A3D90" />
          <rect x={f(h.x - 0.01 * s)} y={f(h.y - 0.014 * s)} width={f(h.w + 0.02 * s)} height={f(0.02 * s)} rx={f(0.01 * s)} fill={HILL_SHADE} />
          <rect x={f(h.x + h.w * 0.16)} y={f(h.y + 0.02 * s)} width={f(0.026 * s)} height={f(0.026 * s)} rx={f(0.006 * s)} fill={LIT} />
          {(i % 2 === 0 || i > 4) && <rect x={f(h.x + h.w * 0.56)} y={f(h.y + 0.02 * s)} width={f(0.026 * s)} height={f(0.026 * s)} rx={f(0.006 * s)} fill={LIT} opacity="0.9" />}
        </g>
      ))}
      {/* the platform's walkway, lit from above */}
      <rect x="-40" y={f(gy)} width={f(BL + 40 + 0.02 * s)} height={f(lip)} rx={f(lip / 2)} fill={DECK} />
      <rect x="-40" y={f(gy + lip * 0.62)} width={f(BL + 40 + 0.02 * s)} height={f(lip * 0.38)} fill={DECK_LIP} />
      <rect x="-40" y={f(gy)} width={f(BL + 40)} height={f(lip * 0.22)} fill="#A897E2" />
      {/* right bank: the hill, the stilts, the deck */}
      <path d={hillR(0)} fill={HILL_SHADE} />
      <path d={hillR(0.05 * s)} fill={HILL} />
      {stilts.map((x, i) => {
        const bottom = hillRY(x) + 0.03 * s
        const w = 0.022 * s
        return (
          <g key={i}>
            <rect x={f(x)} y={f(stiltTop)} width={f(w)} height={f(bottom - stiltTop)} fill={BEAM} />
            <rect x={f(x)} y={f(stiltTop)} width={f(w * 0.35)} height={f(bottom - stiltTop)} fill={WOOD_SHADE} />
            {i < stilts.length - 1 && (
              <path d={`M${f(x + w)} ${f(stiltTop + 0.02 * s)} L${f(x + 0.12 * s)} ${f(Math.min(hillRY(x + 0.12 * s), stiltTop + 0.13 * s))}`} stroke={BEAM} strokeWidth={f(0.008 * s)} strokeLinecap="round" />
            )}
          </g>
        )
      })}
      <rect x={f(XR - 0.02 * s)} y={f(gy)} width={f(world - XR + 0.06 * s)} height={f(lip)} rx={f(lip / 2)} fill={WOOD_LIGHT} />
      <rect x={f(XR - 0.02 * s)} y={f(gy + lip * 0.55)} width={f(world - XR + 0.06 * s)} height={f(lip * 0.45)} fill={WOOD_SHADE} />
      <rect x={f(XR)} y={f(gy)} width={f(world - XR)} height={f(lip * 0.2)} fill="#B07E92" />
      {/* the stations */}
      <Station x={BL - 0.3 * s} gy={gy} s={s} wy={yA} />
      <Station x={XR + 0.02 * s} gy={gy} s={s} wy={yA} flip />
      {/* the front cable, the one her cabin rides */}
      <path d={cableD(cable, xa, xb)} stroke="#2A2460" strokeWidth={f(0.007 * s)} fill="none" strokeLinecap="round" />
      <circle cx={f(xa)} cy={f(yA)} r={f(0.008 * s)} fill="#2A2460" />
      <circle cx={f(xb)} cy={f(yA)} r={f(0.008 * s)} fill="#2A2460" />
    </svg>
  )
})

// ---------------------------------------------------------------- Nai Nai's house

/** A tiled roof whose eaves curl up a little at both ends, with tile ribs, a shaded lower edge and a lit top. */
function Roof({ x0, x1, y0, y1, id }: { x0: number; x1: number; y0: number; y1: number; id: string }) {
  const k = (y1 - y0) * 0.9
  const d = `M${x0 + k} ${y0} L${x1 - k} ${y0} Q${x1 - k * 0.25} ${y1 - 8} ${x1} ${y1 - 15} Q${x1 + 1} ${y1 + 3} ${x1 - 16} ${y1} L${x0 + 16} ${y1} Q${x0 - 1} ${y1 + 3} ${x0} ${y1 - 15} Q${x0 + k * 0.25} ${y1 - 8} ${x0 + k} ${y0}Z`
  const ribs = Array.from({ length: Math.floor((x1 - x0) / 14) }, (_, i) => x0 + 10 + i * 14)
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill="#433C82" />
      <g clipPath={`url(#${id})`}>
        {ribs.map((x) => (
          <rect key={x} x={x} y={y0} width="4" height={y1 - y0} fill="#554E98" />
        ))}
        <rect x={x0 - 4} y={y1 - (y1 - y0) * 0.3} width={x1 - x0 + 8} height={(y1 - y0) * 0.3 + 4} fill="#342E6C" />
        <rect x={x0} y={y0} width={x1 - x0} height="5" fill="#6A62B0" />
      </g>
    </g>
  )
}

/** Nai Nai's house: a two-storey stilt house of dark timber with warm windows and a balcony. 300x300, standing on the
 *  deck at y=300. The red door is drawn over it (it opens), so here is only its dark doorway. */
const House = memo(function House() {
  const id = useId().replace(/:/g, '')
  const lattice = (x: number, y: number, w: number, h: number) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="7" fill={LIT} />
      <rect x={x} y={y + h - h * 0.3} width={w} height={h * 0.3} rx="4" fill="#FFD06A" />
      <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}`} stroke={BEAM} strokeWidth="4" />
      <rect x={x} y={y} width={w} height={h} rx="7" fill="none" stroke={BEAM} strokeWidth="5" />
    </g>
  )
  return (
    <svg viewBox="0 0 300 300" aria-hidden style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}>
      {/* a chimney with the pot's warmth coming out (the steam is its own layer) */}
      <rect x="214" y="20" width="22" height="50" rx="5" fill={WOOD_SHADE} />
      <rect x="210" y="16" width="30" height="10" rx="5" fill={BEAM} />
      {/* the upper storey */}
      <rect x="48" y="96" width="204" height="84" fill={WOOD} />
      <rect x="196" y="96" width="56" height="84" fill={WOOD_SHADE} />
      <rect x="54" y="100" width="8" height="76" rx="4" fill={WOOD_LIGHT} />
      {lattice(76, 112, 52, 40)}
      {lattice(170, 112, 52, 40)}
      {/* the balcony rail */}
      <rect x="40" y="152" width="220" height="7" rx="3.5" fill={BEAM} />
      {Array.from({ length: 16 }, (_, i) => (
        <rect key={i} x={46 + i * 13.5} y="158" width="4.5" height="18" fill={BEAM} />
      ))}
      <rect x="40" y="174" width="220" height="6" rx="3" fill={BEAM} />
      <Roof x0={14} x1={286} y0={44} y1={100} id={`${id}a`} />
      {/* the ground storey */}
      <rect x="34" y="196" width="232" height="104" fill={WOOD} />
      <rect x="208" y="196" width="58" height="104" fill={WOOD_SHADE} />
      <rect x="40" y="200" width="8" height="98" rx="4" fill={WOOD_LIGHT} />
      {[34, 150, 258].map((x) => (
        <rect key={x} x={x} y="196" width="8" height="104" fill={BEAM} />
      ))}
      {/* a round window, lit */}
      <circle cx="96" cy="246" r="26" fill={LIT} />
      <path d="M70 252 A26 26 0 0 0 122 252Z" fill="#FFD06A" />
      <path d="M96 220 V272 M70 246 H122" stroke={BEAM} strokeWidth="4" />
      <circle cx="96" cy="246" r="26" fill="none" stroke={BEAM} strokeWidth="5" />
      {/* the doorway, with its frame */}
      <path d="M160 300 V242 A38 38 0 0 1 236 242 V300Z" fill={BEAM} />
      <path d="M168 300 V246 A30 30 0 0 1 228 246 V300Z" fill="#2E1C2A" />
      <Roof x0={14} x1={286} y0={172} y1={206} id={`${id}b`} />
    </svg>
  )
})

/** Wisps of warm steam from the chimney: Nai Nai's pot is on. Loops forever on its own small layer. */
function Steam({ size }: { size: number }) {
  return (
    <div aria-hidden style={{ position: 'absolute', width: size, height: size * 2, pointerEvents: 'none' }}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          animate={{ y: [0, -size * 1.6], opacity: [0, 0.7, 0], scale: [0.5, 1.2] }}
          transition={{ duration: 3.2, repeat: Infinity, delay: i * 1.05, ease: 'easeOut' }}
          style={{ position: 'absolute', left: (i % 2) * size * 0.2, bottom: 0, width: size * 0.8, height: size * 0.8, borderRadius: '50%', background: '#F3EAFF', willChange: 'transform, opacity' }}
        />
      ))}
    </div>
  )
}

// ---------------------------------------------------------------- the things she taps

/** A tiny face in the cabin window: Sparkle's (pink, a little gold horn) or Hong's (red-orange, cream cheeks). */
function RiderFace({ cx, cy, who }: { cx: number; cy: number; who: 'sparkle' | 'hong' }) {
  const eyes = (
    <>
      <ellipse cx="-8.5" cy="1" rx="3.8" ry="4.6" fill="#4A2616" />
      <ellipse cx="8.5" cy="1" rx="3.8" ry="4.6" fill="#4A2616" />
      <circle cx="-7.2" cy="-0.9" r="1.5" fill="#fff" />
      <circle cx="9.8" cy="-0.9" r="1.5" fill="#fff" />
    </>
  )
  if (who === 'sparkle')
    return (
      <g transform={`translate(${cx} ${cy})`}>
        {/* ears, then the horn behind her forelock */}
        <path d="M-20 -8 C-23 -19 -21 -27 -17 -30 C-11 -27 -7 -22 -6 -17Z" fill="#FFE6EF" />
        <path d="M20 -8 C23 -19 21 -27 17 -30 C11 -27 7 -22 6 -17Z" fill="#F7BDD3" />
        <path d="M-6 -18 L1 -41 C1.5 -42.5 2.5 -42.5 3 -41 L9 -18Z" fill={GOLD} />
        <path d="M2.5 -41.8 C2.8 -41.7 2.9 -41.4 3 -41 L9 -18 H3Z" fill="#EFA532" />
        <circle r="23" fill="#FFE6EF" />
        <path d="M13 -19 C19 -15 23 -8 23 0 C23 12.7 12.7 23 0 23 C-7 23 -13 20 -17.5 15 C0 21 15 14 17 0 C18 -7 16.5 -13 13 -19Z" fill="#F7BDD3" />
        <path d="M-22.8 -3 C-23 -17 -13 -25.5 -1 -25 C6 -24.8 12 -22 15 -17.5 C9 -18.5 5 -17.5 1 -14 C-1 -11.5 -4 -10 -8 -10.5 C-13 -9.5 -18 -7 -22.8 -3Z" fill={PINK} />
        <path d="M15 -17.5 C9 -18.5 5 -17.5 1 -14 C-1 -11.5 -4 -10 -8 -10.5 C-3 -13 0 -19 5 -23.9 C9 -22.7 13 -20.5 15 -17.5Z" fill="#EC6FA2" />
        {eyes}
        <ellipse cx="-14.5" cy="9" rx="4.8" ry="3" fill="#FFA3C2" />
        <ellipse cx="14" cy="9" rx="4.8" ry="3" fill="#FF97BA" />
        <path d="M-4.5 9.5 C-2.5 13 2.5 13 4.5 9.5" stroke="#4A2616" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>
    )
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <path d="M-21 -5 C-26 -17 -24 -28 -18 -31 C-11 -30 -5 -25 -3 -19Z" fill="#E4703C" />
      <path d="M21 -5 C26 -17 24 -28 18 -31 C11 -30 5 -25 3 -19Z" fill="#C9572E" />
      <path d="M-19 -13 C-21 -20 -20 -25 -17 -27 C-13 -26 -9 -23 -7 -19Z" fill="#FFF1DC" />
      <path d="M19 -13 C21 -20 20 -25 17 -27 C13 -26 9 -23 7 -19Z" fill="#F2C69F" />
      <circle r="23" fill="#E4703C" />
      <path d="M13 -19 C19 -15 23 -8 23 0 C23 12.7 12.7 23 0 23 C-7 23 -13 20 -17.5 15 C0 21 15 14 17 0 C18 -7 16.5 -13 13 -19Z" fill="#C9572E" />
      <path d="M-20.5 -4 C-20 -12 -14 -19 -6 -21 C-12 -16 -15 -11 -16 -4Z" fill="#F0894F" />
      {/* cheek tufts, muzzle and brows */}
      <path d="M-10 6 C-14 1 -20 0 -25 2 C-24 4 -25 6 -26 8 C-24 9 -24 11 -24 13 C-18 16 -11 13 -10 6Z" fill="#FFF1DC" />
      <path d="M10 6 C14 1 20 0 25 2 C24 4 25 6 26 8 C24 9 24 11 24 13 C18 16 11 13 10 6Z" fill="#F2C69F" />
      <path d="M0 0 C7 0 13 5 13 11 C13 17 7 20 0 20 C-7 20 -13 17 -13 11 C-13 5 -7 0 0 0Z" fill="#FFF1DC" />
      <path d="M12.7 9 C13.8 16 7 20 0 20 C-5 20 -9.5 18.5 -11.7 15.5 C-2 19 9 17 12.7 9Z" fill="#F2C69F" />
      <ellipse cx="-10.5" cy="-9" rx="4.6" ry="3" transform="rotate(-14 -10.5 -9)" fill="#FFF1DC" />
      <ellipse cx="10.5" cy="-9" rx="4.6" ry="3" transform="rotate(14 10.5 -9)" fill="#FFF1DC" />
      {eyes}
      <ellipse cx="-14.5" cy="9.5" rx="4" ry="2.6" fill="#F7A9A0" />
      <ellipse cx="14.5" cy="9.5" rx="4" ry="2.6" fill="#F7A9A0" />
      <ellipse cy="7" rx="3.2" ry="2.3" fill="#5B2F24" />
      <path d="M-4.5 11.5 C-2.5 14.8 2.5 14.8 4.5 11.5" stroke="#4A2616" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  )
}

/** The cabin: 200x260, hanging from its grip on the cable at (100, 6). `back` is the far cabin, plain scenery. */
function Cabin({ riders, back }: { riders?: boolean; back?: boolean }) {
  const id = useId().replace(/:/g, '')
  const ink = back ? undefined : INK
  const body = back ? '#B9A6F5' : PINK
  const shade = back ? '#9D88E6' : '#EC6FA2'
  const light = back ? '#D2C6F8' : '#FFB8D2'
  const metal = back ? '#8E7BD6' : '#B9A6F5'
  return (
    <svg viewBox="0 0 200 260" aria-hidden style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}>
      <clipPath id={`${id}b`}>
        <rect x="18" y="72" width="164" height="172" rx="42" />
      </clipPath>
      <clipPath id={`${id}w`}>
        <rect x="34" y="98" width="62" height="74" rx="18" />
        <rect x="104" y="98" width="62" height="74" rx="18" />
      </clipPath>
      {/* the grip: two wheels on the cable and the arm down to the roof */}
      {!back && <path d="M100 18 V70" stroke={INK} strokeWidth="18" strokeLinecap="round" />}
      <path d="M100 18 V70" stroke={metal} strokeWidth="10" strokeLinecap="round" />
      <rect x="70" y="0" width="60" height="22" rx="11" fill={metal} stroke={ink} strokeWidth="4" />
      <circle cx="84" cy="7" r="8" fill={back ? '#7563BE' : '#8E7BD6'} stroke={ink} strokeWidth="3.5" />
      <circle cx="116" cy="7" r="8" fill={back ? '#7563BE' : '#8E7BD6'} stroke={ink} strokeWidth="3.5" />
      {/* the roof cap */}
      <rect x="44" y="56" width="112" height="28" rx="14" fill={shade} stroke={ink} strokeWidth="5" />
      {/* the body, lit from the left */}
      <rect x="18" y="72" width="164" height="172" rx="42" fill={body} />
      <g clipPath={`url(#${id}b)`}>
        <rect x="140" y="60" width="50" height="200" fill={shade} />
        <rect x="18" y="194" width="170" height="20" fill={back ? '#A5E0C2' : JADE} />
        <rect x="140" y="194" width="50" height="20" fill={back ? '#8FCDB0' : '#5FB088'} />
      </g>
      <rect x="27" y="92" width="8" height="90" rx="4" fill={light} />
      {/* the windows, warm inside, with the riders' faces */}
      <rect x="34" y="98" width="62" height="74" rx="18" fill="#FFF0B8" />
      <rect x="104" y="98" width="62" height="74" rx="18" fill="#FFF0B8" />
      {riders && (
        <g clipPath={`url(#${id}w)`}>
          <RiderFace cx={65} cy={150} who="sparkle" />
          <RiderFace cx={135} cy={152} who="hong" />
        </g>
      )}
      <rect x="34" y="98" width="62" height="74" rx="18" fill="none" stroke={ink ?? shade} strokeWidth="4.5" />
      <rect x="104" y="98" width="62" height="74" rx="18" fill="none" stroke={ink ?? shade} strokeWidth="4.5" />
      {ink && <rect x="18" y="72" width="164" height="172" rx="42" fill="none" stroke={ink} strokeWidth="6" />}
    </svg>
  )
}

/** The cabin she rides, on its cable: placed by `x`/`y` (motion values), swaying when riders get in or out. */
function CableCar({ lay, x, y, riders, glow, onTap, still }: { lay: CityLayout; x: MotionValue<number>; y: MotionValue<number>; riders?: boolean; glow?: boolean; onTap?: () => void; still?: boolean }) {
  const c = useAnimationControls()
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    void c.start(SWAY)
  }, [riders, c])
  const pad = Math.max(0, (tapMin() - lay.cw) / 2)
  return (
    <motion.div style={{ position: 'absolute', left: 0, top: 0, width: lay.cw, height: lay.ch, x, y, willChange: 'transform', zIndex: 3 }}>
      <motion.div animate={c} style={{ position: 'absolute', inset: 0, transformOrigin: '50% 2%' }}>
        <Cabin riders={riders} />
        {!still && onTap && (
          <button
            type="button"
            aria-label="cable car"
            data-poke="car"
            onClick={(e) => {
              e.stopPropagation()
              onTap()
            }}
            className={glow ? 'world-glow' : undefined}
            style={{ position: 'absolute', left: -pad - lay.cw * 0.06, right: -pad - lay.cw * 0.06, top: '20%', bottom: -pad - lay.ch * 0.04, borderRadius: lay.cw * 0.24, background: 'rgba(255,255,255,0.01)', border: 'none', padding: 0, cursor: 'pointer', pointerEvents: 'auto' }}
          />
        )}
      </motion.div>
    </motion.div>
  )
}

/** Nai Nai's red door, round at the top: it swings open and the warm light spills out. */
function Door({ lay, open, glow, onTap, still }: { lay: CityLayout; open?: boolean; glow?: boolean; onTap?: () => void; still?: boolean }) {
  const { door: d, s } = lay
  const id = useId().replace(/:/g, '')
  const padX = Math.max(0, (tapMin() - d.w) / 2) + d.w * 0.15
  const padY = Math.max(0, (tapMin() - d.h) / 2) + d.h * 0.06
  return (
    <div style={{ position: 'absolute', left: d.x, top: d.y, width: d.w, height: d.h, perspective: d.w * 6, zIndex: 2 }}>
      {/* the light inside, and spilling out over the deck */}
      <svg viewBox="0 0 60 84" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}>
        <path d="M0 84 V30 A30 30 0 0 1 60 30 V84Z" fill={LIT} />
        <path d="M0 84 V60 H60 V84Z" fill="#FFD06A" />
      </svg>
      <motion.div initial={false} animate={{ opacity: open ? 1 : 0 }} transition={{ duration: 0.5 }} style={{ position: 'absolute', left: -d.w * 0.6, right: -d.w * 0.6, bottom: -s * 0.032, height: s * 0.032, background: LIT, clipPath: 'polygon(30% 0, 70% 0, 100% 100%, 0 100%)', pointerEvents: 'none' }} />
      <motion.div initial={false} animate={{ opacity: open ? 0.55 : 0, scale: open ? 1 : 0.6 }} transition={{ duration: 0.6 }} style={{ position: 'absolute', left: -d.w, right: -d.w, top: -d.h * 0.5, bottom: -d.h * 0.2, background: `radial-gradient(closest-side, ${LIT}, rgba(255,224,138,0))`, pointerEvents: 'none' }} />
      {/* the door itself, hinged on its left */}
      <motion.div initial={false} animate={{ rotateY: open ? -80 : 0 }} transition={{ type: 'spring', stiffness: 120, damping: 14 }} style={{ position: 'absolute', inset: 0, transformOrigin: '0% 50%', willChange: 'transform' }}>
        <svg viewBox="-2 -2 64 88" aria-hidden style={{ position: 'absolute', left: '-3.3%', top: '-2.4%', width: '106.6%', height: '104.8%', display: 'block', overflow: 'visible' }}>
          <clipPath id={id}>
            <path d="M0 84 V30 A30 30 0 0 1 60 30 V84Z" />
          </clipPath>
          <path d="M0 84 V30 A30 30 0 0 1 60 30 V84Z" fill={RED} />
          <g clipPath={`url(#${id})`}>
            <rect x="42" y="0" width="20" height="86" fill="#C93E45" />
            <rect x="4" y="18" width="5" height="62" rx="2.5" fill="#F27C78" />
          </g>
          <path d="M12 76 V34 A18 18 0 0 1 48 34 V76Z" fill="none" stroke="#B5363E" strokeWidth="2.2" />
          <path d="M30 16 V80" stroke="#B5363E" strokeWidth="2" />
          <circle cx="24" cy="52" r="3.6" fill={GOLD} stroke={INK} strokeWidth="1.6" />
          <circle cx="36" cy="52" r="3.6" fill={GOLD} stroke={INK} strokeWidth="1.6" />
          <path d="M0 84 V30 A30 30 0 0 1 60 30 V84Z" fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        </svg>
      </motion.div>
      {!still && onTap && (
        <button
          type="button"
          aria-label="Nai Nai's red door"
          data-poke="door"
          onClick={(e) => {
            e.stopPropagation()
            onTap()
          }}
          className={glow ? 'world-glow' : undefined}
          style={{ position: 'absolute', left: -padX, right: -padX, top: -padY, bottom: -padY * 0.4, borderRadius: `${d.w}px ${d.w}px 14px 14px`, background: 'rgba(255,255,255,0.01)', border: 'none', padding: 0, cursor: 'pointer', pointerEvents: 'auto' }}
        />
      )}
    </div>
  )
}

// ---------------------------------------------------------------- the scene

export interface CitySceneProps {
  /** The picture alone, filling its parent: the left bank, nothing tappable (behind the story beat). */
  still?: boolean
  /** How far along the ride is: 0 = waiting on the left bank, 1 = docked on the right. Pans the layers and moves the
   *  cabin along its cable. */
  ride?: MotionValue<number>
  /** The cable car glows, and what a tap on it does. */
  carGlow?: boolean
  onCar?: () => void
  /** The two friends' faces show in the cabin's windows. */
  riders?: boolean
  /** Nai Nai's door glows, opens, and what a tap on it does. */
  doorGlow?: boolean
  doorOpen?: boolean
  onDoor?: () => void
  /** What stands in the near layer and pans with it (the friends), placed from the layout. */
  children?: (lay: CityLayout) => ReactNode
}

/** Fills its parent. */
export function CityScene({ still = false, ride, carGlow, onCar, riders, doorGlow, doorOpen, onDoor, children }: CitySceneProps) {
  const box = useRef<HTMLDivElement>(null)
  const { width: W, height: H } = useElementSize(box)
  const lay = useMemo(() => (W > 0 && H > 0 ? cityLayout(W, H) : null), [W, H])
  const own = useMotionValue(0)
  const p = ride ?? own
  const sky = useMotionValue(0)
  const far2 = useMotionValue(0)
  const far = useMotionValue(0)
  const mid = useMotionValue(0)
  const near = useMotionValue(0)
  const carX = useMotionValue(0)
  const carY = useMotionValue(0)
  const backX = useMotionValue(0)
  const backY = useMotionValue(0)
  useEffect(() => {
    if (!lay) return
    const apply = (v: number) => {
      sky.set(-v * lay.P * SPEED.sky)
      far2.set(-v * lay.P * SPEED.far2)
      far.set(-v * lay.P * SPEED.far)
      mid.set(-v * lay.P * SPEED.mid)
      near.set(-v * lay.P)
      const gx = lerp(lay.x0, lay.x1, v)
      carX.set(gx - lay.cw / 2)
      carY.set(lay.cable(gx) - lay.gripY)
      const bx = lerp(lay.x1, lay.x0, v)
      backX.set(bx - lay.cw * 0.35)
      backY.set(lay.back(bx) - lay.gripY * 0.7)
    }
    apply(p.get())
    return p.on('change', apply)
  }, [lay, p, sky, far2, far, mid, near, carX, carY, backX, backY])

  const layerBox = (w: number): CSSProperties => ({ position: 'absolute', left: 0, top: 0, width: w, height: '100%', willChange: 'transform', pointerEvents: 'none' })
  return (
    <div ref={box} style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'size', background: SKY[0], pointerEvents: still ? 'none' : undefined }}>
      {lay && <Sky lay={lay} />}
      {lay && (
        <>
          <style>{`@keyframes hotpot-twinkle { 0%, 100% { opacity: 0.25; transform: scale(0.7) } 50% { opacity: 1; transform: scale(1.1) } }`}</style>
          {/* the stars, barely moving */}
          <motion.div style={{ ...layerBox(lay.W + lay.P * SPEED.sky), x: sky }}>
            <Stars w={lay.W + lay.P * SPEED.sky} top={lay.H * 0.04} bottom={lay.yF - lay.fh * 0.7} s={lay.s} />
            {[0.12, 0.34, 0.55, 0.71, 0.93].map((u, i) => (
              <div key={i} style={{ position: 'absolute', left: u * (lay.W + lay.P * SPEED.sky), top: lay.H * (0.1 + rnd(i, 3.3) * 0.22), animation: `hotpot-twinkle ${2.4 + i * 0.7}s ease-in-out ${i * 0.5}s infinite`, willChange: 'transform, opacity' }}>
                <Sparkle4 size={lay.s * 0.03} />
              </div>
            ))}
          </motion.div>
          {/* the far hills, pale in the glow */}
          <motion.div style={{ ...layerBox(lay.W + lay.P * SPEED.far2), x: far2 }}>
            <Far2 w={lay.W + lay.P * SPEED.far2} yF={lay.yF} fh={lay.fh} s={lay.s} />
          </motion.div>
          {/* the river: flat bands of deep blue */}
          <div style={{ position: 'absolute', left: 0, right: 0, top: lay.yF, bottom: 0, background: '#3A3486' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: lay.yF, height: lay.s * 0.035, background: '#4A4398' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: lay.yF + lay.s * 0.1, height: lay.s * 0.02, background: '#433D91' }} />
          {/* the far city */}
          <motion.div style={{ ...layerBox(lay.W + lay.P * SPEED.far), x: far }}>
            <FarHills w={lay.W + lay.P * SPEED.far} yF={lay.yF} fh={lay.fh} s={lay.s} />
            <Poke
              name="city"
              still={still}
              sound={() => {
                sounds.sparkle()
                void say(L.hotpot.factCity, { interrupt: false })
              }}
              move={BLINK}
              style={{ left: 0, top: 0, width: lay.W + lay.P * SPEED.far, height: lay.yF - lay.s * 0.02, clipPath: `inset(${Math.max(0, lay.yF - lay.fh * 1.25)}px 0 0 0)` }}
            >
              <FarWindows w={lay.W + lay.P * SPEED.far} yF={lay.yF} fh={lay.fh} s={lay.s} />
            </Poke>
          </motion.div>
          {/* the moon, in front of the far city's tap area */}
          <motion.div style={{ ...layerBox(lay.W + lay.P * SPEED.sky), x: sky, zIndex: 1 }}>
            <Poke name="moon" still={still} sound={isfx.twinkle} move={TWINKLE} style={{ left: lay.W * (lay.W > lay.H ? 0.6 : 0.78), top: `calc(var(--top-clear, 96px) + max(${lay.W > lay.H ? 12 : 8}cqh, 64px))`, width: lay.s * 0.13, height: lay.s * 0.13 }}>
              <Moon />
            </Poke>
          </motion.div>
          {/* boats on the river */}
          <motion.div style={{ ...layerBox(lay.W + lay.P * SPEED.mid), x: mid, zIndex: 1 }}>
            <RiverBoat lay={lay} still={still} />
          </motion.div>
          {/* the near banks: platform, stations, cable, Nai Nai's house, the cabins, the friends */}
          <motion.div style={{ ...layerBox(lay.world), x: near, zIndex: 2 }}>
            <NearDrawing lay={lay} />
            <NearPokes lay={lay} still={still} />
            <motion.div style={{ position: 'absolute', left: 0, top: 0, width: lay.cw * 0.7, height: lay.ch * 0.7, x: backX, y: backY, willChange: 'transform' }}>
              <Cabin back />
            </motion.div>
            <Door lay={lay} open={doorOpen} glow={doorGlow} onTap={onDoor} still={still} />
            <CableCar lay={lay} x={carX} y={carY} riders={riders} glow={carGlow} onTap={onCar} still={still} />
            {children?.(lay)}
          </motion.div>
        </>
      )}
    </div>
  )
}

/** The sky in flat bands, from deep blue overhead to the lavender glow over the city. */
const Sky = memo(function Sky({ lay }: { lay: CityLayout }) {
  // The bands get thinner toward the horizon.
  const top = lay.yF
  const edges = [0, 0.3, 0.48, 0.6, 0.7, 0.78, 0.85, 0.91, 0.96, 1].map((u) => u * top)
  return (
    <div aria-hidden style={{ position: 'absolute', left: 0, right: 0, top: 0, height: top, pointerEvents: 'none' }}>
      {SKY.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: edges[i], height: edges[i + 1] - edges[i] + 1, background: c }} />
      ))}
    </div>
  )
})

/** The boat on the river, bobbing, and a little one far off. */
function RiverBoat({ lay, still }: { lay: CityLayout; still?: boolean }) {
  const { s, W, BL, yF, H } = lay
  const bw = 0.22 * s
  const x = Math.max(BL + 0.16 * s, (BL + 0.16 * s + W) / 2 - bw / 2)
  const water = yF + (H - yF) * 0.55
  return (
    <>
      <motion.div animate={{ y: [0, -s * 0.006, 0], rotate: [0, -1.2, 0.8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'absolute', left: x, top: water - bw * 0.47, width: bw, willChange: 'transform' }}>
        <Poke name="boat" still={still} sound={isfx.toot} move={TOOT} style={{ position: 'relative', width: '100%' }}>
          <Boat />
        </Poke>
      </motion.div>
      {/* the lights of the boat in the water */}
      {[0.12, 0.38, 0.62].map((u, i) => (
        <div key={i} style={{ position: 'absolute', left: x + bw * u, top: water + s * (0.012 + i * 0.008), width: bw * 0.18, height: s * 0.006, borderRadius: s * 0.003, background: LIT, opacity: 0.5, pointerEvents: 'none' }} />
      ))}
    </>
  )
}

/** What she can poke on the banks: the lanterns, the station cat, the house's lanterns; plus the chimney's steam. */
function NearPokes({ lay, still }: { lay: CityLayout; still?: boolean }) {
  const { s, gy, BL, hx, hw } = lay
  // A string of lanterns along the left platform, between a post and the station.
  const a = Math.max(0.03 * s, BL - 1.0 * s)
  const b = BL - 0.3 * s
  const yS = gy - 0.4 * s
  const lh = 0.085 * s
  const strY = (u: number) => yS + 0.03 * s * 4 * u * (1 - u)
  const string = [0.2, 0.5, 0.8].map((u) => ({ x: lerp(a, b, u), y: strY(u) }))
  const house = (x: number, y: number) => ({ x: hx + (x / 300) * hw, y: gy - hw + (y / 300) * hw })
  const houseLanterns = [house(58, 204), house(250, 204)]
  const chimney = house(225, 14)
  const swing = (k: number): TargetAndTransition => ({ rotate: [-2 - k, 2 + k], transition: { duration: 2.6 + k, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' } })
  return (
    <>
      {/* Nai Nai's house (the door is drawn over it) and the steam from her chimney */}
      <div style={{ position: 'absolute', left: hx, top: gy - hw, width: hw, height: hw, pointerEvents: 'none' }}>
        <House />
      </div>
      <div style={{ position: 'absolute', left: chimney.x - 0.02 * s, top: chimney.y - 0.08 * s }}>
        <Steam size={0.04 * s} />
      </div>
      <svg width={lay.world} height={lay.H} aria-hidden style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }}>
        <rect x={f(a - 0.008 * s)} y={f(yS - 0.02 * s)} width={f(0.016 * s)} height={f(gy - yS + 0.02 * s)} rx={f(0.008 * s)} fill="#3B3278" />
        <circle cx={f(a)} cy={f(yS - 0.02 * s)} r={f(0.014 * s)} fill={LIT} />
        <path d={`M${f(a)} ${f(yS)} Q${f((a + b) / 2)} ${f(yS + 0.06 * s)} ${f(b)} ${f(yS)}`} stroke="#2A2460" strokeWidth={f(0.004 * s)} fill="none" />
      </svg>
      {[...string.map((p) => ({ ...p, h: lh })), ...houseLanterns.map((p) => ({ ...p, h: lh * 0.95 }))].map((p, i) => (
        <motion.div key={i} animate={swing(i % 3)} style={{ position: 'absolute', left: p.x - p.h * 0.31, top: p.y, height: p.h, width: p.h * 0.625, transformOrigin: '50% 0%', willChange: 'transform' }}>
          <Poke name="lantern" still={still} sound={hsfx.lantern} move={SWING} style={{ inset: 0, transformOrigin: '50% 0%' }}>
            <Lantern />
          </Poke>
        </motion.div>
      ))}
      <Poke name="cat" still={still} sound={hsfx.hop} move={CAT_HOP} style={{ left: BL - 0.24 * s, top: gy - 0.3 * s - 0.068 * s, height: 0.07 * s, transformOrigin: '50% 100%' }}>
        <Cat />
      </Poke>
    </>
  )
}

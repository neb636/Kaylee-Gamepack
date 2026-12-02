// The old olive tree, drawn by hand in code (docs/art.md: no generated pictures in this level). It is scenery, so it is
// in the game shelf's flat look (src/world/shelf/STYLE.md): no outlines, a base, a shade and a light tone. The sun
// stands on the right of the grove, so the shade falls on the left and on the undersides.
// Its three boughs ARE the combing paths: the drawing is built from `BRANCHES`, so the rake always runs along the wood.
import { memo, type CSSProperties } from 'react'

export type Pt = [number, number]

/** The tree's box. Its foot stands on the bottom edge. */
export const TREE_W = 1000
export const TREE_H = 843
/** Each bough from the trunk outward: the rake's path, and the line the wood is drawn along. */
export const BRANCHES: Pt[][] = [
  [[430, 510], [340, 466], [262, 440], [190, 413], [132, 372], [84, 322]],
  [[592, 350], [566, 262], [516, 200], [452, 156], [382, 122]],
  [[598, 476], [680, 449], [760, 431], [830, 398], [880, 356], [918, 300]],
]

const BARK = '#B99C84'
const BARK_SHADE = '#987A6B'
const BARK_LIGHT = '#DBC6AE'
const HOLLOW = '#7B5F56'
const LEAF = '#9CC29B'
const LEAF_SHADE = '#76A382'
const LEAF_LIGHT = '#C8E4C0'

const f = (n: number) => +n.toFixed(1)

/** A small seeded random, so the tree is the same tree every time. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A smooth line through the points (Catmull-Rom). */
function smooth(pts: Pt[], per = 6): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(pts.length - 1, i + 2)]
    for (let k = 0; k < per; k++) {
      const t = k / per
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t)) as Pt)
    }
  }
  out.push(pts[pts.length - 1])
  return out
}

/** A ribbon of wood along a spine. `width(t)` is its width at t (0..1 along it). `band(a, b)` is the strip between two
 *  offsets across it: -1 is the edge on the left of the way it grows, +1 the edge on the right. */
function ribbon(spine: Pt[], width: (t: number) => number) {
  const pts = smooth(spine)
  const n = pts.length
  const len = [0]
  for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const rows = pts.map(([x, y], i) => {
    const a = pts[Math.max(0, i - 1)]
    const b = pts[Math.min(n - 1, i + 1)]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    return { x, y, nx: (b[1] - a[1]) / l, ny: -(b[0] - a[0]) / l, hw: width(len[i] / len[n - 1]) / 2 }
  })
  const side = (k: number) => rows.map((r) => `${f(r.x + r.nx * r.hw * -k)} ${f(r.y + r.ny * r.hw * -k)}`)
  const band = (a: number, b: number) => `M${[...side(a), ...side(b).reverse()].join('L')}Z`
  const at = (t: number) => {
    const d = t * len[n - 1]
    let i = 1
    while (i < n - 1 && len[i] < d) i++
    return rows[i]
  }
  return { band, at }
}

/** Width along a ribbon from a few (t, width) stops. */
const stops = (list: [number, number][]) => (t: number) => {
  let i = 1
  while (i < list.length - 1 && list[i][0] < t) i++
  const [t0, w0] = list[i - 1]
  const [t1, w1] = list[i]
  return w0 + (w1 - w0) * Math.max(0, Math.min(1, (t - t0) / (t1 - t0)))
}

// The trunk twists up from the foot and carries on as the middle bough; the two side boughs grow out of it.
const TRUNK = ribbon([[506, 843], [506, 800], [494, 752], [520, 690], [494, 620], [520, 540], [552, 452], [580, 388], ...BRANCHES[1]], stops([[0, 290], [0.07, 216], [0.24, 176], [0.4, 150], [0.56, 96], [0.7, 58], [0.86, 34], [1, 14]]))
const LEFT = ribbon([[524, 580], [476, 540], ...BRANCHES[0]], stops([[0, 116], [0.2, 90], [0.6, 52], [1, 16]]))
const RIGHT = ribbon([[528, 556], [566, 506], ...BRANCHES[2]], stops([[0, 112], [0.2, 86], [0.6, 50], [1, 16]]))

interface Clump {
  x: number
  y: number
  r: number
}
/** Leaves grow in round clumps on top of each bough (a near row and a crown above it), so the olives can hang
 *  underneath in the open. */
const CLUMPS: Clump[] = (() => {
  const rnd = seeded(7)
  const out: Clump[] = []
  const grow = (r: ReturnType<typeof ribbon>, ts: number[], lift: number, size: number) =>
    ts.forEach((t) => {
      const p = r.at(t)
      // The side of the bough that faces up.
      const up = p.ny < 0 ? 1 : -1
      const d = lift + rnd() * 26
      out.push({ x: p.x + p.nx * up * d + (rnd() - 0.5) * 30, y: p.y + p.ny * up * d - 6, r: size + rnd() * 22 })
    })
  for (const [r, from] of [[LEFT, 0.34], [RIGHT, 0.34], [TRUNK, 0.64]] as const) {
    const span = (n: number, a: number, b: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1))
    grow(r, span(r === TRUNK ? 4 : 5, from + 0.08, 0.96), 124, 62)
    grow(r, span(r === TRUNK ? 5 : 7, from, 1.02), 52, 72)
  }
  return out
})()

/** One long olive leaf from (0, 0), pointing right. */
const LEAF_D = 'M0 0Q22-14 50 0Q22 14 0 0Z'
const LEAVES = (() => {
  const rnd = seeded(23)
  const out: { x: number; y: number; a: number; tone: string; s: number }[] = []
  CLUMPS.forEach((c) => {
    // Leaf tips poking out round the edge, so it reads as an olive tree and not a round bush.
    const n = 7
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + rnd() * 0.6
      const down = Math.sin(a) > 0.3
      out.push({ x: c.x + Math.cos(a) * c.r * 0.7, y: c.y + Math.sin(a) * c.r * 0.7, a: (a * 180) / Math.PI + (rnd() - 0.5) * 90, tone: down ? LEAF_SHADE : LEAF, s: 0.8 + rnd() * 0.3 })
    }
    // And leaves lying on the clump: the silver side and the shaded side.
    for (let k = 0; k < 6; k++) {
      const a = rnd() * Math.PI * 2
      const d = rnd() * c.r * 0.6
      out.push({ x: c.x + Math.cos(a) * d - 22, y: c.y + Math.sin(a) * d, a: rnd() * 100 - 50, tone: k % 2 ? LEAF_LIGHT : LEAF_SHADE, s: 0.7 + rnd() * 0.35 })
    }
  })
  return out
})()

/** The old olive tree. It fills its box (1000 : 843) and stands on the box's bottom edge. */
export const OliveTree = memo(function OliveTree({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox={`0 0 ${TREE_W} ${TREE_H}`} aria-hidden style={{ display: 'block', width: '100%', height: '100%', overflow: 'visible', ...style }}>
      <ellipse cx="510" cy="838" rx="300" ry="22" fill="#4B3A8C" opacity="0.14" />
      {/* the leaves, behind the wood */}
      {CLUMPS.map((c, i) => (
        <circle key={i} cx={f(c.x - 9)} cy={f(c.y + 13)} r={f(c.r)} fill={LEAF_SHADE} />
      ))}
      {CLUMPS.map((c, i) => (
        <circle key={i} cx={f(c.x)} cy={f(c.y)} r={f(c.r * 0.95)} fill={LEAF} />
      ))}
      {CLUMPS.map((c, i) => (
        <circle key={i} cx={f(c.x + c.r * 0.2)} cy={f(c.y - c.r * 0.26)} r={f(c.r * 0.56)} fill={LEAF_LIGHT} opacity="0.55" />
      ))}
      {LEAVES.map((l, i) => (
        <path key={i} d={LEAF_D} fill={l.tone} transform={`translate(${f(l.x)} ${f(l.y)}) rotate(${f(l.a)}) scale(${f(l.s)})`} />
      ))}
      {/* the side boughs, then the trunk over where they join it */}
      <path d={LEFT.band(-1, 1)} fill={BARK} />
      <path d={LEFT.band(-1, -0.25)} fill={BARK_SHADE} />
      <path d={LEFT.band(0.45, 0.8)} fill={BARK_LIGHT} opacity="0.85" />
      <path d={RIGHT.band(-1, 1)} fill={BARK} />
      <path d={RIGHT.band(0.25, 1)} fill={BARK_SHADE} />
      <path d={RIGHT.band(-0.8, -0.45)} fill={BARK_LIGHT} opacity="0.85" />
      {/* the roots spread on the soil */}
      <path d="M318 843C376 838 408 806 420 756L604 756C616 806 650 838 706 843Z" fill={BARK} />
      <path d="M318 843C376 838 408 806 420 756L470 756C464 800 452 830 432 843Z" fill={BARK_SHADE} />
      <path d="M560 843C570 826 590 818 612 822" fill="none" stroke={BARK_SHADE} strokeWidth="8" strokeLinecap="round" opacity="0.8" />
      <path d={TRUNK.band(-1, 1)} fill={BARK} />
      <path d={TRUNK.band(-1, -0.3)} fill={BARK_SHADE} />
      <path d={TRUNK.band(0.5, 0.82)} fill={BARK_LIGHT} opacity="0.85" />
      {/* the twist of old bark, and two hollows */}
      <path d="M462 806C484 764 470 716 492 676M548 780C560 730 540 694 552 648M496 602C504 566 522 548 546 520M586 700C596 660 580 630 590 596" fill="none" stroke={BARK_SHADE} strokeWidth="9" strokeLinecap="round" opacity="0.75" />
      <ellipse cx="530" cy="628" rx="24" ry="34" fill={HOLLOW} transform="rotate(12 530 628)" />
      <path d="M510 610C516 588 540 584 554 600" fill="none" stroke={BARK_LIGHT} strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="486" cy="748" rx="15" ry="21" fill={HOLLOW} transform="rotate(-10 486 748)" />
      <path d="M474 734C478 722 492 720 500 730" fill="none" stroke={BARK_LIGHT} strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
})

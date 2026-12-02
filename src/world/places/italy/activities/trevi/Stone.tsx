// The aqueduct valley drawn in SVG (side elevation). What she plays with keeps Italy's warm-brown ink line and flat
// travertine fills: the arches (every one exactly one arch wide), the stone channel on top, the spring's rocks. The
// land is scenery, so it is drawn in the game shelf's flat look with no outline (a base, a shade and a light tone):
// the terrain and the near road. The far view behind is Valley.tsx.
import type { ReactNode } from 'react'
import { INK } from '../../puppets/ink'
import { depth, lineY, TROUGH, type Geom } from './geom'

export const STONE = '#F4E3C3'
export const STONE_SHADE = '#E8CFA4'
export const GROOVE_DRY = '#D9BE92'
export const WATER = '#8FD3F5'
export const WATER_DEEP = '#6EC3E6'
const GRASS = '#A9D46C'
const GRASS_SHADE = '#9BC95F'
const GRASS_LIP = '#C6E48A'
const TUFT = '#7DB552'

const f = (n: number) => n.toFixed(1)

/** Line width for things drawn at arch width w. */
export const inkW = (w: number) => Math.max(2.2, w * 0.032)

/**
 * One Roman arch, w wide, h tall (top at y = 0), standing on y = h. `foot` extends the piers further down (the
 * terrain hides whatever is underground, so an arch on a slope looks planted in it).
 */
export function ArchShape({ w, h, foot = 0 }: { w: number; h: number; foot?: number }) {
  const sw = inkW(w)
  const thin = sw * 0.7
  const p = w * 0.24 // pier width
  const r = (w - 2 * p) / 2
  const cornice = w * 0.14
  const frieze = w * 0.085
  const ring = w * 0.1
  const crownIn = cornice + frieze + w * 0.05 + ring // top of the opening
  const ys = crownIn + r // spring line (where the round part starts)
  const bottom = h + foot
  const impost = w * 0.065
  const body = `M0 0 H${f(w)} V${f(bottom)} H${f(w - p)} V${f(ys)} A${f(r)} ${f(r)} 0 0 0 ${f(p)} ${f(ys)} V${f(bottom)} H0 Z`
  // Pier courses: horizontal joints, alternate courses shaded and split in two.
  const course = w * 0.17
  const courses: ReactNode[] = []
  let i = 0
  for (let y = ys + impost; y < bottom; y += course, i++) {
    const y1 = Math.min(bottom, y + course)
    for (const x of [0, w - p]) {
      if (i % 2 === 1) courses.push(<rect key={`s${x}-${i}`} x={x} y={y} width={p} height={y1 - y} fill={STONE_SHADE} />)
      courses.push(<path key={`j${x}-${i}`} d={`M${f(x)} ${f(y)} H${f(x + p)}${i % 2 === 0 ? ` M${f(x + p / 2)} ${f(y)} V${f(y1)}` : ''}`} stroke={INK} strokeWidth={thin} />)
    }
  }
  // Voussoirs: the wedge stones around the opening.
  const n = 7
  const wedges = Array.from({ length: n - 1 }, (_, k) => {
    const a = Math.PI * ((k + 1) / n)
    const cx = w / 2
    return `M${f(cx - Math.cos(a) * r)} ${f(ys - Math.sin(a) * r)} L${f(cx - Math.cos(a) * (r + ring))} ${f(ys - Math.sin(a) * (r + ring))}`
  }).join(' ')
  const ringPath = `M${f(p - ring)} ${f(ys)} A${f(r + ring)} ${f(r + ring)} 0 0 1 ${f(w - p + ring)} ${f(ys)} H${f(w - p)} A${f(r)} ${f(r)} 0 0 0 ${f(p)} ${f(ys)} Z`
  const friezeJoints = Array.from({ length: 5 }, (_, k) => `M${f((w * (k + 0.5 + (k % 2) * 0.15)) / 5)} ${f(cornice)} V${f(cornice + frieze)}`).join(' ')
  return (
    <g>
      <path d={body} fill={STONE} fillRule="evenodd" />
      {courses}
      {/* Spandrels: a darker block in each corner beside the ring. */}
      <path d={`M0 ${f(cornice + frieze)} H${f(p * 0.62)} V${f(ys - r * 0.2)} H0 Z M${f(w)} ${f(cornice + frieze)} H${f(w - p * 0.62)} V${f(ys - r * 0.2)} H${f(w)} Z`} fill={STONE_SHADE} stroke={INK} strokeWidth={thin} />
      <path d={ringPath} fill={STONE} stroke={INK} strokeWidth={thin} strokeLinejoin="round" />
      <path d={wedges} stroke={INK} strokeWidth={thin} strokeLinecap="round" />
      {/* Imposts: the ledges the arch springs from. */}
      <rect x={0} y={ys} width={p + w * 0.035} height={impost} rx={impost * 0.3} fill={STONE_SHADE} stroke={INK} strokeWidth={thin} />
      <rect x={w - p - w * 0.035} y={ys} width={p + w * 0.035} height={impost} rx={impost * 0.3} fill={STONE_SHADE} stroke={INK} strokeWidth={thin} />
      {/* Frieze row and cornice blocks. */}
      <rect x={0} y={cornice} width={w} height={frieze} fill={STONE_SHADE} />
      <path d={friezeJoints} stroke={INK} strokeWidth={thin} />
      <path d={`M0 ${f(cornice + frieze)} H${f(w)}`} stroke={INK} strokeWidth={thin} />
      <rect x={0} y={0} width={w} height={cornice} fill={STONE} stroke={INK} strokeWidth={thin} />
      <path d={`M${f(w * 0.36)} 0 V${f(cornice)} M${f(w * 0.71)} 0 V${f(cornice)}`} stroke={INK} strokeWidth={thin} />
      <path d={body} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    </g>
  )
}

/** A standalone arch (tray, dragging). */
export function ArchSvg({ w, h }: { w: number; h: number }) {
  const pad = inkW(w)
  return (
    <svg width={w} height={h} viewBox={`${-pad / 2} ${-pad / 2} ${w + pad} ${h + pad}`} style={{ display: 'block', overflow: 'visible' }}>
      <ArchShape w={w} h={h} />
    </svg>
  )
}

/** Dotted outline of the arch that belongs in a gap. */
export function GapOutline({ w, h, glow }: { w: number; h: number; glow?: boolean }) {
  const p = w * 0.24
  const r = (w - 2 * p) / 2
  const ys = w * 0.14 + w * 0.085 + w * 0.05 + w * 0.1 + r
  const d = `M0 0 H${f(w)} V${f(h)} H${f(w - p)} V${f(ys)} A${f(r)} ${f(r)} 0 0 0 ${f(p)} ${f(ys)} V${f(h)} H0 Z`
  const sw = inkW(w)
  return (
    <g>
      <path d={d} fill={glow ? 'rgba(255,226,122,.55)' : 'rgba(255,255,255,.35)'} stroke={glow ? '#FFC83D' : '#fff'} strokeWidth={sw * (glow ? 2.4 : 1.6)} strokeLinejoin="round" />
      <path d={d} fill="none" stroke={INK} strokeWidth={sw * 0.9} strokeDasharray={`${f(sw * 2.4)} ${f(sw * 2)}`} strokeLinecap="round" strokeLinejoin="round" opacity={0.75} />
    </g>
  )
}

/** The low stone wall under the channel where it runs on the ground (on the hill). Drawn behind the terrain. */
export function TroughWall({ g, x0, x1 }: { g: Geom; x0: number; x1: number }) {
  const { A } = g
  const sw = inkW(A)
  const steps = Math.max(2, Math.ceil((x1 - x0) * 8))
  const pts: string[] = []
  for (let i = steps; i >= 0; i--) {
    const x = x0 + ((x1 - x0) * i) / steps
    pts.push(`${f(x * A)} ${f(lineY(g, x) + (depth(x) + 0.4) * A)}`)
  }
  const b0 = lineY(g, x0)
  const b1 = lineY(g, x1)
  const d = `M${f(x0 * A)} ${f(b0)} L${f(x1 * A)} ${f(b1)} L${pts.join(' L')} Z`
  let joints = ''
  for (let x = Math.ceil(x0 * 3) / 3; x < x1; x += 1 / 3) joints += `M${f(x * A)} ${f(lineY(g, x))} V${f(lineY(g, x) + (depth(x) + 0.4) * A)} `
  for (let r = 1; r <= 4; r++) joints += `M${f(x0 * A)} ${f(b0 + r * 0.2 * A)} L${f(x1 * A)} ${f(b1 + r * 0.2 * A)} `
  return (
    <g>
      <path d={d} fill={STONE_SHADE} />
      <path d={joints} stroke={INK} strokeWidth={sw * 0.6} opacity={0.7} />
      <path d={d} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    </g>
  )
}

/** The stone channel from world x0 to x1, sitting on the arch line (side view: a stone trough whose water groove shows
 *  as a band along the top). */
export function Trough({ g, x0, x1 }: { g: Geom; x0: number; x1: number }) {
  const { A } = g
  const sw = inkW(A)
  const t = TROUGH * A
  const X0 = x0 * A
  const X1 = x1 * A
  const b0 = lineY(g, x0)
  const b1 = lineY(g, x1)
  const joints: string[] = []
  for (let x = Math.ceil(x0 * 2) / 2; x < x1; x += 0.5) joints.push(`M${f(x * A)} ${f(lineY(g, x) - t * 0.45)} V${f(lineY(g, x))}`)
  return (
    <g>
      <path d={`M${f(X0)} ${f(b0)} L${f(X1)} ${f(b1)} L${f(X1)} ${f(b1 - t)} L${f(X0)} ${f(b0 - t)} Z`} fill={STONE} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <path d={`M${f(X0 + sw)} ${f(b0 - t * 0.62)} L${f(X1 - sw)} ${f(b1 - t * 0.62)}`} stroke={GROOVE_DRY} strokeWidth={t * 0.36} strokeLinecap="round" />
      <path d={joints.join(' ')} stroke={INK} strokeWidth={sw * 0.6} strokeLinecap="round" />
    </g>
  )
}

/** The terrain (hill, valleys, land toward Rome) from world x0 to x1, filled down to `bottom` px. Scenery: no outline,
 *  a lit lip along the top, a deeper green lower down, tufts and flowers in flat tones. */
export function Terrain({ g, x0, x1, bottom, floor }: { g: Geom; x0: number; x1: number; bottom: number; floor: number }) {
  const { A } = g
  const pts: string[] = []
  const low: string[] = []
  for (let x = x0; x <= x1 + 1e-6; x += 0.05) {
    const y = lineY(g, x) + depth(x) * A
    pts.push(`${f(x * A)} ${f(y)}`)
    low.push(`${f(x * A)} ${f(y + A * (0.95 + Math.sin(x * 1.7 + 0.6) * 0.16 + Math.sin(x * 0.63) * 0.1))}`)
  }
  const edge = `M${pts.join(' L')}`
  const close = ` L${f(x1 * A)} ${f(bottom)} L${f(x0 * A)} ${f(bottom)} Z`
  const tufts = [-1.1, 0.0, 1.6, 2.15, 3.6, 4.7, 6.0, 7.9, 8.7, 9.6, 10.8, 12.3, 13.6].filter((x) => x > x0 && x < x1)
  // Meadow life below the ridge line: grass tufts and little flowers scattered down the slopes (never on the road).
  const meadow = Array.from({ length: 60 }, (_, i) => ({ x: -1.5 + ((i * 0.618034) % 1) * 15, below: 0.55 + ((i * 0.381966 * 7) % 1) * 3.2, flower: i % 3 === 0, hue: i % 2 }))
    .map((m) => ({ ...m, X: m.x * A, Y: lineY(g, m.x) + (depth(m.x) + m.below) * A }))
    .filter((m) => m.Y < floor - A * 0.3)
  const tuft = (X: number, Y: number, s: number) => `M${f(X - s)} ${f(Y)} q${f(-s * 0.2)} ${f(-s)} ${f(-s * 0.7)} ${f(-s * 1.5)} M${f(X)} ${f(Y)} q0 ${f(-s * 1.2)} 0 ${f(-s * 2)} M${f(X + s)} ${f(Y)} q${f(s * 0.2)} ${f(-s)} ${f(s * 0.7)} ${f(-s * 1.5)}`
  return (
    <g>
      <path d={edge + close} fill={GRASS} />
      <path d={`M${low.join(' L')}${close}`} fill={GRASS_SHADE} />
      <path d={edge} transform={`translate(0 ${f(A * 0.06)})`} fill="none" stroke={GRASS_LIP} strokeWidth={A * 0.12} strokeLinejoin="round" strokeLinecap="round" />
      <path d={tufts.map((x) => tuft(x * A, lineY(g, x) + depth(x) * A + A * 0.2, A * 0.09)).join(' ')} stroke={TUFT} strokeWidth={A * 0.034} strokeLinecap="round" fill="none" />
      <path d={meadow.filter((m) => !m.flower).map((m) => tuft(m.X, m.Y, A * 0.08)).join(' ')} stroke={TUFT} strokeWidth={A * 0.03} strokeLinecap="round" fill="none" />
      {meadow.filter((m) => m.flower).map((m, i) => {
        const s = A * 0.085
        return (
          <g key={i} transform={`translate(${f(m.X)} ${f(m.Y)})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx={0} cy={-s * 0.72} rx={s * 0.5} ry={s * 0.68} transform={`rotate(${a})`} fill={m.hue ? (a > 100 && a < 250 ? '#FF9CC2' : '#FFB8D4') : a > 100 && a < 250 ? '#F3E6DA' : '#FFFBF5'} />
            ))}
            <circle r={s * 0.4} fill="#FFD75E" />
          </g>
        )
      })}
    </g>
  )
}

/** The near road along the bottom, where the arches wait and the friends stand. */
export function Road({ W, top, H, A }: { W: number; top: number; H: number; A: number }) {
  const pebbles = Array.from({ length: Math.ceil(W / (A * 0.9)) }, (_, i) => ({ x: (i + 0.3 + ((i * 37) % 10) / 20) * A * 0.9, y: top + (H - top) * (0.5 + ((i * 53) % 7) / 20), r: A * (0.05 + ((i * 29) % 5) / 120) }))
  return (
    <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} aria-hidden>
      <rect x={-10} y={top - A * 0.05} width={W + 20} height={A * 0.07} fill={GRASS_SHADE} />
      <rect x={-10} y={top} width={W + 20} height={H - top + 10} fill="#F1DDB5" />
      <rect x={-10} y={top} width={W + 20} height={A * 0.05} fill="#FBEFD2" />
      {pebbles.map((p, i) => (
        <g key={i}>
          <ellipse cx={p.x} cy={p.y} rx={p.r * 1.4} ry={p.r} fill="#DCC396" />
          <ellipse cx={p.x - p.r * 0.2} cy={p.y - p.r * 0.25} rx={p.r * 1.05} ry={p.r * 0.62} fill="#E9D4AC" />
        </g>
      ))}
    </svg>
  )
}

/** The spring's rocks on the hilltop: mossy boulders with a dark little hollow where the water will come out. She taps
 *  them, so they have the ink line. Drawn in a 130 x 74 box (ROCK in geom.ts); the gap is at x = 67. */
export function SpringRock() {
  const ink = { stroke: INK, strokeWidth: 3.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
  const thin = { ...ink, strokeWidth: 2.2 }
  const flower = (x: number, y: number, tone: string) => (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={0} cy={-3.2} r={2.6} transform={`rotate(${a})`} fill={tone} {...thin} strokeWidth={1.4} />
      ))}
      <circle r={2} fill="#FFD75E" {...thin} strokeWidth={1.2} />
    </g>
  )
  return (
    <g>
      {/* Ferns behind. */}
      <path d="M4 73C-2 64 0 54 6 48C11 56 12 66 10 73Z M122 73C130 66 132 56 128 50C121 56 117 65 118 73Z" fill="#7CC27A" {...thin} />
      {/* The big rock at the back, with its mossy top. */}
      <path d="M36 73C30 54 36 28 50 17C62 8 84 9 95 19C106 30 108 54 102 73Z" fill="#CFC8E0" {...ink} />
      <path d="M95 19C106 30 108 54 102 73H90C98 56 98 34 88 14C91 15 93 17 95 19Z" fill="#B5AED0" />
      <path d="M45 38C47 30 52 24 59 21" fill="none" stroke="#E7E3F2" strokeWidth="5" strokeLinecap="round" />
      <path d="M50 17C62 8 84 9 95 19C91 24 86 20 82 25C77 19 72 26 67 21C62 26 56 22 50 17Z" fill="#8ED081" {...ink} />
      {/* The dark gap between the two front rocks: the water comes out here. */}
      <path d="M56 73L61 50C63 43 71 43 73 50L79 73Z" fill="#5E4F7A" {...ink} />
      <path d="M62 73L65 56C66 52 69 52 70 56L73 73Z" fill="#473A60" />
      {/* Low rocks at the sides, then the two front rocks. */}
      <path d="M6 73C3 64 7 54 17 52C27 50 34 58 33 67C33 70 32 72 31 73Z" fill="#D9D3E6" {...ink} />
      <path d="M104 73C103 66 107 60 114 60C121 60 126 66 124 73Z" fill="#D9D3E6" {...ink} />
      <path d="M116 60C122 61 126 67 124 73H117C120 69 120 64 116 60Z" fill="#BCB6D6" />
      <path d="M28 73C25 62 30 50 41 47C52 44 62 50 63 60C64 66 62 70 60 73Z" fill="#E2DDEE" {...ink} />
      <path d="M52 48C59 50 63 55 63 60C64 66 62 70 60 73H50C55 66 56 56 52 48Z" fill="#BCB6D6" />
      <path d="M33 61C34 56 38 52 43 51" fill="none" stroke="#F7F5FB" strokeWidth="4" strokeLinecap="round" />
      <path d="M28 73C25 62 30 50 41 47C52 44 62 50 63 60C64 66 62 70 60 73" fill="none" {...ink} />
      <path d="M75 73C72 64 75 52 85 49C96 46 107 54 107 64C107 68 106 71 104 73Z" fill="#E2DDEE" {...ink} />
      <path d="M97 51C104 54 108 59 107 64C107 68 106 71 104 73H95C100 67 101 58 97 51Z" fill="#BCB6D6" />
      <path d="M80 62C81 57 84 54 88 53" fill="none" stroke="#F7F5FB" strokeWidth="4" strokeLinecap="round" />
      <path d="M75 73C72 64 75 52 85 49C96 46 107 54 107 64C107 68 106 71 104 73" fill="none" {...ink} />
      <path d="M33 49C38 45 46 45 52 48C49 52 46 49 43 53C40 49 37 52 33 49Z" fill="#A5DC93" {...thin} />
      {flower(60, 14, '#FFB8D4')}
      {flower(92, 47, '#FFF7F0')}
      {flower(14, 53, '#FFB8D4')}
    </g>
  )
}

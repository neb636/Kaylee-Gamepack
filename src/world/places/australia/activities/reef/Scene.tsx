// The Great Barrier Reef, drawn by hand in the flat look of the game shelf (src/world/shelf/STYLE.md): no outlines, a
// base, a shade and a light tone, light from the top left, far things paler and bluer. The friends who live here
// (puppets/reef.tsx, puppets/Shelly.tsx) are drawn the same way, brighter than their reef, so they stand out from it.
//
// The picture is drawn for the box it is in, never stretched: the short side of the box is 1000 units and the long
// side is whatever the screen makes it. Everything is placed from layout.ts, the same numbers the game puts its
// friends at, so the anemone is always under the clownfish and the cave is always round the octopus.
//
// ReefWater is the sea itself (it fills the screen); ReefFloor is the reef and the sand (it fills the play box, from
// under the prompt down to the bottom of the screen). Both are still pictures on their own layers. What sways or
// swims (ReefLife, Anemone, the weeds) is a small picture of its own that only ever moves as a whole.
import { memo, useRef, type CSSProperties, type ReactNode } from 'react'
import { useElementSize } from '../../../../../sdk'
import { REEF_LEFT, REEF_MID, REEF_RIGHT, SAND, WEEDS, type Pt } from './layout'

export const T = {
  seaTop: '#C9F3F3',
  seaHigh: '#8ADFEA',
  sea: '#5CCAE3',
  seaDeep: '#3FB0DA',
  far: '#4DBBDD',
  farther: '#62C8E2',
  sand: '#F7E1B2',
  sandLight: '#FFF4D8',
  sandShade: '#EACB90',
  rock: '#B5ABF0',
  rockShade: '#9285DE',
  rockLight: '#D8D1FB',
  rockDeep: '#6E5FC4',
  hollow: '#4A3D8F',
  pink: { base: '#FF8FB8', shade: '#E7699C', light: '#FFC4DA' },
  hot: { base: '#FF5FA2', shade: '#D8367F', light: '#FF9CC8' },
  peach: { base: '#FFB59A', shade: '#F09073', light: '#FFDCCD' },
  butter: { base: '#FBE58A', shade: '#ECC95C', light: '#FFF6CC' },
  mint: { base: '#8FE3C8', shade: '#5CC6A6', light: '#C7F3E4' },
  grape: { base: '#C5A3F5', shade: '#A07FE3', light: '#E4D3FD' },
  orange: { base: '#FFA566', shade: '#E9823F', light: '#FFCFA6' },
  weed: { base: '#4DBF94', shade: '#2F9C7B', light: '#8FE3B8' },
}
type Tone = { base: string; shade: string; light: string }

const f = (n: number) => +n.toFixed(1)

export interface Box {
  W: number
  H: number
}
/** The box of an element in scene units (its short side is 1000), or null until it is measured. */
function useBox(ref: React.RefObject<Element | null>): Box | null {
  const { width, height } = useElementSize(ref)
  const u = Math.min(width, height) / 1000
  return u > 0 ? { W: width / u, H: height / u } : null
}

/** A still picture that fills its parent, on its own layer, drawn once the box is known. */
function Picture({ children, style }: { children: (box: Box) => ReactNode; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null)
  const box = useBox(ref)
  return (
    <div ref={ref} aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', willChange: 'transform', ...style }}>
      {box && (
        <svg viewBox={`0 0 ${f(box.W)} ${f(box.H)}`} width="100%" height="100%" style={{ display: 'block' }}>
          {children(box)}
        </svg>
      )}
    </div>
  )
}

/** A closed shape through `pts` with every corner rounded by `r`. */
function round(pts: Pt[], r: number) {
  const n = pts.length
  let d = ''
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2] = [pts[(i - 1 + n) % n], pts[i], pts[(i + 1) % n]]
    const d1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1
    const d2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) || 1
    const k1 = Math.min(r, d1 / 2) / d1
    const k2 = Math.min(r, d2 / 2) / d2
    d += `${i ? 'L' : 'M'}${f(p1[0] + (p0[0] - p1[0]) * k1)} ${f(p1[1] + (p0[1] - p1[1]) * k1)}Q${f(p1[0])} ${f(p1[1])} ${f(p1[0] + (p2[0] - p1[0]) * k2)} ${f(p1[1] + (p2[1] - p1[1]) * k2)}`
  }
  return `${d}Z`
}
const scaled = (pts: Pt[], { W, H }: Box): Pt[] => pts.map(([x, y]) => [x * W, y * H])

// --- Corals: each is drawn standing on (0, 0), about as tall as its name says, and placed with <At> ----------------

export function At({ x, y, s = 1, flip, children }: { x: number; y: number; s?: number; flip?: boolean; children: ReactNode }) {
  return <g transform={`translate(${f(x)} ${f(y)}) scale(${flip ? -s : s} ${s})`}>{children}</g>
}

const BRANCH = 'M0 4C-2 -40 -10 -70 -34 -112C-44 -130 -46 -150 -40 -170M-6 -52C12 -80 34 -96 40 -132C42 -146 38 -160 30 -172M-22 -92C-40 -100 -58 -98 -70 -84M24 -100C40 -104 58 -116 70 -108M-38 -128C-26 -146 -14 -160 -12 -184M36 -128C48 -140 58 -150 60 -168'
const BRANCH_LIGHT = 'M-8 -30C-10 -60 -18 -84 -38 -116M-44 -136C-46 -148 -45 -158 -42 -166M2 -66C16 -84 30 -100 34 -128M-46 -100C-54 -100 -62 -96 -68 -88M-34 -134C-26 -148 -18 -162 -16 -178'
const BRANCH_TIPS: Pt[] = [[-40, -170], [30, -172], [-70, -84], [70, -108], [-12, -184], [60, -168]]
/** A branching coral, 190 tall. `flat` draws it in one tone (for the far reef). */
export function Branch({ tone, flat }: { tone: Tone; flat?: string }) {
  if (flat) return <path d={BRANCH} fill="none" stroke={flat} strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={BRANCH} stroke={tone.shade} strokeWidth="26" transform="translate(5 3)" />
      <path d={BRANCH} stroke={tone.base} strokeWidth="24" />
      <path d={BRANCH_LIGHT} stroke={tone.light} strokeWidth="6" opacity="0.9" />
      {BRANCH_TIPS.map(([x, y]) => (
        <circle key={`${x}`} cx={x - 2} cy={y - 3} r="5.5" fill={tone.light} stroke="none" />
      ))}
    </g>
  )
}

/** A sea fan, 200 tall. */
export function Fan({ tone }: { tone: Tone }) {
  return (
    <g>
      <path d="M-8 0L-4 -30C-70 -44 -104 -112 -62 -164C-22 -208 52 -200 84 -150C112 -104 76 -42 6 -30L10 0Z" fill={tone.base} />
      <path d="M52 -182C66 -176 76 -164 84 -150C112 -104 76 -42 6 -30L10 0H0L2 -36C50 -60 78 -122 52 -182Z" fill={tone.shade} />
      <g fill="none" stroke={tone.light} strokeWidth="5" strokeLinecap="round" opacity="0.9">
        <path d="M0 -36L-52 -120M0 -36L-22 -166M0 -36L20 -176M0 -36L52 -150M-30 -90L-60 -84M-12 -112L-40 -150M10 -116L44 -112" />
      </g>
    </g>
  )
}

/** A brain coral: a dome 2r wide. */
export function Brain({ r, tone }: { r: number; tone: Tone }) {
  const w = (y: number, from: number, to: number) => {
    let d = `M${f(from * r)} ${f(y * r)}`
    const n = Math.round(((to - from) * r) / 26)
    for (let i = 0; i < n; i++) d += `q${f(((to - from) * r) / n / 2)} ${i % 2 ? 12 : -12} ${f(((to - from) * r) / n)} 0`
    return d
  }
  return (
    <g>
      <path d={`M${-r} 0A${r} ${f(r * 0.82)} 0 0 1 ${r} 0Z`} fill={tone.base} />
      <path d={`M${f(r * 0.3)} ${f(-r * 0.78)}A${r} ${f(r * 0.82)} 0 0 1 ${r} 0H${f(r * 0.5)}C${f(r * 0.66)} ${f(-r * 0.3)} ${f(r * 0.56)} ${f(-r * 0.58)} ${f(r * 0.3)} ${f(-r * 0.78)}Z`} fill={tone.shade} opacity="0.7" />
      <g fill="none" stroke={tone.shade} strokeWidth="6" strokeLinecap="round">
        <path d={w(-0.2, -0.72, 0.4)} />
        <path d={w(-0.46, -0.52, 0.3)} />
      </g>
      <path d={`M${f(-r * 0.74)} ${f(-r * 0.36)}Q${f(-r * 0.5)} ${f(-r * 0.7)} ${f(-r * 0.12)} ${f(-r * 0.74)}`} fill="none" stroke={tone.light} strokeWidth="7" strokeLinecap="round" />
    </g>
  )
}

/** Tube sponges: three chimneys, the tallest 150. */
export function Tubes({ tone }: { tone: Tone }) {
  const tube = (x: number, h: number, w: number, lean: number) => (
    <g key={x} transform={`translate(${x} 0) rotate(${lean})`}>
      <path d={`M${-w / 2} 6V${-h}A${w / 2} ${w / 5} 0 0 1 ${w / 2} ${-h}V6Z`} fill={tone.base} />
      <path d={`M${w * 0.14} 6V${-h}H${w / 2}V6Z`} fill={tone.shade} opacity="0.75" />
      <ellipse cx="0" cy={-h} rx={w / 2} ry={w / 4.4} fill={tone.light} />
      <ellipse cx="0" cy={-h} rx={w / 2 - 7} ry={w / 4.4 - 4.5} fill={T.hollow} opacity="0.75" />
      <path d={`M${-w * 0.32} ${-h * 0.2}V${-h * 0.8}`} stroke={tone.light} strokeWidth="5" strokeLinecap="round" opacity="0.8" />
    </g>
  )
  return (
    <g>
      {tube(-46, 96, 50, -12)}
      {tube(44, 76, 46, 12)}
      {tube(0, 150, 58, 2)}
    </g>
  )
}

/** Finger coral: a clump of round fingers, 120 tall. */
export function Fingers({ tone }: { tone: Tone }) {
  const tips: [number, number, number][] = [[-52, -56, 9], [52, -66, -8], [-24, -98, 4], [26, -108, -3], [0, -120, 0]]
  return (
    <g strokeLinecap="round">
      {tips.map(([x, y, lean], i) => (
        <g key={x}>
          <path d={`M${x * 0.5} 0L${x} ${y}`} stroke={i % 2 ? tone.shade : tone.base} strokeWidth="34" />
          <path d={`M${x - 8 + lean * 0.2} ${y + 4}L${x * 0.75 - 8} ${y * 0.5}`} stroke={tone.light} strokeWidth="6" opacity="0.85" />
        </g>
      ))}
    </g>
  )
}

const BLADE = 'M-9 4C-26 -40 12 -66 -8 -108C-22 -138 8 -168 -2 -206C16 -170 -8 -140 8 -108C28 -66 -4 -40 12 4Z'
/** A blade of sea grass, 200 tall. */
function Blade({ tone, flat }: { tone: Tone; flat?: string }) {
  if (flat) return <path d={BLADE} fill={flat} />
  return (
    <g>
      <path d={BLADE} fill={tone.base} />
      <path d="M2 4C-12 -40 22 -66 2 -108C-10 -134 8 -160 0 -196C12 -168 -6 -140 8 -108C28 -66 -4 -40 12 4Z" fill={tone.shade} opacity="0.7" />
    </g>
  )
}
function Tuft({ tone, flat }: { tone: Tone; flat?: string }) {
  return (
    <g>
      <g transform="translate(-22 0) rotate(-12) scale(0.7)">
        <Blade tone={tone} flat={flat} />
      </g>
      <g transform="translate(22 0) rotate(10) scale(0.82 0.82)">
        <Blade tone={tone} flat={flat} />
      </g>
      <Blade tone={tone} flat={flat} />
    </g>
  )
}

// --- The rocks --------------------------------------------------------------------------------------------------------

/** One mass of reef rock: a light rim on the edges that face the sun, a shade on those that face away. */
function Rock({ id, pts, r = 44, lit = [-20, -12], children }: { id: string; pts: Pt[]; r?: number; lit?: [number, number]; children?: ReactNode }) {
  const d = round(pts, r)
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={T.rockShade} />
      <g clipPath={`url(#${id})`}>
        <path d={d} fill={T.rockLight} transform={`translate(${lit[0]} ${lit[1]})`} />
        <path d={d} fill={T.rock} transform={`translate(${lit[0] + 10} ${lit[1] + 13})`} />
        {children}
      </g>
    </g>
  )
}
/** A ledge in the rock face: a lit lip with its shadow under it. */
function Ledge({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={`M${f(x)} ${f(y + 9)}q${f(w / 2)} -16 ${f(w)} 0`} stroke={T.rockShade} strokeWidth="9" opacity="0.6" />
      <path d={`M${f(x + 4)} ${f(y)}q${f(w / 2 - 4)} -16 ${f(w - 8)} 0`} stroke={T.rockLight} strokeWidth="6" opacity="0.9" />
    </g>
  )
}
/** A patch of tiny polyps, like flowers on the rock. */
export function Polyps({ x, y, tone }: { x: number; y: number; tone: Tone }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(1.5)`}>
      {[[0, 0, 10], [20, -8, 8], [14, 12, 7], [-16, 10, 8], [-10, -14, 6]].map(([cx, cy, r], i) => (
        <g key={cx}>
          <circle cx={cx} cy={cy} r={r} fill={i % 2 ? tone.shade : tone.base} />
          <circle cx={cx - 2} cy={cy - 2} r={r * 0.4} fill={tone.light} />
        </g>
      ))}
    </g>
  )
}
/** A little hole in the rock. */
function Hole({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <ellipse cx={f(x)} cy={f(y)} rx={r} ry={r * 0.8} fill={T.rockDeep} opacity="0.55" />
      <path d={`M${f(x - r)} ${f(y + 2)}A${r} ${f(r * 0.8)} 0 0 0 ${f(x + r)} ${f(y + 2)}`} fill="none" stroke={T.rockLight} strokeWidth="4" strokeLinecap="round" opacity="0.8" />
    </g>
  )
}

/** A boulder lying on the rock or the sand: `w` wide, `h` tall, standing on (0, 0). */
function Boulder({ w, h, deep }: { w: number; h: number; deep?: boolean }) {
  const d = `M${-w / 2} 0C${-w * 0.56} ${-h * 0.62} ${-w * 0.3} ${-h} 0 ${-h}C${w * 0.32} ${-h} ${w * 0.56} ${-h * 0.6} ${w / 2} 0Z`
  return (
    <g>
      <path d={d} fill={deep ? T.rockShade : T.rock} />
      <path d={`M0 ${-h}C${w * 0.32} ${-h} ${w * 0.56} ${-h * 0.6} ${w / 2} 0H${w * 0.2}C${w * 0.3} ${-h * 0.5} ${w * 0.2} ${-h * 0.86} 0 ${-h}Z`} fill={deep ? T.rockDeep : T.rockShade} opacity="0.8" />
      <path d={`M${-w * 0.34} ${-h * 0.5}Q${-w * 0.26} ${-h * 0.84} ${-w * 0.04} ${-h * 0.86}`} fill="none" stroke={deep ? T.rock : T.rockLight} strokeWidth="8" strokeLinecap="round" />
    </g>
  )
}

// --- The sea ----------------------------------------------------------------------------------------------------------

const RAYS = [
  { x: 0.1, w: 70, lean: -0.1, o: 0.2 },
  { x: 0.27, w: 110, lean: -0.05, o: 0.16 },
  { x: 0.47, w: 80, lean: 0.01, o: 0.2 },
  { x: 0.64, w: 130, lean: 0.06, o: 0.14 },
  { x: 0.85, w: 80, lean: 0.12, o: 0.18 },
]

/** The water: light at the top, deep below, the bright skin of the surface and the sun slanting through it. */
export const ReefWater = memo(function ReefWater() {
  return (
    <>
      <Picture>
        {({ W, H }) => (
          <>
            <defs>
              <linearGradient id="reef-sea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={T.seaTop} />
                <stop offset="0.3" stopColor={T.seaHigh} />
                <stop offset="0.72" stopColor={T.sea} />
                <stop offset="1" stopColor={T.seaDeep} />
              </linearGradient>
            </defs>
            <rect width={f(W)} height={f(H)} fill="url(#reef-sea)" />
            {/* the surface, seen from underneath */}
            <path d={`M0 0H${f(W)}V54${Array.from({ length: Math.ceil(W / 240) }, (_, i) => `q-60 ${i % 2 ? 26 : 40} -120 0t-120 0`).join('')}V0Z`} fill="#fff" opacity="0.55" />
            {Array.from({ length: Math.ceil(W / 170) }, (_, i) => (
              <ellipse key={i} cx={f(60 + i * 170 + ((i * 53) % 60))} cy={f(86 + ((i * 37) % 46))} rx={f(52 + ((i * 29) % 40))} ry="9" fill="#fff" opacity={0.3 + (i % 3) * 0.1} />
            ))}
          </>
        )}
      </Picture>
      {/* the rays breathe, on a layer of their own */}
      <Picture style={{ animation: 'reef-rays 7s ease-in-out infinite', willChange: 'opacity' }}>
        {({ W, H }) => (
          <>
            <defs>
              <linearGradient id="reef-ray" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="1" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
            </defs>
            {RAYS.map((r) => (
              <path key={r.x} d={`M${f(r.x * W - r.w / 2)} 0H${f(r.x * W + r.w / 2)}L${f((r.x + r.lean) * W + r.w * 1.6)} ${f(H * 0.92)}H${f((r.x + r.lean) * W - r.w * 1.6)}Z`} fill="url(#reef-ray)" opacity={r.o} />
            ))}
          </>
        )}
      </Picture>
    </>
  )
})

// --- The reef and the sand --------------------------------------------------------------------------------------------

/** The reef, back to front: two hazy far reefs, the sand, the little reef in the middle, the two big ones. */
export const ReefFloor = memo(function ReefFloor() {
  return (
    <Picture>
      {(box) => {
        const { W, H } = box
        const sandY = SAND * H
        const left = scaled(REEF_LEFT, box)
        const right = scaled(REEF_RIGHT, box)
        const mid = scaled(REEF_MID, box)
        const far = (y: number, bumps: number, amp: number, seed: number) => {
          let d = `M0 ${f(H)}V${f(y)}`
          for (let i = 0; i < bumps; i++) {
            const x0 = (i / bumps) * W
            const x1 = ((i + 1) / bumps) * W
            const up = amp * (0.5 + (((i + seed) * 7919) % 100) / 100)
            d += `C${f(x0 + (x1 - x0) * 0.25)} ${f(y - up)} ${f(x0 + (x1 - x0) * 0.75)} ${f(y - up)} ${f(x1)} ${f(y + (((i + seed) * 31) % 30) - 15)}`
          }
          return `${d}V${f(H)}Z`
        }
        return (
          <>
            <defs>
              <linearGradient id="reef-sand" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={T.sandLight} />
                <stop offset="0.5" stopColor={T.sand} />
                <stop offset="1" stopColor="#F2D7A2" />
              </linearGradient>
            </defs>

            {/* far away: pale reefs in the blue */}
            <g opacity="0.5">
              <path d={far(sandY - 150, 5, 90, 2)} fill={T.farther} />
              {[0.16, 0.38, 0.56, 0.9].map((x, i) => (
                <At key={x} x={x * W} y={sandY - 170 - (i % 2) * 30} s={0.8 + (i % 3) * 0.2} flip={i % 2 === 1}>
                  <Branch tone={T.pink} flat={T.farther} />
                </At>
              ))}
            </g>
            <g opacity="0.75">
              <path d={far(sandY - 60, 4, 70, 5)} fill={T.far} />
              {[0.3, 0.48, 0.7].map((x, i) => (
                <At key={x} x={x * W} y={sandY - 70} s={0.7 + (i % 2) * 0.3}>
                  {i === 1 ? <Branch tone={T.pink} flat={T.far} /> : <Tuft tone={T.weed} flat={T.far} />}
                </At>
              ))}
            </g>

            {/* the sand */}
            <path d={`M0 ${f(sandY + 6)}C${f(W * 0.25)} ${f(sandY - 22)} ${f(W * 0.45)} ${f(sandY + 18)} ${f(W * 0.62)} ${f(sandY)}S${f(W * 0.9)} ${f(sandY - 16)} ${f(W)} ${f(sandY + 4)}V${f(H)}H0Z`} fill="url(#reef-sand)" />
            <path d={`M0 ${f(H * 0.93)}C${f(W * 0.2)} ${f(H * 0.9)} ${f(W * 0.36)} ${f(H * 0.95)} ${f(W * 0.56)} ${f(H * 0.935)}S${f(W * 0.86)} ${f(H * 0.9)} ${f(W)} ${f(H * 0.925)}V${f(H)}H0Z`} fill={T.sandShade} opacity="0.5" />
            {/* light dancing on the sand, ripples, pebbles */}
            {[[0.34, 0.8, 90], [0.5, 0.86, 120], [0.44, 0.94, 80], [0.58, 0.79, 70], [0.3, 0.9, 60]].map(([x, y, w]) => (
              <ellipse key={`${x}`} cx={f(x * W)} cy={f(y * H)} rx={w} ry={w * 0.16} fill="#fff" opacity="0.4" />
            ))}
            <g fill="none" stroke={T.sandShade} strokeWidth="5" strokeLinecap="round" opacity="0.8">
              {[[0.36, 0.85], [0.47, 0.8], [0.55, 0.9], [0.4, 0.95], [0.29, 0.86], [0.52, 0.97]].map(([x, y]) => (
                <path key={`${x}`} d={`M${f(x * W - 28)} ${f(y * H)}q14 -9 28 0t28 0`} />
              ))}
            </g>
            {[[0.33, 0.93, 9], [0.46, 0.88, 6], [0.57, 0.84, 8], [0.42, 0.78, 5], [0.53, 0.95, 5]].map(([x, y, r], i) => (
              <ellipse key={`${x}`} cx={f(x * W)} cy={f(y * H)} rx={r} ry={r * 0.7} fill={i % 2 ? T.rock : T.pink.light} />
            ))}

            {/* the little reef in the middle, a way off */}
            <g opacity="0.9">
              <At x={mid[0][0]} y={mid[0][1]} s={0.85}>
                <Tuft tone={T.weed} />
              </At>
              <At x={(mid[0][0] + mid[1][0]) / 2} y={mid[0][1] + 6}>
                <Boulder w={mid[1][0] - mid[0][0]} h={86} deep />
              </At>
              <At x={mid[0][0] + 26} y={mid[0][1] - 40} s={0.5}>
                <Branch tone={T.grape} />
              </At>
              <At x={mid[1][0] - 40} y={mid[0][1] - 14} s={0.6}>
                <Fingers tone={T.peach} />
              </At>
            </g>

            {/* the left reef: a big pink branching coral on top, a ledge for Sparkle to stand on, tube sponges at its foot */}
            <At x={0.06 * W} y={left[2][1] + 24} s={1.5}>
              <Branch tone={T.pink} />
            </At>
            <At x={-10} y={left[2][1] + 60} s={1.1} flip>
              <Branch tone={T.peach} />
            </At>
            <At x={left[5][0] + 40} y={left[5][1] + 20} s={0.85}>
              <Tuft tone={T.weed} />
            </At>
            <Rock id="reef-left" pts={left}>
              <ellipse cx={f(0.05 * W)} cy={f(0.6 * H)} rx="70" ry="30" fill={T.rockShade} opacity="0.4" />
              <Ledge x={-10} y={0.53 * H} w={0.1 * W} />
              <Ledge x={0.02 * W} y={0.7 * H} w={0.1 * W} />
              <Ledge x={0.13 * W} y={0.735 * H} w={0.08 * W} />
              <Hole x={0.085 * W} y={0.6 * H} r={13} />
              <Hole x={0.03 * W} y={0.77 * H} r={10} />
              <Polyps x={0.025 * W} y={0.63 * H} tone={T.butter} />
              <Polyps x={0.17 * W} y={0.7 * H} tone={T.pink} />
            </Rock>
            <At x={left[3][0] + 6} y={left[3][1] + 24} s={0.66}>
              <Branch tone={T.butter} />
            </At>
            <At x={0.04 * W} y={left[0][1] + 34}>
              <Brain r={62} tone={T.mint} />
            </At>
            <At x={left[8][0] + 24} y={left[8][1] + 38} s={0.8}>
              <Tubes tone={T.grape} />
            </At>
            <At x={left[8][0] - 50} y={left[8][1] + 44}>
              <Boulder w={130} h={62} />
            </At>

            {/* the right reef: the anemone's ledge, the octopus's cave under it, corals up the wall */}
            <At x={right[11][0] + 30} y={right[11][1] + 30} s={1.3}>
              <Branch tone={T.peach} />
            </At>
            <At x={W + 6} y={right[11][1] + 30} s={1.05}>
              <Fan tone={T.pink} />
            </At>
            <At x={right[5][0] - 18} y={right[4][1] + 20} s={0.9}>
              <Tuft tone={T.weed} />
            </At>
            <Rock id="reef-right" pts={right} lit={[22, -12]}>
              <ellipse cx={f(0.95 * W)} cy={f(0.42 * H)} rx="70" ry="30" fill={T.rockShade} opacity="0.4" />
              <ellipse cx={f(0.74 * W)} cy={f(0.62 * H)} rx="56" ry="22" fill={T.rockShade} opacity="0.4" />
              <Ledge x={0.86 * W} y={0.31 * H} w={0.1 * W} />
              <Ledge x={0.9 * W} y={0.5 * H} w={0.12 * W} />
              <Ledge x={0.69 * W} y={0.54 * H} w={0.11 * W} />
              <Ledge x={0.7 * W} y={0.75 * H} w={0.09 * W} />
              <Ledge x={0.94 * W} y={0.78 * H} w={0.08 * W} />
              <Hole x={0.975 * W} y={0.37 * H} r={13} />
              <Hole x={0.71 * W} y={0.66 * H} r={11} />
              <Hole x={0.8 * W} y={0.52 * H} r={9} />
              <Polyps x={0.9 * W} y={0.4 * H} tone={T.pink} />
              <Polyps x={0.78 * W} y={0.7 * H} tone={T.butter} />
              <Polyps x={0.985 * W} y={0.62 * H} tone={T.mint} />
              <Polyps x={0.855 * W} y={0.82 * H} tone={T.pink} />
            </Rock>
            <At x={0.955 * W} y={0.5 * H - 4} s={0.5}>
              <Fingers tone={T.butter} />
            </At>
            <At x={right[4][0] + 30} y={right[4][1] + 60} s={0.62}>
              <Fingers tone={T.orange} />
            </At>
            <At x={right[2][0] + 36} y={right[2][1] + 30}>
              <Brain r={58} tone={T.mint} />
            </At>
            <At x={0.75 * W} y={right[1][1] + 44} s={0.7}>
              <Tubes tone={T.butter} />
            </At>
            <At x={W - 20} y={0.9 * H} s={0.9}>
              <Fan tone={T.hot} />
            </At>
            <At x={0.82 * W} y={0.9 * H}>
              <Boulder w={170} h={70} />
            </At>

            {/* right at the front, in the corners */}
            <At x={0.03 * W} y={H + 10}>
              <Boulder w={260} h={110} deep />
            </At>
            <At x={0.2 * W} y={H + 20} s={0.7}>
              <Fingers tone={T.pink} />
            </At>
            <At x={0.97 * W} y={H + 10}>
              <Boulder w={300} h={120} deep />
            </At>
          </>
        )
      }}
    </Picture>
  )
})

// --- What moves -------------------------------------------------------------------------------------------------------

export const REEF_CSS = `
@keyframes reef-rays { 0%, 100% { opacity: 1 } 50% { opacity: 0.55 } }
@keyframes reef-sway { 0%, 100% { transform: rotate(-6deg) } 50% { transform: rotate(6deg) } }
@keyframes reef-swim { from { transform: translateX(-14vw) } to { transform: translateX(114vw) } }
@keyframes reef-swim-back { from { transform: translateX(114vw) scaleX(-1) } to { transform: translateX(-14vw) scaleX(-1) } }
@keyframes reef-bob { 0%, 100% { translate: 0 0 } 50% { translate: 0 -12px } }
@keyframes reef-wag { 0%, 100% { transform: rotate(-14deg) } 50% { transform: rotate(14deg) } }
@keyframes reef-rise { 0% { transform: translateY(0) scale(0.6); opacity: 0 } 10% { opacity: 0.9 } 100% { transform: translateY(-105vh) scale(1.1); opacity: 0 } }
@keyframes reef-peek { 0%, 100% { transform: translateY(5%) } 50% { transform: translateY(-5%) } }
@keyframes reef-pop { 0% { transform: translateY(0) scale(0.5); opacity: 1 } 100% { transform: translateY(-110px) scale(1.15); opacity: 0 } }
`

/** A bubble, drawn: a see-through ball with a rim and a glint. */
export function Bubble({ size }: { size: number | string }) {
  return (
    <svg viewBox="0 0 40 40" style={{ width: size, height: size, display: 'block', overflow: 'visible' }}>
      <circle cx="20" cy="20" r="17" fill="#fff" opacity="0.22" />
      <circle cx="20" cy="20" r="17" fill="none" stroke="#fff" strokeWidth="2.6" opacity="0.9" />
      <path d="M9 17A12 12 0 0 1 17 9" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="27" cy="27" r="2.2" fill="#fff" opacity="0.8" />
    </svg>
  )
}

const SCHOOL = [
  { top: 14, size: 5.2, tone: T.peach, dur: 19, delay: -4, back: false },
  { top: 60, size: 4.2, tone: T.grape, dur: 25, delay: -12, back: true },
  { top: 44, size: 3.4, tone: T.butter, dur: 16, delay: -9, back: false },
  { top: 24, size: 2.6, tone: T.pink, dur: 22, delay: -15, back: true },
]
const RISING = Array.from({ length: 9 }, (_, i) => ({ x: 6 + ((i * 37) % 90), size: 10 + ((i * 7) % 18), dur: 7 + (i % 4) * 2.2, delay: -i * 1.7 }))

/** A little fish going by (facing right), in the flat look: it's part of the scenery, not someone to find. */
function LittleFish({ tone }: { tone: Tone }) {
  return (
    <svg viewBox="0 0 60 36" style={{ width: '100%', display: 'block', overflow: 'visible' }}>
      <g style={{ transformOrigin: '14px 18px', animation: 'reef-wag 0.5s ease-in-out infinite' }}>
        <path d="M17 18L2 5Q-1 18 2 31Z" fill={tone.shade} />
      </g>
      <path d="M28 7Q36 -1 44 7Z" fill={tone.shade} />
      <ellipse cx="34" cy="18" rx="22" ry="13.5" fill={tone.base} />
      <path d="M14 22Q34 36 54 22Q46 31.5 34 31.5Q20 31.5 14 22Z" fill={tone.shade} opacity="0.7" />
      <path d="M22 11Q30 6 38 7" fill="none" stroke={tone.light} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="46" cy="15" rx="2.8" ry="3.2" fill="#2b2330" />
      <circle cx="47" cy="14" r="1" fill="#fff" />
    </svg>
  )
}

/** The reef's own life, behind the friends: sea grass swaying, little fish going by, bubbles rising. It never takes a tap. */
export function ReefLife() {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {SCHOOL.map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: 0, top: `${s.top}%`, willChange: 'transform', animation: `${s.back ? 'reef-swim-back' : 'reef-swim'} ${s.dur}s linear ${s.delay}s infinite` }}>
          <div style={{ width: `${s.size}vmin`, animation: `reef-bob 2.6s ease-in-out ${i * -0.7}s infinite`, opacity: 0.92 }}>
            <LittleFish tone={s.tone} />
          </div>
        </div>
      ))}
      {RISING.map((b, i) => (
        <div key={i} style={{ position: 'absolute', left: `${b.x}%`, bottom: -30, willChange: 'transform, opacity', animation: `reef-rise ${b.dur}s ease-in ${b.delay}s infinite` }}>
          <Bubble size={b.size} />
        </div>
      ))}
    </div>
  )
}

/** Sea grass at the front of the reef, swaying (each tuft is its own layer). `u` is the px size of one scene unit. */
export function Weeds({ u }: { u: number }) {
  return (
    <>
      {WEEDS.map((w, i) => (
        <svg
          key={w.x}
          aria-hidden
          viewBox="-60 -210 120 220"
          style={{ position: 'absolute', left: `${w.x}%`, top: `${w.y}%`, width: 120 * w.s * u, height: 220 * w.s * u, translate: '-50% -95%', transformOrigin: '50% 95%', overflow: 'visible', pointerEvents: 'none', willChange: 'transform', animation: `reef-sway ${3.6 + (i % 3) * 0.8}s ease-in-out ${-i * 0.9}s infinite` }}
        >
          <Tuft tone={i % 2 ? T.mint : T.weed} />
        </svg>
      ))}
    </>
  )
}

const TENTACLES = Array.from({ length: 9 }, (_, i) => {
  const u = (i - 4) / 4
  return { d: `M${f(u * 44)} 0C${f(u * 50)} -40 ${f(u * 86)} -66 ${f(u * 92)} ${f(-104 + Math.abs(u) * 30)}`, tip: [u * 92, -104 + Math.abs(u) * 30] as Pt }
})
/** The clownfish's anemone (box 240 x 170, standing on the bottom middle). `layer="back"` goes behind her, with its
 *  foot; `layer="front"` is the few tentacles she peeks out between. Each sways as a whole. */
export function Anemone({ layer, style }: { layer: 'back' | 'front'; style?: CSSProperties }) {
  const back = layer === 'back'
  const list = TENTACLES.filter((_, i) => back || i % 2 === 1)
  return (
    <svg aria-hidden viewBox="-120 -140 240 170" style={{ position: 'absolute', overflow: 'visible', pointerEvents: 'none', transformOrigin: '50% 82%', willChange: 'transform', animation: `reef-sway ${back ? 4.4 : 3.6}s ease-in-out ${back ? 0 : -1.4}s infinite`, ...style }}>
      <g fill="none" strokeLinecap="round" transform={back ? undefined : 'translate(0 16) scale(0.86 0.62)'}>
        {list.map((t) => (
          <g key={t.d}>
            <path d={t.d} stroke={back ? T.pink.shade : T.pink.base} strokeWidth={back ? 22 : 24} />
            <path d={t.d} stroke={back ? T.pink.base : T.pink.light} strokeWidth="8" transform="translate(-4 -2)" opacity={back ? 0.9 : 0.7} />
            <circle cx={f(t.tip[0])} cy={f(t.tip[1])} r={back ? 13 : 12} fill={back ? T.pink.light : '#FFE6F0'} stroke="none" />
          </g>
        ))}
      </g>
      {!back && (
        <>
          <path d="M-72 30C-76 2 -44 -10 0 -10C44 -10 76 2 72 30Z" fill={T.hot.base} />
          <path d="M20 -8C50 -6 74 6 72 30H32C42 18 38 4 20 -8Z" fill={T.hot.shade} opacity="0.8" />
          <path d="M-54 6C-40 -2 -22 -4 -4 -4" fill="none" stroke={T.hot.light} strokeWidth="6" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

/** The mouth of the octopus's cave (box 200 x 200): the dark hollow behind her, or the lip of rock in front. */
export function Cave({ layer }: { layer: 'back' | 'front' }) {
  return (
    <svg aria-hidden viewBox="0 0 200 200" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}>
      {layer === 'back' ? (
        <>
          <path d="M-6 178C-12 60 30 2 100 2C170 2 212 60 206 178Z" fill={T.rockLight} />
          <path d="M6 178C0 70 38 16 100 16C162 16 200 70 194 178Z" fill={T.hollow} />
          <path d="M24 178C20 90 50 40 100 40C150 40 180 90 176 178Z" fill="#3A2F78" />
        </>
      ) : (
        <>
          <path d="M-22 204C-26 168 6 150 44 156C70 138 124 136 150 156C188 148 224 166 222 204Z" fill={T.rock} />
          <path d="M150 156C188 148 224 166 222 204H150C170 190 168 168 150 156Z" fill={T.rockShade} />
          <path d="M-6 176C0 164 20 160 40 164M62 154C80 146 106 146 124 152" fill="none" stroke={T.rockLight} strokeWidth="8" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

/** A found friend's badge: a pink button with a white tick. */
export function Tick({ size }: { size: number | string }) {
  return (
    <svg viewBox="0 0 40 40" style={{ width: size, height: size, display: 'block' }}>
      <circle cx="20" cy="21" r="17" fill="#4b3a8c" opacity="0.18" />
      <circle cx="20" cy="19" r="17" fill="#fff" />
      <circle cx="20" cy="19" r="13.5" fill="#FF5FA2" />
      <path d="M13 19.5L18 24.5L27.5 14" fill="none" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** The whole reef as one picture, for the story before the dive. */
export function ReefPicture() {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <style>{REEF_CSS}</style>
      <ReefWater />
      <ReefFloor />
      <ReefLife />
    </div>
  )
}

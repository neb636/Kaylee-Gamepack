// Miu's stall in a Cairo market at dusk, drawn by hand in code (no generated pictures), in the flat look of the game
// shelf (src/world/shelf/STYLE.md): no outlines on the scenery, each thing a base, a shade and a light tone, light from
// the top left, far things paler and more lilac. What she plays with (Foods.tsx) and the friends keep the ink line.
//
// One camera: we stand behind Miu's counter at eye level, looking across it at the far side of the street: old houses
// with wooden lattice windows, shops lit for the evening (carpets, lamps, spices, brass, scarves, fruit), and the
// pyramids far away over a low roof. A striped awning and two posts frame the stall. The scene is drawn for the screen
// it is on (its short side is 1000 units), laid out from the same numbers as the play layer (layout.ts).
//
// `MarketBack` goes behind the customer and `MarketFront` (the posts, the awning and the counter) in front of them.
import { AnimatePresence, motion } from 'motion/react'
import { createContext, memo, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { useElementSize } from '../../../../../sdk'
import { Lanterns } from './Lanterns'
import { marketLayout, type MarketLayout } from './layout'

export interface Box {
  W: number
  H: number
  wide: boolean
  /** Scene units per CSS pixel. */
  px: number
  lay: MarketLayout
  /** The bottom of the awning's scallops (scene units from the top). */
  val: number
}

/** The front awning's stripes and scallops, and `rail`: the middle of its gold rail (what the lanterns hang from). */
export function awning(b: Box) {
  const n = Math.max(8, Math.round(b.W / 70))
  const step = b.W / n
  const scallop = Math.min(34, step * 0.42)
  const band = b.val - scallop
  return { n, step, scallop, band, rail: band - 6 }
}

/** The scene's box for a measured full-screen element (null until it is measured). */
export function marketBox(width: number, height: number): Box | null {
  if (!width || !height) return null
  const px = 1000 / Math.min(width, height)
  const wide = width >= height
  const valPx = Math.min(100, Math.max(56, height * 0.085))
  return { W: width * px, H: height * px, wide, px, lay: marketLayout(wide), val: valPx * px }
}

/** y in scene units of a height given in % of the screen from its bottom. */
export const yAt = (b: Box, pct: number) => b.H * (1 - pct / 100)

/** How big the far side of the street is drawn (its houses are up to 520 units tall in their own strip). */
export function streetScale(b: Box) {
  const streetY = yAt(b, b.lay.street)
  return Math.min(b.wide ? 1.1 : 1.6, Math.max(0.42, ((streetY - b.val) * (b.wide ? 0.66 : 0.74)) / 520))
}

type Tone = readonly [base: string, shade: string, light: string]

const SAND: Tone = ['#F8D9AA', '#E9BF89', '#FDEBCD']
const PEACH: Tone = ['#FFCBAE', '#F1AC90', '#FFE3D4']
const PINK: Tone = ['#FFC8D9', '#F0A6C0', '#FFE3EC']
const CREAM: Tone = ['#FFEAD2', '#F2D0AE', '#FFF7EC']
const LILAC: Tone = ['#DCCEF4', '#C3B1E7', '#EFE8FC']
const WOOD: Tone = ['#B9805A', '#94603F', '#D9A27A']
const BRASS: Tone = ['#FFC83D', '#E5A12A', '#FFE189']
const CLAY: Tone = ['#E9845F', '#C9654A', '#F6A98A']
/** Lit windows and doorways at dusk. */
const GLOW = '#FFD98C'
const GLOW_IN = '#FFF1C4'
const LATTICE = '#7A4E36'

const svgStyle = { position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', pointerEvents: 'none' } as const

/** A full-box drawing in scene units. */
function Svg({ b, children }: { b: Box; children: ReactNode }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${b.W} ${b.H}`} preserveAspectRatio="none" style={svgStyle}>
      {children}
    </svg>
  )
}

/** A small seeded random, so the cobbles and stars stay put. */
const rand = (i: number, k = 1) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453
  return v - Math.floor(v)
}

// ---------------------------------------------------------------------------------------------------------------
// The far side of the street, in its own strip: x runs from -1950 to 1950 around the middle of the screen, y = 0 is
// the street and houses rise to -520.

/** An arch-topped shape from x0 to x1, its top at `top` and its foot at `bot`. */
const arch = (x0: number, x1: number, top: number, bot: number) => {
  const r = (x1 - x0) / 2
  return `M${x0} ${bot}V${top + r}A${r} ${r} 0 0 1 ${x1} ${top + r}V${bot}Z`
}

function Facade({ x, w, h, t }: { x: number; w: number; h: number; t: Tone }) {
  return (
    <g>
      <rect x={x} y={-h} width={w} height={h} fill={t[0]} />
      <rect x={x + w - Math.min(26, w * 0.08)} y={-h} width={Math.min(26, w * 0.08)} height={h} fill={t[1]} />
      <rect x={x} y={-h + 14} width={w} height={12} fill={t[1]} opacity={0.55} />
      <rect x={x - 6} y={-h - 8} width={w + 12} height={22} rx={5} fill={t[2]} />
      {/* a band of plaster between the floors */}
      <rect x={x} y={-h * 0.52} width={w} height={9} fill={t[2]} />
      <rect x={x} y={-h * 0.52 + 9} width={w} height={6} fill={t[1]} opacity={0.5} />
    </g>
  )
}

function ArchWindow({ cx, y, w, h, t }: { cx: number; y: number; w: number; h: number; t: Tone }) {
  const r = w / 2
  return (
    <g>
      <path d={arch(cx - r - 8, cx + r + 8, y - h - 8, y + 2)} fill={t[1]} />
      <path d={arch(cx - r, cx + r, y - h, y)} fill={GLOW} />
      <path d={arch(cx - r * 0.5, cx + r * 0.5, y - h * 0.78, y)} fill={GLOW_IN} opacity={0.85} />
      <rect x={cx - 2.5} y={y - h + 4} width={5} height={h - 4} fill={WOOD[1]} />
      <rect x={cx - r} y={y - h * 0.42} width={w} height={5} fill={WOOD[1]} />
      <rect x={cx - r - 12} y={y} width={w + 24} height={9} rx={3} fill={t[2]} />
    </g>
  )
}

/** A mashrabiya: the carved wooden bay window of old Cairo houses, lit from inside. `y` is the box's bottom. */
function Mashrabiya({ cx, y, w, h }: { cx: number; y: number; w: number; h: number }) {
  const x0 = cx - w / 2
  return (
    <g>
      <path d={`M${x0 + 8} ${y} H${x0 + w - 8} L${x0 + w * 0.74} ${y + 30} H${x0 + w * 0.26} Z`} fill={WOOD[1]} />
      <path d={`M${x0 + w * 0.36} ${y + 30} H${x0 + w * 0.64} L${cx} ${y + 44} Z`} fill={WOOD[1]} />
      <rect x={x0} y={y - h} width={w} height={h} rx={4} fill={WOOD[0]} />
      <rect x={x0 + 12} y={y - h + 18} width={w - 24} height={h - 34} rx={4} fill="url(#market-lattice)" />
      <rect x={x0 + w - 12} y={y - h} width={12} height={h} fill={WOOD[1]} />
      <rect x={x0 + 4} y={y - h + 4} width={8} height={h - 8} rx={3} fill={WOOD[2]} />
      <path d={`M${x0 - 12} ${y - h + 2} H${x0 + w + 12} L${x0 + w + 2} ${y - h - 18} H${x0 - 2} Z`} fill={WOOD[2]} />
      <rect x={x0 - 12} y={y - h} width={w + 24} height={7} fill={WOOD[1]} />
      <rect x={x0 - 6} y={y - 10} width={w + 12} height={12} rx={3} fill={WOOD[1]} />
    </g>
  )
}

/** A striped awning over a shop front: its rod at `y`, scallops below. */
function Awning({ x0, x1, y, a, b, shade }: { x0: number; x1: number; y: number; a: string; b: string; shade: string }) {
  const n = Math.max(4, Math.round((x1 - x0) / 34))
  const step = (x1 - x0) / n
  const band = 50
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <rect x={x0 + i * step} y={y} width={step + 0.5} height={band} fill={i % 2 ? b : a} />
          <path d={`M${x0 + i * step} ${y + band - 1} h${step} a${step / 2} ${step * 0.42} 0 0 1 ${-step} 0Z`} fill={i % 2 ? b : a} />
        </g>
      ))}
      <rect x={x0} y={y} width={x1 - x0} height={12} fill={shade} opacity={0.35} />
      <rect x={x0 - 8} y={y - 7} width={x1 - x0 + 16} height={11} rx={5} fill={WOOD[1]} />
    </g>
  )
}

function Cone({ cx, base, r, h, t }: { cx: number; base: number; r: number; h: number; t: Tone }) {
  return (
    <g>
      <path d={`M${cx - r} ${base} Q${cx - r * 0.3} ${base - h * 0.82} ${cx} ${base - h} Q${cx + r * 0.3} ${base - h * 0.82} ${cx + r} ${base} Z`} fill={t[0]} />
      <path d={`M${cx} ${base - h} Q${cx + r * 0.3} ${base - h * 0.82} ${cx + r} ${base} H${cx + r * 0.2} Q${cx + r * 0.12} ${base - h * 0.5} ${cx} ${base - h}Z`} fill={t[1]} />
      <path d={`M${cx - r * 0.55} ${base - h * 0.3} Q${cx - r * 0.3} ${base - h * 0.65} ${cx - r * 0.08} ${base - h * 0.9}`} stroke={t[2]} strokeWidth={5} strokeLinecap="round" fill="none" />
      <ellipse cx={cx} cy={base + 2} rx={r * 1.22} ry={9} fill={BRASS[1]} />
      <ellipse cx={cx} cy={base} rx={r * 1.1} ry={6} fill={BRASS[0]} />
    </g>
  )
}

function Rug({ x, y, w, h, c }: { x: number; y: number; w: number; h: number; c: [string, string, string] }) {
  const cx = x + w / 2
  const cy = y + h / 2
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={3} fill={c[0]} />
      <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} fill={c[1]} />
      <path d={`M${cx} ${cy - h * 0.3} L${cx + w * 0.28} ${cy} L${cx} ${cy + h * 0.3} L${cx - w * 0.28} ${cy}Z`} fill={c[2]} />
      <path d={`M${cx} ${cy - h * 0.14} L${cx + w * 0.13} ${cy} L${cx} ${cy + h * 0.14} L${cx - w * 0.13} ${cy}Z`} fill={c[0]} />
      <path d={Array.from({ length: Math.floor(w / 9) }, (_, i) => `M${x + 5 + i * 9} ${y + h} v10`).join(' ')} stroke={c[2]} strokeWidth={3} strokeLinecap="round" />
    </g>
  )
}

/** A little hanging lamp in a shop doorway, glowing. */
function MiniLamp({ x, y, s, c }: { x: number; y: number; s: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={22} r={26} fill={c} opacity={0.28} />
      <path d="M0 -40 V2" stroke={WOOD[1]} strokeWidth={2.5} />
      <path d="M-9 8 Q0 -4 9 8Z" fill={BRASS[0]} />
      <path d="M-11 8 H11 L13 30 L0 42 L-13 30Z" fill={c} />
      <path d="M-11 8 H11 L13 30 L0 42 L-13 30Z" fill="#fff" opacity={0.35} transform="scale(0.45) translate(-6 30)" />
      <path d="M-13 30 H13 L0 42Z" fill={BRASS[1]} />
      <circle cx={0} cy={46} r={3} fill={BRASS[0]} />
    </g>
  )
}

function Plate({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={BRASS[0]} />
      <circle cx={cx + r * 0.08} cy={cy + r * 0.08} r={r * 0.72} fill={BRASS[1]} />
      <circle cx={cx} cy={cy} r={r * 0.66} fill={BRASS[0]} />
      <circle cx={cx} cy={cy} r={r * 0.2} fill={BRASS[1]} />
      <path d={`M${cx - r * 0.7} ${cy - r * 0.25} A${r * 0.75} ${r * 0.75} 0 0 1 ${cx - r * 0.2} ${cy - r * 0.72}`} stroke={BRASS[2]} strokeWidth={r * 0.14} strokeLinecap="round" fill="none" />
    </g>
  )
}

function Pot({ cx, base, s, t }: { cx: number; base: number; s: number; t: Tone }) {
  return (
    <g transform={`translate(${cx} ${base}) scale(${s})`}>
      <path d="M-12 -62 H12 V-54 C30 -46 34 -26 30 -12 C27 -3 18 0 0 0 C-18 0 -27 -3 -30 -12 C-34 -26 -30 -46 -12 -54Z" fill={t[0]} />
      <path d="M8 -54 C30 -46 34 -26 30 -12 C27 -3 18 0 4 0 C18 -12 20 -36 8 -54Z" fill={t[1]} />
      <rect x={-16} y={-66} width={32} height={8} rx={4} fill={t[2]} />
      <path d="M-22 -38 C-22 -46 -16 -50 -10 -52" stroke={t[2]} strokeWidth={5} strokeLinecap="round" fill="none" />
      <path d="M-29 -28 H29" stroke={t[2]} strokeWidth={4} opacity={0.8} />
    </g>
  )
}

function Sack({ cx, base, w, h, fill, dots }: { cx: number; base: number; w: number; h: number; fill: string; dots: string }) {
  return (
    <g>
      <path d={`M${cx - w / 2} ${base} C${cx - w / 2 - 6} ${base - h * 0.6} ${cx - w * 0.44} ${base - h} ${cx - w * 0.4} ${base - h} H${cx + w * 0.4} C${cx + w * 0.44} ${base - h} ${cx + w / 2 + 6} ${base - h * 0.6} ${cx + w / 2} ${base}Z`} fill="#EBD5B0" />
      <path d={`M${cx + w * 0.2} ${base - h} H${cx + w * 0.4} C${cx + w * 0.44} ${base - h} ${cx + w / 2 + 6} ${base - h * 0.6} ${cx + w / 2} ${base} H${cx + w * 0.22} C${cx + w * 0.3} ${base - h * 0.5} ${cx + w * 0.26} ${base - h * 0.8} ${cx + w * 0.2} ${base - h}Z`} fill="#D9BE94" />
      <ellipse cx={cx} cy={base - h} rx={w * 0.46} ry={10} fill="#F6E5C6" />
      <ellipse cx={cx} cy={base - h + 1} rx={w * 0.38} ry={7} fill={fill} />
      {[-0.22, -0.06, 0.1, 0.24, -0.14, 0.04, 0.18].map((f, i) => (
        <circle key={i} cx={cx + f * w} cy={base - h + (i < 4 ? -1 : 3)} r={2.6} fill={dots} />
      ))}
    </g>
  )
}

/** A string of little bulbs, sagging between two points. */
function Bulbs({ x0, y0, x1, y1, sag, n, c = '#FFE590' }: { x0: number; y0: number; x1: number; y1: number; sag: number; n: number; c?: string }) {
  const at = (t: number) => {
    const x = x0 + (x1 - x0) * t
    const y = y0 + (y1 - y0) * t + 4 * sag * t * (1 - t)
    return [x, y] as const
  }
  const mx = (x0 + x1) / 2
  const my = (y0 + y1) / 2 + 2 * sag
  return (
    <g>
      <path d={`M${x0} ${y0} Q${mx} ${my} ${x1} ${y1}`} stroke={WOOD[1]} strokeWidth={2.5} fill="none" opacity={0.7} />
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = at((i + 0.5) / n)
        return (
          <g key={i}>
            <circle cx={x} cy={y + 7} r={11} fill={c} opacity={0.3} />
            <circle cx={x} cy={y + 7} r={5} fill={c} />
          </g>
        )
      })}
    </g>
  )
}

function Palm({ x, base, s }: { x: number; base: number; s: number }) {
  return (
    <g transform={`translate(${x} ${base}) scale(${s})`}>
      <path d="M-6 0 C-2 -60 6 -110 18 -160 L28 -158 C16 -108 10 -60 8 0Z" fill="#B7896A" />
      <path d="M22 -160 C-10 -190 -52 -184 -66 -160 C-40 -168 -12 -166 22 -160Z M22 -160 C52 -194 92 -186 104 -160 C78 -170 52 -168 22 -160Z M22 -160 C8 -200 26 -222 42 -226 C36 -202 34 -182 22 -160Z M22 -160 C-12 -154 -32 -132 -38 -112 C-12 -128 6 -144 22 -160Z M22 -160 C56 -152 74 -132 78 -114 C54 -128 36 -144 22 -160Z" fill="#6FB48E" />
      <path d="M22 -160 C52 -194 92 -186 104 -160 C78 -170 52 -168 22 -160Z M22 -160 C56 -152 74 -132 78 -114 C54 -128 36 -144 22 -160Z" fill="#579B78" />
    </g>
  )
}

/** Washing on a line over a low roof. */
function Washing({ x0, x1, y }: { x0: number; x1: number; y: number }) {
  const cloths: [number, number, string][] = [
    [0.12, 34, '#FF8FB8'],
    [0.36, 26, '#8FE3C8'],
    [0.58, 38, '#FBEA9A'],
    [0.82, 28, '#B9A6F5'],
  ]
  const w = x1 - x0
  return (
    <g>
      <rect x={x0 - 3} y={y - 4} width={6} height={60} fill={WOOD[1]} />
      <rect x={x1 - 3} y={y - 4} width={6} height={60} fill={WOOD[1]} />
      <path d={`M${x0} ${y} Q${x0 + w / 2} ${y + 16} ${x1} ${y}`} stroke={WOOD[1]} strokeWidth={2} fill="none" />
      {cloths.map(([f, ch, c]) => {
        const cx = x0 + w * f
        const cy = y + 16 * 4 * f * (1 - f) * 0.5 + 2
        return <path key={f} d={`M${cx - 15} ${cy} H${cx + 15} L${cx + 13} ${cy + ch} Q${cx} ${cy + ch - 6} ${cx - 13} ${cy + ch}Z`} fill={c} />
      })}
    </g>
  )
}

function FarCity() {
  // The rest of Cairo, far behind and pale: flat roofs, a few lit windows.
  const blocks: [number, number, number][] = [
    [-2000, 160, 330],
    [-1840, 120, 300],
    [-1720, 150, 345],
    [-1570, 130, 310],
    [-1440, 170, 340],
    [-1270, 140, 300],
    [-1130, 160, 330],
    [-970, 130, 312],
    [-840, 150, 300],
    [-690, 140, 330],
    [-550, 170, 300],
    [-380, 140, 318],
    [-240, 160, 335],
    [-80, 150, 300],
    [70, 120, 270],
    [190, 110, 262],
    [470, 120, 286],
    [590, 150, 322],
    [740, 130, 300],
    [870, 160, 336],
    [1030, 140, 306],
    [1170, 150, 330],
    [1320, 140, 300],
    [1460, 160, 340],
    [1620, 150, 312],
    [1770, 230, 330],
  ]
  return (
    <g>
      {blocks.map(([x, w, h], i) => (
        <g key={i}>
          <rect x={x} y={-h} width={w + 2} height={h} fill={i % 2 ? '#DCC2EB' : '#D5BAE6'} />
          <rect x={x - 3} y={-h - 6} width={w + 8} height={9} rx={3} fill="#E6D3F1" />
          {rand(i, 3) > 0.45 && <rect x={x + w * 0.3} y={-h + 34} width={12} height={16} rx={3} fill="#FFE7B8" opacity={0.85} />}
          {rand(i, 5) > 0.5 && <rect x={x + w * 0.64} y={-h + 70} width={12} height={16} rx={3} fill="#FFE7B8" opacity={0.85} />}
        </g>
      ))}
    </g>
  )
}

/** The pyramids of Giza, far away over the low roofs, catching the last pink light. */
function Pyramids() {
  return (
    <g>
      <path d="M320 -440 L520 -160 L120 -160Z" fill="#F7CDC6" />
      <path d="M320 -440 L520 -160 L370 -160Z" fill="#E3B1CB" />
      <path d="M520 -350 L660 -160 L380 -160Z" fill="#F4C8C6" />
      <path d="M520 -350 L660 -160 L556 -160Z" fill="#DDAACA" />
    </g>
  )
}

const Facades = memo(function Facades() {
  return (
    <g>
      <FarCity />
      <Pyramids />
      <Palm x={-640} base={-190} s={0.9} />
      <Palm x={300} base={-150} s={0.75} />

      {/* 1: a lilac house with a pottery shop (far left, wide enough for the widest phones) */}
      <Facade x={-1990} w={690} h={470} t={LILAC} />
      <ArchWindow cx={-1560} y={-300} w={46} h={74} t={LILAC} />
      <ArchWindow cx={-1420} y={-300} w={46} h={74} t={LILAC} />
      <path d={arch(-1520, -1360, -200, 0)} fill={LILAC[1]} />
      <path d={arch(-1508, -1372, -188, 0)} fill={GLOW} />
      <Pot cx={-1475} base={-8} s={0.9} t={CLAY} />
      <Pot cx={-1408} base={-8} s={0.75} t={['#8FE3C8', '#5CC6A6', '#C7F3E4']} />
      <Pot cx={-1560} base={0} s={1.1} t={CLAY} />

      {/* 2: a sand house with a lattice window and a carpet stall */}
      <Facade x={-1300} w={340} h={440} t={SAND} />
      <Mashrabiya cx={-1130} y={-262} w={150} h={118} />
      <Awning x0={-1290} x1={-970} y={-212} a="#3FC1CF" b="#FFF3E4" shade="#1F9CB3" />
      <Rug x={-1272} y={-140} w={84} h={118} c={['#E9785A', '#FFC2A8', '#3FC1CF']} />
      <Rug x={-1172} y={-150} w={84} h={128} c={['#8B78E6', '#DDD2FF', '#FF8FB8']} />
      <Rug x={-1072} y={-140} w={84} h={118} c={['#3FC1CF', '#C9E9FF', '#FFC83D']} />

      {/* 3: a pink house with lit arched windows and an open door */}
      <Facade x={-960} w={270} h={520} t={PINK} />
      <ArchWindow cx={-890} y={-320} w={48} h={80} t={PINK} />
      <ArchWindow cx={-760} y={-320} w={48} h={80} t={PINK} />
      <path d={arch(-882, -768, -178, 0)} fill={PINK[1]} />
      <path d={arch(-870, -780, -166, 0)} fill={GLOW} />
      <path d={arch(-850, -800, -120, 0)} fill={GLOW_IN} />
      <MiniLamp x={-825} y={-150} s={0.8} c="#FF8FB8" />

      {/* 4: a low cream house, washing on its roof */}
      <Facade x={-690} w={130} h={250} t={CREAM} />
      <Washing x0={-680} x1={-570} y={-300} />
      <path d={arch(-660, -590, -150, 0)} fill={CREAM[1]} />
      <path d={arch(-652, -598, -142, 0)} fill="#A7836A" />

      {/* 5: a peach house with a lamp shop full of glowing lanterns */}
      <Facade x={-560} w={360} h={470} t={PEACH} />
      <Mashrabiya cx={-380} y={-286} w={170} h={132} />
      <path d={arch(-500, -260, -216, 0)} fill={PEACH[1]} />
      <path d={arch(-488, -272, -204, 0)} fill="#FFC98A" />
      <path d={arch(-450, -310, -170, 0)} fill={GLOW_IN} opacity={0.7} />
      {(
        [
          [-460, -170, 0.8, '#FF8FB8'],
          [-418, -150, 0.95, '#3FC1CF'],
          [-380, -176, 0.85, '#FFC83D'],
          [-342, -150, 0.95, '#B9A6F5'],
          [-300, -170, 0.8, '#FF8FB8'],
          [-440, -96, 0.7, '#FFC83D'],
          [-398, -84, 0.75, '#FF8FB8'],
          [-362, -96, 0.7, '#8FE3C8'],
          [-322, -84, 0.75, '#FFC83D'],
        ] as const
      ).map(([x, y, s, c], i) => (
        <MiniLamp key={i} x={x} y={y} s={s} c={c} />
      ))}
      <MiniLamp x={-536} y={-200} s={1.1} c="#3FC1CF" />
      <MiniLamp x={-224} y={-200} s={1.1} c="#FF8FB8" />

      {/* 6: the cream house in the middle with the spice stall: cones of spice in every color */}
      <Facade x={-200} w={400} h={420} t={CREAM} />
      <ArchWindow cx={-96} y={-290} w={52} h={84} t={CREAM} />
      <ArchWindow cx={96} y={-290} w={52} h={84} t={CREAM} />
      <Bulbs x0={-200} y0={-232} x1={200} y1={-232} sag={22} n={9} />
      <Awning x0={-190} x1={190} y={-214} a="#FF8FB8" b="#FFF3E4" shade="#E7699C" />
      <rect x={-170} y={-150} width={340} height={150} fill={CREAM[1]} />
      <rect x={-180} y={-74} width={360} height={74} rx={6} fill={WOOD[0]} />
      <rect x={-180} y={-74} width={360} height={12} rx={5} fill={WOOD[2]} />
      <rect x={-180} y={-30} width={360} height={30} fill={WOOD[1]} />
      <Cone cx={-136} base={-74} r={30} h={70} t={['#F0655A', '#CF4848', '#FF9C8C']} />
      <Cone cx={-68} base={-74} r={30} h={82} t={['#FFD23F', '#EBB01E', '#FFE98A']} />
      <Cone cx={0} base={-74} r={32} h={92} t={['#FF9C57', '#E57A35', '#FFC595']} />
      <Cone cx={68} base={-74} r={30} h={80} t={['#8DC26F', '#6BA454', '#B8DD9E']} />
      <Cone cx={136} base={-74} r={30} h={68} t={['#B9794A', '#97592F', '#D9A27A']} />

      {/* 7: a low sand house with a brass shop; the pyramids show over its roof */}
      <Facade x={200} w={240} h={230} t={SAND} />
      <Plate cx={250} cy={-150} r={24} />
      <Plate cx={306} cy={-162} r={30} />
      <Plate cx={368} cy={-150} r={24} />
      <Plate cx={410} cy={-112} r={18} />
      <Awning x0={210} x1={430} y={-98} a="#FFC83D" b="#FFF3E4" shade="#EBA123" />
      <Pot cx={250} base={0} s={0.75} t={BRASS} />
      <Pot cx={310} base={0} s={0.95} t={CLAY} />
      <Pot cx={378} base={0} s={0.8} t={BRASS} />

      {/* 8: a lilac house with a lattice window and a scarf stall */}
      <Facade x={440} w={360} h={500} t={LILAC} />
      <Mashrabiya cx={620} y={-300} w={160} h={136} />
      <Awning x0={452} x1={788} y={-212} a="#B9A6F5" b="#FFF3E4" shade="#937EE0" />
      {['#FF8FB8', '#FFC83D', '#3FC1CF', '#FF9C57', '#8FE3C8', '#FF4F9A', '#B3A5F2', '#FBEA9A'].map((c, i) => (
        <g key={c}>
          <path d={`M${474 + i * 40} -150 h30 v${92 + (i % 3) * 18} l-15 10 l-15 -10Z`} fill={c} />
          <path d={`M${474 + i * 40 + 20} -150 h10 v${92 + (i % 3) * 18} l-10 7Z`} fill="#000" opacity={0.08} />
        </g>
      ))}
      <rect x={462} y={-156} width={316} height={8} rx={4} fill={WOOD[1]} />

      {/* 9: a peach house with a fruit stall */}
      <Facade x={800} w={280} h={440} t={PEACH} />
      <ArchWindow cx={880} y={-300} w={46} h={76} t={PEACH} />
      <ArchWindow cx={1000} y={-300} w={46} h={76} t={PEACH} />
      <Awning x0={810} x1={1070} y={-200} a="#73CF86" b="#FFF3E4" shade="#48A96C" />
      <rect x={826} y={-66} width={228} height={66} rx={6} fill={WOOD[0]} />
      <rect x={826} y={-66} width={228} height={10} rx={5} fill={WOOD[2]} />
      {(
        [
          [870, '#FF9C57', '#E57A35'],
          [940, '#FFE27A', '#F2C94C'],
          [1010, '#E8574F', '#C74040'],
        ] as const
      ).map(([x, c, d]) => (
        <g key={x}>
          {[-20, 0, 20, -10, 10, 0].map((dx, i) => (
            <circle key={i} cx={x + dx} cy={-74 - (i >= 3 ? (i === 5 ? 34 : 18) : 2)} r={13} fill={i % 2 ? d : c} />
          ))}
          <ellipse cx={x} cy={-66} rx={36} ry={8} fill="#D9A866" />
        </g>
      ))}

      {/* 10: a sand house with sacks of beans and grain (far right) */}
      <Facade x={1080} w={910} h={480} t={SAND} />
      <Mashrabiya cx={1240} y={-290} w={150} h={124} />
      <ArchWindow cx={1420} y={-300} w={46} h={74} t={SAND} />
      <ArchWindow cx={1560} y={-300} w={46} h={74} t={SAND} />
      <path d={arch(1150, 1330, -196, 0)} fill={SAND[1]} />
      <path d={arch(1162, 1318, -184, 0)} fill={GLOW} />
      <Sack cx={1180} base={0} w={70} h={64} fill="#B9794A" dots="#8C5230" />
      <Sack cx={1250} base={0} w={76} h={72} fill="#FFF6E2" dots="#E9D9B8" />
      <Sack cx={1322} base={0} w={70} h={62} fill="#F0A24A" dots="#D9822E" />

      {/* strings of bulbs between the houses */}
      <Bulbs x0={-1300} y0={-430} x1={-960} y1={-470} sag={30} n={7} c="#FFD1E6" />
      <Bulbs x0={440} y0={-440} x1={800} y1={-400} sag={30} n={7} c="#FFD1E6" />
    </g>
  )
})

function Cobbles({ b, top }: { b: Box; top: number }) {
  // Rows of round stones that get bigger as they come closer.
  const rows: ReactNode[] = []
  let y = top + 10
  let r = 0
  while (y < b.H && r < 40) {
    const hRow = 12 + (y - top) * 0.09
    const w = hRow * 2.3
    const off = (r % 2) * w * 0.5
    for (let x = -off; x < b.W + w; x += w) {
      const k = r * 97 + Math.round(x)
      rows.push(<rect key={`${r}-${Math.round(x)}`} x={x + 3 + rand(k) * 3} y={y + 2} width={w - 8 - rand(k, 2) * 4} height={hRow - 5} rx={hRow * 0.45} fill={rand(k, 4) > 0.5 ? '#E4BBA2' : '#E8C2AA'} />)
    }
    y += hRow
    r++
  }
  return <g>{rows}</g>
}

/** Everything behind the customer: the sky, the far side of the street and the cobbles. */
export const MarketBack = memo(function MarketBack({ b }: { b: Box }) {
  const { W, H } = b
  const streetY = yAt(b, b.lay.street)
  const s = streetScale(b)
  const stars = Array.from({ length: 14 }, (_, i) => ({ x: rand(i, 7) * W, y: b.val + 24 + rand(i, 9) * (streetY - b.val) * 0.32, r: 5 + rand(i, 11) * 5 }))
  return (
    <Svg b={b}>
      <defs>
        <linearGradient id="market-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#AE9BEE" />
          <stop offset="0.5" stopColor="#E9AEDB" />
          <stop offset="1" stopColor="#FFD7B8" />
        </linearGradient>
        <pattern id="market-lattice" width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="14" height="14" fill={LATTICE} />
          <rect x="3" y="3" width="8" height="8" rx="3" fill="#FFD994" />
        </pattern>
      </defs>
      <rect x={0} y={0} width={W} height={streetY + 4} fill="url(#market-sky)" />
      {stars.map((st, i) => (
        <path key={i} d={`M${st.x} ${st.y - st.r} Q${st.x} ${st.y} ${st.x + st.r} ${st.y} Q${st.x} ${st.y} ${st.x} ${st.y + st.r} Q${st.x} ${st.y} ${st.x - st.r} ${st.y} Q${st.x} ${st.y} ${st.x} ${st.y - st.r}Z`} fill="#FFF6D8" opacity={0.9} />
      ))}
      <g transform={`translate(${W / 2} ${streetY}) scale(${s})`}>
        <Facades />
      </g>
      {/* the street: a shadow along the houses' feet, then the cobbles, with warm light spilling from the shops */}
      <rect x={0} y={streetY} width={W} height={H - streetY} fill="#EDCDB6" />
      <Cobbles b={b} top={streetY} />
      <rect x={0} y={streetY} width={W} height={14 * s} fill="#C99AA0" opacity={0.35} />
      {[-380, 0, 1240, -1440].map((fx) => (
        <ellipse key={fx} cx={W / 2 + fx * s} cy={streetY + 26 * s} rx={150 * s} ry={22 * s} fill="#FFE6B8" opacity={0.5} />
      ))}
    </Svg>
  )
})

/** The kilim cloth on the counter's front: bands of pink, cream and turquoise with a zigzag. */
function Kilim({ W, y, h }: { W: number; y: number; h: number }) {
  const zig = (y0: number, amp: number, step: number) => {
    let d = `M0 ${y0}`
    for (let x = 0, up = true; x <= W + step; x += step, up = !up) d += ` L${x} ${y0 + (up ? -amp : amp)}`
    return d
  }
  return (
    <g>
      <rect x={0} y={y} width={W} height={h} fill="#FF8FB8" />
      <rect x={0} y={y + 8} width={W} height={Math.max(0, h * 0.5)} fill="#FFF3E4" />
      <path d={zig(y + 8 + h * 0.25, h * 0.14, 26)} stroke="#3FC1CF" strokeWidth={Math.max(4, h * 0.09)} fill="none" strokeLinejoin="round" />
      <rect x={0} y={y + 8 + h * 0.5} width={W} height={6} fill="#FFC83D" />
      <rect x={0} y={y + 14 + h * 0.5} width={W} height={h} fill="#E7699C" />
    </g>
  )
}

/** A shallow woven tray of puffy round flatbread (aish baladi) on the counter. */
function Bread({ cx, base, s }: { cx: number; base: number; s: number }) {
  const loaves: [number, number, number][] = [
    [-24, -30, 42],
    [26, -34, 40],
    [0, -48, 46],
  ]
  return (
    <g transform={`translate(${cx} ${base}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={88} ry={11} fill="#7A4E36" opacity={0.18} />
      <path d="M-82 -18 Q-80 0 -62 2 H62 Q80 0 82 -18Z" fill="#D9A257" />
      <path d="M36 -18 H82 Q80 0 62 2 H40 Q50 -6 36 -18Z" fill="#BE8640" />
      <path d="M-74 -8 H74" stroke="#F2C987" strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={0} cy={-18} rx={82} ry={15} fill="#F2CC8A" />
      <ellipse cx={0} cy={-18} rx={72} ry={10} fill="#D6A05C" />
      {loaves.map(([x, y, r], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y + 6} rx={r} ry={r * 0.36} fill="#C98443" />
          <ellipse cx={x} cy={y} rx={r} ry={r * 0.34} fill="#EDB873" />
          <ellipse cx={x - r * 0.18} cy={y - r * 0.06} rx={r * 0.55} ry={r * 0.15} fill="#F8D9A2" />
          <circle cx={x + r * 0.35} cy={y + r * 0.05} r={2.4} fill="#FFF3DE" />
          <circle cx={x - r * 0.4} cy={y + r * 0.1} r={2} fill="#FFF3DE" />
          <circle cx={x + r * 0.1} cy={y - r * 0.12} r={1.8} fill="#FFF3DE" />
        </g>
      ))}
    </g>
  )
}

/** A woven runner down the middle of the counter, under the bowl: pink, with stripes, little diamonds and a fringe. */
function Runner({ W, ct, lipY }: { W: number; ct: number; lipY: number }) {
  const cx = W / 2
  const back = Math.min(W * 0.15, 200)
  const front = Math.min(W * 0.2, 270)
  const at = (t: number) => back + (front - back) * t
  const y = (t: number) => ct + 6 + (lipY - ct - 6) * t
  const band = (f0: number, f1: number) => `M${cx + at(0) * f0} ${y(0)} H${cx + at(0) * f1} L${cx + at(1) * f1} ${y(1)} H${cx + at(1) * f0}Z`
  return (
    <g>
      <path d={band(-1, 1)} fill="#FFC4DA" />
      <path d={`${band(-1, -0.82)} ${band(0.82, 1)}`} fill="#FF8FB8" />
      <path d={`${band(-0.7, -0.64)} ${band(0.64, 0.7)}`} fill="#FFF3E4" />
      {[0.12, 0.34, 0.58, 0.84].map((t) => {
        const r = 10 + 10 * t
        return <path key={t} d={`M${cx} ${y(t) - r * 0.6} l${r} ${r * 0.6} l${-r} ${r * 0.6} l${-r} ${-r * 0.6}Z`} fill={t > 0.5 ? '#3FC1CF' : '#FF8FB8'} />
      })}
      <path d={Array.from({ length: 17 }, (_, i) => `M${cx - front + 8 + i * ((front * 2 - 16) / 16)} ${lipY} v14`).join(' ')} stroke="#FF8FB8" strokeWidth={4} strokeLinecap="round" />
    </g>
  )
}

/** In front of the customer: the stall's posts, its striped awning and (in play) the counter. */
export const MarketFront = memo(function MarketFront({ b, counter = true }: { b: Box; counter?: boolean }) {
  const { W, H } = b
  const ct = counter ? yAt(b, b.lay.back) : H
  const lipY = yAt(b, b.lay.lip)
  const post = b.wide ? 30 : 26
  // The awning: pink and cream stripes, scalloped, with gold tassels.
  const { n, step, scallop, band } = awning(b)
  return (
    <Svg b={b}>
      {/* posts */}
      {[0, W - post].map((x) => (
        <g key={x}>
          <rect x={x} y={band} width={post} height={ct - band} fill={WOOD[0]} />
          <rect x={x} y={band} width={post * 0.3} height={ct - band} fill={WOOD[2]} />
          <rect x={x + post * 0.72} y={band} width={post * 0.28} height={ct - band} fill={WOOD[1]} />
        </g>
      ))}
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <rect x={i * step} y={0} width={step + 0.5} height={band} fill={i % 2 ? '#FFF3E4' : '#FF8FB8'} />
          <rect x={i * step + step * 0.66} y={0} width={step * 0.34 + 0.5} height={band} fill={i % 2 ? '#F6E2CC' : '#F27BA8'} />
          <path d={`M${i * step} ${band - 1} h${step} a${step / 2} ${scallop} 0 0 1 ${-step} 0Z`} fill={i % 2 ? '#FFF3E4' : '#FF8FB8'} />
          <path d={`M${i * step + step * 0.66} ${band - 1} h${step * 0.34} a${step / 2} ${scallop} 0 0 1 ${-step * 0.34} ${scallop * 0.74}Z`} fill={i % 2 ? '#F6E2CC' : '#F27BA8'} />
        </g>
      ))}
      <rect x={0} y={band - 10} width={W} height={8} fill="#FFC83D" />
      {Array.from({ length: n + 1 }, (_, i) => (
        <g key={i}>
          {/* each tassel hangs from the gold rail: a knot on the rail, a cord, then the tassel */}
          <rect x={i * step - 2.5} y={band - 6} width={5} height={14} fill="#FFC83D" />
          <path d={`M${i * step - 2.5} ${band - 2} v10`} stroke="#E5A12A" strokeWidth={1.5} />
          <circle cx={i * step} cy={band - 6} r={5} fill="#FFC83D" />
          <path d={`M${i * step - 6} ${band + 8} Q${i * step} ${band + 4} ${i * step + 6} ${band + 8} L${i * step + 4} ${band + 22} H${i * step - 4}Z`} fill="#FFC83D" />
        </g>
      ))}

      {counter && (
        <g>
          {/* the counter's top, planks running across, with a woven runner down the middle under the bowl */}
          <rect x={0} y={ct} width={W} height={lipY - ct} fill="#D7A273" />
          {[0.16, 0.38, 0.66].map((f) => (
            <rect key={f} x={0} y={ct + (lipY - ct) * f} width={W} height={4} fill="#BE8659" />
          ))}
          <rect x={0} y={ct} width={W} height={8} fill="#ECC197" />
          {/* the front edge, then the cloth hanging over the front, then the runner (its fringe hangs over the edge) */}
          <rect x={0} y={lipY} width={W} height={18} fill="#A86F4A" />
          <rect x={0} y={lipY} width={W} height={5} fill="#E5B78F" />
          <Kilim W={W} y={lipY + 18} h={Math.max(10, H - lipY - 18)} />
          <Runner W={W} ct={ct} lipY={lipY} />
          <Bread cx={W * (b.wide ? 0.1 : 0.13)} base={ct + (lipY - ct) * (b.wide ? 0.34 : 0.3)} s={b.wide ? 1.15 : 0.95} />
        </g>
      )}
    </Svg>
  )
})

// ---------------------------------------------------------------------------------------------------------------
// The whole stall: the drawings in their layers, with the customer, Miu and the play in between.

const BoxContext = createContext<Box | null>(null)
/** The scene's box, for what is drawn inside `MarketScene` (null until it is measured). */
export const useMarketBox = () => useContext(BoxContext)

/** The spice cones on the middle stall, in the far street's own units (see Facades). */
const CONES = [
  { fx: -136, top: -144, color: '#F0655A' },
  { fx: -68, top: -156, color: '#FFD23F' },
  { fx: 0, top: -166, color: '#FF9C57' },
  { fx: 68, top: -154, color: '#8DC26F' },
  { fx: 136, top: -142, color: '#B9794A' },
]

/** The spice stall answers a tap: the nearest cone puffs a little cloud of its spice. */
function SpiceStall({ b, onTap }: { b: Box; onTap: () => void }) {
  const [puffs, setPuffs] = useState<{ id: number; cone: number }[]>([])
  const next = useRef(0)
  const s = streetScale(b)
  const streetY = yAt(b, b.lay.street)
  const toX = (fx: number) => ((b.W / 2 + fx * s) / b.W) * 100
  const toY = (fy: number) => ((streetY + fy * s) / b.H) * 100
  const left = toX(-180)
  const right = toX(180)
  return (
    <>
      <button
        aria-label="Spices"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const f = (e.clientX - r.left) / r.width
          const cone = Math.max(0, Math.min(CONES.length - 1, Math.round(f * (CONES.length - 1))))
          const id = next.current++
          setPuffs((p) => [...p.slice(-4), { id, cone }])
          onTap()
        }}
        // Centred on the stall and at least the device's target size both ways (--target), however small the street is drawn.
        style={{ position: 'absolute', left: `${(left + right) / 2}%`, width: `${right - left}%`, top: `${toY(-95)}%`, height: `${toY(0) - toY(-190)}%`, minWidth: 'var(--target)', minHeight: 'var(--target)', translate: '-50% -50%', zIndex: 1 }}
      />
      <AnimatePresence>
        {puffs.map(({ id, cone }) => {
          const c = CONES[cone]
          return (
            <motion.div
              key={id}
              aria-hidden
              initial={{ opacity: 0.95, scale: 0.4, y: 0 }}
              animate={{ opacity: 0, scale: 1.6, y: -60 * s / b.px }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1, ease: 'easeOut' }}
              onAnimationComplete={() => setPuffs((p) => p.filter((q) => q.id !== id))}
              style={{ position: 'absolute', left: `${toX(c.fx)}%`, top: `${toY(c.top)}%`, width: (90 * s) / b.px, height: (90 * s) / b.px, translate: '-50% -50%', pointerEvents: 'none', zIndex: 1 }}
            >
              {[
                [0.5, 0.5, 0.46],
                [0.24, 0.62, 0.3],
                [0.76, 0.6, 0.32],
                [0.4, 0.26, 0.28],
                [0.66, 0.3, 0.26],
              ].map(([x, y, r], i) => (
                <div key={i} style={{ position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, width: `${r * 100}%`, height: `${r * 100}%`, translate: '-50% -50%', borderRadius: '50%', background: c.color, opacity: 0.75 }} />
              ))}
            </motion.div>
          )
        })}
      </AnimatePresence>
    </>
  )
}

/**
 * Miu's stall, filling its parent: the street behind, then `customer`, then the posts, awning and counter, the
 * lanterns, `miu` (sitting on the counter) and `children` (the play) on top. Everything inside is laid out in cqw/cqh
 * of this full-screen box, like the drawing. `still` is the story's picture: no counter, nothing to tap.
 */
export function MarketScene({ customer, miu, children, still = false, onLantern, onSpice }: { customer?: ReactNode; miu?: ReactNode; children?: ReactNode; still?: boolean; onLantern?: () => void; onSpice?: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const { width, height } = useElementSize(ref)
  const b = useMemo(() => marketBox(width, height), [width, height])
  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'size', background: '#EDCDB6', pointerEvents: still ? 'none' : undefined }}>
      {b && (
        <BoxContext.Provider value={b}>
          <div style={{ position: 'absolute', inset: 0, willChange: 'transform' }}>
            <MarketBack b={b} />
          </div>
          {!still && <SpiceStall b={b} onTap={() => onSpice?.()} />}
          {customer}
          <div style={{ position: 'absolute', inset: 0, willChange: 'transform', pointerEvents: 'none' }}>
            <MarketFront b={b} counter={!still} />
          </div>
          <Lanterns b={b} onTap={still ? undefined : () => onLantern?.()} />
          {miu}
          {children}
        </BoxContext.Provider>
      )}
    </div>
  )
}

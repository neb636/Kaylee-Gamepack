// Chef Fu's kitchen, drawn by hand in code (look.tsx): no generated pictures.
//
// One camera: she stands at the counter and looks across it at Chef Fu and the back wall, so the wall, the shelves and
// the round window are straight-on and the work top is a band seen a little from above (the same for every screen).
// `KitchenBack` goes behind Chef Fu: the tiled wall, the beam the lanterns hang from, the moon window on Pudong at
// dusk, shelves of steamers, bowls and jars, and the copper hood with its hanging tools. `KitchenFront` is the counter
// in front of him. Both are laid out from `kitchenLayout`, the same numbers the play layer uses (Kitchen.tsx).
import { motion } from 'motion/react'
import { memo, useRef, useState, type ReactNode } from 'react'
import { clamp, sounds, useElementSize } from '../../../../../../sdk'
import { HIT } from '../../bamboo/hit'
import { BAMBOO, DARKWOOD, FILL, GLOW, GOLD, JADE, LEAF, PaperLantern, PINK, RED, SceneSvg, WOOD, rand, sceneBox, type Box, type Tone } from './look'
import { PudongView } from './Skyline'

/** The counter's share of the screen's height (Kitchen.tsx sets `--counter-h` from this). */
export const counterShare = (wide: boolean) => (wide ? 0.4 : 0.36)
/** How much of the counter's height is its work top (the rest is the cabinet front). */
export const TOP_SHARE = 0.62

/** Where the kitchen's things are, in scene units. */
export function kitchenLayout(b: Box) {
  const counterH = b.H * counterShare(b.wide)
  const counterY = b.H - counterH
  // On a short screen (a phone on its side) the top bar sits beside the prompt, not above it.
  const top = (b.H / b.px < 500 ? 24 : 104) * b.px
  const beam = clamp(top * 0.42, 44, 70)
  const wallH = counterY - top
  const r = b.wide ? clamp((counterY - Math.max(top * 0.8, beam) - 60) / 2, 130, 250) : Math.min(b.W * 0.215, wallH * 0.3)
  // Wide: the window is between Chef Fu and the stove. Upright: it is on the right, over the stove.
  const win = b.wide ? { cx: b.W * 0.565, cy: counterY - r - 34, r } : { cx: b.W * 0.73, cy: counterY - r - Math.max(110, wallH * 0.2), r }
  // The copper hood hangs over the stove on a wide screen (upright, the window is there instead).
  const hoodW = Math.min(440, b.W * 0.34)
  const hood = b.wide ? { x0: b.W - hoodW - 10, x1: b.W + 40, y1: Math.min(counterY - 330, beam + 190) } : null
  // Shelves fill the wall to the left of the window (Chef Fu stands in front of them).
  const shelfX1 = win.cx - r - (b.wide ? 50 : 110)
  const shelfYs = b.wide ? [beam + (counterY - beam) * 0.3, beam + (counterY - beam) * 0.62] : [top + wallH * 0.22, top + wallH * 0.42, top + wallH * 0.62]
  const lanternX = b.wide ? [b.W * 0.765] : [b.W * 0.14, b.W * 0.9]
  return { counterH, counterY, top, beam, win, hood, shelfX1, shelfYs, lanternX }
}

const TILE_A = '#FFE0E8'
const TILE_B = '#FFD0DC'
const GROUT = '#FFF1F4'
const COPPER: Tone = ['#F0A56A', '#D07F48', '#FBCB9C']
const STEEL: Tone = ['#C9C6E0', '#A6A2C8', '#EEECFA']
const CHINA: Tone = ['#FFFFFF', '#DDE6FA', '#6FA0F0'] // white bowls with a blue rim
const MAPLE: Tone = ['#F8DDB0', '#E8BF86', '#FDEBCB']
const CABINET: Tone = ['#F4A8BE', '#E58CA8', '#FBC9D7']

// --- Things on the shelves: each stands on (x, base) -------------------------------------------------------------

function Steamers({ x, base, n, w = 120 }: { x: number; base: number; n: number; w?: number }) {
  const h = 34
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const y = base - (i + 1) * h
        return (
          <g key={i}>
            <rect x={x - w / 2} y={y} width={w} height={h} rx={7} fill={BAMBOO[0]} />
            <rect x={x + w / 2 - 20} y={y} width={20} height={h} rx={7} fill={BAMBOO[1]} />
            <rect x={x - w / 2} y={y + 5} width={w} height={5} fill={BAMBOO[2]} />
            <rect x={x - w / 2} y={y + h - 9} width={w} height={5} fill={BAMBOO[1]} />
          </g>
        )
      })}
      <path d={`M${x - w / 2 - 3} ${base - n * h} Q${x} ${base - n * h - 30} ${x + w / 2 + 3} ${base - n * h}Z`} fill={BAMBOO[2]} />
      <path d={`M${x + 8} ${base - n * h - 14} Q${x + w * 0.36} ${base - n * h - 10} ${x + w / 2 + 3} ${base - n * h}H${x + 8}Z`} fill={BAMBOO[0]} />
      <rect x={x - 12} y={base - n * h - 24} width={24} height={10} rx={5} fill={BAMBOO[1]} />
    </g>
  )
}

function Bowls({ x, base, n, w = 96 }: { x: number; base: number; n: number; w?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const y = base - i * 15
        return (
          <g key={i}>
            <path d={`M${x - w / 2} ${y - 30} H${x + w / 2} C${x + w / 2} ${y - 8} ${x + w * 0.24} ${y} ${x} ${y} C${x - w * 0.24} ${y} ${x - w / 2} ${y - 8} ${x - w / 2} ${y - 30}Z`} fill={CHINA[0]} />
            <path d={`M${x + w * 0.16} ${y - 30} H${x + w / 2} C${x + w / 2} ${y - 8} ${x + w * 0.24} ${y} ${x + w * 0.04} ${y} C${x + w * 0.2} ${y - 6} ${x + w * 0.24} ${y - 18} ${x + w * 0.16} ${y - 30}Z`} fill={CHINA[1]} />
            <rect x={x - w / 2} y={y - 33} width={w} height={8} rx={4} fill={CHINA[2]} />
          </g>
        )
      })}
    </g>
  )
}

function Jar({ x, base, w, h, t, lid }: { x: number; base: number; w: number; h: number; t: Tone; lid: Tone }) {
  return (
    <g>
      <rect x={x - w / 2} y={base - h} width={w} height={h} rx={w * 0.24} fill={t[0]} />
      <path d={`M${x + w * 0.14} ${base - h} H${x + w * 0.26} Q${x + w / 2} ${base - h} ${x + w / 2} ${base - h + w * 0.24} V${base - w * 0.24} Q${x + w / 2} ${base} ${x + w * 0.26} ${base} H${x + w * 0.14}Z`} fill={t[1]} />
      <rect x={x - w * 0.34} y={base - h * 0.82} width={w * 0.13} height={h * 0.5} rx={w * 0.06} fill={t[2]} />
      <rect x={x - w * 0.36} y={base - h * 0.56} width={w * 0.72} height={h * 0.32} rx={5} fill="#FFF7EA" />
      <circle cx={x} cy={base - h * 0.4} r={h * 0.09} fill={t[1]} />
      <rect x={x - w * 0.42} y={base - h - 12} width={w * 0.84} height={18} rx={6} fill={lid[0]} />
      <rect x={x - w * 0.42} y={base - h - 2} width={w * 0.84} height={8} rx={4} fill={lid[1]} />
    </g>
  )
}

function Teapot({ x, base, t, s = 1 }: { x: number; base: number; t: Tone; s?: number }) {
  return (
    <g transform={`translate(${x} ${base}) scale(${s})`}>
      <path d="M40 -44 C74 -50 80 -76 64 -86" stroke={t[1]} strokeWidth={11} strokeLinecap="round" fill="none" />
      <path d="M-44 -36 C-70 -40 -76 -64 -86 -70 L-78 -78 C-64 -70 -58 -56 -40 -56Z" fill={t[0]} />
      <ellipse cx={0} cy={-40} rx={50} ry={40} fill={t[0]} />
      <path d="M10 -80 C40 -74 52 -56 50 -38 C48 -16 30 -2 8 0 C28 -18 32 -56 10 -80Z" fill={t[1]} />
      <ellipse cx={-22} cy={-56} rx={9} ry={15} fill={t[2]} transform="rotate(24 -22 -56)" />
      <rect x={-26} y={-88} width={52} height={12} rx={6} fill={t[2]} />
      <circle cx={0} cy={-94} r={9} fill={t[1]} />
      <rect x={-30} y={-6} width={60} height={8} rx={4} fill={t[1]} />
    </g>
  )
}

/** Lucky bamboo in a little vase. */
function Plant({ x, base, s = 1 }: { x: number; base: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${base}) scale(${s})`}>
      {[-16, 0, 16].map((dx, i) => (
        <g key={dx}>
          <rect x={dx - 5} y={-128 + i * 16} width={10} height={90 - i * 16} rx={5} fill={LEAF[0]} />
          <rect x={dx - 5} y={-98 + i * 12} width={10} height={4} fill={LEAF[1]} />
          <path d={`M${dx} ${-126 + i * 16} C${dx - 30} ${-150 + i * 16} ${dx - 44} ${-132 + i * 16} ${dx - 46} ${-120 + i * 16} C${dx - 30} ${-126 + i * 16} ${dx - 14} ${-120 + i * 16} ${dx} ${-126 + i * 16}Z`} fill={LEAF[2]} />
          <path d={`M${dx} ${-126 + i * 16} C${dx + 26} ${-156 + i * 16} ${dx + 42} ${-140 + i * 16} ${dx + 44} ${-126 + i * 16} C${dx + 28} ${-132 + i * 16} ${dx + 12} ${-124 + i * 16} ${dx} ${-126 + i * 16}Z`} fill={LEAF[0]} />
        </g>
      ))}
      <path d="M-32 -48 H32 L26 0 H-26Z" fill={PINK[0]} />
      <path d="M12 -48 H32 L26 0 H10Z" fill={PINK[1]} />
      <rect x={-36} y={-54} width={72} height={12} rx={6} fill={PINK[2]} />
    </g>
  )
}

function Cups({ x, base }: { x: number; base: number }) {
  return (
    <g>
      {[0, 46].map((dx) => (
        <g key={dx}>
          <path d={`M${x + dx - 18} ${base - 32} H${x + dx + 18} L${x + dx + 13} ${base} H${x + dx - 13}Z`} fill={CHINA[0]} />
          <path d={`M${x + dx + 6} ${base - 32} H${x + dx + 18} L${x + dx + 13} ${base} H${x + dx + 5}Z`} fill={CHINA[1]} />
          <rect x={x + dx - 19} y={base - 34} width={38} height={7} rx={3.5} fill={JADE[0]} />
        </g>
      ))}
    </g>
  )
}

/** A dark soy bottle with a red cap. */
function Bottle({ x, base, s = 1 }: { x: number; base: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${base}) scale(${s})`}>
      <path d="M-20 0 V-66 C-20 -84 -9 -86 -9 -104 H9 C9 -86 20 -84 20 -66 V0Z" fill={DARKWOOD[1]} />
      <path d="M6 -104 H9 C9 -86 20 -84 20 -66 V0 H6Z" fill="#4E2C1A" />
      <rect x={-13} y={-76} width={7} height={52} rx={3.5} fill={DARKWOOD[2]} />
      <rect x={-17} y={-58} width={34} height={34} rx={5} fill="#FFF7EA" />
      <circle cx={0} cy={-41} r={8} fill={RED[0]} />
      <rect x={-11} y={-120} width={22} height={18} rx={5} fill={RED[0]} />
    </g>
  )
}

/** A crock of chopsticks and a wooden spoon. */
function Crock({ x, base, s = 1 }: { x: number; base: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${base}) scale(${s})`}>
      <path d="M-14 -60 L-22 -138 M-2 -60 L-4 -146 M10 -60 L20 -140" stroke={WOOD[0]} strokeWidth={7} strokeLinecap="round" />
      <path d="M18 -60 L34 -120" stroke={WOOD[1]} strokeWidth={8} strokeLinecap="round" />
      <ellipse cx={38} cy={-132} rx={13} ry={18} fill={WOOD[0]} transform="rotate(16 38 -132)" />
      <path d="M-34 -70 H34 L28 0 H-28Z" fill={JADE[0]} />
      <path d="M12 -70 H34 L28 0 H10Z" fill={JADE[1]} />
      <rect x={-38} y={-76} width={76} height={13} rx={6} fill={JADE[2]} />
      <path d="M-22 -40 H2" stroke={JADE[2]} strokeWidth={6} strokeLinecap="round" />
    </g>
  )
}

/** A braid of garlic hanging from (x, y). */
function Garlic({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 V150" stroke={WOOD[1]} strokeWidth={6} strokeLinecap="round" />
      {[
        [-16, 46],
        [15, 74],
        [-15, 104],
        [14, 134],
        [0, 162],
      ].map(([dx, dy], i) => (
        <g key={i}>
          <path d={`M${dx} ${dy - 24} C${dx + 24} ${dy - 14} ${dx + 26} ${dy + 18} ${dx} ${dy + 20} C${dx - 26} ${dy + 18} ${dx - 24} ${dy - 14} ${dx} ${dy - 24}Z`} fill="#FFF6E6" />
          <path d={`M${dx} ${dy - 24} C${dx + 24} ${dy - 14} ${dx + 26} ${dy + 18} ${dx} ${dy + 20} C${dx + 12} ${dy + 6} ${dx + 10} ${dy - 12} ${dx} ${dy - 24}Z`} fill="#EDD9BE" />
        </g>
      ))}
    </g>
  )
}

/** A string of red chilies hanging from (x, y). */
function Chilies({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 V136" stroke={WOOD[1]} strokeWidth={5} strokeLinecap="round" />
      {Array.from({ length: 7 }, (_, i) => {
        const side = i % 2 ? 1 : -1
        const dy = 30 + i * 17
        return (
          <g key={i} transform={`translate(0 ${dy}) rotate(${side * (34 + (i % 3) * 8)})`}>
            <path d="M-8 0 C-9 22 -4 40 2 52 C6 38 9 20 8 0Z" fill={i % 3 === 2 ? RED[2] : RED[0]} />
            <path d="M2 2 C3 22 4 38 2 52 C6 38 9 20 8 0Z" fill={RED[1]} />
            <rect x={-6} y={-7} width={12} height={9} rx={4} fill={LEAF[1]} />
          </g>
        )
      })}
    </g>
  )
}

/** A red paper-cut for the New Year: a diamond with a gold fish (no writing). Around (0,0), 2s across. */
function PaperCut({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s / 100})`}>
      <path d="M0 -100 L100 0 L0 100 L-100 0Z" fill={RED[0]} />
      <path d="M0 -100 L100 0 L0 100 L0 70 L70 0 L0 -70Z" fill={RED[1]} />
      <path d="M0 -78 L78 0 L0 78 L-78 0Z" fill="none" stroke={GOLD[0]} strokeWidth={6} />
      {/* the fish: plenty every year */}
      <path d="M-40 4 C-24 -26 16 -30 36 -6 L58 -26 V30 L36 10 C16 34 -24 30 -40 4Z" fill={GOLD[0]} />
      <path d="M-40 4 C-24 22 10 26 36 10 L58 30 V14 L36 2 C12 14 -18 14 -40 4Z" fill={GOLD[1]} />
      <circle cx={-22} cy={-4} r={5} fill={RED[1]} />
      <path d="M-4 -12 C4 -4 4 10 -4 18 M12 -12 C20 -4 20 10 12 18" stroke={RED[0]} strokeWidth={4} fill="none" strokeLinecap="round" />
      {[
        [0, -90],
        [90, 0],
        [0, 90],
        [-90, 0],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={7} fill={GOLD[2]} />
      ))}
    </g>
  )
}

/** One wooden shelf from x0 to x1 with its top at y. */
function Shelf({ x0, x1, y }: { x0: number; x1: number; y: number }) {
  return (
    <g>
      {[x0 + 60, x1 - 60].map((x) => (x > x0 && x < x1 ? <path key={x} d={`M${x - 9} ${y + 16} H${x + 9} V${y + 62} L${x - 9} ${y + 34}Z`} fill={DARKWOOD[0]} /> : null))}
      <rect x={x0} y={y} width={x1 - x0} height={20} rx={6} fill={WOOD[0]} />
      <rect x={x0} y={y} width={x1 - x0} height={6} rx={3} fill={WOOD[2]} />
      <rect x={x0} y={y + 14} width={x1 - x0} height={6} rx={3} fill={WOOD[1]} />
      {/* its shadow on the tiles */}
      <rect x={x0 + 8} y={y + 20} width={x1 - x0 - 8} height={10} fill="#F2A9BE" opacity={0.5} />
    </g>
  )
}

/** What stands on shelf `row`, filling it from x0 to x1 (a fixed order, so it is the same kitchen every time). */
function ShelfThings({ x0, x1, y, row }: { x0: number; x1: number; y: number; row: number }) {
  const kinds = [
    ['bowls', 'jar-jade', 'steamers', 'teapot', 'jar-red', 'plant', 'cups', 'jar-gold'],
    ['steamers', 'jar-gold', 'cups', 'jar-pink', 'bowls', 'teapot', 'jar-jade', 'steamers'],
    ['plant', 'jar-red', 'bowls', 'steamers', 'jar-jade', 'cups', 'teapot', 'jar-pink'],
  ][row % 3]
  const width: Record<string, number> = { bowls: 130, steamers: 160, teapot: 170, plant: 120, cups: 120, 'jar-jade': 96, 'jar-red': 90, 'jar-gold': 100, 'jar-pink': 92 }
  const out: ReactNode[] = []
  let x = x0 + 26
  for (let i = 0; x < x1 - 40 && i < 24; i++) {
    const kind = kinds[i % kinds.length]
    const w = width[kind]
    const cx = x + w / 2
    if (cx + w * 0.3 > x1) break
    if (kind === 'bowls') out.push(<Bowls key={i} x={cx} base={y} n={3 + ((i + row) % 2)} />)
    else if (kind === 'steamers') out.push(<Steamers key={i} x={cx} base={y} n={2 + ((i + row) % 2)} w={126} />)
    else if (kind === 'teapot') out.push(<Teapot key={i} x={cx + 10} base={y} t={row % 2 ? JADE : PINK} s={0.86} />)
    else if (kind === 'plant') out.push(<Plant key={i} x={cx} base={y} s={0.82} />)
    else if (kind === 'cups') out.push(<Cups key={i} x={cx - 22} base={y} />)
    else if (kind === 'jar-jade') out.push(<Jar key={i} x={cx} base={y} w={70} h={98} t={JADE} lid={WOOD} />)
    else if (kind === 'jar-red') out.push(<Jar key={i} x={cx} base={y} w={62} h={80} t={RED} lid={GOLD} />)
    else if (kind === 'jar-gold') out.push(<Jar key={i} x={cx} base={y} w={72} h={110} t={GOLD} lid={RED} />)
    else out.push(<Jar key={i} x={cx} base={y} w={64} h={86} t={PINK} lid={JADE} />)
    x += w
  }
  return <g>{out}</g>
}

/** The moon window's frame and glass shine, drawn over the view. Around (0,0), radius r. */
function WindowFrame({ r }: { r: number }) {
  const k = r / 100
  return (
    <g transform={`scale(${k})`}>
      <circle r={100} fill="none" stroke={DARKWOOD[0]} strokeWidth={17} />
      <path d="M-71 71 A100 100 0 0 0 71 71 A100 100 0 0 0 100 0" fill="none" stroke={DARKWOOD[1]} strokeWidth={17} />
      <circle r={93} fill="none" stroke={WOOD[2]} strokeWidth={4} />
      <circle r={108} fill="none" stroke={WOOD[0]} strokeWidth={5} />
      {/* the carved corners of the lattice, top left and top right */}
      {[-1, 1].map((sx) => (
        <g key={sx} transform={`scale(${sx} 1)`}>
          <path d="M-88 -30 H-58 V-58 H-30 V-86" fill="none" stroke={RED[0]} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
          <path d="M-74 -44 H-72 M-44 -72 H-42" stroke={GOLD[0]} strokeWidth={8} strokeLinecap="round" />
        </g>
      ))}
      {/* glass shine */}
      <path d="M-62 -52 L-30 -78 M-70 -22 L-8 -74" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.28} />
    </g>
  )
}

/** The copper hood over the stove: a canopy (its rim is the rail the tools hang from) and a chimney up to the beam. */
function Hood({ x0, x1, y0, y1 }: { x0: number; x1: number; y0: number; y1: number }) {
  const w = x1 - x0
  const top = Math.max(y0, y1 - 170)
  return (
    <g>
      <rect x={x0 + w * 0.36} y={y0 - 4} width={w * 0.3} height={top - y0 + 30} fill={COPPER[0]} />
      <rect x={x0 + w * 0.56} y={y0 - 4} width={w * 0.1} height={top - y0 + 30} fill={COPPER[1]} />
      <rect x={x0 + w * 0.36} y={top - 16} width={w * 0.3} height={10} fill={COPPER[2]} />
      <path d={`M${x0 + w * 0.28} ${top} H${x1 - w * 0.22} L${x1} ${y1 - 26} H${x0}Z`} fill={COPPER[0]} />
      <path d={`M${x0 + w * 0.6} ${top} H${x1 - w * 0.22} L${x1} ${y1 - 26} H${x0 + w * 0.7}Z`} fill={COPPER[1]} />
      <path d={`M${x0 + w * 0.32} ${top + 16} L${x0 + w * 0.13} ${y1 - 42}`} stroke={COPPER[2]} strokeWidth={9} strokeLinecap="round" />
      <rect x={x0 - 8} y={y1 - 28} width={w + 16} height={28} rx={8} fill={COPPER[0]} />
      <rect x={x0 - 8} y={y1 - 28} width={w + 16} height={8} rx={4} fill={COPPER[2]} />
      <rect x={x0 - 8} y={y1 - 9} width={w + 16} height={9} rx={4} fill={COPPER[1]} />
      {Array.from({ length: Math.floor(w / 46) }, (_, i) => (
        <circle key={i} cx={x0 + 22 + i * 46} cy={y1 - 14} r={4} fill={COPPER[2]} />
      ))}
    </g>
  )
}

/** The wall behind everything: tiles, the beam, the shelves and what stands on them, the window's view and frame. */
const KitchenWall = memo(function KitchenWall({ b }: { b: Box }) {
  const L = kitchenLayout(b)
  const { counterY, beam, win, hood } = L
  const t = b.wide ? 62 : 66
  const view = win.r * 2
  const water = 0.75
  const scale = Math.min((win.r * 1.72) / 520, (view * water) / 600)
  const gap = hood ? hood.x0 - (win.cx + win.r) : 0
  const under = counterY - (win.cy + win.r)
  return (
    <SceneSvg b={b}>
      <defs>
        <pattern id="dumpling-kitchen-tiles" width={t * 2} height={t * 2} patternUnits="userSpaceOnUse">
          <rect width={t * 2} height={t * 2} fill={TILE_A} />
          <rect width={t} height={t} fill={TILE_B} />
          <rect x={t} y={t} width={t} height={t} fill={TILE_B} />
          <path d={`M0 0 H${t * 2} M0 ${t} H${t * 2} M0 0 V${t * 2} M${t} 0 V${t * 2}`} stroke={GROUT} strokeWidth={3} />
        </pattern>
        <clipPath id="dumpling-kitchen-window">
          <circle cx={win.cx} cy={win.cy} r={win.r - 4} />
        </clipPath>
      </defs>
      <rect x={0} y={0} width={b.W} height={counterY + 4} fill="url(#dumpling-kitchen-tiles)" />
      {/* a row of jade and gold tiles under the beam, and the beam's shadow */}
      <rect x={0} y={beam} width={b.W} height={30} fill="#F6B4C6" opacity={0.55} />
      <rect x={0} y={beam + 30} width={b.W} height={26} fill={JADE[0]} />
      {Array.from({ length: Math.ceil(b.W / 52) + 1 }, (_, i) => (
        <path key={i} d={`M${i * 52} ${beam + 43} l13 -11 l13 11 l-13 11Z`} fill={i % 2 ? GOLD[0] : JADE[2]} />
      ))}
      <rect x={0} y={beam + 56} width={b.W} height={5} fill={JADE[1]} />
      {/* the beam everything hangs from */}
      <rect x={0} y={-10} width={b.W} height={beam + 10} fill={DARKWOOD[0]} />
      <rect x={0} y={beam - 14} width={b.W} height={14} fill={DARKWOOD[1]} />
      <rect x={0} y={beam * 0.3} width={b.W} height={6} fill={DARKWOOD[2]} opacity={0.7} />
      {/* shelves on the left: Chef Fu stands in front of them */}
      {L.shelfYs.map((y, i) => (
        <g key={i}>
          <Shelf x0={-30} x1={L.shelfX1} y={y} />
          <ShelfThings x0={-10} x1={L.shelfX1} y={y} row={i} />
        </g>
      ))}
      {/* the window on Pudong: its shadow on the wall, the view, the frame */}
      <circle cx={win.cx + 6} cy={win.cy + 10} r={win.r + 10} fill="#F2A9BE" opacity={0.5} />
      <g clipPath="url(#dumpling-kitchen-window)">
        <g transform={`translate(${win.cx - win.r} ${win.cy - win.r})`}>
          <PudongView W={view} H={view} water={water} scale={scale} cx={win.r + 40 * scale} />
        </g>
      </g>
      <g transform={`translate(${win.cx} ${win.cy})`}>
        <WindowFrame r={win.r} />
      </g>
      {/* wide: the hood, with chilies and garlic beside it and a paper-cut where there is room.
          upright: they hang from a peg rail beside the window, and the paper-cut is under it when the wall is tall. */}
      {hood ? (
        <>
          <Hood x0={hood.x0} x1={hood.x1} y0={beam} y1={hood.y1} />
          <Chilies x={hood.x0 - 34} y={beam + 56} s={gap > 150 ? 1 : 0.8} />
          {gap > 260 && <Garlic x={hood.x0 - 110} y={beam + 56} s={0.9} />}
          {gap > 520 && <PaperCut x={win.cx + win.r + (gap - 150) / 2} y={win.cy - win.r * 0.1} s={Math.min(120, (gap - 220) / 2)} />}
        </>
      ) : (
        <>
          <rect x={win.cx - win.r - 104} y={win.cy - win.r * 0.78} width={84} height={14} rx={7} fill={WOOD[0]} />
          <rect x={win.cx - win.r - 104} y={win.cy - win.r * 0.78 + 9} width={84} height={5} rx={2.5} fill={WOOD[1]} />
          <Chilies x={win.cx - win.r - 82} y={win.cy - win.r * 0.78 + 8} s={0.82} />
          <Garlic x={win.cx - win.r - 42} y={win.cy - win.r * 0.78 + 8} s={0.74} />
          {under > 300 && <PaperCut x={win.cx} y={win.cy + win.r + under * 0.42} s={Math.min(96, under * 0.26)} />}
        </>
      )}
    </SceneSvg>
  )
})

/** Something that hangs and sways; a tap makes it swing wide. The box's top middle is the hook. */
function Swinger({ left, top, width, height, label, sway = 3, period = 3.4, delay = 0, onTap, children }: { left: number; top: number; width: number; height: number; label: string; sway?: number; period?: number; delay?: number; onTap: () => void; children: ReactNode }) {
  const [kick, setKick] = useState(0)
  return (
    <motion.div animate={{ rotate: [-sway, sway, -sway] }} transition={{ duration: period, delay, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'absolute', left, top, width, height, transformOrigin: '50% 0%', willChange: 'transform' }}>
      <motion.button
        key={kick}
        aria-label={label}
        initial={false}
        animate={kick ? { rotate: [0, 20, -15, 10, -6, 3, 0] } : { rotate: 0 }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
        onClick={() => {
          setKick((k) => k + 1)
          onTap()
        }}
        style={{ position: 'absolute', inset: 0, background: 'none', border: 'none', padding: 0, transformOrigin: '50% 0%', cursor: 'pointer' }}
      >
        <div style={HIT} />
        {children}
      </motion.button>
    </motion.div>
  )
}

const HANDLE = WOOD
/** The tools on the hood's rail. Each is drawn hanging from (0,0) in a 100 x 240 box. */
const TOOLS: { id: string; note: number; draw: ReactNode }[] = [
  {
    id: 'ladle',
    note: 3,
    draw: (
      <>
        <path d="M0 6 V150" stroke={STEEL[0]} strokeWidth={9} strokeLinecap="round" />
        <path d="M-32 150 H32 C32 186 18 202 0 202 C-18 202 -32 186 -32 150Z" fill={STEEL[0]} />
        <path d="M8 150 H32 C32 186 18 202 2 202 C16 190 18 170 8 150Z" fill={STEEL[1]} />
        <rect x={-34} y={146} width={68} height={9} rx={4.5} fill={STEEL[2]} />
      </>
    ),
  },
  {
    id: 'spatula',
    note: 5,
    draw: (
      <>
        <path d="M0 6 V96" stroke={HANDLE[0]} strokeWidth={12} strokeLinecap="round" />
        <path d="M0 96 V128" stroke={STEEL[1]} strokeWidth={8} />
        <path d="M-26 124 H26 L30 200 Q0 210 -30 200Z" fill={STEEL[0]} />
        <path d="M8 124 H26 L30 200 Q18 206 6 207Z" fill={STEEL[1]} />
        <path d="M-12 144 V186 M0 144 V190 M12 144 V186" stroke={STEEL[2]} strokeWidth={5} strokeLinecap="round" />
      </>
    ),
  },
  {
    id: 'skimmer',
    note: 7,
    draw: (
      <>
        <path d="M0 6 V118" stroke={HANDLE[0]} strokeWidth={12} strokeLinecap="round" />
        <path d="M0 6 V118" stroke={HANDLE[2]} strokeWidth={4} strokeLinecap="round" transform="translate(-3 0)" />
        <circle cx={0} cy={164} r={42} fill={GOLD[1]} />
        <circle cx={0} cy={164} r={34} fill="#FFF3D0" />
        <path d="M-30 150 H30 M-34 164 H34 M-30 178 H30 M-14 132 V196 M0 130 V198 M14 132 V196" stroke={GOLD[1]} strokeWidth={4} />
      </>
    ),
  },
]

/** Behind Chef Fu: the wall, the swaying lanterns, and the tools on the hood's rail (tap them: they swing). */
export function KitchenBack() {
  const ref = useRef<HTMLDivElement>(null)
  const { width, height } = useElementSize(ref)
  const b = sceneBox(width, height)
  const L = b && kitchenLayout(b)
  const u = b ? 1 / b.px : 1
  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: TILE_A }}>
      {b && L && (
        <>
          <KitchenWall b={b} />
          {/* a ferry crosses the window */}
          <div aria-hidden style={{ position: 'absolute', left: (L.win.cx - L.win.r + 6) * u, top: (L.win.cy - L.win.r + 6) * u, width: (L.win.r * 2 - 12) * u, height: (L.win.r * 2 - 12) * u, borderRadius: '50%', overflow: 'hidden', pointerEvents: 'none' }}>
            <motion.div initial={{ x: -L.win.r * 0.5 * u }} animate={{ x: L.win.r * 2.2 * u }} transition={{ duration: 26, repeat: Infinity, ease: 'linear', repeatDelay: 5 }} style={{ position: 'absolute', left: 0, top: `${70 + 5}%`, width: L.win.r * 0.36 * u, height: L.win.r * 0.17 * u, willChange: 'transform' }}>
              <svg viewBox="0 0 260 120" style={FILL}>
                <path d="M6 78 H250 L226 112 H30Z" fill="#FF8FB8" />
                <rect x={36} y={44} width={170} height={36} rx={8} fill="#FFF7F0" />
                <rect x={66} y={18} width={96} height={30} rx={8} fill="#FFF7F0" />
                {[48, 80, 112, 144].map((x) => (
                  <rect key={x} x={x} y={54} width={20} height={16} rx={4} fill={GLOW} />
                ))}
              </svg>
            </motion.div>
          </div>
          {/* lanterns hang from the beam */}
          {L.lanternX.map((x, i) => {
            const s = b.wide ? 0.95 : 1.05
            return (
              <Swinger key={i} label="lantern" left={(x - 100 * s) * u} top={(L.beam - 6) * u} width={200 * s * u} height={260 * s * u} delay={-i * 1.3} onTap={() => sounds.note(i ? 6 : 4)}>
                <svg viewBox="-100 -4 200 260" style={FILL}>
                  <PaperLantern drop={b.wide ? 30 : i ? 70 : 44} />
                </svg>
              </Swinger>
            )
          })}
          {/* the tools on the hood's rail */}
          {L.hood &&
            TOOLS.map((tool, i) => {
            const hood = L.hood!
            const w = hood.x1 - 40 - hood.x0
            const x = hood.x0 + w * (0.2 + i * 0.3)
            const s = b.wide ? 0.82 : 0.9
            return (
              <Swinger key={tool.id} label={tool.id} left={(x - 50 * s) * u} top={(hood.y1 - 4) * u} width={100 * s * u} height={240 * s * u} sway={1.6} period={4.2} delay={-i * 0.9} onTap={() => sounds.note(tool.note)}>
                <svg viewBox="-50 0 100 240" style={FILL}>
                  <path d="M0 0 V10" stroke={DARKWOOD[1]} strokeWidth={5} strokeLinecap="round" />
                  {tool.draw}
                </svg>
              </Swinger>
            )
          })}
        </>
      )}
    </div>
  )
}

/** The counter, still: the maple work top (seen a little from above) over the pink cabinet doors. */
const CounterStill = memo(function CounterStill({ b }: { b: Box }) {
  const L = kitchenLayout(b)
  const { counterY, counterH } = L
  const lip = counterY + counterH * TOP_SHARE
  const doors = Math.max(3, Math.round(b.W / 290))
  const dw = (b.W - 40) / doors
  const base = b.H - lip
  return (
    <SceneSvg b={b}>
      {/* the work top: boards running away from her, a pale far edge, flour where the dough is worked */}
      <rect x={0} y={counterY} width={b.W} height={lip - counterY} fill={MAPLE[0]} />
      <rect x={0} y={counterY} width={b.W} height={10} fill={MAPLE[2]} />
      {[0.26, 0.52, 0.78].map((f) => (
        <rect key={f} x={0} y={counterY + (lip - counterY) * f} width={b.W} height={4} rx={2} fill={MAPLE[1]} opacity={0.7} />
      ))}
      {Array.from({ length: Math.ceil(b.W / 210) }, (_, i) => (
        <path key={i} d={`M${60 + i * 210 + rand(i, 71) * 90} ${counterY + (lip - counterY) * (0.12 + rand(i, 73) * 0.7)} h${40 + rand(i, 75) * 50}`} stroke={MAPLE[1]} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      ))}
      {/* its front edge */}
      <rect x={0} y={lip - 6} width={b.W} height={26} fill={MAPLE[1]} />
      <rect x={0} y={lip - 6} width={b.W} height={7} fill={MAPLE[2]} />
      <rect x={0} y={lip + 14} width={b.W} height={8} fill="#D3A56C" />
      {/* the cabinet: doors with a panel and a jade knob, and the shadow under the work top */}
      <rect x={0} y={lip + 20} width={b.W} height={base} fill={CABINET[0]} />
      <rect x={0} y={lip + 20} width={b.W} height={16} fill={CABINET[1]} />
      {Array.from({ length: doors }, (_, i) => {
        const x = 20 + i * dw + 12
        const w = dw - 24
        const y = lip + 20 + base * 0.2
        const h = base * 0.66
        return (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} rx={14} fill={CABINET[2]} />
            <rect x={x + 12} y={y + 12} width={w - 24} height={h - 24} rx={9} fill={CABINET[0]} />
            <rect x={x + 12} y={y + 12} width={w - 24} height={8} rx={4} fill={CABINET[1]} />
            <circle cx={x + w / 2} cy={y + h * 0.3} r={11} fill={JADE[0]} />
            <circle cx={x + w / 2 - 3} cy={y + h * 0.3 - 3} r={4} fill={JADE[2]} />
          </g>
        )
      })}
      <rect x={0} y={b.H - base * 0.08} width={b.W} height={base * 0.08 + 2} fill={CABINET[1]} />
    </SceneSvg>
  )
})

/** In front of Chef Fu: the counter, with a few things standing along its far edge. */
export function KitchenFront() {
  const ref = useRef<HTMLDivElement>(null)
  const { width, height } = useElementSize(ref)
  const b = sceneBox(width, height)
  const L = b && kitchenLayout(b)
  return (
    <div ref={ref} aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {b && L && (
        <>
          <CounterStill b={b} />
          <SceneSvg b={b}>
            {/* along the far edge, under the window: soy sauce, the chopstick crock, a little dish of spring onions */}
            <g transform={`translate(${L.win.cx + (b.wide ? L.win.r * 0.2 : -L.win.r * 0.2)} ${L.counterY + 22})`}>
              <ellipse cx={30} cy={2} rx={150} ry={10} fill={MAPLE[1]} opacity={0.6} />
              <Bottle x={-70} base={0} s={0.86} />
              <Crock x={6} base={0} s={0.86} />
              <g transform="translate(96 0)">
                <path d="M-40 -26 H40 C40 -8 22 0 0 0 C-22 0 -40 -8 -40 -26Z" fill="#FFFFFF" />
                <path d="M14 -26 H40 C40 -8 22 0 4 0 C18 -6 22 -16 14 -26Z" fill="#DDE6FA" />
                <ellipse cx={0} cy={-27} rx={36} ry={9} fill={LEAF[0]} />
                {[-18, -4, 10, 22].map((x, i) => (
                  <circle key={x} cx={x} cy={-29 + (i % 2) * 3} r={5} fill={LEAF[2]} />
                ))}
                <rect x={-41} y={-30} width={82} height={7} rx={3.5} fill="#6FA0F0" />
              </g>
            </g>
          </SceneSvg>
        </>
      )}
    </div>
  )
}

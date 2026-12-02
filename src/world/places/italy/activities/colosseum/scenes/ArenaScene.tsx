// The inside of the Colosseum, drawn by hand in the flat look of the game shelf (see pizzeria/scenes/stage.tsx: no
// dark outlines, a base, a shade and a light tone, light from the top left). One straight-on camera, like a theater
// stage: the sky, the masts of the sun-shade on the top rim, the tiers of arches with a stone bench in front of each
// (the crowd sits on those), the pink marble wall round the arena, and under the floor either sand (the story) or the
// cutaway of the tunnels (the game). It is drawn from the arena's own layout, so the benches are always exactly where
// the crowd sits. What she plays with (ropes, doors, plaques, the lever, the shade) keeps Italy's ink line (Arena.tsx).
import { memo, useId, useRef } from 'react'
import { useElementSize, useLandscape } from '../../../../../../sdk'
import { C, Cloud } from '../../pizzeria/scenes/stage'

/** Spots in the arena, as fractions of its box. The crowd's seat rows are `rows`. */
export const LAYOUT = {
  wide: { floor: 0.71, face: 0.04, rows: [0.345, 0.48, 0.612], head: 0.062, span: [0.215, 0.785], sparkle: { x: 0.105, h: 0.25 }, cesare: { x: 0.9, h: 0.25 }, friend: 0.2, ropes: [0.17, 0.5, 0.83], ropeTop: 0.17, handle: 0.37, pull: 0.15, canvas: 0.2, plaque: 0.085, horn: { x: 0.5, y: 0.44, s: 0.2 } },
  tall: { floor: 0.685, face: 0.03, rows: [0.3, 0.402, 0.505, 0.605], head: 0.045, span: [0.19, 0.81], sparkle: { x: 0.1, h: 0.125 }, cesare: { x: 0.9, h: 0.13 }, friend: 0.125, ropes: [0.17, 0.5, 0.83], ropeTop: 0.17, handle: 0.36, pull: 0.1, canvas: 0.2, plaque: 0.06, horn: { x: 0.5, y: 0.45, s: 0.13 } },
}
export type ArenaLayout = (typeof LAYOUT)['wide']

/** The arena's box on a W x H screen: it covers the screen at its own shape (3:2 wide, 2:3 tall), so the stands run off
 *  both sides. On very wide screens (phones sideways) it keeps the floor and the tunnels and crops the sky. */
export function arenaBox(W: number, H: number, landscape: boolean) {
  const ratio = landscape ? 1.5 : 1024 / 1536
  const bw = Math.max(W, H * ratio)
  const bh = bw / ratio
  return { lay: landscape ? LAYOUT.wide : LAYOUT.tall, bw, bh, ox: (W - bw) / 2, oy: (H - bh) * (W / Math.max(H, 1) > 1.7 ? 1 : 0.5) }
}

const STONE = '#FBE6C2'
const STONE_LIGHT = '#FFF6E0'
const STONE_SHADE = '#EDCB94'
const ARCH = '#D9A982'
const ARCH_DEEP = '#C28E6A'
const EARTH = '#C99266'
const EARTH_LIGHT = '#D8A67C'
const TUNNEL = '#8A5B3D'
const TUNNEL_DEEP = '#6B432E'
const PENNANTS = ['#FF8FB8', '#B9A6F5', '#FFE27A']
const f = (n: number) => +n.toFixed(1)

/** One row of arches in a wall from `top` down to `bottom`, `pitch` apart. */
function Arcade({ bw, top, bottom, pitch, shift }: { bw: number; top: number; bottom: number; pitch: number; shift: number }) {
  const h = bottom - top
  const aw = pitch * 0.56
  const r = aw / 2
  const at = top + h * 0.16
  const out = []
  for (let x = -pitch + shift; x < bw + pitch; x += pitch) {
    const cx = x + pitch / 2
    out.push(
      <g key={x}>
        {/* the pale ring of stone round the arch, the dark inside, and its shadow under the top left */}
        <path d={`M${f(cx - r - 5)} ${f(bottom)}V${f(at + r)}A${f(r + 5)} ${f(r + 5)} 0 0 1 ${f(cx + r + 5)} ${f(at + r)}V${f(bottom)}Z`} fill={STONE_LIGHT} />
        <path d={`M${f(cx - r)} ${f(bottom)}V${f(at + r)}A${f(r)} ${f(r)} 0 0 1 ${f(cx + r)} ${f(at + r)}V${f(bottom)}Z`} fill={ARCH} />
        <path d={`M${f(cx - r)} ${f(bottom)}V${f(at + r)}A${f(r)} ${f(r)} 0 0 1 ${f(cx + r)} ${f(at + r)}A${f(r * 1.05)} ${f(r * 0.9)} 0 0 0 ${f(cx - r * 0.56)} ${f(at + r * 1.2)}V${f(bottom)}Z`} fill={ARCH_DEEP} />
        {/* the half column between two arches, with its little capital */}
        <rect x={f(x - pitch * 0.07)} y={f(top + h * 0.2)} width={f(pitch * 0.14)} height={f(h * 0.8)} fill={STONE_LIGHT} />
        <rect x={f(x + pitch * 0.02)} y={f(top + h * 0.2)} width={f(pitch * 0.05)} height={f(h * 0.8)} fill={STONE_SHADE} opacity="0.6" />
        <rect x={f(x - pitch * 0.11)} y={f(top + h * 0.13)} width={f(pitch * 0.22)} height={f(h * 0.09)} rx={f(h * 0.03)} fill={C.terracottaLight} />
      </g>,
    )
  }
  return <g>{out}</g>
}

/** A pot of pink flowers standing on (x, y). */
function FlowerPot({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${f(s)})`}>
      {[[-22, -44, 15], [0, -52, 18], [22, -44, 15]].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={i === 1 ? C.leaf : C.leafShade} />
      ))}
      {[[-24, -54], [-4, -66], [18, -58], [6, -44], [-14, -40]].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="9" fill={i % 2 ? '#FF6FA5' : '#FF8FB8'} />
          <circle cx={cx - 3} cy={cy - 3} r="3.4" fill="#FFD3E4" />
        </g>
      ))}
      <path d="M-24-32H24L17 0H-17Z" fill={C.terracotta} />
      <path d="M8-32H24L17 0H11Z" fill={C.terracottaShade} />
      <rect x="-28" y="-38" width="56" height="11" rx="5" fill={C.terracottaLight} />
    </g>
  )
}

/** An oil lantern hanging from (0, 0) in the tunnels, about 60 units tall. */
function Lantern() {
  return (
    <g>
      <rect x="-2" y="0" width="4" height="16" fill={TUNNEL_DEEP} />
      <path d="M-13 16H13L10 22H-10Z" fill={C.gold} />
      <rect x="-12" y="22" width="24" height="26" rx="6" fill="#FFF1B8" />
      <path d="M0 27C5 33 6 38 0 44C-6 38-5 33 0 27Z" fill="#FF9C57" />
      <rect x="-12" y="22" width="4" height="26" rx="2" fill={C.gold} />
      <rect x="8" y="22" width="4" height="26" rx="2" fill="#EBA123" />
      <path d="M-14 48H14L10 56H-10Z" fill="#EBA123" />
    </g>
  )
}

/** Where the lanterns hang in the tunnels (px in the arena's box), so Arena.tsx can lay a flickering glow on each. */
export function tunnelLights(bw: number, top: number, h: number) {
  const n = Math.max(5, Math.round(bw / 150))
  return Array.from({ length: n - 1 }, (_, i) => ({ x: ((i + 1) / n) * bw, y: top + h * 0.2, s: Math.max(0.5, Math.min(1.1, h / 300)) }))
}

export interface StandsProps {
  bw: number
  bh: number
  lay: ArenaLayout
  /** The part of the box that is on the screen (the sun and the clouds stay inside it). */
  view: { x0: number; x1: number; y0: number }
  /** Under the floor: the tunnels (the game) or just sand (the story). */
  cutaway?: boolean
}

/** The whole picture, as one still layer (`willChange`), so the crowd and the friends moving over it never redraw it. */
export const ArenaStands = memo(function ArenaStands({ bw, bh, lay, view, cutaway }: StandsProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const size = lay.head * bh
  const rows = lay.rows.map((r) => r * bh)
  const gap = rows[1] - rows[0]
  const band = size * 0.5
  const wallH = gap - band
  const rimY = rows[0] - wallH
  const cornice = size * 0.3
  const floorY = lay.floor * bh
  const faceB = floorY + lay.face * bh
  const n = Math.max(6, Math.round(bw / (size * 1.5)))
  const pitch = bw / n
  const lastB = rows[rows.length - 1] + band
  const vw = view.x1 - view.x0
  const skyTop = Math.max(0, view.y0)
  const mastTop = rimY - cornice - bh * 0.105
  const lights = tunnelLights(bw, faceB, bh - faceB)
  const tunnels = Math.max(5, Math.round(bw / 150))
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', willChange: 'transform' }}>
      <svg viewBox={`0 0 ${f(bw)} ${f(bh)}`} width="100%" height="100%" style={{ display: 'block' }}>
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.sky} />
            <stop offset="1" stopColor={C.skyLow} />
          </linearGradient>
          <radialGradient id={`${id}-sun`}>
            <stop offset="0" stopColor="#FFF6CC" stopOpacity="0.9" />
            <stop offset="1" stopColor="#FFF6CC" stopOpacity="0" />
          </radialGradient>
          {/* The stands curve away at both sides: a cool haze there. */}
          <linearGradient id={`${id}-curve`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#9E97DB" stopOpacity="0.26" />
            <stop offset="0.2" stopColor="#9E97DB" stopOpacity="0" />
            <stop offset="0.8" stopColor="#9E97DB" stopOpacity="0" />
            <stop offset="1" stopColor="#9E97DB" stopOpacity="0.26" />
          </linearGradient>
          <radialGradient id={`${id}-lamp`}>
            <stop offset="0" stopColor="#FFD98A" stopOpacity="0.75" />
            <stop offset="1" stopColor="#FFD98A" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Sky, sun and clouds. */}
        <rect width={f(bw)} height={f(rimY)} fill={`url(#${id}-sky)`} />
        <g transform={`translate(${f(view.x0 + vw * 0.88)} ${f(skyTop + (rimY - skyTop) * 0.4)}) scale(${f(size / 62)})`}>
          <circle r="150" fill={`url(#${id}-sun)`} />
          <circle r="58" fill="#FFE27A" />
          <circle r="58" fill="#FFF6CC" opacity="0.5" transform="translate(-10 -10) scale(0.72)" />
        </g>
        <Cloud x={view.x0 + vw * 0.36} y={skyTop + (rimY - skyTop) * 0.34} s={size / 70} />
        <Cloud x={view.x0 + vw * 0.66} y={skyTop + (rimY - skyTop) * 0.5} s={size / 56} opacity={0.92} />

        {/* The masts of the sun-shade, a pennant on each, and the line between their tops. */}
        <path d={Array.from({ length: 6 }, (_, k) => `M${f((k / 6) * bw)} ${f(mastTop + 8)}Q${f(((k + 0.5) / 6) * bw)} ${f(mastTop + bh * 0.03)} ${f(((k + 1) / 6) * bw)} ${f(mastTop + 8)}`).join('')} fill="none" stroke={C.woodLight} strokeWidth={f(Math.max(2, size * 0.05))} strokeLinecap="round" />
        {Array.from({ length: 7 }, (_, k) => {
          const x = (k / 6) * bw
          const w = size * 0.2
          const fl = size * 0.62
          return (
            <g key={k}>
              <rect x={f(x - w / 2)} y={f(mastTop)} width={f(w)} height={f(rimY - cornice - mastTop + 2)} rx={f(w / 2)} fill={C.wood} />
              <rect x={f(x - w / 2)} y={f(mastTop)} width={f(w * 0.36)} height={f(rimY - cornice - mastTop + 2)} rx={f(w * 0.18)} fill={C.woodLight} />
              <path d={`M${f(x + w * 0.4)} ${f(mastTop + fl * 0.12)}L${f(x + fl)} ${f(mastTop + fl * 0.34)}L${f(x + w * 0.4)} ${f(mastTop + fl * 0.6)}Z`} fill={PENNANTS[k % 3]} />
              <circle cx={f(x)} cy={f(mastTop)} r={f(w * 0.85)} fill={C.gold} />
              <circle cx={f(x - w * 0.25)} cy={f(mastTop - w * 0.25)} r={f(w * 0.3)} fill="#FFE189" />
            </g>
          )
        })}

        {/* The stands: stone, then one arcade and one bench per row of the crowd. */}
        <rect x="0" y={f(rimY)} width={f(bw)} height={f(floorY - rimY)} fill={STONE} />
        {rows.map((y, i) => (
          <g key={i}>
            <Arcade bw={bw} top={y - wallH} bottom={y} pitch={pitch} shift={i % 2 ? pitch / 2 : 0} />
            <rect x="0" y={f(y)} width={f(bw)} height={f(band)} fill={C.sand} />
            <rect x="0" y={f(y - band * 0.12)} width={f(bw)} height={f(band * 0.34)} rx={f(band * 0.12)} fill={STONE_LIGHT} />
            <rect x="0" y={f(y + band * 0.76)} width={f(bw)} height={f(band * 0.24)} fill={C.sandShade} opacity="0.75" />
          </g>
        ))}
        {/* The top rim, with pots of flowers between the masts. */}
        <rect x="0" y={f(rimY - cornice)} width={f(bw)} height={f(cornice)} fill={STONE_LIGHT} />
        <rect x="0" y={f(rimY - cornice * 0.34)} width={f(bw)} height={f(cornice * 0.34)} fill={STONE_SHADE} />
        {Array.from({ length: 6 }, (_, k) => (
          <FlowerPot key={k} x={((k + 0.5) / 6) * bw} y={rimY - cornice} s={size / 70} />
        ))}

        {/* The wall round the arena: pink marble panels between short posts. */}
        <rect x="0" y={f(lastB)} width={f(bw)} height={f(floorY - lastB)} fill={C.cream} />
        {Array.from({ length: n }, (_, k) => {
          const x = k * pitch
          const top = lastB + (floorY - lastB) * 0.2
          const h = (floorY - lastB) * 0.62
          return k % 4 === 0 ? (
            <g key={k}>
              <rect x={f(x + pitch * 0.3)} y={f(lastB)} width={f(pitch * 0.4)} height={f(floorY - lastB)} fill={STONE_LIGHT} />
              <rect x={f(x + pitch * 0.56)} y={f(lastB)} width={f(pitch * 0.14)} height={f(floorY - lastB)} fill={STONE_SHADE} opacity="0.7" />
              <rect x={f(x + pitch * 0.39)} y={f(top)} width={f(pitch * 0.22)} height={f(h)} rx={f(pitch * 0.05)} fill={C.terracottaLight} />
            </g>
          ) : (
            <g key={k}>
              <rect x={f(x + pitch * 0.06)} y={f(top)} width={f(pitch * 0.88)} height={f(h)} rx={f(h * 0.16)} fill={C.pink} />
              <rect x={f(x + pitch * 0.06)} y={f(top + h * 0.72)} width={f(pitch * 0.88)} height={f(h * 0.28)} rx={f(h * 0.14)} fill={C.pinkShade} opacity="0.55" />
            </g>
          )
        })}
        <rect x="0" y={f(lastB)} width={f(bw)} height={f((floorY - lastB) * 0.12)} fill={C.sandShade} opacity="0.5" />
        <rect x="0" y={f(rimY - cornice)} width={f(bw)} height={f(floorY - rimY + cornice)} fill={`url(#${id}-curve)`} />

        {/* Under the floor. */}
        {cutaway ? (
          <g>
            <rect x="0" y={f(faceB)} width={f(bw)} height={f(bh - faceB + 4)} fill={EARTH} />
            {/* big stone blocks */}
            {Array.from({ length: Math.ceil(bw / 170) + 1 }, (_, i) =>
              [0, 1].map((r) => <rect key={`${i}-${r}`} x={f(i * 170 - (r ? 85 : 0) + 6)} y={f(faceB + 10 + r * (bh - faceB) * 0.2)} width="158" height={f((bh - faceB) * 0.2 - 10)} rx="10" fill={EARTH_LIGHT} opacity={(i + r) % 2 ? 0.55 : 0.8} />),
            )}
            {Array.from({ length: tunnels }, (_, i) => {
              const cx = ((i + 0.5) / tunnels) * bw
              const w = Math.min(110, (bw / tunnels) * 0.6)
              const top = bh - (bh - faceB) * 0.62
              return (
                <g key={i}>
                  <path d={`M${f(cx - w / 2 - 7)} ${f(bh + 4)}V${f(top + w / 2)}A${f(w / 2 + 7)} ${f(w / 2 + 7)} 0 0 1 ${f(cx + w / 2 + 7)} ${f(top + w / 2)}V${f(bh + 4)}Z`} fill={EARTH_LIGHT} />
                  <path d={`M${f(cx - w / 2)} ${f(bh + 4)}V${f(top + w / 2)}A${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(cx + w / 2)} ${f(top + w / 2)}V${f(bh + 4)}Z`} fill={TUNNEL} />
                  <path d={`M${f(cx - w / 2)} ${f(bh + 4)}V${f(top + w / 2)}A${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(cx + w / 2)} ${f(top + w / 2)}A${f(w * 0.52)} ${f(w * 0.46)} 0 0 0 ${f(cx - w * 0.26)} ${f(top + w * 0.62)}V${f(bh + 4)}Z`} fill={TUNNEL_DEEP} />
                </g>
              )
            })}
            {lights.map((l, i) => (
              <g key={i} transform={`translate(${f(l.x)} ${f(l.y - 22 * l.s)}) scale(${f(l.s)})`}>
                <circle cy="36" r="74" fill={`url(#${id}-lamp)`} />
                <Lantern />
              </g>
            ))}
            <rect x="0" y={f(faceB)} width={f(bw)} height="10" fill={TUNNEL_DEEP} opacity="0.25" />
          </g>
        ) : (
          <g>
            <rect x="0" y={f(floorY)} width={f(bw)} height={f(bh - floorY + 4)} fill={C.sand} />
            <rect x="0" y={f(floorY)} width={f(bw)} height={f(size * 0.22)} fill={C.sandShade} opacity="0.6" />
            {Array.from({ length: 9 }, (_, i) => (
              <ellipse key={i} cx={f(((i * 0.137 + 0.06) % 1) * bw)} cy={f(floorY + (bh - floorY) * (0.2 + ((i * 0.31) % 0.7)))} rx={f(size * (1.2 + (i % 3) * 0.5))} ry={f(size * 0.14)} fill={C.sandLight} opacity="0.7" />
            ))}
          </g>
        )}
      </svg>
    </div>
  )
})

/** The arena as a still backdrop that fills its box: Cesare's story stands on its sand (StoryBeat's `scene`). */
export function ColosseumBackdrop() {
  const ref = useRef<HTMLDivElement>(null)
  const { width: W, height: H } = useElementSize(ref)
  const landscape = useLandscape()
  const { lay, bw, bh, ox, oy } = arenaBox(W, H, landscape)
  return (
    <div ref={ref} aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: C.sky, pointerEvents: 'none' }}>
      {W > 0 && (
        <div style={{ position: 'absolute', left: ox, top: oy, width: bw, height: bh }}>
          <ArenaStands bw={bw} bh={bh} lay={lay} view={{ x0: -ox, x1: W - ox, y0: -oy }} />
        </div>
      )}
    </div>
  )
}

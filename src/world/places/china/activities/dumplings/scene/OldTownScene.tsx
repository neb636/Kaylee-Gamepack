// Shanghai's old town at dusk (the Yu Garden bazaar), drawn by hand in code: the walk to Chef Fu's door.
//
// A long strip that pans from the zig-zag bridge (left) to the Dumpling House (right). One camera for all of it: eye
// level, a little raised, so the pond and the walkway show as bands and everything upright is drawn straight-on.
// Four depths move at different speeds when it pans: the sky (still) with its sun and clouds, far roofs, the shops on
// the far bank, and the near strip (the pond with the bridge and the teahouse, the stone railing, the walkway, the
// Dumpling House). Everything on the near strip is in strip units, the same numbers the tap spots use (BRIDGE, DOOR),
// so the glow sits on the bridge and on the door at every screen size.
//
// The strip is 1000 units tall where the picture is (y 0..1000) and LEN long. On a tall screen it is drawn smaller
// and the extra height is more sky above and more walkway below: never a crop.
import { motion } from 'motion/react'
import { memo, type CSSProperties, type ReactNode } from 'react'
import { clamp } from '../../../../../../sdk'
import { EYE, INK } from '../../../puppets/ink'
import { BLOSSOM, CLOUD, DARKWOOD, FILL, GLOW, GLOW_IN, GOLD, JADE, LANTERN, LEAF, LILAC, PaperLantern, PINK, PLASTER, POND, rand, RED, ROOF, SKY, STONE, SUN, WOOD, type Tone } from './look'

/** The strip's length, in strip units. */
export const LEN = 2800
/** The far bank's foot (the pond's far edge), the walkway's far edge, and where the friends' feet are on a wide screen. */
export const BANK_Y = 470
export const WALK_Y = 715
/** Tap spots, in strip units on the near strip. */
export const BRIDGE = { x: 204, y: 478, w: 676, h: 236 }
export const DOOR = { x: 2395, y: 420, w: 200, h: 295 }
/** How fast each depth pans, as a share of the near strip. */
export const SPEED = { sun: 0.08, clouds: 0.18, far: 0.45, bank: 0.75 }

export interface Geo {
  W: number
  H: number
  wide: boolean
  /** CSS pixels per strip unit. */
  k: number
  /** Where the strip's y = 0 is on the screen (px): the sky above it is extra. */
  oy: number
  /** The strip's y at the top and at the bottom of the screen. */
  top: number
  bottom: number
  /** The pan (px, 0 or less) that shows the strip's right end. */
  panMin: number
}

export function oldTownGeo(W: number, H: number): Geo | null {
  if (!W || !H) return null
  // As big as the height allows, but always at least 900 units of street across (the bridge has to fit on a phone).
  const k = Math.max(Math.min(H / 1000, W / 900), W / LEN)
  const oy = Math.max(0, H - 1000 * k) * 0.8
  return { W, H, wide: W >= H, k, oy, top: -oy / k, bottom: (H - oy) / k, panMin: Math.min(0, W - LEN * k) }
}

/** The near strip's pan (px) that puts the bridge, or the Dumpling House door, where she can see it. */
export function panFor(g: Geo, focus: 'bridge' | 'door') {
  const want = focus === 'bridge' ? g.W / 2 - 655 * g.k : g.W * (g.wide ? 0.5 : 0.7) - (DOOR.x + DOOR.w / 2) * g.k
  return clamp(want, g.panMin, 0)
}

const PAN = { duration: 1.6, ease: 'easeInOut' } as const
const n1 = (v: number) => Math.round(v * 10) / 10
const mix = (a: number, b: number, t: number) => a + (b - a) * t

// The far bank is a little paler than the near strip (it is further away).
const BANK_ROOF: Tone = ['#6570B6', '#4F599E', '#919BDB']
const BANK_RED: Tone = ['#E25F58', '#BF4843', '#F68E7E']
const ROSE: Tone = ['#FFD3CC', '#F3B3AC', '#FFE8E3']
const MINT: Tone = ['#CFEEDB', '#A9D9BE', '#E6F8EE']
const BAMBOO: Tone = ['#F2CB8C', '#D9A562', '#FBE4B6']
const PAVE: Tone = ['#F7CDA6', '#E3A983', '#FCE0C2']
const DECK: Tone = ['#F8D2B4', '#E6B492', '#FFE6CF']
const TEAL: Tone = ['#3FA79A', '#2A8278', '#86D6C6']

// ---------------------------------------------------------------------------------------------------------------
// Pieces used at more than one depth.

/** A tiled roof seen from the front: its eave runs from x0 to x1 at `y` with the tips flicked up, and it rises `h`. */
function Roof({ x0, x1, y, h, t, flick = 12, over = 16, inset }: { x0: number; x1: number; y: number; h: number; t: Tone; flick?: number; over?: number; inset?: number }) {
  const ins = inset ?? h * 1.1
  const run = Math.min(60, (x1 - x0) * 0.2)
  const a = x0 - over
  const b = x1 + over
  const eave = `M${a} ${y - flick}Q${x0 + run * 0.3} ${y + 2} ${x0 + run} ${y}H${x1 - run}Q${x1 - run * 0.3} ${y + 2} ${b} ${y - flick}`
  const right = `Q${x1 - ins * 0.72} ${y - h * 0.3} ${x1 - ins} ${y - h}`
  const left = `Q${x0 + ins * 0.72} ${y - h * 0.3} ${a} ${y - flick}`
  const n = Math.max(4, Math.round((x1 - x0) / 24))
  return (
    <g>
      <path d={`${eave}${right}H${x0 + ins}${left}Z`} fill={t[0]} />
      {/* the rows of tiles, fanning out from the ridge */}
      <path
        d={Array.from({ length: n - 1 }, (_, i) => {
          const f = (i + 1) / n
          const tx = mix(x0 + ins, x1 - ins, f)
          const bx = mix(x0 + 8, x1 - 8, f)
          return `M${n1(tx)} ${y - h}Q${n1(mix(tx, bx, 0.6))} ${n1(y - h * 0.4)} ${n1(bx)} ${y - 2}`
        }).join('')}
        stroke={t[2]}
        strokeWidth={2.4}
        opacity={0.5}
        fill="none"
      />
      <path d={`M${x0 + ins} ${y - h}${left}`} stroke={t[2]} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d={`M${b} ${y - flick}${right}`} stroke={t[1]} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={eave} stroke={t[1]} strokeWidth={Math.max(5, h * 0.14)} fill="none" strokeLinecap="round" />
      {/* the round ends of the tiles along the eave */}
      {Array.from({ length: Math.max(0, Math.floor((x1 - x0 - run * 2) / 13)) }, (_, i) => (
        <circle key={i} cx={x0 + run + 6 + i * 13} cy={y + 1} r={2.8} fill={t[2]} />
      ))}
      <rect x={x0 + ins - 10} y={y - h - 8} width={x1 - x0 - ins * 2 + 20} height={11} rx={5.5} fill={t[1]} />
      <rect x={x0 + ins - 6} y={y - h - 8} width={x1 - x0 - ins * 2 + 12} height={3.5} rx={1.7} fill={t[2]} />
      <circle cx={x0 + ins - 11} cy={y - h - 6} r={7} fill={t[1]} />
      <circle cx={x1 - ins + 11} cy={y - h - 6} r={7} fill={t[1]} />
    </g>
  )
}

/** A window lit from inside, behind a wooden lattice. (x, y) is its top left. */
function Lattice({ x, y, w, h, frame }: { x: number; y: number; w: number; h: number; frame: Tone }) {
  return (
    <g>
      <rect x={x - 5} y={y - 5} width={w + 10} height={h + 10} rx={4} fill={frame[1]} />
      <rect x={x} y={y} width={w} height={h} rx={2} fill={GLOW} />
      <rect x={x + w * 0.18} y={y + h * 0.18} width={w * 0.64} height={h * 0.64} rx={3} fill={GLOW_IN} />
      <path
        d={`M${x + w / 3} ${y}v${h}M${x + (w * 2) / 3} ${y}v${h}M${x} ${y + h / 3}h${w}M${x} ${y + (h * 2) / 3}h${w}M${x + w / 2} ${y + h * 0.2}L${x + w * 0.8} ${y + h / 2}L${x + w / 2} ${y + h * 0.8}L${x + w * 0.2} ${y + h / 2}Z`}
        stroke={frame[0]}
        strokeWidth={2.6}
        fill="none"
      />
      <rect x={x - 8} y={y + h + 3} width={w + 16} height={6} rx={3} fill={frame[2]} />
    </g>
  )
}

/** A little red lantern, hanging from (x, y). */
function Mini({ x, y, s = 1, c = LANTERN }: { x: number; y: number; s?: number; c?: Tone }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cy={17} r={20} fill={GLOW} opacity={0.26} />
      <path d="M0 0V6" stroke={DARKWOOD[1]} strokeWidth={2} />
      <rect x={-5} y={5} width={10} height={4} rx={1.5} fill={GOLD[0]} />
      <ellipse cy={17} rx={10.5} ry={9.5} fill={c[0]} />
      <path d="M0 7.5C6 9 10.5 12 10.5 17C10.5 22 6 25.5 0 26.5C4.5 22 4.5 12 0 7.5Z" fill={c[1]} />
      <ellipse cx={-3.5} cy={16} rx={3} ry={5} fill={GLOW} opacity={0.65} />
      <rect x={-5} y={25.5} width={10} height={4} rx={1.5} fill={GOLD[0]} />
      <path d="M0 29.5V37" stroke={GOLD[0]} strokeWidth={2.6} strokeLinecap="round" />
    </g>
  )
}

/** Lanterns on a string that sags between two points. */
function LanternString({ x0, y0, x1, y1, sag, n, s = 1 }: { x0: number; y0: number; x1: number; y1: number; sag: number; n: number; s?: number }) {
  return (
    <g>
      <path d={`M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}`} stroke={DARKWOOD[1]} strokeWidth={2.2} fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const f = (i + 0.5) / n
        return <Mini key={i} x={n1(mix(x0, x1, f))} y={n1(mix(y0, y1, f) + 4 * sag * f * (1 - f))} s={s} c={i % 3 === 1 ? GOLD : LANTERN} />
      })}
    </g>
  )
}

/** A bamboo steamer: `tiers` baskets and a domed lid, standing on (cx, base). */
function SteamerStack({ cx, base, w, tiers }: { cx: number; base: number; w: number; tiers: number }) {
  const th = w * 0.2
  const top = base - tiers * th
  return (
    <g>
      {Array.from({ length: tiers }, (_, i) => {
        const y = base - (i + 1) * th
        return (
          <g key={i}>
            <rect x={cx - w / 2} y={y} width={w} height={th} rx={th * 0.22} fill={BAMBOO[0]} />
            <rect x={cx + w * 0.26} y={y} width={w * 0.24} height={th} rx={th * 0.22} fill={BAMBOO[1]} opacity={0.6} />
            <rect x={cx - w / 2} y={y} width={w} height={th * 0.24} rx={th * 0.12} fill={BAMBOO[1]} />
            <rect x={cx - w / 2} y={y + th * 0.78} width={w} height={th * 0.22} rx={th * 0.1} fill={BAMBOO[1]} />
            <rect x={cx - w * 0.4} y={y + th * 0.36} width={w * 0.2} height={th * 0.14} rx={th * 0.07} fill={BAMBOO[2]} />
          </g>
        )
      })}
      <path d={`M${cx - w * 0.52} ${top}Q${cx - w * 0.44} ${top - th * 0.95} ${cx} ${top - th}Q${cx + w * 0.44} ${top - th * 0.95} ${cx + w * 0.52} ${top}Z`} fill={BAMBOO[2]} />
      <path d={`M${cx + w * 0.1} ${top - th * 0.98}Q${cx + w * 0.44} ${top - th * 0.9} ${cx + w * 0.52} ${top}H${cx + w * 0.24}Q${cx + w * 0.24} ${top - th * 0.6} ${cx + w * 0.1} ${top - th * 0.98}Z`} fill={BAMBOO[0]} />
      <rect x={cx - w * 0.53} y={top - th * 0.12} width={w * 1.06} height={th * 0.26} rx={th * 0.13} fill={BAMBOO[1]} />
      <rect x={cx - w * 0.09} y={top - th * 1.22} width={w * 0.18} height={th * 0.3} rx={th * 0.14} fill={BAMBOO[1]} />
    </g>
  )
}

/** A soft curl of steam rising from (x, y). */
const Wisp = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path d={`M${x} ${y}c${-8 * s} ${-10 * s} ${8 * s} ${-16 * s} 0 ${-26 * s}c${-7 * s} ${-9 * s} ${5 * s} ${-14 * s} ${1 * s} ${-22 * s}`} stroke="#FFFFFF" strokeWidth={5 * s} strokeLinecap="round" fill="none" opacity={0.7} />
)

// ---------------------------------------------------------------------------------------------------------------
// The sky (it fills the screen and never moves), the sun and the clouds.

const Sky = memo(function Sky({ W, H, horizon }: { W: number; H: number; horizon: number }) {
  const share = [0.2, 0.17, 0.17, 0.16, 0.15, 0.15]
  let y = 0
  return (
    <svg aria-hidden viewBox={`0 0 ${W} ${H}`} style={FILL}>
      <rect width={W} height={H} fill={SKY[5]} />
      {SKY.map((c, i) => {
        const y0 = y
        y += share[i] * horizon
        return <rect key={c} x={0} y={y0} width={W} height={share[i] * horizon + 1} fill={c} />
      })}
      {/* the first stars, high up */}
      {Array.from({ length: 16 }, (_, i) => {
        const x = rand(i, 3) * W
        const sy = rand(i, 5) * horizon * 0.2
        const r = 1.6 + rand(i, 7) * 2.2
        return <path key={i} d={`M${n1(x)} ${n1(sy - r * 2)}Q${n1(x)} ${n1(sy)} ${n1(x + r * 2)} ${n1(sy)}Q${n1(x)} ${n1(sy)} ${n1(x)} ${n1(sy + r * 2)}Q${n1(x)} ${n1(sy)} ${n1(x - r * 2)} ${n1(sy)}Q${n1(x)} ${n1(sy)} ${n1(x)} ${n1(sy - r * 2)}Z`} fill="#FFF6CC" opacity={0.85} />
      })}
    </svg>
  )
})

const CloudShape = memo(function CloudShape({ flip }: { flip?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 130 46" style={{ ...FILL, transform: flip ? 'scaleX(-1)' : undefined }}>
      <path d="M4 44Q-2 26 18 24Q22 6 44 8Q58 -6 80 6Q104 2 108 24Q130 26 126 44Z" fill={CLOUD[0]} />
      <path d="M4 44Q0 34 10 30Q40 38 126 34Q128 40 126 44Z" fill={CLOUD[1]} />
      <path d="M24 22Q28 12 44 13M60 8Q70 2 80 9" stroke={CLOUD[2]} strokeWidth={5} strokeLinecap="round" fill="none" />
    </svg>
  )
})

// ---------------------------------------------------------------------------------------------------------------
// Far roofs: pale lilac shapes against the sunset.

const FAR_A = '#B39DDD'
const FAR_B = '#A28BD4'
const FAR_TREE = '#9FB9C4'

const FarArt = memo(function FarArt() {
  const roofs = Array.from({ length: 15 }, (_, i) => ({ x: i * 196 - 40 + rand(i, 2) * 50, w: 150 + rand(i, 4) * 90, y: 318 + rand(i, 6) * 54, back: i % 2 === 0 }))
  return (
    <g>
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <circle cx={150 + i * 330 + rand(i, 9) * 80} cy={352} r={44 + rand(i, 11) * 22} fill={FAR_TREE} />
          <circle cx={205 + i * 330 + rand(i, 9) * 80} cy={372} r={34} fill={FAR_TREE} />
        </g>
      ))}
      {roofs.map((r, i) => {
        const c = r.back ? FAR_A : FAR_B
        const h = 34
        return (
          <g key={i}>
            <rect x={r.x + 12} y={r.y} width={r.w - 24} height={BANK_Y - r.y} fill={c} />
            <path d={`M${r.x - 14} ${r.y - 9}Q${r.x + 12} ${r.y + 2} ${r.x + 34} ${r.y}H${r.x + r.w - 34}Q${r.x + r.w - 12} ${r.y + 2} ${r.x + r.w + 14} ${r.y - 9}Q${r.x + r.w - 30} ${r.y - 12} ${r.x + r.w - 42} ${r.y - h}H${r.x + 42}Q${r.x + 30} ${r.y - 12} ${r.x - 14} ${r.y - 9}Z`} fill={r.back ? '#9C86D0' : '#8D78C6'} />
            {[0.3, 0.7].map((f) => (
              <rect key={f} x={r.x + r.w * f - 7} y={r.y + 16} width={14} height={13} rx={2} fill={GLOW} opacity={0.8} />
            ))}
          </g>
        )
      })}
    </g>
  )
})

// ---------------------------------------------------------------------------------------------------------------
// The shops on the far bank.

type Kind = 'lanterns' | 'tea' | 'buns' | 'silk' | 'fans' | 'candy'
interface Shop {
  x: number
  w: number
  kind: Kind
  wall: Tone
  upper: boolean
  awning?: readonly [string, string]
}

const STREET = BANK_Y - 10
const SHOPS: Shop[] = [
  { x: -40, w: 250, kind: 'lanterns', wall: PLASTER, upper: true },
  { x: 232, w: 214, kind: 'tea', wall: ROSE, upper: false, awning: ['#7CCBA2', '#FFF7EC'] },
  { x: 468, w: 280, kind: 'buns', wall: PLASTER, upper: true },
  { x: 770, w: 224, kind: 'silk', wall: MINT, upper: true, awning: ['#FF8FB8', '#FFF7EC'] },
  { x: 1016, w: 250, kind: 'fans', wall: ROSE, upper: false, awning: ['#B9A6F5', '#FFF7EC'] },
  { x: 1288, w: 296, kind: 'candy', wall: PLASTER, upper: true },
  { x: 1606, w: 230, kind: 'tea', wall: MINT, upper: false, awning: ['#FFC83D', '#FFF7EC'] },
  { x: 1858, w: 286, kind: 'lanterns', wall: ROSE, upper: true },
  { x: 2166, w: 240, kind: 'silk', wall: PLASTER, upper: false, awning: ['#FF8FB8', '#FFF7EC'] },
  { x: 2428, w: 300, kind: 'buns', wall: MINT, upper: true },
]

/** What a shop sells, inside its open front: from x0 to x1, under `top`, on a counter whose top is `cy`. */
function Goods({ kind, x0, x1, top, cy }: { kind: Kind; x0: number; x1: number; top: number; cy: number }) {
  const w = x1 - x0
  const at = (f: number) => n1(x0 + w * f)
  switch (kind) {
    case 'lanterns': {
      const cs: Tone[] = [LANTERN, PINK, GOLD, JADE, LANTERN]
      return (
        <g>
          {cs.map((c, i) => (
            <g key={i}>
              <path d={`M${at(0.12 + i * 0.19)} ${top}v${6 + (i % 2) * 14}`} stroke={DARKWOOD[1]} strokeWidth={2} />
              <Mini x={at(0.12 + i * 0.19)} y={top + 4 + (i % 2) * 14} s={0.95} c={c} />
            </g>
          ))}
          <Mini x={at(0.3)} y={cy - 36} s={0.9} c={LILAC} />
          <Mini x={at(0.7)} y={cy - 36} s={0.9} c={LANTERN} />
        </g>
      )
    }
    case 'tea':
      return (
        <g>
          <rect x={x0 + 6} y={top + 30} width={w - 12} height={5} rx={2} fill={WOOD[1]} />
          {[0.2, 0.5, 0.8].map((f, i) => {
            const c = [JADE, PINK, LILAC][i]
            const x = at(f)
            const y = top + 30
            return (
              <g key={f}>
                <ellipse cx={x} cy={y - 9} rx={11} ry={9} fill={c[0]} />
                <path d={`M${x + 9} ${y - 12}q9 -2 11 -9`} stroke={c[0]} strokeWidth={4} strokeLinecap="round" fill="none" />
                <path d={`M${x - 10} ${y - 12}q-8 3 -3 9`} stroke={c[1]} strokeWidth={3} fill="none" />
                <rect x={x - 6} y={y - 20} width={12} height={4} rx={2} fill={c[1]} />
              </g>
            )
          })}
          {/* a big pot and a stack of cups on the counter */}
          <ellipse cx={at(0.34)} cy={cy - 15} rx={19} ry={15} fill={PLASTER[2]} />
          <path d={`M${at(0.34) + 16} ${cy - 20}q14 -3 17 -14`} stroke={PLASTER[2]} strokeWidth={6} strokeLinecap="round" fill="none" />
          <path d={`M${at(0.34) - 19} ${cy - 15}h38`} stroke={JADE[0]} strokeWidth={5} />
          <rect x={at(0.34) - 9} y={cy - 34} width={18} height={6} rx={3} fill={JADE[1]} />
          <Wisp x={at(0.34) + 34} y={cy - 36} s={0.6} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={at(0.72) - 9} y={cy - 9 - i * 8} width={18} height={8} rx={3} fill={i % 2 ? JADE[2] : PLASTER[2]} />
          ))}
        </g>
      )
    case 'buns':
      return (
        <g>
          <SteamerStack cx={at(0.26)} base={cy} w={Math.min(64, w * 0.3)} tiers={3} />
          <SteamerStack cx={at(0.62)} base={cy} w={Math.min(56, w * 0.26)} tiers={2} />
          <Wisp x={at(0.26)} y={cy - 56} s={0.7} />
          <Wisp x={at(0.62)} y={cy - 40} s={0.6} />
          {[0.84, 0.92].map((f) => (
            <path key={f} d={`M${at(f) - 10} ${cy}q0 -15 10 -15q10 0 10 15Z`} fill={PLASTER[2]} />
          ))}
        </g>
      )
    case 'silk': {
      const cs = [PINK[0], JADE[0], GOLD[0], LILAC[1], '#FF7A6A', '#8FD3F0']
      const cw = (w - 12) / cs.length
      return (
        <g>
          <rect x={x0 + 2} y={top + 2} width={w - 4} height={4} rx={2} fill={WOOD[1]} />
          {cs.map((c, i) => {
            const x = x0 + 6 + i * cw
            const len = 40 + (i % 3) * 9
            return <path key={c} d={`M${n1(x + 2)} ${top + 4}h${n1(cw - 4)}v${len}q${n1(-(cw - 4) / 2)} 9 ${n1(-(cw - 4))} 0Z`} fill={c} />
          })}
          {[PINK[1], JADE[1], LILAC[1]].map((c, i) => (
            <rect key={c} x={at(0.14 + i * 0.27)} y={cy - 13} width={w * 0.22} height={13} rx={6.5} fill={c} />
          ))}
        </g>
      )
    }
    case 'fans':
      return (
        <g>
          {[0.22, 0.52, 0.8].map((f, i) => {
            const c = [PINK, JADE, GOLD][i]
            const x = at(f)
            const y = top + 46
            const r = 26
            return (
              <g key={f}>
                <path d={`M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}Z`} fill={c[0]} />
                <path d={`M${x} ${y}L${x + r} ${y}A${r} ${r} 0 0 0 ${x + r * 0.5} ${y - r * 0.87}Z`} fill={c[1]} />
                <path d={`M${x} ${y}L${x - r * 0.5} ${y - r * 0.87}M${x} ${y}V${y - r}M${x} ${y}L${x + r * 0.5} ${y - r * 0.87}`} stroke={c[2]} strokeWidth={2} />
                <circle cx={x} cy={y} r={3.5} fill={DARKWOOD[0]} />
              </g>
            )
          })}
          {/* a paper umbrella leaning on the counter */}
          <path d={`M${at(0.36)} ${cy - 6}q26 -34 52 0Z`} fill={LANTERN[0]} />
          <path d={`M${at(0.36) + 26} ${cy - 23}v23`} stroke={DARKWOOD[1]} strokeWidth={3} />
        </g>
      )
    case 'candy':
      return (
        <g>
          {/* candied fruit on sticks, in a straw pole */}
          <rect x={at(0.2) - 7} y={cy - 46} width={14} height={46} rx={6} fill={BAMBOO[0]} />
          {[-34, -17, 0, 17, 34].map((a, i) => (
            <g key={a} transform={`rotate(${a} ${at(0.2)} ${cy - 40})`}>
              <path d={`M${at(0.2)} ${cy - 40}v-44`} stroke={BAMBOO[1]} strokeWidth={2.4} />
              {[0, 1, 2].map((j) => (
                <circle key={j} cx={at(0.2)} cy={cy - 58 - j * 10} r={5.4} fill={i % 2 ? '#FF7A6A' : LANTERN[0]} />
              ))}
            </g>
          ))}
          {/* jars of sweets */}
          {[0.5, 0.68, 0.86].map((f, i) => {
            const c = [PINK[0], JADE[0], GOLD[0]][i]
            return (
              <g key={f}>
                <rect x={at(f) - 13} y={cy - 32} width={26} height={32} rx={7} fill="#FFFFFF" opacity={0.7} />
                <rect x={at(f) - 10} y={cy - 20} width={20} height={18} rx={5} fill={c} />
                <rect x={at(f) - 11} y={cy - 38} width={22} height={8} rx={3} fill={BANK_RED[0]} />
              </g>
            )
          })}
        </g>
      )
  }
}

function ShopHouse({ s }: { s: Shop }) {
  const { x, w, wall } = s
  const base = STREET
  const gy = base - 98 // the top of the ground floor
  const x0 = x + 28
  const x1 = x + w - 28
  const cy = base - 20
  const uy = gy - 14 // the foot of the upper floor
  const uh = 64
  const n = w > 260 ? 3 : 2
  return (
    <g>
      {/* the upper floor and its windows */}
      {s.upper && (
        <g>
          <rect x={x + 10} y={uy - uh} width={w - 20} height={uh + 8} fill={wall[0]} />
          <rect x={x + w - 24} y={uy - uh} width={14} height={uh + 8} fill={wall[1]} />
          <rect x={x + 10} y={uy - uh} width={w - 20} height={9} fill={wall[1]} opacity={0.7} />
          {Array.from({ length: n }, (_, i) => (
            <Lattice key={i} x={n1(x + 10 + ((w - 20) * (i + 0.5)) / n - 23)} y={uy - uh + 16} w={46} h={34} frame={BANK_RED} />
          ))}
          <Roof x0={x - 6} x1={x + w + 6} y={uy - uh} h={50} t={BANK_ROOF} />
        </g>
      )}
      {/* the ground floor: an open shop front, lit for the evening */}
      <rect x={x} y={gy} width={w} height={base - gy} fill={wall[0]} />
      <rect x={x + w - 12} y={gy} width={12} height={base - gy} fill={wall[1]} />
      <rect x={x0} y={gy + 14} width={x1 - x0} height={base - gy - 14} fill={GLOW} />
      <rect x={x0 + (x1 - x0) * 0.16} y={gy + 26} width={(x1 - x0) * 0.68} height={base - gy - 26} fill={GLOW_IN} opacity={0.8} />
      <rect x={x0} y={gy + 14} width={x1 - x0} height={9} fill={DARKWOOD[0]} opacity={0.3} />
      <Goods kind={s.kind} x0={x0} x1={x1} top={gy + 14} cy={cy} />
      <rect x={x0 - 4} y={cy} width={x1 - x0 + 8} height={base - cy} fill={WOOD[0]} />
      <rect x={x0 - 4} y={cy} width={x1 - x0 + 8} height={5} fill={WOOD[2]} />
      <rect x={x0 - 4} y={base - 6} width={x1 - x0 + 8} height={6} fill={WOOD[1]} />
      {[x + 8, x + w - 24].map((cx) => (
        <g key={cx}>
          <rect x={cx} y={gy} width={16} height={base - gy} fill={BANK_RED[0]} />
          <rect x={cx + 10} y={gy} width={6} height={base - gy} fill={BANK_RED[1]} />
          <rect x={cx - 2} y={base - 8} width={20} height={8} rx={2} fill={GOLD[1]} />
          <rect x={cx - 2} y={gy} width={20} height={7} rx={2} fill={GOLD[0]} />
        </g>
      ))}
      {s.awning ? (
        <g>
          {Array.from({ length: Math.round(w / 26) }, (_, i) => {
            const step = (w + 16) / Math.round(w / 26)
            const ax = x - 8 + i * step
            const c = s.awning![i % 2]
            return <path key={i} d={`M${n1(ax)} ${gy - 12}h${n1(step + 0.5)}v24a${n1(step / 2)} ${n1(step * 0.4)} 0 0 1 ${n1(-step)} 0Z`} fill={c} />
          })}
          <rect x={x - 8} y={gy - 12} width={w + 16} height={8} fill={DARKWOOD[0]} opacity={0.22} />
          <rect x={x - 12} y={gy - 18} width={w + 24} height={9} rx={4.5} fill={WOOD[1]} />
        </g>
      ) : (
        <Roof x0={x - 6} x1={x + w + 6} y={gy + 6} h={24} t={BANK_ROOF} flick={7} over={10} inset={30} />
      )}
      {!s.upper && <Roof x0={x - 8} x1={x + w + 8} y={gy - 18} h={62} t={BANK_ROOF} flick={14} over={18} />}
    </g>
  )
}

/** A willow leaning over the far bank. */
function Willow({ x }: { x: number }) {
  return (
    <g>
      <path d={`M${x - 5} ${STREET}C${x - 2} ${STREET - 70} ${x + 2} ${STREET - 120} ${x + 12} ${STREET - 168}l9 3C${x + 12} ${STREET - 118} ${x + 9} ${STREET - 70} ${x + 8} ${STREET}Z`} fill={DARKWOOD[0]} />
      <ellipse cx={x + 16} cy={STREET - 176} rx={62} ry={44} fill={LEAF[0]} />
      {[-52, -34, -14, 8, 30, 52, 70].map((dx, i) => (
        <path key={dx} d={`M${x + 16 + dx - 9} ${STREET - 160}q9 ${50 + (i % 3) * 16} 4 ${78 + (i % 3) * 20}q10 -40 14 -80Z`} fill={i % 2 ? LEAF[1] : LEAF[0]} />
      ))}
      <path d={`M${x - 26} ${STREET - 196}q22 -20 54 -14`} stroke={LEAF[2]} strokeWidth={7} strokeLinecap="round" fill="none" />
    </g>
  )
}

const BankArt = memo(function BankArt() {
  return (
    <g>
      {[452, 1000, 1592, 2148, 2412].map((x) => (
        <Willow key={x} x={x} />
      ))}
      {SHOPS.map((s) => (
        <ShopHouse key={s.x} s={s} />
      ))}
      {/* rows of lanterns strung along the street */}
      {[
        [-20, 220],
        [470, 760],
        [1290, 1600],
        [1860, 2160],
        [2430, 2740],
      ].map(([a, b]) => (
        <LanternString key={a} x0={a} y0={STREET - 100} x1={b} y1={STREET - 100} sag={9} n={5} s={0.82} />
      ))}
      {/* the quay along the water */}
      <rect x={0} y={STREET} width={LEN} height={BANK_Y - STREET + 4} fill={STONE[1]} />
      <rect x={0} y={STREET} width={LEN} height={4} fill={STONE[2]} />
    </g>
  )
})

// ---------------------------------------------------------------------------------------------------------------
// The near strip: the pond, the bridge and the teahouse, the blossom tree, the railing, the walkway, the Dumpling House.

function Water() {
  return (
    <g>
      <rect x={0} y={BANK_Y} width={LEN} height={WALK_Y - BANK_Y + 12} fill={POND[0]} />
      <rect x={0} y={BANK_Y} width={LEN} height={30} fill="#7FD0E6" />
      <rect x={0} y={632} width={LEN} height={WALK_Y - 620} fill={POND[1]} opacity={0.6} />
      {/* the lit shops and the sunset, shining in the water under the far bank */}
      {Array.from({ length: 44 }, (_, i) => {
        const w = 26 + rand(i, 2) * 60
        const row = i % 3
        return <rect key={i} x={n1(i * 66 + rand(i, 4) * 40)} y={n1(BANK_Y + 5 + row * 13 + rand(i, 6) * 5)} width={n1(w * (1 - row * 0.22))} height={5} rx={2.5} fill={i % 4 === 0 ? '#FFB3C7' : i % 4 === 2 ? '#FFC79A' : GLOW} opacity={0.85 - row * 0.2} />
      })}
      {/* ripples */}
      {Array.from({ length: 90 }, (_, i) => (
        <rect key={i} x={n1(rand(i, 12) * LEN)} y={n1(520 + rand(i, 14) * 175)} width={n1(12 + rand(i, 16) * 30)} height={3.4} rx={1.7} fill={POND[2]} opacity={0.75} />
      ))}
    </g>
  )
}

function LotusFlower({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 2C-14 2 -24 -6 -26 -16C-14 -16 -4 -8 0 2ZM0 2C14 2 24 -6 26 -16C14 -16 4 -8 0 2Z" fill={PINK[1]} />
      <path d="M0 2C-12 -4 -14 -18 -10 -28C-2 -20 2 -10 0 2ZM0 2C12 -4 14 -18 10 -28C2 -20 -2 -10 0 2Z" fill={PINK[0]} />
      <path d="M0 2C-7 -8 -7 -22 0 -32C7 -22 7 -8 0 2Z" fill={PINK[2]} />
      <circle cy={-3} r={3} fill={GOLD[0]} />
    </g>
  )
}

const PADS: [x: number, y: number, r: number, flower?: boolean][] = [
  [300, 522, 24, true],
  [358, 540, 19],
  [138, 558, 26],
  [84, 606, 22, true],
  [136, 640, 20],
  [588, 646, 24],
  [648, 628, 17, true],
  [936, 618, 22],
  [1002, 642, 26, true],
  [1062, 612, 18],
  [1300, 522, 24],
  [1362, 540, 20, true],
  [1950, 520, 22, true],
  [2012, 540, 18],
  [1742, 644, 26, true],
  [1812, 632, 19],
  [2086, 600, 22],
  [2120, 630, 18, true],
]

function Lotus() {
  return (
    <g>
      {PADS.map(([x, y, r, flower]) => (
        <g key={x}>
          <ellipse cx={x} cy={y + 3} rx={r} ry={r * 0.38} fill={LEAF[1]} />
          <ellipse cx={x} cy={y} rx={r} ry={r * 0.38} fill={LEAF[0]} />
          <path d={`M${x} ${y}L${n1(x + r * 0.92)} ${n1(y - r * 0.15)}L${n1(x + r * 0.98)} ${n1(y + r * 0.08)}Z`} fill={POND[0]} />
          <path d={`M${n1(x - r * 0.62)} ${n1(y - r * 0.1)}Q${n1(x - r * 0.2)} ${n1(y - r * 0.3)} ${n1(x + r * 0.2)} ${n1(y - r * 0.26)}`} stroke={LEAF[2]} strokeWidth={2.6} strokeLinecap="round" fill="none" />
          {flower && <LotusFlower x={n1(x - r * 0.2)} y={y - 3} s={r / 28} />}
        </g>
      ))}
    </g>
  )
}

// The zig-zag bridge: the near edge of its deck, corner by corner, from the walkway to the teahouse. A run that goes
// away from us goes up the screen; the deck is `deckAt` deep (it thins a little as it goes back).
const BP: (readonly [number, number])[] = [
  [220, 706],
  [400, 616],
  [480, 656],
  [630, 581],
  [710, 621],
  [862, 545],
]
const deckAt = (i: number) => 56 - i * 2.6
const INKED = { stroke: INK, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const line = (pts: (readonly [number, number])[], dy = 0) => `M${pts.map(([x, y]) => `${x} ${n1(y - dy)}`).join('L')}`

/** A stone railing along one edge of the bridge: a post at every corner and half way, two rails between them. */
function BridgeRail({ pts, h, far }: { pts: (readonly [number, number])[]; h: number; far?: boolean }) {
  const posts = far ? pts : pts.flatMap((p, i) => (i < pts.length - 1 ? [p, [(p[0] + pts[i + 1][0]) / 2, (p[1] + pts[i + 1][1]) / 2] as const] : [p]))
  return (
    <g>
      {!far && <path d={line(pts, h * 0.42)} {...INKED} strokeWidth={8} fill="none" />}
      {!far && <path d={line(pts, h * 0.42)} stroke={STONE[1]} strokeWidth={3.4} fill="none" strokeLinejoin="round" strokeLinecap="round" />}
      <path d={line(pts, h - 6)} {...INKED} strokeWidth={10.5} fill="none" />
      <path d={line(pts, h - 6)} stroke={STONE[2]} strokeWidth={5.6} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      {posts.map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 5.5} y={n1(y - h)} width={11} height={h} rx={3} fill={STONE[0]} {...INKED} strokeWidth={3} />
          <rect x={x + 1} y={n1(y - h + 3)} width={3} height={h - 6} rx={1.5} fill={STONE[1]} />
          <circle cx={x} cy={n1(y - h - 4)} r={6.5} fill={STONE[2]} {...INKED} strokeWidth={3} />
        </g>
      ))}
    </g>
  )
}

function Bridge() {
  const far = BP.map(([x, y], i) => [x, n1(y - deckAt(i))] as const)
  const back = (pts: (readonly [number, number])[], dy = 0) => [...pts].reverse().map(([x, y]) => `${x} ${n1(y - dy)}`).join('L')
  return (
    <g>
      {/* its legs in the water */}
      {BP.slice(1, 5).map(([x, y], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y + 33} rx={17} ry={5} fill={POND[2]} opacity={0.85} />
          <rect x={x - 8} y={y + 4} width={16} height={28} rx={3} fill={STONE[1]} {...INKED} strokeWidth={3} />
        </g>
      ))}
      <BridgeRail pts={far} h={24} far />
      <path d={`${line(BP)}L${back(BP, -11)}Z`} fill={DECK[1]} {...INKED} strokeWidth={4} />
      <path d={`${line(BP)}L${back(far)}Z`} fill={DECK[0]} {...INKED} strokeWidth={4} />
      {/* the slabs of the deck, and the light along its far edge */}
      <path
        d={BP.slice(0, -1)
          .flatMap(([x, y], i) => [0.25, 0.5, 0.75].map((f) => `M${n1(mix(x, BP[i + 1][0], f))} ${n1(mix(y, BP[i + 1][1], f) - 3)}L${n1(mix(far[i][0], far[i + 1][0], f))} ${n1(mix(far[i][1], far[i + 1][1], f) + 3)}`))
          .join('')}
        stroke={DECK[1]}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      <path d={line(far, -5)} stroke={DECK[2]} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" fill="none" />
      <BridgeRail pts={BP} h={32} />
    </g>
  )
}

/** The teahouse in the middle of the pond, on its stone platform: two low roofs, tea in the windows. */
function Teahouse() {
  const px0 = 850
  const px1 = 1166
  const top = 512 // the platform's far edge
  const lip = 548 // its near edge
  const wy = 536 // where the walls stand
  const wx0 = 892
  const wx1 = 1124
  const wt = 452
  return (
    <g transform="translate(862 548) scale(1.2) translate(-862 -548)">
      {/* its shape in the water */}
      <ellipse cx={1008} cy={586} rx={168} ry={15} fill={POND[1]} opacity={0.75} />
      {[900, 960, 1040, 1100].map((x, i) => (
        <rect key={x} x={x} y={590 + (i % 2) * 7} width={40 - i * 4} height={4.5} rx={2.2} fill={i % 2 ? GLOW : '#FF9C8E'} opacity={0.8} />
      ))}
      {[874, 1008, 1142].map((x) => (
        <g key={x}>
          <rect x={x - 8} y={lip + 6} width={16} height={30} fill={STONE[1]} />
          <rect x={x + 2} y={lip + 6} width={6} height={30} fill="#CDAE8A" />
          <ellipse cx={x} cy={lip + 36} rx={15} ry={4.5} fill={POND[2]} opacity={0.85} />
        </g>
      ))}
      <rect x={px0} y={top} width={px1 - px0} height={lip - top} fill={STONE[0]} />
      <rect x={px0} y={top} width={px1 - px0} height={5} fill={STONE[2]} />
      <rect x={px0} y={lip} width={px1 - px0} height={12} fill={STONE[1]} />
      {/* the walls: red posts, lit lattice windows, an open door at the bridge end */}
      <rect x={wx0} y={wt} width={wx1 - wx0} height={wy - wt} fill={PLASTER[0]} />
      <rect x={wx0} y={wt} width={wx1 - wx0} height={10} fill={DARKWOOD[0]} opacity={0.3} />
      <rect x={wx0} y={wy - 22} width={wx1 - wx0} height={22} fill={RED[0]} />
      <rect x={wx0} y={wy - 22} width={wx1 - wx0} height={4} fill={RED[2]} />
      <path d={`M906 ${wy}V${wt + 30}a17 17 0 0 1 34 0V${wy}Z`} fill={GLOW_IN} />
      <path d={`M906 ${wy}V${wt + 30}a17 17 0 0 1 34 0V${wy}`} stroke={RED[1]} strokeWidth={5} fill="none" />
      {[962, 1022, 1076].map((x) => (
        <Lattice key={x} x={x} y={wt + 18} w={34} h={36} frame={RED} />
      ))}
      {/* a pot of tea steaming on the sill */}
      <ellipse cx={1039} cy={wt + 48} rx={8} ry={6.5} fill={JADE[0]} />
      <path d={`M1046 ${wt + 46}q6 -1 7 -6`} stroke={JADE[0]} strokeWidth={3} strokeLinecap="round" fill="none" />
      <Wisp x={1054} y={wt + 38} s={0.5} />
      {[wx0, 946, wx1 - 12].map((x) => (
        <g key={x}>
          <rect x={x} y={wt} width={12} height={wy - wt} fill={RED[0]} />
          <rect x={x + 7} y={wt} width={5} height={wy - wt} fill={RED[1]} />
        </g>
      ))}
      {/* the low railing around the platform */}
      <path d={`M${px0 + 6} ${lip - 14}H896M952 ${lip - 14}H${px1 - 6}`} stroke={STONE[2]} strokeWidth={5} strokeLinecap="round" />
      {[px0 + 8, 896, 952, 1010, 1068, 1112, px1 - 8].map((x) => (
        <rect key={x} x={x - 4} y={lip - 20} width={8} height={22} rx={3} fill={STONE[0]} />
      ))}
      <Roof x0={866} x1={1150} y={wt} h={42} t={TEAL} flick={15} over={20} inset={66} />
      <rect x={952} y={376} width={112} height={36} fill={PLASTER[0]} />
      <rect x={952} y={376} width={112} height={7} fill={DARKWOOD[0]} opacity={0.3} />
      {[962, 996, 1030].map((x) => (
        <rect key={x} x={x} y={388} width={22} height={18} rx={2} fill={GLOW} />
      ))}
      <rect x={952} y={376} width={8} height={36} fill={RED[0]} />
      <rect x={1056} y={376} width={8} height={36} fill={RED[1]} />
      <Roof x0={934} x1={1082} y={376} h={44} t={TEAL} flick={13} over={16} inset={62} />
      <circle cx={1008} cy={319} r={8} fill={GOLD[0]} />
      <circle cx={1005.5} cy={316.5} r={3} fill={GOLD[2]} />
      {/* its sign: a teapot on a round board (no writing) */}
      <path d={`M884 ${wt + 4}v14`} stroke={DARKWOOD[1]} strokeWidth={2.4} />
      <circle cx={884} cy={wt + 36} r={18} fill={DARKWOOD[0]} />
      <circle cx={884} cy={wt + 36} r={14.5} fill={WOOD[2]} />
      <ellipse cx={883} cy={wt + 38} rx={8} ry={6.5} fill={JADE[1]} />
      <path d={`M890 ${wt + 36}q6 -1 7 -6M876 ${wt + 35}q-6 3 -1 8`} stroke={JADE[1]} strokeWidth={2.6} strokeLinecap="round" fill="none" />
      <rect x={879} y={wt + 29} width={8} height={3} rx={1.5} fill={JADE[1]} />
    </g>
  )
}

/** The blossom tree on the near bank, behind the railing. */
function Tree() {
  const blobs: [number, number, number][] = [
    [24, 300, 66],
    [112, 262, 64],
    [44, 388, 72],
    [142, 336, 82],
    [236, 300, 58],
    [244, 378, 66],
    [318, 336, 42],
    [190, 436, 48],
    [-20, 450, 54],
    [86, 462, 40],
  ]
  return (
    <g>
      <path d="M96 720C104 640 112 560 136 500C150 462 170 440 196 420L210 432C186 456 172 478 162 512C146 566 142 640 140 720Z" fill={DARKWOOD[0]} />
      <path d="M122 720C126 640 132 560 152 506C164 474 180 452 204 428L210 432C186 456 172 478 162 512C146 566 142 640 140 720Z" fill={DARKWOOD[1]} />
      <path d="M124 560C100 520 70 492 40 470L50 458C84 478 116 506 138 540ZM160 500C186 470 222 440 262 416L270 428C232 452 198 482 174 512Z" fill={DARKWOOD[0]} />
      {blobs.map(([x, y, r], i) => (
        <circle key={i} cx={x + r * 0.08} cy={y + r * 0.12} r={r} fill={BLOSSOM[1]} />
      ))}
      {blobs.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r * 0.94} fill={BLOSSOM[0]} />
      ))}
      {blobs.map(([x, y, r], i) => (
        <circle key={i} cx={x - r * 0.3} cy={y - r * 0.34} r={r * 0.42} fill={BLOSSOM[2]} />
      ))}
      {/* single blossoms, and a few dark buds */}
      {Array.from({ length: 34 }, (_, i) => {
        const [bx, by, br] = blobs[i % blobs.length]
        const a = rand(i, 21) * Math.PI * 2
        const d = rand(i, 23) * br * 0.8
        const x = n1(bx + Math.cos(a) * d)
        const y = n1(by + Math.sin(a) * d)
        return i % 5 === 0 ? (
          <circle key={i} cx={x} cy={y} r={3.4} fill={PINK[1]} />
        ) : (
          <g key={i}>
            {[0, 72, 144, 216, 288].map((r) => (
              <ellipse key={r} cx={x} cy={y - 5} rx={3.6} ry={5} fill="#FFF0F6" transform={`rotate(${r} ${x} ${y})`} />
            ))}
            <circle cx={x} cy={y} r={2.4} fill={GOLD[0]} />
          </g>
        )
      })}
    </g>
  )
}

/** Posts of the walkway's stone railing. It opens at the foot of the bridge and stops at the Dumpling House. */
const POSTS = [26, 372, 544, 716, 888, 1060, 1232, 1404, 1576, 1748, 1920, 2092]
const GATE = [196, 306]
const RAIL_TOP = 664

function Railing() {
  const bays = [[-40, 26], [26, GATE[0]], [GATE[1], 372], ...POSTS.slice(1, -1).map((x, i) => [x, POSTS[i + 2]]), [POSTS[POSTS.length - 1], HX0 + 6]]
  return (
    <g>
      {bays.map(([a, b]) => {
        const n = Math.max(1, Math.round((b - a - 22) / 30))
        return (
          <g key={a}>
            {Array.from({ length: n }, (_, i) => {
              const x = n1(a + 11 + ((b - a - 22) * (i + 0.5)) / n)
              return (
                <g key={i}>
                  <path d={`M${x - 3} ${RAIL_TOP + 10}h6v5q7 6 7 13q0 7 -7 12v2h-6v-2q-7 -5 -7 -12q0 -7 7 -13Z`} fill={STONE[0]} />
                  <path d={`M${x + 1} ${RAIL_TOP + 15}q6 6 6 13q0 7 -6 12q3 -6 3 -12q0 -6 -3 -13Z`} fill={STONE[1]} />
                </g>
              )
            })}
            <rect x={a} y={RAIL_TOP} width={b - a} height={13} fill={STONE[0]} />
            <rect x={a} y={RAIL_TOP} width={b - a} height={4} fill={STONE[2]} />
            <rect x={a} y={RAIL_TOP + 10} width={b - a} height={3} fill={STONE[1]} />
            <rect x={a} y={WALK_Y - 11} width={b - a} height={12} fill={STONE[0]} />
            <rect x={a} y={WALK_Y - 11} width={b - a} height={3.5} fill={STONE[2]} />
          </g>
        )
      })}
      {POSTS.map((x) => (
        <g key={x}>
          <rect x={x - 12} y={648} width={24} height={WALK_Y - 646} fill={STONE[0]} />
          <rect x={x + 5} y={648} width={7} height={WALK_Y - 646} fill={STONE[1]} />
          <rect x={x - 12} y={648} width={4} height={WALK_Y - 646} fill={STONE[2]} />
          <rect x={x - 15} y={640} width={30} height={10} rx={3} fill={STONE[2]} />
          <circle cx={x} cy={630} r={11} fill={STONE[0]} />
          <path d={`M${x + 2} ${619.3}a11 11 0 0 1 0 21.4a16 16 0 0 0 0 -21.4Z`} fill={STONE[1]} />
          <circle cx={x - 4} cy={626} r={3.4} fill={STONE[2]} />
        </g>
      ))}
      {/* the two gate posts at the foot of the bridge, each with a little stone lamp */}
      {GATE.map((x) => (
        <g key={x}>
          <circle cx={x} cy={604} r={30} fill={GLOW} opacity={0.3} />
          <rect x={x - 14} y={630} width={28} height={WALK_Y - 628} fill={STONE[0]} />
          <rect x={x + 6} y={630} width={8} height={WALK_Y - 628} fill={STONE[1]} />
          <rect x={x - 14} y={630} width={4} height={WALK_Y - 628} fill={STONE[2]} />
          <rect x={x - 18} y={621} width={36} height={11} rx={3} fill={STONE[2]} />
          <rect x={x - 12} y={594} width={24} height={28} rx={3} fill={GLOW} />
          <rect x={x - 6} y={600} width={12} height={18} rx={2} fill={GLOW_IN} />
          <path d={`M${x - 12} ${594}v28M${x + 12} ${594}v28M${x} ${594}v28`} stroke={STONE[1]} strokeWidth={3.4} />
          <path d={`M${x - 22} ${596}Q${x - 8} ${590} ${x} ${574}Q${x + 8} ${590} ${x + 22} ${596}Z`} fill={ROOF[0]} />
          <path d={`M${x} ${574}Q${x + 8} ${590} ${x + 22} ${596}H${x + 6}Q${x + 4} ${586} ${x} ${574}Z`} fill={ROOF[1]} />
        </g>
      ))}
    </g>
  )
}

/** The paved walkway she stands on. It runs to the bottom of the screen, its stones bigger as they come nearer. */
function Walkway({ bottom }: { bottom: number }) {
  const rows: [number, number][] = []
  for (let y = WALK_Y + 14, h = 30; y < bottom; y += h, h *= 1.27) rows.push([y, h])
  return (
    <g>
      <rect x={0} y={WALK_Y} width={LEN} height={Math.max(10, bottom - WALK_Y + 4)} fill={PAVE[0]} />
      <rect x={0} y={WALK_Y} width={LEN} height={14} fill={PAVE[2]} />
      {rows.map(([y, h], r) => {
        const step = h * 2.5
        const off = (r % 2) * step * 0.5
        const n = Math.ceil(LEN / step) + 1
        return (
          <g key={r}>
            {Array.from({ length: n }, (_, i) => {
              const v = rand(i + r * 37, 31)
              return v < 0.26 ? <rect key={i} x={n1(i * step - off)} y={n1(y)} width={n1(step)} height={n1(h)} fill={v < 0.13 ? PAVE[2] : '#F2C198'} opacity={0.7} /> : null
            })}
            <path d={Array.from({ length: n }, (_, i) => `M${n1(i * step - off)} ${n1(y)}v${n1(h)}`).join('')} stroke={PAVE[1]} strokeWidth={n1(2.4 + r * 0.5)} />
            <rect x={0} y={n1(y - (1.4 + r * 0.25))} width={LEN} height={n1(2.8 + r * 0.5)} fill={PAVE[1]} />
          </g>
        )
      })}
      {/* lamplight on the paving: under each street lamp, and spilling from the Dumpling House's windows */}
      {LAMPS.map((x) => (
        <ellipse key={x} cx={x + 30} cy={WALK_Y + 46} rx={150} ry={34} fill={GLOW} opacity={0.3} />
      ))}
      <ellipse cx={DCX} cy={WALK_Y + 44} rx={380} ry={44} fill={GLOW} opacity={0.26} />
      {/* evening shadows from the railing and its posts */}
      <rect x={0} y={WALK_Y} width={2150} height={9} fill="#D99774" opacity={0.4} />
      {[...POSTS, ...GATE].map((x) => (
        <path key={x} d={`M${x - 12} ${WALK_Y}h24l40 52h-24Z`} fill="#D99774" opacity={0.3} />
      ))}
      {/* petals that fell from the tree */}
      {Array.from({ length: 22 }, (_, i) => (
        <ellipse key={i} cx={n1(20 + rand(i, 41) * 560)} cy={n1(WALK_Y + 24 + rand(i, 43) * Math.min(250, bottom - WALK_Y - 40))} rx={7} ry={4} fill={i % 3 ? BLOSSOM[0] : BLOSSOM[2]} transform={`rotate(${n1(rand(i, 45) * 180)} ${n1(20 + rand(i, 41) * 560)} ${n1(WALK_Y + 24 + rand(i, 43) * Math.min(250, bottom - WALK_Y - 40))})`} />
      ))}
    </g>
  )
}

const HX0 = 2176 // the Dumpling House's left corner
const EAVE = 336
const RIDGE = EAVE - 124
const DCX = DOOR.x + DOOR.w / 2
/** The giant steamer on the roof stands right of the middle, so the prompt never covers it. */
const SIGN_X = DCX + 92

/** A round window with a lattice, lit from inside. */
function MoonWindow({ cx, cy, r, id }: { cx: number; cy: number; r: number; id: string }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 34} fill={GLOW} opacity={0.2} />
      <circle cx={cx} cy={cy} r={r + 12} fill={RED[1]} />
      <circle cx={cx} cy={cy} r={r + 6} fill={GOLD[0]} />
      <circle cx={cx} cy={cy} r={r} fill={GLOW} />
      <circle cx={cx - r * 0.12} cy={cy + r * 0.1} r={r * 0.62} fill={GLOW_IN} />
      <clipPath id={id}>
        <circle cx={cx} cy={cy} r={r} />
      </clipPath>
      <g clipPath={`url(#${id})`} stroke={RED[0]} strokeWidth={4.4} fill="none">
        <path d={`M${cx - r * 0.42} ${cy - r}v${r * 2}M${cx + r * 0.42} ${cy - r}v${r * 2}M${cx - r} ${cy - r * 0.42}h${r * 2}M${cx - r} ${cy + r * 0.42}h${r * 2}`} />
        <circle cx={cx} cy={cy} r={r * 0.3} />
      </g>
      <path d={`M${cx - r * 0.86} ${cy - r * 0.5}A${r} ${r} 0 0 1 ${cx - r * 0.3} ${cy - r * 0.95}`} stroke={GOLD[2]} strokeWidth={5} strokeLinecap="round" fill="none" />
    </g>
  )
}

/** A clipped bush in a jade pot, standing on (x, base). */
function PotPlant({ x, base }: { x: number; base: number }) {
  return (
    <g>
      <ellipse cx={x + 6} cy={base + 2} rx={34} ry={6} fill="#D99774" opacity={0.4} />
      <circle cx={x} cy={base - 84} r={36} fill={LEAF[1]} />
      <circle cx={x - 3} cy={base - 87} r={33} fill={LEAF[0]} />
      <circle cx={x - 13} cy={base - 98} r={13} fill={LEAF[2]} />
      {[
        [-16, -74],
        [12, -98],
        [18, -70],
        [-4, -108],
        [-24, -92],
      ].map(([dx, dy]) => (
        <circle key={dx} cx={x + dx} cy={base + dy} r={5} fill={BLOSSOM[0]} />
      ))}
      <rect x={x - 4} y={base - 54} width={8} height={16} fill={DARKWOOD[0]} />
      <path d={`M${x - 26} ${base - 42}h52l-7 42h-38Z`} fill={JADE[0]} />
      <path d={`M${x + 8} ${base - 42}h18l-7 42h-12Z`} fill={JADE[1]} />
      <rect x={x - 30} y={base - 48} width={60} height={11} rx={5} fill={JADE[2]} />
    </g>
  )
}

function DumplingHouse() {
  const wainscot = 596
  return (
    <g>
      {/* the wall, its red skirt, the band under the eave */}
      <rect x={HX0} y={EAVE - 4} width={LEN - HX0 + 80} height={WALK_Y - EAVE + 4} fill={PLASTER[0]} />
      <rect x={HX0} y={EAVE - 4} width={18} height={WALK_Y - EAVE + 4} fill={PLASTER[1]} />
      <rect x={HX0} y={wainscot} width={LEN - HX0 + 80} height={WALK_Y - wainscot} fill={RED[0]} />
      <rect x={HX0} y={wainscot} width={LEN - HX0 + 80} height={7} fill={RED[2]} />
      {[2216, 2624].map((x) => (
        <g key={x}>
          <rect x={x} y={wainscot + 24} width={150} height={WALK_Y - wainscot - 40} rx={10} fill={RED[1]} />
          <rect x={x + 10} y={wainscot + 34} width={130} height={WALK_Y - wainscot - 60} rx={6} fill="none" stroke={GOLD[0]} strokeWidth={3} />
        </g>
      ))}
      <rect x={HX0} y={EAVE} width={LEN - HX0 + 80} height={44} fill={RED[1]} />
      {Array.from({ length: 26 }, (_, i) => (
        <path key={i} d={`M${HX0 + 14 + i * 26} ${EAVE + 34}v-14h14v8h-7`} stroke={GOLD[0]} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ))}
      <rect x={HX0} y={EAVE + 40} width={LEN - HX0 + 80} height={5} fill={GOLD[1]} />
      {/* corner posts */}
      {[HX0 + 4, 2776].map((x) => (
        <g key={x}>
          <rect x={x} y={EAVE} width={30} height={WALK_Y - EAVE} fill={RED[0]} />
          <rect x={x + 19} y={EAVE} width={11} height={WALK_Y - EAVE} fill={RED[1]} />
          <rect x={x + 3} y={EAVE} width={5} height={WALK_Y - EAVE} fill={RED[2]} />
          <rect x={x - 4} y={WALK_Y - 20} width={38} height={20} rx={4} fill={STONE[0]} />
          <rect x={x - 4} y={EAVE + 40} width={38} height={12} rx={3} fill={GOLD[0]} />
        </g>
      ))}
      <MoonWindow cx={2291} cy={482} r={58} id="ot-moon-l" />
      <MoonWindow cx={2699} cy={482} r={58} id="ot-moon-r" />
      {/* flower boxes under the windows */}
      {[2291, 2699].map((x) => (
        <g key={x}>
          {[-44, -26, -8, 10, 28, 44].map((dx, i) => (
            <g key={dx}>
              <circle cx={x + dx} cy={566 - (i % 2) * 5} r={9} fill={i % 2 ? LEAF[0] : LEAF[1]} />
              <circle cx={x + dx} cy={560 - (i % 2) * 5} r={5.5} fill={i % 3 ? BLOSSOM[0] : '#FFF0F6'} />
            </g>
          ))}
          <rect x={x - 58} y={568} width={116} height={20} rx={5} fill={JADE[0]} />
          <rect x={x - 58} y={568} width={116} height={6} rx={3} fill={JADE[2]} />
          <rect x={x + 30} y={574} width={28} height={14} rx={4} fill={JADE[1]} />
        </g>
      ))}
      {/* the sign over the door: a dumpling on a wooden board (no writing) */}
      <rect x={DCX - 76} y={EAVE + 2} width={152} height={64} rx={12} fill={DARKWOOD[0]} />
      <rect x={DCX - 76} y={EAVE + 2} width={152} height={64} rx={12} fill="none" stroke={GOLD[0]} strokeWidth={5} />
      <g transform={`translate(${DCX} ${EAVE + 40})`}>
        <path d="M-34 14Q-36 -20 0 -22Q36 -20 34 14Q0 22 -34 14Z" fill="#F7E7DA" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
        <path d="M-27 14Q0 20 27 14Q30 8 30 4Q0 13 -30 4Q-30 8 -27 14Z" fill="#F2D2BE" />
        <path d="M-12 -20q-3 6 1 11M0 -22q-2 6 1 12M12 -20q0 6 -4 11" stroke={INK} strokeWidth={2.6} strokeLinecap="round" fill="none" />
        <path d="M-15 0q4 -5 8 0M7 0q4 -5 8 0" stroke={EYE} strokeWidth={2.8} strokeLinecap="round" fill="none" />
        <path d="M-4 5q4 4 8 0" stroke={EYE} strokeWidth={2.4} strokeLinecap="round" fill="none" />
        <ellipse cx={-20} cy={6} rx={5} ry={3} fill="#F9C4C0" />
        <ellipse cx={20} cy={6} rx={5} ry={3} fill="#F9C4C0" />
      </g>
      {/* inside, through the doorway: the warm kitchen, a counter of steamers, a lamp */}
      <rect x={DOOR.x} y={DOOR.y} width={DOOR.w} height={DOOR.h} fill={GLOW} />
      <ellipse cx={DCX} cy={DOOR.y + 150} rx={86} ry={120} fill={GLOW_IN} />
      <rect x={DOOR.x} y={WALK_Y - 44} width={DOOR.w} height={44} fill={WOOD[2]} />
      <rect x={DOOR.x} y={WALK_Y - 110} width={DOOR.w} height={68} fill={WOOD[0]} />
      <rect x={DOOR.x} y={WALK_Y - 110} width={DOOR.w} height={9} fill={WOOD[2]} />
      <rect x={DOOR.x} y={WALK_Y - 52} width={DOOR.w} height={10} fill={WOOD[1]} />
      <SteamerStack cx={DCX - 44} base={WALK_Y - 110} w={64} tiers={2} />
      <SteamerStack cx={DCX + 46} base={WALK_Y - 110} w={54} tiers={3} />
      <Wisp x={DCX - 44} y={WALK_Y - 158} s={0.9} />
      <Wisp x={DCX + 46} y={WALK_Y - 166} s={0.8} />
      <g transform={`translate(${DCX} ${DOOR.y})`}>
        <PaperLantern drop={10} s={0.34} />
      </g>
      <rect x={DOOR.x} y={DOOR.y} width={DOOR.w} height={14} fill={DARKWOOD[1]} opacity={0.35} />
      {/* the door frame (she taps the door, so it has the ink line) */}
      <path d={`M${DOOR.x - 16} ${WALK_Y}V${DOOR.y - 14}H${DOOR.x + DOOR.w + 16}V${WALK_Y}H${DOOR.x + DOOR.w}V${DOOR.y}H${DOOR.x}V${WALK_Y}Z`} fill={DARKWOOD[0]} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={DOOR.x - 28} y={DOOR.y - 30} width={DOOR.w + 56} height={20} rx={7} fill={DARKWOOD[2]} stroke={INK} strokeWidth={5} />
      {/* the eave's shadow, the rafter ends, and the big roof */}
      <rect x={HX0 - 10} y={EAVE - 8} width={LEN - HX0 + 90} height={12} fill={DARKWOOD[1]} />
      {Array.from({ length: 24 }, (_, i) => (
        <rect key={i} x={HX0 + i * 28} y={EAVE - 6} width={12} height={10} rx={2} fill={GOLD[0]} />
      ))}
      <Roof x0={HX0 - 8} x1={LEN + 60} y={EAVE - 8} h={124} t={ROOF} flick={30} over={46} inset={150} />
      {/* the giant bamboo steamer on the roof */}
      <rect x={SIGN_X - 70} y={RIDGE - 22} width={140} height={16} rx={5} fill={DARKWOOD[0]} />
      <SteamerStack cx={SIGN_X} base={RIDGE - 20} w={184} tiers={2} />
      {/* a stack of steamers by the wall, and the plants by the door */}
      <SteamerStack cx={2748} base={WALK_Y + 2} w={74} tiers={4} />
      <Wisp x={2748} y={WALK_Y - 76} s={0.9} />
      <PotPlant x={2338} base={WALK_Y + 6} />
      <PotPlant x={2654} base={WALK_Y + 6} />
      {/* the door step */}
      <rect x={DOOR.x - 44} y={WALK_Y - 6} width={DOOR.w + 88} height={22} rx={5} fill={STONE[0]} />
      <rect x={DOOR.x - 44} y={WALK_Y - 6} width={DOOR.w + 88} height={6} rx={3} fill={STONE[2]} />
      <rect x={DOOR.x - 44} y={WALK_Y + 9} width={DOOR.w + 88} height={7} rx={3} fill={STONE[1]} />
    </g>
  )
}

/**
 * Festival lanterns strung across the street, high up: on a tall screen they fill the sky between the prompt and the
 * roofs (from y0 down to y1, in strip units). A wide screen has no room for them and gets none.
 */
function Bunting({ y0, y1 }: { y0: number; y1: number }) {
  const rows = y1 - y0 >= 370 ? 2 : y1 - y0 >= 190 ? 1 : 0
  const span = 430
  return (
    <g>
      {Array.from({ length: rows }, (_, r) => {
        const y = y0 + (r * (y1 - y0)) / rows
        const xs = Array.from({ length: Math.ceil(LEN / span) + 2 }, (_, i) => -160 + r * (span / 2) + i * span)
        const s = r === rows - 1 ? 0.92 : 0.76
        const sag = 44
        return (
          <g key={r}>
            <path d={`M${xs[0]} ${n1(y)}${xs.slice(1).map(() => `q${span / 2} ${sag * 2} ${span} 0`).join('')}`} stroke={DARKWOOD[1]} strokeWidth={3.4} fill="none" />
            {xs.slice(0, -1).map((x, i) => (
              <g key={x}>
                {/* a gold knot where the string is tied up, little lanterns either side, a big one in the dip */}
                <circle cx={x} cy={n1(y)} r={7} fill={GOLD[0]} />
                <Mini x={x + span * 0.22} y={n1(y + sag * 0.68)} s={1.5} c={(i + r) % 2 ? GOLD : PINK} />
                <Mini x={x + span * 0.78} y={n1(y + sag * 0.68)} s={1.5} c={(i + r) % 2 ? PINK : GOLD} />
                <g transform={`translate(${x + span / 2} ${n1(y + sag)})`}>
                  <PaperLantern drop={10 + ((i + r) % 2) * 16} s={s} />
                </g>
              </g>
            ))}
          </g>
        )
      })}
    </g>
  )
}

/** A little wooden boat tied up at the far bank (it bobs: its own layer). */
const Boat = memo(function Boat() {
  return (
    <svg aria-hidden viewBox="0 0 200 90" style={FILL}>
      <ellipse cx={100} cy={76} rx={96} ry={9} fill={POND[1]} opacity={0.7} />
      <path d="M150 50V12" stroke={DARKWOOD[1]} strokeWidth={4} strokeLinecap="round" />
      <Mini x={150} y={10} s={1.1} />
      <path d="M52 52Q52 16 96 16Q140 16 140 52Z" fill={TEAL[0]} />
      <path d="M96 16Q140 16 140 52H118Q120 28 96 16Z" fill={TEAL[1]} />
      <path d="M62 44Q66 26 88 22" stroke={TEAL[2]} strokeWidth={5} strokeLinecap="round" fill="none" />
      <path d="M70 52Q70 32 96 32Q122 32 122 52Z" fill={GLOW} />
      <path d="M4 48Q100 62 196 48L178 70Q100 84 22 70Z" fill={WOOD[0]} />
      <path d="M12 58Q100 72 188 58L178 70Q100 84 22 70Z" fill={WOOD[1]} />
      <path d="M4 48Q100 62 196 48" stroke={WOOD[2]} strokeWidth={5} strokeLinecap="round" fill="none" />
    </svg>
  )
})

/** A wooden street lamp at the walkway's edge, a red lantern on its arm. Its light pools on the paving. */
function LampPost({ x }: { x: number }) {
  const top = 432
  const foot = WALK_Y + 24
  return (
    <g>
      <rect x={x - 7} y={top} width={14} height={foot - top} rx={5} fill={DARKWOOD[0]} />
      <rect x={x + 1} y={top + 4} width={6} height={foot - top - 4} rx={3} fill={DARKWOOD[1]} />
      <rect x={x - 5} y={top + 6} width={3} height={foot - top - 30} rx={1.5} fill={DARKWOOD[2]} />
      <rect x={x - 15} y={foot - 14} width={30} height={16} rx={5} fill={DARKWOOD[1]} />
      <rect x={x - 11} y={top + 120} width={22} height={9} rx={4} fill={GOLD[1]} />
      <path d={`M${x} ${top + 8}q0 -32 36 -32h22`} stroke={DARKWOOD[0]} strokeWidth={9} strokeLinecap="round" fill="none" />
      <path d={`M${x + 2} ${top + 44}L${x + 32} ${top - 18}`} stroke={DARKWOOD[1]} strokeWidth={5} strokeLinecap="round" />
      <circle cx={x} cy={top - 2} r={9} fill={GOLD[0]} />
      <g transform={`translate(${x + 54} ${top - 22})`}>
        <PaperLantern drop={8} s={0.44} />
      </g>
    </g>
  )
}
const LAMPS = [1290, 1800]

const NearArt = memo(function NearArt({ bottom, skyFrom }: { bottom: number; skyFrom: number }) {
  return (
    <g>
      <Bunting y0={skyFrom} y1={176} />
      <Water />
      <Lotus />
      <Teahouse />
      <Bridge />
      <Tree />
      <Walkway bottom={bottom} />
      <Railing />
      {LAMPS.map((x) => (
        <LampPost key={x} x={x} />
      ))}
      <DumplingHouse />
    </g>
  )
})

// ---------------------------------------------------------------------------------------------------------------
// Things that move: each is its own small layer (docs/art.md), moved by transforms only.

const LOOP = { repeat: Infinity, ease: 'easeInOut' } as const

/** A box on a strip, placed in strip units. */
function at(g: Geo, x: number, y: number, w: number, h: number): CSSProperties {
  return { position: 'absolute', left: x * g.k, top: g.oy + y * g.k, width: w * g.k, height: h * g.k, willChange: 'transform', pointerEvents: 'none' }
}

const KoiShape = memo(function KoiShape({ gold }: { gold?: boolean }) {
  const c = gold ? '#FFB23D' : '#FF7A3D'
  return (
    <svg aria-hidden viewBox="0 0 60 26" style={FILL}>
      <path d="M14 13C6 3 2 3 0 5C4 9 4 17 0 21C2 23 6 23 14 13Z" fill="#FF9A4A" />
      <path d="M30 5l7 -5l1 6ZM30 21l7 5l1 -6Z" fill="#FF9A4A" />
      <path d="M12 13C18 3 40 2 57 13C40 24 18 23 12 13Z" fill="#FFF6EA" />
      <path d="M22 7C28 3 37 5 39 12C32 15 25 13 22 7ZM41 12C47 8 53 10 56 13C51 18 45 18 41 12ZM17 14C21 13 26 16 26 20C22 21 18 19 17 14Z" fill={c} />
      <circle cx={51} cy={11} r={1.7} fill={EYE} />
    </svg>
  )
})

/** A koi swimming back and forth along its lane (x0..x1 at y), turning round at each end. */
function Koi({ g, x0, x1, y, s, secs, gold, delay = 0 }: { g: Geo; x0: number; x1: number; y: number; s: number; secs: number; gold?: boolean; delay?: number }) {
  const run = (x1 - x0) * g.k
  return (
    <motion.div style={at(g, x0, y, 60 * s, 26 * s)} animate={{ x: [0, run, run, 0, 0], y: [0, -5 * g.k, 0, 5 * g.k, 0], scaleX: [1, 1, -1, -1, 1] }} transition={{ duration: secs, times: [0, 0.48, 0.5, 0.98, 1], repeat: Infinity, ease: 'linear', delay }}>
      <KoiShape gold={gold} />
    </motion.div>
  )
}

const PETALS = [
  { x: 60, y: 330, dx: 150, secs: 8, delay: 0 },
  { x: 150, y: 290, dx: 190, secs: 9.5, delay: 2.4 },
  { x: 230, y: 350, dx: 120, secs: 7.6, delay: 4.8 },
  { x: 20, y: 400, dx: 170, secs: 9, delay: 6.1 },
  { x: 290, y: 330, dx: 140, secs: 8.4, delay: 1.2 },
  { x: 120, y: 420, dx: 210, secs: 10, delay: 3.6 },
]

const PUFFS = [
  { dx: -34, delay: 0 },
  { dx: 6, delay: 1.1 },
  { dx: 40, delay: 2.2 },
]

/** One of the Dumpling House's two red doors: it swings on its hinge (the outer edge). */
const DoorLeaf = memo(function DoorLeaf({ right }: { right?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 100 295" style={{ ...FILL, transform: right ? 'scaleX(-1)' : undefined }}>
      <rect x={2.5} y={2.5} width={95} height={290} rx={3} fill={RED[0]} stroke={INK} strokeWidth={5} />
      <rect x={5} y={5} width={8} height={285} fill={RED[2]} opacity={0.7} />
      {/* a lattice panel on top, two plain panels below */}
      <rect x={17} y={20} width={68} height={104} rx={5} fill={GLOW} stroke={INK} strokeWidth={3.4} />
      <path d="M39.6 20v104M62.3 20v104M17 54.6h68M17 89.3h68" stroke={RED[1]} strokeWidth={5} />
      <path d="M51 44L73 72L51 100L29 72Z" stroke={RED[1]} strokeWidth={5} fill="none" />
      <rect x={17} y={146} width={68} height={54} rx={5} fill={RED[1]} />
      <rect x={17} y={214} width={68} height={62} rx={5} fill={RED[1]} />
      <path d="M22 152h58M22 220h58" stroke={RED[2]} strokeWidth={3} strokeLinecap="round" />
      {/* gold studs, and the ring to pull it by */}
      {[20, 40, 60].map((x) => (
        <circle key={x} cx={x} cy={207} r={3.6} fill={GOLD[0]} />
      ))}
      <circle cx={82} cy={173} r={10} fill={GOLD[0]} stroke={INK} strokeWidth={3} />
      <circle cx={82} cy={186} r={9} fill="none" stroke={INK} strokeWidth={6.5} />
      <circle cx={82} cy={186} r={9} fill="none" stroke={GOLD[2]} strokeWidth={3} />
    </svg>
  )
})

const SwayLantern = memo(function SwayLantern() {
  return (
    <svg aria-hidden viewBox="-100 0 200 200" style={{ ...FILL, overflow: 'visible' }}>
      <PaperLantern drop={22} />
    </svg>
  )
})

/** A strip of the scene, in strip units: `len` of them wide, the screen tall. */
function Strip({ g, len, children }: { g: Geo; len: number; children: ReactNode }) {
  return (
    <svg aria-hidden viewBox={`0 ${g.top} ${len} ${g.H / g.k}`} style={{ position: 'absolute', left: 0, top: 0, width: len * g.k, height: g.H, display: 'block', pointerEvents: 'none' }}>
      {children}
    </svg>
  )
}

/**
 * The whole old town. `pan` is the near strip's offset in px (panFor); `open` swings the Dumpling House's doors open.
 * `children` ride on the near strip (the tap spots), placed with `spot`.
 */
export function OldTownScene({ g, pan, open, children }: { g: Geo; pan: number; open: boolean; children?: ReactNode }) {
  const layer: CSSProperties = { position: 'absolute', left: 0, top: 0, height: g.H, willChange: 'transform', pointerEvents: 'none' }
  // A slower depth needs less than the whole strip: only what can ever come on screen.
  const lenOf = (f: number) => Math.min(LEN, g.W / g.k + f * (LEN - g.W / g.k) + 2)
  const sunR = 74 * g.k
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <Sky W={g.W} H={g.H} horizon={g.oy + 440 * g.k} />
      {/* the low sun, with its glow */}
      <motion.div initial={false} animate={{ x: pan * SPEED.sun }} transition={PAN} style={{ position: 'absolute', left: g.W * 0.27 - sunR * 2, top: g.oy + 262 * g.k - sunR * 2, width: sunR * 4, height: sunR * 4, willChange: 'transform', pointerEvents: 'none' }}>
        <svg aria-hidden viewBox="-2 -2 4 4" style={FILL}>
          <circle r={1.9} fill={SUN[2]} opacity={0.22} />
          <circle r={1.45} fill={SUN[2]} opacity={0.35} />
          <circle r={1} fill={SUN[0]} />
          <circle cx={-0.12} cy={-0.12} r={0.78} fill={SUN[2]} opacity={0.6} />
        </svg>
      </motion.div>
      <motion.div initial={false} animate={{ x: pan * SPEED.clouds }} transition={PAN} style={{ ...layer, width: g.W * 1.6 }}>
        {[
          { x: 0.1, y: 96, w: 230, secs: 38 },
          { x: 0.52, y: 44, w: 180, secs: 46, flip: true },
          { x: 0.84, y: 128, w: 250, secs: 42 },
          { x: 1.24, y: 70, w: 200, secs: 50, flip: true },
        ].map((c) => (
          <motion.div key={c.x} style={{ position: 'absolute', left: g.W * c.x, top: Math.max(g.oy * 0.5, 0) + c.y * g.k, width: c.w * g.k, height: c.w * g.k * (46 / 130), willChange: 'transform' }} animate={{ x: [0, 46 * g.k, 0] }} transition={{ ...LOOP, duration: c.secs }}>
            <CloudShape flip={c.flip} />
          </motion.div>
        ))}
      </motion.div>
      <motion.div initial={false} animate={{ x: pan * SPEED.far }} transition={PAN} style={{ ...layer, width: lenOf(SPEED.far) * g.k }}>
        <Strip g={g} len={lenOf(SPEED.far)}>
          <FarArt />
        </Strip>
      </motion.div>
      <motion.div initial={false} animate={{ x: pan * SPEED.bank }} transition={PAN} style={{ ...layer, width: lenOf(SPEED.bank) * g.k }}>
        <Strip g={g} len={lenOf(SPEED.bank)}>
          <BankArt />
        </Strip>
      </motion.div>
      <motion.div initial={false} animate={{ x: pan }} transition={PAN} style={{ ...layer, width: LEN * g.k }}>
        <Strip g={g} len={LEN}>
          <NearArt bottom={g.bottom} skyFrom={g.wide ? 9999 : (Math.min(g.H * 0.3, 250) - g.oy) / g.k} />
        </Strip>
        {/* koi in the open water */}
        <motion.div style={{ ...at(g, 1490, 496, 190, 86), transformOrigin: '50% 80%' }} animate={{ y: [0, 3 * g.k, 0], rotate: [-1.2, 1.2, -1.2] }} transition={{ ...LOOP, duration: 4.2 }}>
          <Boat />
        </motion.div>
        <Koi g={g} x0={1420} x1={1880} y={590} s={0.95} secs={19} />
        <Koi g={g} x0={1300} x1={1620} y={614} s={1.15} secs={23} gold delay={-7} />
        <Koi g={g} x0={1880} x1={2050} y={630} s={1.05} secs={15} delay={-4} />
        {/* petals drifting down from the blossom tree */}
        {PETALS.map((p) => (
          <motion.div key={p.x} style={{ ...at(g, p.x, p.y, 16, 10), borderRadius: '60% 40% 60% 40%', background: BLOSSOM[0], opacity: 0 }} animate={{ x: [0, p.dx * 0.4 * g.k, p.dx * g.k], y: [0, 190 * g.k, 400 * g.k], rotate: [0, 160, 300], opacity: [0, 1, 1, 0] }} transition={{ duration: p.secs, delay: p.delay, repeat: Infinity, ease: 'linear', opacity: { duration: p.secs, delay: p.delay, repeat: Infinity, times: [0, 0.1, 0.85, 1] } }} />
        ))}
        {/* steam puffing from the giant steamer on the roof */}
        {PUFFS.map((p) => (
          <motion.div key={p.dx} style={{ ...at(g, SIGN_X + p.dx - 30, RIDGE - 128, 60, 46), opacity: 0 }} animate={{ y: [20 * g.k, -70 * g.k], x: [0, p.dx * 0.5 * g.k], scale: [0.5, 1.25], opacity: [0, 0.95, 0] }} transition={{ duration: 3.3, delay: p.delay, repeat: Infinity, ease: 'easeOut' }}>
            <svg aria-hidden viewBox="0 0 60 46" style={FILL}>
              <path d="M12 42C0 42 -2 28 8 24C6 12 20 6 28 12C32 2 48 2 50 14C62 14 64 30 54 34C56 44 40 46 34 40C28 46 16 46 12 42Z" fill="#FFFFFF" />
              <path d="M12 42C6 42 3 38 4 33C20 40 44 38 55 32C56 44 40 46 34 40C28 46 16 46 12 42Z" fill={CLOUD[0]} />
            </svg>
          </motion.div>
        ))}
        {/* the two red doors, and the light that spills out when they open */}
        <motion.div style={{ ...at(g, DOOR.x - 110, WALK_Y - 4, DOOR.w + 220, 120), opacity: 0 }} initial={false} animate={{ opacity: open ? 1 : 0 }} transition={{ duration: 0.5 }}>
          <svg aria-hidden viewBox="0 0 420 120" style={FILL}>
            <path d="M110 0H310L420 120H0Z" fill={GLOW} opacity={0.5} />
            <path d="M140 0H280L350 120H70Z" fill={GLOW_IN} opacity={0.55} />
          </svg>
        </motion.div>
        <motion.div style={{ ...at(g, DOOR.x, DOOR.y, DOOR.w / 2, DOOR.h), transformOrigin: '0% 50%' }} initial={false} animate={{ scaleX: open ? 0.16 : 1 }} transition={{ type: 'spring', bounce: 0.35, duration: 0.7 }}>
          <DoorLeaf />
        </motion.div>
        <motion.div style={{ ...at(g, DCX, DOOR.y, DOOR.w / 2, DOOR.h), transformOrigin: '100% 50%' }} initial={false} animate={{ scaleX: open ? 0.16 : 1 }} transition={{ type: 'spring', bounce: 0.35, duration: 0.7 }}>
          <DoorLeaf right />
        </motion.div>
        {/* the lanterns either side of the door, swaying */}
        {[DOOR.x - 34, DOOR.x + DOOR.w + 34].map((x, i) => (
          <motion.div key={x} style={{ ...at(g, x - 56, EAVE + 2, 112, 112), transformOrigin: '50% 0%' }} animate={{ rotate: [-4, 4, -4] }} transition={{ ...LOOP, duration: 3.4 + i * 0.5 }}>
            <SwayLantern />
          </motion.div>
        ))}
        {children}
      </motion.div>
    </div>
  )
}

/** Where a tap spot (BRIDGE, DOOR) is on the near strip, in px: for a child of OldTownScene. */
export function spot(g: Geo, s: { x: number; y: number; w: number; h: number }): CSSProperties {
  return { position: 'absolute', left: s.x * g.k, top: g.oy + s.y * g.k, width: s.w * g.k, height: s.h * g.k, pointerEvents: 'auto' }
}

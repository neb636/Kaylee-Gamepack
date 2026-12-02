// The view behind the aqueduct valley, drawn by hand in the flat look of the game shelf (see the pizzeria's
// scenes/stage.tsx): the sky, the far lilac mountains, little Rome on its hill, and rolling meadows with umbrella
// pines and cypresses. It is laid out from the valley's own numbers (geom.ts), so the far view always shows between
// the hill and the land toward Rome, on every screen. It stays still while the valley scrolls in front of it.
import { motion } from 'motion/react'
import { memo } from 'react'
import { C, Cloud } from '../pizzeria/scenes/stage'
import { BAYS, bayCenter, lineY, type Geom } from './geom'

const f = (n: number) => +n.toFixed(1)

/** Back meadow greens, far to near (the valley's own grass in Stone.tsx is the nearest and the richest). */
const FAR = '#D3EBB0'
const MID = '#C2E296'
const MID_SHADE = '#B0D684'
const NEAR = '#B4DA80'
const NEAR_LIGHT = '#C8E79A'

/** The far view's horizon (px): the meadows meet the mountains a little below the top of the first valley. */
const horizonY = (g: Geom) => lineY(g, bayCenter(BAYS.length / 2)) + g.A * 0.78

/** Where little Rome stands (screen px): the twinkles go here when the water arrives. */
export function romeSpot(g: Geom) {
  return { x: g.W * 0.77, y: horizonY(g) - g.A * 0.3 }
}

/** An umbrella pine standing on (0, 0), about 100 tall: Rome's own tree. */
function Pine({ x, y, s, flip, far }: { x: number; y: number; s: number; flip?: boolean; far?: boolean }) {
  const [trunk, trunkShade, base, shade, light] = far ? ['#C9A892', '#B8947E', '#96D0A0', '#7FC08F', '#B4E0B6'] : ['#B58566', '#9A6C52', '#6CBD86', '#53A874', '#98D69E']
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${f(flip ? -s : s)} ${f(s)})`}>
      <path d="M-4 0L-2-62L-22-78L-19-82L0-68L20-84L23-80L3-60L5 0Z" fill={trunk} />
      <path d="M1-64L20-84L23-80L3-60L5 0H1Z" fill={trunkShade} />
      <path d="M-62-76C-68-92-52-106-36-102C-30-118-4-124 8-112C24-122 50-114 52-98C66-96 70-80 60-74C40-68-40-68-62-76Z" fill={base} />
      <path d="M8-112C24-122 50-114 52-98C66-96 70-80 60-74C44-70 20-69 0-70C30-74 40-92 8-112Z" fill={shade} />
      <path d="M-58-84C-58-94-46-100-36-98C-30-110-12-114-2-110C-22-108-34-98-40-86C-46-86-52-86-58-84Z" fill={light} />
    </g>
  )
}

/** A cypress standing on (0, 0), about 100 tall. */
function Cypress({ x, y, s, far }: { x: number; y: number; s: number; far?: boolean }) {
  const [base, shade] = far ? ['#86C59A', '#70B48A'] : ['#57A97A', '#45966A']
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${f(s)})`}>
      <rect x="-2.500" y="-8" width="5" height="10" fill="#9A6C52" />
      <path d="M0-100C10-78 15-44 13-20C12-8 6-4 0-4C-6-4-12-8-13-20C-15-44-10-78 0-100Z" fill={base} />
      <path d="M0-100C10-78 15-44 13-20C12-8 6-4 0-4C5-30 5-70 0-100Z" fill={shade} />
    </g>
  )
}

/** Little Rome on its hill, around (0, 0) on the horizon, about 2 wide and 0.6 tall in arch widths (scaled by s). */
function Rome({ x, y, s }: { x: number; y: number; s: number }) {
  const houses: [number, number, number, number][] = [[-96, 26, 30, 0], [-70, 38, 26, 1], [-48, 30, 22, 2], [26, 34, 26, 3], [50, 46, 24, 0], [72, 28, 30, 1], [100, 22, 22, 2]]
  const tones = [['#FFF4E4', '#F3DFC6'], ['#FFE2D4', '#F5C7B4'], ['#FDEECC', '#EFD9A8'], ['#FFD9E6', '#F4BCD0']]
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${f(s)})`}>
      <path d="M-170 6C-120-10-70-16 0-16C70-16 124-10 176 6Z" fill="#C4E6D2" />
      {houses.map(([hx, h, w, t], i) => (
        <g key={i}>
          <rect x={hx} y={-14 - h} width={w} height={h + 6} fill={tones[t][0]} />
          <rect x={hx + w * 0.64} y={-14 - h} width={w * 0.36} height={h + 6} fill={tones[t][1]} />
          <path d={`M${hx - 3} ${-14 - h}L${hx + w / 2} ${-24 - h}L${hx + w + 3} ${-14 - h}Z`} fill="#EE9A80" />
          <rect x={hx + w * 0.2} y={-6 - h} width={w * 0.16} height={7} rx="2" fill="#B9A8D8" opacity="0.7" />
        </g>
      ))}
      {/* The great round dome in the middle of town. */}
      <rect x="-24" y="-46" width="50" height="34" fill="#FFF4E4" />
      <rect x="10" y="-46" width="16" height="34" fill="#F3DFC6" />
      <path d="M-28-44C-28-78 30-78 30-44Z" fill="#F6A283" />
      <path d="M1-69C18-66 30-58 30-44H14C14-54 10-63 1-69Z" fill="#E9785A" />
      <rect x="-3" y="-80" width="8" height="12" rx="3" fill="#FFF4E4" />
      <circle cx="1" cy="-83" r="4" fill="#FFC83D" />
      <path d="M-12-12V-28Q-12-36-5-36Q2-36 2-28V-12Z" fill="#D9C2A4" />
      {/* A bell tower and two cypresses. */}
      <rect x="-128" y="-62" width="16" height="54" fill="#FDEECC" />
      <rect x="-118" y="-62" width="6" height="54" fill="#EFD9A8" />
      <path d="M-131-62L-120-78L-109-62Z" fill="#E9785A" />
      <path d="M-134-8C-134-30-140-30-140-46C-146-30-146-18-146-8Z" fill="#86C59A" transform="translate(-6 0)" />
      <path d="M128-8C126-34 134-50 136-56C140-46 144-30 142-8Z" fill="#86C59A" />
    </g>
  )
}

/** The still part of the view. */
const Still = memo(function Still({ W, H, A, hz }: { W: number; H: number; A: number; hz: number }) {
  const s = A / 100
  // Rolling edges: a far plain, a middle hill and the near back hills.
  const edge = (y: number, amp: number, len: number, phase: number) => {
    const pts: string[] = []
    for (let x = -20; x <= W + 20; x += 16) pts.push(`${f(x)} ${f(y - Math.sin(x / (W * len) + phase) * amp - Math.sin(x / (W * len * 0.37) + phase * 2.3) * amp * 0.3)}`)
    return `M${pts.join('L')}`
  }
  const close = `L${W + 20} ${H + 10}L-20 ${H + 10}Z`
  const far = edge(hz, A * 0.05, 0.19, 0.4)
  const mid = edge(hz + A * 0.3, A * 0.11, 0.15, 2.2)
  const near = edge(hz + A * 0.74, A * 0.13, 0.12, 4.4)
  const midY = (x: number) => hz + A * 0.3 - Math.sin(x / (W * 0.15) + 2.2) * A * 0.11 - Math.sin(x / (W * 0.15 * 0.37) + 2.2 * 2.3) * A * 0.11 * 0.3
  const nearY = (x: number) => hz + A * 0.74 - Math.sin(x / (W * 0.12) + 4.4) * A * 0.13 - Math.sin(x / (W * 0.12 * 0.37) + 4.4 * 2.3) * A * 0.13 * 0.3
  const rome = { x: W * 0.77, y: hz }
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, display: 'block' }}>
      <defs>
        <linearGradient id="trevi-valley-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={hz}>
          <stop offset="0" stopColor={C.sky} />
          <stop offset="0.6" stopColor={C.skyLow} />
          <stop offset="1" stopColor={C.haze} />
        </linearGradient>
        <radialGradient id="trevi-valley-sun">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFF6CC" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={hz + 4} fill="url(#trevi-valley-sky)" />
      <circle cx={W * 0.9} cy={Math.max(A * 0.5, hz - A * 2.35)} r={A * 1.1} fill="url(#trevi-valley-sun)" />
      <circle cx={W * 0.9} cy={Math.max(A * 0.5, hz - A * 2.35)} r={A * 0.24} fill="#FFFBE8" />
      {/* Far mountains, pale and lilac. */}
      <path d={`M-20 ${f(hz)}C${f(W * 0.06)} ${f(hz - A * 0.5)} ${f(W * 0.12)} ${f(hz - A * 0.74)} ${f(W * 0.2)} ${f(hz - A * 0.78)}C${f(W * 0.27)} ${f(hz - A * 0.8)} ${f(W * 0.3)} ${f(hz - A * 0.5)} ${f(W * 0.37)} ${f(hz - A * 0.46)}C${f(W * 0.44)} ${f(hz - A * 0.42)} ${f(W * 0.47)} ${f(hz - A * 0.96)} ${f(W * 0.55)} ${f(hz - A * 0.98)}C${f(W * 0.63)} ${f(hz - A)} ${f(W * 0.68)} ${f(hz - A * 0.4)} ${f(W * 0.78)} ${f(hz - A * 0.36)}C${f(W * 0.86)} ${f(hz - A * 0.34)} ${f(W * 0.9)} ${f(hz - A * 0.62)} ${W + 20} ${f(hz - A * 0.5)}V${f(hz + 4)}H-20Z`} fill="#D5D1F5" />
      <path d={`M${f(W * 0.55)} ${f(hz - A * 0.98)}C${f(W * 0.63)} ${f(hz - A)} ${f(W * 0.68)} ${f(hz - A * 0.4)} ${f(W * 0.78)} ${f(hz - A * 0.36)}L${f(W * 0.7)} ${f(hz)}H${f(W * 0.6)}C${f(W * 0.6)} ${f(hz - A * 0.4)} ${f(W * 0.59)} ${f(hz - A * 0.74)} ${f(W * 0.55)} ${f(hz - A * 0.98)}Z`} fill="#C3BEEE" />
      <path d={`M${f(W * 0.2)} ${f(hz - A * 0.78)}C${f(W * 0.27)} ${f(hz - A * 0.8)} ${f(W * 0.3)} ${f(hz - A * 0.5)} ${f(W * 0.37)} ${f(hz - A * 0.46)}L${f(W * 0.31)} ${f(hz)}H${f(W * 0.24)}C${f(W * 0.25)} ${f(hz - A * 0.3)} ${f(W * 0.24)} ${f(hz - A * 0.58)} ${f(W * 0.2)} ${f(hz - A * 0.78)}Z`} fill="#C3BEEE" />
      <path d={`M-20 ${f(hz)}C${f(W * 0.1)} ${f(hz - A * 0.3)} ${f(W * 0.22)} ${f(hz - A * 0.34)} ${f(W * 0.34)} ${f(hz - A * 0.16)}C${f(W * 0.46)} ${f(hz - A * 0.02)} ${f(W * 0.56)} ${f(hz - A * 0.3)} ${f(W * 0.68)} ${f(hz - A * 0.26)}C${f(W * 0.8)} ${f(hz - A * 0.22)} ${f(W * 0.9)} ${f(hz - A * 0.3)} ${W + 20} ${f(hz - A * 0.2)}V${f(hz + 4)}H-20Z`} fill="#BFDDCB" />
      {/* The far plain, with Rome on its hill. */}
      <path d={far + close} fill={FAR} />
      <Rome x={rome.x} y={rome.y + A * 0.02} s={s * 0.92} />
      {[0.5, 0.545, 0.915, 0.95].map((px, i) => (
        <Cypress key={i} x={W * px} y={hz + A * 0.04} s={s * (0.26 + (i % 3) * 0.04)} far />
      ))}
      {/* The middle hill, with its pines and a row of cypresses. */}
      <path d={mid + close} fill={MID} />
      <path d={edge(hz + A * 0.5, A * 0.1, 0.11, 0.9) + close} fill={MID_SHADE} opacity="0.5" />
      <Pine x={W * 0.3} y={midY(W * 0.3) + A * 0.05} s={s * 0.5} far />
      <Pine x={W * 0.6} y={midY(W * 0.6) + A * 0.05} s={s * 0.56} far flip />
      <Pine x={W * 0.88} y={midY(W * 0.88) + A * 0.05} s={s * 0.48} far />
      {[0.215, 0.24, 0.45, 0.7, 0.725].map((px, i) => (
        <Cypress key={i} x={W * px} y={midY(W * px) + A * 0.05} s={s * (0.42 + (i % 2) * 0.1)} far />
      ))}
      {/* The near back hills. */}
      <path d={near + close} fill={NEAR} />
      <path d={near} transform={`translate(0 ${f(A * 0.045)})`} fill="none" stroke={NEAR_LIGHT} strokeWidth={A * 0.09} />
      <Pine x={W * 0.41} y={nearY(W * 0.41) + A * 0.08} s={s * 0.86} />
      <Pine x={W * 0.83} y={nearY(W * 0.83) + A * 0.08} s={s * 0.74} flip />
      <Cypress x={W * 0.535} y={nearY(W * 0.535) + A * 0.08} s={s * 0.78} />
      <Cypress x={W * 0.565} y={nearY(W * 0.565) + A * 0.08} s={s * 0.58} />
    </svg>
  )
})

/** The whole far view: the still picture, and three clouds that drift on their own layers. */
export const ValleyView = memo(function ValleyView({ W, H, A, y0 }: { W: number; H: number; A: number; y0: number }) {
  const hz = horizonY({ A, y0 } as Geom)
  const sky = Math.max(A, hz - A * 0.9)
  const clouds: [number, number, number, number][] = [[0.5, 0.74, 0.9, 46], [0.74, 0.92, 0.6, 60], [0.03, 0.6, 0.66, 52]]
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', willChange: 'transform' }}>
      <Still W={W} H={H} A={A} hz={hz} />
      {clouds.map(([px, py, cs, dur], i) => {
        const k = (A / 100) * cs
        return (
          <motion.svg key={i} width={200 * k} height={90 * k} viewBox="-100 -56 200 90" animate={{ x: [0, A * 0.5, 0] }} transition={{ repeat: Infinity, duration: dur, ease: 'easeInOut' }} style={{ position: 'absolute', left: W * px - 100 * k, top: sky * py - 45 * k, willChange: 'transform', opacity: i ? 0.9 : 1 }}>
            <Cloud x={0} y={0} />
          </motion.svg>
        )
      })}
    </div>
  )
})

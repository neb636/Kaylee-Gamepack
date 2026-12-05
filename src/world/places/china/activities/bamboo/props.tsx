// What Bao Bao plays with in the Bamboo Forest, drawn by hand with China's brown ink line (the bamboo shoots
// themselves are Stalk.tsx): the pile of leaves she tumbles into, the bundle of bamboo that drops in for her snack,
// and the arrow that shows the first swipe.
import type { CSSProperties } from 'react'
import { INK } from '../../puppets/ink'

const JADE = '#9CD98C'
const JADE_DARK = '#6DBB73'
const RING = '#B7E39F'

const rnd = (i: number, n: number) => {
  const v = Math.sin((i + 1) * 12.9898 * n) * 43758.5453
  return v - Math.floor(v)
}

/** The picture's shape (width / height), for whoever lays it out. */
export const PILE_ASPECT = 512 / 382

// The pile is rows of big leaves, back to front: the back ones stand up and fan out, the front ones lie flat.
const ROWS = [
  { y: 196, n: 4, half: 120, len: 170, up: 1 },
  { y: 252, n: 5, half: 170, len: 160, up: 0.8 },
  { y: 306, n: 6, half: 200, len: 150, up: 0.55 },
  { y: 352, n: 5, half: 190, len: 150, up: 0.25 },
]
const TONES = ['#7CCBA2', '#9CD98C', '#A9E4B4', '#8AD3A0']
const LEAVES = ROWS.flatMap((row, r) =>
  Array.from({ length: row.n }, (_, i) => {
    const t = row.n === 1 ? 0 : (i / (row.n - 1)) * 2 - 1 // -1 at the left end, 1 at the right
    const j = r * 7 + i
    const x = 256 + t * row.half * 0.62 + (rnd(j, 1.7) - 0.5) * 22
    // Straight up in the middle of the back row; further out and further forward they lean over to the sides.
    const side = t === 0 ? (j % 2 ? 1 : -1) : Math.sign(t)
    const rot = -90 + side * (Math.abs(t) * 62 * row.up + (1 - row.up) * (58 + rnd(j, 2.3) * 26)) + (rnd(j, 3.1) - 0.5) * 12
    return { x, y: row.y + (rnd(j, 4.3) - 0.5) * 14, rot, len: row.len * (0.86 + rnd(j, 5.9) * 0.24), tone: TONES[j % TONES.length], row: r }
  }),
)

/** A big soft pile of bamboo leaves. `front` draws only its two front rows (whole leaves, no shadow): a copy to layer
 * in front of whoever sits in it, so she sinks in without the pile being cut along a straight line. */
export function LeafPile({ style, front }: { style?: CSSProperties; front?: boolean }) {
  return (
    <svg viewBox="0 0 512 382" aria-hidden style={{ display: 'block', overflow: 'visible', ...style }}>
      {!front && <ellipse cx="256" cy="362" rx="230" ry="18" fill="#3E7F5C" opacity="0.22" />}
      {LEAVES.map((l, i) => {
        if (front && l.row < 2) return null
        const w = l.len * 0.3
        return (
          <g key={i} transform={`translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.rot.toFixed(1)})`}>
            <path d={`M0 0 C${l.len * 0.22} ${-w} ${l.len * 0.7} ${-w * 0.9} ${l.len} 0 C${l.len * 0.7} ${w * 0.9} ${l.len * 0.22} ${w} 0 0Z`} fill={l.tone} stroke={INK} strokeWidth="7" strokeLinejoin="round" />
            <path d={`M${l.len * 0.1} 0 H${l.len * 0.8}`} stroke={INK} strokeWidth="4" strokeLinecap="round" opacity="0.5" />
            <path d={`M${l.len * 0.3} ${-w * 0.42} C${l.len * 0.45} ${-w * 0.56} ${l.len * 0.6} ${-w * 0.5} ${l.len * 0.72} ${-w * 0.34}`} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.45" />
          </g>
        )
      })}
    </svg>
  )
}

/** Three cut bamboo canes tied up with a red bow: Bao Bao's snack. */
export function BambooBundle({ style }: { style?: CSSProperties }) {
  const cane = (x: number, rot: number, h: number) => (
    <g transform={`translate(${x} 486) rotate(${rot})`}>
      <rect x="-36" y={-h} width="72" height={h} rx="14" fill={JADE} stroke={INK} strokeWidth="8" strokeLinejoin="round" />
      <rect x="6" y={-h + 16} width="20" height={h - 28} rx="9" fill={JADE_DARK} />
      <path d={`M-20 ${-h + 40} V${-h + 110}`} stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.55" />
      {[0.34, 0.68].map((k) => (
        <rect key={k} x="-42" y={-h * k - 11} width="84" height="22" rx="11" fill={RING} stroke={INK} strokeWidth="6.5" />
      ))}
      {/* the cut end on top */}
      <ellipse cx="0" cy={-h} rx="36" ry="15" fill="#F6EFC4" stroke={INK} strokeWidth="8" />
      <ellipse cx="0" cy={-h} rx="19" ry="7" fill="#DDD197" />
    </g>
  )
  const leaf = (x: number, y: number, rot: number, len: number, fill: string) => (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={`M0 0 C${len * 0.25} ${-len * 0.24} ${len * 0.7} ${-len * 0.2} ${len} 0 C${len * 0.7} ${len * 0.16} ${len * 0.25} ${len * 0.2} 0 0Z`} fill={fill} stroke={INK} strokeWidth="7" strokeLinejoin="round" />
      <path d={`M${len * 0.12} 0 H${len * 0.78}`} stroke={INK} strokeWidth="4" strokeLinecap="round" opacity="0.5" />
    </g>
  )
  return (
    <svg viewBox="0 0 360 512" aria-hidden style={{ display: 'block', overflow: 'visible', ...style }}>
      <ellipse cx="180" cy="490" rx="150" ry="14" fill="#3E7F5C" opacity="0.22" />
      {leaf(196, 150, -52, 150, '#7CCBA2')}
      {leaf(206, 190, -18, 150, '#A9E4B4')}
      {leaf(150, 170, -132, 140, '#A9E4B4')}
      {leaf(140, 220, -164, 120, '#7CCBA2')}
      {cane(104, -9, 372)}
      {cane(258, 9, 356)}
      {cane(180, 0, 440)}
      {/* the ribbon round them and its bow */}
      <path d="M62 282 C100 296 260 296 298 282 L302 322 C262 338 98 338 58 322Z" fill="#E8504F" stroke={INK} strokeWidth="8" strokeLinejoin="round" />
      <path d="M170 322 C156 356 134 380 108 392 L152 402 C170 384 184 356 190 326Z M190 322 C204 356 226 380 252 392 L208 402 C190 384 176 356 170 326Z" fill="#D8444A" stroke={INK} strokeWidth="8" strokeLinejoin="round" />
      <path d="M180 306 C150 262 92 252 80 284 C70 314 118 344 180 306Z M180 306 C210 262 268 252 280 284 C290 314 242 344 180 306Z" fill="#E8504F" stroke={INK} strokeWidth="8" strokeLinejoin="round" />
      <path d="M104 286 C112 276 130 276 146 286 M256 286 C248 276 230 276 214 286" fill="none" stroke="#FF9A8F" strokeWidth="7" strokeLinecap="round" />
      <rect x="158" y="284" width="44" height="44" rx="14" fill="#E8504F" stroke={INK} strokeWidth="8" />
    </svg>
  )
}

/** "This way": a pink arrow pointing up. */
export function UpArrow({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 60 84" aria-hidden style={{ display: 'block', overflow: 'visible', ...style }}>
      <path d="M30 6 L55 38 H41 V70 C41 76 36 79 30 79 C24 79 19 76 19 70 V38 H5Z" fill="#FF4F9A" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
      <path d="M24 30 L30 22" stroke="#FFB3D0" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

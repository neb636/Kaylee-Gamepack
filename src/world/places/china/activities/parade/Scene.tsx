// The town square on New Year night, drawn by hand (no generated pictures, docs/art.md): a deep blue sky with a moon,
// a row of shophouses with tiled roofs and red doors around the big hall, strings of paper lanterns, plum blossom in
// pots and a paved plaza with a blossom laid into its stones. One camera: straight on, the houses standing along the
// far edge of the plaza. Scenery has the game shelf's flat look (no outlines; a base, a shade and a light tone).
// It is drawn from the parade's own numbers (the plaza's top edge and the dragon's loop), so the houses stand where
// the game thinks the ground starts at every screen size. The lanterns, lamps, blossom trees and the moon answer a
// tap; none of it is an answer to anything.
import { motion, useAnimationControls, type TargetAndTransition } from 'motion/react'
import { memo, type CSSProperties, type ReactNode } from 'react'
import { clamp } from '../../../../../sdk/math'
import { psfx } from './sfx'

/** What the scene needs from the parade's layout (Parade.tsx, makeGeo). */
export interface SquareGeo {
  W: number
  H: number
  /** Where the plaza starts (px from the top). */
  ground: number
  short: boolean
  /** The dragon's loop. */
  cx: number
  cy: number
  rx: number
  ry: number
}

const SKY = ['#2C2770', '#352F7E', '#443A8E', '#5A4BA6', '#7563BE', '#9280D6']
const HILL = '#5E4FA6'
const LIT = '#FFE08A'
const LIT_PALE = '#FFF3C8'
const RED = '#E8504F'
const RED_D = '#B8323F'
const GOLD = '#FFC83D'
const ROOF = '#3A3478'
const ROOF_L = '#6C64AE'
const STONE = '#B3A6DF'
const STONE_L = '#C9BDF2'
const STONE_D = '#8F84C8'
const PLAZA = '#8E84C8'
const PLAZA_L = '#9B91D3'
const JOINT = '#7A70B6'
const LEAF = '#3F9A82'
const LEAF_D = '#2F7F6E'
const LEAF_L = '#62BC9C'
const PINK = '#FF8FB8'
const PINK_L = '#FFC4DA'

const rnd = (i: number, n: number) => {
  const v = Math.sin((i + 1) * 12.9898 * n) * 43758.5453
  return v - Math.floor(v)
}

/** The scene's sizes. Houses are drawn in their own units (the hall is 215 tall) and scaled by `s`. */
function layout({ W, ground, short }: SquareGeo) {
  const bh = clamp(ground * 0.62, 96, 300)
  const s = bh / 215
  const perSide = W / 2 > 420 ? 3 : 2
  const tip = { x: 186 * s, y: ground - 150 * s }
  const far = { x: Math.max(W / 2 + 30, tip.x + 120), y: ground - bh * (short ? 1.3 : 1.55) }
  // A string of lanterns on each side: from the hall's roof up and out, sagging a little.
  const sag = bh * 0.2
  const at = (side: number, t: number) => {
    const x = tip.x + (far.x - tip.x) * t
    const y = tip.y + (far.y - tip.y) * t + sag * 4 * t * (1 - t)
    return { x: W / 2 + side * x, y }
  }
  const lanterns = [-1, 1].flatMap((side) => Array.from({ length: perSide }, (_, k) => ({ ...at(side, (k + 0.8) / (perSide + 0.6)), side, k })))
  return { bh, s, tip, far, sag, lanterns, kerb: Math.max(5, bh * 0.05), lw: clamp(bh * 0.2, 26, 52) }
}

// ---- pokes ----

/** A finger-sized place to press for a thing drawn smaller than that: at least 88px each way on an iPad or a Mac,
 *  64px on a phone. */
const MIN = typeof window !== 'undefined' && Math.min(window.innerWidth, window.innerHeight) < 500 ? 64 : 88
const PAD = `min(0px, (100% - ${MIN}px) / 2)`
const HIT: CSSProperties = { position: 'absolute', top: PAD, bottom: PAD, left: PAD, right: PAD }

/** Something in the scene she can poke: it plays `sound` and does `move`. Its own layer, so the scene never redraws. */
function Poke({ name, sound, move, style, children }: { name: string; sound: () => void; move: TargetAndTransition; style: CSSProperties; children: ReactNode }) {
  const c = useAnimationControls()
  return (
    <motion.div
      animate={c}
      data-poke={name}
      onClick={(e) => {
        e.stopPropagation()
        sound()
        void c.start(move)
      }}
      style={{ position: 'absolute', willChange: 'transform', pointerEvents: 'auto', cursor: 'pointer', ...style }}
    >
      {children}
      <div style={HIT} />
    </motion.div>
  )
}

const SWING: TargetAndTransition = { rotate: [0, 18, -12, 7, -3, 0], transition: { duration: 1.3, ease: 'easeOut' } }
const TWINKLE: TargetAndTransition = { scale: [1, 1.16, 0.96, 1], rotate: [0, -6, 4, 0], transition: { duration: 0.6 } }
const BLINK: TargetAndTransition = { opacity: [1, 0.45, 1, 0.6, 1], scale: [1, 1.06, 1], transition: { duration: 0.8 } }
const SHAKE: TargetAndTransition = { rotate: [0, -6, 5, -3, 1, 0], scaleY: [1, 0.96, 1.03, 1], transition: { duration: 0.7 } }

const fill: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', display: 'block' }

function Moon() {
  return (
    <svg viewBox="-65 -65 130 130" aria-hidden style={fill}>
      <circle r="62" fill="#FFF6D6" opacity="0.22" />
      <circle r="46" fill={LIT_PALE} />
      <circle cx="-5" cy="-5" r="38" fill="#FFF9DF" />
      <circle cx="14" cy="10" r="8" fill="#F6E7B0" opacity="0.7" />
      <circle cx="-14" cy="16" r="5" fill="#F6E7B0" opacity="0.7" />
    </svg>
  )
}

/** A red paper lantern with its glow, hanging from the top middle of its box. */
function PaperLantern() {
  return (
    <svg viewBox="-30 0 60 84" aria-hidden style={fill}>
      <circle cy="40" r="38" fill={LIT} opacity="0.2" />
      <path d="M0 0 L0 14" stroke="#2A235E" strokeWidth="2.5" />
      <rect x="-9" y="12" width="18" height="7" rx="2.5" fill={GOLD} />
      <ellipse cy="40" rx="24" ry="23" fill={RED} />
      <path d="M0 17 A24 23 0 0 1 0 63 A12 23 0 0 0 0 17Z" fill={RED_D} opacity="0.55" />
      <path d="M-14 28 Q-19 40 -14 52" fill="none" stroke="#FF9C8F" strokeWidth="4" strokeLinecap="round" />
      <ellipse cy="40" rx="9" ry="23" fill="none" stroke={RED_D} strokeWidth="1.6" opacity="0.6" />
      <rect x="-9" y="61" width="18" height="7" rx="2.5" fill={GOLD} />
      <path d="M-4 68 L-5 80 M0 68 L0 83 M4 68 L5 80" stroke={GOLD} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  )
}

/** A little stone lamp with a lit window, standing on the kerb. */
function StoneLamp() {
  return (
    <svg viewBox="-30 -80 60 80" aria-hidden style={fill}>
      <circle cy="-46" r="34" fill={LIT} opacity="0.2" />
      <rect x="-20" y="-10" width="40" height="10" rx="3" fill={STONE_D} />
      <rect x="-9" y="-30" width="18" height="22" fill={STONE} />
      <rect x="-18" y="-60" width="36" height="32" rx="5" fill={STONE} />
      <rect x="4" y="-60" width="14" height="32" rx="5" fill={STONE_D} opacity="0.6" />
      <rect x="-11" y="-54" width="22" height="20" rx="4" fill={LIT} />
      <rect x="-11" y="-54" width="22" height="9" rx="4" fill={LIT_PALE} />
      <path d="M-28 -58 Q0 -86 28 -58 Q0 -64 -28 -58Z" fill={ROOF} />
      <circle cy="-74" r="5" fill={ROOF_L} />
    </svg>
  )
}

/** Plum blossom in a red pot. */
function BlossomPot({ flip }: { flip?: boolean }) {
  const blooms: [number, number, number][] = [[-30, -92, 15], [-6, -110, 16], [22, -98, 15], [36, -74, 12], [-40, -66, 12], [4, -82, 13], [-18, -72, 10], [20, -58, 9]]
  return (
    <svg viewBox="-60 -130 120 130" aria-hidden style={{ ...fill, transform: flip ? 'scaleX(-1)' : undefined }}>
      <path d="M-4 -30 C-10 -52 -26 -58 -34 -78 M-2 -34 C6 -58 0 -80 -4 -100 M0 -36 C14 -50 26 -60 30 -84" fill="none" stroke="#7A4E5E" strokeWidth="7" strokeLinecap="round" />
      {blooms.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={i % 3 === 1 ? PINK_L : PINK} />
          <circle cx={x - r * 0.25} cy={y - r * 0.25} r={r * 0.5} fill="#FFD9E6" opacity="0.75" />
          <circle cx={x} cy={y} r={r * 0.22} fill={GOLD} />
        </g>
      ))}
      <path d="M-30 -34 L30 -34 L24 -4 Q23 0 18 0 L-18 0 Q-23 0 -24 -4Z" fill={RED} />
      <path d="M6 -34 L30 -34 L24 -4 Q23 0 18 0 L4 0Z" fill={RED_D} opacity="0.55" />
      <rect x="-34" y="-40" width="68" height="10" rx="5" fill="#F0685F" />
    </svg>
  )
}

// ---- the houses (in their own units: the ground is y = 0, up is minus) ----

/** A tiled roof with turned-up eaves over a wall from x0 to x1: the eave at yE, the ridge at yR. */
function Roof({ x0, x1, yE, yR }: { x0: number; x1: number; yE: number; yR: number }) {
  const ov = 28
  const inn = 20
  const a = x0 - ov
  const b = x1 + ov
  const d = `M${a} ${yE - 14} Q${a + 22} ${yE} ${a + 48} ${yE} L${b - 48} ${yE} Q${b - 22} ${yE} ${b} ${yE - 14} Q${x1 - inn + 16} ${yE - 20} ${x1 - inn} ${yR} L${x0 + inn} ${yR} Q${x0 + inn - 16} ${yE - 20} ${a} ${yE - 14}Z`
  const h = yE - yR
  const ends: number[] = []
  for (let x = a + 40; x <= b - 40; x += 15) ends.push(x)
  return (
    <g>
      <rect x={x0} y={yE} width={x1 - x0} height="7" fill="#3A2E7A" opacity="0.28" />
      <path d={d} fill={ROOF} />
      {[0.36, 0.68].map((k) => (
        <path key={k} d={`M${x0 + inn - 22 * (1 - k) - 8} ${yE - h * k} L${x1 - inn + 22 * (1 - k) + 8} ${yE - h * k}`} stroke={ROOF_L} strokeWidth="3" strokeLinecap="round" opacity="0.5" />
      ))}
      <rect x={x0 + inn - 8} y={yR - 7} width={x1 - x0 - inn * 2 + 16} height="13" rx="6.5" fill={ROOF_L} />
      {ends.map((x) => (
        <circle key={x} cx={x} cy={yE - 2} r="4.6" fill={ROOF_L} />
      ))}
    </g>
  )
}

function RoundWindow({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r + 9} fill={LIT} opacity="0.3" />
      <circle cx={x} cy={y} r={r} fill={LIT} />
      <path d={`M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}Z`} fill={LIT_PALE} />
      <path d={`M${x - r} ${y}L${x + r} ${y}M${x} ${y - r}L${x} ${y + r}`} stroke="#E9A93C" strokeWidth="3" />
      <circle cx={x} cy={y} r={r} fill="none" stroke={RED_D} strokeWidth="4.5" />
    </g>
  )
}

function Door({ x, w, h }: { x: number; w: number; h: number }) {
  const arch = (hw: number, top: number) => `M${x - hw} 0 L${x - hw} ${-(top - hw)} A${hw} ${hw} 0 0 1 ${x + hw} ${-(top - hw)} L${x + hw} 0Z`
  return (
    <g>
      <path d={arch(w / 2 + 7, h + 7)} fill="#C98A52" />
      <path d={arch(w / 2, h)} fill={RED} />
      <path d={`M${x} 0 L${x} ${-h}`} stroke={RED_D} strokeWidth="3" />
      <path d={`M${x} 0 L${x} ${-h} A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${-(h - w / 2)} L${x + w / 2} 0Z`} fill={RED_D} opacity="0.3" />
      <circle cx={x - 8} cy={-h * 0.42} r="4.5" fill={GOLD} />
      <circle cx={x + 8} cy={-h * 0.42} r="4.5" fill={GOLD} />
    </g>
  )
}

/** A small lantern hanging by a door (part of the picture; the ones on the strings are the ones that swing). */
function DoorLantern({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle cy="26" r="24" fill={LIT} opacity="0.22" />
      <path d="M0 0 L0 12" stroke="#7A4E5E" strokeWidth="2.5" />
      <rect x="-6" y="10" width="12" height="5" rx="2" fill={GOLD} />
      <ellipse cy="27" rx="13" ry="14" fill={RED} />
      <path d="M0 13 A13 14 0 0 1 0 41 A6 14 0 0 0 0 13Z" fill={RED_D} opacity="0.5" />
      <rect x="-6" y="39" width="12" height="5" rx="2" fill={GOLD} />
      <path d="M0 44 L0 54" stroke={GOLD} strokeWidth="2.6" strokeLinecap="round" />
    </g>
  )
}

function House({ x, w, h, r, wall, shade, hall }: { x: number; w: number; h: number; r: number; wall: string; shade: string; hall?: boolean }) {
  const x0 = x - w / 2
  const dots: number[] = []
  for (let d = x0 + 14; d < x0 + w - 6; d += 24) dots.push(d)
  return (
    <g>
      <rect x={x0} y={-h} width={w} height={h} fill={wall} />
      <rect x={x0 + w * 0.8} y={-h} width={w * 0.2} height={h} fill={shade} />
      <rect x={x0} y={-h} width={w} height="14" fill={RED} />
      {dots.map((d) => (
        <circle key={d} cx={d} cy={-h + 7} r="3.2" fill={GOLD} />
      ))}
      <rect x={x0 - 5} y="-12" width={w + 10} height="12" fill={STONE_D} />
      <rect x={x0 - 5} y="-12" width={w + 10} height="4" fill={STONE} />
      {hall ? (
        <>
          <Door x={x} w={92} h={108} />
          <RoundWindow x={x - 108} y={-h * 0.5} r={21} />
          <RoundWindow x={x + 108} y={-h * 0.5} r={21} />
          <DoorLantern x={x - 62} y={-h + 14} k={1.25} />
          <DoorLantern x={x + 62} y={-h + 14} k={1.25} />
        </>
      ) : (
        <>
          <Door x={x - w * 0.14} w={54} h={74} />
          <RoundWindow x={x + w * 0.24} y={-h * 0.5} r={18} />
          <DoorLantern x={x - w * 0.14 - 42} y={-h + 14} />
        </>
      )}
      <Roof x0={x0} x1={x0 + w} yE={-h + 2} yR={-h - r} />
    </g>
  )
}

const WALLS: [wall: string, shade: string, h: number][] = [
  ['#FFE9D6', '#F4D3BD', 110],
  ['#FFDDE4', '#F2C4D0', 126],
  ['#FFF1DC', '#F2DCC2', 104],
  ['#FFE2CC', '#F2CDB3', 120],
]
/** Where the side houses stand (units from the hall's middle), nearest first, and the gaps between them. */
const HOUSE_X = [296, 542, 788, 1034]
const GAP_X = [174, 419, 665, 911]

function TreeClump({ x }: { x: number }) {
  return (
    <g>
      <circle cx={x - 28} cy="-58" r="38" fill={LEAF_D} />
      <circle cx={x + 30} cy="-54" r="40" fill={LEAF_D} />
      <circle cx={x} cy="-92" r="48" fill={LEAF} />
      <circle cx={x - 12} cy="-104" r="26" fill={LEAF_L} opacity="0.7" />
    </g>
  )
}

/** Everything that never moves, as one picture the size of the screen. */
const Drawing = memo(function Drawing({ geo }: { geo: SquareGeo }) {
  const { W, H, ground, cx, cy, rx, ry } = geo
  const { bh, s, tip, far, sag, kerb } = layout(geo)
  const band = (ground + 2) / SKY.length
  const stars = Array.from({ length: 30 }, (_, i) => ({ x: rnd(i, 1.7) * W, y: rnd(i, 2.9) * Math.max(40, ground - bh * 0.8), r: 1.4 + rnd(i, 4.3) * 2.4 }))

  // The paving: rows that get deeper toward her, and joints that fan out from a point behind the houses.
  const top = ground + kerb
  const rows = 6
  const rowY = Array.from({ length: rows + 1 }, (_, k) => top + (H - top) * Math.pow(k / rows, 1.5))
  const vy = ground - (H - ground) * 0.9
  const spacing = (y: number) => (Math.max(150, W * 0.2) * (y - vy)) / (H - vy)
  const joints: string[] = []
  for (let k = 0; k < rows; k++) {
    const off = k % 2 ? 0.5 : 0
    const n = Math.ceil(W / 2 / spacing(rowY[k])) + 1
    for (let j = -n; j <= n; j++) joints.push(`M${(cx + (j + off) * spacing(rowY[k])).toFixed(1)} ${rowY[k].toFixed(1)}L${(cx + (j + off) * spacing(rowY[k + 1])).toFixed(1)} ${rowY[k + 1].toFixed(1)}`)
  }
  const mrx = rx * 0.44
  const mry = ry * 0.44
  const hill = (x: number, w: number, h: number) => `Q${x} ${ground - bh * h * 2} ${x + w / 2} ${ground}`
  const string = (side: number) => `M${W / 2 + side * tip.x} ${tip.y} Q${W / 2 + side * (tip.x + far.x) / 2} ${(tip.y + far.y) / 2 + sag * 2} ${W / 2 + side * far.x} ${far.y}`

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden style={{ position: 'absolute', left: 0, top: 0, display: 'block' }}>
      {SKY.map((c, i) => (
        <rect key={c} x="0" y={i * band} width={W} height={band + 1} fill={c} />
      ))}
      {stars.map((st, i) => (
        <circle key={i} cx={st.x.toFixed(0)} cy={st.y.toFixed(0)} r={st.r.toFixed(1)} fill="#FFF6CC" opacity={0.45 + (i % 3) * 0.25} />
      ))}
      {/* far hills behind the roofs */}
      <path d={`M${-W * 0.1} ${ground} ${hill(-W * 0.1, W * 0.5, 0.74)} ${hill(W * 0.3, W * 0.44, 0.9)} ${hill(W * 0.66, W * 0.5, 0.7)} L${W * 1.2} ${ground}Z`} fill={HILL} />
      <g transform={`translate(${W / 2} ${ground}) scale(${s})`}>
        {GAP_X.flatMap((x) => [<TreeClump key={x} x={x} />, <TreeClump key={-x} x={-x} />])}
        {HOUSE_X.flatMap((x, i) => {
          const [wall, shade, h] = WALLS[i % WALLS.length]
          const [wall2, shade2, h2] = WALLS[(i + 2) % WALLS.length]
          return [<House key={x} x={x} w={222} h={h} r={50} wall={wall} shade={shade} />, <g key={-x} transform="scale(-1 1)"><House x={x} w={222} h={h2} r={50} wall={wall2} shade={shade2} /></g>]
        })}
        <House x={0} w={320} h={150} r={64} wall="#FFF1DC" shade="#F2DCC2" hall />
      </g>
      {/* the strings the lanterns hang from */}
      <path d={`${string(-1)} ${string(1)}`} fill="none" stroke="#2A235E" strokeWidth={Math.max(1.5, 2.4 * s)} />

      {/* the plaza */}
      <rect x="0" y={top} width={W} height={H - top} fill={PLAZA} />
      <rect x="0" y={rowY[0]} width={W} height={rowY[1] - rowY[0]} fill={PLAZA_L} />
      <rect x="0" y={rowY[1]} width={W} height={rowY[2] - rowY[1]} fill={PLAZA_L} opacity="0.45" />
      <path d={joints.join('')} stroke={JOINT} strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {rowY.slice(1, -1).map((y) => (
        <path key={y} d={`M0 ${y.toFixed(1)}L${W} ${y.toFixed(1)}`} stroke={JOINT} strokeWidth="2.5" />
      ))}
      {/* a plum blossom laid into the stones, in the middle of the dragon's loop */}
      <ellipse cx={cx} cy={cy} rx={mrx} ry={mry} fill="#A69BDD" />
      <ellipse cx={cx} cy={cy} rx={mrx} ry={mry} fill="none" stroke="#C9BDF2" strokeWidth="3" />
      <ellipse cx={cx} cy={cy} rx={mrx * 0.86} ry={mry * 0.86} fill="none" stroke="#C9BDF2" strokeWidth="2" strokeDasharray="3 9" strokeLinecap="round" />
      <g transform={`translate(${cx} ${cy}) scale(1 ${(mry / mrx).toFixed(3)})`}>
        {Array.from({ length: 5 }, (_, i) => {
          const a = (i / 5) * Math.PI * 2 - Math.PI / 2
          return <circle key={i} cx={(Math.cos(a) * mrx * 0.4).toFixed(1)} cy={(Math.sin(a) * mrx * 0.4).toFixed(1)} r={(mrx * 0.27).toFixed(1)} fill="#E7B0DC" opacity="0.7" />
        })}
        <circle r={(mrx * 0.16).toFixed(1)} fill="#FFE3A0" opacity="0.8" />
      </g>
      {/* the kerb along the house fronts */}
      <rect x="0" y={ground - 1} width={W} height={kerb + 1} fill={STONE} />
      <rect x="0" y={ground - 1} width={W} height={kerb * 0.4} fill={STONE_L} />
      {/* the hall's steps, on top of the kerb */}
      <g transform={`translate(${W / 2} ${ground}) scale(${s})`}>
        <rect x="-74" y="-2" width="148" height="9" rx="2" fill={STONE_L} />
        <rect x="-90" y="7" width="180" height="10" rx="2" fill="#D6CCF6" />
      </g>
    </svg>
  )
})

/** Plum blossom petals drifting across the square, and a few stars that twinkle: decoration no finger can catch. */
function Air({ sky }: { sky: number }) {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      <style>{`@keyframes parade-petal { 0% { transform: translate(0, -8vh) rotate(0deg) } 50% { transform: translate(5vw, 50vh) rotate(200deg) } 100% { transform: translate(-3vw, 110vh) rotate(380deg) } }
@keyframes parade-star { 0%, 100% { opacity: 0.35; transform: scale(0.8) } 50% { opacity: 1; transform: scale(1.15) } }
@keyframes parade-sway { 0%, 100% { transform: rotate(-3.5deg) } 50% { transform: rotate(3.5deg) } }`}</style>
      {Array.from({ length: 5 }, (_, i) => (
        <div key={`s${i}`} style={{ position: 'absolute', left: `${8 + i * 21 + (i % 2) * 6}%`, top: sky * (0.12 + rnd(i, 3.1) * 0.5), width: 9, height: 9, borderRadius: '50%', background: '#FFF6CC', willChange: 'transform, opacity', animation: `parade-star ${2.4 + (i % 3) * 0.7}s ease-in-out ${-i * 0.9}s infinite` }} />
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', top: 0, left: `${(i * 37 + 9) % 100}%`, width: 14, height: 10, borderRadius: '60% 0 60% 0', background: i % 2 ? PINK : PINK_L, opacity: 0.85, willChange: 'transform', animation: `parade-petal ${12 + (i % 4) * 2.5}s linear ${-i * 2.9}s infinite` }} />
      ))}
    </div>
  )
}

/** Fills the parade's box, behind everything. */
export function ParadeScene({ geo }: { geo: SquareGeo }) {
  const { W, ground, short } = geo
  const lay = layout(geo)
  const { s, bh, lw } = lay
  const moon = clamp(bh * 0.4, 46, 92)
  const lamp = Math.max(30, 76 * s)
  const pot = Math.max(44, 112 * s)
  const pots = [-1, 1, -1, 1].map((side, i) => ({ side, x: W / 2 + side * (i < 2 ? 196 : 432) * s }))
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, overflow: 'hidden' }}>
      <Drawing geo={geo} />
      <Poke name="moon" sound={psfx.twinkle} move={TWINKLE} style={short ? { left: 290, top: 6, width: moon, height: moon } : { right: '7%', top: 'calc(var(--top-clear, 96px) * 0.2 + 8px)', width: moon, height: moon }}>
        <Moon />
      </Poke>
      {lay.lanterns.map((l) => (
        <Poke key={`${l.side}${l.k}`} name="lantern" sound={psfx.lantern} move={SWING} style={{ left: l.x - lw / 2, top: l.y - 2, width: lw, height: lw * 1.4, transformOrigin: '50% 0%' }}>
          <div style={{ position: 'absolute', inset: 0, transformOrigin: '50% 0%', willChange: 'transform', animation: `parade-sway ${3 + l.k * 0.5}s ease-in-out ${-l.k * 0.8 - (l.side > 0 ? 1.3 : 0)}s infinite` }}>
            <PaperLantern />
          </div>
        </Poke>
      ))}
      {pots.map((p, i) => (
        <Poke key={`p${i}`} name="blossom" sound={psfx.blossom} move={SHAKE} style={{ left: p.x - pot * 0.46, top: ground + lay.kerb * 0.7 - pot, width: pot * 0.92, height: pot, transformOrigin: '50% 100%' }}>
          <BlossomPot flip={p.side > 0} />
        </Poke>
      ))}
      {[-1, 1].map((side) => (
        <Poke key={`l${side}`} name="lamp" sound={psfx.lamp} move={BLINK} style={{ left: W / 2 + side * 122 * s - lamp * 0.375, top: ground + lay.kerb * 0.8 - lamp, width: lamp * 0.75, height: lamp, transformOrigin: '50% 100%' }}>
          <StoneLamp />
        </Poke>
      ))}
      <Air sky={Math.max(60, ground - bh)} />
    </div>
  )
}

// The Dumpling House's dining room, drawn by hand in code (look.tsx): no generated pictures.
//
// One camera: she stands in the room facing the back wall, a little above the tables. The wall is straight-on: a wide
// window on Pudong at dusk in a red and gold lattice frame, red columns, a moon gate through to the kitchen, lanterns
// on the beam. The floor is a band of boards with a long carpet, and each table has its shadow on it. The tables, the
// stools and the customers are the play layer's (Dining.tsx); this is laid out from the same seats (`tableSpots`).
import { motion } from 'motion/react'
import { memo, useRef, useState, type ReactNode } from 'react'
import { useElementSize } from '../../../../../../sdk'
import { TapPad } from '../../../../../kit/Poke'
import { dsfx } from '../sfx'
import { BAMBOO, DARKWOOD, FILL, GLOW, GLOW_IN, GOLD, LEAF, PaperLantern, PINK, RED, SceneSvg, WOOD, sceneBox, type Box, type Tone } from './look'
import { PudongView } from './Skyline'

export type Seat = 'left' | 'center' | 'right'

/** Where each table stands: its middle (a share of the width), how far its foot is from the bottom (vh), and its
 *  width (the smaller of `vw` and `vh`). Wide: three in a row. Upright: one in front, two behind. */
export function tableSpots(wide: boolean): Record<Seat, { x: number; bottom: number; vw: number; vh: number; z: number }> {
  if (wide) return { left: { x: 0.18, bottom: 3, vw: 29, vh: 48, z: 2 }, center: { x: 0.5, bottom: 3, vw: 29, vh: 48, z: 2 }, right: { x: 0.82, bottom: 3, vw: 29, vh: 48, z: 2 } }
  return { left: { x: 0.26, bottom: 31, vw: 42, vh: 27, z: 1 }, right: { x: 0.74, bottom: 31, vw: 42, vh: 27, z: 1 }, center: { x: 0.5, bottom: 1, vw: 68, vh: 42, z: 3 } }
}

/** Where the room's things are, in scene units. */
export function diningLayout(b: Box) {
  const floorY = b.H * (b.wide ? 0.63 : 0.5)
  const top = (b.H / b.px < 500 ? 24 : 104) * b.px
  const beam = Math.max(50, Math.min(74, top * 0.48))
  // The moon gate to the kitchen is on the left of a wide room.
  const gate = b.wide ? { cx: b.W * 0.115, r: Math.min(b.W * 0.1, (floorY - beam) * 0.36) } : null
  const x0 = gate ? gate.cx + gate.r + Math.max(70, b.W * 0.05) : b.W * 0.08
  const x1 = b.W * (b.wide ? 0.945 : 0.92)
  const y0 = b.wide ? beam + Math.min(90, (floorY - beam) * 0.12) : Math.max(top * 0.7, beam) + 90
  const y1 = floorY - (b.wide ? 104 : 124)
  // Lanterns hang at the ends of the beam, clear of the prompt and the carry tray.
  const lanterns = b.wide
    ? [
        { x: b.W * 0.036, drop: 84 },
        { x: b.W * 0.964, drop: 84 },
      ]
    : [
        { x: b.W * 0.1, drop: 60 },
        { x: b.W * 0.9, drop: 60 },
      ]
  return { floorY, top, beam, gate, win: { x0, x1, y0, y1 }, lanterns }
}

const WALL: Tone = ['#B9A5F0', '#9F89E2', '#D5C8FA']
const FLOOR: Tone = ['#DC9F6C', '#C4844F', '#EDBC8E']
const CARPET: Tone = ['#F0688E', '#D44E77', '#FF9DB8']
const CHINA_BLUE = '#6FA0F0'

/** A leafy plant in a blue and white pot, standing on (0,0). About 260 wide and 420 tall. */
function Palm() {
  const leaves: [number, number, number][] = [
    [-66, -1, 250],
    [-38, 1, 300],
    [-12, -1, 340],
    [16, 1, 320],
    [44, -1, 280],
    [70, 1, 230],
  ]
  return (
    <g>
      {leaves.map(([a, , len], i) => (
        <g key={i} transform={`translate(0 -112) rotate(${a})`}>
          <path d={`M0 0 C-34 ${-len * 0.3} -30 ${-len * 0.78} 0 ${-len} C30 ${-len * 0.78} 34 ${-len * 0.3} 0 0Z`} fill={i % 2 ? LEAF[0] : LEAF[1]} />
          <path d={`M0 0 C-34 ${-len * 0.3} -30 ${-len * 0.78} 0 ${-len} C-10 ${-len * 0.7} -8 ${-len * 0.3} 0 0Z`} fill={LEAF[2]} opacity={0.55} />
          <path d={`M0 -6 V${-len * 0.92}`} stroke={LEAF[1]} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
        </g>
      ))}
      <path d="M-62 -116 H62 L48 0 H-48Z" fill="#FFFFFF" />
      <path d="M20 -116 H62 L48 0 H16Z" fill="#DDE6FA" />
      <path d="M-58 -84 Q-30 -60 0 -84 Q30 -108 56 -84" stroke={CHINA_BLUE} strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M-52 -44 Q-26 -20 0 -44 Q26 -68 50 -44" stroke={CHINA_BLUE} strokeWidth={7} fill="none" strokeLinecap="round" />
      <rect x={-68} y={-126} width={136} height={18} rx={9} fill={CHINA_BLUE} />
      <rect x={-50} y={-6} width={100} height={10} rx={5} fill="#C9D6F4" />
    </g>
  )
}

/** A red column from y0 to y1 around x, with gold at its head and foot. */
function Column({ x, y0, y1, w = 44 }: { x: number; y0: number; y1: number; w?: number }) {
  return (
    <g>
      <rect x={x - w / 2} y={y0} width={w} height={y1 - y0} fill={RED[0]} />
      <rect x={x + w * 0.16} y={y0} width={w * 0.34} height={y1 - y0} fill={RED[1]} />
      <rect x={x - w * 0.36} y={y0} width={w * 0.14} height={y1 - y0} fill={RED[2]} />
      <rect x={x - w * 0.72} y={y0} width={w * 1.44} height={22} rx={6} fill={GOLD[0]} />
      <rect x={x - w * 0.72} y={y0 + 14} width={w * 1.44} height={8} rx={4} fill={GOLD[1]} />
      <rect x={x - w * 0.8} y={y1 - 30} width={w * 1.6} height={30} rx={7} fill={GOLD[0]} />
      <rect x={x - w * 0.8} y={y1 - 30} width={w * 1.6} height={8} rx={4} fill={GOLD[2]} />
      <rect x={x - w * 0.8} y={y1 - 9} width={w * 1.6} height={9} rx={4} fill={GOLD[1]} />
    </g>
  )
}

/** The window's lattice frame, drawn over the view: gold outside, red posts, a band of lattice along the top. */
function WindowFrame({ x0, x1, y0, y1 }: { x0: number; x1: number; y0: number; y1: number }) {
  const w = x1 - x0
  const h = y1 - y0
  const band = Math.min(64, h * 0.16)
  const cell = band - 14
  const n = Math.max(4, Math.round(w / cell))
  const cw = w / n
  // Three panes, the middle one wider.
  const posts = [x0 + w * 0.3, x0 + w * 0.7]
  return (
    <g>
      {/* the lattice band: crosses in squares */}
      <rect x={x0} y={y0} width={w} height={band} fill={RED[1]} />
      {Array.from({ length: n }, (_, i) => {
        const cx = x0 + (i + 0.5) * cw
        const cy = y0 + band / 2
        const r = Math.min(cw, band) * 0.34
        return (
          <g key={i}>
            <rect x={cx - cw / 2 + 4} y={y0 + 5} width={cw - 8} height={band - 10} rx={4} fill="none" stroke={GOLD[0]} strokeWidth={4} />
            <path d={`M${cx - r} ${cy} L${cx} ${cy - r} L${cx + r} ${cy} L${cx} ${cy + r}Z`} fill={GOLD[0]} />
            <circle cx={cx} cy={cy} r={r * 0.34} fill={RED[0]} />
          </g>
        )
      })}
      <rect x={x0} y={y0 + band - 3} width={w} height={8} fill={GOLD[1]} />
      {/* the two posts, and the rounded corners of each pane */}
      {posts.map((x) => (
        <g key={x}>
          <rect x={x - 11} y={y0 + band} width={22} height={h - band} fill={RED[0]} />
          <rect x={x + 3} y={y0 + band} width={8} height={h - band} fill={RED[1]} />
          <rect x={x - 11} y={y0 + band} width={5} height={h - band} fill={RED[2]} />
        </g>
      ))}
      {[x0, posts[0], posts[1], x1].map((x, i) => (
        <g key={i}>
          {i < 3 && <path d={`M${x + (i ? 11 : 0)} ${y0 + band + 70} Q${x + (i ? 11 : 0)} ${y0 + band} ${x + (i ? 11 : 0) + 70} ${y0 + band} H${x + (i ? 11 : 0)}Z`} fill={GOLD[0]} />}
          {i > 0 && <path d={`M${x - (i < 3 ? 11 : 0)} ${y0 + band + 70} Q${x - (i < 3 ? 11 : 0)} ${y0 + band} ${x - (i < 3 ? 11 : 0) - 70} ${y0 + band} H${x - (i < 3 ? 11 : 0)}Z`} fill={GOLD[0]} />}
        </g>
      ))}
      {/* glass shine on each pane */}
      {[x0 + w * 0.06, x0 + w * 0.36, x0 + w * 0.76].map((x) => (
        <path key={x} d={`M${x} ${y0 + band + h * 0.36} l${h * 0.26} ${-h * 0.26} M${x + 26} ${y0 + band + h * 0.52} l${h * 0.4} ${-h * 0.4}`} stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.16} />
      ))}
      {/* the gold frame and the sill */}
      <rect x={x0 - 10} y={y0 - 10} width={w + 20} height={h + 20} rx={10} fill="none" stroke={GOLD[0]} strokeWidth={20} />
      <rect x={x0 - 20} y={y0 - 20} width={w + 40} height={8} rx={4} fill={GOLD[2]} />
      <path d={`M${x1 + 10} ${y0 - 12} V${y1 + 10}`} stroke={GOLD[1]} strokeWidth={8} />
      <rect x={x0 - 34} y={y1 + 16} width={w + 68} height={22} rx={8} fill={GOLD[0]} />
      <rect x={x0 - 34} y={y1 + 16} width={w + 68} height={7} rx={3.5} fill={GOLD[2]} />
      <rect x={x0 - 34} y={y1 + 30} width={w + 68} height={8} rx={4} fill={GOLD[1]} />
    </g>
  )
}

/** The moon gate: a round doorway with the kitchen glowing behind it. Its middle is (0,0); the floor cuts it at `cut`. */
function MoonGate({ r, cut }: { r: number; cut: number }) {
  const k = r / 100
  return (
    <g transform={`scale(${k})`}>
      <defs>
        <clipPath id="dumpling-dining-gate">
          <circle r={86} />
        </clipPath>
      </defs>
      <circle r={104} fill={GOLD[1]} />
      <circle r={100} fill={GOLD[0]} />
      <path d="M-100 0 A100 100 0 0 1 0 -100 A120 120 0 0 0 -100 0Z" fill={GOLD[2]} />
      <circle r={90} fill={DARKWOOD[0]} />
      <g clipPath="url(#dumpling-dining-gate)">
        {/* the kitchen beyond: pink tiles, a shelf of steamers, a hanging ladle, warm light on its floor */}
        <rect x={-100} y={-100} width={200} height={200} fill="#FFE0E8" />
        {[-70, -34, 2, 38, 74].map((x) => (
          <rect key={x} x={x} y={-100} width={18} height={200} fill="#FFD0DC" />
        ))}
        <rect x={-100} y={-30} width={200} height={10} fill={WOOD[0]} />
        <rect x={-100} y={-22} width={200} height={4} fill={WOOD[1]} />
        {[-44, 22].map((x) => (
          <g key={x}>
            <rect x={x - 26} y={-62} width={52} height={32} rx={5} fill={BAMBOO[0]} />
            <rect x={x - 26} y={-48} width={52} height={4} fill={BAMBOO[1]} />
            <path d={`M${x - 28} -62 Q${x} -78 ${x + 28} -62Z`} fill={BAMBOO[2]} />
          </g>
        ))}
        <path d="M62 -100 V-56" stroke="#C9C6E0" strokeWidth={5} />
        <path d="M50 -58 H74 C74 -44 68 -38 62 -38 C56 -38 50 -44 50 -58Z" fill="#C9C6E0" />
        <rect x={-100} y={36} width={200} height={70} fill="#F8DDB0" />
        <rect x={-100} y={36} width={200} height={8} fill="#FDEBCB" />
        <ellipse cx={0} cy={70} rx={70} ry={20} fill={GLOW_IN} opacity={0.6} />
        <rect x={-100} y={-100} width={200} height={200} fill={GLOW} opacity={0.14} />
      </g>
      <circle r={88} fill="none" stroke={DARKWOOD[1]} strokeWidth={5} />
      {/* the step at its foot */}
      <rect x={-78} y={cut / k - 12} width={156} height={14} rx={5} fill={GOLD[0]} />
    </g>
  )
}

/** The still room: wall, window, columns, gate, floor, carpet, plants, and a soft shadow under each table. */
const DiningStill = memo(function DiningStill({ b, tables }: { b: Box; tables: boolean }) {
  const L = diningLayout(b)
  const { floorY, beam, win, gate } = L
  const w = win.x1 - win.x0
  const h = win.y1 - win.y0
  const band = Math.min(64, h * 0.16)
  const water = 0.84
  const scale = Math.min(((h - band) * water) / 548, w / 640)
  // The four towers stand where she can see them: between two tables (wide), over the middle one (upright).
  const towersX = (b.wide ? b.W * 0.668 : b.W * 0.5) - win.x0
  const spots = tableSpots(b.wide)
  const floorH = b.H - floorY
  const planks = b.wide ? [0.2, 0.46, 0.76] : [0.12, 0.28, 0.48, 0.72]
  const carpetY0 = floorY + floorH * (b.wide ? 0.3 : 0.16)
  const panels = Math.max(3, Math.round(b.W / 300))
  return (
    <SceneSvg b={b}>
      <defs>
        <clipPath id="dumpling-dining-window">
          <rect x={win.x0} y={win.y0} width={w} height={h} />
        </clipPath>
      </defs>
      {/* the wall: lilac, darker toward the beam, with soft panel lines */}
      <rect x={0} y={0} width={b.W} height={floorY + 2} fill={WALL[0]} />
      <rect x={0} y={beam} width={b.W} height={Math.max(40, (win.y0 - beam) * 0.7)} fill={WALL[1]} opacity={0.7} />
      {Array.from({ length: Math.ceil(b.W / 150) }, (_, i) => (
        <rect key={i} x={i * 150 + 40} y={beam} width={6} height={floorY - beam} fill={WALL[2]} opacity={0.35} />
      ))}
      {/* the panelling under the window */}
      <rect x={0} y={floorY - 92} width={b.W} height={92} fill={WALL[1]} />
      <rect x={0} y={floorY - 92} width={b.W} height={8} fill={WALL[2]} />
      {Array.from({ length: panels }, (_, i) => {
        const pw = b.W / panels
        return <rect key={i} x={i * pw + 24} y={floorY - 70} width={pw - 48} height={48} rx={10} fill="none" stroke={GOLD[0]} strokeWidth={5} opacity={0.9} />
      })}
      <rect x={0} y={floorY - 14} width={b.W} height={16} fill={DARKWOOD[0]} />
      <rect x={0} y={floorY - 14} width={b.W} height={5} fill={DARKWOOD[2]} />
      {/* the window on Pudong */}
      <g clipPath="url(#dumpling-dining-window)">
        <g transform={`translate(${win.x0} ${win.y0 + band})`}>
          <PudongView W={w} H={h - band} water={water} scale={scale} cx={towersX} />
        </g>
      </g>
      <WindowFrame {...win} />
      <Column x={win.x0 - 44} y0={beam} y1={floorY - 12} />
      <Column x={win.x1 + 44} y0={beam} y1={floorY - 12} />
      {/* the moon gate to the kitchen */}
      {gate && (
        <g transform={`translate(${gate.cx} ${floorY - gate.r * 0.82})`}>
          <MoonGate r={gate.r} cut={gate.r * 0.82} />
        </g>
      )}
      {/* the beam: dark red, with a gold line and studs */}
      <rect x={0} y={-10} width={b.W} height={beam + 10} fill={RED[1]} />
      <rect x={0} y={beam - 12} width={b.W} height={12} fill={GOLD[0]} />
      <rect x={0} y={beam - 4} width={b.W} height={4} fill={GOLD[1]} />
      {Array.from({ length: Math.ceil(b.W / 90) }, (_, i) => (
        <circle key={i} cx={i * 90 + 45} cy={beam * 0.42} r={7} fill={GOLD[0]} />
      ))}
      {/* the floor: boards that get wider toward us, and the long carpet */}
      <rect x={0} y={floorY} width={b.W} height={floorH} fill={FLOOR[0]} />
      <rect x={0} y={floorY} width={b.W} height={floorH * 0.05} fill={FLOOR[1]} opacity={0.8} />
      {planks.map((f, r) => (
        <g key={r}>
          <rect x={0} y={floorY + floorH * f} width={b.W} height={5} fill={FLOOR[1]} />
          {Array.from({ length: Math.ceil(b.W / (240 + r * 60)) + 1 }, (_, i) => (
            <rect key={i} x={i * (240 + r * 60) - (r % 2 ? 110 : 20)} y={floorY + floorH * (r ? planks[r - 1] : 0)} width={5} height={floorH * (f - (r ? planks[r - 1] : 0))} fill={FLOOR[1]} opacity={0.7} />
          ))}
          <rect x={0} y={floorY + floorH * f + 5} width={b.W} height={4} fill={FLOOR[2]} opacity={0.6} />
        </g>
      ))}
      <rect x={-20} y={carpetY0} width={b.W + 40} height={b.H - carpetY0 + 20} fill={CARPET[0]} />
      <rect x={-20} y={carpetY0} width={b.W + 40} height={16} fill={GOLD[0]} />
      <rect x={-20} y={carpetY0 + 16} width={b.W + 40} height={8} fill={CARPET[1]} />
      {Array.from({ length: Math.ceil((b.H - carpetY0) / 150) + 1 }, (_, r) =>
        Array.from({ length: Math.ceil(b.W / 180) + 2 }, (_, i) => {
          const x = i * 180 - (r % 2 ? 90 : 0)
          const y = carpetY0 + 74 + r * 150
          return (
            <g key={`${r}-${i}`}>
              <path d={`M${x - 36} ${y} L${x} ${y - 28} L${x + 36} ${y} L${x} ${y + 28}Z`} fill={CARPET[2]} opacity={0.42} />
              <path d={`M${x - 14} ${y} L${x} ${y - 11} L${x + 14} ${y} L${x} ${y + 11}Z`} fill={CARPET[1]} opacity={0.7} />
            </g>
          )
        }),
      )}
      {/* plants at the ends of the room */}
      <g transform={`translate(${b.wide ? b.W * 0.012 : b.W * 0.03} ${floorY + (b.wide ? 46 : 30)}) scale(${b.wide ? 0.8 : 0.72})`}>
        <Palm />
      </g>
      <g transform={`translate(${b.wide ? b.W * 0.992 : b.W * 0.97} ${floorY + (b.wide ? 46 : 30)}) scale(${b.wide ? -0.8 : -0.72} ${b.wide ? 0.8 : 0.72})`}>
        <Palm />
      </g>
      {/* each table's shadow on the floor */}
      {tables &&
        (Object.keys(spots) as Seat[]).map((s) => {
        const t = spots[s]
        const tw = Math.min((t.vw * b.W) / 100, (t.vh * b.H) / 100)
        return <ellipse key={s} cx={t.x * b.W} cy={b.H * (1 - t.bottom / 100) - tw * 0.06} rx={tw * 0.56} ry={tw * 0.1} fill="#8A3F5A" opacity={0.28} />
      })}
    </SceneSvg>
  )
})

/** A lantern on the beam: it sways, and swings wide when she taps it. */
function BeamLantern({ left, top, size, drop, delay, onTap }: { left: number; top: number; size: number; drop: number; delay: number; onTap: () => void }) {
  const [kick, setKick] = useState(0)
  const hgt = (size * (170 + drop)) / 200
  return (
    <motion.div animate={{ rotate: [-3, 3, -3] }} transition={{ duration: 3.6, delay, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'absolute', left, top, width: size, height: hgt, transformOrigin: '50% 0%', willChange: 'transform' }}>
      <motion.button
        key={kick}
        aria-label="lantern"
        initial={false}
        animate={kick ? { rotate: [0, 20, -15, 10, -6, 3, 0] } : { rotate: 0 }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
        onClick={() => {
          setKick((k) => k + 1)
          onTap()
        }}
        style={{ position: 'absolute', inset: 0, background: 'none', border: 'none', padding: 0, transformOrigin: '50% 0%', cursor: 'pointer' }}
      >
        <TapPad />
        <svg viewBox={`-100 -4 200 ${170 + drop}`} style={FILL}>
          <PaperLantern drop={drop} />
        </svg>
      </motion.button>
    </motion.div>
  )
}

/**
 * The dining room, filling its parent. `empty` is the room with no tables in it (the pause between services).
 * `children` are drawn over the room and under the play layer.
 */
export function DiningScene({ empty, children }: { empty?: boolean; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const { width, height } = useElementSize(ref)
  const b = sceneBox(width, height)
  const L = b && diningLayout(b)
  const u = b ? 1 / b.px : 1
  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: WALL[0] }}>
      {b && L && (
        <>
          <DiningStill b={b} tables={!empty} />
          {/* a ferry crosses the window */}
          <div aria-hidden style={{ position: 'absolute', left: L.win.x0 * u, top: L.win.y0 * u, width: (L.win.x1 - L.win.x0) * u, height: (L.win.y1 - L.win.y0) * u, overflow: 'hidden', pointerEvents: 'none' }}>
            <motion.div initial={{ x: -160 * u }} animate={{ x: (L.win.x1 - L.win.x0 + 160) * u }} transition={{ duration: 34, repeat: Infinity, ease: 'linear', repeatDelay: 4 }} style={{ position: 'absolute', left: 0, bottom: `${(1 - 0.8) * 62}%`, width: 130 * u, height: 60 * u, willChange: 'transform' }}>
              <svg viewBox="0 0 260 120" style={FILL}>
                <path d="M6 78 H250 L226 112 H30Z" fill={PINK[0]} />
                <rect x={36} y={44} width={170} height={36} rx={8} fill="#FFF7F0" />
                <rect x={66} y={18} width={96} height={30} rx={8} fill="#FFF7F0" />
                {[48, 80, 112, 144].map((x) => (
                  <rect key={x} x={x} y={54} width={20} height={16} rx={4} fill={GLOW} />
                ))}
              </svg>
            </motion.div>
          </div>
          {L.lanterns.map((l, i) => {
            const s = (b.wide ? 0.92 : 0.96) * 200
            return <BeamLantern key={i} left={(l.x - s / 2) * u} top={(L.beam - 6) * u} size={s * u} drop={l.drop} delay={-i * 1.1} onTap={() => dsfx.lantern(3 + i * 2)} />
          })}
        </>
      )}
      {children}
    </div>
  )
}

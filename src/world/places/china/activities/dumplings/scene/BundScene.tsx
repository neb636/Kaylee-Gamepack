// The Bund at dusk, where she lands in Shanghai (China's opening story, ../../../Place.tsx, and the Dumpling House's
// arrival share this one drawing): we stand on the riverside promenade and look across the Huangpu at
// Pudong's towers with the sun going down behind them. Drawn by hand in code (look.tsx), for the screen it is on.
//
// One camera: eye level on the promenade. Far to near: the sky, the towers, the river with its boats, the stone
// balustrade with its old lamps and a string of lanterns, then the paving the friends stand on, with a blossom branch
// and two flower bushes framing it. The boats, clouds, lanterns and petals move; the rest is one still drawing.
import { motion } from 'motion/react'
import { memo, useRef } from 'react'
import { useElementSize } from '../../../../../../sdk'
import { BLOSSOM, CLOUD, DARKWOOD, FILL, GLOW, GLOW_IN, LEAF, PaperLantern, RED, STONE, SceneSvg, rand, sceneBox, type Box } from './look'
import { Cloud, PudongView } from './Skyline'

/** Where the Bund's layers are, in scene units. */
export function bundLayout(b: Box) {
  const yW = b.H * (b.wide ? 0.5 : 0.41)
  const yG = b.H * (b.wide ? 0.745 : 0.75)
  const top = b.wide ? 120 : 250
  const scale = Math.max(0.5, Math.min(b.W / (b.wide ? 1280 : 1060), (yW - top) / 560))
  const rail = b.wide ? 118 : 150
  // The two old lamps, and the lantern string that hangs between them.
  const lampX = [b.W * (b.wide ? 0.2 : 0.14), b.W * (b.wide ? 0.8 : 0.86)]
  const lampTop = yG - rail - (b.wide ? 330 : 640)
  return { yW, yG, scale, rail, lampX, lampTop }
}

const PAVE = ['#F7CBA2', '#E9B187', '#FDE0C0'] as const
const IRON = ['#4B5C96', '#39477A', '#7D8EC6'] as const

/** One old Bund lamp: an iron post on the balustrade with a glowing glass head. Its foot is (0,0). */
function Lamp({ h }: { h: number }) {
  return (
    <g>
      <rect x={-7} y={-h + 70} width={14} height={h - 70} rx={5} fill={IRON[0]} />
      <rect x={1} y={-h + 70} width={6} height={h - 70} fill={IRON[1]} />
      <rect x={-17} y={-26} width={34} height={26} rx={6} fill={IRON[0]} />
      <rect x={-13} y={-h + 150} width={26} height={12} rx={5} fill={IRON[2]} />
      <path d={`M-40 ${-h + 78} Q0 ${-h + 50} 40 ${-h + 78}`} stroke={IRON[0]} strokeWidth={9} strokeLinecap="round" fill="none" />
      <circle cx={0} cy={-h + 34} r={62} fill={GLOW_IN} opacity={0.16} />
      <circle cx={0} cy={-h + 34} r={46} fill={GLOW_IN} opacity={0.16} />
      <path d={`M-24 ${-h + 70} L-30 ${-h + 14} Q0 ${-h - 12} 30 ${-h + 14} L24 ${-h + 70}Z`} fill={GLOW_IN} />
      <path d={`M2 ${-h + 70} L4 ${-h + 2} Q20 ${-h + 4} 30 ${-h + 14} L24 ${-h + 70}Z`} fill={GLOW} />
      <path d={`M-34 ${-h + 14} Q0 ${-h - 26} 34 ${-h + 14} Q0 ${-h + 2} -34 ${-h + 14}Z`} fill={IRON[0]} />
      <circle cx={0} cy={-h - 12} r={7} fill={IRON[2]} />
      <rect x={-28} y={-h + 66} width={56} height={10} rx={5} fill={IRON[1]} />
    </g>
  )
}

/** A round flower bush around (0,0) = the middle of its foot. */
function Bush({ r, seed }: { r: number; seed: number }) {
  const blobs: [number, number, number][] = [
    [-0.62, -0.42, 0.52],
    [0.6, -0.4, 0.5],
    [0, -0.66, 0.7],
    [-0.3, -0.24, 0.5],
    [0.34, -0.22, 0.48],
  ]
  return (
    <g>
      {blobs.map(([x, y, s], i) => (
        <circle key={i} cx={x * r} cy={y * r} r={s * r} fill={i < 2 ? LEAF[1] : LEAF[0]} />
      ))}
      <path d={`M${-r * 0.5} ${-r * 0.95} Q${-r * 0.1} ${-r * 1.32} ${r * 0.34} ${-r * 1.14}`} stroke={LEAF[2]} strokeWidth={r * 0.1} strokeLinecap="round" fill="none" />
      {Array.from({ length: 9 }, (_, i) => {
        const a = rand(i, seed) * Math.PI
        const d = 0.25 + rand(i, seed + 2) * 0.62
        const x = Math.cos(a) * d * r * 1.05
        const y = -Math.sin(a) * d * r * 1.05 - r * 0.18
        const s = r * (0.1 + rand(i, seed + 4) * 0.05)
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={s} fill={i % 3 ? BLOSSOM[0] : BLOSSOM[2]} />
            <circle cx={x} cy={y} r={s * 0.36} fill="#FFE27A" />
          </g>
        )
      })}
    </g>
  )
}

/** A five-petal blossom around (0,0). */
function Flower({ r, pale }: { r: number; pale?: boolean }) {
  return (
    <g>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={0} cy={-r * 0.56} rx={r * 0.42} ry={r * 0.58} fill={pale ? BLOSSOM[2] : BLOSSOM[0]} transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.26} fill="#FFE27A" />
    </g>
  )
}

/** The blossom branch that reaches in from the top left corner. Drawn in a 600 x 520 box. */
function Branch() {
  const flowers: [number, number, number, boolean][] = [
    [60, 96, 34, false],
    [128, 60, 30, true],
    [188, 112, 36, false],
    [250, 70, 28, false],
    [300, 136, 32, true],
    [362, 104, 30, false],
    [420, 160, 26, false],
    [96, 176, 30, true],
    [168, 206, 34, false],
    [236, 196, 26, true],
    [40, 258, 32, false],
    [112, 292, 28, false],
    [300, 220, 24, false],
    [470, 122, 22, true],
    [20, 150, 26, false],
    [200, 30, 24, false],
    [56, 356, 24, true],
  ]
  return (
    <g>
      <path d="M-30 300 C40 250 90 200 150 150 C220 96 320 110 430 140" stroke={DARKWOOD[0]} strokeWidth={26} strokeLinecap="round" fill="none" />
      <path d="M-30 300 C40 250 90 200 150 150 C220 96 320 110 430 140" stroke={DARKWOOD[2]} strokeWidth={7} strokeLinecap="round" fill="none" transform="translate(-4 -7)" />
      <path d="M150 150 C150 110 170 70 210 40 M96 196 C100 240 80 300 50 350 M300 116 C330 150 330 190 300 222 M250 104 C270 80 300 70 340 80" stroke={DARKWOOD[0]} strokeWidth={13} strokeLinecap="round" fill="none" />
      {/* soft clusters behind the flowers */}
      {flowers.map(([x, y, r], i) => (i % 2 ? null : <circle key={i} cx={x + 8} cy={y + 6} r={r * 1.25} fill={BLOSSOM[1]} opacity={0.55} />))}
      {flowers.map(([x, y, r, pale], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${(i * 37) % 72})`}>
          <Flower r={r} pale={pale} />
        </g>
      ))}
    </g>
  )
}

/** The still part of the Bund: one drawing for this screen. */
const BundStill = memo(function BundStill({ b }: { b: Box }) {
  const L = bundLayout(b)
  const { yW, yG, scale, rail } = L
  const posts = Math.max(3, Math.round(b.W / 300))
  const step = b.W / posts
  const rows = [0.16, 0.38, 0.66]
  const groundH = b.H - yG
  return (
    <SceneSvg b={b}>
      {/* sky, sun, towers and the river run down to the promenade */}
      <PudongView W={b.W} H={yG} water={yW / yG} scale={scale} clouds={false} />
      {/* a few early stars in the top of the sky */}
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={rand(i, 41) * b.W} cy={rand(i, 43) * yW * 0.3 + 14} r={2.2 + rand(i, 47) * 2.4} fill="#FFF6D2" opacity={0.55 + rand(i, 49) * 0.4} />
      ))}
      {/* the promenade's paving: rows that get taller toward us */}
      <rect x={0} y={yG} width={b.W} height={groundH} fill={PAVE[0]} />
      <rect x={0} y={yG} width={b.W} height={groundH * 0.07} fill={PAVE[2]} />
      {rows.map((f, r) => (
        <g key={r}>
          <rect x={0} y={yG + groundH * f} width={b.W} height={5} fill={PAVE[1]} />
          {Array.from({ length: Math.ceil(b.W / (150 + r * 70)) + 1 }, (_, i) => (
            <rect key={i} x={i * (150 + r * 70) - (r % 2 ? 60 : 0)} y={yG + groundH * (r ? rows[r - 1] : 0.07)} width={5} height={groundH * (f - (r ? rows[r - 1] : 0.07))} fill={PAVE[1]} opacity={0.75} />
          ))}
        </g>
      ))}
      {Array.from({ length: Math.ceil(b.W / 360) + 1 }, (_, i) => (
        <rect key={i} x={i * 360 - 120} y={yG + groundH * 0.66} width={5} height={groundH * 0.34} fill={PAVE[1]} opacity={0.75} />
      ))}
      {/* the balustrade's shadow on the paving */}
      <rect x={0} y={yG} width={b.W} height={16} fill={PAVE[1]} opacity={0.8} />
      {/* the stone balustrade: a top rail, a foot, and pierced panels between the posts */}
      <rect x={0} y={yG - rail * 0.74} width={b.W} height={rail * 0.74} fill={STONE[1]} opacity={0.001} />
      {Array.from({ length: posts }, (_, i) => {
        const x0 = i * step
        const n = Math.max(3, Math.round(step / 64))
        const gw = (step - 70) / n
        return (
          <g key={i}>
            {Array.from({ length: n }, (_, k) => {
              const x = x0 + 35 + k * gw + gw / 2
              return (
                <g key={k}>
                  <path d={`M${x - 11} ${yG - 10} C${x - 22} ${yG - rail * 0.32} ${x - 22} ${yG - rail * 0.42} ${x - 9} ${yG - rail * 0.68} H${x + 9} C${x + 22} ${yG - rail * 0.42} ${x + 22} ${yG - rail * 0.32} ${x + 11} ${yG - 10}Z`} fill={STONE[0]} />
                  <path d={`M${x + 2} ${yG - 10} C${x + 14} ${yG - rail * 0.32} ${x + 14} ${yG - rail * 0.42} ${x + 3} ${yG - rail * 0.68} H${x + 9} C${x + 22} ${yG - rail * 0.42} ${x + 22} ${yG - rail * 0.32} ${x + 11} ${yG - 10}Z`} fill={STONE[1]} />
                </g>
              )
            })}
          </g>
        )
      })}
      <rect x={0} y={yG - rail * 0.8} width={b.W} height={rail * 0.2} rx={4} fill={STONE[0]} />
      <rect x={0} y={yG - rail * 0.8} width={b.W} height={rail * 0.07} fill={STONE[2]} />
      <rect x={0} y={yG - rail * 0.64} width={b.W} height={rail * 0.05} fill={STONE[1]} />
      <rect x={0} y={yG - rail * 0.14} width={b.W} height={rail * 0.14 + 2} fill={STONE[0]} />
      <rect x={0} y={yG - rail * 0.14} width={b.W} height={rail * 0.045} fill={STONE[2]} />
      {Array.from({ length: posts + 1 }, (_, i) => {
        const x = i * step
        return (
          <g key={i}>
            <rect x={x - 30} y={yG - rail} width={60} height={rail + 4} rx={7} fill={STONE[0]} />
            <rect x={x + 12} y={yG - rail} width={18} height={rail + 4} fill={STONE[1]} />
            <rect x={x - 38} y={yG - rail - 12} width={76} height={22} rx={8} fill={STONE[2]} />
            <rect x={x - 38} y={yG - rail + 2} width={76} height={8} rx={4} fill={STONE[1]} />
            <circle cx={x} cy={yG - rail - 30} r={24} fill={STONE[0]} />
            <path d={`M${x + 6} ${yG - rail - 53} A24 24 0 0 1 ${x + 6} ${yG - rail - 7} A34 34 0 0 0 ${x + 6} ${yG - rail - 53}Z`} fill={STONE[1]} />
            <circle cx={x - 8} cy={yG - rail - 38} r={7} fill={STONE[2]} />
          </g>
        )
      })}
      {/* the two old lamps, and the string the lanterns hang from */}
      {L.lampX.map((x) => (
        <g key={x} transform={`translate(${x} ${yG - rail - 8})`}>
          <Lamp h={yG - rail - 8 - L.lampTop} />
        </g>
      ))}
      {/* flower bushes at the near corners, and the blossom branch above */}
      <g transform={`translate(${b.wide ? 60 : 40} ${b.H + 30})`}>
        <Bush r={b.wide ? 190 : 210} seed={3} />
      </g>
      <g transform={`translate(${b.W - (b.wide ? 40 : 20)} ${b.H + 50})`}>
        <Bush r={b.wide ? 170 : 190} seed={9} />
      </g>
      <g transform={`translate(0 ${b.wide ? 40 : 150}) scale(${b.wide ? 1 : 1.12})`}>
        <Branch />
      </g>
    </SceneSvg>
  )
})

/** A white river ferry with lit windows, about 260 x 120, sailing right. */
function Ferry() {
  return (
    <svg viewBox="0 0 260 120" style={FILL}>
      <path d="M6 78 H250 L226 112 H30Z" fill="#FF8FB8" />
      <path d="M6 78 H250 L244 88 H10Z" fill="#FFC4DA" />
      <rect x={36} y={44} width={170} height={36} rx={8} fill="#FFF7F0" />
      <rect x={170} y={44} width={36} height={36} rx={8} fill="#F0DCCB" />
      <rect x={66} y={18} width={96} height={30} rx={8} fill="#FFF7F0" />
      <rect x={136} y={18} width={26} height={30} rx={8} fill="#F0DCCB" />
      <rect x={100} y={0} width={18} height={22} rx={4} fill={RED[0]} />
      {[48, 80, 112, 144].map((x) => (
        <rect key={x} x={x} y={54} width={20} height={16} rx={4} fill={GLOW} />
      ))}
      {[78, 106].map((x) => (
        <rect key={x} x={x} y={26} width={18} height={13} rx={4} fill={GLOW} />
      ))}
      <rect x={24} y={104} width={208} height={8} rx={4} fill="#E86C9E" />
    </svg>
  )
}

/** An old junk with red sails, about 200 x 190, sailing left. */
function Junk() {
  return (
    <svg viewBox="0 0 200 190" style={FILL}>
      <rect x={96} y={10} width={7} height={142} fill={DARKWOOD[1]} />
      <rect x={50} y={52} width={6} height={100} fill={DARKWOOD[1]} />
      <path d="M106 16 C150 22 172 60 166 132 H106Z" fill={RED[0]} />
      <path d="M106 52 H160 M106 88 H168 M106 122 H167" stroke={RED[1]} strokeWidth={5} />
      <path d="M58 58 C28 66 16 96 22 138 H58Z" fill={RED[2]} />
      <path d="M58 86 H24 M58 114 H20" stroke={RED[1]} strokeWidth={4} />
      <path d="M8 146 H190 C184 172 164 184 140 184 H56 C34 184 16 170 8 146Z" fill={DARKWOOD[0]} />
      <path d="M8 146 H190 L186 158 H12Z" fill={DARKWOOD[2]} />
    </svg>
  )
}

function Petal({ c }: { c: string }) {
  return (
    <svg viewBox="-12 -12 24 24" style={FILL}>
      <path d="M0 -10 C8 -6 8 6 0 10 C-8 6 -8 -6 0 -10Z" fill={c} />
    </svg>
  )
}

/** The Bund, filling its parent (a full-screen box). */
export function BundScene() {
  const ref = useRef<HTMLDivElement>(null)
  const { width, height } = useElementSize(ref)
  const b = sceneBox(width, height)
  const L = b && bundLayout(b)
  const u = b ? 1 / b.px : 1 // CSS pixels per scene unit
  // The lanterns hang from a string that sags between the two lamps.
  const count = b?.wide ? 7 : 5
  const lanterns = b && L ? Array.from({ length: count }, (_, i) => (i + 0.5) / count) : []
  const sag = b && L ? (b.wide ? 70 : 90) : 0
  return (
    <div ref={ref} aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#A183DC' }}>
      {b && L && (
        <>
          <BundStill b={b} />
          {/* clouds drift across the sky */}
          {[
            { y: L.yW * 0.2, s: 1.1, t: 90, d: 0 },
            { y: L.yW * 0.42, s: 0.8, t: 120, d: -50 },
            { y: L.yW * 0.08, s: 0.62, t: 150, d: -100 },
          ].map((c, i) => (
            <motion.div key={i} initial={{ x: -260 * c.s * u }} animate={{ x: (b.W + 260 * c.s) * u }} transition={{ duration: c.t, delay: c.d, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', left: 0, top: (c.y - 60 * c.s) * u, width: 220 * c.s * u, height: 90 * c.s * u, willChange: 'transform' }}>
              <svg viewBox="-112 -80 224 84" style={FILL}>
                <Cloud t={CLOUD} />
              </svg>
            </motion.div>
          ))}
          {/* boats on the river: a ferry one way, a junk the other */}
          <motion.div initial={{ x: -300 * u }} animate={{ x: (b.W + 300) * u }} transition={{ duration: 46, delay: -14, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', left: 0, top: (L.yW + (L.yG - L.rail - L.yW) * 0.34 - 96 * L.scale * 1.2) * u, width: 260 * L.scale * 1.2 * u, height: 120 * L.scale * 1.2 * u, willChange: 'transform' }}>
            <motion.div animate={{ y: [0, -3, 0], rotate: [-0.8, 0.8, -0.8] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'absolute', inset: 0 }}>
              <Ferry />
            </motion.div>
          </motion.div>
          <motion.div initial={{ x: (b.W + 240) * u }} animate={{ x: -240 * u }} transition={{ duration: 70, delay: -30, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', left: 0, top: (L.yW + (L.yG - L.rail - L.yW) * 0.74 - 176 * L.scale * 1.25) * u, width: 200 * L.scale * 1.25 * u, height: 190 * L.scale * 1.25 * u, willChange: 'transform' }}>
            <motion.div animate={{ y: [0, -4, 0], rotate: [1.2, -1.2, 1.2] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'absolute', inset: 0 }}>
              <Junk />
            </motion.div>
          </motion.div>
          {/* the lantern string between the lamps: each lantern sways on its own */}
          <svg aria-hidden viewBox={`0 0 ${b.W} ${b.H}`} preserveAspectRatio="none" style={FILL}>
            <path d={`M${L.lampX[0]} ${L.lampTop + 60} Q${b.W / 2} ${L.lampTop + 60 + sag * 2} ${L.lampX[1]} ${L.lampTop + 60}`} stroke={DARKWOOD[1]} strokeWidth={4} fill="none" />
          </svg>
          {lanterns.map((t, i) => {
            const x = L.lampX[0] + (L.lampX[1] - L.lampX[0]) * t
            const y = L.lampTop + 60 + sag * 4 * t * (1 - t)
            const s = b.wide ? 0.62 : 0.8
            return (
              <motion.div key={i} animate={{ rotate: [-5, 5, -5] }} transition={{ duration: 3 + (i % 3) * 0.5, delay: -i * 0.7, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'absolute', left: (x - 100 * s) * u, top: (y - 4) * u, width: 200 * s * u, height: 220 * s * u, transformOrigin: '50% 0%', willChange: 'transform' }}>
                <svg viewBox="-100 -4 200 220" style={FILL}>
                  <PaperLantern drop={26} />
                </svg>
              </motion.div>
            )
          })}
          {/* petals fall from the blossom branch */}
          {Array.from({ length: b.wide ? 6 : 5 }, (_, i) => {
            const x0 = (40 + rand(i, 61) * 420) * u
            const size = (20 + rand(i, 63) * 14) * u
            return (
              <motion.div
                key={i}
                initial={{ x: x0, y: 160 * u, rotate: 0, opacity: 0 }}
                animate={{ x: [x0, x0 + 90 * u, x0 + 40 * u, x0 + 170 * u], y: [160 * u, b.H * 0.45 * u, b.H * 0.75 * u, b.H * 1.02 * u], rotate: [0, 140, 250, 400], opacity: [0, 1, 1, 0.9] }}
                transition={{ duration: 9 + rand(i, 65) * 5, delay: i * 1.9, repeat: Infinity, ease: 'linear' }}
                style={{ position: 'absolute', left: 0, top: 0, width: size, height: size, willChange: 'transform' }}
              >
                <Petal c={i % 2 ? BLOSSOM[0] : BLOSSOM[2]} />
              </motion.div>
            )
          })}
        </>
      )}
    </div>
  )
}

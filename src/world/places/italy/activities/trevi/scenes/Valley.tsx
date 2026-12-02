// The valley, seen from the side: the hill's edge on the left, Rome's on the right, and a long way down between
// them. The bridge isn't in this drawing: its bays stand up one by one under the water she leads across (Bays).
import { motion } from 'motion/react'
import { memo } from 'react'
import type { Bridge, Geo, Pt } from '../geo'
import { Frog, Sheep } from './critters'
import type { SceneProps } from './Hill'
import { Cloud, Jig, Ripple, scatter, Sun, TONE, type Poke } from './tones'

const f = (n: number) => n.toFixed(1)

function Pine({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-5} y={-70} width={10} height={72} rx={4} fill={TONE.woodShade} />
      <ellipse cx={0} cy={-84} rx={56} ry={30} fill={TONE.pine} />
      <path d="M0-114A56 30 0 0 1 56-84A56 30 0 0 1 10-55C30-70 30-100 0-114Z" fill={TONE.pineShade} />
      <ellipse cx={-22} cy={-96} rx={20} ry={8} fill="#69C19A" opacity={0.8} />
    </g>
  )
}

/** Little Rome on its cliff: pastel houses, a tower and umbrella pines. Drawn up from y. */
function Town({ x0, x1, y }: { x0: number; x1: number; y: number }) {
  const rnd = scatter(23)
  const out = []
  const walls = ['#FFE2D4', '#FDEECC', '#FFD9E6', '#FFF4E4', '#FFD3B8']
  const shades = ['#F5C7B4', '#EFD9A8', '#F4BCD0', '#F3DFC6', '#F0B596']
  for (let x = x0, i = 0; x < x1 - 30; i++) {
    const w = 56 + rnd() * 44
    const h = 70 + rnd() * 90
    const c = i % walls.length
    out.push(
      <g key={i}>
        <rect x={x} y={y - h} width={w} height={h + 4} fill={walls[c]} />
        <rect x={x + w * 0.7} y={y - h} width={w * 0.3} height={h + 4} fill={shades[c]} />
        <path d={`M${x - 6} ${y - h}L${x + w / 2} ${y - h - 24}L${x + w + 6} ${y - h}Z`} fill={TONE.terracotta} />
        <path d={`M${x + w / 2} ${y - h - 24}L${x + w + 6} ${y - h}H${x + w * 0.7}Z`} fill={TONE.terracottaShade} />
        {[0.28, 0.6].map((k) => h > 90 && <rect key={k} x={x + w * 0.22} y={y - h * (1 - k) - 6} width={w * 0.22} height={20} rx={5} fill="#9FCBE8" />)}
        <rect x={x + w * 0.22} y={y - h + 16} width={w * 0.22} height={20} rx={5} fill="#9FCBE8" />
      </g>,
    )
    x += w + 4
  }
  return <g>{out}</g>
}

const Land = memo(function Land({ geo }: { geo: Geo }) {
  const { W, H } = geo.box
  const b = geo.bridge!
  const tl = b.y0 + 26
  const tr = b.lipY + 26
  const hz = b.y0 + 150
  const rnd = scatter(11)
  const bits = Array.from({ length: Math.round(W / 26) }, () => ({ x: rnd() * W, y: b.floor + 16 + rnd() * (H - b.floor - 20), k: rnd() }))
  return (
    <g>
      <rect width={W} height={H} fill="url(#trevi-sky)" />
      <path d={`M-20 ${hz + 120}L${W * 0.14} ${hz - 90}L${W * 0.26} ${hz + 10}L${W * 0.4} ${hz - 130}L${W * 0.56} ${hz + 20}L${W * 0.7} ${hz - 70}L${W * 0.86} ${hz + 30}L${W + 20} ${hz - 30}V${H}H-20Z`} fill={TONE.far} />
      <path d={`M${W * 0.4} ${hz - 130}L${W * 0.56} ${hz + 20}L${W * 0.5} ${hz + 120}H${W * 0.42}Z`} fill={TONE.farShade} opacity={0.6} />
      <path d={`M-20 ${hz + 150}C${W * 0.2} ${hz + 60} ${W * 0.36} ${hz + 170} ${W * 0.52} ${hz + 130}C${W * 0.7} ${hz + 80} ${W * 0.84} ${hz + 160} ${W + 20} ${hz + 110}V${H}H-20Z`} fill="#CFEBC8" />
      <path d={`M-20 ${hz + 280}C${W * 0.3} ${hz + 200} ${W * 0.6} ${hz + 300} ${W + 20} ${hz + 230}V${H}H-20Z`} fill="#B4E3B0" />
      {/* The valley floor. */}
      <path d={`M-20 ${b.floor - 6}C${W * 0.3} ${b.floor - 26} ${W * 0.7} ${b.floor - 26} ${W + 20} ${b.floor - 6}V${H + 10}H-20Z`} fill={TONE.grass} />
      <path d={`M-20 ${b.floor + 40}C${W * 0.3} ${b.floor + 16} ${W * 0.7} ${b.floor + 16} ${W + 20} ${b.floor + 40}V${H + 10}H-20Z`} fill={TONE.grassShade} opacity={0.6} />
      {bits.map((p, i) => (p.k < 0.6 ? <path key={i} d={`M${p.x - 9} ${p.y}l5-14l4 12l5-16l4 18`} fill="none" stroke={TONE.grassDeep} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" opacity={0.6} /> : <circle key={i} cx={p.x} cy={p.y} r={5.5} fill={p.k < 0.8 ? '#fff' : '#FF8FB8'} />))}
      {/* The hill's edge (left) and Rome's (right): warm rock under a cap of grass. */}
      <path d={`M-20 ${tl}H${b.x0 - 6}C${b.x0 + 14} ${tl + 60} ${b.x0 - 40} ${(tl + b.floor) / 2} ${b.x0 - 14} ${b.floor + 30}H-20Z`} fill={TONE.earth} />
      <path d={`M${b.x0 - 6} ${tl}C${b.x0 + 14} ${tl + 60} ${b.x0 - 40} ${(tl + b.floor) / 2} ${b.x0 - 14} ${b.floor + 30}H${b.x0 - 70}C${b.x0 - 96} ${(tl + b.floor) / 2} ${b.x0 - 40} ${tl + 80} ${b.x0 - 60} ${tl}Z`} fill={TONE.earthShade} />
      <path d={`M${W + 20} ${tr}H${b.x1 + 6}C${b.x1 - 14} ${tr + 60} ${b.x1 + 40} ${(tr + b.floor) / 2} ${b.x1 + 14} ${b.floor + 30}H${W + 20}Z`} fill={TONE.earth} />
      <path d={`M${b.x1 + 6} ${tr}C${b.x1 - 14} ${tr + 60} ${b.x1 + 40} ${(tr + b.floor) / 2} ${b.x1 + 14} ${b.floor + 30}H${b.x1 + 60}C${b.x1 + 84} ${(tr + b.floor) / 2} ${b.x1 + 30} ${tr + 80} ${b.x1 + 50} ${tr}Z`} fill="#F6E2BC" />
      {[0.3, 0.55, 0.8].map((k, i) => (
        <g key={i} fill="none" stroke={TONE.earthDeep} strokeWidth={5} strokeLinecap="round" opacity={0.45}>
          <path d={`M${b.x0 - 150} ${tl + (b.floor - tl) * k}h60`} />
          <path d={`M${b.x1 + 110} ${tr + (b.floor - tr) * k + 20}h70`} />
        </g>
      ))}
      <Town x0={b.x1 + 96} x1={W + 60} y={tr + 2} />
      <Pine x={b.x1 + 70} y={tr + 4} s={0.9} />
      <Pine x={Math.max(60, b.x0 - 250)} y={tl + 4} s={1.1} />
      <path d={`M-20 ${tl - 4}H${b.x0 - 4}a14 14 0 0 1 0 28H-20Z`} fill={TONE.grassShade} />
      <path d={`M-20 ${tl - 12}H${b.x0 - 4}a12 12 0 0 1 0 24H-20Z`} fill={TONE.grass} />
      <path d={`M${W + 20} ${tr - 4}H${b.x1 + 4}a14 14 0 0 0 0 28H${W + 20}Z`} fill={TONE.grassShade} />
      <path d={`M${W + 20} ${tr - 12}H${b.x1 + 4}a12 12 0 0 0 0 24H${W + 20}Z`} fill={TONE.grass} />
      {/* The stone channel: full of water as far as the edge on the hill's side, still dry on Rome's. */}
      <g fill="none" strokeLinecap="round">
        <path d={`M-30 ${b.y0}H${geo.src.x}`} stroke={TONE.trough} strokeWidth={50} />
        <path d={`M-30 ${b.y0}H${geo.src.x}`} stroke={TONE.water} strokeWidth={34} />
        <path d={`M${b.x1 + 6} ${b.lipY}H${W + 30}`} stroke={TONE.trough} strokeWidth={50} />
        <path d={`M${b.x1 + 6} ${b.lipY}H${W + 30}`} stroke={TONE.stoneDeep} strokeWidth={30} />
      </g>
    </g>
  )
})

export function ValleyBack({ geo, poke }: SceneProps) {
  const sun = geo.things.find((t) => t.id === 'sun')!
  return (
    <g>
      <Land geo={geo} />
      <Sun x={sun.x} y={sun.y} poke={poke} />
      <motion.g animate={{ x: [0, 50, 0] }} transition={{ repeat: Infinity, duration: 22, ease: 'easeInOut' }}>
        <Cloud x={geo.box.W * 0.24} y={geo.y0 - 10} s={1.1} />
        <Cloud x={geo.box.W * 0.78} y={geo.y0 + 20} s={0.8} opacity={0.9} />
      </motion.g>
    </g>
  )
}

function Mill({ on, poke }: { on: boolean; poke: Poke }) {
  return (
    <g>
      <ellipse cx={0} cy={2} rx={110} ry={12} fill="#3F7F5A" opacity={0.22} />
      <rect x={-10} y={-104} width={104} height={106} rx={8} fill={TONE.stone} />
      <rect x={62} y={-104} width={32} height={106} rx={8} fill={TONE.stoneShade} />
      <path d="M-24-98L42-150L108-98Z" fill={TONE.terracotta} />
      <path d="M42-150L108-98H62Z" fill={TONE.terracottaShade} />
      <rect x={26} y={-48} width={32} height={50} rx={14} fill={TONE.woodShade} />
      <rect x={30} y={-82} width={22} height={20} rx={5} fill="#9FCBE8" />
      <Jig id="mill" poke={poke} move="spin" origin="50% 50%">
        <motion.g animate={on ? { rotate: 360 } : { rotate: 0 }} transition={on ? { repeat: Infinity, duration: 2.6, ease: 'linear' } : { duration: 0.3 }} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}>
          <g transform="translate(-34 -52)">
            <circle r={52} fill="none" stroke={TONE.woodShade} strokeWidth={10} />
            {Array.from({ length: 8 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 45})`}>
                <rect x={-3.5} y={-50} width={7} height={50} fill={TONE.wood} />
                <rect x={-13} y={-62} width={26} height={12} rx={3} fill={TONE.woodLight} />
              </g>
            ))}
            <circle r={11} fill={TONE.woodShade} />
          </g>
        </motion.g>
      </Jig>
      {on && <Ripple cx={-34} cy={2} rx={60} ry={9} every={1.4} />}
    </g>
  )
}

export function ValleyFront({ geo, wet, poke }: SceneProps) {
  const b = geo.bridge!
  const thing = (id: string) => geo.things.find((t) => t.id === id)!
  const mill = thing('mill')
  const sheep = geo.things.find((t) => t.id === 'sheep')
  const frogs = thing('frogs')
  const full = wet.has('frogs')
  return (
    <g>
      <g transform={`translate(${mill.x} ${b.floor + 22})`}>
        <Mill on={wet.has('mill')} poke={poke} />
      </g>
      {sheep && (
        <g transform={`translate(${sheep.x} ${b.floor + 30})`}>
          <Jig id="sheep" poke={poke} move="hop">
            <Sheep clean={wet.has('sheep')} flip />
          </Jig>
        </g>
      )}
      <g transform={`translate(${frogs.x} ${b.floor + 26})`}>
        <ellipse cx={0} cy={4} rx={104} ry={30} fill={full ? TONE.waterDeep : TONE.mudShade} />
        <ellipse cx={0} cy={0} rx={96} ry={24} fill={full ? TONE.water : TONE.mud} />
        {full && <Ripple cx={0} cy={0} rx={80} ry={18} every={1.8} />}
        <Jig id="frogs" poke={poke} move="hop">
          <motion.g animate={full ? { y: [0, -46, 0, 0] } : undefined} transition={{ repeat: Infinity, duration: 1.5, times: [0, 0.25, 0.5, 1] }}>
            <g transform="translate(-38 6)">
              <Frog happy={full} />
            </g>
          </motion.g>
          <motion.g animate={full ? { y: [0, 0, -36, 0] } : undefined} transition={{ repeat: Infinity, duration: 1.5, times: [0, 0.45, 0.7, 1] }}>
            <g transform="translate(40 12) scale(-0.86 0.86)">
              <Frog happy={full} />
            </g>
          </motion.g>
        </Jig>
      </g>
    </g>
  )
}

/** One opening through the stone: straight sides and a round top. */
const opening = (cx: number, hw: number, apex: number, bottom: number) => `M${f(cx - hw)} ${f(bottom)}V${f(apex + hw)}A${f(hw)} ${f(hw)} 0 0 1 ${f(cx + hw)} ${f(apex + hw)}V${f(bottom)}Z`

/** One bay of the bridge, under the stretch of water she just led across. Tall ones get a second row of arches. */
function Bay({ pts, floor }: { pts: Pt[]; floor: number }) {
  const xa = pts[0].x
  const xb = pts[pts.length - 1].x
  const w = xb - xa
  const low = Math.max(...pts.map((p) => p.y)) + 12
  const h = floor - low
  const pier = Math.min(30, w * 0.17)
  const cx = (xa + xb) / 2
  const holes: string[] = []
  let band: number | null = null
  if (h > 430) {
    const hu = h * 0.34
    const hw2 = (w - pier * 3) / 4
    holes.push(opening(xa + pier + hw2, hw2, low + 26, low + hu), opening(xb - pier - hw2, hw2, low + 26, low + hu))
    band = low + hu
    holes.push(opening(cx, w / 2 - pier, low + hu + 30, floor + 4))
  } else if (h > 90) holes.push(opening(cx, w / 2 - pier, low + 28, floor + 4))
  const top = pts.map((p) => `${f(p.x)} ${f(p.y + 12)}`).join('L')
  const body = `M${top}L${f(xb)} ${f(floor + 4)}H${f(xa)}Z`
  return (
    <motion.g initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ type: 'spring', bounce: 0.42, duration: 0.55 }} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
      <path d={`${body}${holes.join('')}`} fillRule="evenodd" fill={TONE.stone} />
      <path d={`M${f(xb - pier * 0.4)} ${f(pts[pts.length - 1].y + 12)}V${f(floor + 4)}H${f(xb)}V${f(pts[pts.length - 1].y + 12)}Z`} fill={TONE.stoneShade} />
      {holes.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={TONE.stoneShade} strokeWidth={7} />
      ))}
      {band !== null && <path d={`M${f(xa)} ${f(band + 13)}H${f(xb)}`} stroke={TONE.stoneLight} strokeWidth={9} />}
      <path d={`M${top}`} fill="none" stroke={TONE.stoneLight} strokeWidth={8} transform="translate(0 4)" />
      {[0.3, 0.52, 0.74].map((k) => (
        <path key={k} d={`M${f(xa + 4)} ${f(low + h * k)}h${f(pier * 0.6)}`} stroke={TONE.stoneDeep} strokeWidth={4} strokeLinecap="round" opacity={0.5} />
      ))}
    </motion.g>
  )
}

export function Bays({ bridge, decks }: { bridge: Bridge; decks: Pt[][] }) {
  return (
    <g>
      {decks.map((pts, i) => (
        <Bay key={i} pts={pts} floor={bridge.floor} />
      ))}
    </g>
  )
}

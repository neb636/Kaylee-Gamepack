// Pudong across the river at dusk: the Oriental Pearl Tower, Jin Mao, the "bottle opener" and the twisting Shanghai
// Tower, with the city's windows lit. Drawn once here and seen three ways: from the Bund (the arrival), through the
// kitchen's round window and through the dining room's big windows, so it is the same city every time.
//
// `Skyline` is drawn around its own waterline: x runs left and right of the middle, y = 0 is the water and the towers
// rise to about -540. `PudongView` is the whole view (sky, sun, clouds, skyline, river) for a box W x H.
import { memo } from 'react'
import { CLOUD, GLOW, GLOW_IN, LEAF, RIVER, SKY, SUN, rand, type Tone } from './look'

const BLUE: Tone = ['#4F9BEA', '#3878CE', '#93C9FA']
const TEAL: Tone = ['#3CC6B4', '#25A294', '#93EBDD']
const VIOLET: Tone = ['#8E78E6', '#6F58CC', '#BBADF6']
const ROSE: Tone = ['#F071B0', '#D2528F', '#FFAED3']
const INDIGO: Tone = ['#5F6AD4', '#4850B4', '#939CF0']
const SILVER: Tone = ['#A99AEA', '#8672D2', '#D2C8F8']
const PEARL: Tone = ['#FF6FA8', '#E04C8C', '#FFB6D4']
const BLOCKS: Tone[] = [BLUE, VIOLET, TEAL, ROSE, INDIGO]
/** The far row of towers, nearly lost in the sky. */
const FAR = '#B79CE8'
const FAR_LIT = '#FFD9A8'

/** Lit windows in a grid inside a box: about `share` of them are on. */
function Windows({ x, y, w, h, seed, share = 0.55, c = GLOW }: { x: number; y: number; w: number; h: number; seed: number; share?: number; c?: string }) {
  const cols = Math.max(1, Math.floor(w / 13))
  const rows = Math.max(1, Math.floor(h / 17))
  const gx = w / cols
  const gy = h / rows
  const out: string[] = []
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) if (rand(seed * 31 + r * 7 + k, 3) < share) out.push(`M${(x + k * gx + gx * 0.22).toFixed(1)} ${(y + r * gy + gy * 0.22).toFixed(1)}h${(gx * 0.56).toFixed(1)}v${(gy * 0.5).toFixed(1)}h${(-gx * 0.56).toFixed(1)}Z`)
  return <path d={out.join('')} fill={c} />
}

/** One ordinary tower: a block with a shaded side, a top that varies, and lit windows. */
function Block({ x, w, h, t, top, seed }: { x: number; w: number; h: number; t: Tone; top: number; seed: number }) {
  const side = Math.min(16, w * 0.24)
  return (
    <g>
      {top === 1 && <rect x={x + w * 0.2} y={-h - 26} width={w * 0.6} height={30} rx={4} fill={t[0]} />}
      {top === 1 && <rect x={x + w * 0.5 - 2} y={-h - 58} width={4} height={34} fill={t[2]} />}
      {top === 2 && <path d={`M${x} ${-h + 2} L${x + w} ${-h - 30} V${-h + 2}Z`} fill={t[0]} />}
      {top === 3 && <path d={`M${x} ${-h + 2} A${w / 2} ${w * 0.42} 0 0 1 ${x + w} ${-h + 2}Z`} fill={t[2]} />}
      {top === 4 && <path d={`M${x + w * 0.12} ${-h + 2} L${x + w / 2} ${-h - 40} L${x + w * 0.88} ${-h + 2}Z`} fill={t[2]} />}
      <rect x={x} y={-h} width={w} height={h} rx={top === 0 ? 5 : 2} fill={t[0]} />
      <rect x={x + w - side} y={-h} width={side} height={h} fill={t[1]} />
      <rect x={x} y={-h} width={w} height={7} rx={2} fill={t[2]} />
      <Windows x={x + 5} y={-h + 16} w={w - side - 8} h={h - 30} seed={seed} />
    </g>
  )
}

/** A ball of the Pearl Tower: its shaded side, its shine, and a belt of lit windows. */
function Ball({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const n = Math.max(4, Math.round(r / 5))
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={PEARL[0]} />
      <path d={`M${cx + r * 0.2} ${cy - r * 0.98} A${r} ${r} 0 0 1 ${cx + r * 0.2} ${cy + r * 0.98} A${r * 1.5} ${r * 1.5} 0 0 0 ${cx + r * 0.2} ${cy - r * 0.98}Z`} fill={PEARL[1]} />
      <ellipse cx={cx - r * 0.38} cy={cy - r * 0.42} rx={r * 0.26} ry={r * 0.17} fill={PEARL[2]} transform={`rotate(-35 ${cx - r * 0.38} ${cy - r * 0.42})`} />
      {Array.from({ length: n }, (_, i) => {
        const a = ((i + 0.5) / n - 0.5) * 2
        return <circle key={i} cx={cx + a * r * 0.86} cy={cy + r * 0.12 * (1 - a * a) + r * 0.06} r={Math.max(1.6, r * 0.06)} fill={GLOW_IN} />
      })}
    </g>
  )
}

function PearlTower({ x }: { x: number }) {
  return (
    <g>
      {/* the three slanting legs and the three columns */}
      <path d={`M${x - 78} 0 L${x - 12} -150 M${x + 78} 0 L${x + 12} -150`} stroke={SILVER[1]} strokeWidth={13} strokeLinecap="round" />
      <path d={`M${x - 78} 0 L${x - 12} -150`} stroke={SILVER[2]} strokeWidth={5} strokeLinecap="round" />
      <rect x={x - 27} y={-290} width={11} height={290} fill={SILVER[2]} />
      <rect x={x + 16} y={-290} width={11} height={290} fill={SILVER[1]} />
      <rect x={x - 8} y={-420} width={16} height={420} fill={SILVER[0]} />
      <rect x={x + 2} y={-420} width={6} height={420} fill={SILVER[1]} />
      {[-58, -96, -208, -246].map((y) => (
        <ellipse key={y} cx={x} cy={y} rx={14} ry={7} fill={PEARL[0]} />
      ))}
      <Ball cx={x} cy={-152} r={47} />
      <Ball cx={x} cy={-304} r={32} />
      <Ball cx={x} cy={-398} r={14} />
      <rect x={x - 3} y={-500} width={6} height={92} rx={3} fill={SILVER[2]} />
      <circle cx={x} cy={-502} r={6} fill={PEARL[0]} />
    </g>
  )
}

/** Jin Mao: tiers that step in as they climb, each with a little eave. */
function JinMao({ x }: { x: number }) {
  const tiers: [number, number][] = [
    [80, 96],
    [72, 76],
    [64, 60],
    [56, 48],
    [46, 38],
    [36, 30],
    [24, 24],
  ]
  let y = 0
  return (
    <g>
      {tiers.map(([w, h], i) => {
        const y0 = y - h
        y = y0
        return (
          <g key={i}>
            <rect x={x - w / 2} y={y0} width={w} height={h} fill={SILVER[0]} />
            <rect x={x + w / 2 - w * 0.22} y={y0} width={w * 0.22} height={h} fill={SILVER[1]} />
            <rect x={x - w / 2 - 4} y={y0 - 3} width={w + 8} height={8} rx={3} fill={SILVER[2]} />
            <Windows x={x - w / 2 + 5} y={y0 + 10} w={w * 0.78 - 8} h={h - 14} seed={i + 40} share={0.5} />
          </g>
        )
      })}
      <path d={`M${x - 8} ${y} L${x} ${y - 62} L${x + 8} ${y}Z`} fill={SUN[0]} />
    </g>
  )
}

/** The Shanghai World Financial Center: a tall blade with the opening at its top. */
function BottleOpener({ x }: { x: number }) {
  return (
    <g>
      <path fillRule="evenodd" d={`M${x - 40} 0 L${x - 25} -452 H${x + 25} L${x + 40} 0Z M${x - 13} -434 H${x + 13} L${x + 9} -388 H${x - 9}Z`} fill={BLUE[0]} />
      <path d={`M${x + 13} -452 H${x + 25} L${x + 40} 0 H${x + 10} L${x + 9} -388 L${x + 13} -434Z`} fill={BLUE[1]} />
      <path d={`M${x - 25} -452 L${x - 40} 0 H${x - 30} L${x - 17} -452Z`} fill={BLUE[2]} />
      <Windows x={x - 24} y={-360} w={30} h={340} seed={71} share={0.42} />
    </g>
  )
}

/** The Shanghai Tower: the tallest, twisting as it climbs, with a slanted top. */
function ShanghaiTower({ x }: { x: number }) {
  return (
    <g>
      <path d={`M${x - 46} 0 C${x - 50} -210 ${x - 34} -400 ${x - 22} -540 L${x + 20} -508 C${x + 34} -380 ${x + 50} -200 ${x + 46} 0Z`} fill={TEAL[0]} />
      <path d={`M${x + 46} 0 C${x + 50} -200 ${x + 34} -380 ${x + 20} -508 L${x - 6} -528 C${x + 12} -400 ${x + 26} -190 ${x + 8} 0Z`} fill={TEAL[1]} />
      <path d={`M${x - 46} 0 C${x - 50} -210 ${x - 34} -400 ${x - 22} -540 L${x - 12} -532 C${x - 24} -400 ${x - 38} -210 ${x - 34} 0Z`} fill={TEAL[2]} />
      {[-90, -180, -270, -356, -436].map((y, i) => (
        <path key={y} d={`M${x - 32 + i * 2.4} ${y} Q${x - 8 + i} ${y + 9} ${x + 6 + i} ${y - 6}`} stroke={GLOW_IN} strokeWidth={3.4} strokeLinecap="round" fill="none" opacity={0.9} />
      ))}
    </g>
  )
}

/** The glass globe by the river. */
function Globe({ x, r }: { x: number; r: number }) {
  return (
    <g>
      <rect x={x - r * 1.5} y={-r * 0.5} width={r * 3} height={r * 0.5} rx={3} fill={SILVER[1]} />
      <circle cx={x} cy={-r * 0.95} r={r} fill={TEAL[0]} />
      <path d={`M${x + r * 0.2} ${-r * 1.93} A${r} ${r} 0 0 1 ${x + r * 0.2} ${r * 0.03} A${r * 1.5} ${r * 1.5} 0 0 0 ${x + r * 0.2} ${-r * 1.93}Z`} fill={TEAL[1]} />
      <path d={`M${x - r * 0.96} ${-r * 0.95} H${x + r * 0.96} M${x} ${-r * 1.93} V${r * 0.02} M${x - r * 0.8} ${-r * 1.5} Q${x} ${-r * 1.3} ${x + r * 0.8} ${-r * 1.5} M${x - r * 0.8} ${-r * 0.4} Q${x} ${-r * 0.6} ${x + r * 0.8} ${-r * 0.4}`} stroke={TEAL[2]} strokeWidth={2.6} fill="none" opacity={0.85} />
    </g>
  )
}

/**
 * The skyline around x = 0 at its waterline (y = 0), reaching `half` to each side: a pale far row, the city's blocks,
 * the four landmarks in the middle and the trees along the bank.
 */
export const Skyline = memo(function Skyline({ half = 520 }: { half?: number }) {
  const far: [number, number, number][] = []
  for (let x = -half - 40, i = 0; x < half + 40; i++) {
    const w = 34 + rand(i, 5) * 34
    far.push([x, w, 90 + rand(i, 6) * 170])
    x += w + 4
  }
  const blocks: { x: number; w: number; h: number; t: Tone; top: number; seed: number }[] = []
  for (let x = -half - 30, i = 0; x < half + 30; i++) {
    const w = 46 + rand(i, 9) * 34
    // The landmarks stand between -290 and 220: the blocks there are low, so the four read at a glance.
    const mid = x + w / 2 > -300 && x + w / 2 < 230
    const h = (mid ? 54 : 96) + rand(i, 11) * (mid ? 62 : 150)
    blocks.push({ x, w, h, t: BLOCKS[Math.floor(rand(i, 13) * BLOCKS.length)], top: Math.floor(rand(i, 17) * 5), seed: i })
    x += w + 5 + rand(i, 19) * 12
  }
  const trees: [number, number][] = []
  for (let x = -half - 20, i = 0; x < half + 20; i++) {
    const r = 13 + rand(i, 23) * 11
    trees.push([x, r])
    x += r * 1.5
  }
  return (
    <g>
      {far.map(([x, w, h], i) => (
        <g key={i}>
          <rect x={x} y={-h} width={w} height={h} rx={3} fill={FAR} />
          <Windows x={x + 4} y={-h + 12} w={w - 8} h={h - 20} seed={i + 200} share={0.22} c={FAR_LIT} />
        </g>
      ))}
      {blocks.map((b, i) => (
        <Block key={i} {...b} />
      ))}
      <Globe x={-338} r={36} />
      <JinMao x={-52} />
      <BottleOpener x={62} />
      <ShanghaiTower x={166} />
      <PearlTower x={-196} />
      {/* the bank: a row of trees and the quay */}
      {trees.map(([x, r], i) => (
        <circle key={i} cx={x} cy={-r * 0.62} r={r} fill={i % 3 === 1 ? LEAF[1] : LEAF[0]} />
      ))}
      {trees.map(([x, r], i) => (i % 2 ? <circle key={i} cx={x - r * 0.3} cy={-r * 0.9} r={r * 0.42} fill={LEAF[2]} opacity={0.7} /> : null))}
      <rect x={-half - 60} y={-6} width={half * 2 + 120} height={10} fill="#FFE9CF" />
    </g>
  )
})

/** A flat-bottomed cloud around (0,0), about 200 wide. */
export function Cloud({ t = CLOUD }: { t?: Tone }) {
  return (
    <g>
      <path d="M-96 0 C-112 0 -112 -30 -86 -32 C-84 -58 -44 -66 -30 -46 C-14 -78 44 -74 50 -40 C80 -50 108 -24 92 0Z" fill={t[0]} />
      <path d="M-96 0 C-106 0 -110 -12 -102 -20 C-60 -6 40 -6 96 -18 C104 -10 102 0 92 0Z" fill={t[1]} />
      <path d="M-22 -52 C-10 -66 20 -68 34 -52" stroke={t[2]} strokeWidth={7} strokeLinecap="round" fill="none" />
    </g>
  )
}

/** The sky as flat bands from the top down to `to`. */
export function SkyBands({ W, to, from = 0 }: { W: number; to: number; from?: number }) {
  const shares = [0.2, 0.18, 0.17, 0.16, 0.15, 0.14]
  let y = from
  return (
    <g>
      {SKY.map((c, i) => {
        const h = (to - from) * shares[i]
        const r = <rect key={c} x={0} y={y - 0.5} width={W} height={h + 1} fill={c} />
        y += h
        return r
      })}
    </g>
  )
}

/** Light on the water under something bright: short dashes that get wider and fainter toward us. */
export function Reflection({ x, y, h, w, c, seed = 1 }: { x: number; y: number; h: number; w: number; c: string; seed?: number }) {
  const n = Math.max(3, Math.round(h / 22))
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n
        const ww = w * (0.5 + t * 0.9) * (0.7 + rand(i, seed) * 0.5)
        return <rect key={i} x={x - ww / 2 + (rand(i, seed + 3) - 0.5) * w * 0.3} y={y + t * h} width={ww} height={Math.max(4, h / n / 3.2)} rx={3} fill={c} opacity={0.9 - t * 0.5} />
      })}
    </g>
  )
}

/**
 * The whole view across the river for a box W x H: the sky down to the waterline at `water` (a share of H), the sun
 * low behind the towers, the skyline `scale` times its own size, and the river with the city's lights in it.
 * `clouds` draws three still clouds (the Bund has its own drifting ones).
 */
export const PudongView = memo(function PudongView({ W, H, water, scale, cx = W / 2, clouds = true }: { W: number; H: number; water: number; scale: number; cx?: number; clouds?: boolean }) {
  const yW = H * water
  const half = Math.max(520, (Math.max(cx, W - cx) / scale) * 1.02)
  const sunX = cx - 372 * scale
  const sunR = 96 * scale
  const sunY = yW - 230 * scale
  const riverH = H - yW
  return (
    <g>
      <SkyBands W={W} to={yW} />
      <circle cx={sunX} cy={sunY} r={sunR * 1.42} fill={SUN[2]} opacity={0.3} />
      <circle cx={sunX} cy={sunY} r={sunR} fill={SUN[0]} />
      <circle cx={sunX - sunR * 0.18} cy={sunY - sunR * 0.18} r={sunR * 0.62} fill={SUN[2]} opacity={0.6} />
      {clouds &&
        [
          [cx - 300 * scale, yW - 430 * scale, 0.8],
          [cx + 340 * scale, yW - 372 * scale, 0.66],
          [cx + 20 * scale, yW - 560 * scale, 0.5],
        ].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s * scale})`}>
            <Cloud />
          </g>
        ))}
      <g transform={`translate(${cx} ${yW}) scale(${scale})`}>
        <Skyline half={half} />
      </g>
      {/* the river: deeper toward us, with the sun and the towers in it */}
      <rect x={0} y={yW} width={W} height={riverH + 1} fill={RIVER[0]} />
      <rect x={0} y={yW} width={W} height={Math.min(riverH, 12 * scale)} fill={RIVER[2]} opacity={0.7} />
      <rect x={0} y={yW + riverH * 0.55} width={W} height={riverH * 0.45 + 1} fill={RIVER[1]} />
      <Reflection x={sunX} y={yW + 8 * scale} h={riverH * 0.8} w={sunR * 1.5} c={SUN[0]} seed={2} />
      <Reflection x={cx - 196 * scale} y={yW + 10 * scale} h={riverH * 0.7} w={70 * scale} c={PEARL[2]} seed={5} />
      <Reflection x={cx - 52 * scale} y={yW + 10 * scale} h={riverH * 0.5} w={56 * scale} c={SILVER[2]} seed={7} />
      <Reflection x={cx + 62 * scale} y={yW + 10 * scale} h={riverH * 0.6} w={50 * scale} c={BLUE[2]} seed={9} />
      <Reflection x={cx + 166 * scale} y={yW + 10 * scale} h={riverH * 0.75} w={62 * scale} c={TEAL[2]} seed={11} />
    </g>
  )
})

/** Where the towers' tops and a few windows are (in Skyline units), for lights that twinkle over the still drawing. */
export const TWINKLES: [number, number][] = [
  [-196, -502],
  [-52, -434],
  [62, -452],
  [150, -536],
  [-196, -152],
  [-196, -304],
  [-338, -70],
  [300, -150],
  [-420, -120],
  [420, -90],
]

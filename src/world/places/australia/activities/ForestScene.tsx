// The Gum Tree Forest, drawn by hand in code in the game shelf's flat look (src/world/shelf/STYLE.md): no outlines,
// each thing a base, a shade and a light tone, light from the top left, far things paler and bluer (the eucalyptus haze
// of the Blue Mountains). It is drawn for the screen it is on (the short side is 1000 units), once by day and once by
// night: the lullaby fades the night picture in over the day one, so nothing is redrawn while she plays.
import { memo, useRef, type ReactNode } from 'react'
import { useElementSize } from '../../../../sdk'

interface Tone {
  sky: [string, string, string]
  glow: string
  cloud: string
  cloudOpacity: number
  far: string
  farShade: string
  bush: string
  bushShade: string
  ground: [string, string]
  patch: string
  tuft: string
  trunk: string
  trunkShade: string
  trunkLight: string
  bark: string
  peel: string
  leaf: string
  leafShade: string
  leafLight: string
  hazeLeaf: string
  hazeLeafShade: string
  hazeTrunk: string
  fern: string
  fernShade: string
  rock: string
  rockShade: string
  rockLight: string
  wattle: string
  flower: string
  flowerMid: string
  shadow: number
}

const DAY: Tone = {
  sky: ['#8FCBFA', '#CDEAFF', '#FFF3DF'],
  glow: '#FFF3B8',
  cloud: '#FFFFFF',
  cloudOpacity: 0.92,
  far: '#C3D2F4',
  farShade: '#AFC6EE',
  bush: '#A3DDC6',
  bushShade: '#8ACFB4',
  ground: ['#CFEFA6', '#9BDB8E'],
  patch: '#E2F6BC',
  tuft: '#6CC583',
  trunk: '#F6EADB',
  trunkShade: '#E2CEBE',
  trunkLight: '#FFF8EE',
  bark: '#D6C6DE',
  peel: '#F4CFB2',
  leaf: '#7CCBA0',
  leafShade: '#56AE87',
  leafLight: '#ABE5BF',
  hazeLeaf: '#9CD9C2',
  hazeLeafShade: '#84CAB1',
  hazeTrunk: '#F2EAEA',
  fern: '#4FB47E',
  fernShade: '#38966A',
  rock: '#BCB6D6',
  rockShade: '#9790BA',
  rockLight: '#DEDAF0',
  wattle: '#FFD24D',
  flower: '#FF8FB8',
  flowerMid: '#FFF6CC',
  shadow: 0.12,
}

const NIGHT: Tone = {
  sky: ['#1D1A52', '#3A2F80', '#7B66BC'],
  glow: '#BFB4FF',
  cloud: '#8376CC',
  cloudOpacity: 0.55,
  far: '#5049A0',
  farShade: '#463F93',
  bush: '#3C4D92',
  bushShade: '#334284',
  ground: ['#40629A', '#2D4A80'],
  patch: '#4C73A6',
  tuft: '#2C5578',
  trunk: '#958DCB',
  trunkShade: '#786DB5',
  trunkLight: '#B3ACE0',
  bark: '#6F64AC',
  peel: '#A592CC',
  leaf: '#3B6C92',
  leafShade: '#2C567C',
  leafLight: '#5289AB',
  hazeLeaf: '#44669E',
  hazeLeafShade: '#3A598F',
  hazeTrunk: '#7F79BC',
  fern: '#2B5B80',
  fernShade: '#224A6E',
  rock: '#625CA6',
  rockShade: '#4D4793',
  rockLight: '#7E78BE',
  wattle: '#D8C873',
  flower: '#C58AD0',
  flowerMid: '#E4DBAE',
  shadow: 0.25,
}

const f = (n: number) => +n.toFixed(1)
/** The same "random" number for the same i, every time: the forest never reshuffles. */
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** A long gum leaf hanging down from (0, 0), a little sickle-shaped. */
const lance = (len: number, w = len * 0.2) => `M0 0C${f(w)} ${f(len * 0.25)} ${f(w * 0.9)} ${f(len * 0.7)} ${f(w * 0.2)} ${f(len)}C${f(-w * 0.5)} ${f(len * 0.7)} ${f(-w * 0.7)} ${f(len * 0.3)} 0 0Z`

/** Rolling hills from x0 to x1, closed down to `floor`. */
function hills(x0: number, x1: number, y: number, amp: number, period: number, phase: number, floor: number) {
  let d = `M${f(x0)} ${f(floor)}`
  for (let x = x0; x <= x1 + 40; x += 40) d += `L${f(x)} ${f(y - amp * (Math.sin(x / period + phase) * 0.6 + Math.sin(x / (period * 0.37) + phase * 2.3) * 0.4))}`
  return `${d}L${f(x1 + 40)} ${f(floor)}Z`
}

/** A round bunch of gum leaves, with a fringe of leaves hanging under it. */
function Puff({ x, y, r, c, seed, fringe = true }: { x: number; y: number; r: number; c: [string, string, string]; seed: number; fringe?: boolean }) {
  const [base, shade, light] = c
  return (
    <g transform={`translate(${f(x)} ${f(y)})`}>
      {fringe &&
        [-1.02, -0.62, -0.2, 0.22, 0.64, 1.04].map((k, i) => (
          <path key={i} d={lance(r * (0.5 + rnd(seed + i) * 0.3))} fill={i % 2 ? shade : base} transform={`translate(${f(k * r)} ${f(r * (0.42 - Math.abs(k) * 0.12))}) rotate(${f(k * -14 + (rnd(seed + i + 9) - 0.5) * 16)})`} />
        ))}
      <ellipse rx={f(r)} ry={f(r * 0.7)} fill={base} />
      <ellipse cx={f(-r * 0.6)} cy={f(r * 0.2)} rx={f(r * 0.62)} ry={f(r * 0.48)} fill={base} />
      <ellipse cx={f(r * 0.62)} cy={f(r * 0.22)} rx={f(r * 0.64)} ry={f(r * 0.48)} fill={base} />
      <ellipse cx={f(r * 0.36)} cy={f(r * 0.28)} rx={f(r * 0.74)} ry={f(r * 0.36)} fill={shade} />
      <ellipse cx={f(-r * 0.2)} cy={f(r * 0.02)} rx={f(r * 0.7)} ry={f(r * 0.42)} fill={base} />
      <ellipse cx={f(-r * 0.34)} cy={f(-r * 0.3)} rx={f(r * 0.44)} ry={f(r * 0.2)} fill={light} />
    </g>
  )
}

/** A gum tree standing on (0, 0): a pale, smooth, forked trunk about 420 tall under a wide crown. `haze` is a far one. */
function GumTree({ x, y, s, t, haze, seed, flip }: { x: number; y: number; s: number; t: Tone; haze?: boolean; seed: number; flip?: boolean }) {
  const c: [string, string, string] = haze ? [t.hazeLeaf, t.hazeLeafShade, t.hazeLeaf] : [t.leaf, t.leafShade, t.leafLight]
  const trunk = haze ? t.hazeTrunk : t.trunk
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${flip ? -s : s} ${s})`}>
      {!haze && <ellipse cx="30" cy="2" rx="150" ry="20" fill="#4B3A8C" opacity={t.shadow} />}
      <Puff x={-10} y={-560} r={120} c={c} seed={seed} fringe={false} />
      <path d="M-30 4C-22-110-34-210-20-318C-44-362-78-402-112-436L-92-452C-62-424-30-392-6-356C18-402 48-446 76-484L98-470C70-424 42-372 24-318C18-210 30-110 36 4C14 10-10 10-30 4Z" fill={trunk} />
      {!haze && (
        <>
          <path d="M10 6C8-110 6-210 10-318C28-372 56-424 84-478L98-470C70-424 42-372 24-318C18-210 30-110 36 4C28 6 18 7 10 6Z" fill={t.trunkShade} />
          <path d="M-22-40C-18-120-26-200-16-300" fill="none" stroke={t.trunkLight} strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="-4" cy="-96" rx="9" ry="24" fill={t.bark} transform="rotate(6 -4 -96)" />
          <ellipse cx="6" cy="-214" rx="7" ry="20" fill={t.bark} />
          <ellipse cx="-8" cy="-270" rx="5" ry="13" fill={t.peel} />
          <ellipse cx="14" cy="-40" rx="6" ry="16" fill={t.peel} />
        </>
      )}
      <Puff x={-150} y={-470} r={92} c={c} seed={seed + 20} />
      <Puff x={130} y={-520} r={112} c={c} seed={seed + 40} />
      <Puff x={-30} y={-600} r={96} c={c} seed={seed + 60} fringe={false} />
      <Puff x={200} y={-410} r={64} c={c} seed={seed + 80} />
    </g>
  )
}

/** A twig with gum leaves hanging from it, growing from (0, 0) along +x. */
function Spray({ x, y, rot, s, t, seed }: { x: number; y: number; rot: number; s: number; t: Tone; seed: number }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s})`}>
      <path d="M0 0C90 14 190 6 300 40" fill="none" stroke={t.trunkShade} strokeWidth="9" strokeLinecap="round" />
      {[30, 70, 110, 150, 190, 230, 268, 300].map((px, i) => {
        const py = 4 + (px / 300) ** 2 * 36
        const len = 120 + rnd(seed + i) * 70
        return <path key={i} d={lance(len, len * 0.19)} fill={[t.leaf, t.leafShade, t.leafLight][i % 3]} transform={`translate(${px} ${f(py)}) rotate(${f(-rot + (rnd(seed + i + 5) - 0.5) * 40 + (i % 2 ? 12 : -12))})`} />
      })}
    </g>
  )
}

function Cloud({ x, y, s, t }: { x: number; y: number; s: number; t: Tone }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s})`} fill={t.cloud} opacity={t.cloudOpacity}>
      <path d="M-96 20C-110 20-116 2-104-6C-106-30-76-44-58-30C-48-62 2-70 18-40C38-58 76-46 74-18C96-20 106 8 90 20Z" />
    </g>
  )
}

function Tuft({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  return <path d="M-16 0C-14-12-12-22-18-34C-8-26-4-16-2-4C-2-22 2-36 0-52C10-38 10-20 8-4C12-14 16-22 24-28C20-18 18-8 18 0Z" fill={fill} transform={`translate(${f(x)} ${f(y)}) scale(${f(s)})`} />
}

function Fern({ x, y, s, t, flip }: { x: number; y: number; s: number; t: Tone; flip?: boolean }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${flip ? -s : s} ${s})`}>
      {[-66, -38, -12, 14, 40, 68].map((a, i) => (
        <path key={i} d={lance(230 - Math.abs(a) * 0.9, 34)} fill={i % 2 ? t.fern : t.fernShade} transform={`rotate(${180 + a})`} />
      ))}
    </g>
  )
}

function Flower({ x, y, s, t }: { x: number; y: number; s: number; t: Tone }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${f(s)})`}>
      <path d="M0 0C-2 12 2 22 0 34" fill="none" stroke={t.tuft} strokeWidth="4" strokeLinecap="round" />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cy="-9" rx="6" ry="8" fill={t.flower} transform={`rotate(${a})`} />
      ))}
      <circle r="5" fill={t.flowerMid} />
    </g>
  )
}

/** A golden wattle bush (Australia's flower): green puffs dotted with yellow pom-poms. */
function Wattle({ x, y, s, t }: { x: number; y: number; s: number; t: Tone }) {
  const poms: [number, number, number][] = [[-70, -50, 11], [-40, -84, 12], [-6, -60, 10], [26, -96, 12], [58, -62, 11], [86, -36, 10], [-98, -22, 10], [-22, -24, 11], [40, -26, 10], [0, -108, 9], [-64, -92, 9], [70, -98, 9]]
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${f(s)})`}>
      <ellipse cx="6" cy="4" rx="130" ry="16" fill="#4B3A8C" opacity={t.shadow} />
      <ellipse cx="-56" cy="-34" rx="66" ry="46" fill={t.fern} />
      <ellipse cx="56" cy="-40" rx="72" ry="52" fill={t.fern} />
      <ellipse cx="0" cy="-70" rx="74" ry="54" fill={t.fern} />
      <ellipse cx="40" cy="-22" rx="80" ry="30" fill={t.fernShade} />
      {poms.map(([px, py, r], i) => (
        <circle key={i} cx={px} cy={py} r={r} fill={t.wattle} />
      ))}
    </g>
  )
}

function Rock({ x, y, s, t }: { x: number; y: number; s: number; t: Tone }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${f(s)})`}>
      <ellipse cx="6" cy="2" rx="78" ry="12" fill="#4B3A8C" opacity={t.shadow} />
      <path d="M-66 0C-70-30-44-56-10-56C30-56 62-34 64 0Z" fill={t.rock} />
      <path d="M8-55C38-52 62-32 64 0H22C30-18 24-40 8-55Z" fill={t.rockShade} />
      <path d="M-48-26C-40-40-26-48-12-48" fill="none" stroke={t.rockLight} strokeWidth="7" strokeLinecap="round" />
    </g>
  )
}

function Picture({ W, H, t, id }: { W: number; H: number; t: Tone; id: string }) {
  const night = t === NIGHT
  const hz = H * 0.6
  const k = Math.min(1.3, Math.max(1, H / 1000)) // trees stand taller on an upright screen
  const sunX = W * 0.74
  const sunY = H * 0.17
  const depth = H - hz
  const tw = 150 // the big near trunk at the left edge
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={f(hz)}>
          <stop offset="0" stopColor={t.sky[0]} />
          <stop offset="0.6" stopColor={t.sky[1]} />
          <stop offset="1" stopColor={t.sky[2]} />
        </linearGradient>
        <linearGradient id={`${id}-ground`} gradientUnits="userSpaceOnUse" x1="0" y1={f(hz)} x2="0" y2={f(H)}>
          <stop offset="0" stopColor={t.ground[0]} />
          <stop offset="1" stopColor={t.ground[1]} />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor={t.glow} stopOpacity={night ? 0.55 : 0.95} />
          <stop offset="1" stopColor={t.glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={f(W)} height={f(hz + 30)} fill={`url(#${id}-sky)`} />

      {night &&
        Array.from({ length: 34 }, (_, i) => {
          const x = rnd(i + 3) * W
          const y = rnd(i + 50) * hz * 0.8
          const r = 2.2 + rnd(i + 90) * 3
          return i % 6 === 0 ? (
            <path key={i} d="M0-13C2-4 4-2 13 0C4 2 2 4 0 13C-2 4-4 2-13 0C-4-2-2-4 0-13Z" fill="#FFF6CC" transform={`translate(${f(x)} ${f(y)})`} />
          ) : (
            <circle key={i} cx={f(x)} cy={f(y)} r={f(r)} fill="#fff" opacity={f(0.55 + rnd(i + 7) * 0.45)} />
          )
        })}
      <circle cx={f(sunX)} cy={f(sunY)} r="250" fill={`url(#${id}-glow)`} />
      {night ? (
        <g transform={`translate(${f(sunX)} ${f(sunY)})`}>
          <circle r="58" fill="#FFF6D6" />
          <circle cx="-18" cy="-14" r="11" fill="#EFE2B8" />
          <circle cx="16" cy="12" r="15" fill="#EFE2B8" />
          <circle cx="-10" cy="24" r="7" fill="#EFE2B8" />
        </g>
      ) : (
        <circle cx={f(sunX)} cy={f(sunY)} r="62" fill="#FFFBE0" />
      )}
      <Cloud x={W * 0.3} y={H * 0.13} s={1.15} t={t} />
      <Cloud x={W * 0.56} y={H * 0.27} s={0.75} t={t} />
      <Cloud x={W * 0.93} y={H * 0.33} s={0.95} t={t} />

      {/* The blue hills, far away. */}
      <path d={hills(0, W, hz - 96, 56, 250, 0.6, hz + 30)} fill={t.far} />
      <path d={hills(0, W, hz - 44, 38, 170, 2.1, hz + 30)} fill={t.farShade} />

      {/* Far gum trees in the haze, then the line of bush at the back of the meadow. */}
      {[0.19, 0.44, 0.585, 0.83].map((p, i) => (
        <GumTree key={i} x={W * p} y={hz + 6} s={(0.42 + rnd(i + 11) * 0.14) * k} t={t} haze seed={i * 7} flip={i % 2 === 1} />
      ))}
      {Array.from({ length: Math.ceil(W / 76) + 2 }, (_, i) => (
        <ellipse key={i} cx={f(i * 76 - 30)} cy={f(hz + 4 - rnd(i + 21) * 22)} rx={f(62 + rnd(i + 31) * 26)} ry={f(40 + rnd(i + 41) * 24)} fill={i % 3 === 1 ? t.bushShade : t.bush} />
      ))}

      {/* The meadow. */}
      <rect y={f(hz)} width={f(W)} height={f(depth + 2)} fill={`url(#${id}-ground)`} />
      <ellipse cx={f(W * 0.52)} cy={f(hz + depth * 0.3)} rx={f(W * 0.3)} ry={f(depth * 0.1)} fill={t.patch} opacity="0.8" />
      <ellipse cx={f(W * 0.3)} cy={f(hz + depth * 0.66)} rx={f(W * 0.24)} ry={f(depth * 0.09)} fill={t.patch} opacity="0.6" />
      <ellipse cx={f(W * 0.84)} cy={f(hz + depth * 0.86)} rx={f(W * 0.2)} ry={f(depth * 0.08)} fill={t.patch} opacity="0.5" />

      <GumTree x={W * 0.34} y={hz + depth * 0.12} s={0.78 * k} t={t} seed={100} />
      <GumTree x={W * 0.9} y={hz + depth * 0.2} s={0.86 * k} t={t} seed={200} flip />
      <Rock x={W * 0.47} y={hz + depth * 0.2} s={0.6} t={t} />
      <GumTree x={W * 0.66} y={hz + depth * 0.42} s={1.02 * k} t={t} seed={300} />

      {Array.from({ length: 16 }, (_, i) => {
        const y = hz + depth * (0.14 + rnd(i + 61) * 0.8)
        return <Tuft key={i} x={tw + rnd(i + 71) * (W - tw)} y={y} s={0.6 + ((y - hz) / depth) * 0.9} fill={t.tuft} />
      })}
      {[[0.42, 0.5], [0.56, 0.72], [0.25, 0.36], [0.78, 0.6], [0.4, 0.94], [0.94, 0.5]].map(([px, py], i) => (
        <Flower key={i} x={W * px} y={hz + depth * py} s={0.8 + py * 0.7} t={t} />
      ))}
      <Wattle x={W * 0.83} y={hz + depth * 0.8} s={1.1} t={t} />
      <Rock x={W * 0.6} y={hz + depth * 0.97} s={1.1} t={t} />

      {/* The big gum tree she is under: its trunk up the left edge, its leaves hanging in from the top corners. */}
      <ellipse cx={f(tw * 0.9)} cy={f(H - 8)} rx="230" ry="34" fill="#4B3A8C" opacity={t.shadow} />
      <path d={`M-40-10H${tw * 0.78}C${tw * 0.9} ${f(H * 0.3)} ${tw * 0.72} ${f(H * 0.66)} ${tw * 0.92} ${f(H - 70)}C${tw} ${f(H - 30)} ${tw + 40} ${f(H - 6)} ${tw + 90} ${f(H + 10)}H-40Z`} fill={t.trunk} />
      <path d={`M${tw * 0.5}-10H${tw * 0.78}C${tw * 0.9} ${f(H * 0.3)} ${tw * 0.72} ${f(H * 0.66)} ${tw * 0.92} ${f(H - 70)}C${tw} ${f(H - 30)} ${tw + 40} ${f(H - 6)} ${tw + 90} ${f(H + 10)}H${tw * 0.6}C${tw * 0.5} ${f(H * 0.7)} ${tw * 0.62} ${f(H * 0.3)} ${tw * 0.5}-10Z`} fill={t.trunkShade} />
      <path d={`M14 ${f(H * 0.06)}C22 ${f(H * 0.3)} 10 ${f(H * 0.55)} 18 ${f(H * 0.8)}`} fill="none" stroke={t.trunkLight} strokeWidth="12" strokeLinecap="round" />
      {[[40, 0.16, 16, 52, 4], [70, 0.34, 12, 40, -5], [30, 0.5, 18, 60, 3], [64, 0.68, 13, 44, 6], [38, 0.84, 15, 38, -4]].map(([px, py, rx, ry, rot], i) => (
        <ellipse key={i} cx={px} cy={f(H * py)} rx={rx} ry={ry} fill={i % 2 ? t.peel : t.bark} transform={`rotate(${rot} ${px} ${f(H * py)})`} />
      ))}
      <Spray x={tw * 0.4} y={-30} rot={34} s={1.05} t={t} seed={400} />
      <Spray x={tw * 0.6} y={-40} rot={12} s={1.2} t={t} seed={420} />
      <Spray x={W + 30} y={-30} rot={148} s={1.1} t={t} seed={440} />
      <Spray x={W + 40} y={H * 0.04} rot={170} s={0.9} t={t} seed={460} />
      <Fern x={W - 10} y={H + 30} s={1.15} t={t} flip />
      <Fern x={tw + 120} y={H + 50} s={0.9} t={t} />
    </>
  )
}

/** One full-screen picture of the forest, drawn once its box is measured. Its own layer, so Koko and the falling
 *  leaves moving over it don't make it draw again. */
const Layer = memo(function Layer({ t, id }: { t: Tone; id: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const { width, height } = useElementSize(ref)
  const u = Math.min(width, height) / 1000
  let picture: ReactNode = null
  if (u > 0) {
    const W = width / u
    const H = height / u
    picture = (
      <svg viewBox={`0 0 ${f(W)} ${f(H)}`} width="100%" height="100%" style={{ display: 'block' }}>
        <Picture W={W} H={H} t={t} id={id} />
      </svg>
    )
  }
  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: t.sky[1] }}>
      {picture}
    </div>
  )
})

/** The forest behind everything. `night` (0..1) fades the moonlit picture in over the sunny one. */
export function GumForest({ night }: { night?: number }) {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', willChange: 'transform' }}>
      <Layer t={DAY} id="gum-day" />
      {night !== undefined && (
        <div style={{ position: 'absolute', inset: 0, opacity: night, transition: 'opacity 1.4s', willChange: 'opacity' }}>
          <Layer t={NIGHT} id="gum-night" />
        </div>
      )}
    </div>
  )
}

/** The branch Koko sits on. It reaches in from the big trunk at the left edge of the screen, however far away that
 *  is: put it in Koko's box, and it runs from past her right side to well off the left of the screen. */
export function GumBranch({ night }: { night?: number }) {
  const shape = 'M0 22C900 38 1900 32 2560 54C2760 60 2900 68 2988 80C3000 86 2996 96 2984 98C2880 104 2740 108 2560 116C1900 136 900 146 0 156Z'
  const body = (t: Tone) => (
    <>
      <path d="M2700 70C2740 30 2770-10 2800-56" fill="none" stroke={t.trunkShade} strokeWidth="16" strokeLinecap="round" />
      {[[2716, 52, 150, 150], [2748, 12, 170, 200], [2776, -28, 150, 240], [2800, -56, 160, 300], [2790, -50, 150, 20]].map(([x, y, len, rot], i) => (
        <path key={i} d={lance(len, len * 0.2)} fill={[t.leaf, t.leafShade, t.leafLight][i % 3]} transform={`translate(${x} ${y}) rotate(${rot})`} />
      ))}
      <path d="M1500 120C1510 150 1530 176 1560 196" fill="none" stroke={t.trunkShade} strokeWidth="12" strokeLinecap="round" />
      {[[1510, 150, 150, 20], [1536, 180, 170, -16], [1560, 196, 160, 8], [1558, 192, 140, -44]].map(([x, y, len, rot], i) => (
        <path key={i} d={lance(len, len * 0.2)} fill={[t.leafShade, t.leaf, t.leafLight][i % 3]} transform={`translate(${x} ${y}) rotate(${rot})`} />
      ))}
      <path d={shape} fill={t.trunk} />
      <path d="M0 116C900 108 1900 102 2560 92C2760 88 2900 90 2990 88C2996 92 2992 96 2984 98C2880 104 2740 108 2560 116C1900 136 900 146 0 156Z" fill={t.trunkShade} />
      <path d="M0 22C900 38 1900 32 2560 54L2560 63C1900 43 900 49 0 35Z" fill={t.trunkLight} />
      {[[2360, 82, 46, 8], [1880, 72, 64, 9], [1340, 84, 54, 10], [2620, 76, 30, 6], [900, 80, 70, 11]].map(([x, y, rx, ry], i) => (
        <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill={i % 2 ? t.peel : t.bark} />
      ))}
    </>
  )
  return (
    <svg viewBox="0 0 3000 170" aria-hidden style={{ position: 'absolute', right: '-40%', bottom: '-8%', height: '22%', aspectRatio: '3000 / 170', overflow: 'visible', pointerEvents: 'none' }}>
      {body(DAY)}
      {night !== undefined && <g style={{ opacity: night, transition: 'opacity 1.4s' }}>{body(NIGHT)}</g>}
    </svg>
  )
}

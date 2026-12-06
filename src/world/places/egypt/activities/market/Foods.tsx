// What she cooks with at Miu's stall, drawn by hand in the Nile's look (the puppets' ink line, round shapes, flat
// tones with a shade and a light): the five dishes of the koshari recipe, the big koshari bowl that fills up layer by
// layer, the brass teapot and the tea glass with its gold line. Seen from the same eye-level camera as the stall.
import { motion } from 'motion/react'
import { useId, type CSSProperties, type ReactNode } from 'react'
import { INK } from '../../../../kit/ink'
import { LotusArt } from '../../Lotus'

export type Food = 'rice' | 'lentils' | 'pasta' | 'sauce' | 'onions'

const ink = (w = 3) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const })
const fill: CSSProperties = { display: 'block', width: '100%', height: '100%', overflow: 'visible' }

/** A small seeded random, so the grains stay where they fell. */
const rand = (i: number, k = 1) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453
  return v - Math.floor(v)
}

/** Points scattered inside a dome (center cx, foot y = base, half-width rx, top at base - h). */
function inDome(n: number, seed: number, cx: number, base: number, rx: number, h: number, margin = 5, front = 0) {
  const out: [number, number, number][] = []
  for (let i = 0; out.length < n && i < n * 12; i++) {
    const dx = (rand(i, seed) * 2 - 1) * rx * 0.86
    const t = Math.abs(dx) / rx
    const top = base - h * (1 - t * t) + margin
    const bot = base - margin * 0.4 + rx * front * Math.sqrt(1 - t * t) * 0.7
    if (bot <= top) continue
    out.push([cx + dx, top + rand(i, seed + 1) * (bot - top), rand(i, seed + 2)])
  }
  return out
}

/** A dome of food from x0 to x1 standing on y = base (its front edge bulges toward us), `h` tall. */
const dome = (cx: number, base: number, rx: number, h: number, front = 0.2) =>
  `M${cx - rx} ${base} C${cx - rx} ${base - h * 0.8} ${cx - rx * 0.55} ${base - h} ${cx} ${base - h} C${cx + rx * 0.55} ${base - h} ${cx + rx} ${base - h * 0.8} ${cx + rx} ${base} A${rx} ${rx * front} 0 0 1 ${cx - rx} ${base}Z`

// ------------------------------------------------------------------------------------------------------------------
// The food itself: one heap per food, drawn into any dome. Used in the dishes, the recipe card and the big bowl.

const TONE: Record<Food, { base: string; shade: string }> = {
  rice: { base: '#FFFBF2', shade: '#EFE3CF' },
  lentils: { base: '#9A5E38', shade: '#7E4A2C' },
  pasta: { base: '#F7C95A', shade: '#E2A93A' },
  sauce: { base: '#F0584A', shade: '#D23F3A' },
  onions: { base: '#B87A36', shade: '#9C6328' },
}

function Texture({ food, cx, base, rx, h, seed, w = 1, front = 0.2 }: { food: Food; cx: number; base: number; rx: number; h: number; seed: number; w?: number; front?: number }) {
  if (food === 'rice')
    return (
      <g>
        {inDome(Math.round(rx * 0.45), seed, cx, base, rx, h).map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={3.4 * w} ry={1.7 * w} transform={`rotate(${r * 180 - 90} ${x} ${y})`} fill="#fff" stroke="#E0D0B6" strokeWidth={0.9 * w} />
        ))}
      </g>
    )
  if (food === 'lentils')
    return (
      <g>
        {inDome(Math.round(rx * 1.3), seed, cx, base, rx, h, 3, front).map(([x, y, r], i) => (
          <Lentil key={i} x={x} y={y} r={r} w={w} />
        ))}
      </g>
    )
  if (food === 'pasta')
    return (
      <g>
        {inDome(Math.round(rx * 0.3), seed, cx, base, rx, h, 8, front).map(([x, y, r], i) => (
          <Macaroni key={i} x={x} y={y} a={r * 360} w={w} />
        ))}
      </g>
    )
  if (food === 'sauce')
    return (
      <g>
        <path d={`M${cx - rx * 0.55} ${base - h * 0.55} Q${cx - rx * 0.3} ${base - h * 0.92} ${cx + rx * 0.05} ${base - h * 0.88}`} stroke="#FF9C8E" strokeWidth={5 * w} strokeLinecap="round" fill="none" />
        {inDome(Math.round(rx * 0.12), seed, cx, base, rx, h, 6).map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={2.6 * w} fill="#C2362F" opacity={0.7} />
        ))}
        <ellipse cx={cx + rx * 0.28} cy={base - h * 0.62} rx={rx * 0.1} ry={h * 0.08} fill="#FFC2B8" />
      </g>
    )
  return <Curls cx={cx} base={base} rx={rx} h={h} seed={seed} w={w} n={Math.round(rx * 0.42)} />
}

/** One brown lentil: a little flat lens with an ink edge and a shine, so a heap reads as lentils, not a brown blob. */
function Lentil({ x, y, r, w = 1 }: { x: number; y: number; r: number; w?: number }) {
  const tone = r < 0.33 ? '#B87645' : r < 0.66 ? '#A4643A' : '#C98A55'
  return (
    <g transform={`translate(${x} ${y}) rotate(${r * 60 - 30}) scale(${w})`}>
      <ellipse rx={4.4} ry={3.1} fill={tone} stroke={INK} strokeWidth={0.9} />
      <ellipse cx={-1.3} cy={-1} rx={1.5} ry={0.8} fill="#F2C99A" />
    </g>
  )
}

/** One elbow of macaroni: a fat inked tube bent in a curve, with its hollow end showing. */
function Macaroni({ x, y, a, w = 1 }: { x: number; y: number; a: number; w?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${w})`}>
      <path d="M-8 4 Q-7 -8 6 -7" stroke={INK} strokeWidth={10.5} strokeLinecap="round" fill="none" />
      <path d="M-8 4 Q-7 -8 6 -7" stroke="#FFD86B" strokeWidth={7.5} strokeLinecap="round" fill="none" />
      <path d="M-6 1 Q-5 -5 1 -5.5" stroke="#FFF0B8" strokeWidth={2} strokeLinecap="round" fill="none" />
      <ellipse cx={6.5} cy={-7} rx={2.6} ry={4.4} fill="#FFE69A" stroke={INK} strokeWidth={1.4} />
      <ellipse cx={6.7} cy={-7} rx={1.2} ry={2.4} fill="#B97A14" />
    </g>
  )
}

/** Crispy fried onions: a tangle of golden-brown onion rings. */
function Curls({ cx, base, rx, h, seed, w = 1, n }: { cx: number; base: number; rx: number; h: number; seed: number; w?: number; n: number }) {
  return (
    <g>
      {inDome(n, seed, cx, base, rx, h, 2).map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r * 180 - 90}) scale(${w})`}>
          <ellipse rx={7} ry={4.6} fill="none" stroke={INK} strokeWidth={4.8} />
          <ellipse rx={7} ry={4.6} fill="none" stroke={i % 3 ? '#F0B455' : '#DB9640'} strokeWidth={2.6} />
          <path d="M-5.5 -2 Q-2 -4.6 3 -4.2" stroke="#FFD991" strokeWidth={1.2} strokeLinecap="round" fill="none" />
        </g>
      ))}
    </g>
  )
}

/** The food that pokes out over a heap's top edge, so its outline is bumpy like the real thing, not a smooth dome. */
function Rim({ food, cx, base, rx, h, seed, w = 1 }: { food: Food; cx: number; base: number; rx: number; h: number; seed: number; w?: number }) {
  if (food !== 'lentils' && food !== 'pasta' && food !== 'onions') return null
  const n = food === 'lentils' ? Math.round(rx * 0.28) : food === 'pasta' ? Math.round(rx * 0.1) : Math.round(rx * 0.14)
  const pts = Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n * 1.7 - 0.85 + (rand(i, seed + 5) - 0.5) * 0.08
    return [cx + t * rx, base - h * (1 - t * t) + 1.5 * w, rand(i, seed + 6)] as const
  })
  return (
    <g>
      {pts.map(([x, y, r], i) =>
        food === 'lentils' ? <Lentil key={i} x={x} y={y} r={r} w={w} /> : food === 'pasta' ? <Macaroni key={i} x={x} y={y} a={r * 360} w={w} /> : <Curls key={i} cx={x} base={y + 4} rx={6} h={6} seed={seed + i} w={w} n={1} />,
      )}
    </g>
  )
}

/** A heap of one food in a dome, with its shade on the right and its ink line. */
export function Heap({ food, cx, base, rx, h, seed = 1, w = 1, line = 3, front }: { food: Food; cx: number; base: number; rx: number; h: number; seed?: number; w?: number; line?: number; front?: number }) {
  const id = useId()
  const d = dome(cx, base, rx, h, front)
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={TONE[food].base} />
      <g clipPath={`url(#${id})`}>
        <ellipse cx={cx + rx * 0.78} cy={base} rx={rx * 0.5} ry={h * 1.1} fill={TONE[food].shade} />
        <Texture food={food} cx={cx} base={base} rx={rx} h={h} seed={seed} w={w} front={front} />
      </g>
      <path d={d} fill="none" {...ink(line)} />
      <Rim food={food} cx={cx} base={base} rx={rx} h={h} seed={seed} w={w} />
    </g>
  )
}

// ------------------------------------------------------------------------------------------------------------------
// The five dishes on the counter (120 x 100, standing on y = 94).

const BOWL_TONE: Record<'rice' | 'lentils' | 'pasta', [string, string, string, string]> = {
  rice: ['#B9A6F5', '#937EE0', '#DDD2FF', '#FFF3E4'],
  lentils: ['#3FC1CF', '#1F9CB3', '#8FE3EA', '#FFF3E4'],
  pasta: ['#FF8FB8', '#E7699C', '#FFC4DA', '#FFF3E4'],
}

function SmallBowl({ food }: { food: 'rice' | 'lentils' | 'pasta' }) {
  const [base, shade, light, band] = BOWL_TONE[food]
  const body = 'M8 50 Q60 64 112 50 C112 76 90 88 60 88 C30 88 8 76 8 50Z'
  return (
    <g>
      <path d="M42 84 H78 L81 93 H39Z" fill={shade} {...ink()} />
      <Heap food={food} cx={60} base={54} rx={50} h={34} seed={food.length} />
      <path d={body} fill={base} />
      <path d="M86 57 Q100 55 112 50 C112 76 92 87 70 88 C88 80 94 68 86 57Z" fill={shade} />
      <path d="M12 64 Q60 78 108 64" stroke={band} strokeWidth={6} fill="none" />
      {[24, 42, 60, 78, 96].map((x) => (
        <circle key={x} cx={x} cy={66 + (Math.abs(60 - x) < 20 ? 4 : 2)} r={2.2} fill={shade} />
      ))}
      <path d="M8 50 Q60 64 112 50" stroke={light} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={body} fill="none" {...ink()} />
    </g>
  )
}

/** A cream jug of tomato sauce, with a tomato beside it. */
function SauceJug() {
  return (
    <g>
      <path d="M46 38 C24 36 22 66 40 72" fill="none" {...ink(10)} />
      <path d="M46 38 C24 36 22 66 40 72" fill="none" stroke="#FFF3E4" strokeWidth={4.5} strokeLinecap="round" />
      <path d="M80 22 L99 15 Q96 25 83 31Z" fill="#FFF3E4" {...ink()} />
      <path d="M48 20 H82 Q85 29 80 36 C97 46 99 72 88 85 Q84 92 74 92 H52 Q42 92 38 85 C28 72 30 46 46 36 Q42 29 48 20Z" fill="#FFF3E4" />
      <path d="M72 36 C92 44 98 72 86 86 Q82 92 74 92 H66 C84 82 88 56 72 36Z" fill="#F1DCC3" />
      <path d="M34 62 Q63 72 94 62 L95 70 Q63 81 33 70Z" fill="#3FC1CF" />
      {[42, 54, 66, 78, 88].map((x) => (
        <circle key={x} cx={x} cy={67.5 + (Math.abs(64 - x) < 16 ? 2 : 0)} r={1.9} fill="#fff" />
      ))}
      <ellipse cx={65} cy={21} rx={16} ry={4.5} fill="#F0584A" {...ink(2.4)} />
      <path d="M95 17 Q99 24 97 32 Q95 36 93 32 Q92 26 95 17Z" fill="#F0584A" {...ink(2.2)} />
      <path d="M48 20 H82 Q85 29 80 36 C97 46 99 72 88 85 Q84 92 74 92 H52 Q42 92 38 85 C28 72 30 46 46 36 Q42 29 48 20Z" fill="none" {...ink()} />
      {/* the tomato */}
      <circle cx={25} cy={80} r={14} fill="#F0584A" {...ink()} />
      <path d="M33 72 A12 12 0 0 1 34 90 A14 14 0 0 0 33 72Z" fill="#D23F3A" />
      <ellipse cx={19} cy={75} rx={4} ry={2.6} fill="#FF9C8E" transform="rotate(-30 19 75)" />
      <path d="M25 67 l-6 -3 l5 0 l1 -5 l2 5 l5 -1 l-4 4Z" fill="#5DBB7A" {...ink(1.8)} />
    </g>
  )
}

/** A woven basket heaped with crispy fried onions. */
function OnionBasket() {
  return (
    <g>
      <Heap food="onions" cx={60} base={52} rx={48} h={32} seed={9} />
      <Curls cx={60} base={30} rx={30} h={8} seed={21} n={6} />
      <path d="M10 50 H110 L100 86 Q98 91 92 91 H28 Q22 91 20 86Z" fill="#E3B06A" />
      <path d="M80 50 H110 L100 86 Q98 91 92 91 H76 Q86 72 80 50Z" fill="#C98E45" />
      <path d="M13 62 H107 M16 74 H104" stroke="#C98E45" strokeWidth={3} />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${20 + i * 10} 52 l3 9 M${22 + i * 9.5} 64 l-3 9 M${24 + i * 9} 76 l3 9`} stroke="#F5CE8E" strokeWidth={2.6} strokeLinecap="round" />
      ))}
      <path d="M10 50 H110 L100 86 Q98 91 92 91 H28 Q22 91 20 86Z" fill="none" {...ink()} />
      <rect x={5} y={44} width={110} height={11} rx={5.5} fill="#F5CE8E" {...ink()} />
      {/* a whole onion beside the basket, so it reads as onions */}
      <path d="M99 64 Q97 56 101 50 M101 64 Q104 57 109 54" stroke="#5DBB7A" strokeWidth={3} strokeLinecap="round" fill="none" />
      <path d="M100 64 C114 66 120 78 114 88 Q108 95 100 95 Q92 95 86 88 C80 78 86 66 100 64Z" fill="#C25E9E" />
      <path d="M100 64 C114 66 120 78 114 88 Q108 95 100 95 C110 86 110 72 100 64Z" fill="#9E4580" />
      <path d="M100 66 C93 72 92 84 97 93 M100 66 C106 74 106 84 103 93" stroke="#E7A6D0" strokeWidth={1.6} fill="none" />
      <ellipse cx={91} cy={76} rx={2.6} ry={4} fill="#F2C8E2" transform="rotate(20 91 76)" />
      <path d="M100 64 C114 66 120 78 114 88 Q108 95 100 95 Q92 95 86 88 C80 78 86 66 100 64Z" fill="none" {...ink(2.6)} />
    </g>
  )
}

/** One dish of the recipe, as its own picture (120 x 100). `shadow` grounds it on the counter. */
export function Dish({ food, shadow = true, style }: { food: Food; shadow?: boolean; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 120 100" style={{ ...fill, ...style }}>
      {shadow && <ellipse cx={60} cy={95} rx={44} ry={5} fill="#6B432E" opacity={0.22} />}
      {food === 'sauce' ? <SauceJug /> : food === 'onions' ? <OnionBasket /> : <SmallBowl food={food} />}
    </svg>
  )
}

/** A green tick for a done step on the recipe card. */
export function Tick({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" style={{ ...fill, ...style }}>
      <circle cx={20} cy={20} r={16} fill="#73CF86" {...ink(3)} />
      <path d="M12 21 L18 27 L29 14" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  )
}

/** The little arrow between the recipe's steps. */
export function Step({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 20 24" style={{ ...fill, ...style }}>
      <path d="M5 4 L15 12 L5 20" stroke="#C99266" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  )
}

// ------------------------------------------------------------------------------------------------------------------
// The big koshari bowl (260 x 210): its inside, then the layers she adds, then its front.

export const BOWL_VIEW = '0 0 260 210'
const RIM = { cx: 130, cy: 104, rx: 116, ry: 24 }
const BOWL_LINE = 3.6

/** Where each layer sits in the bowl: foot, half-width, height. Each is narrower and higher than the one below. */
const LAYERS: { base: number; rx: number; h: number }[] = [
  { base: 110, rx: 110, h: 30 },
  { base: 96, rx: 96, h: 32 },
  { base: 84, rx: 80, h: 34 },
  { base: 71, rx: 66, h: 26 },
  { base: 58, rx: 50, h: 26 },
]
/** Where the extra pinches of onions land on top: left, right, then the middle. */
const PINCH = [
  { cx: 104, base: 60, rx: 30, h: 18 },
  { cx: 156, base: 60, rx: 30, h: 18 },
  { cx: 130, base: 44, rx: 30, h: 16 },
]

export function BowlBack() {
  return (
    <svg viewBox={BOWL_VIEW} style={fill}>
      <ellipse cx={130} cy={202} rx={92} ry={8} fill="#6B432E" opacity={0.22} />
      <ellipse {...RIM} fill="#F7A9C7" />
      <path d={`M${RIM.cx - RIM.rx} ${RIM.cy} A${RIM.rx} ${RIM.ry} 0 0 1 ${RIM.cx + RIM.rx} ${RIM.cy} A${RIM.rx} ${RIM.ry * 0.5} 0 0 0 ${RIM.cx - RIM.rx} ${RIM.cy}Z`} fill="#E7699C" />
      <ellipse {...RIM} fill="none" {...ink(BOWL_LINE)} />
    </svg>
  )
}

/** One layer of food in the bowl (layer `i` of the recipe; extra onion pinches go on top as `pinch`). */
export function BowlLayer({ food, i, pinch = 0 }: { food: Food; i: number; pinch?: number }) {
  if (pinch) {
    const p = PINCH[Math.min(pinch, PINCH.length) - 1]
    return (
      <svg viewBox={BOWL_VIEW} style={fill}>
        <Curls cx={p.cx} base={p.base} rx={p.rx} h={p.h} seed={40 + pinch * 3} w={1.5} n={11} />
      </svg>
    )
  }
  const l = LAYERS[Math.min(i, LAYERS.length - 1)]
  return (
    <svg viewBox={BOWL_VIEW} style={fill}>
      {food === 'sauce' &&
        [-50, -26, 4, 30, 52].map((dx, k) => (
          <path key={dx} d={`M${130 + dx - 5} ${l.base} v${8 + (k % 2) * 7} a5 5 0 0 0 10 0 v${-8 - (k % 2) * 7}Z`} fill="#F0584A" {...ink(BOWL_LINE * 0.8)} />
        ))}
      <Heap food={food} cx={130} base={l.base} rx={l.rx} h={l.h} seed={i * 7 + 3} w={1.3} line={BOWL_LINE} />
    </svg>
  )
}

export function BowlFront() {
  const body = `M${RIM.cx - RIM.rx} ${RIM.cy} A${RIM.rx} ${RIM.ry} 0 0 0 ${RIM.cx + RIM.rx} ${RIM.cy} C246 160 198 192 130 192 C62 192 14 160 14 ${RIM.cy}Z`
  return (
    <svg viewBox={BOWL_VIEW} style={fill}>
      <path d="M94 186 H166 L171 201 H89Z" fill="#E7699C" {...ink(BOWL_LINE)} />
      <path d={body} fill="#FF8FB8" />
      <path d="M200 120 Q228 116 246 104 C246 160 198 192 140 192 C196 176 214 148 200 120Z" fill="#E7699C" />
      <path d={`M20 120 A112 26 0 0 0 240 120`} stroke="#FFC83D" strokeWidth={7} fill="none" />
      <path d={`M30 146 A100 28 0 0 0 230 146`} stroke="#FFF3E4" strokeWidth={10} fill="none" />
      {[48, 74, 186, 212].map((x) => (
        <circle key={x} cx={x} cy={x < 130 ? 158 + (x - 48) * 0.18 : 158 + (212 - x) * 0.18} r={3} fill="#3FC1CF" />
      ))}
      <g transform="translate(97 128) scale(0.66)">
        <LotusArt pad={false} />
      </g>
      <path d="M34 122 Q44 152 70 170" stroke="#FFC4DA" strokeWidth={7} strokeLinecap="round" fill="none" />
      <path d={`M${RIM.cx - RIM.rx} ${RIM.cy} A${RIM.rx} ${RIM.ry} 0 0 0 ${RIM.cx + RIM.rx} ${RIM.cy}`} stroke="#FFC4DA" strokeWidth={6} fill="none" />
      <path d={body} fill="none" {...ink(BOWL_LINE)} />
    </svg>
  )
}

/** The bowl with its layers: each new one drops in with a bounce. */
export function KoshariBowl({ layers, pinches = 0, width }: { layers: Food[]; pinches?: number; width: string }) {
  const layer = (key: string, child: ReactNode) => (
    <motion.div key={key} initial={{ y: '-30%', scale: 0.7, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.45, duration: 0.6 }} style={{ position: 'absolute', inset: 0 }}>
      {child}
    </motion.div>
  )
  return (
    <div style={{ position: 'relative', width, aspectRatio: '260 / 210' }}>
      <div style={{ position: 'absolute', inset: 0 }}>
        <BowlBack />
      </div>
      {layers.map((f, i) => layer(`${f}${i}`, <BowlLayer food={f} i={i} />))}
      {Array.from({ length: pinches }, (_, k) => layer(`pinch${k}`, <BowlLayer food="onions" i={4} pinch={k + 1} />))}
      <div style={{ position: 'absolute', inset: 0 }}>
        <BowlFront />
      </div>
    </div>
  )
}

// ------------------------------------------------------------------------------------------------------------------
// Mint tea: the brass teapot (150 x 140) and the tea glass (70 x 110).

export const TEAPOT_VIEW = { w: 150, h: 140 }
/** The tip of the spout, in the teapot's own units. */
export const SPOUT = { x: 145, y: 43 }

/** The teapot's shadow on the counter (it stays put while the pot is lifted). */
export function TeapotShadow({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox={`0 0 ${TEAPOT_VIEW.w} ${TEAPOT_VIEW.h}`} style={{ ...fill, ...style }}>
      <ellipse cx={70} cy={133} rx={46} ry={5.5} fill="#6B432E" opacity={0.22} />
    </svg>
  )
}

export function Teapot({ style }: { style?: CSSProperties }) {
  const body = 'M70 50 C100 50 113 74 111 94 C109 116 94 126 70 126 C46 126 31 116 29 94 C27 74 40 50 70 50Z'
  return (
    <svg viewBox={`0 0 ${TEAPOT_VIEW.w} ${TEAPOT_VIEW.h}`} style={{ ...fill, ...style }}>
      <path d="M40 60 C12 54 8 98 34 106" fill="none" {...ink(11)} />
      <path d="M40 60 C12 54 8 98 34 106" fill="none" stroke="#FFC83D" strokeWidth={5} strokeLinecap="round" />
      <path d="M92 90 C110 90 116 76 124 62 C128 54 134 47 143 40 L148 46 C141 51 137 58 133 66 C125 85 118 104 96 108Z" fill="#FFC83D" {...ink()} />
      <path d="M118 80 C123 72 128 60 134 54" stroke="#FFE189" strokeWidth={3} strokeLinecap="round" fill="none" />
      <path d="M44 122 H96 L101 131 H39Z" fill="#E5A12A" {...ink()} />
      <path d={body} fill="#FFC83D" />
      <path d="M86 54 C104 62 113 78 111 96 C109 116 94 126 72 126 C96 116 104 86 86 54Z" fill="#E5A12A" />
      <path d="M30 86 Q70 100 110 86 L111 98 Q70 112 30 98Z" fill="#FF8FB8" />
      {[40, 55, 70, 85, 100].map((x) => (
        <circle key={x} cx={x} cy={93 + (Math.abs(70 - x) < 20 ? 3 : 1)} r={2.2} fill="#fff" />
      ))}
      {[48, 60, 72, 84].map((x, i) => (
        <circle key={x} cx={x} cy={i % 2 ? 72 : 68} r={2.4} fill="#FFE189" />
      ))}
      <path d="M38 80 C38 70 44 62 52 58" stroke="#FFE189" strokeWidth={5} strokeLinecap="round" fill="none" />
      <path d={body} fill="none" {...ink()} />
      <rect x={54} y={40} width={32} height={12} fill="#E5A12A" {...ink()} />
      <path d="M50 42 Q52 22 70 20 Q88 22 90 42Z" fill="#FFC83D" {...ink()} />
      <path d="M74 21 Q88 24 90 42 H80 Q80 30 74 21Z" fill="#E5A12A" />
      <rect x={45} y={38} width={50} height={8} rx={4} fill="#FFC83D" {...ink()} />
      <circle cx={70} cy={14} r={6} fill="#FF8FB8" {...ink(2.6)} />
      <path d="M58 34 Q60 28 66 26" stroke="#FFE189" strokeWidth={3} strokeLinecap="round" fill="none" />
    </svg>
  )
}

export const GLASS_VIEW = { w: 70, h: 110 }
const GLASS_TOP = 8
const GLASS_BOTTOM = 104
/** y of a fill level (0 empty, 1 to the brim) inside the glass. */
export const glassY = (level: number) => GLASS_BOTTOM - level * (GLASS_BOTTOM - GLASS_TOP)

export function TeaGlass({ level, gold, style }: { level: number; gold: number; style?: CSSProperties }) {
  const id = useId()
  const shape = `M4 ${GLASS_TOP} H66 L60 ${GLASS_BOTTOM - 4} Q59 ${GLASS_BOTTOM + 2} 52 ${GLASS_BOTTOM + 2} H18 Q11 ${GLASS_BOTTOM + 2} 10 ${GLASS_BOTTOM - 4}Z`
  const y = glassY(Math.min(1, level))
  const gy = glassY(gold)
  return (
    <svg viewBox={`0 0 ${GLASS_VIEW.w} ${GLASS_VIEW.h}`} style={{ ...fill, ...style }}>
      <defs>
        <clipPath id={id}>
          <path d={shape} />
        </clipPath>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2A54C" />
          <stop offset="1" stopColor="#C9742C" />
        </linearGradient>
      </defs>
      <ellipse cx={35} cy={GLASS_BOTTOM + 4} rx={30} ry={3.5} fill="#6B432E" opacity={0.2} />
      <path d={shape} fill="#EAF7FF" opacity={0.75} />
      <g clipPath={`url(#${id})`}>
        {level > 0 && (
          <g>
            <rect x={0} y={y} width={70} height={GLASS_BOTTOM + 4 - y} fill={`url(#${id}t)`} />
            <ellipse cx={35} cy={y} rx={34} ry={2.6} fill="#F8C27A" />
            {/* mint leaves floating on the tea */}
            <g transform={`translate(24 ${y - 1}) rotate(-24)`}>
              <path d="M0 0 C5 -6 14 -6 18 0 C14 5 5 5 0 0Z" fill="#5DBB7A" stroke="#2E7A52" strokeWidth={1.4} />
              <path d="M2 0 H15" stroke="#2E7A52" strokeWidth={1.1} />
            </g>
            <g transform={`translate(40 ${y + 1}) rotate(14)`}>
              <path d="M0 0 C4 -5 11 -5 14 0 C11 4 4 4 0 0Z" fill="#73CF86" stroke="#2E7A52" strokeWidth={1.4} />
              <path d="M2 0 H12" stroke="#2E7A52" strokeWidth={1.1} />
            </g>
          </g>
        )}
        <rect x={8} y={GLASS_BOTTOM - 6} width={54} height={10} fill="#fff" opacity={0.45} />
      </g>
      {/* the gold line to pour to, painted round the glass, with a star at its end */}
      <path d={`M3 ${gy} H67`} stroke="#FFC83D" strokeWidth={4} strokeDasharray="6 4" />
      <path d={`M71 ${gy - 6} l1.6 4.4 l4.4 1.6 l-4.4 1.6 l-1.6 4.4 l-1.6 -4.4 l-4.4 -1.6 l4.4 -1.6Z`} fill="#FFC83D" stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />
      <rect x={4} y={GLASS_TOP} width={62} height={5} fill="#FFC83D" />
      <path d={`M14 ${GLASS_TOP + 12} L18 ${GLASS_BOTTOM - 10}`} stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      <path d={shape} fill="none" {...ink(2.6)} />
    </svg>
  )
}

// The Bay of Naples with Mount Vesuvius, drawn by hand (see stage.tsx for the look). `BayArt` is the view itself (sky,
// the volcano with its two humps, the far shore, the sea): the arrival terrace, the pizzeria's window and the 1889
// street all look out on it. `NaplesBayScene` is the terrace where Lupa meets her (it also backs Italy's own story).
import { memo, useId } from 'react'
import { C, Cloud, SceneSvg } from './stage'

const fx = (n: number) => +n.toFixed(1)

/** A little sailing boat around (0, 0) on the water line. */
export function Boat({ x, y, s = 1, sail = '#fff', flip }: { x: number; y: number; s?: number; sail?: string; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-4-58L-4-8L-34-8Z" fill={sail} />
      <path d="M2-48L2-8L26-8Z" fill={sail} opacity="0.86" />
      <path d="M-40-4H34L24 10H-30Z" fill={C.terracotta} />
      <path d="M-40-4H34L32-1H-38Z" fill={C.terracottaLight} />
      <path d="M-46 12Q-30 8-14 12T18 12T44 12" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
    </g>
  )
}

/** Vesuvius around (0, 0) on the horizon: Monte Somma's shoulder on the left, the cone and its crater on the right. */
function Vesuvius() {
  return (
    <g>
      <path d="M-470 0C-360-20-290-70-230-130C-200-160-170-178-140-176C-118-175-104-160-86-150C-60-136-30-150-6-186C14-216 40-236 70-236C92-236 104-224 118-224C134-224 142-230 156-226C186-216 214-170 250-120C300-54 380-14 500 0Z" fill={C.hill} />
      <path d="M118-224C134-224 142-230 156-226C186-216 214-170 250-120C300-54 380-14 500 0H210C200-90 170-170 118-224Z" fill={C.hillShade} />
      <path d="M-140-176C-118-175-104-160-86-150C-96-110-98-60-96 0H-40C-60-60-70-110-86-150Z" fill={C.hillShade} opacity="0.55" />
      <path d="M-6-186C14-216 40-236 70-236C48-216 30-184 16-140C4-152-4-170-6-186Z" fill={C.hillLight} />
      <path d="M-230-130C-200-160-170-178-140-176C-166-160-190-130-206-96C-216-106-224-118-230-130Z" fill={C.hillLight} opacity="0.8" />
      {/* Green lower slopes and the pale town at its foot. */}
      <path d="M-470 0C-380-16-320-44-270-78C-150-46 180-44 300-64C350-24 410-8 500 0Z" fill="#A9D9C4" />
      <path d="M-330 0C-250-22-120-30 0-28C120-26 260-20 380 0Z" fill="#C4E6D2" />
      {[[-250, 14, 20], [-222, 20, 16], [-196, 12, 22], [-150, 18, 18], [-120, 12, 24], [-84, 20, 18], [-50, 14, 22], [-16, 22, 16], [16, 14, 22], [52, 20, 18], [84, 12, 24], [122, 18, 18], [156, 12, 20], [196, 18, 16], [228, 12, 18]].map(([x, h, w], i) => (
        <g key={i}>
          <rect x={x} y={-h} width={w} height={h} fill={['#FFF4E4', '#FFE2D4', '#FDEECC', '#FFD9E6'][i % 4]} />
          <rect x={x + w * 0.66} y={-h} width={w * 0.34} height={h} fill={['#F3DFC6', '#F5C7B4', '#EFD9A8', '#F4BCD0'][i % 4]} />
          {i % 3 === 0 && <path d={`M${x - 2} ${-h}L${x + w / 2} ${-h - 7}L${x + w + 2} ${-h}Z`} fill="#EE9A80" />}
        </g>
      ))}
      {/* A wisp over the crater. */}
      <path d="M96-262C84-262 82-278 94-280C96-294 116-296 122-286C132-298 154-292 152-276C164-276 168-262 156-260Z" fill="#fff" opacity="0.9" />
    </g>
  )
}

interface BayProps {
  id: string
  x0: number
  x1: number
  top: number
  horizon: number
  bottom: number
  /** Where the volcano stands, and how big. */
  vx: number
  vs?: number
  boats?: boolean
  /** Fewer clouds and no sun: for a small window. */
  small?: boolean
}

export const BayArt = memo(function BayArt({ id, x0, x1, top, horizon, bottom, vx, vs = 1, boats = true, small }: BayProps) {
  const w = x1 - x0
  const sky = horizon - top
  const sea = bottom - horizon
  const streaks: [number, number, number][] = [[0.08, 0.2, 90], [0.3, 0.12, 60], [0.52, 0.3, 110], [0.76, 0.16, 70], [0.9, 0.42, 90], [0.18, 0.5, 120], [0.44, 0.62, 80], [0.68, 0.56, 130], [0.06, 0.8, 100], [0.36, 0.86, 70], [0.84, 0.8, 110], [0.58, 0.9, 60]]
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} gradientUnits="userSpaceOnUse" x1="0" y1={top} x2="0" y2={horizon}>
          <stop offset="0" stopColor={C.sky} />
          <stop offset="0.62" stopColor={C.skyLow} />
          <stop offset="1" stopColor={C.haze} />
        </linearGradient>
        <linearGradient id={`${id}-sea`} gradientUnits="userSpaceOnUse" x1="0" y1={horizon} x2="0" y2={bottom}>
          <stop offset="0" stopColor="#8AD3EE" />
          <stop offset="0.3" stopColor={C.sea} />
          <stop offset="1" stopColor={C.seaDeep} />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFF6CC" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={x0} y={top} width={w} height={sky + 2} fill={`url(#${id}-sky)`} />
      {!small && (
        <>
          <circle cx={x0 + w * 0.16} cy={top + sky * 0.3} r={sky * 0.44} fill={`url(#${id}-sun)`} />
          <circle cx={x0 + w * 0.16} cy={top + sky * 0.3} r={sky * 0.075} fill="#FFFBE8" />
        </>
      )}
      <Cloud x={x0 + w * 0.36} y={top + sky * 0.34} s={(small ? 0.5 : 1) * 1.1} />
      <Cloud x={x0 + w * 0.86} y={top + sky * 0.24} s={(small ? 0.5 : 1) * 0.9} opacity={0.9} />
      {!small && <Cloud x={x0 + w * 0.02} y={top + sky * 0.66} s={0.8} opacity={0.8} />}
      <g transform={`translate(${fx(vx)} ${horizon}) scale(${vs})`}>
        <Vesuvius />
      </g>
      <rect x={x0} y={horizon} width={w} height={sea} fill={`url(#${id}-sea)`} />
      <rect x={x0} y={horizon} width={w} height={Math.max(3, 5 * vs)} fill="#D9F3FB" opacity="0.8" />
      {streaks.map(([px, py, len], i) => (
        <rect key={i} x={fx(x0 + w * px)} y={fx(horizon + sea * (0.1 + py * 0.86))} width={len * (0.5 + py * 0.7) * (small ? 0.5 : 1)} height={small ? 3 : 5} rx="3" fill={C.seaLight} opacity={0.5 + (i % 3) * 0.12} />
      ))}
      {boats && (
        <>
          <Boat x={x0 + w * 0.3} y={horizon + sea * 0.2} s={(small ? 0.5 : 0.8) * vs} />
          <Boat x={x0 + w * 0.84} y={horizon + sea * 0.36} s={(small ? 0.6 : 1) * vs} sail="#FFE9F1" flip />
        </>
      )}
    </g>
  )
})

/** A pastel house standing on (x, y): its right side in shade, a tiled roof, and rows of windows. */
export function House({ x, y, w, h, tone, roof = 'gable', rows = 2, cols = 2, door }: { x: number; y: number; w: number; h: number; tone: 0 | 1 | 2 | 3 | 4; roof?: 'gable' | 'flat'; rows?: number; cols?: number; door?: boolean }) {
  const [base, shade] = [[C.peach, C.peachShade], [C.butter, C.butterShade], [C.pink, C.pinkShade], [C.cream, C.creamShade], ['#FFD9B8', '#F2B78C']][tone]
  const ww = w * 0.17
  const wh = ww * 1.35
  const top = y - h
  const cellW = (w * 0.72) / cols
  const rowH = (h - (door ? wh * 1.5 : 0)) / (rows + 0.2)
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill={base} />
      <rect x={x + w * 0.72} y={top} width={w * 0.28} height={h} fill={shade} />
      {roof === 'gable' ? (
        <>
          <path d={`M${x - 8} ${top + 2}L${x + w * 0.5} ${top - w * 0.24}L${x + w + 8} ${top + 2}Z`} fill={C.terracotta} />
          <path d={`M${x + w * 0.5} ${top - w * 0.24}L${x + w + 8} ${top + 2}H${x + w * 0.66}Z`} fill={C.terracottaShade} />
        </>
      ) : (
        <>
          <rect x={x - 6} y={top - 12} width={w + 12} height={16} rx="5" fill={C.terracotta} />
          <rect x={x + w * 0.72} y={top - 12} width={w * 0.28 + 6} height={16} rx="5" fill={C.terracottaShade} />
        </>
      )}
      {Array.from({ length: rows * cols }, (_, i) => {
        const cx = x + w * 0.05 + cellW * ((i % cols) + 0.5)
        const cy = top + rowH * (Math.floor(i / cols) + 0.62)
        return (
          <g key={i}>
            <rect x={cx - ww / 2 - ww * 0.42} y={cy - wh / 2} width={ww * 0.36} height={wh} rx="2" fill={C.sage} />
            <rect x={cx + ww / 2 + ww * 0.06} y={cy - wh / 2} width={ww * 0.36} height={wh} rx="2" fill={C.sageShade} />
            <path d={`M${cx - ww / 2} ${cy + wh / 2}V${cy - wh / 2 + ww * 0.3}Q${cx} ${cy - wh / 2 - ww * 0.3} ${cx + ww / 2} ${cy - wh / 2 + ww * 0.3}V${cy + wh / 2}Z`} fill="#7FB4E4" />
            <path d={`M${cx - ww / 2} ${cy + wh / 2}V${cy - wh / 2 + ww * 0.3}Q${cx - ww * 0.3} ${cy - wh / 2 - ww * 0.1} ${cx} ${cy - wh / 2 - ww * 0.02}V${cy + wh / 2}Z`} fill="#A9D2F2" />
          </g>
        )
      })}
      {door && <path d={`M${x + w * 0.3} ${y}V${y - wh * 1.3}Q${x + w * 0.41} ${y - wh * 1.72} ${x + w * 0.52} ${y - wh * 1.3}V${y}Z`} fill={C.woodShade} />}
    </g>
  )
}

/** A lemon tree in a terracotta pot, its base at (x, y). */
export function LemonTree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-9-70H9L7-222H-7Z" fill={C.woodShade} />
      <path d="M-9-70H0L-1-222H-7Z" fill={C.wood} />
      <path d="M-52-84H52L40 0H-40Z" fill={C.terracotta} />
      <path d="M14-84H52L40 0H22Z" fill={C.terracottaShade} />
      <rect x="-60" y="-100" width="120" height="24" rx="10" fill={C.terracottaLight} />
      <path d="M22-100H50Q60-100 60-90V-86Q60-76 50-76H22Z" fill={C.terracotta} />
      {[[-62, -250, 62], [58, -262, 66], [0, -318, 76], [-40, -200, 46], [46, -206, 50]].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={i > 2 ? C.leafShade : C.leaf} />
      ))}
      <circle cx="-6" cy="-268" r="70" fill={C.leaf} />
      <path d="M-98-282C-92-340-40-386 8-392C-40-366-70-326-76-270C-86-268-94-274-98-282Z" fill={C.leafLight} />
      <path d="M118-250C112-208 80-172 40-164C80-190 96-220 98-262C106-262 114-258 118-250Z" fill={C.leafShade} />
      {[[-56, -236], [34, -300], [70, -222], [-12, -196], [-84, -292], [8, -352]].map(([cx, cy], i) => (
        <g key={i} transform={`rotate(${i * 40 - 30} ${cx} ${cy})`}>
          <ellipse cx={cx} cy={cy} rx="17" ry="13" fill={C.lemon} />
          <path d={`M${cx - 2} ${cy + 13}A17 13 0 0 0 ${cx + 17} ${cy}A22 16 0 0 1 ${cx - 2} ${cy + 13}Z`} fill={C.lemonShade} />
          <ellipse cx={cx - 6} cy={cy - 5} rx="5" ry="3" fill="#FFF6CC" />
        </g>
      ))}
    </g>
  )
}

/** Bougainvillea spilling down from (x, y). */
export function Blossoms({ x, y, s = 1, flip }: { x: number; y: number; s?: number; flip?: boolean }) {
  const dots: [number, number, number, number][] = [[0, 0, 36, 0], [44, 22, 30, 1], [-30, 40, 28, 2], [20, 66, 32, 0], [66, 74, 24, 2], [-18, 96, 26, 1], [36, 118, 27, 0], [-44, 6, 22, 1], [84, 30, 20, 0], [2, 150, 21, 2], [52, 160, 18, 1], [24, 186, 15, 0], [-24, 138, 15, 0], [70, 118, 14, 1]]
  const tones = ['#FF8FB8', '#FF6FA5', '#FFB3CF']
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {[[-44, 18, 26], [84, 50, 24], [-40, 84, 22], [78, 130, 20], [-14, 150, 20]].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? C.leafShade : C.leaf} />
      ))}
      {dots.map(([cx, cy, r, t], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={tones[t]} />
      ))}
      {dots.map(([cx, cy, r], i) => (
        <circle key={i} cx={cx - r * 0.3} cy={cy - r * 0.34} r={r * 0.24} fill="#FFD3E4" opacity="0.85" />
      ))}
    </g>
  )
}

/** A white stone balustrade from x0 to x1 with its top at y. */
export function Balustrade({ x0, x1, y, h = 78 }: { x0: number; x1: number; y: number; h?: number }) {
  const n = Math.max(2, Math.round((x1 - x0) / 46))
  const step = (x1 - x0) / n
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const cx = x0 + step * (i + 0.5)
        return i % 7 === 3 ? (
          <g key={i}>
            <rect x={cx - 22} y={y - 10} width="44" height={h + 10} rx="6" fill="#FFF8EE" />
            <rect x={cx + 6} y={y - 10} width="16" height={h + 10} rx="6" fill="#EADFD3" />
            <rect x={cx - 28} y={y - 22} width="56" height="16" rx="8" fill="#FFFDF8" />
          </g>
        ) : (
          <g key={i}>
            <path d={`M${cx - 6} ${y + 10}H${cx + 6}V${y + h * 0.3}Q${cx + 16} ${y + h * 0.56} ${cx + 7} ${y + h - 8}H${cx - 7}Q${cx - 16} ${y + h * 0.56} ${cx - 6} ${y + h * 0.3}Z`} fill="#FFF8EE" />
            <path d={`M${cx + 1} ${y + 10}H${cx + 6}V${y + h * 0.3}Q${cx + 16} ${y + h * 0.56} ${cx + 7} ${y + h - 8}H${cx + 1}Z`} fill="#EADFD3" />
          </g>
        )
      })}
      <rect x={x0 - 20} y={y} width={x1 - x0 + 40} height="16" rx="8" fill="#FFFDF8" />
      <rect x={x0 - 20} y={y + 10} width={x1 - x0 + 40} height="6" rx="3" fill="#EADFD3" />
      <rect x={x0 - 20} y={y + h - 12} width={x1 - x0 + 40} height="14" rx="5" fill="#F6ECE0" />
    </g>
  )
}

/** Big rounded paving stones from y down to `bottom`. */
export function Paving({ W, y, bottom, base = C.sandLight, slab = '#F8E2B6', far = C.sandShade }: { W: number; y: number; bottom: number; base?: string; slab?: string; far?: string }) {
  const rows: React.ReactNode[] = []
  let ry = y + 26
  let rh = 54
  for (let r = 0; ry < bottom; r++) {
    const sw = rh * 3.1
    for (let x = -((r * 97) % sw); x < W; x += sw + 14) rows.push(<rect key={`${r}-${x}`} x={fx(x)} y={fx(ry)} width={fx(sw)} height={fx(rh)} rx={rh * 0.3} fill={slab} opacity={0.55 + ((r + Math.round(x / sw)) % 3) * 0.15} />)
    ry += rh + 14
    rh *= 1.22
  }
  return (
    <g>
      <rect x="0" y={y} width={W} height={bottom - y} fill={base} />
      <rect x="0" y={y} width={W} height="16" fill={far} opacity="0.5" />
      {rows}
    </g>
  )
}

/** Stacked houses on the green hill at the left edge, around (0, y). */
function HillTown({ y, s }: { y: number; s: number }) {
  return (
    <g transform={`translate(0 ${y}) scale(${s})`}>
      <path d="M-40-470C80-470 210-400 300-290C380-196 470-80 560 40C620 120 700 300 760 520H-40Z" fill="#8AD39A" />
      <path d="M-40-470C80-470 210-400 300-290C230-340 120-372-40-380Z" fill="#A6E0AC" />
      <House x={-30} y={-330} w={110} h={104} tone={2} rows={2} cols={2} />
      <House x={96} y={-296} w={96} h={86} tone={1} roof="flat" rows={2} cols={2} />
      <circle cx="210" cy="-292" r="30" fill={C.pine} />
      <House x={-20} y={-196} w={130} h={132} tone={3} rows={2} cols={2} />
      <House x={124} y={-170} w={118} h={124} tone={0} rows={2} cols={2} />
      <House x={252} y={-150} w={92} h={98} tone={4} roof="flat" rows={2} cols={2} />
      <circle cx="372" cy="-140" r="34" fill={C.leafShade} />
      <circle cx="356" cy="-150" r="14" fill={C.leaf} />
      <House x={-30} y={-30} w={150} h={164} tone={1} rows={2} cols={2} door />
      <House x={134} y={-14} w={136} h={152} tone={2} roof="flat" rows={2} cols={2} door />
      <House x={284} y={4} w={126} h={136} tone={3} rows={2} cols={2} door />
      <House x={424} y={20} w={104} h={104} tone={0} roof="flat" rows={1} cols={2} door />
      {/* A church dome among the roofs. */}
      <g transform="translate(214 -178)">
        <path d="M-30 0A30 34 0 0 1 30 0Z" fill="#8FC9C0" />
        <path d="M6-33A30 34 0 0 1 30 0H10Z" fill="#6DAFA6" />
        <rect x="-4" y="-50" width="8" height="18" rx="3" fill="#FFF8EE" />
      </g>
    </g>
  )
}

/** The terrace over the bay where she lands: the hill town on the left, the volcano across the water, a balustrade,
 *  and a lemon tree. Friends stand on the paving at the bottom (StoryBeat's `scene`). */
export function NaplesBayScene() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <SceneSvg fill={C.sky}>
      {({ W, H }) => {
        const wide = W >= H
        const hz = H * (wide ? 0.4 : 0.46)
        const gy = H * (wide ? 0.7 : 0.66)
        const town = wide ? Math.min(1, W / 1700) : 0.6
        return (
          <>
            <BayArt id={id} x0={0} x1={W} top={0} horizon={hz} bottom={gy} vx={W * (wide ? 0.6 : 0.64)} vs={wide ? Math.min(1.05, W / 1500) : 0.7} />
            <HillTown y={hz + 36} s={town} />
            <Paving W={W} y={gy} bottom={H} />
            <Balustrade x0={-10} x1={W + 10} y={gy - 70} />
            <Blossoms x={W - (wide ? 110 : 70)} y={-10} s={wide ? 1.25 : 1} />
            <Blossoms x={W - (wide ? 250 : 170)} y={-30} s={wide ? 0.9 : 0.7} flip />
            <LemonTree x={W - (wide ? 120 : 84)} y={gy + 70} s={wide ? 0.92 : 0.74} />
            {/* A pot of red geraniums by the rail. */}
            <g transform={`translate(${wide ? 96 : 60} ${gy + 54}) scale(${wide ? 1 : 0.8})`}>
              {[[-30, -78, 22], [4, -92, 26], [34, -76, 20], [-8, -66, 20]].map(([cx, cy, r], i) => (
                <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? C.leaf : C.leafShade} />
              ))}
              {[[-34, -96], [-4, -114], [30, -98], [12, -80], [-20, -74]].map(([cx, cy], i) => (
                <g key={i}>
                  <circle cx={cx} cy={cy} r="13" fill={C.red} />
                  <circle cx={cx - 4} cy={cy - 4} r="5" fill={C.redLight} />
                </g>
              ))}
              <path d="M-40-54H40L30 0H-30Z" fill={C.terracotta} />
              <path d="M12-54H40L30 0H18Z" fill={C.terracottaShade} />
              <rect x="-46" y="-64" width="92" height="18" rx="8" fill={C.terracottaLight} />
            </g>
          </>
        )
      }}
    </SceneSvg>
  )
}

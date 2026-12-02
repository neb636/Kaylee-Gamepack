// The Trevi Fountain, drawn by hand in the flat look of the game shelf (see the pizzeria's scenes/stage.tsx): no dark
// outlines, form from a base, a shade and a light tone, light from the top left. Seen from the front at eye level:
// the palace wall with its columns and niches, Oceanus on his shell, the two sea horses, the rocks, the big basin and
// the piazza in front. `FountainDry` is the whole picture with an empty basin; `FountainWater` is the water alone
// (the pool, the falls, the foam), which fades in over it when the aqueduct's water arrives.
//
// It is drawn for the screen it is on, never stretched: the fountain is laid out around (0, 0) = the middle of the
// basin's front foot, in its own units, and `fountainLayout` places and scales it for the box.
import { motion } from 'motion/react'
import { memo, useRef, type ReactNode } from 'react'
import { useElementSize } from '../../../../../sdk'
import { Blossoms, House, LemonTree } from '../pizzeria/scenes/Bay'
import { C, Cloud } from '../pizzeria/scenes/stage'

const f = (n: number) => +n.toFixed(1)

/** Travertine and marble tones. */
const T = {
  wall: '#FDE7C6',
  wallShade: '#F4D5AA',
  wallDeep: '#E4BC8C',
  wallLight: '#FFF6E6',
  niche: '#D6A27C',
  nicheDeep: '#C18C68',
  rock: '#D9D2EA',
  rockShade: '#C0B7DC',
  rockDeep: '#A99FCD',
  rockLight: '#EFEBF8',
  marble: '#FFFDF8',
  marbleShade: '#E6DDEC',
  glass: '#A9C6E6',
  glassLight: '#C9DDF2',
  floor: '#F1E6D4',
  floorShade: '#DFCDB0',
  water: '#63CDE6',
  waterDeep: '#3FB4DB',
  waterLight: '#BFEFF8',
  fall: '#CFF2FA',
  cobble: '#EBDCCB',
  cobbleLight: '#F6ECDD',
}

/** Where the fountain's own numbers land on the screen. */
export function fountainLayout(W: number, H: number) {
  const landscape = W >= H
  const k = Math.min(W / 1160, H / (landscape ? 1090 : 1300))
  const cx = W / 2
  const gy = landscape ? H * 0.86 : H * 0.75
  const P = (x: number, y: number) => ({ x: cx + x * k, y: gy + y * k })
  return {
    landscape,
    k,
    cx,
    gy,
    P,
    /** Where coins land in the basin (hers, hers, Lupa's). */
    land: [P(-110, -92), P(130, -86), P(-270, -98)],
    /** The shell the water bursts from. */
    shell: P(0, -300),
    /** The middle of the pool and its width. */
    pool: { ...P(0, -92), w: 860 * k },
  }
}
export type FountainLayout = ReturnType<typeof fountainLayout>

/** The front rim's three curves (inner edge, outer top edge, foot), from x = -X to X. */
const RIM_X = 590
const rim = (ends: number, mid: number) => `M${-RIM_X} ${ends}Q0 ${2 * mid - ends} ${RIM_X} ${ends}`
const RIM_IN = { ends: -76, mid: -54 }
const RIM_TOP = { ends: -60, mid: -38 }
const RIM_FOOT = { ends: -20, mid: 0 }
/** The water line at the back of the basin (the foot of the rocks and of the palace). */
const BACK = -142

/** The three ledges the water steps down, under Oceanus: [lip y, half width]. */
const TIERS: [number, number][] = [[-284, 66], [-230, 108], [-176, 152]]
/** Smaller falls off the side rocks: [x, top y, width]. */
const SIDE_FALLS: [number, number, number][] = [[-262, -196, 46], [262, -196, 46], [-372, -174, 30], [372, -174, 30]]

/** A window with a pale frame, around (x, y). `top` is its hat: a pointed or a round pediment, or none. */
function Win({ x, y, w, h, top }: { x: number; y: number; w: number; h: number; top?: 'point' | 'round' }) {
  return (
    <g>
      <rect x={x - w / 2 - 7} y={y - h / 2 - 7} width={w + 14} height={h + 14} rx="3" fill={T.wallLight} />
      <rect x={x - w / 2 - 12} y={y + h / 2 + 5} width={w + 24} height="9" rx="3" fill={T.wallDeep} />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill={T.glass} />
      <rect x={x - w / 2} y={y - h / 2} width={w / 2 - 2} height={h} fill={T.glassLight} />
      <rect x={x - w / 2} y={y - 2} width={w} height="4" fill={T.wallLight} />
      {top === 'point' && <path d={`M${x - w / 2 - 14} ${y - h / 2 - 10}L${x} ${y - h / 2 - 32}L${x + w / 2 + 14} ${y - h / 2 - 10}Z`} fill={T.wallDeep} />}
      {top === 'round' && <path d={`M${x - w / 2 - 14} ${y - h / 2 - 10}Q${x} ${y - h / 2 - 44} ${x + w / 2 + 14} ${y - h / 2 - 10}Z`} fill={T.wallDeep} />}
    </g>
  )
}

/** A fluted column or a flat pilaster from y0 (top) to y1, centred on x. */
function Column({ x, w, y0, y1, flat }: { x: number; w: number; y0: number; y1: number; flat?: boolean }) {
  return (
    <g>
      <rect x={x - w / 2} y={y0} width={w} height={y1 - y0} fill={flat ? T.wall : T.wallLight} />
      <rect x={x + w * 0.16} y={y0} width={w * 0.34} height={y1 - y0} fill={T.wallShade} />
      {!flat && <path d={`M${x - w * 0.2} ${y0 + 30}V${y1 - 16}M${x} ${y0 + 30}V${y1 - 16}`} stroke={T.wallShade} strokeWidth="3" strokeLinecap="round" />}
      {/* The leafy capital and the base. */}
      <path d={`M${x - w / 2 - 8} ${y0}H${x + w / 2 + 8}L${x + w / 2 + 2} ${y0 + 26}H${x - w / 2 - 2}Z`} fill={T.wallLight} />
      <path d={`M${x + w * 0.16} ${y0}H${x + w / 2 + 8}L${x + w / 2 + 2} ${y0 + 26}H${x + w * 0.16}Z`} fill={T.wallDeep} />
      <circle cx={x - w / 2 - 4} cy={y0 + 9} r="7" fill={T.wallLight} />
      <circle cx={x + w / 2 + 4} cy={y0 + 9} r="7" fill={T.wallDeep} />
      <rect x={x - w / 2 - 6} y={y1 - 14} width={w + 12} height="14" rx="3" fill={T.wallLight} />
      <rect x={x + w * 0.16} y={y1 - 14} width={w * 0.34 + 6} height="14" rx="3" fill={T.wallDeep} />
    </g>
  )
}

/** A little standing statue with its feet on (x, y), h tall. */
function Statue({ x, y, h, flip }: { x: number; y: number; h: number; flip?: boolean }) {
  const s = h / 120
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-19 0C-23-40-17-70-13-86H13C17-70 23-40 19 0Z" fill={T.marble} />
      <path d="M4-86H13C17-70 23-40 19 0H6C10-30 9-60 4-86Z" fill={T.marbleShade} />
      <path d="M-13-80C-26-74-30-60-24-48" fill="none" stroke={T.marble} strokeWidth="9" strokeLinecap="round" />
      <path d="M-14-70L16-56L17-44L-17-58Z" fill={T.marbleShade} />
      <circle cx="0" cy="-100" r="13" fill={T.marble} />
      <path d="M-13-104C-13-120 13-120 13-104C8-112-8-112-13-104Z" fill={T.marbleShade} />
    </g>
  )
}

/** A sea horse rearing out of the rocks, its chest on (0, 0), facing left; about 130 tall. */
function SeaHorse() {
  return (
    <g>
      {/* A wing behind. */}
      <path d="M26-62C46-96 78-104 96-96C84-84 80-70 62-58C52-50 38-50 26-62Z" fill={T.marbleShade} />
      <path d="M30-64C48-88 70-94 84-90C72-80 66-70 54-62C46-56 38-56 30-64Z" fill={T.marble} />
      {/* Body, neck and head. */}
      <path d="M52 6C60-28 48-62 24-76L10-104C4-126-18-136-34-124L-36-140L-46-122C-62-116-76-100-82-86C-86-76-78-68-68-72C-58-76-50-82-42-86C-38-70-36-56-40-44C-48-28-46-10-38 6Z" fill={T.marble} />
      <path d="M52 6C60-28 48-62 24-76L10-104C14-80 20-60 18-40C16-22 12-6 8 6Z" fill={T.marbleShade} />
      {/* Mane. */}
      {[[8, -112], [16, -96], [24, -80], [-6, -124]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="11" fill={T.marbleShade} />
      ))}
      <path d="M-34-124C-30-116-30-108-36-104C-40-110-40-118-34-124Z" fill={T.marbleShade} />
      {/* Two front legs pawing the air. */}
      <path d="M-34-36C-56-44-72-34-72-16" fill="none" stroke={T.marble} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-30-14C-48-16-60-8-60 6" fill="none" stroke={T.marbleShade} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="-54" cy="-102" r="3.500" fill="#B79C84" />
      <circle cx="-76" cy="-80" r="2" fill="#CDB8A2" />
    </g>
  )
}

/** Oceanus on his shell, feet on (0, 0), about 190 tall. */
function Oceanus() {
  return (
    <g>
      {/* The shell. */}
      <path d="M-84 4C-88-36-48-58 0-58C48-58 88-36 84 4Z" fill={T.marble} />
      <path d="M0-58C48-58 88-36 84 4H30C40-20 28-44 0-58Z" fill={T.marbleShade} />
      <path d="M-56 2C-52-22-36-40-18-48M-22 2C-22-24-12-42 0-50M22 2C22-24 12-42 0-50M56 2C52-22 36-40 18-48" fill="none" stroke={T.rockShade} strokeWidth="4" strokeLinecap="round" />
      {/* His robe, body, arms and bearded head. */}
      <path d="M-34-20C-40-64-34-104-24-128H24C34-104 40-64 34-20Z" fill={T.marble} />
      <path d="M8-128H24C34-104 40-64 34-20H12C18-56 18-96 8-128Z" fill={T.marbleShade} />
      <path d="M-28-128C-32-158-26-184 0-186C26-184 32-158 28-128Z" fill={T.marble} />
      <path d="M-30-150L30-126L32-98L-34-124Z" fill={T.marbleShade} />
      <path d="M-26-172C-52-170-70-158-80-138" fill="none" stroke={T.marble} strokeWidth="15" strokeLinecap="round" />
      <path d="M26-172C46-162 48-142 32-130" fill="none" stroke={T.marbleShade} strokeWidth="15" strokeLinecap="round" />
      <circle cx="0" cy="-206" r="20" fill={T.marble} />
      {/* Wavy hair on top, a big round beard below. */}
      <path d="M-22-208C-26-238 26-238 22-208C18-216 12-220 6-216C2-222-4-222-8-216C-14-220-18-214-22-208Z" fill={T.marbleShade} />
      <path d="M-19-200C-22-178-10-166 0-166C10-166 22-178 19-200C12-192 6-194 0-190C-6-194-12-192-19-200Z" fill={T.marbleShade} />
      <circle cx="-7" cy="-205" r="2.400" fill="#A8937E" />
      <circle cx="7" cy="-205" r="2.400" fill="#A8937E" />
    </g>
  )
}

/** The palace wall behind the fountain. */
function Palace() {
  const wing = (side: 1 | -1) => (
    <g>
      {[330, 458].map((x) => (
        <g key={x}>
          <Win x={side * x} y={-600} w={44} h={44} />
          <Win x={side * x} y={-470} w={50} h={92} top={x === 330 ? 'point' : 'round'} />
          <Win x={side * x} y={-318} w={50} h={78} />
        </g>
      ))}
      {[268, 394, 520].map((x) => (
        <Column key={x} x={side * x} w={26} y0={-660} y1={-240} flat />
      ))}
    </g>
  )
  return (
    <g>
      {/* The wings: wall, a banded base, windows and pilasters. */}
      <rect x="-540" y="-668" width="1080" height={668 + BACK} fill={T.wall} />
      <rect x="-540" y="-240" width="1080" height={240 + BACK} fill={T.wallShade} />
      <path d="M-540-206H540M-540-172H540" stroke={T.wallDeep} strokeWidth="4" />
      <rect x="-540" y="-246" width="1080" height="10" fill={T.wallLight} />
      {wing(-1)}
      {wing(1)}
      {/* Their cornice and the balustrade on the roof. */}
      {Array.from({ length: 36 }, (_, i) => -536 + i * 30).map((x) => (Math.abs(x + 4) > 262 ? <rect key={x} x={x} y="-716" width="12" height="30" rx="5" fill={T.wallShade} /> : null))}
      <rect x="-548" y="-724" width="1096" height="10" rx="3" fill={T.wallLight} />
      <rect x="-552" y="-690" width="1104" height="24" fill={T.wallLight} />
      <rect x="-552" y="-676" width="1104" height="10" fill={T.wallDeep} />

      {/* The middle: taller, with four great columns and the attic on top. */}
      <rect x="-262" y="-790" width="524" height={790 + BACK} fill={T.wall} />
      <rect x="150" y="-790" width="112" height={790 + BACK} fill={T.wallShade} opacity="0.55" />
      {/* The big niche with its patterned half dome. */}
      <path d="M-94-284V-480A94 94 0 0 1 94-480V-284Z" fill={T.niche} />
      <path d="M-94-284V-480A94 94 0 0 1 0-574C-44-560-66-524-66-480V-284Z" fill={T.nicheDeep} />
      {[[-48, -500], [-16, -526], [16, -526], [48, -500], [-34, -468], [0, -486], [34, -468]].map(([x, y], i) => (
        <rect key={i} x={x - 9} y={y - 9} width="18" height="18" rx="4" fill={T.wallShade} opacity="0.7" />
      ))}
      <path d="M-94-284V-480A94 94 0 0 1 94-480V-284" fill="none" stroke={T.wallLight} strokeWidth="12" />
      {/* Side niches with their statues, and the carved pictures above. */}
      {[-180, 180].map((x) => (
        <g key={x}>
          <path d={`M${x - 34} -300V-470A34 34 0 0 1 ${x + 34} -470V-300Z`} fill={T.niche} />
          <path d={`M${x - 34} -300V-470A34 34 0 0 1 ${x} -504C${x - 14} -496 ${x - 20} -484 ${x - 20} -470V-300Z`} fill={T.nicheDeep} />
          <Statue x={x} y={-304} h={132} flip={x > 0} />
          <rect x={x - 40} y="-622" width="80" height="84" rx="6" fill={T.wallLight} />
          <rect x={x - 32} y="-614" width="64" height="68" rx="4" fill={T.wallShade} />
          <circle cx={x - 12} cy="-590" r="9" fill={T.wallLight} />
          <path d={`M${x - 24} -552C${x - 24} -574 ${x} -574 ${x} -552Z M${x + 2} -552C${x + 2} -584 ${x + 26} -584 ${x + 26} -552Z`} fill={T.wallLight} />
          <circle cx={x + 14} cy="-594" r="8" fill={T.wallLight} />
        </g>
      ))}
      {[-236, -124, 124, 236].map((x) => (
        <Column key={x} x={x} w={38} y0={-664} y1={-284} />
      ))}
      {/* The beam over the columns, the attic with its panel, four statues and the crest. */}
      <rect x="-276" y="-704" width="552" height="42" fill={T.wallLight} />
      <rect x="-276" y="-678" width="552" height="16" fill={T.wallDeep} />
      <rect x="-104" y="-776" width="208" height="58" rx="5" fill={T.wallLight} />
      <rect x="-94" y="-767" width="188" height="40" rx="4" fill={T.wallShade} />
      {[-236, -124, 124, 236].map((x) => (
        <Statue key={x} x={x} y={-704} h={74} flip={x > 0} />
      ))}
      <rect x="-272" y="-800" width="544" height="14" rx="4" fill={T.wallLight} />
      <rect x="-272" y="-792" width="544" height="6" fill={T.wallDeep} />
      <path d="M-78-800C-76-830-48-838-30-826L-24-800Z M78-800C76-830 48-838 30-826L24-800Z" fill={T.marbleShade} />
      <path d="M-30-800C-36-830-22-852 0-852C22-852 36-830 30-800Z" fill={T.marble} />
      <path d="M-18-806C-22-826-12-840 0-840C12-840 22-826 18-806Z" fill={C.gold} />
      <path d="M0-840C12-840 22-826 18-806H2C8-818 6-832 0-840Z" fill="#EBA123" />
      <path d="M-14-852L-10-866L-4-856L0-868L4-856L10-866L14-852Z" fill={C.gold} />
    </g>
  )
}

/** A round boulder standing on (x, y). */
function Boulder({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-70 0C-76-34-50-50-30-44C-18-62 22-62 32-42C54-48 76-30 70 0Z" fill={T.rock} />
      <path d="M32-42C54-48 76-30 70 0H34C46-14 44-30 32-42Z" fill={T.rockShade} />
      <path d="M-58-20C-54-32-44-38-32-36M-16-50C-8-56 4-56 12-52" fill="none" stroke={T.rockLight} strokeWidth="7" strokeLinecap="round" />
    </g>
  )
}

/** The rocks under Oceanus, with the three bowls the water steps down. */
function Rocks() {
  const B = BACK
  return (
    <g>
      <path d={`M-404 ${B}C-416-200-386-238-350-232C-346-278-300-302-262-284C-240-320-180-332-140-306L-128-292H128L140-306C180-332 240-320 262-284C300-302 346-278 350-232C386-238 416-200 404 ${B}Z`} fill={T.rock} />
      {/* The shaded right side, a lit top on the left, and the dark gully in the middle. */}
      <path d={`M140-306C180-332 240-320 262-284C300-302 346-278 350-232C386-238 416-200 404 ${B}H330C340-196 322-238 282-250C252-262 230-250 214-224C200-260 176-290 140-306Z`} fill={T.rockShade} />
      <path d={`M-262-284C-240-320-180-332-140-306L-128-292C-162-296-190-280-202-250C-216-264-240-272-262-284Z`} fill={T.rockLight} opacity="0.8" />
      <path d="M-388-196C-380-214-366-222-350-220M-340-246C-330-270-304-282-278-276" fill="none" stroke={T.rockLight} strokeWidth="9" strokeLinecap="round" />
      <path d={`M-128-292H128L176-200V${B}H-176V-200Z`} fill={T.rockShade} />
      <rect x="-44" y="-284" width="88" height={B + 284} fill={T.rockDeep} />
      {/* The bowls: a round belly under a pale lip. */}
      {TIERS.map(([y, w], i) => (
        <g key={i}>
          <path d={`M${-w} ${y}Q0 ${y + 84} ${w} ${y}Z`} fill="#E4DFF1" />
          <path d={`M${w * 0.2} ${y + 38}Q${w * 0.72} ${y + 30} ${w} ${y}Q${w * 0.5} ${y + 40} 0 ${y + 42}Z`} fill={T.rockDeep} opacity="0.7" />
          <rect x={-w - 12} y={y - 7} width={w * 2 + 24} height="18" rx="9" fill={T.rockLight} />
          <rect x={w * 0.3} y={y - 7} width={w * 0.7 + 12} height="18" rx="9" fill={T.rockShade} />
        </g>
      ))}
    </g>
  )
}

/** The basin's front wall. */
function Rim({ x0, x1 }: { x0: number; x1: number }) {
  const top = `${rim(RIM_IN.ends, RIM_IN.mid)}L${RIM_X} ${RIM_TOP.ends}Q0 ${2 * RIM_TOP.mid - RIM_TOP.ends} ${-RIM_X} ${RIM_TOP.ends}Z`
  const face = `${rim(RIM_TOP.ends, RIM_TOP.mid)}L${RIM_X} ${RIM_FOOT.ends}Q0 ${2 * RIM_FOOT.mid - RIM_FOOT.ends} ${-RIM_X} ${RIM_FOOT.ends}Z`
  // Joints between the wall's stones, following the curve.
  const yAt = (c: { ends: number; mid: number }, x: number) => c.mid + (c.ends - c.mid) * (x / RIM_X) ** 2
  const joints = Array.from({ length: 11 }, (_, i) => -500 + i * 100)
    .map((x) => `M${x} ${f(yAt(RIM_TOP, x) + 6)}V${f(yAt(RIM_FOOT, x) - 4)}`)
    .join('')
  return (
    <g>
      {/* On a wide screen the wall runs on, straight, to both edges. */}
      {[[x0, -RIM_X - x0 + 1], [RIM_X - 1, x1 - RIM_X + 1]].map(([x, w], i) =>
        w <= 0 ? null : (
        <g key={i}>
          <rect x={x} y={RIM_TOP.ends} width={w} height={RIM_FOOT.ends - RIM_TOP.ends} fill={T.wallShade} />
          <rect x={x} y={RIM_FOOT.ends - 12} width={w} height="8" fill={T.wallDeep} />
          <rect x={x} y={RIM_IN.ends} width={w} height={RIM_TOP.ends - RIM_IN.ends} fill={T.wallLight} />
        </g>
        ),
      )}
      <path d={face} fill={T.wallShade} />
      <path d={joints} stroke={T.wallDeep} strokeWidth="4" strokeLinecap="round" />
      <path d={`${rim(RIM_FOOT.ends - 8, RIM_FOOT.mid - 8)}`} fill="none" stroke={T.wallDeep} strokeWidth="8" />
      <path d={top} fill={T.wallLight} />
    </g>
  )
}

/** The piazza's paving in front, rows of stones that get bigger toward her. */
function Paving({ x0, x1, bottom }: { x0: number; x1: number; bottom: number }) {
  const rows: ReactNode[] = []
  let y = 16
  for (let r = 0; y < bottom; r++) {
    const h = 26 + r * 9
    const w = 84 + r * 22
    for (let x = x0 - (r % 2 ? w / 2 : 0); x < x1; x += w + 8) rows.push(<rect key={`${r}-${f(x)}`} x={f(x)} y={y} width={w} height={h} rx="10" fill={(Math.round(x / w) + r) % 3 ? T.cobbleLight : '#F1E3D1'} />)
    y += h + 8
  }
  return (
    <g>
      <rect x={x0} y={-30} width={x1 - x0} height={bottom + 40} fill={T.cobble} />
      {rows}
    </g>
  )
}

/** Sky, the street's houses at the sides, the palace, the rocks with their statues, the dry basin and the piazza. */
export const FountainDry = memo(function FountainDry({ W, H }: { W: number; H: number }) {
  const { k, cx, gy } = fountainLayout(W, H)
  const x0 = -cx / k - 4
  const x1 = (W - cx) / k + 4
  const top = -gy / k - 4
  const bottom = (H - gy) / k + 4
  const street = BACK + 50
  const houses: ReactNode[] = []
  // Pastel houses down the street at both sides, as many as the screen is wide.
  for (let i = 0, x = 500; x < x1 + 40; i++) {
    const w = 210 + (i % 2) * 40
    const h = 600 - (i % 3) * 70
    houses.push(<House key={`r${i}`} x={x} y={street} w={w} h={h} tone={([2, 1, 0, 3] as const)[i % 4]} rows={4} cols={2} roof={i % 2 ? 'gable' : 'flat'} />)
    houses.push(<House key={`l${i}`} x={-x - w} y={street} w={w} h={h - 30} tone={([0, 3, 2, 1] as const)[i % 4]} rows={4} cols={2} roof={i % 2 ? 'flat' : 'gable'} />)
    x += w
  }
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, display: 'block' }} aria-hidden>
      <defs>
        <linearGradient id="trevi-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={gy - 300 * k}>
          <stop offset="0" stopColor={C.sky} />
          <stop offset="0.7" stopColor={C.skyLow} />
          <stop offset="1" stopColor={C.haze} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#trevi-sky)" />
      <g transform={`translate(${f(cx)} ${f(gy)}) scale(${k})`}>
        <Cloud x={x0 + (x1 - x0) * 0.14} y={Math.max(top + 150, -900)} s={1.5} />
        <Cloud x={x0 + (x1 - x0) * 0.86} y={Math.max(top + 250, -820)} s={1.2} opacity={0.9} />
        <Cloud x={x0 + (x1 - x0) * 0.6} y={top + 110} s={1} opacity={0.85} />
        {houses}
        <Blossoms x={-600} y={-470} s={0.9} />
        <Blossoms x={640} y={-430} s={0.8} flip />
        <Palace />
        {/* The empty basin: a pale stone floor, a shadow under the rocks, a few dry leaves. */}
        <rect x={x0} y={BACK} width={x1 - x0} height={-BACK - 20} fill={T.floor} />
        <rect x={x0} y={BACK} width={x1 - x0} height="16" fill={T.floorShade} />
        <ellipse cx="0" cy={BACK + 14} rx="440" ry="16" fill={T.floorShade} />
        {[[-250, -100, 20], [-60, -84, -30], [180, -98, 50], [340, -92, -10], [-400, -96, 70]].map(([x, y, a], i) => (
          <path key={i} d="M-11 0Q0-9 11 0Q0 9-11 0Z" transform={`translate(${x} ${y}) rotate(${a})`} fill={i % 2 ? '#E8B36A' : '#C9C27A'} />
        ))}
        <Rocks />
        <g transform="translate(-236 -190)">
          <SeaHorse />
        </g>
        <g transform="translate(236 -190) scale(-1 1)">
          <SeaHorse />
        </g>
        {[[-262, 1], [262, 1], [-372, 0.6], [372, 0.6]].map(([x, s]) => (
          <Boulder key={x} x={x} y={BACK + 6} s={s} />
        ))}
        <g transform="translate(0 -292)">
          <Oceanus />
        </g>
        <Paving x0={x0} x1={x1} bottom={bottom} />
        <Rim x0={x0} x1={x1} />
        {x1 > 690 && (
          <>
            <LemonTree x={-RIM_X - 50} y={10} s={0.55} />
            <LemonTree x={RIM_X + 50} y={10} s={0.55} />
          </>
        )}
      </g>
    </svg>
  )
})

/** Water streaking down one fall: its own little layer, moved as a whole so nothing else is drawn again. */
function Streaks({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const n = Math.max(2, Math.round(w / 9))
  const period = 26
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden' }}>
      <motion.svg width={w} height={h + period} animate={{ y: [-period, 0] }} transition={{ repeat: Infinity, duration: 0.5, ease: 'linear' }} style={{ display: 'block', willChange: 'transform' }}>
        {Array.from({ length: n }, (_, i) => (
          <path key={i} d={`M${f(((i + 0.5) * w) / n)} ${-(i % 3) * 9}V${h + period}`} stroke="#fff" strokeWidth={Math.max(1.5, w / n / 4)} strokeDasharray={`${period * 0.5} ${period * 0.5}`} strokeLinecap="round" opacity={0.75} />
        ))}
      </motion.svg>
    </div>
  )
}

/** The water: the full pool, the falls down the ledges and off the side rocks, the foam at their feet. */
export const FountainWater = memo(function FountainWater({ W, H }: { W: number; H: number }) {
  const { k, cx, gy, P } = fountainLayout(W, H)
  const x0 = -cx / k - 4
  const x1 = (W - cx) / k + 4
  const falls: [number, number, number, number][] = [
    ...TIERS.map(([y, w], i): [number, number, number, number] => [-w + 10, y + 6, w * 2 - 20, (TIERS[i + 1]?.[0] ?? BACK + 8) - y - 6]),
    ...SIDE_FALLS.map(([x, y, w]): [number, number, number, number] => [x - w / 2, y, w, BACK + 6 - y]),
  ]
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, display: 'block' }}>
        <defs>
          <linearGradient id="trevi-pool" gradientUnits="userSpaceOnUse" x1="0" y1={BACK} x2="0" y2={RIM_IN.mid}>
            <stop offset="0" stopColor="#8FDDEE" />
            <stop offset="0.4" stopColor={T.water} />
            <stop offset="1" stopColor={T.waterDeep} />
          </linearGradient>
        </defs>
        <g transform={`translate(${f(cx)} ${f(gy)}) scale(${k})`}>
          <path d={`M${x0} ${BACK}H${x1}V${RIM_IN.ends}H${RIM_X}Q0 ${2 * RIM_IN.mid - RIM_IN.ends} ${-RIM_X} ${RIM_IN.ends}H${x0}Z`} fill="url(#trevi-pool)" />
          {[[-420, -116, 90], [-180, -104, 120], [60, -110, 70], [300, -118, 110], [470, -100, 60], [-330, -84, 70], [210, -80, 90], [-40, -70, 60]].map(([x, y, w], i) => (
            <rect key={i} x={x} y={y} width={w} height="6" rx="3" fill={T.waterLight} opacity={0.55 + (i % 3) * 0.15} />
          ))}
          {/* The falls. */}
          {falls.map(([x, y, w, h], i) => (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h} rx="6" fill={T.fall} />
              <rect x={x + w * 0.62} y={y} width={w * 0.38} height={h} rx="6" fill="#A9E4F4" />
            </g>
          ))}
          {/* Water lying in each ledge, the spouts beside the shell, and foam where the falls land. */}
          {TIERS.map(([y, w], i) => (
            <rect key={i} x={-w} y={y - 4} width={w * 2} height="10" rx="5" fill={T.water} />
          ))}
          {TIERS.slice(1).map(([y, w], i) => (
            <g key={i}>
              {[-0.7, -0.25, 0.25, 0.7].map((d) => (
                <ellipse key={d} cx={d * w} cy={y - 6} rx={w * 0.2} ry="9" fill="#fff" opacity="0.9" />
              ))}
            </g>
          ))}
          {[[0, 190, 20], [-120, 60, 13], [120, 60, 13], [-262, 44, 13], [262, 44, 13], [-338, 32, 11], [338, 32, 11]].map(([x, rx, ry], i) => (
            <g key={i}>
              <ellipse cx={x} cy={BACK + 10} rx={rx} ry={ry} fill="#fff" opacity="0.92" />
              <ellipse cx={x} cy={BACK + 24} rx={rx * 1.16} ry={ry * 0.5} fill="none" stroke="#fff" strokeWidth="4" opacity="0.6" />
            </g>
          ))}
        </g>
      </svg>
      {falls.map(([x, y, w, h], i) => {
        const p = P(x, y)
        return <Streaks key={i} x={p.x} y={p.y} w={w * k} h={h * k} />
      })}
    </div>
  )
})

/** The dry fountain filling whatever box it is in (the story's backdrop). */
export function TreviDryScene() {
  const ref = useRef<HTMLDivElement>(null)
  const { width, height } = useElementSize(ref)
  return (
    <div ref={ref} aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: C.skyLow, willChange: 'transform' }}>
      {width > 0 && <FountainDry W={width} H={height} />}
    </div>
  )
}

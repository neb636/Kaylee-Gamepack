// What she plays with in the Olive Grove, drawn by hand (docs/art.md: no generated pictures in this level). These keep
// Italy's brown ink line (../../STYLE.md), like the puppets and the olives, so they stand out from the flat scenery.
// Every one is a straight-on side view and fills its box; the boxes keep the sizes the level's layout numbers expect.
import { memo, type CSSProperties, type ReactNode } from 'react'
import { INK } from '../../puppets/ink'

const box = (viewBox: string, children: ReactNode, style?: CSSProperties) => (
  <svg viewBox={viewBox} aria-hidden style={{ display: 'block', width: '100%', height: '100%', overflow: 'visible', ...style }}>
    {children}
  </svg>
)

const PINK = '#FF8FB8'
const PINK_SHADE = '#EE6BA0'
const PINK_LIGHT = '#FFC4DA'
const WOOD = '#E2A066'
const WOOD_SHADE = '#CC8650'
const WOOD_LIGHT = '#EDB57C'
const CLAY = '#E9875F'
const CLAY_SHADE = '#D36D4A'
const CLAY_LIGHT = '#F8AE8C'
const STONE = '#CFC9E6'
const STONE_SHADE = '#B4ADD4'
const STONE_LIGHT = '#E7E3F5'

// --- The rake -------------------------------------------------------------------------------------------------------
const TINES = Array.from({ length: 6 }, (_, i) => {
  const y0 = 214 + i * 24.4
  const y1 = 40 + i * 94
  return `M560 ${y0}C660 ${y0} 720 ${y1} 848 ${y1}`
})

/** The pink olive rake (900 : 550): the handle on the left, six tines fanning out to the right. `halo` is a soft pale
 *  glow drawn behind it, so it stands out on the leaves without a CSS filter. */
export const Rake = memo(function Rake({ halo, style }: { halo?: boolean; style?: CSSProperties }) {
  const shape = (stroke: string, grow: number) => (
    <g fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round">
      {TINES.map((d) => (
        <path key={d} d={d} strokeWidth={44 + grow} />
      ))}
      <path d="M500 204L590 196V354L500 346Z" fill={stroke} strokeWidth={grow} />
      <rect x="436" y="196" width="68" height="158" rx="22" fill={stroke} strokeWidth={grow} />
      <rect x="16" y="216" width="440" height="118" rx="58" fill={stroke} strokeWidth={grow} />
    </g>
  )
  return box(
    '0 0 900 550',
    <>
      {halo && <g opacity="0.85">{shape('#FFF3B0', 62)}</g>}
      {shape(INK, 24)}
      {/* the wooden handle */}
      <rect x="16" y="216" width="440" height="118" rx="58" fill={WOOD} />
      <path d="M40 300Q240 318 456 296V334H74Q50 330 40 300Z" fill={WOOD_SHADE} />
      <path d="M96 246Q230 232 400 246" fill="none" stroke={WOOD_LIGHT} strokeWidth="12" strokeLinecap="round" />
      <circle cx="70" cy="275" r="17" fill="#FFF7F0" stroke={INK} strokeWidth="10" />
      {/* the pink head */}
      <path d="M500 204L590 196V354L500 346Z" fill={PINK} />
      {TINES.map((d) => (
        <path key={d} d={d} fill="none" stroke={PINK} strokeWidth="44" strokeLinecap="round" />
      ))}
      {TINES.map((d, i) => (
        <path key={d} d={d} fill="none" stroke={PINK_LIGHT} strokeWidth="10" strokeLinecap="round" strokeDasharray="150 400" strokeDashoffset="-90" transform={`translate(0 ${-9 + i * 0.5})`} />
      ))}
      <rect x="436" y="196" width="68" height="158" rx="22" fill={PINK_SHADE} />
      <rect x="436" y="196" width="68" height="158" rx="22" fill="none" stroke={INK} strokeWidth="10" />
      <rect x="450" y="212" width="14" height="60" rx="7" fill={PINK_LIGHT} />
    </>,
    style,
  )
})

// --- The mill -------------------------------------------------------------------------------------------------------
/** The mill's stone tub (992 : 661) with its wooden funnel up on the left and the brass spout on the right. The tub's
 *  rim is at 60% of the height (the millstone and the paste stand behind it); the funnel's mouth is its top edge. */
export const MillTub = memo(function MillTub({ style }: { style?: CSSProperties }) {
  return box(
    '0 0 992 661',
    <>
      {/* the chute from the funnel down into the tub */}
      <rect x="160" y="196" width="84" height="230" rx="10" fill={WOOD_SHADE} stroke={INK} strokeWidth="11" />
      <rect x="170" y="204" width="20" height="200" rx="8" fill={WOOD} />
      <rect x="146" y="290" width="112" height="44" rx="12" fill="#B9703F" stroke={INK} strokeWidth="11" />
      <circle cx="202" cy="312" r="9" fill={INK} />
      {/* the funnel: wide at the top where the olives go in */}
      <path d="M14 46H386Q400 46 394 60L304 206Q298 218 284 218H120Q106 218 100 206L10 60Q4 46 14 46Z" fill={WOOD} stroke={INK} strokeWidth="11" strokeLinejoin="round" />
      <path d="M300 46H386Q400 46 394 60L304 206Q298 218 284 218H232Q270 150 300 46Z" fill={WOOD_SHADE} />
      <path d="M46 104H352M82 162H318" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" opacity="0.5" />
      <path d="M52 76H190" fill="none" stroke={WOOD_LIGHT} strokeWidth="12" strokeLinecap="round" />
      <path d="M14 46H386Q400 46 394 60L304 206Q298 218 284 218H120Q106 218 100 206L10 60Q4 46 14 46Z" fill="none" stroke={INK} strokeWidth="11" strokeLinejoin="round" />
      <rect x="2" y="34" width="396" height="30" rx="15" fill={WOOD_LIGHT} stroke={INK} strokeWidth="11" />
      {/* the brass spout */}
      <rect x="884" y="518" width="92" height="48" rx="14" fill="#FFC83D" stroke={INK} strokeWidth="11" />
      <rect x="896" y="526" width="60" height="10" rx="5" fill="#FFE189" />
      <ellipse cx="969" cy="542" rx="6" ry="15" fill="#A8691F" />
      {/* the tub: two courses of pale stone */}
      <rect x="132" y="560" width="772" height="94" rx="24" fill={STONE_SHADE} stroke={INK} strokeWidth="11" />
      <rect x="112" y="392" width="812" height="192" rx="34" fill={STONE} stroke={INK} strokeWidth="11" />
      <path d="M146 548H890Q912 548 918 530V552Q918 578 890 578H146Q118 578 118 552V530Q124 548 146 548Z" fill={STONE_SHADE} />
      <rect x="140" y="406" width="756" height="20" rx="10" fill={STONE_LIGHT} />
      <path d="M352 432V574M662 432V574M300 588V648M520 588V648M740 588V648" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" opacity="0.45" />
      {[[210, 470, 15], [262, 520, 9], [440, 462, 11], [520, 520, 16], [600, 474, 8], [748, 500, 14], [826, 460, 9], [410, 618, 12], [640, 622, 9], [820, 614, 12], [220, 618, 9]].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.72} fill={y > 580 ? '#9F97C4' : STONE_SHADE} opacity="0.8" />
      ))}
      <rect x="868" y="504" width="34" height="76" rx="12" fill="#EBA123" stroke={INK} strokeWidth="11" />
    </>,
    style,
  )
})

/** The millstone, face on (a square box): a big pale wheel on a wooden hub. Its grooves show it rolling. */
export const Millstone = memo(function Millstone({ style }: { style?: CSSProperties }) {
  return box(
    '-100 -100 200 200',
    <>
      <circle r="95" fill="#F1E6D4" stroke={INK} strokeWidth="5" />
      <path d="M-95 0A95 95 0 0 0 95 0A108 108 0 0 1-95 0Z" fill="#DFCDB4" transform="rotate(-25)" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <path key={a} d="M0-34Q9-60 0-84" fill="none" stroke="#C9B294" strokeWidth="5" strokeLinecap="round" transform={`rotate(${a})`} />
      ))}
      {[[-52, -38, 7], [40, -58, 5], [62, 20, 8], [-30, 60, 6], [-68, 22, 4], [24, 66, 5]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#D2BD9E" />
      ))}
      <circle r="27" fill={WOOD} stroke={INK} strokeWidth="5" />
      <path d="M-27 0A27 27 0 0 0 27 0A32 32 0 0 1-27 0Z" fill={WOOD_SHADE} transform="rotate(-25)" />
      <rect x="-9" y="-9" width="18" height="18" rx="3" fill="#8A5B3D" stroke={INK} strokeWidth="4" />
    </>,
    style,
  )
})

const JUG = 'M6 6.5Q10 4 16 4.5H68Q72 4.5 72 8Q72 11 68 12C66 20 64 24 66 30C80 38 86 52 84 66C82 82 70 91 60 92.5L61 96Q61 98.5 58 98.5H28Q25 98.5 25 96L26 92.5C14 90 2 80 2 64C2 50 8 38 22 30C24 24 22 18 16 12Q10 10 6 6.5Z'

/** The oil jug (a square box): its pouring lip is at the top left (9%, 6%), its mouth is centered at 42%, and the
 *  handle is on the right. Terracotta, with a painted band of blue flowers. */
export const OilJug = memo(function OilJug({ style }: { style?: CSSProperties }) {
  return box(
    '0 0 100 100',
    <>
      <defs>
        <clipPath id="olive-jug">
          <path d={JUG} />
        </clipPath>
      </defs>
      {/* the handle */}
      <path d="M66 15C100 6 104 46 79 60" fill="none" stroke={INK} strokeWidth="10.4" strokeLinecap="round" />
      <path d="M66 15C100 6 104 46 79 60" fill="none" stroke={CLAY} strokeWidth="5.6" strokeLinecap="round" />
      <path d="M72 13.5C94 10 98 34 88 48" fill="none" stroke={CLAY_LIGHT} strokeWidth="1.8" strokeLinecap="round" />
      <path d={JUG} fill={CLAY} />
      <g clipPath="url(#olive-jug)">
        <path d="M66 0C92 30 96 70 56 100H100V0Z" fill={CLAY_SHADE} />
        <rect x="0" y="50" width="100" height="23" fill="#FFF4E4" />
        <rect x="0" y="46" width="100" height="2.2" fill="#FFF4E4" />
        <rect x="0" y="75" width="100" height="2.2" fill="#FFF4E4" />
        <rect x="14" y="19" width="60" height="2.6" fill="#FFF4E4" />
        <path d="M70 46C80 54 84 64 82 77H100V46Z" fill="#EFDCCD" opacity="0.8" />
        {[20, 43, 66].map((x) => (
          <g key={x} transform={`translate(${x} 61.5)`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx="0" cy="-3.5" r="2.7" fill="#6EC3E6" transform={`rotate(${a})`} />
            ))}
            <circle r="2" fill="#FFE27A" />
          </g>
        ))}
        {[31.5, 54.5].map((x) => (
          <g key={x} transform={`translate(${x} 61.5)`} fill="#5DBB7A">
            <path d="M0 0Q-3-5-6-4Q-5 1 0 0ZM0 0Q3 5 6 4Q5-1 0 0Z" />
          </g>
        ))}
      </g>
      <ellipse cx="13" cy="42" rx="3" ry="8" fill={CLAY_LIGHT} transform="rotate(24 13 42)" />
      <path d={JUG} fill="none" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      {/* a sliver of the dark inside shows at the rim */}
      <ellipse cx="42" cy="6.6" rx="26" ry="2.1" fill="#A8492F" stroke={INK} strokeWidth="1.6" />
    </>,
    style,
  )
})

// --- The table things -----------------------------------------------------------------------------------------------
const BOWL = 'M40 96Q40 80 56 80H888Q904 80 904 96C904 300 760 486 472 486C184 486 40 300 40 96Z'

/** A painted bowl from Puglia (944 : 546), side on: cream with a blue band and pink dots. The olive stands behind it. */
export const OliveBowl = memo(function OliveBowl({ style }: { style?: CSSProperties }) {
  return box(
    '0 0 944 546',
    <>
      <defs>
        <clipPath id="olive-bowl">
          <path d={BOWL} />
        </clipPath>
      </defs>
      <rect x="332" y="462" width="280" height="76" rx="22" fill="#EFDCCD" stroke={INK} strokeWidth="14" />
      <path d={BOWL} fill="#FFF7F0" />
      <g clipPath="url(#olive-bowl)">
        <path d="M700 60C760 240 640 420 380 500H944V60Z" fill="#EFDCCD" />
        <rect x="0" y="136" width="944" height="54" fill="#6EC3E6" />
        <path d="M700 136C716 154 720 172 718 190H944V136Z" fill="#4FA9D2" />
        {[150, 258, 366, 474, 582, 690, 798].map((x, i) => (
          <circle key={x} cx={x} cy={262 + Math.abs(i - 3) * -6} r="19" fill={i % 2 ? '#FFC83D' : PINK} />
        ))}
        <ellipse cx="150" cy="330" rx="26" ry="70" fill="#fff" transform="rotate(28 150 330)" />
      </g>
      <path d={BOWL} fill="none" stroke={INK} strokeWidth="14" strokeLinejoin="round" />
      <rect x="20" y="58" width="904" height="48" rx="24" fill="#FFFFFF" stroke={INK} strokeWidth="14" />
    </>,
    style,
  )
})

/** Bruschetta (996 : 578), side on: a thick slice of toast shining with new oil, heaped with tomato and basil. */
export const Bruschetta = memo(function Bruschetta({ style }: { style?: CSSProperties }) {
  const cubes: [number, number, number, number][] = [[250, 232, 96, -8], [372, 214, 104, 10], [498, 206, 110, -6], [628, 216, 100, 12], [744, 236, 92, -10], [312, 150, 96, 14], [440, 126, 104, -12], [572, 130, 100, 8], [690, 156, 92, -16]]
  return box(
    '0 0 996 578',
    <>
      {/* basil behind the heap */}
      <path d="M560 150C570 70 640 30 720 40C710 110 650 160 560 150Z" fill="#5DBB7A" stroke={INK} strokeWidth="13" strokeLinejoin="round" />
      <path d="M574 138Q640 100 700 54" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" opacity="0.5" />
      {/* the toast */}
      <path d="M62 356C62 286 150 268 300 264H696C846 268 934 286 934 356V470Q934 544 860 544H136Q62 544 62 470Z" fill="#F2B872" stroke={INK} strokeWidth="14" strokeLinejoin="round" />
      <path d="M112 372C112 326 190 312 304 310H692C806 312 884 326 884 372V452Q884 498 844 498H152Q112 498 112 452Z" fill="#FCE6BC" />
      <path d="M560 310H692C806 312 884 326 884 372V452Q884 498 844 498H470C570 460 600 390 560 310Z" fill="#F6D7A2" />
      <path d="M190 392H330M250 440H430M560 420H700M640 462H770" fill="none" stroke="#EDC88E" strokeWidth="14" strokeLinecap="round" />
      {/* the tomato, and new oil running down */}
      {cubes.map(([x, y, s, a], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
          <rect x={-s / 2} y={-s / 2} width={s} height={s} rx="24" fill={i % 3 === 1 ? '#F0705F' : '#E8574F'} stroke={INK} strokeWidth="13" />
          <rect x={-s / 2 + 16} y={-s / 2 + 14} width={s * 0.34} height="15" rx="7.5" fill="#FBA79B" />
        </g>
      ))}
      <path d="M330 78C330 20 404 0 448 44C406 96 362 108 330 78Z" fill="#6CC788" stroke={INK} strokeWidth="13" strokeLinejoin="round" />
      <path d="M344 72Q390 60 430 46" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" opacity="0.5" />
      <path d="M176 280C176 300 190 304 190 326Q190 344 176 344Q162 344 162 326C162 304 176 300 176 280ZM820 284C820 310 836 318 836 350Q836 370 820 370Q804 370 804 350C804 318 820 310 820 284Z" fill="#E6C640" stroke={INK} strokeWidth="9" strokeLinejoin="round" />
    </>,
    style,
  )
})

// --- Little pictures ------------------------------------------------------------------------------------------------
/** A gold sparkle, about `size` across (it used to be a system emoji, which looks different on every device). */
export function Spark({ size = '1em', style }: { size?: string | number; style?: CSSProperties }) {
  return (
    <svg viewBox="-26 -26 52 52" aria-hidden style={{ display: 'block', width: size, height: size, overflow: 'visible', ...style }}>
      <path d="M0-25C3-8 8-3 25 0C8 3 3 8 0 25C-3 8-8 3-25 0C-8-3-3-8 0-25Z" fill="#FFC83D" />
      <path d="M0-13C1.5-4 4-1.5 13 0C4 1.5 1.5 4 0 13C-1.5 4-4 1.5-13 0C-4-1.5-1.5-4 0-13Z" fill="#FFF6CC" />
    </svg>
  )
}

/** A little sun for the bowls' badges (one sun, two suns, three suns). */
export function SunMark({ size = '1em' }: { size?: string | number }) {
  return (
    <svg viewBox="-24 -24 48 48" aria-hidden style={{ display: 'block', width: size, height: size, flex: 'none' }}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <rect key={a} x="-2.6" y="-23" width="5.2" height="9" rx="2.6" fill="#F2A62B" transform={`rotate(${a})`} />
      ))}
      <circle r="12" fill="#FFC83D" stroke={INK} strokeWidth="2.6" />
      <circle cx="-3" cy="-3.5" r="4.5" fill="#FFE189" />
    </svg>
  )
}

/** A gold star for the stamp button. */
export function StarMark({ size = '1em' }: { size?: string | number }) {
  return (
    <svg viewBox="-26 -26 52 52" aria-hidden style={{ display: 'block', width: size, height: size, flex: 'none' }}>
      <path d="M0-22L6.5-7.5L22-6L10.5 4.5L14 20L0 12L-14 20L-10.5 4.5L-22-6L-6.5-7.5Z" fill="#FFC83D" stroke={INK} strokeWidth="3.4" strokeLinejoin="round" />
      <path d="M-9-4L0-15" fill="none" stroke="#FFF0B3" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

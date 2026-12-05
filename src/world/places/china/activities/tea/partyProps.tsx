// The tea party's things, drawn by hand with China's brown ink line (she plays with them): the clay kettle and the
// teapot she pours from, the tall glass the leaves dance in, the friends' glass cups (in Hangzhou, Dragon Well is
// drunk from a glass, so the tea shows through and its level is something she can see), the low table, Nai Nai's sun
// hat, and Bao Bao's rain boot from the film, now a vase.
import type { CSSProperties, Ref } from 'react'
import { INK, inkPass, line } from '../../puppets/ink'

const svg = (style?: CSSProperties): CSSProperties => ({ display: 'block', overflow: 'visible', ...style })
export const TEA = '#CFE48C'
const TEA_TOP = '#E6F2B4'
const GLASS = 'rgba(255,255,255,0.42)'
const CLAY = '#C98B62'
const CLAY_SHADE = '#B07550'
const CLAY_LIGHT = '#E0A77E'

/** The pots: both are drawn in `0 0 200 160` with the spout's lip on the left at SPOUT and turn about PIVOT. */
export const POT_W = 200
export const POT_H = 160
export const SPOUT: readonly [number, number] = [10, 58]
export const PIVOT: readonly [number, number] = [112, 92]

const KETTLE_BODY = 'M56 70 C56 48 82 40 112 40 C142 40 168 48 168 70 C180 92 178 128 160 146 C148 154 76 154 64 146 C46 128 44 92 56 70Z'
const KETTLE_SPOUT = 'M60 92 C40 90 28 76 22 60 C18 54 8 52 6 58 C8 66 14 70 18 78 C26 100 42 116 62 118Z'
const KETTLE_HANDLE = 'M64 52 C60 6 164 6 160 52 L148 52 C148 22 76 22 76 52Z'
/** The clay kettle of hot water (for the glass). */
export function Kettle({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox={`0 0 ${POT_W} ${POT_H}`} aria-hidden style={svg(style)}>
      <g {...inkPass()}>
        <path d={KETTLE_HANDLE} />
        <path d={KETTLE_SPOUT} />
        <path d={KETTLE_BODY} />
        <ellipse cx="112" cy="40" rx="30" ry="9" />
        <circle cx="112" cy="27" r="9" />
      </g>
      <path fill="#8C6A4C" d={KETTLE_HANDLE} />
      <path fill={CLAY_SHADE} d={KETTLE_SPOUT} />
      <path fill={CLAY} d={KETTLE_BODY} />
      <path fill={CLAY_SHADE} d="M50 110 C54 128 58 140 64 146 C76 154 148 154 160 146 C166 140 170 128 174 110 C160 132 64 132 50 110Z" />
      <path fill={CLAY_LIGHT} d="M70 66 C78 54 96 50 108 50 C92 56 80 66 74 82 C70 78 68 72 70 66Z" />
      <ellipse fill={CLAY_SHADE} cx="112" cy="40" rx="30" ry="9" />
      <circle fill={CLAY} cx="112" cy="27" r="9" />
      <path {...line(3.5)} d="M60 98 C80 108 144 108 164 98" />
      {[84, 112, 140].map((x) => (
        <circle key={x} cx={x} cy={x === 112 ? 120 : 117} r="5" fill="#FFC4DA" />
      ))}
    </svg>
  )
}

const POT_BODY = 'M52 92 C52 60 80 46 112 46 C144 46 172 60 172 92 C172 126 146 148 112 148 C78 148 52 126 52 92Z'
const POT_SPOUT = 'M58 100 C40 96 30 82 24 64 C20 56 10 52 6 58 C8 66 14 70 18 80 C26 104 42 120 60 122Z'
const POT_HANDLE = 'M166 70 C196 64 200 112 164 120 L160 108 C182 102 180 80 162 82Z'
/** The little round teapot (for the cups): pink flowers on cream, like Nai Nai's apron. */
export function Teapot({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox={`0 0 ${POT_W} ${POT_H}`} aria-hidden style={svg(style)}>
      <g {...inkPass()}>
        <path d={POT_HANDLE} />
        <path d={POT_SPOUT} />
        <path d={POT_BODY} />
        <ellipse cx="112" cy="46" rx="32" ry="9" />
        <circle cx="112" cy="32" r="9" />
      </g>
      <path fill="#F2D2BE" d={POT_HANDLE} />
      <path fill="#F2D2BE" d={POT_SPOUT} />
      <path fill="#FFF7F0" d={POT_BODY} />
      <path fill="#F2D2BE" d="M56 112 C66 136 88 148 112 148 C136 148 158 136 168 112 C152 128 72 128 56 112Z" />
      <ellipse fill="#FF8FB8" cx="112" cy="46" rx="32" ry="9" />
      <circle fill="#FF8FB8" cx="112" cy="32" r="9" />
      <circle fill="#FFC4DA" cx="109" cy="29" r="3.5" />
      {[[90, 92, 1], [134, 100, 0.8], [112, 122, 0.7]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cy="-8" r="6.5" fill="#FF8FB8" transform={`rotate(${a})`} />
          ))}
          <circle r="4.5" fill="#FFC83D" />
        </g>
      ))}
      <path fill="#7CCBA2" d="M104 100 C96 104 92 112 94 118 C102 116 106 108 104 100Z M146 86 C154 84 160 88 162 94 C154 96 148 92 146 86Z" />
    </svg>
  )
}

/** A glass she pours into. `inner` is the shape the tea fills (it clips the tea); the tea is one rect whose top the
 *  game moves (`liquid`, between `empty` and `full` in viewBox units). */
export interface Shape {
  w: number
  h: number
  /** The outline, and the inside the tea fills. */
  d: string
  inner: string
  empty: number
  full: number
  /** How wide the mouth is, as a part of the drawing's width. */
  mouth: number
  extra?: 'handle' | 'flower'
}
export const VESSELS = {
  /** The tall glass for the dancing leaves. */
  glass: { w: 100, h: 176, d: 'M14 6 L22 162 Q22 170 30 170 L70 170 Q78 170 78 162 L86 6Z', inner: 'M19 10 L26 160 Q26 165 31 165 L69 165 Q74 165 74 160 L81 10Z', empty: 165, full: 28, mouth: 0.7 },
  /** Hou Hou's little tumbler. */
  cup: { w: 100, h: 92, d: 'M10 6 L20 78 Q21 86 30 86 L70 86 Q79 86 80 78 L90 6Z', inner: 'M15 10 L24 76 Q25 81 31 81 L69 81 Q75 81 76 76 L85 10Z', empty: 81, full: 20, mouth: 0.78 },
  /** Bao Bao's big mug. */
  mug: { w: 140, h: 132, d: 'M10 6 L14 114 Q15 126 28 126 L92 126 Q105 126 106 114 L110 6Z', inner: 'M15 10 L19 112 Q20 121 29 121 L91 121 Q100 121 101 112 L105 10Z', empty: 121, full: 22, mouth: 0.7, extra: 'handle' },
  /** Po Po's tiny cup. */
  tiny: { w: 80, h: 58, d: 'M8 6 C8 34 22 52 40 52 C58 52 72 34 72 6Z', inner: 'M13 10 C14 32 25 47 40 47 C55 47 66 32 67 10Z', empty: 47, full: 16, mouth: 0.8 },
  /** Nai Nai's birthday cup, with a pink flower, on a saucer. */
  flower: { w: 110, h: 100, d: 'M10 6 C10 50 28 82 55 82 C82 82 100 50 100 6Z', inner: 'M15 10 C16 48 32 77 55 77 C78 77 94 48 95 10Z', empty: 77, full: 20, mouth: 0.8, extra: 'flower' },
} satisfies Record<string, Shape>
export type VesselKind = keyof typeof VESSELS

export function Vessel({ kind, id, liquid, style }: { kind: VesselKind; id: string; liquid: Ref<SVGRectElement>; style?: CSSProperties }) {
  const v: Shape = VESSELS[kind]
  return (
    <svg viewBox={`0 0 ${v.w} ${v.h}`} aria-hidden style={svg(style)}>
      <clipPath id={id}>
        <path d={v.inner} />
      </clipPath>
      {v.extra === 'flower' && (
        <>
          <ellipse cx="55" cy="90" rx="50" ry="8" fill={INK} />
          <ellipse cx="55" cy="88" rx="46" ry="6" fill="#FFC4DA" />
        </>
      )}
      {v.extra === 'handle' && <path d="M108 30 C140 26 142 92 106 96" fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" />}
      {v.extra === 'handle' && <path d="M108 30 C140 26 142 92 106 96" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="7" strokeLinecap="round" />}
      <g {...inkPass(4)}>
        <path d={v.d} />
      </g>
      <path d={v.d} fill="#CDE9F3" />
      <path d={v.d} fill={GLASS} />
      <g clipPath={`url(#${id})`}>
        <rect ref={liquid} x="0" y={v.empty} width={v.w} height={v.h} fill={TEA} />
      </g>
      {/* A shine down the left side, and the rim. */}
      <path d={`M${v.w * 0.24} ${v.h * 0.16} L${v.w * 0.29} ${v.h * 0.7}`} stroke="#fff" strokeOpacity="0.8" strokeWidth={v.w * 0.05} strokeLinecap="round" fill="none" />
      {v.extra === 'flower' && (
        <g transform="translate(60 44)">
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cy="-9" r="7.5" fill="#FF8FB8" transform={`rotate(${a})`} />
          ))}
          <circle r="5" fill="#FFC83D" />
        </g>
      )}
    </svg>
  )
}
/** The tea's lighter top edge colour, for the stream and the spills. */
export const STREAM = TEA_TOP

/** One flat roasted Dragon Well leaf, standing on end: viewBox 0 0 20 60, drawn about its middle. */
export function FlatLeaf({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 20 60" aria-hidden style={svg(style)}>
      <path d="M10 2 C17 16 17 44 10 58 C3 44 3 16 10 2Z" fill="#5E9E4A" stroke="#3F7A38" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M10 8 L10 52" stroke="#3F7A38" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

const WOOD = '#C99A6B'
const WOOD_SHADE = '#A97B50'
const WOOD_LIGHT = '#E2B988'
/** The low tea table, from the side: a thick top (the top 22% of the drawing) on two stout legs. Stretches to any width. */
export function Table({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden style={svg(style)}>
      <path d="M34 20 H58 V96 H34Z M342 20 H366 V96 H342Z" fill={WOOD_SHADE} stroke={INK} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      <path d="M58 30 H342 V44 H58Z" fill={WOOD_SHADE} stroke={INK} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      <rect x="2" y="2" width="396" height="20" rx="6" fill={WOOD} stroke={INK} strokeWidth="4" vectorEffect="non-scaling-stroke" />
      <rect x="8" y="5" width="384" height="5" rx="2.5" fill={WOOD_LIGHT} />
      <path d="M2 16 H398 V18 Q398 22 392 22 H8 Q2 22 2 18Z" fill={WOOD_SHADE} opacity="0.7" />
    </svg>
  )
}

/** A little round stool the teapot stands on, in front of the table. Stretches to any size. */
export function Stool({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden style={svg(style)}>
      <path d="M34 16 L22 98 H46 L56 16Z M166 16 L178 98 H154 L144 16Z" fill={WOOD_SHADE} stroke={INK} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      <path d="M40 62 H160 V72 H40Z" fill={WOOD_SHADE} stroke={INK} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      <rect x="4" y="2" width="192" height="22" rx="10" fill={WOOD} stroke={INK} strokeWidth="4" vectorEffect="non-scaling-stroke" />
      <rect x="14" y="6" width="172" height="5" rx="2.5" fill={WOOD_LIGHT} />
    </svg>
  )
}

/** Nai Nai's sun hat, pulled down over her eyes for a rest: viewBox 0 0 240 120, the brim's middle at the bottom. */
export function SunHat({ style }: { style?: CSSProperties }) {
  // A soft pink garden hat with a round crown and a floppy brim: nothing like Po Po's straw cone, so nobody takes the
  // resting grandma for a second pangolin.
  const brim = 'M4 92 C30 70 70 62 120 62 C170 62 210 70 236 92 C244 102 238 112 226 114 C160 124 80 124 14 114 C2 112 -4 102 4 92Z'
  const crown = 'M62 78 C58 30 86 6 120 6 C154 6 182 30 178 78 C150 88 90 88 62 78Z'
  return (
    <svg viewBox="0 0 240 120" aria-hidden style={svg(style)}>
      <g {...inkPass()}>
        <path d={brim} />
        <path d={crown} />
      </g>
      <path d={brim} fill="#FFC4DA" />
      <path d="M4 96 C80 110 160 110 236 96 C242 104 238 112 226 114 C160 124 80 124 14 114 C2 112 -2 104 4 96Z" fill="#FF9FC4" />
      <path d={crown} fill="#FFD3E4" />
      <path d="M62 64 C90 76 150 76 178 64 L178 78 C150 88 90 88 62 78Z" fill="#B9A6F5" />
      <circle cx="160" cy="70" r="11" fill="#FFF7F0" stroke={INK} strokeWidth="3" />
      <circle cx="160" cy="70" r="4" fill="#FFC83D" />
    </svg>
  )
}

/** Bao Bao's pink rain boot from last year, now a vase of plum blossom by the table. viewBox 10 -70 150 244. */
export function BootVase({ style }: { style?: CSSProperties }) {
  const boot = 'M38 34 C38 26 86 26 86 34 L88 112 C120 114 146 126 148 148 C150 162 140 168 126 168 L44 168 C34 168 30 160 32 150Z'
  return (
    <svg viewBox="10 -70 150 244" aria-hidden style={svg(style)}>
      <path {...line(5, '#8C6A4C')} d="M62 34 C60 4 50 -20 36 -44 M62 34 C66 6 78 -18 96 -34 M62 10 C74 2 84 0 98 2" />
      {[[36, -46, 13], [96, -36, 12], [100, 2, 10], [50, -14, 10], [78, -14, 9], [60, -58, 9]].map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={i % 2 ? '#FFB3D0' : '#FF9CC2'} />
          <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.4} fill="#FFE4EE" />
        </g>
      ))}
      <g {...inkPass()}>
        <path d={boot} />
      </g>
      <path fill="#FF8FB8" d={boot} />
      <path fill="#F26FA0" d="M32 150 C60 156 120 156 148 148 C150 162 140 168 126 168 L44 168 C34 168 30 160 32 150Z" />
      <path {...line(3.5)} d="M38 34 C38 42 86 42 86 34" />
      <path fill="#FFC4DA" d="M46 52 C44 76 44 100 46 124 L52 124 C50 100 50 76 52 52Z" />
      <circle fill="#FFC83D" cx="76" cy="62" r="7" stroke={INK} strokeWidth="3" />
    </svg>
  )
}

/** A round pink paper lantern on a string: viewBox 0 0 80 150, hanging from the top middle. */
export function PaperLantern({ tone = 0, style }: { tone?: number; style?: CSSProperties }) {
  const [a, b, c] = [['#FF8FB8', '#F26FA0', '#FFC4DA'], ['#FFC2A8', '#F59C80', '#FFE1D4'], ['#D9CCFF', '#B9A6F5', '#F0EAFF']][tone % 3]
  return (
    <svg viewBox="0 0 80 150" aria-hidden style={svg(style)}>
      <path d="M40 0 V34" stroke="#8C6A4C" strokeWidth="3" />
      <rect x="28" y="30" width="24" height="9" rx="3" fill="#FFC83D" />
      <ellipse cx="40" cy="74" rx="34" ry="38" fill={a} />
      <path d="M40 36 C62 40 74 56 74 74 C74 92 62 108 40 112 C54 104 60 90 60 74 C60 58 54 44 40 36Z" fill={b} />
      <path d="M22 50 C16 60 14 70 15 80" stroke={c} strokeWidth="6" strokeLinecap="round" fill="none" />
      <rect x="28" y="109" width="24" height="9" rx="3" fill="#FFC83D" />
      <path d="M34 118 V140 M40 118 V146 M46 118 V140" stroke="#FFC83D" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

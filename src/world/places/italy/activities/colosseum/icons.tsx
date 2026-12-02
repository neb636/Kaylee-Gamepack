// The Colosseum's little pictures, drawn by hand in the flat look of the game shelf (no outlines; a base, a shade and
// a light tone). They used to be system emoji, which look different on every device and pasted on beside drawn art.
import type { CSSProperties, ReactNode } from 'react'

const svg = (children: ReactNode, style?: CSSProperties) => (
  <svg viewBox="0 0 48 48" aria-hidden style={{ width: '1em', height: '1em', display: 'block', flex: 'none', overflow: 'visible', ...style }}>
    {children}
  </svg>
)

interface IconProps {
  /** A CSS size (default: 1em, so it follows the text around it). */
  size?: string | number
  style?: CSSProperties
}
const sized = ({ size, style }: IconProps): CSSProperties | undefined => (size ? { width: size, height: size, ...style } : style)

/** The Colosseum: three rows of arches, the broken outer wall higher on the left. */
export function ColosseumIcon(p: IconProps) {
  return svg(
    <>
      <path d="M4 42V17Q4 9 14 8H24V17H38Q44 17 44 23V42Z" fill="#F5DBA8" />
      <path d="M32 17H38Q44 17 44 23V42H34Z" fill="#E3BB7A" />
      <path d="M4 17Q4 9 14 8H24V11H14Q7 12 7 19Z" fill="#FDEECC" />
      {[[9, 12], [17, 12], [9, 22], [17, 22], [25, 22], [33, 22], [9, 32], [17, 32], [25, 32], [33, 32]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y + 7}V${y + 3}a2.6 2.6 0 0 1 5.2 0V${y + 7}Z`} fill="#C28E6A" />
      ))}
      <rect x="2" y="40" width="44" height="4" rx="2" fill="#FDEECC" />
    </>,
    sized(p),
  )
}

/** A drop of sweat. */
export function DropIcon(p: IconProps) {
  return svg(
    <>
      <path d="M24 5C31 16 37 23 37 30A13 13 0 0 1 11 30C11 23 17 16 24 5Z" fill="#8CCFFF" />
      <path d="M24 5C31 16 37 23 37 30A13 13 0 0 1 24 43C31 38 32 26 24 5Z" fill="#5FB0EA" opacity="0.7" />
      <ellipse cx="19" cy="29" rx="3" ry="5" fill="#fff" opacity="0.8" transform="rotate(18 19 29)" />
    </>,
    sized(p),
  )
}

/** A music note (`pair`: two notes joined by a beam). */
export function NoteIcon({ pair, tone = '#FF4F9A', ...p }: IconProps & { pair?: boolean; tone?: string }) {
  return svg(
    pair ? (
      <>
        <path d="M17 9L40 5V12L17 16Z" fill={tone} />
        <rect x="14" y="10" width="4" height="26" rx="2" fill={tone} />
        <rect x="37" y="6" width="4" height="26" rx="2" fill={tone} />
        <ellipse cx="11.5" cy="36.5" rx="7.5" ry="6" fill={tone} transform="rotate(-18 11.5 36.5)" />
        <ellipse cx="34.5" cy="32.5" rx="7.5" ry="6" fill={tone} transform="rotate(-18 34.5 32.5)" />
        <ellipse cx="9.500" cy="34.5" rx="2.6" ry="1.6" fill="#fff" opacity="0.6" transform="rotate(-18 9.500 34.5)" />
      </>
    ) : (
      <>
        <rect x="24" y="5" width="4.5" height="32" rx="2.2" fill={tone} />
        <path d="M26 5C30 10 40 11 39 22C36 16 31 15 26 15Z" fill={tone} />
        <ellipse cx="20" cy="37" rx="9" ry="7" fill={tone} transform="rotate(-18 20 37)" />
        <ellipse cx="17.5" cy="34.5" rx="3" ry="1.8" fill="#fff" opacity="0.6" transform="rotate(-18 17.5 34.5)" />
      </>
    ),
    sized(p),
  )
}

/** A birthday cake with five candles (V is five). */
export function CakeIcon(p: IconProps) {
  return svg(
    <>
      {[8, 16, 24, 32, 40].map((x, i) => (
        <g key={x}>
          <rect x={x - 1.5} y="11" width="3" height="10" rx="1.4" fill={['#8CCFFF', '#FFE27A', '#B9A6F5', '#FFE27A', '#8CCFFF'][i]} />
          <path d={`M${x} 3.500C${x + 2.6} 6.500 ${x + 2.4} 9.500 ${x} 10C${x - 2.4} 9.500 ${x - 2.6} 6.500 ${x} 3.500Z`} fill="#FF9C57" />
        </g>
      ))}
      <rect x="3" y="20" width="42" height="24" rx="6" fill="#FF8FB8" />
      <path d="M33 20H39A6 6 0 0 1 45 26V38A6 6 0 0 1 39 44H33Z" fill="#E7699C" opacity="0.6" />
      <path d="M3 27C7 33 11 33 14.500 28C18 33 22 33 24 28C26 33 30 33 33.500 28C37 33 41 33 45 27V26A6 6 0 0 0 39 20H9A6 6 0 0 0 3 26Z" fill="#FFF7F0" />
    </>,
    sized(p),
  )
}

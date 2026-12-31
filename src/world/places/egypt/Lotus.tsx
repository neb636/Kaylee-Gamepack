// The pink lotus, Egypt's flower, drawn by hand in flat tones with no outline: floating on the Nile on its lily pad,
// strung on the felucca's garland, and worn by the hippo as a crown.
import type { CSSProperties } from 'react'

const PETAL = 'M0 1 C-14 -12 -12 -35 0 -48 C12 -35 14 -12 0 1Z'
/** The half of a petal that turns away from the light. */
const PETAL_SHADE = 'M0 1 C14 -12 12 -35 0 -48 C5 -34 6 -14 0 1Z'

/** One petal, leaning `turn` degrees. Its lower side is in the shade (the right side when it stands up). */
function Petal({ turn = 0, size = 1, fill, shade }: { turn?: number; size?: number; fill: string; shade: string }) {
  return (
    <g transform={`rotate(${turn}) scale(${turn < 0 ? -size : size} ${size})`}>
      <path d={PETAL} fill={fill} />
      <path d={PETAL_SHADE} fill={shade} />
    </g>
  )
}

/** The drawing itself, in a 100 x 84 box (the flower's base is at 50, 64), for use inside another SVG. */
export function LotusArt({ pad = true }: { pad?: boolean }) {
  return (
    <>
      {pad && (
        <>
          <path d="M50 53 C79 53 97 59 97 68 C97 77 79 83 50 83 C21 83 3 77 3 68 C3 59 21 53 50 53Z" fill="#5CC6A6" />
          <path d="M50 50 C79 50 97 56 97 65 C97 69 93 72.5 86 75 L64 67.5 L74 78 C67 79.3 59 80 50 80 C21 80 3 74 3 65 C3 56 21 50 50 50Z" fill="#8FE3C8" />
          <path d="M11 63.5 C17 58.5 25 56 35 54.8" stroke="#C7F3E4" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M50 58 C66 58 78 61 78 65 C78 69 66 72 50 72 C34 72 22 69 22 65 C22 61 34 58 50 58Z" fill="#5CC6A6" />
        </>
      )}
      <g transform="translate(50 64)">
        <Petal turn={-74} size={0.92} fill="#F2609C" shade="#DB4888" />
        <Petal turn={74} size={0.92} fill="#F2609C" shade="#DB4888" />
        <Petal turn={-44} fill="#FF7BB0" shade="#F2609C" />
        <Petal turn={44} fill="#FF7BB0" shade="#F2609C" />
        <Petal size={1.06} fill="#FF8FB8" shade="#FF6FA8" />
        <g fill="#FFD766">
          <circle cx="-8" cy="-34" r="3.2" />
          <circle cx="8" cy="-34" r="3.2" />
          <circle cx="0" cy="-37.5" r="3.2" />
        </g>
        <Petal turn={-25} size={0.84} fill="#FFA9CA" shade="#FF8FB8" />
        <Petal turn={25} size={0.84} fill="#FFA9CA" shade="#FF8FB8" />
        <Petal size={0.72} fill="#FFDCE9" shade="#FFC4DA" />
      </g>
    </>
  )
}

/** A lotus as its own picture. On the water it sits on its lily pad; on the garland it's just the flower. */
export function Lotus({ pad = true, style }: { pad?: boolean; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 100 84" style={{ display: 'block', overflow: 'visible', ...style }}>
      <LotusArt pad={pad} />
    </svg>
  )
}

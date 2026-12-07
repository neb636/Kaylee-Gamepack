// The Dumpling House's little pictures, drawn by hand in China's sticker look (brown ink line, flat fills) in place
// of emoji: the hint hand, the stove knob's flame, the ticket's tick, the "yum" heart, the tea-tap hand and the star.
// Emoji are Apple's art, not the game's, and look different on every device.
import type { CSSProperties } from 'react'
import { INK, inkPass } from '../../../puppets/ink'

const box = (style?: CSSProperties): CSSProperties => ({ display: 'block', overflow: 'visible', ...style })
const GLOVE = '#FFF7F0'
const GLOVE_SHADE = '#F3DCCB'
const CUFF = '#FF8FB8'

/** A white glove with one (or two) fingers up, drawn once for its ink and once for its fills (one outline around it). */
function Glove({ two }: { two?: boolean }) {
  const shapes = (pass: boolean) => (
    <>
      <rect x={38} y={98} width={46} height={20} rx={9} fill={pass ? undefined : CUFF} />
      <path d="M36 64 C24 56 10 60 10 72 C10 83 22 88 38 86Z" fill={pass ? undefined : GLOVE} />
      <path d="M30 62 C30 52 40 46 52 46 H70 C82 46 90 54 90 66 V84 C90 96 82 104 70 104 H48 C38 104 30 96 30 84Z" fill={pass ? undefined : GLOVE} />
      <rect x={34} y={4} width={25} height={76} rx={12.5} fill={pass ? undefined : GLOVE} />
      {two && <rect x={61} y={10} width={25} height={70} rx={12.5} fill={pass ? undefined : GLOVE} />}
    </>
  )
  return (
    <>
      <g {...inkPass(5.5)}>{shapes(true)}</g>
      {shapes(false)}
      {/* one shade band, the curled fingers, and the seam of the cuff */}
      <path d="M90 70 V84 C90 96 82 104 70 104 H48 C40 104 34 99 31 92 C40 97 52 98 64 97 C78 96 88 86 90 70Z" fill={GLOVE_SHADE} />
      {two ? (
        <path d="M60 46 V62" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      ) : (
        <path d="M61 50 C63 60 63 66 61 72 M75 50 C77 60 77 66 75 72 M59 74 C68 80 80 78 88 70" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      )}
      <path d="M36 66 C38 72 38 78 36 84" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <rect x={38} y={109} width={46} height={9} rx={4.5} fill="#F272A6" />
    </>
  )
}

/** The hint hand's drawing (100 x 120 units, pointing up), for use inside another SVG. */
export const HandMark = () => <Glove />

/** The hint hand: a gloved finger pointing up at what to touch (or click). */
export function PointHand({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 -4 100 128" aria-hidden style={box(style)}>
      <Glove />
    </svg>
  )
}

/** The tea tap: two fingers knocking on the table, with little knock marks. */
export function TapHand({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 -4 100 146" aria-hidden style={box(style)}>
      <g transform="rotate(180 50 60)">
        <Glove two />
      </g>
      <path d="M16 126 L6 136 M40 132 V142 M64 126 L74 136" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    </svg>
  )
}

/** The flame on the stove's knob. */
export function Flame({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 60 72" aria-hidden style={box(style)}>
      <path d="M31 4 C34 18 53 27 53 47 C53 60 43 68 30 68 C17 68 7 60 7 47 C7 37 13 31 17 22 C19 30 23 33 26 29 C24 19 26 10 31 4Z" fill="#FF8A3D" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M31 33 C34 42 41 46 41 54 C41 60 36 64 30 64 C24 64 19 60 19 54 C19 48 23 45 25 40 C27 43 29 43 30 41 C30 38 30 36 31 33Z" fill="#FFD95C" />
    </svg>
  )
}

/** A done tick: a jade badge with a white check. */
export function Tick({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden style={box(style)}>
      <circle cx={20} cy={20} r={16.5} fill="#52BE86" stroke={INK} strokeWidth={4} />
      <path d="M11.5 20.5 L17.5 26.5 L28.5 14" fill="none" stroke="#fff" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** "Yum!": a little pink heart with two sparkles. */
export function Yum({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 72 64" aria-hidden style={box(style)}>
      <path d="M30 56 C8 40 6 24 14 17 C21 11 28 14 30 21 C32 14 39 11 46 17 C54 24 52 40 30 56Z" fill="#FF8FB8" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M15 27 C15 23 17 20 20 19" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
      <path d="M61 4 Q62 12 70 13 Q62 14 61 22 Q60 14 52 13 Q60 12 61 4Z M57 34 Q58 39 63 40 Q58 41 57 46 Q56 41 51 40 Q56 39 57 34Z" fill="#FFC83D" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    </svg>
  )
}

const STAR = Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 ? 9.6 : 20
  const a = -Math.PI / 2 + (i * Math.PI) / 5
  return `${(24 + Math.cos(a) * r).toFixed(1)} ${(25.5 + Math.sin(a) * r).toFixed(1)}`
}).join(' L')

/** A gold star (a service well done). */
export function Star({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden style={box(style)}>
      <path d={`M${STAR}Z`} fill="#FFC83D" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M17 19 L21 12" fill="none" stroke="#FFF0B8" strokeWidth={3.5} strokeLinecap="round" />
    </svg>
  )
}

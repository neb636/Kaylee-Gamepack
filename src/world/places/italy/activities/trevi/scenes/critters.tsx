// The little animals of the Trevi level, in the flat look: no outlines, form from a base, a shade (right and underneath)
// and a light tone (top left). Each is drawn around (0, 0) at its feet.
import { motion } from 'motion/react'
import { BLUSH, EYE } from '../../../puppets/ink'
import { TONE } from './tones'

const eye = (x: number, y: number, happy: boolean) =>
  happy ? (
    <path d={`M${x - 5} ${y + 1}Q${x} ${y - 6} ${x + 5} ${y + 1}`} fill="none" stroke={EYE} strokeWidth={3.2} strokeLinecap="round" />
  ) : (
    <>
      <ellipse cx={x} cy={y} rx={4.2} ry={5.2} fill={EYE} />
      <circle cx={x - 1.3} cy={y - 1.9} r={1.6} fill="#fff" />
    </>
  )

/** The sheep's fleece: x, y and radius of each puff. */
const PUFFS = [
  [-38, -58, 31],
  [-8, -76, 33],
  [28, -66, 31],
  [-14, -44, 33],
  [22, -42, 28],
] as const
/** Little curls on the fleece, left of the face. */
const CURLS = 'M-54-64a9 9 0 0 1 17-3M-20-86a10 10 0 0 1 19-3M-26-52a9 9 0 0 1 17-2M4-62a9 9 0 0 1 17-2'

/** A sheep, about 150 wide. Dusty and hot until she's had a shower; then clean, fluffy and wearing a daisy. */
export function Sheep({ clean, flip }: { clean: boolean; flip?: boolean }) {
  const wool = clean ? '#FFFFFF' : '#EADCC6'
  const shade = clean ? '#D9CFF0' : '#CDB693'
  const curl = clean ? '#E9E2F8' : '#D9C6A8'
  // The light stays at the top left when she faces the other way.
  const side = flip ? -1 : 1
  return (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      <ellipse cx={0} cy={2} rx={70} ry={10} fill="#3F7F5A" opacity={0.22} />
      <path d="M-22-34h15v28a7.5 7.5 0 0 1-15 0ZM6-34h15v28a7.5 7.5 0 0 1-15 0Z" fill="#54463F" />
      <path d="M-42-34h16v30a8 8 0 0 1-16 0ZM22-34h16v30a8 8 0 0 1-16 0Z" fill="#75635A" />
      <g fill={shade}>
        <circle cx={-61} cy={-48} r={13} />
        {PUFFS.map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
      <g fill={wool} transform={`translate(${-3 * side} -7)`}>
        <circle cx={-61} cy={-48} r={10} />
        {PUFFS.map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r - 1} />
        ))}
      </g>
      <path d={CURLS} fill="none" stroke={curl} strokeWidth={4.5} strokeLinecap="round" />
      {!clean && (
        <g fill={TONE.mudShade}>
          <ellipse cx={-38} cy={-44} rx={7} ry={5} />
          <ellipse cx={8} cy={-80} rx={5} ry={4} />
          <ellipse cx={8} cy={-38} rx={7} ry={5} />
        </g>
      )}
      {/* the soft shade her head throws on the fleece, then the far cheek, the face and the ear */}
      <ellipse cx={49} cy={-65} rx={26} ry={27} fill={shade} />
      <ellipse cx={59} cy={-66} rx={26} ry={29} fill="#E3C3A8" />
      <ellipse cx={59 - 2.5 * side} cy={-68} rx={23} ry={26.5} fill="#F8E6D3" />
      <ellipse cx={35} cy={-78} rx={14} ry={7.5} fill="#E3C3A8" transform="rotate(-28 35 -78)" />
      <ellipse cx={34} cy={-77.5} rx={8.5} ry={3.8} fill="#F3B9AE" transform="rotate(-28 34 -77.5)" />
      <g fill={shade}>
        <circle cx={51} cy={-92} r={14} />
        <circle cx={69} cy={-90} r={12} />
      </g>
      <g fill={wool}>
        <circle cx={51 - 1.5 * side} cy={-95} r={13} />
        <circle cx={69 - 1.5 * side} cy={-93} r={11} />
      </g>
      {eye(51, -68, clean)}
      {eye(71, -68, clean)}
      <ellipse cx={44} cy={-57} rx={5.5} ry={3.5} fill={BLUSH} />
      <ellipse cx={77} cy={-57} rx={5.5} ry={3.5} fill={BLUSH} />
      <path d="M56-56Q61-51 66-56" fill="none" stroke={EYE} strokeWidth={2.8} strokeLinecap="round" />
      {clean && (
        <g transform="translate(42 -99)">
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={0} cy={-8} rx={5.2} ry={7.5} fill={a === 72 || a === 144 ? '#EE74A2' : '#FF8FB8'} transform={`rotate(${a})`} />
          ))}
          <circle r={5} fill={TONE.gold} />
        </g>
      )}
    </g>
  )
}

/** A duck, about 80 wide. `swim`: only what shows above the water, bobbing. */
export function Duck({ swim }: { swim: boolean }) {
  return (
    <motion.g animate={swim ? { x: [0, 26, 0, -26, 0], y: [0, -3, 0, -3, 0] } : undefined} transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}>
      {!swim && (
        <>
          <path d="M9-6h6v11c6 0 9 5 5 5H8c-3 0-2-3 1-4Z" fill="#D97F2C" />
          <path d="M-9-6h6v11c6 0 9 5 5 5h-12c-3 0-2-3 1-4Z" fill="#F29A3D" />
        </>
      )}
      {/* body, neck and head in the shade tone, then the lit part of each */}
      <path d="M-45-38C-38-34-30-36-22-40C-10-46 0-46 8-42L43-36C44-14 26 2 0 2C-26 2-46-10-45-38Z" fill="#E6D0A2" />
      <circle cx={26} cy={-47} r={21.5} fill="#E6D0A2" />
      <path d="M-45-38C-38-34-30-36-22-40C-10-46 0-46 8-42L36-34C36-16 20-6-2-6C-26-6-45-16-45-38Z" fill="#FFF7E0" />
      <ellipse cx={24} cy={-49} rx={19.5} ry={19} fill="#FFF7E0" />
      <path d="M-30-25C-24-33-4-34 13-27C9-13-10-7-22-12C-22-14-20-15-20-15C-26-16-30-20-30-25Z" fill="#E6D0A2" />
      <path d="M-30-25C-24-33-4-34 13-27C6-18-8-14-18-17C-25-19-29-22-30-25Z" fill="#F6E8C4" />
      <path d="M41-42C48-40 54-41 56-44C56-36 46-34 39-38Z" fill="#D97F2C" />
      <path d="M41-51C53-54 61-48 57-43C52-39 45-39 40-41C38-44 38-49 41-51Z" fill="#F7AB52" />
      {eye(30, -52, swim)}
      <ellipse cx={20} cy={-42} rx={5.5} ry={3.5} fill={BLUSH} />
    </motion.g>
  )
}

/** A frog, about 70 wide. */
export function Frog({ happy }: { happy: boolean }) {
  return (
    <g>
      {/* back legs folded behind, then body and eye bumps: shade first, the lit part on top */}
      <ellipse cx={-27} cy={-11} rx={13} ry={12} fill="#58AE52" />
      <ellipse cx={27} cy={-11} rx={13} ry={12} fill="#489C4B" />
      <g fill="#62B858">
        <ellipse cx={0} cy={-19} rx={34} ry={23} />
        <circle cx={-16} cy={-41} r={14} />
        <circle cx={16} cy={-41} r={14} />
      </g>
      <g fill="#8FD47A">
        <ellipse cx={-2.5} cy={-21} rx={31} ry={20.5} />
        <circle cx={-17.5} cy={-42} r={12} />
        <circle cx={14.5} cy={-42} r={12} />
      </g>
      <ellipse cx={0} cy={-10} rx={21} ry={12.5} fill="#BFE39B" />
      <ellipse cx={-2} cy={-11} rx={18.5} ry={10.5} fill="#DDF5BC" />
      <path d="M-40 2C-42-7-14-8-13 1C-13 7-39 7-40 2Z" fill="#7CC76A" />
      <path d="M40 2C42-7 14-8 13 1C13 7 39 7 40 2Z" fill="#58AE52" />
      {eye(-16, -42, happy)}
      {eye(16, -42, happy)}
      <ellipse cx={-22} cy={-26} rx={5.5} ry={3.5} fill={BLUSH} />
      <ellipse cx={22} cy={-26} rx={5.5} ry={3.5} fill={BLUSH} />
      <path d="M-10-28Q0-20 10-28" fill="none" stroke={EYE} strokeWidth={3} strokeLinecap="round" />
    </g>
  )
}

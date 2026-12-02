// The little animals of the Trevi level, in Italy's ink line. Each is drawn around (0, 0) at its feet.
import { motion } from 'motion/react'
import { BLUSH, EYE } from '../../../puppets/ink'
import { Ink, TONE } from './tones'

const eye = (x: number, y: number, happy: boolean) =>
  happy ? <path d={`M${x - 5} ${y + 1}Q${x} ${y - 6} ${x + 5} ${y + 1}`} fill="none" stroke={EYE} strokeWidth={3.2} strokeLinecap="round" /> : <ellipse cx={x} cy={y} rx={3.6} ry={4.6} fill={EYE} />

/** A sheep, about 150 wide. Dusty and hot until she's had a shower; then clean, fluffy and wearing a daisy. */
export function Sheep({ clean, flip }: { clean: boolean; flip?: boolean }) {
  const wool = clean ? '#FFFFFF' : '#EADCC6'
  const shade = clean ? '#ECE6F7' : '#D6C3A6'
  return (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      <ellipse cx={0} cy={2} rx={70} ry={10} fill="#3F7F5A" opacity={0.22} />
      <Ink>
        <rect x={-34} y={-34} width={15} height={36} rx={7} fill="#6B5A52" />
        <rect x={20} y={-34} width={15} height={36} rx={7} fill="#6B5A52" />
        <g fill={wool}>
          <circle cx={-36} cy={-58} r={30} />
          <circle cx={-6} cy={-76} r={32} />
          <circle cx={30} cy={-64} r={30} />
          <circle cx={-10} cy={-44} r={32} />
          <circle cx={24} cy={-42} r={26} />
          <circle cx={-58} cy={-50} r={12} />
        </g>
        <ellipse cx={58} cy={-66} rx={24} ry={27} fill="#F6E3CF" />
        <ellipse cx={38} cy={-78} rx={11} ry={6} fill="#F6E3CF" transform="rotate(-28 38 -78)" />
        <circle cx={52} cy={-92} r={13} fill={wool} />
        <circle cx={68} cy={-90} r={10} fill={wool} />
      </Ink>
      <path d="M-58-36C-44-22-6-14 26-22C44-26 50-38 46-50C30-30-20-28-58-36Z" fill={shade} opacity={0.7} />
      {eye(52, -68, clean)}
      {eye(70, -68, clean)}
      <ellipse cx={46} cy={-58} rx={5} ry={3} fill={BLUSH} />
      <ellipse cx={76} cy={-58} rx={5} ry={3} fill={BLUSH} />
      <path d="M57-56Q61-52 65-56" fill="none" stroke={EYE} strokeWidth={2.8} strokeLinecap="round" />
      {clean && (
        <g transform="translate(44 -96)">
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={0} cy={-8} rx={4.5} ry={7} fill="#FF8FB8" transform={`rotate(${a})`} />
          ))}
          <circle r={4.5} fill={TONE.gold} />
        </g>
      )}
      {!clean && (
        <g fill={TONE.mudShade} opacity={0.75}>
          <circle cx={-30} cy={-50} r={5} />
          <circle cx={6} cy={-66} r={4} />
          <circle cx={20} cy={-40} r={5} />
        </g>
      )}
    </g>
  )
}

/** A duck, about 80 wide. `swim`: only what shows above the water, bobbing. */
export function Duck({ swim }: { swim: boolean }) {
  return (
    <motion.g animate={swim ? { x: [0, 26, 0, -26, 0], y: [0, -3, 0, -3, 0] } : undefined} transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}>
      <Ink>
        {!swim && <path d="M-8-2h6v10h-6zM8-2h6v10h-6z" fill="#F29A3D" />}
        <path d="M-40-26C-44-44-28-34-22-36C-10-44 22-42 30-24C34-10 20 0 0 0C-22 0-36-8-40-26Z" fill="#FFF7E0" />
        <circle cx={26} cy={-46} r={19} fill="#FFF7E0" />
        <path d="M42-48C54-50 58-44 54-40C50-38 46-38 42-40Z" fill="#F29A3D" />
      </Ink>
      <path d="M-26-22C-14-12 8-12 18-24C8-18-12-18-26-22Z" fill="#EBDDB8" />
      {eye(30, -50, swim)}
      <ellipse cx={22} cy={-40} rx={4.5} ry={2.8} fill={BLUSH} />
    </motion.g>
  )
}

/** A frog, about 70 wide. */
export function Frog({ happy }: { happy: boolean }) {
  return (
    <g>
      <Ink w={4}>
        <ellipse cx={0} cy={-18} rx={32} ry={22} fill="#8FD47A" />
        <circle cx={-16} cy={-40} r={12} fill="#8FD47A" />
        <circle cx={16} cy={-40} r={12} fill="#8FD47A" />
        <ellipse cx={-26} cy={-2} rx={14} ry={7} fill="#8FD47A" />
        <ellipse cx={26} cy={-2} rx={14} ry={7} fill="#8FD47A" />
      </Ink>
      <ellipse cx={0} cy={-10} rx={20} ry={11} fill="#D8F2B4" />
      {eye(-16, -41, happy)}
      {eye(16, -41, happy)}
      <ellipse cx={-22} cy={-22} rx={5} ry={3} fill={BLUSH} />
      <ellipse cx={22} cy={-22} rx={5} ry={3} fill={BLUSH} />
      <path d="M-10-22Q0-14 10-22" fill="none" stroke={EYE} strokeWidth={3} strokeLinecap="round" />
    </g>
  )
}

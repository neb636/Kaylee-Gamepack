// Small hand-drawn pieces for the Dumpling House (in place of the emoji it used to show): the paper lanterns that
// sway over the kitchen and the dining room (tap one and it swings and rings), the star
// on the break card, the "yum" sparkles by Grandpa Turtle's spoon and the two-finger tap for the tea.
import { motion, useAnimationControls } from 'motion/react'
import type { CSSProperties } from 'react'
import { sounds } from '../../../../../sdk'
import { INK } from '../../puppets/ink'

/** A red paper lantern on a string that sways by itself and swings when she taps it. Its top hangs at `top`. */
export function Lantern({ left, top, size, string = 0, delay = 0 }: { left: string; top: string; size: string; string?: number; delay?: number }) {
  const swing = useAnimationControls()
  return (
    <div style={{ position: 'absolute', left, top, width: size, translate: '-50% 0', zIndex: 2 }}>
      {/* The sway loops forever, so it is its own layer (docs/art.md: hand-drawn scenes must not be redrawn every frame). */}
      <motion.div animate={{ rotate: [-3, 3, -3] }} transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut', delay }} style={{ transformOrigin: '50% 0', willChange: 'transform' }}>
        <motion.button
          aria-label="lantern"
          animate={swing}
          onClick={() => {
            sounds.pop()
            void swing.start({ rotate: [0, 22, -16, 10, -5, 0], transition: { duration: 1.2 } })
          }}
          style={{ position: 'relative', display: 'block', width: '100%', padding: 0, border: 'none', background: 'none', transformOrigin: '50% 0' }}
        >
          {/* The lantern can be drawn small; its touch target is still a full finger (--target: 88 px iPad, 64 px iPhone). */}
          <span style={{ position: 'absolute', left: '50%', bottom: 0, width: 'max(100%, var(--target))', height: 'max(70%, var(--target))', translate: '-50% 12%' }} />
          <svg viewBox={`-50 ${-60 - string} 100 ${140 + string}`} style={{ display: 'block', width: '100%', overflow: 'visible' }}>
            {string > 0 && <path d={`M0 ${-60 - string} V-48`} stroke="#8C5A3C" strokeWidth="3" />}
            <rect x="-16" y="-50" width="32" height="13" rx="4" fill="#FFC83D" />
            <ellipse rx="46" ry="38" fill="#E8504F" />
            <path d="M0 -38 A46 38 0 0 1 0 38 A26 38 0 0 0 0 -38Z" fill="#C93F45" />
            <path d="M-20 -34 Q-30 0 -20 34 M10 -37 Q16 0 10 37" stroke="#F27B74" strokeWidth="5" fill="none" strokeLinecap="round" />
            <rect x="-16" y="36" width="32" height="10" rx="4" fill="#FFC83D" />
            <path d="M-6 46 L-8 74 M0 46 V78 M6 46 L8 74" stroke="#FFC83D" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </motion.button>
      </motion.div>
    </div>
  )
}

/** A soft gold star (the break card). */
export function Star({ size }: { size: string }) {
  return (
    <svg viewBox="-50 -50 100 100" style={{ width: size, height: size, display: 'inline-block', verticalAlign: 'middle' }} aria-hidden>
      <path d="M0 -42 L12 -14 L42 -12 L19 8 L26 38 L0 22 L-26 38 L-19 8 L-42 -12 L-12 -14Z" fill="#FFC83D" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <ellipse cx="-8" cy="-10" rx="7" ry="4" fill="#FFF1B0" transform="rotate(-30 -8 -10)" />
    </svg>
  )
}

/** Three little sparkles that twinkle round something tasty. */
export function YumSparkles({ style }: { style?: CSSProperties }) {
  const star = (x: number, y: number, s: number, c: string) => (
    <path key={`${x}${y}`} d={`M${x} ${y - 10 * s} L${x + 3 * s} ${y - 3 * s} L${x + 10 * s} ${y} L${x + 3 * s} ${y + 3 * s} L${x} ${y + 10 * s} L${x - 3 * s} ${y + 3 * s} L${x - 10 * s} ${y} L${x - 3 * s} ${y - 3 * s}Z`} fill={c} />
  )
  return (
    <motion.svg viewBox="0 0 80 60" animate={{ scale: [0.9, 1.1, 0.9], rotate: [-4, 4, -4] }} transition={{ repeat: Infinity, duration: 1 }} style={{ willChange: 'transform', ...style }} aria-hidden>
      {star(20, 30, 1.6, '#FFC83D')}
      {star(52, 14, 1.1, '#FF8FB8')}
      {star(60, 44, 0.9, '#FFF1B0')}
    </motion.svg>
  )
}

/** Two fingers tapping, like the tea tap: the hint for "tap the table twice". */
export function TapHand({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="-60 -80 120 140" style={{ display: 'block', ...style }} aria-hidden>
      <g stroke={INK} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" fill="#FFE1CC">
        <path d="M-30 40 C-40 10 -36 -10 -24 -10 L-24 -60 C-24 -72 -6 -72 -6 -60 L-6 -20 L4 -20 L4 -64 C4 -76 22 -76 22 -64 L22 -10 C34 -8 40 4 36 24 C32 46 18 56 0 56 C-14 56 -26 50 -30 40Z" />
      </g>
      <path d="M-30 -30 C-24 -20 -24 -8 -26 -2" stroke="#F6C2A8" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M-44 -64 L-36 -56 M40 -70 L32 -62 M-50 -40 L-40 -40 M48 -44 L38 -44" stroke="#FF8FB8" strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}

// Who lives in the Bamboo Forest besides Bao Bao: a frog on a rock and a butterfly. Both wear China's brown ink line,
// like the puppets, and each is its own small layer, so a hop or a flutter never redraws the big scene (docs/art.md).
import { motion, useAnimationControls } from 'motion/react'
import { EYE, INK } from '../../puppets/ink'
import { HIT } from './hit'
import { bsfx } from './sfx'

const ink = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

/** A little green frog. Poke her and she croaks and hops on the spot. */
export function Frog({ size, still }: { size: string; still?: boolean }) {
  const c = useAnimationControls()
  return (
    <motion.div
      animate={c}
      data-poke="frog"
      onClick={
        still
          ? undefined
          : (e) => {
              e.stopPropagation()
              bsfx.ribbit()
              void c.start({ y: ['0%', '-70%', '0%', '-18%', '0%'], scaleY: [0.86, 1.12, 0.9, 1.03, 1], scaleX: [1.1, 0.94, 1.08, 0.99, 1], transition: { duration: 0.75, times: [0, 0.38, 0.7, 0.86, 1] } })
            }
      }
      style={{ position: 'relative', width: size, transformOrigin: '50% 100%', willChange: 'transform', pointerEvents: still ? 'none' : 'auto', cursor: still ? undefined : 'pointer' }}
    >
      {!still && <div style={HIT} />}
      <svg viewBox="0 0 100 80" aria-hidden style={{ width: '100%', display: 'block', overflow: 'visible', pointerEvents: 'none' }}>
      {/* back legs */}
      <path d="M22 62 C8 60 4 70 12 74 H34Z M78 62 C92 60 96 70 88 74 H66Z" fill="#6CC36E" {...ink} />
      {/* body and eye bumps, one shape */}
      <path d="M50 22 C42 22 40 16 38 12 C34 4 20 4 18 14 C17 19 19 23 22 26 C14 34 10 46 12 56 C15 70 30 74 50 74 C70 74 85 70 88 56 C90 46 86 34 78 26 C81 23 83 19 82 14 C80 4 66 4 62 12 C60 16 58 22 50 22Z" fill="#8ED67C" {...ink} />
      <path d="M26 52 C28 64 38 68 50 68 C62 68 72 64 74 52 C68 60 60 62 50 62 C40 62 32 60 26 52Z" fill="#DDF5B8" />
      <ellipse cx="28" cy="16" rx="5" ry="6" fill={EYE} />
      <ellipse cx="72" cy="16" rx="5" ry="6" fill={EYE} />
      <circle cx="29.500" cy="14" r="1.8" fill="#fff" />
      <circle cx="73.500" cy="14" r="1.8" fill="#fff" />
      <ellipse cx="24" cy="40" rx="6" ry="3.5" fill="#F9C4C0" />
      <ellipse cx="76" cy="40" rx="6" ry="3.5" fill="#F9C4C0" />
      <path d="M38 38 C44 45 56 45 62 38" fill="none" stroke={EYE} strokeWidth="3.5" strokeLinecap="round" />
      {/* front feet */}
      <path d="M34 74 C32 66 38 62 42 68 L42 74Z M66 74 C68 66 62 62 58 68 L58 74Z" fill="#6CC36E" {...ink} />
      </svg>
    </motion.div>
  )
}

/** A pink butterfly that wanders over the meadow. Poke her and she loops the loop. */
export function Butterfly({ still }: { still?: boolean }) {
  const c = useAnimationControls()
  return (
    <motion.div animate={{ x: ['0cqw', '20cqw', '6cqw', '28cqw', '0cqw'], y: ['0cqh', '-6cqh', '-2cqh', '-8cqh', '0cqh'] }} transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'absolute', left: '30cqw', top: '44cqh', willChange: 'transform', pointerEvents: 'none' }}>
      <motion.div
        animate={c}
        data-poke="butterfly"
        onClick={
          still
            ? undefined
            : (e) => {
                e.stopPropagation()
                bsfx.flutter()
                void c.start({ rotate: [0, -360], y: ['0cqmin', '-7cqmin', '0cqmin'], transition: { duration: 0.8, ease: 'easeInOut' } })
              }
        }
        style={{ position: 'relative', width: '7cqmin', minWidth: 44, padding: '1.5cqmin', boxSizing: 'content-box', willChange: 'transform', pointerEvents: still ? 'none' : 'auto', cursor: still ? undefined : 'pointer' }}
      >
        {!still && <div style={HIT} />}
        <motion.svg viewBox="0 0 80 64" aria-hidden animate={{ scaleX: [1, 0.35, 1] }} transition={{ duration: 0.4, repeat: Infinity }} style={{ width: '100%', display: 'block', overflow: 'visible', willChange: 'transform' }}>
          <path d="M40 30 C30 6 6 2 6 20 C6 32 22 36 40 34Z M40 30 C50 6 74 2 74 20 C74 32 58 36 40 34Z" fill="#FF9CC2" {...ink} />
          <path d="M40 34 C26 34 14 42 18 52 C22 62 36 54 40 40Z M40 34 C54 34 66 42 62 52 C58 62 44 54 40 40Z" fill="#D9CCFF" {...ink} />
          <circle cx="20" cy="18" r="5" fill="#FFD36B" />
          <circle cx="60" cy="18" r="5" fill="#FFD36B" />
          <rect x="36.500" y="22" width="7" height="28" rx="3.500" fill={INK} />
          <path d="M38 24 C34 16 32 12 28 10 M42 24 C46 16 48 12 52 10" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        </motion.svg>
      </motion.div>
    </motion.div>
  )
}

// Who lives in the Bamboo Forest besides Bao Bao: a frog on a rock and a butterfly. Flat tones and no outline,
// like the puppets. Each is its own small layer, so a hop or a flutter never redraws the big scene (docs/art.md).
import { motion, useAnimationControls } from 'motion/react'
import { TapPad } from '../../../../kit/Poke'
import { EYE } from '../../puppets/ink'
import { bsfx } from './sfx'

const FROG = '#8ED67C'
const FROG_LIGHT = '#B4E99C'
const FROG_SHADE = '#6CC36E'
const FROG_DEEP = '#4FA963'
/** The butterfly's body and feelers. */
const BODY = '#7D4A66'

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
      {!still && <TapPad />}
      <svg viewBox="0 0 100 80" aria-hidden style={{ width: '100%', display: 'block', overflow: 'visible', pointerEvents: 'none' }}>
        {/* back legs, folded behind her */}
        <path d="M30 46 C12 44 3 56 9 67 C2 67 1 75 8 75 H36Z M70 46 C88 44 97 56 91 67 C98 67 99 75 92 75 H64Z" fill={FROG_SHADE} />
        <path d="M91 67 C98 67 99 75 92 75 H64 L78 66Z M9 67 C2 67 1 75 8 75 H36 L22 66Z" fill={FROG_DEEP} />
        {/* body and eye bumps, one shape, then its shade and light */}
        <path d="M50 22 C42 22 40 16 38 12 C34 4 20 4 18 14 C17 19 19 23 22 26 C14 34 10 46 12 56 C15 70 30 74 50 74 C70 74 85 70 88 56 C90 46 86 34 78 26 C81 23 83 19 82 14 C80 4 66 4 62 12 C60 16 58 22 50 22Z" fill={FROG} />
        <path d="M78 26 C86 34 90 46 88 56 C85 70 70 74 50 74 C36 74 24.5 72 17.7 66 C38 71 68 70 77 56 C82 47 82 36 78 26Z M78 26 C81 23 83 19 82 14 C81 9.5 77.7 7 74 6.3 C79 13 78 20 74 25Z" fill={FROG_SHADE} />
        <path d="M21.5 31 C16.5 37 14.2 44 15 51 C16.5 43.5 20 37 25.5 32.5 C27 30.5 23.5 29 21.5 31Z M20 15 C21 10 26 7 31 8 C26 9 23 12 22 18 C21 17 20 16 20 15Z" fill={FROG_LIGHT} />
        <path d="M26 50 C28 63 38 67.5 50 67.5 C62 67.5 72 63 74 50 C68 57 60 59 50 59 C40 59 32 57 26 50Z" fill="#DDF5B8" />
        <ellipse cx="28.5" cy="16" rx="6" ry="7" fill={EYE} />
        <ellipse cx="71.5" cy="16" rx="6" ry="7" fill={EYE} />
        <circle cx="30.5" cy="13.2" r="2.3" fill="#fff" />
        <circle cx="73.5" cy="13.2" r="2.3" fill="#fff" />
        <circle cx="26.8" cy="19.5" r="1.1" fill="#fff" />
        <circle cx="69.8" cy="19.5" r="1.1" fill="#fff" />
        <ellipse cx="24" cy="39" rx="6" ry="3.5" fill="#F9B4B4" />
        <ellipse cx="76" cy="39" rx="6" ry="3.5" fill="#F9B4B4" />
        <path d="M39 37 C45 43.5 55 43.5 61 37" fill="none" stroke={EYE} strokeWidth="3" strokeLinecap="round" />
        {/* front legs, set off from the tummy by their shaded inner side */}
        <path d="M33 56 C40 54 44 60 43 68 C48 69 49 76 43 76 H29 C24 76 25 69 30 68Z M67 56 C60 54 56 60 57 68 C52 69 51 76 57 76 H71 C76 76 75 69 70 68Z" fill={FROG_DEEP} />
        <path d="M31 55 C37 54 40 60 39.5 68 C44 69 45 75 40 75 H29 C24 75 25 69 29 68 C28 64 28 59 31 55Z M69 55 C63 54 60 60 60.5 68 C56 69 55 75 60 75 H71 C76 75 75 69 71 68 C72 64 72 59 69 55Z" fill={FROG} />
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
        {!still && <TapPad />}
        <motion.svg viewBox="0 0 80 64" aria-hidden animate={{ scaleX: [1, 0.35, 1] }} transition={{ duration: 0.4, repeat: Infinity }} style={{ width: '100%', display: 'block', overflow: 'visible', willChange: 'transform' }}>
          {/* the lower wings, then the upper ones over them: a base, a deeper root and a pale tip each */}
          <path d="M40 32 C26 32 12 42 17 53 C22 64 37 55 40 40Z M40 32 C54 32 68 42 63 53 C58 64 43 55 40 40Z" fill="#CDBBFA" />
          <path d="M40 32 C30 33 22 37 18 43 C26 41 34 42 38 47 L40 40Z M40 32 C50 33 58 37 62 43 C54 41 46 42 42 47 L40 40Z" fill="#A88FE6" />
          <circle cx="25" cy="51" r="4" fill="#EDE5FF" />
          <circle cx="55" cy="51" r="4" fill="#EDE5FF" />
          <path d="M40 32 C31 4 4 0 4 19 C4 33 21 40 40 36Z M40 32 C49 4 76 0 76 19 C76 33 59 40 40 36Z" fill="#FF9CC2" />
          <path d="M40 32 C36 20 29 12 21 8.5 C27 17 28 28 20 34.5 C26 37 33 37 40 36Z M40 32 C44 20 51 12 59 8.5 C53 17 52 28 60 34.5 C54 37 47 37 40 36Z" fill="#F573A8" />
          <path d="M6 18 C6 11 11 7.5 17 8 C11 10 8 14 8 21 C7 20 6 19 6 18Z M74 18 C74 11 69 7.5 63 8 C69 10 72 14 72 21 C73 20 74 19 74 18Z" fill="#FFC9DE" />
          <circle cx="17" cy="20" r="5" fill="#FFD98A" />
          <circle cx="63" cy="20" r="5" fill="#FFD98A" />
          <path d="M39 24 C37 16 34 12 29 10 M41 24 C43 16 46 12 51 10" fill="none" stroke={BODY} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="28.5" cy="10" r="2.4" fill={BODY} />
          <circle cx="51.5" cy="10" r="2.4" fill={BODY} />
          <path d="M40 27 C44.5 27 44.5 36 43.5 43 C43 48 41.5 52 40 52 C38.5 52 37 48 36.5 43 C35.5 36 35.5 27 40 27Z" fill={BODY} />
          <circle cx="40" cy="25" r="5" fill={BODY} />
          <circle cx="38.5" cy="23.5" r="1.5" fill="#B98098" />
        </motion.svg>
      </motion.div>
    </motion.div>
  )
}

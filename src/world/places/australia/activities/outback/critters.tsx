// The outback's little animals, drawn by hand with the puppets' ink line: a pink galah in the gum tree and a
// frill-necked lizard that runs by on its back legs. Each is its own small SVG, so its moving parts never make the
// big scene redraw (docs/art.md).
import { motion, useAnimationControls } from 'motion/react'
import { line } from '../../../../kit/ink'
import { inked } from '../../puppets/PipWear'
import { osfx } from './sfx'

const box = { transformBox: 'fill-box' } as const
const INK = '#3F2A26'

/** A galah: rose pink in front, soft grey wings, a pale crest. She tilts her head now and then; a tap makes her
 *  squawk, flap and put her crest up. `size` is her height as a CSS length. */
export function Galah({ size, still }: { size: string; still?: boolean }) {
  const body = useAnimationControls()
  const wings = useAnimationControls()
  const crest = useAnimationControls()
  const poke = () => {
    osfx.galah()
    void body.start({ y: [0, -14, 0, -6, 0], transition: { duration: 0.7, ease: 'easeOut' } })
    void wings.start({ rotate: [0, 62, 18, 58, 0], transition: { duration: 0.75 } })
    void crest.start({ scaleY: [1, 1.7, 1.6, 1], rotate: [0, -6, 4, 0], transition: { duration: 1.1 } })
  }
  const wing = (
    <motion.g animate={wings} style={{ ...box, transformOrigin: '85% 3%' }}>
      {inked((pass) => (
        <>
          <path d="M36 66 C20 78 18 104 34 120 C42 106 44 84 42 68Z" fill="#B9BBCE" />
          {!pass && <path d="M36 66 C24 76 20 96 28 112 C30 98 34 80 40 68Z" fill="#9C9EB8" opacity="0.8" />}
        </>
      ))}
    </motion.g>
  )
  return (
    <motion.svg
      viewBox="0 0 120 150"
      aria-hidden
      data-poke="galah"
      animate={body}
      onClick={
        still
          ? undefined
          : (e) => {
              e.stopPropagation()
              poke()
            }
      }
      style={{ height: size, display: 'block', overflow: 'visible', pointerEvents: still ? 'none' : 'auto', cursor: still ? undefined : 'pointer', willChange: 'transform' }}
    >
      {/* her tail behind the branch, her feet on it */}
      {inked(() => (
        <path d="M50 112 L56 146 L66 146 L72 112Z" fill="#A6A8BF" />
      ))}
      {inked((pass) => (
        <>
          <path d="M60 46 C88 46 98 72 96 94 C94 114 80 126 60 126 C40 126 26 114 24 94 C22 72 32 46 60 46Z" fill="#F686AC" />
          {!pass && <path d="M60 46 C40 48 28 70 28 92 C28 112 40 124 58 126 C40 124 26 114 24 94 C22 72 32 46 60 46Z M34 96 C36 112 46 122 60 124 C48 118 40 108 38 94Z" fill="#DE6594" opacity="0.7" />}
        </>
      ))}
      <g transform="translate(120 0) scale(-1 1)">{wing}</g>
      {wing}
      {inked(() => (
        <path d="M42 124 C42 119 50 119 50 124 C50 119 58 119 58 124 L58 130 L42 130Z M62 124 C62 119 70 119 70 124 C70 119 78 119 78 124 L78 130 L62 130Z" fill="#8E90A8" />
      ))}
      {/* her head tilts by itself */}
      <motion.g animate={{ rotate: [0, 0, -9, -9, 0, 0, 7, 0] }} transition={{ duration: 7, repeat: Infinity, times: [0, 0.3, 0.34, 0.5, 0.54, 0.8, 0.84, 0.9] }} style={{ ...box, transformOrigin: '50% 90%' }}>
        <motion.g animate={crest} style={{ ...box, transformOrigin: '50% 100%' }}>
          {inked((pass) => (
            <>
              <path d="M38 34 C34 12 48 -2 60 -2 C74 -2 86 12 82 34 C72 22 48 22 38 34Z" fill="#FFE1EC" />
              {!pass && <path d="M60 -2 C72 -2 82 10 82 28 C78 16 70 8 60 4Z" fill="#fff" opacity="0.7" />}
            </>
          ))}
        </motion.g>
        {inked((pass) => (
          <>
            <circle cx="60" cy="44" r="25" fill="#F686AC" />
            {!pass && (
              <>
                <path d="M36 44 C36 58 46 68 60 69 C48 64 41 54 41 40 C41 34 43 28 46 24 C40 28 36 36 36 44Z" fill="#DE6594" opacity="0.7" />
                <path d="M41 30 C48 20 72 20 79 30 C70 26 50 26 41 30Z" fill="#FFE1EC" />
              </>
            )}
          </>
        ))}
        <ellipse cx="49" cy="44" rx="4" ry="4.8" fill="#2B2330" />
        <ellipse cx="71" cy="44" rx="4" ry="4.8" fill="#2B2330" />
        <circle cx="50.4" cy="42.2" r="1.5" fill="#fff" />
        <circle cx="72.4" cy="42.2" r="1.5" fill="#fff" />
        {inked((pass) => (
          <>
            <path d="M52 50 C52 45 68 45 68 50 C68 59 63 64 60 64 C57 64 52 59 52 50Z" fill="#FFF3DF" />
            {!pass && <path d="M55 53 C58 55 62 55 65 53" {...line(2, '#C9A77E')} />}
          </>
        ))}
      </motion.g>
    </motion.svg>
  )
}

/** A frill-necked lizard, running on its back legs the way they really do. A tap pops its frill wide open. */
export function Lizard({ size, still }: { size: string; still?: boolean }) {
  const frill = useAnimationControls()
  const all = useAnimationControls()
  const poke = () => {
    osfx.skitter()
    void frill.start({ scale: [0.8, 1.45, 1.3, 1.4, 0.8], transition: { duration: 1.1 } })
    void all.start({ y: [0, -22, 0], transition: { duration: 0.45, ease: 'easeOut' } })
  }
  const leg = (delay: number) => (
    <motion.g animate={{ rotate: [38, -42, 38] }} transition={{ duration: 0.34, repeat: Infinity, ease: 'easeInOut', delay }} style={{ ...box, transformOrigin: '25% 0%' }}>
      {inked(() => (
        <path d="M54 62 L66 62 L64 84 L80 88 C84 89 84 95 80 95 L56 93 C53 93 52 90 52 88Z" fill="#DDA567" />
      ))}
    </motion.g>
  )
  return (
    <motion.svg
      viewBox="0 0 160 110"
      aria-hidden
      data-poke="lizard"
      animate={all}
      onClick={
        still
          ? undefined
          : (e) => {
              e.stopPropagation()
              poke()
            }
      }
      style={{ height: size, display: 'block', overflow: 'visible', pointerEvents: still ? 'none' : 'auto', cursor: still ? undefined : 'pointer' }}
    >
      {leg(0.17)}
      {inked((pass) => (
        <>
          <path d="M60 60 C36 70 14 62 4 44 C1 39 8 36 11 41 C20 56 38 58 58 46Z" fill="#E6B274" />
          <ellipse cx="76" cy="56" rx="27" ry="15" transform="rotate(-30 76 56)" fill="#E6B274" />
          {!pass && (
            <>
              <ellipse cx="80" cy="60" rx="20" ry="8" transform="rotate(-30 80 60)" fill="#FCEBCB" />
              <path d="M20 52 l4 -5 M32 58 l3 -6 M46 58 l2 -6" {...line(2.4, '#C98F56')} />
            </>
          )}
        </>
      ))}
      {leg(0)}
      {/* little arms paddling the air */}
      <motion.g animate={{ rotate: [-24, 26, -24] }} transition={{ duration: 0.34, repeat: Infinity, ease: 'easeInOut' }} style={{ ...box, transformOrigin: '8% 25%' }}>
        {inked(() => (
          <path d="M90 46 L104 54 C108 56 106 62 102 60 L86 54Z" fill="#DDA567" />
        ))}
      </motion.g>
      <motion.g initial={{ scale: 0.8 }} animate={frill}>
        {inked((pass) => (
          <>
            <path d="M104 0 C112 -2 118 2 122 8 C130 8 134 14 134 22 C140 28 138 38 132 42 C132 50 124 56 116 54 C110 60 98 60 94 54 C86 56 78 50 78 42 C72 36 72 26 78 20 C78 12 84 6 92 6 C96 2 100 0 104 0Z" fill="#FF9C57" />
            {!pass && (
              <>
                <circle cx="104" cy="30" r="17" fill="#FFC595" />
                <path d="M104 4 V14 M124 12 L117 19 M134 30 H122 M126 48 L118 41 M104 56 V46 M84 48 L91 41 M76 30 H87 M84 12 L91 19" {...line(2.4, '#E57A35')} />
              </>
            )}
          </>
        ))}
      </motion.g>
      {inked((pass) => (
        <>
          <path d="M92 30 C92 18 106 14 118 19 C128 23 134 30 130 35 C124 42 104 46 96 40 C93 38 92 34 92 30Z" fill="#E6B274" />
          {!pass && (
            <>
              <path d="M118 34 C122 34 126 33 129 31" {...line(2.4, INK)} />
              <ellipse cx="111" cy="27" rx="3.4" ry="4" fill="#2B2330" />
              <circle cx="112.2" cy="25.6" r="1.3" fill="#fff" />
              <ellipse cx="102" cy="35" rx="4" ry="2.4" fill="#FF8FB8" opacity="0.6" />
            </>
          )}
        </>
      ))}
    </motion.svg>
  )
}

/** A kangaroo's track: two long back feet side by side, pressed into the red dust. */
export function Footprints() {
  return (
    <svg viewBox="0 0 60 30" aria-hidden style={{ width: '100%', display: 'block', overflow: 'visible' }}>
      <g fill="#B94C36" opacity="0.6">
        <path d="M6 12 C6 7 22 6 28 9 C31 11 31 14 28 15 C22 17 6 17 6 12Z M2 10 a2.5 2 0 1 0 0.1 0Z" />
        <path d="M30 24 C30 19 46 18 52 21 C55 23 55 26 52 27 C46 29 30 29 30 24Z M26 22 a2.5 2 0 1 0 0.1 0Z" />
      </g>
      <path d="M10 10 C14 8.5 20 8.5 25 10 M34 22 C38 20.5 44 20.5 49 22" stroke="#F3A07C" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.7" />
    </svg>
  )
}

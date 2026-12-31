// The outback's little animals, drawn by hand in the flat look (docs/art.md: no outlines; a base, a cool shade on the
// right and a small light on the top left): a pink galah in the gum tree and a frill-necked lizard that runs by on its
// back legs. Each is its own small SVG, so its moving parts never make the big scene redraw.
import { motion, useAnimationControls } from 'motion/react'
import { useId } from 'react'
import { line } from '../../../../kit/ink'
import { Poke } from '../../../../kit/Poke'
import { osfx } from './sfx'

const box = { transformBox: 'fill-box' } as const
const INK = '#3F2A26'
const EYE = '#2B2330'

const PINK = { base: '#F686AC', shade: '#DE6594', light: '#FFA9C6' }
const CREST = { base: '#FFD3E2', shade: '#F3AFC8', deep: '#E596B4', light: '#FFEAF2' }
const GREY = { base: '#B9BBCE', shade: '#9C9EB8', deep: '#8083A3', light: '#D3D5E4' }

const GALAH_BODY = 'M60 46C88 46 98 72 96 94C94 114 80 126 60 126C40 126 26 114 24 94C22 72 32 46 60 46Z'

/** Her crest, back to front: how far each plume leans, how tall it is and its tone. */
const PLUMES = [
  [-44, 36, CREST.shade],
  [44, 36, CREST.deep],
  [-23, 42, CREST.base],
  [23, 42, CREST.shade],
  [0, 46, CREST.base],
] as const

/** A galah: rose pink in front, soft grey wings, a pale crest. She tilts her head now and then; a tap makes her
 *  squawk, flap and put her crest up. `size` is her height as a CSS length. */
export function Galah({ size, still }: { size: string; still?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const wings = useAnimationControls()
  const crest = useAnimationControls()
  const poke = () => {
    void wings.start({ rotate: [0, 62, 18, 58, 0], transition: { duration: 0.75 } })
    void crest.start({ scaleY: [1, 1.7, 1.6, 1], rotate: [0, -6, 4, 0], transition: { duration: 1.1 } })
  }
  // long flight feathers under a scalloped shoulder; the right wing is the same drawing a tone darker
  const wing = (long: string, tip: string, shoulder: string, shine?: string) => (
    <motion.g animate={wings} style={{ ...box, transformOrigin: '80% 5%' }}>
      <path d="M41 64C24 68 12 88 17 108C18 113 22 113 23 109C23 117 28 121 30 115C31 123 37 125 39 118C46 104 49 80 41 64Z" fill={long} />
      <path d="M23 109C22 103 23 97 25 92M30 115C29 108 30 101 32 95" {...line(2, tip)} />
      <path d="M41 64C27 67 17 80 16 95C20 100 25 99 27 94C31 100 37 99 38 93C42 96 45 94 46 90C46 80 45 71 41 64Z" fill={shoulder} />
      {shine && <path d="M36 68C27 72 21 81 20 90C25 82 31 76 38 73C41 71 40 67 36 68Z" fill={shine} />}
    </motion.g>
  )
  return (
    <Poke name="galah" still={still} sound={osfx.galah} move={{ y: [0, -14, 0, -6, 0], transition: { duration: 0.7, ease: 'easeOut' } }} onPoke={poke} style={{ position: 'relative', width: 'fit-content' }}>
      <svg viewBox="0 0 120 150" aria-hidden style={{ height: size, display: 'block', overflow: 'visible' }}>
        <clipPath id={`${id}b`}>
          <path d={GALAH_BODY} />
        </clipPath>
        <clipPath id={`${id}h`}>
          <circle cx="60" cy="44" r="25" />
        </clipPath>
        {/* her tail behind the branch, her feet on it */}
        <path d="M46 112L49 140C50 146 56 147 58 142L62 112Z" fill={GREY.base} />
        <path d="M58 112L62 142C64 147 70 146 71 140L74 112Z" fill={GREY.deep} />
        <path d="M52 112L54 145C55 151 65 151 66 145L68 112Z" fill={GREY.shade} />
        <path d={GALAH_BODY} fill={PINK.base} />
        <g clipPath={`url(#${id}b)`}>
          <path d="M84 40C92 82 80 112 36 118L40 132H104V40Z" fill={PINK.shade} />
          {/* her head's shade on her chest */}
          <path d="M28 40H92V60C84 82 40 82 30 60Z" fill={PINK.shade} />
          <path d="M50 92q5 5 10 0M60 92q5 5 10 0M55 103q5 5 10 0" {...line(2.2, PINK.light)} />
        </g>
        <g transform="translate(120 0) scale(-1 1)">{wing(GREY.deep, '#6D7092', GREY.shade)}</g>
        {wing(GREY.shade, GREY.deep, GREY.base, GREY.light)}
        <path d="M41 125C41 118 49 118 49.5 123C50 118 58 118 59 125C59 131 53 132 50 129C47 132 41 131 41 125Z" fill={GREY.deep} />
        <path d="M61 125C62 118 70 118 70.5 123C71 118 79 118 79 125C79 131 73 132 70 129C67 132 61 131 61 125Z" fill="#6D7092" />
        {/* her head tilts by itself */}
        <motion.g animate={{ rotate: [0, 0, -9, -9, 0, 0, 7, 0] }} transition={{ duration: 7, repeat: Infinity, times: [0, 0.3, 0.34, 0.5, 0.54, 0.8, 0.84, 0.9] }} style={{ ...box, transformOrigin: '50% 90%' }}>
          <motion.g animate={crest} style={{ ...box, transformOrigin: '50% 68%' }}>
            {PLUMES.map(([turn, tall, fill]) => (
              <path key={turn} d={`M60 44C46 ${44 - tall * 0.5} 47 ${46 - tall} 60 ${44 - tall}C73 ${46 - tall} 74 ${44 - tall * 0.5} 60 44Z`} transform={`rotate(${turn} 60 44)`} fill={fill} />
            ))}
            <path d="M58 3C54 6 52 12 52.5 19C56 14 58 9 58 3Z" fill={CREST.light} />
          </motion.g>
          <circle cx="60" cy="44" r="25" fill={PINK.base} />
          <g clipPath={`url(#${id}h)`}>
            <path d="M81 22C85 46 74 60 50 66V74H90V22Z" fill={PINK.shade} />
          </g>
          {/* the pale forehead the crest grows from, feathery along its lower edge */}
          <path d="M35.5 36A25.8 25.8 0 0 1 84.5 36Q78 38 74 33Q68 37 60 32Q52 37 46 33Q42 38 35.5 36Z" fill={CREST.base} />
          <path d="M72 21A25.8 25.8 0 0 1 84.5 36Q78 38 74 33Q76 27 72 21Z" fill={CREST.shade} />
          <ellipse cx="43" cy="54" rx="5" ry="3.4" fill="#FF5F97" opacity="0.55" />
          <ellipse cx="77" cy="54" rx="5" ry="3.4" fill="#FF5F97" opacity="0.55" />
          <ellipse cx="48" cy="44" rx="5" ry="6" fill={EYE} />
          <ellipse cx="72" cy="44" rx="5" ry="6" fill={EYE} />
          <circle cx="49.6" cy="41.8" r="2" fill="#fff" />
          <circle cx="73.6" cy="41.8" r="2" fill="#fff" />
          <circle cx="46.6" cy="46.8" r="0.9" fill="#fff" />
          <circle cx="70.6" cy="46.8" r="0.9" fill="#fff" />
          <path d="M52 51C52 45 68 45 68 51C68 59 63 65 60 65C57 65 52 59 52 51Z" fill="#FFF3DF" />
          <path d="M63 47C70 47 70 60 60 65C58 65 57 64 56 62C62 60 65 54 63 47Z" fill="#EBCFA6" />
          <path d="M55.5 54C58 56 62 56 64.5 54" {...line(1.8, '#B98F62')} />
        </motion.g>
      </svg>
    </Poke>
  )
}

const SAND = { base: '#E6B274', shade: '#CC9152', deep: '#B47A3F', light: '#F6CF9B', belly: '#FCEBCB', bellyShade: '#EBCB9A' }
const FRILL = { base: '#FF9C57', shade: '#EC7C3B', inner: '#FFC08C', innerShade: '#F7A469' }

/** The frill: a ring of ten scallops around (105, 29), with a rib running to each notch. */
const NOTCHES = Array.from({ length: 10 }, (_, i) => {
  const a = (Math.PI * (i + 0.5)) / 5
  return [Math.cos(a), Math.sin(a)] as const
})
const at = ([x, y]: readonly [number, number], r: number) => `${(105 + x * r).toFixed(1)} ${(29 + y * r).toFixed(1)}`
const FRILL_EDGE = `M${at(NOTCHES[9], 28)}${NOTCHES.map((n) => `A9.5 9.5 0 0 1 ${at(n, 28)}`).join('')}Z`
const FRILL_RIBS = NOTCHES.map((n) => `M${at(n, 19)}L${at(n, 26)}`).join('')

const LIZARD_BODY = 'M3 45C1 39 8 36 11 41C20 54 38 55 52 46C64 36 78 28 94 31C104 36 102 48 96 56C88 68 72 78 58 75C34 76 12 64 3 45Z'
const LIZARD_HEAD = 'M91 31C90 19 104 13 117 18C128 21 136 28 132 34C126 43 105 47 96 41C92.5 38.5 91 35 91 31Z'

/** A frill-necked lizard, running on its back legs the way they really do. A tap pops its frill wide open. */
export function Lizard({ size, still }: { size: string; still?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const frill = useAnimationControls()
  const poke = () => {
    void frill.start({ scale: [0.8, 1.45, 1.3, 1.4, 0.8], transition: { duration: 1.1 } })
  }
  const leg = (delay: number, far?: boolean) => (
    <motion.g animate={{ rotate: [38, -42, 38] }} transition={{ duration: 0.34, repeat: Infinity, ease: 'easeInOut', delay }} style={{ ...box, transformOrigin: '30% 18%' }}>
      <path d="M52 62C52 52 70 52 70 63C70 72 64 76 64 85L78 86C86 87 86 96 79 96L58 95C52 95 52 89 54 84C56 76 52 70 52 62Z" fill={far ? SAND.deep : SAND.base} />
      {!far && <path d="M65 54.5C72 59 71 69 67 74C64 78 64 81 64 85C61 88 58 86 59 82C61 73 68 68 65 54.5ZM52.8 90C60 92.5 72 93 83.5 91C83 94 81.5 96 79 96L58 95C54 95 52.5 92.5 52.8 90Z" fill={SAND.shade} />}
    </motion.g>
  )
  return (
    <Poke name="lizard" still={still} sound={osfx.skitter} move={{ y: [0, -22, 0], transition: { duration: 0.45, ease: 'easeOut' } }} onPoke={poke} style={{ position: 'relative', width: 'fit-content' }}>
      <svg viewBox="0 0 160 110" aria-hidden style={{ height: size, display: 'block', overflow: 'visible' }}>
        <clipPath id={`${id}f`}>
          <path d={FRILL_EDGE} />
        </clipPath>
        <clipPath id={`${id}h`}>
          <path d={LIZARD_HEAD} />
        </clipPath>
        {leg(0.17, true)}
        {/* tail and body in one sweep, a pale tummy, stripes over the back */}
        <path d={LIZARD_BODY} fill={SAND.base} />
        <path d="M3 45C12 64 34 76 58 75L66 73C74 68 82 60 86 50C78 62 64 68 48 64C30 64 14 56 3 45Z" fill={SAND.shade} />
        <path d="M100 42C100 58 80 76 64 74.5C74 68 84 58 90 42Z" fill={SAND.belly} />
        <path d="M100 42C100 58 80 76 64 74.5C80 70 90 58 95 42Z" fill={SAND.bellyShade} />
        <path d="M22 51l-2 6M34 54l-1 7M47 51l1 7M59 44l4 6M71 36l4 6" {...line(3, SAND.shade)} />
        {leg(0)}
        {/* little arms paddling the air */}
        <motion.g animate={{ rotate: [-24, 26, -24] }} transition={{ duration: 0.34, repeat: Infinity, ease: 'easeInOut' }} style={{ ...box, transformOrigin: '18% 28%' }}>
          <path d="M84 50C84 44 91 43 95 47L105 53C110 54 111 58 107 59C108 63 103 64 100 61L88 57C85 56 84 53 84 50Z" fill={SAND.base} />
          <path d="M85 54C92 54 98 58 107 59C108 63 103 64 100 61L88 57C86 56.5 85.5 55.5 85 54Z" fill={SAND.shade} />
        </motion.g>
        <motion.g initial={{ scale: 0.8 }} animate={frill}>
          <path d={FRILL_EDGE} fill={FRILL.base} />
          <g clipPath={`url(#${id}f)`}>
            <path d="M126 -12C138 24 120 52 80 58V74H150V-12Z" fill={FRILL.shade} />
          </g>
          <path d={FRILL_RIBS} {...line(2.4, '#DB6A2C')} />
          <circle cx="105" cy="29" r="17.5" fill={FRILL.inner} />
          <path d="M116 15.4A17.5 17.5 0 0 1 91 39.5C108 42 120 32 116 15.4Z" fill={FRILL.innerShade} />
        </motion.g>
        <path d={LIZARD_HEAD} fill={SAND.base} />
        <g clipPath={`url(#${id}h)`}>
          <path d="M88 36C100 41 118 38 134 28V50H88Z" fill={SAND.belly} />
          <path d="M96 24C100 18 108 16 116 19C108 19 102 22 99 27C97 30 94 28 96 24Z" fill={SAND.light} />
        </g>
        <path d="M112 37C119 37 126 34.5 130 31" {...line(2.2, INK)} />
        <circle cx="127.5" cy="26.5" r="1.2" fill={SAND.shade} />
        <ellipse cx="111" cy="27" rx="4.2" ry="5" fill={EYE} />
        <circle cx="112.5" cy="25" r="1.7" fill="#fff" />
        <circle cx="109.8" cy="29.4" r="0.8" fill="#fff" />
        <ellipse cx="102" cy="35" rx="4.4" ry="2.8" fill="#FF8FB8" opacity="0.7" />
      </svg>
    </Poke>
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

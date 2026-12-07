// Starry Night's outback after dark, drawn by hand (no generated pictures, docs/art.md): a deep indigo sky that warms
// to rose at the horizon, the Milky Way, a crescent moon, Uluru and the far ranges in moonlight, and the dark plain
// with spinifex and a ghost gum. Scenery has the game shelf's flat look (no outlines; a base, a shade and a light tone,
// lit by the moon at the top left). Kooky and the stars she plays with keep the puppets' ink line.
import { motion, useAnimationControls } from 'motion/react'
import { useId, type CSSProperties, type Ref } from 'react'
import { sounds, type PuppetHandle } from '../../../../../sdk'
import { INK } from '../../../../kit/ink'
import { Kooky } from '../../puppets/Kooky'

/** How high the horizon is, from the bottom of the screen. */
const HORIZON = '24cqh'

const layer: CSSProperties = { position: 'absolute', left: 0, width: '100%', display: 'block', overflow: 'visible', pointerEvents: 'none' }
const rnd = (i: number, n: number) => {
  const v = Math.sin((i + 1) * 12.9898 * n) * 43758.5453
  return v - Math.floor(v)
}

const TWINKLES = Array.from({ length: 26 }, (_, i) => ({ x: (i * 41 + 7) % 100, y: (i * 29 + 11) % 70, s: 3 + (i % 4) * 1.5, d: 1.6 + (i % 5) * 0.5, delay: -(i % 7) * 0.4 }))
const DUST = Array.from({ length: 150 }, (_, i) => {
  // Most of the faint stars gather along the Milky Way, a band from the lower left up to the right.
  const along = rnd(i, 1.3)
  const band = i % 3 !== 0
  const x = band ? along * 240 : rnd(i, 2.1) * 240
  const y = band ? 78 - along * 62 + (rnd(i, 3.7) - 0.5) * 26 : rnd(i, 4.9) * 82
  return { x, y, r: 0.22 + rnd(i, 5.3) * 0.38, o: 0.35 + rnd(i, 6.1) * 0.5 }
})

/** The sky's still part: the Milky Way's glow and its dust of faint stars. One drawing, never redrawn. */
function Heavens() {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 240 100" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ ...layer, top: 0, height: `calc(100% - ${HORIZON})`, overflow: 'hidden' }}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#C9B8FF" stopOpacity="0.34" />
          <stop offset="0.55" stopColor="#B49BF2" stopOpacity="0.14" />
          <stop offset="1" stopColor="#B49BF2" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="47" rx="170" ry="17" fill={`url(#${id})`} transform="rotate(-14.500 120 47)" />
      <ellipse cx="150" cy="38" rx="70" ry="8" fill={`url(#${id})`} transform="rotate(-14.500 150 38)" />
      {DUST.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={i % 5 === 0 ? '#FFE9B8' : '#E6DEFF'} opacity={d.o} />
      ))}
    </svg>
  )
}

/** Tiny stars that twinkle (decoration only). */
function Twinkles() {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <style>{'@keyframes sky-twinkle { 0%, 100% { opacity: 0.25; transform: scale(0.7) } 50% { opacity: 1; transform: scale(1.2) } }'}</style>
      {TWINKLES.map((t, i) => (
        <span key={i} style={{ position: 'absolute', left: `${t.x}%`, top: `${t.y}%`, width: t.s * 2.6, height: t.s * 2.6, borderRadius: '50%', background: 'radial-gradient(#FFFBE8 30%, rgba(255, 225, 122, 0.5) 42%, rgba(255, 225, 122, 0) 70%)', animation: `sky-twinkle ${t.d}s ease-in-out ${t.delay}s infinite`, willChange: 'transform, opacity' }} />
      ))}
    </div>
  )
}

/** The crescent moon in its glow. A tap makes it ring and wobble. */
function Moon({ still }: { still?: boolean }) {
  const id = useId().replace(/:/g, '')
  const c = useAnimationControls()
  return (
    <motion.div
      animate={c}
      data-poke="moon"
      onClick={
        still
          ? undefined
          : (e) => {
              e.stopPropagation()
              sounds.sparkle()
              void c.start({ rotate: [0, -14, 10, -5, 0], scale: [1, 1.12, 0.97, 1], transition: { duration: 0.7 } })
            }
      }
      style={{ position: 'absolute', left: '5cqw', top: 'max(calc(var(--top-clear, 96px) + 1cqh), 96px)', width: '19cqmin', height: '19cqmin', willChange: 'transform', pointerEvents: still ? 'none' : 'auto', cursor: still ? undefined : 'pointer' }}
    >
      <svg viewBox="-100 -100 200 200" aria-hidden style={{ position: 'absolute', inset: '-50%', width: '200%', height: '200%', pointerEvents: 'none' }}>
        <defs>
          <radialGradient id={id}>
            <stop offset="0.15" stopColor="#FFF3C4" stopOpacity="0.5" />
            <stop offset="1" stopColor="#FFF3C4" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="100" fill={`url(#${id})`} />
      </svg>
      <svg viewBox="-50 -50 100 100" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {/* a fat crescent, open to the right: butter, with a paler rim on the moon's lit edge and a shade inside */}
        <path d="M14 -40 A42 42 0 1 0 34 26 A34 34 0 1 1 14 -40Z" fill="#FBEA9A" />
        <path d="M34 26 A42 42 0 0 1 -30 22 A36 36 0 0 0 34 26Z" fill="#ECC95C" />
        <path d="M14 -40 A42 42 0 0 0 -34 -8 A40 40 0 0 1 8 -34 A30 30 0 0 1 14 -40Z" fill="#FFF6CC" />
        <circle cx="-16" cy="6" r="4.500" fill="#ECC95C" opacity="0.6" />
        <circle cx="-4" cy="20" r="3" fill="#ECC95C" opacity="0.6" />
      </svg>
    </motion.div>
  )
}

// Uluru, the same rock as in the Red Outback, in moonlight.
const ROCK = 'M226 306C230 280 240 256 258 236C274 218 296 206 326 200C360 194 410 190 470 190C520 189 560 194 600 192C650 190 700 192 740 198C772 204 796 216 814 234C834 254 846 280 852 306Z'
const SCRUB = Array.from({ length: 46 }, (_, i) => ({ x: -900 + i * 66 + rnd(i, 1.3) * 34, r: 7 + rnd(i, 2.1) * 8, on: rnd(i, 3.7) > 0.3 })).filter((b) => b.on)

/** Far away: ranges, the domes of Kata Tjuta and Uluru standing on the horizon, the moon on their left sides. */
function Far() {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax meet" aria-hidden style={{ ...layer, bottom: `calc(${HORIZON} - 1px)`, height: '30cqh' }}>
      <defs>
        <clipPath id={`${id}r`}>
          <path d={ROCK} />
        </clipPath>
      </defs>
      {/* low ranges that run on past the edges of a wide screen */}
      <path d="M-1700 300 V280 C-1400 268 -1200 276 -1000 268 C-820 262 -640 274 -420 280 C-300 284 -200 282 -100 286 V300Z M1380 300 V284 C1500 276 1640 264 1800 268 C2000 272 2200 262 2400 270 C2600 276 2800 272 2900 278 V300Z" fill="#6E58B4" />
      {/* the domes */}
      <path d="M20 300 V276 C36 262 44 236 66 226 C84 218 100 226 108 242 C116 214 140 196 168 200 C194 204 206 226 210 246 C222 232 244 230 258 244 C270 256 274 270 290 276 C320 282 350 286 392 290 V300Z" fill="#5E48A6" />
      <path d="M66 226 C58 240 60 270 58 300 H20 V276 C36 262 44 236 66 226Z M108 242 C116 214 140 196 168 200 C150 212 142 244 144 300 H104 C106 280 106 260 108 242Z M210 246 C222 232 244 230 258 244 C244 244 236 262 236 300 H208 C210 280 210 262 210 246Z" fill="#8873C8" opacity="0.75" />
      {/* a flat-topped mesa */}
      <path d="M1090 300 V274 C1116 270 1132 264 1144 252 L1156 242 H1264 L1278 252 C1302 264 1342 270 1400 272 V300Z" fill="#5E48A6" />
      <path d="M1144 252 L1156 242 H1192 C1174 254 1166 276 1166 300 H1090 V274 C1116 270 1132 264 1144 252Z" fill="#8873C8" opacity="0.75" />

      {/* Uluru: dusky rock, the moon on its left shoulder, grooves down its face */}
      <g transform="translate(640 296) scale(0.9 1.3) translate(-539 -306)">
        <g clipPath={`url(#${id}r)`}>
          <rect x="220" y="180" width="640" height="132" fill="#4A3590" />
          <path d="M226 306C230 280 240 256 258 236C274 218 296 206 326 200C360 194 410 190 470 190C520 189 560 194 600 192C640 190 676 191 712 194C732 232 742 270 746 306Z" fill="#6A4FAE" />
          <path d="M226 306C230 280 240 256 258 236C274 218 296 206 326 200C360 194 410 190 470 190C510 189 540 192 560 194C500 198 440 204 390 216C330 232 292 264 274 306Z" fill="#8A6CC8" />
          <path d="M252 270C266 240 290 220 322 210M346 202C400 194 460 192 520 194" fill="none" stroke="#C3ACF0" strokeWidth="6" strokeLinecap="round" />
          <g fill="none" stroke="#573F9C" strokeWidth="5" strokeLinecap="round">
            <path d="M330 226C324 252 324 280 330 304M402 210C398 242 400 274 406 304M478 204C476 236 478 270 482 304M554 206C554 238 556 272 560 304M630 204C632 236 634 270 638 304M694 208C698 238 700 272 704 304" />
          </g>
          <g fill="none" stroke="#3B2A78" strokeWidth="5" strokeLinecap="round">
            <path d="M760 214C770 242 776 274 778 304M808 236C816 258 820 282 822 304" />
          </g>
        </g>
      </g>

      {/* scrub along the plain */}
      {SCRUB.map((b, i) => (
        <g key={i}>
          <path d={`M${b.x - b.r * 1.5} 300 a${b.r * 0.7} ${b.r * 0.7} 0 0 1 ${b.r * 0.9} ${-b.r * 0.8} a${b.r} ${b.r} 0 0 1 ${b.r * 1.5} ${-b.r * 0.1} a${b.r * 0.75} ${b.r * 0.75} 0 0 1 ${b.r * 0.8} ${b.r * 0.9}Z`} fill="#3A2A78" />
          <circle cx={b.x - b.r * 0.2} cy={300 - b.r * 0.72} r={b.r * 0.36} fill="#5B479F" />
        </g>
      ))}
    </svg>
  )
}

/** The plain from the horizon down: soft swells with a moonlit top, a few pebbles. Stretched fills, so it fits any screen. */
function Plain() {
  const pebbles = Array.from({ length: 14 }, (_, i) => ({ x: 4 + rnd(i, 5.1) * 232, y: 22 + rnd(i, 6.7) * 70, r: 0.7 + rnd(i, 7.9) * 0.9 }))
  return (
    <svg viewBox="0 0 240 100" preserveAspectRatio="none" aria-hidden style={{ ...layer, bottom: 0, height: HORIZON }}>
      <path d="M0 0 H240 V6 C200 3 160 8 120 6 C80 3 40 8 0 5Z" fill="#7C66C2" opacity="0.7" />
      <path d="M-10 24 C30 15 70 15 110 21 C150 27 190 18 250 22 L250 31 C190 28 150 37 110 32 C70 26 30 28 -10 35Z" fill="#5D48A8" opacity="0.6" />
      <path d="M-10 52 C40 42 90 44 140 50 C180 55 220 47 250 49 L250 59 C210 58 180 66 140 61 C90 54 40 56 -10 64Z" fill="#54409C" opacity="0.55" />
      <path d="M-10 80 C50 71 100 75 150 80 C190 84 220 76 250 78 L250 100 L-10 100Z" fill="#2B1F5C" opacity="0.5" />
      {pebbles.map((p, i) => (
        <g key={i}>
          <ellipse cx={p.x} cy={p.y} rx={p.r * 1.5} ry={p.r * 2.4} fill="#2B1F5C" />
          <ellipse cx={p.x - p.r * 0.4} cy={p.y - p.r * 0.8} rx={p.r * 0.8} ry={p.r * 1.1} fill="#6A55B4" />
        </g>
      ))}
    </svg>
  )
}

/** A clump of spinifex: spiky grass with the moon on its left blades. */
function Spinifex() {
  return (
    <svg viewBox="0 0 120 70" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="62" cy="66" rx="52" ry="5" fill="#1F1648" opacity="0.35" />
      <path d="M60 68 C50 50 30 34 8 30 C26 40 38 54 44 68Z M60 68 C56 44 44 20 28 6 C40 26 48 48 50 68Z M60 68 C60 40 62 16 66 0 C70 20 70 44 70 68Z M60 68 C68 44 84 22 102 12 C88 30 80 50 78 68Z M60 68 C74 52 94 40 114 38 C98 46 88 56 84 68Z" fill="#35276F" />
      <path d="M44 68 C38 54 26 40 8 30 C24 34 40 48 50 66Z M50 68 C48 48 40 26 28 6 C40 20 52 44 56 68Z M66 0 C66 20 64 44 64 68 L60 68 C60 40 62 16 66 0Z" fill="#6752B2" />
    </svg>
  )
}

/** A ghost gum against the sky: a pale forked trunk and dark crowns with moonlit tops. */
function GumTree() {
  return (
    <svg viewBox="0 0 220 270" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="124" cy="264" rx="64" ry="7" fill="#1F1648" opacity="0.35" />
      <path d="M100 266 C104 226 102 196 94 166 C88 144 70 126 50 114 L58 102 C78 112 96 128 106 150 C108 124 114 98 130 76 L143 83 C128 108 122 134 122 160 C130 144 146 132 166 124 L172 137 C150 147 132 166 126 192 C122 218 122 242 126 266Z" fill="#9C8AD6" />
      <path d="M100 266 C104 226 102 196 94 166 C88 144 70 126 50 114 L54 108 C76 122 94 142 100 168 C108 200 110 232 110 266Z M108 150 C110 124 116 100 130 76 L135 79 C122 102 116 128 116 156Z" fill="#D9CFF7" />
      <g fill="#33256E">
        <ellipse cx="44" cy="96" rx="46" ry="30" />
        <ellipse cx="138" cy="58" rx="56" ry="36" />
        <ellipse cx="180" cy="116" rx="40" ry="26" />
        <ellipse cx="92" cy="34" rx="38" ry="24" />
      </g>
      <g fill="#5A469E">
        <ellipse cx="30" cy="84" rx="26" ry="13" />
        <ellipse cx="118" cy="40" rx="34" ry="15" />
        <ellipse cx="168" cy="104" rx="22" ry="10" />
        <ellipse cx="80" cy="22" rx="22" ry="9" />
      </g>
    </svg>
  )
}

// What stands on the plain: [what, left in cqw, how far below the horizon in cqh, height in cqmin].
const PROPS: ['gum' | 'spinifex', number, number, number][] = [
  ['gum', -3, 5, 46],
  ['spinifex', 22, 7, 6],
  ['spinifex', 44, 15, 8],
  ['spinifex', 63, 5, 5],
  ['spinifex', 12, 19, 10],
]

/** The bough Kooky sits on, reaching in from a gum tree off the right edge, with a few leaves hanging from it. */
function Bough() {
  return (
    <svg viewBox="0 0 400 110" preserveAspectRatio="none" aria-hidden style={{ position: 'absolute', left: '-38%', top: '91%', width: '190%', height: '34%', overflow: 'visible', pointerEvents: 'none' }}>
      {/* a twig with leaves, behind the bough */}
      <path d="M150 30 C130 10 104 2 80 4 L82 12 C104 12 124 20 140 36Z" fill="#8573C6" />
      <g fill="#33256E">
        <path d="M84 6 C66 -6 44 -6 28 4 C46 14 68 14 84 6Z" />
        <path d="M70 46 C60 62 60 84 70 102 C80 84 80 62 76 46Z" />
        <path d="M112 44 C98 58 92 78 96 98 C110 84 118 62 118 46Z" />
        <path d="M36 44 C26 56 24 72 30 86 C40 74 44 58 42 44Z" />
      </g>
      <path d="M84 6 C66 -4 46 -4 28 4 C46 6 66 6 84 6Z M70 46 C64 62 64 84 70 102 C68 82 70 62 73 46Z M112 44 C100 58 94 78 96 98 C100 78 106 60 115 46Z M36 44 C28 56 26 72 30 86 C32 70 34 56 39 44Z" fill="#5A469E" />
      {/* the bough: pale bark, moonlight along its top, shade underneath, a knot */}
      <path d="M10 22 C70 4 200 6 420 14 L420 58 C240 44 110 44 16 52 C-2 52 -2 28 10 22Z" fill="#A796DE" />
      <path d="M10 22 C70 4 200 6 420 14 L420 26 C220 16 90 18 12 34 C4 32 4 26 10 22Z" fill="#DDD3F8" />
      <path d="M420 58 C240 44 110 44 16 52 C80 54 240 58 420 70Z" fill="#6E5AB8" />
      <ellipse cx="300" cy="36" rx="9" ry="5" fill="#6E5AB8" />
      <path d="M210 30 C230 28 250 28 268 30" fill="none" stroke="#8573C6" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

/**
 * The night sky over the outback. With `kooky`, Kooky sits on a bough at the bottom right and can be poked
 * (he laughs); the game drives him through the ref. `still` is a backdrop nothing in can be tapped.
 */
export function NightScene({ kooky, still = false }: { kooky?: Ref<PuppetHandle>; still?: boolean }) {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'size', background: '#32246A', pointerEvents: still ? 'none' : undefined }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: HORIZON, background: 'linear-gradient(#1D1750 0%, #2A2170 34%, #45348F 62%, #7453B4 84%, #B77CC4 96%, #E3A3C8 100%)' }} />
      <Heavens />
      <Twinkles />
      {/* a shooting star now and then */}
      <motion.div aria-hidden initial={{ opacity: 0 }} animate={{ x: ['0cqw', '26cqw'], y: ['0cqh', '15cqh'], opacity: [0, 1, 1, 0] }} transition={{ duration: 0.9, ease: 'easeIn', repeat: Infinity, repeatDelay: 8, delay: 3 }} style={{ position: 'absolute', left: '52cqw', top: '12cqh', width: '9cqmin', height: 3, borderRadius: 3, rotate: '30deg', background: 'linear-gradient(90deg, rgba(255,255,255,0), #FFF7D6)', willChange: 'transform, opacity', pointerEvents: 'none' }} />
      <Moon still={still} />
      <Far />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: HORIZON, background: 'linear-gradient(#6A55B4 0%, #4E3A98 22%, #3C2C80 55%, #32246A 100%)' }} />
      <Plain />
      {PROPS.map(([kind, left, below, size], i) => (
        <div key={i} aria-hidden style={{ position: 'absolute', left: `${left}cqw`, bottom: `calc(${HORIZON} - ${below}cqh)`, height: `${size}cqmin`, pointerEvents: 'none' }}>
          {kind === 'gum' ? <GumTree /> : <Spinifex />}
        </div>
      ))}
      {kooky && (
        <div style={{ position: 'absolute', right: '2.500cqw', bottom: 'calc(var(--safe-bottom, 0px) + 8cqh)', height: 'min(210px, 25cqh, 28cqw)', aspectRatio: '400 / 450' }}>
          <Bough />
          <KookyOnBough puppet={kooky} still={still} />
        </div>
      )}
    </div>
  )
}

function KookyOnBough({ puppet, still }: { puppet: Ref<PuppetHandle>; still: boolean }) {
  const laugh = () => {
    if (typeof puppet !== 'object' || !puppet?.current) return
    sounds.pop()
    void puppet.current.play('laugh')
  }
  return <Kooky ref={puppet} height="100%" flip onTap={still ? undefined : laugh} style={{ position: 'relative', pointerEvents: still ? 'none' : 'auto', cursor: still ? undefined : 'pointer' }} />
}

function starPath(outer: number, inner: number) {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = (Math.PI * i) / 5 - Math.PI / 2
    pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`)
  }
  return pts.join(' ')
}
const STAR = starPath(33, 18)

/** A chubby star with the puppets' ink line, in its glow: pale while it waits to be found, gold once she has it. */
export function Star({ lit }: { lit: boolean }) {
  const id = useId().replace(/:/g, '')
  const [base, shade, light] = lit ? ['#FFC83D', '#EBA123', '#FFE9A6'] : ['#FFE89A', '#F2C95F', '#FFF8DC']
  return (
    <svg viewBox="-60 -60 120 120" aria-hidden style={{ position: 'absolute', inset: '-25%', width: '150%', height: '150%', overflow: 'visible', pointerEvents: 'none' }}>
      <defs>
        <radialGradient id={`${id}g`}>
          <stop offset="0.3" stopColor="#FFE17A" stopOpacity={lit ? 0.75 : 0.45} />
          <stop offset="1" stopColor="#FFE17A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r="60" fill={`url(#${id}g)`} />
      <polygon points={STAR} fill={INK} stroke={INK} strokeWidth="19.500" strokeLinejoin="round" />
      <polygon points={STAR} fill={shade} stroke={shade} strokeWidth="14" strokeLinejoin="round" />
      {/* the shade shows on the lower right; a shine on the top left (the moon's side) */}
      <polygon points={STAR} fill={base} stroke={base} strokeWidth="8" strokeLinejoin="round" transform="translate(-2.500 -3)" />
      <path d="M-22 -8 C-16 -18 -8 -26 2 -30" fill="none" stroke={light} strokeWidth="6" strokeLinecap="round" />
      <circle cx="-25" cy="3" r="3.200" fill={light} />
    </svg>
  )
}

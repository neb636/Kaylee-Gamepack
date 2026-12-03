// The Beach Postcard's beach, drawn by hand (no generated pictures, docs/art.md): a wide sky with the sun and two
// clouds, a calm turquoise sea with slow wave lines and a low headland far off, foam washing on the shore, and pale sand
// with a pink striped umbrella, the red-and-yellow surf flag, shells and a starfish. One camera: straight-on, eye
// level, from the side. Scenery has the game shelf's flat look: no outlines, a base, a shade and a light tone, lit
// from the sun's side (the right, like Pip and the outback). The gulls keep the puppets' ink line. The middle stays
// open sky, sea and sand, because the coloring page and the postcard sit there. Nearly everything answers a tap.
import { motion, useAnimationControls, type TargetAndTransition } from 'motion/react'
import { useId, type CSSProperties, type ReactNode } from 'react'
import { line } from '../../../../kit/ink'
import { inked } from '../../puppets/PipWear'
import { bsfx } from './sfx'

/** How high the horizon is, from the bottom of the screen. */
const HORIZON = '52cqh'
/** Where the sea meets the sand. */
const SHORE = '25cqh'
const SAND = { base: '#F8E4B6', shade: '#EDCC92', light: '#FDF2D8', wet: '#E8CF9C' }

const layer: CSSProperties = { position: 'absolute', left: 0, width: '100%', display: 'block', overflow: 'visible', pointerEvents: 'none' }
const rnd = (i: number, n: number) => {
  const v = Math.sin((i + 1) * 12.9898 * n) * 43758.5453
  return v - Math.floor(v)
}
const box = { transformBox: 'fill-box' } as const

/** Something on the beach she can poke: it plays `sound` and does `move`. Its own layer, so the scene never redraws. */
/** The least a tappable thing measures: 88px, a little less on a phone so neighbours don't overlap. */
const TAP = 'min(88px, 20cqmin)'

function Poke({ name, sound, move, still, style, children }: { name: string; sound: () => void; move: TargetAndTransition; still?: boolean; style: CSSProperties; children: ReactNode }) {
  const c = useAnimationControls()
  return (
    <motion.div
      animate={c}
      data-poke={name}
      onClick={
        still
          ? undefined
          : (e) => {
              e.stopPropagation()
              sound()
              void c.start(move)
            }
      }
      style={{ position: 'absolute', willChange: 'transform', pointerEvents: still ? 'none' : 'auto', cursor: still ? undefined : 'pointer', ...style }}
    >
      {/* A finger-sized place to tap, however small the drawing is (a shell is a third of this on a phone). */}
      {!still && <span aria-hidden style={{ position: 'absolute', left: '50%', top: '50%', width: `max(100%, ${TAP})`, height: `max(100%, ${TAP})`, transform: 'translate(-50%, -50%)' }} />}
      {children}
    </motion.div>
  )
}

const SQUISH: TargetAndTransition = { scaleX: [1, 1.14, 0.96, 1], scaleY: [1, 0.84, 1.05, 1], transition: { duration: 0.55 } }
const HOP: TargetAndTransition = { y: [0, -18, 0, -6, 0], rotate: [0, -10, 6, 0], transition: { duration: 0.65 } }
const SPIN: TargetAndTransition = { y: [0, -14, 0], rotate: [0, 180, 360], transition: { duration: 0.7, ease: 'easeOut' } }
const TWIRL: TargetAndTransition = { rotate: [0, 6, -5, 3, 0], scaleY: [1, 0.96, 1.02, 1], transition: { duration: 0.9, ease: 'easeOut' } }

function Sun({ still }: { still?: boolean }) {
  const id = useId().replace(/:/g, '')
  return (
    <Poke name="sun" still={still} sound={bsfx.twinkle} move={{ scale: [1, 1.14, 0.97, 1], transition: { duration: 0.6 } }} style={{ right: '5cqw', top: 'calc(var(--top-clear, 96px) * 0.35 + 3cqh)', width: '22cqmin', height: '22cqmin' }}>
      <svg viewBox="-130 -130 260 260" aria-hidden style={{ position: 'absolute', inset: '-50%', width: '200%', height: '200%', pointerEvents: 'none' }}>
        <defs>
          <radialGradient id={id}>
            <stop offset="0.2" stopColor="#FFF6CF" stopOpacity="0.85" />
            <stop offset="1" stopColor="#FFF6CF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="130" fill={`url(#${id})`} />
      </svg>
      <motion.svg viewBox="-65 -65 130 130" aria-hidden animate={{ rotate: 360 }} transition={{ duration: 90, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', willChange: 'transform' }}>
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M-5 -46 C-5 -50 5 -50 5 -46 L2.5 -60 C2 -63 -2 -63 -2.5 -60Z" fill="#FFE08A" transform={`rotate(${i * 30})`} opacity={i % 2 ? 0.75 : 1} />
        ))}
      </motion.svg>
      <svg viewBox="-65 -65 130 130" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <circle r="38" fill="#FFDD7A" />
        <circle cx="4" cy="-4" r="31" fill="#FFE99E" />
        <circle cx="10" cy="-11" r="17" fill="#FFF5CC" />
      </svg>
    </Poke>
  )
}

function Cloud() {
  return (
    <svg viewBox="0 0 200 92" aria-hidden style={{ width: '100%', display: 'block' }}>
      <g fill="#fff" opacity="0.96">
        <circle cx="48" cy="58" r="24" />
        <circle cx="84" cy="40" r="32" />
        <circle cx="126" cy="46" r="27" />
        <circle cx="156" cy="62" r="19" />
        <rect x="24" y="56" width="152" height="26" rx="13" />
      </g>
      <path d="M30 74 C60 70 100 78 170 70 C176 76 170 82 163 82 L37 82 C31 82 28 78 30 74Z" fill="#E2E6F7" />
      <path d="M96 20 C108 14 124 20 132 30" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" />
    </svg>
  )
}

const CLOUDS = [
  { left: '8cqw', top: '13cqh', w: 24, drift: 4, secs: 46 },
  { left: '58cqw', top: '22cqh', w: 15, drift: -4, secs: 54 },
]

/** Far off on the horizon: a low green headland on the left and a hazy point on the right, so the sea has an end. */
function Far() {
  return (
    <svg viewBox="0 0 1200 60" preserveAspectRatio="xMidYMax meet" aria-hidden style={{ ...layer, bottom: `calc(${HORIZON} - 1px)`, height: '8cqh' }}>
      <path d="M-900 60 V40 C-700 34 -520 30 -380 24 C-250 18 -150 14 -60 20 C20 26 80 40 150 50 C190 55 230 58 260 60Z" fill="#A9D3BE" />
      <path d="M-60 20 C20 26 80 40 150 50 C190 55 230 58 260 60 H120 C90 48 40 34 -60 20Z" fill="#C5E3D0" />
      <path d="M-380 24 C-250 18 -150 14 -60 20 C-140 22 -240 30 -300 40 C-340 46 -360 54 -370 60 H-900 V40 C-700 34 -520 30 -380 24Z" fill="#94C2AE" opacity="0.6" />
      <path d="M940 60 C980 50 1040 44 1110 42 C1200 40 1300 44 1400 46 C1700 50 1900 52 2100 54 V60Z" fill="#B9D7E3" />
      <path d="M940 60 C980 50 1040 44 1110 42 C1060 48 1020 54 1000 60Z" fill="#CFE5EE" />
    </svg>
  )
}

/** A long line of little wave crests that drifts slowly back and forth. */
function WaveLine({ bottom, secs, drift, opacity, scale }: { bottom: string; secs: number; drift: number; opacity: number; scale: number }) {
  const crests = Array.from({ length: 18 }, (_, i) => ({ x: i * 80 + rnd(i, scale) * 30, w: 22 + rnd(i, scale * 2.3) * 24 }))
  return (
    <motion.svg
      viewBox="0 0 1440 20"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      animate={{ x: [`${-drift}cqw`, `${drift}cqw`] }}
      transition={{ duration: secs, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
      style={{ ...layer, left: '-10cqw', width: '120cqw', bottom, height: `${scale * 1.6}cqh`, opacity, willChange: 'transform' }}
    >
      {crests.map((c, i) => (
        <path key={i} d={`M${c.x} 12 q${c.w / 2} -8 ${c.w} 0`} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      ))}
    </motion.svg>
  )
}

/** Where the sea meets the sand: the wet edge of the sand, and over it a lacy line of foam and a thin sheet of water
 *  that wash in and out. */
function Shore() {
  // A row of little round bumps along y, from left to right.
  const lace = (y: number, r: number, n: number) => {
    let d = `M-20 ${y}`
    for (let i = 0; i < n; i++) d += ` a${r} ${r * 0.7} 0 0 1 ${r * 2} 0`
    return d
  }
  return (
    <>
      <svg viewBox="0 0 800 30" preserveAspectRatio="xMidYMin slice" aria-hidden style={{ ...layer, bottom: `calc(${SHORE} - 4cqh)`, height: '4.2cqh' }}>
        <path d="M-20 0 H820 V18 C700 24 600 16 460 20 C320 24 200 16 60 22 C20 24 0 22 -20 22Z" fill={SAND.wet} />
        <path d="M-20 0 H820 V8 C700 12 600 6 460 9 C320 12 200 6 60 10 C20 11 0 10 -20 10Z" fill="#DCC28E" opacity="0.6" />
      </svg>
      <motion.svg
        viewBox="0 0 800 30"
        preserveAspectRatio="xMidYMin slice"
        aria-hidden
        animate={{ y: ['-0.4cqh', '1.2cqh', '-0.4cqh'] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ ...layer, bottom: `calc(${SHORE} - 3cqh)`, height: '4.4cqh', willChange: 'transform' }}
      >
        {/* the thin sheet of water running up the sand */}
        <path d="M-20 0 H820 V16 C720 22 620 14 500 18 C380 22 260 13 140 18 C70 21 20 18 -20 17Z" fill="#B9ECEE" opacity="0.8" />
        {/* the foam: lace on its sea side, a soft wavy edge on its sand side */}
        <path d={`${lace(6, 9, 46)} V12 C700 15 600 10 460 13 C320 16 200 10 60 14 C20 15 0 14 -20 14Z`} fill="#fff" />
        <path d={lace(6, 9, 46)} transform="translate(9 -3)" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
      </motion.svg>
    </>
  )
}

/** The sand from the shore down: a few soft swells (lit on their sunny right side) and grains. Fills only. */
function Sand() {
  const grains = Array.from({ length: 40 }, (_, i) => ({ x: 6 + rnd(i, 1.7) * 788, y: 12 + rnd(i, 2.9) * 200, r: 1.4 + rnd(i, 4.3) * 1.6 }))
  return (
    <svg viewBox="0 0 800 220" preserveAspectRatio="xMidYMin slice" aria-hidden style={{ ...layer, bottom: 0, height: `calc(${SHORE} - 2cqh)` }}>
      <path d="M-20 70 C140 52 300 58 460 66 C600 72 720 60 820 58 V84 C720 84 600 94 460 90 C300 84 140 84 -20 96Z" fill={SAND.shade} opacity="0.45" />
      <path d="M-20 70 C140 52 300 58 460 66 C600 72 720 60 820 58 V66 C720 68 600 80 460 76 C300 68 140 66 -20 80Z" fill={SAND.light} opacity="0.9" />
      <path d="M-20 150 C160 132 320 140 480 148 C620 154 740 140 820 138 V168 C720 166 620 182 480 178 C320 172 160 168 -20 182Z" fill={SAND.shade} opacity="0.4" />
      <path d="M-20 150 C160 132 320 140 480 148 C620 154 740 140 820 138 V146 C720 148 620 162 480 158 C320 150 160 148 -20 160Z" fill={SAND.light} opacity="0.9" />
      {grains.map((g, i) => (
        <ellipse key={i} cx={g.x} cy={g.y} rx={g.r * 1.6} ry={g.r} fill={SAND.shade} opacity="0.8" />
      ))}
    </svg>
  )
}

/** A beach umbrella in pink and white stripes, stuck in the sand at a tilt, its shadow falling away from the sun. */
function Umbrella() {
  const id = useId().replace(/:/g, '')
  const CANOPY = 'M8 80C12 40 52 16 100 16C148 16 188 40 192 80Q177 70 162 80Q146 70 131 80Q115 70 100 80Q85 70 69 80Q54 70 38 80Q23 70 8 80Z'
  return (
    <svg viewBox="0 0 200 230" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <defs>
        <clipPath id={id}>
          <path d={CANOPY} />
        </clipPath>
      </defs>
      <ellipse cx="74" cy="224" rx="84" ry="7" fill="#7A6AB8" opacity="0.16" />
      <g transform="rotate(-9 112 224)">
        <rect x="108" y="60" width="8" height="166" rx="4" fill="#F4F1FB" />
        <rect x="108" y="60" width="3.5" height="166" rx="1.75" fill="#CEC6E4" />
        <path d="M100 224 C102 216 122 216 124 224Z" fill={SAND.shade} />
        <g transform="translate(12 0)">
          <path d={CANOPY} fill="#FF8FB8" />
          <g clipPath={`url(#${id})`}>
            {[
              [38, 69],
              [100, 131],
              [162, 194],
            ].map(([a, b]) => (
              <path key={a} d={`M100 12L${a} 84H${b}Z`} fill="#FFF7F0" />
            ))}
            {/* the shade on the side away from the sun, and the light on the sunny side */}
            <path d="M0 0H70C50 26 42 52 40 90H0Z" fill="#C9579A" opacity="0.28" />
            <path d="M124 20C150 26 176 44 186 70L170 70C162 48 146 32 124 20Z" fill="#fff" opacity="0.45" />
          </g>
          <path d="M8 80Q23 70 38 80Q54 70 69 80Q85 70 100 80Q115 70 131 80Q146 70 162 80Q177 70 192 80" fill="none" stroke="#E7699C" strokeWidth="3" opacity="0.6" />
          <circle cx="100" cy="13" r="6" fill="#FFF7F0" />
          <circle cx="102" cy="11" r="2.5" fill="#fff" />
        </g>
      </g>
    </svg>
  )
}

/** The surf lifesavers' flag, red over yellow, flapping in the sea breeze. Swim between the flags! */
function SurfFlag({ still }: { still?: boolean }) {
  const cloth = useAnimationControls()
  return (
    <Poke
      name="flag"
      still={still}
      sound={() => {
        bsfx.flap()
        void cloth.start({ skewY: [0, -10, 8, -6, 3, 0], scaleX: [1, 0.86, 1.04, 0.92, 1], transition: { duration: 0.9 } })
      }}
      move={{ rotate: [0, -3, 2, 0], transition: { duration: 0.7 } }}
      style={{ right: '4cqw', bottom: `calc(${SHORE} - 9cqh)`, height: '34cqmin', aspectRatio: '120 / 230', transformOrigin: '20% 100%' }}
    >
      <svg viewBox="0 0 120 230" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
        <ellipse cx="14" cy="225" rx="34" ry="5" fill="#7A6AB8" opacity="0.16" />
        <rect x="18" y="8" width="7" height="218" rx="3.5" fill="#F4F1FB" />
        <rect x="18" y="8" width="3" height="218" rx="1.5" fill="#CEC6E4" />
        <circle cx="21.5" cy="8" r="5.5" fill="#FFC83D" />
        <path d="M10 226 C12 216 32 216 34 226Z" fill={SAND.shade} />
      </svg>
      {/* The cloth is its own little layer: it ripples all the time without the pole redrawing. */}
      <motion.div animate={cloth} style={{ position: 'absolute', left: '20%', top: '6%', width: '72%', transformOrigin: '0% 50%', willChange: 'transform' }}>
        <motion.svg
          viewBox="0 0 90 64"
          aria-hidden
          animate={{ skewY: [0, -3, 0, 2.5, 0], scaleX: [1, 0.95, 1, 0.97, 1] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ width: '100%', display: 'block', overflow: 'visible', transformOrigin: '0% 50%', willChange: 'transform' }}
        >
          <path d="M0 2 C22 -2 44 6 66 2 C74 1 82 0 88 2 C86 12 86 22 88 32 H0Z" fill="#F0534A" />
          <path d="M0 32 H88 C86 42 86 52 88 62 C80 60 72 61 66 62 C44 66 22 58 0 62Z" fill="#FFC83D" />
          <path d="M0 2 C22 -2 44 6 66 2 C74 1 82 0 88 2 C87 6 87 10 87 14 C70 12 50 16 30 10 C18 7 8 8 0 10Z" fill="#FF7A6E" opacity="0.8" />
          <path d="M0 52 C22 48 44 56 66 52 C74 51 82 50 87 52 C87 56 87 59 88 62 C80 60 72 61 66 62 C44 66 22 58 0 62Z" fill="#EBA123" opacity="0.7" />
        </motion.svg>
      </motion.div>
    </Poke>
  )
}

function Scallop() {
  return (
    <svg viewBox="0 0 60 50" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="28" cy="47" rx="26" ry="3" fill="#7A6AB8" opacity="0.14" />
      <path d="M30 44 C14 44 4 34 4 22 C4 10 16 4 30 4 C44 4 56 10 56 22 C56 34 46 44 30 44Z" fill="#FF8FB8" />
      <path d="M30 44 C14 44 4 34 4 22 C4 14 8 9 14 6 C10 14 10 30 30 44Z" fill="#E7699C" opacity="0.7" />
      <path d="M30 42 L14 10 M30 42 L24 6 M30 42 L36 6 M30 42 L46 10" stroke="#FFC4DA" strokeWidth="3" strokeLinecap="round" />
      <path d="M22 44 C22 40 38 40 38 44 L36 48 H24Z" fill="#E7699C" />
    </svg>
  )
}

function Conch() {
  return (
    <svg viewBox="0 0 64 44" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="32" cy="41" rx="28" ry="3" fill="#7A6AB8" opacity="0.14" />
      <path d="M6 30 C6 16 18 8 34 8 C48 8 60 16 60 26 C60 34 50 40 36 40 L12 40 C8 40 6 36 6 30Z" fill="#FFC2A8" />
      <path d="M6 30 C6 18 16 10 28 9 C20 16 18 28 22 40 H12 C8 40 6 36 6 30Z" fill="#F09D80" opacity="0.8" />
      <path d="M40 12 C50 14 56 20 57 26" stroke="#FFE2D4" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M30 16 C38 18 42 24 40 30 C38 34 32 34 30 30 C28 26 32 24 34 26" stroke="#F09D80" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  )
}

function Starfish() {
  const R = 30
  const r = 13
  const pt = (deg: number, rad: number) => `${(32 + Math.cos((deg * Math.PI) / 180) * rad).toFixed(1)} ${(32 + Math.sin((deg * Math.PI) / 180) * rad).toFixed(1)}`
  let d = `M${pt(-126, r)}`
  for (let i = 0; i < 5; i++) {
    const a = -90 + i * 72
    d += `Q${pt(a - 9, R * 1.12)} ${pt(a, R)}Q${pt(a + 9, R * 1.12)} ${pt(a + 36, r)}`
  }
  return (
    <svg viewBox="0 0 64 64" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="32" cy="58" rx="24" ry="3" fill="#7A6AB8" opacity="0.14" />
      <g transform="translate(0 -2)">
        <path d={`${d}Z`} fill="#FF9C7A" />
        <path d={`${d}Z`} fill="#E5735A" opacity="0.6" transform="translate(-2 2)" />
        <path d={`${d}Z`} fill="#FF9C7A" transform="translate(1 -1)" />
        {[-90, -18, 54, 126, 198].map((a) => (
          <circle key={a} cx={32 + Math.cos((a * Math.PI) / 180) * 17} cy={32 + Math.sin((a * Math.PI) / 180) * 17} r="2.2" fill="#FFC4AE" />
        ))}
        <circle cx="32" cy="32" r="3" fill="#FFC4AE" />
      </g>
    </svg>
  )
}

/** A silver gull standing on the sand. A tap: she calls, flaps and hops. */
function Gull({ still }: { still?: boolean }) {
  const body = useAnimationControls()
  const wing = useAnimationControls()
  return (
    <motion.svg
      viewBox="0 0 100 100"
      aria-hidden
      data-poke="gull"
      animate={body}
      onClick={
        still
          ? undefined
          : (e) => {
              e.stopPropagation()
              bsfx.gull()
              void body.start({ y: [0, -16, 0, -5, 0], transition: { duration: 0.7, ease: 'easeOut' } })
              void wing.start({ rotate: [0, -50, -10, -46, 0], transition: { duration: 0.75 } })
            }
      }
      style={{ position: 'absolute', right: '17cqw', bottom: `calc(${SHORE} - 13cqh)`, height: '11cqmin', overflow: 'visible', pointerEvents: still ? 'none' : 'auto', cursor: still ? undefined : 'pointer', willChange: 'transform' }}
    >
      {/* a finger-sized place to tap, bigger than the bird */}
      <rect x="-30" y="-34" width="160" height="160" fill="transparent" />
      <ellipse cx="52" cy="96" rx="26" ry="3.5" fill="#7A6AB8" opacity="0.16" />
      {/* legs */}
      {inked(() => (
        <path d="M46 78 L44 94 L38 96 H48 L50 78Z M58 78 L58 94 L52 96 H62 L62 78Z" fill="#FF9C57" />
      ))}
      {/* tail, body */}
      {inked((pass) => (
        <>
          <path d="M70 58 L94 50 L90 64 L70 70Z" fill="#9C9EB8" />
          <path d="M24 56 C24 42 40 36 56 38 C72 40 82 50 80 62 C78 76 64 82 50 82 C34 82 24 70 24 56Z" fill="#fff" />
          {!pass && <path d="M30 70 C38 80 54 84 66 78 C56 80 40 78 30 70Z" fill="#DDD8F0" />}
        </>
      ))}
      {/* the wing folds over her back and lifts on a tap */}
      <motion.g animate={wing} style={{ ...box, transformOrigin: '15% 20%' }}>
        {inked((pass) => (
          <>
            <path d="M40 48 C52 42 72 44 84 56 C76 64 58 66 44 60 C38 56 36 52 40 48Z" fill="#B9BBCE" />
            {!pass && <path d="M66 58 C72 60 78 60 84 56 C80 62 72 64 64 62Z" fill="#3A2A33" opacity="0.85" />}
          </>
        ))}
      </motion.g>
      {/* head and beak */}
      {inked((pass) => (
        <>
          <path d="M8 34 L24 30 L24 38 L10 38Z" fill="#FFC83D" />
          {!pass && <path d="M10 36 L24 34 L24 38 L10 38Z" fill="#F0534A" opacity="0.8" />}
          <circle cx="32" cy="34" r="13" fill="#fff" />
        </>
      ))}
      <ellipse cx="29" cy="31" rx="2.6" ry="3" fill="#2B2330" />
      <circle cx="29.8" cy="30" r="1" fill="#fff" />
      <path d="M33 40 C35 41 37 41 38 40" {...line(1.6, '#C8C2DC')} />
    </motion.svg>
  )
}

/** A gull gliding over the sea, flapping now and then. */
function FlyingGull({ still }: { still?: boolean }) {
  const flap = useAnimationControls()
  return (
    <motion.div
      animate={{ x: ['-12cqw', '112cqw'], y: ['0cqh', '-3cqh', '1cqh', '-2cqh', '0cqh'] }}
      transition={{ x: { duration: 30, repeat: Infinity, ease: 'linear' }, y: { duration: 30, repeat: Infinity, ease: 'easeInOut' } }}
      style={{ position: 'absolute', left: 0, top: '30cqh', width: '9cqmin', willChange: 'transform' }}
    >
      <svg
        viewBox="0 0 120 60"
        aria-hidden
        data-poke="flying-gull"
        onClick={
          still
            ? undefined
            : (e) => {
                e.stopPropagation()
                bsfx.gull()
                void flap.start({ scaleY: [1, -0.6, 1, -0.6, 1], transition: { duration: 0.6 } })
              }
        }
        style={{ width: '100%', display: 'block', overflow: 'visible', pointerEvents: still ? 'none' : 'auto', cursor: still ? undefined : 'pointer' }}
      >
        {/* a finger-sized place to tap, bigger than the bird */}
        <rect x="-50" y="-80" width="220" height="220" fill="transparent" />
        <motion.g animate={flap} style={{ ...box, transformOrigin: '50% 80%' }}>
          <motion.g animate={{ scaleY: [1, 1, -0.5, 1, 1] }} transition={{ duration: 5, repeat: Infinity, times: [0, 0.7, 0.76, 0.82, 1] }} style={{ ...box, transformOrigin: '50% 90%' }}>
            {inked(() => (
              <path d="M8 22 C24 10 44 14 58 36 C72 14 94 8 112 20 C96 22 76 30 62 46 L56 46 C44 30 26 22 8 22Z" fill="#fff" />
            ))}
            <path d="M8 22 C14 18 20 16 26 16 C20 20 14 22 8 22Z M112 20 C106 16 100 14 94 14 C100 18 106 20 112 20Z" fill="#3A2A33" />
          </motion.g>
        </motion.g>
        {inked(() => (
          <>
            <ellipse cx="59" cy="44" rx="13" ry="7" fill="#fff" />
            <path d="M44 42 L36 44 L44 46Z" fill="#FFC83D" />
          </>
        ))}
      </svg>
    </motion.div>
  )
}

/** What lies on the sand: [kind, left in cqw, how far below the shore in cqh, height in cqmin]. */
const PROPS: [kind: 'scallop' | 'conch' | 'star', left: number, below: number, size: number][] = [
  ['conch', 17, 6, 6.5],
  ['scallop', 58, 3, 6],
  ['star', 68, 15, 10],
  ['scallop', 8, 18, 8],
]
const ART = { scallop: <Scallop />, conch: <Conch />, star: <Starfish /> }
const MOVE = { scallop: HOP, conch: HOP, star: SPIN }

/** Fills its parent. `still` is the picture alone: nothing in it can be tapped (the story, where a tap anywhere skips). */
export function BeachScene({ still = false }: { still?: boolean }) {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'size', background: SAND.base, pointerEvents: still ? 'none' : undefined }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: HORIZON, background: 'linear-gradient(#6FC1F2 0%, #9AD6F8 45%, #CBECFB 82%, #E6F6FD 100%)' }} />
      <Sun still={still} />
      {CLOUDS.map((c, i) => (
        <motion.div key={i} animate={{ x: [`${-c.drift}cqw`, `${c.drift}cqw`] }} transition={{ duration: c.secs, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }} style={{ position: 'absolute', left: c.left, top: c.top, width: `${c.w}cqmin`, willChange: 'transform' }}>
          <Poke name="cloud" still={still} sound={bsfx.puff} move={SQUISH} style={{ position: 'relative', width: '100%' }}>
            <Cloud />
          </Poke>
        </motion.div>
      ))}
      <Far />
      {/* the sea: deep turquoise far out, paler over the sand near the shore */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: SHORE, height: `calc(${HORIZON} - ${SHORE})`, background: 'linear-gradient(#36ADD0 0%, #4CC0D8 30%, #6DD2DF 70%, #95E2E6 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: `calc(${HORIZON} - 0.6cqh)`, height: '0.6cqh', background: '#7FD3EA', opacity: 0.8 }} />
      <WaveLine bottom={`calc(${HORIZON} - 7cqh)`} secs={13} drift={3} opacity={0.35} scale={1} />
      <WaveLine bottom={`calc(${HORIZON} - 14cqh)`} secs={10} drift={-4} opacity={0.45} scale={1.4} />
      <WaveLine bottom={`calc(${SHORE} + 6cqh)`} secs={8} drift={5} opacity={0.55} scale={1.8} />
      <FlyingGull still={still} />
      <Shore />
      <Sand />
      <Poke name="umbrella" still={still} sound={bsfx.flap} move={TWIRL} style={{ left: '1cqw', bottom: `calc(${SHORE} - 12cqh)`, height: '40cqmin', transformOrigin: '56% 100%' }}>
        <Umbrella />
      </Poke>
      <SurfFlag still={still} />
      <Gull still={still} />
      {PROPS.map(([kind, left, below, size], i) => (
        <Poke key={i} name={kind} still={still} sound={bsfx.boop} move={MOVE[kind]} style={{ left: `${left}cqw`, bottom: `calc(${SHORE} - ${below}cqh)`, height: `${size}cqmin`, transformOrigin: '50% 100%' }}>
          {ART[kind]}
        </Poke>
      ))}
    </div>
  )
}

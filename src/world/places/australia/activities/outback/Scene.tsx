// The Red Outback, drawn by hand (no generated pictures, docs/art.md): a wide blue sky going warm at the horizon, the
// sun, Uluru standing on the plain with far ranges in the haze, and red earth rolling down to where Pip stands, with
// ghost gums, spinifex, termite mounds and paper daisies on it. Scenery has the game shelf's flat look: no outlines,
// a base, a shade and a light tone, lit from the sun's side (the right, like Pip). The animals keep the puppets' ink
// line (critters.tsx). Nearly everything answers a tap; none of it is an answer to anything.
import { motion, useAnimationControls, type TargetAndTransition } from 'motion/react'
import { useId, type CSSProperties, type ReactNode } from 'react'
import { Galah, Lizard } from './critters'
import { osfx } from './sfx'

/** How high the horizon is, from the bottom of the screen. */
const HORIZON = '45cqh'
/** The red earth at Pip's feet. */
export const GROUND = '#E06C4A'

const layer: CSSProperties = { position: 'absolute', left: 0, width: '100%', display: 'block', overflow: 'visible', pointerEvents: 'none' }
const rnd = (i: number, n: number) => {
  const v = Math.sin((i + 1) * 12.9898 * n) * 43758.5453
  return v - Math.floor(v)
}

/** Something in the scene she can poke: it plays `sound` and does `move`. Its own layer, so the scene never redraws. */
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
      {children}
    </motion.div>
  )
}

const SWAY: TargetAndTransition = { rotate: [0, -4, 3, -2, 0], transition: { duration: 0.9, ease: 'easeOut' } }
const WOBBLE: TargetAndTransition = { rotate: [0, -7, 6, -3, 0], scaleY: [1, 0.94, 1.03, 1], transition: { duration: 0.6 } }
const SQUISH: TargetAndTransition = { scaleX: [1, 1.14, 0.96, 1], scaleY: [1, 0.84, 1.05, 1], transition: { duration: 0.55 } }
const BOB: TargetAndTransition = { y: [0, -10, 0, -4, 0], rotate: [0, 6, -4, 0], transition: { duration: 0.6 } }
const NUDGE: TargetAndTransition = { x: [0, -5, 5, -2, 0], transition: { duration: 0.4 } }

function Sun({ still }: { still?: boolean }) {
  const id = useId().replace(/:/g, '')
  return (
    <Poke name="sun" still={still} sound={osfx.twinkle} move={{ scale: [1, 1.14, 0.97, 1], transition: { duration: 0.6 } }} style={{ right: '4cqw', top: 'calc(var(--top-clear, 96px) * 0.35 + 3cqh)', width: '26cqmin', height: '26cqmin' }}>
      <svg viewBox="-130 -130 260 260" aria-hidden style={{ position: 'absolute', inset: '-50%', width: '200%', height: '200%', pointerEvents: 'none' }}>
        <defs>
          <radialGradient id={id}>
            <stop offset="0.2" stopColor="#FFF3C4" stopOpacity="0.85" />
            <stop offset="1" stopColor="#FFF3C4" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="130" fill={`url(#${id})`} />
      </svg>
      <motion.svg viewBox="-65 -65 130 130" aria-hidden animate={{ rotate: 360 }} transition={{ duration: 90, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', willChange: 'transform' }}>
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M-5 -46 C-5 -50 5 -50 5 -46 L2.500 -60 C2 -63 -2 -63 -2.500 -60Z" fill="#FFE08A" transform={`rotate(${i * 30})`} opacity={i % 2 ? 0.75 : 1} />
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
      <path d="M30 74 C60 70 100 78 170 70 C176 76 170 82 163 82 L37 82 C31 82 28 78 30 74Z" fill="#E4DDF6" />
      <path d="M96 20 C108 14 124 20 132 30" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" />
    </svg>
  )
}

const CLOUDS = [
  { left: '6cqw', top: '15cqh', w: 26, drift: 5, secs: 44 },
  { left: '46cqw', top: '24cqh', w: 17, drift: -4, secs: 52 },
  { left: '68cqw', top: '34cqh', w: 13, drift: 3, secs: 38 },
]

// Uluru, as on the game shelf's banner: a long rock with steep rounded ends and a gently rolling top. Drawn lit on its
// left and turned round, so the sun's side is the bright one.
export const ROCK = 'M226 306C230 280 240 256 258 236C274 218 296 206 326 200C360 194 410 190 470 190C520 189 560 194 600 192C650 190 700 192 740 198C772 204 796 216 814 234C834 254 846 280 852 306Z'
const BUSHES = Array.from({ length: 46 }, (_, i) => ({ x: -900 + i * 66 + rnd(i, 1.3) * 34, r: 7 + rnd(i, 2.1) * 8, on: rnd(i, 3.7) > 0.28 })).filter((b) => b.on)

/** Far away: ranges in the haze, the domes of Kata Tjuta, Uluru, and a line of scrub along the plain. The drawing
 *  keeps its shape on every screen and stands on the horizon; its ranges run on past both edges. */
function Far() {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax meet" aria-hidden style={{ ...layer, bottom: `calc(${HORIZON} - 1px)`, height: '32cqh' }}>
      <defs>
        <clipPath id={`${id}r`}>
          <path d={ROCK} />
        </clipPath>
        <linearGradient id={`${id}f`} x1="0" y1="190" x2="0" y2="300" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#D7B5D6" />
          <stop offset="1" stopColor="#F3D3D2" />
        </linearGradient>
      </defs>
      {/* low ranges that run on past the edges of a wide screen */}
      <path d="M-1700 300 V280 C-1400 268 -1200 276 -1000 268 C-820 262 -640 274 -420 280 C-300 284 -200 282 -100 286 V300Z M1380 300 V284 C1500 276 1640 264 1800 268 C2000 272 2200 262 2400 270 C2600 276 2800 272 2900 278 V300Z" fill={`url(#${id}f)`} />
      {/* the domes */}
      <path d="M20 300 V276 C36 262 44 236 66 226 C84 218 100 226 108 242 C116 214 140 196 168 200 C194 204 206 226 210 246 C222 232 244 230 258 244 C270 256 274 270 290 276 C320 282 350 286 392 290 V300Z" fill={`url(#${id}f)`} />
      <path d="M66 226 C58 240 60 270 58 300 H20 V276 C36 262 44 236 66 226Z M108 242 C116 214 140 196 168 200 C150 212 142 244 144 300 H104 C106 280 106 260 108 242Z M210 246 C222 232 244 230 258 244 C244 244 236 262 236 300 H208 C210 280 210 262 210 246Z" fill="#C59BC3" opacity="0.5" />
      {/* a flat-topped mesa */}
      <path d="M1090 300 V274 C1116 270 1132 264 1144 252 L1156 242 H1264 L1278 252 C1302 264 1342 270 1400 272 V300Z" fill={`url(#${id}f)`} />
      <path d="M1144 252 L1156 242 H1192 C1174 254 1166 276 1166 300 H1090 V274 C1116 270 1132 264 1144 252Z" fill="#C59BC3" opacity="0.5" />
      {/* the pale plain under them */}
      <rect x="-2200" y="288" width="5600" height="12" fill="#F8C8AA" />

      {/* Uluru: red rock, grooves down its face, its shadow on the plain */}
      <ellipse cx="760" cy="293" rx="330" ry="7" fill="#B65A4A" opacity="0.28" />
      <g transform="translate(770 293) scale(-0.98 1.34) translate(-539 -306)">
        <g clipPath={`url(#${id}r)`}>
          <rect x="220" y="180" width="640" height="132" fill="#C2543F" />
          <path d="M226 306C230 280 240 256 258 236C274 218 296 206 326 200C360 194 410 190 470 190C520 189 560 194 600 192C640 190 676 191 712 194C732 232 742 270 746 306Z" fill="#E67553" />
          <path d="M226 306C230 280 240 256 258 236C274 218 296 206 326 200C360 194 410 190 470 190C510 189 540 192 560 194C500 198 440 204 390 216C330 232 292 264 274 306Z" fill="#F08B66" />
          <path d="M252 270C266 240 290 220 322 210M346 202C400 194 460 192 520 194" fill="none" stroke="#F9AE8C" strokeWidth="7" strokeLinecap="round" />
          <g fill="none" stroke="#D56548" strokeWidth="5" strokeLinecap="round">
            <path d="M330 226C324 252 324 280 330 304M402 210C398 242 400 274 406 304M478 204C476 236 478 270 482 304M554 206C554 238 556 272 560 304M630 204C632 236 634 270 638 304M694 208C698 238 700 272 704 304" />
          </g>
          <g fill="none" stroke="#AB4838" strokeWidth="5" strokeLinecap="round">
            <path d="M760 214C770 242 776 274 778 304M808 236C816 258 820 282 822 304" />
          </g>
          <ellipse cx="360" cy="262" rx="12" ry="6" fill="#C2543F" />
          <ellipse cx="592" cy="250" rx="10" ry="5" fill="#C2543F" />
          <ellipse cx="660" cy="276" rx="8" ry="4" fill="#C2543F" />
        </g>
      </g>

      {/* scrub along the plain, hazy sage */}
      {BUSHES.map((b, i) => (
        <g key={i}>
          <path d={`M${b.x - b.r * 1.5} 294 a${b.r * 0.7} ${b.r * 0.7} 0 0 1 ${b.r * 0.9} ${-b.r * 0.8} a${b.r} ${b.r} 0 0 1 ${b.r * 1.5} ${-b.r * 0.1} a${b.r * 0.75} ${b.r * 0.75} 0 0 1 ${b.r * 0.8} ${b.r * 0.9}Z`} fill="#A2B184" />
          <circle cx={b.x + b.r * 0.35} cy={294 - b.r * 1.05} r={b.r * 0.42} fill="#C2CE9E" />
        </g>
      ))}
    </svg>
  )
}

/** The red earth from the horizon down: soft swells with a lit top and a shaded foot, wind streaks, pebbles, and the
 *  paler track Pip hops along. One stretched drawing of fills only, so it fits any screen. */
function Earth() {
  const streaks = Array.from({ length: 22 }, (_, i) => ({ x: rnd(i, 1.7) * 232, y: 12 + rnd(i, 2.9) * 84, w: 6 + rnd(i, 4.3) * 12 }))
  const pebbles = Array.from({ length: 16 }, (_, i) => ({ x: 4 + rnd(i, 5.1) * 232, y: 16 + rnd(i, 6.7) * 80, r: 0.7 + rnd(i, 7.9) * 0.9 }))
  return (
    <svg viewBox="0 0 240 100" preserveAspectRatio="none" aria-hidden style={{ ...layer, bottom: 0, height: HORIZON }}>
      <path d="M0 0 H240 V5 C200 3 160 7 120 5 C80 3 40 7 0 4Z" fill="#F6BC9A" opacity="0.8" />
      <path d="M-10 15 C30 8 70 8 110 13 C150 18 190 11 250 14 L250 20 C190 18 150 24 110 20 C70 16 30 17 -10 22Z" fill="#F4A47B" opacity="0.6" />
      <path d="M-10 22 C30 17 70 16 110 20 C150 24 190 18 250 20 L250 25 C190 25 150 29 110 26 C70 22 30 24 -10 27Z" fill="#CC5539" opacity="0.2" />
      <path d="M-10 37 C40 29 90 31 140 36 C180 40 220 33 250 35 L250 42 C210 41 180 47 140 43 C90 38 40 39 -10 45Z" fill="#EE9369" opacity="0.55" />
      <path d="M-10 45 C40 39 90 38 140 43 C180 47 220 41 250 42 L250 48 C210 48 180 53 140 50 C90 46 40 46 -10 51Z" fill="#C8513A" opacity="0.2" />
      <path d="M-10 62 C50 55 100 58 150 62 C190 65 220 59 250 60 L250 67 C220 66 190 72 150 69 C100 65 50 63 -10 69Z" fill="#EA8760" opacity="0.5" />
      {/* the track */}
      <path d="M-10 81 C40 76 90 80 130 78 C170 76 210 80 250 77 L250 100 L-10 100Z" fill="#EC9169" opacity="0.6" />
      <path d="M-10 81 C40 76 90 80 130 78 C170 76 210 80 250 77 L250 79 C210 82 170 78 130 80 C90 82 40 78 -10 83Z" fill="#F8B994" opacity="0.7" />
      {streaks.map((s, i) => (
        <rect key={i} x={s.x} y={s.y} width={s.w} height={0.9} rx={0.45} fill="#F8B994" opacity={0.5} />
      ))}
      {pebbles.map((p, i) => (
        <g key={i}>
          <ellipse cx={p.x} cy={p.y} rx={p.r * 1.5} ry={p.r} fill="#BE4D38" />
          <ellipse cx={p.x + p.r * 0.4} cy={p.y - p.r * 0.3} rx={p.r * 0.8} ry={p.r * 0.45} fill="#DC7556" />
        </g>
      ))}
    </svg>
  )
}

/** A ghost gum: a white trunk that forks, soft sage crowns, its shadow falling away from the sun. */
function GumTree() {
  return (
    <svg viewBox="0 0 220 270" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="74" cy="264" rx="66" ry="7" fill="#4B3A8C" opacity="0.16" />
      <path d="M100 266 C104 226 102 196 94 166 C88 144 70 126 50 114 L58 102 C78 112 96 128 106 150 C108 124 114 98 130 76 L143 83 C128 108 122 134 122 160 C130 144 146 132 166 124 L172 137 C150 147 132 166 126 192 C122 218 122 242 126 266Z" fill="#FBF4E8" />
      <path d="M100 196 C80 192 54 186 22 170 C17 167 20 160 26 162 C56 174 82 178 102 180Z" fill="#FBF4E8" />
      <path d="M100 196 C80 192 54 186 22 170 C20 169 19 167 20 165 C52 180 80 186 101 188Z" fill="#D8CCE4" opacity="0.8" />
      <path d="M100 266 C104 226 102 196 94 166 C88 144 70 126 50 114 L54 108 C76 122 94 142 100 168 C108 200 110 232 110 266Z M108 150 C110 124 116 100 130 76 L135 79 C122 102 116 128 116 156Z" fill="#D8CCE4" opacity="0.8" />
      <g fill="#6FA57C">
        <circle cx="38" cy="100" r="30" />
        <circle cx="104" cy="62" r="34" />
        <circle cx="170" cy="118" r="26" />
      </g>
      <g fill="#8CC08C">
        <circle cx="50" cy="90" r="30" />
        <circle cx="80" cy="66" r="26" />
        <circle cx="128" cy="50" r="36" />
        <circle cx="160" cy="74" r="27" />
        <circle cx="182" cy="108" r="24" />
      </g>
      <g fill="#B4DBA9">
        <circle cx="62" cy="78" r="13" />
        <circle cx="140" cy="36" r="17" />
        <circle cx="170" cy="62" r="11" />
        <circle cx="190" cy="100" r="10" />
      </g>
    </svg>
  )
}

function Mound() {
  return (
    <svg viewBox="0 0 90 120" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="34" cy="115" rx="34" ry="5" fill="#4B3A8C" opacity="0.16" />
      <path d="M14 116 C14 92 20 78 24 60 C27 46 30 30 38 22 C42 8 54 8 56 22 C62 34 60 50 66 64 C72 82 78 96 78 116Z" fill="#DC7450" />
      <path d="M14 116 C14 92 20 78 24 60 C27 46 30 30 38 22 C40 14 45 10 49 12 C42 26 42 46 40 64 C38 84 40 100 42 116Z" fill="#B9523F" opacity="0.75" />
      <path d="M57 26 C61 38 60 52 65 64 C69 76 73 88 75 102" stroke="#F3A07C" strokeWidth="5" strokeLinecap="round" fill="none" />
      <ellipse cx="52" cy="70" rx="4" ry="6" fill="#B9523F" opacity="0.6" />
      <ellipse cx="60" cy="94" rx="3" ry="4" fill="#B9523F" opacity="0.6" />
    </svg>
  )
}

const BLADES = Array.from({ length: 15 }, (_, i) => {
  const a = ((-78 + i * 11.2 + (rnd(i, 1.9) - 0.5) * 6) * Math.PI) / 180
  const len = 38 + rnd(i, 3.3) * 18
  const bx = 50 + Math.sin(a) * 14
  return { d: `M${(bx - 3.4).toFixed(1)} 60 L${(50 + Math.sin(a) * len * 1.05).toFixed(1)} ${(60 - Math.cos(a) * len).toFixed(1)} L${(bx + 3.4).toFixed(1)} 60Z`, tone: i % 3 }
})

/** A tussock of spinifex: straw-gold blades fanning out of a round clump. */
function Spinifex() {
  return (
    <svg viewBox="0 0 100 64" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="44" cy="60" rx="38" ry="4" fill="#4B3A8C" opacity="0.14" />
      {BLADES.map((b, i) => (
        <path key={i} d={b.d} fill={['#D3B458', '#EBD07A', '#F7E7A6'][b.tone]} />
      ))}
      <path d="M22 60 C22 46 34 40 50 40 C66 40 78 46 78 60Z" fill="#E3C569" />
      <path d="M22 60 C22 46 34 40 50 40 C40 44 36 52 38 60Z" fill="#C7A64C" opacity="0.8" />
      <path d="M56 60 L62 34 L64 60Z M42 60 L38 36 L47 60Z M66 60 L76 42 L72 60Z" fill="#F7E7A6" />
    </svg>
  )
}

function Rock() {
  return (
    <svg viewBox="0 0 70 44" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="28" cy="40" rx="30" ry="4" fill="#4B3A8C" opacity="0.16" />
      <path d="M6 40 C4 26 12 12 26 8 C40 4 58 10 62 24 C64 32 62 38 60 40Z" fill="#C9583F" />
      <path d="M6 40 C4 26 12 12 26 8 C20 16 18 28 22 40Z" fill="#A54434" opacity="0.8" />
      <path d="M30 8 C44 5 58 11 62 24 C63 28 63 32 62 35 C56 24 46 16 30 8Z" fill="#E27F5C" />
    </svg>
  )
}

/** Pink paper daisies: the outback flowers after rain. */
function Daisies() {
  const flower = (x: number, y: number, s: number) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <ellipse key={a} cx="0" cy="-9" rx="4" ry="7" fill={a % 90 ? '#FF8FB8' : '#FFB3D0'} transform={`rotate(${a})`} />
      ))}
      <circle r="5" fill="#FFC83D" />
      <circle cx="1.5" cy="-1.5" r="2" fill="#FFE189" />
    </g>
  )
  return (
    <svg viewBox="0 0 80 70" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <path d="M22 68 C22 54 20 44 18 34 M42 68 C42 50 44 36 46 22 M60 68 C60 58 62 50 64 42" stroke="#7FB486" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M22 60 C14 58 10 52 10 48 C16 50 20 54 22 60Z M42 54 C50 52 54 46 54 42 C48 44 44 48 42 54Z M60 62 C54 60 51 56 51 53 C56 54 59 58 60 62Z" fill="#8CC08C" />
      {flower(18, 30, 1)}
      {flower(46, 18, 1.2)}
      {flower(64, 40, 0.85)}
    </svg>
  )
}

/** What stands on the earth: [kind, left in cqw, how far below the horizon in cqh, height in cqmin]. Further down the
 *  screen is nearer, so bigger; they are drawn back to front. */
const PROPS: [kind: 'gum' | 'mound' | 'tuft' | 'rock' | 'daisies', left: number, below: number, size: number][] = [
  ['gum', 31, 1.2, 12],
  ['tuft', 21, 2.4, 4],
  ['tuft', 47, 2, 3.4],
  ['mound', 91, 2.6, 6],
  ['tuft', 82, 4, 5],
  ['gum', 1, 6.5, 40],
  ['mound', 63, 6, 10.5],
  ['rock', 40, 8, 4],
  ['tuft', 54, 10, 7],
  ['daisies', 76, 11, 6.5],
  ['tuft', 16, 14, 8.5],
  ['tuft', 90, 15, 9.5],
  ['rock', 70, 19, 5.5],
  ['daisies', 27, 21, 8],
  ['rock', 7, 27, 6.5],
  ['tuft', 84, 30, 14],
  ['tuft', -4, 37, 19],
  ['daisies', 93, 38, 10],
]
const ART = { gum: <GumTree />, mound: <Mound />, tuft: <Spinifex />, rock: <Rock />, daisies: <Daisies /> }
const MOVE = { gum: SWAY, mound: NUDGE, tuft: WOBBLE, rock: NUDGE, daisies: BOB }
const SOUND = { gum: osfx.rustle, mound: osfx.tok, tuft: osfx.rustle, rock: osfx.tok, daisies: osfx.boop }

/** Fills its parent. `still` is the picture alone: nothing in it can be tapped (the story, where a tap anywhere
 *  skips, and the hop, where a tap anywhere hops). */
export function OutbackScene({ still = false }: { still?: boolean }) {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'size', background: GROUND, pointerEvents: still ? 'none' : undefined }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: HORIZON, background: 'linear-gradient(#6DBDF2 0%, #9DD5F8 42%, #D5EDFB 70%, #FFE9D0 90%, #FFD7B4 100%)' }} />
      <Sun still={still} />
      {CLOUDS.map((c, i) => (
        <motion.div key={i} animate={{ x: [`${-c.drift}cqw`, `${c.drift}cqw`] }} transition={{ duration: c.secs, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }} style={{ position: 'absolute', left: c.left, top: c.top, width: `${c.w}cqmin`, willChange: 'transform' }}>
          <Poke name="cloud" still={still} sound={osfx.puff} move={SQUISH} style={{ position: 'relative', width: '100%' }}>
            <Cloud />
          </Poke>
        </motion.div>
      ))}
      <motion.svg viewBox="0 0 90 40" aria-hidden animate={{ x: ['-6cqw', '10cqw'], y: ['0cqh', '-3cqh'] }} transition={{ duration: 34, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }} style={{ position: 'absolute', left: '38cqw', top: '36cqh', width: '9cqmin', willChange: 'transform', pointerEvents: 'none' }}>
        <path d="M6 16 q9 -9 18 0 q9 -9 18 0 M52 30 q7 -7 14 0 q7 -7 14 0" fill="none" stroke="#7F86C9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </motion.svg>
      <Far />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: HORIZON, background: `linear-gradient(#F3A982 0%, #EC8C63 16%, #E57752 45%, ${GROUND} 100%)` }} />
      <Earth />
      {PROPS.map(([kind, left, below, size], i) => (
        <Poke key={i} name={kind} still={still} sound={SOUND[kind]} move={MOVE[kind]} style={{ left: `${left}cqw`, bottom: `calc(${HORIZON} - ${below}cqh)`, height: `${size}cqmin`, transformOrigin: '50% 100%' }}>
          {ART[kind]}
          {kind === 'gum' && size > 20 && (
            <div style={{ position: 'absolute', left: '2%', bottom: '33.5%' }}>
              <Galah size={`${size * 0.34}cqmin`} still={still} />
            </div>
          )}
        </Poke>
      ))}
      {/* the lizard runs by now and then, half way to the horizon */}
      <motion.div initial={{ x: '-14cqw' }} animate={{ x: ['-14cqw', '-14cqw', '114cqw'] }} transition={{ repeat: Infinity, duration: 15, times: [0, 0.55, 1], ease: 'linear' }} style={{ position: 'absolute', left: 0, bottom: `calc(${HORIZON} - 17.5cqh)`, willChange: 'transform' }}>
        <Lizard size="10cqmin" still={still} />
      </motion.div>
    </div>
  )
}

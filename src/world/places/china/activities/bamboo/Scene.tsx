// The Bamboo Forest, drawn by hand (no generated pictures, docs/art.md): a misty morning in Sichuan. A pale sky and
// sun, rounded peaks fading into the haze, far bamboo groves, a lake with a little river winding out of it across the
// meadow, and tall bamboo standing at both edges of the screen. Scenery has the game shelf's flat look: no outlines,
// a base, a shade and a light tone, lit from the top left. The frog and the butterfly keep China's brown ink line
// (critters.tsx), like Bao Bao. Nearly everything answers a tap; none of it is an answer to anything.
import { motion, useAnimationControls, type TargetAndTransition } from 'motion/react'
import { useId, useState, type CSSProperties, type ReactNode } from 'react'
import { useLandscape } from '../../../../../sdk'
import { Butterfly, Frog } from './critters'
import { HIT } from './hit'
import { bsfx } from './sfx'

/** How high the horizon is, from the bottom of the screen. */
const HORIZON = '40cqh'
/** The meadow at Bao Bao's feet. */
export const GROUND = '#93D17F'

const layer: CSSProperties = { position: 'absolute', left: 0, width: '100%', display: 'block', overflow: 'visible', pointerEvents: 'none' }
const rnd = (i: number, n: number) => {
  const v = Math.sin((i + 1) * 12.9898 * n) * 43758.5453
  return v - Math.floor(v)
}
const f1 = (v: number) => v.toFixed(1)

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
      {!still && <div style={HIT} />}
    </motion.div>
  )
}

const SWAY: TargetAndTransition = { rotate: [0, -1.6, 1.3, -0.7, 0], transition: { duration: 1.1, ease: 'easeOut' } }
const WOBBLE: TargetAndTransition = { rotate: [0, -8, 7, -3, 0], scaleY: [1, 0.92, 1.04, 1], transition: { duration: 0.6 } }
const SQUISH: TargetAndTransition = { scaleX: [1, 1.14, 0.96, 1], scaleY: [1, 0.84, 1.05, 1], transition: { duration: 0.55 } }
const BOB: TargetAndTransition = { y: [0, -10, 0, -4, 0], rotate: [0, 6, -4, 0], transition: { duration: 0.6 } }
const NUDGE: TargetAndTransition = { x: [0, -5, 5, -2, 0], transition: { duration: 0.4 } }

/** The morning sun behind the mist: pale, with a wide soft glow. */
function Sun({ still }: { still?: boolean }) {
  const id = useId().replace(/:/g, '')
  return (
    <Poke name="sun" still={still} sound={bsfx.twinkle} move={{ scale: [1, 1.14, 0.97, 1], transition: { duration: 0.6 } }} style={{ right: '14cqw', top: 'calc(var(--top-clear, 96px) * 0.5 + 7cqh)', width: '17cqmin', height: '17cqmin' }}>
      <svg viewBox="-130 -130 260 260" aria-hidden style={{ position: 'absolute', inset: '-60%', width: '220%', height: '220%', pointerEvents: 'none' }}>
        <defs>
          <radialGradient id={id}>
            <stop offset="0.2" stopColor="#FFF8D2" stopOpacity="0.9" />
            <stop offset="1" stopColor="#FFF8D2" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="130" fill={`url(#${id})`} />
      </svg>
      <svg viewBox="-65 -65 130 130" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <circle r="50" fill="#FFEFA6" />
        <circle cx="-4" cy="-4" r="42" fill="#FFF5C4" />
        <circle cx="-12" cy="-13" r="22" fill="#FFFBE2" />
      </svg>
    </Poke>
  )
}

function Cloud() {
  return (
    <svg viewBox="0 0 200 92" aria-hidden style={{ width: '100%', display: 'block' }}>
      <g fill="#fff" opacity="0.92">
        <circle cx="48" cy="58" r="24" />
        <circle cx="84" cy="40" r="32" />
        <circle cx="126" cy="46" r="27" />
        <circle cx="156" cy="62" r="19" />
        <rect x="24" y="56" width="152" height="26" rx="13" />
      </g>
      <path d="M30 74 C60 70 100 78 170 70 C176 76 170 82 163 82 L37 82 C31 82 28 78 30 74Z" fill="#DCEBF0" />
    </svg>
  )
}

const CLOUDS = [
  { left: '20cqw', top: '13cqh', w: 22, drift: 5, secs: 48 },
  { left: '56cqw', top: '22cqh', w: 15, drift: -4, secs: 56 },
  { left: '80cqw', top: '31cqh', w: 12, drift: 3, secs: 40 },
]

// A far bamboo grove, standing in the haze: thin canes with a few tufts of leaves, leaning a little this way and that.
// Two of them frame the lake; on a wide screen they run on past both edges.
const CANES = Array.from({ length: 150 }, (_, i) => {
  const x = -1700 + i * 31 + rnd(i, 1.3) * 22
  return { x, h: 80 + rnd(i, 2.1) * 130, w: 4 + rnd(i, 3.7) * 3, lean: (rnd(i, 4.9) - 0.5) * 10, near: rnd(i, 6.1) > 0.5 }
}).filter((c) => c.x < 340 || c.x > 860)
const TREELINE = Array.from({ length: 70 }, (_, i) => ({ x: -1700 + i * 66 + rnd(i, 1.9) * 30, r: 16 + rnd(i, 2.7) * 16 })).filter((b) => b.x < 400 || b.x > 800)

function Cane({ x, h, w, lean, near }: (typeof CANES)[number]) {
  const c = near ? '#8CCBA8' : '#B2DEC8'
  // Soft bunches of leaves up the top half of the cane, left and right in turn, smaller toward the tip.
  const bunches = [0.5, 0.62, 0.74, 0.85, 0.95, 1.03]
  return (
    <g transform={`translate(${f1(x)} 300) rotate(${f1(lean)})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={w / 2} fill={c} />
      {bunches.map((k, j) => {
        const side = j % 2 ? 1 : -1
        const r = 17 - j * 1.6
        return <ellipse key={j} cx={f1(side * r * 0.62)} cy={f1(-h * k)} rx={f1(r)} ry={f1(r * 0.42)} fill={c} transform={`rotate(${side * 24} 0 ${f1(-h * k)})`} />
      })}
    </g>
  )
}

/** Far away: two rows of rounded peaks in the mist, the groves, the lake between them and a line of bushes along its
 *  shore. The drawing keeps its shape on every screen and stands on the horizon. */
function Far() {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax meet" aria-hidden style={{ ...layer, bottom: `calc(${HORIZON} - 1px)`, height: '36cqh' }}>
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="90" x2="0" y2="290" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#A4D0DA" />
          <stop offset="1" stopColor="#E8F5F0" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="200" x2="0" y2="300" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#8CC9B8" />
          <stop offset="1" stopColor="#D2EDDF" />
        </linearGradient>
        <linearGradient id={`${id}m`} x1="0" y1="190" x2="0" y2="300" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      {/* the far peaks: tall and round-topped, paler toward their feet */}
      <path d="M-1700 300 V244 C-1560 236 -1500 196 -1420 188 C-1350 182 -1320 226 -1240 232 C-1160 238 -1120 180 -1040 160 C-980 146 -940 190 -880 214 C-800 240 -700 236 -600 220 C-540 208 -500 170 -440 160 C-380 152 -350 196 -290 216 C-230 234 -160 240 -100 236 C-60 230 -20 214 10 176 C30 150 56 140 78 156 C104 176 116 214 150 228 C176 238 196 226 214 196 C236 158 262 108 300 96 C334 86 356 112 372 146 C388 180 404 214 440 226 C470 236 500 232 530 240 C570 250 620 252 660 244 C690 238 706 216 724 184 C744 148 770 122 800 124 C832 126 848 156 864 186 C880 214 900 226 930 222 C956 218 968 192 986 164 C1006 134 1034 126 1058 142 C1084 160 1094 196 1120 214 C1150 232 1200 236 1300 240 C1380 236 1420 200 1480 180 C1540 162 1580 200 1640 220 C1720 244 1800 236 1880 214 C1940 196 1980 150 2050 146 C2120 142 2150 196 2220 220 C2300 244 2500 236 2900 244 V300Z" fill={`url(#${id}a)`} />
      {/* their lit left sides */}
      <path d="M214 196 C236 158 262 108 300 96 C290 120 276 160 262 200Z M724 184 C744 148 770 122 800 124 C786 142 772 170 760 204Z M10 176 C30 150 56 140 78 156 C62 160 46 176 34 198Z M986 164 C1006 134 1034 126 1058 142 C1040 146 1024 162 1010 184Z" fill="#fff" opacity="0.3" />
      {/* nearer hills */}
      <path d="M-1700 300 V268 C-1500 256 -1300 262 -1100 250 C-900 240 -700 262 -500 256 C-380 252 -300 232 -220 224 C-150 218 -100 236 -40 250 C20 262 90 266 150 258 C200 250 236 224 280 216 C330 208 360 236 410 252 C460 266 520 270 580 270 C660 270 720 268 780 258 C830 250 860 226 910 220 C960 214 1000 240 1050 252 C1110 266 1180 262 1240 250 C1320 236 1380 240 1460 254 C1600 270 1800 256 2000 262 C2300 270 2600 258 2900 266 V300Z" fill={`url(#${id}b)`} />
      <rect x="-1700" y="190" width="4600" height="110" fill={`url(#${id}m)`} />
      {/* the lake, with the light on it */}
      <path d="M330 300 C400 284 520 279 620 280 C740 281 820 288 880 300Z" fill="#CDEEF3" />
      <path d="M470 288 H600 M560 294 H720" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
      {CANES.map((c, i) => (
        <Cane key={i} {...c} />
      ))}
      {TREELINE.map((b, i) => (
        <g key={i}>
          <circle cx={f1(b.x)} cy={304} r={f1(b.r)} fill="#84C79A" />
          <circle cx={f1(b.x - b.r * 0.3)} cy={f1(304 - b.r * 0.35)} r={f1(b.r * 0.55)} fill="#A3D9AD" />
        </g>
      ))}
    </svg>
  )
}

// The river, in the meadow's own stretched box (240 wide, 100 from the horizon down to the bottom of the screen).
const RIVER = 'M96 0 C102 5 128 8 150 12 C180 17 212 21 244 25 L244 41 C204 37 170 31 140 24 C112 17 92 9 84 0Z'

/** The meadow from the horizon down: soft swells with a lit top and a shaded foot, and patches of sun. One stretched
 *  drawing of fills only, so it fits any screen. */
function Meadow() {
  return (
    <svg viewBox="0 0 240 100" preserveAspectRatio="none" aria-hidden style={{ ...layer, bottom: 0, height: HORIZON }}>
      <path d="M0 0 H240 V4 C200 2 160 6 120 4 C80 2 40 6 0 3Z" fill="#E6F6D0" opacity="0.9" />
      <path d="M-10 16 C30 9 70 9 110 14 C150 19 190 12 250 15 L250 21 C190 19 150 25 110 21 C70 17 30 18 -10 23Z" fill="#D2F0B2" opacity="0.7" />
      <path d="M-10 23 C30 18 70 17 110 21 C150 25 190 19 250 21 L250 25 C190 25 150 29 110 26 C70 22 30 24 -10 27Z" fill="#6DBB73" opacity="0.2" />
      {/* the river's shaded near bank */}
      <path d="M244 41 C204 37 170 31 140 24 C112 17 92 9 84 0 L80 0 C88 11 110 20 139 27 C170 34 204 40 244 44Z" fill="#6DBB73" opacity="0.5" />
      <path d="M-10 46 C40 38 90 40 140 45 C180 49 220 42 250 44 L250 50 C210 49 180 55 140 51 C90 46 40 47 -10 53Z" fill="#C6ECA8" opacity="0.65" />
      <path d="M-10 53 C40 47 90 46 140 51 C180 55 220 49 250 50 L250 55 C210 55 180 60 140 57 C90 53 40 53 -10 58Z" fill="#6DBB73" opacity="0.2" />
      <path d="M-10 72 C50 65 100 68 150 72 C190 75 220 69 250 70 L250 76 C220 75 190 81 150 78 C100 74 50 72 -10 78Z" fill="#B7E59C" opacity="0.6" />
      <ellipse cx="62" cy="34" rx="30" ry="3.2" fill="#DDF5BE" opacity="0.6" />
      <ellipse cx="170" cy="62" rx="36" ry="4" fill="#DDF5BE" opacity="0.5" />
      <ellipse cx="96" cy="88" rx="44" ry="4.5" fill="#B7E59C" opacity="0.6" />
    </svg>
  )
}

/** The river she can poke: a splash, and rings spreading where her finger landed. */
function River({ still }: { still?: boolean }) {
  const [rings, setRings] = useState<{ id: number; x: number; y: number }[]>([])
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: HORIZON, pointerEvents: 'none' }}>
      <svg viewBox="0 0 240 100" preserveAspectRatio="none" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }}>
        <path
          d={RIVER}
          fill="#BDEBF2"
          data-poke="river"
          style={{ pointerEvents: still ? 'none' : 'auto', cursor: still ? undefined : 'pointer' }}
          onClick={(e) => {
            e.stopPropagation()
            const box = e.currentTarget.ownerSVGElement!.getBoundingClientRect()
            bsfx.splash()
            setRings((r) => [...r.slice(-3), { id: Date.now(), x: e.clientX - box.left, y: e.clientY - box.top }])
          }}
        />
        <path d="M100 3 C116 8 136 11 154 15 M176 22 C196 26 216 29 236 31 M130 16 C146 21 160 24 174 27" stroke="#E6F9FB" strokeWidth="1.3" strokeLinecap="round" fill="none" style={{ pointerEvents: 'none' }} />
      </svg>
      {rings.map((r) => (
        <div key={r.id} style={{ position: 'absolute', left: r.x, top: r.y, pointerEvents: 'none' }}>
          {[0, 0.18].map((d) => (
            <motion.div key={d} initial={{ scale: 0.2, opacity: 0.9 }} animate={{ scale: 1, opacity: 0 }} transition={{ duration: 0.9, delay: d, ease: 'easeOut' }} style={{ position: 'absolute', left: '-5cqmin', top: '-1.6cqmin', width: '10cqmin', height: '3.2cqmin', borderRadius: '50%', border: '0.5cqmin solid #fff', willChange: 'transform, opacity' }} />
          ))}
        </div>
      ))}
    </div>
  )
}

/** A mossy rock. */
function Rock() {
  return (
    <svg viewBox="0 0 70 44" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="38" cy="40" rx="32" ry="4" fill="#3E7F5C" opacity="0.22" />
      <path d="M6 40 C4 26 12 12 26 8 C40 4 58 10 62 24 C64 32 62 38 60 40Z" fill="#C9C4DC" />
      <path d="M62 24 C64 32 62 38 60 40 H38 C46 32 50 20 46 9 C54 11 60 17 62 24Z" fill="#9790BA" opacity="0.85" />
      <path d="M9 26 C12 15 19 10 28 8 C40 4 52 9 58 17 C50 15 46 20 40 17 C34 15 30 21 24 19 C18 18 13 23 9 26Z" fill="#7CC98A" />
      <path d="M15 18 C19 13 24 11 30 10" stroke="#B4E6B4" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** A clump of pink blossoms. */
function Blossoms() {
  const flower = (x: number, y: number, s: number) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx="0" cy="-7" r="6.5" fill={a % 144 ? '#FFB3D0' : '#FF9CC2'} transform={`rotate(${a})`} />
      ))}
      <circle r="4.5" fill="#FFD36B" />
      <circle cx="-1.2" cy="-1.2" r="1.8" fill="#FFEBA8" />
    </g>
  )
  return (
    <svg viewBox="0 0 80 70" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="42" cy="67" rx="30" ry="3.5" fill="#3E7F5C" opacity="0.2" />
      <path d="M22 68 C22 54 20 44 18 34 M42 68 C42 50 44 36 46 22 M60 68 C60 58 62 50 64 42" stroke="#58AE72" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M22 60 C14 58 10 52 10 48 C16 50 20 54 22 60Z M42 54 C50 52 54 46 54 42 C48 44 44 48 42 54Z M60 62 C54 60 51 56 51 53 C56 54 59 58 60 62Z M42 62 C34 60 30 55 30 51 C36 52 40 56 42 62Z" fill="#6DBB73" />
      {flower(18, 30, 1)}
      {flower(46, 18, 1.2)}
      {flower(64, 40, 0.85)}
    </svg>
  )
}

/** A tuft of grass. */
function Tuft() {
  return (
    <svg viewBox="0 0 60 40" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <path d="M18 40 C16 28 10 18 2 12 C14 14 22 24 26 40Z M40 40 C44 26 50 16 58 10 C46 14 38 24 34 40Z" fill="#58AE72" />
      <path d="M24 40 C22 24 24 12 30 2 C34 12 36 26 36 40Z" fill="#6DBB73" />
      <path d="M27 38 C26 26 27 16 30 8" stroke="#A9E2A8" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** A round bush. */
function Bush() {
  return (
    <svg viewBox="0 0 120 70" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="66" cy="67" rx="56" ry="5" fill="#3E7F5C" opacity="0.2" />
      <path d="M4 68 C0 52 8 40 22 38 C22 22 40 12 56 20 C66 8 90 10 96 28 C112 28 122 46 114 68Z" fill="#58AE72" />
      <path d="M96 28 C112 28 122 46 114 68 H70 C84 60 92 44 88 26 C91 26 94 27 96 28Z" fill="#3F9668" opacity="0.7" />
      <path d="M22 38 C22 30 28 22 36 19 M56 20 C62 14 70 12 78 13" stroke="#93D98F" strokeWidth="5" strokeLinecap="round" fill="none" />
      <circle cx="34" cy="48" r="5" fill="#93D98F" opacity="0.7" />
      <circle cx="62" cy="38" r="6" fill="#93D98F" opacity="0.7" />
    </svg>
  )
}

/** A spray of bamboo leaves on its twig, reaching to the right. */
function Spray() {
  const leaf = (rot: number, len: number, tone: 0 | 1 | 2) => (
    <path d={`M0 0 C${len * 0.3} ${-len * 0.17} ${len * 0.72} ${-len * 0.13} ${len} 0 C${len * 0.72} ${len * 0.1} ${len * 0.3} ${len * 0.14} 0 0Z`} fill={['#3F9668', '#57AE74', '#86D08F'][tone]} transform={`rotate(${rot})`} />
  )
  return (
    <svg viewBox="0 0 150 120" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <path d="M0 30 C20 28 36 34 52 44" stroke="#4C9F70" strokeWidth="4" strokeLinecap="round" fill="none" />
      <g transform="translate(26 31)">
        {leaf(-38, 62, 1)}
        {leaf(62, 54, 0)}
      </g>
      <g transform="translate(52 44)">
        {leaf(-18, 84, 2)}
        {leaf(14, 92, 1)}
        {leaf(48, 74, 0)}
        {leaf(80, 52, 1)}
      </g>
    </svg>
  )
}

/** Tall bamboo at the edge of the screen: three canes from below the grass to above the sky, drawn stretched (canes
 *  are straight, so they take it), with sprays of leaves reaching in. `flip` is the right-hand edge. */
function Grove({ flip, still }: { flip?: boolean; still?: boolean }) {
  const cane = (x: number, w: number, c: [base: string, shade: string, light: string, ring: string], rings: number, off: number) => (
    <g>
      <rect x={x} y={-10} width={w} height={420} fill={c[0]} />
      <rect x={x + w * 0.66} y={-10} width={w * 0.34} height={420} fill={c[1]} />
      <rect x={x + w * 0.12} y={-10} width={w * 0.14} height={420} fill={c[2]} />
      {Array.from({ length: rings }, (_, i) => {
        const y = off + (i * 400) / rings
        return (
          <g key={i}>
            <rect x={x - w * 0.06} y={y} width={w * 1.12} height={3} rx={1.5} fill={c[3]} />
            <rect x={x - w * 0.06} y={y - 2} width={w * 1.12} height={2} rx={1} fill={c[2]} />
          </g>
        )
      })}
    </g>
  )
  const sprays: [top: string, left: string, size: string, rot: number][] = [
    ['9cqh', '9cqmin', '13cqmin', 8],
    ['27cqh', '4cqmin', '11cqmin', -6],
    ['45cqh', '11cqmin', '9cqmin', 14],
  ]
  return (
    <Poke name="grove" still={still} sound={bsfx.knock} move={SWAY} style={{ [flip ? 'right' : 'left']: '-3cqmin', bottom: '-3cqh', width: '16cqmin', height: '108cqh', transformOrigin: '50% 100%' }}>
      <div style={{ position: 'absolute', inset: 0, transform: flip ? 'scaleX(-1)' : undefined }}>
        <svg viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}>
          {cane(70, 12, ['#A5DBB0', '#8CCBA2', '#C4EBC8', '#7FBF98'], 9, 30)}
          {cane(40, 18, ['#8ED296', '#69BB82', '#B4E6B4', '#55A874'], 8, 12)}
          {cane(6, 26, ['#7CC98A', '#55AE78', '#A9E2A8', '#4C9F70'], 7, 40)}
        </svg>
        {sprays.map(([top, left, size, rot], i) => (
          <div key={i} style={{ position: 'absolute', top, left, height: size, transform: `rotate(${rot}deg)`, transformOrigin: '0 25%', pointerEvents: 'none' }}>
            <Spray />
          </div>
        ))}
      </div>
    </Poke>
  )
}

/** What stands on the meadow: [kind, left in cqw, how far below the horizon in cqh, height in cqmin]. Further down the
 *  screen is nearer, so bigger; they are drawn back to front. */
const PROPS: [kind: 'rock' | 'blossoms' | 'tuft' | 'bush', left: number, below: number, size: number][] = [
  ['bush', 13, 1.2, 7],
  ['bush', 70, 0.8, 6],
  ['tuft', 31, 2.5, 2.6],
  ['blossoms', 23, 4.5, 5],
  ['rock', 52, 3.6, 4],
  ['tuft', 44, 8, 3.6],
  ['blossoms', 88, 9, 6.5],
  ['tuft', 66, 12.5, 4.5],
  ['tuft', 16, 15, 5.5],
  ['blossoms', 37, 20, 8],
  ['rock', 91, 22, 8],
  ['tuft', 58, 25, 6.5],
  ['blossoms', 4, 28, 10],
  ['tuft', 78, 31, 8],
  ['bush', -5, 42, 20],
  ['bush', 80, 43, 22],
]
const ART = { rock: <Rock />, blossoms: <Blossoms />, tuft: <Tuft />, bush: <Bush /> }
const MOVE = { rock: NUDGE, blossoms: BOB, tuft: WOBBLE, bush: SQUISH }
const SOUND = { rock: bsfx.tok, blossoms: bsfx.boop, tuft: bsfx.rustle, bush: bsfx.rustle }

/** Fills its parent. `still` is the picture alone: nothing in it can be tapped (the story, where a tap anywhere
 *  skips). */
export function BambooScene({ still = false }: { still?: boolean }) {
  const landscape = useLandscape()
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'size', background: GROUND, pointerEvents: still ? 'none' : undefined }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: HORIZON, background: 'linear-gradient(#B4E0EC 0%, #CDECEC 45%, #E6F5E6 78%, #F6F9E2 100%)' }} />
      <Sun still={still} />
      {CLOUDS.map((c, i) => (
        <motion.div key={i} animate={{ x: [`${-c.drift}cqw`, `${c.drift}cqw`] }} transition={{ duration: c.secs, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }} style={{ position: 'absolute', left: c.left, top: c.top, width: `${c.w}cqmin`, willChange: 'transform' }}>
          <Poke name="cloud" still={still} sound={bsfx.puff} move={SQUISH} style={{ position: 'relative', width: '100%' }}>
            <Cloud />
          </Poke>
        </motion.div>
      ))}
      <Far />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: HORIZON, background: `linear-gradient(#D3F0B8 0%, #B4E398 22%, #A2DA8A 55%, ${GROUND} 100%)` }} />
      <Meadow />
      <River still={still} />
      {PROPS.map(([kind, left, below, size], i) => (
        <Poke key={i} name={kind} still={still} sound={SOUND[kind]} move={MOVE[kind]} style={{ left: `${left}cqw`, bottom: `calc(${HORIZON} - ${below}cqh)`, height: `${size}cqmin`, transformOrigin: '50% 100%' }}>
          {ART[kind]}
        </Poke>
      ))}
      {/* the frog on her rock, where Bao Bao and the bamboo leave a gap */}
      <div style={{ position: 'absolute', left: landscape ? '32cqw' : '43cqw', bottom: `calc(${HORIZON} - ${landscape ? 13 : 6}cqh)`, height: '8cqmin' }}>
        <div style={{ height: '100%' }}>
          <Rock />
        </div>
        <div style={{ position: 'absolute', left: '16%', bottom: '74%' }}>
          <Frog size="8.5cqmin" still={still} />
        </div>
      </div>
      <Grove still={still} />
      <Grove flip still={still} />
      <Butterfly still={still} />
    </div>
  )
}

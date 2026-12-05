// The Tea Hill, drawn by hand (no generated pictures, docs/art.md): a spring morning on the Dragon Well tea hills of
// Hangzhou. A pale warm sky and sun, lavender hills fading into the haze, and stepped tea terraces climbing the
// hillside, each a hedge of rounded tea bushes that gets smaller and paler with distance. A whitewashed farmhouse with
// bamboo drying trays, an old stone well, a plum tree in bloom. Scenery has the game shelf's flat look: no outlines, a
// base, a shade and a light tone, lit from the top left. The near row is left empty: the game stands the bushes she
// picks from on it (layout.ts is shared). Nearly everything answers a tap; none of it is an answer to anything.
import { motion, useAnimationControls, type TargetAndTransition } from 'motion/react'
import { useId, useState, type CSSProperties, type ReactNode } from 'react'
import { sounds, useLandscape } from '../../../../../sdk'
import { HIT } from '../bamboo/hit'
import { HOUSE, NEAR, TERRACES, WELL } from './layout'

const pct = (v: number) => `${(v * 100).toFixed(2)}cqh`
const f1 = (v: number) => v.toFixed(1)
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
      {!still && <div style={HIT} />}
    </motion.div>
  )
}

const pop = () => sounds.pop()
const sparkle = () => sounds.sparkle()
const SQUISH: TargetAndTransition = { scaleX: [1, 1.14, 0.96, 1], scaleY: [1, 0.84, 1.05, 1], transition: { duration: 0.55 } }
const SWAY: TargetAndTransition = { rotate: [0, -3, 2.4, -1, 0], transition: { duration: 1, ease: 'easeOut' } }
const HOP: TargetAndTransition = { y: ['0%', '-45%', '0%', '-12%', '0%'], transition: { duration: 0.6 } }
const LOOP: TargetAndTransition = { rotate: [0, -360], y: ['0%', '-120%', '0%'], transition: { duration: 0.8, ease: 'easeInOut' } }

/** The morning sun: pale, with a wide soft glow. */
function Sun({ still }: { still?: boolean }) {
  const id = useId().replace(/:/g, '')
  return (
    <Poke name="sun" still={still} sound={sparkle} move={{ scale: [1, 1.14, 0.97, 1], transition: { duration: 0.6 } }} style={{ left: '12cqw', top: 'calc(var(--top-clear, 96px) * 0.5 + 5cqh)', width: '15cqmin', height: '15cqmin' }}>
      <svg viewBox="-130 -130 260 260" aria-hidden style={{ position: 'absolute', inset: '-60%', width: '220%', height: '220%', pointerEvents: 'none' }}>
        <defs>
          <radialGradient id={id}>
            <stop offset="0.2" stopColor="#FFF6CC" stopOpacity="0.9" />
            <stop offset="1" stopColor="#FFF6CC" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="130" fill={`url(#${id})`} />
      </svg>
      <svg viewBox="-65 -65 130 130" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <circle r="50" fill="#FFE99A" />
        <circle cx="-4" cy="-4" r="42" fill="#FFF2BC" />
        <circle cx="-12" cy="-13" r="22" fill="#FFFBE2" />
      </svg>
    </Poke>
  )
}

function Cloud() {
  return (
    <svg viewBox="0 0 200 92" aria-hidden style={{ width: '100%', display: 'block' }}>
      <g fill="#fff" opacity="0.94">
        <circle cx="48" cy="58" r="24" />
        <circle cx="84" cy="40" r="32" />
        <circle cx="126" cy="46" r="27" />
        <circle cx="156" cy="62" r="19" />
        <rect x="24" y="56" width="152" height="26" rx="13" />
      </g>
      <path d="M30 74 C60 70 100 78 170 70 C176 76 170 82 163 82 L37 82 C31 82 28 78 30 74Z" fill="#F6DDE6" />
    </svg>
  )
}
const CLOUDS = [
  { left: '36cqw', top: '9cqh', w: 20, drift: 5, secs: 50 },
  { left: '66cqw', top: '17cqh', w: 15, drift: -4, secs: 58 },
  { left: '86cqw', top: '7cqh', w: 12, drift: 3, secs: 42 },
]

/** The far hills: two rows of rounded hills, lavender then blue-green, paler toward their feet. They keep their shape
 *  on every screen and stand behind the top terrace. A tap on them says where this is. */
function Far({ still, onTap }: { still?: boolean; onTap?: () => void }) {
  const id = useId().replace(/:/g, '')
  const c = useAnimationControls()
  const tap = still
    ? undefined
    : (e: { stopPropagation: () => void }) => {
        e.stopPropagation()
        sparkle()
        void c.start({ y: [0, -6, 0], transition: { duration: 0.5 } })
        onTap?.()
      }
  const hit: CSSProperties = { pointerEvents: still ? 'none' : 'auto', cursor: still ? undefined : 'pointer' }
  return (
    <motion.svg animate={c} viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax meet" aria-hidden data-poke="hills" style={{ position: 'absolute', left: 0, width: '100%', top: `calc(${pct(TERRACES[2].y)} - 27cqh)`, height: '30cqh', display: 'block', overflow: 'visible', pointerEvents: 'none', willChange: 'transform' }}>
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="60" x2="0" y2="290" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#BDB2EA" />
          <stop offset="1" stopColor="#EDE6F8" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="150" x2="0" y2="300" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#8FCFC0" />
          <stop offset="1" stopColor="#D8F0E2" />
        </linearGradient>
      </defs>
      <path onClick={tap} style={hit} fill={`url(#${id}a)`} d="M-1700 300 V236 C-1500 226 -1400 170 -1280 160 C-1160 152 -1100 214 -980 220 C-860 226 -800 150 -680 130 C-580 116 -520 180 -420 204 C-320 226 -220 214 -140 190 C-70 168 -30 110 50 96 C120 86 160 140 220 172 C280 202 340 196 400 160 C450 130 480 76 550 66 C620 58 660 120 710 160 C760 198 820 204 880 180 C930 160 960 112 1020 100 C1090 88 1130 140 1190 176 C1260 214 1340 214 1420 190 C1500 166 1560 120 1640 116 C1730 112 1780 180 1880 204 C2000 230 2300 220 2900 236 V300Z" />
      <path fill="#fff" opacity="0.28" d="M400 160 C450 130 480 76 550 66 C526 96 506 136 490 178Z M-140 190 C-70 168 -30 110 50 96 C22 124 0 160 -16 200Z M880 180 C930 160 960 112 1020 100 C996 126 980 156 968 190Z" />
      <path onClick={tap} style={hit} fill={`url(#${id}b)`} d="M-1700 300 V262 C-1500 250 -1300 258 -1140 236 C-1020 220 -960 190 -860 186 C-760 184 -700 226 -600 240 C-500 252 -400 244 -320 226 C-250 210 -200 176 -120 172 C-40 170 0 214 80 232 C150 246 220 240 280 216 C330 196 370 160 440 160 C510 160 540 204 610 226 C680 246 760 244 820 222 C870 204 900 172 970 170 C1040 170 1080 212 1150 232 C1230 252 1330 246 1400 226 C1470 206 1520 180 1600 182 C1690 184 1740 232 1840 246 C2000 266 2400 252 2900 262 V300Z" />
      <path fill="#fff" opacity="0.22" d="M280 216 C330 196 370 160 440 160 C412 176 388 202 372 232Z M820 222 C870 204 900 172 970 170 C942 184 920 206 906 232Z M-320 226 C-250 210 -200 176 -120 172 C-150 186 -176 208 -192 234Z" />
    </motion.svg>
  )
}

// A terrace: a long hedge of rounded tea bushes along a gently bowed line (higher in the middle of the screen), the
// pale stone lip of the step under it, and the grass of the step down to the next one. One drawing, 6000 wide, shown
// at the size its distance asks for and cropped at the sides, so the bushes keep their shape on every screen.
const ROW_W = 6000
/** The row's line: highest in the middle of the screen and falling away to both sides, like a path round a hill. */
const bow = (x: number) => {
  const k = Math.min(1, Math.abs(x - ROW_W / 2) / 1700)
  return 60 + 46 * (1 - Math.cos(k * Math.PI)) * 0.5
}
const HUMPS = Array.from({ length: 80 }, (_, i) => {
  const x = 40 + i * 75 + (rnd(i, 1.7) - 0.5) * 16
  return { x, r: 44 + rnd(i, 2.9) * 10 }
})
const bowPath = (dy: number) => {
  let d = `M0 ${f1(bow(0) + dy)}`
  for (let x = 100; x <= ROW_W; x += 100) d += ` L${x} ${f1(bow(x) + dy)}`
  return d
}
type Tone = { base: string; shade: string; light: string; lip: string; lipShade: string; grass: string }
const TONES: Tone[] = [
  { base: '#4FAE74', shade: '#3A9463', light: '#B9E77E', lip: '#F3E4C2', lipShade: '#DEC79C', grass: '#A6DC88' },
  { base: '#69BD88', shade: '#52A777', light: '#C6ECA0', lip: '#F5EBD2', lipShade: '#E4D4B2', grass: '#B7E49C' },
  { base: '#86CCA0', shade: '#70BA90', light: '#D4F0B8', lip: '#F7F0DE', lipShade: '#EADFC6', grass: '#C8EBB2' },
]

function Hedge({ tone }: { tone: Tone }) {
  return (
    <>
      {/* the step: its stone lip and shadow, then grass below */}
      <path d={`${bowPath(34)} L${ROW_W} 400 L0 400Z`} fill={tone.grass} />
      <path d={`${bowPath(30)}`} fill="none" stroke={tone.lip} strokeWidth="26" />
      <path d={`${bowPath(42)}`} fill="none" stroke={tone.lipShade} strokeWidth="6" />
      {HUMPS.map((h, i) => {
        const y = bow(h.x) + 22
        return (
          <g key={i} transform={`translate(${f1(h.x)} ${f1(y)})`}>
            <path d={`M${-h.r} 0 C${-h.r} ${-h.r * 1.35} ${h.r} ${-h.r * 1.35} ${h.r} 0Z`} fill={tone.base} />
            <path d={`M${h.r} 0 C${h.r} ${-h.r * 0.7} ${h.r * 0.7} ${-h.r * 0.98} ${h.r * 0.3} ${-h.r * 1.0} C${h.r * 0.6} ${-h.r * 0.6} ${h.r * 0.56} ${-h.r * 0.2} ${h.r * 0.3} 0Z`} fill={tone.shade} />
            <path d={`M${-h.r * 0.78} ${-h.r * 0.5} C${-h.r * 0.6} ${-h.r * 1.08} ${h.r * 0.3} ${-h.r * 1.12} ${h.r * 0.5} ${-h.r * 0.74} C${h.r * 0.1} ${-h.r * 0.92} ${-h.r * 0.4} ${-h.r * 0.84} ${-h.r * 0.78} ${-h.r * 0.5}Z`} fill={tone.light} />
          </g>
        )
      })}
    </>
  )
}

/** One terrace at `y` (its bushes' feet), `scale` as big as the near row. `second` adds a smaller row behind it. */
function Terrace({ y, scale, tone }: { y: number; scale: number; tone: Tone }) {
  // 160 units of drawing (the hedge and its lip) are `scale * 20` cqh tall; the grass runs on below.
  const h = scale * 20
  return (
    <svg viewBox={`0 0 ${ROW_W} 160`} preserveAspectRatio="xMidYMin slice" aria-hidden style={{ position: 'absolute', left: 0, width: '100%', top: `calc(${pct(y)} - ${f1(h * (82 / 160))}cqh)`, height: `${f1(h)}cqh`, display: 'block', overflow: 'visible', pointerEvents: 'none' }}>
      <Hedge tone={tone} />
    </svg>
  )
}

/** The farmhouse: whitewashed walls, a dark grey tiled roof, a red door, round bamboo drying trays against the wall. */
function House() {
  return (
    <svg viewBox="0 0 240 170" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="124" cy="166" rx="116" ry="6" fill="#2F6B4C" opacity="0.2" />
      {/* chimney */}
      <rect x="158" y="18" width="20" height="40" fill="#F4EEE2" />
      <rect x="170" y="18" width="8" height="40" fill="#D9CFC0" />
      <rect x="154" y="14" width="28" height="8" rx="3" fill="#6F7384" />
      {/* walls */}
      <path d="M30 80 H210 V166 H30Z" fill="#FBF7EE" />
      <path d="M150 80 H210 V166 H150Z" fill="#E7DFD0" />
      <path d="M30 152 H210 V166 H30Z" fill="#CFC6B6" opacity="0.7" />
      {/* a plain gabled roof of grey tiles: straight eaves, no curl */}
      <path d="M8 86 L60 34 H180 L232 86Z" fill="#7B8094" />
      <path d="M140 34 H180 L232 86 H176Z" fill="#62677A" />
      <path d="M60 34 H180 L184 40 H56Z" fill="#9AA0B2" />
      <path d="M30 60 H210 M18 74 H222" stroke="#62677A" strokeWidth="3" opacity="0.6" />
      <path d="M8 86 H232 V92 H8Z" fill="#555A6C" />
      {/* door and window */}
      <path d="M104 166 V118 C104 108 136 108 136 118 V166Z" fill="#E8504F" />
      <path d="M120 110 V166" stroke="#C23F45" strokeWidth="3" />
      <circle cx="114" cy="140" r="3" fill="#FFC83D" />
      <circle cx="126" cy="140" r="3" fill="#FFC83D" />
      <rect x="164" y="108" width="30" height="26" rx="4" fill="#8C6A4C" />
      <path d="M179 108 V134 M164 121 H194" stroke="#F4EEE2" strokeWidth="3" />
      {/* drying trays: round bamboo trays of green leaves leaning on the wall */}
      <g>
        <ellipse cx="62" cy="134" rx="26" ry="30" fill="#D4A95F" />
        <ellipse cx="60" cy="133" rx="21" ry="25" fill="#A9D86A" />
        <ellipse cx="55" cy="126" rx="10" ry="12" fill="#C6EC8A" />
        <ellipse cx="88" cy="146" rx="18" ry="20" fill="#C79A52" />
        <ellipse cx="87" cy="145" rx="14" ry="16" fill="#8FCB62" />
      </g>
    </svg>
  )
}

/** A wisp of smoke from the chimney: three puffs rising and fading, for ever. */
function Smoke() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <motion.div key={i} animate={{ y: ['0%', '-380%'], x: ['0%', '60%'], opacity: [0, 0.8, 0], scale: [0.5, 1.3] }} transition={{ duration: 5, delay: i * 1.66, repeat: Infinity, ease: 'easeOut' }} style={{ position: 'absolute', left: '66%', top: '2%', width: '13%', aspectRatio: '1', borderRadius: '50%', background: '#fff', willChange: 'transform, opacity', pointerEvents: 'none' }} />
      ))}
    </>
  )
}

/** The old round stone well with its wooden bucket. A tap: a bubble pops up out of it. */
function Well({ still, onTap }: { still?: boolean; onTap?: () => void }) {
  const [bubbles, setBubbles] = useState<number[]>([])
  const c = useAnimationControls()
  return (
    <motion.div
      animate={c}
      data-poke="well"
      onClick={
        still
          ? undefined
          : (e) => {
              e.stopPropagation()
              pop()
              void c.start(SQUISH)
              setBubbles((b) => [...b.slice(-2), Date.now()])
              onTap?.()
            }
      }
      style={{ position: 'absolute', left: `${WELL.x * 100}cqw`, top: pct(WELL.y), translate: '-50% -100%', height: '11cqmin', aspectRatio: '150 / 120', transformOrigin: '50% 100%', willChange: 'transform', pointerEvents: still ? 'none' : 'auto', cursor: still ? undefined : 'pointer' }}
    >
      {!still && <div style={HIT} />}
      <svg viewBox="0 0 150 120" aria-hidden style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible', pointerEvents: 'none' }}>
        <ellipse cx="74" cy="116" rx="66" ry="6" fill="#2F6B4C" opacity="0.22" />
        {/* the stone ring */}
        <path d="M22 64 C22 52 98 52 98 64 V104 C98 118 22 118 22 104Z" fill="#CFC9DE" />
        <path d="M72 56 C88 58 98 60 98 64 V104 C98 110 88 113 72 115Z" fill="#A9A2C4" />
        <ellipse cx="60" cy="64" rx="38" ry="11" fill="#E6E2F0" />
        <ellipse cx="60" cy="65" rx="28" ry="7" fill="#5C7FA8" />
        <ellipse cx="54" cy="64" rx="12" ry="2.5" fill="#A8DCFF" opacity="0.8" />
        <path d="M30 82 H52 M62 92 H90 M34 102 H60 M74 78 H94" stroke="#A9A2C4" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        <path d="M24 70 C30 66 36 70 42 68" stroke="#7CCBA2" strokeWidth="5" strokeLinecap="round" fill="none" />
        {/* the bucket beside it */}
        <path d="M108 84 H142 L138 114 H112Z" fill="#C79A52" />
        <path d="M128 84 H142 L138 114 H127Z" fill="#A9783F" />
        <path d="M107 90 H143 M110 106 H140" stroke="#8C6A4C" strokeWidth="4" />
        <path d="M110 84 C110 62 140 62 140 84" stroke="#8C6A4C" strokeWidth="4" fill="none" strokeLinecap="round" />
      </svg>
      {bubbles.map((b) => (
        <motion.div key={b} initial={{ y: '0%', scale: 0.3, opacity: 1 }} animate={{ y: '-320%', scale: 1, opacity: 0 }} transition={{ duration: 1.1, ease: 'easeOut' }} style={{ position: 'absolute', left: '32%', top: '40%', width: '18%', aspectRatio: '1', borderRadius: '50%', background: 'rgba(168,220,255,0.6)', border: '2px solid #fff', willChange: 'transform, opacity', pointerEvents: 'none' }} />
      ))}
    </motion.div>
  )
}

/** A plum tree in bloom at the edge of the hill. */
function PlumTree() {
  const blooms = Array.from({ length: 30 }, (_, i) => ({ x: 30 + rnd(i, 1.3) * 190, y: 14 + rnd(i, 2.7) * 130, r: 12 + rnd(i, 3.9) * 12, t: i % 3 }))
  return (
    <svg viewBox="0 0 250 320" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="130" cy="314" rx="70" ry="7" fill="#2F6B4C" opacity="0.2" />
      <path d="M118 316 C122 262 110 222 124 180 C114 150 88 130 62 112 M124 180 C140 150 170 132 196 110 M122 232 C150 214 176 206 204 190 M118 250 C96 232 70 226 44 216" stroke="#8C6A4C" strokeWidth="13" strokeLinecap="round" fill="none" />
      <path d="M126 316 C130 262 120 226 132 186" stroke="#6F5138" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.6" />
      {blooms.map((b, i) => (
        <circle key={i} cx={f1(b.x)} cy={f1(b.y)} r={f1(b.r)} fill={['#FFB3D0', '#FF9CC2', '#FFD0E2'][b.t]} />
      ))}
      {blooms.filter((_, i) => i % 2 === 0).map((b, i) => (
        <circle key={i} cx={f1(b.x - b.r * 0.3)} cy={f1(b.y - b.r * 0.3)} r={f1(b.r * 0.4)} fill="#FFE4EE" />
      ))}
      {[[44, 216], [204, 190], [62, 112], [196, 110]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="15" fill="#FF9CC2" />
      ))}
    </svg>
  )
}

/** A swallow, gliding. */
function Swallow() {
  return (
    <svg viewBox="0 0 80 44" aria-hidden style={{ width: '100%', display: 'block', overflow: 'visible' }}>
      <path d="M40 22 C30 6 14 0 0 4 C12 10 20 18 28 26 L6 40 C20 38 30 34 38 28 C50 32 62 30 80 20 C66 20 52 18 40 22Z" fill="#4B5C8C" />
      <path d="M30 24 C34 28 44 28 50 24 C44 22 36 22 30 24Z" fill="#fff" />
      <circle cx="66" cy="20" r="2" fill="#E8504F" />
    </svg>
  )
}

/** A little butterfly: two pink wings that flap. */
function Flutter({ still }: { still?: boolean }) {
  const c = useAnimationControls()
  return (
    <motion.div animate={{ x: ['0cqw', '9cqw', '3cqw', '12cqw', '0cqw'], y: ['0cqh', '-5cqh', '-9cqh', '-3cqh', '0cqh'] }} transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'absolute', left: '50cqw', top: pct(TERRACES[0].y + 0.05), willChange: 'transform', pointerEvents: 'none' }}>
      <motion.div
        animate={c}
        data-poke="butterfly"
        onClick={
          still
            ? undefined
            : (e) => {
                e.stopPropagation()
                sparkle()
                void c.start({ y: ['0%', '-260%', '0%'], rotate: [0, 30, -20, 0], transition: { duration: 1.1 } })
              }
        }
        style={{ position: 'relative', width: '5cqmin', willChange: 'transform', pointerEvents: still ? 'none' : 'auto', cursor: still ? undefined : 'pointer' }}
      >
        {!still && <div style={HIT} />}
        <svg viewBox="0 0 60 44" aria-hidden style={{ width: '100%', display: 'block', overflow: 'visible', pointerEvents: 'none' }}>
          <motion.g animate={{ scaleX: [1, 0.35, 1] }} transition={{ duration: 0.45, repeat: Infinity }} style={{ transformOrigin: '30px 22px', transformBox: 'view-box' }}>
            <path d="M30 22 C20 0 0 2 4 18 C6 26 20 26 30 22Z M30 22 C40 0 60 2 56 18 C54 26 40 26 30 22Z" fill="#FF8FB8" />
            <path d="M30 22 C22 30 10 40 10 30 C10 24 22 22 30 22Z M30 22 C38 30 50 40 50 30 C50 24 38 22 30 22Z" fill="#FFC4DA" />
            <circle cx="14" cy="14" r="3.5" fill="#fff" />
            <circle cx="46" cy="14" r="3.5" fill="#fff" />
          </motion.g>
          <rect x="28" y="12" width="4" height="22" rx="2" fill="#6E3B24" />
        </svg>
      </motion.div>
    </motion.div>
  )
}

/** A snail on the path. */
function Snail() {
  return (
    <svg viewBox="0 0 90 60" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="46" cy="56" rx="40" ry="4" fill="#2F6B4C" opacity="0.2" />
      <path d="M6 54 C4 46 14 44 26 46 H70 C80 46 82 34 78 26 C76 20 84 18 86 26 C90 40 86 54 72 54Z" fill="#F7D9A8" />
      <path d="M78 26 L74 12 M84 24 L88 12" stroke="#E0B97F" strokeWidth="3" strokeLinecap="round" />
      <circle cx="74" cy="11" r="3" fill="#6E3B24" />
      <circle cx="88" cy="11" r="3" fill="#6E3B24" />
      <circle cx="40" cy="30" r="24" fill="#FF8FB8" />
      <path d="M40 30 m-14 0 a14 14 0 1 1 14 14 a9 9 0 1 1 -9 -9 a5 5 0 1 1 5 5" stroke="#FF4F9A" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="30" cy="20" r="5" fill="#FFC4DA" />
    </svg>
  )
}

/** A farmer far up the hill: just a cone hat and shoulders over the hedge. */
function FarHat() {
  return (
    <svg viewBox="0 0 60 40" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <path d="M14 40 C14 28 46 28 46 40Z" fill="#FF8FB8" />
      <circle cx="30" cy="22" r="9" fill="#F4C9A4" />
      <path d="M2 22 L30 2 L58 22 C40 28 20 28 2 22Z" fill="#F0D28A" />
      <path d="M30 2 L58 22 C50 25 42 26 36 26Z" fill="#D9B565" />
    </svg>
  )
}

/** Fills its parent. `still` is the picture alone: nothing in it can be tapped (the story, where a tap anywhere
 *  skips). `onFact` hears a tap on the far hills or the well. */
export function TeaScene({ still = false, onFact }: { still?: boolean; onFact?: (what: 'hill' | 'well') => void }) {
  const landscape = useLandscape()
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'size', background: '#A6DC88', pointerEvents: still ? 'none' : undefined }}>
      <style>{`@keyframes tea-mist { 0% { transform: translateX(-10cqw); opacity: 0 } 15%,85% { opacity: .8 } 100% { transform: translateX(12cqw); opacity: 0 } }`}</style>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: pct(TERRACES[2].y), background: 'linear-gradient(#BFE3F5 0%, #DDEFF4 40%, #FBEFDD 78%, #FFE7DA 100%)' }} />
      <Sun still={still} />
      {CLOUDS.map((c, i) => (
        <motion.div key={i} animate={{ x: [`${-c.drift}cqw`, `${c.drift}cqw`] }} transition={{ duration: c.secs, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }} style={{ position: 'absolute', left: c.left, top: `calc(var(--top-clear, 96px) * 0.3 + ${c.top})`, width: `${c.w}cqmin`, willChange: 'transform' }}>
          <Poke name="cloud" still={still} sound={pop} move={SQUISH} style={{ position: 'relative', width: '100%' }}>
            <Cloud />
          </Poke>
        </motion.div>
      ))}
      {/* two swallows crossing the sky, one each way */}
      {[{ top: '15cqh', secs: 17, delay: 0, dir: 1, w: 5 }, { top: '24cqh', secs: 23, delay: -9, dir: -1, w: 4 }].map((s, i) => (
        <motion.div key={i} animate={{ x: s.dir > 0 ? ['-12cqw', '112cqw'] : ['112cqw', '-12cqw'], y: ['0cqh', '-3cqh', '2cqh', '0cqh'] }} transition={{ x: { duration: s.secs, repeat: Infinity, ease: 'linear', delay: s.delay }, y: { duration: 5, repeat: Infinity, ease: 'easeInOut' } }} style={{ position: 'absolute', left: 0, top: `calc(var(--top-clear, 96px) * 0.4 + ${s.top})`, width: `${s.w}cqmin`, willChange: 'transform', pointerEvents: 'none' }}>
          <Poke name="swallow" still={still} sound={sparkle} move={LOOP} style={{ position: 'relative', width: '100%' }}>
            <div style={{ transform: s.dir > 0 ? undefined : 'scaleX(-1)' }}>
              <Swallow />
            </div>
          </Poke>
        </motion.div>
      ))}
      <Far still={still} onTap={() => onFact?.('hill')} />
      {/* a band of mist at the hills' feet */}
      <div style={{ position: 'absolute', left: '-10cqw', right: '-10cqw', top: `calc(${pct(TERRACES[2].y)} - 9cqh)`, height: '9cqh', background: 'linear-gradient(rgba(255,255,255,0), rgba(255,255,255,0.75))', pointerEvents: 'none' }} />
      {/* the terraces, far to near, with what stands on each */}
      <Terrace y={TERRACES[2].y} scale={TERRACES[2].scale} tone={TONES[2]} />
      <Terrace y={TERRACES[2].y + 0.045} scale={TERRACES[2].scale * 1.15} tone={TONES[2]} />
      <Terrace y={TERRACES[1].y} scale={TERRACES[1].scale} tone={TONES[1]} />
      <Poke name="farmer" still={still} sound={pop} move={HOP} style={{ left: landscape ? '62cqw' : '58cqw', top: `calc(${pct(TERRACES[1].y)} - 5.6cqmin)`, height: '4cqmin' }}>
        <motion.div animate={{ y: ['0%', '22%', '0%'] }} transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }} style={{ height: '100%', willChange: 'transform' }}>
          <FarHat />
        </motion.div>
      </Poke>
      <Poke name="house" still={still} sound={pop} move={SQUISH} style={{ left: `${HOUSE.x * 100}cqw`, top: pct(HOUSE.y), translate: '-50% -100%', height: '15cqmin', aspectRatio: '240 / 170', transformOrigin: '50% 100%' }}>
        <House />
        <Smoke />
      </Poke>
      <div style={{ position: 'absolute', left: '8cqw', top: pct(TERRACES[1].y + 0.012), width: '60cqw', height: '8cqh', background: 'radial-gradient(closest-side, rgba(255,255,255,0.7), rgba(255,255,255,0))', willChange: 'transform, opacity', animation: 'tea-mist 26s linear infinite', pointerEvents: 'none' }} />
      <Terrace y={TERRACES[1].y + 0.055} scale={TERRACES[1].scale * 1.18} tone={TONES[1]} />
      <Terrace y={TERRACES[0].y} scale={TERRACES[0].scale} tone={TONES[0]} />
      <Poke name="plum" still={still} sound={sparkle} move={SWAY} style={{ right: landscape ? '-3cqw' : '-9cqw', top: pct(TERRACES[0].y + 0.02), translate: '0 -100%', height: '34cqh', transformOrigin: '50% 100%' }}>
        <PlumTree />
      </Poke>
      <Well still={still} onTap={() => onFact?.('well')} />
      <div style={{ position: 'absolute', left: '30cqw', top: pct(TERRACES[0].y + 0.03), width: '70cqw', height: '9cqh', background: 'radial-gradient(closest-side, rgba(255,255,255,0.6), rgba(255,255,255,0))', willChange: 'transform, opacity', animation: 'tea-mist 34s linear -14s infinite', pointerEvents: 'none' }} />
      <Flutter still={still} />
      {/* the near terrace: its stone lip, the grass where the bushes she picks from stand, and the path in front */}
      <svg viewBox="0 0 240 100" preserveAspectRatio="none" aria-hidden style={{ position: 'absolute', left: 0, width: '100%', top: `calc(${pct(NEAR)} - 5cqh)`, height: `calc(${pct(1 - NEAR)} + 5cqh)`, display: 'block', pointerEvents: 'none' }}>
        <path d="M0 9 C60 3 180 3 240 9 V100 H0Z" fill="#F5EBD2" />
        <path d="M0 14 C60 8 180 8 240 14 V100 H0Z" fill="#E4D4B2" />
        <path d="M0 17 C60 11 180 11 240 17 V100 H0Z" fill="#93D17F" />
        <path d="M0 17 C60 11 180 11 240 17 V22 C180 16 60 16 0 22Z" fill="#C4EDA0" opacity="0.8" />
        <path d="M-10 58 C50 50 190 50 250 58 V100 H-10Z" fill="#F6E7C4" />
        <path d="M-10 58 C50 50 190 50 250 58 V62 C190 54 50 54 -10 62Z" fill="#FFF6DE" />
        <path d="M-10 92 C60 86 180 86 250 92 V100 H-10Z" fill="#E9D5A8" opacity="0.7" />
        <ellipse cx="60" cy="74" rx="26" ry="2.4" fill="#FFF6DE" opacity="0.8" />
        <ellipse cx="170" cy="84" rx="34" ry="2.6" fill="#FFF6DE" opacity="0.7" />
        <ellipse cx="120" cy="34" rx="40" ry="3" fill="#B7E59C" opacity="0.7" />
        <ellipse cx="30" cy="42" rx="22" ry="2.4" fill="#B7E59C" opacity="0.6" />
        <ellipse cx="206" cy="40" rx="24" ry="2.4" fill="#B7E59C" opacity="0.6" />
      </svg>
      <Poke name="snail" still={still} sound={pop} move={SQUISH} style={{ left: landscape ? '46cqw' : '42cqw', bottom: '1.5cqh', height: '5cqmin', transformOrigin: '50% 100%' }}>
        <Snail />
      </Poke>
    </div>
  )
}

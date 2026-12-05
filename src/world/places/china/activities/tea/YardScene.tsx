// Po Po's farmyard, drawn by hand (no generated pictures, docs/art.md), seen from the side: the tea hill she just
// picked on rises behind a low whitewashed wall, Po Po's farmhouse stands on the left (white walls, a plain roof of
// dark grey tiles, a red door, bamboo trays of leaves drying against the wall), a plum tree blooms over the wall and a
// gate on the right opens onto the path up the hill (Nai Nai comes in there). Scenery has the game shelf's flat look:
// no outlines, a base, a shade and a light tone, lit from the top left. The playthings (tray, wok, basket, bush, tea
// table) are stood on the yard by Yard.tsx. Nearly everything here answers a tap; none of it is an answer.
import { motion, useAnimationControls, type TargetAndTransition } from 'motion/react'
import { useId, type CSSProperties, type ReactNode } from 'react'
import { sounds, useLandscape } from '../../../../../sdk'
import { HIT } from '../bamboo/hit'
import { ysfx } from './yardSfx'

/** Where the wall's foot is (the yard's far edge), as a part of the stage's height. */
export const WALL = 0.6
const pct = (v: number) => `${(v * 100).toFixed(2)}cqh`
const f1 = (v: number) => v.toFixed(1)
const rnd = (i: number, n: number) => {
  const v = Math.sin((i + 1) * 12.9898 * n) * 43758.5453
  return v - Math.floor(v)
}

/** Something in the yard she can poke: it plays `sound` and does `move`. Its own layer, so the scene never redraws. */
function Poke({ name, sound, move, style, children }: { name: string; sound: () => void; move: TargetAndTransition; style: CSSProperties; children: ReactNode }) {
  const c = useAnimationControls()
  return (
    <motion.div
      animate={c}
      data-poke={name}
      onClick={(e) => {
        e.stopPropagation()
        sound()
        void c.start(move)
      }}
      style={{ position: 'absolute', willChange: 'transform', cursor: 'pointer', ...style }}
    >
      {children}
      <div style={HIT} />
    </motion.div>
  )
}

const pop = () => sounds.pop()
const sparkle = () => sounds.sparkle()
const SQUISH: TargetAndTransition = { scaleX: [1, 1.1, 0.97, 1], scaleY: [1, 0.88, 1.04, 1], transition: { duration: 0.55 } }
const SWAY: TargetAndTransition = { rotate: [0, -3, 2.4, -1, 0], transition: { duration: 1, ease: 'easeOut' } }
const HOP: TargetAndTransition = { y: ['0%', '-55%', '0%', '-14%', '0%'], rotate: [0, -8, 0, 4, 0], transition: { duration: 0.6 } }
const STRETCH: TargetAndTransition = { scaleX: [1, 1.18, 0.96, 1], scaleY: [1, 0.86, 1.08, 1], y: ['0%', '0%', '-10%', '0%'], transition: { duration: 0.8 } }
const ROCK: TargetAndTransition = { rotate: [0, 9, -7, 4, 0], transition: { duration: 0.8, ease: 'easeOut' } }

function Sun() {
  const id = useId().replace(/:/g, '')
  return (
    <Poke name="sun" sound={sparkle} move={{ scale: [1, 1.14, 0.97, 1], transition: { duration: 0.6 } }} style={{ right: '9cqw', top: 'calc(var(--top-clear, 96px) * 0.5 + 3cqh)', width: '13cqmin', height: '13cqmin' }}>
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

// The tea hill behind the wall: far lavender hills, then one big green hill striped with rows of rounded tea bushes.
const ROWS = [
  { y: 150, r: 15, base: '#86CCA0', light: '#D4F0B8' },
  { y: 196, r: 19, base: '#73C292', light: '#C9EDA6' },
  { y: 250, r: 24, base: '#5FB781', light: '#BDE88E' },
  { y: 314, r: 30, base: '#4FAE74', light: '#B9E77E' },
]
const hillTop = (x: number) => 96 + ((x - 620) / 760) ** 2 * 210
function TeaHillBehind() {
  const id = useId().replace(/:/g, '')
  let top = 'M-400 420'
  for (let x = -400; x <= 1600; x += 50) top += ` L${x} ${f1(hillTop(x))}`
  top += ' L1600 420Z'
  return (
    <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice" aria-hidden style={{ position: 'absolute', left: 0, width: '100%', top: `calc(${pct(WALL)} - 46cqh)`, height: '42cqh', display: 'block', pointerEvents: 'none' }}>
      <defs>
        <linearGradient id={id} x1="0" y1="60" x2="0" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#BDB2EA" />
          <stop offset="1" stopColor="#EDE6F8" />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <path d={top} />
        </clipPath>
      </defs>
      <path fill={`url(#${id})`} d="M-400 400 V250 C-300 236 -240 180 -140 170 C-60 162 0 214 80 200 C150 188 190 120 270 110 C340 102 380 150 430 180 L760 150 C820 110 880 70 960 76 C1040 82 1080 150 1160 176 C1240 200 1400 190 1600 240 V400Z" />
      <path fill="#A4DDA0" d={top} />
      <g clipPath={`url(#${id}c)`}>
        {ROWS.map((row, k) => (
          <g key={k}>
            {Array.from({ length: Math.ceil(2000 / (row.r * 1.7)) }, (_, i) => {
              const x = -400 + i * row.r * 1.7
              const y = row.y + ((x - 620) / 760) ** 2 * 120 + (rnd(i, k + 1.3) - 0.5) * 3
              return (
                <g key={i} transform={`translate(${f1(x)} ${f1(y)})`}>
                  <path d={`M${-row.r} 0 C${-row.r} ${-row.r * 1.3} ${row.r} ${-row.r * 1.3} ${row.r} 0Z`} fill={row.base} />
                  <path d={`M${-row.r * 0.7} ${-row.r * 0.5} C${-row.r * 0.5} ${-row.r * 1.02} ${row.r * 0.3} ${-row.r * 1.04} ${row.r * 0.45} ${-row.r * 0.7} C${row.r * 0.1} ${-row.r * 0.86} ${-row.r * 0.4} ${-row.r * 0.8} ${-row.r * 0.7} ${-row.r * 0.5}Z`} fill={row.light} />
                </g>
              )
            })}
          </g>
        ))}
      </g>
    </svg>
  )
}

/** Po Po's farmhouse, close up (viewBox 520 x 400, its foot at the bottom): whitewashed walls, a plain gabled roof of
 *  dark grey tiles with straight eaves, a window with a flower box. The door and the drying trays are their own pokes. */
function House() {
  return (
    <svg viewBox="0 0 520 400" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="270" cy="396" rx="250" ry="10" fill="#7A5A3C" opacity="0.18" />
      {/* chimney */}
      <rect x="352" y="20" width="44" height="90" fill="#F4EEE2" />
      <rect x="378" y="20" width="18" height="90" fill="#D9CFC0" />
      <rect x="344" y="10" width="60" height="16" rx="5" fill="#6F7384" />
      {/* walls */}
      <path d="M40 176 H480 V396 H40Z" fill="#FBF7EE" />
      <path d="M360 176 H480 V396 H360Z" fill="#EDE5D6" />
      <path d="M40 366 H480 V396 H40Z" fill="#D8CFBE" />
      <path d="M40 176 H480 V196 H40Z" fill="#E4DCCB" />
      {/* the roof: straight grey tiles */}
      <path d="M0 190 L110 70 H410 L520 190Z" fill="#7B8094" />
      <path d="M320 70 H410 L520 190 H400Z" fill="#62677A" />
      <path d="M110 70 H410 L420 84 H98Z" fill="#9AA0B2" />
      <path d="M72 112 H448 M46 142 H474 M20 170 H500" stroke="#62677A" strokeWidth="5" opacity="0.6" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M${130 + i * 24} 84 L${60 + i * 36} 188`} stroke="#62677A" strokeWidth="3" opacity="0.35" />
      ))}
      <path d="M0 190 H520 V204 H0Z" fill="#555A6C" />
      {/* window, with a box of pink flowers */}
      <rect x="372" y="240" width="76" height="66" rx="8" fill="#8C6A4C" />
      <rect x="380" y="248" width="60" height="50" rx="4" fill="#BFE3F5" />
      <path d="M410 248 V298 M380 273 H440" stroke="#F4EEE2" strokeWidth="6" />
      <rect x="366" y="304" width="88" height="18" rx="6" fill="#B98A58" />
      {[378, 396, 414, 432, 446].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={300 - (i % 2) * 5} r="9" fill={i % 2 ? '#FFB3D0' : '#FF8FB8'} />
          <circle cx={x - 2} cy={298 - (i % 2) * 5} r="3.5" fill="#FFE4EE" />
        </g>
      ))}
      {/* a string of red paper lanterns by the door */}
      <path d="M150 204 C150 230 150 236 150 250" stroke="#8C6A4C" strokeWidth="3" />
      <rect x="138" y="246" width="24" height="30" rx="10" fill="#E8504F" />
      <rect x="144" y="246" width="7" height="30" rx="3" fill="#F47C6E" />
      <path d="M150 276 V290" stroke="#FFC83D" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

function Door() {
  return (
    <svg viewBox="0 0 110 170" aria-hidden style={{ width: '100%', height: '100%', display: 'block' }}>
      <path d="M4 170 V40 C4 -10 106 -10 106 40 V170Z" fill="#8C6A4C" />
      <path d="M12 170 V42 C12 2 98 2 98 42 V170Z" fill="#E8504F" />
      <path d="M55 12 V170" stroke="#C23F45" strokeWidth="5" />
      <path d="M12 60 C12 14 50 10 55 12 V30 C40 30 26 40 24 62Z" fill="#F47C6E" opacity="0.7" />
      <circle cx="42" cy="100" r="6" fill="#FFC83D" />
      <circle cx="68" cy="100" r="6" fill="#FFC83D" />
    </svg>
  )
}

/** A round bamboo tray of leaves, leaning on the wall to dry. */
function DryTray({ green, light }: { green: string; light: string }) {
  return (
    <svg viewBox="0 0 100 110" aria-hidden style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="50" cy="56" rx="46" ry="52" fill="#C79A52" />
      <ellipse cx="48" cy="54" rx="42" ry="48" fill="#E2BC78" />
      <ellipse cx="48" cy="54" rx="35" ry="41" fill={green} />
      <ellipse cx="38" cy="40" rx="17" ry="20" fill={light} />
      {[[30, 66], [56, 44], [62, 72], [44, 84], [66, 56]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="8" ry="3.4" transform={`rotate(${i * 50} ${x} ${y})`} fill={light} opacity="0.8" />
      ))}
    </svg>
  )
}

/** A plum tree in bloom, leaning over the wall (viewBox 260 x 300, its foot at the bottom middle). */
function PlumTree() {
  const blooms = Array.from({ length: 34 }, (_, i) => ({ x: 26 + rnd(i, 1.9) * 208, y: 14 + rnd(i, 3.1) * 140, r: 13 + rnd(i, 4.3) * 13, t: i % 3 }))
  return (
    <svg viewBox="0 0 260 300" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <path d="M124 300 C130 250 116 214 130 170 C118 140 90 122 62 104 M130 170 C148 140 180 124 208 100 M128 222 C158 204 184 198 214 180" stroke="#8C6A4C" strokeWidth="15" strokeLinecap="round" fill="none" />
      <path d="M134 300 C138 250 126 216 138 176" stroke="#6F5138" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.6" />
      {blooms.map((b, i) => (
        <circle key={i} cx={f1(b.x)} cy={f1(b.y)} r={f1(b.r)} fill={['#FFB3D0', '#FF9CC2', '#FFD0E2'][b.t]} />
      ))}
      {blooms.filter((_, i) => i % 2 === 0).map((b, i) => (
        <circle key={i} cx={f1(b.x - b.r * 0.3)} cy={f1(b.y - b.r * 0.3)} r={f1(b.r * 0.4)} fill="#FFE4EE" />
      ))}
    </svg>
  )
}

/** A little white hen with a red comb (viewBox 100 x 90, feet at the bottom). */
function Hen({ tone = '#FFFDF6' }: { tone?: string }) {
  return (
    <svg viewBox="0 0 100 90" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="50" cy="88" rx="30" ry="4" fill="#7A5A3C" opacity="0.2" />
      <path d="M44 74 V86 M58 74 V86" stroke="#F2A03D" strokeWidth="4" strokeLinecap="round" />
      <path d="M14 44 C6 30 10 18 22 22 C30 50 40 40 62 40 C60 24 66 10 78 10 C90 10 94 22 90 34 C92 60 76 78 52 78 C30 78 18 64 14 44Z" fill={tone} />
      <path d="M90 34 C92 60 76 78 52 78 C70 70 80 56 80 36Z" fill="#E9DFCB" />
      <path d="M36 50 C44 44 58 46 62 56 C54 66 40 64 36 50Z" fill="#E9DFCB" />
      <path d="M70 12 C68 2 78 0 78 8 C82 0 90 4 86 12Z" fill="#E8504F" />
      <path d="M92 24 L100 28 L92 32Z" fill="#F2A03D" />
      <circle cx="82" cy="22" r="3" fill="#4A2616" />
      <path d="M86 34 C88 40 84 44 82 38Z" fill="#E8504F" />
    </svg>
  )
}

/** The farm cat, asleep on the wall (viewBox 140 x 70, lying on the bottom edge). */
function Cat() {
  return (
    <svg viewBox="0 0 140 70" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <path d="M22 66 C4 66 2 40 22 36 C30 22 60 20 84 26 C88 10 96 6 100 18 L112 16 C116 6 126 12 124 26 C134 40 128 62 108 66Z" fill="#F6B26B" />
      <path d="M124 26 C134 40 128 62 108 66 H70 C100 60 112 44 110 26Z" fill="#E59A4E" />
      <path d="M40 30 C42 40 40 48 36 54 M58 26 C60 36 60 46 56 54 M74 26 C76 34 76 42 74 50" stroke="#E08A3C" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M22 66 C-2 70 -6 50 6 44" stroke="#F6B26B" strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M98 40 C101 43 104 43 107 40 M112 40 C115 43 118 43 121 40" stroke="#4A2616" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M108 48 L112 48 L110 51Z" fill="#F28C8C" />
      <circle cx="98" cy="50" r="5" fill="#F9C4C0" opacity="0.8" />
    </svg>
  )
}

const CLOUDS = [
  { left: '20cqw', top: '6cqh', w: 18, drift: 4, secs: 52 },
  { left: '52cqw', top: '13cqh', w: 13, drift: -3, secs: 44 },
]

/** Fills its parent. */
export function YardScene() {
  const landscape = useLandscape()
  const houseH = landscape ? '50cqh' : '34cqh'
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'size', background: '#F3E3C0' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: pct(WALL), background: 'linear-gradient(#BFE3F5 0%, #DDEFF4 45%, #FBEFDD 85%, #FFE7DA 100%)' }} />
      <Sun />
      {CLOUDS.map((c, i) => (
        <motion.div key={i} animate={{ x: [`${-c.drift}cqw`, `${c.drift}cqw`] }} transition={{ duration: c.secs, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }} style={{ position: 'absolute', left: c.left, top: `calc(var(--top-clear, 96px) * 0.3 + ${c.top})`, width: `${c.w}cqmin`, willChange: 'transform' }}>
          <Poke name="cloud" sound={pop} move={SQUISH} style={{ position: 'relative', width: '100%' }}>
            <Cloud />
          </Poke>
        </motion.div>
      ))}
      <TeaHillBehind />
      {/* the plum tree, behind the wall */}
      <Poke name="plum" sound={sparkle} move={SWAY} style={{ left: landscape ? '56cqw' : '50cqw', top: pct(WALL - 0.02), translate: '0 -100%', height: landscape ? '40cqh' : '26cqh', transformOrigin: '50% 100%' }}>
        <PlumTree />
      </Poke>
      {/* the low wall: whitewash under a cap of grey tiles, with the gate on the right */}
      <svg viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden style={{ position: 'absolute', left: 0, width: '100%', top: `calc(${pct(WALL)} - 10cqh)`, height: '10cqh', display: 'block', pointerEvents: 'none' }}>
        <path d="M0 22 H1010 V100 H0Z" fill="#FBF7EE" />
        <path d="M0 78 H1010 V100 H0Z" fill="#E1D8C6" />
        <path d="M0 6 H1020 V26 H0Z" fill="#7B8094" />
        <path d="M0 20 H1020 V28 H0Z" fill="#555A6C" />
        <path d="M0 6 H1020 V11 H0Z" fill="#9AA0B2" />
        <path d="M1150 22 H1200 V100 H1150Z" fill="#FBF7EE" />
        <path d="M1140 6 H1200 V26 H1140Z" fill="#7B8094" />
        <path d="M1140 20 H1200 V28 H1140Z" fill="#555A6C" />
      </svg>
      {/* the yard: packed pale earth, the path in from the gate, flagstones and tufts of grass */}
      <svg viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden style={{ position: 'absolute', left: 0, width: '100%', top: pct(WALL), height: pct(1 - WALL), display: 'block', pointerEvents: 'none' }}>
        <rect width="1200" height="400" fill="#F3E3C0" />
        <path d="M0 0 H1200 V14 H0Z" fill="#E2CFA6" opacity="0.8" />
        <path d="M1010 0 H1150 C1160 60 1190 110 1200 130 V250 C1100 200 800 150 500 150 C300 150 120 170 0 190 V110 C200 80 500 70 760 76 C900 78 1000 50 1010 0Z" fill="#FBF1D8" />
        <path d="M0 330 C300 300 900 300 1200 330 V400 H0Z" fill="#EAD5A8" opacity="0.7" />
        {[[140, 250, 60], [420, 220, 50], [700, 240, 70], [960, 290, 60], [300, 340, 70], [820, 350, 56], [560, 310, 44]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.16} fill="#FBF1D8" opacity="0.8" />
        ))}
      </svg>
      {[6, 31, 47, 71, 93].map((x, i) => (
        <svg key={x} viewBox="0 0 60 30" aria-hidden style={{ position: 'absolute', left: `${x}cqw`, top: `calc(${pct(WALL)} - 2.4cqmin)`, width: '6cqmin', pointerEvents: 'none' }}>
          <path d="M4 30 C6 16 10 8 14 4 C14 14 16 22 20 30 C22 14 28 4 32 0 C32 12 36 22 40 30 C42 18 48 10 54 8 C52 18 54 24 56 30Z" fill={i % 2 ? '#93D17F' : '#7CCBA2'} />
        </svg>
      ))}
      {/* the farmhouse, its door and its drying trays */}
      <div style={{ position: 'absolute', left: landscape ? '-6cqw' : '-16cqw', top: pct(WALL + 0.02), translate: '0 -100%', height: houseH, aspectRatio: '520 / 400' }}>
        <Poke name="house" sound={pop} move={SQUISH} style={{ inset: 0, transformOrigin: '50% 100%' }}>
          <House />
        </Poke>
        <Poke name="door" sound={() => (sounds.pop(), ysfx.cluck())} move={{ rotateY: [0, -50, -50, 0], transition: { duration: 1.1, times: [0, 0.25, 0.7, 1] } }} style={{ left: '38%', top: '57.5%', width: '21%', height: '42.5%', transformOrigin: '0% 50%' }}>
          <Door />
        </Poke>
        <Poke name="trays" sound={() => ysfx.land()} move={ROCK} style={{ left: '11%', top: '62%', width: '15%', height: '34%', transformOrigin: '50% 100%' }}>
          <DryTray green="#A9D86A" light="#C6EC8A" />
        </Poke>
        <Poke name="trays" sound={() => ysfx.land()} move={ROCK} style={{ left: '24%', top: '72%', width: '11%', height: '25%', transformOrigin: '50% 100%' }}>
          <DryTray green="#8FCB62" light="#B9E77E" />
        </Poke>
      </div>
      {/* the cat on the wall */}
      <Poke name="cat" sound={() => ysfx.meow()} move={STRETCH} style={{ left: landscape ? '44cqw' : '70cqw', top: `calc(${pct(WALL)} - 9.4cqh)`, translate: '0 -100%', height: '6cqmin', transformOrigin: '50% 100%' }}>
        <motion.div animate={{ scaleY: [1, 1.05, 1] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }} style={{ height: '100%', transformOrigin: '50% 100%', willChange: 'transform' }}>
          <Cat />
        </motion.div>
      </Poke>
      {/* two hens, pecking along the wall */}
      {[{ x: landscape ? 34 : 40, tone: '#FFFDF6', secs: 2.2, flip: false }, { x: landscape ? 84 : 86, tone: '#FBE3C0', secs: 2.9, flip: true }].map((h, i) => (
        <Poke key={i} name="hen" sound={() => ysfx.cluck()} move={HOP} style={{ left: `${h.x}cqw`, top: pct(WALL + 0.035), translate: '0 -100%', height: '7cqmin', transformOrigin: '50% 100%' }}>
          <motion.div animate={{ rotate: [0, 0, 16, 0, 16, 0, 0] }} transition={{ duration: h.secs, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1.4 }} style={{ height: '100%', transformOrigin: '50% 100%', willChange: 'transform', scale: h.flip ? '-1 1' : undefined }}>
            <Hen tone={h.tone} />
          </motion.div>
        </Poke>
      ))}
    </div>
  )
}

// Harbin in winter, drawn by hand (no generated pictures, docs/art.md): a pink dusk over snowy hills, the ice city
// far away with its big wheel, a little train crossing the snow, the frozen river, pines heavy with snow, a snowman
// and two red lanterns. One camera: straight on, everything standing on the snow. Scenery has the game shelf's flat
// look (no outlines; a base, a shade and a light tone; lit from the top left). When `night` comes the sky turns deep
// blue, the stars come out and the far city lights up: the night sky and the blue over the snow are second layers that
// fade in, never a CSS filter. Nearly everything answers a tap; none of it is an answer to anything.
import { motion, useAnimationControls, type TargetAndTransition } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'
import { say } from '../../../../../sdk'
import { L } from '../../lines'
import { isfx } from './sfx'

/** How high the horizon is, from the bottom of the screen. */
const HORIZON = '38cqh'
const FADE = { duration: 2.4, ease: 'easeInOut' } as const

const layer: CSSProperties = { position: 'absolute', left: 0, width: '100%', display: 'block', overflow: 'visible', pointerEvents: 'none' }
/** A finger-sized place to press for a thing drawn smaller than that: at least 64px each way. */
const HIT: CSSProperties = { position: 'absolute', top: 'min(0px, (100% - 64px) / 2)', bottom: 'min(0px, (100% - 64px) / 2)', left: 'min(0px, (100% - 64px) / 2)', right: 'min(0px, (100% - 64px) / 2)' }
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

const SHAKE: TargetAndTransition = { rotate: [0, -5, 4, -2, 0], scaleY: [1, 0.95, 1.03, 1], transition: { duration: 0.6 } }
const SQUISH: TargetAndTransition = { scaleX: [1, 1.14, 0.96, 1], scaleY: [1, 0.84, 1.06, 1], transition: { duration: 0.55 } }
const SWING: TargetAndTransition = { rotate: [0, 14, -10, 6, -2, 0], transition: { duration: 1.1, ease: 'easeOut' } }
const SPIN: TargetAndTransition = { rotate: [0, 120], transition: { duration: 1.6, ease: 'easeInOut' } }
const TWINKLE: TargetAndTransition = { scale: [1, 1.16, 0.96, 1], transition: { duration: 0.6 } }
const TOOT: TargetAndTransition = { y: [0, -6, 0, -3, 0], transition: { duration: 0.5 } }
const GLINT: TargetAndTransition = { opacity: [1, 0.55, 1, 0.8, 1], transition: { duration: 0.7 } }

function Moon() {
  return (
    <svg viewBox="-65 -65 130 130" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
      <circle r="62" fill="#FFF6D6" opacity="0.35" />
      <circle r="46" fill="#FFF3C8" />
      <circle cx="-5" cy="-5" r="38" fill="#FFF9DF" />
      <circle cx="14" cy="10" r="8" fill="#F6E7B0" opacity="0.7" />
      <circle cx="-14" cy="16" r="5" fill="#F6E7B0" opacity="0.7" />
    </svg>
  )
}

const STARS = Array.from({ length: 34 }, (_, i) => ({ x: rnd(i, 1.7) * 1200, y: rnd(i, 2.9) * 380, r: 2 + rnd(i, 4.3) * 3.5 }))

// The ice city: towers of pastel ice with round or pointed tops (castle towers; nothing else).
const TOWERS: [x: number, w: number, h: number, color: number, top: 'round' | 'point' | 'flat'][] = [
  [330, 46, 96, 0, 'flat'],
  [372, 38, 142, 1, 'point'],
  [414, 60, 110, 2, 'round'],
  [478, 44, 170, 0, 'point'],
  [526, 70, 128, 3, 'flat'],
  [600, 40, 190, 1, 'point'],
  [644, 62, 118, 2, 'round'],
  [710, 42, 150, 0, 'point'],
  [756, 54, 92, 3, 'flat'],
]
const ICE_DAY = ['#BFE6FA', '#CDC2F7', '#F9CBE0', '#C4F0E2']
const ICE_NIGHT = ['#6FCBFF', '#B49CFF', '#FF9CC8', '#7FE8C8']

function towerPath(x: number, w: number, h: number, top: string) {
  const y = 262 - h
  if (top === 'point') return `M${x} 262 L${x} ${y + 26} L${x + w / 2} ${y - 16} L${x + w} ${y + 26} L${x + w} 262Z`
  if (top === 'round') return `M${x} 262 L${x} ${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} L${x + w} 262Z`
  const t = w / 5
  return `M${x} 262 L${x} ${y} L${x + t} ${y} L${x + t} ${y + 10} L${x + 2 * t} ${y + 10} L${x + 2 * t} ${y} L${x + 3 * t} ${y} L${x + 3 * t} ${y + 10} L${x + 4 * t} ${y + 10} L${x + 4 * t} ${y} L${x + w} ${y} L${x + w} 262Z`
}

function City({ lit }: { lit?: boolean }) {
  const colors = lit ? ICE_NIGHT : ICE_DAY
  return (
    <g>
      {TOWERS.map(([x, w, h, c, top], i) => (
        <g key={i}>
          <path d={towerPath(x, w, h, top)} fill={colors[c]} opacity={lit ? 0.95 : 0.9} />
          {/* the shaded side, away from the light */}
          {!lit && <rect x={x + w * 0.62} y={262 - h + 28} width={w * 0.38} height={h - 28} fill="#8E86D8" opacity="0.16" />}
          {Array.from({ length: Math.max(1, Math.floor(h / 46)) }, (_, k) => (
            <rect key={k} x={x + w / 2 - 6} y={262 - h + 40 + k * 40} width="12" height="18" rx="6" fill={lit ? '#FFF6CC' : '#fff'} opacity={lit ? 1 : 0.6} />
          ))}
        </g>
      ))}
    </g>
  )
}

const hills = (base: number, bumps: [number, number, number][]) => `M-900 300 L-900 ${base} ${bumps.map(([x, w, h]) => `Q${x} ${base - h} ${x + w / 2} ${base}`).join(' ')} L2100 ${base} L2100 300Z`
const HILLS_BACK = hills(236, [[-700, 520, 150], [-240, 460, 190], [180, 520, 130], [700, 560, 200], [1240, 480, 150], [1700, 600, 180]])
const HILLS_FRONT = hills(262, [[-640, 600, 80], [-60, 520, 100], [470, 620, 60], [1050, 560, 110], [1620, 640, 90]])

/** Far away: two rows of snowy hills and the ice city between them. `glow` draws only the city, lit up. */
function Far({ glow }: { glow?: boolean }) {
  return (
    <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax meet" aria-hidden style={{ ...layer, bottom: `calc(${HORIZON} - 1px)`, height: '34cqh' }}>
      {!glow && <path d={HILLS_BACK} fill="#D9D3F6" />}
      {!glow && <path d={HILLS_BACK} fill="#fff" opacity="0.35" transform="translate(-14 -6)" clipPath="inset(0 0 40% 0)" />}
      <City lit={glow} />
      {!glow && <path d={HILLS_FRONT} fill="#EEECFC" />}
    </svg>
  )
}

function Wheel({ lit }: { lit?: boolean }) {
  const cars = ['#FF8FB8', '#FFC83D', '#8FE3C8', '#B9A6F5', '#8CCFFF', '#FF8FB8', '#FFC83D', '#8FE3C8']
  return (
    <svg viewBox="-110 -110 220 220" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
      <circle r="88" fill="none" stroke={lit ? '#9FDcFF' : '#BFE0F5'} strokeWidth="9" />
      <circle r="60" fill="none" stroke={lit ? '#CDBFFF' : '#D5CCF5'} strokeWidth="5" />
      {cars.map((c, i) => {
        const a = (i / cars.length) * Math.PI * 2
        return (
          <g key={i}>
            <path d={`M0 0 L${(Math.cos(a) * 88).toFixed(1)} ${(Math.sin(a) * 88).toFixed(1)}`} stroke={lit ? '#CDBFFF' : '#D5CCF5'} strokeWidth="4" />
            <circle cx={(Math.cos(a) * 88).toFixed(1)} cy={(Math.sin(a) * 88).toFixed(1)} r="13" fill={c} />
            {lit && <circle cx={(Math.cos(a) * 88).toFixed(1)} cy={(Math.sin(a) * 88).toFixed(1)} r="6" fill="#FFF6CC" />}
          </g>
        )
      })}
      <circle r="12" fill="#fff" />
    </svg>
  )
}

/** The fast train, far away: a white nose, a pink stripe, three cars. */
function Train() {
  return (
    <svg viewBox="0 0 300 60" aria-hidden style={{ width: '100%', display: 'block', overflow: 'visible' }}>
      <path d="M4 14 Q4 6 12 6 L214 6 C252 6 280 22 294 40 Q298 50 288 50 L12 50 Q4 50 4 42Z" fill="#fff" />
      <path d="M4 34 L282 34 Q292 42 288 50 L12 50 Q4 50 4 42Z" fill="#E4DDF6" />
      <path d="M4 28 L250 28 Q270 30 284 38" fill="none" stroke="#FF8FB8" strokeWidth="6" strokeLinecap="round" />
      {[18, 48, 78, 118, 148, 178].map((x) => (
        <rect key={x} x={x} y="12" width="20" height="11" rx="5" fill="#8CCFFF" />
      ))}
      <path d="M226 12 Q252 14 266 26 L226 26Z" fill="#8CCFFF" />
      <path d="M104 6 L104 50 M208 6 L208 50" stroke="#CFC8EC" strokeWidth="3" />
      <rect x="0" y="50" width="300" height="6" rx="3" fill="#B7B0DC" />
    </svg>
  )
}

function Pine() {
  const tier = (y: number, w: number, k: number) => (
    <g key={k}>
      <path d={`M100 ${y - 70} L${100 + w} ${y} L${100 - w} ${y}Z`} fill="#3E9E78" />
      <path d={`M100 ${y - 70} L${100 + w} ${y} L100 ${y}Z`} fill="#2B7A5F" />
      {/* snow lying on the branches */}
      <path d={`M100 ${y - 72} L${100 + w * 0.5} ${y - 34} Q${100 + w * 0.3} ${y - 26} ${100 + w * 0.12} ${y - 34} Q100 ${y - 24} ${100 - w * 0.16} ${y - 34} Q${100 - w * 0.34} ${y - 26} ${100 - w * 0.5} ${y - 34}Z`} fill="#fff" />
    </g>
  )
  return (
    <svg viewBox="0 0 200 260" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="100" cy="252" rx="70" ry="9" fill="#C9D3F2" opacity="0.7" />
      <rect x="88" y="212" width="24" height="40" rx="6" fill="#A46E4B" />
      {tier(226, 84, 0)}
      {tier(170, 68, 1)}
      {tier(116, 52, 2)}
    </svg>
  )
}

function Snowman() {
  return (
    <svg viewBox="0 0 160 220" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="80" cy="212" rx="62" ry="8" fill="#C9D3F2" opacity="0.7" />
      <circle cx="80" cy="158" r="54" fill="#fff" />
      <path d="M80 104 A54 54 0 0 1 80 212 A70 54 0 0 0 80 104Z" fill="#E4E9FA" />
      <circle cx="80" cy="78" r="38" fill="#fff" />
      <path d="M80 40 A38 38 0 0 1 80 116 A50 38 0 0 0 80 40Z" fill="#E4E9FA" />
      {/* a pink scarf and a little red hat */}
      <path d="M46 100 Q80 122 114 100 L116 114 Q80 136 44 114Z" fill="#FF8FB8" />
      <path d="M102 112 L118 150 L102 152 L92 118Z" fill="#E7699C" />
      <path d="M50 52 Q80 4 110 52Z" fill="#E8504F" />
      <rect x="44" y="46" width="72" height="14" rx="7" fill="#fff" />
      <circle cx="80" cy="16" r="9" fill="#fff" />
      <ellipse cx="68" cy="76" rx="4" ry="5" fill="#2B2330" />
      <ellipse cx="92" cy="76" rx="4" ry="5" fill="#2B2330" />
      <path d="M78 86 L104 92 L78 96Z" fill="#FF9C57" />
      <ellipse cx="58" cy="90" rx="7" ry="4" fill="#FF8FB8" opacity="0.55" />
      <circle cx="80" cy="140" r="5" fill="#B9A6F5" />
      <circle cx="80" cy="164" r="5" fill="#B9A6F5" />
    </svg>
  )
}

/** A red paper lantern hanging from a post. At night it glows. */
function Lantern({ lit }: { lit?: boolean }) {
  return (
    <svg viewBox="0 0 120 150" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      {lit && <circle cx="60" cy="80" r="74" fill="#FFD27A" opacity="0.32" />}
      <path d="M60 0 L60 30" stroke="#A46E4B" strokeWidth="5" strokeLinecap="round" />
      <rect x="42" y="26" width="36" height="12" rx="5" fill="#FFC83D" />
      <ellipse cx="60" cy="80" rx="44" ry="44" fill={lit ? '#FF7A6E' : '#E8504F'} />
      <path d="M60 36 A44 44 0 0 1 60 124 A26 44 0 0 0 60 36Z" fill="#C93F47" opacity={lit ? 0.35 : 0.8} />
      <path d="M38 50 Q26 80 38 110" fill="none" stroke="#FFA3A3" strokeWidth="6" strokeLinecap="round" />
      {lit && <ellipse cx="60" cy="82" rx="18" ry="24" fill="#FFE9A8" opacity="0.8" />}
      <rect x="42" y="120" width="36" height="12" rx="5" fill="#FFC83D" />
      <path d="M52 132 L52 148 M60 132 L60 150 M68 132 L68 148" stroke="#FFC83D" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

/** What stands on the snow: [what, left in cqw, how far below the horizon in cqh, height in cqmin]. Further down the
 *  screen is nearer, so bigger; drawn back to front. */
const PROPS: [kind: 'pine' | 'snowman', left: number, below: number, size: number][] = [
  ['pine', 17, 0.6, 15],
  ['pine', 84, 0.4, 13],
  ['snowman', 60, 2.4, 12],
  ['pine', 93, 2.2, 22],
  ['pine', -1, 2.6, 26],
]

/** Snow falling, and nothing else: decoration that no finger can catch. */
function Snowfall() {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      <style>{`@keyframes ice-snow { 0% { transform: translate(0,-6cqh) } 50% { transform: translate(3cqw,48cqh) } 100% { transform: translate(-2cqw,106cqh) } }`}</style>
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', top: 0, left: `${4 + i * 8.2}%`, width: 6 + (i % 3) * 3, height: 6 + (i % 3) * 3, borderRadius: '50%', background: '#fff', opacity: 0.85, willChange: 'transform', animation: `ice-snow ${11 + (i % 5) * 3}s linear ${-i * 2.3}s infinite` }} />
      ))}
    </div>
  )
}

/** Fills its parent. `night`: the lights are on. `still` is the picture alone: nothing in it can be tapped (the story,
 *  where a tap anywhere skips). */
export function IceScene({ night = false, festival = false, still = false }: { night?: boolean; festival?: boolean; still?: boolean }) {
  const dark = { opacity: night ? 1 : 0 }
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'size', background: '#F3F6FF', pointerEvents: still ? 'none' : undefined }}>
      {/* the sky: a pink dusk, and the night that fades in over it */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: HORIZON, background: 'linear-gradient(#BFB2F2 0%, #DDBDEC 38%, #FFC9C4 72%, #FFE6D2 100%)' }} />
      <motion.div initial={false} animate={dark} transition={FADE} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: HORIZON, background: 'linear-gradient(#27245E 0%, #3D3688 55%, #6A58B4 100%)', willChange: 'opacity' }}>
        <svg viewBox="0 0 1200 380" preserveAspectRatio="xMidYMin slice" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {STARS.map((s, i) => (
            <circle key={i} cx={s.x.toFixed(0)} cy={s.y.toFixed(0)} r={s.r.toFixed(1)} fill="#FFF6CC" opacity={0.5 + (i % 3) * 0.25} />
          ))}
        </svg>
      </motion.div>
      <Poke name="moon" still={still} sound={isfx.twinkle} move={TWINKLE} style={{ right: '15cqw', top: 'calc(var(--top-clear, 96px) + 11cqh)', width: '12cqmin', height: '12cqmin' }}>
        <Moon />
      </Poke>
      <Far />
      <Poke name="wheel" still={still} sound={isfx.wheel} move={SPIN} style={{ left: 'calc(50cqw + 22cqh)', bottom: `calc(${HORIZON} + 3cqh)`, width: '17cqh', height: '17cqh' }}>
        <Wheel lit={festival} />
      </Poke>
      {/* the railway along the foot of the hills, and the fast train that crosses now and then */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: `calc(${HORIZON} + 0.4cqh)`, height: '0.7cqh', background: '#C3BCE6' }} />
      <motion.div animate={{ x: ['-30cqw', '130cqw'] }} transition={{ duration: 9, ease: 'linear', repeat: Infinity, repeatDelay: 14, delay: 3 }} style={{ position: 'absolute', left: 0, bottom: `calc(${HORIZON} + 0.9cqh)`, width: '22cqmin', willChange: 'transform' }}>
        <Poke
          name="train"
          still={still}
          sound={() => {
            isfx.toot()
            void say(L.ice.train, { interrupt: false })
          }}
          move={TOOT}
          style={{ position: 'relative', width: '100%' }}
        >
          <Train />
        </Poke>
      </motion.div>
      {/* the snow, with the frozen river lying across the top of it */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: HORIZON, background: 'linear-gradient(#F4F6FF 0%, #FFFFFF 34%, #F3F6FF 70%, #E6ECFB 100%)' }} />
      <Poke name="river" still={still} sound={isfx.crack} move={GLINT} style={{ left: 0, right: 0, bottom: `calc(${HORIZON} - 7cqh)`, height: '6cqh' }}>
        <svg viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <path d="M0 8 Q300 -4 600 8 T1200 6 L1200 52 Q900 62 600 52 T0 54Z" fill="#CBE8FA" />
          <path d="M0 8 Q300 -4 600 8 T1200 6 L1200 22 Q900 30 600 22 T0 24Z" fill="#B5DCF4" />
          <path d="M120 38 L260 34 M420 44 L520 41 M700 36 L880 40 M980 30 L1090 33 M300 20 L380 18" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
        </svg>
      </Poke>
      {/* soft drifts across the snow */}
      <svg viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden style={{ ...layer, bottom: 0, height: `calc(${HORIZON} - 8cqh)` }}>
        <path d="M0 120 Q200 60 420 110 T820 96 T1200 120 L1200 150 Q900 110 600 150 T0 160Z" fill="#E7ECFB" />
        <path d="M0 290 Q260 230 520 280 T1200 270 L1200 320 Q800 290 500 330 T0 330Z" fill="#E1E8FA" />
      </svg>
      {PROPS.map(([kind, left, below, size], i) => (
        <Poke key={i} name={kind} still={still} sound={kind === 'pine' ? isfx.poof : isfx.pat} move={kind === 'pine' ? SHAKE : SQUISH} style={{ left: `${left}cqw`, bottom: `calc(${HORIZON} - ${below}cqh)`, height: `${size}cqmin`, transformOrigin: '50% 100%' }}>
          {kind === 'pine' ? <Pine /> : <Snowman />}
        </Poke>
      ))}
      {/* night: a deep blue over the hills and the snow, and the far city glowing through it */}
      <motion.div initial={false} animate={{ opacity: night ? 0.46 : 0 }} transition={FADE} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `calc(${HORIZON} + 34cqh)`, background: 'linear-gradient(#2B256900 0%, #2B2569 30%, #2B2569 100%)', pointerEvents: 'none', willChange: 'opacity' }} />
      {/* the far city stays dark until the festival, so her castle is the brightest thing in the night */}
      <motion.div initial={false} animate={{ opacity: festival ? 1 : 0 }} transition={{ duration: 1.2 }} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', willChange: 'opacity' }}>
        <Far glow />
      </motion.div>
      {/* a tap on the ice city tells its one fact */}
      <Poke
        name="city"
        still={still}
        sound={() => {
          isfx.twinkle()
          void say(L.ice.fact, { interrupt: false })
        }}
        move={GLINT}
        style={{ left: 'calc(50cqw - 24cqh)', bottom: `calc(${HORIZON} + 4cqh)`, width: '44cqh', height: '16cqh' }}
      >
        <span />
      </Poke>
      {[2, 89].map((left, i) => (
        <Poke key={left} name="lantern" still={still} sound={isfx.lantern} move={SWING} style={{ left: `${left}cqw`, top: `calc(var(--top-clear, 96px) + ${i ? 15 : 12}cqh)`, height: '12cqmin', transformOrigin: '50% 0%' }}>
          <Lantern lit={night} />
        </Poke>
      ))}
      <Snowfall />
    </div>
  )
}

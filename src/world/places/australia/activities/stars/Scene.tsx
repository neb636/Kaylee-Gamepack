// Starry Night, drawn by hand (no generated pictures, docs/art.md): the Red Outback after dark. A deep sky with the
// Milky Way across it and a crescent moon, Uluru and the far ranges in moonlight, and the plain in plum shadow with
// spinifex, bushes and a ghost gum. Scenery has the game shelf's flat look: no outlines, a base, a shade and a light
// tone, lit from the moon's side (the right, like the outback by day). What she plays with (the stars, Kooky) keeps
// Australia's ink line. Nearly everything answers a tap; none of it is an answer to anything.
import { motion, useAnimationControls, type TargetAndTransition } from 'motion/react'
import { useId, type CSSProperties, type ReactNode } from 'react'
import { starPoints } from '../../../../kit/Flag'
import { ROCK } from '../outback/Scene'
import { INK } from '../../puppets/reef'
import { nsfx } from './sfx'

/** How high the horizon is, from the bottom of the screen: low, so the sky has room for the Southern Cross. */
const HORIZON = '16cqh'
const GROUND = '#2B214F'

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
const GLINT: TargetAndTransition = { scale: [1, 1.16, 0.97, 1], rotate: [0, -8, 4, 0], transition: { duration: 0.7 } }

// The far stars: fixed dots, bigger and brighter along the Milky Way's band.
const DOTS = Array.from({ length: 150 }, (_, i) => {
  const x = rnd(i, 1.1) * 1000
  const y = rnd(i, 2.3) * 620
  // How near the band this star is (the band runs from the lower left up to the right).
  const band = Math.max(0, 1 - Math.abs(y - (520 - x * 0.42)) / 150)
  return { x, y, r: 0.9 + rnd(i, 3.7) * 1.3 + band * 1.1, o: 0.35 + rnd(i, 4.9) * 0.4 + band * 0.25, warm: rnd(i, 5.3) > 0.8 }
})
const TWINKLES = Array.from({ length: 14 }, (_, i) => ({ x: (i * 41 + 7) % 100, y: (i * 29 + 11) % 70, s: 3 + (i % 4) * 1.5, d: 1.6 + (i % 5) * 0.5, delay: -(i % 7) * 0.4 }))

function Sky() {
  const id = useId().replace(/:/g, '')
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: HORIZON, background: 'linear-gradient(#17163F 0%, #221E57 34%, #37297A 66%, #5B3F94 88%, #84589F 100%)' }} />
      <svg viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ ...layer, top: 0, bottom: HORIZON, height: `calc(100% - ${HORIZON})` }}>
        <defs>
          <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#B9A6FF" stopOpacity="0" />
            <stop offset="0.5" stopColor="#C9B8FF" stopOpacity="0.34" />
            <stop offset="1" stopColor="#B9A6FF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}n`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FF9FD0" stopOpacity="0" />
            <stop offset="0.5" stopColor="#FF9FD0" stopOpacity="0.16" />
            <stop offset="1" stopColor="#FF9FD0" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* the Milky Way: two soft bands, one inside the other */}
        <g transform="rotate(-22.8 500 310)">
          <rect x="-300" y="190" width="1600" height="240" fill={`url(#${id}m)`} />
          <rect x="-300" y="262" width="1600" height="96" fill={`url(#${id}n)`} />
        </g>
        {DOTS.map((d, i) => (
          <circle key={i} cx={d.x.toFixed(1)} cy={d.y.toFixed(1)} r={d.r.toFixed(2)} fill={d.warm ? '#FFE6B0' : '#E9E4FF'} opacity={d.o.toFixed(2)} />
        ))}
      </svg>
      <div aria-hidden style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: HORIZON, pointerEvents: 'none', overflow: 'hidden' }}>
        <style>{'@keyframes sky-twinkle { 0%, 100% { opacity: 0.25; transform: scale(0.7) } 50% { opacity: 1; transform: scale(1.2) } }'}</style>
        {TWINKLES.map((t, i) => (
          <span key={i} style={{ position: 'absolute', left: `${t.x}%`, top: `${t.y}%`, width: t.s, height: t.s, borderRadius: '50%', background: '#FFF7D6', boxShadow: '0 0 8px #FFE17A', animation: `sky-twinkle ${t.d}s ease-in-out ${t.delay}s infinite`, willChange: 'opacity, transform' }} />
        ))}
      </div>
    </>
  )
}

function Moon({ still }: { still?: boolean }) {
  const id = useId().replace(/:/g, '')
  return (
    <Poke name="moon" still={still} sound={nsfx.moon} move={GLINT} style={{ right: '5cqw', top: 'calc(var(--top-clear, 96px) + 9cqh)', width: '17cqmin', height: '17cqmin' }}>
      <svg viewBox="-100 -100 200 200" aria-hidden style={{ position: 'absolute', inset: '-40%', width: '180%', height: '180%', pointerEvents: 'none' }}>
        <defs>
          <radialGradient id={id}>
            <stop offset="0.2" stopColor="#FFF3C4" stopOpacity="0.5" />
            <stop offset="1" stopColor="#FFF3C4" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="100" fill={`url(#${id})`} />
      </svg>
      <svg viewBox="-50 -50 100 100" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <path d="M14 -38A40 40 0 1 0 38 14A31 31 0 0 1 14 -38Z" fill="#FFE9A6" />
        <path d="M6 -33A36 36 0 0 0 -30 12A40 40 0 0 1 14 -38A31 31 0 0 0 6 -33Z" fill="#FFF8DC" />
        <path d="M-22 26A40 40 0 0 0 38 14A31 31 0 0 1 30 12A36 36 0 0 1 -22 26Z" fill="#F2CF78" />
      </svg>
    </Poke>
  )
}

/** A shooting star crosses the sky now and then; a tap on it makes a wish sound. */
function ShootingStar({ still }: { still?: boolean }) {
  if (still) return null
  return (
    <motion.div
      aria-hidden
      data-poke="shooting-star"
      initial={{ x: '0cqw', y: '0cqh', opacity: 0 }}
      animate={{ x: ['0cqw', '-46cqw'], y: ['0cqh', '20cqh'], opacity: [0, 1, 1, 0] }}
      transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 9, delay: 4, ease: 'easeIn', opacity: { duration: 1.5, repeat: Infinity, repeatDelay: 9, delay: 4, times: [0, 0.15, 0.7, 1] } }}
      onClick={(e) => {
        e.stopPropagation()
        nsfx.whoosh()
      }}
      style={{ position: 'absolute', left: '78cqw', top: '10cqh', width: '16cqmin', willChange: 'transform, opacity', pointerEvents: 'auto', cursor: 'pointer' }}
    >
      <svg viewBox="0 0 160 80" style={{ display: 'block', width: '100%', overflow: 'visible' }}>
        <defs>
          <linearGradient id="night-trail" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#FFF3C4" />
            <stop offset="1" stopColor="#FFF3C4" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M14 66L150 6L154 12Z" fill="url(#night-trail)" />
        <polygon points={starPoints(14, 66, 13, 5, 0.5)} fill="#FFF3C4" />
      </svg>
    </motion.div>
  )
}

/** Far away in the moonlight: the ranges, Uluru and a line of scrub. The drawing keeps its shape on every screen and
 *  stands on the horizon; its ranges run on past both edges. */
function Far({ still }: { still?: boolean }) {
  const id = useId().replace(/:/g, '')
  const bushes = Array.from({ length: 40 }, (_, i) => ({ x: -700 + i * 66 + rnd(i, 1.3) * 34, r: 6 + rnd(i, 2.1) * 7, on: rnd(i, 3.7) > 0.3 })).filter((b) => b.on)
  return (
    <>
      <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax meet" aria-hidden style={{ ...layer, bottom: `calc(${HORIZON} - 1px)`, height: '22cqh' }}>
        <defs>
          <clipPath id={`${id}r`}>
            <path d={ROCK} />
          </clipPath>
        </defs>
        <path d="M-1700 300 V278 C-1400 264 -1200 274 -1000 264 C-820 258 -640 270 -420 278 C-300 282 -200 280 -100 286 V300Z M1380 300 V282 C1500 274 1640 260 1800 264 C2000 270 2200 258 2400 268 C2600 274 2800 270 2900 278 V300Z" fill="#4B3B8A" />
        <path d="M20 300 V276 C36 262 44 236 66 226 C84 218 100 226 108 242 C116 214 140 196 168 200 C194 204 206 226 210 246 C222 232 244 230 258 244 C270 256 274 270 290 276 C320 282 350 286 392 290 V300Z" fill="#4B3B8A" />
        <path d="M66 226 C58 240 60 270 58 300 H20 V276 C36 262 44 236 66 226Z M108 242 C116 214 140 196 168 200 C150 212 142 244 144 300 H104 C106 280 106 260 108 242Z M210 246 C222 232 244 230 258 244 C244 244 236 262 236 300 H208 C210 280 210 262 210 246Z" fill="#3B2E73" opacity="0.7" />
        <rect x="-2200" y="288" width="5600" height="12" fill="#473980" />
        {/* Uluru: moonlight on its right shoulder, grooves down its face */}
        <g transform="translate(770 293) scale(-0.98 1.34) translate(-539 -306)">
          <g clipPath={`url(#${id}r)`}>
            <rect x="220" y="180" width="640" height="132" fill="#3F3079" />
            <path d="M226 306C230 280 240 256 258 236C274 218 296 206 326 200C360 194 410 190 470 190C520 189 560 194 600 192C640 190 676 191 712 194C732 232 742 270 746 306Z" fill="#5A4699" />
            <path d="M226 306C230 280 240 256 258 236C274 218 296 206 326 200C360 194 410 190 470 190C510 189 540 192 560 194C500 198 440 204 390 216C330 232 292 264 274 306Z" fill="#735CB4" />
            <path d="M252 270C266 240 290 220 322 210M346 202C400 194 460 192 520 194" fill="none" stroke="#A28BDA" strokeWidth="7" strokeLinecap="round" />
            <g fill="none" stroke="#4C3A88" strokeWidth="5" strokeLinecap="round">
              <path d="M330 226C324 252 324 280 330 304M402 210C398 242 400 274 406 304M478 204C476 236 478 270 482 304M554 206C554 238 556 272 560 304M630 204C632 236 634 270 638 304M694 208C698 238 700 272 704 304" />
            </g>
          </g>
        </g>
        {bushes.map((b, i) => (
          <path key={i} d={`M${b.x - b.r * 1.5} 294 a${b.r * 0.7} ${b.r * 0.7} 0 0 1 ${b.r * 0.9} ${-b.r * 0.8} a${b.r} ${b.r} 0 0 1 ${b.r * 1.5} ${-b.r * 0.1} a${b.r * 0.75} ${b.r * 0.75} 0 0 1 ${b.r * 0.8} ${b.r * 0.9}Z`} fill="#33285F" />
        ))}
      </svg>
      {/* the rock answers a knock (an unseen button over it, so the far drawing stays one picture) */}
      {!still && (
        <div
          data-poke="uluru"
          onClick={(e) => {
            e.stopPropagation()
            nsfx.tok()
          }}
          style={{ position: 'absolute', left: 'calc(50% - 9cqh)', bottom: HORIZON, width: '43cqh', height: '10cqh', pointerEvents: 'auto', cursor: 'pointer' }}
        />
      )}
    </>
  )
}

/** The plain from the horizon down: dark swells with moonlit tops. One stretched drawing of fills only. */
function Earth() {
  return (
    <svg viewBox="0 0 240 100" preserveAspectRatio="none" aria-hidden style={{ ...layer, bottom: 0, height: HORIZON }}>
      <path d="M0 22 C40 12 80 26 130 18 C170 12 210 22 240 16 V100 H0Z" fill="#33285F" />
      <path d="M0 22 C40 12 80 26 130 18 C170 12 210 22 240 16 V20 C210 26 170 16 130 22 C80 30 40 16 0 26Z" fill="#54459A" opacity="0.7" />
      <path d="M0 58 C50 44 100 62 150 52 C190 44 220 54 240 50 V100 H0Z" fill={GROUND} />
      <path d="M0 58 C50 44 100 62 150 52 C190 44 220 54 240 50 V54 C220 58 190 48 150 56 C100 66 50 48 0 62Z" fill="#473A86" opacity="0.7" />
    </svg>
  )
}

/** A ghost gum by moonlight: a pale trunk that forks, dark crowns with light on their right shoulders. */
function GumTree() {
  return (
    <svg viewBox="0 0 220 270" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <path d="M100 266 C104 226 102 196 94 166 C88 144 70 126 50 114 L58 102 C78 112 96 128 106 150 C108 124 114 98 130 76 L143 83 C128 108 122 134 122 160 C130 144 146 132 166 124 L172 137 C150 147 132 166 126 192 C122 218 122 242 126 266Z" fill="#B8AEE2" />
      <path d="M100 266 C104 226 102 196 94 166 C88 144 70 126 50 114 L54 108 C76 122 94 142 100 168 C108 200 110 232 110 266Z M108 150 C110 124 116 100 130 76 L135 79 C122 102 116 128 116 156Z" fill="#8478BE" opacity="0.85" />
      <g fill="#2E2560">
        <circle cx="38" cy="100" r="30" />
        <circle cx="104" cy="62" r="34" />
        <circle cx="170" cy="118" r="26" />
      </g>
      <g fill="#3C3178">
        <circle cx="50" cy="90" r="30" />
        <circle cx="80" cy="66" r="26" />
        <circle cx="128" cy="50" r="36" />
        <circle cx="160" cy="74" r="27" />
        <circle cx="182" cy="108" r="24" />
      </g>
      <g fill="#5B4DA3">
        <circle cx="142" cy="36" r="17" />
        <circle cx="172" cy="62" r="11" />
        <circle cx="192" cy="100" r="10" />
        <circle cx="66" cy="76" r="11" />
      </g>
    </svg>
  )
}

const BLADES = Array.from({ length: 13 }, (_, i) => {
  const a = -70 + i * 11.6 + (rnd(i, 1.9) - 0.5) * 6
  const len = 30 + rnd(i, 2.7) * 22
  const x = 50 + Math.sin((a * Math.PI) / 180) * len
  const y = 58 - Math.cos((a * Math.PI) / 180) * len
  return { d: `M${44 + i} 60 L${x.toFixed(1)} ${y.toFixed(1)} L${50 + i * 0.6} 60Z`, lit: a > 10 }
})
function Spinifex() {
  return (
    <svg viewBox="0 0 100 64" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      {BLADES.map((b, i) => (
        <path key={i} d={b.d} fill={b.lit ? '#6A5BB0' : '#41357E'} />
      ))}
      <path d="M22 60 C22 46 34 40 50 40 C66 40 78 46 78 60Z" fill="#41357E" />
      <path d="M50 40 C66 40 78 46 78 60 H66 C68 52 62 44 50 40Z" fill="#5B4DA3" opacity="0.8" />
    </svg>
  )
}

function Bush() {
  return (
    <svg viewBox="0 0 120 64" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <path d="M6 62 C2 44 16 34 30 38 C34 20 62 14 76 30 C92 22 114 36 112 62Z" fill="#221A45" />
      <path d="M76 30 C92 22 114 36 112 62 H100 C104 46 94 34 76 30Z M30 38 C34 20 62 14 76 30 C62 24 44 28 30 38Z" fill="#3A2F74" opacity="0.8" />
    </svg>
  )
}

type Kind = 'gum' | 'spinifex' | 'bush'
/** What stands on the plain: [kind, left (cqw), how far below the horizon its foot is (cqh), height (cqmin)]. The
 *  bottom right corner is Kooky's, and the middle of the sky is the Southern Cross's. */
const PROPS: [Kind, number, number, number][] = [
  ['gum', 3, 3, 30],
  ['spinifex', 24, 3, 6],
  ['bush', 40, 6, 8],
  ['spinifex', 58, 4, 5.5],
  ['spinifex', 30, 11, 9],
  ['bush', 6, 12.5, 11],
  ['spinifex', 60, 10.5, 8],
]
const ART: Record<Kind, ReactNode> = { gum: <GumTree />, spinifex: <Spinifex />, bush: <Bush /> }

/** The outback at night. `still` (the story beat): nothing answers a tap. */
export function NightScene({ still = false }: { still?: boolean }) {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'size', background: GROUND, pointerEvents: still ? 'none' : undefined }}>
      <Sky />
      <Moon still={still} />
      <ShootingStar still={still} />
      <Far still={still} />
      <Earth />
      {PROPS.map(([kind, left, below, size], i) => (
        <Poke key={i} name={kind} still={still} sound={nsfx.rustle} move={kind === 'gum' ? SWAY : WOBBLE} style={{ left: `${left}cqw`, bottom: `calc(${HORIZON} - ${below}cqh)`, height: `${size}cqmin`, transformOrigin: '50% 100%' }}>
          {ART[kind]}
        </Poke>
      ))}
    </div>
  )
}

/** One of the stars she lights, or the one she drags: a fat rounded star in Australia's ink line. Unlit it is pale
 *  with a faint halo; lit it turns gold and its halo comes up (a second drawing fading in, never a CSS filter). */
export function Star({ points, on, style }: { points: number; on: boolean; style?: CSSProperties }) {
  const id = useId().replace(/:/g, '')
  const shape = starPoints(0, 0, 66, points, points === 5 ? 0.52 : 0.6)
  return (
    <svg viewBox="-110 -110 220 220" aria-hidden style={{ display: 'block', width: '100%', height: '100%', overflow: 'visible', ...style }}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0.3" stopColor="#FFE17A" stopOpacity="0.75" />
          <stop offset="1" stopColor="#FFE17A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r="108" fill={`url(#${id})`} style={{ opacity: on ? 1 : 0.35, transition: 'opacity 0.4s', willChange: 'opacity' }} />
      <polygon points={shape} fill={INK} stroke={INK} strokeWidth="30" strokeLinejoin="round" />
      <polygon points={shape} fill="#FFF6D2" stroke="#FFF6D2" strokeWidth="17" strokeLinejoin="round" />
      <g style={{ opacity: on ? 1 : 0, transition: 'opacity 0.4s' }}>
        <polygon points={shape} fill="#FFD23F" stroke="#FFD23F" strokeWidth="17" strokeLinejoin="round" />
        <polygon points={starPoints(0, 6, 50, points, points === 5 ? 0.52 : 0.6)} fill="#FFB52E" opacity="0.55" />
        <polygon points={starPoints(0, -4, 46, points, points === 5 ? 0.52 : 0.6)} fill="#FFD23F" />
      </g>
      <ellipse cx="-22" cy="-30" rx="13" ry="7" transform="rotate(-35 -22 -30)" fill="#fff" opacity="0.85" />
    </svg>
  )
}

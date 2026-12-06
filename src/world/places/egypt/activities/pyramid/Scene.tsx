// Giza on a building day, drawn by hand in the Nile's look (no generated pictures): the river level's sky, sun, clouds
// and palms; two finished pyramids far off (hers is the third); the green Nile valley on the horizon; the builders'
// striped tent with its water jars; and the sand the stones are hauled over. One camera: straight-on, eye level, all of
// it standing on the ground line. Scenery has flat tones and no outlines (the stones and the sled she plays with have
// the ink line). The sun, clouds, palms, tent and jars react to a tap.
import { motion, useAnimationControls } from 'motion/react'
import type { CSSProperties } from 'react'
import { useLandscape } from '../../../../../sdk'
import { Cloud, Palm, Sun } from '../nile/Scenery'
import { nsfx } from '../nile/sfx'
import { psfx } from './sfx'

/** The near sand, where Jamal walks and the pyramid stands. */
export const SAND = '#F6D7A0'
const U = (n: number) => `calc(var(--u) * ${n})`

const layer: CSSProperties = { position: 'absolute', left: 0, width: '100%', display: 'block', overflow: 'visible', pointerEvents: 'none' }
const CLOUDS = [
  { left: '6cqw', top: '16cqh', size: 21, drift: 5, secs: 40 },
  { left: '40cqw', top: '27cqh', size: 14, drift: -4, secs: 48 },
  { left: '66cqw', top: '41cqh', size: 11, drift: 3, secs: 34 },
]
const BIRDS = [
  { top: '22cqh', size: 3.4, secs: 46, delay: 0 },
  { top: '25cqh', size: 2.6, secs: 46, delay: 1.2 },
]

/** A far palm on the green valley, pale with distance. */
function farPalm(x: number, y: number, s: number, key: number) {
  return (
    <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-1.2 0 C-0.6 -8 0.4 -15 2 -22 L4 -21.6 C2.6 -15 1.6 -8 1.2 0Z" fill="#C9B99A" />
      <path
        d="M3 -22 C-2 -28 -9 -27 -12 -22 C-7 -23.6 -2 -23.2 3 -22Z M3 -22 C8 -28.6 15 -27 18 -22 C13 -23.8 8 -23.4 3 -22Z M3 -22 C1 -29 4 -32 6.6 -33 C5.6 -29 5 -25.6 3 -22Z M3 -22 C-3 -21 -6.6 -17.4 -7.4 -14 C-3 -17 0.4 -19.4 3 -22Z M3 -22 C9 -21 12.4 -17.6 13 -14.4 C9 -17 5.6 -19.4 3 -22Z"
        fill="#A9D8AE"
      />
    </g>
  )
}

/** Far away: pale dunes, the two finished pyramids, and the green valley along the Nile with its palms. The drawing keeps
 *  its shape on every screen and stands on the horizon; its dunes and the valley run on past both edges. */
function Far({ horizon, portrait }: { horizon: string; portrait: boolean }) {
  // On a tall screen the drawing is zoomed in (its middle fills the width), so the pyramids keep their size.
  const wide = portrait ? { left: '-45%', width: '190%' } : {}
  return (
    <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax meet" style={{ ...layer, ...wide, bottom: `calc(${horizon} - 1px)`, height: '26cqh' }}>
      <path d="M-1400 300 L-1400 266 C-1000 244 -700 256 -420 262 C-180 268 40 246 260 252 C470 258 560 270 720 266 C900 262 1200 248 1500 258 C1900 270 2300 252 2600 262 L2600 300Z" fill="#FBEBC8" />
      {/* Khafre's pyramid (it still has its smooth white tip), then the Great Pyramid in front of it. A lit face (light from
          the top left) and a shaded face each. */}
      <g>
        <path d="M640 108 L812 288 L468 288Z" fill="#FAE4BA" />
        <path d="M640 108 L812 288 L688 288Z" fill="#F0D0A2" />
        <path d="M640 108 L668 137 L611 137Z" fill="#FFF3DC" />
        <path d="M640 108 L668 137 L648 137Z" fill="#F1DDBA" />
        <path d="M400 84 L600 290 L200 290Z" fill="#F9DFAE" />
        <path d="M400 84 L600 290 L452 290Z" fill="#EDC992" />
        {/* a few rows of stones, just a hint */}
        <path d="M352 134 H428 M302 186 H436 M252 238 H446" stroke="#F3D7A6" strokeWidth="3" strokeLinecap="round" />
        <path d="M470 160 L496 186 M520 212 L548 238" stroke="#E3BC84" strokeWidth="3" strokeLinecap="round" />
      </g>
      {/* The green valley on the right: fields and a row of palms, pale with haze. */}
      <path d="M760 284 C850 272 950 276 1040 274 C1140 272 1220 280 1320 276 C1700 270 2200 282 2600 276 L2600 300 L760 300Z" fill="#D5EEC4" />
      <path d="M800 290 C900 284 1000 288 1100 286 C1300 282 1900 290 2600 286 L2600 300 L800 300Z" fill="#C4E6B4" />
      {[
        [836, 282, 1],
        [868, 280, 1.25],
        [952, 279, 0.9],
        [1006, 278, 1.15],
        [1090, 277, 0.95],
        [1168, 279, 1.2],
        [1240, 280, 1],
        [1330, 277, 1.1],
        [1460, 279, 0.9],
      ].map(([x, y, s], i) => farPalm(x, y, s, i))}
      <path d="M-1400 300 L-1400 286 C-900 274 -500 288 -100 282 C200 278 420 290 640 288 C760 287 820 292 880 293 C1100 296 1600 288 2600 292 L2600 300Z" fill="#F8E2B4" />
    </svg>
  )
}

/** The builders' tent: a striped awning on two poles, a rug, and two water jars. Tap the awning and it flaps; tap the
 *  jars and they wobble. */
function Tent({ still }: { still: boolean }) {
  const flap = useAnimationControls()
  const jars = useAnimationControls()
  // The awning's stripes fan out from its ridge, pink and cream.
  const stripes = Array.from({ length: 8 }, (_, i) => {
    const a = 14 + i * 22
    const b = a + 22
    return <path key={i} d={`M100 18 L${a} 52 L${b} 52Z`} fill={i % 2 ? '#FFF7F0' : '#FF8FB8'} />
  })
  // Buttons only when she can play: the story picture is itself one big button.
  const tappable = (label: string, fn: () => void) =>
    still ? {} : { role: 'button', 'aria-label': label, onPointerDown: (e: React.PointerEvent) => (e.stopPropagation(), fn()), style: { cursor: 'pointer', pointerEvents: 'auto' as const } }
  const awning = tappable('Tent', () => {
    psfx.flap()
    void flap.start({ scaleY: [1, 0.74, 1.12, 0.93, 1.03, 1], rotate: [0, -3.5, 2.5, -1, 0], transition: { duration: 0.8 } })
  })
  const jarTap = tappable('Water jars', () => {
    psfx.jar()
    void jars.start({ rotate: [0, -14, 12, -7, 3, 0], y: [0, -10, 0, -3, 0, 0], transition: { duration: 0.8 } })
  })
  // The whole tent flaps its awning on a tap; the jars in front are their own, bigger target.
  return (
    <div {...awning} style={{ position: 'relative', width: U(24), height: U(14.4), touchAction: 'none', ...awning.style }}>
      <svg viewBox="0 0 200 120" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
        <ellipse cx="100" cy="117" rx="96" ry="5" fill="#4B3A8C" opacity="0.12" />
        {/* shade under the awning, the back cloth, the rug */}
        <path d="M22 56 H178 V116 H22Z" fill="#EBC88E" />
        <path d="M30 56 H170 V100 H30Z" fill="#FFE2D4" />
        <path d="M112 56 H170 V100 H112Z" fill="#F7CDBB" />
        <path d="M36 104 H164 L170 114 H30Z" fill="#B9A6F5" />
        <path d="M44 109 l6 -3 l6 3 l-6 3Z M70 109 l6 -3 l6 3 l-6 3Z M96 109 l6 -3 l6 3 l-6 3Z M122 109 l6 -3 l6 3 l-6 3Z M148 109 l6 -3 l6 3 l-6 3Z" fill="#FFF7F0" />
        {/* the poles */}
        <path d="M18 50 H25 V116 H18Z M175 50 H182 V116 H175Z" fill="#A46E4B" />
        <path d="M18 50 H21 V116 H18Z M175 50 H178 V116 H175Z" fill="#C99266" />
        {/* guy ropes */}
        <path d="M18 54 L2 116 M182 54 L198 116" stroke="#C99266" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      {/* the awning, which flaps on a tap */}
      <motion.div animate={flap} style={{ position: 'absolute', left: '-4%', right: '-4%', top: '-4%', height: '56%', originY: 0 }}>
        <svg viewBox="0 0 216 68" style={{ display: 'block', width: '100%', height: '100%', overflow: 'visible' }}>
          <g transform="translate(8 2)">
            {stripes}
            <path d="M100 18 L190 52 L120 52Z" fill="#E7699C" opacity="0.28" />
            {/* the scalloped edge */}
            {Array.from({ length: 9 }, (_, i) => (
              <path key={i} d={`M${12 + i * 20} 51 h20 a10 9 0 0 1 -20 0Z`} fill={i % 2 ? '#FF8FB8' : '#FFF7F0'} />
            ))}
            <path d="M100 13 a5 5 0 1 1 0.1 0Z" fill="#FFC83D" />
          </g>
        </svg>
      </motion.div>
      {/* two water jars on the sand in front */}
      <motion.div animate={jars} {...jarTap} style={{ position: 'absolute', left: '60%', bottom: '-6%', width: '38%', height: '58%', touchAction: 'none', originY: 1, ...jarTap.style }}>
        {/* a finger-sized pad around the little jars */}
        <div style={{ position: 'absolute', left: '50%', top: '50%', width: 'max(100%, calc(var(--target, 88px) * 1.05))', height: 'max(100%, calc(var(--target, 88px) * 1.05))', translate: '-50% -50%' }} />
        <svg viewBox="0 0 80 70" style={{ display: 'block', width: '100%', height: '100%', overflow: 'visible' }}>
          <ellipse cx="40" cy="67" rx="34" ry="3.5" fill="#4B3A8C" opacity="0.14" />
          {/* the big jar */}
          <path d="M18 12 h16 v5 C46 24 48 44 40 58 Q38 66 30 67 H22 Q14 66 12 58 C4 44 6 24 18 17Z" fill="#E9785A" />
          <path d="M30 17 C44 26 44 46 38 58 Q36 66 30 67 H26 C34 56 36 34 30 17Z" fill="#C65A45" />
          <path d="M15 28 C12 36 12 44 14 50" stroke="#F6A283" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M16 10 h20 v4 H16Z" fill="#C65A45" />
          <path d="M12 34 H40" stroke="#FFC83D" strokeWidth="2.5" strokeLinecap="round" />
          {/* the little jar */}
          <path d="M56 36 h11 v4 C76 45 76 58 70 64 Q68 67 62 67 Q55 67 53 64 C47 58 47 45 56 40Z" fill="#F6A283" />
          <path d="M64 40 C72 46 72 58 68 64 Q66 67 62 67 C67 58 68 48 64 40Z" fill="#E9785A" />
          <path d="M54 33 h15 v3.5 H54Z" fill="#E9785A" />
        </svg>
      </motion.div>
    </div>
  )
}

/** A little bird gliding across the sky, flapping now and then. */
function Bird({ size }: { size: number }) {
  return (
    <motion.svg
      viewBox="0 0 24 12"
      animate={{ scaleY: [1, 0.35, 1, 1, 1] }}
      transition={{ duration: 1.6, repeat: Infinity, times: [0, 0.12, 0.24, 0.6, 1] }}
      style={{ display: 'block', width: U(size), height: U(size / 2), overflow: 'visible', willChange: 'transform' }}
    >
      <path d="M1.5 7 Q6.5 0.5 12 6.4 Q17.5 0.5 22.5 7" stroke="#8E7FB8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </motion.svg>
  )
}

/** Fills its parent. `still` makes nothing tappable (the story picture, where a tap anywhere skips). */
export function PyramidScene({ still = false }: { still?: boolean }) {
  const portrait = !useLandscape()
  // The horizon sits a little higher on a tall screen, where the pyramid stands in the middle of the play area.
  const HORIZON = portrait ? '40cqh' : '36cqh'
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'size', background: SAND, ['--u' as string]: '1cqmin', pointerEvents: still ? 'none' : undefined }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: HORIZON, background: 'linear-gradient(#8FCDF7 0%, #BDE3FB 52%, #FFE9DC 90%, #FFEFD9 100%)' }} />
      {!still && (
        <div style={{ position: 'absolute', right: `calc(4cqw + ${U(20)})`, top: 'calc(var(--top-clear, 96px) + 7cqh)' }}>
          <Sun onTap={() => nsfx.twinkle()} />
        </div>
      )}
      {still && <StillSun />}
      {CLOUDS.map((c, i) => (
        <motion.div key={i} animate={{ x: [`${-c.drift}cqw`, `${c.drift}cqw`] }} transition={{ duration: c.secs, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }} style={{ position: 'absolute', left: c.left, top: c.top, willChange: 'transform', pointerEvents: still ? 'none' : undefined }}>
          {still ? <StillCloud size={c.size} /> : <Cloud size={c.size} onTap={() => nsfx.puff()} />}
        </motion.div>
      ))}
      {BIRDS.map((b, i) => (
        <motion.div
          key={i}
          initial={{ x: '-8cqw' }}
          animate={{ x: '108cqw', y: [0, -10, 4, 0] }}
          transition={{ x: { duration: b.secs, repeat: Infinity, ease: 'linear', delay: b.delay }, y: { duration: 9, repeat: Infinity, ease: 'easeInOut' } }}
          style={{ position: 'absolute', left: 0, top: b.top, willChange: 'transform' }}
        >
          <Bird size={b.size} />
        </motion.div>
      ))}

      <Far horizon={HORIZON} portrait={portrait} />

      {/* The middle distance: two rolls of sand. */}
      <svg viewBox="0 0 240 40" preserveAspectRatio="none" style={{ ...layer, bottom: `calc(${HORIZON} - 12cqh)`, height: '13cqh' }}>
        <path d="M0 8 C30 3 60 2 92 6 C120 10 140 10 160 7 C186 3 214 3 240 7 L240 40 L0 40Z" fill="#F5DBA8" />
        <path d="M92 6 C120 10 140 10 160 7 C140 13 112 14 92 6Z" fill="#EAC98C" />
        <path d="M0 22 C40 15 80 18 120 21 C160 24 200 16 240 20 L240 40 L0 40Z" fill="#F3D49C" />
      </svg>
      {/* The camp at the left edge, its palms, and one more palm at the right edge (whole palms on a tall screen, not slivers). */}
      {!still && (
        <div style={{ position: 'absolute', left: portrait ? '9cqw' : '2.5cqw', bottom: `calc(${HORIZON} - 4cqh)` }}>
          <Palm height={25} onTap={() => nsfx.rustle()} />
        </div>
      )}
      {/* On a tall screen the pyramid covers the whole horizon, so the camp stays away (a sliver would peek out). */}
      {!portrait && (
        <div style={{ position: 'absolute', left: '3cqw', bottom: `calc(${HORIZON} - 6.5cqh)` }}>
          <Tent still={still} />
        </div>
      )}
      {!still && (
        <>
          {!portrait && (
            <div style={{ position: 'absolute', left: `calc(3cqw + ${U(26)})`, bottom: `calc(${HORIZON} - 5cqh)` }}>
              <Palm height={17} onTap={() => nsfx.rustle()} />
            </div>
          )}
          <div style={{ position: 'absolute', right: portrait ? '9cqw' : '2cqw', bottom: `calc(${HORIZON} - 5cqh)` }}>
            <Palm height={23} onTap={() => nsfx.rustle()} />
          </div>
        </>
      )}

      {/* Near: the sand the stones are hauled over. Its top is a soft dune; below that it is one flat tone with a few
          wind ripples. */}
      <svg viewBox="0 0 240 40" preserveAspectRatio="none" style={{ ...layer, bottom: `calc(${HORIZON} - 22cqh)`, height: '13cqh' }}>
        <path d="M0 13 C40 5 84 4 124 9 C164 14 204 8 240 5 L240 40 L0 40Z" fill={SAND} />
        <path d="M124 9 C164 14 204 8 240 5 L240 12 C204 15 164 20 124 9Z" fill="#EFCB8E" opacity="0.7" />
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `calc(${HORIZON} - 21cqh)`, background: SAND }} />
      <svg viewBox="0 0 400 100" preserveAspectRatio="none" style={{ ...layer, bottom: 0, height: `calc(${HORIZON} - 12cqh)` }}>
        {[
          'M20 30 q30 -6 60 0',
          'M150 18 q24 -5 48 0',
          'M300 34 q34 -7 68 0',
          'M60 70 q36 -7 72 0',
          'M230 62 q28 -6 56 0',
          'M330 86 q26 -5 52 0',
        ].map((d) => (
          <path key={d} d={d} stroke="#ECC88C" strokeWidth="3" strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
    </div>
  )
}

/** The sun and a cloud for the story picture: the same drawings, not buttons (the story is one big skip button). */
function StillSun() {
  return (
    <svg viewBox="0 0 100 100" style={{ position: 'absolute', right: `calc(4cqw + ${U(20)})`, top: 'calc(var(--top-clear, 96px) + 7cqh)', width: U(20), height: U(20), overflow: 'visible' }}>
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d="M50 13 L46.5 22 L53.5 22Z" fill="#FFD766" transform={`rotate(${i * 36} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="24" fill="#FFE189" />
      <path d="M33 44 A24 24 0 0 1 58 27.4" stroke="#FFF6CC" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M39 49 q4 -4.5 8 0 M54 49 q4 -4.5 8 0 M44 57 q6.5 6 13 0" stroke="#B5762F" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <ellipse cx="36.5" cy="56" rx="4" ry="2.6" fill="#FF9DB0" opacity="0.75" />
      <ellipse cx="64.5" cy="56" rx="4" ry="2.6" fill="#FF9DB0" opacity="0.75" />
    </svg>
  )
}

function StillCloud({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 120 60" style={{ display: 'block', width: U(size), height: U(size * 0.5), overflow: 'visible' }}>
      <path d="M18 52 C4 52 2 36 16 33 C14 20 32 12 42 22 C48 6 76 6 80 24 C92 16 108 26 102 38 C116 40 114 52 102 52Z" fill="#fff" opacity="0.95" />
      <path d="M18 52 C8 52 4 44 9 38 C22 46 84 48 110 42 C112 47 109 52 102 52Z" fill="#E4DDF6" opacity="0.8" />
    </svg>
  )
}

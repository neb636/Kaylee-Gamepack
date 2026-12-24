// The things in the tunnels, drawn by hand in Egypt's ink-line look (like the pot; the bat and the scarabs are
// flat, with no outline): the treasure door with its scarab locks, the sleepy bat, the pile of old pots at a dead end, a torch flame, the sparkles that show through the
// dark and the finger that shows her how to drag. Each sits in its own small <svg>, so it moves as one piece.
import { motion } from 'motion/react'
import { useId, type CSSProperties } from 'react'
import { INK } from '../../../../kit/ink'
import { Pot } from '../../Pot'

const fill: CSSProperties = { display: 'block', width: '100%', height: '100%', overflow: 'visible' }
const ink = (w = 3) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const })

/** A tiny scarab shape (top view), for the locks on the door. 0,0 is its middle; about 12 across. */
function LockScarab({ on }: { on: boolean }) {
  return on ? (
    <g>
      <ellipse cy="-5" rx="3.6" ry="2.6" fill="#FFC83D" />
      <ellipse cy="1.6" rx="5" ry="5.6" fill="#3FC1CF" />
      <path d="M0 -4 A5 5.6 0 0 1 0 7.2 Z" fill="#1F9CB3" />
      <ellipse cx="-2" cy="0" rx="1" ry="1.8" fill="#8FE3EA" />
    </g>
  ) : (
    <g fill="#D9BC92">
      <ellipse cy="-5" rx="3.6" ry="2.6" />
      <ellipse cy="1.6" rx="5" ry="5.6" />
    </g>
  )
}

/** The door at the end of the tunnels: shut, with a lock for each scarab, until she has found them all. Then its two
 *  doors swing back and the treasure room glows gold inside. 100 x 120. */
export function Door({ locks, got, open }: { locks: number; got: number; open: boolean }) {
  const id = useId().replace(/:/g, '')
  const leaf = { duration: 0.7, ease: 'easeOut' } as const
  return (
    <svg viewBox="0 0 100 120" style={fill}>
      <defs>
        <linearGradient id={`${id}-in`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF6CC" />
          <stop offset="1" stopColor="#FFC83D" />
        </linearGradient>
      </defs>
      {/* the stone frame, wider at the foot like every Egyptian doorway */}
      <path d="M8 118 L16 18 L84 18 L92 118 Z" fill="#E3BB7A" {...ink()} />
      <path d="M16 18 L84 18 L83 30 L17 30 Z" fill="#D4A167" />
      {/* inside: dark while shut, golden light once open */}
      <path d="M26 118 L31 34 L69 34 L74 118 Z" fill={open ? `url(#${id}-in)` : '#4B3A6E'} {...ink(2.4)} />
      {open && (
        <g>
          <path d="M34 118 C36 104 46 98 50 98 C56 98 64 104 66 118 Z" fill="#EBA123" />
          <circle cx="44" cy="106" r="3" fill="#FFE189" />
          <circle cx="56" cy="110" r="3" fill="#FFE189" />
          <path d="M50 52 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2Z" fill="#fff" />
          <path d="M40 70 l1.2 3.6 3.6 1.2 -3.6 1.2 -1.2 3.6 -1.2 -3.6 -3.6 -1.2 3.6 -1.2Z" fill="#fff" opacity="0.8" />
        </g>
      )}
      {/* the two doors: wood with gold studs; they swing back against the frame */}
      <motion.g initial={false} animate={{ scaleX: open ? 0.12 : 1 }} transition={leaf} style={{ originX: '26px', originY: '76px', transformBox: 'view-box' }}>
        <path d="M26 118 L31 34 L50 34 L50 118 Z" fill="#3FC1CF" {...ink(2.4)} />
        <path d="M34 44 H46 M33 64 H46 M32 84 H46 M31 104 H46" stroke="#8FE3EA" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="45" cy="76" r="3.2" fill="#FFC83D" {...ink(1.6)} />
      </motion.g>
      <motion.g initial={false} animate={{ scaleX: open ? 0.12 : 1 }} transition={leaf} style={{ originX: '74px', originY: '76px', transformBox: 'view-box' }}>
        <path d="M50 118 L50 34 L69 34 L74 118 Z" fill="#1F9CB3" {...ink(2.4)} />
        <path d="M54 44 H66 M54 64 H67 M54 84 H68 M54 104 H69" stroke="#3FC1CF" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="55" cy="76" r="3.2" fill="#FFC83D" {...ink(1.6)} />
      </motion.g>
      {/* the lintel: a painted band, and one lock for each scarab (filled as she finds them) */}
      <rect x="4" y="2" width="92" height="20" rx="4" fill="#F5DBA8" {...ink()} />
      <rect x="6" y="15" width="88" height="5" fill="#3FC1CF" />
      <g fill="#FFC83D">
        {(locks > 1 ? [12, 88] : [14, 26, 74, 86]).map((x) => (
          <circle key={x} cx={x} cy="9" r="2.2" />
        ))}
      </g>
      {Array.from({ length: locks }, (_, i) => (
        <g key={i} transform={`translate(${50 + (i - (locks - 1) / 2) * 24} 11) scale(1.35)`}>
          <circle r="8" fill={i < got ? '#FFF6CC' : '#F3E2C4'} {...ink(1.4)} />
          <LockScarab on={i < got} />
        </g>
      ))}
    </svg>
  )
}

/** A little bat asleep upside down under a wooden beam, in flat tones with no outline. Each time `poke` goes up she
 *  swings, flaps and peeks with one eye, then dozes off again. 100 x 130 (the beam is the top 18). `across`: the beam
 *  spans a tunnel seen from above, its ends set into the rock on both sides. */
export function Bat({ poke, across = false }: { poke: number; across?: boolean }) {
  const body = '#8B78E6'
  const shade = '#7461D2'
  const light = '#B3A5F2'
  const wing = '#6A57C7'
  const wingShade = '#5746AE'
  const flap = {
    animate: poke ? { scaleX: [1, 1.7, 1.2, 1.6, 1] } : undefined,
    transition: { duration: 1, delay: 0.1 },
    style: { originX: '50px', originY: '56px', transformBox: 'view-box' },
  } as const
  const beam = across ? { x: -12, w: 124 } : { x: 0, w: 100 }
  return (
    <svg viewBox="0 0 100 130" style={fill}>
      {across && <path d="M-16 2 H4 V18 H-16 Z M96 2 H116 V18 H96 Z" fill="#7A4E3A" opacity="0.55" />}
      <rect x={beam.x} y="3" width={beam.w} height="14" rx="4" fill="#7F5138" />
      <rect x={beam.x} y="3" width={beam.w} height="10.5" rx="4" fill="#A46E4B" />
      <path d={across ? 'M-6 6.5 H70 M80 6.5 H90' : 'M6 6.5 H66 M76 6.5 H86'} stroke="#C99266" strokeWidth="2.4" strokeLinecap="round" />
      <motion.g key={poke} animate={poke ? { rotate: [0, 16, -12, 8, -4, 0] } : undefined} transition={{ duration: 1.4, ease: 'easeInOut' }} style={{ originX: '50px', originY: '16px', transformBox: 'view-box' }}>
        {/* wings, wrapped round her like a blanket; they open for a flap when she wakes */}
        <motion.g {...flap}>
          <path d="M50 24 C31 21 19 39 21 59 C22 68 25 74 30 78 C33 76 36 77 38 82 C42 81 46 83 50 87 Z" fill={wing} />
          <path d="M43 30 C32 38 28 58 30 78 M44 36 C37 50 36 68 38 82" stroke={wingShade} strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M36 29 C29 34 25.5 43 25 53" stroke={body} strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </motion.g>
        <motion.g {...flap}>
          <path d="M50 24 C69 21 81 39 79 59 C78 68 75 74 70 78 C67 76 64 77 62 82 C58 81 54 83 50 87 Z" fill={wingShade} />
          <path d="M57 30 C68 38 72 58 70 78 M56 36 C63 50 64 68 62 82" stroke="#483896" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </motion.g>
        {/* feet holding on: her toes curl over the beam */}
        <path d="M43 14 V34 M57 14 V34" stroke={shade} strokeWidth="5" strokeLinecap="round" />
        <path d="M39.5 9.5 V14 M43 8.5 V14 M46.5 9.5 V14 M53.5 9.5 V14 M57 8.5 V14 M60.5 9.5 V14" stroke={body} strokeWidth="3.4" strokeLinecap="round" />
        <ellipse cx="50" cy="55" rx="18" ry="27" fill={body} />
        <path d="M57 30.2 C64.5 34.5 68 44 68 55 C68 70 60 82 50 82 C42 82 35.5 75 33 65 C46 72 60 60 57 30.2 Z" fill={shade} />
        <path d="M40 40 C37.5 46 37 52 38 58" stroke={light} strokeWidth="3.4" strokeLinecap="round" fill="none" />
        {/* her head, upside down: ears point down, a pink bow on one */}
        <path d="M33 93 C28 104 26 115 28.5 122 C29 124 31 124 32.5 122.5 C39 117 45 111 49 104 Z" fill={body} />
        <path d="M67 93 C72 104 74 115 71.5 122 C71 124 69 124 67.5 122.5 C61 117 55 111 51 104 Z" fill={shade} />
        <path d="M35.5 103 C33 109 32 114 32.2 117.5 C36.5 114 40 110 42.5 106.5 Z" fill="#FFC4DA" />
        <path d="M64.5 103 C67 109 68 114 67.8 117.5 C63.5 114 60 110 57.5 106.5 Z" fill="#FF9DBF" />
        <circle cx="50" cy="90" r="20" fill={body} />
        <path d="M61 73.3 A20 20 0 1 1 33.5 101.3 C52 106 66 94 61 73.3 Z" fill={shade} />
        <path d="M34 85 C35.5 80 39 76.5 43.5 75" stroke={light} strokeWidth="3.4" strokeLinecap="round" fill="none" />
        <ellipse cx="37" cy="86.5" rx="4.6" ry="3" fill="#FF9DB0" opacity="0.8" />
        <ellipse cx="63" cy="86.5" rx="4.6" ry="3" fill="#FF9DB0" opacity="0.8" />
        {/* the bow */}
        <path d="M62 107 C57 101 53.5 101.5 53.5 105 C53.5 110 56 113 62 109 Z M64 107 C68 100 72.5 99.5 73 103 C73.6 108 71 112 64 109 Z" fill="#FF6FA8" />
        <path d="M62 109 C58 109.5 55 108.5 53.6 106.5 C54 111 57 112.5 62 109 Z M64 109 C68 108.5 71 107 73 104.5 C73 109 70 112 64 109 Z" fill="#DB4888" />
        <circle cx="63" cy="107.5" r="3" fill="#FF8FB8" />
        {/* asleep: closed eyes (upside down); for a moment one peeks open */}
        <path d="M37 94 Q42 98.5 47 94" fill="none" {...ink(2.4)} />
        <motion.path d="M53 94 Q58 98.5 63 94" fill="none" {...ink(2.4)} animate={poke ? { opacity: [1, 0, 0, 1] } : undefined} transition={{ duration: 1.3, times: [0, 0.1, 0.8, 1] }} />
        <motion.g animate={poke ? { opacity: [0, 1, 1, 0] } : { opacity: 0 }} initial={{ opacity: 0 }} transition={{ duration: 1.3, times: [0, 0.1, 0.8, 1] }}>
          <circle cx="58" cy="94.5" r="4.2" fill={INK} />
          <circle cx="56.7" cy="93" r="1.5" fill="#fff" />
        </motion.g>
        <path d="M46.5 85 Q50 81 53.5 85" fill="none" {...ink(2.2)} />
      </motion.g>
    </svg>
  )
}

/** A pile of old pots blocking a dead end. Each time `poke` goes up, the top one wobbles. Fills its box (10:9). */
export function PotPile({ poke }: { poke: number }) {
  const pot = (left: string, bottom: string, width: string, flip = false): CSSProperties => ({ position: 'absolute', left, bottom, width, height: 'auto', aspectRatio: '1', transform: flip ? 'scaleX(-1)' : undefined })
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Pot style={pot('-4%', '0%', '58%')} />
      <Pot style={pot('44%', '0%', '58%', true)} />
      <motion.div
        key={poke}
        animate={poke ? { rotate: [0, -12, 10, -7, 4, 0] } : undefined}
        transition={{ duration: 0.9 }}
        style={{ position: 'absolute', left: '20%', bottom: '46%', width: '58%', aspectRatio: '1', transformOrigin: '50% 95%' }}
      >
        <Pot />
      </motion.div>
    </div>
  )
}

/** A torch flame that flickers. 40 x 60, its base at the bottom middle. */
export function Flame({ style }: { style?: CSSProperties }) {
  return (
    <motion.svg
      viewBox="0 0 40 60"
      animate={{ scaleY: [1, 1.08, 0.95, 1.05, 1], scaleX: [1, 0.94, 1.04, 0.97, 1], rotate: [0, -3, 2, -1, 0] }}
      transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
      style={{ ...fill, transformOrigin: '50% 100%', willChange: 'transform', ...style }}
    >
      <path d="M20 2 C25 14 36 22 36 38 C36 50 28 58 20 58 C12 58 4 50 4 38 C4 26 15 18 20 2 Z" fill="#FF9C57" />
      <path d="M20 16 C24 24 30 30 30 40 C30 49 25 54 20 54 C15 54 10 49 10 40 C10 32 16 27 20 16 Z" fill="#FFC83D" />
      <path d="M20 30 C22 35 25 38 25 44 C25 49 23 52 20 52 C17 52 15 49 15 44 C15 39 18 36 20 30 Z" fill="#FFF6CC" />
    </motion.svg>
  )
}

/** A four-point sparkle (mint, or gold for the open door). Fills its box. */
export function Sparkle({ gold = false }: { gold?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" style={fill}>
      <path d="M50 0 C54 34 66 46 100 50 C66 54 54 66 50 100 C46 66 34 54 0 50 C34 46 46 34 50 0 Z" fill={gold ? '#FFD766' : '#C7F3E4'} />
      <path d="M50 22 C52 40 60 48 78 50 C60 52 52 60 50 78 C48 60 40 52 22 50 C40 48 48 40 50 22 Z" fill="#fff" />
    </svg>
  )
}

/** A hand with one finger out, to show her where to drag. 100 x 120, the fingertip at the top middle. */
export function Hand() {
  const shapes = (
    <>
      <rect x="38" y="4" width="22" height="64" rx="11" />
      <rect x="20" y="46" width="64" height="54" rx="24" />
      <ellipse cx="22" cy="70" rx="12" ry="16" transform="rotate(-24 22 70)" />
      <rect x="30" y="94" width="46" height="22" rx="6" />
    </>
  )
  return (
    <svg viewBox="0 0 100 120" style={fill}>
      <g fill={INK} stroke={INK} strokeWidth="9" strokeLinejoin="round">
        {shapes}
      </g>
      <g fill="#FFF4E3">{shapes}</g>
      <rect x="30" y="98" width="46" height="18" rx="5" fill="#FF8FB8" />
      <path d="M62 54 V64 M76 58 V66" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M43 12 C44 9 47 8 50 9" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  )
}

// The treasure room's two treasures, drawn by hand in Egypt's ink-line look: the golden box Tutu naps in (its lid opens
// in two halves) and the boy king's gold mask on a little stand.
import { motion } from 'motion/react'
import { useId, type CSSProperties } from 'react'
import { INK } from '../../../../kit/ink'
import { LotusArt } from '../../Lotus'

const ink = (w = 3.5) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const })
const GOLD = '#FFC83D'
const GOLD_SHADE = '#EBA123'
const GOLD_LIGHT = '#FFE189'
const TEAL = '#3FC1CF'
const BLUE = '#5B7FE0'
const fill: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }

/** The golden box's inside, seen over its back edge: drawn behind Tutu. Same 250 x 200 box as the front. */
export function BoxBack() {
  return (
    <svg viewBox="0 0 250 200" style={fill}>
      <path d="M22 80 H228 L232 98 H18 Z" fill="#4B3A6E" {...ink()} />
      <rect x="22" y="76" width="206" height="8" rx="3" fill={GOLD_SHADE} {...ink(2.6)} />
    </svg>
  )
}

/** The golden box's front and its lid. `open` swings the two halves of the lid up and out. 250 x 200. */
export function BoxFront({ open }: { open: boolean }) {
  const half = (side: 'left' | 'right') => (
    <motion.g
      initial={false}
      animate={{ rotate: open ? (side === 'left' ? -104 : 104) : 0 }}
      transition={open ? { type: 'spring', bounce: 0.45, duration: 0.8 } : { duration: 0 }}
      style={{ originX: side === 'left' ? '10px' : '240px', originY: '98px', transformBox: 'view-box' }}
    >
      <g transform={side === 'right' ? 'translate(250 0) scale(-1 1)' : undefined}>
        <path d="M10 98 V82 C10 74 16 70 24 70 H125 V98 Z" fill={GOLD} {...ink()} />
        <path d="M10 90 H125" stroke={TEAL} strokeWidth="7" />
        <path d="M50 78 H100" stroke={GOLD_LIGHT} strokeWidth="4" strokeLinecap="round" />
        <circle cx="36" cy="84" r="5" fill={GOLD_LIGHT} {...ink(2.4)} />
      </g>
    </motion.g>
  )
  return (
    <svg viewBox="0 0 250 200" style={fill}>
      {/* feet */}
      <path d="M28 176 H52 L50 196 H30 Z M198 176 H222 L220 196 H200 Z" fill={GOLD_SHADE} {...ink()} />
      {/* the box */}
      <rect x="14" y="94" width="222" height="88" rx="8" fill={GOLD} {...ink()} />
      <path d="M196 96 H228 C232 96 234 98 234 102 V174 C234 178 232 180 228 180 H196 Z" fill={GOLD_SHADE} />
      <rect x="16" y="100" width="218" height="11" fill={TEAL} />
      <rect x="16" y="162" width="218" height="10" fill={TEAL} />
      <g fill={GOLD_LIGHT}>
        {[30, 50, 70, 90, 110, 130, 150, 170, 190, 210].map((x) => (
          <circle key={x} cx={x} cy="105.5" r="2.6" />
        ))}
      </g>
      {/* the painted panel: two lotuses and the sun between them */}
      <rect x="30" y="118" width="190" height="38" rx="6" fill="#FFF1D6" {...ink(2.6)} />
      <g transform="translate(46 112) scale(0.46)">
        <LotusArt pad={false} />
      </g>
      <g transform="translate(158 112) scale(0.46)">
        <LotusArt pad={false} />
      </g>
      <circle cx="125" cy="137" r="12" fill={GOLD} {...ink(2.6)} />
      <path d="M103 137 H91 M147 137 H159" stroke="#FF8FB8" strokeWidth="5" strokeLinecap="round" />
      <path d="M22 116 V160" stroke={GOLD_LIGHT} strokeWidth="4" strokeLinecap="round" />
      <rect x="14" y="94" width="222" height="88" rx="8" fill="none" {...ink()} />
      {half('left')}
      {half('right')}
    </svg>
  )
}

/** Little z's floating up while she naps. Fills its box (1:1.4). */
export function Snore() {
  const z = 'M0 0 H12 L0 14 H12'
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {[0, 1, 2].map((i) => (
        <motion.svg
          key={i}
          viewBox="-4 -4 20 22"
          initial={{ opacity: 0 }}
          animate={{ y: ['0%', '-160%'], x: ['0%', `${30 + i * 10}%`], opacity: [0, 1, 0], scale: [0.6, 1.1] }}
          transition={{ duration: 2.4, delay: i * 0.8, repeat: Infinity, ease: 'easeOut' }}
          style={{ position: 'absolute', left: '10%', bottom: '0%', width: '60%', overflow: 'visible', willChange: 'transform' }}
        >
          <path d={z} fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d={z} fill="none" stroke="#7A5CD6" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      ))}
    </div>
  )
}

/** The boy king's gold mask on a little stone stand: a striped headdress, a friendly gold face, a wide collar.
 *  200 x 260; `style` sizes it. */
export function GoldMask({ style }: { style?: CSSProperties }) {
  const id = useId().replace(/:/g, '')
  const HEAD = 'M100 8 C152 8 172 40 174 84 L192 196 C176 206 152 204 140 194 L132 128 L68 128 L60 194 C48 204 24 206 8 196 L26 84 C28 40 48 8 100 8 Z'
  return (
    <svg viewBox="0 0 200 260" style={{ display: 'block', overflow: 'visible', ...style }}>
      <defs>
        <clipPath id={`${id}-head`}>
          <path d={HEAD} />
        </clipPath>
      </defs>
      {/* the stand */}
      <path d="M40 232 H160 L168 258 H32 Z" fill="#E3BB7A" {...ink()} />
      <rect x="40" y="232" width="120" height="7" fill="#D4A167" />
      {/* the headdress: gold with blue stripes */}
      <path d={HEAD} fill={GOLD} />
      <g clipPath={`url(#${id}-head)`} fill="none" stroke={BLUE} strokeWidth="9">
        {[30, 52, 74].map((r) => (
          <path key={r} d={`M${100 - r - 40} 120 C${100 - r - 30} ${40 - r * 0.3} ${100 + r + 30} ${40 - r * 0.3} ${100 + r + 40} 120`} />
        ))}
        {[140, 160, 180].map((y) => (
          <path key={y} d={`M0 ${y} H64 M136 ${y} H200`} />
        ))}
      </g>
      <path d="M140 20 C160 36 170 60 172 84 L188 192 C180 196 170 198 160 196 L150 120 C150 80 148 46 140 20 Z" fill={GOLD_SHADE} opacity="0.55" clipPath={`url(#${id}-head)`} />
      <path d={HEAD} fill="none" {...ink()} />
      {/* the wide collar */}
      <path d="M40 186 C60 214 140 214 160 186 L176 222 C140 248 60 248 24 222 Z" fill={TEAL} {...ink()} />
      <path d="M34 200 C64 228 136 228 166 200 M30 212 C62 240 138 240 170 212" fill="none" stroke={GOLD} strokeWidth="6" />
      <path d="M40 186 C60 214 140 214 160 186 L176 222 C140 248 60 248 24 222 Z" fill="none" {...ink()} />
      {/* the face */}
      <path d="M100 48 C134 48 150 72 150 108 C150 150 128 180 100 180 C72 180 50 150 50 108 C50 72 66 48 100 48 Z" fill="#FFD766" {...ink()} />
      <path d="M132 62 C146 80 148 106 144 130 C140 154 126 172 106 178 C126 158 136 134 136 110 C136 92 136 76 132 62 Z" fill={GOLD} />
      <path d="M52 68 H148 L147 82 H53 Z" fill={GOLD_SHADE} {...ink(2.6)} />
      <ellipse cx="74" cy="128" rx="10" ry="6.5" fill="#FF9DB0" opacity="0.65" />
      <ellipse cx="126" cy="128" rx="10" ry="6.5" fill="#FF9DB0" opacity="0.65" />
      {[78, 122].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="108" rx="10.5" ry="12.5" fill={INK} />
          <circle cx={x + 3.4} cy="103" r="4.2" fill="#fff" />
          <circle cx={x - 3.6} cy="113" r="1.8" fill="#fff" />
        </g>
      ))}
      <path d="M88 144 Q100 155 112 144" fill="none" {...ink(3.4)} />
      <path d="M68 62 C78 56 88 54 100 54" stroke="#FFF1B8" strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  )
}

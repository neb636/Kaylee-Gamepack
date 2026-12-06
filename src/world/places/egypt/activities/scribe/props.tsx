// What's on the scribe's table, drawn by hand: the table itself, the papyrus scroll with its rollers, the wooden
// stamps, the little wall shelves they sit on when the screen is tall, and the things she can poke for fun (the oil
// lamp, the pot of reed pens, the basket of scrolls and the water pot). Things she plays with get the puppets' ink line
// (kit/ink); the table is scenery, so it's flat tones only.
import { motion, useAnimationControls, type TargetAndTransition } from 'motion/react'
import { useId, type CSSProperties, type ReactNode } from 'react'
import { INK } from '../../../../kit/ink'
import { Glyph, type GlyphId } from './glyphs'

const WOOD = '#C99266'
const WOOD_SHADE = '#A46E4B'
const WOOD_LIGHT = '#E5B78F'
const ink = (w = 5) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const })

/** The writing table across the bottom of the screen: a lit top edge, the front with its grain, and a band of ivory and
 *  ebony inlay. Stretched to any width. Fills its parent. */
export function Table() {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', display: 'flex', flexDirection: 'column', background: `linear-gradient(${WOOD} 0%, ${WOOD} 70%, ${WOOD_SHADE} 100%)` }}>
      {/* the top, seen just from above, lit along its back edge; then its shaded front edge */}
      <div style={{ flex: '0 0 22%', background: `linear-gradient(#F2CFA8 0%, ${WOOD_LIGHT} 30%, ${WOOD_LIGHT} 100%)` }} />
      <div style={{ flex: '0 0 max(4px, 0.7cqmin)', background: WOOD_SHADE }} />
      {/* a band of inlay: ivory, lapis and gold tiles between dark wood */}
      <div style={{ flex: '0 0 max(10px, 1.6cqmin)', marginTop: 'max(6px, 1cqmin)', background: 'repeating-linear-gradient(90deg, #6B432E 0 3px, #FFF3DC 3px 22px, #6B432E 22px 25px, #7FA6F0 25px 44px, #6B432E 44px 47px, #FFF3DC 47px 66px, #6B432E 66px 69px, #FFC83D 69px 88px)', boxShadow: 'inset 0 -2px 0 rgba(75,58,140,0.25)' }} />
      {/* the grain */}
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" style={{ flex: 1, width: '100%', display: 'block' }}>
        <path d="M0 10 C20 8 40 12 60 10 S90 8 100 11 M0 24 C24 22 46 26 70 23 S92 22 100 25 M8 34 C30 32 50 35 74 33" stroke={WOOD_SHADE} strokeWidth="2" fill="none" vectorEffect="non-scaling-stroke" opacity="0.6" />
      </svg>
    </div>
  )
}

/** Something on the table she can poke: it plays `sound` and does `move`. */
/** `onPoke` runs on every poke (the drawing's own reaction: a flame flaring, pens rattling). */
export function Poke({ name, sound, move, onPoke, style, children }: { name: string; sound: () => void; move: TargetAndTransition; onPoke?: () => void; style: CSSProperties; children: ReactNode }) {
  const c = useAnimationControls()
  return (
    <motion.div
      animate={c}
      data-poke={name}
      aria-label={name}
      role="button"
      onClick={(e) => {
        e.stopPropagation()
        sound()
        onPoke?.()
        void c.start(move)
      }}
      style={{ position: 'absolute', transformOrigin: '50% 100%', pointerEvents: 'auto', cursor: 'pointer', willChange: 'transform', ...style }}
    >
      {children}
      {/* a finger-sized place to press (88px on an iPad, 64px on a phone), whatever the size of the drawing */}
      <div style={{ position: 'absolute', top: 'min(0px, (100% - var(--poke)) / 2)', bottom: 'min(0px, (100% - var(--poke)) / 2)', left: 'min(0px, (100% - var(--poke)) / 2)', right: 'min(0px, (100% - var(--poke)) / 2)', ['--poke' as string]: 'max(64px, calc(var(--target) * 0.92))' }} />
    </motion.div>
  )
}

/** A little clay oil lamp with its flame. `flare` makes the flame jump up (she poked it). */
export function Lamp({ flare }: { flare: number }) {
  return (
    <div style={{ position: 'relative', height: '100%', aspectRatio: '90 / 100' }}>
      <motion.svg
        key={flare}
        viewBox="-20 -40 40 50"
        initial={flare ? { scale: 1.7 } : false}
        animate={{ scale: [1, 1.08, 0.95, 1.04, 1], rotate: [0, -3, 2, -1, 0] }}
        transition={flare ? { duration: 0.6 } : { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden
        style={{ position: 'absolute', left: '63%', top: '-4%', width: '36%', overflow: 'visible', transformOrigin: '50% 100%', willChange: 'transform' }}
      >
        <path d="M0 8 C-12 4 -12 -14 0 -34 C12 -14 12 4 0 8Z" fill="#FFB347" {...ink(3.5)} />
        <path d="M0 4 C-6 0 -5 -10 0 -18 C5 -10 6 0 0 4Z" fill="#FFF2A8" />
      </motion.svg>
      <svg viewBox="0 0 90 100" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
        <ellipse cx="44" cy="96" rx="40" ry="4" fill="#4B3A8C" opacity="0.15" />
        {/* the lamp: a round body, a spout to the right and a little ring handle to the left */}
        <path d="M12 62 C2 62 2 76 12 76" fill="none" {...ink(9)} />
        <path d="M12 62 C2 62 2 76 12 76" fill="none" stroke={'#E9785A'} strokeWidth="4" strokeLinecap="round" />
        <path d="M10 70 C10 56 26 50 44 50 C58 50 66 54 76 50 L86 46 C88 52 84 58 78 62 C72 74 62 92 44 92 C24 92 10 84 10 70Z" fill="#E9785A" {...ink(5)} />
        <path d="M44 92 C62 92 72 74 78 62 C70 72 60 80 44 82 C30 84 18 80 12 74 C16 86 28 92 44 92Z" fill="#C65A45" />
        <path d="M22 60 C30 54 40 52 50 53" stroke="#F6A283" strokeWidth="4" strokeLinecap="round" fill="none" />
        <ellipse cx="42" cy="54" rx="9" ry="3" fill="#6B432E" />
      </svg>
    </div>
  )
}

/** A pot of reed pens. `jiggle` shakes the pens (she poked it). */
export function PenPot({ jiggle }: { jiggle: number }) {
  return (
    <svg viewBox="0 0 70 110" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="35" cy="106" rx="30" ry="4" fill="#4B3A8C" opacity="0.15" />
      <motion.g key={jiggle} initial={false} animate={jiggle ? { rotate: [0, -8, 7, -4, 2, 0] } : {}} transition={{ duration: 0.5 }} style={{ transformOrigin: '35px 60px' }}>
        {/* three reed pens: plain reed, then a pink and a lavender one */}
        <path d="M22 64 L12 10" {...ink(9)} />
        <path d="M22 64 L12 10" stroke="#E5B78F" strokeWidth="4" strokeLinecap="round" />
        <path d="M12 10 L10 2" {...ink(5)} />
        <path d="M36 64 V4" {...ink(9)} />
        <path d="M36 64 V4" stroke="#FF8FB8" strokeWidth="4" strokeLinecap="round" />
        <path d="M48 64 L60 16" {...ink(9)} />
        <path d="M48 64 L60 16" stroke="#B9A6F5" strokeWidth="4" strokeLinecap="round" />
      </motion.g>
      <path d="M12 56 H58 L54 98 C54 102 50 104 46 104 H24 C20 104 16 102 16 98Z" fill="#8FE3C8" {...ink(5)} />
      <path d="M44 56 H58 L54 98 C54 102 50 104 46 104 H40 C46 92 46 72 44 56Z" fill="#5CC6A6" />
      <path d="M16 70 H56 M17 80 H55" stroke="#FFC83D" strokeWidth="4" />
      <path d="M22 60 V92" stroke="#C7F3E4" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

/** A little pile of rolled-up papyrus scrolls lying on their sides, the top one tied with a pink ribbon. `hop` makes
 *  them jump (she poked it). No basket here: "find the basket" is a stamp. */
export function ScrollStack({ hop }: { hop: number }) {
  const roll = (x: number, y: number, w: number) => (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y="-11" width={w} height="22" rx="10" fill="#FBEBC8" {...ink(4.5)} />
      <rect x={-w / 2 + 4} y="2" width={w - 8} height="7" rx="3" fill="#EBCB92" />
      <ellipse cx={w / 2 - 2} cy="0" rx="6" ry="9.5" fill="#FFF7E6" {...ink(3.5)} />
      <path d={`M${w / 2 - 2} 0 m-2 0 a2 3 0 1 0 4 0`} stroke="#C9A06A" strokeWidth="2" fill="none" />
    </g>
  )
  return (
    <svg viewBox="0 0 110 80" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="55" cy="76" rx="50" ry="4.5" fill="#4B3A8C" opacity="0.15" />
      {roll(32, 61, 50)}
      {roll(78, 61, 50)}
      <motion.g key={hop} initial={false} animate={hop ? { y: [0, -18, 0, -6, 0], rotate: [0, -6, 4, 0] } : {}} transition={{ duration: 0.55 }} style={{ transformOrigin: '55px 40px' }}>
        {roll(55, 39, 56)}
        <path d="M50 28 V50 M60 28 V50" stroke="#FF8FB8" strokeWidth="5" />
        <path d="M55 30 C46 18 38 22 44 28 Z M55 30 C64 18 72 22 66 28 Z" fill="#FF8FB8" {...ink(3)} />
      </motion.g>
    </svg>
  )
}

/** A round clay water pot (scribes wet their ink with it). `wobble` rocks it (she poked it). */
export function WaterPot() {
  return (
    <svg viewBox="0 0 80 100" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <ellipse cx="40" cy="96" rx="32" ry="4" fill="#4B3A8C" opacity="0.15" />
      <path d="M28 14 H52 V24 C66 30 74 44 74 60 C74 82 60 94 40 94 C20 94 6 82 6 60 C6 44 14 30 28 24Z" fill="#B9A6F5" {...ink(5)} />
      <path d="M74 60 C74 82 60 94 40 94 C30 94 22 91 16 86 C40 90 62 78 66 52 C66 44 64 36 60 30 C68 36 74 46 74 60Z" fill="#937EE0" />
      <path d="M16 50 C18 40 24 33 32 30" stroke="#DDD2FF" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M8 58 C26 64 54 64 72 58" stroke="#FFC83D" strokeWidth="5" fill="none" />
      <rect x="24" y="8" width="32" height="9" rx="4" fill="#B9A6F5" {...ink(4.5)} />
    </svg>
  )
}

/** The end of the papyrus, rolled up round a wooden rod with a knob at each end. `along` is the roll's length axis:
 *  'y' for the left and right ends of a wide scroll, 'x' for the top and bottom of a tall one. Fills its parent. */
export function Roller({ along }: { along: 'x' | 'y' }) {
  const id = useId().replace(/:/g, '')
  const vertical = along === 'y'
  return (
    <svg viewBox={vertical ? '0 0 40 100' : '0 0 100 40'} preserveAspectRatio="none" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2={vertical ? 1 : 0} y2={vertical ? 0 : 1}>
          <stop offset="0" stopColor="#FFF7E6" />
          <stop offset="0.45" stopColor="#FBEBC8" />
          <stop offset="1" stopColor="#E3BB7A" />
        </linearGradient>
      </defs>
      {vertical ? (
        <>
          <rect x="4" y="2" width="32" height="96" rx="10" fill={`url(#${id})`} stroke={INK} strokeWidth="4" vectorEffect="non-scaling-stroke" />
          <path d="M14 6 V94" stroke="#E9CB98" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </>
      ) : (
        <>
          <rect x="2" y="4" width="96" height="32" rx="10" fill={`url(#${id})`} stroke={INK} strokeWidth="4" vectorEffect="non-scaling-stroke" />
          <path d="M6 14 H94" stroke="#E9CB98" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </>
      )}
    </svg>
  )
}

/** A wooden knob on the end of a roller's rod. */
export function Knob({ style }: { style: CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden style={{ position: 'absolute', overflow: 'visible', ...style }}>
      <circle cx="20" cy="20" r="16" fill={WOOD} {...ink(4.5)} />
      <circle cx="16" cy="15" r="6" fill={WOOD_LIGHT} />
      <circle cx="20" cy="20" r="16" fill="none" stroke={WOOD_SHADE} strokeWidth="5" strokeDasharray="0 26 50 100" strokeLinecap="round" />
    </svg>
  )
}

/** A wall shelf for a stamp (or the ibis) when the screen is tall. Fills its parent's width; sits at its bottom. */
export function Shelf() {
  return (
    <svg viewBox="0 0 120 28" preserveAspectRatio="none" aria-hidden style={{ position: 'absolute', left: '-8%', right: '-8%', bottom: 0, width: '116%', height: 'max(14px, 1.6cqh)', overflow: 'visible', transform: 'translateY(60%)' }}>
      <path d="M22 10 L30 26 H38 L34 10Z M98 10 L90 26 H82 L86 10Z" fill={WOOD_SHADE} stroke={INK} strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <rect x="2" y="1" width="116" height="10" rx="3" fill={WOOD} stroke={INK} strokeWidth="3.5" vectorEffect="non-scaling-stroke" />
      <rect x="4" y="3" width="112" height="2.5" fill={WOOD_LIGHT} />
    </svg>
  )
}

/** A wooden stamp standing on its block: a round knob on a handle, and the sign it prints painted on the block's
 *  front. Press and hold: it sinks, a ring fills round it, then it thunks. `glow` is a soft gold pulse behind it (a
 *  hint). Fills its parent's width; it's 1.25 times as tall as wide. */
export function StampArt({ glyph, holding, glow, holdMs }: { glyph: GlyphId; holding: boolean; glow: boolean; holdMs: number }) {
  return (
    <div style={{ position: 'relative', width: '100%', aspectRatio: '100 / 125' }}>
      {glow && (
        <motion.div
          aria-hidden
          animate={{ scale: [0.95, 1.2, 0.95], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ position: 'absolute', left: '-18%', right: '-18%', top: '2%', bottom: '-12%', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,206,64,1) 30%, rgba(255,214,90,0))', willChange: 'transform, opacity' }}
        />
      )}
      {/* its shadow on the table */}
      <div style={{ position: 'absolute', left: '6%', right: '6%', bottom: '-3%', height: '8%', borderRadius: '50%', background: '#4B3A8C', opacity: 0.16 }} />
      <motion.div
        animate={holding ? { y: '9%', scaleY: 0.9, scaleX: 1.04 } : { y: 0, scaleY: 1, scaleX: 1 }}
        transition={holding ? { duration: holdMs / 1000, ease: 'easeIn' } : { type: 'spring', stiffness: 500, damping: 14 }}
        style={{ position: 'absolute', inset: 0, transformOrigin: '50% 100%' }}
      >
        <svg viewBox="0 0 100 125" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
          {/* the knob on a flared wooden handle */}
          <path d="M41 26 C41 36 34 42 22 46 H78 C66 42 59 36 59 26Z" fill={WOOD_LIGHT} {...ink(4.5)} />
          <path d="M54 27 H59 C59 36 66 42 78 46 H64 C58 40 55 34 54 27Z" fill={WOOD} />
          <circle cx="50" cy="17" r="15" fill="#FF8FB8" {...ink(4.5)} />
          <path d="M50 32 A15 15 0 0 0 64.5 21 C60 26 55 28 47 28Z" fill="#E7699C" />
          <circle cx="44.5" cy="11.5" r="5" fill="#FFC4DA" />
          {/* the block, rounded like a toy */}
          <rect x="4" y="44" width="92" height="78" rx="24" fill={WOOD_LIGHT} {...ink(5)} />
          <path d="M76 45 C88 47 95 54 95 66 V100 C95 112 88 120 76 121 C82 100 82 66 76 45Z" fill={WOOD} />
          <path d="M18 50 H62" stroke="#F6D6B4" strokeWidth="4.5" strokeLinecap="round" />
          {/* the cream plate on its front, with the sign */}
          <rect x="12" y="54" width="74" height="60" rx="18" fill="#FFF6E2" stroke="#B9875E" strokeWidth="3" />
        </svg>
        <div style={{ position: 'absolute', left: '15%', right: '17%', top: '44%', bottom: '10%', display: 'grid', placeItems: 'center' }}>
          <Glyph id={glyph} size="100%" style={{ height: '100%', transform: 'scale(1.18)' }} />
        </div>
      </motion.div>
      {/* the fill ring while she holds it */}
      <svg viewBox="0 0 100 100" aria-hidden style={{ position: 'absolute', left: '-12%', top: '18%', width: '124%', height: 'auto', aspectRatio: '1', pointerEvents: 'none', rotate: '-90deg', overflow: 'visible' }}>
        <motion.circle cx="50" cy="50" r="48" fill="none" stroke="var(--hotpink)" strokeWidth="6" strokeLinecap="round" initial={false} animate={{ pathLength: holding ? 1 : 0, opacity: holding ? 1 : 0 }} transition={{ duration: holding ? holdMs / 1000 : 0.15, ease: 'linear' }} />
      </svg>
    </div>
  )
}

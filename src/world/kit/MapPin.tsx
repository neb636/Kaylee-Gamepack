// The round pin on a 2D country's map (Australia, Egypt, Peru, Italy): one button, any picture inside.
// Until its stamp is hers it bobs and its gold ring pulses (the `map-pin-glow` halo, softer and slower than
// `world-glow`); once done it sits still and wears the green tick. Place it inside a FitBox: x and y are % of the
// map, and the size reads the FitBox's cqw.
import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { HudGlyph, sounds } from '../../sdk'

/** The drawn circle: 52 px on a phone's small map, growing with the map to 88 px on an iPad and no bigger on a Mac
 *  (118 px there filled the map). */
export const PIN_SIZE = 'clamp(52px, 12cqw, 88px)'
/** Her finger's target (AGENTS.md, rule 4), even when the circle drawn in it is smaller: world.css's --target less 8 px,
 *  so 88 px on an iPad, 76 px on an iPhone upright and 64 px on its side (China's pins do the same). */
const MIN_TARGET = 'max(64px, calc(var(--target) - 8px))'

export interface MapPinProps {
  label: string
  /** Where on the map, in % of its width and height (the pin's center). */
  x: number
  y: number
  onTap: () => void
  /** Her stamp is in: no bob, no pulse, a tick. */
  done?: boolean
  /** Not playable yet: faded, no bob or pulse. */
  dim?: boolean
  /** Shake once (each time it turns true), e.g. "coming soon". */
  wiggle?: boolean
  /** Its place in the row, so the pins pop in one after another. */
  index?: number
  /** The drawn circle's width and height (the touch target is at least MIN_TARGET around it). */
  size?: string
  /** What's inside the ring: <PinPicture>, an emoji, anything. */
  children: ReactNode
}

export function MapPin({ label, x, y, onTap, done = false, dim = false, wiggle = false, index = 0, size = PIN_SIZE, children }: MapPinProps) {
  const calling = !done && !dim
  return (
    <motion.button
      aria-label={label}
      initial={{ scale: 0.4 }}
      animate={{ scale: 1, y: calling ? [0, -6, 0] : 0, rotate: wiggle ? [0, -14, 12, -8, 6, 0] : 0 }}
      transition={{
        scale: { delay: 0.1 + index * 0.06, type: 'spring', duration: 0.5 },
        y: calling ? { repeat: Infinity, duration: 1.5, ease: 'easeInOut', delay: index * 0.2 } : { duration: 0.2 },
        rotate: { duration: 0.6 },
      }}
      whileTap={{ scale: 0.88 }}
      data-map-pin=""
      onClick={(e) => {
        // Close pins' invisible targets overlap (Italy's Colosseum and Trevi on a small phone): a tap where they do goes
        // to the pin whose circle is nearest her finger, not to whichever was drawn last. (detail 0: a keyboard press.)
        if (e.detail > 0) {
          const nearest = nearestPin(e.clientX, e.clientY)
          if (nearest && nearest !== e.currentTarget) return nearest.click()
        }
        sounds.pop()
        onTap()
      }}
      style={{
        position: 'absolute',
        left: `${x}%`,
        top: `${y}%`,
        translate: '-50% -50%',
        // The touch target: an explicit width AND height (WebKit ignores aspect-ratio on a button, which stretched
        // Peru's pins into ovals), never under MIN_TARGET; the circle is drawn in its middle.
        width: `max(${MIN_TARGET}, ${size})`,
        height: `max(${MIN_TARGET}, ${size})`,
        padding: 0,
        background: 'none',
        border: 'none',
        borderRadius: '50%',
        display: 'grid',
        placeItems: 'center',
        opacity: dim ? 0.82 : 1,
        willChange: 'transform',
        zIndex: 3,
      }}
    >
      <span
        className={calling ? 'map-pin-glow' : undefined}
        style={{ position: 'relative', display: 'block', width: size, height: size, borderRadius: '50%', background: '#fff', border: '4px solid var(--gold)', boxShadow: '0 6px 0 rgba(75, 58, 140, 0.22)' }}
      >
        {/* The face: round and clipped, so a full-bleed picture stays a circle too. */}
        <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', display: 'grid', placeItems: 'center', fontSize: `calc(${size} * 0.42)`, lineHeight: 1 }}>{children}</span>
        {done && (
          <span style={{ position: 'absolute', right: '-14%', top: '-14%', width: '40%', height: '40%', borderRadius: '50%', background: '#5cc6a6', border: '3px solid #fff', color: '#fff', display: 'grid', placeItems: 'center' }}>
            <HudGlyph icon="check" size="74%" />
          </span>
        )}
      </span>
    </motion.button>
  )
}

/** Of the pins under a point, the one whose center is nearest it. */
function nearestPin(x: number, y: number): HTMLElement | undefined {
  let best: HTMLElement | undefined
  let bestD = Infinity
  for (const el of document.elementsFromPoint(x, y)) {
    if (!(el instanceof HTMLElement) || !el.hasAttribute('data-map-pin')) continue
    const r = el.getBoundingClientRect()
    const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2))
    if (d < bestD) [best, bestD] = [el, d]
  }
  return best
}

/** A picture in a pin: a sticker sitting inside the ring, or `fill` for a round scene that runs to the ring. */
export function PinPicture({ src, fill = false }: { src: string; fill?: boolean }) {
  const inset = fill ? '0%' : '9%'
  return <img src={src} alt="" draggable={false} style={{ position: 'absolute', inset, width: `calc(100% - 2 * ${inset})`, height: `calc(100% - 2 * ${inset})`, objectFit: fill ? 'cover' : 'contain' }} />
}

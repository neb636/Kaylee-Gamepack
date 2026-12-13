// Scenery she can poke for fun: a cloud that squishes, a lamp that flares, a cat that hops. One copy for every country,
// so they all have the same finger-sized target (AGENTS.md, rule 4).
import { motion, useAnimationControls, type TargetAndTransition } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'
import { tapMin } from './tapMin'

/** A finger-sized place to press, put first inside a positioned thing she taps: it grows the hit box to at least `tapMin()`
 *  each way, and is nothing when the thing is already bigger. `Poke` has one; use this in a tappable thing of your own. */
export function TapPad() {
  return <div style={{ position: 'absolute', inset: `min(0px, (100% - ${tapMin()}px) / 2)` }} />
}

export interface PokeProps {
  /** Its `data-poke`, which the QA scripts press. */
  name: string
  sound?: () => void
  /** What the whole thing does when poked. */
  move?: TargetAndTransition
  /** Anything else a poke does (a flame flaring, a fact). */
  onPoke?: () => void
  /** Just the picture: no tap, no target (behind a story beat). */
  still?: boolean
  /** Makes it a button with this name for screen readers. */
  label?: string
  style: CSSProperties
  children?: ReactNode
}

/** Something in the scene she can poke: it plays `sound` and does `move`. Its own layer, so the scene never redraws.
 *  Absolutely placed unless `style` says otherwise. */
export function Poke({ name, sound, move, onPoke, still, label, style, children }: PokeProps) {
  const c = useAnimationControls()
  return (
    <motion.div
      animate={c}
      data-poke={name}
      role={label ? 'button' : undefined}
      aria-label={label}
      onClick={
        still
          ? undefined
          : (e) => {
              e.stopPropagation()
              sound?.()
              onPoke?.()
              if (move) void c.start(move)
            }
      }
      style={{ position: 'absolute', willChange: 'transform', pointerEvents: still ? 'none' : 'auto', cursor: still ? undefined : 'pointer', ...style }}
    >
      {/* first, so it sits behind anything inside that answers its own tap (the galah in the gum tree) */}
      {!still && <TapPad />}
      {children}
    </motion.div>
  )
}

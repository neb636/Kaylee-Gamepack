// The one ⏭ in the game (docs/hud.md, "Skip"): films, rides, drives, arrivals and videos all use it. It works when it's
// held: a pink ring fills round it, then it skips, so a stray tap from a five-year-old never throws a story or a ride
// away. Letting go early empties the ring and nothing happens.
import { useEffect, useRef, useState } from 'react'
import { sounds, useTimers } from '../../sdk'
import { HudButton, type HudSlot } from './Hud'

/** Seconds it has to be held, everywhere. */
const HOLD_S = 0.7
/** What the robots and the tests look for (they hold it: `click({ delay: 900 })`). */
const LABEL = 'Hold to skip'
const R = 42
const ROUND = 2 * Math.PI * R

interface Props {
  onSkip: () => void
  /** Bottom right by default; null sits in the layout around it (beside a video). */
  slot?: HudSlot | null
}

export function SkipButton({ onSkip, slot = 'bottom-right' }: Props) {
  const timers = useTimers()
  const [held, setHeld] = useState(false)
  const timer = useRef<number>(undefined)
  const skip = useRef(onSkip)
  skip.current = onSkip
  const up = () => {
    clearTimeout(timer.current)
    setHeld(false)
  }
  const down = () => {
    clearTimeout(timer.current)
    setHeld(true)
    timer.current = timers.later(() => {
      setHeld(false)
      sounds.whoosh()
      skip.current()
    }, HOLD_S * 1000)
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <HudButton
      role="skip"
      icon="skip"
      slot={slot ?? undefined}
      label={LABEL}
      title={LABEL}
      pop={false}
      whileTap={{ scale: 1.08 }}
      onPointerDown={(e) => {
        // (Not a tap on the picture under it.)
        e.stopPropagation()
        if (e.button !== 0) return
        e.currentTarget.setPointerCapture?.(e.pointerId)
        down()
      }}
      onPointerUp={up}
      onPointerCancel={up}
      onLostPointerCapture={up}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) down()
      }}
      onKeyUp={up}
      onBlur={up}
      onContextMenu={(e) => e.preventDefault()}
    >
      <svg viewBox="0 0 100 100" aria-hidden className="hud-skip-ring">
        <circle cx="50" cy="50" r={R} strokeDasharray={ROUND} strokeDashoffset={held ? 0 : ROUND} style={{ transition: held ? `stroke-dashoffset ${HOLD_S}s linear` : 'stroke-dashoffset .2s', opacity: held ? 1 : 0 }} />
      </svg>
    </HudButton>
  )
}

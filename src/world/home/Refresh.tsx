import { useEffect, useEffectEvent, useRef, type ReactNode } from 'react'

const THRESHOLD = 84

function ShuffleIcon() {
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 8c12 0 12 16 23 16m-4-4 4 4-4 4M4 24c4 0 6-2 8-5m8-8c2-2 4-3 7-3m-4-4 4 4-4 4" />
    </svg>
  )
}

export function ShuffleButton({ onRefresh }: { onRefresh: () => void }) {
  return (
    <button className="home-shuffle" aria-label="Shuffle games" onClick={onRefresh}>
      <ShuffleIcon />
    </button>
  )
}

/** Native scrolling until a downward drag starts at the very top. Touchmove must be non-passive to
 * take just that gesture from Safari. Move the indicator and column without re-rendering every card. */
export function Refresh({ onRefresh, children }: { onRefresh: () => void; children: ReactNode }) {
  const scroll = useRef<HTMLDivElement>(null)
  const refresh = useEffectEvent(onRefresh)
  useEffect(() => {
    const el = scroll.current!
    let start: Touch | undefined
    let pulling = false
    let ready = false
    const reset = () => {
      start = undefined
      pulling = ready = false
      el.removeAttribute('data-pull')
      el.style.removeProperty('--pull')
    }
    const begin = (e: TouchEvent) => {
      reset()
      if (el.scrollTop <= 0 && e.touches.length === 1) start = e.touches[0]
    }
    const move = (e: TouchEvent) => {
      if (!start) return
      if (!e.cancelable || e.touches.length !== 1 || el.scrollTop > 0) return reset()
      const dx = Math.abs(e.touches[0].clientX - start.clientX)
      const dy = e.touches[0].clientY - start.clientY
      if (!pulling) {
        if (Math.max(dx, Math.abs(dy)) < 5) return
        if (dy <= dx) return reset()
        pulling = true
      }
      e.preventDefault()
      ready = dy >= THRESHOLD
      el.dataset.pull = ready ? 'ready' : 'pulling'
      el.style.setProperty('--pull', Math.max(0, Math.min(84, dy * 0.72)) + 'px')
    }
    const end = () => {
      if (ready) refresh()
      reset()
    }
    el.addEventListener('touchstart', begin, { passive: true })
    el.addEventListener('touchmove', move, { passive: false })
    el.addEventListener('touchend', end)
    el.addEventListener('touchcancel', reset)
    return () => {
      el.removeEventListener('touchstart', begin)
      el.removeEventListener('touchmove', move)
      el.removeEventListener('touchend', end)
      el.removeEventListener('touchcancel', reset)
    }
  }, [])

  return (
    <div ref={scroll} className="home-scroll" data-testid="home">
      <div className="home-column">
        <span className="home-pull" aria-hidden><ShuffleIcon /></span>
        {children}
      </div>
    </div>
  )
}

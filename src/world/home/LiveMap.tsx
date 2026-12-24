// A country's tile, live: its own map (places/<id>/HomeMap.tsx) fades in over its still picture once it is drawn, and moves
// while it is on screen. Only to look at: the whole tile is the link. The page comes first: a map starts only when she has
// left the screen alone for a moment, one at a time, and the picture stays wherever a map can't run.
import { Component, lazy, Suspense, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { loadOptional } from '../../chunk-recovery'
import type { HomeMapProps, PlaceMeta } from '../types'

const files = import.meta.glob<{ default: ComponentType<HomeMapProps> }>('../places/*/HomeMap.tsx')
const MAPS: Record<string, ComponentType<HomeMapProps>> = Object.fromEntries(Object.entries(files).map(([path, load]) => [path.split('/')[2], lazy(() => loadOptional(load))]))

/** The countries whose map is a 3D scene: a robot keeps their picture (it draws them in software, a second a frame)
 *  unless the page has `?live=1` (before the #). */
const IN_3D = new Set(['thailand', 'canada', 'poles'])
const drawsIn3D = !navigator.webdriver || new URLSearchParams(location.search).has('live')
const canRun = (id: string) => id in MAPS && (drawsIn3D || !IN_3D.has(id)) && !matchMedia('(prefers-reduced-motion: reduce)').matches

/** The page has been still this long before a map starts (ms), and the next one waits this long after it. */
const QUIET = 900
let lastTouch = performance.now()
let lastTurn = 0
const touched = () => (lastTouch = performance.now())
for (const t of ['pointerdown', 'touchmove', 'wheel', 'scroll', 'keydown']) addEventListener(t, touched, { capture: true, passive: true })

/** True for good once it was this one's turn to start: wanted, the page quiet, and no other just started. */
function useTurn(wanted: boolean): boolean {
  const [mine, setMine] = useState(false)
  useEffect(() => {
    if (!wanted || mine) return
    const id = setInterval(() => {
      const now = performance.now()
      if (document.hidden || now - lastTouch < QUIET || now - lastTurn < QUIET) return
      lastTurn = now
      setMine(true)
    }, 150)
    return () => clearInterval(id)
  }, [wanted, mine])
  return mine
}

/** A map that can't be fetched or breaks leaves its picture, and never takes the home screen with it. */
class PictureInstead extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/** `paused`: a card is opening. */
export function LiveMap({ meta, stamps, paused }: { meta: PlaceMeta; stamps: string[]; paused: boolean }) {
  const box = useRef<HTMLSpanElement>(null)
  const [near, setNear] = useState(false)
  const [shown, setShown] = useState(false)
  const [able] = useState(() => canRun(meta.id))
  useEffect(() => {
    if (!able) return
    const seen = new IntersectionObserver(([e]) => setNear(e.isIntersecting))
    seen.observe(box.current!)
    return () => seen.disconnect()
  }, [able])
  const mine = useTurn(near && !paused)
  const Map = MAPS[meta.id]
  return (
    <span ref={box} className="home-live" aria-hidden inert data-live={shown || undefined}>
      {mine && (
        <PictureInstead onFail={() => setShown(false)}>
          <Suspense fallback={null}>
            <Map meta={meta} stamps={stamps} on={near && !paused} onShown={setShown} />
          </Suspense>
        </PictureInstead>
      )}
    </span>
  )
}

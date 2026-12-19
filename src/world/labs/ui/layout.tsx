// How a lab fits its screen, the same in every lab: on a wide screen its controls are a panel beside the stage; on a
// tall narrow one (a phone held upright, an iPad in portrait, a narrow DimSum pane) they are a sheet that slides up
// from the bottom, so the stage stays in view above it. Part of the kit (index.ts): plain React, nothing from the game.
import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type HTMLAttributes, type PointerEvent, type ReactNode } from 'react'
import { Icon, type IconName } from './icons'

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ')

/** `wide`: room for a panel on each side. `side`: one panel beside the stage. `sheet`: a bottom sheet under it. */
export type LabLayout = 'wide' | 'side' | 'sheet'

const SHEET = '(orientation: portrait) and (max-width: 900px)'
const WIDE = '(min-width: 1100px)'
const layoutNow = (): LabLayout => (typeof window === 'undefined' ? 'wide' : window.matchMedia(SHEET).matches ? 'sheet' : window.matchMedia(WIDE).matches ? 'wide' : 'side')

/** The layout for this window, kept up to date as it turns or resizes. */
export function useLabLayout(): LabLayout {
  const [layout, setLayout] = useState(layoutNow)
  useEffect(() => {
    const queries = [window.matchMedia(SHEET), window.matchMedia(WIDE)]
    const update = () => setLayout(layoutNow())
    for (const q of queries) q.addEventListener('change', update)
    update()
    return () => queries.forEach((q) => q.removeEventListener('change', update))
  }, [])
  return layout
}

/** How far up a sheet is: just its first row, about half the lab, or nearly all of it. */
export type Snap = 'peek' | 'half' | 'full'
const SNAPS: Snap[] = ['peek', 'half', 'full']

/** A sheet's height at each stop, in a lab `room` px tall. `peek` is its grip and first row. */
export function sheetHeights(room: number, peek: number): Record<Snap, number> {
  const full = Math.max(peek, room - 8)
  return { peek: Math.min(peek, full), half: Math.max(peek, Math.min(Math.round(room * 0.5), full)), full }
}

/**
 * A lab's panel. Beside the stage (`wide`, `side`) it is a plain card. As a `sheet` it sits at the bottom with a grip:
 * drag the grip (or flick it) between peek, half and full, or tap it to open and close. The lab's root element gets
 * `--sheet-h` (how tall the sheet is now) and `--sheet-rest` (how much of the lab the stage gives up: never more than
 * half, so the stage stays put while the sheet covers it at full).
 */
export function Sheet({
  layout,
  snap,
  onSnap,
  peek = 72,
  label,
  className,
  children,
  ...rest
}: Omit<HTMLAttributes<HTMLElement>, 'children'> & { layout: LabLayout; snap: Snap; onSnap: (to: Snap) => void; peek?: number; label: string; children: ReactNode }) {
  const el = useRef<HTMLElement>(null)
  const [room, setRoom] = useState(0)
  const [dragging, setDragging] = useState<number | null>(null)
  const drag = useRef<{ y: number; h: number; t: number; v: number; moved: boolean } | null>(null)
  const sheet = layout === 'sheet'

  // The room the sheet has is its lab's (the element it sits in).
  useLayoutEffect(() => {
    const parent = el.current?.parentElement
    if (!sheet || !parent) return
    const measure = () => setRoom(parent.clientHeight)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(parent)
    return () => ro.disconnect()
  }, [sheet])

  const heights = sheetHeights(room, peek)
  const height = dragging ?? heights[snap]
  useLayoutEffect(() => {
    const parent = el.current?.parentElement
    if (!parent) return
    if (!sheet || !room) {
      parent.style.removeProperty('--sheet-h')
      parent.style.removeProperty('--sheet-rest')
      return
    }
    parent.style.setProperty('--sheet-h', `${heights[snap]}px`)
    parent.style.setProperty('--sheet-rest', `${heights[snap === 'full' ? 'half' : snap]}px`)
    return () => {
      parent.style.removeProperty('--sheet-h')
      parent.style.removeProperty('--sheet-rest')
    }
  }, [sheet, room, snap, heights.peek, heights.half, heights.full])

  if (!sheet)
    return (
      <aside ref={el} className={cx('cl-card cl-panel lab-side', className)} aria-label={label} {...rest}>
        {children}
      </aside>
    )

  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { y: e.clientY, h: heights[snap], t: e.timeStamp, v: 0, moved: false }
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const h = Math.max(heights.peek * 0.6, Math.min(heights.full, d.h + (d.y - e.clientY)))
    if (Math.abs(e.clientY - d.y) > 4) d.moved = true
    if (!d.moved) return
    const dt = Math.max(1, e.timeStamp - d.t)
    d.v = ((dragging ?? d.h) - h) / dt
    d.t = e.timeStamp
    setDragging(h)
  }
  const up = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    const h = dragging
    setDragging(null)
    // A tap on the grip: open it, or put it away.
    if (!d.moved || h === null) return onSnap(snap === 'peek' ? 'half' : 'peek')
    // A flick carries it to the next stop that way; a slow drag settles on the nearest.
    const at = SNAPS.indexOf(snap)
    if (Math.abs(d.v) > 0.5) return onSnap(SNAPS[Math.max(0, Math.min(SNAPS.length - 1, at + (d.v > 0 ? -1 : 1)))])
    onSnap(SNAPS.reduce((best, s) => (Math.abs(heights[s] - h) < Math.abs(heights[best] - h) ? s : best), snap))
  }

  // Typing with a finger: the sheet goes all the way up, so the keyboard doesn't cover the field or what it finds.
  const typing = (e: FocusEvent<HTMLElement>) => {
    const t = e.target as HTMLElement
    const field = t.tagName === 'TEXTAREA' || (t instanceof HTMLInputElement && ['text', 'search', 'number', ''].includes(t.type))
    if (field && snap !== 'full' && window.matchMedia('(pointer: coarse)').matches) onSnap('full')
  }

  return (
    <aside ref={el} className={cx('cl-card cl-panel lab-sheet', dragging !== null && 'dragging', className)} data-snap={snap} aria-label={label} style={{ height: room ? height : undefined }} onFocus={typing} {...rest}>
      <div
        className="lab-sheet-grip"
        role="button"
        tabIndex={0}
        aria-label={snap === 'peek' ? `Open ${label.toLowerCase()}` : `Close ${label.toLowerCase()}`}
        aria-expanded={snap !== 'peek'}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onSnap(snap === 'peek' ? 'half' : 'peek')
          if (e.key === 'ArrowUp') onSnap(SNAPS[Math.min(SNAPS.length - 1, SNAPS.indexOf(snap) + 1)])
          if (e.key === 'ArrowDown') onSnap(SNAPS[Math.max(0, SNAPS.indexOf(snap) - 1)])
        }}
      >
        <i aria-hidden="true" />
      </div>
      {children}
    </aside>
  )
}

/** A row of tabs (a panel's pages). It scrolls sideways when they don't fit. */
export function Tabs<T extends string>({ value, options, onChange, label, children }: { value: T; options: { id: T; label: string; icon?: IconName; badge?: ReactNode }[]; onChange: (to: T) => void; label: string; children?: ReactNode }) {
  const row = useRef<HTMLDivElement>(null)
  useEffect(() => {
    row.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [value])
  return (
    <div className="cl-tabs">
      <div className="cl-tabs-row" role="tablist" aria-label={label} ref={row}>
        {options.map((o) => (
          <button key={o.id} type="button" role="tab" aria-selected={o.id === value} className="cl-tab" onClick={() => onChange(o.id)}>
            {o.icon && <Icon name={o.icon} size={16} />}
            <span>{o.label}</span>
            {o.badge ? <b>{o.badge}</b> : null}
          </button>
        ))}
      </div>
      {children}
    </div>
  )
}

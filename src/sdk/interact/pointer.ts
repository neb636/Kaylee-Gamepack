// Low-level finger dragging with plain pointer events (no motion `drag`).
// Motion's drag can get stuck in iPad Safari when an item unmounts or toggles `drag={false}` right after a drop;
// this doesn't, so it's safe for many quick drags in a row.
import { useEffect, useRef, type RefObject } from 'react'

export interface DragInfo {
  /** Where the finger is now (client px). */
  x: number
  y: number
  /** How far it moved since it touched down (px). */
  dx: number
  dy: number
  /** Where it touched down (client px). */
  startX: number
  startY: number
}

export interface PointerDragOptions {
  /** The finger moved past `threshold`: a drag has started. */
  onStart?: (info: DragInfo) => void
  onMove?: (info: DragInfo) => void
  /** Let go after dragging. */
  onEnd?: (info: DragInfo) => void
  /** Let go without dragging (a tap). Never fires together with onEnd. */
  onTap?: (info: DragInfo) => void
  /** The system took the touch away (a swipe from the edge, a phone call). Put things back. */
  onCancel?: () => void
  /** Pixels the finger must move before it counts as a drag. Default 8. */
  threshold?: number
  disabled?: boolean
}

/**
 * Makes an element draggable with one finger. You decide what moving means in the callbacks
 * (usually `el.style.transform = translate(dx, dy)`); nothing re-renders per move.
 */
export function usePointerDrag(ref: RefObject<HTMLElement | SVGElement | null>, options: PointerDragOptions) {
  const opts = useRef(options)
  opts.current = options

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.touchAction = 'none'
    let id: number | null = null
    let mouse = false
    let dragging = false
    let info: DragInfo = { x: 0, y: 0, dx: 0, dy: 0, startX: 0, startY: 0 }

    const update = (e: PointerEvent) => {
      info = { ...info, x: e.clientX, y: e.clientY, dx: e.clientX - info.startX, dy: e.clientY - info.startY }
    }
    // The press is followed on the window, not only on the element: captured events still bubble there, and if
    // the element loses its capture mid-drag (it happens with a mouse in desktop Chrome) the drag carries on
    // instead of dropping the thing back where it came from.
    const follow = (on: boolean) => {
      for (const [type, fn] of [['pointermove', move], ['pointerup', up], ['pointercancel', cancel]] as const) {
        if (on) window.addEventListener(type, fn as EventListener)
        else window.removeEventListener(type, fn as EventListener)
      }
    }
    const finish = () => {
      if (id !== null && el.hasPointerCapture?.(id)) el.releasePointerCapture(id)
      id = null
      dragging = false
      follow(false)
    }
    const end = () => {
      const wasDragging = dragging
      finish()
      if (wasDragging) opts.current.onEnd?.(info)
      else opts.current.onTap?.(info)
    }
    const down = (e: PointerEvent) => {
      if (opts.current.disabled || (e.pointerType === 'mouse' && e.button !== 0)) return
      // A mouse has one pointer: a new press means the last one ended where we couldn't hear it.
      if (id !== null && !(e.pointerType === 'mouse' && mouse)) return
      if (id !== null) finish()
      id = e.pointerId
      mouse = e.pointerType === 'mouse'
      dragging = false
      info = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, startX: e.clientX, startY: e.clientY }
      el.setPointerCapture?.(e.pointerId)
      follow(true)
      e.preventDefault()
    }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      update(e)
      // The button came up somewhere we didn't hear (outside the window): let go here.
      if (mouse && (e.buttons & 1) === 0) return end()
      if (!dragging && Math.hypot(info.dx, info.dy) >= (opts.current.threshold ?? 8)) {
        dragging = true
        opts.current.onStart?.(info)
      }
      if (dragging) opts.current.onMove?.(info)
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      update(e)
      end()
    }
    const cancel = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      // A mouse is never taken away by the system: if the browser cancels it, she still let go where she let go.
      if (mouse) return end()
      const wasDragging = dragging
      finish()
      if (wasDragging) opts.current.onCancel?.()
    }
    const lost = (e: PointerEvent) => {
      // With a mouse the window still hears the press, so the drag goes on; a finger losing it is a real cancel.
      if (e.pointerId !== id || mouse) return
      cancel(e)
    }

    el.addEventListener('pointerdown', down as EventListener)
    el.addEventListener('lostpointercapture', lost as EventListener)
    return () => {
      el.removeEventListener('pointerdown', down as EventListener)
      el.removeEventListener('lostpointercapture', lost as EventListener)
      follow(false)
    }
  }, [ref])
}

/** A client point as fractions of an element's box: (0,0) top-left, (1,1) bottom-right. */
export function toLocal(el: Element, clientX: number, clientY: number) {
  const r = el.getBoundingClientRect()
  return { x: (clientX - r.left) / (r.width || 1), y: (clientY - r.top) / (r.height || 1) }
}

/** Center of an element's box in client px. */
export function centerOf(el: Element) {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

export function distance(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

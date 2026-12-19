// The cast browser's portraits: a small picture of every character, shot by the studio a few at a time while tiles are
// waiting for theirs, and kept for as long as the page is open. The tiles on screen go first.
import { useSyncExternalStore } from 'react'
import { castById } from './catalog'
import type { Studio } from './studio'

/** How long one frame may spend on portraits (ms): the turntable keeps moving while they come in. */
const BUDGET = 10

export class Portraits {
  private done = new Map<string, string>()
  /** Who is waiting, the most wanted last. */
  private wanted: string[] = []
  private listeners = new Set<() => void>()
  private frame = 0
  private studio: () => Studio | null = () => null

  /** The studio to shoot with (it comes and goes as the lab builds it again). */
  use(studio: () => Studio | null) {
    this.studio = studio
    this.pump()
  }

  get(id: string): string | undefined {
    return this.done.get(id)
  }

  /** A tile is on screen (or about to be): its portrait goes to the front of the line. */
  want(id: string) {
    if (this.done.has(id)) return
    const at = this.wanted.indexOf(id)
    if (at >= 0) this.wanted.splice(at, 1)
    this.wanted.push(id)
    this.pump()
  }

  /** Their pictures are stale (a model loaded again): the ones already shot are shot again, behind whoever a tile
   *  is waiting for now. */
  forget(ids: string[]) {
    for (const id of ids) if (this.done.delete(id) && !this.wanted.includes(id)) this.wanted.unshift(id)
    this.changed()
    this.pump()
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn)
    return () => void this.listeners.delete(fn)
  }
  stop() {
    cancelAnimationFrame(this.frame)
    this.frame = 0
  }

  private changed() {
    for (const fn of this.listeners) fn()
  }

  private pump() {
    if (this.frame || !this.wanted.length) return
    this.frame = requestAnimationFrame(() => {
      this.frame = 0
      const studio = this.studio()
      if (studio) {
        const start = performance.now()
        const batch: string[] = []
        // One at a time until the budget is spent (a modelled character costs more than a critter).
        while (this.wanted.length && performance.now() - start < BUDGET) {
          const id = this.wanted.pop()!
          const entry = castById(id)
          if (!entry) continue
          try {
            this.done.set(id, studio.portrait(entry))
            batch.push(id)
          } catch (error) {
            console.warn(`Character lab: no portrait of ${id}:`, error)
            this.done.set(id, '')
          }
        }
        if (batch.length) {
          // The portraits were drawn in the studio's own canvas: the studio goes back over them before the screen shows.
          studio.render()
          this.changed()
        }
      }
      this.pump()
    })
  }
}

/** A character's portrait once it's shot (`want` it first). */
export function usePortrait(store: Portraits, id: string): string | undefined {
  // (Each tile hears only about its own picture.)
  return useSyncExternalStore(store.subscribe, () => store.get(id))
}

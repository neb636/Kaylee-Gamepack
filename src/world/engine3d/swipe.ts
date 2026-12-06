// Swipes, Subway Surfers style (first for China's Great Wall runner): her finger goes down anywhere and a swipe fires
// the moment it has moved far enough, not when she lifts it, so the runner answers while her finger is still moving.
// Then it re-arms from where the finger is, so she can zig-zag left, right, left without lifting. A short touch that
// didn't swipe is a tap. Works the same with a mouse drag on the Mac.
//
// A child's sideways swipe curves, so sideways wins unless the finger went clearly more up or down than across
// (`bias`). A long push the same way sideways counts again after another full distance (two lanes at most for one long
// drag); up and down can't repeat until another direction fires or the finger lifts (a long upward swipe is one jump).
// The screen shows it with <SteerWheel> (SteerWheel.tsx): a small half-see-through circle where the swipe starts, as
// big as the distance to swipe, and a dot following her finger. No three.js here.
import { clamp } from '../../sdk/math'

export type Swipe = 'left' | 'right' | 'up' | 'down'

export interface SwipeFeel {
  /** How far to swipe, times the screen's own size (×; 1 = 4.5% of its short side, 24-44 px). */
  dist: number
  /** Sideways wins unless |dy| > |dx| / bias (0.8: up to ~51° from flat still counts as sideways). */
  bias: number
  /** A touch shorter than this (ms) that didn't swipe is a tap. */
  tapMs: number
  /** How many times one touch may swipe the same way sideways (1 = lift to go again). */
  rearm: number
}

export class SwipePad {
  private w = 1
  private h = 1
  private on = false
  /** Where the next swipe is measured from (moves to the finger each time one fires). */
  private ox = 0
  private oy = 0
  /** Where the finger went down, and is now. */
  private dx0 = 0
  private dy0 = 0
  private x = 0
  private y = 0
  private t0 = 0
  private fired = 0
  private lastVertical: Swipe | null = null
  private sideways = 0
  private lastSide: Swipe | null = null
  /** Every swipe so far (for QA). */
  readonly counts = { left: 0, right: 0, up: 0, down: 0, taps: 0 }

  setSize(w: number, h: number) {
    this.w = w
    this.h = h
  }
  get down() {
    return this.on
  }
  /** How far a swipe is (px). */
  distance(feel: SwipeFeel) {
    return clamp(Math.min(this.w, this.h) * 0.045, 24, 44) * feel.dist
  }

  press(x: number, y: number, t: number) {
    this.on = true
    this.ox = this.dx0 = this.x = x
    this.oy = this.dy0 = this.y = y
    this.t0 = t
    this.fired = 0
    this.lastVertical = null
    this.sideways = 0
    this.lastSide = null
  }

  /** The finger moved: the swipe this makes, if any (at most one per call). */
  move(x: number, y: number, feel: SwipeFeel): Swipe | null {
    if (!this.on) return null
    this.x = x
    this.y = y
    const dx = x - this.ox
    const dy = y - this.oy
    const d = this.distance(feel)
    if (Math.hypot(dx, dy) < d) return null
    const side = Math.abs(dy) * Math.max(0.2, feel.bias) <= Math.abs(dx)
    let sw: Swipe
    if (side) {
      sw = dx > 0 ? 'right' : 'left'
      if (sw === this.lastSide && this.sideways >= Math.max(1, Math.round(feel.rearm))) {
        // (Already moved as far as one push may go this way: keep measuring from here, so the way back is quick.)
        this.ox = x
        this.oy = y
        return null
      }
      this.sideways = sw === this.lastSide ? this.sideways + 1 : 1
      this.lastSide = sw
      this.lastVertical = null
    } else {
      sw = dy < 0 ? 'up' : 'down'
      if (sw === this.lastVertical) {
        this.ox = x
        this.oy = y
        return null
      }
      this.lastVertical = sw
      this.lastSide = null
      this.sideways = 0
    }
    this.ox = x
    this.oy = y
    this.fired++
    this.counts[sw]++
    return sw
  }

  /** The finger lifted: 'tap' if it was a short touch that didn't swipe or move far. */
  release(t: number, feel: SwipeFeel): 'tap' | null {
    if (!this.on) return null
    this.on = false
    const moved = Math.hypot(this.x - this.dx0, this.y - this.dy0)
    if (!this.fired && moved < Math.max(14, this.distance(feel) * 0.5) && (t - this.t0) * 1000 < feel.tapMs) {
      this.counts.taps++
      return 'tap'
    }
    return null
  }

  /** Shows the swipe on <SteerWheel>: the circle where it's measured from (as big as a swipe), the dot at her finger. */
  draw(el: HTMLElement | null, show: boolean, feel: SwipeFeel) {
    if (!el) return
    const want = show && this.on ? 'block' : 'none'
    if (el.style.display !== want) el.style.display = want
    if (want === 'none') return
    el.style.setProperty('--r', `${(this.distance(feel) / 0.4).toFixed(0)}px`)
    el.style.setProperty('--dx', `${(this.x - this.ox).toFixed(0)}px`)
    el.style.setProperty('--dy', `${(this.y - this.oy).toFixed(0)}px`)
    el.style.transform = `translate3d(${this.ox.toFixed(0)}px, ${this.oy.toFixed(0)}px, 0)`
  }
}

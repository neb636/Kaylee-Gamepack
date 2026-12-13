// What frame timing can't see (perfReport.ts): a frame counts as drawn when our code has asked for it, and the GPU may
// still be a frame or three behind. Then the game holds 60 fps and the world trails her finger. So on a few frames a
// second a fence goes in after the drawing, and we watch for the GPU to reach it.
//
// - GPU delay: from asking for the frame to the GPU finishing it. The wait behind earlier frames is in it, on purpose.
// - Touch delay: from her finger (the event's own timestamp) to the GPU finishing the first frame that knew about it.
//   The screen adds a little more that no browser tells us, the same for every build.
//
// Not on Kaylee's devices (`timesLag`, src/posthog.ts). And only some frames, because in Safari asking about a fence makes the page wait for the GPU's process for a moment.
import type { WebGLRenderer } from 'three'

/** Frames between two samples: about two a second, and ten a second while a finger is moving. */
const EVERY = 30
const EVERY_TOUCH = 6
/** More than this waiting and the GPU is already far behind: the ones in the queue say so. */
const QUEUE = 4
const POLL_MS = 2
const GIVE_UP_MS = 3000
/** A tap's effect (a camera move, something new to draw) comes just after the finger lifts. */
const AFTER_MS = 500

export interface DelaySink {
  /** `touch`: only for a frame that answered a finger. */
  delay(gpu: number, touch?: number): void
}

export class GpuWatch {
  private gl: WebGL2RenderingContext
  private waiting: { sync: WebGLSync; at: number; touch: number; sink: DelaySink }[] = []
  private timer = 0
  private since = EVERY
  /** The first thing the finger did since the last frame, and whether it was a press or a release. */
  private touched = NaN
  private tapped = false
  private down = new Set<number>()
  private lifted = -Infinity

  constructor(renderer: WebGLRenderer, private host: HTMLElement) {
    this.gl = renderer.getContext() as WebGL2RenderingContext
    host.addEventListener('pointerdown', this.onDown, { capture: true, passive: true })
    host.addEventListener('pointermove', this.onMove, { capture: true, passive: true })
    addEventListener('pointerup', this.onUp, { capture: true, passive: true })
    addEventListener('pointercancel', this.onUp, { capture: true, passive: true })
  }

  private onDown = (e: PointerEvent) => {
    this.down.add(e.pointerId)
    this.tapped = true
    this.mark(e)
  }
  private onMove = (e: PointerEvent) => {
    if (this.down.has(e.pointerId)) this.mark(e)
  }
  private onUp = (e: PointerEvent) => {
    if (!this.down.delete(e.pointerId)) return
    this.lifted = performance.now()
    // (A tap is answered when the finger lifts, so that frame is the one to time.)
    this.tapped = true
    this.mark(e)
  }
  private mark(e: PointerEvent) {
    const ago = performance.now() - e.timeStamp
    if (isNaN(this.touched) && ago >= 0 && ago < GIVE_UP_MS) this.touched = e.timeStamp
  }

  /** Was a finger on the world, or only just off it, at any time since `start`? */
  touchedSince(start: number) {
    return this.down.size > 0 || this.lifted + AFTER_MS > start
  }

  /** A frame was just drawn. */
  drawn(sink: DelaySink) {
    const { touched, tapped, gl } = this
    this.forget()
    this.since++
    const due = this.since >= EVERY || (!isNaN(touched) && (tapped || this.since >= EVERY_TOUCH))
    if (!due || this.waiting.length >= QUEUE) return
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
    if (!sync) return
    this.since = 0
    this.waiting.push({ sync, at: performance.now(), touch: touched, sink })
    if (!this.timer) this.timer = window.setTimeout(this.poll, POLL_MS)
  }

  /** Nothing was drawn for what the finger did (paused, hidden): the next frame isn't its answer. */
  forget() {
    this.touched = NaN
    this.tapped = false
  }

  private poll = () => {
    const { gl, waiting } = this
    this.timer = 0
    while (waiting.length) {
      const w = waiting[0]
      // (It flushes, so a fence can't sit in a queue nobody sends.)
      const state = gl.clientWaitSync(w.sync, gl.SYNC_FLUSH_COMMANDS_BIT, 0)
      const now = performance.now()
      const done = state === gl.ALREADY_SIGNALED || state === gl.CONDITION_SATISFIED
      if (!done && state !== gl.WAIT_FAILED && now - w.at < GIVE_UP_MS) break
      if (done) w.sink.delay(now - w.at, isNaN(w.touch) ? undefined : now - w.touch)
      gl.deleteSync(w.sync)
      waiting.shift()
    }
    if (waiting.length) this.timer = window.setTimeout(this.poll, POLL_MS)
  }

  /** The page was hidden or the GPU was lost: what's waiting would time the wrong thing. */
  drop() {
    clearTimeout(this.timer)
    this.timer = 0
    for (const w of this.waiting) this.gl.deleteSync(w.sync)
    this.waiting.length = 0
    this.down.clear()
    this.forget()
  }

  dispose() {
    this.drop()
    this.host.removeEventListener('pointerdown', this.onDown, { capture: true })
    this.host.removeEventListener('pointermove', this.onMove, { capture: true })
    removeEventListener('pointerup', this.onUp, { capture: true })
    removeEventListener('pointercancel', this.onUp, { capture: true })
  }
}

/** Draws and triangles spent on shadows since they were last read. */
const shadows = { calls: 0, tris: 0 }

/** three.js draws the shadows first and then clears its counters, so they're missing from `renderer.info`. Once per
 *  renderer (renderer.ts). */
export function countShadows(renderer: WebGLRenderer) {
  const { shadowMap, info } = renderer
  const render = shadowMap.render.bind(shadowMap)
  shadowMap.render = (...a) => {
    const { calls, triangles } = info.render
    render(...a)
    if (!info.autoReset) return // (not cleared: already in the world's own count)
    shadows.calls += info.render.calls - calls
    shadows.tris += info.render.triangles - triangles
  }
}

export function takeShadows() {
  const s = { ...shadows }
  shadows.calls = shadows.tris = 0
  return s
}

// The frame-cost benchmark (`?bench=<test>` before the #): which part of a 3D scene costs a slow phone the most? Each test
// takes exactly one thing away from today's settings (`current`), on the same road with the same weather and traffic, and
// the picture quality never drops by itself. docs/play-data.md says how to read the results in PostHog.
//
// A run: RUN_MS of normal play (how it feels, and the touch delay), then the world is parked at a few fixed spots and drawn
// over and over as fast as the GPU can go. That second part is the number to compare (`cost_ms`, for one frame): while
// playing, every fast-enough frame reads as 60 fps, and a phone slows its GPU down when there's little to draw.
//
// A world takes part by having `benchAt()`. Nothing here runs without the switch.
import type { WebGLRenderer } from 'three'
import { flag } from './flags'

export const TESTS = [
  { id: 'current', name: 'Current settings' },
  { id: 'shadow', name: 'No sun shadow' },
  { id: 'blend', name: 'Daylight only, no 40% soft light mixed in' },
  { id: 'contact', name: 'No contact shadows' },
  { id: 'walk', name: 'Scene checked once, not every frame' },
  { id: 'edges', name: 'Cheaper smooth edges (FXAA)' },
  { id: 'clouds', name: 'No clouds' },
  { id: 'mist', name: 'No mist' },
  { id: 'trees', name: 'No trees' },
  { id: 'pixels', name: 'Fewer pixels (1.5x)' },
  { id: 'steer', name: 'Steering with no smoothing' },
  { id: 'queue', name: 'Never draw ahead of the GPU' },
  { id: 'targets', name: 'No invisible tap buttons' },
] as const
export type TestId = (typeof TESTS)[number]['id']

const at = TESTS.findIndex((t) => t.id === flag('bench'))
/** The test this page was opened for, or null (always, for her). */
export const BENCH: TestId | null = TESTS[at]?.id ?? null
export const testing = (id: TestId) => BENCH === id

const RUN_MS = 13_000 // (the report leaves the first second out)
/** Frames drawn in a row for one measurement, and measurements per spot (the first one warms up and isn't counted). */
const BURST = 10
const BURSTS = 5

export interface BenchWorld {
  render(): void
  /** Parks the world at spot 0, 1 or 2 (near the start, in the cloud, above it) with nothing left to settle. */
  benchAt?(spot: 0 | 1 | 2): void
}

/** What one frame costs (ms), over the three spots and at each. */
export interface FrameCost {
  cost_ms: number
  cost_start_ms: number
  cost_cloud_ms: number
  cost_top_ms: number
}

const round = (x: number) => Math.round(x * 100) / 100

export class BenchRun {
  private from = NaN
  private spot = 0
  private bursts: number[] = []
  private costs: number[] = []
  private pixel = new Uint8Array(4)
  private card: HTMLElement | null = null

  constructor(private world: BenchWorld, private renderer: WebGLRenderer, private host: HTMLElement, private onCost: (c: FrameCost) => void) {
    document.addEventListener('visibilitychange', this.onShow)
  }

  /** Hiding the page sends the report as it is (perfReport.ts), so a run she comes back to starts over. */
  private onShow = () => {
    if (!document.hidden && !this.card) location.reload()
  }

  /** Call first in every frame. True: the benchmark has this frame, so don't update or draw. */
  step(now: number): boolean {
    if (isNaN(this.from)) this.from = now
    if (now - this.from < RUN_MS) return false
    if (this.card) return true
    if (!this.bursts.length) this.world.benchAt?.(this.spot as 0 | 1 | 2)
    this.bursts.push(this.burst())
    if (this.bursts.length < BURSTS) return true
    const [, ...counted] = this.bursts
    counted.sort((a, b) => a - b)
    this.costs.push((counted[1] + counted[2]) / 2)
    this.bursts = []
    if (++this.spot < 3) return true
    const [start, cloud, top] = this.costs
    const cost = { cost_ms: round((start + cloud + top) / 3), cost_start_ms: round(start), cost_cloud_ms: round(cloud), cost_top_ms: round(top) }
    this.onCost(cost)
    this.show(cost)
    return true
  }

  /** One frame's time when the GPU never waits for the screen. Reading a pixel back waits for everything drawn before it. */
  private burst() {
    const gl = this.renderer.getContext()
    const wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, this.pixel)
    wait()
    const t = performance.now()
    for (let i = 0; i < BURST; i++) this.world.render()
    wait()
    return (performance.now() - t) / BURST
  }

  private show(c: FrameCost) {
    const card = (this.card = document.createElement('div'))
    card.style.cssText = 'position:absolute;inset:0;z-index:30000;display:grid;place-content:center;justify-items:center;gap:16px;padding:24px;background:rgba(43,35,48,.6);color:#fff;font:600 20px/1.35 system-ui;text-align:center;touch-action:manipulation'
    card.addEventListener('pointerdown', (e) => e.stopPropagation())
    const line = (text: string, size: number) => {
      const p = document.createElement('div')
      p.textContent = text
      p.style.fontSize = `${size}px`
      card.append(p)
    }
    line(at ? `Test ${at} of ${TESTS.length - 1}` : 'The one to compare with', 16)
    line(TESTS[at].name, 26)
    line(`${c.cost_ms.toFixed(1)} ms a frame. Sent.`, 18)
    const link = (text: string, id: TestId, color: string) => {
      const url = new URL(location.href)
      url.searchParams.set('bench', id)
      const a = document.createElement('a')
      a.textContent = text
      a.href = url.href
      a.style.cssText = `display:grid;place-items:center;min-width:240px;min-height:64px;border-radius:32px;background:${color};color:#fff;text-decoration:none`
      // (The same link again only differs after the #, if at all: that alone wouldn't load the page afresh.)
      if (id === BENCH) a.onclick = (e) => (e.preventDefault(), location.reload())
      card.append(a)
    }
    const next = TESTS[(at + 1) % TESTS.length]
    link(`Next: ${next.name}`, next.id, '#FF4F9A')
    link('This one again', TESTS[at].id, '#8E7BC9')
    for (const a of card.querySelectorAll('a')) a.style.padding = '0 24px'
    this.host.append(card)
  }

  dispose() {
    document.removeEventListener('visibilitychange', this.onShow)
    this.card?.remove()
  }
}

/** The `queue` test: the next frame isn't started until the GPU has finished the last one, so no frame waits in line
 *  behind another and her finger is at most one picture old. */
export class OneAtATime {
  private gl: WebGL2RenderingContext
  private sync: WebGLSync | null = null

  constructor(renderer: WebGLRenderer) {
    this.gl = renderer.getContext() as WebGL2RenderingContext
  }
  get ready() {
    const { gl, sync } = this
    if (!sync) return true
    if (gl.clientWaitSync(sync, gl.SYNC_FLUSH_COMMANDS_BIT, 0) === gl.TIMEOUT_EXPIRED) return false
    this.dispose()
    return true
  }
  drawn() {
    this.dispose()
    this.sync = this.gl.fenceSync(this.gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
  }
  dispose() {
    if (this.sync) this.gl.deleteSync(this.sync)
    this.sync = null
  }
}

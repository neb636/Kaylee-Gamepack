// One performance report per visit to a 3D scene, on every device and every build: how smooth it was, whether it got worse,
// and roughly why (src/perf-log.ts sends it). View3D feeds it each drawn frame; a new section, leaving, hiding the page or
// a lost GPU ends the report. Counters and one small histogram: nothing is allocated per frame.
//
// Left out, so the numbers mean "while she played": the first second (shaders, first uploads), idle time at the 30 fps
// cap, paused and hidden time. Visits under 5 s aren't reported.
import { logPerf, runMinute, type PerfSummary } from '../../perf-log'
import { onScene, sceneNow } from '../diary'
import { flag } from './flags'

const MIN_S = 5
const SETTLE_MS = 1000
const SLOW_MS = 25
const HITCH_MS = 100
/** Longer than this between two frames isn't a frame: the device slept. */
const GAP_MS = 3000
/** The first and last stretch compared for "did it get worse", in blocks of 10 s. */
const BLOCK_MS = 10_000
const BLOCKS = 3
const LONG_S = 90
/** Frame times in whole ms, up to the longest one counted. */
const BUCKETS = GAP_MS + 1

const LABS = new Set(['lab', 'characters', 'dialogue', 'puppets', 'sections'])
const round = (x: number, to = 10) => Math.round(x * to) / to

export class FrameStats {
  frames = 0
  ms = 0
  private hist = new Uint32Array(BUCKETS)
  private slow = 0
  private hitches = 0
  private worst = 0
  private update = 0
  private render = 0
  private calls = 0
  private tris = 0
  private firstFrames = 0
  private firstMs = 0
  private blockFrames = new Float64Array(BLOCKS)
  private blockMs = new Float64Array(BLOCKS)
  private block = 0

  add(ms: number, update: number, render: number, calls: number, tris: number) {
    this.frames++
    this.ms += ms
    this.hist[Math.min(BUCKETS - 1, Math.round(ms))]++
    if (ms > SLOW_MS) this.slow++
    if (ms > HITCH_MS) this.hitches++
    if (ms > this.worst) this.worst = ms
    this.update += update
    this.render += render
    this.calls += calls
    this.tris += tris
    if (this.firstMs < BLOCK_MS * BLOCKS) {
      this.firstFrames++
      this.firstMs += ms
    }
    if (this.blockMs[this.block] >= BLOCK_MS) {
      this.block = (this.block + 1) % BLOCKS
      this.blockMs[this.block] = this.blockFrames[this.block] = 0
    }
    this.blockMs[this.block] += ms
    this.blockFrames[this.block]++
  }

  private p95() {
    let left = this.frames * 0.95
    for (let i = 0; i < BUCKETS - 1; i++) if ((left -= this.hist[i]) <= 0) return i
    return Math.round(this.worst)
  }

  summary() {
    const n = Math.max(1, this.frames)
    const seconds = this.ms / 1000
    const lastMs = this.blockMs.reduce((a, b) => a + b, 0)
    const lastFrames = this.blockFrames.reduce((a, b) => a + b, 0)
    return {
      seconds: round(seconds),
      fps: round((this.frames * 1000) / Math.max(1, this.ms)),
      frame_p95_ms: this.p95(),
      slow_pct: round((this.slow / n) * 100),
      hitches: this.hitches,
      worst_ms: Math.round(this.worst),
      ...(seconds >= LONG_S ? { fps_first: round((this.firstFrames * 1000) / this.firstMs), fps_last: round((lastFrames * 1000) / lastMs) } : {}),
      update_ms: round(this.update / n, 100),
      render_ms: round(this.render / n, 100),
      calls: Math.round(this.calls / n),
      tris_k: Math.round(this.tris / n / 1000),
    }
  }
}

/** The link's switches that change what's measured or drawn, e.g. `fps=30 dpr=2`. */
const overrides = () => ['fps', 'dpr', 'aa', 'look', 'cam', 'cine', 'debug', 'perf', 'feel'].flatMap((k) => (flag(k) === null ? [] : [`${k}=${flag(k)}`])).join(' ')

export class PerfReport {
  private stats = new FrameStats()
  private scene = sceneNow()
  /** The address while the scene was on screen: by the time a report ends, the page may already say where she went. */
  private link = location.href
  private prev = NaN
  private settleUntil = NaN
  private drops = 0
  private dprStart: number
  private readyMs: number | undefined
  private switches = overrides()
  private offScene: () => void

  /** `since`: when the world began to be built (performance.now()), for how long it took to show. */
  constructor(private dpr: number, private since = performance.now()) {
    this.dprStart = dpr
    this.offScene = onScene(() => {
      const now = sceneNow()
      const old = this.scene
      if (now.place === old.place && now.activity === old.activity && now.section === old.section) {
        this.link = location.href
        return
      }
      this.end(now.place === old.place && now.activity === old.activity ? 'next' : 'away')
      this.scene = now
      this.link = location.href
    })
    document.addEventListener('visibilitychange', this.onHide)
    window.addEventListener('pagehide', this.onLeave)
  }

  private onHide = () => {
    if (document.hidden) this.end('hidden')
  }
  private onLeave = () => this.end('hidden')

  /** A frame was drawn at `now` (the frame loop's timestamp). `counts`: it ran at full rate, with nothing held still. */
  frame(now: number, counts: boolean, update: number, render: number, calls: number, tris: number) {
    if (this.readyMs === undefined) {
      this.readyMs = Math.round(performance.now() - this.since)
      this.settleUntil = now + SETTLE_MS
    }
    const ms = now - this.prev
    this.prev = counts ? now : NaN
    if (counts && ms < GAP_MS && now > this.settleUntil) this.stats.add(ms, update, render, calls, tris)
  }

  /** Nothing is being drawn (paused): the next frame starts a fresh interval. */
  skip() {
    this.prev = NaN
  }

  /** The engine gave up some of the picture to keep up (a lower pixel ratio, cheaper edges). */
  quality(dpr: number) {
    this.drops++
    this.dpr = dpr
  }

  /** Sends what was measured, if it's enough to mean something, and starts again. */
  end(ended: PerfSummary['ended']) {
    const { stats, scene, drops, dprStart } = this
    this.prev = NaN
    if (stats.frames === 0) return
    this.stats = new FrameStats()
    this.drops = 0
    this.dprStart = this.dpr
    if (stats.ms < MIN_S * 1000 || LABS.has(scene.place)) return
    const ready = this.readyMs
    this.readyMs = 0 // only the first report says how long the world took to build
    logPerf({
      ...scene,
      ...stats.summary(),
      run_minute: runMinute(),
      quality_drops: drops,
      dpr_start: dprStart,
      dpr_end: this.dpr,
      ...(ready ? { ready_ms: ready } : {}),
      ...(this.switches ? { overrides: this.switches } : {}),
      ended,
      link: this.link,
    })
  }

  dispose() {
    this.end('away')
    this.offScene()
    document.removeEventListener('visibilitychange', this.onHide)
    window.removeEventListener('pagehide', this.onLeave)
  }
}

// One performance report per visit to a 3D scene, on every device and every build: how smooth it was, whether it got worse,
// and roughly why (src/perf-log.ts sends it). View3D feeds it each drawn frame; a new section, leaving, hiding the page or
// a lost GPU ends the report. Counters and one small histogram: nothing is allocated per frame.
//
// Left out, so the numbers mean "while she played": idle time at the 30 fps cap, paused and hidden time, and the first
// second (shaders, first uploads), which has its own number. Visits under 5 s aren't reported.
//
// Frame times say how often we asked for a frame, not when it was ready: gpuWatch.ts times the GPU and the touch.
import { logPerf, runMinute, type PerfSummary } from '../../perf-log'
import { onScene, sceneNow } from '../diary'
import { flag } from './flags'
import { takeShadows, type DelaySink, type GpuWatch } from './gpuWatch'
import { profileOn } from './profile'

const MIN_S = 5
const SETTLE_MS = 1000
const SLOW_MS = 25
const HITCH_MS = 100
/** A frame this long is a freeze you can feel. Counted from the very first frame, which the other numbers leave out. */
const FREEZE_MS = 50
/** Longer than this between two frames isn't a frame: the device slept. */
const GAP_MS = 3000
/** The first and last stretch compared for "did it get worse", in blocks of 10 s. */
const BLOCK_MS = 10_000
const BLOCKS = 3
const LONG_S = 90
/** Frame times in whole ms, up to the longest one counted. */
const BUCKETS = GAP_MS + 1
/** The frame that ends idling comes 33 ms after the one before it; longer than this and it was late. */
const WAKE_MS = 50
/** Fewer samples than this is luck, not a measurement. */
const MIN_SAMPLES = 5

const LABS = new Set(['lab', 'characters', 'dialogue', 'puppets', 'sections'])
const round = (x: number, to = 10) => Math.round(x * to) / to

/** How long things took, in whole ms. */
class Times {
  private hist = new Uint32Array(BUCKETS)
  n = 0
  add(ms: number) {
    this.n++
    this.hist[Math.max(0, Math.min(BUCKETS - 1, Math.round(ms)))]++
  }
  /** The time that `share` of them stayed within. */
  within(share: number) {
    let left = this.n * share
    for (let i = 0; i < BUCKETS - 1; i++) if ((left -= this.hist[i]) <= 0) return i
    return BUCKETS - 1
  }
}

export class FrameStats implements DelaySink {
  frames = 0
  ms = 0
  private times = new Times()
  private gpu = new Times()
  private touch = new Times()
  private touchWorst = 0
  private low = Infinity
  private secondMs = 0
  private secondFrames = 0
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

  add(ms: number, update: number, render: number, calls: number, tris: number, touching = false) {
    this.frames++
    this.ms += ms
    this.times.add(ms)
    if (touching && ms > this.touchWorst) this.touchWorst = ms
    if (ms > SLOW_MS) this.slow++
    if (ms > HITCH_MS) this.hitches++
    if (ms > this.worst) this.worst = ms
    this.secondMs += ms
    this.secondFrames++
    if (this.secondMs >= 1000) {
      this.low = Math.min(this.low, (this.secondFrames * 1000) / this.secondMs)
      this.secondMs = this.secondFrames = 0
    }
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

  delay(gpu: number, touch?: number) {
    this.gpu.add(gpu)
    if (touch !== undefined) this.touch.add(touch)
  }

  summary() {
    const n = Math.max(1, this.frames)
    const seconds = this.ms / 1000
    const lastMs = this.blockMs.reduce((a, b) => a + b, 0)
    const lastFrames = this.blockFrames.reduce((a, b) => a + b, 0)
    return {
      seconds: round(seconds),
      fps: round((this.frames * 1000) / Math.max(1, this.ms)),
      ...(this.low < Infinity ? { fps_low: round(this.low) } : {}),
      frame_p95_ms: this.times.within(0.95),
      slow_pct: round((this.slow / n) * 100),
      hitches: this.hitches,
      worst_ms: Math.round(this.worst),
      ...(seconds >= LONG_S ? { fps_first: round((this.firstFrames * 1000) / this.firstMs), fps_last: round((lastFrames * 1000) / lastMs) } : {}),
      ...(this.gpu.n >= MIN_SAMPLES ? { gpu_ms: this.gpu.within(0.5), gpu_p95_ms: this.gpu.within(0.95) } : {}),
      ...(this.touch.n >= MIN_SAMPLES ? { touch_ms: this.touch.within(0.5), touch_p95_ms: this.touch.within(0.95) } : {}),
      ...(this.touchWorst ? { touch_worst_ms: Math.round(this.touchWorst) } : {}),
      update_ms: round(this.update / n, 100),
      render_ms: round(this.render / n, 100),
      calls: Math.round(this.calls / n),
      tris_k: Math.round(this.tris / n / 1000),
    }
  }
}

/** The link's switches that change what's measured or drawn, e.g. `fps=30 dpr=2`. */
const overrides = () =>
  [...['fps', 'dpr', 'aa', 'look', 'cam', 'cine', 'debug', 'perf', 'feel'].flatMap((k) => (flag(k) === null ? [] : [`${k}=${flag(k)}`])), ...(profileOn ? ['profile=1'] : [])].join(' ')

export class PerfReport {
  private stats = new FrameStats()
  private scene = sceneNow()
  /** The address while the scene was on screen: by the time a report ends, the page may already say where she went. */
  private link = location.href
  private prev = NaN
  /** The last frame at the idle cap: the next full-rate one answers her finger, and a stall there is felt. */
  private idled = NaN
  private startWorst = 0
  private settleUntil = NaN
  private drops = 0
  private freezes = 0
  private dprStart: number
  /** Null once it has been reported: only the first report says how long the world took to build. */
  private readyMs: number | null | undefined
  private switches = overrides()
  private offScene: () => void
  /** The shadows' draws and triangles in the last frame (the deep profile adds them to the world's, profile.ts). */
  shadowCalls = 0
  shadowTris = 0
  /** Also gets the GPU and touch delays (the deep profile). */
  tap: DelaySink | null = null
  /** This section's stats and the tap: a fence still waiting when the section ends reports to the section it timed. */
  private both = this.tee(this.stats)
  private tee(stats: FrameStats): DelaySink {
    return {
      delay: (gpu, touch) => {
        stats.delay(gpu, touch)
        this.tap?.delay(gpu, touch)
      },
    }
  }

  /** `since`: when the world began to be built (performance.now()), for how long it took to show. */
  constructor(private dpr: number, private since = performance.now(), private gpu?: GpuWatch) {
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
    const { prev, idled } = this
    this.prev = counts ? now : NaN
    this.idled = counts ? NaN : now
    const shadow = takeShadows()
    this.shadowCalls = shadow.calls
    this.shadowTris = shadow.tris
    if (!counts) {
      this.gpu?.forget()
      return
    }
    const woke = now - idled > WAKE_MS
    const from = woke ? idled : prev
    const ms = now - from
    if (ms > FREEZE_MS && ms < GAP_MS) this.freezes++
    if (from < this.settleUntil) {
      if (ms < GAP_MS) this.startWorst = Math.max(this.startWorst, ms)
    } else if (ms < GAP_MS) this.stats.add(ms, update, render, calls + shadow.calls, tris + shadow.tris, this.gpu?.touchedSince(from))
    if (now > this.settleUntil) this.gpu?.drawn(this.tap ? this.both : this.stats)
    else this.gpu?.forget()
  }

  /** Nothing is being drawn (paused): the next frame starts a fresh interval. */
  skip() {
    this.prev = this.idled = NaN
    this.gpu?.forget()
  }

  /** The engine gave up some of the picture to keep up (a lower pixel ratio, cheaper edges). */
  quality(dpr: number) {
    this.drops++
    this.dpr = dpr
  }

  /** Sends what was measured, if it's enough to mean something, and starts again. */
  end(ended: PerfSummary['ended']) {
    // (The last section's report first, if it's still waiting: the page may be going away.)
    this.send()
    const { stats, scene, drops, dprStart, freezes } = this
    this.prev = this.idled = NaN
    if (ended === 'hidden' || ended === 'gpu_lost') this.gpu?.drop()
    if (stats.frames === 0) return
    this.stats = new FrameStats()
    this.both = this.tee(this.stats)
    this.drops = this.freezes = 0
    this.dprStart = this.dpr
    if (stats.ms < MIN_S * 1000 || LABS.has(scene.place)) return
    const ready = this.readyMs
    this.readyMs = null
    const summary: PerfSummary = {
      ...scene,
      ...stats.summary(),
      run_minute: runMinute(),
      quality_drops: drops,
      freezes,
      dpr_start: dprStart,
      dpr_end: this.dpr,
      ...(typeof ready === 'number' ? { ready_ms: ready, start_worst_ms: Math.round(this.startWorst) } : {}),
      ...(this.switches ? { overrides: this.switches } : {}),
      ended,
      link: this.link,
    }
    // A new section begins in the middle of the game's own frame: save and send after it, or the report itself is one
    // of the ride's slowest frames. Leaving or hiding the page can't wait.
    this.waiting = summary
    if (ended === 'next') this.sendSoon = setTimeout(this.send)
    else this.send()
  }

  private waiting: PerfSummary | null = null
  private sendSoon: ReturnType<typeof setTimeout> | undefined
  private send = () => {
    clearTimeout(this.sendSoon)
    const { waiting } = this
    this.waiting = null
    if (waiting) logPerf(waiting)
  }

  dispose() {
    this.end('away')
    this.gpu?.dispose()
    this.offScene()
    document.removeEventListener('visibilitychange', this.onHide)
    window.removeEventListener('pagehide', this.onLeave)
  }
}

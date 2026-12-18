// `?profile=1`: the deep profile, for a long test on a real device (the user's 20 minutes through every 3D level on a slow
// iPad, 2026-12-17). perf_report (perfReport.ts) says how one visit went, in one line; this says what happened, every
// 10 seconds, to PostHog:
//
//   perf_profile_device  once per launch: the GPU's name, its limits, the screen, the cores, how the page was opened
//                        (`nav_type: reload` after iOS threw the tab away to free memory)
//   perf_profile_tick    every 10 s in a 3D scene: frame times (percentiles and a histogram), our JavaScript vs the GPU,
//                        draws and triangles (shadows too), pixel ratio and edge smoothing, the canvas size, textures and
//                        geometries alive on the GPU (growing across scenes = a leak), shader compiles, the GPU and touch
//                        delays, how long a finger was down, and the six slowest frames with what was going on
//   perf_profile_load    each 3D scene's build: making the world, compiling its shaders, the first drawing out of sight
//   perf_profile_event   the engine giving up quality to keep up, a resize, the GPU lost, the page hidden or back
//
// `run` (one launch) and `profile_s` (seconds since the profile began) put them in order; docs/play-data.md has the
// queries. The tab remembers the switch (sessionStorage), so section links that rewrite the address keep it on. Only builds
// that send performance at all (sendsPerf: PR previews and the live site), never a local one: only a real device's
// numbers mean anything. Nothing here touches what's drawn; per frame it's a few sums and one histogram slot.
import type { WebGLRenderer } from 'three'
import posthog, { sendsPerf } from '../../posthog'
import { build, commit, perfContext, refreshHz, runMinute } from '../../perf-log'
import { onScene, sceneNow } from '../diary'
import { flag } from './flags'
import type { DelaySink } from './gpuWatch'

const KEY = 'gamepack.profile'
const TICK_MS = 10_000
/** Longer than this between two frames isn't a frame: the device slept. */
const GAP_MS = 3000
/** Frames this long go on the tick's list of the slowest, with what was going on. */
const LIST_MS = 33
const LIST = 6
/** Whole ms up to the longest interval counted, so a 1.5 s freeze reads as 1.5 s. */
const BUCKETS = GAP_MS + 1
/** The frame that ends idling comes 33 ms after the one before it; longer than this and it was late (as perfReport.ts). */
const WAKE_MS = 50
const round = (x: number, to = 10) => Math.round(x * to) / to

function switchedOn(): boolean {
  if (!sendsPerf) return false
  const f = flag('profile')
  try {
    if (f === '1') sessionStorage.setItem(KEY, '1')
    if (f === '0') sessionStorage.removeItem(KEY)
    return sessionStorage.getItem(KEY) === '1'
  } catch {
    return f === '1'
  }
}

/** This tab is being profiled. */
export const profileOn = switchedOn()
const began = performance.now()
const sinceStart = () => round((performance.now() - began) / 1000)

type Scene = { place: string; activity: string; section: string }
const sceneKey = (s: Scene) => `${s.place}/${s.activity}/${s.section}`

function send(event: string, props: Record<string, unknown>, closing = false) {
  posthog.capture(event, { ...perfContext(), profile_s: sinceStart(), run_minute: runMinute(), ...props }, closing ? { send_instantly: true, transport: 'sendBeacon' } : undefined)
}

/** The review page's profile card reads how long each scene was played in this build (scripts/review-profile.mjs). */
function remember(scene: string, seconds: number) {
  try {
    type Played = { commit?: string; at: number; s: Record<string, number> }
    const all = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, Played>
    const kept = all[build]
    const mine: Played = kept?.s && kept.commit === commit ? kept : { commit, at: Date.now(), s: {} }
    mine.s[scene] = round((mine.s[scene] ?? 0) + seconds)
    mine.at = Date.now()
    all[build] = mine
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    // Storage full or blocked: PostHog still has it.
  }
}

let deviceSent = false
function sendDevice(renderer: WebGLRenderer) {
  if (deviceSent) return
  deviceSent = true
  const gl = renderer.getContext()
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  send('perf_profile_device', {
    gpu: info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER)),
    gpu_vendor: info ? String(gl.getParameter(info.UNMASKED_VENDOR_WEBGL)) : String(gl.getParameter(gl.VENDOR)),
    max_texture: gl.getParameter(gl.MAX_TEXTURE_SIZE),
    max_renderbuffer: gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
    cores: navigator.hardwareConcurrency ?? null,
    device_memory_gb: (navigator as { deviceMemory?: number }).deviceMemory ?? null,
    device_pixel_ratio: devicePixelRatio,
    window: `${innerWidth}x${innerHeight}`,
    user_agent: navigator.userAgent,
    nav_type: nav?.type ?? null,
    refresh_hz: refreshHz() || null,
  })
}

/** Frame times in whole ms, for percentiles without sorting. */
class Hist {
  private h = new Uint32Array(BUCKETS)
  n = 0
  max = 0
  add(ms: number) {
    this.n++
    if (ms > this.max) this.max = ms
    this.h[Math.max(0, Math.min(BUCKETS - 1, Math.round(ms)))]++
  }
  at(share: number) {
    let left = this.n * share
    for (let i = 0; i < BUCKETS - 1; i++) if ((left -= this.h[i]) <= 0) return i
    return BUCKETS - 1
  }
  clear() {
    this.h.fill(0)
    this.n = this.max = 0
  }
}

/** The frame-time histogram's edges (ms): ≤17 is a 60 fps frame, ≤33 a 30 fps one. */
const EDGES = [17, 25, 33, 50, 100, 250] as const

interface Slow {
  at_s: number
  ms: number
  upd: number
  rnd: number
  calls: number
  tris_k: number
  compiles: number
  finger: boolean
  /** The world's own line (perfNote) as the slow frame ended: read only then, so there's no string per frame. */
  note_after: string
}

export class Profiler implements DelaySink {
  private scene: Scene = sceneNow()
  private windowAt = performance.now()
  private frames = new Hist()
  private gpu = new Hist()
  private touch = new Hist()
  private bins = new Uint32Array(EDGES.length + 1)
  private ms = 0
  private idle = 0
  private fingerMs = 0
  private upd = 0
  private updMax = 0
  private rnd = 0
  private rndMax = 0
  private calls = 0
  private callsMax = 0
  private tris = 0
  private trisMax = 0
  private compiles = 0
  private qualityChanges = 0
  private slow: Slow[] = []
  private prev = NaN
  /** The last frame at the idle cap: the next full-rate one answers her finger, and a stall there is felt. */
  private idled = NaN
  private prevPrograms = -1
  /** The last frame's work: the next frame's arrival says what it cost. */
  private last = { upd: 0, rnd: 0, calls: 0, tris: 0, finger: false, compiles: 0 }
  private dpr = 0
  private msaa = true
  private ticks = 0
  /** Nothing drawn (a film over the world): the window closed when it paused and opens again on the next frame. */
  private paused = false
  private offScene: () => void

  constructor(private renderer: WebGLRenderer, private view: string) {
    sendDevice(renderer)
    this.offScene = onScene(() => {
      const now = sceneNow()
      if (sceneKey(now) === sceneKey(this.scene)) return
      this.flush('scene')
      this.scene = now
    })
    document.addEventListener('visibilitychange', this.onVisibility)
    window.addEventListener('pagehide', this.onLeave)
  }

  private onVisibility = () => {
    if (document.hidden) this.flush('hidden', true)
    else {
      // (The time it was hidden isn't play.)
      this.prev = this.idled = NaN
      this.windowAt = performance.now()
    }
    this.event('page', { what: document.hidden ? 'hidden' : 'visible' }, document.hidden)
  }
  private onLeave = () => this.flush('hidden', true)

  /** How the scene was built: View3D's own timings (ms). */
  loaded(t: { make_ms: number; compile_ms: number; prime_ms: number; ready_ms: number }) {
    const { memory, programs } = this.renderer.info
    send('perf_profile_load', { ...this.scene, view: this.view, ...t, programs: programs?.length ?? 0, textures: memory.textures, geometries: memory.geometries })
  }

  /** Something the engine did: `quality` (a cheaper picture to keep up), `resize`, `gpu_lost`, `page`. */
  event(kind: string, props: Record<string, unknown> = {}, closing = false) {
    if (kind === 'quality') this.qualityChanges++
    send('perf_profile_event', { ...this.scene, view: this.view, kind, ...props }, closing)
  }

  /** The edge smoothing and pixel ratio now (they change when the engine gives up quality). */
  look(dpr: number, msaa: boolean) {
    this.dpr = dpr
    this.msaa = msaa
  }

  /** Nothing is being drawn (paused): the next frame starts a fresh interval. */
  skip() {
    this.prev = this.idled = NaN
    if (this.paused) return
    this.flush('paused')
    this.paused = true
  }

  delay(gpu: number, touch?: number) {
    this.gpu.add(gpu)
    if (touch !== undefined) this.touch.add(touch)
  }

  /** A frame was drawn at `now` (the frame loop's timestamp). `counts`: it ran at full rate (not idling at the cap). */
  frame(now: number, counts: boolean, upd: number, rnd: number, calls: number, tris: number, programs: number, finger: boolean, note: () => string) {
    if (this.paused) {
      this.paused = false
      this.windowAt = performance.now()
    }
    const compiled = this.prevPrograms >= 0 && programs > this.prevPrograms ? programs - this.prevPrograms : 0
    this.prevPrograms = programs
    this.compiles += compiled
    const { prev, idled, last } = this
    this.prev = counts ? now : NaN
    this.idled = counts ? NaN : now
    // Waking from the idle cap: the wait after the last idle frame counts when it was late (a tap that stalled).
    const from = counts && now - idled > WAKE_MS ? idled : prev
    if (!counts) this.idle++
    else if (!Number.isNaN(from)) {
      const ms = now - from
      if (ms < GAP_MS) {
        this.frames.add(ms)
        this.ms += ms
        let b = 0
        while (b < EDGES.length && ms > EDGES[b]) b++
        this.bins[b]++
        if (last.finger) this.fingerMs += ms
        this.upd += last.upd
        this.rnd += last.rnd
        this.calls += last.calls
        this.tris += last.tris
        if (last.upd > this.updMax) this.updMax = last.upd
        if (last.rnd > this.rndMax) this.rndMax = last.rnd
        if (last.calls > this.callsMax) this.callsMax = last.calls
        if (last.tris > this.trisMax) this.trisMax = last.tris
        if (ms > LIST_MS && (this.slow.length < LIST || ms > this.slow[LIST - 1].ms)) {
          this.slow.push({ at_s: sinceStart(), ms: Math.round(ms), upd: round(last.upd), rnd: round(last.rnd), calls: last.calls, tris_k: Math.round(last.tris / 1000), compiles: last.compiles, finger: last.finger, note_after: note() })
          this.slow.sort((a, b) => b.ms - a.ms)
          if (this.slow.length > LIST) this.slow.length = LIST
        }
      }
    }
    last.upd = upd
    last.rnd = rnd
    last.calls = calls
    last.tris = tris
    last.finger = finger
    last.compiles = compiled
    if (performance.now() - this.windowAt >= TICK_MS) this.flush('tick')
  }

  /** Sends the last 10 seconds (or what there is of them) and starts again. */
  flush(why: 'tick' | 'scene' | 'hidden' | 'paused' | 'gone', closing = false) {
    const wall = (performance.now() - this.windowAt) / 1000
    const { frames: f, gpu, touch, bins } = this
    const n = f.n
    // (A tick with only idle frames still goes: the scene was on screen, resting at the 30 fps cap with nothing moving.)
    if (n > 0 || this.idle > 0) {
      const heap = (performance as { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize
      const { memory, programs } = this.renderer.info
      const gl = this.renderer.getContext()
      const k = Math.max(1, n)
      send('perf_profile_tick', {
        ...this.scene,
        view: this.view,
        why,
        first: this.ticks === 0,
        wall_s: round(wall),
        frames: n,
        idle_frames: this.idle,
        ...(n > 0
          ? {
              fps: round((n * 1000) / Math.max(1, this.ms)),
              frame_p50_ms: f.at(0.5),
              frame_p90_ms: f.at(0.9),
              frame_p95_ms: f.at(0.95),
              frame_p99_ms: f.at(0.99),
              frame_max_ms: Math.round(f.max),
              slow_pct: round(((n - bins[0] - bins[1]) / k) * 100), // over 25 ms, as perf_report counts them
              ...Object.fromEntries(EDGES.map((e, i) => [`frames_le${e}`, bins[i]])),
              frames_gt250: bins[EDGES.length],
              update_ms: round(this.upd / k, 100),
              update_max_ms: round(this.updMax),
              render_ms: round(this.rnd / k, 100),
              render_max_ms: round(this.rndMax),
              js_pct: round(((this.upd + this.rnd) / Math.max(1, this.ms)) * 100),
              calls: Math.round(this.calls / k),
              calls_max: this.callsMax,
              tris_k: Math.round(this.tris / k / 1000),
              tris_max_k: Math.round(this.trisMax / 1000),
            }
          : {}),
        dpr: this.dpr,
        msaa: this.msaa,
        canvas: `${gl.drawingBufferWidth}x${gl.drawingBufferHeight}`,
        pixels_m: round((gl.drawingBufferWidth * gl.drawingBufferHeight) / 1e6, 100),
        quality_changes: this.qualityChanges,
        compiles: this.compiles,
        programs: programs?.length ?? 0,
        textures: memory.textures,
        geometries: memory.geometries,
        ...(gpu.n ? { gpu_ms: gpu.at(0.5), gpu_p95_ms: gpu.at(0.95), gpu_max_ms: Math.round(gpu.max), gpu_samples: gpu.n } : {}),
        ...(touch.n ? { touch_ms: touch.at(0.5), touch_p95_ms: touch.at(0.95), touch_max_ms: Math.round(touch.max), touch_samples: touch.n } : {}),
        finger_pct: round((this.fingerMs / Math.max(1, this.ms)) * 100),
        ...(heap ? { heap_mb: Math.round(heap / 1e6) } : {}),
        slowest: this.slow,
      }, closing)
      remember(sceneKey(this.scene), wall)
      this.ticks++
    }
    this.windowAt = performance.now()
    f.clear()
    gpu.clear()
    touch.clear()
    bins.fill(0)
    this.ms = this.idle = this.fingerMs = this.upd = this.updMax = this.rnd = this.rndMax = 0
    this.calls = this.callsMax = this.tris = this.trisMax = this.compiles = this.qualityChanges = 0
    this.slow = []
    if (why === 'hidden') this.prev = this.idled = NaN
  }

  dispose() {
    this.flush('gone')
    this.offScene()
    document.removeEventListener('visibilitychange', this.onVisibility)
    window.removeEventListener('pagehide', this.onLeave)
  }
}

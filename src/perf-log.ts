// Where a 3D scene's performance report goes (src/world/engine3d/perfReport.ts measures it): to PostHog as `perf_report`,
// and into this browser's storage, where a PR's review page reads it. Previews, review pages and the live site share one
// web address, so they share storage: the review page's "New vs live" card fills itself in from here
// (scripts/review-scenes.mjs) with no login and no waiting for PostHog. docs/play-data.md says how to read the event.
//
// Loaded at startup (main.tsx), before a section rewrites the address bar: `entry` is the link this launch came from.
import posthog, { reviewOf, sendsPerf } from './posthog'

const KEY = 'gamepack.perf'
const KEEP = 120

/** One of a visit's slowest frames, and the work the screen was waiting on. */
export interface SlowFrame {
  /** Seconds into the visit. */
  at: number
  ms: number
  /** Our JavaScript. Both small in a long frame: it waited on the GPU or the browser. */
  update_ms: number
  render_ms: number
  calls: number
  tris_k: number
  dpr: number
  /** Shaders compiled in it. */
  compiled: number
  finger: boolean
  /** The world's own note just after it: where she is, how fast (World3D.perfNote). */
  note?: string
}

/** What one visit to one 3D scene measured. */
export interface PerfSummary {
  place: string
  activity: string
  section: string
  seconds: number
  run_minute: number
  fps: number
  frame_p95_ms: number
  slow_pct: number
  hitches: number
  worst_ms: number
  /** The slowest single second: a short stutter hardly moves `fps`. */
  fps_low?: number
  /** From asking for a frame to the GPU finishing it, and from her finger to that (engine3d/gpuWatch.ts). */
  gpu_ms?: number
  gpu_p95_ms?: number
  touch_ms?: number
  touch_p95_ms?: number
  /** The longest frame with a finger on the world or just off it. */
  touch_worst_ms?: number
  fps_first?: number
  fps_last?: number
  quality_drops: number
  /** Frames over 50 ms, from the very first one on. */
  freezes: number
  dpr_start: number
  dpr_end: number
  update_ms: number
  render_ms: number
  calls: number
  tris_k: number
  ready_ms?: number
  /** The longest frame of the first second, which the other numbers leave out. */
  start_worst_ms?: number
  overrides?: string
  /** The slowest frames, in play order. Only where a build is being judged (`timesLag`, posthog.ts). */
  slow_frames?: SlowFrame[]
  ended: 'next' | 'away' | 'hidden' | 'gpu_lost'
  link: string
}

/** One line of the phone's own copy: the newest visit per build, link and scene. scripts/review-scenes.mjs reads it. */
export interface PerfEntry {
  build: string
  /** The PR's commit this build came from: a newer push makes the number old (scripts/review-scenes.mjs). */
  commit?: string
  entry: string
  scene: string
  run: string
  /** The scene's place in its launch: the review page shows the first one a link opened. */
  n: number
  at: number
  seconds: number
  fps: number
  drops: number
  gpu?: number
  touch?: number
  freeze?: number
  verdict: Verdict | null
  hz: number
}

/** Two frames: the picture on screen is old by then, however many a second we ask for. */
const GPU_BEHIND_MS = 33

export type Verdict = 'smooth' | 'ok' | 'rough'

/** `main`, `pr-767`, or `local` (a build served from anywhere else). */
export const buildOf = (base: string, pathname = '/') =>
  base.match(/\/pr-preview\/(pr-\d+)\/$/)?.[1] ?? (base !== '/' && pathname.startsWith(base) ? 'main' : 'local')

const commit = import.meta.env.VITE_COMMIT?.slice(0, 9)
const build = buildOf(import.meta.env.BASE_URL, location.pathname)
const run = Math.random().toString(36).slice(2, 8)
const entry = location.hash
const launched = performance.now()

/** Minutes since the app opened: a device that has been playing for a while is warm, and a warm one is slower. */
export const runMinute = () => Math.floor((performance.now() - launched) / 60_000)

// How often the screen asks for a frame, measured once at launch while there's no 3D to slow it down. 30 is an iPhone
// in Low Power Mode (Safari halves the rate for every page), which would otherwise look like a terrible regression.
let hz = 0
const ticks: number[] = []
const sample = (now: number) => {
  ticks.push(now)
  if (ticks.length <= 60) requestAnimationFrame(sample)
  else {
    const gaps = ticks.slice(1).map((t, i) => t - ticks[i]).sort((a, b) => a - b)
    const raw = 1000 / gaps[12] // a quick one, not the quickest: startup makes some late
    hz = [30, 60, 90, 120].find((r) => Math.abs(r - raw) < r * 0.12) ?? Math.round(raw)
  }
}
if (!navigator.webdriver) requestAnimationFrame(sample)

/** The browser's launch cadence, before it has a 3D scene to draw. Zero until the sample is ready. */
export const refreshHz = () => hz

/** Was it smooth? Null when the numbers say nothing about the build: Low Power Mode, or a link that fixes the frame
 *  rate or the picture's quality. */
export function verdictOf(s: Pick<PerfSummary, 'fps' | 'slow_pct' | 'quality_drops' | 'gpu_ms' | 'overrides'>, refresh: number): Verdict | null {
  if ((refresh > 0 && refresh <= 32) || /\b(fps|dpr|aa|cam|cine)=/.test(s.overrides ?? '')) return null
  if (s.fps < 45 || s.slow_pct >= 15) return 'rough'
  return s.fps >= 55 && s.slow_pct < 5 && s.quality_drops === 0 && (s.gpu_ms ?? 0) < GPU_BEHIND_MS ? 'smooth' : 'ok'
}

const device = () => {
  if (/iPhone/.test(navigator.userAgent)) return 'iphone'
  // (An iPad says it's a Mac; a Mac has no touch screen.)
  if (/iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) return 'ipad'
  return /Mac/.test(navigator.userAgent) ? 'mac' : 'other'
}

let sent = 0

function keep(e: PerfEntry) {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    let list = Array.isArray(saved) ? (saved as PerfEntry[]) : []
    const same = (o: PerfEntry) => o.build === e.build && o.entry === e.entry && o.scene === e.scene
    const old = list.find(same)
    if (old && old.run === e.run) {
      // Back in the same scene in the same launch: the longer visit says more, in the first one's place.
      if (old.seconds > e.seconds) return
      e = { ...e, n: old.n }
    }
    list = list.filter((o) => !same(o))
    list.push(e)
    localStorage.setItem(KEY, JSON.stringify(list.slice(-KEEP)))
  } catch {
    // Storage full or blocked: PostHog still gets it.
  }
}

/** A scene's visit ended. */
export function logPerf(s: PerfSummary) {
  const verdict = verdictOf(s, hz)
  keep({
    build, commit, entry, run, n: sent++, at: Date.now(), verdict, hz,
    scene: `${s.place}/${s.activity}/${s.section}`, seconds: s.seconds, fps: s.fps, drops: s.quality_drops,
    gpu: s.gpu_ms, touch: s.touch_ms, freeze: s.touch_worst_ms,
  })
  if (!sendsPerf) return
  posthog.capture('perf_report', {
    ...s,
    run,
    build,
    commit,
    ...(reviewOf ? { review: reviewOf } : {}),
    device: device(),
    screen: `${screen.width}x${screen.height}`,
    standalone: matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true,
    refresh_hz: hz || null,
    verdict,
    // Usually sent while the page is closing, when posthog-js has already emptied its queue for the last time.
  }, { send_instantly: true, transport: 'sendBeacon' })
}

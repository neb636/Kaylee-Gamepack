// Who is playing right now (docs/play-data.md). A device belongs to her or to a tester (src/posthog.ts), but they swap:
// she plays on the laptop, and the iPad gets tested. The pill on the home screen (shell/PlayingPill.tsx) says so, inside
// the page, because a Home Screen app has no address bar and no second copy with its own link.
//
// The switch ends by itself after half an hour without a touch: a forgotten one must not spoil her numbers, or lose them.

export type Who = 'her' | 'tester'

interface Switch {
  who: Who
  /** The last touch (ms since 1970). */
  touched: number
}

const KEY = 'gamepack.playing'
/** This long without a touch, and the device is its owner's again. */
const ENDS_AFTER = 30 * 60_000
/** A touch is saved this often at most. */
const SAVE_EVERY = 60_000

function read(): Switch | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Switch> | null
    if (!saved || (saved.who !== 'her' && saved.who !== 'tester') || typeof saved.touched !== 'number') return null
    return { who: saved.who, touched: saved.touched }
  } catch {
    return null
  }
}

function save(who: Who) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ who, touched: Date.now() } satisfies Switch))
  } catch {
    // Storage blocked: the device stays its owner's.
  }
}

/** The device is its owner's again, from the next launch. */
export function clearSwitch() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Storage blocked: there was no switch.
  }
}

/** Who the switch says is playing, or null: nobody switched, or nobody has touched it for half an hour. */
export function readSwitch(): Who | null {
  const s = read()
  return s && Math.abs(Date.now() - s.touched) < ENDS_AFTER ? s.who : null
}

/** Hands the device over. PostHog's setup is fixed at launch, so the page starts again. */
export function switchTo(who: Who, owner: Who) {
  if (who === owner) clearSwitch()
  else save(who)
  location.reload()
}

/** Keeps this page in step with the switch it started with (`now`): touches keep it going, and when it has ended, or
 *  another tab changed it, the page starts again. */
export function watchSwitch(now: Who | null) {
  if (!now) clearSwitch() // one that ended while the app was closed
  let savedAt = Date.now()
  let leaving = false
  const inStep = () => {
    if (leaving || readSwitch() === now) return !leaving
    leaving = true
    if (!readSwitch()) clearSwitch()
    location.reload()
    return false
  }
  const touched = () => {
    if (!now || !inStep() || Date.now() - savedAt < SAVE_EVERY) return
    savedAt = Date.now()
    save(now)
  }
  addEventListener('pointerdown', touched, { capture: true, passive: true })
  addEventListener('keydown', touched, { capture: true, passive: true })
  addEventListener('storage', (e) => (e.key === KEY || e.key === null) && inStep())
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && inStep())
}

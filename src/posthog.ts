import posthog, { type BeforeSendFn } from 'posthog-js'
import { keepOffline, startOutbox } from './analytics-outbox'
import { clearSwitch, readSwitch, watchSwitch, type Who } from './playing'
import { reportStorage } from './storage-report'

const apiKey = import.meta.env.VITE_POSTHOG_KEY
const apiHost = import.meta.env.VITE_POSTHOG_HOST
const enabledForBuild = import.meta.env.VITE_POSTHOG_ENABLED === 'true'

export const isPostHogEnabled = enabledForBuild && Boolean(apiKey && apiHost)

/** PR previews (`VITE_POSTHOG_ENABLED=perf`) send `perf_report` and nothing else: no play, no errors, no flags. For
 *  everything else here a preview still counts as a build without PostHog (`isPostHogEnabled` is false). */
const perfOnly = import.meta.env.VITE_POSTHOG_ENABLED === 'perf' && Boolean(apiKey && apiHost)
/** This build sends performance reports (src/perf-log.ts). */
export const sendsPerf = isPostHogEnabled || perfOnly

// Who is playing (docs/play-data.md). The game is built for one child: her devices are the target audience, and their
// play data decides what gets built, fixed or retired. Testers (the user's own devices) send errors and performance reports only.
//   ?target_audience=1 / ?target_audience=0   tags or untags this browser as hers
//   ?tester=1 / ?tester=0                      tags or untags this browser as a tester's
// The tag is whose device it is. Who is playing on it right now can differ: the pill on the home screen (src/playing.ts).
// Her iPad was found in the data before there was a tag (2026-11-21): its anonymous ids tag it on its next launch.
const TARGET_AUDIENCE_IDS = new Set([
  '01a1d15e-e84c-7f57-9643-727cd59f29e5', // her iPad's Home Screen app, since 2026-11-12
  '01a17bf5-be61-78c6-96d3-10f54e01ffb3', // her iPad in Safari, 2026-10-27 to 2026-11-12
])
const TARGET_AUDIENCE_ID = 'target-audience'
// The user's devices, found the same way. A Home Screen app has no address bar and keeps its own storage apart from
// Safari's, so `?tester=1` can't reach it: its anonymous id tags it on its next launch instead.
const TESTER_IDS = new Set([
  '01a15e62-2191-7f6e-8f7f-de8eac4c1aec', // the user's iPhone (402×874), Home Screen app
  '01a1cf62-d52a-7cf8-9a3d-8f43a75893b9', // the user's old iPhone 14 Pro (393×852), Home Screen app
])

/** This browser's PostHog id from the last launch, read before init (posthog-js keeps it in localStorage). */
function savedDistinctId(): string | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(`ph_${apiKey}_posthog`) ?? '{}') as { distinct_id?: unknown }
    return typeof saved.distinct_id === 'string' ? saved.distinct_id : undefined
  } catch {
    return undefined
  }
}

/** Which tags this launch's URL cleared (`?param=0`): PostHog's own copy of them is cleared after init too. */
const cleared = new Set<string>()

/**
 * Reads (and, from `?param=1|0`, saves or clears) a per-browser tag. The param is taken off the URL. It works before
 * the `#` (`…/?tester=1#/world`) and inside the hash route's own query (`…/#/world/thailand?tester=1`), where every
 * deep link keeps its state: until 2026-11-21 only the first worked, so a tag typed onto a game link did nothing.
 */
function tag(key: string, param: string): boolean {
  try {
    const url = new URL(location.href)
    const [route, routeQuery] = url.hash.split('?')
    const hashParams = new URLSearchParams(routeQuery ?? '')
    const value = url.searchParams.get(param) ?? hashParams.get(param)
    if (value === '1') localStorage.setItem(key, '1')
    if (value === '0') {
      localStorage.removeItem(key)
      cleared.add(param)
    }
    if (value !== null) {
      clearSwitch()
      url.searchParams.delete(param)
      hashParams.delete(param)
      const rest = hashParams.toString()
      url.hash = rest ? `${route}?${rest}` : route
      history.replaceState(history.state, '', url)
    }
    return localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

const saveTag = (key: string) => {
  try {
    localStorage.setItem(key, '1')
  } catch {
    // Storage blocked: the known ids still tag her on the next launch.
  }
}

/**
 * The live site opened from a PR's review page to compare with (`?review=767`, the card's "Play live"): that tab is
 * judging a PR, not playing, so it sends what a tester's browser does. For this tab only, and it never tags the browser.
 */
function reviewTab(): string | null {
  try {
    const pr = new URLSearchParams(location.search).get('review')
    if (pr && /^\d+$/.test(pr)) sessionStorage.setItem('gamepack.review', pr)
    return sessionStorage.getItem('gamepack.review')
  } catch {
    return null
  }
}
export const reviewOf = isPostHogEnabled ? reviewTab() : null

/** A preview shares the live site's storage (one web address), so it only reads the tags and never changes them. */
const hasTag = (key: string) => {
  try {
    return localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

const savedId = sendsPerf ? savedDistinctId() : undefined
const taggedTester = perfOnly ? hasTag('gamepack.tester') : isPostHogEnabled && tag('gamepack.tester', 'tester')
const knownTester = sendsPerf && !taggedTester && !cleared.has('tester') && TESTER_IDS.has(savedId ?? '')
if (knownTester && !perfOnly) saveTag('gamepack.tester')
const testersDevice = taggedTester || knownTester
const taggedHers = !testersDevice && (perfOnly ? hasTag('gamepack.target-audience') : isPostHogEnabled && tag('gamepack.target-audience', 'target_audience'))
const knownHers = !testersDevice && !cleared.has('target_audience') && savedId !== undefined && (savedId === TARGET_AUDIENCE_ID || TARGET_AUDIENCE_IDS.has(savedId))

/** Whose device this is, or null: anyone else's. */
export const deviceOwner: Who | null = testersDevice ? 'tester' : taggedHers || knownHers ? 'her' : null
const switched = deviceOwner ? readSwitch() : null
/** She is playing on a tester's device: her play counts, under the device's own id. Never in a tab that judges a build. */
const borrowed = deviceOwner === 'tester' && switched === 'her' && isPostHogEnabled && reviewOf === null
/** A tester has her device: nothing they do counts as hers. */
export const testingOnHers = deviceOwner === 'her' && switched === 'tester'
export const isTester = (deviceOwner === 'tester' && !borrowed) || testingOnHers
/** Also time the GPU and the touch (src/world/engine3d/gpuWatch.ts)? Only where a build is being judged: a PR preview, the
 *  live site opened from a review page, a tester's browser. It's a little extra work, so never while she plays. */
export const timesLag = perfOnly || reviewOf !== null || isTester
let isTargetAudience = borrowed || (deviceOwner === 'her' && !testingOnHers)
/** The pill that says who is playing is for these devices, and only where play is sent. */
export const showsPlaying = isPostHogEnabled && deviceOwner !== null && reviewOf === null
if (showsPlaying) watchSwitch(switched)
/** No play data from this tab. */
const quiet = isTester || reviewOf !== null

/** What a tester's browser may send: what's broken and what's slow, never play. */
const TESTER_EVENTS = new Set(['$exception', 'perf_report'])
const noPlayFromTesters: BeforeSendFn = (cr) => (!quiet || TESTER_EVENTS.has(cr.event) ? cr : null)

/** Every event she makes says so, from the very first pageview. PostHog remembers the tags (`register`), so after a switch
 *  the other one is taken off. */
const markTargetAudience: BeforeSendFn = (cr) => {
  if (!isTester && !isTargetAudience && !cleared.has('target_audience') && TARGET_AUDIENCE_IDS.has(posthog.get_distinct_id())) isTargetAudience = true
  const { target_audience: _hers, tester: _testers, ...properties } = cr.properties
  if (isTargetAudience) properties.target_audience = true
  if (borrowed) properties.borrowed_device = true
  if (isTester) properties.tester = true
  cr.properties = properties
  return cr
}

if (enabledForBuild) {
  const missingEnvironmentVariable = !apiKey ? 'VITE_POSTHOG_KEY' : !apiHost ? 'VITE_POSTHOG_HOST' : undefined
  if (missingEnvironmentVariable) {
    throw new Error(
      `${missingEnvironmentVariable} is required when PostHog is enabled for this build`,
    )
  }
  if (apiKey && apiHost) {
    posthog.init(apiKey, {
      api_host: apiHost,
      defaults: '2026-05-30',
      autocapture: !quiet,
      rageclick: !quiet,
      ...(quiet ? { capture_pageview: false, capture_pageleave: false, disable_session_recording: true } : {}),
      capture_exceptions: {
        capture_unhandled_errors: true,
        capture_unhandled_rejections: true,
        capture_console_errors: true,
      },
      logs: {
        serviceName: 'kaylee-gamepack-web',
        environment: import.meta.env.MODE,
      },
      before_send: [noPlayFromTesters, markTargetAudience, keepOffline],
      // A tester's flags wait for `tester: true` below, so the first request already carries it (src/flags.ts).
      advanced_disable_feature_flags_on_first_load: isTester,
    })
    // An untagged browser forgets the tag everywhere: the saved property, and her shared identity (a fresh anonymous id).
    // So does a device that changed hands since the last launch (her own identity stays).
    if (cleared.has('tester') || (!isTester && posthog.get_property('tester'))) {
      posthog.unregister('tester')
      posthog.resetPersonPropertiesForFlags()
    }
    if (cleared.has('target_audience')) {
      posthog.unregister('target_audience')
      if (posthog.get_distinct_id() === TARGET_AUDIENCE_ID) posthog.reset()
    }
    if (isTester) {
      posthog.unregister('target_audience')
      posthog.register({ tester: true })
      // Testers send no events, so PostHog never stores this on a person: it goes with each flags request instead.
      posthog.setPersonPropertiesForFlags({ tester: true })
    } else if (!borrowed && (isTargetAudience || (!cleared.has('target_audience') && TARGET_AUDIENCE_IDS.has(posthog.get_distinct_id())))) {
      // (Never on a borrowed device: it would merge that device's person into hers.)
      // One person for all her devices, so a device whose storage iOS cleared joins her again once it's tagged.
      isTargetAudience = true
      saveTag('gamepack.target-audience')
      posthog.register({ target_audience: true })
      if (posthog.get_distinct_id() !== TARGET_AUDIENCE_ID) posthog.identify(TARGET_AUDIENCE_ID, { target_audience: true })
    }
    // Events saved offline before this browser became a tester's follow today's rule, marked as a tester's.
    // Play already marked as hers always goes: she made it before the device changed hands.
    // (By the browser's tag, not `quiet`: a review tab must still send the play her browser saved.)
    startOutbox(apiHost, apiKey, (e) => (!isTester || e.properties.target_audience === true ? e : TESTER_EVENTS.has(e.event) ? { ...e, properties: { ...e.properties, tester: true } } : null))
    void reportStorage((event, props) => posthog.capture(event, props))
  }
}

if (perfOnly) {
  // In memory, under the browser's own id: nothing a preview does can reach the live site's saved PostHog state, and the
  // play saved offline (src/analytics-outbox.ts) is the live site's to send. Offline, a preview's report is dropped.
  const id = savedDistinctId()
  posthog.init(apiKey, {
    api_host: apiHost,
    defaults: '2026-05-30',
    persistence: 'memory',
    ...(id ? { bootstrap: { distinctID: id } } : {}),
    autocapture: false,
    rageclick: false,
    capture_pageview: false,
    capture_pageleave: false,
    capture_exceptions: false,
    capture_performance: false,
    capture_dead_clicks: false,
    capture_heatmaps: false,
    disable_session_recording: true,
    disable_surveys: true,
    disable_external_dependency_loading: true,
    advanced_disable_flags: true,
    before_send: [(cr) => (cr.event === 'perf_report' && navigator.onLine !== false ? cr : null), markTargetAudience],
  })
}

export default posthog

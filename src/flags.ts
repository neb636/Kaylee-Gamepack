import { useEffect, useState } from 'react'
import posthog, { isPostHogEnabled } from './posthog'

/**
 * Feature flags (PostHog). Unfinished work merges behind a flag so the live site doesn't show it yet.
 *
 * In the live site every flag is OFF unless PostHog says it's on, right now, for this browser:
 * - builds without PostHog (PR previews, local builds) have no live site to protect: every flag is ON there, so a
 *   preview shows the work it's for,
 * - off while offline, and until this launch's flags have come back from PostHog (a saved copy isn't trusted),
 * - off if loading them failed (a hotel wifi login page).
 * So her iPad, which is often offline, never sees something half-built. Testers (`?tester=1`, `docs/play-data.md`)
 * are matched by the person property `tester = true`, which `posthog.ts` sends with the flags request.
 *
 * Add a flag: create it in PostHog (off by default, released to `tester = true`), name it here, and check it with
 * `useFlag()` (components) or `flagOn()`. A place can take one in its meta, or a game
 * in the catalog (`featureFlag`), to stay off the home screen until it's on.
 * Delete it here and in PostHog once the work ships to everyone.
 */
export const FLAGS = {
  /** Khaothong Hill on the boat trip (the truck up, the walk to the restaurant, painting the sunset): its card on the home
   *  screen, its pin on the Krabi map and its leg on the boarding pass. */
  khaothongHill: 'khaothong-hill',
} as const

export type FeatureFlag = (typeof FLAGS)[keyof typeof FLAGS]

/** True once this launch's flags came back from PostHog without an error. */
let loaded = false
const listeners = new Set<() => void>()
const changed = () => listeners.forEach((fn) => fn())

if (isPostHogEnabled) {
  posthog.onFeatureFlags((_flags, _variants, context) => {
    loaded = !context?.errorsLoading
    changed()
  })
  window.addEventListener('online', changed)
  window.addEventListener('offline', changed)
}

const online = () => typeof navigator === 'undefined' || navigator.onLine !== false

/** Is this flag on right now? Always, in builds without PostHog (previews). Live: only if PostHog loaded it this launch, we're online, and it's on. */
export function flagOn(flag: FeatureFlag): boolean {
  if (!isPostHogEnabled) return true
  if (!loaded || !online()) return false
  return posthog.isFeatureEnabled(flag, { send_event: false }) === true
}

/** Re-renders when flags load or the connection comes and goes. Returns `flagOn`, current for this render. */
export function useFlags(): (flag: FeatureFlag) => boolean {
  const [, bump] = useState(0)
  useEffect(() => {
    const fn = () => bump((n) => n + 1)
    listeners.add(fn)
    return () => {
      listeners.delete(fn)
    }
  }, [])
  return flagOn
}

export const useFlag = (flag: FeatureFlag): boolean => useFlags()(flag)

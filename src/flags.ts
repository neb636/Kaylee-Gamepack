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
 * `useFlag()` (components) or `flagOn()`. A place can take one in its meta (`featureFlag`) to stay off the map until it's on.
 * Delete it here and in PostHog once the work ships to everyone.
 */
export const FLAGS = {
  /** Thailand's scene polish: leafy trees and bamboo, wood grain, a little grass texture, the sun's shadows a bit
   *  stronger. Here: the golden look, Thailand's lighting and scenery (`src/world/engine3d/look.ts` GOLDEN). */
  scenePolish: 'thailand-scene-polish',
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

/** Resolves once flags can be trusted for code that reads one while it loads (the 3D look, `engine3d/look.ts`): at
 *  once without PostHog or offline, when this launch's flags arrive, or after `wait` ms (then they read off). */
export function flagsSettled(wait = 1500): Promise<void> {
  if (!isPostHogEnabled || loaded || !online()) return Promise.resolve()
  return new Promise((done) => {
    const finish = () => {
      listeners.delete(finish)
      clearTimeout(timer)
      done()
    }
    const timer = setTimeout(finish, wait)
    listeners.add(finish)
  })
}

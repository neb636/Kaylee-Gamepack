// Dev and QA switches, read from the page query (./?debug=1#/world/...) or the hash query (#/world/...?debug=1):
//   debug=1   tuning panel: camera, light bands, nav grid, frame time
//   fps=N     frame-rate cap (0 = uncapped)
//   perf=1    frame-time overlay with a slow-frame log to copy (perf.ts)
//   dpr=N     fixed pixel ratio, no slow-device drop (View3D.tsx)
//   aa=msaa   hold the edge smoothing at 4x multisampling, or aa=fxaa at the cheaper FXAA (softPass.ts)
//   contactPairs=8|4        contact shade: opposed pairs of depth samples per pixel (softPass.ts; 8 is full quality)
//   shadowSize=1536|1024    the sun's shadow map, in texels across (look.ts; 1536 is full quality)
// Put them before the # (./?perf=1#/world/...): a section link rewrites the hash and drops its query.
export function flag(name: string): string | null {
  const fromSearch = new URLSearchParams(location.search).get(name)
  if (fromSearch !== null) return fromSearch
  return new URLSearchParams(location.hash.split('?')[1] ?? '').get(name)
}

/** A switch with a few allowed numbers; null when it's missing or anything else. */
export function choice<T extends number>(name: string, allowed: readonly T[]): T | null {
  const value = flag(name)
  return allowed.find((n) => String(n) === value) ?? null
}

/** Playwright and friends: cap the frame rate so a headless tab doesn't pin the machine. */
export const automated = typeof navigator !== 'undefined' && navigator.webdriver === true

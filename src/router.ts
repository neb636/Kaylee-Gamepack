import { useSyncExternalStore } from 'react'

export type Route =
  | { name: 'home' }
  // Around the World: #/world (the home screen: every game), #/world?view=map (the globe), #/world/passport, #/world/coloring, #/world/<place>, #/world/<place>/<activity>,
  // and deep links into one section of an activity: #/world/<place>/<activity>/<section>?<state> (see world/kit/sections.ts)
  | { name: 'world'; place?: string; activity?: string; section?: string; params: Record<string, string> }

// A broken link (bad percent encoding, e.g. #/world/%) opens the home screen instead of stopping the app.
function parse(hash: string): Route {
  try {
    return parseRoute(hash)
  } catch {
    return { name: 'home' }
  }
}

function parseRoute(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#/, '').split('?')
  const [, first, second, third, fourth] = path.split('/')
  if (first === 'world') {
    const part = (p?: string) => (p ? decodeURIComponent(p) : undefined)
    return { name: 'world', place: part(second), activity: part(third), section: part(fourth), params: Object.fromEntries(new URLSearchParams(query)) }
  }
  return { name: 'home' }
}

/** Lab links (#/world/lab, #/world/characters/..., #/world/dialogue/..., ?cam=1, ?feel=1) open without the Splash, so a
 *  reload inside DimSum keeps its place. Kid routes always start at the Splash. */
export function isLabLink(hash: string): boolean {
  const route = parse(hash)
  if (route.name !== 'world') return false
  if (route.place === 'lab' || route.place === 'characters' || route.place === 'dialogue') return true
  return 'cam' in route.params || 'feel' in route.params
}

/** The home screen or its globe: they open without the Splash, so the tap that turns the sound on is already her pick. */
export function isHomeLink(hash: string): boolean {
  const route = parse(hash)
  return route.name === 'home' || !route.place
}

let current = parse(location.hash)
// An activity that handles the browser's Back inside itself (kit/innerBack.ts) keeps the route as it is: the hash it
// pops back to is one of its own sections, so the activity mustn't start again from that link.
let keepUntil = 0
/** The next hashchange (within half a second) leaves the route alone. */
export function keepRoute() {
  keepUntil = performance.now() + 500
}
/** The traversal that called `keepRoute` is over (it changed no hash, so nothing consumed the guard): disarm it. */
export function releaseRoute() {
  keepUntil = 0
}
const subscribe = (cb: () => void) => {
  const on = () => {
    if (performance.now() < keepUntil) {
      keepUntil = 0
      return
    }
    current = parse(location.hash)
    cb()
  }
  window.addEventListener('hashchange', on)
  return () => window.removeEventListener('hashchange', on)
}

export const useRoute = () => useSyncExternalStore(subscribe, () => current)

export const go = {
  /** `go.world()` is the home screen; `go.world('australia', 'reef')` opens a place or one of its activities. */
  world: (...parts: string[]) => (location.hash = ['#/world', ...parts.map(encodeURIComponent)].join('/')),
  /** The globe. */
  globe: () => (location.hash = '#/world?view=map'),
}

/** The hash for one section of an activity, with the state it needs: `#/world/italy/pizzeria/own?at=oven&sauce=pink`. */
export function worldLink(place: string, activity: string, section?: string, params: Record<string, string> = {}) {
  const path = ['#/world', place, activity, ...(section ? [section] : [])].map((p, i) => (i ? encodeURIComponent(p) : p)).join('/')
  // Commas stay readable in lists (toppings=basil,olive).
  const query = Object.entries(params)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v).replace(/%2C/g, ',')}`)
    .join('&')
  return query ? `${path}?${query}` : path
}

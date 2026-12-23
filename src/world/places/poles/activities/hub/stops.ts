// The story's trail down the world: the chapters in story order (story/chapters.ts), then home (the finale). The snow
// globes and the balloon (globe/trail.ts) and their buttons (Hub.tsx) are built from this list, so they always agree on
// which stop is next. Pure data: no three.js.
import type { PlaceMeta } from '../../../../types'
import { STORY_ORDER } from '../../story/chapters'

/** Home: the ending, The Longest Night (Place.tsx opens it once the chapters' stamps are in). */
export const HOME = 'night'
/** Where each stop's snow globe stands: latitude, and degrees east of the trail's middle (globe/trail.ts). Three across
 *  the top of the world, then a long way down over the warm middle to two at the bottom, home last. (Spread for her
 *  finger and her eye, not an atlas: all five show at once, none over another.) */
const STOP_AT: Record<string, [lat: number, east: number]> = { floe: [24, -33], narwhal: [35, 0], coats: [22, 34], slide: [-20, -27], [HOME]: [-36, 17] }

export interface Stop {
  id: string
  name: string
  lat: number
  east: number
  pole: 'north' | 'south'
  done: boolean
}

/** The trail for this passport: every chapter the place has, in story order, then home. `next` is the first stop
 *  without a stamp (home once the chapters are done); `all` is true once every chapter's stamp is in (home is open);
 *  `told` once home's is too (the whole story told; `next` stays on home). */
export function trail(meta: PlaceMeta, stamps: string[]) {
  const stops: Stop[] = []
  for (const id of STORY_ORDER) {
    const a = meta.activities.find((x) => x.id === id)
    // (An id the place doesn't have yet is skipped: the trail works before and after a chapter lands.)
    if (!a) continue
    const [lat, east] = STOP_AT[id] ?? [0, 0]
    stops.push({ id, name: a.name, lat, east, pole: lat >= 0 ? 'north' : 'south', done: stamps.includes(id) })
  }
  const all = stops.length > 0 && stops.every((s) => s.done)
  const home = meta.activities.find((a) => a.id === HOME)
  const told = !!home && stamps.includes(HOME)
  stops.push({ id: HOME, name: home?.name ?? 'Home: Pole to Pole', lat: STOP_AT[HOME][0], east: STOP_AT[HOME][1], pole: 'south', done: told })
  // (The whole story told: the balloon rests at home.)
  const next = told ? stops.length - 1 : Math.max(0, stops.findIndex((s) => !s.done))
  return { stops, next, all, told }
}

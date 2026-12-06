// The Nan look's far away (build.ts, `look.jungle`; Dad's photos): range behind range of mountains round the land, each
// one paler and bluer than the one before it until the last is nearly the sky; a sky that's deeper overhead and pale at
// the horizon (it takes the weather's haze, and goes white inside the cloud); and mist lying in the valleys between the
// ridges and hanging on the hillsides, thicker when it's grey or raining. The kit itself is engine3d/far.ts; here are
// Nan's own ridges.
import type { Bag } from '../../../../engine3d/dispose'
import { buildMist as mist, buildRidges as ridges, type Box, type Ridge } from '../../../../engine3d/far'
import type { HeightField } from './build'
import type { Road } from './road'

export { buildSky } from '../../../../engine3d/far'

/** The ridges: their greens, and how much of the haze is mixed into each (the furthest nearly sky). */
const RIDGES: Ridge[] = [
  { color: '#4F8C5E', haze: 0.12, h: [70, 150], out: 70 },
  { color: '#5E9A78', haze: 0.34, h: [100, 200], out: 260 },
  { color: '#6E9FA0', haze: 0.55, h: [130, 250], out: 470 },
  { color: '#86A9BC', haze: 0.72, h: [150, 290], out: 700 },
]

/** Nan's ridges round the land (`box`), from `y0` (the lowest the road goes). */
export function buildRidges(box: Box, y0: number, seed: number, bag: Bag) {
  return ridges(box, y0, seed, bag, RIDGES, '#4A8752')
}

/** Mist in the valleys and on the hillsides away from the road. `thick` 0..1. */
export function buildMist(road: Road, field: HeightField, box: Box, thick: number, seed: number, bag: Bag) {
  return mist({ at: (x, z) => field.at(x, z), dist: (x, z) => field.dist(x, z) }, road.bounds().y0, box, thick, seed, bag)
}

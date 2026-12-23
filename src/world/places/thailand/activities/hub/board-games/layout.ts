// A printed playfield, in board coordinates. Paint, hit-testing, puppet feet and
// collision checks share this layout. Tokens lift OVER the print, so pictures
// and other counters are deliberately passable. Two on one spot stand abreast.
import { clamp, lerp } from '../../../../../../sdk/math'
import { square } from './rules/chutes'
import type { RaceId, Ride } from './rules/round'
import type { Who } from './rules/turns'

export const W = 1000, H = 930
export interface Point { x: number; y: number }
export const stride = { unicorn: 150, candy: 122, chutes: 135 }
export const tokenWidth = { unicorn: 138, candy: 108, chutes: 121 }
const meadow = [
  [116,812],
  [279,800], [430,831], [578,790], [727,818], [880,787],
  [888,623], [724,643], [563,604], [395,640], [225,621],
  [103,499], [267,460], [441,485], [608,444], [779,478],
  [894,341], [723,312], [550,326], [373,288], [206,325],
  [106,181], [269,139], [443,167], [619,138], [793,170],
]
const frosting = [
  [95,829],
  [246,807], [370,835], [497,817], [621,796], [748,826], [871,797],
  [912,670], [804,605], [679,653], [546,664], [419,626], [298,673],
  [170,655], [85,553], [193,487], [322,515], [447,496], [575,534],
  [705,512], [827,472], [913,378], [798,319], [678,367], [552,390],
  [426,360], [301,386], [172,366], [92,264], [214,223], [338,246],
  [461,215], [588,239], [715,204], [835,235], [911,130], [785,100],
  [632,96],
]

export function spot(id: RaceId, n: number): Point {
  if (id === 'chutes') {
    if (!n) return { x: 152, y: 853 }
    const { row, col } = square(n)
    return { x: 114 + col * 154, y: 731 - row * 125 }
  }
  const [x,y] = (id === 'unicorn' ? meadow : frosting)[n]
  return { x,y }
}

export function foot(id: RaceId, n: number, who: Who, share: boolean): Point {
  const p = spot(id, n)
  if (share) {
    const half = tokenWidth[id] * .38
    p.x = clamp(p.x, half * 2, W - half * 2) + (who ? half : -half)
  }
  return p
}

export const mix = (a: Point, b: Point, t: number): Point => ({ x: lerp(a.x,b.x,t), y: lerp(a.y,b.y,t) })

// The coloured tube, highlights and a counter travelling down the slide all
// follow the very same curve. The offset leaves the numbers beside it clear.
export function ridePoint(ride: Pick<Ride, 'kind' | 'from' | 'to'>, t: number) {
  const a = spot('chutes', ride.from), b = spot('chutes', ride.to)
  const p = mix(a,b,t)
  const lift = Math.sin(Math.PI * t)
  p.x += 39 + (ride.kind === 'chute' ? 31 * Math.sin(2 * Math.PI * t) : 0)
  p.y += ride.kind === 'chute' ? 15 * lift : 0
  return p
}

export function rideProgress(ride: Ride, p: Point) {
  const a = spot('chutes', ride.from), b = spot('chutes', ride.to)
  return clamp((p.y - a.y) / (b.y - a.y))
}

// Closest approach over the whole finger step, including a fast flick passing a
// light between input events. A very wide miss drops harmlessly back in place.
export function sweep(a: Point, b: Point, target: Point, radius: number) {
  const dx = b.x - a.x, dy = b.y - a.y
  const t = clamp(((target.x - a.x) * dx + (target.y - a.y) * dy) / (dx * dx + dy * dy || 1))
  const p = mix(a,b,t)
  return Math.hypot(p.x - target.x, p.y - target.y) <= radius
}

// On tiny screens big hit areas overlap. Resolve those to the closest visible
// ring. A fast drag gets the last ring it passed through, even between events.
export function hitStop(id: RaceId, options: number[], a: Point, b: Point, radius: number) {
  let nearest = Infinity, hit: number | undefined
  for (const n of options) {
    const q = spot(id,n)
    if (!sweep(a,b,q,radius)) continue
    const distance = Math.hypot(q.x-b.x,q.y-b.y)
    if (distance < nearest) { nearest = distance; hit = n }
  }
  return hit
}

// Reflect a thrown die at the felt rail even if it crosses both sides in one
// frame. Limit is the tray radius minus the entire rotating die's footprint.
export function reflect(distance: number, limit: number) {
  const period = 4 * limit
  const d = ((distance + limit) % period + period) % period
  return limit - Math.abs(d - 2 * limit)
}

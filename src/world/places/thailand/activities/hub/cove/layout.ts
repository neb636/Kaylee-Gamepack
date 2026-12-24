// The sea is north (-z). Both buildings look south over a public promenade. The taxi has its own lane,
// in front of the curb. Doorways are cuts between sets. All numbers in meters.
import { ALL, FILM, box, disc } from '../../../../../engine3d/collisions'
import { NavGrid, type XZ } from '../../../../../engine3d/nav'
import { SONGTHAEW_BOUNDS } from '../../../trip/vehicles/songthaew'
import type { Stop } from './list'

export const X = { home: -12, shop: 12, beach: 0 } as const
export const ROAD = { z: 4.65, y: 0.42, end: 34 }
export const DECK = 1.08
export const LANE = 0.56
export const FRONT = -3.05
export const CURB = 2.46
export const LIMIT = 12
export const EXIT: XZ = [0, -1.988]
export const LAND: Record<Stop, XZ> = { home: [X.home, -2.19], shop: [X.shop, -2.19], beach: [0, -6.7] }
export const USE = {
  noodle: [-1.1, 1.2], bed: [-2.37, -0.54], dress: [-0.48, -1.27], milk: [2.49, -1.12],
  paint: [1.54, -1.49], hammock: [X.home - 1.67, -1.16],
} satisfies Record<string, XZ>
export const BED: XZ = [-3.61, -1.31]
export const BASKET: XZ = [-2.45, 1.44]
export const HAMMOCK: XZ = [X.home - 2.89, -1.303]
export const NOOK = { x: 3.42, z: -2.21 }
export const GOODS = [2, 3, 4, 5, 6] as const
export const COUNTER = { z: -1.48, y: 0.85 }
export const shopX = (i: number) => [-3.62, -2.44, -1.26, 1.436, 3.327][i - 2]
export type SetId = 'outside' | 'room' | 'shop'

export function shoreAt(x: number, z: number) {
  return -8.45 - z + 0.54 * Math.cos(x * 0.6) - 0.02 * x * x
}
export const landHeight = (s: number) => Math.min(LANE, -s * (s > 0 ? 0.25 : 0.17))
export function floorAt(x: number, z: number) {
  if (Math.abs(x - X.home) < (z > 0.12 ? 1.19 : 4.64) && z < 1.2) {
    return LANE + Math.min(4, Math.max(0, Math.ceil((1.2 - z) / 0.27))) * (DECK - LANE) / 4
  }
  return landHeight(shoreAt(x, z))
}
export const PALMS = [
  [-17.9, -1.15, 5.5], [-6.32, -2.35, 4.5], [-5, -6, 5.4], [6.05, -1.99, 4.6],
  [5.42, -6.5, 5.5], [18.2, -2, 5.4], [-22, 1.8, 5], [21, 0, 4.6],
]
export const UMBRELLA: XZ = [3.88, -4.35]
export const SANDCASTLE: XZ = [-3.3, -5.32]

// Each move, including the pull-in and the way out after she hops off, is on this one strip. Extend the
// clearance by the full bumper/step overhang. The two directions share it because there's only one car.
export function reserveLane(nav: NavGrid) {
  const half = Math.max(...SONGTHAEW_BOUNDS.map(b => b.size[2] / 2))
  const length = Math.max(...SONGTHAEW_BOUNDS.map(b => Math.abs(b.center[0]) + b.size[0] / 2))
  const h = Math.max(...SONGTHAEW_BOUNDS.map(b => b.center[1] + b.size[1] / 2))
  const end = ROAD.end + length
  nav.collisions.corridor('cove taxi', { x: -end, z: ROAD.z, y: ROAD.y }, { x: end, z: ROAD.z, y: ROAD.y }, half, h)
}

export function floor(id: SetId) {
  const outside = id === 'outside'
  const nav = outside ? new NavGrid(-21, -24, 21, 3, 0.14, 0.25) : new NavGrid(-5.2, -3.3, 5.2, 3.3, 0.1, 0.25)
  const rect = (name: string, x: number, z: number, w: number, d: number, top: number, layers = ALL) =>
    nav.block(x - w / 2, x + w / 2, z - d / 2, z + d / 2, layers, name, top)
  if (outside) {
    reserveLane(nav)
    nav.carve(-19.5, 19.5, 0.18, 2.94)
    nav.carve(-6.8, 6.8, -8 - LIMIT - 0.24, 2.5)
    for (const x of [X.home, X.shop]) {
      nav.carve(x - 4.56, x + 4.56, FRONT, 0.61)
      nav.carve(x - 1.21, x + 1.21, -1, 2)
      rect('house front', x, FRONT - 2.5, 9.02, 5, 4.55)
      rect('door frame', x, FRONT + 0.15, 1.843, 0.34, 3.58)
      nav.blockCircle(x + 0.6, FRONT + 0.424, 0.1, ALL, 'brass knob', 2.281)
      for (const side of [-1, 1]) {
        const depth = x === X.shop ? 0.743 : 0.542
        rect('window box', x + side * 2.63, FRONT + depth / 2, 2.11, depth, 2.677)
        rect('balustrade', x + side * 2.81, 0.12, 3.4, 0.18, 1.91)
        rect('porch edge', x + side * 4.46, -1.47, 0.16, 3.28, 1.91)
        rect('porch post', x + side * 1.12, 0.12, 0.32, 0.3, 4.12)
        rect('porch post', x + side * 4.46, 0.12, 0.32, 0.3, 4.12)
      }
      nav.blockCircle(x + 3, -1.86, 0.47, ALL, 'flowerpot', 2.48)
    }
    // The fabric supports her during the hop. The end posts remain solid throughout.
    rect('hammock cloth', ...HAMMOCK, 1.07, 1.76, 1.62, ALL ^ FILM)
    for (const side of [-1, 1]) nav.blockCircle(HAMMOCK[0], HAMMOCK[1] + side * 1.1, 0.085, ALL, 'hammock post', 2.52)
    for (const [x, z, h] of PALMS) nav.blockCircle(x, z, 0.22, ALL, 'palm trunk', h + LANE)
    nav.blockCircle(...UMBRELLA, 0.069, ALL, 'parasol pole', 2.64)
    nav.blockCircle(...SANDCASTLE, 0.62, ALL, 'sandcastle', 1.21)
    nav.blockCircle(-2.14, -0.64, 0.07, ALL, 'signpost', 2.46)
    for (const side of [-1, 1]) {
      rect('planter', side * 18.91, 1.48, 1, 2.68, 1.16)
      rect('coastal rocks', side * 6.76, -15.3, 0.8, 16.5, 1.05)
    }
  } else {
    nav.carve(-4.8, 4.8, -2.95, 2.94)
    rect('back wall', 0, -3, 9.8, 0.17, 3.85)
    rect('door frame', 0, -2.78, 1.494, 0.46, 2.436)
    nav.blockCircle(0.43, -2.451, 0.1, ALL, 'brass knob', 1.18)
    for (const s of [-1, 1]) rect('side wall', s * 4.83, 0, 0.16, 6, 3.85)
    if (id === 'room') {
      rect('mattress', ...BED, 1.76, 2.68, 0.61, ALL ^ FILM)
      rect('headboard', BED[0], -2.71, 1.86, 0.14, 1.43)
      rect('hanging rail', -1.63, -2.37, 1.57, 0.98, 2.28)
      rect('cocoa counter', NOOK.x, NOOK.z, 2.42, 1.25, 0.84)
      rect('paint cart', 1.48, -2.39, 1.03, 0.8, 0.85)
      nav.blockCircle(...BASKET, 0.9, ALL, 'Noodle’s basket', 0.49)
      nav.blockCircle(4.09, 1.81, 0.37, ALL, 'reading light', 1.76)
    } else {
      rect('paint counter', -2.52, COUNTER.z, 4.02, 1.28, COUNTER.y)
      rect('cookie counter', 2.64, COUNTER.z, 3.46, 1.28, COUNTER.y)
      rect('shopkeeper', 2.33, -2.51, 0.84, 0.76, 1.93)
      for (const side of [-1, 1]) rect('stock shelf', side * 4.38, 1.31, 0.76, 2.21, 2)
    }
  }
  nav.commit()
  if (outside) {
    for (const x of [X.home, X.shop]) nav.collisions.add(box('striped awning', x, -1.44, 4.85, 2.06, 3.68, 4.99))
    for (const [x, z, h] of PALMS) nav.collisions.add(disc('palm crown', x, z, 1.54, h - 0.52, h + 1.3))
    nav.collisions.add(disc('parasol canopy', ...UMBRELLA, 1.43, 2.07, 2.68))
  }
  return nav
}

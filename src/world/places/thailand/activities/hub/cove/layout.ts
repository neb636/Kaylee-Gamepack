// The sea is north (-z). Four buildings look south over a public promenade. The taxi has its own lane,
// in front of the curb. Doorways are cuts between sets. All numbers in meters.
import { ALL, FILM, box, disc } from '../../../../../engine3d/collisions'
import { NavGrid, type XZ } from '../../../../../engine3d/nav'
import { SONGTHAEW_BOUNDS } from '../../../trip/vehicles/songthaew'
import type { Stop } from './list'

export const X = { bikes: -29, home: -12, shop: 12, beach: 0, juice: 29 } as const
export const STORES = ['home', 'shop', 'bikes', 'juice'] as const
export type Building = typeof STORES[number]
export const nearest = (x: number): Stop => x < -20.5 ? 'bikes' : x < -6 ? 'home' : x > 20.5 ? 'juice' : x > 6 ? 'shop' : 'beach'
export const BRIDGE = 20.5
export const RAIL_HALF = 1.61
export const BIKE_START: XZ = [X.home + 2.53, 1.44]
export const LOOP = { left: 16.69, right: 24.31, back: -7.28 }
export const POND = { half: 1.025, z: -2.03, depth: 4.33 }
export const CROSSING = { start: 2.38, rise: 0.427 }
export const END = 35.9
export const BIKE_RADIUS = 0.815
export const RIDE_Z = 1.52
export const parkAt = (s: Stop): XZ => [X[s], RIDE_Z]
export const ROAD = { z: 4.65, y: 0.42, end: 49 }
export const DECK = 1.08
export const LANE = 0.56
export const FRONT = -3.05
export const CURB = 2.46
export const LIMIT = 12
export const EXIT: XZ = [0, -1.988]
export const LAND: Record<Stop, XZ> = { home: [X.home, -2.19], shop: [X.shop, -2.19], beach: [0, -6.7],
  bikes: [X.bikes, -2.19], juice: [X.juice, -2.19] }
export const USE = {
  noodle: [-1.1, 1.2], bed: [-2.37, -0.54], dress: [-0.48, -1.27], milk: [2.49, -1.12],
  // Stand beside the toolbox in the gap between the rails so we see her face when she puts it away.
  repairs: [X.home + 0.552, -1.396], custom: [-1.78, 0.18], blend: [-1.81, 0.18],
  dance: [-0.78, -0.46], exercise: [2.32, 0.35], binoculars: [0, -1.59], lounge: [1.638, 0.27],
  paint: [1.54, -1.49], hammock: [X.home - 1.67, -1.16],
} satisfies Record<string, XZ>
export const BED: XZ = [-3.61, -1.31]
export const BASKET: XZ = [-2.45, 1.44]
export const HAMMOCK: XZ = [X.home - 2.89, -1.303]
export const NOOK = { x: 3.42, z: -2.21 }
export const GOODS = [2, 3, 4, 5, 6] as const
export const COUNTER = { z: -1.48, y: 0.85 }
export const shopX = (i: number) => [-3.62, -2.44, -1.26, 1.436, 3.327][i - 2]
export type SetId = 'outside' | 'room' | 'shop' | 'bikes' | 'juice' | 'porch' | 'roof'
export const STAIRS = { x: -3.72, z: 1.27, count: 9, depth: 0.374, rise: 0.254 }
export const FIRST_STEP: XZ = [STAIRS.x, STAIRS.z + 0.41]
export const LAST_STEP: XZ = [STAIRS.x, STAIRS.z - (STAIRS.count - 0.5) * STAIRS.depth]
// Leave the stair sign on her right as she comes back round to the front.
export const ARCH: XZ = [X.home + 2.697, -1.036]
export const PORCH_EXIT: XZ = [0, 2.13]
export const DECK_EDGE = 2.88
export const SEAT: XZ = [2.69, 0.27]
export const DOWN: XZ = [-2.81, 1.31]

export function bridgeRise(x: number, z: number) {
  const u = (Math.abs(x) - BRIDGE) / CROSSING.start
  return Math.abs(u) < 1 && z > 0.18 ? (1 - u * u) ** 2 * CROSSING.rise : 0
}

export function shoreAt(x: number, z: number) {
  return -8.45 - z + 0.54 * Math.cos(x * 0.6) - 0.02 * x * x
}
export const landHeight = (s: number) => Math.min(LANE, -s * (s > 0 ? 0.25 : 0.17))
export function floorAt(x: number, z: number) {
  if (Math.abs(x - X.home) < (z > 0.12 ? 1.19 : 4.64) && z < 1.2) {
    return LANE + Math.min(4, Math.max(0, Math.ceil((1.2 - z) / 0.27))) * (DECK - LANE) / 4
  }
  return landHeight(shoreAt(x, z)) + bridgeRise(x, z)
}
export const PALMS = [
  [-17.93, -7.8, 5.5], [-6.32, -2.35, 4.5], [-5, -6, 5.4], [6.05, -1.99, 4.6],
  [5.42, -6.5, 5.5], [18.2, -7.8, 5.4], [-22.9, -7.86, 5], [22.9, -7.86, 4.6],
  [-34.83, -2.3, 6.1], [34.83, -2.3, 5.7],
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

// NavGrid's walking samples can straddle a tiny corner between two cells. A bicycle
// may cross the same corner with a different frame length. Visit every cell on the
// segment when pulling its tap path taut, including short slivers on garden turns.
class PavedGrid extends NavGrid {
  clear(a: XZ, b: XZ) {
    if (!super.clear(a, b)) return false
    let [i, j] = this.cellOf(...a)
    const [endX, endZ] = this.cellOf(...b)
    const dx = b[0] - a[0], dz = b[1] - a[1]
    const sx = Math.sign(dx), sz = Math.sign(dz)
    while (i !== endX || j !== endZ) {
      const tx = i === endX ? Infinity : (this.x0 + this.cell * (i + +(sx > 0)) - a[0]) / dx
      const tz = j === endZ ? Infinity : (this.z0 + this.cell * (j + +(sz > 0)) - a[1]) / dz
      if (Math.abs(tx - tz) < 1e-8 && (!this.freeCell(i + sx, j) || !this.freeCell(i, j + sz))) return false
      if (tx <= tz) i += sx
      if (tz <= tx) j += sz
      if (!this.freeCell(i, j)) return false
    }
    return true
  }
}

export function floor(id: SetId, cycling = false) {
  const outside = id === 'outside'
  const nav = !outside ? new NavGrid(-5.2, -3.3, 5.2, 3.3, 0.1, 0.25)
    : cycling ? new PavedGrid(-37, -8, 37, 3, 0.14, BIKE_RADIUS) : new NavGrid(-37, -24, 37, 3, 0.14, 0.25)
  const rect = (name: string, x: number, z: number, w: number, d: number, top: number, layers = ALL) =>
    nav.block(x - w / 2, x + w / 2, z - d / 2, z + d / 2, layers, name, top)
  if (outside) {
    reserveLane(nav)
    nav.carve(-END, END, 0.18, 2.94)
    // End the bike branch before the slim pockets between the parasol and
    // the east palms. Taps behind the canopy choose a reachable patch of sand.
    nav.carve(-6.8, cycling ? 6.46 : 6.8, cycling ? -6.74 : -8 - LIMIT - 0.24, 2.89)
    // The front and back paths meet on both banks. A bike turns inside a larger carved footprint.
    for (const side of [-1, 1]) {
      const x = side * BRIDGE
      nav.carve(x - (BRIDGE - LOOP.left), x + (LOOP.right - BRIDGE), LOOP.back, 2.94)
      rect('lily pond', x, POND.z, POND.half * 2, POND.depth, 0.94)
      for (const z of [0.236, 2.816]) rect('curved bridge rail', x, z, RAIL_HALF * 2, 0.132, 1.88)
      rect('garden rail', x, LOOP.back, 7.71, 0.13, 1.39)
      nav.blockCircle(x + side * 0.94, -3.99, 0.128, ALL, 'pinwheel mast', 2.616)
      rect('planter', side * END, 1.48, 1, 2.68, 2.54)
    }
    for (const id of STORES) {
      const x = X[id]
      if (!cycling) {
        // No route into the gaps behind the hammock or between the toolbox and wall.
        if (id === 'home') nav.carve(HAMMOCK[0] - 0.52, x + 4.56, FRONT + 0.33, 0.61)
        else nav.carve(x - 4.56, x + 4.56, FRONT, 0.61)
        nav.carve(x - 1.21, x + 1.21, -1, 2)
      }
      rect('house front', x, FRONT - 2.5, 9.02, 5, 4.55)
      rect('door frame', x, FRONT + 0.15, 1.843, 0.34, 3.58)
      nav.blockCircle(x + 0.6, FRONT + 0.424, 0.1, ALL, 'brass knob', 2.281)
      for (const side of [-1, 1]) {
        const depth = id === 'home' ? 0.542 : 0.743
        rect('window box', x + side * 2.63, FRONT + depth / 2, 2.11, depth, 2.677)
        rect('balustrade', x + side * 2.81, 0.12, 3.4, 0.18, 1.91)
        rect('porch edge', x + side * 4.46, -1.47, 0.16, 3.28, 1.91)
        rect('porch post', x + side * 1.12, 0.12, 0.32, 0.3, 4.12)
        rect('porch post', x + side * 4.46, 0.12, 0.32, 0.3, 4.12)
      }
      nav.blockCircle(x + 3, -1.86, 0.47, ALL, 'flowerpot', 2.48)
    }
    rect('toolbox', X.home + 1.86, -1.89, 0.995, 0.61, 2.01)
    // The fabric supports her during the hop. The end posts remain solid throughout.
    rect('hammock cloth', ...HAMMOCK, 1.07, 1.76, 1.62, ALL ^ FILM)
    for (const side of [-1, 1]) nav.blockCircle(HAMMOCK[0], HAMMOCK[1] + side * 1.1, 0.085, ALL, 'hammock post', 2.52)
    for (const [x, z, h] of PALMS) nav.blockCircle(x, z, 0.22, ALL, 'palm trunk', h + LANE)
    nav.blockCircle(...UMBRELLA, 0.069, ALL, 'parasol pole', 2.64)
    // A walking unicorn fits underneath. A helmet on the saddle needs the whole canopy marked in the route grid.
    if (cycling) nav.blockCircle(...UMBRELLA, 1.43, ALL, 'parasol canopy clearance', 2.68)
    nav.blockCircle(...SANDCASTLE, 0.62, ALL, 'sandcastle', 1.21)
    nav.blockCircle(-2.14, -0.64, 0.07, ALL, 'signpost', 2.46)
    for (const side of [-1, 1]) {
      rect('coastal rocks', side * 6.76, -15.3, 0.8, 16.5, 1.05)
    }
  } else if (id === 'porch' || id === 'roof') {
    nav.carve(-4.73, 4.73, -DECK_EDGE, DECK_EDGE)
    for (const s of [-1, 1]) {
      rect('deck fence', 4.75 * s, 0, 0.15, 5.92, 1.18)
      rect('deck fence', 0, DECK_EDGE * s, 9.53, 0.149, 1.18)
      nav.blockCircle(4.09, s * 2.18, 0.43, ALL, 'hibiscus', 1.73)
    }
    if (id === 'porch') {
      // Climbing is a deliberate step up onto the treads. The two handrails remain solid.
      rect('stair treads', STAIRS.x, STAIRS.z - STAIRS.depth * STAIRS.count / 2, 1.39, STAIRS.depth * STAIRS.count, 2.34, ALL ^ FILM)
      for (const s of [-1, 1]) rect('stair rail', STAIRS.x + s * 0.708, -0.4, 0.113, 3.43, 3.21)
      rect('radio cabinet', -1.42, -2.09, 1.86, 0.936, 1.57)
      rect('weight rack', 2.37, -2.154, 1.537, 0.76, 0.776)
    } else {
      rect('stair gate', -3.89, 1.29, 1.23, 1.67, 1.08)
      nav.blockCircle(0, -2.26, 0.298, ALL, 'binocular stand', 1.26)
      // She hops onto the cushion from the side, with the headrest still solid.
      rect('sun lounger', SEAT[0], -0.11, 1.15, 2.21, 0.498, ALL ^ FILM)
      rect('chair back', SEAT[0], 0.826, 1.15, 0.267, 1.071)
      nav.blockCircle(-3.86, -1.971, 0.403, ALL, 'roof lantern', 1.437)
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
    } else if (id === 'bikes' || id === 'juice') {
      rect(id === 'bikes' ? 'repair stand' : 'fruit bar', -2.53, -1.544, 3.842, 1.58, 2.928)
      rect('service counter', 2.74, -1.42, 3.13, 1.179, 1.83)
      rect('shop friend', 2.98, -2.43, 0.96, 0.86, 2.04)
      for (const s of [-1, 1]) rect('display', s * 4.22, 1.369, 0.94, 2.059, 1.49)
    } else {
      rect('paint counter', -2.52, COUNTER.z, 4.02, 1.28, COUNTER.y)
      rect('cookie counter', 2.64, COUNTER.z, 3.46, 1.28, COUNTER.y)
      rect('shopkeeper', 2.33, -2.51, 0.84, 0.76, 1.93)
      for (const side of [-1, 1]) rect('stock shelf', side * 4.38, 1.31, 0.76, 2.21, 2)
    }
  }
  nav.commit()
  if (outside) overhead(nav)
  return nav
}

// NavGrid.setDynamic rebuilds the index. Put the high solids back after parking or taking the bike.
export function overhead(nav: NavGrid) {
  for (const id of STORES) {
    const x = X[id]
    nav.collisions.add(box('striped awning', x, -1.44, 4.85, 2.06, id === 'home' ? 3.68 : 3.16, 4.99))
  }
  for (const [x, z, h] of PALMS) nav.collisions.add(disc('palm crown', x, z, 1.54, h - 0.52, h + 1.3))
  nav.collisions.add(disc('parasol canopy', ...UMBRELLA, 1.43, 2.07, 2.68))
}

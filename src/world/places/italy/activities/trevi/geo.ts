// Where everything stands in the three water levels, worked out for the screen they are on. A level is laid out in
// scene units (the short side of the screen is 1000, like the pizzeria's scenes), from shares of the play area, so the
// same level fits an iPad either way round, an iPhone and a wide Mac window. The drawings (scenes/) and the game
// (Lead.tsx) both read these numbers, so the water always meets what is drawn.
export interface Pt {
  x: number
  y: number
}
export interface Box {
  W: number
  H: number
  /** Units under the top bar that play must stay clear of. */
  top: number
}
export type LevelId = 'hill' | 'valley' | 'rome'
/** Something that wants water (or just likes a poke). */
export interface Thing extends Pt {
  id: string
  r: number
  /** Stands under the bridge: only a waterfall reaches it. */
  below?: boolean
  /** Reacts to a tap but doesn't need water (a cloud, the sun). */
  toy?: boolean
}
export interface Rock extends Pt {
  r: number
}
export interface Block {
  x0: number
  y0: number
  x1: number
  y1: number
  /** Which house it is (its colors and windows). */
  look: number
}
export interface Bridge {
  /** The gap: from the edge of the hill to the edge of Rome. */
  x0: number
  x1: number
  /** The water's height as it leaves the hill, and the lowest it may arrive in Rome. */
  y0: number
  lipY: number
  /** How steeply the channel may drop (units down per unit across): gentle, like the real ones. */
  slope: number
  /** The piers: x of each, hill side first. A bay stands between two of them. */
  slots: number[]
  floor: number
}
export interface Geo {
  box: Box
  /** The play area. */
  x0: number
  y0: number
  x1: number
  y1: number
  src: Pt
  goal: Pt & { r: number }
  things: Thing[]
  rocks: Rock[]
  blocks: Block[]
  bridge?: Bridge
  /** Where Lupa and Sparkle stand (their feet) and how tall they are. */
  friends: Pt & { h: number }
}

/** The water's own sizes. */
export const WATER = { width: 34, grab: 135, speed: 1700, step: 7 }

export function geoFor(level: LevelId, box: Box): Geo {
  const { W, H, top } = box
  const wide = W > H
  const x0 = 70
  const x1 = W - 70
  const y0 = top + 30
  const y1 = H - 86
  const fx = (k: number) => x0 + k * (x1 - x0)
  const fy = (k: number) => y0 + k * (y1 - y0)
  const at = (id: string, x: number, y: number, r = 100, more: Partial<Thing> = {}): Thing => ({ id, x: fx(x), y: fy(y), r, ...more })
  const friends = { x: wide ? 150 : 130, y: H - 26, h: wide ? 250 : 230 }
  const base = { box, x0, y0, x1, y1, friends, rocks: [], blocks: [] }

  if (level === 'hill') {
    return {
      ...base,
      src: { x: fx(0.5), y: fy(0.1) },
      goal: { x: fx(0.86), y: y1 - 4, r: 105 },
      things: wide
        ? [at('flowers', 0.15, 0.4), at('pond', 0.84, 0.36, 115), at('sheep', 0.5, 0.8), at('sun', 0.9, -0.02, 90, { toy: true }), at('cloud', 0.16, 0.02, 100, { toy: true })]
        : [at('flowers', 0.17, 0.36), at('pond', 0.8, 0.5, 115), at('sheep', 0.42, 0.78), at('sun', 0.86, -0.01, 90, { toy: true }), at('cloud', 0.2, 0.01, 100, { toy: true })],
      rocks: wide
        ? [{ x: fx(0.36), y: fy(0.36), r: 62 }, { x: fx(0.63), y: fy(0.5), r: 72 }, { x: fx(0.3), y: fy(0.68), r: 58 }, { x: fx(0.72), y: fy(0.76), r: 54 }]
        : [{ x: fx(0.42), y: fy(0.3), r: 62 }, { x: fx(0.62), y: fy(0.4), r: 60 }, { x: fx(0.24), y: fy(0.58), r: 60 }, { x: fx(0.68), y: fy(0.72), r: 56 }],
    }
  }

  if (level === 'valley') {
    // The hill's edge on the left, Rome's on the right, and a deep valley between. The water leaves at `y0` and may
    // sink gently on the way; whatever she does it reaches Rome's side at or above the lip.
    const bx0 = fx(wide ? 0.2 : 0.2)
    const bx1 = fx(wide ? 0.82 : 0.84)
    const by0 = fy(wide ? 0.2 : 0.18)
    const slope = 0.2
    const lipY = by0 + (bx1 - bx0) * slope
    const bays = Math.max(4, Math.round((bx1 - bx0) / 175))
    const slots = Array.from({ length: bays + 1 }, (_, i) => bx0 + ((bx1 - bx0) * i) / bays)
    const floor = y1 - 20
    const under = (id: string, k: number, r = 100): Thing => ({ id, x: bx0 + (bx1 - bx0) * k, y: floor - 40, r, below: true })
    return {
      ...base,
      src: { x: bx0 - (wide ? 150 : 96), y: by0 },
      goal: { x: bx1 + 40, y: lipY, r: 60 },
      things: [under('mill', wide ? 0.3 : 0.42, 105), ...(wide ? [under('sheep', 0.58)] : []), under('frogs', wide ? 0.84 : 0.86, 105), at('sun', wide ? 0.5 : 0.5, -0.02, 90, { toy: true })],
      bridge: { x0: bx0, x1: bx1, y0: by0, lipY, slope, slots, floor },
      friends: { ...friends, x: wide ? 130 : 96, h: wide ? 220 : 170 },
    }
  }

  // Rome: streets running down between the houses, with a thirsty friend in each little square.
  const house = (a: number, b: number, c: number, d: number, look: number): Block => ({ x0: fx(a), y0: fy(b), x1: fx(c), y1: fy(d), look })
  return {
    ...base,
    src: { x: fx(0.1), y: fy(0.07) },
    goal: { x: fx(0.6), y: y1 - 70, r: 110 },
    things: wide
      ? [at('lemons', 0.88, 0.2, 105), at('tub', 0.2, 0.62, 115), at('bath', 0.86, 0.7, 105)]
      : [at('lemons', 0.84, 0.2, 105), at('tub', 0.2, 0.6, 115), at('bath', 0.84, 0.66, 105)],
    blocks: wide
      ? [house(0.3, 0.1, 0.52, 0.34, 0), house(0.58, 0.3, 0.74, 0.54, 1), house(0.34, 0.5, 0.5, 0.74, 2), house(0.0, 0.34, 0.13, 0.5, 3)]
      : [house(0.3, 0.1, 0.62, 0.26, 0), house(0.5, 0.36, 0.78, 0.52, 1), house(0.36, 0.62, 0.64, 0.78, 2), house(0.0, 0.3, 0.18, 0.42, 3)],
    friends: { ...friends, x: wide ? 130 : 110, h: wide ? 220 : 200 },
  }
}

/** One step of the water's head toward her finger on open ground: it can go down or sideways, never up, and it
 *  slides round rocks and along the tops and sides of houses. */
export function flow(g: Geo, head: Pt, to: Pt, step: number): Pt {
  let dx = to.x - head.x
  let dy = Math.max(0, to.y - head.y)
  const len = Math.hypot(dx, dy)
  if (len < 0.5) return head
  const k = Math.min(1, step / len)
  dx *= k
  dy *= k
  let nx = Math.min(g.x1, Math.max(g.x0, head.x + dx))
  let ny = Math.min(g.y1, head.y + dy)
  for (const r of g.rocks) {
    const rr = r.r + WATER.width * 0.5
    const d = Math.hypot(nx - r.x, ny - r.y)
    if (d >= rr) continue
    // Push it out to the rock's edge. If that would lift it, it runs round the rock's side instead, downward.
    const qx = r.x + ((nx - r.x) / (d || 1)) * rr
    const qy = r.y + ((ny - r.y) / (d || 1)) * rr
    if (qy >= head.y - 0.5) {
      nx = qx
      ny = qy
      continue
    }
    const right = head.x >= r.x
    const a0 = Math.atan2(head.y - r.y, head.x - r.x)
    const a1 = right ? Math.min(Math.PI / 2, a0 + step / rr) : a0 > 0 ? Math.max(Math.PI / 2, a0 - step / rr) : a0 - step / rr
    nx = r.x + Math.cos(a1) * (rr + 0.5)
    ny = Math.max(head.y, r.y + Math.sin(a1) * (rr + 0.5))
  }
  for (const b of g.blocks) {
    const m = WATER.width * 0.5
    if (nx <= b.x0 - m || nx >= b.x1 + m || ny <= b.y0 - m || ny >= b.y1 + m) continue
    if (head.y <= b.y0 - m + 0.5) {
      // On the roof: along it toward her finger, or toward the nearer end when her finger is straight below.
      ny = b.y0 - m
      if (Math.abs(nx - head.x) < 0.5 && to.y > b.y0) nx = head.x + (head.x < (b.x0 + b.x1) / 2 ? -step : step)
    } else {
      // Against a wall: down along it.
      nx = head.x <= b.x0 - m + 0.5 ? b.x0 - m : head.x >= b.x1 + m - 0.5 ? b.x1 + m : head.x
      ny = Math.min(g.y1, Math.max(ny, head.y + step * 0.7))
    }
  }
  nx = Math.min(g.x1, Math.max(g.x0, nx))
  return { x: nx, y: ny }
}

/** One step along the bridge: only toward Rome, sinking no faster than the channel's gentle slope, never past the lip. */
export function span(b: Bridge, head: Pt, to: Pt, step: number): Pt {
  const dx = Math.min(Math.max(0, to.x - head.x), step)
  if (dx <= 0) return head
  const x = Math.min(b.x1 + 60, head.x + dx)
  if (head.x < b.x0) return { x, y: b.y0 }
  const want = Math.max(head.y, Math.min(to.y, b.lipY))
  return { x, y: Math.min(want, head.y + dx * b.slope, b.lipY) }
}

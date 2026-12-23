// Khaothong Hill's paint (`hill`): the sky as a small grid that remembers how much of each juice is where, never a
// color. Three juices (mango, dragonfruit, blue pea flower) mix like a triangle whose corners, edges and middle are all
// picked by hand, so any mix is a pretty pastel and none can go muddy. A squeeze of lime turns blue pea to purple, as it
// does in the real drink. Pure data (no imports): scripts/hill-paint.test.mjs runs it in Node.

export const GRID = { w: 192, h: 96 }
/** What the grid covers, in degrees from the camera: left and right of straight ahead, and up from the horizon. */
export const SPAN = { az: 64, el0: -3, el1: 47 }

export type Juice = 'mango' | 'dragon' | 'pea'
export const JUICES: Juice[] = ['mango', 'dragon', 'pea']
/** What a fry can be dipped in: a juice, the lime, the coconut milk (clouds) or, at night, starlight. */
export type Dip = Juice | 'lime' | 'coconut' | 'star'

/** The juices (corners), what two make together (edges) and all three (the middle), as sRGB 0..255. */
export const TINT = {
  mango: [255, 190, 74],
  dragon: [255, 104, 168],
  pea: [92, 140, 255],
  mangoDragon: [255, 134, 104],
  mangoPea: [112, 236, 180],
  dragonPea: [200, 132, 255],
  all: [240, 158, 206],
} as const
type RGB = [number, number, number]
/** Every mix is at least this bright and this colorful (0..255). */
export const VIVID = { bright: 232, spread: 84 }

/** The color of a mix, 0..255: `m`, `d` and `p` are how much of each juice (any amounts; only the shares count). */
export function mixOf(m: number, d: number, p: number): RGB {
  const s = m + d + p
  // (Nothing painted: the mist.)
  if (s < 1e-6) return [205, 207, 218]
  const [a, b, c] = [m / s, d / s, p / s]
  const T = TINT
  // The middle takes over where all three meet (27abc is 1 in the very middle, 0 on every edge).
  const mid = 27 * a * b * c
  // Where two meet, their own picked color (4ab is 1 halfway along an edge).
  const k = 4 * Math.max(1, 4 * (a * b + a * c + b * c)) ** -1
  const [md, mp, dp] = [a * b * k, a * c * k, b * c * k]
  const met3 = [0, 1, 2].map((i) => {
    const pure = a * T.mango[i] + b * T.dragon[i] + c * T.pea[i]
    const met = pure * (1 - md - mp - dp) + md * T.mangoDragon[i] + mp * T.mangoPea[i] + dp * T.dragonPea[i]
    return met * (1 - mid) + T.all[i] * mid
  })
  // Never grey: a mix of opposites is pushed away from its brightest channel until it has color again.
  const hi = Math.max(...met3)
  const push = Math.max(1, VIVID.spread / Math.max(1, hi - Math.min(...met3)))
  return met3.map((v) => ((hi - (hi - v) * push) * Math.max(hi, VIVID.bright)) / hi) as RGB
}

export interface Spot {
  /** Degrees right of straight ahead, and up from the horizon. */
  az: number
  el: number
}

/** Dots along a fast stroke. Carry the distance left over from the previous move, so a
 *  coalesced touch paints the same string of stars or coconut puffs as many tiny moves. */
export function trailDots(from: Spot, to: Spot, gap: number, carry: number, emit: (s: Spot) => void) {
  const dx = to.az - from.az, dy = to.el - from.el
  const length = Math.hypot(dx, dy)
  for (let d = gap - carry; d <= length; d += gap) {
    emit({ az: from.az + dx * d / length, el: from.el + dy * d / length })
  }
  return (carry + length) % gap
}

export interface Brush {
  /** Degrees across the brush, half of it. */
  r: number
  /** 0 a hard edge .. 1 soft all the way in. */
  soft: number
  /** How much one dab covers (0..1). */
  flow: number
}

export class Painting {
  /** Mango, dragonfruit, pea (0..1 each, together at most 1), and how freshly wet it is. */
  readonly cells = new Float32Array(GRID.w * GRID.h * 4)
  /** The same as bytes, for the sky's texture. */
  readonly bytes = new Uint8Array(GRID.w * GRID.h * 4)
  dirty = true
  /** How much blue lime has turned purple, in cells: 0 until lime lands on blue paint. */
  turned = 0

  /** One dab. Paint takes the place of what's there a little at a time, so two juices blend where they meet. */
  dab(at: Spot, dip: Juice | 'lime' | 'water', b: Brush) {
    const { w, h } = GRID
    const px = (w - 1) / (2 * SPAN.az)
    const py = (h - 1) / (SPAN.el1 - SPAN.el0)
    // (Higher up, a degree sideways is narrower on screen: the brush stays round.)
    const squeeze = Math.cos((at.el * Math.PI) / 180)
    const cx = (at.az + SPAN.az) * px
    const cy = (at.el - SPAN.el0) * py
    const rx = (b.r * px) / squeeze
    const ry = b.r * py
    const k = JUICES.indexOf(dip as Juice)
    for (let y = Math.max(0, Math.ceil(cy - ry)); y <= Math.min(h - 1, Math.floor(cy + ry)); y++) {
      for (let x = Math.max(0, Math.ceil(cx - rx)); x <= Math.min(w - 1, Math.floor(cx + rx)); x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry)
        if (d >= 1) continue
        const edge = Math.min(1, (1 - d) / Math.max(0.05, b.soft))
        const a = b.flow * edge * edge * (3 - 2 * edge)
        const i = (y * w + x) * 4
        const c = this.cells
        if (dip === 'lime') {
          // Half of the blue turns pink: together that's purple.
          const move = Math.max(0, c[i + 2] - c[i + 1]) * 0.5 * a
          c[i + 2] -= move
          c[i + 1] += move
          this.turned += move
        } else if (dip === 'water') for (let j = 0; j < 3; j++) c[i + j] *= 1 - a
        else for (let j = 0; j < 3; j++) c[i + j] += ((j === k ? 1 : 0) - c[i + j]) * a
        c[i + 3] = Math.max(c[i + 3], a)
      }
    }
    this.dirty = true
  }

  /** A stroke from one spot to another: dabs close enough together that the fastest swipe leaves no gaps. */
  stroke(from: Spot, to: Spot, dip: Juice | 'lime' | 'water', b: Brush) {
    const far = Math.hypot(to.az - from.az, to.el - from.el)
    const n = Math.max(1, Math.ceil(far / (b.r * 0.22)))
    for (let i = 1; i <= n; i++) this.dab({ az: from.az + ((to.az - from.az) * i) / n, el: from.el + ((to.el - from.el) * i) / n }, dip, b)
    return far
  }

  /** The wet shine dries. */
  dry(dt: number) {
    const c = this.cells
    const k = Math.exp(-dt * 1.6)
    let wet = false
    for (let i = 3; i < c.length; i += 4) {
      if (c[i] < 0.004) c[i] = 0
      else {
        c[i] *= k
        wet = true
      }
    }
    if (wet) this.dirty = true
  }

  /** Brings the bytes up to date; false: nothing changed. */
  flush() {
    if (!this.dirty) return false
    for (let i = 0; i < this.cells.length; i++) this.bytes[i] = Math.round(this.cells[i] * 255)
    this.dirty = false
    return true
  }

  /** The average mix in a box of the sky (every few cells), and how covered it is. */
  average(az0: number, az1: number, el0: number, el1: number) {
    const { w, h } = GRID
    const X = (az: number) => Math.round(((az + SPAN.az) / (2 * SPAN.az)) * (w - 1))
    const Y = (el: number) => Math.round(((el - SPAN.el0) / (SPAN.el1 - SPAN.el0)) * (h - 1))
    let [m, d, p, n] = [0, 0, 0, 0]
    for (let y = Math.max(0, Y(el0)); y <= Math.min(h - 1, Y(el1)); y += 3) {
      for (let x = Math.max(0, X(az0)); x <= Math.min(w - 1, X(az1)); x += 3) {
        const i = (y * w + x) * 4
        m += this.cells[i]
        d += this.cells[i + 1]
        p += this.cells[i + 2]
        n++
      }
    }
    n ||= 1
    return { rgb: mixOf(m, d, p), cover: Math.min(1, (m + d + p) / n) }
  }

  /** The mix at one spot. */
  at(s: Spot) {
    return this.average(s.az, s.az, s.el, s.el)
  }
}

/** The animals a cloud can turn into. */
export type CloudKind = 'whale' | 'bunny' | 'elephant' | 'chick'
/** Which one a stroke of coconut milk makes, by its shape. Any stroke makes something. */
export function cloudOf(stroke: Spot[]): { kind: CloudKind; at: Spot; size: number } {
  const az = stroke.map((s) => s.az)
  const el = stroke.map((s) => s.el)
  const [x0, x1, y0, y1] = [Math.min(...az), Math.max(...az), Math.min(...el), Math.max(...el)]
  const w = x1 - x0
  const h = y1 - y0
  const kind: CloudKind = Math.max(w, h) < 4 ? 'chick' : w > h * 1.8 ? 'whale' : h > w * 1.6 ? 'bunny' : 'elephant'
  return { kind, at: { az: (x0 + x1) / 2, el: (y0 + y1) / 2 }, size: Math.min(1.5, Math.max(0.75, 0.7 + Math.max(w, h) / 34)) }
}

// Phang Nga Bay's limestone islands: broad, steep-sided humps with a lopsided rounded top, not columns. Trees cover
// the top and run down the gentler sides to the sea; the steep faces stay bare, cream and grey with rust-orange stains
// and dark cracks, and the sea has nibbled a dark notch round the foot.
//
// One function, `skin`, gives the rock's surface; the rock, its trees and the foam at its foot all
// read it, so they always sit on each other. Everything a boat can reach stays inside the rock's own radius `r`: the
// bumps, the cave's walls and the camera use that circle.
import { BufferAttribute, BufferGeometry, Color } from 'three'
import { P, tint } from '../../../../../engine3d/geo'
import type { Rock } from './layout'

export interface KarstOpts {
  /** Trees on it (default true). */
  cap?: boolean
  /** How finely it's drawn: 12 near the boat, about 8 for rows of rocks behind. */
  seg?: number
  /** Which way its bare cliff looks (radians, 0 = +z, toward the pier); left out, more or less toward the pier. */
  face?: number
  /** 0..1, its own shape; left out, from where it stands. */
  seed?: number
  /** Ko Tapu's shape: a thin foot, widest near the top (`r` is its widest). */
  nail?: boolean
  /** The rocks it stands among: no trees where they'd be buried inside one of these. */
  among?: Rock[]
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const FOOT = -0.6
/** Up to here (m) a hull or someone in a boat could touch the trees: they stay inside the circle. */
const REACH = 4

function skin(r: Rock, o: KarstOpts) {
  const k = o.seed ?? Math.abs(Math.sin(r.x * 12.9898 + r.z * 78.233))
  const ph = k * 30
  const face = o.face ?? (k - 0.5) * 2.2
  const dome = 2 + 1.5 * ((k * 7.3) % 1)
  // The top leans away from the bare face: a cliff in front, a slope behind.
  const lean = o.nail ? 0.06 : 0.26
  return {
    ph,
    /** Where the surface is at angle `a`, `t` of the way up: x and z from the rock's middle, and the height. */
    at(a: number, t: number) {
      const cliff = 1 - smooth(0.6, 0.95, t)
      const lobes = 0.065 * Math.sin(2 * a + ph) + 0.05 * Math.sin(3 * a + 2 * ph)
      const flutes = cliff * (0.028 * Math.sin(8 * a + ph + 1.5 * Math.sin(3 * t)) + 0.02 * Math.sin(13 * a + 3 * ph) + 0.014 * Math.sin(t * 21 + 2 * a))
      const y = r.h * t
      const notch = 1 - 0.09 * (1 - smooth(0.7, 2.2, y))
      const side = o.nail ? (0.44 + 0.56 * smooth(0.02, 0.62, t)) * Math.pow(Math.max(0, 1 - Math.pow(t, 7)), 0.6) : Math.pow(Math.max(0, 1 - Math.pow(t, dome)), 0.6)
      const w = side * (0.87 + lobes + flutes) * notch
      const off = lean * Math.pow(t, 1.6)
      return { x: r.r * (Math.sin(a) * w - Math.sin(face) * off), z: r.r * (Math.cos(a) * w - Math.cos(face) * off), y: y * (1 + 0.06 * Math.sin(2 * a + ph) * smooth(0.5, 0.9, t) * (1 - t)) }
    },
    /** 1 = bare cliff, 0 = trees. */
    bare(a: number, t: number) {
      if (o.nail) return 1 - smooth(0.72, 0.9, t + 0.1 * Math.sin(3 * a + ph))
      const side = 0.36 + 0.62 * Math.cos(a - face) + 0.2 * Math.sin(3 * a + ph) + 0.16 * Math.sin(5 * a + 2 * ph + 4 * t)
      return smooth(0.3, 0.6, side - 0.9 * smooth(0.5, 0.86, t))
    },
  }
}

const GREY = new Color('#92979A')
const CREAM = new Color('#DED2BC')
const RUST = new Color('#CE8455')
const CRACK = new Color('#5C646C')
const WET = new Color('#4A5058')
const MOSS = new Color('#3F7A4A')
export const GREENS = ['#3E7F49', '#55934D', '#6FA553', '#347050', '#4B8A46'].map((c) => new Color(c))

/** One limestone island's parts (vertex colors), in the bay's coordinates. */
export function karst(r: Rock, o: KarstOpts = {}): BufferGeometry[] {
  const seg = o.seg ?? 12
  const cap = o.cap !== false
  const s = skin(r, o)
  const cols = Math.round(seg * (r.r > 12 && seg > 9 ? 5.5 : 4))
  const rows = seg
  // Rows closer together at the foot, where the notch is.
  const ts = [FOOT / r.h, 0.5 / r.h, 1.5 / r.h, 2.5 / r.h, ...Array.from({ length: rows }, (_, j) => 2.5 / r.h + (1 - 2.5 / r.h) * ((j + 1) / rows))]
  const pos: number[] = []
  const rgb: number[] = []
  const index: number[] = []
  const c = new Color()
  ts.forEach((t, j) => {
    for (let i = 0; i < cols; i++) {
      const a = (i / cols) * Math.PI * 2
      const p = s.at(a, Math.max(0, t))
      pos.push(r.x + p.x, t < 0 ? FOOT : p.y, r.z + p.z)
      // Stains run straight down, wandering a little; cracks between the flutes.
      const down = Math.sin(7 * a + s.ph + 0.9 * Math.sin(t * 4 + s.ph))
      const fine = Math.sin(15 * a + 3 * s.ph + 0.6 * Math.sin(t * 9))
      c.copy(GREY).lerp(CREAM, clamp01(0.5 + 0.38 * down + 0.22 * fine))
      c.lerp(RUST, 0.62 * smooth(0.45, 0.95, Math.sin(4 * a + 2 * s.ph) * 0.7 + 0.45 * fine) * smooth(0.04, 0.16, t) * (1 - smooth(0.42, 0.7, t)))
      c.lerp(CRACK, 0.7 * smooth(0.4, 0.9, -fine * 0.6 - down * 0.5 + 0.2 * Math.sin(t * 13 + 5 * a)))
      if (cap) c.lerp(MOSS, 1 - s.bare(a, t))
      c.lerp(WET, 0.75 * (1 - smooth(0.8, 2.4, t * r.h)))
      rgb.push(c.r, c.g, c.b)
      if (j) {
        const n = (i + 1) % cols
        const lo = (j - 1) * cols
        const hi = j * cols
        index.push(lo + i, lo + n, hi + i, lo + n, hi + n, hi + i)
      }
    }
  })
  const rock = new BufferGeometry()
  rock.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  rock.setAttribute('color', new BufferAttribute(new Float32Array(rgb), 3))
  rock.setIndex(index)
  rock.computeVertexNormals()
  // (The same attribute order as the kit's parts, so they merge.)
  const parts = [rock]
  if (!cap) return parts

  // ---- Trees: soft round crowns, dark underneath, wherever it isn't bare ----
  const size = Math.min(3.4, Math.max(1.9, r.r * 0.21)) * (seg < 10 ? 1.35 : 1)
  const tries = Math.round((2 * Math.PI * r.r * r.h * 0.75) / (size * size * 2.7))
  for (let i = 0; i <= tries; i++) {
    // Spread evenly round and up (a sunflower's spiral), the last one on the very top.
    const a = i * 2.39996 + s.ph
    const t = i === tries ? 0.97 : 0.03 + 0.92 * ((i + 0.5) / tries)
    const own = Math.abs(Math.sin(i * 91.7 + s.ph))
    if (s.bare(a, t) > 0.35 + 0.25 * own) {
      // Here and there a few bushes have found a ledge on the bare cliff.
      if (own < 0.985 || o.nail || seg < 10 || t < 0.2) continue
      for (let k = -1; k <= 1; k++) {
        const q = s.at(a + (k * 0.9) / r.r, t + k * 0.012)
        parts.push(tree(r.x + q.x, q.y, r.z + q.z, k ? 0.7 : 1, GREENS[(i + k + 5) % GREENS.length], i + k, 7, [q.x, q.z]))
      }
      continue
    }
    const p = s.at(a, t)
    if (o.among?.some((n) => n !== r && p.y < n.h * 0.6 && Math.hypot(r.x + p.x - n.x, r.z + p.z - n.z) < n.r * 0.72)) continue
    const big = size * (0.75 + 0.5 * own)
    let { x, z } = p
    const y = Math.max(p.y, big * 0.45 + 0.9)
    if (y - big < REACH) {
      const d = Math.hypot(x, z)
      const most = Math.max(0, r.r - big)
      if (d > most) {
        x *= most / d
        z *= most / d
      }
    }
    parts.push(tree(r.x + x, y, r.z + z, big, GREENS[(i * 3 + Math.floor(own * 5)) % GREENS.length], i + s.ph, seg < 10 ? 6 : seg < 12 ? 9 : 11, i === tries ? undefined : [p.x, p.z]))
  }
  return parts
}

/** A tree crown seen from the sea: a lumpy ball, light on top and dark below. `out`: which way is away from the rock
 *  (x, z); the side buried in it is left out. */
export function tree(x: number, y: number, z: number, size: number, green: Color, seed: number, seg = 9, out?: [number, number]): BufferGeometry {
  const g = P.sphere(1, '#FFFFFF', {}, seg)
  if (out) {
    const l = Math.hypot(out[0], out[1]) || 1
    const p = g.attributes.position
    const ix = g.index!
    const kept: number[] = []
    for (let i = 0; i < ix.count; i += 3) {
      const v = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]
      if (v.some((n) => (p.getX(n) * out[0] + p.getZ(n) * out[1]) / l * 0.85 + p.getY(n) * 0.5 > -0.12)) kept.push(...v)
    }
    g.setIndex(kept)
  }
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const [px, py, pz] = [pos.getX(i), pos.getY(i), pos.getZ(i)]
    const k = size * (1 + 0.16 * Math.sin(px * 4 + seed) * Math.cos(pz * 4 + seed * 2) + 0.08 * Math.sin(py * 7 + seed))
    pos.setXYZ(i, x + px * k, y + py * k * 0.82, z + pz * k)
  }
  const c = new Color()
  return tint(g, (_x, py) => {
    const up = clamp01((py - y) / size * 0.6 + 0.55)
    return c.copy(green).multiplyScalar(0.62 + 0.52 * up)
  })
}

/** Foam where the sea meets the rock: a ragged ring that follows its foot. */
export function karstFoam(r: Rock, o: KarstOpts = {}): BufferGeometry {
  const s = skin(r, o)
  const N = 48
  const pos: number[] = []
  const nrm: number[] = []
  const uv: number[] = []
  const index: number[] = []
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2
    const p = s.at(a, 0)
    const d = Math.hypot(p.x, p.z)
    const wide = 0.45 + r.r * 0.03 + 0.25 * Math.sin(5 * a + s.ph) + 0.15 * Math.sin(11 * a)
    for (const k of [(d - 0.4) / d, (d + wide) / d]) {
      pos.push(r.x + p.x * k, 0.03, r.z + p.z * k)
      nrm.push(0, 1, 0)
      uv.push(0, 0)
    }
    if (i < N) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('normal', new BufferAttribute(new Float32Array(nrm), 3))
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2))
  g.setIndex(index)
  return g
}

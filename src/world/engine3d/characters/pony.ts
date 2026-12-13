// A foal for the shared chibi rig (a pony with `Look.sculpted`), from the user's picture of a toy foal (2026-12-13):
// a foal's head instead of a ball (a rounded cranium, full soft cheeks low and wide, narrowing into a big muzzle that
// stands well out in front), a soft grey-mauve muzzle that fades into the coat, raised nostrils with rims and hollows,
// a lower lip under a small open smile, a cream blaze down the face, peach cheeks, tall cupped leaf ears, a swept
// forelock with a curl on the forehead and a flick on top, a mane down the back of the neck, a flowing tail, and legs
// that end in hooves. The body stays the rig's own upright one.
//
// The head is ONE surface: soft blobs melted together (`field`), so the cheeks, the bridge of the nose, the muzzle and
// the lip run into each other with no seams, and its markings are painted on its own points (flush, soft-edged).
// Head coordinates are in head radii R from the head's middle, the body's in body heights H.
import { BufferAttribute, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, Color, LatheGeometry, Matrix4, Quaternion, Vector2, Vector3 } from 'three'
import { placeMatrix, sculpt, type PartOpts, type V3 } from '../geo'
import type { Frame } from './animal'
import type { Look } from './look'

/** The muzzle when a look names none: a soft grey-mauve. */
const MUZZLE = '#C2B1AA'
/** The cheeks' blush: a warm peach (it fades out into the coat). */
const BLUSH = '#F79C8C'
/** Inside the mouth, and the tongue: a little warm red. */
const MOUTH = '#8A3340'
const TONGUE = '#E8736C'

const sm = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}
const tone = (c: string) => new Color(c)
const blend = (a: Color, b: Color, t: number) => a.clone().lerp(b, Math.min(1, Math.max(0, t)))
/** A color a shade darker (and a touch warmer), for hollows. */
const shade = (c: Color, k: number) => c.clone().multiplyScalar(1 - k)

// ---- The head's shape ----

/** One soft blob of the head: an ellipsoid at `c` with radii `r` (tipped `tilt` radians about x). `b` is how hard its
 *  edge is (more: a tighter crease where it meets the next one), `w` how much it counts. */
interface Blob {
  c: V3
  r: V3
  b: number
  w?: number
  tilt?: number
}
const pair = (b: Blob): Blob[] => [b, { ...b, c: [-b.c[0], b.c[1], b.c[2]] }]
const BLOBS: Blob[] = [
  // The cranium, and the neck under it (down into the body's collar).
  { c: [0, 0.16, -0.1], r: [0.9, 0.86, 0.92], b: 2.5 },
  { c: [0, -0.95, -0.2], r: [0.56, 0.5, 0.55], b: 3 },
  // Full cheeks, low and wide.
  ...pair({ c: [0.43, -0.3, 0.12], r: [0.6, 0.55, 0.64], b: 2.5 }),
  // The bridge of the nose, from between the eyes down to the muzzle.
  { c: [0, -0.02, 0.4], r: [0.5, 0.66, 0.48], b: 1.6, tilt: 0.3 },
  // The muzzle: big, wide and round, well out in front; the jaw under it, back to the throat.
  { c: [0, -0.5, 0.86], r: [0.6, 0.42, 0.52], b: 4 },
  // (And a soft fill where the bridge runs into the top of the muzzle, so no crease crosses the blaze there.)
  { c: [0, -0.2, 0.72], r: [0.4, 0.34, 0.42], b: 1.8, tilt: 0.5 },
  { c: [0, -0.8, 0.38], r: [0.46, 0.3, 0.52], b: 3 },
  // The lower lip and chin: its own soft roll under the muzzle, set back a little (the crease between is the mouth).
  { c: [0, -0.9, 0.8], r: [0.4, 0.2, 0.3], b: 2.2 },
  // The nostrils' mounds, wide apart at the muzzle's upper corners.
  ...pair({ c: [0.34, -0.3, 1.12], r: [0.26, 0.22, 0.2], b: 2.5, w: 0.6 }),
]

/** How far inside the head a point is (1 on its surface, more inside). */
function field(x: number, y: number, z: number) {
  let f = 0
  for (const b of BLOBS) {
    const dx = x - b.c[0]
    let dy = y - b.c[1]
    let dz = z - b.c[2]
    if (b.tilt) {
      const c = Math.cos(b.tilt)
      const s = Math.sin(b.tilt)
      ;[dy, dz] = [dy * c + dz * s, dz * c - dy * s]
    }
    const q = (dx / b.r[0]) ** 2 + (dy / b.r[1]) ** 2 + (dz / b.r[2]) ** 2
    if (q < 4) f += (b.w ?? 1) * Math.exp(b.b * (1 - q))
  }
  return f
}

/** Which way the surface faces at a point on it. */
function facing(x: number, y: number, z: number, out = new Vector3()) {
  const e = 0.004
  return out.set(field(x - e, y, z) - field(x + e, y, z), field(x, y - e, z) - field(x, y + e, z), field(x, y, z - e) - field(x, y, z + e)).normalize()
}

/** The middle the head's points are spread round. */
const MID: V3 = [0, -0.2, 0.2]

/** The head's surface out from its middle along (dx, dy, dz), `lift` off it. */
function skinAt(dx: number, dy: number, dz: number, lift = 0): Vector3 {
  const d = new Vector3(dx, dy, dz).normalize()
  let lo = 0
  let hi = 3
  for (let k = 0; k < 18; k++) {
    const r = (lo + hi) / 2
    if (field(MID[0] + d.x * r, MID[1] + d.y * r, MID[2] + d.z * r) >= 1) lo = r
    else hi = r
  }
  const p = new Vector3(MID[0] + d.x * lo, MID[1] + d.y * lo, MID[2] + d.z * lo)
  return lift ? p.addScaledVector(facing(p.x, p.y, p.z), lift) : p
}

/** Where a ray from (ox, oy, oz) going (dx, dy, dz) (a unit vector) first meets the head, or null if it misses. */
function cast(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number): Vector3 | null {
  let t = 0
  while (t < 4 && field(ox + dx * t, oy + dy * t, oz + dz * t) < 1) t += 0.04
  if (t >= 4) return null
  let lo = t - 0.04
  let hi = t
  for (let k = 0; k < 14; k++) {
    const m = (lo + hi) / 2
    if (field(ox + dx * m, oy + dy * m, oz + dz * m) >= 1) hi = m
    else lo = m
  }
  return new Vector3(ox + dx * hi, oy + dy * hi, oz + dz * hi)
}
/** How far out the face is straight in front of (x, y), or null where there is none. */
const frontAt = (x: number, y: number) => cast(x, y, 2.4, 0, 0, -1)?.z ?? null
const lifted = (p: Vector3 | null, lift: number) => (p ? p.addScaledVector(facing(p.x, p.y, p.z), lift) : new Vector3())
/** A point `lift` off the face in front of (x, y); off the top of the head over (x, z); off the back of it behind (x, y). */
const onFace = (x: number, y: number, lift: number) => lifted(cast(x, y, 2.4, 0, 0, -1), lift)
const onTop = (x: number, z: number, lift: number) => lifted(cast(x, 2.4, z, 0, -1, 0), lift)
const onBack = (x: number, y: number, lift: number) => lifted(cast(x, y, -2.4, 0, 0, 1), lift)

const AROUND = 64
const TALL = 44
let headMesh: { pos: Float32Array; nor: Float32Array; index: number[] } | null = null
/** The head's points (one grid wrapped round it, closer together on the face than at the back), the same for every
 *  foal: made once. */
function headShape() {
  if (headMesh) return headMesh
  const side = AROUND + 1
  const pos = new Float32Array(side * (TALL + 1) * 3)
  const nor = new Float32Array(side * (TALL + 1) * 3)
  const n = new Vector3()
  for (let j = 0; j <= TALL; j++) {
    let lat = (j / TALL - 0.5) * Math.PI
    lat -= 0.12 * Math.cos(lat)
    for (let i = 0; i <= AROUND; i++) {
      // (Round from the back of the head; 0 is straight ahead.)
      let turn = (i / AROUND) * Math.PI * 2 - Math.PI
      turn -= 0.3 * Math.sin(turn)
      const p = skinAt(Math.sin(turn) * Math.cos(lat), Math.sin(lat), Math.cos(turn) * Math.cos(lat))
      // (The two edges of the grid meet at the back: the same point on both, so no seam shows.)
      if (i === 0 || i === AROUND) p.x = 0
      facing(p.x, p.y, p.z, n)
      pos.set([p.x, p.y, p.z], (j * side + i) * 3)
      nor.set([n.x, n.y, n.z], (j * side + i) * 3)
    }
  }
  const index: number[] = []
  for (let j = 0; j < TALL; j++)
    for (let i = 0; i < AROUND; i++) {
      const a = j * side + i
      const c = a + side
      index.push(a, a + 1, c + 1, a, c + 1, c)
    }
  return (headMesh = { pos, nor, index })
}

/** A shape from points, normals and colors. */
function shapeOf(pos: ArrayLike<number>, nor: ArrayLike<number> | null, rgb: ArrayLike<number>, index: number[]) {
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(Float32Array.from(pos), 3))
  g.setIndex(index)
  if (nor) g.setAttribute('normal', new BufferAttribute(Float32Array.from(nor), 3))
  else g.computeVertexNormals()
  g.setAttribute('color', new BufferAttribute(Float32Array.from(rgb), 3))
  return g
}

/** The foal's colors, from its look. */
function palette(look: Look) {
  const coat = tone(look.fur)
  const muzzle = tone(look.muzzle ?? MUZZLE)
  return { coat, cream: tone(look.light), muzzle, lip: shade(muzzle, 0.09), blush: tone(BLUSH), hollow: tone(look.ear ?? '#A27468'), hoof: tone(look.dark), mane: (look.mane ?? [look.dark]).map(tone) }
}

/** The color of the head's skin at a point on it: the coat, the cream blaze (wide on the forehead, narrower between
 *  the eyes, flowing down into the muzzle), the muzzle fading into both, a darker lower lip, and the cheeks' blush. */
function skinColor(pal: ReturnType<typeof palette>, x: number, y: number, z: number) {
  const ax = Math.abs(x)
  let c = pal.coat
  if (z > 0) {
    const half = 0.18 + 0.1 * sm(0.3, 0.8, y) + 0.05 * sm(0.0, -0.35, y)
    const blaze = sm(half + 0.12, half - 0.06, ax) * sm(-0.58, -0.22, y) * sm(0.0, 0.3, z)
    c = blend(c, pal.cream, blaze * 0.92)
    // The muzzle's color reaches up over the nostrils and round under the chin (not up the sides under the eyes); the
    // blaze runs a little way into it.
    const q = Math.sqrt((x / 0.76) ** 2 + ((y + 0.6) / 0.6) ** 2 + ((z - 0.9) / 0.66) ** 2)
    const nose = Math.exp(-((Math.hypot(ax - NOSE.x, y - NOSE.y) / 0.2) ** 2)) * sm(0.7, 0.95, z)
    const m = Math.max(sm(1.18, 0.74, q) * (1 - 0.8 * blaze * sm(-0.48, -0.2, y)) * sm(-0.02, -0.24, y), 0.95 * nose)
    c = blend(c, pal.muzzle, m)
    c = blend(c, pal.lip, 0.75 * sm(-0.86, -0.98, y) * sm(0.6, 0.15, ax) * sm(0.45, 0.8, z))
    const d = Math.hypot(ax - 0.76, (y + 0.28) * 1.15)
    c = blend(c, pal.blush, 0.62 * Math.exp(-((d / 0.27) ** 2)) * sm(-0.1, 0.25, z) * (1 - m))
  }
  return c
}

/** Where a nostril is on the muzzle (her left one; the other mirrors it), how far round it the head's own skin is cut
 *  away (`hole`) and how far the nostril's own skin reaches (`reach`). */
const NOSE = { x: 0.34, y: -0.3, hole: 0.2, reach: 0.34 }
function noseFrame(s: number) {
  const at = new Vector3(s * NOSE.x, NOSE.y, frontAt(s * NOSE.x, NOSE.y) ?? 1)
  const out = facing(at.x, at.y, at.z)
  // Up along the skin (leaning in toward the middle), and across it.
  const up = new Vector3(-s * 0.3, 1, 0)
  up.addScaledVector(out, -up.dot(out)).normalize()
  return { at, out, up, across: new Vector3().crossVectors(up, out) }
}

/** A nostril: the muzzle's own skin round it (the same surface, the same color), swelling a little into a soft rim
 *  and then sinking into a teardrop hollow that goes dark. It takes the place of the head's skin there, so the hollow
 *  is a real dent, not a ring stuck on. */
function nostril(pal: ReturnType<typeof palette>, s: number) {
  const { at, out, up, across } = noseFrame(s)
  const rings = 16
  const seg = 32
  const pos: number[] = []
  const rgb: number[] = []
  const flat: number[] = []
  const index: number[] = []
  const p = new Vector3()
  const n = new Vector3()
  const dark = blend(pal.muzzle, tone('#3A242C'), 0.86)
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2
    for (let k = 0; k <= rings; k++) {
      const rho = (k / rings) ** 0.85 * NOSE.reach
      const u = Math.cos(a) * rho
      const v = Math.sin(a) * rho
      // The muzzle's own surface under this point.
      p.copy(at).addScaledVector(across, u).addScaledVector(up, v)
      const base = cast(p.x + out.x * 0.4, p.y + out.y * 0.4, p.z + out.z * 0.4, -out.x, -out.y, -out.z) ?? p.clone()
      // The teardrop: round and wide low down, narrowing to its top.
      const d = Math.hypot(u / (0.1 * (1 - 0.28 * Math.sin(a))), (v + 0.01) / 0.125)
      const dent = 0.1 * sm(1.05, 0.2, d)
      const rim = 0.014 * Math.exp(-(((d - 1.15) / 0.25) ** 2))
      // (Its edge tucks just under the head's skin, where the two are the same surface.)
      const seat = -0.014 * sm(0.88, 1, rho / NOSE.reach)
      const skin = skinColor(pal, base.x, base.y, base.z)
      const c = blend(skin, dark, sm(1.0, 0.4, d))
      facing(base.x, base.y, base.z, n)
      flat.push(n.x, n.y, n.z, sm(1.3, 1.75, d))
      base.addScaledVector(out, rim - dent + seat)
      pos.push(base.x, base.y, base.z)
      rgb.push(c.r, c.g, c.b)
    }
  }
  const side = rings + 1
  for (let i = 0; i < seg; i++)
    for (let k = 0; k < rings; k++) {
      const a = i * side + k
      const b = ((i + 1) % seg) * side + k
      index.push(a, b + 1, b, a, a + 1, b + 1)
    }
  const g = shapeOf(pos, null, rgb, index)
  // Out past the rim it is the head's own skin: shade it exactly as the head does there. Its middle faces straight out.
  const nor = g.attributes.normal
  for (let i = 0; i < nor.count; i++) {
    const k = flat[i * 4 + 3]
    n.fromBufferAttribute(nor, i).multiplyScalar(1 - k)
    n.x += flat[i * 4] * k
    n.y += flat[i * 4 + 1] * k
    n.z += flat[i * 4 + 2] * k
    if (i % side === 0) n.copy(out)
    n.normalize()
    nor.setXYZ(i, n.x, n.y, n.z)
  }
  return g
}

/** The mouth, lying in the crease between the muzzle and the lower lip: a small open smile (dark inside along the
 *  upper lip, the tongue's warm red below). Returns it built round `at`, the mouth's middle. */
let smileMade: { at: Vector3; shape: BufferGeometry } | null = null
function smile() {
  if (smileMade) return { at: smileMade.at, shape: smileMade.shape.clone() }
  /** The crease's height at x: where the face dips in between the muzzle and the lip. */
  const crease = (x: number) => {
    let last = frontAt(x, -0.7) ?? 0
    let falling = false
    for (let y = -0.71; y > -1.08; y -= 0.01) {
      const z = frontAt(x, y)
      if (z === null) return null
      if (z < last) falling = true
      else if (falling) return y + 0.01
      last = z
    }
    return null
  }
  const LIFT = 0.014
  const half = 0.22
  const cols = 20
  const rows = 4
  const mid = crease(0) ?? -0.88
  const at = new Vector3(0, mid, frontAt(0, mid) ?? 1)
  const pos: number[] = []
  const rgb: number[] = []
  const nor: number[] = []
  const dark = tone(MOUTH)
  const red = tone(TONGUE)
  const n = new Vector3()
  for (let i = 0; i <= cols; i++) {
    const u = (i / cols) * 2 - 1
    const x = u * half
    // (Where the lip stops short of the muzzle's width the crease carries on as the muzzle's own edge.)
    const y0 = (crease(x) ?? mid + 0.1 * u * u) + 0.04 * u * u
    const thick = 0.085 * (1 - u * u) ** 0.75
    for (let j = 0; j <= rows; j++) {
      const v = j / rows
      const y = y0 + thick * (0.5 - v)
      const z = frontAt(x, y) ?? at.z
      facing(x, y, z, n)
      const lift = LIFT * (0.12 + 0.88 * (1 - u * u))
      pos.push(x - at.x + n.x * lift, y - at.y + n.y * lift, z - at.z + n.z * lift)
      nor.push(n.x, n.y, n.z)
      const c = blend(dark, red, sm(0.35, 0.8, v) * sm(1, 0.55, Math.abs(u)))
      rgb.push(c.r, c.g, c.b)
    }
  }
  const index: number[] = []
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const a = i * (rows + 1) + j
      const b = a + rows + 1
      index.push(a, a + 1, b + 1, a, b + 1, b)
    }
  smileMade = { at, shape: shapeOf(pos, nor, rgb, index) }
  return { at, shape: smileMade.shape.clone() }
}

/** A tall leaf of an ear from a ball: a thick rim all round, cupped, a hollow inside it. */
function ear(pal: ReturnType<typeof palette>, o: PartOpts) {
  const rim = blend(pal.coat, tone('#FFFFFF'), 0.08)
  const deep = shade(pal.hollow, 0.22)
  const tints: Color[] = []
  const g = sculpt('#ffffff', 34, (p) => {
    const t = (p.y + 1) / 2
    const ring = Math.max(1e-4, Math.sqrt(Math.max(0, 1 - p.y * p.y)))
    const across = p.x / ring
    const fore = p.z / ring
    // The leaf: narrow where it leaves the head, widest a third of the way up, a rounded point on top.
    const wide = (0.42 * (1 - t) ** 1.5 + Math.sin(Math.PI * t ** 0.8) ** 0.62) * 0.92
    const body = Math.sin(Math.PI * Math.min(1, t * 1.08) ** 0.7) ** 0.6
    const u = Math.abs(across)
    let z: number
    if (fore >= 0) {
      // The front: up over the rim, then down into the hollow.
      const crest = Math.exp(-(((u - 0.8) / 0.17) ** 2))
      z = (0.16 * crest - 0.2 * sm(0.74, 0.15, u)) * body * Math.min(1, fore * 4)
      tints.push(blend(blend(rim, pal.hollow, sm(0.8, 0.62, u) * sm(0, 0.2, fore) * sm(0.985, 0.9, t)), deep, sm(0.5, 0, u) * sm(0.75, 0.1, t) * 0.8))
    } else {
      z = fore * 0.34 * (0.5 + 0.5 * body)
      tints.push(pal.coat)
    }
    p.set(across * wide, p.y, z + 0.3 * (across * wide) ** 2)
  })
  const rgb = g.attributes.color
  for (let i = 0; i < rgb.count; i++) rgb.setXYZ(i, tints[i].r, tints[i].g, tints[i].b)
  return g.applyMatrix4(placeMatrix(o))
}

/** A lock of hair: a tapering shape swept along `pts`, `wide(t)` across (0 at the root .. 1 at the tip) and `flat`
 *  times that thick (the thin way faces `up`), cut into `strands` grooves all the way along, the strands' crests in the
 *  lighter color. */
function lock(pts: Vector3[], wide: (t: number) => number, o: { up: V3; flat?: number; strands?: number; along?: number; colors: Color[]; groove?: number; twist?: number }) {
  const strands = o.strands ?? 5
  const around = strands * 6
  const along = o.along ?? 16
  const curve = new CatmullRomCurve3(pts, false, 'centripetal')
  const up = new Vector3(...o.up).normalize()
  const pos: number[] = []
  const rgb: number[] = []
  const c = new Vector3()
  const ahead = new Vector3()
  const a = new Vector3()
  const b = new Vector3()
  const p = new Vector3()
  const [low, high] = [o.colors[0], o.colors[1] ?? o.colors[0]]
  for (let j = 0; j <= along; j++) {
    const t = j / along
    curve.getPoint(t, c)
    curve.getTangent(t, ahead)
    a.crossVectors(ahead, up).normalize()
    b.crossVectors(a, ahead).normalize()
    const w = Math.max(0.004, wide(t))
    for (let i = 0; i < around; i++) {
      const turn = (i / around) * Math.PI * 2
      const crest = Math.abs(Math.sin((strands * (turn + (o.twist ?? 0) * t)) / 2))
      const r = w * (1 - (o.groove ?? 0.2) * (1 - crest))
      p.copy(c).addScaledVector(a, Math.cos(turn) * r).addScaledVector(b, Math.sin(turn) * r * (o.flat ?? 0.6))
      pos.push(p.x, p.y, p.z)
      const col = blend(low, high, crest ** 1.6 * (0.55 + 0.45 * t))
      rgb.push(col.r, col.g, col.b)
    }
  }
  const index: number[] = []
  for (let j = 0; j < along; j++)
    for (let i = 0; i < around; i++) {
      const q = j * around + i
      const r = j * around + ((i + 1) % around)
      index.push(q, r + around, r, q, q + around, r + around)
    }
  return shapeOf(pos, null, rgb, index)
}

/** A lock's width along it: nothing at the root, fullest `peak` of the way along, down to a point. */
const plume = (w: number, peak = 0.4, tip = 1) => (t: number) => {
  const e = Math.log(0.5) / Math.log(peak)
  return w * Math.sin(Math.PI * t ** e) ** (t ** e < 0.5 ? 0.55 : tip)
}

/** Where things go on the foal's head (head-local meters), for whoever pins something to it (the vet). */
export interface PonySkull {
  /** The face straight in front of (x, y): the point on it, and which way it faces. */
  skin(x: number, y: number): { at: V3; out: V3 }
  /** The middle of each ear (her right, her left). */
  ears: [V3, V3]
  /** A bow's place at the foot of her left ear, clear of the forelock (brushed up too), and how it lies. */
  bow: { at: V3; rot: V3 }
  /** The middle of each cheek's blush. */
  cheeks: [V3, V3]
}

/** The foal's head: `outlined` and `plain` parts for the head, the resting `smile` (built round `mouth`), and the
 *  forelock and mane (`locks`: they fluff and droop together, on the rig's mane pivot). */
export function ponyHead(look: Look, f: Frame) {
  const { R, headY } = f
  const pal = palette(look)
  const place = new Matrix4().compose(new Vector3(0, headY, 0), new Quaternion(), new Vector3(R, R, R))
  const local = (v: Vector3): V3 => [v.x * R, headY + v.y * R, v.z * R]

  // The head itself, painted.
  const { pos, nor, index } = headShape()
  const rgb = new Float32Array(pos.length)
  for (let i = 0; i < pos.length; i += 3) {
    const c = skinColor(pal, pos[i], pos[i + 1], pos[i + 2])
    rgb.set([c.r, c.g, c.b], i)
  }
  // (The nostrils bring their own skin: the head's is left out there.)
  const holes = [-1, 1].map((s) => noseFrame(s).at)
  const inHole = (i: number) => holes.some((h) => Math.hypot(pos[i * 3] - h.x, pos[i * 3 + 1] - h.y, pos[i * 3 + 2] - h.z) < NOSE.hole)
  const kept: number[] = []
  for (let t = 0; t < index.length; t += 3) if (!(inHole(index[t]) || inHole(index[t + 1]) || inHole(index[t + 2]))) kept.push(index[t], index[t + 1], index[t + 2])
  const outlined: BufferGeometry[] = [shapeOf(pos, nor, rgb, kept)]
  const plain: BufferGeometry[] = []
  const ears: V3[] = []
  for (const s of [-1, 1]) {
    // Tall ears set wide on the corners of the head, leaning out, their hollows turned a little to the side.
    const at: V3 = [s * 0.6, 1.04, -0.16]
    outlined.push(ear(pal, { at, rot: [-0.12, s * 0.3, -s * 0.42], scale: [0.3, 0.58, 0.3] }))
    ears.push(local(new Vector3(s * 0.74, 1.3, -0.18)))
    plain.push(nostril(pal, s))
  }
  for (const g of [...outlined, ...plain]) g.applyMatrix4(place)

  const mouth = smile()
  mouth.shape.applyMatrix4(new Matrix4().makeScale(R, R, R))

  // ---- The forelock and the mane ----
  const hair = pal.mane
  // Every lock of the forelock grows from one crown, its root sunk in the head under the hair on top.
  const crown = () => onTop(0, -0.05, -0.2)
  const tip = (p: Vector3, x: number, y: number, z: number) => p.clone().add(new Vector3(x, y, z))
  const sweep = onFace(0.6, 0.72, 0.1)
  const curl = onFace(0.1, 0.66, 0.15)
  const locks: BufferGeometry[] = [
    // The hair on top of the head between the ears, from the poll forward: the roots are under it.
    lock([onTop(0, -0.62, -0.1), onTop(0, -0.25, 0.14), onTop(0, 0.15, 0.17), onTop(0.02, 0.5, 0.02)], plume(0.44, 0.5, 0.7), { up: [0, 1, 0.2], flat: 0.5, strands: 6, colors: hair }),
    // The big sweep: from over her right ear, forward and across the top of the forehead to her left, its tip turning
    // up over the temple; a second one lies behind it, higher, down to her left ear.
    lock([onTop(-0.36, 0.0, -0.18), onTop(-0.2, 0.36, 0.2), onFace(0.1, 0.9, 0.23), onFace(0.42, 0.8, 0.16), sweep, tip(sweep, 0.06, 0.07, 0.01)], plume(0.29, 0.45, 1.6), { up: [0.1, 0.6, 0.8], flat: 0.8, strands: 5, along: 20, colors: hair, twist: 0.5 }),
    lock([onTop(-0.3, -0.22, -0.18), onTop(-0.05, 0.1, 0.26), onTop(0.3, 0.26, 0.22), onTop(0.54, 0.3, 0.12), onFace(0.72, 0.8, 0.06)], plume(0.24, 0.45, 1.6), { up: [0.3, 0.9, 0.3], flat: 0.75, strands: 5, colors: hair, twist: 0.4 }),
    // A small lock the other way, down by her right temple.
    lock([crown(), onTop(-0.3, 0.3, 0.14), onFace(-0.46, 0.86, 0.11), onFace(-0.58, 0.74, 0.06)], plume(0.15, 0.42, 1.6), { up: [-0.3, 0.6, 0.7], flat: 0.75, strands: 4, colors: hair, twist: -0.4 }),
    // The curl that falls on the forehead: it stops high, and its tip turns back up.
    lock([onTop(-0.16, 0.1, -0.18), onTop(-0.1, 0.44, 0.2), onFace(-0.05, 0.86, 0.18), onFace(0.03, 0.7, 0.12), curl, tip(curl, 0.07, 0.08, 0.03)], plume(0.16, 0.4, 1.5), { up: [0, 0.3, 1], flat: 0.7, strands: 4, colors: hair, twist: 0.8 }),
    // The flick on top.
    lock([crown(), new Vector3(-0.06, 1.2, 0.08), new Vector3(0.05, 1.36, 0.1), new Vector3(0.2, 1.41, 0.06)], plume(0.15, 0.4, 1.5), { up: [0, 0.2, 1], flat: 0.7, strands: 4, colors: hair, twist: 0.6 }),
    // The mane: three locks lying over each other down the back of the head and neck, ending at different heights...
    lock([onTop(0, -0.3, -0.12), onBack(0, 0.55, 0.1), onBack(0, 0.0, 0.11), onBack(-0.03, -0.5, 0.1), new Vector3(-0.05, -1.0, -0.8), new Vector3(-0.08, -1.32, -0.78)], plume(0.3, 0.42, 0.9), { up: [0, 0, -1], flat: 0.45, strands: 5, along: 20, colors: hair, twist: 0.3 }),
    lock([onTop(-0.1, -0.3, -0.12), onBack(-0.26, 0.5, 0.07), onBack(-0.42, -0.05, 0.07), onBack(-0.44, -0.55, 0.07), new Vector3(-0.42, -0.98, -0.66), new Vector3(-0.5, -1.2, -0.6)], plume(0.25, 0.45, 0.9), { up: [-0.45, 0, -1], flat: 0.45, strands: 5, along: 18, colors: hair, twist: 0.4 }),
    lock([onTop(0.1, -0.3, -0.12), onBack(0.26, 0.46, 0.07), onBack(0.4, -0.1, 0.07), onBack(0.4, -0.6, 0.07), new Vector3(0.38, -0.95, -0.68)], plume(0.23, 0.45, 0.9), { up: [0.45, 0, -1], flat: 0.45, strands: 5, along: 18, colors: hair, twist: -0.4 }),
    // ...and one that grows from under them and comes round her right shoulder (it shows from the front).
    lock([onBack(-0.2, 0.5, -0.08), skinAt(-0.6, 0.42, -0.85, 0.05), skinAt(-0.95, 0.02, -0.6, 0.06), new Vector3(-0.92, -0.78, -0.36), new Vector3(-0.98, -1.08, -0.3)], plume(0.21, 0.5, 0.9), { up: [-1, 0, -0.1], flat: 0.5, strands: 4, along: 18, colors: hair, twist: 0.5 }),
  ]
  for (const g of locks) g.applyMatrix4(place)

  const skull: PonySkull = {
    skin(x, y) {
      const px = x / R
      const py = (y - headY) / R
      const z = frontAt(px, py) ?? 0
      const out = facing(px, py, z)
      return { at: [x, y, z * R], out: [out.x, out.y, out.z] }
    },
    ears: [ears[0], ears[1]],
    bow: { at: local(lifted(cast(2.4, 0.7, 0.16, -1, 0, 0), 0.17)), rot: [0, 0.75, -0.3] },
    cheeks: [local(new Vector3(-0.76, -0.3, frontAt(0.76, -0.3) ?? 0.6)), local(new Vector3(0.76, -0.3, frontAt(0.76, -0.3) ?? 0.6))],
  }
  return { outlined, plain, mouth: local(mouth.at), smile: [mouth.shape], locks, skull }
}

// ---- The body's own parts ----

/** A shape turned round the y axis from `profile` ([radius, height] going up), each point of the profile in its own
 *  color. `smooth` runs a curve through the profile first, so a limb has no rings where its points were. */
function turned(profile: [number, number, Color][], o: PartOpts, smooth = 0, seg = 40) {
  let pts = profile
  if (smooth) {
    const curve = new CatmullRomCurve3(profile.map(([r, y]) => new Vector3(r, y, 0)), false, 'catmullrom', 0.5)
    pts = Array.from({ length: smooth + 1 }, (_, i) => {
      const t = i / smooth
      const q = curve.getPoint(t)
      const k = t * (profile.length - 1)
      const a = Math.min(profile.length - 2, Math.floor(k))
      return [Math.max(0, q.x), q.y, blend(profile[a][2], profile[a + 1][2], k - a)]
    })
  }
  const g = new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), seg)
  g.deleteAttribute('uv')
  const n = pts.length
  const rgb = new Float32Array(g.attributes.position.count * 3)
  for (let i = 0; i < g.attributes.position.count; i++) {
    const c = pts[i % n][2]
    rgb.set([c.r, c.g, c.b], i * 3)
  }
  g.setAttribute('color', new BufferAttribute(rgb, 3))
  return g.applyMatrix4(placeMatrix(o))
}

/** The foal's body (body-local): the rig's own tummy with a cream chest and belly fading into the coat, and two legs,
 *  each one shape from inside the hip down to a little flare of coat over a hoof. `c` is the look's chub, `round` the
 *  tummy's stretch (as the rig's). */
export function ponyBody(look: Look, c: number, round: V3) {
  const H = look.height
  const pal = palette(look)
  const parts: BufferGeometry[] = []
  // The tummy: the rig's capsule (clothes are cut for it), its front painted.
  const tummy = new CapsuleGeometry(0.155 * H, 0.1 * H, 12, 44)
  tummy.deleteAttribute('uv')
  const pos = tummy.attributes.position
  const rgb = new Float32Array(pos.count * 3)
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / H
    const y = pos.getY(i) / H
    const z = pos.getZ(i) / H
    const front = z / Math.max(1e-4, Math.hypot(x, z))
    const k = 0.72 * sm(0.45, 0.98, front) * sm(-0.2, -0.1, y) * sm(0.19, 0.06, y) * sm(0.02, 0.09, z)
    const col = blend(pal.coat, pal.cream, k)
    rgb.set([col.r, col.g, col.b], i * 3)
  }
  tummy.setAttribute('color', new BufferAttribute(rgb, 3))
  parts.push(tummy.applyMatrix4(placeMatrix({ at: [0, 0.34 * H, 0], scale: round })))
  const k = 1 + (c - 1) * 0.6
  const legX = 0.085 * H * (1 + (c - 1) * 0.7)
  const low = shade(pal.coat, 0.07)
  for (const s of [-1, 1]) {
    // (The leg's top is a closed dome inside the tummy, narrower than the tummy is there: no gap at the hip.)
    parts.push(turned([[0.05, 0.05, low], [0.068, 0.058, low], [0.07, 0.07, low], [0.063, 0.092, pal.coat], [0.06, 0.13, pal.coat], [0.061, 0.18, pal.coat], [0.056, 0.225, pal.coat], [0.036, 0.262, pal.coat], [0, 0.272, pal.coat]], { at: [s * legX, 0, 0], scale: [H * k, H, H * k] }, 14))
    parts.push(hoof(pal, 0.066, 0.077, 0.072, { at: [s * legX, 0, 0.008 * H], scale: [H * k, H, H * k * 1.14] }))
  }
  return parts
}

/** A hoof standing on y = 0: `top` wide where the coat covers it, flaring cleanly out to `bottom` on the ground,
 *  `tall`, its bottom edge rounded. */
function hoof(pal: ReturnType<typeof palette>, top: number, bottom: number, tall: number, o: PartOpts) {
  const dark = pal.hoof
  const edge = blend(dark, tone('#FFFFFF'), 0.12)
  return turned([[0, 0, dark], [bottom * 0.86, 0, dark], [bottom * 0.95, tall * 0.02, dark], [bottom * 0.99, tall * 0.07, dark], [bottom, tall * 0.14, dark], [top * 1.02, tall * 0.9, edge], [top * 0.9, tall, edge], [0, tall, edge]], o)
}

/** One arm (in its shoulder pivot's space, hanging out a little as the rig's arms do): one shape from a round
 *  shoulder down to a flare of coat over a hoof. `s`: -1 her right, 1 her left. */
export function ponyArm(look: Look, s: number) {
  const H = look.height
  const pal = palette(look)
  const low = shade(pal.coat, 0.07)
  const hang: PartOpts = { rot: [0, 0, s * 0.35], scale: [H, H, H] }
  const arm = turned([[0.036, -0.158, low], [0.054, -0.152, low], [0.057, -0.14, low], [0.05, -0.118, pal.coat], [0.048, -0.075, pal.coat], [0.051, -0.03, pal.coat], [0.049, 0.008, pal.coat], [0.036, 0.034, pal.coat], [0, 0.044, pal.coat]], hang, 14)
  // (The hoof hangs from the arm's end, sole down, its top under the flare of coat.)
  const tip = hoof(pal, 0.054, 0.066, 0.066, { at: [0, -0.21, 0] })
  return [arm, tip.applyMatrix4(placeMatrix(hang))]
}

/** The tail: a full plume that leaves the back, sweeps out to her right and down, and flicks up at its tip (so it
 *  shows beside her legs from the front). Built round `root`, body-local. */
export function ponyTail(look: Look, root: V3) {
  const H = look.height
  const pal = palette(look)
  const pts = ([[0, 0.01, 0.03], [-0.05, 0.0, -0.08], [-0.15, -0.07, -0.14], [-0.235, -0.15, -0.12], [-0.3, -0.205, -0.06], [-0.35, -0.19, 0.0]] as V3[]).map(([x, y, z]) => new Vector3(x, y, z))
  const g = lock(pts, plume(0.07, 0.42, 1.5), { up: [0, 1, 0], flat: 0.8, strands: 6, along: 24, colors: pal.mane, twist: 1.2, groove: 0.22 })
  return g.applyMatrix4(placeMatrix({ at: root, scale: [H, H, H] }))
}

// A pelican for the shared chibi rig (2026-12-13, from the user's reference picture of a white pelican at a ship's
// wheel): a plump pear of a body on orange legs with webbed feet, a long neck in a soft S, a small round head with a
// tuft of feathers, big eyes sitting right on top of a huge orange bill with a hooked tip, the pouch hanging under it,
// and white wings that end in dark flight feathers like fingers. The bill is two halves on one hinge at the face (the
// rig's `beak`): it rests a little open in a smile and swings wide with the voice, pink inside.
//
// Body coordinates are in heights H (body-local, feet at 0), head coordinates in head radii R from the head's middle
// (head-local: the head pivot is at the bottom of the neck, so a nod or a turn swings the whole neck), wing
// coordinates in H from the shoulder pivot (the wing hangs down -y).
import { beginLeg } from './legs'
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Matrix4, Vector3, type ColorRepresentation } from 'three'
import { bake, P, sculpt, type V3 } from '../geo'
import type { Look } from './look'

/** The pelican's proportions on the rig (animal.ts frameOf): a small head (in H) high on its neck, big eyes set close
 *  over the bill, the wings' shoulders on the pear's slope. */
export const PELICAN = {
  R: 0.165,
  headY: 0.3,
  eyeSize: 0.29,
  eyeY: 0.17,
  shoulder: [0.14, 0.46, -0.005] as V3,
}

const MOUTH = '#C9506B'
const TONGUE = '#FF8FA8'
/** The flight feathers at the end of each wing: soft charcoal plum, not black. */
const FLIGHT = '#4A4458'
const BUTTON = '#FFFFFF'

const mix = (a: string, b: string, k: number) => '#' + new Color(a).lerp(new Color(b), k).getHexString()

/** A closed skin over rings of points (each ring the same count, going round), capped at both ends, smooth-shaded.
 *  `color(i, j)` paints point j of ring i, so a color edge follows a row of the mesh. */
export function birdSkin(rings: Vector3[][], color: (i: number, j: number) => ColorRepresentation): BufferGeometry {
  const n = rings[0].length
  const pos: number[] = []
  for (const r of rings) for (const p of r) pos.push(p.x, p.y, p.z)
  const mid = (r: Vector3[]) => r.reduce((s, p) => s.add(p), new Vector3()).multiplyScalar(1 / n)
  const a = mid(rings[0])
  const b = mid(rings[rings.length - 1])
  const first = rings.length * n
  pos.push(a.x, a.y, a.z, b.x, b.y, b.z)
  const index: number[] = []
  for (let i = 0; i + 1 < rings.length; i++) {
    for (let j = 0; j < n; j++) {
      const p = i * n + j, q = i * n + ((j + 1) % n), r = (i + 1) * n + ((j + 1) % n), s = (i + 1) * n + j
      index.push(p, q, r, p, r, s)
    }
  }
  const last = (rings.length - 1) * n
  for (let j = 0; j < n; j++) {
    index.push(first, (j + 1) % n, j)
    index.push(first + 1, last + j, last + ((j + 1) % n))
  }
  // Facing out, whichever way the rings were wound.
  let vol = 0
  const u = new Vector3(), v = new Vector3(), w = new Vector3()
  for (let i = 0; i < index.length; i += 3) {
    u.fromArray(pos, index[i] * 3)
    v.fromArray(pos, index[i + 1] * 3)
    w.fromArray(pos, index[i + 2] * 3)
    vol += u.dot(v.cross(w))
  }
  if (vol < 0) for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]]
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(index)
  g.computeVertexNormals()
  const out = bake(g, '#FFFFFF', {}, true)
  const rgb = out.attributes.color
  const c = new Color()
  for (let i = 0; i < rings.length; i++) {
    for (let j = 0; j < n; j++) {
      c.set(color(i, j))
      rgb.setXYZ(i * n + j, c.r, c.g, c.b)
    }
  }
  c.set(color(0, 0))
  rgb.setXYZ(first, c.r, c.g, c.b)
  c.set(color(rings.length - 1, 0))
  rgb.setXYZ(first + 1, c.r, c.g, c.b)
  return out
}

const SIDE = new Vector3(1, 0, 0)
/** A skin swept along a path in the y-z plane: at each of `rows` stations, `section(t, angle)` gives a point of the
 *  outline as [across, up] (up: square to the path, in its plane). */
function sweep(path: (t: number) => Vector3, section: (t: number, a: number) => [number, number], rows: number, around: number, color: (t: number, a: number) => ColorRepresentation, from = 0, to = 1) {
  const rings: Vector3[][] = []
  const ts: number[] = []
  for (let i = 0; i <= rows; i++) {
    const t = from + ((to - from) * i) / rows
    ts.push(t)
    const c = path(t)
    const ahead = path(Math.min(1, t + 0.01)).sub(path(Math.max(0, t - 0.01))).normalize()
    const up = new Vector3().crossVectors(ahead, SIDE).normalize()
    const ring: Vector3[] = []
    for (let j = 0; j < around; j++) {
      const [x, y] = section(t, (j / around) * Math.PI * 2)
      ring.push(new Vector3(c.x + x, c.y + up.y * y, c.z + up.z * y))
    }
    rings.push(ring)
  }
  return birdSkin(rings, (i, j) => color(ts[i], (j / around) * Math.PI * 2))
}

/** A feather: a flat teardrop from its root (the origin) to its rounded tip `len` along +y, `wide` across z. */
function feather(color: string, len: number, wide: number, thick: number, m: Matrix4, point = 0.45) {
  const g = sculpt(color, 28, (p) => {
    const t = (p.y + 1) / 2
    const k = 1 - point * t ** 1.6
    p.set(p.x * thick * k, t * len, p.z * wide * k)
  })
  return g.applyMatrix4(m)
}

const place = (at: V3, rx = 0, ry = 0, rz = 0) => new Matrix4().makeTranslation(...at).multiply(new Matrix4().makeRotationZ(rz)).multiply(new Matrix4().makeRotationY(ry)).multiply(new Matrix4().makeRotationX(rx))

// ---- The body ----

const BODY = { y: 0.345, rx: 0.196, ry: 0.212, rz: 0.2 }
/** The pear: a point of a unit ball pushed into the body's shape (still in ball units). */
function pear(p: Vector3) {
  const w = 1 - 0.2 * p.y
  const back = Math.min(1, Math.max(0, -p.z * 2))
  p.x *= w
  // (The chest is full in front; the rump sits out behind, low.)
  p.z = p.z * w * (1 + 0.1 * back) + 0.05 * (1 - p.y * p.y) - 0.14 * back * Math.max(0, -p.y)
}
/** The body's surface at a height (H) and a turn round it (0: the front), `k` times out from its middle. */
function bodyAt(H: number, y: number, turn = 0, k = 1): V3 {
  const u = Math.max(-0.999, Math.min(0.999, (y - BODY.y) / BODY.ry))
  const r = Math.sqrt(1 - u * u)
  const p = new Vector3(Math.sin(turn) * r, u, Math.cos(turn) * r)
  pear(p)
  return [p.x * BODY.rx * H * k, y * H, p.z * BODY.rz * H * k]
}
/** A shell of cloth over the pear between two heights (ball units): out from the body there, tucked inside elsewhere,
 *  so its hems are real edges. */
function cloth(H: number, color: string, from: number, to: number, k: number) {
  return sculpt(color, 48, (p) => {
    const on = p.y >= from && p.y <= to
    pear(p)
    const s = on ? k : 0.94
    p.set(p.x * BODY.rx * H * s, BODY.y * H + p.y * BODY.ry * H * (on ? 1 + (k - 1) * 0.6 : 0.94), p.z * BODY.rz * H * s)
  })
}

/** The body, legs and webbed feet, and the clothes that fit them: a shirt (a polo gets a collar and two buttons) over
 *  shorts with little cuffs round the tops of the legs. */
export function pelicanBody(look: Look) {
  const H = look.height
  const leg = look.ear ?? '#FF9A52'
  const main: BufferGeometry[] = []
  const plain: BufferGeometry[] = []
  main.push(sculpt(look.fur, 48, (p) => {
    pear(p)
    p.set(p.x * BODY.rx * H, BODY.y * H + p.y * BODY.ry * H, p.z * BODY.rz * H)
  }))
  for (const s of [-1, 1]) {
    const x = s * 0.075 * H
    const endLeg = beginLeg(s, main)
    // The leg, a knobbly knee, and the foot: three toes fanned out with the web between them.
    main.push(P.cyl(0.024 * H, 0.019 * H, 0.17 * H, leg, { at: [x, 0.1 * H, 0.012 * H] }, 24))
    main.push(P.sphere(0.026 * H, leg, { at: [x, 0.085 * H, 0.012 * H], scale: [1, 0.8, 1] }, 24))
    main.push(sculpt(leg, 36, (p) => {
      // (A flat fan: narrow at the heel, wide at the toes, its front edge scalloped between them.)
      const front = Math.max(0, p.z)
      const fan = 0.42 + 0.62 * (p.z + 1) / 2
      const scallop = 1 - 0.16 * front * (0.5 - 0.5 * Math.cos(p.x * Math.PI * 2))
      p.set(p.x * fan * 0.072 * H, p.y * 0.014 * H, (p.z * scallop * 0.085 + 0.035) * H)
    }, { at: [x, 0.016 * H, 0.012 * H], rot: [0, s * 0.22, 0] }))
    for (const a of [-0.42, 0, 0.42]) {
      const turn = a + s * 0.22
      main.push(P.capsule(0.013 * H, 0.085 * H, leg, { at: [x + Math.sin(turn) * 0.062 * H, 0.024 * H, 0.012 * H + Math.cos(turn) * 0.062 * H], rot: [Math.PI / 2, turn, 0], order: 'YXZ' }))
    }
    endLeg()
  }
  const o = look.outfit
  if (o) {
    main.push(cloth(H, o.color, o.shorts ? -0.3 : -0.62, 1, 1.065))
    if (o.shorts) {
      main.push(cloth(H, o.shorts, -1, -0.2, 1.04))
      for (const s of [-1, 1]) {
        const endLeg = beginLeg(s, main)
        main.push(P.cyl(0.04 * H, 0.046 * H, 0.05 * H, o.shorts, { at: [s * 0.075 * H, 0.142 * H, 0.012 * H] }, 36))
        endLeg()
      }
    }
    if (o.kind === 'polo' || o.kind === 'shirt' || o.kind === 'blouse') {
      // The collar: a band round the bottom of the neck and two flaps lying open on the chest.
      const band = o.kind === 'blouse' ? '#FFFFFF' : o.color
      main.push(P.torus(0.086 * H, 0.017 * H, band, { at: [0, 0.536 * H, 0.014 * H], rot: [Math.PI / 2 - 0.1, 0, 0], scale: [1, 1, 1.2] }))
      for (const s of [-1, 1]) main.push(P.rbox(0.07 * H, 0.014 * H, 0.05 * H, 0.007 * H, band, { at: [s * 0.042 * H, 0.522 * H, 0.108 * H], rot: [0.75, s * -0.35, s * -0.3] }))
      for (const y of [0.47, 0.415]) {
        const at = bodyAt(H, y, 0, 1.075)
        plain.push(P.sphere(0.01 * H, BUTTON, { at, scale: [1, 1, 0.5] }, 12))
      }
    }
  }
  return { main, plain }
}

// ---- A wing (the rig's arm), hanging from its shoulder ----

/** One wing, `s` -1 the left, 1 the right: folded, it's a long white blade down the side with the dark flight feathers
 *  at its end; lifted (a wave, a cheer, a hold on the wheel) they spread like fingers. */
export function pelicanWing(look: Look, s: number) {
  const H = look.height
  const parts: BufferGeometry[] = []
  // (Built hanging straight down, then leaned out from the body.)
  const lean = new Matrix4().makeRotationZ(s * 0.24)
  const put = (g: BufferGeometry) => parts.push(g.applyMatrix4(lean))
  const x = s * 0.02 * H
  // The flight feathers first (under the white ones): five, fanned from the wing's end, the front ones longest.
  for (let i = 0; i < 5; i++) {
    const fan = -0.42 + i * 0.3
    put(feather(FLIGHT, (0.125 - Math.abs(i - 1.2) * 0.008) * H, 0.03 * H, 0.012 * H, place([x + s * 0.004 * H, -0.235 * H, (0.04 - i * 0.027) * H], Math.PI + fan, 0, 0)))
  }
  // The white cover feathers over their roots: a row of three.
  for (let i = 0; i < 3; i++) put(feather(look.light, 0.11 * H, 0.04 * H, 0.014 * H, place([x + s * 0.015 * H, -0.16 * H, (0.044 - i * 0.048) * H], Math.PI - 0.14 + i * 0.2, 0, 0), 0.3))
  // The wing itself: thick at the shoulder, a flat blade below, its back edge fuller.
  put(sculpt(look.fur, 40, (p) => {
    const t = (1 - p.y) / 2
    const k = 1 - 0.3 * t * t
    p.set(p.x * (0.054 - 0.014 * t) * H + x, (p.y * 0.14 - 0.118) * H, (p.z * 0.102 * k - 0.014 - 0.012 * t) * H)
  }))
  const o = look.outfit
  if (o) put(P.sphere(0.058 * H, o.color, { at: [s * 0.006 * H, -0.012 * H, -0.004 * H], scale: [0.86, 1, 1.12] }, 36))
  return parts
}

// ---- The tail ----

export function pelicanTail(look: Look, root: V3) {
  const H = look.height
  // Three short feathers fanned out behind, tipping down.
  return [-1, 0, 1].map((i) => feather(i ? look.light : look.fur, (i ? 0.14 : 0.16) * H, 0.015 * H, 0.052 * H, new Matrix4().makeTranslation(...root).multiply(new Matrix4().makeRotationY(i * -0.5)).multiply(new Matrix4().makeRotationX(-Math.PI / 2 - 0.72)), 0.3))
}

// ---- The head, the neck and the bill ----

/** How far the bill's halves stand apart at rest and how much further the voice swings them (radians: top, bottom). */
export interface BeakSwing {
  rest: [number, number]
  talk: [number, number]
}

export function pelicanHead(look: Look, f: { H: number; R: number; headY: number }) {
  const { H, R, headY } = f
  const at = (x: number, y: number, z: number): V3 => [R * x, headY + R * y, R * z]
  const bill = look.dark
  const tip = mix(look.ear ?? '#FF9A52', '#E8703A', 0.35)
  const ridge = mix(bill, '#FFE9C4', 0.4)
  const pouch = mix(bill, look.ear ?? '#FF9A52', 0.3)
  const capped = !!look.extras?.some((e) => e === 'officer-cap' || e === 'cap' || e === 'sunhat' || e === 'spare-hat' || e === 'chef-hat' || e === 'scrub-cap')

  const main: BufferGeometry[] = []
  const plain: BufferGeometry[] = []
  // The head: a ball a little long front to back, with soft cheeks where the bill grows out of it.
  main.push(sculpt(look.fur, 48, (p) => {
    const cheek = Math.exp(-((p.y + 0.3) ** 2) / 0.16) * Math.max(0, p.z)
    p.set(p.x * (1 + 0.05 * cheek) * R, headY + p.y * R, p.z * (1.03 + 0.04 * cheek) * R)
  }))
  // The neck, from inside the collar up into the back of the head in a soft S: thick at the shoulders, slim in the
  // middle. (Head-local: the pivot is its bottom.)
  const spine = new CatmullRomCurve3([new Vector3(0, -0.08 * H, 0.03 * H), new Vector3(0, 0.015 * H, 0.004 * H), new Vector3(0, 0.1 * H, -0.04 * H), new Vector3(0, 0.185 * H, -0.045 * H), new Vector3(0, headY - 0.25 * R, -0.02 * H)])
  main.push(sweep((t) => spine.getPoint(t), (t, a) => {
    const r = (0.094 - 0.11 * t + 0.09 * t * t) * H
    return [Math.cos(a) * r, Math.sin(a) * r * 0.94]
  }, 20, 36, () => look.fur))
  // The tuft: a few loose feathers, on the crown, or sticking out from under a hat at both sides.
  const plumes: [number, number, number, number, number, number][] = capped
    ? [[-0.8, 0.5, -0.42, -0.95, 1.25, 0.5], [0.8, 0.5, -0.42, -0.95, -1.25, 0.5], [-0.84, 0.3, -0.36, -0.7, 1.75, 0.4], [0.84, 0.3, -0.36, -0.7, -1.75, 0.4]]
    : [[0, 0.9, -0.1, -0.5, 0, 0.52], [-0.16, 0.86, -0.22, -0.8, 0.25, 0.44], [0.16, 0.86, -0.22, -0.8, -0.25, 0.44], [0, 0.78, -0.42, -1.15, 0, 0.4]]
  for (const [x, y, z, back, side, len] of plumes) main.push(feather(look.fur, len * R, 0.16 * R, 0.13 * R, place(at(x, y, z), back, 0, side), 0.8))

  // The bill: both halves grow from a root inside the cheeks and point forward and a little down. They swing on one
  // hinge where the bill leaves the face (not at the root: an open bill then hangs under the head with the white
  // neck showing between its halves), so the part of each half behind it turns inside the head, out of sight.
  const root = at(0, -0.34, 0.42)
  const slope = 0.21
  const L = 2.3 * R
  const dir = new Vector3(0, -Math.sin(slope), Math.cos(slope))
  const down = new Vector3(0, -Math.cos(slope), -Math.sin(slope))
  const HINGE = 0.48 * R
  const hinge = new Vector3(...root).addScaledVector(dir, HINGE).toArray() as V3
  // (The back of the mouth: pink on the face between the two halves, hidden inside them when the bill is shut.)
  plain.push(P.sphere(R, MOUTH, { at: [0, hinge[1] - 0.02 * R, hinge[2] - 0.05 * R], rot: [slope, 0, 0], scale: [0.43, 0.15, 0.2] }, 24))
  /** Rounds the bill's end off. */
  const end = (t: number, from: number) => (t <= from ? 1 : Math.sqrt(Math.max(0, 1 - ((t - from) / (1 - from)) ** 2)))
  const wide = (t: number) => R * (0.58 - 0.29 * t ** 1.15)
  // The top half: wide and flat with a soft ridge, its end hooked down in a darker nail.
  const hook = (t: number) => Math.max(0, (t - 0.74) / 0.26) ** 2
  const topPath = (t: number) => new Vector3(...root).addScaledVector(dir, L * t).addScaledVector(down, hook(t) * 0.17 * R)
  const top: BufferGeometry[] = [sweep(topPath, (t, a) => {
    const e = end(t, 0.86)
    const c = Math.cos(a), s = Math.sin(a)
    const high = (0.25 - 0.14 * t) * R * (0.82 + 0.18 * (1 - Math.abs(c)) ** 1.5)
    return [c * wide(t) * e, s >= 0 ? s * high * e : s * (0.05 + 0.1 * hook(t)) * R * e]
  }, 30, 36, (t, a) => (t > 0.865 ? tip : t > 0.1 && Math.sin(a) > 0.55 ? ridge : bill), 0, 0.995)]
  // (The roof of the mouth: pink, just under it.)
  const topPlain = [sweep(topPath, (t, a) => {
    const e = end(t, 0.6)
    return [Math.cos(a) * wide(t) * 0.86 * e, Math.sin(a) >= 0 ? 0 : Math.sin(a) * 0.075 * R * e]
  }, 16, 24, () => MOUTH, 0.1, 0.8)]
  // The bottom half: a slim rim with the pouch hanging under it, deepest near the throat.
  const jawPath = (t: number) => new Vector3(...root).addScaledVector(dir, L * 0.97 * t).addScaledVector(down, 0.035 * R)
  const sag = (t: number) => R * (0.1 + 0.66 * Math.sin(Math.PI * Math.min(1, t / 0.96) ** 0.95) ** 1.2) * (1 - t ** 3)
  const jaw: BufferGeometry[] = [sweep(jawPath, (t, a) => {
    const e = end(t, 0.88)
    const c = Math.cos(a), s = Math.sin(a)
    return [c * wide(t) * 0.95 * e, s >= 0 ? s * 0.035 * R * e : -(Math.abs(s) ** 0.8) * (0.04 * R + sag(t)) * e]
  }, 30, 36, () => pouch, 0, 0.995)]
  // (The floor of the mouth and the tongue on it.)
  const jawPlain = [sweep(jawPath, (t, a) => {
    const e = end(t, 0.6)
    return [Math.cos(a) * wide(t) * 0.82 * e, Math.sin(a) >= 0 ? Math.sin(a) * 0.052 * R * e : 0]
  }, 16, 24, () => MOUTH, 0.1, 0.82)]
  const tongueAt = jawPath(0.42).addScaledVector(down, -0.06 * R)
  jawPlain.push(P.sphere(0.2 * R, TONGUE, { at: [0, tongueAt.y, tongueAt.z], rot: [slope, 0, 0], scale: [1, 0.2, 2.2] }, 24))
  const mouth = jawPath(0.5)
  const swing: BeakSwing = look.open ? { rest: [0.05, 0.17], talk: [0.2, 0.36] } : { rest: [0, 0], talk: [0.24, 0.48] }
  return { main, plain, top, topPlain, jaw, jawPlain, hinge, swing, mouth: [0, mouth.y, mouth.z] as V3 }
}

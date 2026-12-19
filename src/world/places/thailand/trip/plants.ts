// Thailand's plants drawn as geometry in the toon look, shared by Koh Samet (island/scenery.ts and its games) and
// Phang Nga Bay (boat-trip/bay): the coconut palm with its ringed, curving trunk and drooping fronds, and the
// helpers that build it (a stick from one point to another, a part moved by a whole matrix, a seeded random).
import { BufferGeometry, Color, Euler, Matrix4, Quaternion, Vector3, type ColorRepresentation } from 'three'
import { P } from '../../../engine3d/geo'

export const up = new Vector3(0, 1, 0)
const q = new Quaternion()
const m4 = new Matrix4()
/** A part moved by a whole matrix (bake's Euler angles can't lean a palm frond). */
export function xf(g: BufferGeometry, pos: Vector3, quat: Quaternion, s = 1) {
  return g.applyMatrix4(m4.compose(pos, quat, new Vector3(s, s, s)))
}
/** A cylinder from a to b. */
export function stick(a: Vector3, b: Vector3, r0: number, r1: number, c: string, seg = 8) {
  const d = b.clone().sub(a)
  const g = P.cyl(r1, r0, d.length(), c, {}, seg)
  return xf(g, a.clone().add(b).multiplyScalar(0.5), q.clone().setFromUnitVectors(up, d.normalize()))
}
export function rng(seed: number) {
  const next = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  // Render another version of the same plant without moving the next one.
  next.fork = (): (() => number) => rng(seed)
  return next
}
/** Paints every vertex of a part one color. */
export const recolor = (g: BufferGeometry, c: ColorRepresentation) => {
  const col = new Color(c)
  const a = g.attributes.color
  for (let v = 0; v < a.count; v++) a.setXYZ(v, col.r, col.g, col.b)
  return g
}

/** The joints of the ringed trunk, in order from its base to its crown. */
export function palmTrunk(base: Vector3, h: number, lean: Vector3): Vector3[] {
  return Array.from({ length: 7 }, (_, i) => {
    const s = i / 6
    return base.clone().add(new Vector3(lean.x * h * 0.34 * s * s, h * s, lean.z * h * 0.34 * s * s))
  })
}

export const palmRadius = (segment: number, fraction = 0) => 0.2 - segment * 0.012 - fraction * 0.022

/** A coconut palm: a curved ringed trunk leaning `lean` (a ground vector, its length how far), fronds, coconuts.
 *  `s` scales the trunk's girth and the crown (a palm seen from far across the water wants a bigger crown). */
export function palmGeo(R: () => number, base: Vector3, h: number, lean: Vector3, s = 1): BufferGeometry[] {
  return palmFromTrunk(R, palmTrunk(base, h, lean), s)
}

/** Build a palm around the same trunk joints its climbing animals use. */
export function palmFromTrunk(R: () => number, pts: Vector3[], s = 1): BufferGeometry[] {
  const out: BufferGeometry[] = []
  for (let i = 0; i < pts.length - 1; i++) out.push(stick(pts[i], pts[i + 1], palmRadius(i) * s, palmRadius(i, 1) * s, i % 2 ? '#C9A57A' : '#BD9870', 7))
  const top = pts[pts.length - 1]
  out.push(P.sphere(0.26 * s, '#A98A62', { at: [top.x, top.y, top.z] }, 8))
  const n = 8
  const spin = R() * Math.PI
  for (let k = 0; k < n; k++) {
    const yaw = spin + (k / n) * Math.PI * 2
    const droop = 0.55 + (k % 2) * 0.35 + R() * 0.2
    const g = recolor(P.prism([[0, 0], [0.42, 0.7], [0.3, 1.9], [0, 2.9], [-0.3, 1.9], [-0.42, 0.7]], 0.05, '#ffffff'), k % 2 ? '#5DB85F' : '#74C96A')
    out.push(xf(g, top.clone().add(new Vector3(0, 0.05 * s, 0)), new Quaternion().setFromEuler(new Euler(Math.PI / 2 + droop * 0.6 - 0.15, yaw, 0, 'YXZ')), s))
  }
  for (let k = 0; k < 3; k++) {
    const a = spin + k * 2.1
    out.push(P.sphere(0.17 * s, '#8A6A3E', { at: [top.x + Math.sin(a) * 0.25 * s, top.y - 0.28 * s, top.z + Math.cos(a) * 0.25 * s] }, 8))
  }
  return out
}

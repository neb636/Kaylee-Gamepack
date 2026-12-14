// The farm's rice: every hill in the four paddies as instances of three shapes (one draw call each): a clump of leaf blades (a seedling, then young, tall, and golden, all one shape scaled and recolored),
// the grain heads that come out on top and droop as they ripen, and the short stubble left when she cuts it. Each hill's
// look is set by rice3d.ts every frame: how big, which way it leans (wind, a droopy dry seedling, Kaylee wading past),
// and its colors.
// With the scene polish (engine3d/polish.ts, its `rice` part) the three shapes are finer: long blades that rise and
// arch over, small plump grains in pairs along four bending plumes, and they sway a little in the wind.
import { Color, CylinderGeometry, InstancedMesh, Matrix4, Quaternion, SphereGeometry, Vector3, type BufferGeometry } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { blade, leafToon, plant, windy, woody } from '../../../../../engine3d/foliage'
import { merge, P } from '../../../../../engine3d/geo'
import { polish } from '../../../../../engine3d/polish'
import { toon } from '../../../../../engine3d/toon'

/** One shape for many hills: drawn in one go. */
export class Instanced {
  readonly mesh: InstancedMesh
  constructor(geo: BufferGeometry, count: number, bag: Bag) {
    // (The polished shapes carry a tint and a sway per corner: the leaf material reads them.)
    this.mesh = geo.attributes.sway ? windy(new InstancedMesh(bag.add(geo), leafToon(), count)) : new InstancedMesh(bag.add(geo), toon('#ffffff', true), count)
    this.mesh.frustumCulled = false
    for (let i = 0; i < count; i++) this.mesh.setColorAt(i, new Color('#ffffff'))
  }
  set(i: number, m: Matrix4, c?: Color) {
    this.mesh.setMatrixAt(i, m)
    if (c) this.mesh.setColorAt(i, c)
  }
  done() {
    this.mesh.instanceMatrix.needsUpdate = true
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true
  }
  dispose() {
    this.mesh.dispose()
  }
}

/** A clump of leaf blades, 1 m tall (scaled down to a seedling): flat tapering leaves fanning out from the base. */
export function bladesGeometry() {
  if (polish('rice'))
    return plant(
      Array.from({ length: 15 }, (_, k) => {
        // Long narrow blades: the middle three stand, the rest rise and arch out all round.
        const g = blade({ len: 0.95 + ((k * 37) % 10) * 0.022, wide: 0.05, lift: k < 3 ? 1.53 : 1.47 - (k % 4) * 0.07, droop: k < 3 ? 0.4 : 0.8 + (k % 3) * 0.4, seed: 200 + k, seg: 4, thin: true, sway: 0.02 })
        return g.rotateY((k / 15) * Math.PI * 2 + (k % 2) * 0.3).translate(Math.sin(k * 2.4) * 0.03, 0, Math.cos(k * 2.4) * 0.03)
      }),
    )
  const parts: BufferGeometry[] = []
  const n = 11
  for (let i = 0; i < n; i++) {
    const turn = (i / n) * Math.PI * 2 + (i % 2) * 0.3
    const tilt = i < 2 ? 0.04 : 0.1 + (i % 3) * 0.07
    const h = i < 2 ? 1 : 0.74 + ((i * 37) % 10) * 0.024
    const r = 0.035 + Math.sin(tilt) * h * 0.5
    // (A flattened 4-sided cone: a leaf, its flat side facing out from the clump.)
    parts.push(P.cone(0.042, h, '#ffffff', { at: [Math.sin(turn) * r, h / 2, Math.cos(turn) * r], rot: [Math.cos(turn) * tilt, turn, -Math.sin(turn) * tilt], scale: [1, 1, 0.34] }, 4))
  }
  return merge(parts)
}

/** The grain heads on a 1 m clump: three panicles rising out of the top and bending over, fat beads of grain along
 *  them. */
export function headsGeometry() {
  if (polish('rice')) {
    // Four heavy plumes bending over, small plump grains in pairs all along them.
    const grains: BufferGeometry[] = []
    for (let k = 0; k < 4; k++) {
      const turn = (k / 4) * Math.PI * 2 + 0.5
      const dx = Math.sin(turn)
      const dz = Math.cos(turn)
      for (let j = 0; j < 7; j++) {
        const a = 0.2 + j * 0.36
        const out = 0.03 + (1 - Math.cos(a)) * 0.13
        const y = 0.88 + Math.sin(a) * 0.14
        const s = (j % 2 ? 1 : -1) * 0.016
        grains.push(woody(new SphereGeometry(0.034 - j * 0.0015, 5, 3), j % 2 ? '#FFFFFF' : '#F1E6D2', { at: [dx * out + dz * s, y, dz * out - dx * s], scale: [0.85, 1.5, 0.85], tint: 1, sway: 0.02 }))
      }
    }
    return plant(grains)
  }
  const parts: BufferGeometry[] = []
  for (let k = 0; k < 3; k++) {
    const turn = (k / 3) * Math.PI * 2 + 0.5
    const dx = Math.sin(turn)
    const dz = Math.cos(turn)
    for (let j = 0; j < 5; j++) {
      // An arc: up out of the clump, then over and down.
      const a = 0.35 + j * 0.42
      const out = 0.04 + Math.sin(a) * 0.15
      const y = 0.9 + Math.cos(a) * 0.13
      const s = 0.05 - j * 0.004
      parts.push(P.sphere(s, '#ffffff', { at: [dx * out, y, dz * out], scale: [1, 1.35, 1] }, 7))
    }
  }
  return merge(parts)
}

/** What's left after the sickle: a ring of short cut stalks, 1 m tall (scaled to a few centimeters). */
export function stubbleGeometry() {
  if (polish('rice'))
    return plant(
      Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2
        return woody(new CylinderGeometry(0.018, 0.022, 1, 5), '#FFFFFF', { at: [Math.sin(a) * 0.06, 0.5, Math.cos(a) * 0.06], tint: 1 })
      }),
    )
  const parts: BufferGeometry[] = []
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    parts.push(P.cyl(0.018, 0.022, 1, '#ffffff', { at: [Math.sin(a) * 0.06, 0.5, Math.cos(a) * 0.06], rot: [Math.cos(a) * 0.15, 0, -Math.sin(a) * 0.15] }, 5))
  }
  return merge(parts)
}

const q = new Quaternion()
const spin = new Quaternion()
const axis = new Vector3()
const at = new Vector3()
const scl = new Vector3()
/** A hill's matrix: standing at (x, y, z), `w` wide and `h` tall, leaning `lx`/`lz` radians (toward +x / +z). */
export function hillMatrix(m: Matrix4, x: number, y: number, z: number, w: number, h: number, lx: number, lz: number, turn: number) {
  const tilt = Math.hypot(lx, lz)
  // (Lean toward +x is a turn about -z, toward +z a turn about +x.)
  if (tilt > 1e-4) q.setFromAxisAngle(axis.set(lz / tilt, 0, -lx / tilt), tilt)
  else q.identity()
  q.multiply(spin.setFromAxisAngle(axis.set(0, 1, 0), turn))
  return m.compose(at.set(x, y, z), q, scl.set(w, Math.max(1e-4, h), w))
}

// The farm's rice: every hill in the four paddies as instances of three shapes (golden/plants.ts; one draw call each): a clump of leaf blades (a seedling, then young, tall, and golden, all one shape scaled and recolored),
// the grain heads that come out on top and droop as they ripen, and the short stubble left when she cuts it. Each hill's
// look is set by rice3d.ts every frame: how big, which way it leans (wind, a droopy dry seedling, Kaylee wading past),
// and its colors.
import { Color, InstancedMesh, Matrix4, Quaternion, Vector3, type BufferGeometry } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { leafToon } from '../../../../../engine3d/foliage'

/** One shape for many hills: drawn in one go. */
export class Instanced {
  readonly mesh: InstancedMesh
  private some = false
  private drawn = false
  constructor(geo: BufferGeometry, count: number, bag: Bag) {
    this.mesh = new InstancedMesh(bag.add(geo), leafToon(), count)
    this.mesh.frustumCulled = false
    for (let i = 0; i < count; i++) this.mesh.setColorAt(i, new Color('#ffffff'))
  }
  set(i: number, m: Matrix4, c?: Color) {
    this.mesh.setMatrixAt(i, m)
    if (m.elements[0] || m.elements[2]) this.some = true
    if (c) this.mesh.setColorAt(i, c)
  }
  done() {
    // (Nothing up yet, or all cut: not drawn at all. The first frame draws it once, so its shader is ready.)
    this.mesh.visible = this.some || !this.drawn
    this.drawn = true
    this.some = false
    this.mesh.instanceMatrix.needsUpdate = true
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true
  }
  dispose() {
    this.mesh.dispose()
  }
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

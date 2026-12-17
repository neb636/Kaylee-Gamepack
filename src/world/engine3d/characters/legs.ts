// Soft two-joint legs. Keep the little toys in a crowd at one draw for the entire
// body, and keep all the original vertices (the bath paints directly on them).
// Builders mark the leg pieces before the merge, including cuffs, claws and spots.
import { type BufferAttribute, type BufferGeometry, Group, Matrix4, Mesh, Vector3 } from 'three'
import { smoothstep } from '../../../sdk/math'
import { movingHull } from '../glow'
import type { Rig } from './animal'

interface Range {
  side: number
  start: number
  count: number
}

const sides = new WeakMap<BufferGeometry, number>()

/** Mark everything added to these arrays before the returned function is called. */
export function beginLeg(side: number, ...parts: BufferGeometry[][]) {
  const starts = parts.map(p => p.length)
  return () => parts.forEach((ps, i) => {
    for (let j = starts[i]; j < ps.length; j++) sides.set(ps[j], side)
  })
}

const ranges = new WeakMap<Group, Range[]>()

/** solidMix keeps the vertices in this order, even for non-indexed pieces. */
export function bindLegs(torso: Group, main: BufferGeometry[], plain: BufferGeometry[]) {
  const blocks: Range[] = []
  let start = 0
  for (const g of [...main, ...plain]) {
    const side = sides.get(g)
    const count = g.attributes.position.count
    if (side) {
      const prev = blocks.at(-1)
      if (prev?.side === side && prev.start + prev.count === start) prev.count += count
      else blocks.push({ side, start, count })
    }
    start += count
  }
  if (!blocks.length) return
  ranges.set(torso, blocks)
  movingHull((torso.children[0] as Mesh).geometry)
}

const point = new Vector3()
const normal = new Vector3()
const knee = new Vector3()
const ankle = new Vector3()
const temp = new Matrix4()
const a = new Matrix4()
const b = new Matrix4()
const c = new Matrix4()
const localA = new Matrix4()
const localB = new Matrix4()
const localC = new Matrix4()
const identity = new Matrix4()

// Map a vertical bone of length len to the line from top to end. Flex in
// the direction of travel, allowing a little reach on a really long step.
function bone(m: Matrix4, top: Vector3, end: Vector3, len: number, restY: number, x: number, z: number) {
  const dy = (end.y - top.y) / len
  const dz = (end.z - top.z) / len
  const k = 1 / Math.max(0.001, Math.hypot(dy, dz))
  m.set(
    1, (top.x - end.x) / len, 0, top.x,
    // The paw is wider than a thigh is long. Keep the cross section
    // upright enough that the back of a bent knee cannot fold through itself.
    0, -dy, dz * k * 0.24, top.y,
    0, -dz, 0.76 - dy * k * 0.24, top.z,
    0, 0, 0, 1,
  ).multiply(temp.makeTranslation(-x, -restY, -z))
}

/** The rest pose of just one patch of moving skin. Allocated on the first step. */
class Skin {
  private pos: BufferAttribute
  private nor: BufferAttribute
  private vertices: Float32Array
  private normals: Float32Array
  private weights: Float32Array
  private inverse: Matrix4

  constructor(geo: BufferGeometry, private start: number, count: number, private local: Matrix4, hip: number, sole: number) {
    this.inverse = local.clone().invert()
    this.pos = geo.attributes.position as BufferAttribute
    this.nor = geo.attributes.normal as BufferAttribute
    this.vertices = this.pos.array.slice(start * 3, (start + count) * 3) as Float32Array
    this.normals = this.nor.array.slice(start * 3, (start + count) * 3) as Float32Array
    this.weights = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const y = point.fromArray(this.vertices, i * 3).applyMatrix4(local).y
      const h = (y - sole) / (hip - sole)
      // Foot → shin → thigh → pelvis. Hold the hip seam exactly
      // under the clothing even at full extension.
      this.weights[i] = smoothstep(0.105, 0.38, h) + smoothstep(0.34, 0.7, h) + smoothstep(0.71, 1, h)
    }
  }

  pose(thigh: Matrix4, shin: Matrix4, foot: Matrix4) {
    // Same bones in the mesh's rest coordinates, including scaled GLBs.
    const m0 = localC.multiplyMatrices(this.inverse, foot).multiply(this.local).elements
    const m1 = localB.multiplyMatrices(this.inverse, shin).multiply(this.local).elements
    const m2 = localA.multiplyMatrices(this.inverse, thigh).multiply(this.local).elements
    const p = this.vertices, n = this.normals
    const offset = this.start * 3
    const positions = this.pos.array, normals = this.nor.array
    // Two neighbouring bones per vertex. Work directly on the arrays: no allocations per frame.
    for (let i = 0, j = 0; i < this.weights.length; i++, j += 3) {
      const w = this.weights[i]
      const m = w < 1 ? m0 : w < 2 ? m1 : m2
      const k = w < 1 ? m1 : w < 2 ? m2 : identity.elements
      const t = w < 1 ? w : w < 2 ? w - 1 : w - 2
      for (let row = 0; row < 3; row++) {
        const x = m[row] + t * (k[row] - m[row])
        const y = m[row + 4] + t * (k[row + 4] - m[row + 4])
        const z = m[row + 8] + t * (k[row + 8] - m[row + 8])
        positions[offset + j + row] = p[j] * x + p[j+1] * y + p[j+2] * z + m[row+12] + t * (k[row+12] - m[row+12])
        normals[offset + j + row] = n[j] * x + n[j+1] * y + n[j+2] * z
      }
    }
    // Coalesce the two legs and any cuff patches, even when a culled
    // actor takes many steps without uploading a single frame.
    dirty(this.pos, offset, p.length)
    dirty(this.nor, offset, n.length)
    this.pos.needsUpdate = this.nor.needsUpdate = true
  }
}

function dirty(attribute: BufferAttribute, start: number, count: number) {
  const range = attribute.updateRanges[0]
  if (!range) attribute.addUpdateRange(start, count)
  else {
    const end = Math.max(range.start + range.count, start + count)
    range.start = Math.min(range.start, start)
    range.count = end - range.start
  }
}

export class Leg {
  private patches: Skin[] = []
  private dressed?: Group
  private clothes = new WeakMap<Group, Skin[]>()

  constructor(private hip: Vector3, private ankleY: number, private webbed = false, private bend = 1) {}

  static forRig(r: Rig, side: number, height: number, webbed: boolean) {
    const pivot = side < 0 ? r.legL : r.legR
    const hip = pivot?.position.clone() ?? new Vector3(side * 0.085 * height, 0.19 * height, 0)
    const leg = new Leg(hip, hip.y * (r.closet ? 0.39 : 0.26), webbed)
    if (pivot) {
      // A pre-cut leg, in its own coordinates. The pivot itself stays
      // at the hip for sitting, kicks and costume changes.
      const piece = pivot.children[0]
      const mesh = (piece instanceof Mesh ? piece : piece.children[0]) as Mesh
      movingHull(mesh.geometry)
      mesh.updateMatrix()
      const local = new Matrix4().makeTranslation(hip.x, hip.y, hip.z).multiply(mesh.matrix)
      leg.patches.push(new Skin(mesh.geometry, 0, mesh.geometry.attributes.position.count, local, hip.y, leg.ankleY))
      if (r.closet) leg.dressed = pivot
    } else leg.bind(r.body.children[0] as Group, side)
    return leg
  }

  /** Attach the marked parts of a merged toy, including four-legged animals. */
  bind(torso: Group, side: number) {
    for (const block of ranges.get(torso) ?? []) {
      if (block.side !== side) continue
      const mesh = torso.children[0] as Mesh
      this.patches.push(new Skin(mesh.geometry, block.start, block.count, identity, this.hip.y, this.ankleY))
    }
  }

  /** The paw rolls around the heel at contact and the toe on push-off.
   *  The knee is solved between the hip and the ankle, never swung like a pendulum. */
  pose(inverse: Matrix4, forward: number, lift: number, pitch: number, at: number) {
    const hip = this.hip, len = (hip.y - this.ankleY) * 0.5
    c.makeRotationX(pitch)
    c.setPosition(0, lift + at * Math.sin(pitch), forward + at * (1 - Math.cos(pitch)))
    c.premultiply(inverse)
    ankle.set(hip.x, this.ankleY, hip.z).applyMatrix4(c)
    knee.lerpVectors(hip, ankle, 0.5)
    const reach = hip.distanceTo(ankle) * 0.5
    const bend = Math.min(len * 0.65, Math.sqrt(Math.max(0, len * len - reach * reach)))
    normal.set(0, ankle.z - hip.z, hip.y - ankle.y).normalize()
    knee.addScaledVector(normal, this.bend * bend)
    bone(a, hip, knee, len, hip.y, hip.x, hip.z)
    bone(b, knee, ankle, len, hip.y - len, hip.x, hip.z)
    for (const patch of this.patches) patch.pose(this.webbed ? c : a, this.webbed ? c : b, c)
    // The wardrobe may have added boots or trousers since the previous
    // step. Their points are in hip space. Follow the same leg all the way
    // from waist to toe, including the lights in a sneaker sole.
    if (this.dressed) {
      for (const part of this.dressed.children) {
        if (!(part instanceof Group)) continue
        let skins = this.clothes.get(part)
        if (!skins && part.visible) {
          const local = new Matrix4().makeTranslation(hip.x, hip.y, hip.z)
          const pieces: Skin[] = []
          // Stop at the garment mesh. A glow is one of its children
          // and already follows this same buffer.
          const dress = (group: Group) => {
            for (const m of group.children) {
              if (m instanceof Group) dress(m)
              else if (m instanceof Mesh && m.geometry.attributes.normal) {
                movingHull(m.geometry)
                pieces.push(new Skin(m.geometry, 0, m.geometry.attributes.position.count, local, hip.y, this.ankleY))
              }
            }
          }
          dress(part)
          this.clothes.set(part, skins = pieces)
        }
        if (skins && (part.visible || (!forward && !lift))) {
          for (const skin of skins) skin.pose(a, b, c)
        }
      }
    }
  }
}

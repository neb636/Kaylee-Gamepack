// The farm's ground and roof in the golden look: plump grass lips with round corners over the cut earth, lanes with a
// worn wavy edge, and a thatched roof laid in shaggy rows. (farm.ts builds the rest, in either look.)
import { ExtrudeGeometry, Matrix4, Path, Shape, Vector2, type BufferGeometry } from 'three'
import { fbm, rng } from '../../../../../../engine3d/noise'
import { FARM_KIT } from './palette'

const { P, bake } = FARM_KIT

/** A rectangle's outline (corners [x, z] as farm.ts's rect() gives them) with its corners rounded by `r`. */
function rounded<T extends Path>(into: T, pts: [number, number][], r: number): T {
  const [[x0, z0], , [x1, z1]] = pts
  into.moveTo(x0 + r, z0)
  into.lineTo(x1 - r, z0)
  into.quadraticCurveTo(x1, z0, x1, z0 + r)
  into.lineTo(x1, z1 - r)
  into.quadraticCurveTo(x1, z1, x1 - r, z1)
  into.lineTo(x0 + r, z1)
  into.quadraticCurveTo(x0, z1, x0, z1 - r)
  into.lineTo(x0, z0 + r)
  into.quadraticCurveTo(x0, z0, x0 + r, z0)
  return into
}

/** farm.ts's slab (an outline with holes, from y0 up to y1), its holes' corners round and, with `soft`, its edges too. */
export function roundSlab(outer: [number, number][], holes: [number, number][][], y0: number, y1: number, color: string, soft = 0): BufferGeometry {
  const shape = new Shape(outer.map(([x, z]) => new Vector2(x, z)))
  for (const h of holes) shape.holes.push(rounded(new Path(), h, 0.24))
  const g = new ExtrudeGeometry(shape, { depth: y1 - y0 - soft * 2, bevelEnabled: soft > 0, bevelSize: soft, bevelThickness: soft, bevelSegments: 3, curveSegments: 5 })
  return bake(g, color, { at: [0, y1 - soft, 0], rot: [Math.PI / 2, 0, 0] })
}

/** A worn dirt lane along x: its edges wander, its ends are round. */
export function lane(x0: number, x1: number, z: number, wide: number, color: string, seed: number): BufferGeometry {
  const pts: Vector2[] = []
  const N = Math.max(8, Math.round((x1 - x0) / 0.12))
  // (Round ends: it narrows over its last bit.)
  const edge = (x: number, s: number) => {
    const end = Math.min(1, Math.max(0, Math.min(x - x0, x1 - x) / (wide / 2)))
    return (wide / 2 + fbm(x * 0.9, s * 3, seed) * 0.09) * Math.sqrt(1 - (1 - end) * (1 - end)) + 0.01
  }
  for (let i = 0; i <= N; i++) {
    const x = x0 + ((x1 - x0) * i) / N
    pts.push(new Vector2(x, z - edge(x, 1)))
  }
  for (let i = N; i >= 0; i--) {
    const x = x0 + ((x1 - x0) * i) / N
    pts.push(new Vector2(x, z + edge(x, 2)))
  }
  const g = new ExtrudeGeometry(new Shape(pts), { depth: 0.004, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.009, bevelSegments: 2, curveSegments: 1 })
  return bake(g, color, { at: [0, 0.014, 0], rot: [Math.PI / 2, 0, 0] })
}

/** The hut's thatch: each side four thick rows of straw, the upper ones lying over the lower, every row ending in a
 *  ragged fringe, and a bound ridge along the top. */
export function thatchRoof(slope: number): BufferGeometry[] {
  const rand = rng(41)
  const out: BufferGeometry[] = []
  for (const s of [-1, 1]) {
    const side: BufferGeometry[] = []
    for (let k = 0; k < 4; k++) {
      const z = -0.44 + k * 0.3
      const y = 0.11 - k * 0.028
      side.push(P.rbox(2.18 + k * 0.03, 0.1, 0.46, 0.045, k % 2 ? '#DDB874' : '#D3AB64', { at: [0, y, z], rot: [0.09, 0, 0] }))
      for (let i = 0; i < 44; i++) {
        const x = -1.1 + (i + rand() * 0.8) * 0.0505
        const len = 0.17 + rand() * 0.13
        side.push(P.cone(0.026 + rand() * 0.012, len, i % 3 ? '#DDB874' : '#C49A58', { at: [x, y - 0.015 + rand() * 0.04, z + 0.2 + len * 0.32], rot: [Math.PI / 2 + 0.2 + rand() * 0.22, 0, (rand() - 0.5) * 0.5] }, 4))
      }
    }
    const m = new Matrix4().makeRotationX(s * slope).setPosition(0, 2.0, s * 0.5)
    if (s < 0) m.multiply(new Matrix4().makeRotationY(Math.PI))
    for (const g of side) out.push(g.applyMatrix4(m))
  }
  out.push(P.capsule(0.1, 2.12, '#D3AB64', { at: [0, 2.4, 0], rot: [0, 0, Math.PI / 2] }))
  for (let k = 0; k < 6; k++) out.push(P.torus(0.105, 0.016, '#8C6248', { at: [-0.95 + k * 0.38, 2.4, 0], rot: [0, Math.PI / 2, 0] }))
  return out
}

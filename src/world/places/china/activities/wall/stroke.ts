// A tapered stroke drawn through points in 3D. Both the gusts and the streak of lantern light
// need to read edge-on, so give the strip a thin round cross section. Reuse all buffers.
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Mesh, MeshBasicMaterial, Vector3 } from 'three'
import type { Bag } from '../../../../engine3d/dispose'

const SIDES = 6
const tangent = new Vector3()
const a = new Vector3()
const b = new Vector3()
const pos = new Vector3()

export class Stroke {
  readonly mesh
  readonly path: Vector3[]
  private points: BufferAttribute

  constructor(bag: Bag, color: string, readonly n = 32) {
    const geo = bag.add(new BufferGeometry())
    this.path = Array.from({ length: n + 1 }, () => new Vector3())
    this.points = new BufferAttribute(new Float32Array((n + 1) * SIDES * 3), 3).setUsage(DynamicDrawUsage)
    geo.setAttribute('position', this.points)
    const ix: number[] = []
    for (let i = 0; i < n; i++) for (let j = 0; j < SIDES; j++) {
      const p = i * SIDES + j
      const q = i * SIDES + (j + 1) % SIDES
      ix.push(p, q, q + SIDES, p, q + SIDES, p + SIDES)
    }
    geo.setIndex(ix)
    const mat = bag.add(new MeshBasicMaterial({ color, transparent: true, depthWrite: false }))
    this.mesh = new Mesh(geo, mat)
    this.mesh.visible = false
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 3
  }

  draw(radius: number, opacity: number) {
    this.mesh.visible = opacity > 0.01 && radius > 0
    if (!this.mesh.visible) return
    this.mesh.material.opacity = opacity
    for (let i = 0; i <= this.n; i++) {
      tangent.subVectors(this.path[Math.min(i + 1, this.n)], this.path[Math.max(i - 1, 0)]).normalize()
      if (i === 0 || Math.abs(tangent.dot(b)) > 0.99) {
        if (Math.abs(tangent.z) > 0.9) b.set(0, 1, 0)
        else b.set(0, 0, 1)
      }
      a.crossVectors(b, tangent).normalize()
      b.crossVectors(tangent, a)
      const width = radius * Math.sin(Math.PI * i / this.n) ** 0.62
      for (let j = 0; j < SIDES; j++) {
        const angle = j * Math.PI * 2 / SIDES
        pos.copy(this.path[i]).addScaledVector(a, width * Math.cos(angle)).addScaledVector(b, width * Math.sin(angle))
        this.points.setXYZ(i * SIDES + j, pos.x, pos.y, pos.z)
      }
    }
    this.points.needsUpdate = true
  }
}

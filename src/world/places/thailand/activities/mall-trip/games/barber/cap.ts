// Dad's own hair under the barber's strands (the vinyl toy, dad-model.ts: `Rig.barber`). His hair is a sculpted cap,
// not strands, so on him the toy works in two layers: the cap is his hair at its own length, and mane.ts's strands are
// what grows out past it. Every point of the cap moves between its own shape and the model's `down` shape (just under
// his scalp), takes a color and can puff out, each following the strands rooted nearest it: a snipped patch sinks out
// of sight and leaves bare mint scalp, the spray paints the cap as well as the strands, the dryer poofs it up, and the
// tonic brings a shaved patch back before anything grows long.
import { BufferAttribute, Matrix4, Mesh, Vector3, type BufferGeometry, type Color } from 'three'
import type { Bag } from '../../../../../../engine3d/dispose'
import { outlineMaterial } from '../../../../../../engine3d/outline'
import { toon } from '../../../../../../engine3d/toon'

/** How many strands each point of the cap follows, and how far their pull reaches (model meters: the strands' roots
 *  are about 4 cm apart on the 1 m model). */
const FOLLOW = 4
const REACH = 0.034
/** The ink is drawn this much nearer the camera (meters), like the model's own hair (model.ts HULL_BIAS), so the
 *  fringe keeps its line where it rests on the forehead. */
const INK_BIAS = 0.007

const a = new Vector3()
const b = new Vector3()
const c = new Vector3()
const e1 = new Vector3()
const e2 = new Vector3()
const pv = new Vector3()
const tv = new Vector3()
const qv = new Vector3()

export class Cap {
  /** The cap's shape as the model has it, its `down` shape under the scalp, and its normals (mesh-local). */
  private up: Float32Array
  private down: Float32Array
  private out: Float32Array
  private geo: BufferGeometry
  private toMesh = new Matrix4()
  private toHead = new Matrix4()
  /** For every point, the strands it follows and how much (FOLLOW of each). */
  private who = new Uint16Array(0)
  private pull = new Float32Array(0)

  /** `mesh`: this rig's own `hair_cap` (a child of the head; its geometry is shared by every Dad, so it gets a copy). */
  constructor(readonly mesh: Mesh, bag: Bag, px: number) {
    const src = mesh.geometry
    const morph = src.morphAttributes.position?.[0]
    if (!morph) throw new Error('hair_cap has no down shape')
    const geo = bag.add(src.clone())
    geo.morphAttributes = {}
    geo.deleteAttribute('uv')
    this.geo = geo
    this.up = (geo.attributes.position.array as Float32Array).slice()
    this.out = (geo.attributes.normal.array as Float32Array).slice()
    this.down = new Float32Array(this.up.length)
    for (let i = 0; i < this.up.length; i++) this.down[i] = (src.morphTargetsRelative ? this.up[i] : 0) + morph.array[i]
    geo.setAttribute('color', new BufferAttribute(new Float32Array(this.up.length).fill(1), 3))
    mesh.geometry = geo
    mesh.updateMorphTargets()
    mesh.material = toon('#ffffff', true)
    mesh.frustumCulled = false
    const hull = new Mesh(geo, outlineMaterial(px, undefined, INK_BIAS))
    hull.userData.hull = px
    hull.userData.hullBias = INK_BIAS
    hull.frustumCulled = false
    mesh.add(hull)
    mesh.updateMatrix()
    this.toHead.copy(mesh.matrix)
    this.toMesh.copy(mesh.matrix).invert()
  }

  /** Where a ray from `from` along `dir` (head-local) leaves the hair as the model has it: the outermost point, or
   *  null where there is no hair that way (his face). */
  hit(from: Vector3, dir: Vector3): Vector3 | null {
    const o = qv.copy(from).applyMatrix4(this.toMesh)
    const d = tv.copy(dir).transformDirection(this.toMesh)
    const idx = this.geo.index!.array
    const p = this.up
    let far = -1
    for (let i = 0; i < idx.length; i += 3) {
      a.fromArray(p, idx[i] * 3)
      b.fromArray(p, idx[i + 1] * 3)
      c.fromArray(p, idx[i + 2] * 3)
      e1.subVectors(b, a)
      e2.subVectors(c, a)
      pv.crossVectors(d, e2)
      const det = e1.dot(pv)
      if (Math.abs(det) < 1e-12) continue
      const s = c.subVectors(o, a)
      const u = s.dot(pv) / det
      if (u < 0 || u > 1) continue
      const q = b.crossVectors(s, e1)
      const v = d.dot(q) / det
      if (v < 0 || u + v > 1) continue
      const t = e2.dot(q) / det
      if (t > far) far = t
    }
    if (far <= 0) return null
    return new Vector3().copy(o).addScaledVector(d, far).applyMatrix4(this.toHead)
  }

  /** The strands' roots (head-local): every point of the cap follows the FOLLOW nearest. */
  bind(roots: Vector3[]) {
    const n = this.up.length / 3
    const local = roots.map((r) => r.clone().applyMatrix4(this.toMesh))
    this.who = new Uint16Array(n * FOLLOW)
    this.pull = new Float32Array(n * FOLLOW)
    const best: { i: number; d: number }[] = []
    for (let v = 0; v < n; v++) {
      a.fromArray(this.up, v * 3)
      best.length = 0
      for (let i = 0; i < local.length; i++) {
        const d = a.distanceToSquared(local[i])
        if (best.length < FOLLOW || d < best[best.length - 1].d) {
          best.push({ i, d })
          best.sort((x, y) => x.d - y.d)
          if (best.length > FOLLOW) best.pop()
        }
      }
      // (Measured from the nearest, so a point far from every root still follows its nearest all the way.)
      const d0 = Math.sqrt(best[0].d)
      let sum = 0
      for (let k = 0; k < FOLLOW; k++) {
        const w = best[k] ? Math.exp(-(((Math.sqrt(best[k].d) - d0) / REACH) ** 2)) : 0
        this.who[v * FOLLOW + k] = best[k]?.i ?? 0
        this.pull[v * FOLLOW + k] = w
        sum += w
      }
      for (let k = 0; k < FOLLOW; k++) this.pull[v * FOLLOW + k] /= sum
    }
  }

  /** The cap as its strands are now. For each root: `rise` (0 shaved .. 1 his own length), `puff` (how far the hair
   *  stands out past its own shape, head-local meters) and its color. */
  shape(rise: ArrayLike<number>, puff: ArrayLike<number>, colors: Color[]) {
    const pos = this.geo.attributes.position as BufferAttribute
    const col = this.geo.attributes.color as BufferAttribute
    const p = pos.array as Float32Array
    const cl = col.array as Float32Array
    const { up, down, out, who, pull } = this
    const scale = 1 / this.mesh.scale.x
    for (let v = 0, n = up.length / 3; v < n; v++) {
      let h = 0
      let f = 0
      let r = 0
      let g = 0
      let bl = 0
      for (let k = 0; k < FOLLOW; k++) {
        const i = who[v * FOLLOW + k]
        const w = pull[v * FOLLOW + k]
        h += w * rise[i]
        f += w * puff[i]
        r += w * colors[i].r
        g += w * colors[i].g
        bl += w * colors[i].b
      }
      // A crisp edge to a shaved patch: most of the way between two roots the hair is either up or gone.
      const t = Math.max(0, Math.min(1, (h - 0.3) / 0.4))
      const k = t * t * (3 - 2 * t)
      f *= k * scale
      for (let j = 0; j < 3; j++) {
        const x = v * 3 + j
        p[x] = down[x] + (up[x] - down[x]) * k + out[x] * f
      }
      cl[v * 3] = r
      cl[v * 3 + 1] = g
      cl[v * 3 + 2] = bl
    }
    pos.needsUpdate = true
    col.needsUpdate = true
    this.geo.computeVertexNormals()
  }
}

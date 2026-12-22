// Dad's own hair under the barber's strands (the vinyl toy, dad-head.ts: `Rig.barber`). His hair is a sculpted cap,
// not strands, so on him the toy works in two layers: the cap is his hair at its own length, and mane.ts's strands are
// what grows out past it. Every point of the cap moves between its own shape and the model's `down` shape (just under
// his scalp), takes a color and can puff out, each following the strands rooted nearest it: a snipped patch sinks out
// of sight and leaves bare mint scalp, the spray paints the cap as well as the strands, the dryer poofs it up, and the
// tonic brings a shaved patch back before anything grows long.
import { BufferAttribute, Matrix4, Mesh, Vector3, type BufferGeometry, type Color } from 'three'
import type { Bag } from '../../../../../../engine3d/dispose'

/** How many strands each point of the cap follows, and how far their pull reaches (model meters: the strands' roots
 *  are about 4 cm apart on the 1 m model). */
const FOLLOW = 4
const REACH = 0.034
/** A patch is all gone when the strands it follows are up by no more than SUNK, all there from SUNK + EDGE. */
const SUNK = 0.3
const EDGE = 0.4
/** Puffed this far out, hair no longer has the model's shading (model meters). */
const OWN = 0.004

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
  /** How much each point is where the model has it (1: his own hair, 0: sunk or puffed out). */
  private own: Float32Array
  private toMesh = new Matrix4()
  private toHead = new Matrix4()
  /** For every point, the strands it follows and how much (FOLLOW of each). */
  private who = new Uint16Array(0)
  private pull = new Float32Array(0)

  /** `mesh`: this rig's own `hair_cap` (a child of the head; its geometry is shared by every Dad, so it gets a copy).
   *  Its material takes its color from the vertices. */
  constructor(readonly mesh: Mesh, bag: Bag) {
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
    this.own = new Float32Array(this.up.length / 3)
    geo.setAttribute('color', new BufferAttribute(new Float32Array(this.up.length).fill(1), 3))
    mesh.geometry = geo
    mesh.updateMorphTargets()
    mesh.frustumCulled = false
    mesh.updateMatrix()
    this.toHead.copy(mesh.matrix)
    this.toMesh.copy(mesh.matrix).invert()
  }

  /** Into `to`: the cap's own points to clip space, from `clip` (head-local to clip space). */
  toScreen(to: Matrix4, clip: Matrix4) {
    return to.multiplyMatrices(clip, this.toHead)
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

  /** The strands to snip so that all the hair under the scissors goes. `rise` as in `shape` (it is worked down here as
   *  strands are picked); `under`: is this point (mesh-local) under the blades; `can`: may this strand be snipped. */
  under(rise: Float32Array, under: (x: number, y: number, z: number) => boolean, can: (i: number) => boolean): number[] {
    const p = this.geo.attributes.position.array as Float32Array
    const { who, pull } = this
    const picked: number[] = []
    for (let v = 0, n = p.length / 3; v < n; v++) {
      const f = v * FOLLOW
      let h = 0
      for (let k = 0; k < FOLLOW; k++) h += pull[f + k] * rise[who[f + k]]
      if (h <= SUNK || !under(p[v * 3], p[v * 3 + 1], p[v * 3 + 2])) continue
      // The strands that hold this point up the most go first, until it sinks.
      while (h > SUNK) {
        let best = -1
        let most = 1e-3
        for (let k = 0; k < FOLLOW; k++) {
          const w = pull[f + k] * rise[who[f + k]]
          if (w > most && can(who[f + k])) {
            most = w
            best = who[f + k]
          }
        }
        if (best < 0) break
        rise[best] = 0
        picked.push(best)
        h -= most
      }
    }
    return picked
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
      const t = Math.max(0, Math.min(1, (h - SUNK) / EDGE))
      const k = t * t * (3 - 2 * t)
      f *= k * scale
      this.own[v] = k * Math.max(0, 1 - f / OWN)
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
    // Hair in its own shape keeps the model's exact shading; only what moved is shaded from its triangles.
    this.geo.computeVertexNormals()
    const nor = this.geo.attributes.normal as BufferAttribute
    const nl = nor.array as Float32Array
    for (let v = 0; v < this.own.length; v++) {
      const w = this.own[v]
      if (!w) continue
      a.fromArray(nl, v * 3).lerp(b.fromArray(out, v * 3), w).normalize().toArray(nl, v * 3)
    }
    nor.needsUpdate = true
  }
}

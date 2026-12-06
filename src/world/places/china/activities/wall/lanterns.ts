// The lanterns she collects (her Subway Surfers coins): little glowing red paper lanterns with gold caps and a tassel,
// bobbing and turning in lines along the wall (patterns.ts lays the lines along the way through). He scoops them as
// he runs (and those a little outside his lane float to him: the `magnet` knob); each one jumps up into his lantern
// with a twinkle. Every one she gathers is a sky lantern at the end. One InstancedMesh, placed every frame.
import { Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { merge, P } from '../../../../engine3d/geo'
import { hullGeometry, instancedOutlineMaterial } from '../../../../engine3d/outline'
import { toon } from '../../../../engine3d/toon'
import type { Course } from './course'
import type { LanternSpot } from './patterns'

const POOL = 110
const RED = '#FF4A4A'
const GOLD = '#FFC93C'

/** One lantern in play: where it is, and when he got it (-1: not yet). */
export interface LiveLantern extends LanternSpot {
  got: number
  /** Where it was when he got it (it flies from there into his lantern). */
  fx: number
  fy: number
  fz: number
}

/** A little lantern, about 0.36 m tall, hanging from nothing (it floats). */
export function lanternShape(scale = 1) {
  return merge([
    P.sphere(0.15 * scale, RED, { scale: [1, 1.12, 1] }, 12),
    P.cyl(0.085 * scale, 0.085 * scale, 0.045 * scale, GOLD, { at: [0, 0.165 * scale, 0] }, 10),
    P.cyl(0.085 * scale, 0.085 * scale, 0.045 * scale, GOLD, { at: [0, -0.165 * scale, 0] }, 10),
    P.cyl(0.012 * scale, 0.03 * scale, 0.1 * scale, GOLD, { at: [0, -0.24 * scale, 0] }, 6),
    // (Its ribs: lighter stripes down the paper.)
    P.torus(0.152 * scale, 0.012 * scale, '#FF8080', { rot: [0, 0, Math.PI / 2], scale: [1, 1.1, 1] }),
    P.torus(0.152 * scale, 0.012 * scale, '#FF8080', { rot: [0, Math.PI / 2, Math.PI / 2], scale: [1, 1.1, 1] }),
  ])
}

const m4 = new Matrix4()
const q = new Quaternion()
const v = new Vector3()
const sc = new Vector3()
const up = new Vector3(0, 1, 0)
const pt: [number, number, number] = [0, 0, 0]

export class Lanterns {
  readonly root = new Group()
  private mesh: InstancedMesh
  private hull: InstancedMesh
  readonly list: LiveLantern[] = []
  /** How many she has. */
  got = 0
  missed = 0

  constructor(bag: Bag) {
    const geo = bag.add(lanternShape())
    this.mesh = bag.add(new InstancedMesh(geo, toon('#ffffff', true), POOL))
    this.hull = bag.add(new InstancedMesh(bag.add(hullGeometry(geo)), instancedOutlineMaterial(1.5), POOL))
    this.hull.instanceMatrix = this.mesh.instanceMatrix
    this.mesh.count = this.hull.count = 0
    this.mesh.frustumCulled = this.hull.frustumCulled = false
    this.root.add(this.mesh, this.hull)
  }

  add(spots: LanternSpot[]) {
    for (const l of spots) this.list.push({ ...l, got: -1, fx: 0, fy: 0, fz: 0 })
    // (Kept in order along the wall: collecting and drawing stop at the first one too far ahead.)
    this.list.sort((a, b) => a.s - b.s)
  }
  /** Forgets the ones well behind him. */
  prune(s: number) {
    let n = 0
    while (n < this.list.length && this.list[n].s < s - 20 && (this.list[n].got < 0 || this.list[n].got > 1)) {
      if (this.list[n].got < 0) this.missed++
      n++
    }
    if (n) this.list.splice(0, n)
  }

  /** He's at (s, lat), feet `y` above the walkway: takes the lanterns he touches. `hand` is where his lantern is (the
   *  ones he takes fly to it). Returns how many he took. */
  collect(course: Course, s: number, lat: number, y: number, magnet: number, time: number, hand: Vector3): number {
    let n = 0
    for (const l of this.list) {
      if (l.got >= 0) continue
      if (l.s > s + 1.2) break
      if (l.s < s - 1.2) continue
      if (Math.abs(l.lat - lat) > 0.55 + magnet || l.up < y - 0.6 || l.up > y + 1.7) continue
      course.pos(l.s, l.lat, l.up, pt)
      l.fx = pt[0]
      l.fy = pt[1]
      l.fz = pt[2]
      l.got = 0
      this.got++
      n++
    }
    void time
    void hand
    return n
  }

  /** Places the ones from `s0` to `s1`, and the ones flying into his lantern. */
  sync(course: Course, s0: number, s1: number, t: number, dt: number, hand: Vector3) {
    let n = 0
    for (const l of this.list) {
      if (n >= POOL) break
      if (l.got >= 0) {
        l.got += dt
        if (l.got > 0.22) continue
        // Up and into his lantern, shrinking.
        const k = l.got / 0.22
        v.set(l.fx + (hand.x - l.fx) * k, l.fy + (hand.y - l.fy) * k + Math.sin(k * Math.PI) * 0.6, l.fz + (hand.z - l.fz) * k)
        sc.setScalar(1 - k * 0.8)
        q.setFromAxisAngle(up, t * 8)
      } else {
        if (l.s < s0) continue
        if (l.s > s1) break
        course.pos(l.s, l.lat, l.up + Math.sin(t * 3 + l.s * 0.7) * 0.06, pt)
        v.set(pt[0], pt[1], pt[2])
        sc.setScalar(1)
        q.setFromAxisAngle(up, t * 1.6 + l.s)
      }
      m4.compose(v, q, sc)
      this.mesh.setMatrixAt(n++, m4)
    }
    this.mesh.count = this.hull.count = n
    this.mesh.instanceMatrix.needsUpdate = true
  }
}

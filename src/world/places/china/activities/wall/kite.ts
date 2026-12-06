// The dragon kite on tower four (kites were invented in China): a red and gold dragon with a big friendly head, a body
// of round paper discs and a ribbon tail. It waits snagged above the wall just past the tower, wriggling in the wind;
// Hou Hou grabs its string as he runs under it and it lifts him up over the wall for a few seconds (she still swipes
// him from lane to lane, through a trail of lanterns in the sky), then sets him down and flies off free.
//
// The body is a chain: each disc follows the one before it at a fixed spacing, with a wave running down it, so it
// snakes like a real dragon kite. The string is a thin stick stretched from his hand to the dragon's chin.
import { Group, InstancedMesh, Matrix4, Mesh, Quaternion, Vector3, type BufferGeometry, type Object3D } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { merge, P, solid } from '../../../../engine3d/geo'
import { hullGeometry, instancedOutlineMaterial } from '../../../../engine3d/outline'
import { toon } from '../../../../engine3d/toon'

const RED = '#E8483F'
const GOLD = '#F6C445'
const CREAM = '#FFF2DA'
const GREEN = '#6CC08B'
const INK = '#4A2A1A'

/** How many discs and how far apart (m). */
const SEGS = 11
const GAP = 0.5

export type KiteMode = 'hide' | 'wait' | 'fly' | 'free'

function headShape(): BufferGeometry {
  return merge([
    // A big round head, a snout, a smile, horns, whiskers and a mane: friendly, not fierce.
    P.sphere(0.5, RED, { scale: [1, 0.9, 1] }, 18),
    P.sphere(0.32, RED, { at: [0, -0.08, 0.42], scale: [1.15, 0.75, 1] }, 14),
    P.sphere(0.1, GOLD, { at: [-0.13, 0.02, 0.7] }, 8),
    P.sphere(0.1, GOLD, { at: [0.13, 0.02, 0.7] }, 8),
    P.torus(0.16, 0.025, INK, { at: [0, -0.16, 0.62], rot: [0.3, 0, Math.PI], scale: [1, 0.7, 1] }, Math.PI),
    // Eyes: big, round, kind.
    P.sphere(0.15, CREAM, { at: [-0.22, 0.2, 0.36] }, 12),
    P.sphere(0.15, CREAM, { at: [0.22, 0.2, 0.36] }, 12),
    P.sphere(0.075, INK, { at: [-0.22, 0.2, 0.49] }, 8),
    P.sphere(0.075, INK, { at: [0.22, 0.2, 0.49] }, 8),
    P.sphere(0.025, '#FFFFFF', { at: [-0.2, 0.24, 0.55] }, 6),
    P.sphere(0.025, '#FFFFFF', { at: [0.24, 0.24, 0.55] }, 6),
    // Golden horns, swept back.
    P.cone(0.07, 0.5, GOLD, { at: [-0.2, 0.55, -0.12], rot: [-0.7, 0, 0.25] }, 8),
    P.cone(0.07, 0.5, GOLD, { at: [0.2, 0.55, -0.12], rot: [-0.7, 0, -0.25] }, 8),
    // A green mane.
    ...[-0.36, -0.18, 0, 0.18, 0.36].map((x) => P.cone(0.1, 0.36, GREEN, { at: [x, 0.3, -0.38], rot: [-1.9, 0, x * 0.6] }, 6)),
    // Whiskers: long gold curls.
    P.cyl(0.018, 0.012, 0.7, GOLD, { at: [-0.42, -0.08, 0.5], rot: [0, 0, 1.25] }, 5),
    P.cyl(0.018, 0.012, 0.7, GOLD, { at: [0.42, -0.08, 0.5], rot: [0, 0, -1.25] }, 5),
  ])
}

function discShape(): BufferGeometry {
  const r = 0.36
  return merge([
    P.cyl(r, r, 0.08, RED, { rot: [Math.PI / 2, 0, 0] }, 18),
    P.torus(r, 0.03, GOLD, {}, Math.PI * 2),
    P.sphere(r * 0.3, GOLD, { at: [0, 0, 0.04], scale: [1, 1, 0.3] }, 10),
    // Little fins either side, like feathers.
    P.cone(0.07, 0.36, GREEN, { at: [-r - 0.12, 0, 0], rot: [0, 0, Math.PI / 2 + 0.3] }, 6),
    P.cone(0.07, 0.36, GREEN, { at: [r + 0.12, 0, 0], rot: [0, 0, -Math.PI / 2 - 0.3] }, 6),
  ])
}

const tmp = new Vector3()
const dir = new Vector3()
const q = new Quaternion()
const Y = new Vector3(0, 1, 0)
const Z = new Vector3(0, 0, 1)
const m4 = new Matrix4()
const sc = new Vector3()

export class Kite {
  readonly root = new Group()
  private head: Object3D
  /** The discs: one shape drawn SEGS times (and its outline), each a little smaller toward the tail. */
  private discs: InstancedMesh
  private discHull: InstancedMesh
  private tail: Object3D
  private string: Mesh
  /** Where each part is (head first, then the discs, then the tail). */
  private chain: Vector3[] = []
  mode: KiteMode = 'hide'
  private freeT = 0
  private placed = false

  constructor(bag: Bag) {
    this.head = solid(headShape(), bag, 1.5)
    this.root.add(this.head)
    const disc = bag.add(discShape())
    this.discs = bag.add(new InstancedMesh(disc, toon('#ffffff', true), SEGS))
    this.discHull = bag.add(new InstancedMesh(bag.add(hullGeometry(disc)), instancedOutlineMaterial(1.2), SEGS))
    this.discHull.instanceMatrix = this.discs.instanceMatrix
    this.discs.frustumCulled = this.discHull.frustumCulled = false
    this.root.add(this.discs, this.discHull)
    this.tail = solid(merge([P.cone(0.22, 0.9, GOLD, { rot: [-Math.PI / 2, 0, 0], at: [0, 0, -0.45] }, 8), P.cone(0.14, 0.6, RED, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.15, -0.75] }, 6)]), bag, 1.2)
    this.root.add(this.tail)
    this.string = new Mesh(bag.add(P.cyl(0.012, 0.012, 1, '#F7EEDC', { at: [0, 0.5, 0] }, 4)), toon('#ffffff', true))
    this.root.add(this.string)
    for (let i = 0; i < SEGS + 2; i++) this.chain.push(new Vector3())
    this.root.visible = false
  }

  /** Each frame. `head`: where the dragon's head should be; `heading`: which way the wall runs (it faces along it);
   *  `hand`: where the string ends (his hand while flying; the snag on the tower while it waits). */
  update(dt: number, t: number, head: Vector3, heading: number, hand: Vector3) {
    if (this.mode === 'hide') {
      this.root.visible = false
      this.placed = false
      return
    }
    this.root.visible = true
    const c = this.chain
    if (this.mode === 'free') {
      // Up and away on the wind, getting smaller.
      this.freeT += dt
      c[0].y += dt * (3 + this.freeT * 2)
      c[0].x += Math.sin(heading) * -dt * 4
      c[0].z += Math.cos(heading) * -dt * 4
      const s = Math.max(0, 1 - this.freeT / 5)
      this.root.scale.setScalar(1)
      this.root.visible = s > 0
    } else {
      // The head eases to where it should be, wriggling.
      const k = this.placed ? 1 - Math.exp(-dt * 8) : 1
      tmp.set(head.x + Math.sin(t * 2.3) * 0.25, head.y + Math.sin(t * 3.1) * 0.18, head.z + Math.cos(t * 1.7) * 0.2)
      c[0].lerp(tmp, k)
      if (!this.placed) {
        // Lay the body out behind it, trailing down the wind.
        for (let i = 1; i < c.length; i++) c[i].set(c[0].x + Math.sin(heading) * i * GAP, c[0].y - i * 0.05, c[0].z + Math.cos(heading) * i * GAP)
        this.placed = true
      }
    }
    // The chain: each part a fixed gap behind the one before it, with a wave running down the body.
    for (let i = 1; i < c.length; i++) {
      dir.subVectors(c[i], c[i - 1])
      if (dir.lengthSq() < 1e-6) dir.set(Math.sin(heading), 0, Math.cos(heading))
      // (It droops: the body hangs down and back from the head, like a real kite's, so from behind it reads as a
      // dragon and not a stack of discs.)
      dir.normalize()
      dir.y -= 0.3
      dir.normalize()
      c[i].copy(c[i - 1]).addScaledVector(dir, GAP)
      // A wave down the body: up and down a little, side to side more (that's what she sees from behind).
      const side = Math.sin(t * 4.2 - i * 0.75) * 0.11 * Math.min(1, i / 2)
      c[i].y += Math.sin(t * 6 - i * 0.8) * 0.04 * Math.min(1, i / 3)
      c[i].x += Math.cos(heading) * side
      c[i].z -= Math.sin(heading) * side
    }
    // Place the parts, each facing the one ahead of it.
    const face = (m: Object3D, at: Vector3, toward: Vector3) => {
      m.position.copy(at)
      dir.subVectors(toward, at)
      if (dir.lengthSq() < 1e-6) return
      q.setFromUnitVectors(Z, dir.normalize())
      m.quaternion.copy(q)
    }
    tmp.copy(c[0]).multiplyScalar(2).sub(c[1])
    face(this.head, c[0], tmp)
    for (let i = 0; i < SEGS; i++) {
      dir.subVectors(c[i], c[i + 1])
      if (dir.lengthSq() > 1e-6) q.setFromUnitVectors(Z, dir.normalize())
      m4.compose(c[i + 1], q, sc.setScalar(1 - i * 0.05))
      this.discs.setMatrixAt(i, m4)
    }
    this.discs.instanceMatrix.needsUpdate = true
    face(this.tail, c[SEGS + 1], c[SEGS])
    // The string, from his hand to the dragon's chin.
    const chin = tmp.copy(c[0]).add(dir.set(0, -0.45, 0))
    const len = hand.distanceTo(chin)
    this.string.visible = this.mode !== 'free' && len > 0.05
    if (this.string.visible) {
      this.string.position.copy(hand)
      q.setFromUnitVectors(Y, dir.subVectors(chin, hand).normalize())
      this.string.quaternion.copy(q)
      this.string.scale.set(1, len, 1)
    }
  }

  /** Lets go: it flies off free. */
  free() {
    this.mode = 'free'
    this.freeT = 0
  }
  /** Where its head is now. */
  headAt(out: Vector3) {
    return out.copy(this.chain[0])
  }
}

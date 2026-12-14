// What the house builders share: the dispose bag, the pokeable objects by pickable id, their named moving parts
// ('fridge.hinge', 'fan.blades'...), and the walls the cutaway lowers.
import { Group, type BufferGeometry, type Object3D } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { Leaves } from '../../../../../engine3d/foliage'
import { merge, solid, type V3 } from '../../../../../engine3d/geo'

export interface Kit {
  bag: Bag
  pokes: Map<string, Group>
  parts: Map<string, Object3D>
}

/**
 * A pokeable thing: parts modelled around its own base (0, 0, 0), placed at `at`, so it wobbles and hops from the
 * floor up. Returns its group; add children (moving parts) to it as needed.
 */
export function poke(kit: Kit, id: string, parts: BufferGeometry[], at: V3, opts: { rotY?: number } = {}): Group {
  const g = new Group()
  g.position.set(...at)
  g.rotation.y = opts.rotY ?? 0
  if (parts.length) g.add(solid(merge(parts), kit.bag))
  g.userData.pick = id
  kit.pokes.set(id, g)
  return g
}

/**
 * A potted plant: `make` builds it, wrapping the color of each ball of leaves with `leaves.over(...)` (in the plant's
 * own space, `near: true`), and with the scene polish real leaves grow over those balls and move with the plant
 * (engine3d/foliage.ts). Without it, the plant is as `make` built it.
 */
export function leafy<T extends Object3D>(kit: Kit, make: (leaves: Leaves) => T): T {
  const leaves = new Leaves()
  const plant = make(leaves)
  if (leaves.on) plant.add(leaves.build(kit.bag))
  return plant
}

/** A named moving part (a hinge, blades, a paw), pivoting at `at` inside its parent. `glows`: as in `solid`. */
export function part(kit: Kit, name: string, parts: BufferGeometry[], at: V3, glows = true): Group {
  const pivot = new Group()
  pivot.position.set(...at)
  if (parts.length) pivot.add(solid(merge(parts), kit.bag, glows))
  kit.parts.set(name, pivot)
  return pivot
}

/** Static scenery merged into one mesh. `glows`: as in `solid` (it can be a piece of something that lights up). */
export function scenery(kit: Kit, parts: BufferGeometry[], glows = true): Object3D {
  return solid(merge(parts), kit.bag, glows)
}

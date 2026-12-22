// Plants that get simpler with distance: a tile of them (an InstancedMesh) is drawn with a lighter shape once all of it is
// well past the camera's near ground. Same plants, same places, same colors; only the leaves are fewer and bigger.
import { InstancedMesh, LOD, type BufferGeometry } from 'three'
import type { Bag } from './dispose'

/** The simpler shape of a plant, and how far away (m) the nearest of a tile must be before it's used. */
export interface Lighter {
  geo: BufferGeometry
  past: number
}

/** `mesh`, swapped for its lighter self while the camera is more than `past` meters from its edge. */
export function lighter(mesh: InstancedMesh, light: Lighter, bag: Bag): LOD {
  if (!mesh.boundingSphere) mesh.computeBoundingSphere()
  const { center, radius } = mesh.boundingSphere!
  // (It shares the full one's places and colors, so it costs no memory of its own.)
  const low = bag.add(new InstancedMesh(bag.add(light.geo), mesh.material, 0))
  low.instanceMatrix = mesh.instanceMatrix
  low.instanceColor = mesh.instanceColor
  low.count = mesh.count
  low.boundingSphere = mesh.boundingSphere!.clone()
  low.userData.castShadow = mesh.userData.castShadow
  // (LOD measures from its own middle, so it stands in the tile's and its two meshes are moved back.)
  const lod = new LOD()
  lod.position.copy(center)
  for (const m of [mesh, low]) m.position.copy(center).negate()
  lod.addLevel(mesh, 0)
  // (A little slack, so a tile right at the edge doesn't flicker between the two.)
  lod.addLevel(low, radius + light.past, 0.06)
  low.visible = false
  return lod
}

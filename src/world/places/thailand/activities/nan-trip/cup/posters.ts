// The three tracks' posters on the race ground's boards (ground3d.ts, drive/raceground.ts): a photo of each track she can
// tell apart without reading, shot in the game by scripts/cup-posters.mjs (run it again when a track's look changes):
// - 🍄 The Mushroom Forest: her pink kart up in the air over the giant pink mushroom, Moon behind.
// - 🌾 The Rice Steps Rally: splashing through the waterfall's stream beside the rice, Grandma Taeng behind.
// - ☁️ The Cloud Top Climb: out of the white along the glowing lanterns, Pao behind.
import { Mesh, PlaneGeometry, SRGBColorSpace, TextureLoader, type MeshBasicMaterial, type MeshToonMaterial } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import cloud from './posters/cloud.webp'
import forest from './posters/forest.webp'
import steps from './posters/steps.webp'
import type { TrackId } from './track'

const POSTERS: Record<TrackId, string> = { forest, steps, cloud }

/** A track's poster, `size` meters square, facing +z. (Out of sight until its picture is here: the bare board shows.) */
export function poster(t: TrackId, size: number, mat: MeshBasicMaterial | MeshToonMaterial, bag: Bag): Mesh {
  const mesh = new Mesh(bag.add(new PlaneGeometry(size, size)), bag.add(mat))
  mesh.visible = false
  new TextureLoader().load(POSTERS[t], (tex) => {
    tex.colorSpace = SRGBColorSpace
    tex.anisotropy = 4
    mat.map = bag.add(tex)
    mat.needsUpdate = true
    mesh.visible = true
  })
  return mesh
}

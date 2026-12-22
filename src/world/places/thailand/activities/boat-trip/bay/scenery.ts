// The bay's open-water scenery: limestone islands wooded on top (karst.ts), ridge after ridge of far ones fading into
// the haze so the bay feels endless, the mainland with its beach and the pier (shore.ts), and the golden glows over the
// stops. The stops build their own (village.ts, cave.ts, nail.ts).
import { BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, RingGeometry } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { merge, solid } from '../../../../../engine3d/geo'
import { PAL } from '../../../../../engine3d/toon'
import { karst, karstFoam } from './karst'
import { BOUNDS, CAVE_GLOW, BEACH_GLOW, EXIT_GLOW, PIER_GLOW, RACE_GLOW, ROCKS, SHORE_Z, VILLAGE_GLOW, type Rock } from './layout'
import { buildShore } from './shore'

export const ROCK = '#AAACA7'
export const ROCK_DARK = '#6A7B83'
export const NOTCH = '#6F6484'
export const JUNGLE = '#54A465'
export const JUNGLE_DARK = '#2B8259'
export const SAND = '#FBE7B8'
export const POST = '#8C6A55'

/** A golden glow she can see from far away: a soft column of light and a ring on the water. */
export function buildGlow(bag: Bag, x: number, z: number, r: number) {
  const g = new Group()
  const beam = new Mesh(bag.add(new CylinderGeometry(r * 0.55, r * 0.7, 26, 20, 1, true)), bag.add(new MeshBasicMaterial({ color: PAL.gold, transparent: true, opacity: 0.22, depthWrite: false })))
  beam.position.y = 13
  const ring = new Mesh(bag.add(new RingGeometry(r * 0.75, r, 32)), bag.add(new MeshBasicMaterial({ color: PAL.gold, transparent: true, opacity: 0.7, depthWrite: false })))
  ring.rotation.x = -Math.PI / 2
  ring.position.y = 0.04
  g.add(beam, ring)
  g.position.set(x, 0, z)
  return g
}

export type GlowId = 'village' | 'cave' | 'beach' | 'pier' | 'out' | 'race'
export interface Scenery {
  root: Group
  glows: Record<GlowId, Group>
}

/** The foam round some rocks: one flat white mesh on the water. */
export function rockFoam(rocks: Rock[], bag: Bag) {
  return new Mesh(bag.add(merge(rocks.map((r) => karstFoam(r)))), bag.add(new MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })))
}

/** A far island seen flat, side on: two to four steep rounded humps run together, solid on top and melting into the
 *  haze at the water. `x`, `z`: its middle; it faces the middle of the bay. */
function farIsland(x: number, z: number, w: number, h: number, seed: number): BufferGeometry {
  const N = 72
  const count = 2 + (seed % 3)
  const humps = Array.from({ length: count }, (_, i) => {
    const own = Math.abs(Math.sin(seed * 12.9 + i * 4.7))
    return { at: -0.32 + (0.64 * i) / (count - 1) + (own - 0.5) * 0.14, wide: 0.17 + own * 0.13, tall: 0.5 + 0.5 * Math.abs(Math.sin(seed * 3.1 + i * 2.3)) }
  })
  const turn = Math.atan2(BOUNDS.x - x, BOUNDS.z - z)
  const pos: number[] = []
  const rgba: number[] = []
  const index: number[] = []
  for (let i = 0; i <= N; i++) {
    const u = i / N - 0.5
    let top = 0.05
    for (const p of humps) top = Math.max(top, p.tall * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u - p.at) / p.wide, 2.4)), 0.6))
    top *= h * (1 + 0.03 * Math.sin(u * 38 + seed) + 0.012 * Math.sin(u * 97))
    top *= Math.min(1, (0.5 - Math.abs(u)) * 9)
    for (const [y, a] of [[-1, 0.25], [Math.min(top, h * 0.4), 0.8], [top, 1]]) {
      pos.push(x + Math.cos(turn) * u * w, y, z - Math.sin(turn) * u * w)
      rgba.push(1, 1, 1, a)
    }
    if (i < N) for (const j of [0, 1]) index.push(i * 3 + j, i * 3 + 3 + j, i * 3 + 1 + j, i * 3 + 3 + j, i * 3 + 4 + j, i * 3 + 1 + j)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('color', new BufferAttribute(new Float32Array(rgba), 4))
  g.setIndex(index)
  return g
}

export function buildScenery(bag: Bag): Scenery {
  const root = new Group()

  // ---- The islands out in the bay, in four quarters (the ones behind the camera aren't drawn), and their foam ----
  for (let q = 0; q < 4; q++) {
    const rocks = ROCKS.filter((r) => (r.x > BOUNDS.x ? 1 : 0) + (r.z > BOUNDS.z ? 2 : 0) === q)
    if (rocks.length) root.add(solid(merge(rocks.flatMap((r) => karst(r, { among: ROCKS }))), bag))
  }
  root.add(rockFoam(ROCKS, bag))

  // ---- Far islands: three rows round the bay, each bluer and paler (further into the haze) ----
  const rows: [number, string, number, number][] = [
    [285, '#6C97A6', 42, 13],
    [375, '#86B1C6', 58, 15],
    [480, '#A2C9DC', 74, 17],
  ]
  rows.forEach(([dist, color, tall, n], li) => {
    const shapes: BufferGeometry[] = []
    for (let i = 0; i < n; i++) {
      const own = Math.abs(Math.sin(i * 53.1 + li * 7.7))
      const a = ((i + 0.5 * own) / n) * Math.PI * 2 + li * 0.37
      const x = BOUNDS.x + Math.sin(a) * dist
      const z = BOUNDS.z + Math.cos(a) * dist
      // Not over the shore behind the pier (the cliffs are there).
      if (z > SHORE_Z - 20 && Math.abs(x) < 260) continue
      shapes.push(farIsland(x, z, dist * (0.24 + 0.2 * own), tall * (0.55 + 0.45 * Math.abs(Math.sin(i * 31.7 + li))), i * 3 + li))
    }
    const m = new Mesh(bag.add(merge(shapes)), bag.add(new MeshBasicMaterial({ color, vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide, fog: true })))
    // (See-through at the foot: drawn back row first, before the foam and the glows.)
    m.renderOrder = -1 - li
    root.add(m)
  })

  root.add(buildShore(bag))

  // ---- Glowing stops ----
  const glows: Record<GlowId, Group> = {
    village: buildGlow(bag, VILLAGE_GLOW.x, VILLAGE_GLOW.z, VILLAGE_GLOW.r * 0.7),
    cave: buildGlow(bag, CAVE_GLOW.x, CAVE_GLOW.z, CAVE_GLOW.r * 0.7),
    beach: buildGlow(bag, BEACH_GLOW.x, BEACH_GLOW.z, BEACH_GLOW.r * 0.7),
    pier: buildGlow(bag, PIER_GLOW.x, PIER_GLOW.z, PIER_GLOW.r * 0.7),
    out: buildGlow(bag, EXIT_GLOW.x, EXIT_GLOW.z, EXIT_GLOW.r * 0.7),
    race: buildGlow(bag, RACE_GLOW.x, RACE_GLOW.z, RACE_GLOW.r * 0.7),
  }
  root.add(...Object.values(glows))

  return { root, glows }
}

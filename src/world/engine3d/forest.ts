// A forest kit for any land (first made for the Nan roads, Thailand's trip/road/forest.ts, which still decides where
// Nan's plants grow): the plants themselves, each about its real size in meters, and the way they're drawn, each kind
// one shape drawn many times (an InstancedMesh per tile of ground, so tiles off screen aren't drawn), its leaves tinted
// per plant while its trunk keeps its own brown. Near plants get the ink outline.
import { Color, ConeGeometry, CylinderGeometry, Group, InstancedMesh, Matrix4, SphereGeometry, type BufferGeometry } from 'three'
import type { Bag } from './dispose'
import { hullGeometry, instancedOutlineMaterial } from './outline'
import { joinParts as join, leafBlob as blob, plantPart as part, tintedToon, type V3 } from './plants'

const BARK = '#8A6B5A'

/** The plants, each about its real size in meters (scaled 0.7-1.4 per plant). `h`: how tall. */
export interface PlantKind {
  geo: BufferGeometry
  h: number
  /** Ink outline width (0: none, the far canopy). */
  px: number
  colors: string[]
}

/** The plants: broadleaf and tall trees, bamboo, banana, a coconut palm, a shrub, a grass tuft, and the trunkless
 *  canopy for further off (`canopy`, then `far`). */
export function forestKinds() {
  // A big broadleaf tree: a short trunk under a wide crown of lumps hanging low (the forest is crowns, not trunks), the
  // top one lit, the low ones in shade.
  const broadleaf: PlantKind = {
    geo: join([
      part(new CylinderGeometry(0.22, 0.36, 3.4, 6), BARK, 0, { at: [0, 1.7, 0] }),
      blob(3, '#FFFFFF', [0, 6.2, 0], [1.2, 0.85, 1.15], 1),
      blob(2.5, '#E6EEDE', [2.3, 4.9, 0.8], [1, 0.85, 1], 2),
      blob(2.6, '#E0E9D8', [-2.1, 5, -0.7], [1, 0.85, 1], 3),
      blob(2.3, '#D2DDCA', [0.2, 4.5, -2.3], [1, 0.8, 1], 4),
    ]),
    h: 8.6,
    px: 1.6,
    colors: ['#5DA453', '#6BB25A', '#4E9A55', '#7DBE5E', '#8CC762', '#56A06A', '#479150', '#93C96A', '#6AA84E'],
  }
  // A tall tree standing up out of the canopy: a long bare trunk, a wide flat crown.
  const tall: PlantKind = {
    geo: join([
      part(new CylinderGeometry(0.28, 0.48, 11, 6), '#9C8070', 0, { at: [0, 5.5, 0] }),
      blob(3.3, '#FFFFFF', [0, 12.4, 0], [1.3, 0.55, 1.3], 5),
      blob(2.6, '#E3EBDB', [2.6, 11.4, 0.9], [1.1, 0.55, 1.1], 6),
      blob(2.5, '#DCE5D4', [-2.3, 11.6, -1.2], [1.1, 0.55, 1.1], 7),
      blob(1.8, '#FFFFFF', [0.3, 13.6, 0.2], [1.2, 0.6, 1.2], 8),
    ]),
    h: 14.5,
    px: 1.6,
    colors: ['#5E9E4E', '#71AD57', '#4D8F4F', '#82B95E'],
  }
  // A clump of bamboo: canes leaning out from one root, each with a drooping plume of leaves at the top.
  const canes: BufferGeometry[] = []
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + (i % 2) * 0.4
    const lean = 0.18 + (i % 3) * 0.1
    const L = 7.2 + (i % 2) * 1.4
    const ax: V3 = [Math.sin(a) * Math.sin(lean), Math.cos(lean), Math.cos(a) * Math.sin(lean)]
    canes.push(part(new CylinderGeometry(0.06, 0.09, L, 5), '#A9BE5C', 0, { at: [ax[0] * L * 0.5, ax[1] * L * 0.5, ax[2] * L * 0.5], rot: [lean, a, 0] }))
    // (Plumes droop further out than the cane leans: arching over.)
    const out = lean + 0.7
    canes.push(blob(1, i % 2 ? '#FFFFFF' : '#E4EDDB', [ax[0] * L + Math.sin(a) * 0.9, ax[1] * L - 0.5, ax[2] * L + Math.cos(a) * 0.9], [0.85, 0.5, 1.9], 10 + i, [5, 3], [out, a, 0]))
  }
  for (let i = 0; i < 2; i++) {
    const a = i * Math.PI + 0.9
    canes.push(blob(1.1, '#D8E3CF', [Math.sin(a) * 1.4, 4.4, Math.cos(a) * 1.4], [0.9, 0.55, 1.6], 20 + i, [5, 3], [0.9, a, 0]))
  }
  const bamboo: PlantKind = { geo: join(canes), h: 8.6, px: 1.4, colors: ['#A6CF62', '#94C45A', '#B5D86E', '#9BC95E'] }
  // A banana plant: a green stem and big paddle leaves, the young ones standing up, the old ones hanging down.
  const leaves: BufferGeometry[] = [part(new CylinderGeometry(0.15, 0.22, 2.7, 6), '#A3BF6A', 0, { at: [0, 1.35, 0] })]
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4
    const up = [1.05, 0.75, 0.45, 0.2, -0.1, 0.6][i]
    const dir: V3 = [Math.sin(a) * Math.cos(up), Math.sin(up), Math.cos(a) * Math.cos(up)]
    leaves.push(part(new SphereGeometry(1, 6, 3), i % 2 ? '#FFFFFF' : '#E6EEDD', 1, { at: [dir[0] * 1.35, 2.6 + dir[1] * 1.35, dir[2] * 1.35], rot: [-up, a, 0], scale: [0.42, 0.06, 1.5] }))
  }
  const banana: PlantKind = { geo: join(leaves), h: 4.2, px: 1.4, colors: ['#9AD06A', '#8BC560', '#A9D875', '#86C05E'] }
  // A coconut palm: a curving trunk, a crown of long drooping fronds, three coconuts.
  const palmParts: BufferGeometry[] = []
  let px = 0
  for (let i = 0; i < 3; i++) {
    palmParts.push(part(new CylinderGeometry(0.17, 0.22, 3.1, 6), '#A88E74', 0, { at: [px + 0.12, 1.5 + i * 3, 0], rot: [0, 0, -0.08 - i * 0.04] }))
    px += 0.25 + i * 0.12
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    const droop = Math.PI / 2 + 0.3 + (i % 2) * 0.25
    palmParts.push(part(new ConeGeometry(0.55, 4.2, 4), '#FFFFFF', 1, { at: [px + Math.sin(a) * Math.sin(droop) * 2.1, 9.2 + Math.cos(droop) * 2.1, Math.cos(a) * Math.sin(droop) * 2.1], rot: [droop, a, 0], scale: [1, 1, 0.22] }))
  }
  for (let i = 0; i < 3; i++) palmParts.push(part(new SphereGeometry(0.22, 6, 4), '#8A6A3A', 0, { at: [px + Math.sin(i * 2.1) * 0.3, 8.9, Math.cos(i * 2.1) * 0.3] }))
  const palm: PlantKind = { geo: join(palmParts), h: 10, px: 1.4, colors: ['#7DBA5A', '#8CC463', '#72B256'] }
  // A round bush, and a tuft of tall grass.
  const shrub: PlantKind = {
    geo: join([blob(0.95, '#FFFFFF', [0, 0.85, 0], [1.2, 0.9, 1.1], 30, [5, 4]), blob(0.75, '#E2EADA', [0.85, 0.6, 0.3], [1, 0.9, 1], 31, [5, 3]), blob(0.7, '#DCE5D3', [-0.7, 0.55, -0.4], [1, 0.9, 1], 32, [5, 3])]),
    h: 1.8,
    px: 1.3,
    colors: ['#6FB45C', '#5EA655', '#83C065', '#78B85A'],
  }
  const blades: BufferGeometry[] = []
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + (i % 2) * 0.35
    const lean = 0.12 + (i % 3) * 0.17
    const L = 1.3 + (i % 4) * 0.15
    blades.push(part(new ConeGeometry(0.07, L, 3), i % 2 ? '#FFFFFF' : '#E8EFD8', 1, { at: [Math.sin(a) * Math.sin(lean) * L * 0.5, Math.cos(lean) * L * 0.5, Math.cos(a) * Math.sin(lean) * L * 0.5], rot: [lean, a, 0], scale: [1, 1, 0.4] }))
  }
  const tuft: PlantKind = { geo: join(blades), h: 1.5, px: 0, colors: ['#B4D879', '#A2CF6B', '#C6DF86', '#D3D58A'] }
  // Further off: the canopy as three lumps with no trunk (the ground's shade shows between), and far off two.
  const canopy: PlantKind = {
    geo: join([blob(2.8, '#FFFFFF', [0, 6.6, 0], [1.2, 0.8, 1.15], 40, [6, 4]), blob(2.3, '#E2EADA', [2, 5.6, 0.6], [1, 0.8, 1], 41, [6, 4]), blob(2.3, '#D9E3D1', [-1.7, 5.7, -0.9], [1, 0.8, 1], 42, [6, 4])]),
    h: 8.6,
    px: 0,
    colors: broadleaf.colors,
  }
  const far: PlantKind = {
    geo: join([blob(4.2, '#FFFFFF', [0, 6.4, 0], [1.25, 0.75, 1.2], 50, [6, 3]), blob(3.2, '#DCE5D3', [3.2, 5.2, 1], [1, 0.75, 1], 51, [6, 3])]),
    h: 9.5,
    px: 0,
    colors: broadleaf.colors,
  }
  return { broadleaf, tall, bamboo, banana, palm, shrub, tuft, canopy, far }
}
export type PlantKinds = ReturnType<typeof forestKinds>

/** One plant to draw: where and how big (its matrix), its leaves' color, and whether it gets the ink outline. */
export interface Placed {
  m: Matrix4
  c: Color
  ink: boolean
}

/** Draws the placed plants, one InstancedMesh per kind per `TILE` meters of ground (plus its outline where `ink`), and
 *  frees the shapes of the kinds nothing used. `K` is the kinds the plants were placed from. */
export function instancePlants<K extends Record<string, PlantKind>>(placed: Map<keyof K, Placed[]>, K: K, bag: Bag, TILE = 160): Group {
  const root = new Group()
  const mat = tintedToon()
  for (const [id, list] of placed) {
    const kind = K[id]
    const geo = bag.add(kind.geo)
    const hullGeo = kind.px > 0 ? bag.add(hullGeometry(kind.geo)) : null
    const tiles = new Map<string, typeof list>()
    for (const p of list) {
      const key = `${Math.floor(p.m.elements[12] / TILE)},${Math.floor(p.m.elements[14] / TILE)},${p.ink && !!hullGeo}`
      const t = tiles.get(key) ?? []
      t.push(p)
      tiles.set(key, t)
    }
    for (const t of tiles.values()) {
      const mesh = bag.add(new InstancedMesh(geo, mat, t.length))
      t.forEach((p, i) => {
        mesh.setMatrixAt(i, p.m)
        mesh.setColorAt(i, p.c)
      })
      mesh.computeBoundingSphere()
      root.add(mesh)
      if (hullGeo && t[0].ink) {
        const hull = bag.add(new InstancedMesh(hullGeo, instancedOutlineMaterial(kind.px), t.length))
        hull.instanceMatrix = mesh.instanceMatrix
        hull.computeBoundingSphere()
        root.add(hull)
      }
    }
  }
  for (const id of Object.keys(K) as (keyof K)[]) if (!placed.has(id)) K[id].geo.dispose()
  return root
}

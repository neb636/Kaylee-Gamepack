// Everything round the sea house: the clear green lagoon with its sandy bed, coral and seagrass, the palm islet at the
// jetty's end, Krabi's limestone towers on the horizon, a longtail at its mooring, and the things on the decks (the
// diving board, the outdoor shower, the hammock, the radio, Mom and Dad's bench, the paint pots and the planks).
import { BufferAttribute, Fog, Group, Mesh, MeshBasicMaterial, PlaneGeometry, RingGeometry, Vector3, type Scene } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { crown, planted, tuft } from '../../../../engine3d/foliage'
import { toon } from '../../../../engine3d/toon'
import { Water } from '../../../../engine3d/water'
import { palmGeo } from '../../trip/plants'
import { restingLongtail } from '../../trip/vehicles/krabi-hull'
import { Sky } from '../boat-trip/bay/sky'
import { foamRing, tower } from '../boat-trip/bay/scenery'
import { parasol } from '../samet-trip/island/beach'
import { K, PAINTS, RAINBOW, WOOD } from './kit'
import { paintBrush, paintTin } from './tools'
import { BED_Y, BENCH, BOARD, BOAT, GARDEN, HAMMOCK, ISLET, isletOut, PALMS, PARASOL, RADIO, SEA_Y, SHOWER } from './layout'

const { P, merge, solid } = K
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const V = (x: number, y: number, z: number) => new Vector3(x, y, z)

/** The sea bed's height: a sandy shelf, rising to the islet, falling away far out. */
export function bedAt(x: number, z: number) {
  const past = (isletOut(x, z) - 1) * ((ISLET.rx + ISLET.rz) / 2)
  const isle = Math.max(0, 1 - Math.max(0, past + 0.35) / 4.2)
  const up = isle * isle * (3 - 2 * isle)
  const off = Math.max(0, Math.hypot(x, z - 4) - 24) * 0.09 * (1 - up)
  // (The top of the island is flat, just under the height of the decks: nothing on it sinks in or floats.)
  return BED_Y + up * (-0.015 - BED_Y) - off + Math.sin(x * 0.7) * Math.cos(z * 0.6) * 0.1 * (1 - up)
}

export interface Scenery {
  root: Group
  water: Water
  sand: Mesh
  sky: Sky
  boat: Group
  hammock: Group
  board: Group
  radio: Group
  shower: Group
  pots: Group[]
  kelp: Group[]
}

export function buildScenery(scene: Scene, bag: Bag, lights: ConstructorParameters<typeof Sky>[3]): Scenery {
  const root = new Group()
  const R = rng(23)
  const haze = '#DCEFFB'
  scene.fog = new Fog(haze, 70, 420)
  const water = new Water({ tropical: true, size: 1600, deep: '#3FBFC0', shallow: '#7FE3D2', haze, hazeNear: 90, hazeFar: 420, opacity: 0.68 }, bag)
  water.mesh.position.y = SEA_Y
  water.mesh.renderOrder = 1
  const sky = new Sky(bag, scene.fog as Fog, water, lights)
  root.add(water.mesh, sky.root)

  // ---------------------------------------------------------------- the bed
  const bed = new PlaneGeometry(124, 116, 124, 104)
  bed.rotateX(-Math.PI / 2)
  bed.translate(-9, 0, 2)
  const pos = bed.attributes.position
  const col = new Float32Array(pos.count * 3)
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const z = pos.getZ(i)
    const y = bedAt(x, z)
    pos.setY(i, y)
    const n = 0.5 + 0.5 * Math.sin(x * 1.7 + Math.sin(z * 1.3)) * Math.sin(z * 1.9)
    const dry = y > SEA_Y - 0.15 ? 1 : 0.9
    // Grass at the back shades into warm, open sand on the beach.
    const grove = Math.hypot((x + 32) / 9, (z + 5) / 4)
    const lawn = Math.hypot((x - GARDEN.x) / 6.5, (z - GARDEN.z + 1.3) / 5.4)
    const green = y < -0.1 ? 0 : Math.max(0, Math.min(1, (1.05 - Math.min(grove, lawn) + n * 0.12) * 3))
    col.set(y > SEA_Y
      ? [1 - n * 0.08 - green * 0.54, 0.85 - n * 0.09 - green * 0.09, 0.61 - n * 0.1 - green * 0.33]
      : [dry * (1 - n * 0.03), dry * (0.9 - n * 0.04), dry * (0.72 - n * 0.05)], i * 3)
  }
  bed.setAttribute('color', new BufferAttribute(col, 3))
  bed.computeVertexNormals()
  const bedMesh = new Mesh(bag.add(bed), toon('#ffffff', true))
  bedMesh.userData.castShadow = false
  root.add(bedMesh)

  // Coral gardens, rocks and seagrass on the bed, clear of the middle where she dives.
  const reef: ReturnType<typeof P.box>[] = []
  const corals = ['#FF8FB8', '#FFB067', '#C39BFF', '#FF7F8E', '#FFD27A', '#7FE0C2']
  for (let i = 0; i < 34; i++) {
    const a = R() * Math.PI * 2
    const d = 6 + R() * 16
    const x = 3 + Math.sin(a) * d * 1.2
    const z = 9.5 + Math.cos(a) * d * 0.8
    if (x > -16 && x < 9.4 && z < 6.7 && z > -5) continue
    const y = bedAt(x, z)
    if (y > SEA_Y - 1.2) continue // (never up on the islet's sand)
    const c = corals[i % corals.length]
    const s = 0.5 + R() * 0.7
    if (i % 3 === 0) {
      for (let k = 0; k < 6; k++) {
        const b = (k / 6) * 6.28
        reef.push(P.capsule(0.09 * s, 0.6 * s, c, { at: [x + Math.sin(b) * 0.2 * s, y + 0.36 * s, z + Math.cos(b) * 0.2 * s], rot: [Math.cos(b) * 0.4, 0, -Math.sin(b) * 0.4] }))
      }
    } else if (i % 3 === 1) {
      reef.push(P.sphere(0.5 * s, c, { at: [x, y + 0.18 * s, z], scale: [1.2, 0.8, 1] }, 12), P.sphere(0.3 * s, corals[(i + 2) % 6], { at: [x + 0.55 * s, y + 0.1, z + 0.2] }, 10))
    } else {
      for (let k = 0; k < 3; k++) reef.push(P.cyl(0.52 * s - k * 0.1, 0.24 * s, 0.07, c, { at: [x + k * 0.16, y + 0.25 + k * 0.24, z - k * 0.1], rot: [0.12, 0, 0.1] }, 14))
      reef.push(P.cyl(0.12 * s, 0.2 * s, 0.7, '#D9B9B6', { at: [x, y + 0.3, z] }, 8))
    }
  }
  for (let i = 0; i < 16; i++) {
    const x = -8 + R() * 26
    const z = 7 + R() * 13
    reef.push(P.sphere(0.16 + R() * 0.22, ['#C9BFC9', '#BDB2C4', '#D8CCCB'][i % 3], { at: [x, bedAt(x, z) + 0.04, z], scale: [1.3, 0.7, 1] }, 8))
  }
  const reefMesh = solid(merge(reef), bag)
  reefMesh.children[0].userData.castShadow = false
  root.add(reefMesh)
  const kelp: Group[] = []
  for (let i = 0; i < 9; i++) {
    const x = [-7.5, -5, 11.8, 13.2, -8.4, 0.2, 7.2, 12.4, 2.4][i]
    const z = [8.5, 13.1, 10.5, 7.5, 11.1, 14.3, 14.5, 13.5, 14.9][i]
    const g = new Group()
    const parts = []
    for (let k = 0; k < 6; k++) parts.push(P.capsule(0.045, 0.7 + R() * 0.6, ['#4FB58A', '#6FCB92'][k % 2], { at: [(R() - 0.5) * 0.6, 0.5, (R() - 0.5) * 0.5], rot: [(R() - 0.5) * 0.35, 0, (R() - 0.5) * 0.35], scale: [1, 1, 0.5] }))
    g.add(solid(merge(parts), bag))
    g.children[0].children[0].userData.castShadow = false
    g.position.set(x, bedAt(x, z), z)
    root.add(g)
    kelp.push(g)
  }

  // ---------------------------------------------------------------- foam where the sea meets sand and stilts
  const foam = bag.add(new MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.75, depthWrite: false }))
  // Right along the island's shore: out from its middle till the sand goes under.
  const shore = new RingGeometry(0, 1, 128)
  const edge = shore.attributes.position
  const N = edge.count / 2
  for (let i = 0; i < N; i++) {
    const a = -(i / (N - 1)) * Math.PI * 2
    let inner = 0
    let r = Math.max(ISLET.rx, ISLET.rz) * 1.5
    for (let j = 0; j < 10; j++) {
      const mid = (inner + r) / 2
      if (bedAt(ISLET.x + Math.cos(a) * mid, ISLET.z + Math.sin(a) * mid) > SEA_Y) inner = mid
      else r = mid
    }
    for (const [k, out] of [[i, -0.12], [i + N, 0.16]]) edge.setXYZ(k, ISLET.x + Math.cos(a) * (r + out), SEA_Y + 0.02, ISLET.z + Math.sin(a) * (r + out))
  }
  const wash = new Mesh(bag.add(shore), foam)
  wash.renderOrder = 2
  root.add(wash)

  // ---------------------------------------------------------------- the islet: palms, bushes, a parasol (its garden: garden-art.ts)
  const isle = PALMS.flatMap(([x, z, height], i) =>
    palmGeo(R, V(x, 0, z), height, V((x - ISLET.x) * 0.08, 0, -0.45), 0.95 + (i % 3) * 0.08),
  )
  root.add(solid(merge(isle), bag))
  const bush = crown([{ at: [0, 0.35, 0], r: 0.5 }, { at: [0.45, 0.25, 0.1], r: 0.36 }, { at: [-0.42, 0.24, 0.05], r: 0.34 }], 'bush', { seed: 5 })
  // Soft leaves around the outside only. The clear strip behind the bed connects the arch to the hammock.
  const shrubs = [
    [-39.6, -1.7, 0.9], [-38.5, -3.2, 1.2], [-37.3, -3.9, 1], [-35.5, -5.2, 1.2],
    [-34.1, -5.8, 1], [-32.7, -5.9, 1.3], [-30.2, -7, 1], [-28.6, -7, 0.9],
    [-26.8, -7.3, 1.2], [-25.3, -7, 1.1], [-23.7, -7, 1], [-21.7, -6.5, 0.9],
    [-18.5, -3.2, 0.65], [-18.4, -2.2, 0.7], [-18.2, -1.3, 0.65],
  ]
  root.add(planted(bush, shrubs.map(([x, z, s], i) => ({ at: [x, 0, z], s, turn: i * 1.7, c: ['#6CC27A', '#83D08A', '#58B474'][i % 3] })), bag))
  root.add(planted(tuft(3), shrubs.flatMap(([x, z], i) => [-1, 1].map(k => ({
    at: [x + k * 0.53, 0, z + 0.35] as [number, number, number], s: 0.48 + (i % 4) * 0.12, turn: k * i, c: '#86CF7C',
  }))), bag, { shade: false }))
  const [ux, uz] = PARASOL
  root.add(
    solid(
      merge([
        // The parasol: Koh Samet's, a size smaller, leaning with its pole.
        P.cyl(0.04, 0.04, 2.3, WOOD.white, { at: [ux, 1.1, uz], rot: [0, 0, 0.12] }, 8),
        parasol('#FF8FB8', '#FFFFFF').scale(0.74, 0.74, 0.74).rotateZ(0.12).translate(ux - 0.12, 2.02, uz),
        P.rbox(1.0, 0.03, 1.9, 0.015, '#8FD0FF', { at: [ux + 0.2, 0.09, uz + 0.2], rot: [0, 0.2, 0] }),
        P.rbox(0.2, 0.034, 1.9, 0.015, '#FFFFFF', { at: [ux + 0.2, 0.092, uz + 0.2], rot: [0, 0.2, 0] }),
      ]),
      bag,
    ),
  )

  // ---------------------------------------------------------------- the limestone towers far off
  const far = new Group()
  far.position.y = SEA_Y - 1
  const rocks = ([[-64, -96, 9, 15], [-40, -118, 12, 11], [-22, -92, 6, 12.5], [-5, -128, 13, 10], [17, -98, 7, 15], [30, -122, 10, 10], [47, -84, 7, 11], [74, -104, 13, 15], [-92, -70, 11, 13], [96, -58, 11, 14], [-104, 6, 12, 18], [106, 14, 11, 18]] as const).map(([x, z, r, h]) => ({ x, z, r, h }))
  for (const r of rocks) far.add(solid(merge(tower(r as Parameters<typeof tower>[0])), bag, false))
  const rings = new Mesh(bag.add(merge(rocks.map((r) => foamRing(r as Parameters<typeof foamRing>[0])).map((g) => (g.deleteAttribute('uv'), g)))), foam)
  rings.position.y = 1
  rings.renderOrder = 2
  far.add(rings)
  far.traverse((o) => (o.userData.castShadow = false))
  root.add(far)

  // ---------------------------------------------------------------- the longtail at its mooring
  const boat = new Group()
  boat.add(solid(merge(restingLongtail({ bottom: '#5FB9A8', line: '#FFFFFF', side: '#FF8FB8', rail: WOOD.white, inside: WOOD.pale, floor: WOOD.deck }, '#FFC2D9', 5.6)), bag))
  boat.position.set(BOAT[0], SEA_Y, BOAT[1])
  boat.rotation.y = -Math.PI / 2 + 0.1
  boat.userData.pick = 'boat'
  root.add(boat)

  // ---------------------------------------------------------------- on the decks
  const board = new Group()
  board.position.set(BOARD.x, BOARD.y, BOARD.z0 - 0.5)
  const L = BOARD.z1 - BOARD.z0 + 0.5
  board.add(solid(merge([P.rbox(0.62, 0.09, L, 0.04, '#8FD0FF', { at: [0, 0, L / 2] }), P.rbox(0.64, 0.092, 0.35, 0.04, '#FF8FB8', { at: [0, 0.002, L - 0.2] }), ...[0.4, 0.8, 1.2, 1.6].map((z) => P.box(0.5, 0.012, 0.06, '#FFFFFF', { at: [0, 0.05, z] }))]), bag))
  board.userData.pick = 'board'
  root.add(board)
  root.add(solid(merge([P.rbox(0.7, BOARD.y, 0.5, 0.05, WOOD.white, { at: [BOARD.x, BOARD.y / 2 - 0.03, BOARD.z0 - 0.25] }), P.rbox(0.62, 0.2, 0.34, 0.04, WOOD.pale, { at: [BOARD.x, 0.1, BOARD.z0 - 0.66] })]), bag))

  // The outdoor shower: a tiled base, a post with a big flower head, a curtain rail.
  const shower = new Group()
  shower.position.set(SHOWER.x, 0, SHOWER.z)
  const petals = Array.from({ length: 7 }, (_, i) => P.sphere(0.12, '#FFC83D', { at: [Math.cos(i * 0.898) * 0.2, 2.2, Math.sin(i * 0.898) * 0.2 + 0.05], scale: [1, 0.5, 1] }, 8))
  shower.add(solid(merge([P.rbox(1.15, 0.1, 1.05, 0.05, '#BFEAF7', { at: [0, 0.05, 0.05] }), ...[-0.35, 0, 0.35].flatMap((x) => [-0.3, 0.05, 0.4].map((z) => P.rbox(0.3, 0.02, 0.3, 0.01, '#E6F9FF', { at: [x, 0.105, z] }))), P.cyl(0.05, 0.06, 2.3, WOOD.white, { at: [0, 1.15, -0.4] }, 10), P.cyl(0.04, 0.04, 0.5, WOOD.white, { at: [0, 2.28, -0.18], rot: [Math.PI / 2, 0, 0] }, 8), ...petals, P.sphere(0.15, '#FF9A3D', { at: [0, 2.2, 0.05], scale: [1, 0.55, 1] }, 12), P.torus(0.09, 0.03, '#FF8FB8', { at: [0, 1.1, -0.3] })]), bag))
  shower.userData.pick = 'shower'
  root.add(shower)

  // The hammock between two posts.
  const hammock = new Group()
  hammock.position.set(HAMMOCK.x, 1.35, HAMMOCK.z)
  const sling = []
  for (let i = 0; i < 13; i++) {
    const u = (i / 12) * 2 - 1
    const x = (u * HAMMOCK.len) / 2
    const y = -0.72 * (1 - u * u * 0.8)
    const w = 0.92 * (1 - Math.abs(u) ** 3 * 0.75)
    const c = RAINBOW[i % 6]
    for (let k = -3; k <= 3; k++) sling.push(P.box(HAMMOCK.len / 12 + 0.015, 0.035, w / 7 + 0.02, c, { at: [x, y + (k / 3) ** 2 * 0.16, (k * w) / 7], rot: [(-k / 3) * 0.32, 0, -Math.atan(((0.72 * 0.8 * 2 * u) / HAMMOCK.len) * -2)] }))
  }
  hammock.add(solid(merge(sling), bag))
  hammock.userData.pick = 'hammock'
  root.add(hammock)
  const hx = HAMMOCK.len / 2 + 0.12
  root.add(solid(merge([-1, 1].flatMap((s) => [P.cyl(0.075, 0.09, 1.75, WOOD.post, { at: [HAMMOCK.x + s * hx, 0.87, HAMMOCK.z] }, 10), P.sphere(0.11, '#FFC83D', { at: [HAMMOCK.x + s * hx, 1.78, HAMMOCK.z] }, 10)])), bag))

  // The radio on a barrel.
  root.add(solid(merge([P.cyl(0.3, 0.3, 0.7, WOOD.post, { at: [RADIO.x, 0.35, RADIO.z], scale: [1, 1, 1] }, 14), P.torus(0.31, 0.025, '#8A8A92', { at: [RADIO.x, 0.18, RADIO.z], rot: [Math.PI / 2, 0, 0] }), P.torus(0.31, 0.025, '#8A8A92', { at: [RADIO.x, 0.54, RADIO.z], rot: [Math.PI / 2, 0, 0] })]), bag))
  const radio = new Group()
  radio.position.set(RADIO.x, 0.7, RADIO.z)
  radio.add(solid(merge([P.rbox(0.62, 0.38, 0.22, 0.08, '#FF6FA5', { at: [0, 0.2, 0] }), P.cyl(0.13, 0.13, 0.05, '#FFF3E6', { at: [-0.16, 0.19, 0.11], rot: [Math.PI / 2, 0, 0] }, 18), P.cyl(0.06, 0.06, 0.06, '#5E5468', { at: [-0.16, 0.19, 0.12], rot: [Math.PI / 2, 0, 0] }, 14), P.rbox(0.22, 0.1, 0.04, 0.02, '#FFE08A', { at: [0.14, 0.27, 0.11] }), P.cyl(0.035, 0.035, 0.05, '#FFFFFF', { at: [0.07, 0.12, 0.12], rot: [Math.PI / 2, 0, 0] }, 10), P.cyl(0.035, 0.035, 0.05, '#8FE3C8', { at: [0.2, 0.12, 0.12], rot: [Math.PI / 2, 0, 0] }, 10), P.torus(0.17, 0.025, '#FFFFFF', { at: [0, 0.38, 0] }, Math.PI), P.cyl(0.01, 0.01, 0.45, '#8A8A92', { at: [0.24, 0.58, -0.05], rot: [0, 0, -0.35] }, 5)]), bag))
  radio.userData.pick = 'radio'
  root.add(radio)

  // Mom and Dad's bench, with a cushion each.
  const tb = new Group()
  tb.position.set(BENCH.x, 0, BENCH.z)
  tb.rotation.y = (BENCH.face * Math.PI) / 180
  tb.add(solid(merge([P.rbox(BENCH.w, 0.09, 0.5, 0.03, WOOD.pale, { at: [0, 0.4, 0] }), ...[-0.66, 0.66].flatMap((x) => [P.rbox(0.09, 0.4, 0.42, 0.02, WOOD.post, { at: [x, 0.2, 0] })]), P.rbox(BENCH.w, 0.3, 0.07, 0.03, WOOD.pale, { at: [0, 0.74, -0.24], rot: [-0.12, 0, 0] }), P.rbox(0.66, 0.08, 0.44, 0.04, '#FFB8D0', { at: [-0.38, 0.47, 0.01] }), P.rbox(0.66, 0.08, 0.44, 0.04, '#8FE3C8', { at: [0.38, 0.47, 0.01] })]), bag))
  root.add(tb)

  // The paint pots, waiting by the side of the house; the colors in them are what the roller dips into.
  const pots: Group[] = []
  PAINTS.forEach((c, i) => {
    const g = paintTin(bag, c, i)
    // A brush across one tin and another standing in the next.
    if (i === 1 || i === 4) {
      const b = paintBrush(bag, i === 1 ? '#FF8FB8' : '#FFD27A', c, 3 + i)
      if (i === 1) {
        b.position.set(-0.33, 0.425, 0.05)
        b.rotation.set(-Math.PI / 2, 0, -Math.PI / 2 + 0.2, 'YXZ')
      } else {
        b.position.set(0.05, 0.27, -0.06)
        b.rotation.set(-0.12, 0.3, -0.3)
      }
      b.scale.setScalar(0.85)
      g.add(b)
    }
    root.add(g)
    pots.push(g)
  })

  return { root, water, sand: bedMesh, sky, boat, hammock, board, radio, shower, pots, kelp }
}

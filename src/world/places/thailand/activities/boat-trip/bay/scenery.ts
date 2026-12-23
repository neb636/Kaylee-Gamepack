// The bay's open-water scenery, from simple shapes in the house's toon look (geo.ts parts merged into one mesh
// per group). Rock towers are fluted limestone with a dark notch at the waterline (the sea
// nibbles it), streaks down their sides, a ring of foam where the water meets them and a bushy green jungle cap. Far
// away, islands stand in three layers of flat silhouettes fading into the haze, so the bay feels endless. The stops
// build their own (village.ts, cave.ts, nail.ts).
import { Color, CylinderGeometry, DoubleSide, Group, Mesh, Vector3, MeshBasicMaterial, RingGeometry, Shape, ShapeGeometry, type BufferGeometry } from 'three'
import { box, type Solid } from '../../../../../engine3d/collisions'
import type { Bag } from '../../../../../engine3d/dispose'
import { bake, merge, P, solid } from '../../../../../engine3d/geo'
import { surfaces } from '../../../../../engine3d/surface'
import { crown, planted, type Spot } from '../../../../../engine3d/foliage'
import { PAL } from '../../../../../engine3d/toon'
import { palmGeo, rng } from '../../../trip/plants'
import { restingLongtail, type HullPaint } from '../../../trip/vehicles/krabi-hull'
import { BOUNDS, CAVE_GLOW, BEACH_GLOW, EXIT_GLOW, PIER, PIER_GLOW, RACE_GLOW, RAFT, ROCKS, SHORE_Z, VILLAGE_GLOW, type Rock } from './layout'

export const ROCK = '#AAACA7'
export const ROCK_DARK = '#6A7B83'
export const NOTCH = '#6F6484'
export const JUNGLE = '#54A465'
export const JUNGLE_DARK = '#2B8259'
export const SAND = '#FBE7B8'
export const WOOD = '#D59A6E'
export const POST = '#8C6A55'

// Rain carves vertical flutes into the limestone, the sea undercuts the foot,
// and plants take root in the ledges. Baked once into the existing sector mesh.
// Keep the footprint inside the same radius the steering and cave use.
function limestone(r: Rock, seg: number, seed: number, cap: boolean) {
  const rows = seg < 9 ? 4 : 8
  const rock = bake(new CylinderGeometry(1, 1, 1, seg * 2, rows), '#FFFFFF', {}, true)
  const { position: pos, color } = rock.attributes
  const phase = seed * 30
  const cool = new Color('#52657D')
  const warm = new Color('#DAC6AC')
  const moss = new Color('#4F8054')
  const foot = new Color('#354858')
  const tint = new Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i)
    const a = Math.atan2(x, z)
    const t = pos.getY(i) + 0.5
    const flute = Math.sin(5 * a + phase) * 0.6 + Math.sin(9 * a + 2 * phase + t * 2) * 0.4
    const ledge = Math.sin(a * 3 + t * 19 + phase)
    const width = Math.min(1 - t * 0.11, (0.91 + 0.095 * flute + 0.035 * ledge) * (1 - 0.24 * t ** 4))
    const peak = 0.9 + 0.08 * Math.sin(a * 3 + phase) + 0.055 * flute
    pos.setXYZ(i, r.x + r.r * (x * width + t * 0.11 * Math.cos(phase)),
      1.03 + r.h * t * (0.91 + (peak - 0.91) * t ** 3), r.z + r.r * (z * width + t * 0.11 * Math.sin(phase)))
    tint.copy(cool).lerp(warm, 0.49 + 0.35 * flute + 0.13 * ledge)
    if (t === 0) tint.lerp(foot, 0.78)
    if (cap && t > 0.38) tint.lerp(moss, Math.min(1, Math.max(0, (t - 0.66) * 4 + ledge * 0.52 - flute * 0.66)))
    color.setXYZ(i, tint.r, tint.g, tint.b)
  }
  rock.computeVertexNormals()
  const parts = [rock, P.cyl(r.r * 0.8, r.r * 0.86, 1.55, '#344D5C', { at: [r.x, 0.52, r.z] }, seg)]
  if (!cap) return parts
  const green = ['#24705A', '#428B52', '#6BA34E', '#355B45']
  const n = seg < 9 ? 4 : 10
  for (let i = 0; i < n; i++) {
    const a = phase + i * 2.4
    const top = i < Math.ceil(n * 0.6)
    const d = top ? (i === 0 ? 0 : 0.46) : 0.83
    const h = top ? 0.91 + Math.sin(a * 3 + phase) * 0.05 : 0.49 + 0.34 * Math.abs(Math.sin(a))
    const size = top ? (i === 0 ? 0.7 : 0.4) : 0.24
    parts.push(P.sphere(r.r * size, green[i % green.length], {
      at: [r.x + Math.sin(a) * d * r.r, 1.04 + h * r.h, r.z + Math.cos(a) * d * r.r],
      scale: [1, top ? 0.69 : 2.1, 1],
    }, 7))
  }
  return parts
}

/** One rock tower's parts (vertex colors), varied by where it stands so each looks a little different. */
export function tower(r: Rock, opts: { cap?: boolean; seg?: number } = {}): BufferGeometry[] {
  const k = Math.abs(Math.sin(r.x * 12.9898 + r.z * 78.233)) // 0..1, the same every time
  return limestone(r, opts.seg ?? 12, k, opts.cap !== false)
}

/** A flat ring of foam round a rock at the waterline. */
export function foamRing(r: Rock): BufferGeometry {
  const g = new RingGeometry(r.r * 0.86, r.r * 0.86 + 0.7 + r.r * 0.05, 24)
  g.rotateX(-Math.PI / 2)
  g.translate(r.x, 0.03, r.z)
  return g
}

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

const PLANKS = { floor: '#D9A873', inside: '#8F4E33', line: '#FFFFFF' }
/** The longtails resting along the shore. */
const RESTING: { x: number; yaw: number; canopy: string; paint: HullPaint }[] = [
  { x: -12.5, yaw: 0.16, canopy: '#F3E9D2', paint: { ...PLANKS, bottom: '#2F7FAE', side: '#A9552F', rail: '#EE8347' } },
  { x: -20, yaw: 0.05, canopy: '#4C8FD6', paint: { ...PLANKS, bottom: '#2F7FAE', side: '#B4643F', rail: PAL.butter } },
  { x: -28, yaw: -0.12, canopy: '#F3E9D2', paint: { ...PLANKS, bottom: '#3E9C86', side: '#8F4E33', rail: PAL.sky } },
  { x: -39, yaw: 0.2, canopy: '#58B79A', paint: { ...PLANKS, bottom: '#2F7FAE', side: '#A9552F', rail: PAL.hotpink } },
  { x: 14, yaw: -0.14, canopy: '#4C8FD6', paint: { ...PLANKS, bottom: '#2F7FAE', side: '#A9552F', rail: '#EE8347' } },
  { x: 24, yaw: 0.1, canopy: '#F3E9D2', paint: { ...PLANKS, bottom: '#3E9C86', side: '#B4643F', rail: PAL.pink } },
]
const RESTING_LEN = 7.6
/** Just off the sand's edge: the prow leans over it. */
const RESTING_Z = SHORE_Z - 3.8
/** The resting longtails, for a boat to bump into. */
export const RESTING_SOLIDS: Solid[] = RESTING.flatMap((b) => {
  // The hull, and the engine's pole lifted out behind it (krabi-hull.ts: its tip is 6.1 m back on a 6.4 m boat).
  const tip = (6.1 / 6.4) * RESTING_LEN
  const mid = (RESTING_LEN / 2 + tip) / 2
  return [
    box('resting longtail', b.x, RESTING_Z, 0.8, RESTING_LEN / 2, -1, 2, b.yaw),
    box('resting longtail pole', b.x - Math.sin(b.yaw) * mid, RESTING_Z - Math.cos(b.yaw) * mid, 0.08, (tip - RESTING_LEN / 2) / 2, -1, 2, b.yaw),
  ]
})

export function buildScenery(bag: Bag): Scenery {
  const root = new Group()

  // ---- Rock towers out in the bay, each with its foam ring ----
  root.add(solid(merge(ROCKS.flatMap((r) => tower(r))), bag))
  const foam = new Mesh(bag.add(merge(ROCKS.map(foamRing))), bag.add(new MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })))
  root.add(foam)

  // ---- Far islands: three layers of flat silhouettes round the bay, each paler (further into the haze) ----
  const layers: [number, string, number][] = [
    [290, '#7396B6', 60],
    [380, '#87B6CD', 85],
    [500, '#A3CDDE', 110],
  ]
  layers.forEach(([dist, color, tall], li) => {
    const shapes: BufferGeometry[] = []
    const n = 22 + li * 6
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + li * 0.37
      const x = BOUNDS.x + Math.sin(a) * dist
      const z = BOUNDS.z + Math.cos(a) * dist
      // Not over the shore behind the pier (the hills are there).
      if (z > SHORE_Z - 20 && Math.abs(x) < 260) continue
      const w = 26 + ((i * 37 + li * 11) % 30)
      const h = tall * (0.55 + ((i * 53 + li * 7) % 45) / 100)
      // A lumpy tower outline: straight-ish sides, a rounded bumpy top.
      const s = new Shape()
      s.moveTo(-w / 2, -2)
      s.lineTo(-w / 2 + w * 0.06, h * 0.75)
      for (let b = 0; b <= 6; b++) {
        const bx = -w / 2 + w * 0.06 + (b / 6) * w * 0.88
        s.lineTo(bx, h * (0.82 + 0.18 * Math.sin(b * 1.9 + i)))
      }
      s.lineTo(w / 2, -2)
      s.closePath()
      const g = new ShapeGeometry(s, 4)
      // Facing the middle of the bay.
      g.rotateY(Math.atan2(BOUNDS.x - x, BOUNDS.z - z))
      g.translate(x, 0, z)
      shapes.push(g)
    }
    root.add(new Mesh(bag.add(merge(shapes)), bag.add(new MeshBasicMaterial({ color, side: DoubleSide, fog: true }))))
  })

  // ---- The pier, the south shore behind it, and the raft where the canoe waits ----
  const pier = surfaces({ [WOOD]: ['wood', '#D99056'], [POST]: ['wood', '#966044'], [SAND]: ['earth', '#FFEAC0'] })
  const shore: BufferGeometry[] = [
    pier.P.box(700, 1.2, 160, SAND, { at: [0, 0.2, SHORE_Z + 80] }),
    pier.P.box(PIER.w, 0.16, PIER.z1 - PIER.z0, WOOD, { at: [PIER.x, 0.95, (PIER.z0 + PIER.z1) / 2] }),
    // Planks across the pier, and its rail posts.
    ...Array.from({ length: Math.floor((PIER.z1 - PIER.z0) / 0.6) }, (_, i) => P.box(PIER.w + 0.02, 0.02, 0.05, '#B97E55', { at: [PIER.x, 1.035, PIER.z0 + 0.3 + i * 0.6] })),
  ]
  for (let z = PIER.z0 + 0.5; z < PIER.z1; z += 3) for (const s of [-1, 1]) shore.push(pier.P.cyl(0.13, 0.13, 1.4, POST, { at: [PIER.x + s * (PIER.w / 2 - 0.2), 0.3, z] }, 6))
  // A little roofed shelter at the land end of the pier, with a sign board (no letters).
  shore.push(
    ...[-1, 1].flatMap((s) => [0, 1].map((k) => P.cyl(0.1, 0.1, 2.4, POST, { at: [PIER.x + s * 1.2, 2.2, PIER.z1 - 3 - k * 2.6] }, 6))),
    P.box(3.2, 0.12, 3.6, PAL.hotpink, { at: [PIER.x, 3.5, PIER.z1 - 4.3], rot: [0, 0, 0.08] }),
    P.box(3.2, 0.12, 3.6, '#E2407F', { at: [PIER.x, 3.5, PIER.z1 - 4.3], rot: [0, 0, -0.08] }),
  )
  // Green hills along the shore, and coconut palms at the back of the sand leaning out toward the water (Koh Samet's
  // palms, a little bigger: they're seen from far out across the bay). Clumps of two or three, like real ones grow.
  const R = rng(20261205)
  for (let i = 0; i < 18; i++) {
    const x = -170 + i * 20 + ((i * 37) % 9)
    const z = SHORE_Z + 10 + ((i * 53) % 14)
    shore.push(P.sphere(14 + (i % 3) * 4, i % 2 ? JUNGLE : JUNGLE_DARK, { at: [x, 0, z + 18], scale: [1, 0.5, 0.8] }, 10))
    const clump = i % 3 === 1 ? 1 : 2 + (i % 2)
    for (let k = 0; k < clump; k++) {
      const px = x + 4 + k * 3.2 + R() * 2
      if (Math.abs(px - PIER.x) < 6) continue // clear of the pier's shelter
      const pz = SHORE_Z + 3 + R() * 5
      const lean = new Vector3((R() - 0.5) * 0.6, 0, -0.5 - R() * 0.6)
      shore.push(...palmGeo(R, new Vector3(px, 0.7, pz), 7 + R() * 4, lean, 1.5))
    }
  }
  // Other longtails resting with their bows to the sand (nobody in them).
  for (const b of RESTING) for (const g of restingLongtail(b.paint, b.canopy, RESTING_LEN)) shore.push(g.rotateX(-0.03).rotateY(b.yaw).translate(b.x, 0.05, RESTING_Z))
  shore.push(P.rbox(2.6, 0.3, 3.4, 0.1, WOOD, { at: [RAFT.x + 2.0, 0.12, RAFT.z + 0.6] }))
  root.add(pier.solid(pier.merge(shore), bag))
  // Low tree line beyond the strip of sand. One shared crown, varied in height and hue.
  const rand = rng(722)
  const spots: Spot[] = Array.from({ length: 55 }, (_, i) => ({
    at: [i * 2.9 - 80, 1.05, SHORE_Z + 11 + rand() * 5],
    s: [2.6 + rand() * 2, 1.5 + rand() * 3.8, 3.2],
    turn: rand() * 6.28, c: ['#3C914F', '#448357', '#7AB453', '#5C9D4E'][i % 4],
  }))
  root.add(planted(crown([{ at: [0, 0, 0], r: 1 }], 'tree', { seed: 7 }), spots, bag, { shade: false }))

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

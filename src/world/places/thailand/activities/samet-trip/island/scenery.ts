// Koh Samet's look, island-wide, built from code in the toon look (no generated art): shared by the island to roam
// (island.ts) and the jet ski bay (jetski/scenery.ts adds the bay's own pieces). Plan:
// planning/around-the-world/thailand/samet-trip.md (retired; in git history) ("The look", "Tech plan").
//
// - The ground (island/ground.ts) as two Terrains: a fine one (1.25 m) over the north half where she walks, with what's
//   underfoot kept per point (surfaceAt), and a coarse one (2.5 m) for the south half and the sea floor, with a hole
//   where the fine one is.
// - The lagoon water (engine3d/lagoon.ts) from the coarse ground's depths.
// - The sky through the day (Day: morning, noon, afternoon, golden, night): a gradient dome with the sun's glow, fat
//   toon clouds with lavender bellies, the stars and a crescent moon at night; the light, the haze and the water's
//   colors follow it.
// - The horizon: Ko Kudi and its neighbors to the east, the mainland's blue hills to the north.
// - The plants, in 20 m tiles (each one mesh, so the camera only draws the tiles it sees): forest and
//   samet trees where she can't walk (it hems in the paths), coconut palms leaning out over the beaches, pandanus on
//   stilt roots at the back of the sand, round granite boulders on the rocky shores (they block her), pink
//   bougainvillea and flowers along the paths, tufts of beach grass.
// - `blockers`: circles she slides round (palm trunks, boulders), on a 4 m hash grid.
import { AdditiveBlending, BackSide, BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshToonMaterial, Points, PointsMaterial, ShaderMaterial, SphereGeometry, Vector3, type ColorRepresentation } from 'three'
import { ALL, WALK, DRIVE, CAMERA, FILM, ball, box, disc } from '../../../../../engine3d/collisions'
import { reserveTaxi } from './taxiPath'
import type { Bag } from '../../../../../engine3d/dispose'
import { merge, P, solid, solidMix } from '../../../../../engine3d/geo'
import { Lagoon } from '../../../../../engine3d/lagoon'
import { Terrain } from '../../../../../engine3d/terrain'
import { toonGradient } from '../../../../../engine3d/toon'
import { rng, stick } from '../../../trip/plants'
import { bushGeo, canopy, duneGrass, palmGeo, pandanLeaf, type Detail } from './greenery'
import { LOOK, lookMaterial } from './look'
import { groundAt, groundColor, noise, SAND_W, surfaceAt, type Surface } from './ground'
import { BAN_PHE, bay, BEACH_BAR, BEACHES, KO_KUDI, POKES, STOPS, type XZ } from './layout'

/** The play area the fine ground covers (on the coarse grid's cell lines). */
export const FINE = { x0: -235, z0: -125, x1: 75, z1: 195 }
// Tighter batches keep dense inland foliage out of shots looking along the beach or out to sea.
export const TILE = 20

/** One active mesh per batch, even when the camera cuts to a different beach. */
export interface SceneryTile {
  g: Group
  x: number
  z: number
  mid?: Group
  far?: Group
  radius?: number
}
const SURFACES: Surface[] = ['water', 'wet', 'sand', 'rock', 'grass', 'road', 'path', 'forest']

export { bushGeo, palmFromTrunk, palmGeo } from './greenery'
export { palmRadius, palmTrunk, rng, stick, up, xf } from '../../../trip/plants'

// ---------------------------------------------------------------- plants, as geometry (merged by the tiles)

/** Derive each crown and stem from the actual transformed parts before the tile merge. */
export function plantShapes(parts: BufferGeometry[], offset = new Vector3()) {
  return parts.map(g => {
    g.computeBoundingBox()
    const bounds = g.boundingBox!
    const size = bounds.getSize(new Vector3())
    const p = bounds.getCenter(new Vector3()).add(offset)
    if (size.y > 1.4 * Math.max(size.x, size.z))
      return box('trunk', p.x, p.z, size.x / 2, size.z / 2, p.y - size.y / 2, p.y + size.y / 2, 0, ALL)
    g.computeBoundingSphere()
    const sphere = g.boundingSphere!.clone()
    sphere.center.add(offset)
    return ball('foliage', sphere, DRIVE | CAMERA | FILM)
  })
}

/** A samet tree (the island's own: Melaleuca): a pale, papery, forked trunk and small grey-green crowns. */
export function sametGeo(R: () => number, x: number, y: number, z: number, s: number, detail: Detail = 'near'): BufferGeometry[] {
  const out: BufferGeometry[] = []
  const tones = ['#9CC79A', '#8CBF8B', '#A9D3A0', '#93C597']
  const base = new Vector3(x, y - 0.1, z)
  const fork = base.clone().add(new Vector3((R() - 0.5) * 0.4 * s, 1.5 * s, (R() - 0.5) * 0.4 * s))
  out.push(stick(base, fork, 0.2 * s, 0.15 * s, '#EFE8DA', 7))
  for (let k = 0; k < 2; k++) {
    const a = R() * Math.PI * 2
    const tip = fork.clone().add(new Vector3(Math.sin(a) * 0.7 * s, 1.1 * s, Math.cos(a) * 0.7 * s))
    out.push(stick(fork, tip, 0.13 * s, 0.08 * s, k ? '#E4DCCB' : '#F6F1E6', 6))
    out.push(canopy(tip.x, tip.y + 0.55 * s, tip.z, s * (0.88 + R() * 0.37), [1.15, 0.72, 1.15], tones[Math.floor(R() * tones.length)], s <= 1.3, detail))
  }
  // Peeling bark: a few pinkish-cream flakes on the trunk.
  out.push(P.box(0.12 * s, 0.3 * s, 0.03, '#F7E3D8', { at: [x + 0.17 * s, y + 0.8 * s, z], rot: [0, 0, 0.2] }))
  return out
}

/** A pandanus: a slim trunk standing on a tent of stilt roots, spiky crowns of long leaves (Dad's lunch photo). */
function pandanusGeo(R: () => number, x: number, y: number, z: number, s: number, detail: Detail = 'near'): BufferGeometry[] {
  const out: BufferGeometry[] = []
  const knee = new Vector3(x, y + 0.9 * s, z)
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + R()
    out.push(stick(new Vector3(x + Math.sin(a) * 0.7 * s, y - 0.1, z + Math.cos(a) * 0.7 * s), knee, 0.05 * s, 0.07 * s, '#B49274', 5))
  }
  const top = knee.clone().add(new Vector3((R() - 0.5) * 0.8 * s, 1.9 * s, (R() - 0.5) * 0.8 * s))
  out.push(stick(knee, top, 0.12 * s, 0.1 * s, '#A98868', 6))
  for (let k = 0; k < 9; k++) {
    const yaw = (k / 9) * Math.PI * 2 + R() * 0.3
    out.push(pandanLeaf(k).scale(s, s, s).rotateY(yaw).translate(top.x, top.y, top.z))
    if (detail === 'near') out.push(pandanLeaf(k + 1).scale(s * 0.72, s * 0.72, s * 0.72).rotateY(yaw + 0.35).translate(top.x, top.y, top.z))
  }
  return out
}

/** Forest: two or three round green crowns (the hills' cover). */
function forestGeo(R: () => number, x: number, y: number, z: number, s: number, detail: Detail = 'near'): BufferGeometry[] {
  const tones = ['#489F63', '#65B454', '#409561', '#8DC95A', '#5FAE68']
  const lobe = (dx: number, dy: number, dz: number, r: number) =>
    canopy(x + dx * s, y + dy * s, z + dz * s, r * s, [1, 0.9, 1], tones[Math.floor(R() * tones.length)], s < 1.7, detail)
  const out = [lobe(0, 1.25, 0, 1.6), lobe(0.8, 2.1, -0.3, 1.1)]
  if (R() > 0.5) out.push(lobe(-0.7, 1.9, 0.5, 0.9))
  return out
}

/** A heap of round granite boulders (`r` the biggest). Pushes their circles into `block`. */
function boulderGeo(R: () => number, x: number, y: number, z: number, r: number, block: (x: number, z: number, r: number) => void): BufferGeometry[] {
  const out: BufferGeometry[] = []
  const n = 2 + Math.floor(R() * 2)
  for (let k = 0; k < n; k++) {
    const rr = r * (0.55 + R() * 0.45)
    const bx = x + (R() - 0.5) * r * 1.6
    const bz = z + (R() - 0.5) * r * 1.6
    out.push(P.sphere(rr, R() > 0.5 ? '#CFC4B8' : '#BDB2A8', { at: [bx, y + rr * 0.3 - 0.35, bz], scale: [1, 0.72, 0.9], rot: [0, R() * 3, 0] }, 10))
    block(bx, bz, rr * 0.92)
  }
  return out
}

// ---------------------------------------------------------------- the day

export type TimeOfDay = 'morning' | 'noon' | 'afternoon' | 'golden' | 'night'
export const TIMES: TimeOfDay[] = ['morning', 'noon', 'afternoon', 'golden', 'night']
/** A look for the time of day (DAY's keys, or a scene's own: the fire show's darker night). */
export interface Key {
  top: string
  mid: string
  horizon: string
  haze: string
  /** Toward the sun (or the moon), and its glow's color. */
  sun: [number, number, number]
  glow: string
  /** The light: ambient and sun colors and how bright (× the house's). */
  amb: string
  ambK: number
  light: string
  lightK: number
  cloud: string
  belly: string
  water: [string, string, string, string, string]
  far: string
  hills: [string, string]
  /** Night lights' glow (0..1). */
  lamps: number
}
// (Morning to afternoon: deep skies and clear water.)
export const DAY: Record<TimeOfDay, Key> = {
  morning: { top: '#409EE7', mid: '#83D3FB', horizon: '#FCE9DC', haze: '#E4EEF4', sun: [0.75, 0.32, -0.1], glow: '#FFF0D6', amb: '#FFF4EE', ambK: 1, light: '#FFF1DE', lightK: 0.98, cloud: '#FFFFFF', belly: '#EBDDFF', water: ['#A6F5EA', '#52E2D8', '#1FC9D8', '#119FD6', '#1C7CCB'], far: '#94CBAE', hills: ['#ADBCE6', '#BBC6EC'], lamps: 0 },
  noon: { top: '#2889E1', mid: '#64C5FA', horizon: '#E2F4FD', haze: '#D5EEFA', sun: [0.35, 0.55, 0.76], glow: '#FFFAE6', amb: '#FFF7F0', ambK: 1, light: '#FFF7F0', lightK: 1, cloud: '#FFFFFF', belly: '#E6DDFF', water: ['#A2F6EA', '#4CE4D9', '#17CADB', '#0FA2DA', '#1A7ED0'], far: '#8FC9A8', hills: ['#A9B8E2', '#B7C3EA'], lamps: 0 },
  afternoon: { top: '#288CDE', mid: '#76C6F5', horizon: '#F6EEDC', haze: '#E2E7EA', sun: [-0.55, 0.42, 0.5], glow: '#FFEFCF', amb: '#FFF3E6', ambK: 1, light: '#FFEBD2', lightK: 1, cloud: '#FFFBF4', belly: '#E9D9F4', water: ['#A8F2E2', '#58DDCF', '#25C3D0', '#169DD0', '#1F7CC4'], far: '#93C6A4', hills: ['#B0B5DC', '#BEC0E2'], lamps: 0 },
  golden: { top: '#7F98DE', mid: '#F2B7AA', horizon: '#FFD49A', haze: '#F5CFB2', sun: [-0.9, 0.12, 0.15], glow: '#FFD08A', amb: '#FFE3D3', ambK: 0.92, light: '#FFC994', lightK: 0.95, cloud: '#FFE0CF', belly: '#E6B3C8', water: ['#B2F0DA', '#62D9C9', '#34BDC8', '#2F95C2', '#4874B4'], far: '#A9B79A', hills: ['#B79EC6', '#C7AACB'], lamps: 0.35 },
  night: { top: '#1F1D4A', mid: '#3B3478', horizon: '#7C64A8', haze: '#4E4380', sun: [0.4, 0.5, -0.6], glow: '#D9DCFF', amb: '#A49EE6', ambK: 0.78, light: '#C9D0FF', lightK: 0.45, cloud: '#5E5896', belly: '#3E3878', water: ['#5F8FB0', '#46769E', '#335F8E', '#294B7C', '#22396A'], far: '#3E4A72', hills: ['#3A3770', '#44407A'], lamps: 1 },
}

const lerpHex = (a: string, b: string, k: number, out = new Color()) => out.set(a).lerp(new Color(b), k)

// ---------------------------------------------------------------- the island

export interface Ground {
  /** Ground height (negative under the sea). */
  heightAt(x: number, z: number): number
  /** Meters to the shore (positive at sea). */
  shoreAt(x: number, z: number): number
  /** What's underfoot (from the fine grid; off it: water or forest). */
  surfaceAt(x: number, z: number): Surface
}

export interface Blockers {
  add(x: number, z: number, r: number, layers?: number): void
  /** Every circle (for the walkways audit, walkcheck.ts). */
  all(): readonly [number, number, number][]
}
export interface Island {
  root: Group
  ground: Ground
  fine: Terrain
  coarse: Terrain
  lagoon: Lagoon
  blockers: Blockers
  /** The light: the house's lights, colored and dimmed by the day (call after makeLights' follow()). */
  setTime(k: TimeOfDay | Key | { from: TimeOfDay | Key; to: TimeOfDay | Key; k: number }): void
  /** How lit the night lamps should be now (0..1). */
  readonly lamps: number
  /** Hides the plant tiles further than `r` meters from (x, z) (the haze hides the bare hills there). */
  cull(x: number, z: number, r: number, focus?: XZ): void
  /** More things to hide when far (props.ts's tiles). */
  cullable: SceneryTile[]
  /** The sky dome and the stars stay round the camera; the clouds drift. */
  update(dt: number, t: number, camX: number, camZ: number, lights: { ambient: { color: Color; intensity: number }; sun: { color: Color; intensity: number } }): void
}

/** Builds the island. `poked`: places that get their own pokeable plant (kept clear here). */
export function buildIsland(bag: Bag): Island {
  const root = new Group()
  const R = rng(20261104)

  // ---- The ground: fine where she walks, coarse beyond, and the sea's numbers from the coarse one.
  const sample = (x: number, z: number) => groundAt(x, z)
  const coarse = new Terrain({ x0: -275, z0: -205, x1: 105, z1: 520, cell: 2.5, sample, color: groundColor, hole: FINE, chunk: 100 }, bag)
  const fine = new Terrain({ ...FINE, cell: 1.25, chunk: 64, sample, color: groundColor, tag: (x, z) => SURFACES.indexOf(surfaceAt(x, z)) }, bag)
  root.add(coarse.mesh, fine.mesh)
  const ground: Ground = {
    heightAt: (x, z) => (fine.covers(x, z) ? fine.heightAt(x, z) : coarse.heightAt(x, z)),
    shoreAt: (x, z) => (fine.covers(x, z) ? fine.shoreAt(x, z) : coarse.shoreAt(x, z)),
    surfaceAt: (x, z) => (fine.covers(x, z) ? SURFACES[fine.tagAt(x, z)] : coarse.shoreAt(x, z) > 0 ? 'water' : 'forest'),
  }

  const lagoon = new Lagoon(
    { sea: coarse.sea, seaBox: coarse.seaBox, bands: DAY.noon.water, steps: [0.55, 1.9, 4.6, 8.5], haze: DAY.noon.haze, hazeNear: 160, hazeFar: 900, grid: 224, cell: 1.75, caustics: 1 },
    bag,
  )
  root.add(lagoon.near, lagoon.far)

  const world = bag.collisions
  reserveTaxi(world, (x, z) => Math.max(0, ground.heightAt(x, z)))
  // Keep the family path between the bar and the umbrella sets open even when the palm seed changes.
  const barEnd = (side: number) => {
    const p = bay(BEACH_BAR.u + side * (BEACH_BAR.width / 2 + 1.5), BEACH_BAR.v + BEACH_BAR.depth / 2 + 1.85)
    return { ...p, y: ground.heightAt(p.x, p.z) }
  }
  world.corridor('Sai Kaew bar walkway', barEnd(-1), barEnd(1), 0.38, 1.6, WALK)
  // A circle view for the gap audit. The index and the live walking queries share the same objects.
  const every: [number, number, number][] = []
  const blockers: Blockers = {
    add(x, z, r, layers = ALL) {
      const y = ground.heightAt(x, z)
      every.push([x, z, r])
      world.add(disc('beach prop', x, z, r, y - 0.5, y + 2, layers))
    },
    all: () => every,
  }

  // ---- The sky.
  const sky = new Group()
  const skyMat = bag.add(
    new ShaderMaterial({
      uniforms: { uTop: { value: new Color(DAY.noon.top) }, uMid: { value: new Color(DAY.noon.mid) }, uHorizon: { value: new Color(DAY.noon.horizon) }, uSun: { value: new Vector3(...DAY.noon.sun).normalize() }, uGlow: { value: new Color(DAY.noon.glow) }, uNight: { value: 0 } },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uSun; uniform vec3 uGlow; uniform float uNight;
        varying vec3 vDir;
        void main() {
          float h = clamp(vDir.y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.16, h));
          col = mix(col, uTop, smoothstep(0.16, 0.7, h));
          vec3 d = normalize(vDir);
          float s = max(0.0, dot(d, uSun));
          // The sun's wide glow and its disc; at night a crescent moon instead (the disc with a bite out of it).
          col = mix(col, uGlow, smoothstep(0.75, 1.0, s) * (0.55 - uNight * 0.3));
          float disc = step(0.9975, s);
          vec3 side = normalize(cross(uSun, vec3(0.0, 1.0, 0.0)));
          float bite = step(0.9985, max(0.0, dot(d, normalize(uSun + side * 0.035))));
          col = mix(col, uNight > 0.5 ? vec3(1.0, 0.97, 0.86) : vec3(1.0), disc * (1.0 - bite * uNight));
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }`,
      side: BackSide,
      depthWrite: false,
      fog: false,
    }),
  )
  const dome = new Mesh(bag.add(new SphereGeometry(1400, 32, 16)), skyMat)
  dome.renderOrder = -1
  dome.frustumCulled = false
  sky.add(dome)
  // Stars (only at night).
  const starPos: number[] = []
  for (let i = 0; i < 420; i++) {
    const a = R() * Math.PI * 2
    const e = 0.08 + R() * 1.3
    starPos.push(Math.cos(e) * Math.sin(a) * 1300, Math.sin(e) * 1300, Math.cos(e) * Math.cos(a) * 1300)
  }
  const starGeo = bag.add(new BufferGeometry())
  starGeo.setAttribute('position', new Float32BufferAttribute(starPos, 3))
  const starMat = bag.add(new PointsMaterial({ color: '#FFF8E0', size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }))
  const stars = new Points(starGeo, starMat)
  stars.frustumCulled = false
  stars.renderOrder = -1
  sky.add(stars)
  // Clouds: white tops, lavender bellies (two materials, so the day can tint them).
  const cloudMat = bag.add(new MeshToonMaterial({ color: '#ffffff', gradientMap: toonGradient(), fog: false }))
  const bellyMat = bag.add(new MeshToonMaterial({ color: DAY.noon.belly, gradientMap: toonGradient(), fog: false }))
  const clouds = new Group()
  const tops: BufferGeometry[] = []
  const bellies: BufferGeometry[] = []
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + R() * 0.25
    const d = 560 + R() * 300
    const x = Math.sin(a) * d
    const z = Math.cos(a) * d
    const y = 80 + R() * 130
    const s = 16 + R() * 18
    const n = 4 + Math.floor(R() * 3)
    for (let k = 0; k < n; k++) {
      const o = (k - (n - 1) / 2) * s * 0.95
      const r = s * (1 - Math.abs(k - (n - 1) / 2) * 0.16) * (0.8 + R() * 0.35)
      tops.push(P.sphere(r, '#FFFFFF', { at: [x + o * Math.cos(a), y + (k % 2) * r * 0.3, z - o * Math.sin(a)], scale: [1, 0.78, 1] }, 12))
    }
    bellies.push(P.sphere(s * 1.1, '#FFFFFF', { at: [x, y - s * 0.42, z], scale: [n * 0.62, 0.3, 1.6] }, 12))
  }
  clouds.add(new Mesh(bag.add(merge(tops)), cloudMat), new Mesh(bag.add(merge(bellies)), bellyMat))
  clouds.userData.castShadow = false
  sky.add(clouds)
  root.add(sky)

  // ---- The horizon (no fog: they are the haze's own soft colors, retinted through the day).
  const farMats: { m: MeshBasicMaterial; kind: 'far' | 'hill0' | 'hill1' | 'rim' }[] = []
  const far = (kind: 'far' | 'hill0' | 'hill1' | 'rim', c: string) => {
    const m = bag.add(new MeshBasicMaterial({ color: c, fog: false }))
    farMats.push({ m, kind })
    return m
  }
  const isle = (at: XZ, r: number, h: number, kind: 'far' | 'hill0' | 'hill1') => {
    const g = new Group()
    const hump = new Mesh(bag.add(new SphereGeometry(r, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2)), far(kind, kind === 'far' ? DAY.noon.far : DAY.noon.hills[kind === 'hill0' ? 0 : 1]))
    hump.scale.set(1, h / r, 0.7)
    g.add(hump)
    if (kind === 'far') {
      const rim = new Mesh(bag.add(new SphereGeometry(r * 1.06, 18, 4, 0, Math.PI * 2, 0, Math.PI / 2)), far('rim', '#F2EEDC'))
      rim.scale.set(1, 0.05, 0.72)
      g.add(rim)
    }
    g.position.set(at.x, -0.4, at.z)
    return g
  }
  root.add(isle(KO_KUDI, 40, 20, 'far'), isle({ x: KO_KUDI.x + 85, z: KO_KUDI.z + 60 }, 26, 13, 'far'), isle({ x: KO_KUDI.x - 60, z: KO_KUDI.z + 150 }, 30, 15, 'far'))
  for (let i = 0; i < 9; i++) {
    const p = { x: BAN_PHE.x + (i - 4) * 230 + R() * 60, z: BAN_PHE.z - 180 - R() * 160 }
    root.add(isle(p, 150 + R() * 120, 45 + R() * 50, i % 2 ? 'hill0' : 'hill1'))
  }
  // The mainland to the west too (Ao Prao looks at its hills at sunset).
  for (let i = 0; i < 5; i++) root.add(isle({ x: -900 - R() * 200, z: -300 + i * 220 }, 160 + R() * 90, 40 + R() * 40, i % 2 ? 'hill0' : 'hill1'))

  // ---- The plants, by tile.
  const tiles = new Map<string, { main: BufferGeometry[]; plain: BufferGeometry[]; mid: BufferGeometry[]; far: BufferGeometry[] }>()
  const put = (x: number, z: number, gs: BufferGeometry[], plain = false, mid = gs, far = gs) => {
    const k = `${Math.floor(x / TILE)},${Math.floor(z / TILE)}`
    let a = tiles.get(k)
    if (!a) tiles.set(k, (a = { main: [], plain: [], mid: [], far: [] }))
    if (plain) {
      // Grass thins to one tuft in the middle distance and disappears beyond it.
      a.plain.push(...gs)
      if (gs.length) a.mid.push(gs[0])
    } else {
      a.main.push(...gs)
      a.mid.push(...mid)
      a.far.push(...far)
    }
  }
  // Keep the pokeable things' spots (and the stops) clear: those are built on their own.
  const kept = [...POKES.map((p) => ({ ...p.at, r: p.kind === 'palm' || p.kind === 'samet' ? 3 : 2.2 })), ...Object.values(STOPS).map((s) => ({ ...s.at, r: 5 }))]
  const clear = (x: number, z: number) => kept.every((k) => Math.hypot(x - k.x, z - k.z) > k.r)
  const surf = (x: number, z: number) => ground.surfaceAt(x, z)
  // Generate first so rejecting one tree never shifts the seeded positions of all later ones.
  const plant = (x: number, z: number, build: (rand: () => number, detail: Detail) => BufferGeometry[], palm = false) => {
    // Only the near model advances the island seed and defines collisions.
    const mid = R.fork(), far = R.fork()
    const parts = build(R, 'near')
    const shapes = plantShapes(parts)
    if (!shapes.every(s => world.fits(s))) return
    for (const shape of shapes) world.add(shape)
    if (palm) blockers.add(x, z, 0.38, WALK)
    put(x, z, parts, false, build(mid, 'mid'), build(far, 'far'))
  }
  // Coconut palms along every beach, at the back of the sand, leaning out to sea.
  for (const b of BEACHES) {
    for (let i = 0; i < b.pts.length; i++) {
      const a = b.pts[i]
      const c = b.pts[(i + 1) % b.pts.length]
      const len = Math.hypot(c.x - a.x, c.z - a.z)
      const n = Math.floor(len / 5)
      for (let k = 0; k < n; k++) {
        const s = (k + R()) / Math.max(1, n)
        const x = a.x + (c.x - a.x) * s
        const z = a.z + (c.z - a.z) * s
        const g = groundAt(x, z)
        if (g.shore > -1) continue
        const out = new Vector3()
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const sh = ground.shoreAt(x + dx * 3, z + dz * 3)
          out.x += dx * sh
          out.z += dz * sh
        }
        out.normalize()
        const back = SAND_W.beach - 1 - R() * 3.5 + g.shore
        const px = x - out.x * back
        const pz = z - out.z * back
        if (ground.shoreAt(px, pz) > -SAND_W.beach + 3.5 || !clear(px, pz)) continue
        const su = surf(px, pz)
        if (su === 'road' || su === 'path') continue
        const base = new Vector3(px, ground.heightAt(px, pz) - 0.2, pz)
        const h = 6 + R() * 3
        const lean = out.multiplyScalar(0.7 + R() * 0.6)
        plant(px, pz, (rand, detail) => palmGeo(rand, base, h, lean, detail), true)
      }
    }
  }
  // Forest, samet trees, pandanus, flowers and boulders on a jittered grid over the fine ground; big blobs beyond.
  for (let gi = 0, gx = FINE.x0; gx < FINE.x1; gx += 3.6, gi++)
    for (let gj = 0, gz = FINE.z0; gz < FINE.z1; gz += 3.6, gj++) {
      const x = gx + (R() - 0.5) * 2.8
      const z = gz + (R() - 0.5) * 2.8
      const su = surf(x, z)
      const y = ground.heightAt(x, z)
      const sh = ground.shoreAt(x, z)
      if (su === 'rock' || (su === 'water' && sh < 2.2 && groundAt(x, z).sand < 0.3)) {
        // The granite on the rocky shore (in the shallows too).
        if (R() < 0.7) put(x, z, boulderGeo(R, x, Math.max(y, -0.6), z, 1.0 + R() * 1.4, blockers.add))
        continue
      }
      if (su === 'water') continue
      if (su === 'forest') {
        // Right at the forest's edge: smaller things (samet, pandanus, flowers), so the paths and beaches are hemmed
        // in by something pretty; deeper in, the round green crowns.
        let edge = false
        for (const [dx, dz] of [[3, 0], [-3, 0], [0, 3], [0, -3]] as const) if (surf(x + dx, z + dz) !== 'forest') edge = true
        if (!clear(x, z)) continue
        if (edge) {
          const r = R()
          const nearSand = sh > -SAND_W.beach - 6
          if (r < 0.32) plant(x, z, (rand, detail) => sametGeo(rand, x, y, z, 0.85 + rand() * 0.4, detail))
          else if (r < 0.55 && nearSand) plant(x, z, (rand, detail) => pandanusGeo(rand, x, y, z, 0.8 + rand() * 0.3, detail))
          else if (r < 0.75) plant(x, z, (rand, detail) => bushGeo(rand, x, y, z, 0.8 + rand() * 0.5, detail))
          else plant(x, z, (rand, detail) => forestGeo(rand, x, y, z, 1.1 + rand() * 0.5, detail))
        } else if (gi % 2 === 0 && gj % 2 === 0) {
          // Deep in the forest: every other spot, bigger crowns (the same canopy for fewer triangles).
          if (noise(x * 0.05, z * 0.05) > 0.68) plant(x, z, (rand, detail) => sametGeo(rand, x, y, z, 1.3 + rand() * 0.6, detail))
          else plant(x, z, (rand, detail) => forestGeo(rand, x, y, z, 2.0 + rand() * 1.2, detail))
        }
        continue
      }
      // Walkable ground: tufts of grass and little flowers at the edges of the sand and along the ways (never on them).
      if ((su === 'grass' || su === 'sand') && R() < (su === 'grass' ? 0.55 : 0.12) && clear(x, z)) {
        put(x, z, duneGrass(R, ground, x, z, su === 'grass'), true)
      }
    }
  // The south half beyond the fine ground: bigger, fewer blobs (seen from the jet ski and from Wong Duan).
  // In 80 m pieces (one piece spanning the whole south was never left out, even behind the camera); kept out of cull()
  // below, so how far they show doesn't change.
  const south = new Map<string, BufferGeometry[]>()
  for (let gx = -270; gx < 100; gx += 10)
    for (let gz = FINE.z1; gz < 500; gz += 10) {
      const x = gx + (R() - 0.5) * 8
      const z = gz + (R() - 0.5) * 8
      const g = groundAt(x, z)
      if (g.shore > -6) continue
      const key = `${Math.floor(x / 80)},${Math.floor(z / 80)}`
      let piece = south.get(key)
      if (!piece) south.set(key, (piece = []))
      piece.push(...forestGeo(R, x, g.h, z, 2.6 + R() * 1.6))
    }
  // The plants sway in the breeze and catch the clouds' shadows (look.ts); the ground twinkles.
  const plantMat = lookMaterial(bag, { plants: true })
  const sway = (g: Group) => {
    for (const c of g.children) if (c instanceof Mesh) {
      c.material = plantMat
      c.userData.sway = true
    }
    return g
  }
  const tileList: SceneryTile[] = []
  for (const [k, t] of tiles)
    if (t.main.length || t.plain.length) {
      const g = sway(solidMix(t.main, t.plain, bag))
      const reduced = (parts: BufferGeometry[]) => {
        const level = parts.length ? sway(solid(merge(parts), bag, false)) : new Group()
        level.visible = false
        root.add(level)
        return level
      }
      root.add(g)
      const [i, j] = k.split(',').map(Number)
      const tile: SceneryTile = { g, x: (i + 0.5) * TILE, z: (j + 0.5) * TILE }
      // A tile containing only rocks has one silhouette at every distance.
      if (t.plain.length || t.main.some((part, n) => part !== t.mid[n])) {
        tile.mid = reduced(t.mid)
        tile.far = reduced(t.far)
      }
      tileList.push(tile)
    }
  for (const piece of south.values()) root.add(sway(solid(merge(piece), bag)))
  const groundMat = lookMaterial(bag, { ground: true })
  for (const m of [...fine.meshes, ...coarse.meshes]) m.material = groundMat

  // ---- The day.
  const cur = { lamps: 0 }
  let want: Key = DAY.noon
  const tmpC = new Color()
  const mixKey = (a: Key, b: Key, k: number): Key => {
    const c = (x: string, y: string) => '#' + lerpHex(x, y, k, tmpC).getHexString()
    return {
      top: c(a.top, b.top),
      mid: c(a.mid, b.mid),
      horizon: c(a.horizon, b.horizon),
      haze: c(a.haze, b.haze),
      sun: [0, 1, 2].map((i) => a.sun[i] + (b.sun[i] - a.sun[i]) * k) as [number, number, number],
      glow: c(a.glow, b.glow),
      amb: c(a.amb, b.amb),
      ambK: a.ambK + (b.ambK - a.ambK) * k,
      light: c(a.light, b.light),
      lightK: a.lightK + (b.lightK - a.lightK) * k,
      cloud: c(a.cloud, b.cloud),
      belly: c(a.belly, b.belly),
      water: a.water.map((w, i) => c(w, b.water[i])) as Key['water'],
      far: c(a.far, b.far),
      hills: [c(a.hills[0], b.hills[0]), c(a.hills[1], b.hills[1])],
      lamps: a.lamps + (b.lamps - a.lamps) * k,
    }
  }
  const apply = (k: Key) => {
    const u = skyMat.uniforms
    ;(u.uTop.value as Color).set(k.top)
    ;(u.uMid.value as Color).set(k.mid)
    ;(u.uHorizon.value as Color).set(k.horizon)
    ;(u.uGlow.value as Color).set(k.glow)
    ;(u.uSun.value as Vector3).set(...k.sun).normalize()
    u.uNight.value = k.lamps > 0.9 ? 1 : 0
    starMat.opacity = Math.max(0, k.lamps - 0.5) * 2
    cloudMat.color.set(k.cloud)
    bellyMat.color.set(k.belly)
    lagoon.setHaze(k.haze)
    lagoon.setBands(k.water, k.lamps > 0.9 ? '#D6E2FF' : '#FFFFFF', 1 - k.lamps)
    for (const f of farMats) f.m.color.set(f.kind === 'far' ? k.far : f.kind === 'rim' ? (k.lamps > 0.9 ? '#6A6A9A' : '#F2EEDC') : k.hills[f.kind === 'hill0' ? 0 : 1])
    cur.lamps = k.lamps
    want = k
  }
  apply(DAY.noon)

  return {
    root,
    ground,
    fine,
    coarse,
    lagoon,
    blockers,
    get lamps() {
      return cur.lamps
    },
    cullable: tileList,
    cull(x, z, r, focus) {
      // The portrait camera can sit tens of meters behind the player. Keep detail around the subject.
      const fx = focus?.x ?? x, fz = focus?.z ?? z
      for (const c of tileList) {
        const half = c.radius ?? TILE / 2
        const visible = Math.hypot(c.x - x, c.z - z) < r + half * Math.SQRT2
        // Measure from the nearest edge so plants at a tile boundary keep their detail.
        const distance = Math.hypot(Math.max(0, Math.abs(c.x - fx) - half), Math.max(0, Math.abs(c.z - fz) - half))
        const level = distance >= 35 && c.far ? c.far : distance >= 15 && c.mid ? c.mid : c.g
        c.g.visible = visible && level === c.g
        if (c.mid) c.mid.visible = visible && level === c.mid
        if (c.far) c.far.visible = visible && level === c.far
      }
    },
    setTime(t) {
      const key = (x: TimeOfDay | Key) => (typeof x === 'string' ? DAY[x] : x)
      apply(typeof t === 'string' ? DAY[t] : 'from' in t ? mixKey(key(t.from), key(t.to), t.k) : t)
    },
    update(dt, t, cx, cz, lights) {
      LOOK.uTime.value = t
      LOOK.uShade.value = want.lamps > 0.9 ? 0 : 1
      sky.position.set(cx, 0, cz)
      clouds.rotation.y += dt * 0.003
      lights.ambient.color.set(want.amb)
      lights.ambient.intensity *= want.ambK
      lights.sun.color.set(want.light)
      lights.sun.intensity *= want.lightK
    },
  }
}

/** A soft additive glow (fairy lights, lanterns, the moon on the water at night). */
export function glowMaterial(bag: Bag, c: ColorRepresentation) {
  return bag.add(new MeshBasicMaterial({ color: c, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, fog: false }))
}

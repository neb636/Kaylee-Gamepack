// The Great Wall's land: the wall itself, its towers, the ridge it rides, the forest, the far mountains, the far wall
// lines and the sky, from golden hour to dusk (`dusk` 0..1). Built once along the course (course.ts).
//
// GREYBOX: a plain walkway, parapets and tower boxes on a green floor, so the runner has somewhere to run while the
// real look is built. The `Land` interface is what the world (world.ts) uses; keep it.
import { BufferAttribute, BufferGeometry, Color, Fog, Group, Mesh, PlaneGeometry, Vector3, type Camera, type Scene } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { buildSky } from '../../../../engine3d/far'
import { merge, P, solid } from '../../../../engine3d/geo'
import { toon, type makeLights } from '../../../../engine3d/toon'
import { HALF, TOWER_DEPTH, type Course } from './course'

/** The world's lights (toon.ts makeLights). `follow` resets their intensities each frame, then `Land.update` runs, so the
 *  land may tint and dim them for the evening. */
export type Lights = ReturnType<typeof makeLights>

export interface Land {
  root: Group
  /** How high the ground is anywhere (m), for the camera to clear the hills and things to stand on it. */
  groundAt(x: number, z: number): number
  /** How lit tower `i` is (0 dark .. 1 fully lit; the world eases it over about a second). */
  setTowerLight(i: number, k: number): void
  /** Where tower `i`'s beacon lantern hangs (the fireball from his lantern flies there). */
  beaconAt(i: number, out: Vector3): Vector3
  /** The summit film's wave: 0 nothing extra .. 1 every tower and every window on the far walls lit, travelling from the
   *  summit back down the wall and out along the far ridges (like the message in Ye Ye's story). */
  lightAll(k: number): void
  /** Each frame, after the lights follow the camera: the time (s), the camera (the sky stays round it) and how far
   *  into the evening it is (0 golden hour, 0.5 dusk, 1 blue hour with the full moon up). Sets the fog, the background
   *  and the lights' colors. */
  update(dt: number, t: number, camera: Camera, dusk: number): void
  /** For QA: how many of each thing was built. */
  counts(): Record<string, number>
}

const STONE = '#D9CDB8'
const BRICK = '#C9B89C'

export function buildLand(course: Course, scene: Scene, bag: Bag, _lights: Lights): Land {
  const root = new Group()
  const fog = new Fog('#F6D9B8', 60, 700)
  scene.fog = fog
  const bg = new Color('#F6D9B8')
  scene.background = bg
  const sky = buildSky(bag)
  root.add(sky.mesh)

  // The walkway: one strip along the course.
  const pts = course.points
  const pos: number[] = []
  const idx: number[] = []
  for (let i = 0; i < pts.length; i += 2) {
    const p = pts[i]
    const rx = Math.cos(p.h)
    const rz = -Math.sin(p.h)
    pos.push(p.x - rx * HALF, p.y, p.z - rz * HALF, p.x + rx * HALF, p.y, p.z + rz * HALF)
    const k = pos.length / 3 - 2
    if (k >= 2) idx.push(k - 2, k, k - 1, k - 1, k, k + 1)
  }
  const walk = new BufferGeometry()
  walk.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  walk.setIndex(idx)
  walk.computeVertexNormals()
  root.add(new Mesh(bag.add(walk), toon(STONE)))

  // Parapets: a box every 2 m each side (tall outside on the left, low inside on the right).
  const parts: BufferGeometry[] = []
  for (let i = 0; i < pts.length; i += 4) {
    const p = pts[i]
    if (course.towerAt(p.s)) continue
    const rx = Math.cos(p.h)
    const rz = -Math.sin(p.h)
    parts.push(P.box(0.4, 1.6, 2.05, BRICK, { at: [p.x - rx * (HALF + 0.2), p.y + 0.8, p.z - rz * (HALF + 0.2)], rot: [0, p.h, 0] }))
    parts.push(P.box(0.35, 0.9, 2.05, BRICK, { at: [p.x + rx * (HALF + 0.18), p.y + 0.45, p.z + rz * (HALF + 0.18)], rot: [0, p.h, 0] }))
  }
  // Towers: a box with a hole for the walkway would be the real thing; here, two side walls and a roof.
  for (const t of course.towers) {
    const m = course.at((t.sIn + t.sOut) / 2)
    const rx = Math.cos(m.h)
    const rz = -Math.sin(m.h)
    for (const side of [-1, 1]) parts.push(P.box(1.2, 7, TOWER_DEPTH, '#C4AE8E', { at: [m.x + rx * side * (HALF + 0.6), t.y + 3.5, m.z + rz * side * (HALF + 0.6)], rot: [0, m.h, 0] }))
    parts.push(P.box(HALF * 2 + 2.4, 1.2, TOWER_DEPTH, '#B79F80', { at: [m.x, t.y + 6.4, m.z], rot: [0, m.h, 0] }))
  }
  root.add(solid(merge(parts), bag, 1.5))

  const b = course.bounds(400)
  const floor = new Mesh(bag.add(new PlaneGeometry(b.x1 - b.x0, b.z1 - b.z0).rotateX(-Math.PI / 2)), toon('#6FAE62'))
  floor.position.set((b.x0 + b.x1) / 2, b.y0 - 30, (b.z0 + b.z1) / 2)
  root.add(floor)

  const lit = new Array(course.towers.length).fill(0)
  const gold = new Color('#FFD9A0')
  const dusky = new Color('#B8A8D8')
  const top = new Color()
  const horizon = new Color()
  return {
    root,
    groundAt: () => b.y0 - 30,
    setTowerLight(i, k) {
      lit[i] = k
    },
    beaconAt(i, out) {
      const t = course.towers[i]
      const m = course.at((t.sIn + t.sOut) / 2)
      return out.set(m.x, t.y + 7.6, m.z)
    },
    lightAll() {},
    update(_dt, _t, camera, dusk) {
      sky.mesh.position.copy(camera.position)
      horizon.copy(gold).lerp(dusky, dusk)
      top.set('#8EC5F0').lerp(new Color('#4B4F9A'), dusk)
      sky.set(top, horizon)
      fog.color.copy(horizon)
      bg.copy(horizon)
    },
    counts: () => ({ towers: course.towers.length, lit: lit.filter((k) => k > 0.5).length }),
  }
}

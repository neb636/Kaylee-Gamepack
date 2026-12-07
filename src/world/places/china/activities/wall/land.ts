// The Great Wall's land, built once along the course (course.ts): the wall riding the crest of a forested knife-edge
// ridge like Jinshanling's (ridge.ts), its walkway, parapets and steps (wallGeo.ts), the watchtowers he runs through
// (towers.ts), the forest packed down the slopes, more wall on the far ridges, rings of hazy blue mountains, mist in the
// valleys (scenery.ts), and the sky's evening: golden hour as he sets off, dusk by the summit, blue hour with the full
// moon for the ending (`dusk` 0..1). The bricks' mortar is drawn in their shader (brick.ts).
//
// Culled by piece: the wall in ~100 m sectors (in full near the camera, simply far off, dissolving from one to the
// other across a band: fade.ts), the forest in tiles (full trees near the camera, simple crowns further,
// a sparse far canopy everywhere), the ground in chunks.
import { Color, Fog, Group, Mesh, Vector3, type Camera, type Object3D, type Scene } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { buildSky } from '../../../../engine3d/far'
import type { makeLights } from '../../../../engine3d/toon'
import { brickMaterial, glowMaterial, haloMaterial, Halos } from './brick'
import { GlowBuild } from './build'
import { TOWER_N, type Course } from './course'
import { Ground } from './ridge'
import { buildFar, buildFarWalls, buildSunMoon, buildValleyMist, Forest } from './scenery'
import { buildTower, type TowerOut, type TowerSpec } from './towers'
import { WALL_BAND, WALL_NEAR } from './fade'
import { buildWallParts, Sectors, WallLine } from './wallGeo'

/** The world's lights (toon.ts makeLights). `follow` resets their intensities each frame, then `Land.update` runs, so the
 *  land may tint and dim them for the evening. */
export type Lights = ReturnType<typeof makeLights>

export interface Land {
  root: Group
  /** How high the ground is anywhere (m), for the camera to clear the hills and things to stand on it. */
  groundAt(x: number, z: number): number
  /** How lit tower `i` is (0 dark .. 1 fully lit; the world eases it over about a second). */
  setTowerLight(i: number, k: number): void
  /** Where tower `i`'s beacon is: the top of its brazier, where its fire sits (the fireball from his lantern flies there). */
  beaconAt(i: number, out: Vector3): Vector3
  /** A spot on tower `i`'s flat roof deck (feet) beside its brazier, on the side the camera usually is: where a little
   *  lookout can stand. */
  roofAt(i: number, out: Vector3): Vector3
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

/** The evening, as keyframes of `dusk`: the sky overhead and at the horizon, the haze, the sun's and the ambient light's
 *  colors and strengths (never below a floor: the walkway, the things on it and Hou Hou stay bright), and how far the
 *  haze reaches. */
const EVENING = {
  at: [0, 0.45, 0.8, 1],
  top: ['#86BDEB', '#7F96D8', '#5D69B8', '#33448C'],
  horizon: ['#FFE2B4', '#FFC2A8', '#ECACC4', '#9792D0'],
  fog: ['#B6CECB', '#C6C2CF', '#B8ABCC', '#8E8DC8'],
  sun: ['#FFEAC8', '#FFD2B0', '#F6BCC0', '#B4BEF2'],
  sunK: [1.05, 0.95, 0.82, 0.66],
  amb: ['#FFF4E6', '#FCEAEC', '#ECE0F6', '#CFD0F4'],
  ambK: [1, 0.97, 0.93, 0.9],
  near: [170, 160, 140, 120],
  far: [1600, 1480, 1320, 1120],
}

const SEED = 7

export function buildLand(course: Course, scene: Scene, bag: Bag, lights: Lights): Land {
  const t0 = performance.now()
  const root = new Group()
  const fog = new Fog('#F2DCC4', 170, 1350)
  scene.fog = fog
  const bg = new Color('#F2DCC4')
  scene.background = bg

  // ---- The ground ----
  const ground = new Ground(course, SEED)
  const groundMeshes = ground.meshes(bag)
  root.add(groundMeshes)

  // ---- The wall and its towers ----
  const line = new WallLine(course, ground)
  const sectors = new Sectors(line)
  const glow = new GlowBuild()
  const halos = new Halos()
  const specs: TowerSpec[] = course.towers.map((t) => ({ i: t.i, sIn: t.sIn, sOut: t.sOut, y: t.y, hall: true, summit: t.i === TOWER_N, wave: (TOWER_N - t.i) * 0.045 }))
  // (Scenery towers on the wall past the course's ends: solid, never run through.)
  for (const [s, wave] of [[course.s0 - 130, 0.44], [course.s1 + 145, 0.02]]) specs.push({ i: -1, sIn: s, sOut: s + 10, y: line.y(s + 5), hall: false, summit: false, wave })
  const towers: TowerOut[] = specs.map((s) => buildTower(line, sectors, glow, halos, s))
  buildWallParts(line, sectors, towers.slice(0, course.towers.length).map((t) => t.gap))
  const brick = brickMaterial(bag)
  const secs = sectors.meshes(brick, bag)
  for (const s of secs) {
    root.add(s.near)
    if (s.lod) root.add(s.lod)
  }

  // ---- Far away ----
  const far = buildFar(ground, bag)
  root.add(far.root)
  root.add(buildFarWalls(ground, line, far.crest, glow, halos, towers[0].at, bag))
  const forest = new Forest(ground, line, bag)
  root.add(forest.root)
  root.add(buildValleyMist(ground, far.box, bag))

  // ---- What glows ----
  const glowMat = glowMaterial(bag)
  const glowMesh = new Mesh(bag.add(glow.geometry()), glowMat)
  root.add(glowMesh)
  const haloMat = haloMaterial(bag)
  const haloMesh = new Mesh(halos.geometry(bag), haloMat)
  haloMesh.renderOrder = 4
  root.add(haloMesh)

  // ---- The sky, the sun and the moon ----
  const sky = buildSky(bag)
  root.add(sky.mesh)
  const sm = buildSunMoon(bag)
  root.add(sm.sun, sm.sunGlow, sm.moon, sm.moonGlow)
  // The sun low ahead and a little left of the way he runs; the full moon behind, over the wall he came along (seen when
  // looking back from the summit).
  const fwd = new Vector3(ground.fx, 0, ground.fz)
  const right = new Vector3(-ground.fz, 0, ground.fx)
  const sunDir = fwd.clone().addScaledVector(right, -0.75).normalize()
  const moonDir = fwd.clone().negate().addScaledVector(right, 0.3).normalize()

  const lit = new Array(12).fill(0)
  let all = 0
  const buildMs = performance.now() - t0
  const col = { top: new Color(), horizon: new Color(), fog: new Color(), sun: new Color(), amb: new Color(), a: new Color(), b: new Color() }
  const dir = new Vector3()
  const cam = new Vector3()
  const look = new Vector3()
  const ambLight = new Color()
  const sunLight = new Color()

  /** A keyframed color or number at `dusk`. */
  const key = (k: number) => {
    const at = EVENING.at
    let i = 0
    while (i < at.length - 2 && k > at[i + 1]) i++
    const t = Math.min(1, Math.max(0, (k - at[i]) / (at[i + 1] - at[i])))
    return { i, t: t * t * (3 - 2 * t) }
  }
  const lerpC = (out: Color, list: string[], k: { i: number; t: number }) => out.set(list[k.i]).lerp(col.a.set(list[k.i + 1]), k.t)
  const lerpN = (list: number[], k: { i: number; t: number }) => list[k.i] + (list[k.i + 1] - list[k.i]) * k.t
  const place = (o: Object3D, d: Vector3, elev: number, dist: number) => {
    const e = (elev * Math.PI) / 180
    o.position.copy(cam).addScaledVector(dir.copy(d).multiplyScalar(Math.cos(e)).setY(Math.sin(e)), dist)
  }

  return {
    root,
    groundAt: (x, z) => ground.at(x, z),
    setTowerLight(i, k) {
      if (i < 0 || i >= lit.length) return
      lit[i] = k
      glowMat.uniforms.uLit.value[i] = k
      haloMat.uniforms.uLit.value[i] = k
    },
    beaconAt(i, out) {
      return out.copy(towers[Math.max(0, Math.min(TOWER_N, i))].beacon)
    },
    roofAt(i, out) {
      return out.copy(towers[Math.max(0, Math.min(TOWER_N, i))].roof)
    },
    lightAll(k) {
      all = k
      glowMat.uniforms.uAll.value = k
      haloMat.uniforms.uAll.value = k
    },
    update(_dt, t, camera, dusk) {
      cam.copy(camera.position)
      sky.mesh.position.copy(cam)
      const k = key(Math.min(1, Math.max(0, dusk)))
      lerpC(col.top, EVENING.top, k)
      lerpC(col.horizon, EVENING.horizon, k)
      lerpC(col.fog, EVENING.fog, k)
      sky.set(col.top, col.horizon)
      fog.color.copy(col.fog)
      bg.copy(col.fog)
      fog.near = lerpN(EVENING.near, k)
      fog.far = lerpN(EVENING.far, k)
      // The light: warm and low, then rosy, then the blue of the evening (never too dim to see him by).
      lights.sun.color.copy(lerpC(col.sun, EVENING.sun, k))
      lights.sun.intensity *= lerpN(EVENING.sunK, k)
      lights.ambient.color.copy(lerpC(col.amb, EVENING.amb, k))
      lights.ambient.intensity *= lerpN(EVENING.ambK, k)
      // The sun going down ahead; the moon coming up behind.
      const sunUp = 2.6 - 7 * Math.min(1, dusk / 0.45)
      place(sm.sun, sunDir, sunUp, 2250)
      place(sm.sunGlow, sunDir, sunUp, 2240)
      sm.sun.scale.setScalar(95)
      sm.sunGlow.scale.setScalar(700)
      sm.sun.visible = sm.sunGlow.visible = sunUp > -4
      sm.sun.material.color.set('#FFF4D6').lerp(col.a.set('#FF9A6A'), Math.min(1, dusk / 0.5))
      sm.sunGlow.material.opacity = 0.75 * (1 - Math.min(1, dusk / 0.6))
      const moonUp = -5 + 19 * Math.min(1, Math.max(0, (dusk - 0.86) / 0.14))
      place(sm.moon, moonDir, moonUp, 2250)
      place(sm.moonGlow, moonDir, moonUp, 2240)
      sm.moon.scale.setScalar(150)
      sm.moonGlow.scale.setScalar(620)
      sm.moon.visible = sm.moonGlow.visible = dusk > 0.84
      sm.moonGlow.material.opacity = 0.6 * Math.min(1, Math.max(0, (dusk - 0.85) / 0.15))
      // The glows: a lit window or beacon shows more as the evening comes on.
      haloMat.uniforms.uTime.value = t
      haloMat.uniforms.uGain.value = 0.55 + 0.5 * dusk
      // Out of reach: wall sectors past the haze, the forest by distance (full trees, simple crowns, far canopy).
      const reach = fog.far + 150
      // (The hand-off is measured flat, like its shader, so a camera high over the wall still draws both while any of
      // the sector is in the band.)
      for (const s of secs) {
        const flat = Math.hypot(s.center.x - cam.x, s.center.z - cam.z)
        s.near.visible = s.lod ? flat - s.radius < WALL_NEAR + WALL_BAND : s.center.distanceTo(cam) - s.radius < reach
        if (s.lod) s.lod.visible = flat + s.radius > WALL_NEAR && s.center.distanceTo(cam) - s.radius < reach
      }
      for (const c of groundMeshes.children) {
        const m = c as Mesh
        const sph = m.geometry.boundingSphere!
        m.visible = sph.center.distanceTo(cam) - sph.radius < reach + 400
      }
      camera.getWorldDirection(look)
      ambLight.copy(lights.ambient.color).multiplyScalar(lights.ambient.intensity / Math.PI)
      sunLight.copy(lights.sun.color).multiplyScalar(lights.sun.intensity / Math.PI)
      forest.update(cam, look, ambLight, sunLight, fog.far + 60)
    },
    counts: () => ({
      towers: course.towers.length,
      lit: lit.filter((k) => k > 0.5).length,
      all: +all.toFixed(2),
      sectors: secs.length,
      sectorsNear: secs.filter((s) => s.near.visible).length,
      sectorsFar: secs.filter((s) => s.lod?.visible).length,
      trees: forest.counts.trees,
      crowns: forest.counts.crowns,
      treesShown: forest.counts.shown,
      treesWanted: forest.counts.wanted,
      glowTris: glow.count,
      halos: halos.count,
      buildMs: Math.round(buildMs),
    }),
  }
}

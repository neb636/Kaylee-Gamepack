import { FILM } from '../../../../engine3d/collisions'
// The Great Wall's land, built once along the course (course.ts): the wall riding the crest of a forested knife-edge
// ridge like Jinshanling's (ridge.ts), its walkway, parapets and steps (wallGeo.ts), the watchtowers he runs through
// (towers.ts), the forest packed down the slopes, more wall on the far ridges, rings of hazy blue mountains, mist in the
// valleys (scenery.ts), and the sky's evening: golden hour as he sets off, dusk by the summit, blue hour with the full
// moon for the ending (`dusk` 0..1). The bricks' mortar, wear and weather are drawn in their shader (brick.ts). The land
// is lit by one low sun and hazed by the air (air.ts), under its own sky (sky.ts).
//
// Culled by piece: the wall in ~100 m sectors (in full near the camera, simply far off, dissolving from one to the
// other across a band: fade.ts), the forest in tiles (full trees near the camera, simple crowns further,
// a sparse far canopy everywhere), the ground in chunks.
import { Color, Fog, Group, Mesh, Vector3, type Camera, type Object3D, type Scene } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import type { makeLights } from '../../../../engine3d/toon'
import { AIR, setSunSky } from './air'
import { brickMaterial, glowMaterial, haloMaterial, Halos } from './brick'
import { GlowBuild } from './build'
import { HALF, TOWER_N, type Course } from './course'
import { Ground } from './ridge'
import { buildFar, buildFarWalls, buildSunMoon, buildValleyMist, Forest } from './scenery'
import { buildTower, type TowerOut, type TowerSpec } from './towers'
import { WALL_BAND, WALL_NEAR } from './fade'
import { buildWallSky } from './sky'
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

/** The evening, as keyframes of `dusk`. For Hou Hou and the things on the walkway (the scene's own lights): the sun's
 *  and the ambient light's colors and strengths (never below a floor: they stay bright). For the land (air.ts): the
 *  light's height (degrees; past sunset the afterglow, then the moon), its color on a face square to it, the sky's light
 *  from above, the warm bounce from below, the lavender in the shade (multipliers), and how dark the parapets' shadows
 *  are. For the air and the sky (as they show on screen): the haze toward the sun and away from it, the sun's glow
 *  (added), the sky overhead, the clouds' lit side and shade, how much cloud and how many stars, how thick the valley
 *  mist is, and how far the haze reaches. */
const EVENING = {
  at: [0, 0.45, 0.8, 1],
  sun: ['#FFEAC8', '#FFD2B0', '#F6BCC0', '#B4BEF2'],
  sunK: [1.05, 0.95, 0.82, 0.66],
  amb: ['#FFF4E6', '#FCEAEC', '#ECE0F6', '#CFD0F4'],
  ambK: [1, 0.97, 0.93, 0.9],
  lightUp: [24, 12, 9, 30],
  light: [[1.05, 0.64, 0.3], [0.92, 0.48, 0.38], [0.4, 0.28, 0.46], [0.3, 0.36, 0.62]],
  skyLight: [[0.44, 0.48, 0.6], [0.46, 0.45, 0.66], [0.5, 0.5, 0.78], [0.4, 0.44, 0.78]],
  ground: [[0.48, 0.38, 0.28], [0.46, 0.36, 0.34], [0.42, 0.36, 0.48], [0.32, 0.32, 0.48]],
  shade: [[0.1, 0.09, 0.26], [0.12, 0.08, 0.26], [0.12, 0.1, 0.26], [0.1, 0.1, 0.24]],
  shadow: [0.72, 0.55, 0, 0],
  rays: [1, 0.8, 0.2, 0],
  hazeSun: ['#FFD9A4', '#FFBFA4', '#EAAACB', '#848BCB'],
  hazeAway: ['#B7C6DE', '#BAB2D6', '#A29FD2', '#7680BE'],
  glow: [[0.45, 0.3, 0.1], [0.42, 0.2, 0.12], [0.22, 0.08, 0.16], [0.08, 0.1, 0.2]],
  top: ['#7FAEE4', '#7F96D8', '#5D69B8', '#33448C'],
  cloudLit: ['#FFE6B8', '#FFC0A6', '#E8A2C0', '#8C92CE'],
  cloudShade: ['#CDB1CC', '#B396C4', '#8780BE', '#55609E'],
  clouds: [1, 1, 0.85, 0.45],
  stars: [0, 0, 0.2, 1],
  mist: [0.5, 0.5, 0.5, 0.55],
  near: [170, 170, 190, 220],
  far: [1600, 1550, 1750, 2300],
}

const SEED = 7
/** How high over the valley floors the mist reaches (m). */
const MIST_UP = 40
/** How far left of straight ahead the sun is (tan of the angle). */
const SUN_LEFT = 0.38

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

  // The walkway follows the actual ridge height, well above the trees on the slopes.
  const path = course.points
  for (let i = 1; i < path.length; i++) bag.collisions.corridor('wall', path[i - 1], path[i], HALF, 2, FILM)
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
  const sky = buildWallSky(bag)
  root.add(sky.mesh)
  const sm = buildSunMoon(bag)
  root.add(sm.sun, sm.sunGlow, sm.moon, sm.moonGlow)
  // The sun low ahead and a little left of the way he runs (he runs into the golden light, the towers ahead against the
  // glow); the full moon behind, over the wall he came along (seen when looking back from the summit).
  const fwd = new Vector3(ground.fx, 0, ground.fz)
  const right = new Vector3(-ground.fz, 0, ground.fx)
  const sunDir = fwd.clone().addScaledVector(right, -SUN_LEFT).normalize()
  const moonDir = fwd.clone().negate().addScaledVector(right, 0.3).normalize()
  // (The valley mist lies from the valley floors up to well under the wall.)
  AIR.uMist.value.set(ground.y0, ground.y0 + MIST_UP, 0)

  const lit = new Array(12).fill(0)
  let all = 0
  const buildMs = performance.now() - t0
  const col = { top: new Color(), sun: new Color(), amb: new Color(), a: new Color(), b: new Color() }
  const dir = new Vector3()
  const lightDir = new Vector3()
  const moonUpDir = new Vector3()
  const cam = new Vector3()
  const look = new Vector3()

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
  /** A keyframed multiplier (linear, for the light). */
  const lerpV = (out: Color, list: number[][], k: { i: number; t: number }) => {
    const a = list[k.i]
    const b = list[k.i + 1]
    return out.setRGB(a[0] + (b[0] - a[0]) * k.t, a[1] + (b[1] - a[1]) * k.t, a[2] + (b[2] - a[2]) * k.t)
  }
  /** A keyframed color as it shows on screen (sRGB numbers, for the haze and the sky). */
  const lerpS = (out: Color, list: string[], k: { i: number; t: number }) => lerpC(out, list, k).convertLinearToSRGB()
  /** A direction `elev` degrees up toward `d` (flat). */
  const upToward = (out: Vector3, d: Vector3, elev: number) => {
    const e = (elev * Math.PI) / 180
    return out.copy(d).multiplyScalar(Math.cos(e)).setY(Math.sin(e)).normalize()
  }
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
      // The air and the sky.
      lerpS(AIR.uHazeSun.value, EVENING.hazeSun, k)
      lerpS(AIR.uHazeAway.value, EVENING.hazeAway, k)
      lerpV(AIR.uGlow.value, EVENING.glow, k)
      lerpS(sky.u.uTop.value, EVENING.top, k)
      lerpS(sky.u.uCloudLit.value, EVENING.cloudLit, k)
      lerpS(sky.u.uCloudShade.value, EVENING.cloudShade, k)
      sky.u.uCloudK.value = lerpN(EVENING.clouds, k)
      sky.u.uStars.value = lerpN(EVENING.stars, k)
      sky.u.uTime.value = t
      AIR.uMist.value.z = lerpN(EVENING.mist, k)
      // (Three's own fog, for Hou Hou and the things on the walkway: between the two hazes.)
      fog.color.copy(AIR.uHazeSun.value).lerp(AIR.uHazeAway.value, 0.6).convertSRGBToLinear()
      bg.copy(fog.color)
      fog.near = lerpN(EVENING.near, k)
      fog.far = lerpN(EVENING.far, k)
      // The light on Hou Hou and the things on the walkway: warm and low, then rosy, then the blue of the evening (never
      // too dim to see him by).
      lights.sun.color.copy(lerpC(col.sun, EVENING.sun, k))
      lights.sun.intensity *= lerpN(EVENING.sunK, k)
      lights.ambient.color.copy(lerpC(col.amb, EVENING.amb, k))
      lights.ambient.intensity *= lerpN(EVENING.ambK, k)
      // The sun going down ahead; the moon coming up behind.
      const sunUp = 5 - 10 * Math.min(1, dusk / 0.45)
      place(sm.sun, sunDir, sunUp, 2250)
      place(sm.sunGlow, sunDir, sunUp, 2240)
      sm.sun.scale.setScalar(95)
      sm.sunGlow.scale.setScalar(900)
      sm.sun.visible = sm.sunGlow.visible = sunUp > -4
      sm.sun.material.color.set('#FFF4D6').lerp(col.a.set('#FF9A6A'), Math.min(1, dusk / 0.5))
      sm.sunGlow.material.opacity = 0.8 * (1 - Math.min(1, dusk / 0.6))
      const moonUp = -5 + 19 * Math.min(1, Math.max(0, (dusk - 0.86) / 0.14))
      place(sm.moon, moonDir, moonUp, 2250)
      place(sm.moonGlow, moonDir, moonUp, 2240)
      sm.moon.scale.setScalar(150)
      sm.moonGlow.scale.setScalar(620)
      sm.moon.visible = sm.moonGlow.visible = dusk > 0.84
      sm.moonGlow.material.opacity = 0.6 * Math.min(1, Math.max(0, (dusk - 0.85) / 0.15))
      // The land's light: from the sun (then its afterglow), turning to the moon's for the night; and the glow in the
      // sky with it.
      const toMoon = Math.min(1, Math.max(0, (dusk - 0.82) / 0.16))
      upToward(lightDir, sunDir, lerpN(EVENING.lightUp, k))
      upToward(moonUpDir, moonDir, lerpN(EVENING.lightUp, k))
      AIR.uSunDir.value.copy(lightDir).lerp(moonUpDir, toMoon).normalize()
      upToward(lightDir, sunDir, Math.max(sunUp, 0))
      upToward(moonUpDir, moonDir, Math.max(moonUp, 4))
      setSunSky(lightDir.lerp(moonUpDir, toMoon).normalize())
      lerpV(AIR.uSunCol.value, EVENING.light, k)
      lerpV(AIR.uSkyAmb.value, EVENING.skyLight, k)
      lerpV(AIR.uGroundAmb.value, EVENING.ground, k)
      lerpV(AIR.uShade.value, EVENING.shade, k)
      AIR.uShadowK.value = lerpN(EVENING.shadow, k)
      AIR.uRays.value = lerpN(EVENING.rays, k)
      // The glows: a lit window or beacon shows more as the evening comes on.
      haloMat.uniforms.uTime.value = t
      haloMat.uniforms.uGain.value = 0.55 + 0.5 * dusk
      // Out of reach: wall sectors past the haze, the forest by distance (full trees, simple crowns, far canopy).
      const reach = fog.far + 150
      // (The hand-off is measured flat, like its shader, so a camera high over the wall still draws both while any of
      // the sector is in the band.)
      for (const s of secs) {
        const flat = Math.hypot(s.center.x - cam.x, s.center.z - cam.z)
        s.near.visible = !s.lod || flat - s.radius < WALL_NEAR + WALL_BAND
        if (s.lod) s.lod.visible = flat + s.radius > WALL_NEAR && s.center.distanceTo(cam) - s.radius < reach
      }
      for (const c of groundMeshes.children) {
        const m = c as Mesh
        const sph = m.geometry.boundingSphere!
        m.visible = sph.center.distanceTo(cam) - sph.radius < reach + 400
      }
      camera.getWorldDirection(look)
      forest.update(cam, look, fog.far + 60)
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

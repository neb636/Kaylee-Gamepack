// The bay's sky: a gradient dome, toon clouds heaped along the horizon, and the colors of the whole bay
// (the haze, the water, the sunlight) with one dial for the sunset: 0 = a sunny day, 1 = the pink-gold ride home.
import { BackSide, Color, Group, Mesh, MeshBasicMaterial, ShaderMaterial, SphereGeometry, type BufferGeometry, type Fog } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { merge, P, tint } from '../../../../../engine3d/geo'
import type { Water } from '../../../../../engine3d/water'

const vertexShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const fragmentShader = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  varying vec3 vDir;
  void main() {
    float h = clamp(vDir.y, 0.0, 1.0);
    vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.14, h));
    col = mix(col, uTop, smoothstep(0.14, 0.55, h));
    float sunward = max(0.0, dot(normalize(vDir), normalize(vec3(0.68, 0.43, -0.56))));
    col = mix(col, uHorizon, pow(sunward, 14.0) * 0.55);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

/** Day and sunset colors (the sunset is pink and gold, the rock towers glow). */
const DAY = { top: '#2984DC', mid: '#61BEF5', horizon: '#C3EEFE', haze: '#ACDFED', deep: '#5FC7B4', shallow: '#78D4C1', sun: '#FFF6E5', ambient: '#EEFAFF', cloud: '#FFFEF6' }
const DUSK = { top: '#A98FE8', mid: '#FF9DC0', horizon: '#FFC98F', haze: '#FFC6B4', deep: '#B08CC2', shallow: '#D6A6CC', sun: '#FFC08A', ambient: '#FFD3DF', cloud: '#FFD2DE' }

export class Sky {
  readonly root = new Group()
  private mat: ShaderMaterial
  private clouds: Group
  private cloudMat: MeshBasicMaterial
  private k = -1
  private c = new Color()

  constructor(
    bag: Bag,
    private fog: Fog,
    private water: Water,
    private lights: { sun: { color: Color }; ambient: { color: Color } },
  ) {
    this.mat = bag.add(
      new ShaderMaterial({
        uniforms: { uTop: { value: new Color() }, uMid: { value: new Color() }, uHorizon: { value: new Color() } },
        vertexShader,
        fragmentShader,
        side: BackSide,
        depthWrite: false,
        fog: false,
      }),
    )
    const dome = new Mesh(bag.add(new SphereGeometry(660, 24, 12)), this.mat)
    dome.renderOrder = -1
    dome.frustumCulled = false
    this.root.add(dome)
    // Cumulus heaped along the horizon behind the far islands, white on top and melting into the haze below, and a few
    // thin streaks up high. (No fog: they'd vanish in it.)
    this.cloudMat = bag.add(new MeshBasicMaterial({ color: '#ffffff', vertexColors: true, fog: false }))
    const puffs: BufferGeometry[] = []
    const white = new Color('#FFFFFF')
    const low = new Color('#C6EAF8')
    const c = new Color()
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + (i % 3) * 0.24
      const own = Math.abs(Math.sin(i * 7.3 + 1))
      for (let k = -6; k <= 6; k++) {
        const u = k / 6.6
        const s = (14 + own * 6) * (1 - 0.6 * u * u) * (0.9 + 0.2 * Math.sin(k * 2.7 + i))
        const b = a + k * 0.022
        for (const lift of [0, 0.75 + 0.45 * Math.sin(k * 1.7 + i * 2)]) puffs.push(tint(P.sphere(s, '#FFFFFF', { at: [Math.sin(b) * 590, 12 + s * lift * (1 - u * u), Math.cos(b) * 590], scale: [1.2, 0.8, 1.2] }, 12), (_x, y) => c.copy(low).lerp(white, Math.min(1, Math.max(0, (y - 8) / 34)))))
      }
    }
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + 0.5
      for (let k = 0; k < 3; k++) puffs.push(P.sphere(1, '#E6F5FD', { at: [Math.sin(a + k * 0.06) * 520, 190 + (i % 3) * 26 + k * 5, Math.cos(a + k * 0.06) * 520], rot: [0, a + Math.PI / 2, 0.04], scale: [7, 1.6, 34 - k * 7] }, 10))
    }
    this.clouds = new Group()
    this.clouds.add(new Mesh(bag.add(merge(puffs)), this.cloudMat))
    this.clouds.userData.castShadow = false
    this.root.add(this.clouds)
    this.set(0)
  }

  /** 0 = day, 1 = sunset. */
  set(k: number) {
    if (Math.abs(k - this.k) < 0.002) return
    this.k = k
    const mix = (a: string, b: string) => this.c.set(a).lerp(new Color(b), k)
    const u = this.mat.uniforms
    ;(u.uTop.value as Color).copy(mix(DAY.top, DUSK.top))
    ;(u.uMid.value as Color).copy(mix(DAY.mid, DUSK.mid))
    ;(u.uHorizon.value as Color).copy(mix(DAY.horizon, DUSK.horizon))
    const haze = mix(DAY.haze, DUSK.haze).clone()
    this.fog.color.copy(haze)
    this.water.setColors(mix(DAY.deep, DUSK.deep).clone(), mix(DAY.shallow, DUSK.shallow).clone(), haze)
    this.lights.sun.color.copy(mix(DAY.sun, DUSK.sun))
    this.lights.ambient.color.copy(mix(DAY.ambient, DUSK.ambient))
    this.cloudMat.color.copy(mix(DAY.cloud, DUSK.cloud))
  }

  /** The dome and the clouds stay round the camera (only the clouds drift). */
  update(dt: number, x: number, z: number) {
    this.root.position.set(x, 0, z)
    this.clouds.rotation.y += dt * 0.004
  }
}

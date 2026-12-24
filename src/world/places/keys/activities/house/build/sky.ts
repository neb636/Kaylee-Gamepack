// The Keys' sky through her day: a gradient dome with the sun (a crescent moon at night), stars, and puffy clouds, and
// the colors of the light and the water that go with it. The day moves on as she plays; sleep brings the night.
import { BackSide, BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, Points, PointsMaterial, ShaderMaterial, SphereGeometry, Vector3 } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { merge, P } from '../../../../../engine3d/geo'
import type { Lagoon } from '../../../../../engine3d/lagoon'
import { rng } from '../../../../../engine3d/noise'
import { clamp } from '../../../../../../sdk/math'

export const TIMES = ['morning', 'noon', 'golden', 'night'] as const
export type Time = (typeof TIMES)[number]

interface Key {
  top: string
  mid: string
  low: string
  sun: [number, number, number]
  glow: string
  /** The light on everything: the soft part, the sun's part, and how strong each is. */
  soft: string
  softK: number
  light: string
  lightK: number
  water: [string, string, string, string, string]
  cloud: string
  night: number
}
const KEYS: Record<Time, Key> = {
  morning: { top: '#5FB4EE', mid: '#A9DDF8', low: '#FFE3DA', sun: [0.7, 0.24, -0.7], glow: '#FFF1D4', soft: '#FFF3F0', softK: 1, light: '#FFEFDC', lightK: 0.98, water: ['#B4F7EA', '#66E6DA', '#2FD0D8', '#22AEDA', '#2C8CD0'], cloud: '#FFFFFF', night: 0 },
  noon: { top: '#3A9BE8', mid: '#7CCEFA', low: '#E2F5FD', sun: [-0.3, 0.42, -0.9], glow: '#FFFBEA', soft: '#FFF9F4', softK: 1, light: '#FFF8EE', lightK: 1, water: ['#AFF8EC', '#58E6DB', '#22CEDB', '#16ACDD', '#2088D4'], cloud: '#FFFFFF', night: 0 },
  golden: { top: '#8C8FDC', mid: '#F7AFB4', low: '#FFD59A', sun: [-0.5, 0.13, -0.86], glow: '#FFDB96', soft: '#FFE2DA', softK: 0.94, light: '#FFCB9C', lightK: 0.95, water: ['#C2F0DC', '#7ADCCB', '#4CC0C9', '#4A9CC6', '#5A7EBA'], cloud: '#FFD6D2', night: 0.35 },
  night: { top: '#20204F', mid: '#3F3A80', low: '#8068B0', sun: [0.32, 0.36, -0.86], glow: '#DDE0FF', soft: '#BEB8F4', softK: 0.96, light: '#D3DAFF', lightK: 0.56, water: ['#6C9CC0', '#4F80AA', '#3A6796', '#2D5184', '#263F72'], cloud: '#6A64A4', night: 1 },
}

const a = new Color()
const mix = (x: string, y: string, k: number, out: Color) => out.set(x).lerp(a.set(y), k)

export class Sky {
  readonly root = new Group()
  /** 0 by day .. 1 at night: the lamps and the string lights glow by it. */
  dark = 0
  private mat: ShaderMaterial
  private stars: PointsMaterial
  private clouds: Group
  private cloudMat: { color: Color }
  private light = { soft: new Color(), softK: 1, sun: new Color(), sunK: 1 }
  private last = -1
  private bands = Array.from({ length: 5 }, () => new Color())
  private low = new Color()

  constructor(bag: Bag, private sea: Lagoon) {
    const u = (c: string) => ({ value: new Color(c) })
    const k = KEYS.morning
    this.mat = bag.add(
      new ShaderMaterial({
        uniforms: { uTop: u(k.top), uMid: u(k.mid), uLow: u(k.low), uGlow: u(k.glow), uSun: { value: new Vector3() }, uNight: { value: 0 } },
        vertexShader: 'varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: /* glsl */ `
          uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uLow; uniform vec3 uGlow; uniform vec3 uSun; uniform float uNight;
          varying vec3 vDir;
          void main() {
            vec3 d = normalize(vDir);
            float h = max(d.y, 0.0);
            vec3 c = mix(uLow, uMid, smoothstep(0.0, 0.14, h));
            c = mix(c, uTop, smoothstep(0.12, 0.6, h));
            float s = max(0.0, dot(d, uSun));
            c = mix(c, uGlow, smoothstep(0.8, 1.0, s) * (0.6 - uNight * 0.35));
            // The sun's disc; at night the moon, with a bite out of it.
            vec3 side = normalize(cross(uSun, vec3(0.0, 1.0, 0.0)));
            float disc = smoothstep(0.9969, 0.9973, s);
            float bite = smoothstep(0.9969, 0.9973, dot(d, normalize(uSun + side * 0.045 + vec3(0.0, 0.03, 0.0))));
            c = mix(c, mix(vec3(1.0, 0.99, 0.93), vec3(1.0, 0.96, 0.82), uNight), disc * (1.0 - bite * step(0.8, uNight)));
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`,
        side: BackSide,
        depthWrite: false,
        fog: false,
      }),
    )
    const dome = new Mesh(bag.add(new SphereGeometry(225, 32, 16)), this.mat)
    dome.renderOrder = -2
    dome.frustumCulled = false
    const R = rng(77)
    const at: number[] = []
    for (let i = 0; i < 320; i++) {
      const y = R() * Math.PI * 2, e = 0.05 + R() * 1.2
      at.push(Math.cos(e) * Math.sin(y) * 212, Math.sin(e) * 212, Math.cos(e) * Math.cos(y) * 212)
    }
    const g = bag.add(new BufferGeometry())
    g.setAttribute('position', new Float32BufferAttribute(at, 3))
    this.stars = bag.add(new PointsMaterial({ color: '#FFF8E0', size: 2.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false }))
    const stars = new Points(g, this.stars)
    stars.renderOrder = -2
    stars.frustumCulled = false
    // Big flat-bottomed puffs along the horizon, few and fat.
    this.clouds = new Group()
    const puffs = [[-150, 34, -330, 1.3], [60, 46, -380, 1.7], [230, 30, -300, 1.1], [-330, 40, -230, 1.4], [380, 44, -160, 1.4], [-40, 60, 420, 1.5], [220, 40, 380, 1.3], [-260, 44, 330, 1.4]]
    const parts = puffs.flatMap(([x, y, z, s]) => {
      const turn = Math.atan2(-x, -z)
      return [[-20, 0, 13], [0, 6, 19], [21, 1, 14], [37, -2, 8], [-35, -2, 8]].map(([dx, dy, r]) => P.sphere(r * s, '#FFFFFF', { at: [x + Math.cos(turn) * dx * s, y + dy * s, z - Math.sin(turn) * dx * s], scale: [1, 0.62, 0.7] }, 14))
    })
    // Drawn flat, not lit: white on top, a breath of lilac underneath (lit from below they went grey).
    const geo = bag.add(merge(parts))
    const [n, c] = [geo.attributes.normal, geo.attributes.color]
    for (let i = 0; i < c.count; i++) {
      const k = n.getY(i) > -0.12 ? 1 : 0.93
      c.setXYZ(i, k, k * (k < 1 ? 0.99 : 1), 1)
    }
    const mat = bag.add(new MeshBasicMaterial({ vertexColors: true, fog: false }))
    this.cloudMat = mat
    this.clouds.add(new Mesh(geo, mat))
    // (The camera sees 300 m.)
    this.clouds.scale.setScalar(0.45)
    this.root.add(dome, stars, this.clouds)
  }

  /** `day`: 0 morning, 1 noon, 2 golden, 3 night, and everything in between. */
  set(day: number) {
    const d = clamp(day, 0, 3)
    if (Math.abs(d - this.last) < 0.002) return
    this.last = d
    const i = Math.min(2, Math.floor(d))
    const [x, y, k] = [KEYS[TIMES[i]], KEYS[TIMES[i + 1]], d - i]
    const u = this.mat.uniforms
    mix(x.top, y.top, k, u.uTop.value)
    mix(x.mid, y.mid, k, u.uMid.value)
    mix(x.low, y.low, k, u.uLow.value)
    mix(x.glow, y.glow, k, u.uGlow.value)
    ;(u.uSun.value as Vector3).set(x.sun[0] + (y.sun[0] - x.sun[0]) * k, x.sun[1] + (y.sun[1] - x.sun[1]) * k, x.sun[2] + (y.sun[2] - x.sun[2]) * k).normalize()
    this.dark = x.night + (y.night - x.night) * k
    u.uNight.value = this.dark
    this.stars.opacity = clamp((this.dark - 0.5) * 2)
    mix(x.cloud, y.cloud, k, this.cloudMat.color)
    this.bands.forEach((c, n) => mix(x.water[n], y.water[n], k, c))
    this.sea.setBands(this.bands, this.dark > 0.8 ? '#D6E2FF' : '#FFFFFF', 1 - this.dark)
    this.sea.setHaze(mix(x.low, y.low, k, this.low))
    mix(x.soft, y.soft, k, this.light.soft)
    mix(x.light, y.light, k, this.light.sun)
    this.light.softK = x.softK + (y.softK - x.softK) * k
    this.light.sunK = x.lightK + (y.lightK - x.lightK) * k
  }

  /** After the lights' own follow(): this time of day's color and strength. */
  update(dt: number, x: number, z: number, lights: { ambient: { color: Color; intensity: number }; sun: { color: Color; intensity: number } }) {
    this.root.position.set(x, 0, z)
    this.clouds.rotation.y += dt * 0.002
    lights.ambient.color.copy(this.light.soft)
    lights.ambient.intensity *= this.light.softK
    lights.sun.color.copy(this.light.sun)
    lights.sun.intensity *= this.light.sunK
  }
}

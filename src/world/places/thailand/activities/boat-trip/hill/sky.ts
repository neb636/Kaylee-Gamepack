// The sky she paints (`hill`): a dome round the camera that reads her painting (paint.ts) and mixes its juices in the
// shader with the same hand-picked triangle. It starts as a sunny day; a storm rolls over from the left and leaves it
// grey (`storm`, `rain`), her blank paper. The mist opens into sunset as Pui gets her color back. What she has painted colors
// everything else too: the haze, the sea, the sun's light and the shade, through the same dials as the bay's sky.
import { BackSide, CircleGeometry, Color, DataTexture, Fog, Group, LinearFilter, Mesh, MeshBasicMaterial, RGBAFormat, ShaderMaterial, SphereGeometry, SRGBColorSpace, Vector3 } from 'three'
import { clamp, damp, DEG } from '../../../../../../sdk/math'
import type { Bag } from '../../../../../engine3d/dispose'
import { radialAlpha, softTexture } from '../../../../../engine3d/softTexture'
import type { Bay, BayTint } from '../ride/view'
import { HILL } from './feel'
import { SUN, SUNNY } from './layout'
import { GRID, mixOf, SPAN, TINT, VIVID, type Painting, type Spot } from './paint'

const GREY = { top: '#A9AEC2', low: '#CDCFDA', milk: '#A3B3BE', teal: '#8FA2B0', blue: '#7F93A3', haze: '#C6C9D5', sun: '#E4E4F2', ambient: '#E2E4F2' }
/** The sea under her painting: dusk blue, with her colors lying on it. */
const DUSK = { milk: '#9CC0E4', teal: '#77A6D8', blue: '#5F88C6' }
const SUN_PATH = new Color('#FFC27A')
const NIGHT = { top: '#1B1B4E', low: '#4A3A86', sea: '#2C3573', sun: '#8E93E8', ambient: '#8E86D8' }
/** (The shader mixes in sRGB, like paint.ts, then goes linear.) */
const srgb = (c: readonly number[]) => new Vector3(c[0] / 255, c[1] / 255, c[2] / 255)
const lin = (c: readonly number[]) => new Color().setRGB(c[0] / 255, c[1] / 255, c[2] / 255, SRGBColorSpace)

const vertexShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const fragmentShader = /* glsl */ `
  uniform sampler2D tPaint;
  uniform vec3 uM, uD, uP, uMD, uMP, uDP, uAll, uTop, uLow, uDayTop, uDayLow, uNightTop, uNightLow, uSunDir;
  uniform vec4 uSpan;
  uniform vec2 uVivid;
  uniform float uTime, uWobble, uNight, uSun, uDusk, uStorm, uRain;
  varying vec3 vDir;
  void main() {
    vec3 dir = normalize(vDir);
    float az = degrees(atan(dir.x, -dir.z));
    float el = degrees(asin(clamp(dir.y, -1.0, 1.0)));
    // The paint drifts a little, like color in water.
    az += uWobble * (sin(el * 0.35 + uTime * 0.31) + 0.6 * sin(el * 0.83 - uTime * 0.23));
    float up = el + uWobble * 0.7 * (sin(az * 0.27 + uTime * 0.27) + 0.6 * sin(az * 0.71 - uTime * 0.19));
    vec2 uv = vec2((az + uSpan.x) / (2.0 * uSpan.x), (up - uSpan.y) / (uSpan.z - uSpan.y));
    vec4 t = texture2D(tPaint, clamp(uv, 0.004, 0.996));
    float cover = clamp(t.r + t.g + t.b, 0.0, 1.0);
    vec3 w = cover > 0.002 ? t.rgb / (t.r + t.g + t.b) : vec3(1.0, 0.0, 0.0);
    // (The same sum as paint.ts mixOf.)
    vec3 e = vec3(w.r * w.g, w.r * w.b, w.g * w.b);
    e *= 4.0 / max(1.0, 4.0 * (e.x + e.y + e.z));
    vec3 met = (w.r * uM + w.g * uD + w.b * uP) * (1.0 - e.x - e.y - e.z) + e.x * uMD + e.y * uMP + e.z * uDP;
    vec3 juice = mix(met, uAll, 27.0 * w.r * w.g * w.b);
    float hi = max(0.02, max(juice.r, max(juice.g, juice.b)));
    float lo = min(juice.r, min(juice.g, juice.b));
    juice = (hi - (hi - juice) * max(1.0, uVivid.y / max(0.004, hi - lo))) * max(hi, uVivid.x) / hi;
    juice = pow(max(juice, vec3(0.0)), vec3(2.2));
    float h = smoothstep(0.0, 34.0, el);
    vec3 mist = mix(uLow, uTop, h) * (1.0 + 0.035 * sin(az * 0.16 + uTime * 0.08) * sin(el * 0.3 - uTime * 0.05));
    // The storm rolls in from the left behind a dark, lumpy front, and is darkest while it rains.
    float lump = sin(az * 0.19 + 1.7 * sin(el * 0.21)) + 0.6 * sin(az * 0.43 - el * 0.31 + uTime * 0.5);
    float across = clamp((az + 50.0) / 100.0, 0.0, 1.0);
    float rolled = smoothstep(0.0, 1.0, uStorm * 1.7 - 0.7 * across + 0.4 * lump * uStorm * (1.0 - uStorm));
    mist *= 1.0 - (0.3 + 0.07 * lump) * uRain * smoothstep(-4.0, 16.0, el);
    mist = mix(mix(uDayLow, uDayTop, h), mist, rolled);
    // As the sun breaks through, even the gaps between her strokes catch a little light.
    // Long wisps pick up the local tint. Wet paint has a glint that dries away.
    vec3 dusk = mix(vec3(1.0, 0.64, 0.32), vec3(0.96, 0.31, 0.48), smoothstep(0.0, 16.0, el));
    dusk = mix(dusk, vec3(0.23, 0.26, 0.84), smoothstep(12.0, 29.0, el));
    float band = up + 1.4 * sin(az * 0.085 + 0.08 * uTime);
    float wisp = smoothstep(0.56, 0.98, sin(band * 1.27) * 0.55 + 0.45 * sin(band * 0.85 + az * 0.15));
    juice = mix(juice, vec3(1.0, 0.92, 0.8), 0.13 * (1.0 - h) + 0.16 * t.a);
    vec3 col = mix(mix(mist, dusk, 0.82 * uDusk), juice, smoothstep(0.01, 0.88, cover));
    col += vec3(0.14, 0.10, 0.08) * wisp * uDusk;
    float glow = max(0.0, dot(dir, uSunDir));
    col = mix(col, vec3(1.0, 0.93, 0.74), uSun * (0.5 * pow(glow, 60.0) + 0.16 * pow(glow, 9.0)));
    vec3 night = mix(uNightLow, uNightTop, smoothstep(0.0, 30.0, el));
    // Her colors stay in the night, as tints of it.
    col = mix(col, night * (0.55 + 1.5 * col) + col * vec3(0.07, 0.03, 0.09), uNight);
    // Tiny four-point glints, stable on the sky as the brush moves. At night the
    // same glints make a faint star field behind the big stars she places herself.
    if (t.a + uNight > 0.04 && el > 1.0) {
      vec2 cell = vec2(az, el) * 0.25;
      float seed = fract(52.982 * fract(dot(floor(cell), vec2(0.06711, 0.00584))));
      vec2 d = abs(fract(cell) - (0.2 + 0.6 * vec2(seed, fract(seed * 17.0))));
      float blink = 0.5 + 0.5 * sin(5.0 * uTime + seed * 37.0);
      float flare = 1.0 - smoothstep(0.0, 0.1 + blink * 0.12, max(d.x, d.y) + 65.0 * d.x * d.y);
      col += vec3(1.0, 0.89, 0.69) * flare * (t.a * 3.8 + 0.48 * uNight) * blink;
    }
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

/** A spot in the sky as a direction, and back. */
export function dirOf(s: Spot, out = new Vector3()) {
  const [a, e] = [s.az * DEG, s.el * DEG]
  return out.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e))
}
export function spotOf(d: Vector3): Spot {
  return { az: Math.atan2(d.x, -d.z) / DEG, el: Math.asin(d.y / d.length()) / DEG }
}

/** How far off the sun is (m): past the last of the islands and the ranges, so it goes down behind them. */
const SUN_D = 7800

export class HillSky {
  readonly root = new Group()
  private mat: ShaderMaterial
  private tex: DataTexture
  private sun = new Group()
  /** Where the sun is (degrees up); she pulls it down herself. */
  sunEl = SUN.el
  /** 0 hidden in the mist .. 1 shining, and 0 day .. 1 night. */
  shine = 0
  night = 0
  /** 0 a sunny day .. 1 the storm has covered it, and how hard it's raining (0..1). */
  storm = 1
  rain = 0
  private dial = { r: 0, g: 0, b: 0, cover: 0 }
  private since = 1
  private wide = 40

  constructor(
    bag: Bag,
    private painting: Painting,
    private fog: Fog,
    private bay: Bay,
    private lights: { sun: { color: Color }; ambient: { color: Color } },
  ) {
    this.tex = bag.add(new DataTexture(painting.bytes, GRID.w, GRID.h, RGBAFormat))
    this.tex.minFilter = this.tex.magFilter = LinearFilter
    this.tex.generateMipmaps = false
    this.mat = bag.add(new ShaderMaterial({
      uniforms: {
        tPaint: { value: this.tex },
        uM: { value: srgb(TINT.mango) }, uD: { value: srgb(TINT.dragon) }, uP: { value: srgb(TINT.pea) },
        uMD: { value: srgb(TINT.mangoDragon) }, uMP: { value: srgb(TINT.mangoPea) }, uDP: { value: srgb(TINT.dragonPea) }, uAll: { value: srgb(TINT.all) },
        uTop: { value: new Color(GREY.top) }, uLow: { value: new Color(GREY.low) },
        uDayTop: { value: new Color(SUNNY.top) }, uDayLow: { value: new Color(SUNNY.low) },
        uNightTop: { value: new Color(NIGHT.top) }, uNightLow: { value: new Color(NIGHT.low) },
        uSpan: { value: [SPAN.az, SPAN.el0, SPAN.el1, 0] }, uVivid: { value: [VIVID.bright / 255, VIVID.spread / 255] },
        uSunDir: { value: new Vector3(0, 0, -1) },
        uTime: { value: 0 }, uWobble: { value: 0 }, uNight: { value: 0 }, uSun: { value: 0 }, uDusk: { value: 0 }, uStorm: { value: 1 }, uRain: { value: 0 },
      },
      vertexShader, fragmentShader, side: BackSide, depthWrite: false, fog: false,
    }))
    const dome = new Mesh(bag.add(new SphereGeometry(660, 32, 16)), this.mat)
    dome.renderOrder = -2
    dome.frustumCulled = false
    dome.userData.castShadow = false
    this.root.add(dome)
    // The sun: a warm disc and its halo.
    const halo = bag.add(softTexture(128, 128, [255, 226, 160], (x, y) => radialAlpha(Math.hypot(x - 64, y - 64), 64, [[0, 0.9], [0.4, 0.5], [1, 0]])))
    const glow = new Mesh(bag.add(new CircleGeometry(74, 32)), bag.add(new MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, fog: false })))
    const disc = new Mesh(bag.add(new CircleGeometry(30, 48)), bag.add(new MeshBasicMaterial({ color: '#FFE3A6', transparent: true, fog: false, toneMapped: false })))
    glow.renderOrder = disc.renderOrder = -1
    // (Brighter than white, so it stays the brightest thing after the tone mapping.)
    ;(disc.material as MeshBasicMaterial).color.setRGB(2.4, 1.04, 0.48)
    disc.position.z = 1
    this.sun.add(glow, disc)
    // (Drawn for 560 m away.)
    this.sun.scale.setScalar(SUN_D / 560)
    this.root.add(this.sun)
  }

  /** Where the sun is, in the world. */
  sunAt(out = new Vector3()) {
    return dirOf({ az: SUN.az, el: this.sunEl }, out).multiplyScalar(560).add(this.root.position)
  }

  /** What she has painted, averaged: its color and how covered the sky is. */
  get mood() {
    return this.dial
  }
  /** Half the sky that shows on this screen (degrees). */
  setWide(az: number) {
    this.wide = Math.min(SPAN.az, az)
  }

  update(dt: number, t: number, eye: Vector3) {
    this.root.position.copy(eye)
    this.painting.dry(dt)
    if (this.painting.flush()) this.tex.needsUpdate = true
    // The average is a big sum: ten times a second is plenty, then it eases there.
    this.since += dt
    if (this.since > 0.1) {
      this.since = 0
      const a = this.painting.average(-this.wide, this.wide, 0, 32)
      Object.assign(this.goal, { r: a.rgb[0], g: a.rgb[1], b: a.rgb[2], cover: a.cover })
    }
    const k = damp(dt, 4)
    const d = this.dial
    for (const key of ['r', 'g', 'b', 'cover'] as const) d[key] += (this.goal[key] - d[key]) * k
    const u = this.mat.uniforms
    u.uTime.value = t
    u.uWobble.value = HILL.wobble
    u.uNight.value = this.night
    u.uStorm.value = this.storm
    u.uRain.value = this.rain
    u.uDusk.value += (this.shine - u.uDusk.value) * damp(dt, 1.6)
    u.uSun.value = this.shine * (1 - this.night)
    dirOf({ az: SUN.az, el: this.sunEl }, u.uSunDir.value)
    dirOf({ az: SUN.az, el: this.sunEl }, this.sun.position).multiplyScalar(SUN_D)
    this.sun.lookAt(eye)
    this.sun.visible = this.shine > 0.02 && this.sunEl > SUN.down + 0.2
    this.sun.children.forEach((m) => (((m as Mesh).material as MeshBasicMaterial).opacity = this.shine))
    this.tintWorld()
  }
  private goal = { r: 200, g: 200, b: 210, cover: 0 }
  private mood3 = new Color()
  private a = new Color()
  private tint = {} as BayTint

  /** The haze, the sea and the light take on what she painted: the light and haze a lot, the sea softly. */
  private tintWorld() {
    const d = this.dial
    const mood = this.mood3.setRGB(d.r / 255, d.g / 255, d.b / 255, SRGBColorSpace)
    const c = Math.min(1, d.cover * 1.5)
    const n = this.night
    const mix = (key: 'haze' | 'milk' | 'teal' | 'blue' | 'sun' | 'ambient', k: number, pale: number, night: string, nk: number) =>
      this.a.set(SUNNY[key]).lerp(dark.set(GREY[key]), this.storm).multiplyScalar(1 - 0.2 * this.rain).lerp(white.set('#FFFFFF').lerp(mood, 1 - pale), k * c).lerp(dark.set(night), n * nk).clone()
    this.fog.color.copy(mix('haze', 0.8, 0.3, NIGHT.low, 0.85))
    this.lights.sun.color.copy(mix('sun', 0.62, 0.45, NIGHT.sun, 0.75))
    this.lights.ambient.color.copy(mix('ambient', 0.5, 0.5, NIGHT.ambient, 0.7))
    const t = this.tint
    // (There's a lot of open sea: left the storm's grey, or all her orange, it looks like sand.)
    const sea = (key: keyof typeof DUSK, nk: number) =>
      new Color(SUNNY[key]).lerp(dark.set(GREY[key]), this.storm).multiplyScalar(1 - 0.2 * this.rain).lerp(dark.set(DUSK[key]), 0.85 * c).lerp(mood, 0.2 * c).lerp(dark.set(NIGHT.sea), n * nk)
    t.milk = sea('milk', 0.88)
    t.teal = sea('teal', 0.92)
    t.blue = sea('blue', 0.95)
    t.glow = SUN_PATH.clone().multiplyScalar(0.5 * this.shine * c * (1 - n) * clamp((this.sunEl - SUN.down) / 4))
    t.haze = this.fog.color
    t.light = mix('sun', 0.55, 0.4, NIGHT.sea, 0.8)
    this.bay.tint(t)
  }
}
const white = new Color()
const dark = new Color()

/** A juice as a color. */
export const juiceColor = (m: number, d: number, p: number) => lin(mixOf(m, d, p))

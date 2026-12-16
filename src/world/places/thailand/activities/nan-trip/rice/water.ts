// The farm's water: one small shader (golden/water.ts) for every paddy and the channel. Muddy brown while a paddy fills,
// then silty and clear with Nan's cloudy sky lying on it, and the ripple rings Kaylee leaves as she wades (shared by
// every water surface: a ring she starts in one paddy spreads only where there's water to draw it on).
import { Color, Mesh, PlaneGeometry, ShaderMaterial, Vector3, Vector4, type ColorRepresentation } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { WIND } from '../../../../../engine3d/foliage'
import { lighting, sunShadowUniforms } from '../../../../../engine3d/goldenLook'
import { noiseTexture } from '../../../../../engine3d/surface'
import { goldenWaterFragment, goldenWaterVertex } from './golden/water'

const RIPPLES = 12

/** Every water surface on the farm, sharing the time and Kaylee's ripples. */
export class FarmWater {
  private rain = { value: 0 }
  private time = { value: 0 }
  private rip = { value: Array.from({ length: RIPPLES }, () => new Vector4(0, 0, -99, 0)) }
  private next = 0
  constructor(private bag: Bag) {}

  /** A flat water surface `w` by `d` (its middle at x, z; it moves up and down with `mesh.position.y`). */
  surface(x: number, z: number, w: number, d: number, o: { mud?: ColorRepresentation; shine?: number; flow?: [number, number] } = {}) {
    const mat = this.bag.add(
      new ShaderMaterial({
        lights: true,
        uniforms: {
          ...sunShadowUniforms(),
          tNoise: { value: noiseTexture() },
          uSun: { value: new Vector3(...lighting('monsoon').sunAt).normalize() },
          uMud: { value: new Color(o.mud ?? '#A88F74') },
          uShine: { value: o.shine ?? 1 },
          uTime: this.time,
          uRain: this.rain,
          uRect: { value: new Vector4(x - w / 2, z - d / 2, x + w / 2, z + d / 2) },
          uFlow: { value: o.flow ?? [0, 0] },
          uRip: this.rip,
        },
        vertexShader: goldenWaterVertex,
        fragmentShader: goldenWaterFragment(RIPPLES),
      }),
    )
    const mesh = new Mesh(this.bag.add(new PlaneGeometry(w, d).rotateX(-Math.PI / 2)), mat)
    mesh.position.set(x, 0, z)
    return mesh
  }

  /** How shiny a surface is (0 muddy, 1 clear with the sky on it). */
  static setShine(mesh: Mesh, k: number) {
    ;(mesh.material as ShaderMaterial).uniforms.uShine.value = k
  }
  static setMud(mesh: Mesh, c: ColorRepresentation) {
    ;((mesh.material as ShaderMaterial).uniforms.uMud.value as Color).set(c)
  }

  /** A ripple ring starting at x, z now (`k`: how strong). */
  ripple(x: number, z: number, k = 1) {
    this.rip.value[this.next].set(x, z, this.time.value, k)
    this.next = (this.next + 1) % RIPPLES
  }

  update(t: number, rain: number) {
    this.rain.value = rain
    this.time.value = t
    WIND.value = t
  }
}

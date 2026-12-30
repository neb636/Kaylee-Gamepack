// Shared colors, materials and lights. The daylight shader (look.ts) shades the toys in their own hues.
import { AmbientLight, Color, DataTexture, DirectionalLight, MeshToonMaterial, NearestFilter, RGBAFormat, type ColorRepresentation, type Object3D } from 'three'
import { TUNE } from './tune'
import type { LightStyle } from './look'
import { lighting } from './goldenLook'

export const PAL = {
  pink: '#FF8FB8',
  hotpink: '#FF4F9A',
  lavender: '#D9CCFF',
  lavenderDark: '#B9A6F5',
  butter: '#FBEA9A',
  mint: '#8FE3C8',
  sky: '#A8DCFF',
  peach: '#FFC2A8',
  cream: '#FFF7F0',
  gold: '#FFC83D',
  ink: '#2B2330',
} as const

let gradient: DataTexture | null = null
/** The banded light ramp every toon material shares (rebuilt by applyBands when ?debug changes it). */
export function toonGradient() {
  if (!gradient) {
    gradient = new DataTexture(new Uint8Array(TUNE.bands.length * 4), TUNE.bands.length, 1, RGBAFormat)
    gradient.minFilter = gradient.magFilter = NearestFilter
    gradient.generateMipmaps = false
    applyBands()
  }
  return gradient
}
export function applyBands() {
  if (!gradient) return
  const data = gradient.image.data as Uint8Array
  TUNE.bands.forEach((b, i) => b.forEach((v, c) => (data[i * 4 + c] = Math.round(v * 255))))
  TUNE.bands.forEach((_, i) => (data[i * 4 + 3] = 255))
  gradient.needsUpdate = true
}

const cache = new Map<string, MeshToonMaterial>()
/** A shared toon material. `vertexColors` materials take their color from the geometry (see geo.ts). */
export function toon(color: ColorRepresentation = '#ffffff', vertexColors = false) {
  const key = `${new Color(color).getHexString()}|${vertexColors}`
  let m = cache.get(key)
  if (!m) {
    m = new MeshToonMaterial({ color, vertexColors, gradientMap: toonGradient() })
    cache.set(key, m)
  }
  return m
}

/**
 * Ambient + sun. The sun sits on the camera's side, so what Kaylee sees is mostly lit and shadows fall on far sides.
 * With a `style` the world is drawn in the golden look (goldenLook.ts); without one, in daylight (look.ts).
 * `side: -1` puts the golden look's sun on the other side: for a world seen from the left, whose shadows would fall out
 * of sight behind things.
 * `reach`: shadows only this many meters round what the lights follow (shadows.ts `sunReach`): sharper there, and only
 * what stands near is drawn into the shadow picture. For a world that plays round one moving spot of a big land.
 */
export function makeLights(parent: Object3D, style?: LightStyle, side: 1 | -1 = 1, reach?: number) {
  const look = style ? lighting(style) : undefined
  if (look) parent.userData.lightStyle = style
  const sx = look ? side : 1
  const [x0, y0, z0] = look?.sunAt ?? [5, 10, 7]
  const ambient = new AmbientLight('#FFF7F0', (look ? 1 - look.sun : TUNE.ambient) * Math.PI)
  const sun = new DirectionalLight('#FFF7F0', (look?.sun ?? TUNE.sun) * Math.PI)
  sun.position.set(x0 * sx, y0, z0)
  parent.add(ambient, sun, sun.target)
  if (reach) parent.userData.sunReach = { at: sun.target.position, r: reach }
  return {
    ambient,
    sun,
    /** Keeps the sun's direction fixed relative to what the camera looks at. */
    follow(x: number, y: number, z: number) {
      sun.target.position.set(x, y, z)
      sun.position.set(x + x0 * sx, y + y0, z + z0)
      ambient.intensity = (look ? 1 - look.sun : TUNE.ambient) * Math.PI
      sun.intensity = (look?.sun ?? TUNE.sun) * Math.PI
    },
  }
}

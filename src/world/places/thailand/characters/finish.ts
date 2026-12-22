// What a modelled toy's pieces are made of (Dad, Mom and the rebuilt Kaylee): a knitted tee, twill shorts and dresses, and
// matte everywhere else. Nothing here shines: with a satin or glossy layer of their own they looked like plastic, and the
// soft light the scene's own look (daylight or golden) gives everything is enough. Cloth adds its weave to the paint
// before the light, and the soft light on its fibers after it.
import { Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshToonMaterial, RepeatWrapping, RGBAFormat, Vector3, Vector4 } from 'three'
import { toonGradient } from '../../../engine3d/toon'

/** A toy's line of light is drawn this far behind it (meters), so it goes round its outline and not along its creases. */
export const TOY_GLOW_BIAS = -0.012

export interface Finish {
  /** Cloth: a soft light on the fibers at its edges, the weave, how strongly it shows and its threads per model meter. */
  fuzz?: number
  weave?: 'knit' | 'twill'
  show?: number
  threads?: number
  /** A blush on both cheeks that fades out all round. Worked out at every pixel, so it has no edge and no grain. */
  blush?: Blush
}

/** One cheek's blush, mirrored to the other (in the piece's own coordinates, x across, y up, z to the front). */
export interface Blush {
  color: string
  at: readonly [number, number, number]
  /** How far round toward his ear the cheek faces, in radians. */
  turn: number
  /** How far it reaches along the face and up it before it's gone. */
  wide: number
  tall: number
  /** How much of that is full color, 0 to 1, and how strong the color is there. */
  core: number
  strength: number
}

export const FINISHES = {
  /** Skin, hooves, horn and hair. */
  matte: {},
  tee: { fuzz: 0.16, weave: 'knit', show: 0.16, threads: 105 },
  dress: { fuzz: 0.14, weave: 'twill', show: 0.07, threads: 150 },
  shorts: { fuzz: 0.12, weave: 'twill', show: 0.16, threads: 130 },
} satisfies Record<string, Finish>

/** Stitches across one repeat of the weave texture. */
const REPEAT = 4
let weaves: DataTexture | null = null
/** One small repeating texture, how high the cloth stands: knitted Vs (R) and twill's slanting ribs (G). */
function weaveTexture() {
  if (weaves) return weaves
  const N = 128
  const data = new Uint8Array(N * N * 4)
  const round = (x: number) => Math.sqrt(Math.max(0, 1 - x * x))
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const u = ((x + 0.5) / N) * REPEAT
      const v = ((y + 0.5) / N) * REPEAT
      // Knit: each stitch is two fat strands leaning into a V, one row resting on the next.
      const side = Math.abs((u % 1) * 2 - 1)
      const row = (v - side * 0.55 + REPEAT) % 1
      const knit = round((side - 0.5) * 2) * (0.35 + 0.65 * round(row * 2 - 1))
      // Twill: ribs climbing at an angle.
      const twill = round(((u + v) % 1) * 2 - 1)
      data.set([knit * 255, twill * 255, 0, 255], (y * N + x) * 4)
    }
  weaves = new DataTexture(data, N, N, RGBAFormat)
  weaves.wrapS = weaves.wrapT = RepeatWrapping
  weaves.magFilter = LinearFilter
  weaves.minFilter = LinearMipmapLinearFilter
  weaves.generateMipmaps = true
  weaves.anisotropy = 4
  weaves.needsUpdate = true
  return weaves
}

const FRAGMENT = /* glsl */ `
#ifdef TOY_BLUSH
uniform vec4 uBlush;
uniform vec4 uCheek;
uniform vec4 uCheekSize;
#endif
varying vec3 vToy;
varying vec3 vToyNormal;
#ifdef TOY_CLOTH
uniform sampler2D tWeave;
uniform vec3 uWeave;
// How high the cloth stands here, read from whichever side of him this faces. It averages out to flat far away.
float toyWeave() {
  vec3 w = pow( abs( normalize( vToyNormal ) ), vec3( 6.0 ) );
  w /= w.x + w.y + w.z;
  vec3 p = vToy * uWeave.y;
  vec2 h = texture2D( tWeave, p.xy ).rg * w.z + texture2D( tWeave, p.zy ).rg * w.x + texture2D( tWeave, p.xz ).rg * w.y;
  return mix( h.x, h.y, uWeave.z );
}
#endif
`

/** The blush, over the skin's own color (one side of his face, mirrored). */
const BLUSH = /* glsl */ `
{
  vec3 q = vec3( abs( vToy.x ), vToy.yz ) - uCheek.xyz;
  float s = sin( uCheek.w ), c = cos( uCheek.w );
  float far = length( vec2( q.x * c - q.z * s, q.y ) / uCheekSize.xy );
  float here = smoothstep( -uCheekSize.w, -0.5 * uCheekSize.w, q.x * s + q.z * c );
  diffuseColor.rgb = mix( diffuseColor.rgb, uBlush.rgb, uBlush.a * here * ( 1.0 - smoothstep( uCheekSize.z, 1.0, far ) ) );
}
`

/** The light on the cloth's fibers, at its edges. `lit` is how much sun reaches here (none in a cast shadow, little at
 *  night), read back from what the scene's own look just worked out. */
const LIGHT = /* glsl */ `
#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{
  const vec3 toyLuma = vec3( 0.299, 0.587, 0.114 );
  float lit = saturate( dot( reflectedLight.directDiffuse, toyLuma ) / max( dot( diffuseColor.rgb, toyLuma ), 0.03 ) * 1.4 );
  float edge = 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) );
  totalEmissiveRadiance += uWeave.x * edge * edge * edge * ( 0.35 + 0.65 * lit ) * diffuseColor.rgb;
}
#endif
`

const materials = new Map<Finish, MeshToonMaterial>()
/** The toon material for a piece made of `f`, painted by its vertices. Shared by every copy of him. */
export function finished(f: Finish): MeshToonMaterial {
  let m = materials.get(f)
  if (m) return m
  m = new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient() })
  const cloth = !!f.weave
  if (cloth) m.defines = { ...m.defines, TOY_CLOTH: '' }
  const { blush } = f
  if (blush) m.defines = { ...m.defines, TOY_BLUSH: '' }
  const weave = new Vector3(f.fuzz ?? 0, (f.threads ?? 100) / REPEAT, f.weave === 'twill' ? 1 : 0)
  const show = (f.show ?? 0).toFixed(3)
  m.onBeforeCompile = (shader) => {
    if (blush) {
      const { r, g, b } = new Color(blush.color)
      shader.uniforms.uBlush = { value: new Vector4(r, g, b, blush.strength) }
      shader.uniforms.uCheek = { value: new Vector4(...blush.at, blush.turn) }
      shader.uniforms.uCheekSize = { value: new Vector4(blush.wide, blush.tall, blush.core, blush.wide * 2) }
    }
    if (cloth) {
      shader.uniforms.uWeave = { value: weave }
      shader.uniforms.tWeave = { value: weaveTexture() }
    }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vToy;\nvarying vec3 vToyNormal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvToy = position;\n\tvToyNormal = normal;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${FRAGMENT}`)
    if (blush) shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n${BLUSH}`)
    if (cloth)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>\n\tdiffuseColor.rgb *= 1.0 + ${show} * ( toyWeave() - 0.62 );`)
        .replace('#include <lights_fragment_end>', LIGHT)
  }
  m.customProgramCacheKey = () => `toy-finish-${show}`
  materials.set(f, m)
  return m
}

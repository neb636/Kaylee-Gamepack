// What a modelled toy's pieces are made of (Dad and the rebuilt Mom): a knitted tee, twill shorts, satin vinyl skin, glossy
// hooves and horn. The engine's looks shade every toon material alike, so without this a shirt, a hoof and a horn all
// read as the same matte putty. Here each piece answers the light in its own way, on top of whichever look the scene
// draws it in (daylight or golden): it only adds to the paint before the light and to the light after it.
import { Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshToonMaterial, RepeatWrapping, RGBAFormat, Vector3, Vector4, type Mesh, type Texture } from 'three'
import { toonGradient } from '../../../engine3d/toon'

export interface Finish {
  /** A broad satin shine toward the sun: how strong, and how wide (lower = wider). */
  sheen: number
  wide: number
  /** A small wet-looking highlight on the whole piece, and on its lilac parts only (hooves on a mint limb). */
  gloss?: number
  hoof?: number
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
  skin: { sheen: 0.1, wide: 16, hoof: 0.3 },
  horn: { sheen: 0.16, wide: 14, gloss: 0.42 },
  hair: { sheen: 0.07, wide: 9 },
  tee: { sheen: 0.03, wide: 5, fuzz: 0.16, weave: 'knit', show: 0.16, threads: 105 },
  dress: { sheen: 0.05, wide: 7, fuzz: 0.14, weave: 'twill', show: 0.07, threads: 150 },
  shorts: { sheen: 0.02, wide: 5, fuzz: 0.12, weave: 'twill', show: 0.16, threads: 130 },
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
uniform vec4 uShine;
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

/** The added light. `lit` is how much sun reaches here (none in a cast shadow, little at night), read back from what the
 *  scene's own look just worked out. */
const LIGHT = /* glsl */ `
#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{
  const vec3 toyLuma = vec3( 0.299, 0.587, 0.114 );
  float lit = saturate( dot( reflectedLight.directDiffuse, toyLuma ) / max( dot( diffuseColor.rgb, toyLuma ), 0.03 ) * 1.4 );
  vec3 eye = normalize( vViewPosition );
  float facing = saturate( dot( normal, normalize( directionalLights[ 0 ].direction + eye ) ) );
  float hoof = smoothstep( 0.04, 0.16, diffuseColor.b - diffuseColor.g );
  float shine = uShine.x * pow( facing, uShine.y );
  shine += ( uShine.z + uShine.w * hoof ) * smoothstep( 0.0, 1.0, pow( facing, 90.0 ) );
  totalEmissiveRadiance += shine * lit * mix( vec3( 1.0 ), diffuseColor.rgb, 0.35 );
  #ifdef TOY_CLOTH
    float edge = 1.0 - saturate( dot( normal, eye ) );
    totalEmissiveRadiance += uWeave.x * edge * edge * edge * ( 0.35 + 0.65 * lit ) * diffuseColor.rgb;
  #endif
}
#endif
`

const made = new Map<Texture | null, Map<Finish, MeshToonMaterial>>()
/** The toon material for a piece made of `f`, painted by `map`, or (none) by its vertices. Shared by every copy of him. */
export function finished(f: Finish, map: Texture | null): MeshToonMaterial {
  let kinds = made.get(map)
  if (!kinds) made.set(map, (kinds = new Map()))
  let m = kinds.get(f)
  if (m) return m
  m = new MeshToonMaterial({ map, vertexColors: !map, gradientMap: toonGradient() })
  const cloth = !!f.weave
  if (cloth) m.defines = { ...m.defines, TOY_CLOTH: '' }
  const { blush } = f
  if (blush) m.defines = { ...m.defines, TOY_BLUSH: '' }
  const shine = new Vector4(f.sheen, f.wide, f.gloss ?? 0, f.hoof ?? 0)
  const weave = new Vector3(f.fuzz ?? 0, (f.threads ?? 100) / REPEAT, f.weave === 'twill' ? 1 : 0)
  const show = (f.show ?? 0).toFixed(3)
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uShine = { value: shine }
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
      .replace('#include <lights_fragment_end>', LIGHT)
    if (blush) shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n${BLUSH}`)
    if (cloth)
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>\n\tdiffuseColor.rgb *= 1.0 + ${show} * ( toyWeave() - 0.62 );`,
      )
  }
  m.customProgramCacheKey = () => `toy-finish-${show}`
  kinds.set(f, m)
  return m
}

/** Gives a modelled piece its finish, keeping its texture (or its vertices' colors). */
export function finishPiece(m: Mesh, f: Finish) {
  const map = (m.material as { map?: Texture | null }).map ?? null
  m.material = finished(f, map)
  if (map) m.userData.map = map
}

/** The character lab, done with a model it loaded again: drops (and frees) the materials made for its texture. */
export function forgetFinishes(map: Texture) {
  for (const m of made.get(map)?.values() ?? []) m.dispose()
  made.delete(map)
}

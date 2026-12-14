// The golden look (look.ts: ?look=golden): a picture-book render, like a still from an animated film, tuned now for Nan
// in the rainy season: a bright overcast morning (it began as a sunny one; the name stayed). No outlines: the sun
// above the cloud throws faint soft shadows (shadows.ts), shade turns a soft lavender in each color's own hue, the
// white sky lights faces from above and the green ground from below, and the frame is finished with a contact shade and
// a cool grey-white air toward far things (lookPass.ts).
//
// It rewrites three.js's toon shading for every MeshToonMaterial at once, so any world draws in it, in place of the
// daylight look (look.ts, which stands aside: no daylight shading, shadows or softPass.ts while it's on).
// A world dressed for it goes further: real surfaces (surface.ts: grass, earth, wood grain, straw) and leafy plants
// (foliage.ts). Nan's rice farm is the first (places/thailand/activities/nan-trip/rice/golden/).
// Every number is here; ?soft=k:v overrides one at load (look.ts) to compare by eye. With the look off, nothing here
// changes a shader: SUN_SHADOW and sunShadowUniforms() are empty.
import { ShaderChunk, UniformsLib, UniformsUtils } from 'three'
import { GOLDEN, override } from './look'
import { TUNE } from './tune'

type V3 = [number, number, number]

export interface GoldenLook {
  // ---- the light
  /** The sun's share of the light (the rest comes from the sky and the ground). */
  sun: number
  /** Where the sun stands from what it lights (x right, y up, z toward the usual camera): low and to one side throws
   *  long shadows across the floor, high up pools them under things. */
  sunAt: V3
  /** The sun's color on a face square to it. */
  sunTint: V3
  /** Where shade begins and ends, as the cosine between a face and the sun: close together is a crisp turn, wide apart
   *  wraps the light round the shape. */
  edge: [number, number]
  /** The sun's light in shade and in a cast shadow, as RGB... */
  shade: V3
  /** ...deepened in the shape's own hue (0 = every shadow the same color, 1 = pink shades to deep rose). */
  rich: number
  /** A warm band where light turns to shade, and along a shadow's edge (light through soft vinyl), as RGB added. */
  blush: V3
  /** The light that isn't the sun: from the sky on faces pointing up, from the ground on faces pointing down. */
  sky: V3
  ground: V3
  /** How much less of it walls get than floors (things that stand up read against what they stand on). */
  upright: number
  /** A soft light along edges on the sunny side: how strong, how thin (higher = thinner), and its color. */
  rim: number
  rimPower: number
  rimTint: V3
  /** A broad satin sheen toward the sun: how strong, how wide (lower = wider). */
  sheen: number
  sheenPower: number
  // ---- the sun's shadows (shadows.ts)
  /** How dark a cast shadow is (1 = as dark as the shaded side of a shape, 0 = none). */
  shadow: number
  /** The shadow picture's size in pixels, and how soft a shadow's edge is (in its pixels: three's own soft filter). */
  shadowMap: number
  shadowSoft: number
  /** Redraw the shadow picture every frame (1) or every other frame (2: half the cost; a moving shadow steps at 30 fps). */
  shadowEvery: number
  // ---- the finished frame (lookPass.ts)
  /** The contact shade where things touch: how strong, how far it reaches (share of the screen's height), and how far
   *  in front something may stand (in reaches) before it stops shading what's behind it: low keeps it to real contact,
   *  so nothing wears a halo. */
  ao: number
  aoRadius: number
  aoRange: number
  /** Its color (multiplied on) and how much it deepens in the color's own hue. */
  aoTint: V3
  aoRich: number
  /** Bright things glow into what's around them: how strong, and how bright something must be to glow. */
  bloom: number
  bloomFrom: number
  /** Color: how rich (1 = as painted), and how much contrast (0 = as painted). */
  saturation: number
  contrast: number
  /** A tint on the dark end and on the bright end of the picture (1,1,1 = none). */
  darks: V3
  brights: V3
  /** Air: far things drift toward this color (0 = none), from `hazeFrom` to `hazeTo` times the distance to what the
   *  camera looks at. */
  haze: number
  hazeColor: V3
  hazeFrom: number
  hazeTo: number
  /** Smoothed edges: 0 = by the finishing pass itself (FXAA: about a third cheaper per frame than 4), 4 = four samples
   *  per pixel like the screen's own (a little crisper on thin lines such as netting). */
  samples: number
  /** Soft focus: how soft far things go (0 = all sharp), from `focusFrom` to `focusTo` times the distance to what the
   *  camera looks at. Like a toy set photographed up close. */
  focus: number
  focusFrom: number
  focusTo: number
  /** The sun's own glow from just outside the picture's top right corner: how strong, and its color. */
  glare: number
  glareTint: V3
  /** Darker corners (0 = none), tinted, and how much they deepen in each color's own hue. */
  vignette: number
  vignetteTint: V3
  vignetteRich: number
  /** To tune: 1 shows the contact shade alone, 2 the glow alone (?soft=debug:1). */
  debug: number
}

/** The look's numbers. */
export const GOLDEN_LOOK: GoldenLook = {
  // Nan in the rainy season: a bright, white overcast. The sun is somewhere above the cloud, so light comes from the
  // whole sky: shapes are rounded by soft light that wraps far round them, shadows are faint pools underneath, and the
  // contact shade does most of the work. No warm glare, a cool grey-white air that softens the far hills.
  sun: 0.34,
  sunAt: [2.5, 12, 4],
  sunTint: [1.02, 1.03, 1.03],
  edge: [-0.55, 0.95],
  shade: [0.5, 0.53, 0.64],
  rich: 0.3,
  blush: [0.02, 0.01, 0.015],
  sky: [1.0, 1.02, 1.05],
  ground: [0.86, 0.92, 0.84],
  upright: 0.1,
  rim: 0.1,
  rimPower: 3,
  rimTint: [0.96, 0.98, 1.0],
  sheen: 0.05,
  sheenPower: 8,
  shadow: 0.55,
  shadowMap: 2048,
  shadowSoft: 6,
  shadowEvery: 1,
  ao: 1,
  aoRadius: 0.016,
  aoRange: 2,
  aoTint: [0.56, 0.56, 0.66],
  aoRich: 0.45,
  bloom: 0.1,
  bloomFrom: 0.78,
  saturation: 1.06,
  contrast: 0.18,
  darks: [0.96, 1.0, 1.02],
  brights: [1.0, 1.0, 1.01],
  haze: 0.4,
  hazeColor: [0.86, 0.88, 0.89],
  hazeFrom: 1.0,
  hazeTo: 3.8,
  samples: 0,
  focus: 0.4,
  focusFrom: 1.7,
  focusTo: 4,
  glare: 0,
  glareTint: [1.0, 0.98, 0.95],
  vignette: 0.06,
  vignetteTint: [0.62, 0.62, 0.7],
  vignetteRich: 0.4,
  debug: 0,
}
if (GOLDEN) override(GOLDEN_LOOK)

const f = (n: number) => n.toFixed(4)
const v3 = (c: V3) => `vec3(${c.map(f).join(', ')})`

/** Rewrites three's toon shading into the look. Runs once, before any shader compiles (toon.ts imports this file). */
function shade(L: GoldenLook) {
  ShaderChunk.lights_toon_pars_fragment = /* glsl */ `
varying vec3 vViewPosition;

struct ToonMaterial {
  vec3 diffuseColor;
};

// How much of the sun reaches this pixel past what stands in its way (shadows.ts): 1 in the open, 0 in a shadow.
float goldSun = 1.0;

// Which way is up, in view space.
vec3 goldUp() {
  return normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
}

// A light multiplier that deepens a color in its own hue: 1 for white and greys, toward the color's chroma for the rest.
vec3 goldRich( vec3 c, float k ) {
  float top = max( max( c.r, c.g ), max( c.b, 1e-3 ) );
  return mix( vec3( 1.0 ), c / top, k );
}

void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
  float dotNL = dot( geometryNormal, directLight.direction );
  // A shape's own shaded side and a shadow cast on it are one shade: the darker of the two, never both.
  float form = smoothstep( ${f(L.edge[0])}, ${f(L.edge[1])}, dotNL );
  float lit = min( form, mix( 1.0, goldSun, ${f(L.shadow)} ) );
  vec3 light = mix( ${v3(L.shade)} * goldRich( material.diffuseColor, ${f(L.rich)} ), ${v3(L.sunTint)}, lit );
  // Light through soft vinyl: a warm band where the light turns to shade, and along a shadow's edge.
  light += 4.0 * lit * ( 1.0 - lit ) * ${v3(L.blush)};
  reflectedLight.directDiffuse += light * directLight.color * BRDF_Lambert( material.diffuseColor );

  // A broad, faint satin sheen (no glossy spot).
  vec3 halfDir = normalize( directLight.direction + geometryViewDir );
  float sheen = pow( saturate( dot( geometryNormal, halfDir ) ), ${f(L.sheenPower)} ) * lit;
  reflectedLight.directDiffuse += sheen * ${f(L.sheen)} * directLight.color * RECIPROCAL_PI;

  // A soft light along the edges the sun reaches (never on floors: they'd glow under a low camera).
  float rim = pow( 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ), ${f(L.rimPower)} );
  rim *= 1.0 - smoothstep( 0.35, 0.85, dot( geometryNormal, goldUp() ) );
  rim *= lit * saturate( dotNL * 0.6 + 0.6 );
  reflectedLight.directDiffuse += rim * ${f(L.rim)} * ${v3(L.rimTint)} * mix( material.diffuseColor, vec3( 1.0 ), 0.35 ) * directLight.color * RECIPROCAL_PI;
}

void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
  float up = dot( geometryNormal, goldUp() );
  vec3 hemi = mix( ${v3(L.ground)} * goldRich( material.diffuseColor, ${f(L.rich * 0.5)} ), ${v3(L.sky)}, up * 0.5 + 0.5 );
  hemi *= mix( 1.0 - ${f(L.upright)}, 1.0, smoothstep( 0.2, 0.85, up ) );
  reflectedLight.indirectDiffuse += irradiance * hemi * BRDF_Lambert( material.diffuseColor );
}

#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon
`
}

/** Swaps one piece of a three.js shader chunk; says so (in dev) if three changed it under us, and leaves it alone. */
function swap(chunk: keyof typeof ShaderChunk, from: string, to: string) {
  const src = ShaderChunk[chunk]
  if (!src.includes(from)) {
    if (import.meta.env.DEV) console.warn(`goldenLook: three's ${chunk} has changed; the look's shadows need a look`)
    return
  }
  ShaderChunk[chunk] = src.replace(from, to)
}

/**
 * The sun's shadow, our way: toon materials take it as `goldSun` (above) instead of three's "no light at all", so a
 * shadow has the look's shade color. Its soft edge is three's own filter (since r187, as in the daylight look),
 * `shadowSoft` pixels wide (shadows.ts).
 */
function shadows() {
  const three = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;'
  swap(
    'lights_fragment_begin',
    three,
    `#ifdef TOON
		goldSun = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#else
		${three}
		#endif`,
  )
}

/**
 * For a shader of our own (a map's sea, open water) that should take the sun's shadow too: the pieces to put in it.
 * The material needs `lights: true` and `...sunShadowUniforms()` among its uniforms; its vertex shader SUN_SHADOW.vertexPars
 * before main and SUN_SHADOW.vertex(<the vertex's world position, a vec4>) inside it; its fragment shader
 * SUN_SHADOW.fragmentPars before main, and then `sunShadowed( color )` is the color in the sun's shadow where there is
 * one. Outside the golden look all of it is empty (and the material keeps `lights: GOLDEN`), so the daylight look draws
 * these shaders exactly as it always has.
 */
export const sunShadowUniforms = () => (GOLDEN ? UniformsUtils.clone(UniformsLib.lights) : {})
const NO_SUN_SHADOW = {
  vertexPars: '',
  vertex: (_world: string) => '',
  fragmentPars: /* glsl */ `
vec3 sunShadowed( vec3 color ) {
  return color;
}
`,
}
const GOLDEN_SUN_SHADOW = {
  vertexPars: /* glsl */ `
#include <common>
#include <shadowmap_pars_vertex>
`,
  vertex: (world: string) => /* glsl */ `
{
  vec4 worldPosition = ${world};
  vec3 transformedNormal = normalMatrix * normal;
#include <shadowmap_vertex>
}
`,
  fragmentPars: /* glsl */ `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
vec3 sunShadowed( vec3 color ) {
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    DirectionalLightShadow s = directionalLightShadows[ 0 ];
    float sun = receiveShadow ? getShadow( directionalShadowMap[ 0 ], s.shadowMapSize, s.shadowIntensity, s.shadowBias, s.shadowRadius, vDirectionalShadowCoord[ 0 ] ) : 1.0;
    float top = max( max( color.r, color.g ), max( color.b, 1e-3 ) );
    vec3 dark = mix( vec3( 1.0 ), color / top, ${f(GOLDEN_LOOK.rich)} ) * ${v3(GOLDEN_LOOK.shade)} * ${f(GOLDEN_LOOK.sun)} + ${f(1 - GOLDEN_LOOK.sun)};
    float lit = mix( 1.0, sun, ${f(GOLDEN_LOOK.shadow)} );
    return color * ( mix( dark, vec3( 1.0 ), lit ) + 4.0 * lit * ( 1.0 - lit ) * ${v3(GOLDEN_LOOK.blush)} * ${f(GOLDEN_LOOK.sun)} );
  #else
    return color;
  #endif
}
`,
}

export const SUN_SHADOW = GOLDEN ? GOLDEN_SUN_SHADOW : NO_SUN_SHADOW

if (GOLDEN) {
  shade(GOLDEN_LOOK)
  shadows()
  TUNE.sun = GOLDEN_LOOK.sun
  TUNE.ambient = 1 - GOLDEN_LOOK.sun
}

/** Where the sun stands from the spot it lights (toon.ts makeLights): the look's own, or the usual one (which the
 *  daylight look turns to its own angles, look.ts). */
export const SUN_AT: V3 = GOLDEN ? GOLDEN_LOOK.sunAt : [5, 10, 7]

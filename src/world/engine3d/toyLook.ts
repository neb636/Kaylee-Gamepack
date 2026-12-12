// The two new directions for the 3D look, to choose between (look.ts: ?look=sunny, ?look=clay). Both have no outlines
// and both give the sun real shadows (shadows.ts), which is what stands a character on the floor and lifts one shape off
// the one behind it. They differ in the light, the color of shade, and how the finished frame is treated (lookPass.ts):
//
//   sunny  A bright afternoon, like a picture-book street. A warm sun low on one side, crisp shadows that fall long and
//          turn cool blue-violet, a blue sky's light from above, rich color, a little sun glow on bright things.
//   clay   A handmade toy set photographed under one big soft lamp. Light wraps far round every shape, shadows are wide
//          and soft and pool under things, shade glows in the shape's own color (pink deepens to rose, never grey), and
//          bright things bloom a little into the air around them.
//
// Like the soft look, both rewrite three.js's toon shading for every MeshToonMaterial at once, so no world changes.
// Every number is here; ?soft=k:v overrides one at load (look.ts) to compare by eye.
import { ShaderChunk, UniformsLib, UniformsUtils } from 'three'
import { LOOK, override, TOY } from './look'
import { TUNE } from './tune'

type V3 = [number, number, number]

export interface ToyLook {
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
  /** The shadow picture's size in pixels, and how soft a shadow's edge is (in its pixels). */
  shadowMap: number
  shadowSoft: number
  /** How many times each pixel looks at the shadow picture (more = smoother soft edges, slower). */
  shadowTaps: number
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
  /** Darker corners (0 = none), tinted, and how much they deepen in each color's own hue. */
  vignette: number
  vignetteTint: V3
  vignetteRich: number
  /** To tune: 1 shows the contact shade alone, 2 the glow alone (?soft=debug:1). */
  debug: number
}

export const TOY_LOOKS: Record<'sunny' | 'clay', ToyLook> = {
  sunny: {
    sun: 0.6,
    sunAt: [9, 9.5, 3.5],
    sunTint: [1.06, 1.0, 0.9],
    edge: [-0.1, 0.5],
    shade: [0.42, 0.45, 0.76],
    rich: 0.45,
    blush: [0.14, 0.05, 0.0],
    sky: [0.94, 0.99, 1.1],
    ground: [1.0, 0.9, 0.82],
    upright: 0.08,
    rim: 0.18,
    rimPower: 3.5,
    rimTint: [1.0, 0.95, 0.8],
    sheen: 0.05,
    sheenPower: 12,
    shadow: 1,
    shadowMap: 2048,
    shadowSoft: 1.6,
    shadowTaps: 8,
    shadowEvery: 1,
    ao: 0.9,
    aoRadius: 0.012,
    aoRange: 2,
    aoTint: [0.5, 0.5, 0.8],
    aoRich: 0.5,
    bloom: 0.14,
    bloomFrom: 0.72,
    saturation: 1.15,
    contrast: 0.28,
    darks: [0.96, 0.97, 1.06],
    brights: [1.02, 1.0, 0.97],
    haze: 0.1,
    hazeColor: [0.86, 0.92, 1.0],
    hazeFrom: 1.3,
    hazeTo: 5,
    samples: 0,
    focus: 0,
    focusFrom: 1.6,
    focusTo: 4,
    vignette: 0.06,
    vignetteTint: [0.55, 0.5, 0.8],
    vignetteRich: 0.3,
    debug: 0,
  },
  clay: {
    sun: 0.58,
    sunAt: [3, 11, 5],
    sunTint: [1.03, 1.0, 0.98],
    edge: [-0.4, 1.0],
    shade: [0.44, 0.3, 0.62],
    rich: 0.9,
    blush: [0.12, 0.05, 0.03],
    sky: [1.06, 1.03, 1.03],
    ground: [0.78, 0.66, 0.86],
    upright: 0.16,
    rim: 0.28,
    rimPower: 3,
    rimTint: [1.0, 0.94, 0.98],
    sheen: 0.07,
    sheenPower: 6,
    shadow: 1,
    shadowMap: 1024,
    shadowSoft: 5,
    shadowTaps: 12,
    shadowEvery: 1,
    ao: 1.1,
    aoRadius: 0.02,
    aoRange: 2,
    aoTint: [0.68, 0.5, 0.78],
    aoRich: 0.7,
    bloom: 0.18,
    bloomFrom: 0.58,
    saturation: 1.14,
    contrast: 0.28,
    darks: [1.0, 0.98, 1.04],
    brights: [1.01, 1.0, 1.0],
    haze: 0.08,
    hazeColor: [0.95, 0.88, 1.0],
    hazeFrom: 1.2,
    hazeTo: 4.5,
    samples: 0,
    focus: 0.8,
    focusFrom: 1.7,
    focusTo: 3.4,
    vignette: 0.3,
    vignetteTint: [0.75, 0.5, 0.8],
    vignetteRich: 0.8,
    debug: 0,
  },
}

/** The numbers of the look on screen (the sunny one's when it's neither, so readers needn't check). */
export const TOY_LOOK: ToyLook = TOY_LOOKS[LOOK === 'clay' ? 'clay' : 'sunny']
if (TOY) override(TOY_LOOK)

const f = (n: number) => n.toFixed(4)
const v3 = (c: V3) => `vec3(${c.map(f).join(', ')})`

/** Rewrites three's toon shading into the look. Runs once, before any shader compiles (toon.ts imports this file). */
function shade(L: ToyLook) {
  ShaderChunk.lights_toon_pars_fragment = /* glsl */ `
varying vec3 vViewPosition;

struct ToonMaterial {
  vec3 diffuseColor;
};

// How much of the sun reaches this pixel past what stands in its way (shadows.ts): 1 in the open, 0 in a shadow.
float toySun = 1.0;

// Which way is up, in view space.
vec3 toyUp() {
  return normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
}

// A light multiplier that deepens a color in its own hue: 1 for white and greys, toward the color's chroma for the rest.
vec3 toyRich( vec3 c, float k ) {
  float top = max( max( c.r, c.g ), max( c.b, 1e-3 ) );
  return mix( vec3( 1.0 ), c / top, k );
}

void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
  float dotNL = dot( geometryNormal, directLight.direction );
  // A shape's own shaded side and a shadow cast on it are one shade: the darker of the two, never both.
  float form = smoothstep( ${f(L.edge[0])}, ${f(L.edge[1])}, dotNL );
  float lit = min( form, mix( 1.0, toySun, ${f(L.shadow)} ) );
  vec3 light = mix( ${v3(L.shade)} * toyRich( material.diffuseColor, ${f(L.rich)} ), ${v3(L.sunTint)}, lit );
  // Light through soft vinyl: a warm band where the light turns to shade, and along a shadow's edge.
  light += 4.0 * lit * ( 1.0 - lit ) * ${v3(L.blush)};
  reflectedLight.directDiffuse += light * directLight.color * BRDF_Lambert( material.diffuseColor );

  // A broad, faint satin sheen (no glossy spot).
  vec3 halfDir = normalize( directLight.direction + geometryViewDir );
  float sheen = pow( saturate( dot( geometryNormal, halfDir ) ), ${f(L.sheenPower)} ) * lit;
  reflectedLight.directDiffuse += sheen * ${f(L.sheen)} * directLight.color * RECIPROCAL_PI;

  // A soft light along the edges the sun reaches (never on floors: they'd glow under a low camera).
  float rim = pow( 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ), ${f(L.rimPower)} );
  rim *= 1.0 - smoothstep( 0.35, 0.85, dot( geometryNormal, toyUp() ) );
  rim *= lit * saturate( dotNL * 0.6 + 0.6 );
  reflectedLight.directDiffuse += rim * ${f(L.rim)} * ${v3(L.rimTint)} * mix( material.diffuseColor, vec3( 1.0 ), 0.35 ) * directLight.color * RECIPROCAL_PI;
}

void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
  float up = dot( geometryNormal, toyUp() );
  vec3 hemi = mix( ${v3(L.ground)} * toyRich( material.diffuseColor, ${f(L.rich * 0.5)} ), ${v3(L.sky)}, up * 0.5 + 0.5 );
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
    if (import.meta.env.DEV) console.warn(`toyLook: three's ${chunk} has changed; the look's shadows need a look`)
    return
  }
  ShaderChunk[chunk] = src.replace(from, to)
}

/**
 * The sun's shadow, our way. Toon materials take it as `toySun` (above) instead of three's "no light at all", so a
 * shadow has the look's shade color; and its edge is softened by looking at the shadow picture several times on a small
 * disc, turned a different way at every pixel (smooth to the eye, no steps), `shadowSoft` pixels wide.
 */
function shadows(L: ToyLook) {
  const taps = Math.max(1, Math.round(L.shadowTaps))
  // A sunflower of points on a disc: evenly spread whatever the count.
  const disc = Array.from({ length: taps }, (_, i) => {
    const r = Math.sqrt((i + 0.5) / taps)
    const a = i * 2.3999632
    return `vec2(${f(Math.cos(a) * r)}, ${f(Math.sin(a) * r)})`
  })
  swap(
    'shadowmap_pars_fragment',
    'float getShadow( sampler2D shadowMap',
    /* glsl */ `float toyDisc( sampler2D shadowMap, vec2 texel, vec3 at ) {
		const vec2 disc[ ${taps} ] = vec2[ ${taps} ]( ${disc.join(', ')} );
		float spin = 6.2831853 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
		float c = cos( spin );
		float s = sin( spin );
		mat2 turn = mat2( c, s, -s, c );
		float sum = 0.0;
		for ( int i = 0; i < ${taps}; i ++ ) sum += texture2DCompare( shadowMap, at.xy + turn * disc[ i ] * texel, at.z );
		return sum * ${f(1 / taps)};
	}

	float getShadow( sampler2D shadowMap`,
  )
  swap('shadowmap_pars_fragment', 'shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );', 'shadow = toyDisc( shadowMap, shadowRadius / shadowMapSize, shadowCoord.xyz );')
  const three = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;'
  swap(
    'lights_fragment_begin',
    three,
    `#ifdef TOON
		toySun = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#else
		${three}
		#endif`,
  )
}

/**
 * For a shader of our own (a map's sea, open water) that should take the sun's shadow too: the pieces to put in it.
 * The material needs `lights: true` and `...toyShadowUniforms()` among its uniforms; its vertex shader TOY_SHADOW.vertexPars
 * before main and TOY_SHADOW.vertex(<the vertex's world position, a vec4>) inside it; its fragment shader
 * TOY_SHADOW.fragmentPars before main, and then `toyShadowed( color )` is the color in the sun's shadow where there is
 * one. Without shadows (the ink and soft looks) all of it compiles to nothing.
 */
export const toyShadowUniforms = () => UniformsUtils.clone(UniformsLib.lights)
export const TOY_SHADOW = {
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
vec3 toyShadowed( vec3 color ) {
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    DirectionalLightShadow s = directionalLightShadows[ 0 ];
    float sun = receiveShadow ? getShadow( directionalShadowMap[ 0 ], s.shadowMapSize, s.shadowIntensity, s.shadowBias, s.shadowRadius, vDirectionalShadowCoord[ 0 ] ) : 1.0;
    float top = max( max( color.r, color.g ), max( color.b, 1e-3 ) );
    vec3 dark = mix( vec3( 1.0 ), color / top, ${f(TOY_LOOK.rich)} ) * ${v3(TOY_LOOK.shade)} * ${f(TOY_LOOK.sun)} + ${f(1 - TOY_LOOK.sun)};
    float lit = mix( 1.0, sun, ${f(TOY_LOOK.shadow)} );
    return color * ( mix( dark, vec3( 1.0 ), lit ) + 4.0 * lit * ( 1.0 - lit ) * ${v3(TOY_LOOK.blush)} * ${f(TOY_LOOK.sun)} );
  #else
    return color;
  #endif
}
`,
}

if (TOY) {
  shade(TOY_LOOK)
  shadows(TOY_LOOK)
  TUNE.sun = TOY_LOOK.sun
  TUNE.ambient = 1 - TOY_LOOK.sun
}

/** Where the sun stands from the spot it lights (toon.ts makeLights): the look's own, or the ink and soft looks' usual. */
export const SUN_AT: V3 = TOY ? TOY_LOOK.sunAt : [5, 10, 7]

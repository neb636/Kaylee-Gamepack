// Picture-book lighting. Each stage picks its own sky and sun when it builds its lights.
// The engine shares the renderer and toon materials with other countries. Apply the
// shader only to participating materials, never to three.js's global shader chunks.
import { MeshToonMaterial, ShaderChunk, UniformsLib, UniformsUtils, type Material } from 'three'
import { override, shade, type LightStyle } from './look'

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
  /** Smoothed edges: 4 = four samples per pixel, the best picture (a slow device still falls back to FXAA, View3D);
   *  0 = FXAA in the finishing pass from the start (about a third cheaper per frame, but it leaves stair-steps on
   *  long, nearly level edges and on soft-contrast ones, like a cream railing on a peach wall). */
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
  sun: 0.66,
  sunAt: [8, 8, 2.6],
  sunTint: [1.12, 1.03, 0.86],
  edge: [-0.25, 0.62],
  shade: [0.15, 0.12, 0.32],
  rich: 0.4,
  blush: [0.1, 0.035, 0.0],
  sky: [1.02, 1.02, 1.08],
  ground: [1.06, 0.92, 0.8],
  upright: 0.06,
  rim: 0.26,
  rimPower: 3,
  rimTint: [1.0, 0.93, 0.74],
  sheen: 0.06,
  sheenPower: 12,
  shadow: 0.94,
  shadowMap: 1536,
  shadowSoft: 3.6,
  shadowEvery: 1,
  ao: 0.9,
  aoRadius: 0.014,
  aoRange: 2,
  aoTint: [0.58, 0.5, 0.7],
  aoRich: 0.5,
  bloom: 0.15,
  bloomFrom: 0.66,
  saturation: 1.04,
  contrast: 0.16,
  darks: [1.0, 0.97, 1.03],
  brights: [1.01, 1.0, 0.99],
  haze: 0.22,
  hazeColor: [0.93, 0.95, 0.96],
  hazeFrom: 1.15,
  hazeTo: 4.5,
  samples: 4,
  focus: 0.32,
  focusFrom: 1.7,
  focusTo: 4,
  glare: 0.13,
  glareTint: [1.0, 0.86, 0.6],
  vignette: 0.05,
  vignetteTint: [0.7, 0.5, 0.7],
  vignetteRich: 0.4,
  debug: 0,
}

// Keep light direction, fill, shadow softness and atmospheric perspective together.
// More sky fill in Nan, with an oblique warm key breaking through the clouds.
// The coasts already fade to their own horizon, so leave most of that depth to their fog.
const styles: Record<LightStyle, GoldenLook> = {
  sunny: GOLDEN_LOOK,
  room: {
    ...GOLDEN_LOOK, sun: 0.53, sunAt: [5.6, 9, 4], shade: [0.26, 0.22, 0.42],
    shadowSoft: 4, haze: 0.07, glare: 0, bloom: 0.09, focus: 0.16,
  },
  monsoon: {
    ...GOLDEN_LOOK, sun: 0.6, sunAt: [8, 9, 2.6], sunTint: [1.14, 1.09, 0.98],
    sky: [0.91, 1.05, 1.24], ground: [0.85, 0.99, 0.94], shade: [0.13, 0.19, 0.4],
    edge: [-0.31, 0.72], rim: 0.32, rimTint: [1, 0.96, 0.82], sheen: 0.09, sheenPower: 17,
    shadowSoft: 4.5, shadowMap: 2048, ao: 1, aoTint: [0.45, 0.53, 0.67],
    haze: 0.27, hazeColor: [0.71, 0.84, 0.89], hazeFrom: 1.12, hazeTo: 3.5,
    darks: [0.9, 0.99, 1.08], brights: [1.02, 1.01, 0.99], contrast: 0.22,
    glare: 0.09, glareTint: [1, 0.94, 0.8], vignette: 0.09, focus: 0.28,
  },
  andaman: {
    ...GOLDEN_LOOK, sunAt: [7, 10, 4], sunTint: [1.12, 1.07, 0.97], sky: [0.94, 1.09, 1.23],
    ground: [0.78, 1.12, 1.14], shade: [0.13, 0.22, 0.39], shadowSoft: 2.6,
    haze: 0.13, hazeColor: [0.65, 0.86, 1], hazeFrom: 1.6, hazeTo: 6.5,
    focus: 0.15, glare: 0.08, bloom: 0.14, darks: [0.9, 1, 1.07],
  },
  gulf: {
    ...GOLDEN_LOOK, sunAt: [6, 11, 4], sunTint: [1.07, 1.03, 0.95], sky: [0.92, 1.06, 1.29],
    ground: [1.11, 1.03, 0.92], shade: [0.16, 0.21, 0.44], shadowSoft: 2.8,
    haze: 0.1, hazeColor: [0.66, 0.85, 1], hazeFrom: 1.5, hazeTo: 6,
    focus: 0.14, glare: 0.055, bloom: 0.09, bloomFrom: 0.78, contrast: 0.12,
  },
  evening: {
    ...GOLDEN_LOOK, sun: 0.42, sunAt: [5, 10, 7], glare: 0, haze: 0, bloom: 0.18,
    sunTint: [1, 1, 1], ground: [1, 1, 1], sky: [1, 1, 1], contrast: 0.08,
  },
  // Christmas Eve: a cool moon, blue snow in the shade, and lights that glow into the dark around them.
  snownight: {
    ...GOLDEN_LOOK, sun: 0.5, sunAt: [-6, 10, 6.5], glare: 0, haze: 0, focus: 0.1,
    sunTint: [0.94, 0.98, 1.16], sky: [0.66, 0.72, 1.06], ground: [0.74, 0.62, 0.92], shade: [0.2, 0.2, 0.5], blush: [0.03, 0.01, 0.05],
    rim: 0.34, rimTint: [0.86, 0.92, 1.25], sheen: 0.08, bloom: 0.5, bloomFrom: 0.8, contrast: 0.14, saturation: 1.1,
    darks: [0.95, 0.95, 1.08], brights: [1.02, 1, 1], vignette: 0.1, vignetteTint: [0.42, 0.4, 0.75], shadowMap: 2048,
  },
}
export const lighting = (style: LightStyle) => styles[style]
for (const settings of Object.values(styles)) override(settings)

const f = (n: number) => n.toFixed(4)
const v3 = (c: V3) => `vec3(${c.map(f).join(', ')})`

function toonShader(L: GoldenLook) {
  return /* glsl */ `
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

// Three normally turns a shadow into zero direct light. Pass visibility to the toon
// shader instead, so a cast shadow and the shaded side of a face are one shade.
const lightBegin = ShaderChunk.lights_fragment_begin.replace(
  'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap',
  'goldSun = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap',
)
// Geometry and rig tests also import the materials in Node, outside Vite.
if (import.meta.env?.DEV && lightBegin === ShaderChunk.lights_fragment_begin) console.warn('Check the directional shadow chunk')

const shaders = new Map<LightStyle, MeshToonMaterial['onBeforeCompile']>()
export function shadeGolden(m: Material, style: LightStyle) {
  if (!(m instanceof MeshToonMaterial) || m.userData.ownLighting) return
  let compile = shaders.get(style)
  if (!compile) {
    const toon = toonShader(styles[style])
    compile = (shader) => {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <lights_toon_pars_fragment>', toon)
        .replace('#include <lights_fragment_begin>', lightBegin)
    }
    shaders.set(style, compile)
  }
  shade(m, style, compile)
}

/**
 * For a shader of our own (a map's sea, open water) that should take the sun's shadow too: the pieces to put in it.
 * The material needs `lights: true` and `...sunShadowUniforms()` among its uniforms; its vertex shader SUN_SHADOW.vertexPars
 * before main and SUN_SHADOW.vertex(<the vertex's world position, a vec4>) inside it; its fragment shader
 * SUN_SHADOW.fragmentPars before main, and then `sunShadowed( color )` is the color in the sun's shadow where there is
 * one. A shader that daylight worlds draw too takes NO_SUN_SHADOW there (water.ts): the same pieces, empty.
 */
export const sunShadowUniforms = () => UniformsUtils.clone(UniformsLib.lights)
export const NO_SUN_SHADOW = {
  vertexPars: '',
  vertex: (_world: string) => '',
  fragmentPars: /* glsl */ `
vec3 sunShadowed( vec3 color ) {
  return color;
}
`,
}
function shadowShader(L: GoldenLook) {
  return {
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
    // Wide oceans extend far past the moving shadow map. Feather its edges.
    vec2 uv = vDirectionalShadowCoord[0].xy / vDirectionalShadowCoord[0].w;
    vec2 edge = min(uv, 1.0 - uv);
    sun = mix(1.0, sun, smoothstep(0.0, 0.08, min(edge.x, edge.y)));
    float top = max( max( color.r, color.g ), max( color.b, 1e-3 ) );
    vec3 dark = mix( vec3( 1.0 ), color / top, ${f(L.rich)} ) * ${v3(L.shade)} * ${f(L.sun)} + ${f(1 - L.sun)};
    float lit = mix( 1.0, sun, ${f(L.shadow)} );
    return color * ( mix( dark, vec3( 1.0 ), lit ) + 4.0 * lit * ( 1.0 - lit ) * ${v3(L.blush)} * ${f(L.sun)} );
  #else
    return color;
  #endif
}
`,
  }
}

export const sunShadow = (style: LightStyle) => shadowShader(styles[style])
export const SUN_SHADOW = sunShadow('sunny')

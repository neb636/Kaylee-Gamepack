import {
  BackSide, DirectionalLight, FloatType, Mesh, NearestFilter, RedFormat, ShaderChunk, ShaderLib, MeshToonMaterial, Vector3,
  WebGLRenderTarget, type Camera, type Material, type Object3D, type Scene, type WebGLRenderer,
} from 'three'

// The study blended two finished sRGB pictures. Shade the same surface both ways in one draw,
// then blend in display space before fog and the shared contact pass. No second world or camera.
const shading = /* glsl */ `
varying vec3 vViewPosition;
struct ToonMaterial { vec3 diffuseColor; };
uniform bool uBoard;
uniform vec3 uSoftSun;
vec3 softLight = vec3(0.0);

#ifdef HAIR_SHINE
// Hair: a soft band of its own color that runs round the head, across strands that fall from the crown, where the
// toys have a round white highlight and a pale edge (which made hair look like molded plastic).
varying vec3 vHairUp;
vec3 hairShine(vec3 c, vec3 n, vec3 eye, vec3 sun) {
  vec3 strand = vHairUp - n * dot(n, vHairUp);
  float slope = length(strand); // 0 on the very top, where strands have no one direction
  vec3 halfway = normalize(sun + eye);
  // Lifted toward the crown, so it sits on the round of the head and not down the straight sides.
  float along = dot(strand / max(slope, 0.001), halfway) + 0.28 * dot(n, halfway);
  float band = pow(max(1.0 - along * along, 0.0), 26.0) * smoothstep(0.1, 0.5, slope);
  // Dark hair needs more of its own color to show a shine than light or painted hair.
  float bright = max(c.r, max(c.g, c.b));
  return band * saturate(dot(n, eye) * 1.4) * (c * mix(1.5, 0.3, smoothstep(0.1, 0.6, bright)) + 0.01);
}
#endif

vec3 dayShade() { return uBoard ? vec3(0.29, 0.29, 0.50) : vec3(0.39, 0.33, 0.45); }
vec3 daySun() { return uBoard ? vec3(1.0, 0.982, 0.944) : vec3(1.0, 1.0, 0.972); }
vec3 dayAmbient() { return uBoard ? vec3(0.956, 1.028, 1.148) : vec3(1.0, 1.028, 1.067); }

// Deepen colors toward their own hue. White and grey keep the lavender shade.
vec3 rich(vec3 c, float k) {
  return mix(vec3(1.0), c / max(max(c.r, c.g), max(c.b, 0.001)), k);
}
float whiteAmount(vec3 c) {
  return smoothstep(0.72, 0.95, min(min(c.r, c.g), c.b));
}
vec3 tint(vec3 c, bool day) {
  return day ? dayShade() * rich(c, 0.41) : vec3(0.52, 0.44, 0.74) * rich(c, 0.55);
}
// A darker contour where a shape turns away from the eye. Fade it out across floors and tables.
vec3 contour(vec3 c, float edge, float up, bool day) {
  float k = day ? 0.32 + 0.09 * whiteAmount(c) : 0.60 + 0.20 * whiteAmount(c);
  k *= pow(edge, 1.8) * (1.0 - smoothstep(0.45, 0.9, up));
  return mix(vec3(1.0), tint(c, day), k);
}

vec3 directToy(vec3 c, vec3 n, vec3 eye, vec3 sun, bool day) {
  float up = dot(n, viewMatrix[1].xyz);
  float edge = 1.0 - saturate(dot(n, eye));
  float d = dot(n, sun);
  vec2 ramp = day ? vec2(-0.24, 0.97) : vec2(-0.25, 0.6);
  float lit = smoothstep(ramp.x, ramp.y, d);
  vec3 shade = mix(tint(c, day), vec3(1.0), lit);
  float band = smoothstep(ramp.x, 0.15, d) * (1.0 - smoothstep(0.15, ramp.y, d));
  shade += band * (day ? vec3(0.085, 0.025, 0.018) : vec3(0.16, 0.07, 0.03));
  shade *= contour(c, edge, up, day);
  #ifdef HAIR_SHINE
    return shade * c + hairShine(c, n, eye, sun) * lit;
  #endif
  float sheen = pow(saturate(dot(n, normalize(sun + eye))), day ? 30.0 : 10.0) * lit;
  float rim = pow(edge, day ? 3.5 : 4.0) * (1.0 - smoothstep(0.35, 0.85, up));
  rim *= mix(0.3, 1.0, lit) * (1.0 - 0.8 * whiteAmount(c));
  vec3 rimColor = mix(c, vec3(1.0), day ? 0.5 : 0.25);
  return shade * c + sheen * (day ? 0.14 : 0.06) + rim * (day ? 0.21 : 0.3) * rimColor;
}

vec3 ambientToy(vec3 c, vec3 n, vec3 eye, bool day) {
  float up = dot(n, viewMatrix[1].xyz);
  vec3 ground = day ? vec3(0.78, 0.80, 1.03) : vec3(0.84, 0.80, 0.93);
  vec3 sky = day ? vec3(1.0, 1.04, 1.11) : vec3(1.04, 1.03, 1.0);
  vec3 hemi = mix(ground * rich(c, day ? 0.205 : 0.275), sky, up * 0.5 + 0.5);
  hemi *= mix(day ? 0.82 : 0.86, 1.0, smoothstep(0.2, 0.85, up));
  return hemi * contour(c, 1.0 - saturate(dot(n, eye)), up, day) * c;
}

// makeLights supplies one sun and ambient at 40/60. Scale their current colors so authored
// changes (sunset, the fire show) carry through both looks. Only daylight gets a cast shadow.
void directDaylight(const in IncidentLight light, const in vec3 pos, const in vec3 n, const in vec3 eye,
  const in vec3 clearcoat, const in ToonMaterial toy, inout ReflectedLight result) {
  #if NUM_DIR_LIGHTS > 0
    #if NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0
      // Keep the lanterns, firelight and flashlight local. They contribute once, at the same
      // brightness in both pictures, and must never add another copy of the sun.
      if (any(notEqual(light.direction, directionalLights[0].direction))) {
        vec3 local = directToy(toy.diffuseColor, n, eye, light.direction, false) * light.color * RECIPROCAL_PI;
        softLight += local;
        result.directDiffuse += local;
        return;
      }
    #endif
    vec3 softDir = normalize(mat3(viewMatrix) * uSoftSun);
    softLight += directToy(toy.diffuseColor, n, eye, softDir, false)
      * directionalLights[0].color * (0.50 / 0.40) * RECIPROCAL_PI;
  #endif
  result.directDiffuse += directToy(toy.diffuseColor, n, eye, light.direction, true)
    * light.color * daySun() * (0.66 / 0.40) * RECIPROCAL_PI;
}
void indirectDaylight(const in vec3 irradiance, const in vec3 pos, const in vec3 n, const in vec3 eye,
  const in vec3 clearcoat, const in ToonMaterial toy, inout ReflectedLight result) {
  softLight += ambientToy(toy.diffuseColor, n, eye, false) * irradiance * (0.50 / 0.60) * RECIPROCAL_PI;
  result.indirectDiffuse += ambientToy(toy.diffuseColor, n, eye, true)
    * irradiance * dayAmbient() * (0.34 / 0.60) * RECIPROCAL_PI;
}
#define RE_Direct directDaylight
#define RE_IndirectDiffuse indirectDaylight
`

const blend = /* glsl */ `
#include <colorspace_fragment>
vec3 softPixel = linearToOutputTexel(vec4(softLight + totalEmissiveRadiance, 1.0)).rgb;
gl_FragColor.rgb = mix(saturate(softPixel), saturate(gl_FragColor.rgb), 0.60);
`

// Three packs the sun's depth into four bytes, then unpacks it at each of the 17 shadow samples per pixel.
// A single float takes the same space and keeps the depth directly. Keep the original kernel, bias and filtering.
// Fall back to three's packed format as a pair if either shader changes or the GPU can't draw to R32F.
const pack = 'packDepthToRGBA( fragCoordZ )'
const unpack = 'unpackRGBAToDepth( texture2D( depths, uv ) )'
const shadows = ShaderChunk.shadowmap_pars_fragment.replace(unpack, 'texture2D( depths, uv ).r')
const canUseFloat = ShaderLib.depth.fragmentShader.includes(pack) && shadows !== ShaderChunk.shadowmap_pars_fragment
const floatShadows = (renderer: WebGLRenderer) => canUseFloat && renderer.extensions.has('EXT_color_buffer_float')
const writeDepth: Material['onBeforeCompile'] = (shader, renderer) => {
  if (floatShadows(renderer)) shader.fragmentShader = shader.fragmentShader.replace(pack, 'vec4( fragCoordZ )')
}
// Let three select the right depth material for cutouts, clipping and displacement before changing its output.
const prepareDepth: Mesh['onBeforeShadow'] = (_renderer, _scene, _camera, sun, geometry, material) => {
  material.onBeforeCompile = writeDepth
  // A painted board's gentle faces all point toward a sun within 45° of vertical. Only
  // back faces cast shadows. The board restores its full index range in onAfterShadow.
  const steep = geometry.userData.steepIndices
  if (steep !== undefined && material.side === BackSide && sun.matrixWorld.elements[9] > Math.SQRT1_2) {
    geometry.setDrawRange(0, steep)
  }
}

// The renderer draws one world at a time. A cached material can travel between a board and a
// walking scene, so update these uniforms at draw time, without recompiling or retaining a scene.
const board = { value: false }
const defaultSun = new Vector3(5, 10, 7)
const softSun = { value: defaultSun.clone() }
const shaded = new WeakSet<MeshToonMaterial>()

/** Marks a toon material as hair, before its first draw: it gets the hair's band of shine instead of the toys' highlight. */
export function asHair(m: MeshToonMaterial) {
  m.userData.hair = true
  return m
}

function shade(m: MeshToonMaterial) {
  if (shaded.has(m)) return
  shaded.add(m)
  // Chain the world's own shader (costumes, snow glints, waving plants).
  const compile = m.onBeforeCompile
  const key = m.customProgramCacheKey()
  const hair = !!m.userData.hair
  m.onBeforeCompile = (shader, renderer) => {
    compile.call(m, shader, renderer)
    shader.uniforms.uBoard = board
    shader.uniforms.uSoftSun = softSun
    if (floatShadows(renderer)) shader.fragmentShader = shader.fragmentShader.replace('#include <shadowmap_pars_fragment>', shadows)
    if (hair) {
      // The mesh's own up, so the band stays with the head when it tips or lies down.
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vHairUp;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvHairUp = normalize(normalMatrix * vec3(0.0, 1.0, 0.0));')
    }
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <lights_toon_pars_fragment>', hair ? `#define HAIR_SHINE\n${shading}` : shading)
      .replace('#include <colorspace_fragment>', blend)
  }
  m.customProgramCacheKey = () => key + (hair ? '|daylight-hair' : '|daylight')
  m.needsUpdate = true
}

const walkingSun = new Vector3(3.6, 10, 7.8)
const mapSun = new Vector3(-7.3, 10, 2.8)
const offset = new Vector3()
const position = new Vector3()
const aboveBoard = new WeakMap<Mesh, boolean>()
const casters = new WeakSet<Object3D>()

/** Only these (and what they hold) cast the sun's shadow in this world. For a wide view that follows one thing, like a
 *  drive: the shadow map covers only a few meters round it, so the hills and trees would cast shadows cut off in odd
 *  shapes at its edge. Everything still receives the caster's shadow. */
export function onlyCasters(world: Object3D, ...roots: Object3D[]) {
  world.userData.daylightCasters = roots
}

/** Before warmup and each draw, include new actors and material swaps. Some scenes, such as
 * the floating board games upstairs, put a second sun on a separate camera layer. */
export function prepareDaylight(world: Object3D, camera: Camera) {
  board.value = !!world.userData.daylightBoard
  softSun.value.copy(defaultSun)
  const only = world.userData.daylightCasters as Object3D[] | undefined
  if (only) for (const root of only) root.traverse((o) => casters.add(o))
  world.traverseVisible((o) => {
    if (o instanceof DirectionalLight && o.layers.test(camera.layers)) {
      // makeLights.follow moves the target every frame. Keep authored angles on the road, at sea and at night.
      const direction = board.value ? mapSun : walkingSun
      offset.subVectors(o.position, o.target.position)
      if (offset.distanceToSquared(defaultSun) < 1e-8) o.position.copy(o.target.position).add(direction)
      else if (offset.distanceToSquared(direction) > 1e-8) softSun.value.copy(offset)
      return
    }
    if (!(o instanceof Mesh)) return
    const m = o.material
    let opaque = false
    if (Array.isArray(m)) {
      let toon = false
      for (const part of m) {
        if (!(part instanceof MeshToonMaterial) || part.userData.ownLighting) continue
        shade(part)
        toon = true
        if (!part.transparent) opaque = true
      }
      if (!toon) return
    } else {
      if (!(m instanceof MeshToonMaterial) || m.userData.ownLighting) return
      shade(m)
      opaque = !m.transparent
    }
    o.onBeforeShadow = prepareDepth
    o.receiveShadow = true
    // Clouds floating above a miniature board should never shade the entire map.
    if (board.value && !aboveBoard.has(o)) aboveBoard.set(o, o.getWorldPosition(position).y >= 1.2)
    o.castShadow = opaque && !(board.value && aboveBoard.get(o)) && (!only || casters.has(o))
  })
}

/** Allocate shadow maps only for the live world. Small offscreen portraits need only the soft shading. */
export function installDaylight(renderer: WebGLRenderer, scene: Scene) {
  const suns: DirectionalLight[] = []
  const half = scene.userData.daylightBoard
  const size = half ?? 4.8
  scene.traverse((sun) => {
    if (!(sun instanceof DirectionalLight)) return
    suns.push(sun)
    const shadow = sun.shadow
    shadow.mapSize.set(1536, 1536)
    if (floatShadows(renderer)) {
      shadow.map = new WebGLRenderTarget(shadow.mapSize.x, shadow.mapSize.y, {
        type: FloatType, format: RedFormat, minFilter: NearestFilter, magFilter: NearestFilter,
      })
    }
    Object.assign(shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.1, far: 30 })
    shadow.camera.updateProjectionMatrix()
    shadow.intensity = half ? 0.48 : 0.54
    shadow.radius = half ? 3.5 : 6
    // (The usual sign with reversed depth too: three.js flips it itself since r187.)
    shadow.bias = -0.00015
    shadow.normalBias = half ? 0.007 : 0.018
    sun.castShadow = true
  })
  return () => {
    for (const sun of suns) sun.shadow.dispose()
  }
}

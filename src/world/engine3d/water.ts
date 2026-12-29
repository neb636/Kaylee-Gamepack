// Open water in the toon look: one big flat plane drawn by a small shader. Krabi uses sunlit shelves, lakes use two bands. Little white
// wave dashes that drift (they're fixed to the world, so going fast makes them stream past: that's how speed reads),
// and haze toward the horizon in the scene's fog color. One draw call however big the bay is.
//
// swell() is the gentle up-and-down every boat on it rides (the plane itself stays flat in the greybox).
//
// With `opacity` below 1 the water lets through what's under it: a still lake shows the mountains' reflection that way
// (a mirrored copy of them below the surface, places/canada/activities/canoe/).
import { Color, Mesh, PlaneGeometry, ShaderMaterial, type ColorRepresentation } from 'three'
import type { Bag } from './dispose'
import { NO_SUN_SHADOW, sunShadow, sunShadowUniforms } from './goldenLook'
import { seaLight } from './seaLight'
import { noiseTexture } from './surface'

const vertexShader = (shadow: typeof NO_SUN_SHADOW) => /* glsl */ `
  varying vec3 vWorld;
  ${shadow.vertexPars}
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
    ${shadow.vertex('w')}
  }
`
const fragmentShader = (shadow: typeof NO_SUN_SHADOW, tropical: boolean) => /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform vec3 uDash;
  uniform vec3 uHaze;
  uniform float uTime;
  uniform float uHazeNear;
  uniform float uHazeFar;
  uniform float uAlpha;
  varying vec3 vWorld;
  ${shadow.fragmentPars}
  ${tropical ? seaLight : ''}
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    vec2 p = vWorld.xz;
    // On warm seas the bottom has long, irregular shelves under the moving surface.
    // (Not called "patch": that's a reserved word in WebGL2's shading language, and the shader would silently fail.)
    float blot = sin(p.x * 0.045 + uTime * 0.05) * sin(p.y * 0.038 - uTime * 0.04) + 0.35 * sin((p.x + p.y) * 0.11);
    ${tropical ? `
    vec4 shelf = texture2D(tBreeze, p * 0.008);
    float sand = smoothstep(-0.7, 0.94, blot + (shelf.r - 0.5) * 1.55);
    vec3 col = mix(uDeep, uShallow, sand);
    col *= 0.88 + 0.25 * shelf.g;
    vec4 dapples = texture2D(tBreeze, p * 0.096 + vec2(0.011, 0.025) * uTime + 0.081 * shelf.rg);
    float caustic = (1.0 - smoothstep(0.0, 0.08, dapples.b)) * smoothstep(0.3, 0.78, dapples.r);
    col += vec3(0.045, 0.13, 0.11) * caustic * sand * (1.0 - smoothstep(13.0, 37.0, distance(p, cameraPosition.xz)));
    col = seaLight(col, vWorld, uHaze, 0.95, uTime);
    ` : `
    vec3 col = mix(uDeep, uShallow, smoothstep(0.34, 0.5, blot));
    // The sky mirrored where she looks along the water, and small stars of sunlight that wink on and off close by.
    // (Sums only, no pictures to read: open water can fill the whole screen.)
    vec3 eye = normalize(cameraPosition - vWorld);
    float low = 1.0 - clamp(eye.y, 0.0, 1.0);
    col = mix(col, uHaze, low * low * low * 0.34);
    vec2 g = p * vec2(1.5, 2.3);
    float h = hash(floor(g) + 17.0);
    float star = 1.0 - smoothstep(0.0, 0.2, length((fract(g) - 0.5) * vec2(1.0, 1.7)));
    col += step(0.8, h) * star * max(0.0, sin(uTime * (1.4 + h * 2.4) + h * 90.0)) * 0.55 * (1.0 - smoothstep(12.0, 40.0, distance(cameraPosition.xz, p)));
    `}
    // Wave dashes: short white strokes in rows, broken up cell by cell, drifting slowly.
    vec2 q = vec2(p.x * 0.7 + uTime * 0.35, p.y * 0.9);
    vec2 cell = floor(q / vec2(3.0, 1.0));
    float on = step(0.86, hash(cell));
    vec2 f = fract(q / vec2(3.0, 1.0));
    float dash = on * step(0.2, f.x) * step(f.x, 0.6) * step(0.4, f.y) * step(f.y, 0.6);
    float dist = distance(cameraPosition.xz, p);
    // Dashes thin out with distance (no shimmering far away).
    dash *= 1.0 - smoothstep(14.0, 42.0, dist);
    ${tropical ? `
    // Tapered wavelets moving past the hull keep the sense of speed while steering.
    vec2 tip = (f - vec2(0.4, 0.5)) * vec2(6.8, 11.0);
    dash = on * (1.0 - smoothstep(0.4, 1.0, dot(tip, tip))) * (1.0 - smoothstep(15.0, 46.0, dist))
      * (0.47 + 0.32 * sin(uTime * 2.7 + cell.y * 13.0));
    ` : ''}
    col = sunShadowed(mix(col, uDash, dash * 0.7));
    float haze = smoothstep(uHazeNear, uHazeFar, dist);
    col = mix(col, uHaze, haze);
    // (Far off it turns solid, so the haze matches the sky's; dashes are never see-through.)
    gl_FragColor = vec4(col, mix(uAlpha, 1.0, max(haze, dash * 0.7)));
    // The colors are linear (like every material's): convert for the screen, as three's own materials do.
    #include <colorspace_fragment>
  }
`

export interface WaterOpts {
  size: number
  deep: ColorRepresentation
  shallow: ColorRepresentation
  haze: ColorRepresentation
  hazeNear: number
  hazeFar: number
  /** Below 1, see-through (default 1: solid). */
  opacity?: number
  /** Sunlit sand shelves, sky reflections and shadows in Krabi. */
  tropical?: boolean
}

export class Water {
  readonly mesh: Mesh
  private mat: ShaderMaterial

  constructor(o: WaterOpts, bag: Bag) {
    const tropical = !!o.tropical
    const shadow = tropical ? sunShadow('andaman') : NO_SUN_SHADOW
    this.mat = bag.add(
      new ShaderMaterial({
        lights: tropical,
        uniforms: {
          ...(tropical && { ...sunShadowUniforms(), tBreeze: { value: noiseTexture() } }),
          uDeep: { value: new Color(o.deep) },
          uShallow: { value: new Color(o.shallow) },
          uDash: { value: new Color('#FFFFFF') },
          uHaze: { value: new Color(o.haze) },
          uTime: { value: 0 },
          uHazeNear: { value: o.hazeNear },
          uHazeFar: { value: o.hazeFar },
          uAlpha: { value: o.opacity ?? 1 },
        },
        vertexShader: vertexShader(shadow),
        fragmentShader: fragmentShader(shadow, tropical),
        transparent: (o.opacity ?? 1) < 1,
      }),
    )
    this.mesh = new Mesh(bag.add(new PlaneGeometry(o.size, o.size)), this.mat)
    this.mesh.rotation.x = -Math.PI / 2
  }

  update(t: number) {
    this.mat.uniforms.uTime.value = t
  }

  /** How see-through it is (when it was made see-through). */
  set opacity(a: number) {
    this.mat.uniforms.uAlpha.value = a
  }

  /** New colors (the bay at sunset). */
  setColors(deep: ColorRepresentation, shallow: ColorRepresentation, haze: ColorRepresentation) {
    const u = this.mat.uniforms
    ;(u.uDeep.value as Color).set(deep)
    ;(u.uShallow.value as Color).set(shallow)
    ;(u.uHaze.value as Color).set(haze)
  }
}

/** The water's gentle rise and fall at a point (meters), so boats bob on it. */
export function swell(x: number, z: number, t: number) {
  return 0.05 * Math.sin(x * 0.21 + t * 1.3) + 0.04 * Math.sin(z * 0.17 - t * 1.1) + 0.02 * Math.sin((x - z) * 0.5 + t * 2.1)
}

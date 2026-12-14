// The Great Wall's golden hour: one low sun for the land and the air round it (like the photos at Jinshanling at
// sunset). Everything the land is made of (the wall, its towers, the ground, the forest, the far ridges and walls) is lit
// here, not by the scene's lights: a face turned to the sun glows gold, one turned away goes lavender, the sky lights
// faces from above and the warm ground bounces a little back up from below. Hou Hou, his friends and the things on the
// walkway keep the scene's own lights (toon.ts), so he always reads bright against the wall.
//
// The air: haze that's gold looking toward the sun and blue-lavender looking away from it, a glow round the sun, and
// mist lying in the valleys, so ridge behind ridge stands out of it in layers (the far ones paler), and shafts of
// light fanning out from the sun through the haze. The sky (sky.ts)
// takes the same haze at its horizon, so the mountains melt into it.
//
// Every material that joins in shares the uniforms in AIR; Land.update sets them for the evening (land.ts).
import { Color, Vector3, type MeshToonMaterial, type WebGLProgramParametersWithUniforms } from 'three'

export const AIR = {
  /** Toward the sun that lights the land (world, unit), and toward the sun (or the moon) in the sky. */
  uSunDir: { value: new Vector3(0, 1, 0) },
  uSunSky: { value: new Vector3(0, 0, 1) },
  /** Two directions square to uSunSky (and to each other) that the shafts' angle round the sun is measured in (setSunSky). */
  uRayA: { value: new Vector3(1, 0, 0) },
  uRayB: { value: new Vector3(0, 1, 0) },
  /** The sun's light on a face square to it, the sky's on a face looking up, the warm bounce on one looking down, and
   *  the lavender that fills the shade. */
  uSunCol: { value: new Color() },
  uSkyAmb: { value: new Color() },
  uGroundAmb: { value: new Color() },
  uShade: { value: new Color() },
  /** The haze looking toward the sun and away from it, and the sun's glow in it. */
  uHazeSun: { value: new Color() },
  uHazeAway: { value: new Color() },
  uGlow: { value: new Color() },
  /** The valley mist: below x m it's thickest, above y m gone; z how thick. */
  uMist: { value: new Vector3(0, 1, 0) },
  /** How dark the parapets' shadows on the walkway are (0 none: the sun has gone down), and how strong the sun's shafts
   *  of light are. */
  uShadowK: { value: 1 },
  uRays: { value: 1 },
}

/** Points the sky's sun (or moon) at d (unit), and the shafts' frame round it with it. */
const UP = new Vector3(0, 1, 0)
export function setSunSky(d: Vector3) {
  AIR.uSunSky.value.copy(d)
  AIR.uRayA.value.crossVectors(d, UP).normalize()
  AIR.uRayB.value.crossVectors(AIR.uRayA.value, d)
}

/** The light and the air, for any shader that joins in (needs `cameraPosition` and, for the haze, three's fog
 *  uniforms). */
export const AIR_GLSL = /* glsl */ `
uniform vec3 uSunDir;
uniform vec3 uSunSky;
uniform vec3 uRayA;
uniform vec3 uRayB;
uniform vec3 uSunCol;
uniform vec3 uSkyAmb;
uniform vec3 uGroundAmb;
uniform vec3 uShade;
uniform vec3 uHazeSun;
uniform vec3 uHazeAway;
uniform vec3 uGlow;
uniform vec3 uMist;
uniform float uRays;
// The toon light: lit (a soft edge where the sun leaves a face), and brighter still square to it. sunK: how much of the
// sun gets there (0 in a shadow or a tower's hall).
vec3 airLight(vec3 albedo, vec3 n, float sunK) {
  float ndl = dot(n, uSunDir);
  float lit = smoothstep(0.0, 0.07, ndl) * sunK;
  float full = smoothstep(0.42, 0.5, ndl) * sunK;
  vec3 amb = mix(uGroundAmb, uSkyAmb, n.y * 0.5 + 0.5);
  return albedo * (amb + uSunCol * (0.62 * lit + 0.38 * full) + uShade * (1.0 - lit));
}
// Shafts of light fanning out from the sun (0..1 at v, round it): brighter and darker spokes by the angle round it.
float airRays(vec3 v) {
  float ang = atan(dot(v, uRayB), dot(v, uRayA));
  float r = 0.5 + 0.3 * sin(ang * 11.0 + 1.3) + 0.2 * sin(ang * 23.0 + 0.4) + 0.15 * sin(ang * 37.0 + 2.2);
  return smoothstep(0.45, 0.95, r) * uRays;
}
// The haze's color looking along v (unit).
vec3 airHazeCol(vec3 v) {
  float mu = dot(v, uSunSky);
  float k = smoothstep(-0.5, 1.0, mu);
  float m = max(mu, 0.0);
  float rays = m > 0.02 && uRays > 0.0 ? airRays(v) : 0.0;
  return mix(uHazeAway, uHazeSun, k * k) + uGlow * (0.45 * pow(m, 8.0) + 0.45 * pow(m, 48.0) + 0.35 * pow(m, 3.0) * rays);
}
// The air between the camera and a point rel (world) from it: extra of the haze's color first (far things), then the
// distance haze (from three's fog near and far, times thin: less on things far off that would vanish in it) and the
// valley mist (by the point's height). (The haze's color is only worked out where there is some: not on the wall
// round her.)
float airHazeF(vec3 rel, float d, float thin, float fogN, float fogF) {
  float f = smoothstep(fogN, fogF, d * thin);
  float y = cameraPosition.y + rel.y;
  float low = (1.0 - smoothstep(uMist.x, uMist.y, y)) * uMist.z * smoothstep(80.0, 700.0, d);
  return 1.0 - (1.0 - f) * (1.0 - low);
}
vec3 airHazeX(vec3 col, vec3 rel, float thin, float extra, float fogN, float fogF) {
  float d = length(rel);
  float f = airHazeF(rel, d, thin, fogN, fogF);
  if (f <= 0.0 && extra <= 0.0) return col;
  vec3 h = airHazeCol(rel / max(d, 1e-3));
  return mix(mix(col, h, extra), h, f);
}
// The haze over something small, worked out once for all of it (in a vertex shader): its color, and how much (a).
vec4 airHazeAt(vec3 rel, float fogN, float fogF) {
  float d = length(rel);
  float f = airHazeF(rel, d, 1.0, fogN, fogF);
  return f > 0.0 ? vec4(airHazeCol(rel / max(d, 1e-3)), f) : vec4(0.0);
}
vec3 airHaze(vec3 col, vec3 rel, float thin, float fogN, float fogF) { return airHazeX(col, rel, thin, 0.0, fogN, fogF); }
`

/** A forest canopy painted on far slopes (the far ridges): crown after crown (cells about `size` m across, each a dome
 *  turned to the light its own way, its own green, now and then gold, orange or pink), dark in the gaps between them;
 *  fading to the slope's own color where a pixel covers several crowns. Changes the color and the normal it's lit by. */
export const CANOPY_GLSL = /* glsl */ `
float canopyH(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void airCanopy(vec2 xz, float size, inout vec3 col, inout vec3 n) {
  vec2 p = xz / size;
  // (Where a pixel covers several crowns it's the slope's own color: nothing to work out.)
  float fw = length(fwidth(p));
  float k = 1.0 - smoothstep(0.25, 0.7, fw);
  if (k <= 0.0) return;
  vec2 i = floor(p);
  vec2 f = fract(p);
  float best = 9.0;
  vec2 cell = vec2(0.0);
  vec2 off = vec2(0.0);
  for (int y = -1; y <= 1; y++)
    for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y));
      vec2 o = vec2(canopyH(i + g), canopyH(i + g + 17.3)) * 0.8 + 0.1;
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < best) {
        best = d;
        cell = i + g;
        off = r;
      }
    }
  float d = sqrt(best);
  float h = canopyH(cell + 5.1);
  vec3 tint = h < 0.05 ? vec3(1.45, 1.15, 0.55) : h < 0.09 ? vec3(1.5, 0.95, 0.55) : h < 0.1 ? vec3(1.55, 1.0, 1.2) : vec3(0.82 + 0.3 * canopyH(cell + 9.7));
  // (Their autumn colours fade with the sun, so the night forest isn't a patchwork.)
  tint = mix(vec3(0.92), tint, 0.35 + 0.65 * uRays);
  float gap = smoothstep(0.4, 0.72, d);
  vec3 dome = normalize(vec3(-off.x * 1.3, 0.75, -off.y * 1.3));
  n = normalize(mix(n, normalize(n + dome - vec3(0.0, 0.75, 0.0) + vec3(0.0, 0.4, 0.0)), k));
  col *= mix(vec3(1.0), tint * (1.0 - 0.34 * gap), k);
}
`

/** The camera-to-vertex vector (world) from a vertex shader's mvPosition (a rotation's inverse is its transpose). */
export const AIR_REL = 'vAirRel = (vec4(mvPosition.xyz, 0.0) * viewMatrix).xyz;'

/** A toon material lit by the golden hour and hazed by the air instead of the scene's lights and fog. `before` runs
 *  first (the material's own patches); `thin`: how much of the distance haze it takes (far things less); `sunK`: a GLSL
 *  expression for how much sun gets to a pixel (a float `airSunK` the patch may set). */
export function airToon<T extends MeshToonMaterial>(m: T, key: string, opts: { before?: (sh: WebGLProgramParametersWithUniforms) => void; thin?: number; extraHaze?: number; canopy?: number } = {}) {
  // The sky, towers and landscape share one moving sun. Keep that lighting through the day/night transition.
  m.userData.ownLighting = true
  const thin = (opts.thin ?? 1).toFixed(3)
  const extra = (opts.extraHaze ?? 0).toFixed(3)
  const canopy = opts.canopy ? `airCanopy(cameraPosition.xz + vAirRel.xz, ${opts.canopy.toFixed(2)}, diffuseColor.rgb, airN);` : ''
  m.onBeforeCompile = (sh) => {
    opts.before?.(sh)
    Object.assign(sh.uniforms, AIR)
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAirRel;')
      .replace('#include <project_vertex>', `#include <project_vertex>\n${AIR_REL}`)
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vAirRel;\nfloat airSunK = 1.0;\nfloat airAO = 1.0;\n${AIR_GLSL}\n${opts.canopy ? CANOPY_GLSL : ''}`)
      .replace(
        '#include <aomap_fragment>',
        `#include <aomap_fragment>
        vec3 airN = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        ${canopy}
        reflectedLight.directDiffuse = airLight(diffuseColor.rgb, airN, airSunK) * airAO;
        reflectedLight.indirectDiffuse = vec3(0.0);`,
      )
      .replace(
        '#include <fog_fragment>',
        `#ifdef USE_FOG
        gl_FragColor.rgb = airHazeX(gl_FragColor.rgb, vAirRel, ${thin}, ${extra}, fogNear, fogFar);
        #endif`,
      )
  }
  m.customProgramCacheKey = () => `wall-air-${key}`
  return m
}

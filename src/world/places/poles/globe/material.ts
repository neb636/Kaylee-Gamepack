// The globe's own toon shading. The engine's toon materials (engine3d/toon.ts) light every face at least as bright as the
// ambient light, which is right for a room but can't show night: here the sun is the only light, so the side away from it
// goes navy, with flat bands in between (day, a soft band, lavender twilight, night). Everything on the globe (the sea
// ice, Antarctica, the friends) uses it, so night falls on them too. One `uSun` is shared by every material.
//
// `soft` is the hub's own look (the films and the goodbye flight keep the flat bands): the light rolls smoothly round the
// ball, the sea is turquoise in the shallows along every coast (earth.ts `coastTexture`) and deeper out, the coasts are
// smooth with a pale beach, and the edge of the world catches a little pink light from the sky.
import { Color, ShaderMaterial, Vector3, type Texture } from 'three'

export const OCEAN = '#7EC8F2'

const vertexShader = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vTint;
  varying vec2 vUv;
  varying float vLat;
  #ifdef SOFT
    varying vec3 vToEye;
  #endif
  void main() {
    vUv = uv;
    #ifdef USE_COLOR
      vTint = color;
    #else
      vTint = vec3(1.0);
    #endif
    // Latitude on the globe itself (its mesh is a unit sphere: the normal is the direction from the center).
    vLat = degrees(asin(clamp(normalize(normal).y, -1.0, 1.0)));
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    #ifdef SOFT
      vToEye = cameraPosition - (modelMatrix * vec4(position, 1.0)).xyz;
    #endif
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uSun;
  #ifdef LAND
    uniform sampler2D uMap;
    uniform vec3 uOcean;
    uniform vec3 uSnow;
    uniform float uSnowN;
    uniform float uSnowS;
    #ifdef SOFT
      uniform sampler2D uCoast;
    #endif
  #endif
  varying vec3 vWorldNormal;
  #ifdef SOFT
    varying vec3 vToEye;
  #endif
  varying vec3 vTint;
  varying vec2 vUv;
  varying float vLat;
  void main() {
    vec3 base = vTint;
    #ifdef LAND
      // The map: land where it's painted (un-premultiplied at the soft coast), ocean where it isn't, and snow on the
      // land past the snow line, which moves with the seasons.
      vec4 painted = texture2D(uMap, vUv);
      #ifdef SOFT
        float w = max(fwidth(painted.a), 0.02);
        float ground = smoothstep(0.5 - w, 0.5 + w, painted.a);
        float shore = texture2D(uCoast, vUv).r;
        vec3 sea = mix(uOcean, vec3(0.50, 0.88, 0.90), smoothstep(0.05, 0.85, shore) * 0.75);
        vec3 soil = painted.rgb / max(painted.a, 0.001);
        // The snow line wanders a little instead of running round like a ruler's.
        float ragged = vLat + 2.2 * sin(vUv.x * 80.0) + 1.2 * sin(vUv.x * 190.0 + 1.0);
        float snow = max(smoothstep(uSnowN - 1.0, uSnowN + 1.0, ragged), smoothstep(uSnowS - 1.0, uSnowS + 1.0, -ragged));
        soil = mix(soil, uSnow, snow);
        soil = mix(soil, vec3(1.0, 0.96, 0.88), smoothstep(0.62, 0.95, shore) * 0.55);
        base = mix(sea, soil, ground);
      #else
      bool land = painted.a > 0.5;
      base = land ? painted.rgb / painted.a : uOcean;
      if (land && (vLat > uSnowN || vLat < -uSnowS)) base = uSnow;
      #endif
    #endif
    float lit = dot(normalize(vWorldNormal), uSun);
    #ifdef SOFT
      float day = smoothstep(-0.12, 0.6, lit);
      vec3 dusk = base * vec3(0.62, 0.57, 0.88);
      vec3 night = base * vec3(0.16, 0.17, 0.40) + vec3(0.04, 0.04, 0.13);
      vec3 c = mix(mix(night, dusk, smoothstep(-0.2, 0.08, lit)), base, day);
      float edge = 1.0 - max(0.0, dot(normalize(vWorldNormal), normalize(vToEye)));
      c = mix(c, vec3(1.0, 0.86, 0.96), pow(edge, 3.0) * (0.12 + 0.4 * day));
    #else
    vec3 c = lit > 0.25 ? base
      : lit > 0.0 ? base * vec3(0.9, 0.88, 0.97)
      : lit > -0.08 ? base * vec3(0.6, 0.55, 0.85)
      : base * vec3(0.12, 0.13, 0.32) + vec3(0.03, 0.03, 0.1);
    #endif
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`

/** The globe's two materials: the painted map, and vertex colors for everything on it (geo.ts parts). With `coast`
 *  (earth.ts `coastTexture`) both get the hub's soft look. */
export function globeMaterials(map: Texture, coast?: Texture) {
  const uSun = { value: new Vector3(0.4, 0.6, 0.7).normalize() }
  const snowN = { value: 62 }
  const snowS = { value: 62 }
  const land = new ShaderMaterial({
    defines: { LAND: '', ...(coast ? { SOFT: '' } : {}) },
    uniforms: { uSun, ...(coast ? { uCoast: { value: coast } } : {}), uMap: { value: map }, uOcean: { value: new Color(OCEAN) }, uSnow: { value: new Color('#FFFFFF') }, uSnowN: snowN, uSnowS: snowS },
    vertexShader,
    fragmentShader,
  })
  const props = new ShaderMaterial({ defines: coast ? { SOFT: '' } : {}, uniforms: { uSun }, vertexColors: true, vertexShader, fragmentShader })
  return {
    land,
    props,
    /** Unit vector toward the sun, in world space. */
    sun: uSun.value,
    /** Latitudes (degrees) past which the land is snowy, north and south. */
    snow: { north: snowN, south: snowS },
    dispose() {
      land.dispose()
      props.dispose()
    },
  }
}

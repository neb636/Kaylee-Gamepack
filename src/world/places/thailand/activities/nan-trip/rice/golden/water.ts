// The farm's water in the golden look: shallow and turquoise over its bed, a net of sunlight wobbling on the bottom, the
// sky and its clouds lying on top (more of them the flatter you look), the far bank standing upside down in it, sun
// sparkles, and Kaylee's ripples bending all of it. Takes the sun's shadows. Same uniforms as the flat water (../water.ts),
// so the paddies fill, muddy and clear the same way.
import { SUN_SHADOW } from '../../../../../../engine3d/goldenLook'

export const goldenWaterVertex = /* glsl */ `
  varying vec3 vWorld;
  ${SUN_SHADOW.vertexPars}
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
    ${SUN_SHADOW.vertex('w')}
  }
`
// (No variable called "patch" or "sample": reserved in WebGL2, the shader would silently fail.)
export const goldenWaterFragment = (ripples: number) => /* glsl */ `
  uniform sampler2D tNoise;
  uniform vec3 uMud;
  uniform float uShine;
  uniform float uTime;
  uniform vec4 uRect;
  uniform vec2 uFlow;
  uniform vec3 uSun;
  uniform vec4 uRip[${ripples}];
  varying vec3 vWorld;
  ${SUN_SHADOW.fragmentPars}

  vec3 skyAt(vec3 d) {
    float up = max(d.y, 0.0);
    vec3 c = mix(vec3(0.93, 0.95, 0.9), vec3(0.35, 0.68, 0.92), smoothstep(0.02, 0.62, up));
    // Clouds, read off the same soft texture, drifting.
    vec2 q = d.xz / (up + 0.28) * 0.16 + vec2(uTime * 0.004, 0.0);
    float cloud = smoothstep(0.52, 0.82, texture2D(tNoise, q).r * 0.75 + texture2D(tNoise, q * 3.1).r * 0.25);
    return mix(c, vec3(1.0, 0.97, 0.92), cloud * 0.85);
  }

  void main() {
    vec2 p = vWorld.xz;
    vec2 f = p - uFlow * uTime;
    // ---- The surface's tilt: two slow swells and fine chop, and the rings she leaves.
    vec4 n1 = texture2D(tNoise, f * 0.23 + vec2(uTime * 0.012, uTime * 0.017));
    vec4 n2 = texture2D(tNoise, f * 0.51 - vec2(uTime * 0.021, uTime * 0.009));
    vec2 tilt = vec2(n1.r - 0.5, n2.r - 0.5) * 0.16 + vec2(n2.g - 0.5, n1.g - 0.5) * 0.05;
    float crest = 0.0;
    for (int i = 0; i < ${ripples}; i++) {
      vec4 r = uRip[i];
      float age = uTime - r.z;
      if (age < 0.0 || age > 1.6) continue;
      vec2 away = p - r.xy;
      float d = length(away);
      float rad = 0.08 + age * 0.62;
      float fade = (1.0 - age / 1.6) * r.w;
      float wave = exp(-pow((d - rad) * 14.0, 2.0)) + 0.5 * exp(-pow((d - rad * 0.6) * 16.0, 2.0));
      crest += wave * fade;
      tilt += away / max(d, 0.02) * wave * fade * 0.5;
    }
    vec3 n = normalize(vec3(tilt.x, 1.0, tilt.y));
    vec3 eye = normalize(vWorld - cameraPosition);

    // ---- What's under it: pale turquoise at the edges, deeper in the middle, the sun's net on the bed.
    float edge = min(min(p.x - uRect.x, uRect.z - p.x), min(p.y - uRect.y, uRect.w - p.y));
    float deep = smoothstep(0.0, 0.75, edge + (n1.r - 0.5) * 0.3);
    vec3 bed = mix(vec3(0.4, 0.82, 0.78), vec3(0.1, 0.6, 0.74), deep);
    vec2 w = f + tilt * 1.4;
    float netA = texture2D(tNoise, w * 0.2 + vec2(uTime * 0.009, 0.0)).b;
    float netB = texture2D(tNoise, w * 0.235 - vec2(0.0, uTime * 0.01) + 0.37).b;
    float net = pow(1.0 - netA, 9.0) * 0.75 + pow(1.0 - netB, 9.0) * 0.6;
    bed += vec3(0.95, 1.0, 0.86) * net * 0.3;

    // ---- What lies on it: the sky, and the far bank upside down along the back edge.
    vec3 r = reflect(eye, n);
    vec3 sky = skyAt(normalize(vec3(r.x, abs(r.y), r.z)));
    float far = p.y - uRect.y + tilt.y * 1.6;
    float bank = 1.0 - smoothstep(0.1, 0.34, far);
    sky = mix(sky, mix(vec3(0.62, 0.42, 0.24), vec3(0.47, 0.62, 0.25), smoothstep(0.08, 0.2, far)), bank * 0.85);
    float face = clamp(dot(-eye, n), 0.0, 1.0);
    float mirror = 0.1 + 0.9 * pow(1.0 - face, 3.2);
    vec3 col = mix(bed, sky, clamp(mirror + bank * 0.25, 0.0, 0.92));

    // ---- Muddy while it fills: brown, with a little of the sky already on it.
    vec3 mud = pow(uMud, vec3(1.0 / 2.2)) * vec3(1.12, 0.96, 0.8) * (0.9 + 0.2 * n1.r);
    col = mix(mix(mud, sky, 0.1) + net * 0.03, col, uShine);

    // ---- The sun's sparkle: short warm glints where a ripple tips toward it.
    vec3 h = normalize(uSun - eye);
    float glint = pow(clamp(dot(normalize(vec3(tilt.x * 3.2 + (n1.g - 0.5) * 0.8, 1.0, tilt.y * 3.2 + (n2.g - 0.5) * 0.8)), h), 0.0, 1.0), 90.0);
    col += vec3(1.0, 0.95, 0.8) * glint * 0.8 * uShine;
    col = mix(col, vec3(1.0), clamp(crest, 0.0, 1.0) * 0.42);

    // ---- Under the bank's edge it's a little darker; right at the edge a thin light line where it laps.
    col *= mix(0.8, 1.0, smoothstep(0.0, 0.16, edge));
    col = mix(col, vec3(0.93, 0.99, 0.95), (1.0 - smoothstep(0.012, 0.035, abs(edge - 0.045 - (n2.r - 0.5) * 0.03))) * 0.5 * uShine);
    // (Worked out in screen colors; three.js turns linear ones into those at the end.)
    col = pow(clamp(col, 0.0, 1.0), vec3(2.2));
    gl_FragColor = vec4(sunShadowed(col), 1.0);
    #include <colorspace_fragment>
  }
`

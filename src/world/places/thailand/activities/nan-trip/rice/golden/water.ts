// The farm's water in the golden look (Nan's rainy season): shallow and silty over its earth bed, the silver-blue sky
// and its soft cloud lying on top like a mirror (more of it the flatter you look, a blush of pink where the silt shows
// through), the far bank standing upside down in it, and Kaylee's ripples bending all of it. Takes the sun's shadows. Same uniforms as the flat water (../water.ts),
// so the paddies fill, muddy and clear the same way.
import { sunShadow } from '../../../../../../engine3d/goldenLook'

const SUN_SHADOW = sunShadow('monsoon')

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
  uniform float uRain;
  uniform vec4 uRect;
  uniform vec2 uFlow;
  uniform vec3 uSun;
  uniform vec4 uRip[${ripples}];
  varying vec3 vWorld;
  ${SUN_SHADOW.fragmentPars}

  vec3 skyAt(vec3 d) {
    float up = max(d.y, 0.0);
    vec3 c = mix(vec3(1.0, 0.92, 0.79), vec3(0.46, 0.71, 0.8), smoothstep(0.05, 0.7, up));
    // The cloud's soft grey lumps, read off the same soft texture, drifting.
    vec2 q = d.xz / (up + 0.28) * 0.16 + vec2(uTime * 0.004, 0.0);
    float cloud = smoothstep(0.45, 0.8, texture2D(tNoise, q).r * 0.75 + texture2D(tNoise, q * 3.1).r * 0.25);
    return mix(c, vec3(0.91, 0.95, 1.0), cloud * 0.8);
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
      vec2 offset = (d - vec2(rad, rad * 0.6)) * vec2(14.0, 16.0);
      float wave = dot(exp(-offset * offset), vec2(1.0, 0.5));
      crest += wave * fade;
      tilt += away / max(d, 0.02) * wave * fade * 0.5;
    }
    // Raindrops: one small expanding ring per cell, offset in time and position.
    // Independent of the finite pool of much larger ripples left by footsteps.
    vec2 cell = floor(p * 1.42);
    vec3 seed = fract(vec3(cell.xyx) * vec3(0.1031, 0.1030, 0.0973));
    seed += dot(seed, seed.yzx + 33.33);
    seed = fract((seed.xxy + seed.yzz) * seed.zyx);
    vec2 drop = fract(p * 1.42) - (seed.xy * 0.38 + 0.31);
    float age = fract(seed.z + uTime * (0.79 + 0.3 * seed.x));
    float radius = length(drop);
    float ring = (radius - age * 0.48) / max(0.018, fwidth(radius));
    float hit = uRain * uShine * (1.0 - smoothstep(0.1, 0.58, age));
    tilt += drop / max(radius, 0.01) * (ring * exp(-ring * ring)) * hit * 0.36;
    crest += exp(-ring * ring) * hit * 1.65;
    vec3 n = normalize(vec3(tilt.x, 1.0, tilt.y));
    vec3 eye = normalize(vWorld - cameraPosition);

    // ---- What's under it: pinkish silt at the edges, a deeper olive-brown in the middle, a faint net of light on the bed.
    float edge = min(min(p.x - uRect.x, uRect.z - p.x), min(p.y - uRect.y, uRect.w - p.y));
    float deep = smoothstep(0.0, 0.75, edge + (n1.r - 0.5) * 0.3);
    vec3 bed = mix(vec3(0.75, 0.57, 0.43), vec3(0.3, 0.39, 0.32), deep);
    vec2 w = f + tilt * 1.4;
    float netA = texture2D(tNoise, w * 0.2 + vec2(uTime * 0.009, 0.0)).b;
    float netB = texture2D(tNoise, w * 0.235 - vec2(0.0, uTime * 0.01) + 0.37).b;
    float net = pow(1.0 - netA, 9.0) * 0.75 + pow(1.0 - netB, 9.0) * 0.6;
    bed += vec3(0.95, 0.95, 0.92) * net * 0.18;

    // ---- What lies on it: the sky, and the far bank upside down along the back edge.
    vec3 r = reflect(eye, n);
    vec3 sky = skyAt(normalize(vec3(r.x, abs(r.y), r.z)));
    float far = p.y - uRect.y + tilt.y * 1.6;
    float bank = 1.0 - smoothstep(0.1, 0.34, far);
    sky = mix(sky, mix(vec3(0.42, 0.34, 0.26), vec3(0.24, 0.4, 0.22), smoothstep(0.08, 0.2, far)), bank * 0.9);
    float face = clamp(dot(-eye, n), 0.0, 1.0);
    float mirror = 0.24 + 0.6 * pow(1.0 - face, 2.0) + 0.27 * (n1.r - 0.5);
    vec3 col = mix(bed, sky, clamp(mirror + bank * 0.25, 0.0, 0.92));

    // ---- Muddy while it fills: brown, with a little of the sky already on it.
    vec3 mud = pow(uMud, vec3(1.0 / 2.2)) * vec3(1.12, 0.96, 0.8) * (0.9 + 0.2 * n1.r);
    col = mix(mix(mud, sky, 0.1) + net * 0.03, col, uShine);

    // ---- A soft sheen where a ripple tips toward the bright part of the cloud (no sun to sparkle).
    vec3 h = normalize(uSun - eye);
    float glint = pow(clamp(dot(normalize(vec3(tilt.x * 3.2 + (n1.g - 0.5) * 0.8, 1.0, tilt.y * 3.2 + (n2.g - 0.5) * 0.8)), h), 0.0, 1.0), 24.0);
    col += vec3(1.0) * glint * 0.53 * uShine;
    col = mix(col, vec3(1.0), clamp(crest, 0.0, 1.0) * 0.42);

    // ---- Under the bank's edge it's a little darker; right at the edge a thin light line where it laps.
    col *= mix(0.8, 1.0, smoothstep(0.0, 0.16, edge));
    col = mix(col, vec3(0.95, 0.95, 0.94), (1.0 - smoothstep(0.012, 0.035, abs(edge - 0.045 - (n2.r - 0.5) * 0.03))) * 0.5 * uShine);
    // (Worked out in screen colors; three.js turns linear ones into those at the end.)
    col = pow(clamp(col, 0.0, 1.0), vec3(2.2));
    gl_FragColor = vec4(sunShadowed(col), 1.0);
    #include <colorspace_fragment>
  }
`

// What's behind the farm in the golden look: the valley of Sapan in the rainy season, ridge behind ridge of deep wet
// forest, each paler and greyer than the one in front, cloud lying along their tops and mist at their feet, under a
// bright break in the storm. The ridges and the sky are one shader on the inside of a big cylinder (sharp at any size, a few
// texture reads a pixel; its cloud drifts with `userData.time`); the mist banks are pictures we work out pixel by pixel
// once (no canvas gradients: they speckle on an iPad, engine3d/softTexture.ts).
import { BackSide, CylinderGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, Sprite, SpriteMaterial, SRGBColorSpace, UnsignedByteType } from 'three'
import type { Bag } from '../../../../../../engine3d/dispose'
import { noiseTexture } from '../../../../../../engine3d/surface'
import { rng } from '../../../../../../engine3d/noise'
import type { V3 } from '../layout'

const R = 60

/** The sky and the far ridges all the way round. Behind the farm (-z) they sit low, so the sky shows over them from the
 *  camera high in front; the other way (the café deck's view) they stand tall. Set `userData.time.value` to the world's
 *  clock (seconds) and the cloud on the ridges creeps along. */
export function farValley(bag: Bag): Mesh {
  const time = { value: 0 }
  const mat = bag.add(
    new ShaderMaterial({
      uniforms: { tNoise: { value: noiseTexture() }, uTime: time },
      vertexShader: /* glsl */ `
        varying vec3 vAt;
        void main() {
          vAt = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tNoise;
        uniform float uTime;
        varying vec3 vAt;
        void main() {
          // Round the valley in whole turns of the texture, so the two ends meet.
          float turn = atan(vAt.x, -vAt.z) / 6.2831853;
          float y = vAt.y;
          float front = smoothstep(0.14, 0.34, abs(turn));
          float foot = mix(-2.6, 2.2, front);
          float tall = mix(1.0, 2.4, front);
          vec3 mist = vec3(0.79, 0.88, 0.93);
          // Broken monsoon cloud. Where the sun reaches through it the bank has a
          // pale honey edge. Work in directions so the light stays put as she turns.
          vec3 dir = normalize(vAt);
          float sun = max(0.0, dot(dir, normalize(vec3(0.95, 0.26, 0.32))));
          float up = (y - foot) / mix(1.0, 3.2, front);
          float lump = texture2D(tNoise, vec2(turn * 5.0 + uTime * 0.0012, y * 0.045)).r * 0.65
            + texture2D(tNoise, vec2(turn * 13.0 - uTime * 0.002, y * 0.11 + 0.3)).r * 0.35;
          vec3 sky = mix(vec3(0.98, 0.91, 0.8), vec3(0.43, 0.68, 0.83), smoothstep(0.8, 6.8, up));
          vec3 cloud = mix(vec3(1.0, 0.98, 0.95), vec3(0.48, 0.58, 0.72), smoothstep(0.43, 0.84, lump));
          vec3 col = mix(sky, cloud, smoothstep(0.30, 0.51, lump));
          col = mix(col, vec3(1.0, 0.94, 0.76), 0.72 * pow(sun, 17.0));
          mist = mix(mist, vec3(1.0, 0.93, 0.82), pow(sun, 6.0) * 0.74);
          // ---- The ridges, far to near, and the cloud lying along each one's top.
          for (int i = 0; i < 4; i++) {
            float k = float(i);
            float h = texture2D(tNoise, vec2(turn * (2.0 + k), 0.13 + k * 0.21)).r - 0.5;
            float bumps = texture2D(tNoise, vec2(turn * (14.0 + k * 8.0), 0.4 + k * 0.17)).r - 0.5;
            // (The near three are forest: their tops are crowns.)
            float crowns = abs(sin(turn * 6.2831853 * (60.0 + k * 11.0) + bumps * 9.0));
            float top = foot + tall * (2.3 - k * 1.05 + h * (2.6 - k * 0.3)) + bumps * 0.5 * tall + crowns * (0.05 + 0.1 * k);
            float px = fwidth(y) * 1.2 + 0.015;
            float in_ = 1.0 - smoothstep(top - px, top + px, y);
            vec3 ridge = k < 0.5 ? vec3(0.46, 0.59, 0.72) : k < 1.5 ? vec3(0.27, 0.49, 0.56) : k < 2.5 ? vec3(0.14, 0.41, 0.38) : vec3(0.16, 0.39, 0.26);
            // Folds and gullies, trees as soft mottling, the tops a little lighter under the white sky; mist at the foot.
            float fold = texture2D(tNoise, vec2(turn * (7.0 + k * 3.0) + y * 0.05, y * 0.11 + k * 0.3)).r - 0.5;
            float trees = texture2D(tNoise, vec2(turn * 30.0, y * 0.5 + turn * 9.0)).r - 0.5;
            ridge *= 1.0 + fold * (0.16 + 0.1 * k) + trees * 0.12 * k;
            ridge += vec3(0.21, 0.16, 0.045) * smoothstep(top - 1.7, top, y) * (0.35 + sun) * (0.55 + fold);
            ridge = mix(mist, ridge, (0.36 + 0.14 * k) + (0.64 - 0.14 * k) * smoothstep(top - 2.2 * tall, top - 0.1, y));
            col = mix(col, ridge, in_);
            // Cloud draped along the ridge: in torn banks over its shoulders, hiding its top here and there.
            float drape = texture2D(tNoise, vec2(turn * (4.0 + k * 3.0) + uTime * (0.0016 + 0.0006 * k), y * 0.08 + k * 0.37)).r;
            drape = drape * 0.7 + texture2D(tNoise, vec2(turn * (19.0 + k * 5.0) + uTime * 0.003, y * 0.3 + k)).r * 0.3;
            float dy = (y - top + (0.24 + 0.26 * k) * tall) / ((0.68 - 0.09 * k) * tall);
            float band = exp(-dy * dy);
            col = mix(col, mist * (0.97 + 0.05 * drape), smoothstep(0.38, 0.66, drape * 0.8 + band * 0.4) * band * (0.78 - 0.16 * k));
          }
          gl_FragColor = vec4(pow(col, vec3(2.2)), 1.0);
          #include <colorspace_fragment>
        }
      `,
      side: BackSide,
      depthWrite: false,
      fog: false,
    }),
  )
  const m = new Mesh(bag.add(new CylinderGeometry(R, R, 60, 64, 1, true)), mat)
  m.position.set(0, 0, -4)
  m.renderOrder = -3
  m.frustumCulled = false
  m.userData.time = time
  return m
}

/** Smooth random hills of 0..1 over a grid, a few sizes stacked (for the mist's soft, torn edges). */
function fbm(seed: number) {
  const hash = (x: number, y: number, o: number) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed * 31 + o, 2246822519)
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296
  }
  const smooth = (t: number) => t * t * (3 - 2 * t)
  const one = (x: number, y: number, o: number) => {
    const ix = Math.floor(x)
    const iy = Math.floor(y)
    const fx = smooth(x - ix)
    const fy = smooth(y - iy)
    const a = hash(ix, iy, o) + (hash(ix + 1, iy, o) - hash(ix, iy, o)) * fx
    const b = hash(ix, iy + 1, o) + (hash(ix + 1, iy + 1, o) - hash(ix, iy + 1, o)) * fx
    return a + (b - a) * fy
  }
  return (x: number, y: number) => one(x, y, 0) * 0.5 + one(x * 2.1, y * 2.1, 1) * 0.28 + one(x * 4.3, y * 4.3, 2) * 0.15 + one(x * 8.7, y * 8.7, 3) * 0.07
}

/** One bank of mist as a picture: long and low, soft and torn at the edges, white on top and a little greyer beneath. */
function mistPicture(seed: number) {
  const W = 256
  const H = 96
  const n = fbm(seed)
  const rand = rng(seed)
  const lift = 0.42 + rand() * 0.1
  const data = new Uint8Array(W * H * 4)
  const clamp = (v: number) => Math.min(1, Math.max(0, v))
  const ss = (a: number, b: number, v: number) => {
    const t = clamp((v - a) / (b - a))
    return t * t * (3 - 2 * t)
  }
  for (let row = 0; row < H; row++)
    for (let x = 0; x < W; x++) {
      const u = x / (W - 1)
      const v = row / (H - 1)
      const fuzz = n(u * 7 + seed, v * 2.6)
      // Thickest along a wavy middle line, thinning out to both ends.
      const mid = lift + (n(u * 2.2, 5.5) - 0.5) * 0.3
      const body = Math.exp(-Math.pow((v - mid) / (0.2 + fuzz * 0.12), 2)) * ss(0, 0.28, u) * ss(1, 0.72, u)
      const a = ss(0.18, 0.62, body * (0.55 + fuzz * 0.9))
      const k = clamp(0.35 + (v - mid) * 1.4 + (fuzz - 0.5) * 0.5)
      const i = (row * W + x) * 4
      const lo = [204, 209, 215]
      const hi = [247, 248, 249]
      for (let c = 0; c < 3; c++) data[i + c] = lo[c] + (hi[c] - lo[c]) * k
      data[i + 3] = a * 255
    }
  const tex = new DataTexture(data, W, H, RGBAFormat, UnsignedByteType)
  tex.colorSpace = SRGBColorSpace
  tex.magFilter = LinearFilter
  tex.minFilter = LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}

/** Mist banks at `spots` ([x, y, z, width]), each in `userData.home` for rice3d.ts to drift. */
export function clouds(bag: Bag, spots: [number, number, number, number][], opacity = 1): Sprite[] {
  const mats = [3, 11, 27].map((seed) => bag.add(new SpriteMaterial({ map: bag.add(mistPicture(seed)), transparent: true, depthWrite: false, fog: false, opacity })))
  return spots.map(([x, y, z, w], i) => {
    const s = new Sprite(mats[i % 3])
    s.position.set(x, y, z)
    s.scale.set(w, w * 0.375, 1)
    s.renderOrder = -2
    s.userData.home = x
    s.raycast = () => {}
    return s
  })
}

/** Where the cloud lies on the ridges: low along the ones behind the farm, higher round the rest of the valley. */
export const SKY_CLOUDS: [number, number, number, number][] = [
  [-18, 0.6, -57, 22],
  [6, 0.1, -59, 16],
  [22, 1.0, -55, 24],
  [-36, 3.5, -44, 22],
  [40, 4.5, -36, 24],
  [30, 9, 38, 28],
  [52, 7, 12, 22],
  [4, 8.5, 54, 28],
  [-34, 8, 40, 26],
]
/** Mist hanging low over the near hills and the valley floor. */
export const LOW_CLOUDS: V3[] = [[16, 2.6, 9], [25, 3.6, 17], [10, 3.0, 15], [30, 2.8, 8], [-15, 2.6, 12], [-26, 2.2, 3]]

// What's behind the farm in the golden look: the valley of Sapan far off in the morning haze, ridge behind ridge, each
// paler and bluer than the one in front, and over them a blue sky with fat sunlit clouds sailing by. The ridges and the
// sky are one shader on the inside of a big cylinder (sharp at any size, a few texture reads a pixel); the clouds are
// pictures we work out pixel by pixel once (no canvas gradients: they speckle on an iPad, engine3d/softTexture.ts).
import { BackSide, CylinderGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, Sprite, SpriteMaterial, SRGBColorSpace, UnsignedByteType } from 'three'
import type { Bag } from '../../../../../../engine3d/dispose'
import { noiseTexture } from '../../../../../../engine3d/surface'
import { rng } from '../../../../../../engine3d/noise'
import type { V3 } from '../layout'

const R = 60

/** The sky and the far ridges all the way round. Behind the farm (-z) they sit low, so the sky shows over them from the
 *  camera high in front; the other way (the café deck's view) they stand tall. */
export function farValley(bag: Bag): Mesh {
  const mat = bag.add(
    new ShaderMaterial({
      uniforms: { tNoise: { value: noiseTexture() } },
      vertexShader: /* glsl */ `
        varying vec3 vAt;
        void main() {
          vAt = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tNoise;
        varying vec3 vAt;
        void main() {
          // Round the valley in whole turns of the texture, so the two ends meet.
          float turn = atan(vAt.x, -vAt.z) / 6.2831853;
          float y = vAt.y;
          float front = smoothstep(0.14, 0.34, abs(turn));
          float foot = mix(-2.6, 2.2, front);
          float tall = mix(1.0, 2.4, front);
          // ---- The sky: warm cream over the ridges, then a clear blue.
          float up = (y - foot) / mix(1.0, 3.2, front);
          vec3 col = mix(vec3(1.0, 0.95, 0.85), vec3(0.75, 0.9, 0.97), smoothstep(0.0, 2.4, up));
          col = mix(col, vec3(0.47, 0.76, 0.95), smoothstep(1.4, 6.5, up));
          // ---- The ridges, far to near.
          for (int i = 0; i < 4; i++) {
            float k = float(i);
            float h = texture2D(tNoise, vec2(turn * (2.0 + k), 0.13 + k * 0.21)).r - 0.5;
            float bumps = texture2D(tNoise, vec2(turn * (14.0 + k * 8.0), 0.4 + k * 0.17)).r - 0.5;
            // (The near two are forest: their tops are crowns.)
            float crowns = abs(sin(turn * 6.2831853 * (60.0 + k * 11.0) + bumps * 9.0));
            float top = foot + tall * (2.3 - k * 1.05 + h * (2.6 - k * 0.3)) + bumps * 0.5 * tall + crowns * (0.05 + 0.1 * k);
            float px = fwidth(y) * 1.2 + 0.015;
            float in_ = smoothstep(top + px, top - px, y);
            vec3 ridge = k < 0.5 ? vec3(0.66, 0.81, 0.88) : k < 1.5 ? vec3(0.6, 0.79, 0.74) : k < 2.5 ? vec3(0.62, 0.8, 0.55) : vec3(0.63, 0.79, 0.42);
            // Sunlit shoulders and shady folds, trees as soft mottling; mist lies at each ridge's foot.
            float fold = texture2D(tNoise, vec2(turn * (7.0 + k * 3.0) + y * 0.05, y * 0.11 + k * 0.3)).r - 0.5;
            float trees = texture2D(tNoise, vec2(turn * 30.0, y * 0.5 + turn * 9.0)).r - 0.5;
            ridge *= 1.0 + fold * (0.14 + 0.1 * k) + trees * 0.1 * k;
            ridge = mix(ridge, ridge * vec3(1.12, 1.06, 0.88), smoothstep(top - 0.9, top, y) * 0.8);
            ridge = mix(vec3(0.95, 0.96, 0.92), ridge, (0.5 + 0.12 * k) + (0.5 - 0.12 * k) * smoothstep(top - 2.2 * tall, top - 0.2, y));
            col = mix(col, ridge, in_);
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
  return m
}

/** One puffy cloud as a picture: balls of cloud heaped up, lit from the upper right, its belly flat and soft. */
function cloudPicture(seed: number) {
  const W = 256
  const H = 128
  const rand = rng(seed)
  const balls = Array.from({ length: 13 }, (_, i) => {
    const t = (i + 0.5) / 13
    const x = 30 + t * (W - 60) + (rand() - 0.5) * 14
    const mid = 1 - Math.abs(t - 0.5) * 2
    const r = 13 + mid * 20 * (0.6 + rand() * 0.6)
    return { x, y: H - 26 - r * 0.45 - mid * 22 * rand(), r }
  })
  const data = new Uint8Array(W * H * 4)
  const clamp = (v: number) => Math.min(1, Math.max(0, v))
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let deep = -99
      let hi = 0
      let nx = 0
      let ny = 0
      // (A little wobble, so the balls' edges aren't circles.)
      const wx = x + Math.sin(y * 0.31 + seed) * 1.6 + Math.sin(y * 0.13 + x * 0.17) * 2
      const wy = y + Math.sin(x * 0.27 + seed * 2) * 1.6 + Math.sin(x * 0.11 - y * 0.19) * 2
      let sum = 0
      for (const b of balls) {
        const dx = wx - b.x
        const dy = wy - b.y
        const d = Math.hypot(dx, dy)
        const inside = b.r - d
        if (inside > deep) deep = inside
        if (inside > 0) {
          // Light from every ball that covers this spot, the nearest ones most: soft seams between them.
          const z = Math.sqrt(b.r * b.r - d * d)
          const w = Math.pow(z, 5)
          nx += (dx / b.r) * w
          ny += (dy / b.r) * w
          hi += (z / b.r) * w
          sum += w
        }
      }
      const i = ((H - 1 - y) * W + x) * 4
      const belly = clamp((H - 20 - y) / 12)
      const a = clamp((deep + 1) / 5) * belly
      const light = sum ? clamp(((nx / sum) * 0.45 - (ny / sum) * 0.75 + (hi / sum) * 0.45) * 0.75 + 0.32) : 0.5
      const low = clamp((y - H * 0.45) / (H * 0.45))
      const k = clamp(light * (1 - low * 0.35))
      const dark = [214, 214, 236]
      const warm = [255, 251, 240]
      for (let c = 0; c < 3; c++) data[i + c] = dark[c] + (warm[c] - dark[c]) * k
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

/** Clouds at `spots` ([x, y, z, width]), each in `userData.home` for rice3d.ts to drift. */
export function clouds(bag: Bag, spots: [number, number, number, number][], opacity = 1): Sprite[] {
  const mats = [3, 11, 27].map((seed) => bag.add(new SpriteMaterial({ map: bag.add(cloudPicture(seed)), transparent: true, depthWrite: false, fog: false, opacity })))
  return spots.map(([x, y, z, w], i) => {
    const s = new Sprite(mats[i % 3])
    s.position.set(x, y, z)
    s.scale.set(w, w / 2, 1)
    s.renderOrder = -2
    s.userData.home = x
    s.raycast = () => {}
    return s
  })
}

/** Where the clouds sail: over the ridges behind the farm, and higher up round the rest of the valley. */
export const SKY_CLOUDS: [number, number, number, number][] = [
  [-15, 1.5, -58, 13],
  [6, 0.9, -60, 9],
  [17, 2.3, -56, 16],
  [-32, 6, -44, 15],
  [38, 7, -36, 18],
  [30, 15, 38, 20],
  [52, 11, 12, 15],
  [4, 14, 54, 18],
  [-34, 13, 40, 17],
]
export const LOW_CLOUDS: V3[] = [[16, 2.6, 9], [25, 3.6, 17], [10, 3.0, 15], [30, 2.8, 8], [-15, 2.6, 12]]

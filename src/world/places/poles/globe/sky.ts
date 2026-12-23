// The sky behind the toy globe: a twilight wash from violet overhead to rose at the bottom, a slow ribbon of polar lights
// and small winking stars, so the globe and its snow globes glow against it instead of sitting on a flat color. Each
// side has its own tint (icy blue up north, lilac down south), and it deepens when the pole in front is in its night.
// One rectangle glued to the screen, drawn first.
import { Color, Mesh, PlaneGeometry, ShaderMaterial, Vector2 } from 'three'
import type { Bag } from '../../../engine3d/dispose'

const SKIES = {
  middle: ['#7E78D8', '#BFA3EE', '#FFC6DF'],
  north: ['#5E8FE0', '#9FBDF6', '#E3D3FA'],
  south: ['#8468CF', '#C29BEA', '#FFBBD6'],
  night: ['#1D1C54', '#3B3585', '#7A5AA8'],
} as const

const goal = new Color()
const dark = new Color()

export class GlobeSky {
  readonly mesh: Mesh
  private mat: ShaderMaterial

  constructor(bag: Bag, side: 'middle' | 'north' | 'south') {
    this.mat = bag.add(
      new ShaderMaterial({
        uniforms: { uTop: { value: new Color(SKIES[side][0]) }, uMid: { value: new Color(SKIES[side][1]) }, uLow: { value: new Color(SKIES[side][2]) }, uTime: { value: 0 }, uSize: { value: new Vector2(1, 1) }, uNight: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position.xy * 2.0, 1.0, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uTop;
          uniform vec3 uMid;
          uniform vec3 uLow;
          uniform float uTime;
          uniform float uNight;
          uniform vec2 uSize;
          varying vec2 vUv;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          void main() {
            float h = vUv.y;
            vec3 col = mix(uLow, uMid, smoothstep(0.0, 0.5, h));
            col = mix(col, uTop, smoothstep(0.42, 1.0, h));
            // The lights: two soft ribbons waving across the upper sky.
            float x = vUv.x * uSize.x / max(uSize.y, 1.0);
            float wave = 0.72 + 0.07 * sin(x * 2.3 + uTime * 0.16) + 0.03 * sin(x * 5.1 - uTime * 0.23);
            float up = h - wave;
            float ribbon = smoothstep(-0.03, 0.03, up) * (1.0 - smoothstep(0.02, 0.27, up)) * (0.72 + 0.28 * sin(x * 13.0 + uTime * 0.5));
            col = mix(col, mix(vec3(0.42, 0.93, 0.80), vec3(1.0, 0.60, 0.82), smoothstep(0.0, 0.2, up)), ribbon * (0.24 + 0.2 * uNight));
            // Stars: one cell in a few holds a soft dot that winks, more of them higher up.
            vec2 p = vUv * uSize / 58.0;
            vec2 cell = floor(p);
            float r = hash(cell);
            vec2 at = 0.25 + 0.5 * vec2(hash(cell + 3.7), hash(cell + 9.2));
            float size = 0.018 + 0.03 * hash(cell + 5.5);
            float star = 1.0 - smoothstep(size * 0.5, size * 1.5, distance(fract(p), at));
            float wink = 0.65 + 0.35 * sin(uTime * (0.8 + r * 1.6) + r * 40.0);
            col = mix(col, vec3(1.0, 0.98, 0.92), star * wink * step(0.52, r) * smoothstep(0.12, 0.65, h) * 0.9);
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }
        `,
        depthWrite: false,
        depthTest: false,
      }),
    )
    this.mesh = new Mesh(bag.add(new PlaneGeometry(1, 1)), this.mat)
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = -20
  }

  setSize(w: number, h: number) {
    ;(this.mat.uniforms.uSize.value as Vector2).set(w, h)
  }

  /** `night`: 0 day .. 1 the pole in front of her is in the dark. */
  tick(dt: number, t: number, side: 'middle' | 'north' | 'south', night: number) {
    const u = this.mat.uniforms
    u.uTime.value = t
    const k = 1 - Math.exp(-dt * 3)
    u.uNight.value += (night - u.uNight.value) * k
    ;[u.uTop, u.uMid, u.uLow].forEach((c, i) => (c.value as Color).lerp(goal.set(SKIES[side][i]).lerp(dark.set(SKIES.night[i]), night * 0.85), k))
  }
}

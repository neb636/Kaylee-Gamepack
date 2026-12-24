// Christmas Eve's sky, one painted dome round the camera: deep blue down to a rosy horizon, stars that twinkle, a big
// round moon, and ribbons of northern lights. And the snow: a box of flakes that travels with the camera, each one
// wrapping round to the other side as it's left behind, so it never runs out and never has to be moved from here.
import { AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, Color, Mesh, Points, ShaderMaterial, SphereGeometry, Vector3, type PerspectiveCamera } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { rng } from './course'

/** What the far hills fade into. */
export const HAZE = '#5A5FAE'
export const MOON = new Vector3(-0.27, 0.165, -0.94).normalize()

export class NightSky {
  readonly dome: Mesh
  readonly snow: Points
  private sky: ShaderMaterial
  private flakes: ShaderMaterial

  constructor(bag: Bag) {
    this.sky = bag.add(new ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uMoon: { value: MOON }, uAurora: { value: 0.55 } },
      side: BackSide, depthWrite: false, fog: false,
      vertexShader: /* glsl */ `varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uTime; uniform vec3 uMoon; uniform float uAurora; varying vec3 vDir;
        float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        void main() {
          vec3 d = normalize(vDir);
          float h = d.y;
          vec3 col = mix(vec3(0.60, 0.45, 0.80), vec3(0.24, 0.27, 0.66), smoothstep(-0.02, 0.2, h));
          col = mix(col, vec3(0.075, 0.09, 0.33), smoothstep(0.16, 0.62, h));
          col = mix(vec3(0.35, 0.37, 0.68), col, smoothstep(-0.1, 0.02, h));
          // Stars: one maybe-star in each small cell of the dome, breathing in its own time.
          vec3 g = d * 62.0;
          vec3 cell = floor(g);
          float r = hash(cell);
          float dist = length(fract(g) - 0.5 - 0.25 * (vec3(hash(cell + 3.1), hash(cell + 7.7), hash(cell + 5.3)) - 0.5));
          float star = step(0.955, r) * (1.0 - smoothstep(0.03, 0.15 + 0.12 * step(0.99, r), dist));
          col += star * smoothstep(0.03, 0.16, h) * (0.65 + 0.35 * sin(uTime * (1.0 + 3.0 * hash(cell + 1.7)) + r * 90.0)) * vec3(1.0, 0.96, 0.85);
          // Northern lights: three curtains, each a bright foot that fades upward, folded by slow waves.
          float az = atan(d.x, -d.z);
          for (int i = 0; i < 3; i++) {
            float f = float(i);
            float line = 0.13 + 0.09 * f + 0.045 * sin(az * (2.3 + f) + uTime * 0.13 + f * 2.0) + 0.025 * sin(az * 6.7 - uTime * 0.21 + f);
            float up = h - line;
            float curtain = smoothstep(-0.014, 0.012, up) * exp(-up * (9.0 - f * 1.5));
            float rays = 0.6 + 0.4 * sin(az * (38.0 + 9.0 * f) + 2.6 * sin(az * 7.0 + uTime * 0.35) + uTime * 0.5);
            float where = 0.35 + 0.65 * smoothstep(-0.5, 0.8, sin(az * 1.6 + f * 2.1 + uTime * 0.06));
            vec3 hue = mix(vec3(0.20, 0.95, 0.68), vec3(0.85, 0.35, 0.95), clamp(up * 5.0 + 0.16 * f, 0.0, 1.0));
            col += uAurora * curtain * rays * where * hue;
          }
          // The moon: a soft wide glow, a cream disc, two pale seas on it.
          float m = max(0.0, dot(d, uMoon));
          col += vec3(0.55, 0.55, 0.8) * pow(m, 60.0) * 0.4 + vec3(1.0, 0.92, 0.78) * pow(m, 420.0) * 0.4;
          float disc = smoothstep(0.9952, 0.9955, m);
          vec3 a = normalize(cross(uMoon, vec3(0.0, 1.0, 0.0)));
          vec3 b = cross(a, uMoon);
          vec2 q = vec2(dot(d, a), dot(d, b)) / 0.095;
          float seas = (1.0 - smoothstep(0.2, 0.42, length(q - vec2(0.3, 0.25)))) + 0.8 * (1.0 - smoothstep(0.12, 0.3, length(q - vec2(-0.3, -0.2)))) + 0.7 * (1.0 - smoothstep(0.05, 0.2, length(q - vec2(0.25, -0.45))));
          col = mix(col, vec3(1.0, 0.95, 0.82) - 0.09 * seas, disc);
          gl_FragColor = vec4(pow(col, vec3(2.2)), 1.0);
          #include <colorspace_fragment>
        }`,
    }))
    this.dome = new Mesh(bag.add(new SphereGeometry(1, 48, 32)), this.sky)
    this.dome.frustumCulled = false
    this.dome.renderOrder = -10

    const R = rng(4242)
    const N = 850
    const at = new Float32Array(N * 3)
    const kind = new Float32Array(N)
    for (let i = 0; i < N; i++) {
      at.set([R(), R(), R()], i * 3)
      kind[i] = R()
    }
    const geo = bag.add(new BufferGeometry())
    geo.setAttribute('position', new BufferAttribute(at, 3))
    geo.setAttribute('kind', new BufferAttribute(kind, 1))
    this.flakes = bag.add(new ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uEye: { value: new Vector3() }, uScale: { value: 600 }, uColor: { value: new Color('#FFFFFF') } },
      transparent: true, depthWrite: false, fog: false, blending: AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime; uniform vec3 uEye; uniform float uScale; attribute float kind; varying float vA;
        void main() {
          vec3 box = vec3(34.0, 20.0, 34.0);
          vec3 p = position * box;
          p.y -= uTime * (0.9 + kind * 0.8);
          p.x += sin(uTime * 0.7 + kind * 40.0) * 0.7;
          p.z += cos(uTime * 0.5 + kind * 70.0) * 0.6;
          p = uEye + mod(p - uEye + box * 0.5, box) - box * 0.5;
          vec4 mv = viewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp((0.05 + 0.055 * kind) * uScale / -mv.z, 1.5, 26.0);
          vA = smoothstep(1.2, 4.0, -mv.z) * (1.0 - smoothstep(12.0, 17.0, -mv.z));
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; varying float vA;
        void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(uColor, vA * 0.75 * (1.0 - smoothstep(0.18, 0.5, d))); }`,
    }))
    this.snow = new Points(geo, this.flakes)
    this.snow.frustumCulled = false
    this.snow.renderOrder = 5
  }

  update(t: number, camera: PerspectiveCamera, h: number, aurora: number) {
    this.sky.uniforms.uTime.value = this.flakes.uniforms.uTime.value = t
    const k = this.sky.uniforms.uAurora
    k.value += (aurora - k.value) * 0.02
    this.dome.position.copy(camera.position)
    this.dome.scale.setScalar(camera.far * 0.9)
    this.flakes.uniforms.uEye.value.copy(camera.position)
    this.flakes.uniforms.uScale.value = h / (2 * Math.tan((camera.fov * Math.PI) / 360))
  }
}

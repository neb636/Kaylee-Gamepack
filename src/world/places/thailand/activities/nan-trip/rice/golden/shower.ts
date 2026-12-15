// A passing sunshower in the valley. The whole shower is one mesh. Drops fall in
// world space so the café roof shelters the family and leaves hide the rain behind them.
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial } from 'three'
import type { Bag } from '../../../../../../engine3d/dispose'
import { rng } from '../../../../../../engine3d/noise'
import { DECK, HUT } from '../layout'

export function shower(bag: Bag) {
  const random = rng(704)
  const seeds: number[] = []
  const corners: number[] = []
  const indices: number[] = []
  for (let i = 0; i < 1450; i++) {
    const x = random() * 29 - 14
    const z = random() * 26 - 13
    if (Math.hypot(x - DECK.x, z - DECK.z) < 2.85 || Math.hypot(x - HUT[0], z - HUT[2]) < 1.7) continue
    const phase = random()
    const first = seeds.length / 3
    for (let v = 0; v < 4; v++) seeds.push(x, phase, z)
    corners.push(-1, 0, 1, 0, -1, 1, 1, 1)
    indices.push(first, first + 1, first + 2, first + 2, first + 1, first + 3)
  }
  const geo = bag.add(new BufferGeometry())
  geo.setAttribute('position', new BufferAttribute(new Float32Array(seeds), 3))
  geo.setAttribute('uv', new BufferAttribute(new Float32Array(corners), 2))
  geo.setIndex(indices)
  const time = { value: 0 }
  const strength = { value: 0 }
  const mat = bag.add(new ShaderMaterial({
    uniforms: { uTime: time, uStrength: strength },
    vertexShader: /* glsl */ `
      uniform float uTime, uStrength;
      varying vec2 vUV;
      varying float vAlpha;
      void main() {
        float seed = fract(position.y * 73.0);
        float fall = fract(position.y + uTime * (0.92 + seed * 0.33));
        vec3 p = vec3(position.x, 8.0 * (1.0 - fall), position.z);
        p.x -= (fall - 0.5) * 0.84;
        p += vec3(0.11, 1.0, 0.035) * uv.y * (0.11 + 0.13 * seed);
        vec4 v = modelViewMatrix * vec4(p, 1.0);
        v.x += uv.x * clamp(-v.z * 0.00062, 0.004, 0.014);
        vAlpha = smoothstep(3.0, 9.0, -v.z) * (1.0 - smoothstep(0.94, 1.0, fall))
          * (0.16 + 0.38 * seed) * uStrength;
        vUV = uv;
        gl_Position = projectionMatrix * v;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUV;
      varying float vAlpha;
      void main() {
        float a = (1.0 - abs(vUV.x)) * (1.0 - vUV.y) * vAlpha;
        gl_FragColor = vec4(0.79, 0.93, 1.0, a);
        #include <colorspace_fragment>
      }
    `,
    transparent: true, depthWrite: false,
  }))
  const mesh = new Mesh(geo, mat)
  mesh.raycast = () => {}
  mesh.frustumCulled = false
  return {
    mesh,
    update(t: number, storyCloud: boolean) {
      time.value = t
      // Leave quiet stretches between showers and give the story's little cloud the stage.
      const k = storyCloud ? 0 : Math.min(1, Math.max(0, 0.52 + 0.74 * Math.sin(t * 0.24 + 0.6)))
      strength.value = k
      mesh.visible = k > 0
      return k
    },
  }
}

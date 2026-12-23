import { Color, Float32BufferAttribute, Mesh, PlaneGeometry, ShaderMaterial } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { merge } from '../../../../../engine3d/geo'
import { noiseTexture } from '../../../../../engine3d/surface'

/** Inward-facing patches on the sky, batched into one draw. The shared island noise
 * breaks up the outline and lights little billows inside each bank. */
export function cumulus(bag: Bag, random: () => number) {
  const patches = []
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + random() * 0.25
    const d = 560 + random() * 300
    const y = 80 + random() * 130
    const size = 16 + random() * 18
    const n = 4 + Math.floor(random() * 3)
    // Keep one roll per billow so the island's seeded trees and rocks stay put.
    const rolls = Array.from({ length: n }, random)
    const patch = new PlaneGeometry(size * (n + 2), size * (2.6 + rolls[0]))
    const seed = [rolls[1], rolls[2]]
    patch.setAttribute('seed', new Float32BufferAttribute([...seed, ...seed, ...seed, ...seed], 2))
    patch.rotateY(a + Math.PI).translate(Math.sin(a) * d, y, Math.cos(a) * d)
    patches.push(patch)
  }
  const material = bag.add(new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: {
      grain: { value: noiseTexture() },
      lightTint: { value: new Color() },
      shadeTint: { value: new Color() },
    },
    vertexShader: /* glsl */ `
      attribute vec2 seed;
      varying vec2 vSeed, vUv;
      void main() {
        vSeed = seed;
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D grain;
      uniform vec3 lightTint, shadeTint;
      varying vec2 vSeed, vUv;
      void main() {
        vec2 p = vUv * 2. - 1.;
        vec2 q = p * vec2(.54, .24) + vSeed;
        vec2 noiseRG = texture2D(grain, q).rg - .5;
        float detail = texture2D(grain, q * 2.7).g - .5;
        float folds = dot(noiseRG, vec2(.44, .2)) + .085 * detail;
        // A broad, level base and an off-centre tower rising out of it.
        float base = .81 - length(vec2(p.x, (p.y + .2) * 2.6));
        vec2 tower = p - vec2(vSeed.x * .66 - .33, .055);
        float crown = .58 - length(tower * vec2(1.48, 1.1));
        float density = max(base, crown) + folds;
        float edge = 1. - smoothstep(.80, 1., max(abs(p.x), abs(p.y)));
        float alpha = smoothstep(-.13, .17, density) * edge;
        float light = smoothstep(-.46, .29, p.y + folds * .7 + .08 * noiseRG.g);
        vec3 shade = mix(shadeTint * .83, lightTint, light);
        gl_FragColor = vec4(shade, .96 * alpha);
        #include <colorspace_fragment>
      }
    `,
  }))
  const mesh = new Mesh(bag.add(merge(patches)), material)
  mesh.userData.castShadow = false
  return mesh
}

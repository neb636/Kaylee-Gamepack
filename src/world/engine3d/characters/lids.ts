// Animate the two existing paintings on their own curved skins. One set of uniforms per eye,
// sharing the species texture. A glance leaves the socket still and the lids pass over the iris.
import { Vector4, type MeshToonMaterial } from 'three'
import type { ExpressionPose } from './expressions'

const lids = /* glsl */ `
  // Coordinates in eye half-heights, with +x always towards the nose.
  vec2 q = (vMapUv - 0.5) * uSocket.x;
  q.y /= 1.0 + max(0.0, -uLids.x);
  float x = q.x / uSocket.y;
  float edge = smoothstep(0.38, 0.99, length(vec2(x, q.y)));
  vec2 uv = 0.5 + (q - uLook.xy * (1.0 - edge)) / uSocket.x;
  vec4 eye = texture2D(map, uv);

  // The soft edge of a raised cheek and the ink edge of the upper lid converge on the
  // same line. For a grin it bows up in the middle. A sigh bows down instead.
  float blink = uLook.w * (1.0 - uLids.z);
  float closeK = uLids.z + blink;
  float bow = (uLids.w - 0.29 * blink) * (0.5 - x*x);
  float seam = bow + uLook.z * x;
  float top = mix(1.21 - max(0.0, uLids.x) - 0.48*x*x + uLook.z*x, seam, closeK);
  float bottom = mix(-1.12 + uLids.y - 0.27*x*x, seam, closeK);
  float closing = smoothstep(0.0, 0.18, closeK);
  float lid = max(smoothstep(0.0, 0.22, uLids.x), closing);
  float aa = clamp(fwidth(q.y), 0.02, 0.22);
  float under = smoothstep(-aa, aa, top - q.y);
  float over = smoothstep(-aa, aa, q.y - bottom);
  float baseAlpha = eye.a;
  eye.a *= mix(1.0, under, lid) * mix(1.0, over, max(closing, smoothstep(0.0, 0.14, uLids.y)));
  eye.a *= 1.0 - smoothstep(0.86, 0.99, closeK);
  float lowerEdge = smoothstep(0.1, 0.33, uLids.y) * (1.0 - smoothstep(bottom, bottom + 0.065 + aa, q.y));
  eye.rgb *= 1.0 - 0.59 * lowerEdge;
  eye.rgb *= 1.0 - lid * 0.25 * smoothstep(top - 0.3, top, q.y);
  // A tapered stroke, with a slightly heavier outer corner. When shut it is the entire eye.
  float endK = 1.0 - smoothstep(0.68, 1.03, abs(x));
  float width = (0.095 - 0.024*x + 0.02*closeK) * sqrt(endK);
  float ink = 1.0 - smoothstep(width - aa, width + aa, abs(q.y - top));
  ink *= lid * smoothstep(0.0, 0.18, endK) * mix(baseAlpha, 1.0, smoothstep(0.25, 0.82, closeK));
  eye.rgb = mix(eye.rgb, vec3(0.027, 0.014, 0.033), ink / max(0.001, ink + eye.a * (1.0 - ink)));
  eye.a += ink * (1.0 - eye.a);
  // A fine reflected edge under a closed lid keeps the curve readable against dark fur.
  float glint = closeK * endK * (1.0 - smoothstep(0.02, 0.095 + aa, abs(q.y - top + width + 0.025)));
  glint *= 0.24 * (1.0 - eye.a);
  eye.rgb = mix(eye.rgb, vec3(1., 0.76, 0.62), glint / max(0.001, eye.a + glint));
  eye.a += glint;
  diffuseColor *= eye;
`

export function movingLids(material: MeshToonMaterial, reach: number, width: number, right: boolean) {
  const socket = { value: [2 * reach, width] }
  const look = new Vector4()
  const shape = new Vector4()
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSocket = socket
    shader.uniforms.uLook = { value: look }
    shader.uniforms.uLids = { value: shape }
    shader.fragmentShader = 'uniform vec2 uSocket; uniform vec4 uLook, uLids;\n' +
      shader.fragmentShader.replace('#include <map_fragment>', lids)
  }
  return {
    pose(p: ExpressionPose) {
      const shut = p.shut + (right ? 0 : p.wink)
      shape.set(p.lid, p.cheek, shut, p.arc * shut)
      look.set(right ? -p.x : p.x, p.y, p.slant, 0)
    },
    blink(open: number) {
      // FaceLife's blink bottoms out at one tenth. Only a stretch still changes the UVs.
      look.w = Math.min(1, Math.max(0, (1 - open) / 0.9))
      return Math.max(1, open)
    },
  }
}

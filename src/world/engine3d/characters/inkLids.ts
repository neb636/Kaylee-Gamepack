// The tiny animal faces use raised dots of ink, sometimes with a separate
// white glint or a moving pupil. Trim all of them at the same curved lid,
// preserving the shape and position of the eye even on a stalk.
import { Mesh, Vector3, type Material, type Object3D } from 'three'
import { P, merge, solid } from '../geo'
import { PAL } from '../toon'
import type { Bag } from '../dispose'
import { Blink } from './blink'

const mask = /* glsl */ `
  float shut = clamp((1. - uAperture) / .9, 0., 1.);
  if (shut > .001) {
    float x = abs(vDot.x) - uDot.x;
    float y = vDot.y - uDot.y;
    float seam = .38 * x*x - .24;
    float upper = mix(1.32 - .28*x*x, seam, shut);
    float lower = mix(-1.25 + .22*x*x, seam, shut);
    float width = .115 * shut;
    if (y > upper + width || y < lower - width) discard;
    if (y > upper - width) diffuseColor.rgb = vec3(.025, .015, .03);
  }
`

export class InkLids {
  private blink = new Blink()
  private aperture = { value: 1 }

  constructor(private radius: number, private halfSpan = 0, private height = 0) {}

  /** Positions are in the same frame as the original geometry. For a
   *  separate wandering iris, add its current offset back before clipping. */
  cover(node: Object3D, bag: Bag, offset = new Vector3()) {
    const dot = new Vector3(this.halfSpan, this.height, 1).divideScalar(this.radius)
    node.traverse((m) => {
      if (!(m instanceof Mesh)) return
      const mat: Material = bag.add(m.material.clone())
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uAperture = this.aperture
        shader.uniforms.uDot = { value: dot }
        shader.uniforms.uOffset = { value: offset }
        const common = 'varying vec2 vDot; uniform vec3 uDot;\n'
        shader.vertexShader = common + 'uniform vec3 uOffset;\n' + shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvDot = (position.xy + uOffset.xy) * uDot.z;',
        )
        shader.fragmentShader = common + 'uniform float uAperture;\n' + shader.fragmentShader.replace(
          '#include <color_fragment>', '#include <color_fragment>\n' + mask,
        )
      }
      m.material = mat
    })
  }

  get open() {
    return this.aperture.value
  }

  pose(open: number) {
    this.aperture.value = open
  }

  update(dt: number, shut = false) {
    this.pose(shut ? 0.1 : this.blink.update(dt))
  }
}

/** Two round ink eyes with a white shine each, at (±x, y, z). */
export const inkDots = (x: number, y: number, z: number, r = 0.03) => [
  P.sphere(r, PAL.ink, { at: [x, y, z] }),
  P.sphere(r, PAL.ink, { at: [-x, y, z] }),
  P.sphere(r * 0.35, '#FFFFFF', { at: [x + r * 0.3, y + r * 0.4, z + r * 0.7] }),
  P.sphere(r * 0.35, '#FFFFFF', { at: [-x + r * 0.3, y + r * 0.4, z + r * 0.7] }),
]

/** The eye detail gets its own material so the curved lids can uncover
 *  even a tiny eye. Keep it out of the outline of the face. */
export function inkEyes(parent: Object3D, bag: Bag, x: number, y: number, z: number, r: number, whites = false) {
  // On very dark skin, a sliver of white behind the iris makes the
  // glance legible. The lid covers the white and both shines together.
  const dots = whites ? [
    ...[-1, 1].map(s => P.sphere(r, '#FFF8F4', { at: [s * x, y, z] }, 12)),
    ...inkDots(x + r * 0.14, y, z + r * 0.36, r * 0.8),
  ] : inkDots(x, y, z, r)
  const pair = solid(merge(dots), bag, false)
  parent.add(pair)
  const lids = new InkLids(r, x, y)
  lids.cover(pair, bag)
  return lids
}

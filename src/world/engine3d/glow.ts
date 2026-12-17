// A line of light round something: pink round what the mouse is over or a song lights up, moonlight round an animal in
// the dark. It is an "inverted hull", a copy of the shape drawn back-faces-only and pushed outward in screen space, so
// the line is about the same number of pixels wide near and far (a little thinner far away). The hull uses welded,
// smoothed normals, so boxes get a continuous line instead of cracks at their corners.
//
// Nothing carries a hull until it first glows. `solid` and `solidMix` (geo.ts) say which shapes can with `canGlow`.
import { BackSide, Color, Mesh, ShaderMaterial, UniformsLib, UniformsUtils, Vector2, BufferGeometry, type Object3D } from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { PAL } from './toon'

/** The line's width in CSS pixels. */
const PX = 1.5
/** The color of the hover highlight, and of anything else that lights up without a color of its own. */
export const GLOW = PAL.hotpink

/** Shared by every glow material: the canvas size in CSS pixels, and the fog. */
const shared = { uRes: { value: new Vector2(1, 1) }, ...UniformsUtils.clone(UniformsLib.fog) }

const vertexShader = /* glsl */ `
  #include <fog_pars_vertex>
  uniform vec2 uRes;
  uniform float uBias;
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    // Slid toward the camera along its own view ray (same spot on screen, only nearer), so a line where one piece
    // rests on another (bangs on the forehead) isn't hidden by the surface it rests on.
    mvPosition.xyz -= normalize(mvPosition.xyz) * uBias;
    vec4 clip = projectionMatrix * mvPosition;
    vec3 n = normalMatrix * normal;
    vec2 dir = (projectionMatrix * vec4(n, 0.0)).xy;
    float len = length(dir);
    dir = len > 1e-5 ? dir / len : vec2(0.0);
    // Thinner lines on things far away, never thicker than PX.
    float w = ${PX.toFixed(2)} * clamp(14.0 / max(clip.w, 1.0), 0.55, 1.0);
    clip.xy += dir * w * 2.0 / uRes * clip.w;
    gl_Position = clip;
    #include <fog_vertex>
  }
`
const fragmentShader = /* glsl */ `
  #include <fog_pars_fragment>
  uniform vec3 uColor;
  void main() {
    gl_FragColor = vec4(uColor, 1.0);
    #include <fog_fragment>
  }
`

const materials = new Map<string, ShaderMaterial>()
/** One material per color and bias, shared by every line that uses it. */
function glowMaterial(color: string, bias: number) {
  const key = `${color}|${bias}`
  let m = materials.get(key)
  if (!m) {
    m = new ShaderMaterial({
      uniforms: { ...shared, uColor: { value: new Color(color) }, uBias: { value: bias } },
      vertexShader,
      fragmentShader,
      side: BackSide,
      fog: true,
    })
    materials.set(key, m)
  }
  return m
}

export interface GlowShape {
  /** The line only goes round the shape's first `count` corners (its index's): a face, not the shine in its eyes. */
  count?: number
  /** Meters the line is drawn nearer the camera than it really is (negative: further). */
  bias?: number
  /** Makes the hull, for a shape whose plain welded copy isn't good enough (a modelled toy's, model.ts). */
  hull?: () => BufferGeometry
}

const shapes = new WeakMap<BufferGeometry, GlowShape>()
/** Says that meshes with this geometry light up when `setGlow` reaches them. */
export function canGlow(geometry: BufferGeometry, shape: GlowShape = {}) {
  shapes.set(geometry, shape)
}

/** A welded snapshot would leave the outline behind a bending limb.
 *  Share its live attributes, keeping the original limit on details. */
export function movingHull(geometry: BufferGeometry) {
  const shape = shapes.get(geometry)
  if (!shape) return
  const follow = (hull: BufferGeometry) => {
    for (const key of ['position', 'normal']) hull.setAttribute(key, geometry.attributes[key])
    hull.index = geometry.index
    hull.setDrawRange(0, shape.count ?? Infinity)
    return hull
  }
  const made = hulls.get(geometry)
  if (made) {
    made.dispose()
    follow(made)
  }
  shape.hull = () => follow(new BufferGeometry())
}

/** The welded copy of a shape (the first `count` corners of it) that its line is drawn from. */
export function weldedHull(geometry: BufferGeometry, count?: number) {
  const g = geometry.clone()
  for (const name of Object.keys(g.attributes)) if (name !== 'position') g.deleteAttribute(name)
  if (count !== undefined && g.index) g.setIndex(Array.from(g.index.array.slice(0, count)))
  const welded = mergeVertices(g, 1e-3)
  g.dispose()
  welded.computeVertexNormals()
  return welded
}

// Worked out at a shape's first glow, shared by every mesh that draws it, and freed with it.
const hulls = new WeakMap<BufferGeometry, BufferGeometry>()
function hullOf(geometry: BufferGeometry, shape: GlowShape) {
  let h = hulls.get(geometry)
  if (!h) {
    const made = shape.hull?.() ?? weldedHull(geometry, shape.count)
    const free = () => {
      geometry.removeEventListener('dispose', free)
      hulls.delete(geometry)
      made.dispose()
    }
    geometry.addEventListener('dispose', free)
    hulls.set(geometry, (h = made))
  }
  return h
}

const lines = new WeakMap<Mesh, Mesh>()

/** Lights up everything under `root` that can glow, in `color`; null puts it out. */
export function setGlow(root: Object3D, color: string | null) {
  const lit: [Mesh, GlowShape][] = []
  root.traverse((o) => {
    const shape = o instanceof Mesh && shapes.get(o.geometry)
    if (shape) lit.push([o as Mesh, shape])
  })
  for (const [mesh, shape] of lit) {
    let line = lines.get(mesh)
    if (!line) {
      if (color === null) continue
      line = new Mesh(hullOf(mesh.geometry, shape))
      // A tap that hits the line hits the shape too.
      line.raycast = () => {}
      line.onBeforeRender = (renderer) => void renderer.getSize(shared.uRes.value)
      lines.set(mesh, line)
      mesh.add(line)
    }
    line.visible = color !== null
    if (color !== null) line.material = glowMaterial(color, shape.bias ?? 0)
  }
}

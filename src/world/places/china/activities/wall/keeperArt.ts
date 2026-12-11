// Paint gradients into the vertices and batch all the pieces that move together.
import { CatmullRomCurve3, Color, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, SphereGeometry, TubeGeometry, Vector3, type BufferGeometry } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Bag } from '../../../../engine3d/dispose'

type Point = [number, number, number]
type Paint = (p: Vector3, t: number) => Color
const constant = (c: Color) => () => c
export const gold = '#ffb02e'
export const cream = '#fff0bd'
export const peach = '#ffb084'
export const red = '#e82936'
export const mix = (a: string, b: string, k: number) => new Color(a).lerp(new Color(b), Math.max(0, Math.min(1, k)))
export const fur: Paint = p => mix('#d75a13', '#ffcb43', 0.56 + p.y * 0.46)

export function joint(parent: Group, ...at: Point) {
  const g = new Group()
  parent.add(g)
  g.position.set(...at)
  return g
}

export class Sculpt {
  private pieces: BufferGeometry[] = []
  constructor(private bag: Bag) {}

  private paint(g: BufferGeometry, color: string | Paint, shape?: (p: Vector3, t: number) => void) {
    const { position, uv } = g.attributes
    const paint = typeof color === 'string' ? constant(new Color(color)) : color
    const colors = new Float32Array(position.count * 3)
    const p = new Vector3()
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i)
      const t = uv.getX(i)
      paint(p, t).toArray(colors, i * 3)
      if (shape) {
        shape(p, t)
        position.setXYZ(i, p.x, p.y, p.z)
      }
    }
    if (shape) g.computeVertexNormals()
    g.setAttribute('color', new Float32BufferAttribute(colors, 3))
    this.pieces.push(g)
    return g
  }

  oval(at: Point, radii: Point, paint: string | Paint, angle = 0, segments = 24, shape?: (p: Vector3) => void) {
    return this.paint(new SphereGeometry(1, segments, segments / 2), paint, shape)
      .scale(...radii).rotateZ(angle).translate(...at)
  }

  // A bent lock, limb or cord. Interpolate a list of radii along its length.
  stroke(points: Point[], widths: number[], paint: string | Paint, sides = 10, steps = 0) {
    const path = new CatmullRomCurve3(points.map(p => new Vector3(...p)))
    const n = steps || Math.max(14, points.length * 3)
    const centers = path.getSpacedPoints(n)
    return this.paint(new TubeGeometry(path, n, 1, sides), paint, (p, t) => {
      const u = t * (widths.length - 1)
      const i = Math.min(Math.floor(u), widths.length - 2)
      const r = widths[i] + (widths[i + 1] - widths[i]) * (u - i)
      p.lerp(centers[Math.round(t * n)], 1 - r)
    })
  }

  finish(parent: Group, metal = false) {
    const geo = this.bag.add(mergeGeometries(this.pieces))
    this.pieces = []
    const mat = this.bag.add(new MeshStandardMaterial({ vertexColors: true, roughness: metal ? 0.28 : 0.83, metalness: metal ? 0.24 : 0 }))
    const mesh = new Mesh(geo, mat)
    parent.add(mesh)
    return mesh
  }
}

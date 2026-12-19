// Samet uses the golden look's actual leaves, but merges them into its see-through scenery tiles.
// Fold the instancing tint into vertex colors and give the paper-thin leaves a back in the index.
import { BufferAttribute, BufferGeometry, Color, Float32BufferAttribute } from 'three'
import { crown, daisy, tuft } from '../../../../../engine3d/foliage'
import { bake, merge, P, tint } from '../../../../../engine3d/geo'
import { leafBlob } from '../../../../../engine3d/plants'
import type { Ground } from './scenery'

function colored(g: BufferGeometry, shade: string) {
  const { color, tint } = g.attributes
  const c = new Color(shade)
  for (let i = 0; i < color.count; ++i) {
    if (tint.getX(i)) color.setXYZ(i, color.getX(i) * c.r, color.getY(i) * c.g, color.getZ(i) * c.b)
  }
  g.deleteAttribute('tint')
  g.deleteAttribute('sway')
  return g
}

function leaves(g: BufferGeometry, shade: string) {
  colored(g, shade)
  const front = g.index!.array
  const both = new Uint16Array(front.length * 2)
  both.set(front)
  for (let i = 0; i < front.length; ++i) both[front.length + i] = front[front.length - i - 1]
  g.setIndex(new BufferAttribute(both, 1))
  return g
}

/** A distant bush keeps its shading and flower clusters at both lower resolutions. */
function distantBush(x: number, y: number, z: number, r: number, far: boolean) {
  const seed = Math.round(x * 431 + z * 947)
  const color = '#48A565'
  const g = leafBlob(r, color, [x, y, z], [1, 0.76, 0.95], seed, far ? [6, 4] : [9, 6])
  g.deleteAttribute('tint')
  const top = new Color(color).multiplyScalar(1.23)
  const base = new Color(color).multiply(new Color('#93BDB3'))
  const c = new Color()
  return tint(g, (_, h) => c.copy(base).lerp(top, 0.5 + (h - y) / (2 * r * 0.76)))
}

/** A spray of bougainvillea. Each blossom has three folded pink bracts and a tiny cream flower. */
function flowers(pink: string) {
  // One fold up the middle of each bract, blushing out to the edges.
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute([
    0, 0, 0, -0.104, 0.078, 0.117, -0.094, 0.118, 0.181, 0, 0.116, 0.242,
    0.093, 0.114, 0.18, 0.105, 0.08, 0.117, 0, 0.04, 0.153,
  ], 3))
  const faces = [0, 1, 6, 1, 2, 6, 2, 3, 6, 3, 4, 6, 4, 5, 6, 5, 0, 6]
  g.setIndex(faces)
  g.computeVertexNormals()
  g.setIndex([...faces, ...faces.reverse()])
  const base = new Color('#CC175D'), edge = new Color('#FFB7CA'), col = new Color(pink)
  tint(bake(g, pink, {}, true), (_, y, z) => z === 0 ? base : y > 0.11 ? edge : col)
  return merge([g, g.clone().rotateY(2.094), g.clone().rotateY(-2.094), P.sphere(0.054, '#FFF6C3', { at: [0, 0.061, 0] }, 6)])
}

export function bushGeo(R: () => number, x: number, y: number, z: number, s: number) {
  const mid = [distantBush(x, y + 0.55 * s, z, s, false)]
  const far = [distantBush(x, y + 0.55 * s, z, s, true)]
  const out = [colored(crown([
    { at: [0, 0.49, 0], r: 0.84, s: [1.06, 0.7, 0.97] },
    { at: [-0.29, 0.81, -0.12], r: 0.51, s: [1, 0.84, 1] },
  ], { leaf: 0.36, fine: true, leafBacks: true, cover: 1.06, inset: 0.115, seed: Math.round(41 + x * 203 + z * 409) }), '#48A565')]
  const bracts = ['#FF2979', '#ED3484', '#FF689E'].map(flowers)
  for (let j = 0; j < 6; j++) {
    const a = j * Math.PI / 3 + R() * 0.6
    const rise = R() * 0.275
    // All three meshes share the same six sprays without advancing the island seed again.
    const r = (0.82 - rise * 0.55) * s
    const spray = (segments: number) => P.sphere(0.32 * s, j % 2 ? '#FF4885' : '#FF70A0',
      { at: [x + Math.sin(a) * r, y + (0.87 + rise) * s, z + Math.cos(a) * r], scale: [1, 0.7, 1] }, segments)
    mid.push(spray(6))
    far.push(spray(4))
    const cluster: BufferGeometry[] = [P.sphere(0.209, '#3B8B55', { at: [0, -0.124, -0.097], scale: [1.22, 1.16, 1.16] }, 7)]
    for (let k = 0; k < 3; k++) {
      const f = bracts[(k + j) % 3].clone()
      const t = 0.96 + 0.27 * Math.cos(k * 2.1 + j)
      cluster.push(f.scale(t, t, t).rotateY(k * 2.4).rotateX(0.45 + k * 0.34)
        .translate((k - 1) * 0.164, 0.07 * Math.cos(k * 2.6), k === 1 ? 0.128 : -0.025))
    }
    out.push(merge(cluster).translate(0, 0.83 + rise, 0.82 - rise * 0.55).rotateY(a))
  }
  for (const [i, f] of bracts.entries())
    out.push(f.rotateY(i * 1.8).translate(-0.3 + Math.sin(i * 2.094) * 0.162, 1.207, -0.12 + Math.cos(i * 2.094) * 0.16))
  return { near: out.map(g => g.scale(s, s, s).translate(x, y, z)), mid, far }
}

/** Low, soft ground cover. Keep the walking lane clear and follow the grade under each spray. */
export function duneGrass(R: () => number, ground: Ground, x: number, z: number, grass: boolean) {
  const parts: BufferGeometry[] = []
  for (let j = 0; j < 3; j++) {
    const a = R() * 2 * Math.PI
    const r = j * (grass ? 0.62 : 0.22)
    const px = x + r * Math.cos(a)
    const pz = z + r * Math.sin(a)
    const seed = Math.floor(R() * 10000)
    const h = (grass ? 0.38 : 0.29) * (1.29 - 0.22 * j + R() * 0.44)
    if (ground.surfaceAt(px, pz) !== (grass ? 'grass' : 'sand')) continue
    const green = grass ? ['#67BA52', '#94CC59', '#6DBF62'][j] : ['#9CCA60', '#B5D965', '#8CC46B'][j]
    parts.push(leaves(tuft(seed, j === 0 ? 11 : 7), green).scale(h * 1.45, h, h * 1.45)
      .translate(px, ground.heightAt(px, pz) - 0.06, pz))
  }
  if (grass && R() < 0.5) {
    const col = ['#FFF9D8', '#FFCB46', '#FF85AC'][Math.floor(R() * 3)]
    for (let k = 0; k < 3; k++) {
      const px = x + Math.cos(k * 2.4) * 0.27
      const pz = z + Math.sin(k * 2.4) * 0.27
      const size = 0.52 - k * 0.085
      parts.push(leaves(daisy(5), k === 1 ? '#FFFEF4' : col).scale(size * 0.82, size, size * 0.82)
        .rotateY(k * 2.5).translate(px, ground.heightAt(px, pz) - 0.025, pz))
    }
  }
  return parts
}

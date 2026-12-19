// Samet uses the golden look's actual leaves, but merges them into its see-through scenery tiles.
// Fold the instancing tint into vertex colors and give the paper-thin leaves a back in the index.
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Quaternion, Vector3 } from 'three'
import { blade, crown, daisy, tuft } from '../../../../../engine3d/foliage'
import { bake, merge, P, tint, type V3 } from '../../../../../engine3d/geo'
import { leafBlob } from '../../../../../engine3d/plants'
import { palmRadius, palmTrunk, up, xf } from '../../../trip/plants'
import type { Ground } from './scenery'

export type Detail = 'near' | 'mid' | 'far'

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

/** Full crowns at the roadside, a rumpled, softly graded silhouette on the hills. */
export function canopy(x: number, y: number, z: number, r: number, scale: V3, color: string, close: boolean, detail: Detail = 'near') {
  const seed = Math.round(x * 431 + z * 947)
  if (close && detail === 'near')
    return colored(crown([{ at: [0, 0, 0], r: 1, s: scale }], { leaf: 0.51, seed, cover: 0.82, leafBacks: true, inset: 0.21 }), color)
      .scale(r, r, r).translate(x, y, z)
  const g = leafBlob(r, color, [x, y, z], scale, seed, detail === 'far' ? [6, 4] : [9, 6])
  g.deleteAttribute('tint')
  const top = new Color(color).multiplyScalar(1.23)
  const base = new Color(color).multiply(new Color('#93BDB3'))
  const c = new Color()
  return tint(g, (_, h) => c.copy(base).lerp(top, 0.5 + (h - y) / (2 * r * scale[1])))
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

export function bushGeo(R: () => number, x: number, y: number, z: number, s: number, detail: Detail = 'near') {
  if (detail !== 'near') {
    const out = [canopy(x, y + 0.55 * s, z, s, [1, 0.76, 0.95], '#48A565', false, detail)]
    for (let j = 0; j < 6; j++) {
      const a = j * Math.PI / 3 + R() * 0.6
      const rise = R() * 0.275
      const r = (0.82 - rise * 0.55) * s
      out.push(P.sphere(0.32 * s, j % 2 ? '#FF4885' : '#FF70A0',
        { at: [x + Math.sin(a) * r, y + (0.87 + rise) * s, z + Math.cos(a) * r], scale: [1, 0.7, 1] }, detail === 'mid' ? 6 : 4))
    }
    return out
  }
  const out = [colored(crown([
    { at: [0, 0.49, 0], r: 0.84, s: [1.06, 0.7, 0.97] },
    { at: [-0.29, 0.81, -0.12], r: 0.51, s: [1, 0.84, 1] },
  ], { leaf: 0.36, fine: true, leafBacks: true, cover: 1.06, inset: 0.115, seed: Math.round(41 + x * 203 + z * 409) }), '#48A565')]
  const bracts = ['#FF2979', '#ED3484', '#FF689E'].map(flowers)
  // Keep the six seeded sprays independent of the number of flowers on each.
  for (let j = 0; j < 6; j++) {
    const a = j * Math.PI / 3 + R() * 0.6
    const rise = R() * 0.275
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
  return out.map(g => g.scale(s, s, s).translate(x, y, z))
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

/** Each curved frond is one connected blade with a light rib and split, swept-back edges. */
function frond(k: number, droop: number, detail: Detail) {
  const g = leaves(blade({ len: 3.22, wide: 1.22, lift: k % 2 ? 0.53 : 0.86, droop: droop + 0.94,
    seed: k + 5, seg: detail === 'near' ? 16 : detail === 'mid' ? 6 : 4, thin: detail === 'far', color: ['#80C951', '#36A55B', '#67C759', '#45B367'][k % 4], rib: '#D2E578' }), '#FFFFFF')
  if (detail !== 'near') return g
  const { position: p } = g.attributes
  // The blade has a row of vertices across each vein. Leave the center intact.
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    if (Math.abs(x) < 0.11) continue
    const cut = Math.floor(i / 6) % 2 === 0
    const reach = cut ? 0.53 + 0.18 * Math.sin(i) : 1
    const spread = reach * Math.abs(x)
    p.setXYZ(i, x * reach, p.getY(i) - 0.76 * spread, p.getZ(i) + 0.71 * spread)
  }
  return g
}

/** Use the same joints as the climbing animals. The leaf scars are bands of color on the trunk. */
export function palmFromTrunk(R: () => number, pts: Vector3[], detail: Detail = 'near') {
  const parts: BufferGeometry[] = []
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1]
    // Three leaf scars per joint, sharing vertices instead of stacking capped cylinders.
    const wood = new Color(i % 2 ? '#DBA675' : '#D39865')
    const dark = new Color('#A46B4C')
    const axis = b.clone().sub(a)
    const length = axis.length() + 0.02 // Overlap the open ends at the bends.
    if (detail !== 'near') {
      const trunk = new CylinderGeometry(palmRadius(i, 1), palmRadius(i), length, 6, 1, true)
      parts.push(xf(bake(trunk, wood, {}, true), a.clone().lerp(b, 0.5), new Quaternion().setFromUnitVectors(up, axis.normalize())))
      continue
    }
    const segment = new CylinderGeometry(palmRadius(i, 1), palmRadius(i), length, 8, 12, true)
    const p = segment.attributes.position
    for (let j = 0; j < p.count; j++) {
      const row = Math.floor(j / 9)
      const t = (Math.floor(row / 4) + [0, 0.79, 0.91, 0.97][row % 4]) / 3
      const radius = row % 4 === 2 ? 1.055 : 1
      p.setXYZ(j, p.getX(j) * radius, (0.5 - t) * length, p.getZ(j) * radius)
    }
    const g = tint(bake(segment, wood, {}, true), (_, __, ___, j) => Math.floor(j / 9) % 4 === 2 ? dark : wood)
    parts.push(xf(g, a.clone().lerp(b, 0.5), new Quaternion().setFromUnitVectors(up, axis.normalize())))
  }
  const top = pts[pts.length - 1]
  const spin = R() * Math.PI
  parts.push(P.sphere(0.35, '#748B42', { at: top.toArray() }, 9))
  for (let k = 0; k < 8; k++)
    parts.push(frond(k, 0.55 + (k % 2) * 0.35 + R() * 0.2, detail).rotateY(spin + k * Math.PI / 4).translate(top.x, top.y, top.z))
  if (detail === 'far') return parts
  for (let k = 0; k < 5; k++) {
    const a = spin + k * Math.PI * 0.4
    parts.push(P.sphere(0.239, k % 2 ? '#A6C843' : '#D2C74A', { at: [top.x + Math.sin(a) * 0.32, top.y - 0.24, top.z + Math.cos(a) * 0.32], scale: [1, 1.24, 1] }, detail === 'mid' ? 5 : 8))
  }
  return parts
}

export function palmGeo(R: () => number, base: Vector3, h: number, lean: Vector3, detail: Detail = 'near') {
  return palmFromTrunk(R, palmTrunk(base, h, lean), detail)
}

export function pandanLeaf(k: number) {
  return leaves(blade({ len: 1.81, wide: 0.33, lift: 1.34 - k % 3 * 0.48, droop: 1.46,
    seed: k + 28, seg: 7, thin: true, color: ['#A0D556', '#61BC60', '#45A76A'][k % 3] }), '#FFFFFF')
}

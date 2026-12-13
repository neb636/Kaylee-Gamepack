// Each floating map paints a height field on a regular x/z grid, fixed in world space.
import { BufferAttribute, BufferGeometry, CanvasTexture, Mesh, MeshToonMaterial, SRGBColorSpace } from 'three'
import type { Bag } from '../../../engine3d/dispose'
import { toonGradient } from '../../../engine3d/toon'

// Steep faces grow from the front of the index buffer, gentle ones from the back.
// The shadow pass can then skip the faces it would cull in one go (engine3d/look.ts).
function groundFaces(nx: number, nz: number, pos: Float32Array) {
  const stride = nx + 1
  const index = (nx + 1) * (nz + 1) < 65536 ? new Uint16Array(nx * nz * 6) : new Uint32Array(nx * nz * 6)
  let steep = 0
  let level = index.length
  // On the regular grid, a is the right angle. With each slope <= 1/2 the normal
  // is within 36 degrees of vertical. The fans below are always horizontal.
  const dx = Math.abs(pos[3] - pos[0]) * 0.5
  const dz = Math.abs(pos[3 * stride + 2] - pos[2]) * 0.5
  function face(a: number, b: number, c: number) {
    const y = pos[3 * a + 1]
    const gentle = Math.abs(pos[3 * b + 1] - y) <= dz && Math.abs(pos[3 * c + 1] - y) <= dx
    if (gentle) level -= 3
    const start = gentle ? level : steep
    if (!gentle) steep += 3
    index[start] = a
    index[start + 1] = b
    index[start + 2] = c
  }
  // A completely flat tile needs only a fan. Keep every edge vertex to join its
  // neighbours exactly. The extra ring keeps all the same normals at the join.
  const tile = 8
  function flat(x: number, z: number) {
    if (x + tile > nx || z + tile > nz) return false
    const height = pos[3 * (z * stride + x) + 1]
    for (let r = Math.max(0, z - 1); r <= Math.min(nz, z + tile + 1); r++)
      for (let c = Math.max(0, x - 1); c <= Math.min(nx, x + tile + 1); c++)
        if (pos[3 * (r * stride + c) + 1] !== height) return false
    return true
  }
  for (let z = 0; z < nz; z += tile) {
    for (let x = 0; x < nx; x += tile) {
      if (flat(x, z)) {
        const a = z * stride + x
        const mid = a + (tile / 2) * (stride + 1)
        for (let i = 0; i < tile; i++) {
          const left = a + i * stride
          const bottom = a + tile * stride + i
          face(mid, left, left + stride)
          face(mid, left + tile + stride, left + tile)
          face(mid, a + i + 1, a + i)
          face(mid, bottom, bottom + 1)
        }
      } else {
        for (let r = z; r < Math.min(nz, z + tile); r++) {
          for (let c = x; c < Math.min(nx, x + tile); c++) {
            const a = r * stride + c
            const b = a + stride
            face(a, b, a + 1)
            face(b + 1, a + 1, b)
          }
        }
      }
    }
  }
  // Close the gap left by the flat tiles.
  index.copyWithin(steep, level)
  return { index: index.subarray(0, steep + index.length - level), steep }
}

export function paintedGround(bag: Bag, nx: number, nz: number, pos: Float32Array, uv: Float32Array, top: HTMLCanvasElement) {
  const { index, steep } = groundFaces(nx, nz, pos)
  const geo = bag.add(new BufferGeometry())
  geo.setAttribute('position', new BufferAttribute(pos, 3))
  geo.setAttribute('uv', new BufferAttribute(uv, 2))
  geo.setIndex(new BufferAttribute(index, 1))
  geo.computeVertexNormals()
  geo.userData.steepIndices = steep
  const tex = bag.add(new CanvasTexture(top))
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  const mat = bag.add(new MeshToonMaterial({ map: tex, gradientMap: toonGradient() }))
  mat.userData.backdrop = true
  const mesh = new Mesh(geo, mat)
  mesh.onAfterShadow = () => geo.setDrawRange(0, Infinity)
  return mesh
}

// Dad's colors back to his concept picture. Tripo painted his texture darker and stronger than the picture it was made
// from (the shirt leaning orange, the lilac leaning magenta, the mint greener), so this shifts each color family of the
// texture to the color measured on the picture, in OKLab, keeping the painted shading and soft edges between colors.
// The eyes are left alone, and the horn gets its own gold (its pixels are found from its UVs).
//
//   node scripts/dad-texture.mjs <in.glb> <out.glb> [--sheet before-after.png]
//
// Run it on the Blender export (~/repos/KayleeGamepack-planning-assets/models/dad/dad-rig.glb), never on its own
// output: the shift is not meant to be applied twice.
import fs from 'node:fs'
import sharp from 'sharp'

const [input, output] = process.argv.slice(2)
const sheetAt = process.argv.indexOf('--sheet')
const sheet = sheetAt > 0 ? process.argv[sheetAt + 1] : null
if (!input || !output) throw new Error('usage: node scripts/dad-texture.mjs <in.glb> <out.glb> [--sheet out.png]')

/** Each family: its color on Tripo's texture (median), and the color on the concept picture (median of flat-lit
 *  patches). Families with the same color twice are anchors: pixels near them stay as they are. */
const FAMILIES = {
  mint: ['#B1D0AC', '#D5E6D1'],
  shirt: ['#EEBA07', '#FDD558'],
  lilac: ['#A253A4', '#BC80C4'],
  khaki: ['#CCAF98', '#DAC2AF'],
  hair: ['#7B5E4E', '#9A7B68'],
  pink: ['#EF8187', '#FBA2A0'],
  cream: ['#E6DACE', '#EAE1D9'],
  white: ['#F4F4F2', '#F4F4F2'],
  dark: ['#2A2A30', '#2A2A30'],
}
/** The horn (its own pixels, found from its UVs): orange on Tripo's texture, gold on the picture. */
const HORN = ['#E69F0A', '#FCC314']
/** How near (OKLab distance) a pixel must be to a family's color to move with it. */
const SIGMA = 0.05

// --- OKLab ---
const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toSrgb = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)
function lab(r, g, b) {
  ;[r, g, b] = [r, g, b].map((v) => toLin(v / 255))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}
function rgb([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((v) =>
    Math.max(0, Math.min(255, Math.round(toSrgb(Math.max(0, Math.min(1, v))) * 255))),
  )
}
const hexLab = (h) => lab(...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)))
const family = ([from, to]) => {
  const f = hexLab(from)
  const t = hexLab(to)
  return { at: f, d: [t[0] - f[0], t[1] - f[1], t[2] - f[2]] }
}
const fams = Object.values(FAMILIES).map(family)
const shirtFam = fams[1]
const hornFam = family(HORN)

// --- the GLB ---
const glb = fs.readFileSync(input)
const jsonLen = glb.readUInt32LE(12)
const gltf = JSON.parse(glb.subarray(20, 20 + jsonLen).toString())
const bin = glb.subarray(20 + jsonLen + 8)
const view = (i) => {
  const v = gltf.bufferViews[i]
  return bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength)
}
const imageView = gltf.images[0].bufferView
const { data, info } = await sharp(view(imageView)).removeAlpha().raw().toBuffer({ resolveWithObject: true })
const { width: W, height: H } = info

/** Texels covered by the named meshes' triangles (rasterized in UV space, a pixel grown on every side). */
function uvMask(test) {
  const mask = new Uint8Array(W * H)
  for (const mesh of gltf.meshes.filter((m) => test(m.name)))
    for (const prim of mesh.primitives) {
      const acc = (i) => {
        const a = gltf.accessors[i]
        const v = gltf.bufferViews[a.bufferView]
        const buf = bin.subarray((v.byteOffset ?? 0) + (a.byteOffset ?? 0))
        const C = a.componentType === 5126 ? Float32Array : a.componentType === 5125 ? Uint32Array : Uint16Array
        return new C(buf.buffer.slice(buf.byteOffset, buf.byteOffset + a.count * C.BYTES_PER_ELEMENT * (a.type === 'VEC2' ? 2 : 1)))
      }
      const uv = acc(prim.attributes.TEXCOORD_0)
      const idx = acc(prim.indices)
      for (let t = 0; t < idx.length; t += 3) {
        const p = [0, 1, 2].map((k) => [uv[idx[t + k] * 2] * W, uv[idx[t + k] * 2 + 1] * H])
        const [x0, x1] = [Math.floor(Math.min(...p.map((q) => q[0]))) - 1, Math.ceil(Math.max(...p.map((q) => q[0]))) + 1]
        const [y0, y1] = [Math.floor(Math.min(...p.map((q) => q[1]))) - 1, Math.ceil(Math.max(...p.map((q) => q[1]))) + 1]
        const area = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1])
        for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++)
          for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) {
            // Inside, or within a pixel of an edge (barycentric slack scaled by the triangle's size).
            const px = x + 0.5
            const py = y + 0.5
            const w0 = ((p[1][0] - px) * (p[2][1] - py) - (p[2][0] - px) * (p[1][1] - py)) / area
            const w1 = ((p[2][0] - px) * (p[0][1] - py) - (p[0][0] - px) * (p[2][1] - py)) / area
            const w2 = 1 - w0 - w1
            const slack = 1.5 / Math.max(1, Math.sqrt(Math.abs(area)))
            if (w0 > -slack && w1 > -slack && w2 > -slack) mask[y * W + x] = 1
          }
      }
    }
  return mask
}
const eyes = uvMask((n) => n.startsWith('eye_'))
const horn = uvMask((n) => n.startsWith('horn'))

const out = Buffer.from(data)
for (let i = 0; i < W * H; i++) {
  if (eyes[i] && !horn[i]) continue
  const k = i * 3
  const c = lab(data[k], data[k + 1], data[k + 2])
  let sw = 0
  const d = [0, 0, 0]
  for (const f0 of fams) {
    const f = horn[i] && f0 === shirtFam ? hornFam : f0
    const dist = Math.hypot(c[0] - f.at[0], c[1] - f.at[1], c[2] - f.at[2])
    const w = Math.exp(-((dist / SIGMA) ** 2))
    sw += w
    for (let j = 0; j < 3; j++) d[j] += w * f.d[j]
  }
  if (sw < 1e-6) continue
  // Weighted toward the nearest families; a pixel far from all of them moves only as much as it belongs to one.
  const s = Math.min(1, sw) / sw
  const [r, g, b] = rgb([c[0] + d[0] * s, c[1] + d[1] * s, c[2] + d[2] * s])
  out[k] = r
  out[k + 1] = g
  out[k + 2] = b
}

const jpeg = await sharp(out, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 92, chromaSubsampling: '4:4:4' }).toBuffer()
if (sheet) {
  const half = (b, raw) => sharp(b, raw ? { raw: { width: W, height: H, channels: 3 } } : undefined).resize(512, 512).png().toBuffer()
  await sharp({ create: { width: 1032, height: 512, channels: 3, background: '#ffffff' } })
    .composite([{ input: await half(view(imageView)), left: 0, top: 0 }, { input: await half(jpeg), left: 520, top: 0 }])
    .png()
    .toFile(sheet)
}

// Rebuild the binary chunk with the new image in its view (every view after it shifts, 4-byte aligned).
const parts = []
let at = 0
gltf.bufferViews.forEach((v, i) => {
  const bytes = i === imageView ? jpeg : view(i)
  const pad = (4 - (at % 4)) % 4
  if (pad) parts.push(Buffer.alloc(pad))
  at += pad
  v.byteOffset = at
  v.byteLength = bytes.length
  parts.push(bytes)
  at += bytes.length
})
const binOut = Buffer.concat([...parts, Buffer.alloc((4 - (at % 4)) % 4)])
gltf.buffers[0].byteLength = binOut.length
let json = Buffer.from(JSON.stringify(gltf))
json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)])
const header = Buffer.alloc(12)
header.writeUInt32LE(0x46546c67, 0)
header.writeUInt32LE(2, 4)
header.writeUInt32LE(12 + 8 + json.length + 8 + binOut.length, 8)
const chunk = (len, type) => {
  const b = Buffer.alloc(8)
  b.writeUInt32LE(len, 0)
  b.writeUInt32LE(type, 4)
  return b
}
fs.writeFileSync(output, Buffer.concat([header, chunk(json.length, 0x4e4f534a), json, chunk(binOut.length, 0x004e4942), binOut]))
console.log(`${output}: ${glb.length} → ${12 + 8 + json.length + 8 + binOut.length} bytes`)

// Dad's colors back to his concept picture. Tripo painted his texture darker and stronger than the picture it was made
// from (the shirt leaning orange, the lilac leaning magenta, the mint greener), so this shifts each color family of the
// texture to the color measured on the picture, in OKLab, keeping the painted shading and soft edges between colors.
// The eyes are left alone, and the horn gets its own gold (its pixels are found from its UVs). Then the dirt in Tripo's
// paint is cleaned off and his creases are shaded (lib/dad-paint.mjs).
//
//   node scripts/dad-texture.mjs <in.glb> <out.glb> [--colors=colors.json] [--sheet before-after.png]
//
// Run it on the Blender export (art/source/models/dad/dad-rig.glb, written by scripts/export-model.py), never on its
// own output: the shift is not meant to be applied twice. The Blender export
// already has the barber's head (scripts/dad-barber-head.py runs before it), so this is the last step.
//
// --colors: the color each family goes to, as JSON (`{ "shirt": "#FDD558", ... }`, any of mint, shirt, lilac, khaki,
// hair, pink, cream and horn; the rest keep the picture's). The lab's Colors panel writes
// src/world/places/thailand/characters/models/dad-colors.json and runs this (the `dad.texture` task). The barber's bald
// scalp is colored by its vertices, measured in Blender on the texture as recolored with the picture's colors, so its
// mint follows the same shift here.
// --sheet: a picture of Tripo's texture, the texture <out.glb> had before (when there is one) and the new one, with each
// family's colors under them.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { paint } from './lib/dad-paint.mjs'

const [input, output] = process.argv.slice(2).filter((a) => !a.startsWith('--') && a !== sheetArg())
function sheetArg() {
  const at = process.argv.indexOf('--sheet')
  return at > 0 ? process.argv[at + 1] : undefined
}
const sheet = sheetArg() ?? null
const colorsFile = process.argv.find((a) => a.startsWith('--colors='))?.slice('--colors='.length)
if (!input || !output) throw new Error('usage: node scripts/dad-texture.mjs <in.glb> <out.glb> [--colors=colors.json] [--sheet out.png]')
if (!fs.existsSync(input))
  throw new Error(`${input} is missing. It's the Blender export of Dad: export it with scripts/export-model.py (docs/3d-models.md).`)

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
/** The families --colors may move (the anchors stay put). */
const EDITABLE = ['mint', 'shirt', 'lilac', 'khaki', 'hair', 'pink', 'cream', 'horn']
/** The picture's colors, which the bald scalp's vertex colors were measured against (scripts/dad-barber-head.py). */
const PICTURE = Object.fromEntries([...Object.entries(FAMILIES).map(([k, [, to]]) => [k, to]), ['horn', HORN[1]]])
const HEX = /^#[0-9A-Fa-f]{6}$/
if (colorsFile) {
  const colors = JSON.parse(fs.readFileSync(colorsFile, 'utf8'))
  if (!colors || typeof colors !== 'object' || Array.isArray(colors)) throw new Error(`${colorsFile}: expected an object of colors`)
  for (const [k, c] of Object.entries(colors)) {
    if (!EDITABLE.includes(k)) throw new Error(`${colorsFile}: "${k}" isn't one of ${EDITABLE.join(', ')}`)
    if (typeof c !== 'string' || !HEX.test(c)) throw new Error(`${colorsFile}: ${k} should be a color like #FDD558, not ${JSON.stringify(c)}`)
    if (k === 'horn') HORN[1] = c.toUpperCase()
    else FAMILIES[k][1] = c.toUpperCase()
  }
}
const TARGET = Object.fromEntries([...Object.entries(FAMILIES).map(([k, [, to]]) => [k, to]), ['horn', HORN[1]]])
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

// Then the cleanup and the creases (lib/dad-paint.mjs).
const SHADE = path.join(import.meta.dirname, '../art/source/models/dad/dad-shade.png')
if (!fs.existsSync(SHADE)) throw new Error(`${SHADE} is missing: bake it with scripts/dad-shade.py (docs/3d-models.md).`)
const shade = await sharp(SHADE).resize(W, H).extractChannel(0).raw().toBuffer()
paint({ gltf, bin, rgb: out, W, H, shade, lab, toRgb: rgb, colors: Object.fromEntries(Object.entries(TARGET).map(([k, c]) => [k, hexLab(c)])) })

const jpeg = await sharp(out, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 92, chromaSubsampling: '4:4:4' }).toBuffer()
if (sheet) await contactSheet(sheet)

// The bald scalp (head_bald's `scalp` material) is one vertex color: the forehead's mint as the picture's colors made it.
// Moved colors move it the same way (the picture's color → the new one), so a shaved head still matches his face.
const moved = EDITABLE.filter((k) => TARGET[k] !== PICTURE[k])
if (moved.length) {
  const shifts = moved.map((k) => family([PICTURE[k], TARGET[k]]))
  for (const mesh of gltf.meshes.filter((m) => m.name.startsWith('head_bald')))
    for (const prim of mesh.primitives) {
      if (gltf.materials?.[prim.material]?.name !== 'scalp' || prim.attributes.COLOR_0 === undefined) continue
      const a = gltf.accessors[prim.attributes.COLOR_0]
      const v = gltf.bufferViews[a.bufferView]
      if (a.componentType !== 5126 || v.byteStride) throw new Error('head_bald: expected tightly packed float vertex colors')
      const n = a.type === 'VEC4' ? 4 : 3
      const bytes = view(a.bufferView).subarray(a.byteOffset ?? 0, (a.byteOffset ?? 0) + a.count * n * 4)
      const f = new Float32Array(bytes.buffer, bytes.byteOffset, a.count * n)
      for (let i = 0; i < a.count; i++) {
        // glTF vertex colors are linear.
        const c = lab(...[0, 1, 2].map((j) => Math.round(toSrgb(f[i * n + j]) * 255)))
        let sw = 0
        const d = [0, 0, 0]
        for (const s of shifts) {
          const w = Math.exp(-((Math.hypot(c[0] - s.at[0], c[1] - s.at[1], c[2] - s.at[2]) / SIGMA) ** 2))
          sw += w
          for (let j = 0; j < 3; j++) d[j] += w * s.d[j]
        }
        if (sw < 1e-6) continue
        const k = Math.min(1, sw) / sw
        rgb([c[0] + d[0] * k, c[1] + d[1] * k, c[2] + d[2] * k]).forEach((x, j) => (f[i * n + j] = toLin(x / 255)))
      }
    }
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

/** Tripo's texture, the one <out.glb> had (if any) and the new one, side by side, each family's colors underneath. */
async function contactSheet(file) {
  const S = 512
  const GAP = 8
  const panel = (b, raw) => sharp(b, raw ? { raw: { width: W, height: H, channels: 3 } } : undefined).resize(S, S).png().toBuffer()
  const was = previousTexture()
  const panels = [
    { label: "Tripo's texture", img: await panel(view(imageView)) },
    ...(was ? [{ label: 'Before', img: await panel(was) }] : []),
    { label: 'Now', img: await panel(jpeg) },
  ]
  const width = panels.length * S + (panels.length - 1) * GAP
  const head = 34
  const strip = 64
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const keys = EDITABLE
  const cell = width / keys.length
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${head + S + strip}">
    ${panels.map((p, i) => `<text x="${i * (S + GAP) + 8}" y="24" font-family="Helvetica, Arial" font-size="18" fill="#2e2233">${esc(p.label)}</text>`).join('')}
    ${keys
      .map((k, i) => {
        const x = i * cell
        const was = PICTURE[k]
        const now = TARGET[k]
        return `<rect x="${x + 6}" y="${head + S + 8}" width="${cell / 2 - 8}" height="26" fill="${was}" stroke="#ccc"/><rect x="${x + cell / 2}" y="${head + S + 8}" width="${cell / 2 - 8}" height="26" fill="${now}" stroke="${was === now ? '#ccc' : '#2e2233'}" stroke-width="${was === now ? 1 : 2}"/>
          <text x="${x + 6}" y="${head + S + 54}" font-family="Helvetica, Arial" font-size="13" fill="#2e2233">${k}${was === now ? '' : ` ${now}`}</text>`
      })
      .join('')}
  </svg>`
  fs.mkdirSync(path.dirname(file), { recursive: true })
  await sharp({ create: { width, height: head + S + strip, channels: 3, background: '#ffffff' } })
    .composite([{ input: Buffer.from(svg), left: 0, top: 0 }, ...panels.map((p, i) => ({ input: p.img, left: i * (S + GAP), top: head }))])
    .png()
    .toFile(file)
}

/** The texture inside <out.glb> before this run (null when there's no such file or no picture in it). */
function previousTexture() {
  try {
    const g = fs.readFileSync(output)
    const n = g.readUInt32LE(12)
    const j = JSON.parse(g.subarray(20, 20 + n).toString())
    const b = g.subarray(20 + n + 8)
    const v = j.bufferViews[j.images[0].bufferView]
    return b.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength)
  } catch {
    return null
  }
}

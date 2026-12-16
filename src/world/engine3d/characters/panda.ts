// Curly's bare panda on the shared rig. Head coordinates are in head radii from the
// middle of the skull. Body and arm coordinates are in heights, from floor and shoulder.
import { CatmullRomCurve3, Color, LatheGeometry, MathUtils, TubeGeometry, Vector2, Vector3, type BufferGeometry } from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { bake, P, sculpt, type V3 } from '../geo'
import type { Frame } from './animal'
import type { EyeProps, Look } from './look'

const bell = (x: number) => Math.exp(-x * x)
const { smoothstep } = MathUtils
const ARM_ANGLE = 0.43

function tint(g: BufferGeometry, shade: (x: number, y: number, z: number) => Color) {
  const { position: p, color } = g.attributes
  for (let i = 0; i < p.count; i++) {
    const c = shade(p.getX(i), p.getY(i), p.getZ(i))
    color.setXYZ(i, c.r, c.g, c.b)
  }
  return g
}

// A round crown for the salon's hair. The cheeks broaden below it and roll
// under into a short chin. The bridge and two pads of the muzzle are part of
// this same surface, so the smile and patches can follow its exact profile.
const width = (y: number) => 1 + 0.15 * bell((y + 0.21) / 0.71) + 0.48 * bell((y + 1) / 0.47)
const depth = (y: number) => 1 + 0.12 * bell((y + 0.44) / 0.48) + 0.37 * bell((y + 1) / 0.4)
const latitude = (y: number) => y < 0 ? y / 0.93 : y
const muzzle = (x: number, y: number) =>
  0.15 * bell(x / 0.34) * bell((y + 0.39) / 0.285) +
  0.142 * bell((Math.abs(x) - 0.135) / 0.187) * bell((y + 0.49) / 0.132)
function front(x: number, y: number) {
  const z = Math.sqrt(Math.max(0, 1 - latitude(y) ** 2 - (x / width(y)) ** 2))
  return z * depth(y) + muzzle(x, y) * smoothstep(z, 0, 0.5)
}

export function pandaFrame(look: Look, eye: EyeProps): Frame {
  const H = look.height
  const R = 0.26 * H
  const headY = 0.92 * R
  return {
    H, R, headY,
    shoulder: [0.135 * H * (look.chub ?? 1), 0.45 * H, 0],
    eyeX: 0.425 * R * eye.spacing,
    eyeY: (eye.y - 0.054) * R,
    eyeSize: 0.21 * R,
    lift: 0,
    on: (x, y, lift = 0) => [x, headY + y, front(x / R, y / R) * R + lift],
    turnTo: (x) => [0, Math.asin(MathUtils.clamp(x / R, -1, 1)), 0],
  }
}

// The high end of each patch leans inward. The low, fuller end sweeps out
// along the cheek. Wrap even the lab's widest patches onto the skull.
function patch(side: number, f: Frame, eye: EyeProps, dark: string) {
  const cx = f.eyeX / f.R
  const cy = f.eyeY / f.R
  const k = eye.height * eye.patch
  const marking = sculpt(dark, 32, (p) => {
    const y = cy + k * (0.354 * p.y + side * 0.112 * p.x)
    const x = cx + k * (0.08 + side * 0.25 * p.x * (1 - 0.115 * p.y) - 0.166 * p.y)
    const edge = width(y) * Math.sqrt(Math.max(0, 1 - latitude(y) ** 2))
    const u = side * MathUtils.clamp(x, 0.015, edge * 0.98)
    p.set(u, y, front(u, y) + 0.005 + 0.007 * p.z)
  })
  return tint(marking, (x, y) => {
    const shadow = bell((Math.abs(x) - cx) / 0.24) * bell((y - cy) / 0.24)
    return new Color(dark).multiplyScalar(1.24 - 0.73 * shadow)
  })
}

export function pandaHead(look: Look, f: Frame, eye: EyeProps) {
  const { R, headY } = f
  const { fur, light, dark } = look
  const cream = new Color(light)
  const pink = new Color('#FF9E9B')
  const skull = sculpt(fur, 72, (p) => {
    if (p.y < 0) p.y *= 0.93
    p.x *= width(p.y)
    p.z = p.z * depth(p.y) + muzzle(p.x, p.y) * smoothstep(p.z, 0, 0.5)
  })
  tint(skull, (x, y, z) => {
    const cheek = bell((Math.abs(x) - 0.77) / 0.22) * bell((y + 0.42) / 0.15)
    const underNose = bell(x / 0.165) * bell((y + 0.463) / 0.062)
    const smile = bell((Math.abs(x) - 0.115) / 0.155) * bell((y + 0.608) / 0.052)
    return new Color(fur).lerp(cream, smoothstep(z, 0.7, 1.09))
      .lerp(pink, look.blush === false ? 0 : 0.27 * cheek * smoothstep(z, 0, 0.4))
      .multiplyScalar(1 - (0.21 * underNose + 0.36 * smile) * smoothstep(z, 0.5, 0.9))
  })
  const head = [skull]
  const detail: BufferGeometry[] = []
  for (const s of [-1, 1]) {
    const ear = sculpt(dark, 36, (p) => {
      p.z -= 0.74 * Math.max(p.z, 0) ** 5
    })
    const inner = new Color(look.ear ?? dark)
    tint(ear, (x, y, z) => new Color(dark).lerp(inner, smoothstep(z, 0, 0.18) * (1 - smoothstep(Math.hypot(x, y), 0.18, 0.82))))
    head.push(ear.scale(0.343, 0.37, 0.224).rotateZ(-s * 0.36).rotateY(s * 0.37).translate(s * 0.858, 0.634, -0.082))
    detail.push(patch(s, f, eye, dark))
  }

  // A broad, soft triangle tapering to the short line above the smile.
  const noseY = -0.38
  const tip = front(0, noseY) + 0.03
  const nose = sculpt('#241C29', 36, (p) => {
    p.x *= 0.16 * (1 + 0.32 * p.y)
    p.y = noseY + p.y * 0.078 - 0.024 * p.y ** 2
    p.z = tip + 0.085 * p.z - 1.45 * p.x ** 2 + 0.35 * (p.y - noseY)
  })
  const shine = new Color('#918295')
  detail.push(tint(nose, (x, y, z) => new Color('#241C29').lerp(shine,
    0.62 * bell((x + 0.035) / 0.082) * bell((y - noseY - 0.033) / 0.013) * smoothstep(z, tip, tip + 0.06))))
  for (const s of [-1, 1]) {
    detail.push(P.sphere(1, '#100E19', { at: [s * 0.081, noseY - 0.016, tip + 0.053], scale: [0.052, 0.019, 0.013], rot: [0, s * 0.5, s * 0.38] }, 16))
  }
  const mouthY = -0.568
  const mouthZ = front(0, mouthY)
  const line = (points: Vector3[], size: number) => bake(new TubeGeometry(new CatmullRomCurve3(points), points.length - 1, size, 8), '#42212F', {}, true)
  detail.push(line(Array.from({ length: 7 }, (_, i) => {
    const y = mouthY + 0.023 * i
    return new Vector3(0, y, front(0, y) + 0.003)
  }), 0.011))
  for (const g of [...head, ...detail]) g.scale(R, R, R).translate(0, headY, 0)

  const smile = Array.from({ length: 25 }, (_, i) => {
    const t = (i - 12) / 12
    const x = 0.224 * t
    const y = mouthY + 0.026 * t * t - 0.033 * Math.sin(Math.PI * Math.abs(t))
    return new Vector3(x, y - mouthY, front(x, y) - mouthZ + 0.005)
  })
  const rest = [line(smile, 0.013)]
  for (const i of [0, 24]) rest.push(P.sphere(0.013, '#42212F', { at: smile[i].toArray() }))
  // A sliver of pink inside the parted lips, following the muzzle even in profile.
  const lip = (color: string, w: number, drop: number, lift: number) =>
    sculpt(color, 20, (p) => {
      const x = w * p.x
      const y = -0.034 + p.y * drop
      p.set(x, y, front(x, mouthY + y) - mouthZ + lift * p.z)
    })
  rest.push(lip('#522135', 0.139, 0.035, 0.009), lip('#E57A89', 0.081, 0.014, 0.015))
  for (const g of rest) g.scale(R, R, R)
  const mouth: V3 = [0, headY + mouthY * R, mouthZ * R]
  return { head, detail, rest, mouth }
}

function turned(color: string, profile: [number, number][]) {
  const g = new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), 40)
  return bake(g, color, {}, true)
}

// The coat continues underneath the rig's outfits. Keep the shoulders within
// their sleeves, and the belly just inside the shared shirt and shorts.
export function pandaBody(look: Look, round: V3) {
  const { height: H, fur, dark, light } = look
  // Bend a whole row of the skin down over the chest so the edge of the
  // black shoulder band has a continuous curve, including between the arms.
  const bib = (x: number, z: number) => 0.26 - 0.24 * bell(x / 0.73) * smoothstep(z, 0, 0.8)
  const body = sculpt(fur, 44, (p) => {
    const y = p.y
    const h = y + bib(p.x, p.z) * (1 - y * y) - 0.33 * y * bell(y / 0.14)
    const radius = 0.153 * (1 - 0.095 * h + 0.2 * h * h)
    const w = radius * Math.sqrt(Math.max(0, 1 - h * h)) / Math.max(0.001, Math.hypot(p.x, p.z))
    p.set(w * p.x, 0.344 + 0.212 * h, w * p.z)
  })
  const band = new Color(dark)
  const belly = new Color(light)
  tint(body, (x, y, z) => {
    const edge = 0.344 + 0.212 * bib(x / 0.153, z / 0.153)
    return new Color(fur).lerp(belly, smoothstep(z, 0, 0.14)).lerp(band, smoothstep(y, edge - 0.005, edge + 0.005))
  })
  body.scale(...round).scale(H, H, H)
  const tail = P.sphere(0.048, light, { at: [0, 0.174, -0.132 * round[2]], scale: [1, 0.95, 0.9] }, 28)
  tail.scale(H, H, H)
  const tailRoot: V3 = [0, 0.174 * H, -0.105 * H * round[2]]
  return { body, tail, tailRoot }
}

// Hips let the same cub walk into the shop and sit with both paws forward.
export function pandaLeg({ height: H, chub = 1, dark }: Look, s: number) {
  const hip = s * 0.085 * (1 + (chub - 1) * 0.7)
  const w = 0.074 * (1 + (chub - 1) * 0.5)
  // A single outline from hip to sole. Bring just the toes forward.
  const leg = turned(dark, [
    [0, 0], [0.6, 0], [0.84, 0.004], [0.96, 0.015], [1, 0.032], [0.99, 0.045],
    [0.96, 0.058], [0.94, 0.074], [0.97, 0.093], [1.045, 0.12], [1.065, 0.153],
    [1, 0.181], [0.86, 0.21], [0.67, 0.23], [0.38, 0.245], [0, 0.25],
  ])
  const pos = leg.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i)
    const toe = 1 - smoothstep(y, 0.035, 0.127)
    pos.setXYZ(i, hip + pos.getX(i) * w, y, 0.025 * toe + pos.getZ(i) * (0.083 + 0.021 * toe))
  }
  // Join the lathe seam before recalculating the normals over the toes.
  const foot = mergeVertices(leg)
  leg.dispose()
  foot.computeVertexNormals()
  const detail: BufferGeometry[] = []
  for (const t of [-0.69, -0.235, 0.235, 0.69]) {
    const z = 0.025 + 0.104 * Math.sqrt(1 - t * t)
    detail.push(P.sphere(0.005, '#CDB8AF', { at: [hip + t * w, 0.034, z - 0.002], scale: [0.94, 1.8, 0.8], rot: [0, t, 0] }, 10))
  }
  // Dark pads on the soles, visible when seated.
  const pad = '#655061'
  detail.push(P.sphere(1, pad, { at: [hip, 0, 0.009], scale: [0.029, 0.003, 0.023] }, 18))
  for (const i of [-1, 0, 1]) {
    detail.push(P.sphere(1, pad, { at: [hip + 0.025 * i, 0, 0.059 - 0.009 * Math.abs(i)], scale: [0.009, 0.003, 0.012] }, 12))
  }
  for (const g of [foot, ...detail]) g.scale(H, H, H)
  // Pivot forward of the thigh so the toes swing clear of the hem on a stool.
  const pivot: V3 = [hip * H, 0.2 * H, 0.045 * H]
  return { foot, detail, pivot }
}

export function pandaArm(look: Look, s: number) {
  const H = look.height
  const paw = sculpt(look.dark, 36, (p) => {
    const t = (1 - p.y) / 2
    const w = 0.063 + 0.016 * bell((t - 0.16) / 0.2) + 0.022 * bell((t - 0.855) / 0.19)
    p.set(w * p.x, 0.061 - 0.296 * t, 1.08 * w * p.z + 0.053 * t * t)
  })
  return paw.rotateZ(s * ARM_ANGLE).scale(H, H, H)
}

// A removable tee for this rounder belly, separate from the animal. The last
// few rings at the hem and cuffs fold back inside the fabric.
export function pandaTee(color: string, H: number, round: V3) {
  const top = turned(color, [
    [0.132, 0.245], [0.157, 0.24], [0.164, 0.24], [0.167, 0.243],
    [0.169, 0.257], [0.167, 0.261], [0.166, 0.29], [0.165, 0.35],
    [0.16, 0.413], [0.151, 0.453], [0.135, 0.493], [0.105, 0.528], [0.068, 0.551], [0, 0.566],
  ])
  return top.scale(H * round[0], H, H * round[2])
}

export function pandaSleeve(color: string, H: number, s: number) {
  const sleeve = turned(color, [
    [0.051, -0.088], [0.068, -0.093], [0.072, -0.092], [0.074, -0.088],
    [0.074, -0.078], [0.072, -0.075], [0.073, -0.045], [0.073, 0],
    [0.071, 0.017], [0.065, 0.033], [0.054, 0.049], [0.035, 0.063], [0.019, 0.07], [0, 0.073],
  ])
  return sleeve.rotateX(-0.09).translate(0, 0, 0.002).rotateZ(s * ARM_ANGLE).scale(H, H, H)
}

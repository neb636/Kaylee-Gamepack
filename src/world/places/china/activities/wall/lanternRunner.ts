// Hou Hou's portrait is built in head radii. The same head turns, blinks and speaks in
// close-up, while the swept crest and split festival kerchief read from the chase camera.
import { CatmullRomCurve3, Color, Group, TubeGeometry, Vector3, type BufferGeometry } from 'three'
import type { Rig } from '../../../../engine3d/characters/animal'
import type { Bag } from '../../../../engine3d/dispose'
import { bake, P, sculpt, solidMix, type V3 } from '../../../../engine3d/geo'

const honey = '#EBA342'
const silk = '#B93243'
const piping = '#FFD57D'
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function stroke(points: V3[], width: number, color: string) {
  const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p)))
  return bake(new TubeGeometry(curve, 24, width, 8, false), color, {}, true)
}

// A broad lock with a bent, tapered tip. Give each lock its own sweep and root.
function lock(root: V3, span: V3, bend: V3, width: number, depth: number, color: string) {
  return sculpt(color, 28, p => {
    const t = (p.y + 1) / 2
    const taper = 1 - 0.88 * t * t
    const x = p.x * width * taper * Math.sign(span[1])
    const z = p.z * depth * taper
    p.set(root[0] + x + span[0] * t + bend[0] * t * t,
      root[1] + span[1] * t + bend[1] * t * t,
      root[2] + z + span[2] * t + bend[2] * t * t)
  })
}

function skull() {
  const g = P.sphere(1, honey, {}, 128)
  const pos = g.attributes.position
  const rgb = g.attributes.color
  const amber = new Color('#D98A36'), cream = new Color('#FFE3AF'), pink = new Color('#EBAB87')
  const gold = new Color('#F7BA59'), shade = new Color('#DA8739'), c = new Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
    const cheek = Math.exp(-12 * (y + 0.28) ** 2)
    const mask = ((Math.abs(x) - 0.33) / 0.53) ** 2 + ((y + 0.05) / 0.65) ** 2
    const grain = Math.sin(44 * Math.atan2(x, z) + 6 * y + 3 * Math.sin(y * 3))
    c.copy(shade).lerp(gold, 0.52 + 0.32 * y + 0.075 * grain)
    if (z > 0) {
      const face = 1 - smooth(0.92, 1.09, mask)
      c.lerp(amber, (1 - smooth(0.97, 1.28, mask)) * 0.55)
      c.lerp(cream, face)
      c.lerp(pink, face * cheek * smooth(0.25, 0.73, Math.abs(x)) * 0.85)
    }
    rgb.setXYZ(i, c.r, c.g, c.b)
    pos.setXYZ(i, x * (0.95 + 0.11 * cheek + 0.06 * y), y * 0.97, z * (0.89 + 0.05 * y))
  }
  g.computeVertexNormals()
  return g
}

export function runnerHead(rig: Rig, bag: Bag) {
  const { R, headY } = rig.face
  const center = headY + 0.07 * R
  rig.head.remove(rig.head.children[0])
  const face = new Group()
  face.position.y = center
  face.scale.setScalar(R)
  rig.head.add(face)
  const lined: BufferGeometry[] = [skull()]
  const detail: BufferGeometry[] = []
  const oval = (at: V3, scale: V3, color: string, turn = 0) =>
    P.sphere(1, color, { at, scale, rot: [0, turn, 0] }, 36)
  const ears = [-1, 1].map(s => {
    const pivot = new Group()
    pivot.position.set(s * 0.84, 0.03, 0)
    const cup = new Group()
    cup.rotation.set(-0.10, s * 0.52, -s * 0.24)
    cup.add(solidMix([oval([s * 0.26, 0, 0], [0.36, 0.37, 0.19], '#F2AF5B')],
      [oval([s * 0.29, 0.008, 0.085], [0.277, 0.285, 0.131], '#F6B18A'),
        oval([s * 0.26, -0.03, 0.147], [0.16, 0.18, 0.075], '#D88368'),
        oval([s * 0.17, -0.085, 0.19], [0.10, 0.12, 0.055], '#F4B48D')], bag, 1.35))
    pivot.add(cup)
    face.add(pivot)
    for (let j = 0; j < 3; j++) {
      lined.push(lock([s * (0.77 - 0.09 * j), -0.02 - 0.14 * j, 0.22 + 0.07 * j],
        [s * 0.20, -0.31, -0.04], [s * (0.22 - j * 0.04), 0.12, -0.13], 0.23, 0.27,
        ['#EDAA4C', '#F3B75E', '#F8CB83'][j]))
    }
    detail.push(stroke([[s * 0.15, 0.36, 0.795], [s * 0.38, 0.47, 0.72], [s * 0.62, 0.36, 0.61]], 0.034, '#98552F'))
    return pivot
  }) as [Group, Group]
  const tuft = new Group()
  tuft.position.set(-0.09, 0.63, 0.14)
  tuft.scale.set(1.12, 1.48, 1.13)
  tuft.add(solidMix([
    lock([-0.28, -0.29, -0.12], [0.07, 0.63, 0.06], [0.25, 0.08, -0.26], 0.44, 0.46, '#DEA046'),
    lock([0.15, -0.26, -0.03], [0.02, 0.59, 0.04], [0.48, 0.07, -0.27], 0.42, 0.45, '#EAA542'),
    lock([-0.11, -0.26, 0.17], [-0.06, 0.81, 0.09], [0.56, -0.02, -0.25], 0.42, 0.43, '#F4B751'),
    lock([-0.36, -0.25, 0.21], [-0.02, 0.57, 0.09], [0.26, 0.08, -0.13], 0.28, 0.31, '#F9C66D')
  ], [], bag, 1.35))
  face.add(tuft)
  detail.push(oval([0, -0.33, 0.775], [0.48, 0.27, 0.245], '#FFD9A6'))
  detail.push(oval([0, -0.17, 0.975], [0.151, 0.085, 0.107], '#BD7760'))
  for (const s of [-1, 1]) detail.push(oval([s*0.065, -0.174, 1.061], [0.029, 0.021, 0.015], '#713E33'))
  face.add(solidMix(lined, detail, bag, 1.4))

  rig.eyes.clear()
  const eyes: BufferGeometry[] = []
  for (const s of [-1, 1]) {
    const x = 0.37 * s
    const turn = 0.31 * s
    eyes.push(oval([x, 0, 0.783], [0.261, 0.293, 0.124], '#85522F', turn),
      oval([x, -0.012, 0.806], [0.245, 0.269, 0.124], '#FFF2D7', turn),
      oval([x + s*0.019, -0.018, 0.881], [0.191, 0.225, 0.080], '#774626', turn),
      oval([x + s*0.026, -0.045, 0.918], [0.158, 0.168, 0.056], '#C48A42', turn),
      oval([x + s*0.028, 0.005, 0.942], [0.128, 0.167, 0.050], '#32242A', turn),
      oval([x-0.045, 0.082, 0.982], [0.053, 0.06, 0.020], '#FFFDF4'),
      oval([x+0.072, -0.075, 0.98], [0.022, 0.023, 0.013], '#FFF0C3'))
  }
  const eyeMesh = solidMix([], eyes.map(g => g.scale(R, R, R)), bag, 0)
  rig.eyes.position.set(0, center+0.085*R, 0)
  rig.eyes.add(eyeMesh)
  rig.face.mouth = [0, center-0.394*R, 0.999*R]
  for (const m of [rig.mouth, rig.talk]) {
    m.position.set(...rig.face.mouth)
    for (const child of m.children) child.scale.set(1.7, 1.28, 1)
  }
  return { center, R, ears, tuft }
}

export function dressRunner(rig: Rig, bag: Bag) {
  const height = rig.height
  const body = P.sphere(1, honey, {}, 64)
  const pos = body.attributes.position
  const rgb = body.attributes.color
  const fur = new Color(honey), bib = new Color('#FFDEA0'), c = new Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
    const bibEdge = (x / 0.81) ** 2 + ((y - 0.12) / 0.91) ** 2
    c.copy(fur).lerp(bib, z > 0 ? 1 - smooth(0.90, 1.07, bibEdge) : 0)
    rgb.setXYZ(i, c.r, c.g, c.b)
    pos.setXYZ(i, x * (0.15 - 0.022 * y), 0.337 + y * 0.224, z * (0.139 - 0.016 * y))
  }
  body.computeVertexNormals()
  rig.body.remove(rig.body.children[0])
  const cloth = [P.torus(0.128, 0.038, silk, { at: [0, 0.463, 0], rot: [1.47, 0, 0.16], scale: [1, 1.02, 0.8] })]
  const trim: BufferGeometry[] = []
  for (const s of [-1, 1]) {
    cloth.push(lock([s*0.036, 0.46, -0.108], [s*0.045, -0.18, -0.06], [s*0.025, 0.018, -0.034], 0.047, 0.019, silk))
    trim.push(stroke([[s*0.044, 0.405, -0.157], [s*0.063, 0.355, -0.180], [s*0.085, 0.317, -0.194]], 0.005, piping))
  }
  cloth.push(P.sphere(0.043, silk, {at:[0, 0.458, -0.127], scale:[1.17, 0.82, 0.83]}))
  trim.push(P.sphere(0.024, piping, {at:[0, 0.453, 0.146], scale:[1, 1, 0.48]}))
  cloth.push(lock([0, 0.47, 0.118], [-0.015, -0.09, 0.037], [-0.024, -0.022, -0.006], 0.083, 0.018, silk))
  const torso = solidMix([body, ...cloth], trim, bag, 1.2)
  torso.scale.setScalar(height)
  rig.body.add(torso)
  for (const [s, arm] of [[-1, rig.armL], [1, rig.armR]] as const) {
    arm.clear()
    const curled = s < 0
    const sleeve = lock([0, 0.049, 0], [s*0.065, -0.212, -0.027], [-s*0.011, -0.016, 0.055], 0.067, 0.063, honey)
    const palm = P.sphere(0.044, '#EDA972', {at:[s*0.05, -0.151, 0.018], scale:[1, 1.12, 0.8]})
    const fingers = [-1, 0, 1].map(j => P.sphere(0.016, '#F9BC85', {
      at:[s*0.05+j*0.021, -0.177-Math.cos(j)*0.007, curled ? 0.037 : 0.022],
      scale:[0.87, curled ? 1.23 : 1.72, 1], rot:[curled ? -0.7 : 0, 0, j*0.12]
    }, 24))
    fingers.push(P.sphere(0.018, '#F9BC85', {at:[s*0.021, -0.148, 0.041], scale:[1, 1.45, 1], rot:[-0.48, 0, s*0.35]}))
    const limb = solidMix([sleeve, palm], fingers, bag, 1.3)
    limb.scale.setScalar(height)
    arm.add(limb)
  }
}

// Who is on each 3D card of the home screen, and what they're doing: the game's own cast and props in one clear moment.
// Keys are the cards' (src/world/cards.ts). `node scripts/shelf-art.mjs <key>` shoots them again.
import { Box3, CatmullRomCurve3, Color, Group, LineCurve3, Mesh, MeshBasicMaterial, MeshToonMaterial, PlaneGeometry, SRGBColorSpace, TubeGeometry, Vector3, type BufferGeometry, type Object3D } from 'three'
import { bake, merge, P, sculpt, solid, tint } from '../../src/world/engine3d/geo'
import { setLids } from '../../src/world/engine3d/characters/blink'
import { animatedEyes } from '../../src/world/engine3d/characters/eyes'
import { toonGradient } from '../../src/world/engine3d/toon'
import { Canoe } from '../../src/world/places/canada/activities/canoe/boat'
import { makeDuck } from '../../src/world/places/canada/activities/bath/props'
import { Rider } from '../../src/world/places/canada/activities/bike/rider'
import { Snake } from '../../src/world/places/keys/activities/house/toys/snake'
import { chinaFriend } from '../../src/world/places/china/characters/friends'
import { gift } from '../../src/world/places/christmas/activities/ride/props'
import { Santa } from '../../src/world/places/christmas/activities/ride/santa'
import { Costume } from '../../src/world/places/christmas/activities/ride/wear'
import { floeGeo, iceSlab, Narwhal } from '../../src/world/places/poles/story/props'
import { banana } from '../../src/world/places/thailand/activities/boat-trip/chang/basket'
import { Puff } from '../../src/world/places/thailand/activities/boat-trip/hill/puffs'
import { buildFry, DIP_COLOR } from '../../src/world/places/thailand/activities/boat-trip/hill/terrace'
import { buildHillTruck } from '../../src/world/places/thailand/activities/boat-trip/ride/truck'
import { Elephant } from '../../src/world/places/thailand/activities/boat-trip/chang/elephant'
import { ELEPHANTS } from '../../src/world/places/thailand/activities/boat-trip/chang/layout'
import { buildStraw } from '../../src/world/places/thailand/activities/boat-trip/chang/drink'
import { buildCrab } from '../../src/world/places/thailand/activities/boat-trip/bay/critters'
import { buildBananaBoat, buildMonkeyCrew } from '../../src/world/places/thailand/activities/boat-trip/race/boats'
import { checker } from '../../src/world/places/thailand/activities/boat-trip/race/scenery'
import { dieParts, pawnParts } from '../../src/world/places/thailand/activities/hub/board-games/pieces'
import { wearHair } from '../../src/world/places/thailand/activities/mall-trip/games/barber/mane'
import { brick } from '../../src/world/places/thailand/activities/mall-trip/games/blocks/build'
import { BH, BRICK_COLORS, BW } from '../../src/world/places/thailand/activities/mall-trip/games/blocks/layout'
import { buildCup, buildItem } from '../../src/world/places/thailand/activities/mall-trip/games/cafe/props'
import { holdShape } from '../../src/world/places/thailand/activities/mall-trip/games/mountain/build'
import { Monkey } from '../../src/world/places/thailand/activities/mall-trip/games/mountain/monkey'
import { dressKart } from '../../src/world/places/thailand/activities/nan-trip/cup/karts'
import { buildBasket } from '../../src/world/places/thailand/activities/nan-trip/mushrooms/shroom'
import { lungNgob, sheaf } from '../../src/world/places/thailand/activities/nan-trip/rice/farm'
import { outline } from '../../src/world/places/thailand/activities/sea-house/house'
import { WOOD } from '../../src/world/places/thailand/activities/sea-house/kit'
import { beachBall, umbrella } from '../../src/world/places/thailand/activities/samet-trip/sandcastle/props'
import { buildItem as packed } from '../../src/world/places/thailand/trip/props'
import { buildKart, PINK_KART } from '../../src/world/places/thailand/trip/vehicles/kart'
import { buildLongtail } from '../../src/world/places/thailand/trip/vehicles/longtail'
import { buildTuktuk } from '../../src/world/places/thailand/trip/vehicles/locals'
import { buildPajero } from '../../src/world/places/thailand/trip/vehicles/pajero'
import { PRINTS } from './prints'
import { ready, shoot, type Stage } from './stage'

/** A ball pit's balls, scattered (always the same way). */
const BALLS = ['#FF5FA2', '#FFC83D', '#5DB8F5', '#8FE3C8', '#B79BF2', '#FF8A5C']
const ball = (s: Stage, r: number, color: string, at: [number, number, number]) => s.add(solid(P.sphere(r, color, {}, 28), s.bag), { at })

const flame = (s: Stage, at: [number, number, number], k = 1) =>
  s.add(solid(merge([P.sphere(0.1 * k, '#FF7A2E', { scale: [1, 1.05, 1] }, 20), P.cone(0.092 * k, 0.26 * k, '#FF7A2E', { at: [0, 0.14 * k, 0] }, 20), P.sphere(0.066 * k, '#FFD84A', { at: [0, -0.01 * k, 0.055 * k] }, 18), P.cone(0.058 * k, 0.15 * k, '#FFD84A', { at: [0, 0.07 * k, 0.055 * k] }, 18)]), s.bag), { at })

/** A crown of water, `r` wide at its foot and `h` tall, its `n` tongues curling outward: deep blue at the foot, foam on top. */
const splash = (r: number, h: number, n: number, turn: number): BufferGeometry => {
  const [AROUND, UP] = [n * 24, 28]
  const side = (inner: boolean) => {
    const g = new PlaneGeometry(1, 1, AROUND, UP)
    const { position: p } = g.attributes
    for (let i = 0; i < p.count; i++) {
      const a = (inner ? -1 : 1) * (p.getX(i) + 0.5) * Math.PI * 2
      const v = p.getY(i) + 0.5
      const tongue = 0.5 + 0.5 * Math.cos(a * n + turn)
      const tall = h * (0.42 + 0.58 * tongue ** 1.4) * (0.86 + 0.14 * Math.sin(a * 3 + turn))
      const out = r + h * (0.5 * v * v + 0.12 * tongue * v) - (inner ? 0.05 * (1 - v ** 6) : 0)
      // The lip rolls over at the very top.
      p.setXYZ(i, Math.sin(a) * out * 1.08, tall * Math.sin(v * 1.85) / Math.sin(1.57), Math.cos(a) * out * 0.72)
    }
    g.computeVertexNormals()
    const [deep, mid, foam] = ['#2F9FE0', '#7FD6F8', '#FFFFFF'].map((c) => new Color(c))
    const c = new Color()
    return tint(bake(g, '#FFFFFF', {}, true), (_x, _y, _z, i) => {
      const v = 1 - Math.floor(i / (AROUND + 1)) / UP
      return v > 0.74 ? foam : c.copy(deep).lerp(mid, v / 0.74)
    })
  }
  return merge([side(false), side(true)])
}

/** Takes a small part off a game's model, for the picture only: its corners inside the box fold into one point. */
const without = (o: Object3D, min: [number, number, number], max: [number, number, number]) => {
  const box = new Box3(new Vector3(...min), new Vector3(...max))
  const v = new Vector3()
  o.traverse((m) => {
    if (!(m instanceof Mesh)) return
    const p = m.geometry.attributes.position
    for (let i = 0; i < p.count; i++) if (box.containsPoint(v.fromBufferAttribute(p, i))) p.setXYZ(i, ...box.getCenter(new Vector3()).toArray())
  })
}

/** A sheet with a picture on it, facing the camera. */
const print = (s: Stage, w: number, h: number, map: (typeof PRINTS)[keyof typeof PRINTS], bend = 0): Mesh => {
  const g = s.bag.add(new PlaneGeometry(w, h, 24, 1))
  const p = g.attributes.position
  // (An open booklet: its middle lies back in the fold, and its pages swell a little on the way out.)
  if (bend) for (let i = 0; i < p.count; i++) p.setZ(i, bend * (Math.abs(p.getX(i)) / (w / 2)) ** 0.8)
  g.computeVertexNormals()
  return new Mesh(g, s.bag.add(new MeshToonMaterial({ map, gradientMap: toonGradient() })))
}

/** A fat crayon, tip up, standing on its end: `wax` and the darker bands of its paper. */
const crayon = (wax: string, band: string, r = 0.1, h = 0.72): BufferGeometry =>
  merge([
    P.cyl(r * 0.94, r * 0.94, h, wax, { at: [0, h / 2, 0] }, 40), P.cyl(r, r, h * 0.8, wax, { at: [0, h * 0.45, 0] }, 40),
    ...[0.12, 0.78].map((y) => P.cyl(r * 1.015, r * 1.015, h * 0.07, band, { at: [0, h * y, 0] }, 40)),
    P.cyl(r * 0.36, r * 0.94, r * 1.5, wax, { at: [0, h + r * 0.75, 0] }, 40), P.sphere(r * 0.36, wax, { at: [0, h + r * 1.5, 0], scale: [1, 0.7, 1] }, 24),
  ])

/** One side of a stage's curtains, `h` tall, tied back towards its outer edge (`side` -1 left, 1 right). */
const curtain = (side: 1 | -1, half: number, h: number): BufferGeometry => {
  const g = new PlaneGeometry(1, 1, 120, 40)
  const { position: p } = g.attributes
  const wide = (v: number) => (v < 0.62 ? 0.82 - 0.5 * Math.sin((v / 0.62) * Math.PI * 0.5) ** 2 : 0.32 + 0.14 * Math.sin(((v - 0.62) / 0.38) * Math.PI * 0.5))
  const fold = (x: number) => Math.cos((side < 0 ? x : 1 - x) * Math.PI * 2 * 5.5)
  for (let i = 0; i < p.count; i++) {
    const [x, v] = [p.getX(i) + 0.5, 0.5 - p.getY(i)]
    const w = wide(v) * half
    p.setXYZ(i, side < 0 ? -half + x * w : half - (1 - x) * w, h * (1 - v), 0.045 * fold(x))
  }
  g.computeVertexNormals()
  const [low, high] = [new Color('#C9304F'), new Color('#FF5C74')]
  const c = new Color()
  return tint(bake(g, '#FFFFFF', {}, true), (_x, _y, z) => c.copy(low).lerp(high, Math.min(1, Math.max(0, z / 0.09 + 0.5))))
}

/** A striped tub heaped with popcorn, `r` wide at the rim. */
const popcorn = (r: number): BufferGeometry => {
  const tub = P.cyl(r, r * 0.74, r * 1.9, '#FFFFFF', { at: [0, r * 0.95, 0] }, 160)
  const [red, white] = [new Color('#F2486A'), new Color('#FFFDF8')]
  tint(tub, (x, _y, z) => (Math.floor((Math.atan2(x, z) / (Math.PI * 2)) * 14 + 14.5) % 2 ? white : red))
  const puffs: BufferGeometry[] = []
  const puff = (x: number, y: number, z: number, i: number) => {
    const k = r * (0.2 + 0.04 * (i % 3))
    for (let j = 0; j < 4; j++) {
      const a = i * 1.7 + j * 1.6
      puffs.push(P.sphere(k * (0.62 + 0.1 * (j % 2)), ['#FFF6D8', '#FFE79A', '#FFFDF2'][(i + j) % 3], { at: [x + Math.cos(a) * k * 0.5, y + (j % 2) * k * 0.45, z + Math.sin(a) * k * 0.5] }, 16))
    }
  }
  for (let i = 0; i < 34; i++) {
    const k = Math.sqrt((i + 0.5) / 34)
    const a = i * 2.39996
    puff(Math.sin(a) * k * r * 0.92, r * (1.9 + 0.62 * (1 - k * k)), Math.cos(a) * k * r * 0.92, i)
  }
  return merge([tub, P.torus(r * 1.01, r * 0.05, '#FFFDF8', { at: [0, r * 1.9, 0], rot: [Math.PI / 2, 0, 0] }), ...puffs])
}

/** One of Krabi's sea cliffs, `r` round and `h` tall: a sheer block of cream limestone with a few big uneven faces,
 *  broad at the shoulders and undercut at the foot, jungle on top. */
const cliff = (r: number, h: number, turn: number): BufferGeometry => {
  const g = new PlaneGeometry(1, 1, 160, 60)
  const { position: p } = g.attributes
  const ease = (k: number) => Math.min(1, Math.max(0, k)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, k)))
  // Three blocks on top of each other, each cut by six planes of its own.
  const block = (n: number, a: number) => {
    let sum = 0
    for (let i = 0; i < 6; i++) {
      const at = turn + i * 1.047 + 0.3 * Math.sin(i * 2.3 + n * 1.7 + turn)
      const far = 0.9 + 0.08 * Math.sin(i * 4.1 + n * 2.6 + turn * 3)
      sum += (Math.max(0, Math.cos(a - at)) / far) ** 16
    }
    return sum ** (-1 / 16)
  }
  for (let i = 0; i < p.count; i++) {
    const a = (p.getX(i) + 0.5) * Math.PI * 2
    const v = p.getY(i) + 0.5
    const cut = 0.05 * Math.sin(a * 2 + turn)
    const [lo, hi] = [ease((v - 0.3 - cut) / 0.12), ease((v - 0.66 + cut) / 0.1)]
    const face = block(0, a) * 0.93 * (1 - lo) + block(1, a) * 1.02 * (lo - hi) + block(2, a) * 0.94 * hi
    const out = r * face * (0.76 + 0.24 * ease(v / 0.16)) * (1 - 0.3 * ease((v - 0.9) / 0.1))
    p.setXYZ(i, Math.sin(a) * out + 0.1 * r * Math.sin(v * 4 + turn), v * h, Math.cos(a) * out)
  }
  g.computeVertexNormals()
  const { normal } = g.attributes
  const [cream, shade, warm, foot] = [new Color('#FFF0DA'), new Color('#D3B4BC'), new Color('#F2B98F'), new Color('#C9A9A8')]
  const c = new Color()
  const rock = tint(bake(g, '#FFFFFF', {}, true), (x, y, z, i) => {
    const a = Math.atan2(x, z)
    // Clean light and shade, face by face, from the upper left.
    const lit = ease((normal.getX(i) + 0.05) / 0.45)
    const streak = Math.max(0, 1 - Math.abs(a - 0.35 + 0.1 * Math.sin(y * 2)) / 0.2) + Math.max(0, 1 - Math.abs(a + 0.75) / 0.13)
    return c.copy(cream).lerp(shade, lit).lerp(warm, 0.6 * ease(streak * 1.6) * ease((y / h - 0.25) * 2.5)).lerp(foot, 1 - ease(y / h / 0.14))
  })
  const green = ['#48A96C', '#73CF86', '#5CBD78']
  const tufts = [[0, 1, 0, 0.8], [0.52, 0.97, 0.3, 0.42], [-0.55, 0.96, 0.25, 0.46], [0.02, 0.95, 0.5, 0.42], [-0.14, 1.09, 0, 0.52]]
  return merge([rock, ...tufts.map(([x, y, z, k], i) => P.sphere(r * k, green[i % 3], { at: [x * r + 0.1 * r * Math.sin(4 + turn), y * h, z * r], scale: [1, 0.62, 1] }, 30))])
}

/** The calf's trunk along `path`: its own grey in soft bands, a pink tip. */
const trunkAlong = (path: CatmullRomCurve3): BufferGeometry => {
  const [AROUND, UP] = [36, 180]
  const g = new PlaneGeometry(1, 1, AROUND, UP)
  const { position: p } = g.attributes
  const frames = path.computeFrenetFrames(UP)
  for (let i = 0; i < p.count; i++) {
    const row = Math.floor(i / (AROUND + 1))
    const a = -(p.getX(i) + 0.5) * Math.PI * 2
    const t = row / UP
    const r = 0.225 - 0.115 * t + 0.006 * Math.abs(Math.sin(t * Math.PI * 9))
    const at = path.getPointAt(t).addScaledVector(frames.normals[row], Math.cos(a) * r).addScaledVector(frames.binormals[row], Math.sin(a) * r)
    p.setXYZ(i, at.x, at.y, at.z)
  }
  g.computeVertexNormals()
  const [hide, dark] = [new Color('#C7C0CA'), new Color('#B1A9B6')]
  const c = new Color()
  const tube = tint(bake(g, '#FFFFFF', {}, true), (_x, _y, _z, i) => c.copy(hide).lerp(dark, 0.85 * Math.max(0, 1 - 7 * Math.abs(Math.sin((Math.floor(i / (AROUND + 1)) / UP) * Math.PI * 9))) ))
  return merge([tube, P.sphere(0.125, '#FFA3C2', { at: path.getPointAt(1).toArray(), scale: [1, 0.75, 1] }, 28)])
}

/** The number 3 road's hill, high at the back: how high its top is at (x, z). */
const HILL = [1.46, 1.88]
const hillTop = (x: number, z: number) => {
  const rho = Math.min(1, (Math.abs(x / HILL[0]) ** 3.2 + Math.abs(z / HILL[1]) ** 3.2) ** (1 / 3.2))
  return (1.55 - 0.6 * z) * (1 - rho ** 9) ** 0.5
}
const hill = (): BufferGeometry => {
  const [AROUND, OUT] = [120, 60]
  const g = new PlaneGeometry(1, 1, AROUND, OUT)
  const { position: p } = g.attributes
  for (let i = 0; i < p.count; i++) {
    const a = (p.getX(i) + 0.5) * Math.PI * 2
    const k = Math.sin(((0.5 - p.getY(i)) * Math.PI) / 2)
    const edge = (Math.abs(Math.sin(a) / HILL[0]) ** 3.2 + Math.abs(Math.cos(a) / HILL[1]) ** 3.2) ** (-1 / 3.2)
    const [x, z] = [Math.sin(a) * edge * k, Math.cos(a) * edge * k]
    p.setXYZ(i, x, hillTop(x, z), z)
  }
  g.computeVertexNormals()
  const [low, high] = [new Color('#5CC27A'), new Color('#8FE08C')]
  const c = new Color()
  return tint(bake(g, '#FFFFFF', {}, true), (_x, y) => c.copy(low).lerp(high, Math.min(1, y / 2.2)))
}
/** A band along the road over the hill: from `left` to `right` of its middle, `up` off the grass, from `a` to `b` (0..1). */
const lane = (road: CatmullRomCurve3, color: string, left: number, right: number, up: number, a = 0, b = 1): BufferGeometry => {
  const [N, M] = [Math.max(3, Math.round(700 * (b - a))), 8]
  const g = new PlaneGeometry(1, 1, M, N)
  const { position: p } = g.attributes
  for (let i = 0; i < p.count; i++) {
    const t = a + (b - a) * (0.5 - p.getY(i))
    const at = road.getPointAt(t)
    const go = road.getTangentAt(t)
    const s = 0.5 - p.getX(i)
    const off = left + (right - left) * s
    // (Its two edges turn down into the grass.)
    const x = at.x - go.z * off
    const z = at.z + go.x * off
    p.setXYZ(i, x, hillTop(x, z) + (s === 0 || s === 1 ? up - 0.05 : up), z)
  }
  g.computeVertexNormals()
  return bake(g, color, {}, true)
}

export const COVERS: Record<string, (s: Stage) => void> = {
  // ---- Thailand: the house
  'thailand/street': (s) => {
    s.who('nick', { at: [0.6, 0, -0.25], yaw: -12, gesture: 'wave' })
    s.who('ji', { at: [-0.62, 0, -0.25], yaw: 14, mouth: 0.4 })
    s.kaylee({ at: [0, 0, 0.45], gesture: 'cheer' })
  },
  'thailand/upstairs': (s) => {
    s.kaylee({ look: 'bow', pose: 'sit', at: [-0.05, 0.34, 0], yaw: 10, mouth: 0.6 })
    s.add(solid(merge([P.rbox(1.3, 0.34, 0.9, 0.15, '#FF8FB8', { at: [0, 0.17, 0] }), P.rbox(1.34, 0.1, 0.94, 0.05, '#FFFFFF', { at: [0, 0.05, 0] })]), s.bag))
    s.add(packed('teddy', s.bag), { at: [0.46, 0.34, 0.12], yaw: -20, scale: 1.7 })
  },
  'thailand/wardrobe': (s) => void s.kaylee({ look: 'crown,gown,wings,party', yaw: -14, gesture: 'cheer' }),
  'thailand/boardgames': (s) => {
    s.add(solid(merge(dieParts()), s.bag), { at: [0.035, 0.03, 0.05], yaw: 32, scale: 1.15 })
    const pawn = (who: Parameters<typeof pawnParts>[0], at: [number, number, number], yaw: number, scale = 1) => s.add(solid(merge(pawnParts(who)), s.bag), { at, yaw, scale })
    pawn('kaylee', [-0.035, 0, 0.03], -28, 1.15)
    pawn('gan', [-0.075, 0, -0.03], -26)
    pawn('bb', [0.0, 0, -0.05], -40)
    s.cam.pitch = 12
  },
  'thailand/bangkok': (s) => {
    const { root, body } = buildTuktuk(1, s.bag)
    // The family rides in it, not its own driver and passenger; nothing crosses the driver's face.
    body.children.slice(6).forEach((o) => (o.visible = false))
    without(body, [-0.46, 1.83, 1.03], [0.46, 1.89, 1.09])
    s.add(root)
    s.who('joy', { pose: 'sit', at: [-0.05, 0.98, 0.5], gesture: 'tiller', mouth: 0.6, scale: 0.86, yaw: 16 })
    s.who('ken', { at: [1.0, 0.94, 0.1], gesture: 'cheer', yaw: 14, scale: 1.4 })
    // (A wide step for him, in the tuk-tuk's own pink and butter.)
    s.add(solid(merge([P.rbox(0.8, 0.44, 0.72, 0.14, '#FF4F9A', { at: [0.98, 0.7, 0.06] }), P.rbox(0.82, 0.08, 0.74, 0.03, '#FBEA9A', { at: [0.98, 0.72, 0.06] })]), s.bag))
    s.cam = { yaw: 22, pitch: 7, fov: 28 }
  },
  // ---- The mall
  'thailand/hall': (s) => {
    s.kaylee({ look: 'overalls', at: [0, 0.18, 0], gesture: 'cheer', yaw: -6 })
    ;[[-0.62, 0.1, 0.1, 0.17], [-0.36, 0.12, 0.34, 0.16], [-0.06, 0.1, 0.44, 0.17], [0.27, 0.12, 0.36, 0.17], [0.56, 0.1, 0.14, 0.16], [0.42, 0.34, 0.2, 0.14], [-0.5, 0.36, 0.14, 0.14], [0.72, 0.8, 0.05, 0.12], [-0.7, 0.95, 0, 0.12]].forEach(([x, y, z, r], i) => ball(s, r, BALLS[i % 6], [x, y, z]))
  },
  'thailand/vet': (s) => {
    s.who('patient-puppy', { at: [0.32, 0, 0.2], yaw: -8, mouth: 0.6 })
    s.kaylee({ wear: ['scrubs', 'scrub-cap'], at: [-0.42, 0, -0.1], yaw: 22, gesture: 'wave' })
  },
  'thailand/cafe': (s) => {
    s.kaylee({
      wear: ['apron', 'chef-hat'], at: [-0.15, 0, 0], yaw: 74, head: [-6, -68, 6], mouth: 0.85,
      rig: ({ armL, armR }) => {
        armL.rotation.set(0, 0.42, -2.08, 'YXZ')
        armR.rotation.z = 1.85
      },
    })
    const cup = buildCup(s.bag)
    cup.cream.visible = cup.straw.visible = cup.liquid.visible = true
    cup.liquid.scale.y = 0.25
    cup.liquidMat.uniforms.uFlat.value.set('#FF5797')
    const berry = buildItem('strawberry', s.bag)
    berry.scale.setScalar(0.42)
    berry.position.set(-0.04, 0.29, 0.058)
    berry.rotation.z = 0.35
    cup.root.add(berry)
    s.add(cup.root, { at: [0.19, 0.3, 0.08], scale: 1.72, tip: [0, 0, -6] })
    s.cam.pitch = 3
  },
  'thailand/barber': (s) => {
    const dad = s.who('nick', { gesture: 'silly', yaw: -8 })
    wearHair(dad.rig, 'j.roygbvproygbvproygbvproygb.s', s.bag)
  },
  'thailand/race': (s) => {
    s.add(solid(merge([P.rbox(0.72, 0.2, 1.5, 0.09, '#FF7A4D', { at: [-0.42, 0, 0] }), P.rbox(0.72, 0.2, 1.5, 0.09, '#FFC83D', { at: [0.42, 0, 0] })]), s.bag), { tip: [24, 0, 0] })
    s.kaylee({ pose: 'sit', at: [-0.42, 0.1, 0], gesture: 'cheer' })
    s.who('hall-kid-3', { pose: 'sit', at: [0.42, 0.1, 0.1], gesture: 'cheer' })
    s.cam.yaw = -14
  },
  'thailand/blocks': (s) => {
    const cells = [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [1, 2]]
    cells.forEach(([c, r], i) => s.add(brick(BRICK_COLORS[i % 5], s.bag), { at: [(c - 1) * BW, r * BH + BH / 2, 0], yaw: r === 2 ? 6 : 0 }))
    s.who('hall-kid-1', { at: [0, BH * 3, 0], pose: 'sit', gesture: 'cheer' })
    s.cam.yaw = 18
  },
  'thailand/mountain': (s) => {
    s.add(solid(merge([P.cyl(0.34, 1.0, 1.0, '#FFC83D', { at: [0, 0.5, 0] }, 48), P.cyl(0.36, 0.36, 0.06, '#FF5A5A', { at: [0, 1.0, 0] }, 40)]), s.bag))
    ;([['pink', -0.3, 0.62, 0.46], ['blue', 0.34, 0.66, 0.42], ['mint', 0.02, 0.36, 0.72], ['lilac', -0.55, 0.22, 0.62], ['pink', 0.6, 0.26, 0.55]] as const).forEach(([c, x, y, z]) => s.add(holdShape(c, s.bag), { at: [x, y, z], tip: [-34, 0, 0], yaw: x * 60, scale: 1.25 }))
    s.kaylee({ at: [0, 1.02, 0], gesture: 'cheer', yaw: 6 })
    const m = new Monkey(s.bag, 'm')
    m.place([0, 0, 0], 0)
    m.play('cheer')
    for (let t = 0; t < 0.5; t += 1 / 60) (m as unknown as { update(dt: number, t: number): void }).update(1 / 60, t)
    s.add(m.root, { at: [0.72, 0.1, 0.62], yaw: -14, scale: 1.25 })
  },
  'thailand/boxing': (s) => void s.kaylee({ wear: ['gloves', 'mongkhon'], yaw: 16, arms: [-1.75, 0.15, -1.2, -0.25], lean: [5, 0, 4], mouth: 0.7 }),
  'thailand/skypod': (s) => {
    s.add(solid(merge([P.cyl(0.95, 0.95, 0.16, '#4B3FA0', { rot: [Math.PI / 2, 0, 0] }, 60), P.torus(0.95, 0.07, '#B79BF2')]), s.bag), { at: [0, 0.95, -0.35] })
    BALLS.forEach((c, i) => {
      const a = (i / 6) * Math.PI * 2 + 0.5
      s.add(solid(merge([P.sphere(0.19, c, { scale: [1, 1, 0.6] }, 28), P.torus(0.2, 0.035, '#FFFFFF')]), s.bag), { at: [Math.sin(a) * 0.62, 0.95 + Math.cos(a) * 0.62, -0.25] })
    })
    s.who('hall-kid-2', { at: [-0.05, 0, 0.35], yaw: 8, gesture: 'cheer' })
  },
  'thailand/frame': (s) => {
    // Out of the big frame's tube slide.
    s.add(solid(merge([P.torus(0.72, 0.18, '#FFC83D', { at: [0, 0.68, 0.1] }), P.torus(0.72, 0.16, '#F2A91E', { at: [0, 0.68, -0.14] }), P.cyl(0.72, 0.72, 0.04, '#5B3FA8', { at: [0, 0.68, -0.3], rot: [Math.PI / 2, 0, 0] }, 56)]), s.bag))
    s.who('hall-kid-3', { at: [0, 0.02, 0.28], gesture: 'cheer', pose: 'sit' })
    s.cam.yaw = 14
  },
  // ---- Krabi
  'thailand/krabi': (s) => {
    // The beach under the tall cliffs, and the crab who lives on it.
    s.add(solid(cliff(0.96, 3.65, 0.4), s.bag), { at: [-0.74, 0, -0.75] })
    s.add(solid(cliff(0.72, 2.5, 1.1), s.bag), { at: [1.12, 0, -0.85] })
    s.add(solid(merge([
      P.rbox(4.75, 0.6, 3.8, 0.12, '#3FC1CF', { at: [0, -0.3, 0.2] }),
      P.cyl(1.72, 1.8, 0.1, '#FFFFFF', { at: [0, 0.03, 0.05], scale: [1, 1, 0.84] }, 72),
      P.sphere(1.66, '#FFE3A6', { at: [0, 0.05, 0.02], scale: [1, 0.16, 0.84] }, 56),
    ]), s.bag))
    s.add(buildCrab(s.bag).root, { at: [0.05, 0.25, 0.85], scale: 3.7 })
    s.cam = { yaw: 0, pitch: 12, fov: 24 }
  },
  'thailand/chang': (s) => {
    // Bath time at the camp: the calf in his tub squirts Kaylee.
    const space = new Group()
    const calf = new Elephant(s.bag, { ...ELEPHANTS.find((e) => e.id === 'khanom')!, x: 0, z: 0 }, { space, floor: () => 0.03 })
    space.add(calf.root, calf.trunk.root)
    for (let t = 0; t < 1; t += 1 / 60) calf.update(1 / 60, t, new Vector3(0.6, 2, 2), 1, null)
    const { pts } = calf.trunk
    const curl = new CatmullRomCurve3([[0, 0, -0.12], [0.05, -0.03, 0.16], [0.34, 0.0, 0.38], [0.63, 0.34, 0.36], [0.62, 0.82, 0.32], [0.4, 1.14, 0.28], [0.26, 1.42, 0.28]].map(([x, y, z]) => new Vector3(x, y, z).add(pts[0])))
    // (Never mid-blink.)
    setLids((calf as unknown as { eyes: Group }).eyes, 1)
    // The same trunk in one smooth piece: up this close its segments' seams show.
    calf.trunk.root.visible = false
    space.add(solid(trunkAlong(curl), s.bag))
    // The water: a fountain out of the trunk's tip, each jet ending in a drop.
    const tip = curl.getPointAt(1)
    const water: BufferGeometry[] = []
    const drop = (x: number, y: number, r: number, color: string, lean = 0) =>
      water.push(sculpt(color, 28, (p) => { if (p.y > 0) { const k = (1 - p.y) ** 0.75 / Math.sqrt(1 - p.y * p.y + 1e-6); p.x *= Math.min(1, k); p.z *= Math.min(1, k); p.y *= 1.7 } }, { at: [tip.x + x, tip.y + y, tip.z], scale: [r, r, r], rot: [0, 0, lean] }))
    ;[[-0.8, 0.7], [-0.36, 1.25], [0.32, 1.25], [0.76, 0.7]].forEach(([out, rise], j) => {
      for (let i = 0; i < 80; i++) {
        const t = (i / 79) * 0.78
        water.push(P.sphere(0.05 + 0.07 * t, j === 1 || j === 2 ? '#8AD8FB' : '#4BAEF0', { at: [tip.x + out * t, tip.y + rise * 4 * t * (1 - t) * 0.6, tip.z] }, 18))
      }
    })
    drop(-0.88, 0.0, 0.12, '#4BAEF0', -0.25)
    drop(0.86, 0.0, 0.12, '#4BAEF0', 0.25)
    drop(-0.45, 0.12, 0.09, '#8AD8FB')
    drop(0.42, 0.12, 0.09, '#8AD8FB')
    space.add(solid(merge(water), s.bag))
    s.add(space, { at: [0.3, 0, 0], yaw: 6, scale: 1.3 })
    s.add(solid(merge([
      P.cyl(1.2, 1.04, 0.72, '#FF8FB8', { at: [0, 0.36, 0] }, 64),
      P.torus(1.2, 0.09, '#FFC4DA', { at: [0, 0.72, 0], rot: [Math.PI / 2, 0, 0] }),
      P.cyl(1.15, 1.15, 0.06, '#7FD6F8', { at: [0, 0.74, 0] }, 64),
      ...Array.from({ length: 22 }, (_, i) => P.sphere(0.2 + 0.09 * Math.sin(i * 2.7), i % 4 ? '#FFFFFF' : '#D9F1FF', { at: [Math.sin(i * 0.2856) * 1.04, 0.84 + 0.06 * Math.sin(i * 1.9), Math.cos(i * 0.2856) * 1.04] }, 24)),
    ]), s.bag), { at: [0.3, 0, 0.1] })
    s.kaylee({ at: [-0.98, 0, 1.3], yaw: 12, gesture: 'cheer', mouth: 0.9, scale: 1.38 })
    s.cam = { yaw: 0, pitch: 8, fov: 24 }
  },
  'thailand/feed': (s) => {
    s.toy('mali', { act: 'wave', secs: 0.7, yaw: 24 })
    s.add(banana(s.bag), { at: [1.6, 0.5, 2.6], scale: 4, tip: [0, 0, 20] })
  },
  'thailand/drinks': (s) => {
    s.toy('khanom', { act: 'hop', secs: 0.9, yaw: 18 })
    const glass = new Group()
    const straw = buildStraw(s.bag, 'pink')
    straw.position.set(0.02, 0.1, 0)
    straw.rotation.z = -0.22
    glass.add(
      straw,
      solid(merge([P.cyl(0.11, 0.085, 0.3, '#A86B45', { at: [0, 0.15, 0] }, 36), P.cyl(0.112, 0.112, 0.05, '#FFF7F0', { at: [0, 0.31, 0] }, 36), P.torus(0.112, 0.012, '#FFFFFF', { at: [0, 0.335, 0], rot: [Math.PI / 2, 0, 0] })]), s.bag),
    )
    s.add(glass, { at: [1.45, 0, 2.3], scale: 4.4 })
  },
  'thailand/pier': (s) => {
    // Close on the prow, where the ribbons go.
    const b = buildLongtail(s.bag)
    b.setRibbons(['hotpink', 'butter', 'mint', 'sky', 'lavender'])
    b.setGarland(true)
    for (let i = 0; i < 30; i++) b.animate(0, 0.8, i / 60, 1 / 60)
    s.add(b.root)
    s.kaylee({ wear: ['sunhat'], at: [0.05, 0.5, 1.7], gesture: 'cheer', yaw: 16, scale: 1.9 })
    s.cam = { yaw: 34, pitch: 10, fov: 44 }
  },
  'thailand/bay': (s) => {
    const b = buildLongtail(s.bag)
    b.setRibbons(['hotpink', 'butter', 'mint'])
    s.add(b.root)
    // (Bigger than life in their boat, so she sees who's aboard.)
    s.kaylee({ wear: ['sunhat', 'sunglasses'], at: [0, 0.5, 1.75], gesture: 'cheer', scale: 1.7, yaw: 18 })
    s.who('nick', { pose: 'sit', at: [0, 0.5, -1.4], gesture: 'wave', scale: 1.6, yaw: 18 })
    s.who('ji', { pose: 'sit', at: [0, 0.5, 0.2], mouth: 0.5, scale: 1.6, yaw: 18 })
    s.cam = { yaw: 40, pitch: 10, fov: 44 }
  },
  'thailand/boatrace': (s) => {
    const b = buildBananaBoat(s.bag)
    const { monkey } = buildMonkeyCrew(b, s.bag)
    monkey.root.scale.setScalar(3.98)
    monkey.root.position.z = -0.14
    monkey.body.rotation.set(-0.13, 0.59, -0.07)
    monkey.armL.rotation.z = -2.05
    monkey.armR.rotation.x = -0.3
    s.add(b.root, { yaw: -51, tip: [-10, 0, 0] })
    // A finish flag behind the rider, clear of his face.
    const flag = new Group()
    flag.add(solid(P.cyl(0.054, 0.054, 4.1, '#60424C', { at: [0, 0.75, 0] }), s.bag))
    flag.add(solid(P.sphere(0.115, '#FFC83D', { at: [0, 2.82, 0] }), s.bag))
    const cloth = s.bag.add(new PlaneGeometry(1.32, 1.02, 24, 1)).translate(-0.66, 2.19, 0)
    const p = cloth.attributes.position
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 0.1 * Math.sin(p.getX(i) * 5))
    const checks = checker(s.bag, 4, 3)
    checks.colorSpace = SRGBColorSpace
    flag.add(new Mesh(cloth, s.bag.add(new MeshBasicMaterial({ map: checks }))))
    s.add(flag, { at: [-1.14, 1.12, -1.45], tip: [0, 0, 8] })
    // Sweep the wake up into tapered crests, with white foam at the bow.
    const crest = (p: Vector3) => { p.y = p.y * (1 - 0.3 * p.x) + 1.28 * p.x * p.x }
    s.add(solid(merge([
      P.sphere(1, '#28BCEB', { at: [0, -0.31, 0], scale: [2.3, 0.26, 1.25] }, 40),
      sculpt('#55E4FF', 36, crest, { at: [0.84, -0.14, 0.84], scale: [1.64, 0.27, 0.43], rot: [0, 0, 0.27] }),
      sculpt('#FFFDFB', 36, crest, { at: [0.48, -0.13, 1.1], scale: [1.41, 0.17, 0.25], rot: [0, 0, 0.27] }),
      sculpt('#80EFFF', 32, crest, { at: [-1.17, -0.07, 1.18], scale: [1.01, 0.21, 0.32], rot: [0, 0, -0.32] }),
      P.sphere(0.13, '#C7F7FF', { at: [-2.13, 0.69, 1.12] }),
      P.sphere(0.16, '#85ECFF', { at: [2.34, 1.04, 0.65], scale: [1, 1.65, 1], rot: [0, 0, -0.66] }),
      P.sphere(0.09, '#FFFFFF', { at: [1.99, 0.83, 0.85] }),
    ]), s.bag))
    s.cam = { yaw: 0, pitch: 10, fov: 27 }
  },
  'thailand/hill': (s) => {
    // Kaylee paints Pui, the little cloud, back to sunset pink with a french fry.
    const pui = new Puff('pui', s.bag)
    pui.setColor(new Color('#FFA7B8'))
    for (let i = 0; i < 60; i++) pui.update(1 / 60, i / 60)
    s.add(pui.root, { at: [0.55, 1.3, -0.3], yaw: -14, scale: 0.66 })
    s.kaylee({ wear: ['sunhat'], at: [-0.3, 0, 0.1], yaw: 16, scale: 1.2, gesture: 'cheer' })
    // The fry in her hand, its painted end up on Pui's side.
    const grip = new Vector3(0.14, 0.7, 0.12)
    const fry = buildFry(s.bag)
    fry.tint(DIP_COLOR.dragon)
    const [size, lean] = [1.7, (-38 * Math.PI) / 180]
    // (Held 0.34 up its length from the dipped end, which points up and in.)
    const along = new Vector3(-Math.sin(lean), Math.cos(lean), 0).multiplyScalar(0.34 * size)
    s.add(fry.root, { at: grip.clone().add(along).toArray(), tip: [0, 0, 180 - 38], scale: size })
  },
  'thailand/sea-house': (s) => {
    // The pink house on its long legs (a short, chubby one: the game's is too wide for a card), and Kaylee on its porch
    // with the paint roller.
    const [pink, cream, D] = ['#FF9CC3', '#FFF6EA', 0.98]
    const slope = Math.atan2(1.15, 1.45)
    const heart = outline('heart', 1)
    const window = (x: number, y: number) => [P.rbox(0.72, 0.74, 0.08, 0.04, cream, { at: [x, y, 0.78] }), P.rbox(0.56, 0.58, 0.1, 0.03, '#BDEBFF', { at: [x, y, 0.785] }), P.box(0.05, 0.58, 0.12, cream, { at: [x, y, 0.785] }), P.box(0.56, 0.05, 0.12, cream, { at: [x, y, 0.785] }), P.rbox(0.8, 0.16, 0.2, 0.04, cream, { at: [x, y - 0.44, 0.87] }), ...['#FFC83D', '#FF6FA5', '#B892FF', '#FFC83D'].map((c, i) => P.sphere(0.095, c, { at: [x - 0.28 + i * 0.187, y - 0.33, 0.9] }, 16))]
    s.add(solid(merge([
      // The sea, legs, porch, walls and the front's point.
      P.cyl(2.05, 1.95, 0.24, '#4FC9E8', { at: [0, 0, 0.45], scale: [1, 1, 0.82] }, 64),
      ...[-1.5, 0, 1.5].flatMap((x) => [-0.7, 1.55].map((z) => P.torus(0.19, 0.035, '#FFFFFF', { at: [x, 0.12, z], rot: [Math.PI / 2, 0, 0] }))),
      ...[-1.5, 0, 1.5].flatMap((x) => [-0.7, 1.55].map((z) => P.cyl(0.1, 0.12, D + 0.1, WOOD.post, { at: [x, D / 2, z] }, 20))),
      ...Array.from({ length: 9 }, (_, i) => P.rbox(0.385, 0.16, 2.7, 0.04, i % 2 ? WOOD.deck : WOOD.deckB, { at: [-1.6 + i * 0.4, D, 0.45] })),
      P.rbox(2.5, 1.5, 1.5, 0.05, pink, { at: [0, D + 0.8, 0] }),
      P.prism([[-1.25, 0], [1.25, 0], [0, 0.99]], 1.48, pink, { at: [0, D + 1.52, 0] }),
      // The roof's two sides, with a row of round tiles along the front edge.
      ...[-1, 1].flatMap((k) => [
        P.rbox(1.95, 0.17, 2.0, 0.07, '#F0716F', { at: [k * 0.76, D + 1.98, 0.08], rot: [0, 0, -k * slope] }),
        ...Array.from({ length: 6 }, (_, i) => P.sphere(0.17, i % 2 ? '#FF9A93' : '#F0716F', { at: [k * (0.12 + i * 0.27), D + 2.5 - i * 0.215, 1.06], scale: [1, 1, 0.5] }, 20)),
      ]),
      P.prism(heart.map(([x, y]): [number, number] => [x * 0.27, y * 0.27]), 0.1, '#FF4F9A', { at: [0, D + 1.86, 0.77] }),
      ...window(-0.72, D + 0.95),
      P.rbox(0.74, 1.24, 0.1, 0.05, cream, { at: [0.45, D + 0.68, 0.76] }),
      P.rbox(0.6, 1.14, 0.12, 0.05, '#9062F3', { at: [0.45, D + 0.65, 0.775] }),
    ]), s.bag), { yaw: -14 })
    s.kaylee({ at: [0.72, D + 0.08, 1.5], yaw: -4, arms: [0, -0.5, 0, 2.5], mouth: 0.8, scale: 1.5 })
    s.add(solid(merge([P.cyl(0.045, 0.05, 0.36, WOOD.pale, { at: [0, 0, 0] }, 20), P.cyl(0.02, 0.02, 0.34, '#8A8A92', { at: [0, 0.33, 0] }, 14), P.cyl(0.13, 0.13, 0.6, '#FFD84A', { at: [0, 0.56, 0], rot: [0, 0, Math.PI / 2] }, 32)]), s.bag), { at: [1.13, D + 0.92, 1.8], tip: [0, 0, -26], scale: 1.25 })
    s.cam = { yaw: 0, pitch: 5, fov: 24 }
  },
  'thailand/truck': (s) => {
    // The hill's own truck, waiting in the parking lot: Mom and Dad aboard, Kaylee waving everyone on.
    const truck = buildHillTruck(s.bag)
    truck.update(1 / 60, 0)
    s.add(truck.root, { yaw: 38 })
    // (Up close to its windows on our side, so their faces fill them.)
    const inside = (z: number): [number, number, number] => truck.root.localToWorld(new Vector3(-0.55, 0.62, z)).toArray()
    truck.root.updateWorldMatrix(true, false)
    s.who('nick', { at: inside(-2.2), yaw: 12, scale: 1.05, gesture: 'wave', mouth: 0.4 })
    s.who('ji', { at: inside(-0.95), yaw: 12, scale: 1.1, mouth: 0.4 })
    s.kaylee({ at: [1.6, 0, 3], yaw: 4, gesture: 'wave', mouth: 0.7, scale: 1.9 })
  },
  // ---- Nan
  'thailand/nan': (s) => {
    const car = buildPajero(s.bag)
    // (No maker's badge.)
    without(car.root, [-0.3, 0.9, 2.4], [0.3, 1.3, 2.6])
    s.add(car.root)
    s.who('ji', { pose: 'sit', at: [-0.45, 0.72, 0.38], mouth: 0.4, scale: 0.9 })
    s.who('nick', { pose: 'sit', at: [0.45, 0.72, 0.38], scale: 0.86 })
    s.kaylee({ at: [0, 1.84, -0.1], gesture: 'cheer', scale: 2.25, rig: ({ legL, legR, tail }) => [legL, legR, tail].forEach((o) => o && (o.visible = false)) })
    // Nan's green mountains, and the sea of cloud the road climbs out of.
    const peak = (x: number, z: number, r: number, h: number, c: string, cap: string) => {
      const hill = sculpt(c, 64, (p) => {
        const [k, w, a] = [(p.y + 1) / 2, Math.hypot(p.x, p.z) || 1, Math.atan2(p.x, p.z)]
        const out = w < 1e-4 ? 0 : Math.cos((k * Math.PI) / 2) ** 0.65 * (1 + 0.05 * Math.sin(a * 5))
        p.set((p.x / w) * out, k, (p.z / w) * out)
      }, { at: [x, -0.5, z], scale: [r, h, r] })
      tint(hill, (hx, y) => new Color(y > h * 0.62 ? cap : c).lerp(new Color('#2B5F7A'), 0.28 * Math.max(0, (hx - x) / r)))
      // (Painted, not lit: the car's shadow would fall on it like a stain.)
      s.add(new Mesh(s.bag.add(hill), s.bag.add(new MeshBasicMaterial({ vertexColors: true }))))
    }
    peak(-1.35, -3, 1.3, 3.9, '#48A96C', '#8FDD94')
    peak(1.4, -3, 1.3, 3.3, '#3E9E78', '#73CF9E')
    s.add(solid(merge([[-1.75, 0.35, 1.8, 0.5], [-1.15, 0.2, 2.5, 0.55], [-0.45, 0.1, 2.8, 0.42], [0.2, 0.1, 2.8, 0.5], [0.85, 0.2, 2.6, 0.48], [1.4, 0.25, 2.3, 0.55], [1.95, 0.3, 1.8, 0.45]].map(([x, y, z, r]) => P.sphere(r, '#FFFFFF', { at: [x, y, z], scale: [1.15, 0.9, 0.7] }, 32))), s.bag))
    s.cam = { yaw: 0, pitch: 7, fov: 26 }
  },
  'thailand/three': (s) => {
    // The road that bends like a 3 down its hill, and Kaylee in the family's car on it.
    const road = new CatmullRomCurve3(([[-0.62, -0.92], [-0.35, -1.3], [0.12, -1.44], [0.6, -1.3], [0.82, -0.9], [0.62, -0.46], [0.2, -0.27], [-0.06, -0.08], [0.24, 0.11], [0.74, 0.26], [1.02, 0.7], [0.82, 1.16], [0.28, 1.38], [-0.3, 1.32], [-0.82, 1.04]] as const).map(([x, z]) => new Vector3(x * 0.92 - 0.02, 0, z * 0.95 + 0.04)))
    s.add(solid(merge([
      hill(),
      lane(road, '#FFF6E4', -0.33, 0.33, 0.025),
      lane(road, '#6E6480', -0.28, 0.28, 0.04),
      ...Array.from({ length: 22 }, (_, i) => lane(road, '#FFD84A', -0.027, 0.027, 0.055, (i + 0.25) / 22, (i + 0.75) / 22)),
    ]), s.bag))
    // A few round trees at the back.
    ;[[-1.02, -1.3, 0.34], [-0.82, -0.68, 0.27], [1.12, -1.25, 0.27]].forEach(([x, z, r], i) =>
      s.add(solid(merge([P.cyl(0.05, 0.06, 0.3, '#A07A63', { at: [0, 0.1, 0] }), P.sphere(r, ['#3E9E78', '#48A96C'][i % 2], { at: [0, 0.2 + r * 0.8, 0] }, 28), P.sphere(r * 0.66, ['#48A96C', '#5CBD78'][i % 2], { at: [-r * 0.3, 0.3 + r * 1.25, 0.05] }, 24)]), s.bag), { at: [x, hillTop(x, z), z] }))
    const car = new Group()
    // (A plain grille: no badge on a cover.)
    car.add(buildPajero(s.bag).root, solid(P.rbox(0.28, 0.24, 0.06, 0.03, '#3E3849', { at: [0, 1.1, 2.52] }), s.bag))
    s.add(car, { at: [-0.92, hillTop(-0.9, 1.25) + 0.02, 1.25], yaw: -36, tip: [14, 0, 0], scale: 0.32 })
    s.kaylee({ at: [-0.95, hillTop(-0.9, 1.25) + 0.26, 1.24], yaw: 4, tip: [-14, 0, 0], gesture: 'cheer', mouth: 0.8, scale: 1.3, rig: ({ legL, legR, tail }) => [legL, legR, tail].forEach((o) => o && (o.visible = false)) })
    s.cam = { yaw: 0, pitch: 42, fov: 24 }
  },
  'thailand/drive': (s) => {
    const car = buildPajero(s.bag)
    s.add(car.root)
    s.who('ji', { pose: 'sit', at: [-0.45, 0.72, 0.38], mouth: 0.4, scale: 0.9 })
    s.who('nick', { pose: 'sit', at: [0.45, 0.72, 0.38], scale: 0.86 })
    s.cam = { yaw: 34, pitch: 10, fov: 24 }
  },
  'thailand/cup': (s) => {
    // The champion in her pink kart, the big gold Cup riding beside her (the game's own has a word on its base).
    const kart = buildKart(s.bag, undefined, { horn: false })
    dressKart(kart, 'kaylee', s.bag)
    kart.animate(-0.8, 0, 0, 0)
    // (Its nose tips away from a camera this low, stripe and all: a round bonnet with one of her hearts instead.)
    const heart = Array.from({ length: 48 }, (_, i): [number, number] => {
      const a = (i / 48) * Math.PI * 2
      return [-0.0095 * 16 * Math.sin(a) ** 3, 0.0095 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]
    })
    kart.body.add(solid(merge([
      P.rbox(0.95, 0.34, 0.8, 0.12, PINK_KART.body, { at: [0, 0.63, 0.78], rot: [0.12, 0, 0] }),
      P.prism(heart, 0.05, PINK_KART.trim, { at: [0, 0.6, 1.18], rot: [0.12, 0, 0] }),
    ]), s.bag))
    s.add(kart.root)
    s.kaylee({ pose: 'sit', at: [-0.28, 0.58, -0.3], scale: 2, yaw: 20, mouth: 0.85, head: [-4, 4, -5], arms: [-0.15, -2.15, -0.5, 1.5] })
    const gold = '#FFC83D'
    s.add(solid(merge([
      P.cyl(0.24, 0.28, 0.12, '#8B5FD0', { at: [0, 0.06, 0] }, 40),
      P.cyl(0.08, 0.19, 0.26, gold, { at: [0, 0.24, 0] }, 32),
      P.sphere(0.13, gold, { at: [0, 0.4, 0] }, 24),
      P.cyl(0.42, 0.17, 0.52, gold, { at: [0, 0.7, 0] }, 48),
      P.torus(0.42, 0.045, '#FFE89A', { at: [0, 0.96, 0], rot: [Math.PI / 2, 0, 0] }),
      P.torus(0.17, 0.05, gold, { at: [-0.44, 0.76, 0] }),
      P.torus(0.17, 0.05, gold, { at: [0.44, 0.76, 0] }),
    ]), s.bag), { at: [0.76, 0.65, 0.08], yaw: 28, scale: 1.06, tip: [0, 0, -7] })
    s.cam = { yaw: 28, pitch: 12, fov: 30 }
  },
  'thailand/rice': (s) => {
    const lung = s.who('lung', { yaw: -12, arms: [-1.2, 0.35, -1.2, -0.35], mouth: 0.5 })
    const ngob = lungNgob(s.bag)
    ngob.position.set(0, lung.rig.face.headY + lung.rig.face.R * 0.82, -0.02)
    ngob.rotation.x = -0.12
    lung.rig.head.add(ngob)
    s.add(sheaf(s.bag), { at: [0.05, 0.42, 0.42], tip: [0, 0, 24], scale: 1.15 })
    s.add(sheaf(s.bag), { at: [-0.1, 0.42, 0.4], tip: [0, 0, -16], scale: 1.1 })
  },
  'thailand/salt': (s) => {
    s.who('pa-kluea', { yaw: -12, gesture: 'wave' })
    const b = buildBasket(s.bag, 0.34, 0.32)
    s.add(b.root, { at: [0.42, 0, 0.55] })
    s.add(solid(merge([P.cone(0.31, 0.34, '#FFFFFF', { at: [0, 0.48, 0] }, 30), P.sphere(0.3, '#FFFFFF', { at: [0, 0.32, 0], scale: [1, 0.4, 1] }, 24)]), s.bag), { at: [0.42, 0, 0.55] })
  },
  // ---- Koh Samet
  'thailand/island': (s) => {
    s.kaylee({ wear: ['sunhat', 'sunglasses', 'floaties'], yaw: -8, gesture: 'cheer' })
    s.add(umbrella(s.bag).root, { at: [0.34, 0, -0.6], tip: [8, 0, -14], scale: 0.72 })
    s.add(beachBall(s.bag).root, { at: [0.56, 0, 0.35], tip: [20, 0, 30], scale: 0.9 })
  },
  // ---- Flamingo Key
  'keys/house': (s) => {
    // Noodle the snake rises from her coils beside her, as tall as she is.
    s.kaylee({ wear: ['sunhat'], at: [-0.12, 0, 0], yaw: 8, gesture: 'cheer' })
    const noodle = new Snake(s.bag, 'noodle')
    noodle.paint(4)
    const pts = [[0.4, 0.74, 0.62], [0.45, 0.62, 0.55], [0.56, 0.5, 0.5], [0.56, 0.38, 0.48], [0.42, 0.29, 0.5], [0.3, 0.2, 0.6], [0.34, 0.11, 0.78], [0.54, 0.09, 0.84], [0.68, 0.09, 0.66], [0.6, 0.09, 0.46], [0.36, 0.09, 0.42], [0.14, 0.09, 0.52], [0.04, 0.08, 0.72], [0.14, 0.06, 0.92], [0.34, 0.05, 1]].map(([x, y, z]) => new Vector3(x, y, z))
    for (let i = 0; i < 30; i++) noodle.lay(pts, 0.095, [], new Vector3(0.2, 1.1, 6), 1 / 60, { at: new Vector3(0.36, 0, 0.1), k: 1 })
    s.add(noodle.root)
  },
  // ---- Canada
  'canada/bath': (s) => {
    s.who('spirit', { yaw: -8, gesture: 'cheer' })
    const foam: [number, number, number, number][] = [[-0.5, 0.1, 0.4, 0.24], [-0.2, 0.06, 0.55, 0.22], [0.15, 0.08, 0.55, 0.25], [0.5, 0.1, 0.4, 0.23], [-0.72, 0.05, 0.15, 0.2], [0.75, 0.05, 0.15, 0.2], [0, 0.02, 0.7, 0.18], [-0.38, 0.3, 0.42, 0.13], [0.42, 0.32, 0.4, 0.13]]
    s.add(solid(merge(foam.map(([x, y, z, r], i) => P.sphere(r, i % 3 ? '#FFFFFF' : '#FFE3F0', { at: [x, y, z] }, 24))), s.bag))
    s.add(solid(merge([[-0.13, 1.33, 0.05, 0.13], [0.12, 1.34, 0.05, 0.13], [0, 1.45, 0.02, 0.13]].map(([x, y, z, r]) => P.sphere(r, '#FFFFFF', { at: [x, y, z] }, 20))), s.bag))
    s.add(makeDuck(s.bag).root, { at: [0.42, 0.36, 0.72], yaw: -110, scale: 1.7 })
  },
  'canada/bike': (s) => {
    const r = new Rider(s.bag)
    for (let i = 0; i < 40; i++) (r as unknown as { update(dt: number, t: number, p: object, look?: null): void }).update(1 / 60, i / 60, { speed: 6, pedal: 1, squash: 0, air: 0, steer: 0 }, null)
    s.add(r.root, { tip: [-14, 0, 0] })
    s.cam = { yaw: 50, pitch: 5, fov: 24 }
  },
  'canada/snowman': (s) => void s.toy('tuque', { yaw: 10, act: 'wave', secs: 0.4 }),
  'canada/whales': (s) => {
    s.toy('orca', { yaw: 62, tip: [-34, 0, 0] })
  },
  'canada/campfire': (s) => {
    s.who('raccoon', { at: [-0.34, 0, -0.1], yaw: 14, mouth: 0.6, arms: [-0.2, -0.3, -1.3, 0.2] })
    s.add(solid(merge([P.capsule(0.08, 0.42, '#8A5B3D', { rot: [0, 0.5, Math.PI / 2], at: [0, 0.08, 0] }), P.capsule(0.08, 0.42, '#A46E4B', { rot: [0, -0.6, Math.PI / 2], at: [0, 0.16, 0.02] })]), s.bag), { at: [0.42, 0, 0.45] })
    flame(s, [0.42, 0.3, 0.45], 1.5)
    s.add(solid(merge([P.cyl(0.016, 0.016, 0.62, '#6B432E', { rot: [0, 0, -1.05] }, 10), P.capsule(0.075, 0.07, '#FFF6EA', { at: [0.27, 0.155, 0], rot: [0, 0, -1.05] })]), s.bag), { at: [0.12, 0.66, 0.42] })
  },
  'canada/canoe': (s) => {
    const c = new Canoe(s.bag)
    for (let i = 0; i < 40; i++) (c as unknown as { update(dt: number, t: number, p: object): void }).update(1 / 60, i / 60, { speed: 1, spin: 0, blade: new Vector3(0.75, 0.0, -0.3), look: null })
    c.maple.scale.multiplyScalar(1.7)
    s.add(c.root)
    s.cam = { yaw: 34, pitch: 14, fov: 44 }
  },
  // ---- Christmas
  'christmas/ride': (s) => {
    // Santa cheers behind her; she's in the red dress and the hat, with the golden box.
    const santa = new Santa(s.bag)
    santa.cheer = 1
    for (let i = 0; i < 40; i++) santa.update(1 / 60, i / 60)
    s.add(santa.root, { at: [0.34, 0, -0.55], yaw: -8, scale: 1 })
    const k = s.kaylee({ at: [-0.42, 0, 0.35], yaw: 12, gesture: 'wave', mouth: 0.6, scale: 1.08 })
    const c = new Costume(k, s.bag, 'rh')
    for (let i = 0; i < 60; i++) c.update(1 / 60, i / 60, 0)
    s.add(solid(merge(gift(6, 0.56)), s.bag), { at: [0.42, 0, 0.62], yaw: 24 })
    s.cam = { yaw: 0, pitch: 7, fov: 26 }
  },
  // ---- The Poles
  'poles/coats': (s) => void s.who('snow-fox', { yaw: -14, mouth: 0.4, gesture: 'wave' }),
  'poles/floe': (s) => {
    s.add(solid(floeGeo(0.85, 3), s.bag), { at: [0, -0.18, 0] })
    s.who('pola', { yaw: -8, gesture: 'wave', scale: 1.75 })
    s.cam.pitch = 12
  },
  'poles/narwhal': (s) => {
    // Nari leaps out of the sea with Pola and Pebble on her back.
    const nari = new Narwhal(s.bag, 1, 3)
    nari.speed = 1
    nari.update(1 / 60, 1.2)
    s.add(nari.root, { at: [0.05, 1.2, 0], yaw: 36, tip: [-33, 0, -4] })
    const ride = (who: string, at: [number, number, number], scale: number) =>
      nari.saddle.add(s.who(who, { at, scale, gesture: 'cheer', express: 'delighted', yaw: -10, tip: [24, 0, 0] }).root.parent!)
    ride('pola', [0, -0.04, 0.3], 1.85)
    ride('pebble', [-0.12, -0.08, -0.7], 1.8)
    // The splash she comes out of: rings of water, each a little lower and nearer, and drops flying off the tips.
    s.add(solid(merge([splash(1.15, 0.95, 9, 0.2), splash(1.42, 0.62, 11, 1.1), splash(1.7, 0.36, 13, 2.3), P.sphere(1.72, '#4DB6EC', { scale: [1.08, 0.12, 0.72] }, 48)]), s.bag), { at: [-0.1, -0.1, 0] })
    const drops: BufferGeometry[] = []
    ;[[-1.72, 1.12, 0.1], [-1.5, 1.46, 0.08], [-1.2, 1.2, 0.07], [1.62, 1.02, 0.11], [1.36, 1.36, 0.07], [1.86, 1.4, 0.07], [0.78, 0.84, 0.08]].forEach(([x, y, r], i) => drops.push(P.sphere(r, i % 2 ? '#FFFFFF' : '#9FE4FF', { at: [x, y, 0.7], scale: [1, 1.2, 1] }, 24)))
    s.add(solid(merge(drops), s.bag))
    // A fish she scoops up on the way.
    s.add(solid(merge([P.sphere(0.2, '#FFC83D', { scale: [0.6, 0.85, 1.4] }, 32), P.cone(0.2, 0.28, '#FF9C57', { at: [0, 0, -0.34], rot: [Math.PI / 2, 0, 0], scale: [0.35, 1, 1] }, 24), P.sphere(0.045, '#2B2330', { at: [0.1, 0.05, 0.16] }, 16), P.sphere(0.045, '#2B2330', { at: [-0.1, 0.05, 0.16] }, 16)]), s.bag), { at: [1.2, 0.98, 1.0], yaw: 66, tip: [-38, 0, 0], scale: 1.25 })
    s.cam = { yaw: 0, pitch: 8, fov: 26 }
  },
  'poles/slide': (s) => {
    // Papa lies on the same incline as the ice, with his chin up and flippers out.
    s.who('papa', {
      at: [0, 0.3, -0.09], tip: [112, 0, 0], head: [-113, -24, 4], mouth: 0.9,
      rig: ({ armL, armR }) => {
        armL.rotation.set(0, -0.57, -0.73)
        armR.rotation.set(0, 0.54, 1.44)
      },
    })
    const ice = iceSlab([[-0.4, -0.56], [0.4, -0.56], [0.46, 0.76], [0.32, 0.94], [-0.32, 0.94], [-0.46, 0.76]], 0, 0.31, 0.1)
    s.add(solid(ice, s.bag), { tip: [21, 0, 0] })
    // Snow kicking up behind him and along the sides of the run.
    for (const [x, y, z, r] of [
      [-0.26, 0.55, -0.4, 0.095], [-0.08, 0.75, -0.46, 0.074], [-0.36, 0.7, -0.45, 0.04],
      [-0.39, 0.18, -0.33, 0.125], [-0.4, 0.11, -0.15, 0.09], [-0.42, 0.065, -0.03, 0.06],
      [-0.38, -0.09, 0.39, 0.085], [-0.4, -0.16, 0.51, 0.05],
    ]) ball(s, r, '#FFFFFF', [x, y, z])
    s.cam = { yaw: -44, pitch: 12, fov: 32 }
  },
  'poles/night': (s) => {
    s.who('papa', { at: [0.3, 0, -0.2], yaw: -14 })
    s.who('pebble', { at: [-0.42, 0, 0.3], yaw: 16, gesture: 'cheer' })
  },
  'poles/huddle': (s) => {
    // Three emperor dads, heads together over Pebble's egg.
    s.who('papa', { at: [0, 0.44, -0.36], head: [14, 0, 0], scale: 1.14 })
    s.who('papa', { at: [-0.42, 0, 0.05], yaw: 16, head: [8, 10, -6], arms: [0, -0.12, -0.8, 0.5] })
    s.who('papa', { at: [0.42, 0, 0.05], yaw: -16, head: [8, -10, 6], arms: [-0.8, -0.5, 0, 0.12] })
    const crack = [[-0.25, 0.1], [-0.19, 0.14], [-0.14, 0.05], [-0.07, 0.13], [-0.03, 0.06], [0.05, 0.16], [0.09, 0.07], [0.15, 0.13], [0.2, 0.06], [0.235, 0.1]].map(([x, y]) => new Vector3(x, y, Math.sqrt(1 - (x / 0.27) ** 2 - (y / 0.35) ** 2) * 0.28))
    s.add(solid(merge([
      P.sphere(0.27, '#FFE9BC', { scale: [1, 1.3, 1] }, 56),
      ...crack.slice(1).map((p, i) => bake(new TubeGeometry(new LineCurve3(crack[i], p), 1, 0.011, 8), '#7A5A6A')),
      ...crack.map((p) => P.sphere(0.011, '#7A5A6A', { at: [p.x, p.y, p.z] }, 8)),
    ]), s.bag), { at: [0, 0.38, 0.55], tip: [0, 0, 6] })
    s.add(solid(merge([P.sphere(1, '#FFFFFF', { at: [0, -0.06, 0.08], scale: [0.86, 0.16, 0.7] }, 56), P.sphere(0.36, '#FFFFFF', { at: [0, 0.03, 0.5], scale: [1, 0.35, 0.8] }, 40)]), s.bag))
    s.cam.pitch = 9
  },
  // ---- China's 3D friends
  'china/wall': (s) => void s.toy('houhou', { yaw: 32, act: 'wiggle', secs: 0.62 }),
  // ---- The present
  surprise: (s) => {
    s.add(solid(merge([P.rbox(1, 0.78, 1, 0.09, '#FF5FA2', { at: [0, 0.39, 0] }), P.rbox(1.02, 0.79, 0.2, 0.05, '#FFD24D', { at: [0, 0.39, 0] }), P.rbox(0.2, 0.79, 1.02, 0.05, '#FFD24D', { at: [0, 0.39, 0] })]), s.bag))
    s.add(solid(merge([P.rbox(1.14, 0.26, 1.14, 0.08, '#FF7FB4', { at: [0, 0, 0] }), P.rbox(1.16, 0.27, 0.22, 0.05, '#FFD24D'), P.rbox(0.22, 0.27, 1.16, 0.05, '#FFD24D'), P.torus(0.19, 0.075, '#FFC83D', { at: [-0.2, 0.28, 0], rot: [0, 0, 0.5], scale: [1.25, 0.85, 1] }), P.torus(0.19, 0.075, '#FFC83D', { at: [0.2, 0.28, 0], rot: [0, 0, -0.5], scale: [1.25, 0.85, 1] }), P.sphere(0.11, '#FFC83D', { at: [0, 0.2, 0] }, 20)]), s.bag), { at: [0.03, 0.96, 0], tip: [0, 0, -9] })
    s.cam = { yaw: 30, pitch: 16, fov: 24 }
  },
  'china/bamboo': (s) => {
    // Her game wave winks, and her cheek hides a paw held this high. So: that wave's smile, both eyes open, her head
    // tipped away from the paw, and the arm a little longer.
    const bao = chinaFriend('baobao', s.bag)
    bao.place(0, 0, 0, 0)
    const live = (frames: number) => { for (let i = 1; i <= frames; i++) bao.update(1 / 60, i / 60) }
    live(30)
    bao.wave()
    live(33)
    const { rig } = bao
    setLids(rig.eyes, 1)
    animatedEyes(rig.eyes)?.({ brow: 0.12, slope: 0, ask: 0, lid: 0, cheek: 0.1, slant: 0, shut: 0, arc: 0, wink: 0, x: 0, y: 0, pupil: 0.05, width: 0, curl: 0, jaw: 0 })
    rig.armR.position.x += 0.02 * rig.height
    rig.armR.rotation.set(-0.35, 0, 2.3)
    rig.armR.scale.y = 1.2
    rig.head.rotation.set(0, 0, 0.2)
    s.add(bao.root, { yaw: -8 })
  },
  // ---- Outside the countries
  'extras/coloring': (s) => {
    // Miu's page (in the butter frame it has on the coloring shelf), half colored in, and the baby dragon with the crayon that did it.
    const page = new Group()
    page.add(print(s, 1, 1.19, PRINTS.coloring), solid(P.rbox(1.1, 1.29, 0.04, 0.02, '#FFE07A', { at: [0, 0, -0.035] }), s.bag))
    s.add(page, { at: [-0.14, 1.0, 0], tip: [-4, 0, 6] })
    s.who('doudou', { at: [0.32, 0.02, 0.5], yaw: -10, mouth: 0.6, arms: [-1.3, 0.55, -1.05, -0.4], head: [0, 0, -5], scale: 1.12 })
    s.add(solid(crayon('#FF5FA2', '#D8367F', 0.085, 0.5), s.bag), { at: [0.49, 0.22, 0.9], tip: [0, 0, 50] })
    s.add(solid(crayon('#8B78E6', '#6A57C7', 0.115, 0.5), s.bag), { at: [-0.66, 0.3, 0.36], tip: [0, 0, -84] })
    s.add(solid(crayon('#5DB8F5', '#2F8FD8', 0.115, 0.46), s.bag), { at: [-0.58, 0.17, 0.6], tip: [0, 0, -99] })
    s.cam.pitch = 5
  },
  'extras/theater': (s) => {
    const [half, h, foot] = [0.68, 1.36, 0.16]
    s.add(solid(merge([curtain(-1, half, h), curtain(1, half, h)]), s.bag), { at: [0, foot, 0] })
    // The arch on top, the pelmet's scallops with their gold hem, the ties, and the round stage.
    const top = foot + h
    s.add(solid(merge([
      P.sphere(0.6, '#F2486A', { at: [0, top + 0.02, 0], scale: [1, 0.42, 0.14] }, 48),
      P.torus(0.6, 0.05, '#FFC83D', { at: [0, top + 0.02, 0.02], scale: [1, 0.42, 1] }, Math.PI),
      P.sphere(0.09, '#FFE189', { at: [0, top + 0.31, 0.02] }, 28),
      ...[-2, -1, 0, 1, 2].flatMap((i) => [P.sphere(0.165, '#F2486A', { at: [i * 0.275, top - 0.1, 0.09], scale: [1, 1.1, 0.3] }, 32), P.torus(0.158, 0.02, '#FFC83D', { at: [i * 0.275, top - 0.1, 0.1], rot: [0, 0, Math.PI], scale: [1, 1.1, 1] }, Math.PI)]),
      P.rbox(1.5, 0.13, 0.36, 0.05, '#FFC83D', { at: [0, top + 0.02, 0.02] }),
      ...[-1, 1].map((k) => P.torus(0.115, 0.024, '#FFC83D', { at: [k * 0.565, foot + h * 0.38, 0], rot: [Math.PI / 2, 0, 0], scale: [1.1, 0.7, 1] })),
      P.cyl(0.8, 0.8, 0.16, '#E08A4A', { at: [0, 0.07, 0.1], scale: [1, 1, 0.75] }, 64),
      P.cyl(0.82, 0.82, 0.04, '#FFDC8A', { at: [0, 0.14, 0.1], scale: [1, 1, 0.75] }, 64),
    ]), s.bag))
    const owl = s.toy('barred-owl', { at: [-0.04, foot, 0.34], scale: 1.75 })
    // A wing up: hello!
    owl.children[0].children[3].rotation.z = -2.2
    s.add(solid(popcorn(0.2), s.bag), { at: [0.36, foot, 0.62], tip: [0, 0, -5] })
    s.cam.pitch = 4
  },
  'extras/passport': (s) => {
    // The stamper in its paw: a wooden knob on a pink pad.
    const stamper = solid(merge([P.sphere(0.06, '#F0B878', { at: [0, 0.2, 0] }, 28), P.cyl(0.028, 0.04, 0.13, '#E5A35F', { at: [0, 0.11, 0] }, 28), P.cyl(0.1, 0.1, 0.055, '#E5A35F', { at: [0, 0.035, 0] }, 36), P.cyl(0.094, 0.094, 0.03, '#F9508F', { at: [0, -0.005, 0] }, 36)]), s.bag)
    s.who('otter', {
      at: [-0.06, 0.34, 0], yaw: 4, scale: 1.55, mouth: 0.7, head: [4, 0, 5], lean: [0, 0, -4],
      rig: ({ armL, armR }) => {
        armL.rotation.set(-1.3, 0, 0.1)
        armR.rotation.set(-0.35, 0, 1.9)
        stamper.position.set(0.02, -0.2, 0.05)
        stamper.rotation.z = -2.2
        armR.add(stamper)
      },
    })
    // Open like a book, its fold away from us.
    const book = new Group()
    const V = 0.17
    book.add(print(s, 1.16, 0.83, PRINTS.passport, V))
    for (const k of [-1, 1]) book.add(solid(P.rbox(0.64, 0.9, 0.035, 0.017, '#FF4F9A', { at: [k * 0.305, 0, V * 0.42], rot: [0, -k * 0.27, 0] }), s.bag))
    s.add(book, { at: [0, 0.42, 0.5], tip: [-12, 0, -4] })
    s.cam.pitch = 6
  },
}

export { ready }
export const ids = Object.keys(COVERS)
export const shot = (id: string) => shoot(COVERS[id])

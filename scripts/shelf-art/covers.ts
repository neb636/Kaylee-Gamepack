// Who is on each 3D card of the home screen, and what they're doing: the game's own cast and props in one clear moment.
// Keys are the cards' (src/world/cards.ts). `node scripts/shelf-art.mjs <key>` shoots them again.
import { Group, Vector3 } from 'three'
import { merge, P, solid } from '../../src/world/engine3d/geo'
import { PAL } from '../../src/world/engine3d/toon'
import { Canoe } from '../../src/world/places/canada/activities/canoe/boat'
import { makeDuck } from '../../src/world/places/canada/activities/bath/props'
import { Rider } from '../../src/world/places/canada/activities/bike/rider'
import { floeGeo } from '../../src/world/places/poles/story/props'
import { banana } from '../../src/world/places/thailand/activities/boat-trip/chang/basket'
import { buildGlass, buildStraw } from '../../src/world/places/thailand/activities/boat-trip/chang/drink'
import { buildBananaBoat, buildMonkeyCrew } from '../../src/world/places/thailand/activities/boat-trip/race/boats'
import { buildTrophy } from '../../src/world/places/thailand/activities/boat-trip/race/trophy'
import { Die } from '../../src/world/places/thailand/activities/hub/board-games/die'
import { pawnParts } from '../../src/world/places/thailand/activities/hub/board-games/pieces'
import { wearHair } from '../../src/world/places/thailand/activities/mall-trip/games/barber/mane'
import { brick } from '../../src/world/places/thailand/activities/mall-trip/games/blocks/build'
import { BH, BRICK_COLORS, BW } from '../../src/world/places/thailand/activities/mall-trip/games/blocks/layout'
import { buildCup, buildItem } from '../../src/world/places/thailand/activities/mall-trip/games/cafe/props'
import { holdShape } from '../../src/world/places/thailand/activities/mall-trip/games/mountain/build'
import { Monkey } from '../../src/world/places/thailand/activities/mall-trip/games/mountain/monkey'
import { buildSlice } from '../../src/world/places/thailand/activities/mall-trip/pizza/share'
import { buildBasket, ShroomKit } from '../../src/world/places/thailand/activities/nan-trip/mushrooms/shroom'
import { lungNgob, sheaf } from '../../src/world/places/thailand/activities/nan-trip/rice/farm'
import { parrotfishModel } from '../../src/world/places/thailand/activities/samet-trip/book/models'
import { buildSki, lifeJacket } from '../../src/world/places/thailand/activities/samet-trip/jetski/ski'
import { beachBall, mouldModel, towerModel, umbrella } from '../../src/world/places/thailand/activities/samet-trip/sandcastle/props'
import { mask } from '../../src/world/places/thailand/activities/samet-trip/snorkel/reef'
import { buildItem as packed } from '../../src/world/places/thailand/trip/props'
import { buildLongtail } from '../../src/world/places/thailand/trip/vehicles/longtail'
import { buildPajero } from '../../src/world/places/thailand/trip/vehicles/pajero'
import { ready, shoot, type Stage } from './stage'

/** A ball pit's balls, scattered (always the same way). */
const BALLS = ['#FF5FA2', '#FFC83D', '#5DB8F5', '#8FE3C8', '#B79BF2', '#FF8A5C']
const ball = (s: Stage, r: number, color: string, at: [number, number, number]) => s.add(solid(P.sphere(r, color, {}, 28), s.bag), { at })

const football = (s: Stage, at: [number, number, number], r = 0.26) => {
  const spots = [[0, 0, 1], [0.86, 0.3, 0.42], [-0.8, 0.45, 0.42], [0.42, -0.8, 0.45], [-0.5, -0.72, 0.5], [0.1, 0.92, 0.4]] as const
  const parts = [P.sphere(r, '#FFFFFF', {}, 32)]
  for (const [x, y, z] of spots) {
    const v = new Vector3(x, y, z).normalize()
    parts.push(P.sphere(r * 0.34, '#2B2330', { at: [v.x * r * 0.8, v.y * r * 0.8, v.z * r * 0.8] }, 16))
  }
  s.add(solid(merge(parts), s.bag), { at })
}

const flame = (s: Stage, at: [number, number, number], k = 1) =>
  s.add(solid(merge([P.sphere(0.1 * k, '#FF7A2E', { scale: [1, 1.05, 1] }, 20), P.cone(0.092 * k, 0.26 * k, '#FF7A2E', { at: [0, 0.14 * k, 0] }, 20), P.sphere(0.066 * k, '#FFD84A', { at: [0, -0.01 * k, 0.055 * k] }, 18), P.cone(0.058 * k, 0.15 * k, '#FFD84A', { at: [0, 0.07 * k, 0.055 * k] }, 18)]), s.bag), { at })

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
    const die = new Die(s.bag)
    s.add(die.root, { at: [0.035, 0.03, 0.05], yaw: 32, scale: 1.15 })
    const pawn = (who: Parameters<typeof pawnParts>[0], at: [number, number, number], yaw: number, scale = 1) => s.add(solid(merge(pawnParts(who)), s.bag), { at, yaw, scale })
    pawn('kaylee', [-0.035, 0, 0.03], -28, 1.15)
    pawn('gan', [-0.075, 0, -0.03], -26)
    pawn('bb', [0.0, 0, -0.05], -40)
    s.cam.pitch = 12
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
    const cup = buildCup(s.bag)
    cup.liquid.visible = cup.cream.visible = cup.straw.visible = true
    s.add(cup.root)
    s.add(solid(P.cyl(0.098, 0.074, 0.27, '#FF6F9F', { at: [0, 0.145, 0] }, 32), s.bag))
    s.add(buildItem('strawberry', s.bag), { at: [-0.17, 0, 0.07], yaw: 20, scale: 1.1 })
    s.add(buildItem('banana', s.bag), { at: [0.2, 0, -0.02], yaw: -20 })
    s.cam.pitch = 10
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
  'thailand/pizza': (s) => {
    s.who('server', { at: [0, 0, 0], yaw: -10, mouth: 0.7, gesture: 'wave' })
    const slice = buildSlice('hawaiian', 0, s.bag)
    s.add(slice.root, { at: [-0.4, 0.62, 0.55], tip: [62, 0, 12], scale: 2.6 })
  },
  // ---- Krabi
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
  'thailand/village': (s) => {
    s.kaylee({ yaw: 14, run: 1.7, mouth: 0.8, at: [-0.16, 0, 0], look: 'sneakers', gesture: 'wave' })
    football(s, [0.36, 0.22, 0.42], 0.25)
  },
  'thailand/boatrace': (s) => {
    const b = buildBananaBoat(s.bag)
    const crew = buildMonkeyCrew(b, s.bag)
    crew.monkey.root.scale.setScalar(2.9)
    crew.react('cheer', 9)
    for (let t = 0; t < 0.5; t += 1 / 60) crew.update(1 / 60, t, 0)
    s.add(b.root)
    s.add(buildTrophy(s.bag, 2), { at: [0, 0.7, 0.75], yaw: 44 })
    s.cam = { yaw: 44, pitch: 9, fov: 36 }
  },
  // ---- Nan
  'thailand/drive': (s) => {
    const car = buildPajero(s.bag)
    s.add(car.root)
    s.who('ji', { pose: 'sit', at: [-0.45, 0.72, 0.38], mouth: 0.4, scale: 0.9 })
    s.who('nick', { pose: 'sit', at: [0.45, 0.72, 0.38], scale: 0.86 })
    s.cam = { yaw: 34, pitch: 10, fov: 24 }
  },
  'thailand/mushrooms': (s) => {
    const kit = new ShroomKit(s.bag)
    const b = buildBasket(s.bag, 0.24, 0.2)
    s.add(b.root)
    ;[[-0.12, 0.05], [0.12, 0.04], [0, 0.12], [-0.05, -0.1], [0.1, -0.1]].forEach(([x, z], i) => s.add(kit.clump((['pink', 'gold', 'grey'] as const)[i % 3] as never), { at: [x, 0.24 + (i === 2 ? 0.02 : 0.04), z], tip: [-55, i * 50, 0], scale: 1.35 }))
    s.cam.pitch = 16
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
  'thailand/jetski': (s) => {
    const ski = buildSki(s.bag)
    s.add(ski.root, { tip: [-16, 0, 0] })
    const k = s.kaylee({ gesture: 'tiller', mouth: 0.9, wind: 1 })
    k.rig.body.add(lifeJacket(s.bag, 0.22, 0.4, 0.3, PAL.hotpink))
    k.root.rotation.y = 0.3
    ski.front.add(k.root)
    k.root.scale.multiplyScalar(1.35)
    k.root.position.y -= 0.1
    s.cam = { yaw: 38, pitch: 6, fov: 34 }
  },
  'thailand/sandcastle': (s) => {
    const t = (kind: 'round' | 'square' | 'unicorn', at: [number, number, number], scale: number, yaw = 0) => {
      const m = towerModel(s.bag, kind)
      m.flag.visible = true
      s.add(m.root, { at, scale, yaw })
    }
    s.add(solid(merge([P.rbox(1.25, 0.34, 0.7, 0.1, '#E8CB98', { at: [0, 0.17, 0] }), P.rbox(0.24, 0.24, 0.06, 0.05, '#9C7A52', { at: [0, 0.12, 0.34] })]), s.bag))
    t('round', [-0.5, 0, 0.18], 1.15)
    t('round', [0.5, 0, 0.18], 1.15)
    t('square', [0, 0.3, -0.05], 1.35)
    s.add(mouldModel(s.bag, 'round').root, { at: [0.78, 0, 0.52], scale: 0.75 })
    s.cam = { yaw: 16, pitch: 12, fov: 24 }
  },
  'thailand/snorkel': (s) => {
    const k = s.kaylee({ gesture: 'cheer', yaw: -6 })
    const goggles = mask(s.bag, k.rig.face.R, k.rig.face.headY)
    goggles.lift(1)
    k.rig.head.add(goggles.root)
    const fish = (at: [number, number, number], yaw: number, scale: number) => s.add(parrotfishModel(s.bag).root, { at, yaw, scale })
    fish([0.55, 0.35, 0.35], -60, 1)
    fish([-0.62, 0.75, 0.05], 60, 0.75)
  },
  'thailand/hideseek': (s) => {
    s.add(solid(merge([P.sphere(0.5, '#5DBB6B', { at: [0.22, 0.32, 0] }, 24), P.sphere(0.4, '#73CF86', { at: [-0.3, 0.26, 0.08] }, 24), P.sphere(0.36, '#73CF86', { at: [0.62, 0.22, 0.12] }, 24), ...[[-0.35, 0.45, 0.4], [0.2, 0.5, 0.44], [0.6, 0.3, 0.44], [-0.05, 0.15, 0.42]].map(([x, y, z]) => P.sphere(0.055, '#FF8FB8', { at: [x, y, z] }, 14))]), s.bag), { at: [0, 0, 0.35] })
    s.kaylee({ at: [0, 0.22, -0.25], gesture: 'cheer', look: 'bow' })
    s.who('beach-puppy', { at: [0.85, 0.0, 0.1], yaw: -18, mouth: 0.6 })
  },
  'thailand/fireshow': (s) => {
    s.who('fire-dancer-1', { at: [0, 0, 0], yaw: 8, arms: [-0.3, 1.5, -0.3, -1.5] })
    // Each hand swings a flame on a chain.
    for (const side of [-1, 1]) {
      s.add(solid(P.cyl(0.012, 0.012, 0.3, '#8A7F9C', { rot: [0, 0, side * -0.7] }, 8), s.bag), { at: [side * 0.52, 0.62, 0.15] })
      flame(s, [side * 0.66, 0.76, 0.15], 1.7)
    }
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
  // ---- The Poles
  'poles/coats': (s) => void s.who('snow-fox', { yaw: -14, mouth: 0.4, gesture: 'wave' }),
  'poles/floe': (s) => {
    s.add(solid(floeGeo(0.85, 3), s.bag), { at: [0, -0.18, 0] })
    s.who('pola', { yaw: -8, gesture: 'wave', scale: 1.75 })
    s.cam.pitch = 12
  },
  'poles/narwhal': (s) => void s.toy('nari', { yaw: 34, tip: [-26, 0, 0], secs: 1.2 }),
  'poles/slide': (s) => {
    s.who('adelie', { tip: [58, 0, 0], yaw: 34, head: [-46, 0, 0], arms: [0, -1.5, 0, 1.5], mouth: 0.8 })
    s.cam.pitch = 4
  },
  'poles/night': (s) => {
    s.who('papa', { at: [0.3, 0, -0.2], yaw: -14 })
    s.who('pebble', { at: [-0.42, 0, 0.3], yaw: 16, gesture: 'cheer' })
  },
  // ---- China's 3D friends
  'china/wall': (s) => void s.toy('houhou', { yaw: 32, act: 'wiggle', secs: 0.62 }),
  // ---- Whole countries, for the last row (the others are drawn: drawn.mjs)
  'places/thailand': (s) => void s.toy('khanom', { act: 'hop', secs: 0.9, yaw: 20 }),
  'places/canada': (s) => void s.who('moose', { yaw: -10, gesture: 'wave', mouth: 0.5 }),
  'places/poles': (s) => {
    s.who('pola', { at: [-0.3, 0, -0.1], yaw: 10 })
    s.who('pebble', { at: [0.3, 0, 0.3], yaw: -12, gesture: 'cheer' })
  },
  // ---- The present
  surprise: (s) => {
    s.add(solid(merge([P.rbox(1, 0.78, 1, 0.09, '#FF5FA2', { at: [0, 0.39, 0] }), P.rbox(1.02, 0.79, 0.2, 0.05, '#FFD24D', { at: [0, 0.39, 0] }), P.rbox(0.2, 0.79, 1.02, 0.05, '#FFD24D', { at: [0, 0.39, 0] })]), s.bag))
    s.add(solid(merge([P.rbox(1.14, 0.26, 1.14, 0.08, '#FF7FB4', { at: [0, 0, 0] }), P.rbox(1.16, 0.27, 0.22, 0.05, '#FFD24D'), P.rbox(0.22, 0.27, 1.16, 0.05, '#FFD24D'), P.torus(0.19, 0.075, '#FFC83D', { at: [-0.2, 0.28, 0], rot: [0, 0, 0.5], scale: [1.25, 0.85, 1] }), P.torus(0.19, 0.075, '#FFC83D', { at: [0.2, 0.28, 0], rot: [0, 0, -0.5], scale: [1.25, 0.85, 1] }), P.sphere(0.11, '#FFC83D', { at: [0, 0.2, 0] }, 20)]), s.bag), { at: [0.03, 0.96, 0], tip: [0, 0, -9] })
    s.cam = { yaw: 30, pitch: 16, fov: 24 }
  },
  'china/bamboo': (s) => {
    s.toy('baobao', { yaw: -8, act: 'wave', secs: 0.55 })
  },
}

export { ready }
export const ids = Object.keys(COVERS)
export const shot = (id: string) => shoot(COVERS[id])

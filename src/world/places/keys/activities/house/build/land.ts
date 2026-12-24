// The little key around her house: sand, a shallow green sea with a cove that comes in under the porch, palms and
// sea-grape bushes behind, and the long bridge far off (the way to town, one day).
import { Vector3, type BufferGeometry, type Object3D } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { crown, plant, planted, tuft } from '../../../../../engine3d/foliage'
import { merge, P, sculpt, solid, type V3 } from '../../../../../engine3d/geo'
import { Lagoon } from '../../../../../engine3d/lagoon'
import { rng } from '../../../../../engine3d/noise'
import { Terrain } from '../../../../../engine3d/terrain'
import { palmGeo } from '../../../../thailand/trip/plants'
import { groundAt, shoreAt, STAIRS } from '../layout'

const SAND = '#FFEBCB'
const DAMP = '#F0D3AC'
const UNDER = '#E9DDB8'
const GRASS = '#A9DB8C'

/** Palms: where, how tall, which way they lean. The first one drops a coconut when she taps it. */
export const PALMS: { at: V3; h: number; lean: V3; s: number }[] = [
  { at: [-9.9, 0.3, 4.4], h: 5.4, lean: [1.3, 0, 0.5], s: 0.95 },
  { at: [-11.8, 0.35, 1], h: 6.8, lean: [-0.9, 0, 0.4], s: 1 },
  { at: [-7.6, 0.4, -7.4], h: 7.6, lean: [-0.7, 0, 0.2], s: 1.1 },
  { at: [-2.9, 0.4, -8.6], h: 8.2, lean: [0.9, 0, 0], s: 1.1 },
  { at: [8.6, 0.3, -6.4], h: 7.2, lean: [1.2, 0, 0.3], s: 1 },
]
/** Shells and a starfish on the sand (she can tap them). */
export const SHELL: V3 = [-3.6, 0.13, 7.4]

export function buildLand(bag: Bag) {
  const terrain = new Terrain(
    {
      x0: -48, z0: -40, x1: 48, z1: 40, cell: 0.5,
      sample: (x, z) => ({ h: groundAt(x, z), shore: shoreAt(x, z) }),
      color: (x, z, _, shore) => (shore > 0.4 ? UNDER : shore > -0.75 ? DAMP : z < -5.6 + Math.sin(x * 0.6) * 0.7 || (x < -10.6 + Math.sin(z) * 0.5 && z < 3) ? GRASS : SAND),
    },
    bag,
  )
  const sea = new Lagoon({ sea: terrain.sea, seaBox: terrain.seaBox, bands: ['#B4F7EA', '#66E6DA', '#2FD0D8', '#22AEDA', '#2C8CD0'], steps: [0.45, 1.05, 1.7, 2.3], haze: '#FFE3DA', hazeNear: 90, hazeFar: 600, grid: 96, cell: 1, caustics: 1 }, bag)
  sea.waves.height = 0.06
  sea.waves.length = 9
  sea.waves.speed = 1.6
  sea.waves.dir = { x: -0.25, z: -1 }
  sea.waves.chop = 0.8

  const R = rng(5)
  const roots: Object3D[] = [terrain.mesh, sea.near, sea.far]
  const palms = PALMS.map((p, i) => {
    const g = solid(merge(palmGeo(R, new Vector3(0, -0.1, 0), p.h, new Vector3(...p.lean), p.s)), bag)
    g.position.set(...p.at)
    if (i === 0) g.userData.pick = 'palm'
    roots.push(g)
    return g
  })
  // Sea grapes and hibiscus: a few big round bushes that frame the house, none in front of it.
  const bush = plant([crown([{ at: [0, 0.55, 0], r: 0.7 }, { at: [0.62, 0.4, 0.1], r: 0.5 }, { at: [-0.6, 0.42, 0.05], r: 0.52 }], 'closeBush', { seed: 3, sway: 0.02 })])
  roots.push(
    planted(bush, [
      { at: [-10.4, 0.2, -0.6], s: 1.5, c: '#7CC98A' }, { at: [-9.6, 0.25, -3.4], s: 1.9, turn: 1, c: '#69BF86' }, { at: [-12.4, 0.2, -3.4], s: 2, turn: 2.2, c: '#86CF86' },
      { at: [-6, 0.3, -6.6], s: 2, turn: 0.5, c: '#73C58B' }, { at: [-2.4, 0.3, -7], s: 2.2, turn: 2.6, c: '#84CE84' }, { at: [2, 0.3, -6.8], s: 2, turn: 4, c: '#69BF86' }, { at: [6, 0.2, -6.8], s: 2, turn: 5, c: '#7CC98A' },
      { at: [-14.5, 0.2, 1.8], s: 1.6, turn: 3, c: '#7CC98A' }, { at: [-4, 0.3, -11], s: 3, c: '#69BF86' }, { at: [4, 0.3, -12], s: 3, turn: 2, c: '#7CC98A' },
    ], bag),
  )
  const flowers = plant([crown([{ at: [0, 0, 0], r: 0.11 }], 'flower', { seed: 9 })])
  const blooms = [[-10.1, 1.1, 0.35], [-10.9, 1.3, 0.1], [-9.7, 0.8, 0.3], [-9.2, 1.4, -2.4], [-10, 1.7, -2.5], [-12.2, 1.6, -2.1], [-14, 1.1, 2.8], [-14.9, 0.9, 2.8]] as V3[]
  roots.push(planted(flowers, blooms.map((at, i) => ({ at, s: 1.1, turn: i, c: i % 3 ? '#FF7FB4' : '#FFD35E' })), bag, { shade: false }))
  const grass = [[-9, 0.35, 3.2], [-10.6, 0.2, 5.4], [-9.3, 0.25, 5], [-2.4, 0.42, 3], [0.4, 0.3, 3], [-8.9, 0.32, 2.7], [-11.6, 0.2, 4.6]] as V3[]
  roots.push(planted(tuft(4, 6), grass.map((at, i) => ({ at, s: 0.8 + (i % 3) * 0.2, turn: i * 1.7, c: '#8FCF7E' })), bag, { shade: false }))

  // The long bridge on the horizon, low arches one after another, and two small far keys.
  const far: BufferGeometry[] = [P.box(420, 1.6, 4, '#F6E6EE', { at: [70, 7.2, -170] })]
  for (let i = 0; i < 26; i++) far.push(P.box(2.4, 8, 4, '#E8D3E2', { at: [-130 + i * 16, 3, -170] }))
  const key = (x: number, z: number, r: number, h: number) => far.push(sculpt('#8CCBA6', 20, (p) => p.set(p.x * r, Math.max(0, p.y) * h, p.z * r * 0.5), { at: [x, 0, z] }), sculpt('#FBEBCB', 20, (p) => p.set(p.x * r * 1.1, Math.max(0, p.y) * 0.9, p.z * r * 0.6), { at: [x, 0, z] }))
  key(-150, -165, 34, 9)
  key(150, 200, 40, 9)
  key(-90, 230, 26, 7)
  const bridge = solid(merge(far), bag, false)
  roots.push(bridge)

  // Shells and a starfish: something small to find on the sand.
  const shell = solid(merge([
    sculpt('#FFB7CF', 18, (p) => { const r = 1 + 0.1 * Math.cos(Math.atan2(p.x, p.z + 1.1) * 14); p.set(p.x * 0.24 * r, Math.max(0, p.y) * 0.13, p.z * 0.2 * r) }),
    P.sphere(0.05, '#FFE0EA', { at: [0, 0.03, -0.19] }),
  ]), bag)
  shell.position.set(...SHELL)
  shell.rotation.y = 0.4
  shell.userData.pick = 'shell'
  roots.push(shell)
  const star = solid(merge([...Array.from({ length: 5 }, (_, i) => { const t = (i / 5) * Math.PI * 2; return P.cone(0.07, 0.24, '#FF9E7A', { at: [Math.sin(t) * 0.13, 0.03, Math.cos(t) * 0.13], rot: [Math.PI / 2, 0, -t], order: 'YXZ', scale: [1, 1, 0.5] }) }), P.sphere(0.09, '#FF9E7A', { at: [0, 0.03, 0], scale: [1, 0.45, 1] })]), bag, false)
  star.position.set(-8, groundAt(-8, 7.6) + 0.02, 7.6)
  roots.push(star)

  const groundY = (x: number, z: number) => terrain.heightAt(x, z)
  // Path of stepping stones from the stairs to the water.
  const stones = [0, 1, 2].map((i) => P.cyl(0.34 - i * 0.03, 0.36, 0.08, i % 2 ? '#F4D8E4' : '#E4DBF6', { at: [STAIRS.x + [0.05, -0.25, 0.1][i], groundY(STAIRS.x, 5.3 + i) + 0.02, 5.3 + i * 0.95] }, 20))
  roots.push(solid(merge(stones), bag, false))
  return { roots, terrain, sea, palms, shell, bridge, groundY }
}
export type Land = ReturnType<typeof buildLand>

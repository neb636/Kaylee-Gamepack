import { AdditiveBlending, Group, Sprite, SpriteMaterial, Mesh, MeshBasicMaterial, SphereGeometry, type Vector3 } from 'three'
import { softTexture } from '../../../../engine3d/softTexture'
import type { Bag } from '../../../../engine3d/dispose'
import { Sculpt, cream, fur, gold, joint, mix, peach, red } from './keeperArt'

function festivalLamp(hand: Group, bag: Bag) {
  const lamp = joint(hand, 0, 0, 0)
  const a = new Sculpt(bag)
  const brass = '#ffcb54'
  a.stroke([[-0.094, -0.121, 0], [-0.066, -0.024, 0], [0, 0, 0], [0.066, -0.024, 0], [0.094, -0.121, 0]], [0.008, 0.009], '#803326')
  for (const y of [-0.121, -0.327]) {
    a.oval([0, y, 0], [0.101, 0.021, 0.101], brass)
    a.oval([0, y, 0], [0.083, 0.033, 0.083], red)
  }
  for (let i = 0; i < 10; i++) {
    const t = i * Math.PI / 5
    const points: [number, number, number][] = []
    for (let j = -4; j <= 4; j++) {
      const y = j * 0.245
      const r = 0.144 * Math.cos(y)
      points.push([r * Math.cos(t), -0.224 + 0.122 * Math.sin(y), r * Math.sin(t)])
    }
    a.stroke(points, [0.005, 0.003, 0.005], '#ed4922', 6)
  }
  a.finish(lamp, true)
  const paper = bag.add(new MeshBasicMaterial({ vertexColors: true }))
  const globe = bag.add(new SphereGeometry(1, 40, 32))
  const tint = globe.attributes.position.clone()
  for (let i = 0; i < tint.count; i++) {
    const c = mix('#fff89c', '#fb2616', Math.abs(tint.getY(i)) * 1.23)
    tint.setXYZ(i, c.r, c.g, c.b)
  }
  globe.setAttribute('color', tint)
  const light = new Mesh(globe, paper)
  light.position.y = -0.224
  light.scale.set(0.144, 0.122, 0.144)
  lamp.add(light)
  // A soft pool of light just outside the paper, visible at dusk without another scene light.
  const halo = bag.add(softTexture(64, 64, [255, 255, 255], (x, y) =>
    Math.max(0, 1 - (Math.hypot(x - 32, y - 32) / 32) ** 2) ** 3))
  const glow = new Sprite(bag.add(new SpriteMaterial({ map: halo, color: '#ffad39', blending: AdditiveBlending, depthWrite: false })))
  glow.position.copy(light.position)
  glow.scale.setScalar(0.69)
  lamp.add(glow)
  const tassel = joint(lamp, 0, -0.348, 0)
  a.oval([0, -0.015, 0], [0.023, 0.025, 0.023], '#28b8ad')
  a.stroke([[0, -0.03, 0], [0, -0.08, 0], [0, -0.126, 0]], [0.016, 0.024, 0.035, 0.032], red)
  a.oval([0, -0.044, 0], [0.023, 0.01, 0.023], brass)
  a.oval([0, -0.126, 0], [0.032, 0.005, 0.032], red)
  a.finish(tassel)
  return { lamp, light, glow, tassel }
}

export function keeperBody(bag: Bag) {
  const a = new Sculpt(bag)
  const root = new Group()
  const body = joint(root, 0, 0, 0)
  const spin = joint(body, 0, 0.48, 0)
  const hips = joint(spin, 0, -0.48, 0)
  const head = joint(hips, 0, 0.84, 0)
  a.oval([0, 0.407, 0], [0.173, 0.223, 0.144], fur, 0, 40, p => { p.x *= 1 - p.y * 0.17 })
  a.oval([0, 0.397, 0.078], [0.124, 0.171, 0.082], cream, 0, 36)
  a.oval([0, 0.541, 0], [0.205, 0.064, 0.188], red, -0.1, 40)
  a.oval([0, 0.524, 0.03], [0.196, 0.055, 0.169], '#be172c', 0.14, 40)
  a.oval([0.036, 0.497, 0.187], [0.042, 0.042, 0.018], '#ffdb62')
  a.oval([0.036, 0.497, 0.201], [0.027, 0.027, 0.013], '#22b9ae')
  a.finish(hips)
  const scarf = joint(hips, 0, 0.53, -0.151)
  for (const s of [-1, 1]) {
    a.stroke([[0, 0, 0], [s * 0.049, -0.071, -0.043], [s * 0.114, -0.158 + s * 0.026, -0.146]],
      [0.039, 0.046, 0.058, 0.001], (_p, t) => mix(red, gold, t > 0.71 && t < 0.82 ? 1 : 0)).scale(1, 1, 0.61)
  }
  a.finish(scarf)
  const tail = joint(hips, 0, 0.28, -0.084)
  a.stroke([[0, 0, 0], [0.117, -0.088, -0.172], [0.334, -0.104, -0.24], [0.491, 0.022, -0.26],
    [0.482, 0.147, -0.255], [0.398, 0.211, -0.25], [0.303, 0.18, -0.25], [0.286, 0.09, -0.25],
    [0.333, 0.053, -0.25], [0.39, 0.075, -0.25]],
    [0.049, 0.036, 0.039, 0.043, 0.04, 0.037, 0.036, 0.029, 0.001], (_p: Vector3, t) => mix(gold, cream, (t - 0.71) * 6), 14, 80)
  a.finish(tail)

  function limb(s: number) {
    const thigh = joint(hips, s * 0.084, 0.265, 0)
    a.oval([s * 0.013, -0.054, 0.012], [0.078, 0.116, 0.08], fur, s * 0.25)
    a.finish(thigh)
    const shin = joint(thigh, s * 0.024, -0.112, 0.019)
    a.oval([0, -0.042, -0.016], [0.057, 0.091, 0.059], gold, -s * 0.1)
    a.oval([0, -0.11, 0.01], [0.069, 0.046, 0.076], peach)
    for (let i = -1; i <= 1; i++) a.oval([i * 0.04, -0.119, 0.067 - i * i * 0.009], [0.028, 0.034, 0.04], peach)
    a.finish(shin)
    const arm = joint(hips, s * 0.147, 0.49, 0)
    a.stroke([[0, 0.043, 0], [s * 0.044, -0.098, 0.028], [s * 0.052, -0.17, 0.083], [s * 0.047, -0.212, 0.135]],
      [0.018, 0.063, 0.052, 0.047, 0.035], (_p, t) => mix(gold, cream, (t - 0.48) * 3), 16)
    a.oval([0, 0, 0], [0.06, 0.06, 0.059], gold)
    a.finish(arm)
    const hand = joint(arm, s * 0.047, -0.212, 0.135)
    a.oval([0, 0, 0], [0.058, 0.049, 0.048], peach)
    for (let i = -1; i <= 1; i++) a.oval([i * 0.031, -0.008, 0.026], [0.019, 0.038, 0.028], peach)
    a.oval([-s * 0.044, 0.018, 0.026], [0.022, 0.034, 0.029], peach, s * 0.53)
    a.finish(hand)
    return { thigh, shin, arm, hand }
  }
  const left = limb(-1)
  const right = limb(1)
  return { root, body, head, spin, scarf, tail, left, right, ...festivalLamp(left.hand, bag) }
}

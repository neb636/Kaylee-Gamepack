// A moving object carries its own hit spot. Positions are local to the prop, so the camera, keyboard,
// the robot and a fingertip all point at the same place as a fish jumps or the shopkeeper hands a pot over.
import { Vector3, type Object3D } from 'three'
import type { AnchorInfo } from '../../../../../engine3d/Anchors'
import type { V3 } from '../../../../../engine3d/geo'
import { GOODS, PALMS } from './layout'
import { LABELS, PAINT } from './state'

export const CLOTHES = ['crown', 'bow', 'sunhat', 'tutu', 'gown', 'overalls']
const names = [
  ['home', 'Beach house door'], ['shop', 'Shop door'], ['exit', 'Open the door to the porch'], ['hammock', 'Hammock'],
  ['noodle', 'Noodle the pink snake'], ['milk', 'Make chocolate milk'], ['dress', 'Clothes rail'],
  ['paint', 'Paint the walls'], ['bed', 'Sleep in bed'], ['light', 'Seashell lamp'],
  ['clock', 'Clock'], ['rug', 'Shell rug'], ['whisk', 'Stir the chocolate'], ['sip', 'Sip through the straw'],
  ['jug', 'Pour milk'], ['sauce', 'Squeeze chocolate'], ['snack', 'Star cookie'], ['jam', 'Heart cookie'],
  ['flower', 'Flower cookie'], ['cuddle', 'Tuck Noodle in'], ['noodle-head', 'Pet Noodle'],
  ['friend', 'Shopkeeper'], ['till', 'Shop bell'], ['fan', 'Fan'], ['garland', 'Paper lanterns'],
  ['hats', 'Beach hats'], ['toys', 'Toy shelf'], ['shell', 'Shell on the front porch'], ['shop-sign', 'Shop sign'],
  ['home-pot', 'Porch flowers'], ['shop-pot', 'Shop flowers'], ['home-light', 'Porch light'], ['shop-light', 'Striped lantern'],
  ['sandcastle', 'Sandcastle'], ['parasol', 'Beach umbrella'], ['crab', 'Little crab'], ['ball', 'Beach ball'],
  ['boat', 'Longtail boat'], ['taxi', 'Taxi horn'], ['paddle', 'Splash'], ['guide', 'Follow the pink shells'],
  ['post', 'Picture signpost'], ['tote', 'Shopping bag'], ['unicorn', 'Your unicorn'],
  ...CLOTHES.map((_, i) => ['wear-' + i, ['Crown', 'Bow', 'Sun hat', 'Tutu', 'Princess gown', 'Overalls'][i]]),
  ...GOODS.map(i => ['buy-' + i, 'Take ' + LABELS[i]]),
  ...PAINT.map((_, i) => ['pot-' + i, LABELS[i] + ' paint']),
  ...PALMS.map((_, i) => ['palm-' + i, 'Palm ' + (i + 1)]),
  ...['Left', 'Middle', 'Right'].map((s, i) => ['wall-' + i, s + ' wall']),
  ...[1, 2, 3, 4, 5].map(i => ['fish-' + i, 'Fish ' + i]),
]
export const ANCHORS: AnchorInfo[] = names.map(([id, label]) => ({ id, label, kind: 'thing' }))

export type Mark = { node: Object3D; point: Vector3; radius: number; priority: number }
export class Targets extends Map<string, Mark> {
  add(id: string, node: Object3D, point: V3 = [0, 0, 0], radius = 0.36, priority = 2) {
    node.userData.pick = id
    this.set(id, { node, point: new Vector3(...point), radius, priority })
  }
  location(id: string) {
    const m = this.get(id)
    if (!m) return null
    for (let p: Object3D | null = m.node; p; p = p.parent) if (!p.visible) return null
    return m.node.localToWorld(m.point.clone())
  }
}

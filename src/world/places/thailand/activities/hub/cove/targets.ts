// A moving object carries its own hit spot. Positions are local to the prop, so the camera, keyboard,
// the robot and a fingertip all point at the same place as a fish jumps or the shopkeeper hands a pot over.
import { Vector3, type Object3D } from 'three'
import type { AnchorInfo } from '../../../../../engine3d/Anchors'
import type { V3 } from '../../../../../engine3d/geo'
import { GOODS, PALMS } from './layout'
import { LABELS, PAINT } from './state'

export const CLOTHES = ['crown', 'bow', 'sunhat', 'tutu', 'gown', 'overalls']
const names = [
  ['porch', 'To the back porch'], ['front', 'Back to the house'], ['stairs', 'Walk upstairs'], ['down', 'Walk downstairs'],
  ['radio', 'Play the radio'], ['tune', 'Change the station'], ['power', 'Switch the radio on or off'],
  ['dance', 'Dance on the shell'], ['exercise', 'Yoga mat'], ['rack', 'Lift little weights'],
  ['twist', 'Twirl'], ['duck-dance', 'Waddle like a duck'], ['crab-dance', 'Crab dance'],
  ['reach', 'Stretch'], ['jacks', 'Jumping jacks'], ['weights', 'Lift the weights'],
  ['binoculars', 'Look through binoculars'], ['lounge', 'Watch the boats'], ['sun', 'Sunset'], ['lantern', 'Sunset lantern'],
  ['dolphin', 'Dolphin'], ['sail', 'Pink sailboat'], ['skiff', 'Mint sailboat'],
  ['custom', 'Decorate your bicycle'], ['horn', 'Squeeze the bike horn'], ['pump', 'Pump up the tyre'],
  ['sample-bike', 'Spin the wheels'], ['bike-basket', 'Try another basket'], ['ribbon', 'Change the decoration'],
  ...['Pink', 'Mint', 'Orange', 'Lavender', 'Blue'].map((name, i) => ['enamel-' + i, name + ' frame']),
  ['blend', 'Make a smoothie'], ['pitcher', 'Tip the pitcher'], ['whirl', 'Start the blender'],
  ['takeaway', 'Sip your drink'], ['cup', 'Drink your smoothie'], ['garnish', 'Add a little umbrella'], ['ice', 'Ice cubes'],
  ...['Mango', 'Dragon fruit', 'Strawberry', 'Kiwi'].map((name, i) => ['fruit-' + i, name]),
  ['left-shelf', 'Left display'], ['right-shelf', 'Right display'],
  ['repairs', 'Toolbox'], ['loose-0', 'Loose fence board'], ['loose-1', 'Crooked fence board'],
  ['awning', 'Change the awning stripes'], ['mat-color', 'Change the welcome mat'], ['hammer', 'Hammer'], ['driver', 'Screwdriver'], ['can', 'Watering can'],
  ...['Left nail', 'Right nail', 'Left screw', 'Right screw', 'Left flowerpot', 'Right flowerpot'].map((label, i) => ['fix-' + i, label]),
  ['turtle', 'Waving turtle'], ...[0, 1, 2, 3, 4].map(i => ['bubble-' + i, 'Pop a bubble']),
  ['bicycle', 'Ride your bicycle'], ['bikes', 'Bike shop door'], ['juice', 'Smoothie shop door'],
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
  ...['east', 'west'].flatMap(side => [['duck-' + side, 'Ducklings ' + side], ['wind-' + side, 'Pinwheel ' + side]]),
  ...['juice', 'bikes'].flatMap(shop => [['light', 'Lights'], ['pot', 'Flowers'], ['sign', 'Sign']].map(([id, label]) => [shop + '-' + id, label + ' at ' + shop])),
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

// Dad's body rebuilt by hand, on trial with his new head (dad-head.ts; docs/3d-models.md, "Dad, rebuilt"): smooth pieces
// from scripts/dad-body.py, each one plain color from this file, in place of the Tripo body's painted texture. They hang
// on the old model's pivots, so every walk, seat and pose works as it did.
import { Mesh, type BufferGeometry, type Object3D } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Rig } from '../../../engine3d/characters/animal'
import type { Bag } from '../../../engine3d/dispose'
import { bake } from '../../../engine3d/geo'
import { canGlow } from '../../../engine3d/glow'
import { DAD_SIZE } from './dad-model'
import { FINISHES, finished, type Finish } from './finish'
import { glbModel } from './glb'
import url from './models/dad-body.glb?url'

const MINT = '#C6EDCF'
const LILAC = '#B673D6'
const KHAKI = '#E6C197'
const THREAD = '#D0A67B'
const SHIRT = '#FFD84C'

/** What hangs on each pivot, one mesh per row: what it's made of, and its pieces with their colors. (A leg is one mesh:
 *  the walk bends its points, engine3d/characters/legs.ts.) */
type Row = [made: Finish, pieces: Record<string, string>]
const arm = (s: 'L' | 'R'): Row[] => [
  [FINISHES.skin, { [`arm_skin${s}`]: MINT, [`arm_hoof${s}`]: LILAC }],
  [FINISHES.tee, { [`sleeve${s}`]: SHIRT }],
]
const leg = (s: 'L' | 'R'): Row[] => [[FINISHES.skin, { [`leg_skin${s}`]: MINT, [`leg_hoof${s}`]: LILAC }]]
const WORN = {
  body: [
    [FINISHES.tee, { tee: SHIRT }],
    [FINISHES.skin, { neck: MINT }],
    [FINISHES.shorts, { shorts: KHAKI, cuffs: KHAKI, seam: THREAD, fly: THREAD, pocketL: THREAD, pocketR: THREAD }],
  ],
  armL: arm('L'),
  armR: arm('R'),
  legL: leg('L'),
  legR: leg('R'),
  tail: [[FINISHES.skin, { tail_swirl: LILAC }]],
} satisfies Partial<Record<keyof Rig, Row[]>>

export const dadBodyGlb = glbModel(url, 'dad-body.glb', 'dadBodyReady')

/** Takes the old body off his pivots and puts the new one on. */
export function wearDadBody(rig: Rig, bag: Bag) {
  const parts = new Map<string, BufferGeometry>()
  dadBodyGlb.get().scene.traverse((o) => {
    if (o instanceof Mesh) parts.set(o.name, o.geometry)
  })
  for (const [name, rows] of Object.entries(WORN) as [keyof typeof WORN, Row[]][]) {
    const pivot = rig[name] as Object3D
    // (Only the meshes: the head, the arms and his hands hang here too.)
    pivot.remove(...pivot.children.filter((o) => o instanceof Mesh))
    const meshes = rows.map(([made, pieces]) => {
      const geometry = bag.add(mergeGeometries(Object.entries(pieces).map(([piece, color]) => {
        const g = parts.get(piece)
        if (!g) throw new Error(`dad-body.glb has no ${piece}`)
        return bake(g.clone(), color, {}, true)
      })))
      canGlow(geometry)
      const mesh = new Mesh(geometry, finished(made, null))
      // (Scaled here, not in its points: the weave of the cloth counts its threads in model meters, finish.ts.)
      mesh.scale.setScalar(DAD_SIZE)
      mesh.name = Object.keys(pieces)[0]
      return mesh
    })
    // First, where the walk looks for the leg it bends.
    const rest = [...pivot.children]
    pivot.remove(...rest)
    pivot.add(...meshes, ...rest)
  }
}

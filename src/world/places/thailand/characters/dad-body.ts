// Dad's body (dad-model.ts; docs/3d-models.md, "Dad"): smooth pieces from scripts/dad-body.py, each one plain color, hung
// on his pivots.
import { Mesh, type BufferGeometry, type Group } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Bag } from '../../../engine3d/dispose'
import { bake } from '../../../engine3d/geo'
import { canGlow } from '../../../engine3d/glow'
import { dadBodyGlb } from './dad-glb'
import { FINISHES, finished, type Finish } from './finish'
import colors from './models/dad-colors.json'

/** How tall he stands (meters; the 1 m model's top is his horn tip): a touch over Mom's 1.85. */
export const DAD_SIZE = 1.87

// (His main colors are in dad-colors.json, which the character lab's Colors writes.)
const { mint: MINT, lilac: LILAC, khaki: KHAKI, shirt: SHIRT } = colors
const THREAD = '#D0A67B'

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
} satisfies Record<string, Row[]>

/** His line of light is drawn this far behind him (meters), so it goes round his outline and not along his creases. */
export const DAD_GLOW_BIAS = -0.012

/** Hangs his body on his pivots. */
export function wearDadBody(pivots: Record<keyof typeof WORN, Group>, bag: Bag) {
  const parts = new Map<string, BufferGeometry>()
  dadBodyGlb.get().scene.traverse((o) => {
    if (o instanceof Mesh) parts.set(o.name, o.geometry)
  })
  for (const [name, rows] of Object.entries(WORN) as [keyof typeof WORN, Row[]][]) {
    for (const [made, pieces] of rows) {
      const geometry = bag.add(mergeGeometries(Object.entries(pieces).map(([piece, color]) => {
        const g = parts.get(piece)
        if (!g) throw new Error(`dad-body.glb has no ${piece}`)
        return bake(g.clone(), color, {}, true)
      })))
      // (The light goes round the cloth, not round each stitch on it.)
      const cloth = Object.entries(pieces).filter(([, color]) => color !== THREAD).reduce((n, [piece]) => n + parts.get(piece)!.index!.count, 0)
      canGlow(geometry, { count: cloth, bias: DAD_GLOW_BIAS })
      const mesh = new Mesh(geometry, finished(made))
      // (Scaled here, not in its points: the weave of the cloth counts its threads in model meters, finish.ts.)
      mesh.scale.setScalar(DAD_SIZE)
      mesh.name = Object.keys(pieces)[0]
      pivots[name].add(mesh)
    }
  }
}

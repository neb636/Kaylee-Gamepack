// Dad's body rebuilt by hand, on trial with his new head (dad-head.ts; docs/3d-models.md, "Dad and Mom, rebuilt"): smooth pieces
// from scripts/dad-body.py, each one plain color from this file, in place of the Tripo body's painted texture. They hang
// on the old model's pivots, so every walk, seat and pose works as it did.
import { FINISHES } from './finish'
import { glbModel } from './glb'
import url from './models/dad-body.glb?url'
import type { Row, Worn } from './rebuilt'

const MINT = '#C6EDCF'
const LILAC = '#B673D6'
const KHAKI = '#E6C197'
const THREAD = '#D0A67B'
const SHIRT = '#FFD84C'

const arm = (s: 'L' | 'R'): Row[] => [
  [FINISHES.skin, { [`arm_skin${s}`]: MINT, [`arm_hoof${s}`]: LILAC }],
  [FINISHES.tee, { [`sleeve${s}`]: SHIRT }],
]
const leg = (s: 'L' | 'R'): Row[] => [[FINISHES.skin, { [`leg_skin${s}`]: MINT, [`leg_hoof${s}`]: LILAC }]]
/** What hangs on each pivot. */
export const DAD_WORN = {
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
} satisfies Worn

export const dadBodyGlb = glbModel(url, 'dad-body.glb', 'dadBodyReady')

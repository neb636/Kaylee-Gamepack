// Mom's two GLBs (her head and her body, from scripts/mom-head.py and mom-body.py), loaded once. On their own here, so
// changing a color or a feature in the code that uses them doesn't load them again.
import { glbModel } from './glb'
import bodyUrl from './models/mom-body.glb?url'
import headUrl from './models/mom-head.glb?url'
import { allReady } from './rebuilt'

export const momHeadGlb = glbModel(headUrl, 'mom-head.glb', 'momReady')
export const momBodyGlb = glbModel(bodyUrl, 'mom-body.glb', 'momReady')
/** Resolves once her head and body are loaded. */
export const momReady = allReady([momHeadGlb, momBodyGlb])

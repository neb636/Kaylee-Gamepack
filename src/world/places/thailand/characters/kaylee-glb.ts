// Kaylee's two GLBs (her head and her body, from scripts/kaylee-head.py and kaylee-body.py), loaded once. On their own
// here, so changing a color or a feature in the code that uses them doesn't load them again.
import { glbModel } from './glb'
import bodyUrl from './models/kaylee-body.glb?url'
import headUrl from './models/kaylee-head.glb?url'
import { allReady } from './rebuilt'

export const kayleeHeadGlb = glbModel(headUrl, 'kaylee-head.glb', 'kayleeReady')
export const kayleeBodyGlb = glbModel(bodyUrl, 'kaylee-body.glb', 'kayleeReady')
/** Resolves once her head and body are loaded. Thailand's Place and the character lab wait for it before they build anyone. */
export const kayleeReady = allReady([kayleeHeadGlb, kayleeBodyGlb])

// Dad's two GLBs (his head and his body, from scripts/dad-head.py and dad-body.py), loaded once. On their own here, so
// changing a color or a feature in the code that uses them doesn't load them again.
import { glbModel } from './glb'
import bodyUrl from './models/dad-body.glb?url'
import headUrl from './models/dad-head.glb?url'

export const dadHeadGlb = glbModel(headUrl, 'dad-head.glb', 'dadReady')
export const dadBodyGlb = glbModel(bodyUrl, 'dad-body.glb', 'dadReady')

const load = () => Promise.all([dadHeadGlb.ready(), dadBodyGlb.ready()])
let both: ReturnType<typeof load> | undefined
/** Resolves once his head and body are loaded (one promise, so React can wait on it); after a failure the next call
 *  tries again. */
export const dadReady = () => (both ??= load().catch((e: unknown) => {
  both = undefined
  throw e
}))

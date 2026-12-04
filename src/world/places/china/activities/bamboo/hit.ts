import type { CSSProperties } from 'react'

/** A finger-sized place to press, for a thing drawn smaller than that (far-off tufts, the frog): grows the hit box
 *  to at least 64px each way and is nothing when the thing is already bigger. */
export const HIT: CSSProperties = { position: 'absolute', top: 'min(0px, (100% - 64px) / 2)', bottom: 'min(0px, (100% - 64px) / 2)', left: 'min(0px, (100% - 64px) / 2)', right: 'min(0px, (100% - 64px) / 2)' }

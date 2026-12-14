// The scene polish: small, quiet improvements to scenery that every Thailand scene can take a piece at a time, picked
// from the golden rice farm prototype (PR #783). All of it sits behind one feature flag (`FLAGS.scenePolish`,
// src/flags.ts): off on the live site until it's released, on in previews and local builds.
//
//   leaves  real leaves over round crowns and bushes, bamboo sprays, banana paddles (foliage.ts)
//   grain   wood grain along planks and posts, a little straw in thatch (surface.ts)
//   grass   grass that isn't one flat green (surface.ts)
//   rice    the rice farm's arching blades and paired grains (nan-trip/rice/hills.ts)
//   light   the sun's shadows a bit stronger, and each scene its own time of day (look.ts DAYLIGHT)
//
// `?polish=0` and `?polish=1` (before the #) hold it off or on, `?polish=leaves,grain` only those parts, to compare.
//
// Ask `polish(part)` while a world is being built, never when a file loads: on the live site the flags arrive a moment
// after launch. Nothing shared may change with it (a cached material, a shader everything uses): a polished world takes
// its own shapes and materials, so the next world, built with the flag off, looks as before.
import { FLAGS, flagOn } from '../../flags'

export type PolishPart = 'leaves' | 'grain' | 'grass' | 'rice' | 'light'

let read = ''
let held: string | null = null
/** The link's `polish` value (the page's query, or the hash's), read again only when the link changes. */
function fromLink() {
  const link = location.search + location.hash
  if (link !== read) {
    read = link
    held = new URLSearchParams(location.search).get('polish') ?? new URLSearchParams(location.hash.split('?')[1] ?? '').get('polish')
  }
  return held
}

let flagAt = -1e9
let flagWas = false
/** The feature flag, asked again at most twice a second (a world asks for every part it builds, and every frame). */
function flagged() {
  const now = performance.now()
  if (now - flagAt > 500) {
    flagAt = now
    flagWas = flagOn(FLAGS.scenePolish)
  }
  return flagWas
}

/** Is this part of the polish on right now? */
export function polish(part: PolishPart): boolean {
  const said = fromLink()
  if (said === null || said === '') return flagged()
  if (said === '0') return false
  if (said === '1') return true
  return said.split(',').includes(part)
}

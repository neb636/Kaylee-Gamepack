// Which animals are whole builds of their own (kit.ts), and when. A new one goes here and nowhere else in the rig.
// `sculpted` on a look picks between two builds of the same animal: a puppy, a buffalo, a gecko and a tortoise are
// the plain rig unless it is set; a panda is the cub unless it is set to false (only Agong keeps the old panda).
import { calfKit } from './buffaloCalf'
import { dragonKit } from './dragon'
import { foxCubKit } from './fox'
import { henKit } from './hen'
import type { SpeciesKit } from './kit'
import { isPandaCub, type Look } from './look'
import { pandaKit } from './panda'
import { ponyKit } from './pony'
import { puppyKit } from './puppy'
import { tigerKit } from './tiger'

export function kitFor(look: Look): SpeciesKit | undefined {
  switch (look.species) {
    case 'fox':
      return look.sculpted && look.foxCub ? foxCubKit : undefined
    case 'tiger':
      return tigerKit
    case 'dragon':
      return dragonKit
    case 'pony':
      return ponyKit
    case 'hen':
      return henKit
    case 'panda':
      return isPandaCub(look) ? pandaKit : undefined
    case 'puppy':
      return look.sculpted ? puppyKit : undefined
    case 'buffalo':
      return look.sculpted ? calfKit : undefined
  }
}

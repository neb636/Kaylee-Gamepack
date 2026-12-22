// Which animals are whole builds of their own (kit.ts), and when. A new one goes here and nowhere else in the rig.
// Buffalo, geckos, penguins and tortoises opt in with sculpted: true.
// Pandas and monkeys opt out with sculpted: false (Agong and China's golden monkeys).
import { bearKit } from './bear'
import { calfKit } from './buffaloCalf'
import { dragonKit } from './dragon'
import { foxCubKit } from './fox'
import { henKit } from './hen'
import type { SpeciesKit } from './kit'
import { isMacaque, isPandaCub, type Look } from './look'
import { monkeyKit } from './monkey'
import { pandaKit } from './panda'
import { penguinChickKit } from './penguinChick'
import { ponyKit } from './pony'
import { puppyKit } from './puppy'
import { tigerKit } from './tiger'

export function kitFor(look: Look): SpeciesKit | undefined {
  switch (look.species) {
    case 'bear':
      return bearKit
    case 'monkey':
      return isMacaque(look) ? monkeyKit : undefined
    case 'fox':
      return foxCubKit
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
    case 'penguin':
      return look.sculpted ? penguinChickKit : undefined
    case 'puppy':
      return puppyKit
    case 'buffalo':
      return look.sculpted ? calfKit : undefined
  }
}

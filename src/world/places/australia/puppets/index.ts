// Australia's puppets, for the puppet lab (#/world/puppets).
import { createElement } from 'react'
import type { PuppetEntry } from '../../../types'
import { L } from '../lines'
import { Chompy } from './Chompy'
import { Koko } from './Koko'
import { Kooky } from './Kooky'
import { Mama, MAMA_POUCH } from './Mama'
import { Pip } from './Pip'
import { Clownfish, Crab, Octopus, Puffer, Seashell, Starfish } from './reef'
import { Shelly } from './Shelly'

export const PUPPETS: PuppetEntry[] = [
  { id: 'pip', name: 'Pip', render: (ref, height) => createElement(Pip, { ref, height, wearing: { hat: true, glasses: true, water: true } }), actions: ['hop', 'cheer', 'wave', 'dance', 'wiggle', 'shake', 'fan'], lines: [...L.intro, L.outback.brrr, ...L.outback.count] },
  { id: 'pip-plain', name: 'Pip (no outfit)', render: (ref, height) => createElement(Pip, { ref, height }), actions: ['hop', 'cheer', 'wave'], lines: [L.outback.story] },
  { id: 'mama', name: 'Mama', render: (ref, height) => createElement(Mama, { ref, height }), actions: ['hop', 'cheer', 'dance', 'wave', 'hug'], lines: [L.outback.mama, L.party.mama] },
  { id: 'mama-pip', name: 'Mama + Pip in pouch', render: (ref, height) => createElement(Mama, { ref, height, pouch: createElement(Pip, { embed: MAMA_POUCH }) }), actions: ['hop', 'hug', 'dance'], lines: [L.outback.mama, L.outback.pouch] },
  { id: 'koko', name: 'Koko', render: (ref, height) => createElement(Koko, { ref, height }), actions: ['chew', 'yuck', 'yawn', 'cheer', 'dance', 'wiggle'], lines: [L.forest.story, L.forest.only, L.forest.yawn, ...L.forest.count] },
  { id: 'chompy', name: 'Chompy', render: (ref, height) => createElement(Chompy, { ref, height }), actions: ['snap', 'gulp', 'swim', 'cheer', 'dance', 'wiggle', 'nod'], lines: [...L.croc.story, ...L.croc.count, L.croc.gentle, ...L.tickle.chompy] },
  { id: 'kooky', name: 'Kooky', render: (ref, height) => createElement(Kooky, { ref, height }), actions: ['nod', 'cheer', 'laugh', 'wave', 'dance', 'wiggle'], lines: [L.party.kooky] },
  { id: 'chompy-babies', name: 'Chompy + babies', render: (ref, height) => createElement(Chompy, { ref, height, babies: 3 }), actions: ['swim', 'snap', 'dance'], lines: [L.party.chompy] },
  { id: 'chompy-mouth', name: 'Chompy carrying babies', render: (ref, height) => createElement(Chompy, { ref, height, inMouth: 3 }), actions: ['gulp', 'nod'], lines: [L.croc.gentle] },
  { id: 'koko-sleepy', name: 'Koko (asleep)', render: (ref, height) => createElement(Koko, { ref, height, sleepy: 1 }), actions: ['yawn'] },
  { id: 'shelly', name: 'Shelly (swimming)', render: (ref, height) => createElement(Shelly, { ref, height, pose: 'swim' }), actions: ['wiggle', 'cheer'], lines: [L.party.shelly] },
  { id: 'shelly-rest', name: 'Shelly (at the party)', render: (ref, height) => createElement(Shelly, { ref, height }), actions: ['cheer', 'dance', 'jump', 'nod', 'wiggle'], lines: [L.party.shelly] },
  { id: 'clownfish', name: 'Clownfish', render: (ref, height) => createElement(Clownfish, { ref, height }), actions: ['wiggle', 'cheer'] },
  { id: 'starfish', name: 'Starfish', render: (ref, height) => createElement(Starfish, { ref, height }), actions: ['wiggle', 'cheer'] },
  { id: 'octopus', name: 'Octopus', render: (ref, height) => createElement(Octopus, { ref, height }), actions: ['wiggle', 'cheer'] },
  { id: 'crab', name: 'Crab', render: (ref, height) => createElement(Crab, { ref, height }), actions: ['wiggle', 'cheer'] },
  { id: 'puffer', name: 'Puffer fish', render: (ref, height) => createElement(Puffer, { ref, height }), actions: ['wiggle', 'cheer'] },
  { id: 'seashell', name: 'Seashell', render: (ref, height) => createElement(Seashell, { ref, height }), actions: ['wiggle', 'cheer'] },
]

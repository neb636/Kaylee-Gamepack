// Italy's puppets, for the puppet lab (#/world/puppets).
import { createElement } from 'react'
import type { PuppetEntry } from '../../../types'
import { L } from '../lines'
import { Bruno, BRUNO_ACTIONS } from './Bruno'
import { Bufala, BUFALA_ACTIONS } from './Bufala'
import { Cesare, CESARE_ACTIONS } from './Cesare'
import { Civetta, CIVETTA_ACTIONS } from './Civetta'
import { Gino, GINO_ACTIONS } from './Gino'
import { GUEST_ACTIONS } from './guest'
import { Lupa, LUPA_ACTIONS } from './Lupa'
import { Marina } from './Marina'
import { Nino, NINO_ACTIONS } from './Nino'
import { Pina } from './Pina'
import { Queen, QUEEN_ACTIONS } from './Queen'
import { Raffaele, RAFFAELE_ACTIONS } from './Raffaele'
import { Spina, SPINA_ACTIONS } from './Spina'
import { Tortoise, TORTOISE_ACTIONS } from './Tortoise'

const P = L.pizza

export const PUPPETS: PuppetEntry[] = [
  { id: 'lupa', name: 'Lupa', render: (ref, height) => createElement(Lupa, { ref, height }), actions: Object.keys(LUPA_ACTIONS), lines: [...L.intro, ...P.arrive, ...L.tickle.lupa] },
  { id: 'bruno', name: 'Zio Bruno', render: (ref, height) => createElement(Bruno, { ref, height }), actions: Object.keys(BRUNO_ACTIONS), lines: [P.hello, P.storyIntro, P.rush, P.hat, ...L.tickle.bruno] },
  { id: 'spina', name: 'Spina', render: (ref, height) => createElement(Spina, { ref, height }), actions: Object.keys(SPINA_ACTIONS), lines: [] },
  { id: 'cesare', name: 'Cesare', render: (ref, height) => createElement(Cesare, { ref, height }), actions: Object.keys(CESARE_ACTIONS), lines: [...L.colosseum.arrive, L.colosseum.hot, ...L.colosseum.call, L.colosseum.bow, ...L.tickle.cesare] },
  { id: 'civetta', name: 'Professoressa Civetta', render: (ref, height) => createElement(Civetta, { ref, height }), actions: Object.keys(CIVETTA_ACTIONS), lines: [L.venice.hello.civetta, L.venice.thanks.civetta, ...L.tickle.civetta] },
  { id: 'civetta-hold', name: 'Civetta (holding)', render: (ref, height) => createElement(Civetta, { ref, height, hold: true }), actions: ['hoot', 'nod'] },
  { id: 'civetta-flying', name: 'Civetta (flying)', render: (ref, height) => createElement(Civetta, { ref, height, flying: true }), actions: ['hoot'] },
  { id: 'spina-olives', name: 'Spina (olives)', render: (ref, height) => createElement(Spina, { ref, height, stuck: 4 }), actions: ['shake', 'puff', 'hop', 'dance'] },
  { id: 'gino', name: 'Gino', render: (ref, height) => createElement(Gino, { ref, height }), actions: Object.keys(GINO_ACTIONS), lines: [...L.venice.arrive, L.venice.wheee, L.venice.dizzy, ...L.tickle.gino] },
  { id: 'gino-oar', name: 'Gino (rowing)', render: (ref, height) => createElement(Gino, { ref, height, oar: true, rowSpeed: 0.6 }), actions: Object.keys(GINO_ACTIONS) },
  { id: 'gino-singing', name: 'Gino (singing)', render: (ref, height) => createElement(Gino, { ref, height, oar: true, singing: true, rowSpeed: 1 }), actions: Object.keys(GINO_ACTIONS) },
  { id: 'gino-dizzy', name: 'Gino (dizzy, hat off)', render: (ref, height) => createElement(Gino, { ref, height, dizzy: true, hatOff: true }), actions: Object.keys(GINO_ACTIONS) },
  { id: 'gino-ducking', name: 'Gino (ducking)', render: (ref, height) => createElement(Gino, { ref, height, oar: true, ducking: true }), actions: Object.keys(GINO_ACTIONS) },
  { id: 'gino-accordion', name: 'Gino (accordion)', render: (ref, height) => createElement(Gino, { ref, height, accordion: true, singing: true }), actions: Object.keys(GINO_ACTIONS) },
  { id: 'queen', name: 'Queen Margherita', render: (ref, height) => createElement(Queen, { ref, height }), actions: Object.keys(QUEEN_ACTIONS), lines: [P.queenHello, P.queenYum] },
  { id: 'raffaele', name: 'Raffaele Esposito', render: (ref, height) => createElement(Raffaele, { ref, height }), actions: Object.keys(RAFFAELE_ACTIONS), lines: [P.story1, P.story2] },
  { id: 'bufala', name: 'Signora Bufala', render: (ref, height) => createElement(Bufala, { ref, height }), actions: Object.keys(BUFALA_ACTIONS), lines: [P.bufalaHello, P.bufalaFact, P.bufalaOrder, P.bufalaYum] },
  { id: 'tortoise', name: 'The tortoise', render: (ref, height) => createElement(Tortoise, { ref, height }), actions: Object.keys(TORTOISE_ACTIONS), lines: [L.colosseum.pop.tortoise, ...L.tickle.tortoise] },
  { id: 'nino', name: 'Nino', render: (ref, height) => createElement(Nino, { ref, height }), actions: Object.keys(NINO_ACTIONS), lines: [] },
  { id: 'nino-hot', name: 'Nino (hot)', render: (ref, height) => createElement(Nino, { ref, height, hot: 1 }), actions: Object.keys(NINO_ACTIONS) },
  { id: 'marina', name: 'Marina', render: (ref, height) => createElement(Marina, { ref, height }), actions: Object.keys(GUEST_ACTIONS), lines: [L.etna.order.marina, L.etna.eat.marina, L.etna.more.marina] },
  { id: 'pina', name: 'Pina', render: (ref, height) => createElement(Pina, { ref, height }), actions: Object.keys(GUEST_ACTIONS), lines: [L.etna.order.pina, L.etna.eat.pina, L.etna.more.pina] },
  { id: 'nino-cold', name: 'Nino (cold, scarf)', render: (ref, height) => createElement(Nino, { ref, height, cold: 1, scarf: true }), actions: Object.keys(NINO_ACTIONS) },
]

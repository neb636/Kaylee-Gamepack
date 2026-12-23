import { Rainbow } from '../art/Boxes'
import { Shine } from '../art/Toys'
import { Candy } from './BoardArt'
import { Unicorn } from './Unicorn'

export function HungryBox() {
  return <svg viewBox="0 0 300 340" overflow="visible" width="100%" height="100%" aria-hidden="true">
    <rect width="300" height="340" rx="46" fill="#148994"/>
    <rect width="300" height="278" rx="46" fill="#8ff2e5"/>
    <Rainbow x={146} y={134} scale={.94}/>
    <g transform="translate(209 196) rotate(8) scale(.96)"><Unicorn open/></g>
    <g transform="translate(255 228) rotate(12) scale(1.25)"><Candy star n={0}/></g>
    <g transform="translate(279 160)"><Candy n={0}/></g>
    <g transform="translate(243 96) scale(.82)"><Candy n={3}/></g>
    <Shine x={185} y={48} s={1.7}/><Shine x={295} y={202}/><Shine x={241} y={142} s={1.3}/>
    <text x="150" y="318" fill="#fffaf3" fontFamily="Fredoka, sans-serif" fontSize="32" fontWeight="600" textAnchor="middle">Hungry Unicorns</text>
  </svg>
}

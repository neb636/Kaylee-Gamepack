import pinColosseum from '../../shelf/icons/italy/colosseum.svg'
import pinEtna from '../../shelf/icons/italy/etna.svg'
import pinOlives from '../../shelf/icons/italy/olives.svg'
import pinPizzeria from '../../shelf/icons/italy/pizzeria.svg'
import pinTrevi from '../../shelf/icons/italy/trevi.svg'
import pinVenice from '../../shelf/icons/italy/venice.svg'
import { art } from './art'
import type { PINS } from './mapLand'

/** The six places on the map (their pins' spots come from mapLand.ts through meta), each pin's picture until its stamp
 *  is hers (the game's own drawing from the shelf), and the instrument each friend brings to Lupa's band. Only
 *  activities listed in meta.activities are playable; the rest say "coming soon". */
export const SPOTS: { id: keyof typeof PINS; name: string; pin: string; face: string; band: string }[] = [
  { id: 'venice', name: 'Venice', pin: pinVenice, face: art.gino, band: '🪗' },
  { id: 'colosseum', name: 'The Colosseum', pin: pinColosseum, face: art.cesare, band: art.romanHorn },
  { id: 'trevi', name: 'Trevi Fountain', pin: pinTrevi, face: art.lupa, band: '⭐' },
  { id: 'pizzeria', name: 'Pizzeria in Naples', pin: pinPizzeria, face: art.bruno, band: art.mandolin },
  { id: 'olives', name: 'Olive Grove', pin: pinOlives, face: art.spina, band: art.tambourine },
  { id: 'etna', name: 'Snow on a Volcano', pin: pinEtna, face: art.nino, band: '🎹' },
]

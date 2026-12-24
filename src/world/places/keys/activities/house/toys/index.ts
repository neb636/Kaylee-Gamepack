// Everything she can play with in the house, in the order a tap is offered to them.
import type { Host, Toy } from '../host'
import { Closet } from './closet'
import { Coffee } from './coffee'
import { Fix } from './fix'
import { Flamingos } from './flamingos'
import { Lift } from './lift'
import { Mail } from './mail'
import { Noodle } from './noodle'
import { Paint } from './paint'
import { Parcel } from './parcel'
import { Radio } from './radio'
import { Roof } from './roof'
import { Sleep } from './sleep'
import { Swim } from './swim'

export function makeToys(h: Host): Toy[] {
  return [new Closet(h), new Parcel(h), new Noodle(h), new Fix(h), new Coffee(h), new Radio(h), new Mail(h), new Swim(h), new Lift(h), new Roof(h), new Sleep(h), new Flamingos(h), new Paint(h)]
}

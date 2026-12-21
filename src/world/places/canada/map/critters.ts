// The animals on the Canada map who aren't on the team, there to poke: a snowy owl on an Arctic island who turns her
// head right round and hoots, a bison on the prairie who rolls in the dust, a beluga in Hudson Bay, an orca out on the
// Pacific, and the ice floes drifting in the north. They're smaller and quieter than the friends (who are big, face the
// camera and wear a heart pin or the team's scarf), so nobody takes one for a friend. Hand-built toys face +z with their
// moving parts in their own groups; world.ts brings them to life.
import { Group } from 'three'
import { Blink, setLids } from '../../../engine3d/characters/blink'
import { toyEyes, type EyePatch } from '../../../engine3d/characters/toyEyes'
import type { Bag } from '../../../engine3d/dispose'
import { merge, P, sculpt, solid } from '../../../engine3d/geo'
import { inkEyes } from '../../../engine3d/characters/inkLids'

interface MapAnimal {
  root: Group
  blink(dt: number, shut?: boolean): void
}

function ink(parent: Group, bag: Bag, x: number, y: number, z: number, r: number) {
  const lids = inkEyes(parent, bag, x, y, z, r)
  return (dt: number, shut = false) => lids.update(dt, shut)
}

export interface Owl extends MapAnimal {
  /** Turns right round when she pokes it. */
  head: Group
  wings: Group[]
}

/** A snowy owl on a snowy rock: a round white body flecked with black, big yellow eyes, a little dark beak. About 0.55
 *  tall, rock and all. */
export function snowyOwl(bag: Bag, eye?: EyePatch): Owl {
  const root = new Group()
  const head = new Group()
  root.add(
    solid(
      merge([
        // The snowy rock she perches on.
        P.sphere(0.17, '#C9C2D8', { at: [0, 0.05, 0], scale: [1.3, 0.55, 1.1] }, 10),
        P.sphere(0.15, '#FFFFFF', { at: [0, 0.1, 0], scale: [1.25, 0.35, 1.05] }, 10),
        P.sphere(0.13, '#FFFDF9', { at: [0, 0.265, 0], scale: [1.07, 1.08, 0.98] }, 22),
        ...[-1, 1].flatMap(s => [
          // Paired chevrons on the breast follow the curve of the white plumage.
          ...[0, 1, 2].map(i => P.sphere(0.009, '#897D92', {
            at: [s * (0.062 - i*0.016), 0.299 - i*0.038, [0.111, 0.121, 0.12][i]],
            rot: [0, s * (0.45 - i * 0.11), s * 0.35], scale: [2.36, 0.78, 0.78],
          }, 12)),
          ...[0, 1, 2].map(i => P.sphere(0.012, '#FFB134', { at: [s*(0.034 + i*0.021), 0.156, 0.093 - i*0.006], scale: [1, 1.12, 2.3] }, 10)),
        ]),
      ]),
      bag,
    ),
  )
  const wings: Group[] = []
  for (const s of [-1, 1]) {
    const w = new Group()
    w.position.set(s * 0.11, 0.33, -0.01)
    w.add(solid(merge([
      P.sphere(0.093, '#DFE1F4', { at: [s*0.018, -0.064, 0], scale: [0.51, 1.06, 1.07] }),
      ...[0, 1, 2].map(i => P.sphere(0.01, '#80728A', {
        at: [s * (i === 1 ? 0.063 : 0.059), -0.032 - i*0.032, 0.025],
        scale: [0.62, 0.83, 3.2], rot: [-0.25, -s*0.15, 0],
      }, 10)),
    ]), bag))
    root.add(w)
    wings.push(w)
  }
  head.position.set(0, 0.43, 0)
  head.add(
    solid(
      merge([
        P.sphere(0.138, '#FCFAFF', { scale: [1.18, 0.87, 0.98] }, 24),
        ...[-1, 1].flatMap(s => [
          P.sphere(0.083, '#E1DFEF', { at: [s*0.059, -0.004, 0.084], scale: [1, 1, 0.65], rot: [0, s*0.32, 0] }),
          P.sphere(0.073, '#FFFFFF', { at: [s*0.058, -0.01, 0.096], scale: [1, 1, 0.66], rot: [0, s*0.32, 0] }),
        ]),
        sculpt('#393149', 14, p => { p.x *= 1 + 0.54*p.y }, { at: [0, -0.028, 0.143], scale: [0.016, 0.028, 0.016] }),
      ]),
      bag,
    ),
  )
  const pair = toyEyes(head, bag, 'snowy-owl', { R: 0.138, x: 0.061, y: 0.004, size: 0.037 }, eye)
  root.add(head)
  const lids = new Blink()
  return { root, head, wings, blink: (dt) => setLids(pair, lids.update(dt * 0.65)) }
}

export interface Bison extends MapAnimal {
  /** Rolls over in the dust. */
  body: Group
  head: Group
}

/** A bison: low and wide, a big dark shaggy hump over the shoulders, the head hung low with a beard and two little
 *  pale horns, four short legs. About 0.45 tall: much smaller than any friend. */
export function bison(bag: Bag): Bison {
  const root = new Group()
  const body = new Group()
  const head = new Group()
  const BODY = '#A36542'
  const HUMP = '#653830'
  const LEG = '#39222A'
  body.add(
    solid(
      merge([
        // The low back end, and the big shaggy hump rising over the shoulders.
        P.sphere(0.165, BODY, { at: [0, 0.223, -0.134], scale: [1.03, 0.87, 1.29] }),
        sculpt(HUMP, 22, p => { p.z -= 0.27*p.y*p.y }, { at: [0, 0.287, 0.086], scale: [0.21, 0.211, 0.223] }),
        P.capsule(0.013, 0.123, HUMP, { at: [0, 0.211, -0.35], rot: [0.32, 0, 0] }),
        P.sphere(0.025, LEG, { at: [0, 0.137, -0.375], scale: [1, 1.65, 1] }, 10),
        ...[-1, 1].flatMap(s => [0.132, -0.2].flatMap(z => [
          P.cyl(0.054, 0.037, 0.146, z > 0 ? HUMP : BODY, { at: [s*0.108, 0.108, z] }, 12),
          P.sphere(0.046, LEG, { at: [s*0.108, 0.031, z+0.006], scale: [1, 0.72, 1.16] }, 12),
        ])),
      ]),
      bag,
    ),
  )
  head.position.set(0, 0.236, 0.272)
  head.add(
    solid(
      merge([
        P.sphere(0.157, '#814932', { scale: [1.13, 0.93, 0.92] }, 24),
        ...[-1, 1].flatMap(s => [
          P.sphere(0.049, HUMP, { at: [s*0.181, 0.02, 0], scale: [1.3, 0.69, 0.53], rot: [0, 0, -s*0.32] }),
          P.sphere(0.032, '#C77960', { at: [s*0.184, 0.02, 0.019], scale: [1.3, 0.56, 0.34], rot: [0, 0, -s*0.32] }),
          // Broad roots sweep out from under the fringe and turn up to ivory tips.
          sculpt('#FFE4AC', 18, p => {
            p.x = p.x * (1 - 0.63*p.y) + s*(0.94*p.y - 0.51*p.y*p.y)
            p.z *= 1 - 0.63*p.y
          }, { at: [s*0.19, 0.119, 0.015], scale: [0.036, 0.079, 0.036] }),
          P.sphere(0.062, HUMP, { at: [s*0.123, -0.046, 0.021], scale: [1, 1.26, 1] }),
          P.sphere(0.075, HUMP, { at: [s*0.081, 0.099, 0.063], scale: [1.16, 0.8, 1] }),
        ]),
        P.sphere(0.083, '#713E2B', { at: [0, 0.115, 0.078], scale: [1.08, 0.89, 1] }),
        ...[-1, 0, 1].map(i => sculpt(HUMP, 12, p => { p.x *= 1 + 0.49*p.y }, {
          at: [i*0.047, -0.12 + Math.abs(i)*0.02, 0.059], scale: [0.044, 0.075, 0.044],
        })),
        P.sphere(0.087, '#D69069', { at: [0, -0.058, 0.127], scale: [1.23, 0.75, 0.79] }),
        ...[-1, 1].map(s => P.sphere(0.014, LEG, { at: [s*0.038, -0.048, 0.191], scale: [0.87, 1.22, 0.54], rot: [0, 0, s*0.4] }, 12)),
      ]),
      bag,
    ),
  )
  body.add(head)
  root.add(body)
  return { root, body, head, blink: ink(head, bag, 0.083, 0.014, 0.115, 0.026) }
}

export interface Swimmer extends MapAnimal {
  body: Group
  tail: Group
}

// A continuous taper into the tail stock. Keep the flukes on their own pivot for the map's swim stroke.
function swimmer(bag: Bag, black: boolean): Swimmer {
  const root = new Group()
  const body = new Group()
  const tail = new Group()
  const skin = black ? '#29253F' : '#F5F5FF'
  const fin = black ? '#393552' : '#CED9F7'
  const length = black ? 0.33 : 0.293
  const parts = [
    sculpt(skin, 32, p => {
      const taper = 1 + 0.44*p.z
      p.x *= taper
      p.y = p.y*taper + 0.16*p.z*p.z
    }, { scale: [0.146, 0.131, length] }),
    ...[-1, 1].map(s => sculpt(fin, 18, p => {
      p.z = p.z * (1 - s*0.27*p.x) - s*0.74*p.x - 0.54*p.x*p.x
      p.y -= s*0.9*p.x
    }, { at: [s*0.17, -0.046, 0.066], scale: [0.112, 0.026, 0.064] })),
  ]
  if (black) {
    parts.push(
      // A swept dorsal fin, bright chin and swept-back white saddle behind each eye.
      sculpt(skin, 20, p => {
        p.x *= 1 - 0.63*p.y
        p.z = p.z*(1 - 0.62*p.y) - 0.79*p.y
      }, { at: [0, 0.18, -0.041], scale: [0.031, 0.128, 0.073] }),
      P.sphere(0.126, '#FFFCF7', { at: [0, -0.064, 0.105], scale: [1.02, 0.69, 1.71] }, 28),
      ...[-1, 1].map(s => P.sphere(0.045, '#FFFDF8', {
        at: [s*0.13, 0.068, 0.166], rot: [-0.23, -s*0.17, s*0.44], scale: [0.38, 0.73, 1.54],
      }, 20)),
    )
  } else {
    parts.push(
      P.sphere(0.141, skin, { at: [0, 0.042, 0.176], scale: [1.04, 0.91, 1] }, 26),
      P.sphere(0.097, '#FFFBF8', { at: [0, -0.023, 0.25], scale: [1.12, 0.68, 0.91] }, 24),
      sculpt('#8D4964', 24, p => {
        p.y += 2.8*p.x*p.x
        p.z -= 2.4*p.x*p.x
      }, { at: [0, -0.03, 0.338], scale: [0.067, 0.006, 0.007] }),
      ...[-1, 1].map(s => P.sphere(0.02, '#FFAFB0', { at: [s*0.111, 0.013, 0.259], scale: [1, 0.57, 0.51], rot: [0, s*0.78, 0] })),
    )
  }
  body.add(solid(merge(parts), bag))
  tail.position.set(0, 0.016, -length*0.91)
  tail.add(solid(merge([-1, 1].map(s => sculpt(skin, 16, p => {
    p.z = p.z*(1 - s*0.34*p.x) - 0.55*p.x*p.x - 0.53*s*p.x
    p.y -= 1.1*p.x*p.x
  }, { at: [s*0.05, -0.004, -0.036], scale: [0.069, 0.021, 0.055] }))), bag))
  body.add(tail)
  root.add(body)
  const blink = black ? ink(body, bag, 0.091, 0.025, 0.286, 0.021) : ink(body, bag, 0.087, 0.052, 0.28, 0.021)
  return { root, body, tail, blink }
}

export const beluga = (bag: Bag) => swimmer(bag, false)
export const orca = (bag: Bag) => swimmer(bag, true)

/** An ice floe: a flat white slab with a lavender side, `r` across. */
export const floe = (bag: Bag, r: number, seed: number) =>
  solid(
    merge([
      P.cyl(r, r * 1.05, 0.05, '#E7E9FB', { at: [0, 0.0, 0], scale: [1, 1, 0.7 + (seed % 3) * 0.1] }, 7),
      P.cyl(r * 0.96, r * 0.96, 0.02, '#FFFFFF', { at: [0, 0.03, 0], scale: [1, 1, 0.7 + (seed % 3) * 0.1] }, 7),
    ]),
    bag,
  )

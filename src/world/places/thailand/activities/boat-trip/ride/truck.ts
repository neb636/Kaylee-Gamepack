// The truck that takes everyone up Khaothong Hill (a visitor's photo from behind): a white pickup with a cream box on the
// back, rounded on top, a brown stripe round it, an open doorway at the back with a small dark window either side, a big
// black "4" on each side of the doorway, red lamps and a chrome step. Inside, two long benches face each other. (The
// photo shows it from behind only: long open windows down its sides, so the family shows, are how these trucks usually
// are.) Faces +z with its wheels on the ground.
import { Group, Mesh, MeshBasicMaterial, type BufferGeometry } from 'three'
import { buildAnimal } from '../../../../../engine3d/characters/animal'
import { FaceLife } from '../../../../../engine3d/characters/face'
import type { Bag } from '../../../../../engine3d/dispose'
import { merge, P, solid } from '../../../../../engine3d/geo'
import { FOLK } from '../../../trip/vehicles/locals'
import type { Who } from './layout'

const WHITE = '#FBFAFD'
const CREAM = '#F3E6C6'
const CREAM_IN = '#DCCBA6'
const BROWN = '#8A5A3C'
const CHROME = '#DDE1EA'
const DARK = '#39343F'
const GLASS = '#4A4656'
const RED = '#E8483F'
const AMBER = '#FFB347'
const BENCH = '#B98A5E'

/** Half its width, and how far it reaches behind and in front of its middle. */
export const TRUCK = { half: 1.05, back: 2.75, front: 2.6, top: 3.3 }
const FLOOR = 0.78
/** How high the benches are. */
export const SEAT = 1.1
const BED = { z0: -2.4, z1: 0.42 }
const DOOR = 0.62
/** The open doorway at the back: half its width, its wall, and the spot in it that everyone hops through (truck space). */
export const DOORWAY = { half: DOOR, z: BED.z0, at: [0, FLOOR + 0.03, BED.z0] as [number, number, number] }
const SIDE_TOP = 2.55

export interface HillTruck {
  root: Group
  /** Rocks on its springs (everyone sits in it). */
  body: Group
  seats: Record<Who, Group>
  /** Which way each faces on their bench (degrees). */
  face: Record<Who, number>
  wheels: Group[]
  driver: { wave: number }
  update(dt: number, t: number): void
}

/** A chunky number, built from bars, `h` tall, on a flat back (facing -z). */
function digit(n: '3' | '4', x: number, y: number, z: number, h: number): BufferGeometry[] {
  const w = h * 0.2
  // (Seen from behind, the reader's left is +x.)
  const bar = (dx: number, dy: number, bw: number, bh: number, rot = 0) => P.box(bw, bh, 0.03, DARK, { at: [x - dx * h, y + dy * h, z], rot: [0, 0, -rot] })
  if (n === '4') return [bar(0.1, 0, w, h), bar(0, -0.16, h * 0.68, w), bar(-0.11, 0.17, w * 0.9, h * 0.74, -0.52)]
  return [bar(0, 0.4, h * 0.5, w), bar(0.03, 0, h * 0.42, w), bar(0, -0.4, h * 0.5, w), bar(0.2, 0.2, w, h * 0.5), bar(0.2, -0.2, w, h * 0.5)]
}

export function buildHillTruck(bag: Bag, number: '3' | '4' = '4', driver = 2): HillTruck {
  const root = new Group()
  const body = new Group()
  root.add(body)
  const W = TRUCK.half
  const mid = (BED.z0 + BED.z1) / 2
  const len = BED.z1 - BED.z0
  // The box's rounded top, as an outline across it: from one side's top over to the other.
  const arch: [number, number][] = Array.from({ length: 13 }, (_, i) => {
    const a = (i / 12) * Math.PI
    return [Math.cos(a) * W, SIDE_TOP + Math.sin(a) ** 0.8 * (TRUCK.top - SIDE_TOP)]
  })
  const roof: [number, number][] = [...arch, ...[...arch].reverse().map(([x, y]): [number, number] => [x * 0.93, SIDE_TOP + (y - SIDE_TOP) * 0.86])]
  const parts: BufferGeometry[] = [
    // ---- The pickup: a chassis, the hood sloping to the grille, the cab with its roof and pillars.
    P.box(W * 1.7, 0.22, 4.7, DARK, { at: [0, 0.5, 0] }),
    P.rbox(W * 2 - 0.06, 0.62, 1.25, 0.16, WHITE, { at: [0, 0.86, 1.92], rot: [0.05, 0, 0] }),
    P.rbox(W * 2, 0.62, 1.15, 0.1, WHITE, { at: [0, 0.82, 1.0] }),
    P.rbox(W * 2 - 0.14, 0.12, 1.12, 0.06, WHITE, { at: [0, 2.0, 0.92] }),
    P.rbox(W * 2 - 0.1, 1.1, 0.1, 0.04, WHITE, { at: [0, 1.45, 0.47] }),
    P.box(W * 2 - 0.2, 0.12, 0.34, DARK, { at: [0, 1.16, 1.42] }),
    P.rbox(W * 2 - 0.4, 0.5, 0.14, 0.05, GLASS, { at: [0, 1.36, 0.62] }),
    P.rbox(W * 2 - 0.4, 0.14, 0.5, 0.05, GLASS, { at: [0, 1.05, 0.84] }),
    P.torus(0.17, 0.025, DARK, { at: [-0.45, 1.3, 1.26], rot: [-0.6, 0, 0] }),
    // Its face: lamps, a chrome grille, the bumper and a plate.
    P.rbox(0.9, 0.24, 0.06, 0.04, CHROME, { at: [0, 0.9, 2.53] }),
    ...[0.84, 0.92].map((y) => P.box(0.8, 0.035, 0.05, DARK, { at: [0, y, 2.55] })),
    P.rbox(W * 2 + 0.02, 0.22, 0.22, 0.08, CHROME, { at: [0, 0.5, 2.5] }),
    P.box(0.42, 0.13, 0.03, WHITE, { at: [0, 0.5, 2.62] }),
    ...[-1, 1].flatMap((s) => [
      P.rbox(0.36, 0.22, 0.1, 0.05, '#FFF6D8', { at: [s * 0.74, 0.94, 2.53] }),
      P.rbox(0.1, 0.18, 0.1, 0.03, AMBER, { at: [s * 0.98, 0.94, 2.44] }),
      P.box(0.07, 0.95, 0.09, WHITE, { at: [s * (W - 0.1), 1.56, 1.37], rot: [-0.32, 0, 0] }),
      P.rbox(0.06, 0.2, 0.14, 0.03, DARK, { at: [s * (W + 0.12), 1.3, 1.36] }),
      P.box(0.16, 0.04, 0.05, DARK, { at: [s * (W + 0.04), 1.22, 1.36] }),
      P.rbox(0.025, 0.04, 0.16, 0.01, CHROME, { at: [s * (W + 0.005), 1.0, 0.7] }),
      P.box(0.012, 0.5, 0.025, '#D8D6E0', { at: [s * (W + 0.002), 0.82, 0.52] }),
      // The arches over the wheels.
      ...[1.72, -1.55].map((z) => P.torus(0.44, 0.07, z > 0 ? WHITE : CREAM, { at: [s * (W - 0.04), 0.44, z], rot: [0, Math.PI / 2, 0] }, Math.PI)),
    ]),
    // ---- The box on the back: floor, low walls, posts, the rounded roof, the brown stripe.
    P.box(W * 2, 0.24, len, CREAM, { at: [0, FLOOR - 0.12, mid] }),
    P.box(W * 1.9, 0.02, len - 0.04, '#9A938F', { at: [0, FLOOR + 0.01, mid] }),
    P.prism(roof, len, CREAM, { at: [0, 0, mid] }),
    P.box(W * 1.94, SIDE_TOP - 1.35, 0.06, CREAM_IN, { at: [0, (SIDE_TOP + 1.35) / 2 + 0.25, BED.z1 - 0.02] }),
    P.box(W * 1.94, 0.7, 0.06, CREAM_IN, { at: [0, FLOOR + 0.35, BED.z1 - 0.02] }),
    ...[-1, 1].flatMap((s) => [
      P.box(0.07, 0.6, len, CREAM, { at: [s * (W - 0.035), FLOOR + 0.3, mid] }),
      // (Proud of the wall inside and out: a face flush with another colour's flickers.)
      P.box(0.09, 0.13, len + 0.02, BROWN, { at: [s * (W - 0.035), FLOOR + 0.56, mid] }),
      P.box(0.07, 0.16, len, CREAM, { at: [s * (W - 0.035), SIDE_TOP - 0.02, mid] }),
      ...[BED.z0 + 0.09, mid, BED.z1 - 0.09].map((z) => P.box(0.07, SIDE_TOP - FLOOR - 0.5, 0.16, CREAM, { at: [s * (W - 0.035), (SIDE_TOP + FLOOR + 0.5) / 2, z] })),
      // The benches, along both sides.
      P.rbox(0.46, 0.1, len - 0.2, 0.04, BENCH, { at: [s * (W - 0.34), SEAT - 0.05, mid] }),
      P.box(0.4, SEAT - FLOOR - 0.1, 0.06, BENCH, { at: [s * (W - 0.34), (SEAT + FLOOR) / 2 - 0.05, BED.z0 + 0.3] }),
      // The back: a panel each side of the doorway, its little dark window, its number, its red lamps.
      P.box(W - DOOR, SIDE_TOP - FLOOR + 0.06, 0.08, CREAM, { at: [s * (W + DOOR) / 2, (SIDE_TOP + FLOOR) / 2, BED.z0] }),
      P.box(W - DOOR + 0.02, 0.13, 0.1, BROWN, { at: [s * (W + DOOR) / 2, FLOOR + 0.56, BED.z0] }),
      P.rbox(0.25, 0.42, 0.03, 0.09, GLASS, { at: [s * (W + DOOR) / 2, 2.1, BED.z0 - 0.04] }),
      ...digit(number, (s * (W + DOOR)) / 2, 1.13, BED.z0 - 0.05, 0.31),
      P.rbox(0.13, 0.32, 0.08, 0.03, RED, { at: [s * (W - 0.1), 0.72, BED.z0 - 0.05] }),
      P.rbox(0.15, 0.1, 0.1, 0.03, AMBER, { at: [s * (W - 0.1), 0.62, BED.z0 - 0.055] }),
    ]),
    // Over the doorway, the round of the roof; the chrome step to climb in by; the grab rails.
    P.prism([...arch, ...[...arch].reverse().map(([x, y]): [number, number] => [x * 0.8, SIDE_TOP + (y - SIDE_TOP) * 0.45])], 0.08, CREAM, { at: [0, 0, BED.z0] }),
    P.rbox(1.5, 0.1, 0.36, 0.04, CHROME, { at: [0, 0.42, BED.z0 - 0.2] }),
    ...[-1, 1].map((s) => P.cyl(0.025, 0.025, 1.0, CHROME, { at: [s * (DOOR + 0.03), 1.5, BED.z0 - 0.08] }, 8)),
  ]
  body.add(solid(merge(parts), bag))
  const pane = new Mesh(bag.add(P.box(W * 2 - 0.24, 0.9, 0.02, '#FFFFFF', { at: [0, 1.56, 1.38], rot: [-0.32, 0, 0] })), bag.add(new MeshBasicMaterial({ color: '#BFE0EC', transparent: true, opacity: 0.28, depthWrite: false })))
  pane.userData.castShadow = false
  body.add(pane)

  const wheels = ([[1, 1.72], [-1, 1.72], [1, -1.55], [-1, -1.55]] as const).map(([s, z]) => {
    const w = new Group()
    w.add(solid(merge([P.torus(0.28, 0.12, DARK, { rot: [0, Math.PI / 2, 0] }), P.cyl(0.2, 0.2, 0.14, CHROME, { rot: [0, 0, Math.PI / 2] }), ...[0, 1, 2].map((i) => P.box(0.16, 0.36, 0.06, '#B7BBC8', { rot: [(i * Math.PI) / 3, 0, 0] }))]), bag))
    w.position.set(s * (W - 0.12), 0.4, z)
    root.add(w)
    return w
  })
  const seat = (side: number, z: number) => {
    const g = new Group()
    g.position.set(side * (W - 0.47), SEAT, z)
    body.add(g)
    return g
  }

  // The hill's own driver, on the right (Thailand keeps left).
  const rig = buildAnimal(FOLK[driver], bag)
  rig.root.children[0].visible = false
  rig.root.position.set(-0.45, 1.12 - 0.3 * rig.height, 0.88)
  rig.armL.rotation.set(-1.25, 0, 0.28)
  rig.armR.rotation.set(-1.25, 0, -0.28)
  body.add(rig.root)
  const life = new FaceLife(rig)
  const self = { wave: 0 }
  return {
    root, body, wheels, driver: self,
    seats: { kaylee: seat(1, -1.75), nick: seat(-1, -1.5), ji: seat(1, -0.55), joy: seat(-1, -0.4) },
    // (Turned toward the open back, where the camera is.)
    face: { kaylee: -145, nick: 140, ji: -140, joy: 135 },
    update(dt, t) {
      life.update(dt)
      self.wave = Math.max(0, self.wave - dt)
      const up = self.wave > 0
      const k = Math.min(1, dt * 9)
      rig.armR.rotation.x += ((up ? -0.2 : -1.25) - rig.armR.rotation.x) * k
      rig.armR.rotation.z += ((up ? 2.4 + Math.sin(t * 12) * 0.35 : -0.28) - rig.armR.rotation.z) * k
      rig.head.rotation.y = Math.sin(t * 0.6) * 0.15
    },
  }
}

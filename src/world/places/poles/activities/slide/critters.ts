// Who Papa meets on his search (slide.ts places them): the seals on the ice (a Weddell seal that sings, an elephant
// seal that burps), a skua and its fluffy chick, a far-off humpback, and the six things that might be Pebble and turn
// out to be something funny when he slides up to them (`Lookalike`). Toon shapes (engine3d/geo.ts);
// each owns its little actions, the world plays the sounds.
import type { InkLids } from '../../../../engine3d/characters/inkLids'
import { Group, InstancedMesh, Matrix4, Quaternion, SphereGeometry, Vector3 } from 'three'
import { bell, clamp } from '../../../../../sdk'
import type { Bag } from '../../../../engine3d/dispose'
import { merge, P, sculpt, solid, solidMix } from '../../../../engine3d/geo'
import { PAL, toon } from '../../../../engine3d/toon'
import type { LookKind } from './course'
import { Penguin } from './penguin'
import { ink, oval, polarEyes, sealBody, sealHead, sides, stroke } from './wildlife'

const GREY = '#A9AEBB'
const FLUFF = '#BDB9B6'

// ---------------------------------------------------------------- seals on the ice

/** A seal lying on the ice, head toward +z: the Weddell seal (grey, speckled, a cat's smile) or the elephant seal
 *  (huge, brown, a floppy nose). `act()` rears its head up and wobbles (a song, a burp); asleep, its head is tucked
 *  down and its eyes are shut, so it's just a grey lump. */
export class IceSeal {
  readonly root = new Group()
  private body: Group
  private front = new Group()
  private lids: InkLids
  private actT = -1
  private phase = Math.random() * 6
  asleep = false
  readonly height: number

  constructor(
    bag: Bag,
    readonly kind: 'weddell' | 'elephant',
    size = 1,
  ) {
    const R = 0.44 * size
    this.height = R * 1.7
    this.body = new Group()
    const torso = sealBody(kind, bag)
    torso.scale.setScalar(R)
    this.body.add(torso)
    this.front.position.set(0, R * 0.85, R * 0.9)
    this.lids = sealHead(this.front, bag, kind, [0, R * 0.32, R * 0.57], R * 0.94)
    this.root.add(this.body, this.front)
  }

  act() {
    if (this.actT < 0) this.actT = 0
  }
  get busy() {
    return this.actT >= 0
  }

  update(dt: number, t: number) {
    let up = 0
    if (this.actT >= 0) {
      this.actT += dt
      if (this.actT > 1.5) this.actT = -1
      else up = bell(clamp(this.actT / 1.5))
    }
    const sleep = this.asleep ? 1 : 0
    const breathe = Math.sin(t * (this.asleep ? 1.4 : 2.2) + this.phase)
    this.body.scale.set(1 + up * 0.06, 1 + breathe * 0.03 - up * 0.05, 1)
    this.front.rotation.x = sleep * 0.32 - up * 0.9 + (1 - sleep) * 0.05 * breathe
    this.front.rotation.z = up * 0.18 * Math.sin(t * 16)
    this.front.rotation.y = (1 - sleep) * (1 - up) * 0.25 * Math.sin(t * 0.6 + this.phase)
    this.lids.update(dt, this.asleep)
  }
}

// ---------------------------------------------------------------- the skua and its chick

/** A skua (a big brown seabird) standing on the ice, or its chick: a ball of grey fluff with its head tucked in
 *  (`tucked` 1) until Papa comes to look. `flap()` hops it into the air, wings beating. Faces +z. */
export class Skua {
  readonly root = new Group()
  private bird = new Group()
  private head = new Group()
  private wings: Group[] = []
  private lids: InkLids
  private flapT = -1
  private phase = Math.random() * 6
  tucked = 0
  readonly height: number

  constructor(
    bag: Bag,
    readonly chick = false,
  ) {
    const coat = chick ? '#C1BABC' : '#865840'
    const dark = chick ? '#948C99' : '#513742'
    const bib = chick ? '#FFFAED' : '#EBBD89'
    const foot = chick ? '#BC7757' : '#514154'
    const r = chick ? 0.28 : 0.25
    this.height = chick ? 0.62 : 0.72
    const by = chick ? 0.27 : 0.34
    const parts = [
      oval(coat, [0, by, 0], [r, r * 0.94, r * (chick ? 1 : 1.54)], undefined, 22),
      oval(bib, [0, by - 0.025, r * 0.49], [r * 0.81, r * 0.81, r * (chick ? 0.64 : 1.12)]),
    ]
    for (const s of sides) {
      if (chick) {
        // A little down still shows above the shoulders while the chick is tucked.
        parts.push(oval(coat, [s * 0.041, by + 0.243, -0.065], [0.057, 0.052, 0.1], [0.55, s * 0.4, 0]))
      } else
        parts.push(
          oval(dark, [s * 0.064, by + 0.035, -0.39], [0.094, 0.038, 0.25], [0.19, s * 0.18, 0]),
          P.cyl(0.026, 0.033, 0.18, foot, { at: [s * 0.098, 0.115, 0] }, 10),
        )
      for (const toe of [-1, 0, 1]) {
        parts.push(oval(foot, [s * 0.098 + toe * 0.035, 0.034, chick ? 0.139 : 0.057], [0.04, 0.034, 0.102], [0, toe * 0.35, 0], 10))
      }
    }
    this.bird.add(solid(merge(parts), bag))

    // Buff cheeks, a dark cap, swept crown feathers and a hooked two-piece bill.
    const hr = chick ? 0.225 : 0.207
    this.head.position.set(0, chick ? 0.48 : 0.555, chick ? 0.117 : 0.226)
    const face = new Group()
    face.scale.setScalar(hr)
    this.head.add(face)
    const plumage = [
      oval(coat, [0, 0, 0], [1, 0.94, 0.98], undefined, 24),
      oval(bib, [0, -0.285, 0.39], [0.94, 0.65, 0.68], undefined, 22),
      oval(dark, [0, 0.35, -0.105], [0.91, 0.64, 0.86]),
      oval(ink, [0, -0.323, 1.082], [0.252, 0.134, 0.335]),
      sculpt(chick ? '#795554' : '#453441', 18, (p) => {
        p.set(p.x * 0.32 * (1 - 0.32 * p.z), -0.18 + p.y * 0.179 - 0.14 * p.z ** 2, 1.15 + p.z * (chick ? 0.39 : 0.546))
      }),
    ]
    for (const s of sides) {
      plumage.push(
        oval(dark, [s * 0.105, 0.898, -0.15], [0.153, 0.135, chick ? 0.39 : 0.31], [s === 1 ? 0.61 : 0.34, s * 0.32, 0]),
        oval(chick ? '#F3A4A4' : '#CC8659', [s * 0.708, -0.258, 0.839], [0.154, 0.074, 0.035], [0, s * 0.7, 0]),
      )
    }
    face.add(solid(merge(plumage), bag))
    this.lids = polarEyes(face, bag, 0.453, 0.028, 0.883, chick ? 0.204 : 0.172, 0.47)
    for (const s of sides) {
      const w = new Group()
      w.position.set(s * r * 0.82, by + r * 0.2, 0.092)
      const feathers = [oval(chick ? '#AEA7B1' : '#704539', [s * 0.21, 0, 0], [0.286, 0.085, 0.178])]
      for (let i = 0; i < 3; i++) {
        const z = (i - 1) * 0.095
        const reach = 0.48 + i * 0.043
        feathers.push(oval(dark, [s * reach, 0, z], [0.26, 0.053, 0.076]))
        if (!chick) feathers.push(oval('#FFF0D5', [s * (reach - 0.061), 0.026, z], [0.087, 0.044, 0.071]))
      }
      w.add(solid(merge(feathers), bag))
      this.wings.push(w)
      this.bird.add(w)
    }
    this.bird.add(this.head)
    this.root.add(this.bird)
  }

  flap() {
    if (this.flapT < 0) this.flapT = 0
  }

  update(dt: number, t: number) {
    let up = 0
    if (this.flapT >= 0) {
      this.flapT += dt
      if (this.flapT > 1.3) this.flapT = -1
      else up = bell(clamp(this.flapT / 1.3))
    }
    this.lids.update(dt, this.tucked > 0.65)
    const out = 1 - this.tucked
    this.bird.position.y = up * (this.chick ? 0.35 : 1.2)
    this.bird.scale.y = 1 + 0.03 * Math.sin(t * 2.4 + this.phase)
    this.head.scale.setScalar(Math.max(0.001, out))
    this.head.rotation.y = out * 0.5 * Math.sin(t * 0.9 + this.phase)
    this.head.rotation.x = -up * 0.4
    this.wings.forEach((w, i) => {
      const s = sides[i]
      // Sweep the primaries back along the flank, then fan them out as the bird lifts off.
      const spread = Math.min(1, up * 3)
      const fold = 1 - spread
      w.rotation.set(1.24 * fold, s * fold * 1.44, s * (spread * 0.9 * Math.sin(this.flapT * 24) - fold * 0.19), 'YZX')
      w.scale.set((this.chick ? 0.45 * Math.max(0.3, out) : 0.71) + spread * 0.31, 1, 1)
    })
  }
}

// ---------------------------------------------------------------- the humpback

/** A humpback whale, far off under the sea (about `size` × 9 m long, swimming toward +z): long white flippers, a
 *  pale grooved chin, a slow tail. `sing()` rolls it a little and waves a flipper. */
export class Humpback {
  readonly root = new Group()
  private body: Group
  private fluke = new Group()
  private flippers: Group[] = []
  private singT = -1
  private eyes: InkLids

  constructor(bag: Bag, size = 1) {
    const blue = '#426BA1'
    const pale = '#E3F5FF'
    const sea = new Group()
    sea.scale.setScalar(1.25 * size)
    this.root.add(sea)
    // Wide, blunt rostrum narrows into a raised tail stock.
    const back = sculpt(blue, 36, (p) => {
      const girth = 1.04 + 0.83 * p.z
      p.set(p.x * girth, p.y * girth * 0.86 + 0.36 * Math.min(0, p.z) ** 2, 3.95 * p.z - 0.65)
    })
    const chin = oval(pale, [0, -0.386, 1.33], [1.132, 0.83, 1.94], undefined, 32)
    const details = []
    // Pleats wrap under the chin, disappearing into the blue of the upper jaw.
    for (let i = -3; i <= 3; i++) {
      const points: [number, number, number][] = []
      for (let j = 0; j <= 8; j++) {
        const angle = 0.09 + j * 0.19
        const x = i * (0.125 + 0.06 * Math.sin(angle))
        const ring = Math.sqrt(1 - (x / 1.132) ** 2)
        points.push([x, -0.386 - 0.83 * ring * Math.sin(angle), 1.33 + 1.94 * ring * Math.cos(angle)])
      }
      details.push(stroke(points, 0.018, '#93B9D8'))
    }
    for (const s of sides) {
      details.push(
        stroke(
          [
            [0, -0.286, 3.26],
            [s * 0.35, -0.276, 3.165],
            [s * 0.55, -0.25, 3.059],
            [s * 0.72, -0.22, 2.921],
            [s * 0.91, -0.18, 2.68],
            [s * 1.07, -0.125, 2.368],
          ],
          0.035,
        ),
      )
      for (const [x, y, z] of [
        [0.22, 0.43, 3.1],
        [0.46, 0.47, 2.952],
        [0.64, 0.53, 2.744],
        [0.29, 0.65, 2.879],
      ]) {
        details.push(oval('#6593BF', [s * x, y, z], [0.078, 0.073, 0.091], undefined, 10))
      }
    }
    this.body = solidMix(
      [back, chin, oval(blue, [0, 0.8, -1.08], [0.125, 0.325, 0.46], [0.55, 0, 0]), oval(blue, [0, 0.32, -4.31], [0.19, 0.15, 0.54])],
      details,
      bag,
    )
    this.eyes = polarEyes(this.body, bag, 0.987, 0.072, 2.59, 0.183, 1.03)
    this.fluke.position.set(0, 0.34, -4.58)
    this.fluke.add(
      solid(
        merge(
          sides.map((s) =>
            sculpt(blue, 18, (p) => {
              const span = (1 + s * p.x) * 0.84
              p.set(s * (span - 0.095), 0.126 * p.y + span ** 2 * 0.075, p.z * 0.45 - span ** 2 * 0.31 + 0.09)
            }),
          ),
        ),
        bag,
      ),
    )
    for (const s of [1, -1]) {
      const f = new Group()
      f.position.set(s * 1.08, -0.26, 1.12)
      const paddle = sculpt(pale, 20, (p) => {
        const reach = 1 + s * p.x
        p.set(s * (reach * 1.28 - 0.18), p.y * 0.135 - 0.1 * reach, p.z * 0.39 - 0.42 * reach ** 2)
      })
      f.add(solid(merge([paddle, oval('#83B4D3', [s * 0.49, 0.02, -0.18], [0.65, 0.117, 0.27], [0, s * 0.39, 0])]), bag))
      this.flippers.push(f)
      sea.add(f)
    }
    sea.add(this.body, this.fluke)
  }

  sing() {
    if (this.singT < 0) this.singT = 0
  }

  update(dt: number, t: number) {
    let k = 0
    if (this.singT >= 0) {
      this.singT += dt
      if (this.singT > 2.2) this.singT = -1
      else k = bell(clamp(this.singT / 2.2))
    }
    this.eyes.update(dt * 0.73, k > 0.88)
    this.fluke.rotation.x = 0.35 * Math.sin(t * 1.3)
    this.root.rotation.z = k * 0.6 + 0.05 * Math.sin(t * 0.7)
    this.root.rotation.x = 0.06 * Math.sin(t * 1.3 + 1)
    this.flippers.forEach(
      (f, i) => (f.rotation.z = (i ? -1 : 1) * (-0.35 + 0.2 * Math.sin(t * 0.9 + i) + (i ? 0 : k * 1.1 * Math.sin(t * 6)))),
    )
  }
}

// ---------------------------------------------------------------- the things that might be Pebble

/** A woolly grey hat with a pom-pom (it sits on a snow mound, then on Papa's head). 1 m across: scale it. */
export function hatGeo() {
  return merge([
    P.sphere(0.5, FLUFF, { at: [0, 0.05, 0], scale: [1, 0.85, 1] }, 16),
    P.torus(0.48, 0.11, '#D8D5D2', { at: [0, 0.02, 0], rot: [Math.PI / 2, 0, 0] }),
    P.sphere(0.17, '#E9E7E5', { at: [0, 0.52, 0] }, 10),
  ])
}

const FISH = 34
const mtx = new Matrix4()
const quat = new Quaternion()
const scl = new Vector3()
const at = new Vector3()
const fwd = new Vector3(0, 0, 1)

/** Something small, grey and round on Papa's way. Is it Pebble? He slides up to it (`reveal`) and it turns out to be:
 *    snowy  a heap of snow with a grey tuft: an Adélie penguin who shakes the snow off
 *    seal   a smooth grey rock: a Weddell seal, fast asleep, who lifts her head and sings
 *    skua   a fluffy grey lump: a skua chick, who pops its head out and peeps
 *    hat    grey fluff on a snow mound: the scientist's woolly hat (it flips onto his head: the world does that)
 *    buoy   a round grey ball on a rope under the sea: the station's buoy, which swings and rings
 *    fish   a grey ball in the water: a hundred little silverfish, who dart apart
 *  Poked before that it only wobbles; after, `act()` does its trick again. */
export class Lookalike {
  readonly root = new Group()
  found = false
  /** Seconds since he found it (-1: not yet). */
  foundT = -1
  private wobT = -1
  private actT = -1
  readonly height: number
  private pen?: Penguin
  private cap?: Group
  private seal?: IceSeal
  private chick?: Skua
  /** The hat on its mound (hidden once it's on his head). */
  hat?: Group
  private swing?: Group
  private fish?: InstancedMesh
  private fishAt: Vector3[] = []
  private inner = new Group()

  constructor(bag: Bag, readonly kind: LookKind) {
    this.root.add(this.inner)
    this.height = 0.9
    if (kind === 'snowy') {
      this.pen = new Penguin(bag, 'adelie', 0.8)
      this.pen.root.visible = false
      // The heap of snow over him, a grey tuft at the top (his head, really).
      this.cap = solid(
        merge([
          P.sphere(0.5, '#FFFFFF', { at: [0, 0.36, 0], scale: [1.05, 0.95, 1.05] }, 14),
          P.sphere(0.3, '#FFFFFF', { at: [0.3, 0.16, 0.2] }, 10),
          P.sphere(0.28, '#FFFFFF', { at: [-0.32, 0.14, -0.1] }, 10),
          P.sphere(0.2, FLUFF, { at: [0, 0.78, 0.02], scale: [1, 0.8, 1] }, 10),
        ]),
        bag,
      )
      this.inner.add(this.pen.root, this.cap)
    } else if (kind === 'seal') {
      this.seal = new IceSeal(bag, 'weddell', 1)
      this.seal.asleep = true
      this.inner.add(this.seal.root)
    } else if (kind === 'skua') {
      this.chick = new Skua(bag, true)
      this.chick.tucked = 1
      this.inner.add(this.chick.root)
    } else if (kind === 'hat') {
      this.inner.add(solid(P.sphere(0.6, '#FFFFFF', { at: [0, 0.1, 0], scale: [1.2, 0.6, 1.2] }, 14), bag))
      this.hat = solid(hatGeo(), bag)
      this.hat.scale.setScalar(0.7)
      this.hat.position.y = 0.5
      this.inner.add(this.hat)
    } else if (kind === 'buoy') {
      // Hanging from the top of the sea on its rope (the root is the ball; the rope goes up from it).
      this.swing = new Group()
      this.swing.position.y = 2.4
      this.swing.add(
        solid(
          merge([
            P.cyl(0.03, 0.03, 2.4, '#8A8FA6', { at: [0, -1.0, 0] }, 6),
            P.sphere(0.5, GREY, { at: [0, -2.4, 0] }, 16),
            P.torus(0.5, 0.06, PAL.gold, { at: [0, -2.4, 0], rot: [Math.PI / 2, 0, 0] }),
            P.cyl(0.12, 0.12, 0.2, '#F0564E', { at: [0, -1.85, 0] }, 10),
          ]),
          bag,
        ),
      )
      this.inner.add(this.swing)
    } else {
      const geo = bag.add(new SphereGeometry(0.09, 6, 4).scale(0.6, 1, 2.2))
      this.fish = bag.add(new InstancedMesh(geo, toon('#B4BCCB'), FISH))
      this.fish.frustumCulled = false
      for (let i = 0; i < FISH; i++) {
        // Evenly over a ball (a sunflower spiral), so it reads as one round grey thing.
        const y = 1 - (2 * (i + 0.5)) / FISH
        const r = Math.sqrt(1 - y * y)
        const a = i * 2.4
        this.fishAt.push(new Vector3(Math.cos(a) * r, y, Math.sin(a) * r))
      }
      this.inner.add(this.fish)
    }
  }

  /** Poked before he has looked: a wobble. */
  wobble() {
    this.wobT = 0
  }

  /** It isn't Pebble! `quiet`: already looked at (a link that starts further on). */
  reveal(quiet = false) {
    if (this.found) return
    this.found = true
    this.foundT = quiet ? 9 : 0
    if (this.seal) this.seal.asleep = false
    if (this.pen) this.pen.root.visible = true
    if (this.hat) this.hat.visible = false
    if (!quiet) this.act()
  }

  /** Its trick (when found, and whenever she pokes it after). */
  act() {
    this.actT = 0
    this.pen?.hop()
    this.seal?.act()
    this.chick?.flap()
  }

  update(dt: number, t: number) {
    if (this.foundT >= 0) this.foundT += dt
    if (this.actT >= 0 && (this.actT += dt) > 2.4) this.actT = -1
    let wob = 0
    if (this.wobT >= 0) {
      this.wobT += dt
      if (this.wobT > 0.6) this.wobT = -1
      else wob = Math.sin(this.wobT * 26) * (1 - this.wobT / 0.6)
    }
    const out = this.found ? clamp(this.foundT / 0.35) : 0
    this.inner.rotation.z = wob * 0.14
    // Not found yet: it breathes a little (is it alive?).
    this.inner.scale.y = this.found || this.kind === 'buoy' || this.kind === 'fish' ? 1 : 1 + 0.03 * Math.sin(t * 2.2)
    if (this.cap) {
      this.cap.scale.setScalar(Math.max(0.001, 1 - out))
      this.cap.visible = out < 1
    }
    this.pen?.update(dt, t)
    this.seal?.update(dt, t)
    if (this.chick) {
      this.chick.tucked = 1 - out
      this.chick.update(dt, t)
    }
    if (this.swing) {
      const k = this.actT >= 0 ? Math.exp(-this.actT * 1.4) : 0
      this.swing.rotation.z = 0.05 * Math.sin(t * 0.9) + wob * 0.1 + k * 0.7 * Math.sin(this.actT * 5)
      this.swing.rotation.x = k * 0.3 * Math.sin(this.actT * 4 + 1)
    }
    if (this.fish) {
      // A tight ball, turning; found (or poked again): they dart apart, then drift back into a loose school.
      const burst = this.actT >= 0 ? bell(clamp(this.actT / 2.4)) : 0
      const r = (this.found ? 1.3 : 0.55) + burst * 2.6
      this.fishAt.forEach((p, i) => {
        const a = t * (this.found ? 0.7 : 1.6) + i * 0.02
        const c = Math.cos(a)
        const s = Math.sin(a)
        at.set((p.x * c - p.z * s) * r, p.y * r * 0.8 + 0.05 * Math.sin(t * 5 + i), (p.x * s + p.z * c) * r)
        // Nose along the way it's circling.
        quat.setFromUnitVectors(fwd, scl.set(-(p.x * s + p.z * c), 0, p.x * c - p.z * s).normalize())
        mtx.compose(at, quat, scl.set(1, 1, 1))
        this.fish!.setMatrixAt(i, mtx)
      })
      this.fish.instanceMatrix.needsUpdate = true
    }
  }
}

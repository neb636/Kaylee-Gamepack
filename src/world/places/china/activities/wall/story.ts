// The Great Wall's story, "Light the Towers" (docs/films.md; the rice farm's story.ts is the model):
//
//   the way in (film `intro`, wall/story): golden hour over the ridges, every tower with its festival lantern. Hou Hou
//     says hello; Feng Feng the wind giggles and blows the lanterns out in a wave along the wall. Ye Ye steps out of his
//     tower with the last flame and tells why the wall was built (a memory, in the storybook look: builders, the wall
//     going on over the mountains, a tortoise who'd need a year to walk it, a lookout lighting a signal fire, the fires
//     racing tower to tower faster than a messenger pony). Back to now: he hands Hou Hou his lantern. "Will you help me
//     run?" Then the run.
//   the run (world.ts): each tower lights as Hou Hou runs up to it and he counts it; the dragon kite on tower four.
//   the summit (film `summit`, wall/summit): the top tower lit, the camera cranes back and the whole wall lights up in
//     a wave, out along the far ridges too, like the message in Ye Ye's story. Feng Feng says sorry; "Help us make them
//     fly?"
//   the payoff she does (wall/sky): each tap, Feng Feng blows a bunch of her lanterns up into the night as sky
//     lanterns; fireworks now and then; the full moon.
//   the party (film `party`, wall/party): Bao Bao and Dou Dou come up with mooncakes, Ye Ye arrives last, puffing.
//
// The world (world.ts) owns the wall, the run and the characters; this file owns the films' beats, the memory's cast
// (builders, a tortoise, lookouts, a pony) and the mooncakes. Every film's finish() puts the world where the film
// leaves it, from any beat.
import { Group, Vector3, type Object3D } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import type { Film, FilmPoint, V3 } from '../../../../engine3d/film'
import { merge, P, solid } from '../../../../engine3d/geo'
import { FilmActor } from '../../../../engine3d/characters/actor'
import { L } from '../../lines'
import { TOWER_N, type Course } from './course'

/** How far the beacon's bowl sits above the roof deck (towers.ts). */
const DECK_BEACON = 2.02
/** The sky lanterns' staging on the summit roof (deck coordinates: c along, a across, up). */
const SKY_A = { houC: -3.9, houA: 1.0, fengC: -6.2, fengA: 0.6, fengUp: 2.6, eyeC: 0.9, eyeA: 1.9, eyeUp: 1.9, lookA: 14, lookUp: -2 }
/** On a tall screen: from right behind him (in front of the pavilion's eaves, beside the brazier), straight out, so he,
 *  Feng Feng and the lanterns all fit across. */
const SKY_TALL = { eyeC: -0.9, eyeA: 1.35, eyeUp: 1.7, lookA: 0, lookUp: -2, fromA: 1.2 }
import type { WallFx } from './fx'
import type { Land } from './land'

const S = L.wall
const TO_DEG = 180 / Math.PI

/** What the story needs from Hou Hou, Ye Ye and Feng Feng (houhou.ts, yeye.ts, gust.ts). */
export interface StoryHou {
  actor: FilmActor
  /** The lantern he carries (hidden until Ye Ye gives it to him). */
  lantern: Object3D
}
export interface StoryYeYe {
  actor: FilmActor
  setLantern(k: number): void
  holdOut(k: number): void
}
export interface StoryFeng {
  root: Object3D
  puff(k: number): void
  giggle(): void
  sorry(k: number): void
}

export interface StoryHost {
  scene: Object3D
  bag: Bag
  course: Course
  land: Land
  fx: WallFx
  hou: StoryHou
  yeye: StoryYeYe
  feng: StoryFeng
  bao: FilmActor
  dou: FilmActor
  /** How far into the evening (0 golden hour .. 1 blue hour, the moon up): the films set it. */
  setDusk(k: number): void
  /** Towers lit as the film wants them (the run's own state comes back in each finish). */
  setTowers(k: (i: number) => number): void
  /** The run's lanterns hidden (the memory, the films far from the run). */
  showRun(on: boolean): void
  /** Starts a music cue (returns its stop), and the memory's bed. */
  music(id: 'intro' | 'memory' | 'summit' | 'party'): () => void
}

/** Little sound hooks the films use (sfx.ts plays them). */
export interface StorySfx {
  whoosh(): void
  fire(): void
  gallop(): void
  pop(): void
  cheer(): void
  page(): void
}

/** A chibi with a prop on its head (a lookout's red helmet). */
function helmet(bag: Bag, a: FilmActor) {
  const h = a.height
  const g = solid(merge([P.cone(0.24 * h, 0.2 * h, '#E8483F', {}, 12), P.cyl(0.25 * h, 0.25 * h, 0.03 * h, '#F6C445', { at: [0, -0.09 * h, 0] }, 14), P.sphere(0.035 * h, '#F6C445', { at: [0, 0.1 * h, 0] }, 8)]), bag, 1.2)
  g.position.set(0, a.rig.face.headY + 0.2 * h, 0)
  a.rig.head.add(g)
}

export class WallStory {
  /** The memory's cast. */
  private builders: FilmActor[]
  private tortoise: FilmActor
  private lookouts: FilmActor[]
  private pony: FilmActor
  private bricks: Group
  private bundle: Group
  /** Dou Dou's plate of mooncakes. */
  readonly plate: Group
  private stopMusic: (() => void) | null = null
  /** Stops a film's music (the world calls this when it goes, even mid-film). */
  dispose() {
    this.stopMusic?.()
    this.stopMusic = null
  }
  private sfx: StorySfx

  constructor(
    private h: StoryHost,
    sfx: StorySfx,
  ) {
    this.sfx = sfx
    const bag = h.bag
    this.builders = [
      new FilmActor({ species: 'monkey', height: 0.9, fur: '#E3A44A', light: '#9FD3F0', dark: '#8A5A2B' }, bag),
      new FilmActor({ species: 'panda', height: 0.95, fur: '#FFFFFF', light: '#FFFFFF', dark: '#3A3640' }, bag),
    ]
    this.tortoise = new FilmActor({ species: 'tortoise', height: 0.55, fur: '#9CC97A', light: '#D9E8B0', dark: '#8A6A44', ear: '#B58E5C' }, bag)
    this.lookouts = [0, 1, 2].map(() => {
      const a = new FilmActor({ species: 'panda', height: 0.85, fur: '#FFFFFF', light: '#FFFFFF', dark: '#3A3640' }, bag)
      helmet(bag, a)
      return a
    })
    this.pony = new FilmActor({ species: 'pony', height: 1.15, fur: '#B98552', light: '#F1DCC0', dark: '#6E4A30', mane: ['#5A3B26', '#7A5033'] }, bag)
    this.bricks = solid(merge([0, 1, 2].flatMap((k) => [0, 1, 2 - k].slice(0, 3 - k).map((i) => P.rbox(0.42, 0.18, 0.6, 0.03, k % 2 ? '#C98E6A' : '#BC7F5C', { at: [(i - (2 - k) / 2) * 0.44, 0.09 + k * 0.19, 0] })))), bag, 1.2)
    // The tortoise's bundle on a stick, for the long walk.
    this.bundle = solid(merge([P.cyl(0.012, 0.012, 0.5, '#8A6A44', { at: [0, 0.25, 0] }, 5), P.sphere(0.08, '#FF8FB8', { at: [0, 0.52, 0] }, 10)]), bag, 1)
    this.tortoise.root.add(this.bundle)
    // (Held at its side, leaning back over its shoulder.)
    this.bundle.position.set(0.17, 0.18, 0.02)
    this.bundle.rotation.set(-0.75, 0, -0.15)
    // Mooncakes: golden round cakes with a pattern on top, on a red plate.
    this.plate = solid(
      merge([
        P.cyl(0.3, 0.26, 0.04, '#E8483F', {}, 20),
        ...[0, 1, 2, 3, 4].map((i) => P.cyl(0.085, 0.085, 0.07, '#E0A24A', { at: [Math.cos(i * 1.257) * (i === 4 ? 0 : 0.16), 0.055 + (i === 4 ? 0.07 : 0), Math.sin(i * 1.257) * (i === 4 ? 0 : 0.16)] }, 12)),
        ...[0, 1, 2, 3, 4].map((i) => P.sphere(0.03, '#C17E2E', { at: [Math.cos(i * 1.257) * (i === 4 ? 0 : 0.16), 0.095 + (i === 4 ? 0.07 : 0), Math.sin(i * 1.257) * (i === 4 ? 0 : 0.16)], scale: [1, 0.4, 1] }, 8)),
      ]),
      bag,
      1.2,
    )
    for (const a of [...this.builders, this.tortoise, ...this.lookouts, this.pony]) h.scene.add(a.root)
    h.scene.add(this.bricks)
    this.bricks.visible = false
    h.dou.root.add(this.plate)
    this.plate.position.set(0, h.dou.height * 0.48, 0.28)
    this.plate.visible = false
  }

  update(dt: number, t: number) {
    for (const a of [...this.builders, this.tortoise, ...this.lookouts, this.pony]) if (a.root.visible) a.update(dt, t)
  }

  // ---------------------------------------------------------------- places on the wall

  /** A point on the wall: `s` along it, `lat` across (+ right), `up` above the walkway. */
  private spot(s: number, lat = 0, up = 0, out = new Vector3()) {
    const p: [number, number, number] = [0, 0, 0]
    this.h.course.pos(s, lat, up, p)
    return out.set(p[0], p[1], p[2])
  }
  private v3(s: number, lat = 0, up = 0): V3 {
    const p: [number, number, number] = [0, 0, 0]
    this.h.course.pos(s, lat, up, p)
    return p
  }
  /** Degrees to face along the wall (forward: toward the summit) or back. */
  private facing(s: number, back = false) {
    return (this.h.course.at(s).h + (back ? 0 : Math.PI)) * TO_DEG
  }
  /** A shot point that follows someone's face. */
  private headOf(a: FilmActor, up = 0): FilmPoint {
    const out = new Vector3()
    return () => a.head(out).add(new Vector3(0, up, 0))
  }
  private put(a: FilmActor, s: number, lat: number, face: number) {
    const p = this.spot(s, lat)
    a.place(p.x, p.y, p.z, face)
  }
  /** Turns `a` to face `b`, cheated toward the camera at `cam` (chibi heads in profile read as the backs of heads). */
  private toward(a: FilmActor, b: FilmActor, cam: Vector3, k = 0.4) {
    const t = b.pos.clone().lerp(cam, k)
    a.turnTo(t.x, t.z)
  }
  private memoryOn(on: boolean) {
    for (const a of [...this.builders, this.tortoise, ...this.lookouts, this.pony]) if (!on) a.hide()
    this.bricks.visible = on
    const { hou, yeye, feng } = this.h
    hou.actor.root.visible = !on
    yeye.actor.root.visible = !on
    feng.root.visible = false
    this.h.showRun(!on)
    if (!on) this.h.fx.clearBeacons()
  }

  // ---------------------------------------------------------------- the way in

  intro(): Film {
    const h = this.h
    const c = h.course
    const { hou, yeye, feng } = h
    const sO = c.towers[0].sOut
    const HOU = sO + 4
    const YE_FROM = sO - 2.5
    /** Ye Ye ends up beside Hou Hou, across the wall (left of him), the camera in front of them both. */
    const YE = HOU - 0.3
    const YE_LAT = -1.5
    const fwd = this.facing(HOU)
    const back = this.facing(HOU, true)
    const houHead = this.headOf(hou.actor)
    const yeHead = this.headOf(yeye.actor)
    const sTower = (i: number) => (c.towers[i].sIn + c.towers[i].sOut) / 2
    const B = sO + 22
    return {
      id: 'intro',
      beats: [
        {
          // The ridges at golden hour, every tower with its festival lantern; the camera sweeps in toward the wall.
          id: 'ridges',
          shot: { eye: this.v3(sO + 260, 70, 46), look: this.v3(sO + 120, 0, 4), fov: 40, to: { eye: this.v3(sO + 40, 26, 12), look: this.v3(sO + 6, 0, 1.2) }, move: 4.8, ease: 'inOut', sway: 0.01 },
          dur: 4.8,
          start: () => {
            this.stopMusic = h.music('intro')
            h.setDusk(0)
            h.setTowers(() => 1)
            this.memoryOn(false)
            hou.lantern.visible = false
            this.put(hou.actor, HOU, 0, back + 25)
            yeye.actor.hide()
            feng.root.visible = false
          },
        },
        {
          id: 'hello',
          // (From the side, so the parapet and the valley are behind him.)
          shot: { eye: this.v3(HOU + 3.4, 2.1, 1.3), look: houHead, fov: 36, to: { eye: this.v3(HOU + 3.0, 1.9, 1.25) }, sway: 0.02 },
          start: () => {
            this.put(hou.actor, HOU, 0, fwd)
            const cam = this.spot(HOU + 3.4, 2.1)
            hou.actor.turnTo(cam.x, cam.z)
          },
          cues: [[0.3, () => hou.actor.wave()]],
          say: S.hello,
          sayAt: 0.6,
          dur: 3.4,
        },
        {
          // Over his shoulder: the lanterns on the towers, all the way along.
          id: 'towers',
          // (A tall screen's own shot: backed off along that long look, the camera ended up ~150 m back, peering
          // through Ye Ye's tower's dark hall.)
          shot: {
            eye: this.v3(HOU - 2.2, 0.9, 1.9),
            look: this.v3(sTower(1), 0, 6),
            fov: 38,
            to: { eye: this.v3(HOU - 1.6, 0.8, 1.7) },
            sway: 0.015,
            tall: { eye: this.v3(HOU - 4.6, 0.4, 2.2), look: this.v3(HOU + 30, 0, -1.5), fov: 58, to: { eye: this.v3(HOU - 4.0, 0.35, 2.0) } },
          },
          start: () => {
            this.put(hou.actor, HOU, 0, fwd)
            hou.actor.headTurn = 0
          },
          cues: [[0.4, () => hou.actor.hop()]],
          say: S.towers,
          sayAt: 0.4,
          dur: 3.2,
        },
        {
          // Pop! A little cloud with rosy cheeks bobs up beside him and giggles. (Close, so she reads as someone.)
          id: 'feng',
          shot: { eye: this.v3(HOU + 6.6, 0.5, 1.4), look: this.v3(HOU, 0.6, 1.15), fov: 42, to: { eye: this.v3(HOU + 5.9, 0.45, 1.4) }, sway: 0.015 },
          start: () => {
            this.put(hou.actor, HOU, 0, fwd)
            feng.root.visible = true
            feng.giggle()
            this.sfx.pop()
          },
          tick: (k, t) => {
            // (She bobs up from below the parapet, then hovers, filling her cheeks.)
            const up = Math.min(1, k * 3)
            const p = this.spot(HOU + 0.9, 1.45, 0.4 + 1.5 * (1 - (1 - up) ** 3) + Math.sin(t * 3) * 0.06)
            feng.root.position.copy(p)
            feng.root.rotation.y = this.facing(HOU) / TO_DEG
            feng.puff(k > 0.6 ? 0.6 : 0)
          },
          cues: [
            [0.5, () => {
              hou.actor.pull('wow')
              // (Toward her, cheated toward the camera so we see his face.)
              const f = feng.root.position.clone().lerp(this.spot(HOU + 6.6, 0.5), 0.45)
              hou.actor.turnTo(f.x, f.z)
            }],
          ],
          dur: 2.4,
        },
        {
          // Feng Feng swoops off along the wall, giggling, and blows: the lanterns go out in a wave along the wall.
          id: 'whoosh',
          // (From out over the valley beside him, looking along the wall at the towers going dark.)
          shot: { eye: this.v3(HOU + 1, -8, 5), look: this.v3(HOU + 40, 0, 3), fov: 46, to: { eye: this.v3(HOU + 5, -7, 6.5), look: this.v3(sTower(1), 0, 4) }, move: 5, sway: 0.02 },
          start: () => {
            feng.root.visible = true
            feng.giggle()
            this.sfx.whoosh()
          },
          tick: (k) => {
            const from = this.spot(HOU + 0.9, 1.45, 1.9)
            const to = this.spot(HOU + 34, 0, 7)
            feng.root.position.lerpVectors(from, to, Math.min(1, k * 1.2))
            feng.root.rotation.y = this.facing(HOU) / TO_DEG
            feng.puff(k > 0.15 && k < 0.85 ? 1 : 0)
            // The wave: each tower's lantern out in turn, from his tower outward.
            const wave = (k - 0.2) / 0.7
            h.setTowers((i) => (i / (TOWER_N + 1) < wave ? 0 : 1))
          },
          say: S.whoosh,
          sayAt: 0.3,
          dur: 4.4,
        },
        {
          id: 'uhoh',
          shot: { eye: this.v3(HOU + 3.4, -0.6, 1.1), look: houHead, fov: 36, sway: 0.02 },
          start: () => {
            feng.root.visible = false
            h.setTowers(() => 0)
            this.put(hou.actor, HOU, 0, fwd)
            hou.actor.pull('sad', true)
          },
          say: S.uhoh,
          sayAt: 0.3,
          dur: 3,
        },
        {
          // Ye Ye steps out of his tower behind Hou Hou, his lantern still lit.
          id: 'last-flame',
          shot: { eye: this.v3(HOU + 4.6, 0.2, 1.45), look: this.v3(HOU, -0.6, 0.8), fov: 42, sway: 0.015 },
          start: () => {
            this.put(yeye.actor, YE_FROM, YE_LAT, fwd)
            yeye.setLantern(1)
            const to = this.spot(YE, YE_LAT)
            yeye.actor.walkTo(to.x, to.z, 2.4)
            this.put(hou.actor, HOU, 0.4, fwd)
          },
          cues: [
            [1.6, () => {
              hou.actor.cheer()
              hou.actor.hop()
              this.toward(hou.actor, yeye.actor, this.spot(HOU + 4.6, 0.2))
            }],
            [2.5, () => this.toward(yeye.actor, hou.actor, this.spot(HOU + 4.6, 0.2))],
          ],
          say: S.lastFlame,
          sayAt: 1.8,
          dur: 4.4,
        },
        {
          // The memory: long ago, builders on the wall.
          id: 'safe',
          memory: true,
          turn: true,
          shot: { eye: this.v3(B + 5.5, 1.6, 1.6), look: this.v3(B, 0, 0.7), fov: 38, to: { eye: this.v3(B + 4.6, 1.2, 1.4) }, sway: 0.015 },
          start: () => {
            this.stopMusic?.()
            this.stopMusic = h.music('memory')
            this.sfx.page()
            this.memoryOn(true)
            h.setDusk(0.15)
            this.put(this.builders[0], B, -0.9, this.facing(B) - 40)
            this.put(this.builders[1], B + 0.6, 0.9, this.facing(B) + 30)
            const p = this.spot(B - 0.6, 0.1)
            this.bricks.position.copy(p)
            this.bricks.rotation.y = c.at(B).h
          },
          cues: [
            [0.8, () => this.builders[0].hop()],
            [1.6, () => this.builders[1].nod()],
            [2.6, () => this.builders[0].wave()],
          ],
          say: S.safe,
          sayAt: 0.8,
          dur: 4.6,
        },
        {
          // From the air: the wall going on and on over the mountains.
          id: 'long',
          memory: true,
          shot: { eye: this.v3(sO + 120, -60, 55), look: this.v3(sO + 420, 0, 0), fov: 46, to: { eye: this.v3(sO + 330, -110, 120), look: this.v3(sO + 760, 0, 0) }, move: 5.5, ease: 'inOut' },
          say: S.long,
          sayAt: 0.5,
          dur: 4.3,
        },
        {
          // A tortoise with his bundle, setting off to walk it all.
          id: 'year',
          memory: true,
          shot: { eye: this.v3(B + 44.5, 0.3, 0.55), look: this.v3(B + 41, 0.6, 0.35), fov: 38, sway: 0.01 },
          start: () => {
            this.put(this.tortoise, B + 40, 0.6, this.facing(B + 40))
            const to = this.spot(B + 42.5, 0.6)
            this.tortoise.walkTo(to.x, to.z, 5)
          },
          cues: [[3.4, () => this.tortoise.pull('wow')]],
          say: S.year,
          sayAt: 0.6,
          dur: 4.2,
        },
        {
          // A lookout on tower one's roof, watching the hills.
          id: 'watch',
          memory: true,
          shot: { eye: () => h.land.roofAt(1, new Vector3()).add(new Vector3(0, 1.4, 0)).add(this.sideOf(1, 4.2)), look: () => h.land.roofAt(1, new Vector3()).add(new Vector3(0, 0.6, 0)), fov: 40, sway: 0.015 },
          start: () => {
            const p = h.land.roofAt(1, new Vector3())
            this.lookouts[0].place(p.x, p.y, p.z, this.facing(c.towers[1].sOut) - 60)
          },
          cues: [[1.6, () => this.lookouts[0].nod()]],
          say: S.watch,
          sayAt: 0.4,
          dur: 3,
        },
        {
          // He spots trouble far off and lights the signal fire: whoosh!
          id: 'fire',
          memory: true,
          shot: {
            // (On the roof deck, inside its parapet.)
            eye: () => h.land.roofAt(1, new Vector3()).add(new Vector3(0, 1.5, 0)).add(this.sideOf(1, 4)),
            look: () => h.land.roofAt(1, new Vector3()).add(new Vector3(0, 0.7, 0)).lerp(h.land.beaconAt(1, new Vector3()), 0.4),
            fov: 50,
            sway: 0.02,
          },
          cues: [
            [0.3, () => this.lookouts[0].pull('wow')],
            [1.3, () => {
              this.signal(1)
              this.lookouts[0].hop()
            }],
          ],
          say: S.fire,
          sayAt: 0.4,
          dur: 3.4,
        },
        {
          // Wide: the next tower sees it and lights its fire too, and the next.
          id: 'chain',
          memory: true,
          shot: { eye: this.v3(c.towers[1].sOut + 20, 30, 20), look: this.v3(sTower(3), 0, 4), fov: 42, to: { eye: this.v3(c.towers[1].sOut + 40, 34, 24) }, move: 4.8 },
          start: () => {
            const p = h.land.roofAt(2, new Vector3())
            this.lookouts[1].place(p.x, p.y, p.z, this.facing(c.towers[2].sOut) - 60)
            const q = h.land.roofAt(3, new Vector3())
            this.lookouts[2].place(q.x, q.y, q.z, this.facing(c.towers[3].sOut) - 60)
          },
          cues: [
            [1.0, () => this.signal(2)],
            [2.2, () => this.signal(3)],
            [3.4, () => h.fx.beacon(h.land.beaconAt(4, new Vector3()))],
          ],
          say: S.chain,
          sayAt: 0.6,
          dur: 4.0,
        },
        {
          // A messenger pony gallops along the wall, but the fires race ahead of him, tower to tower.
          id: 'horse',
          memory: true,
          shot: {
            eye: () => this.spot(this.ponyS - 5.5, 1.2, 1.5),
            look: () => this.spot(this.ponyS + 14, -0.6, 2),
            fov: 46,
            // (A tall screen's own shot, kept on the walkway: backed off along the look, the camera drifted out into
            // the parapet and sank into the wall as the pony went down the steps.)
            tall: { eye: () => this.spot(this.ponyS - 8, 0.8, 2.4), look: () => this.spot(this.ponyS + 9, -0.6, 1.3), fov: 58 },
          },
          start: () => {
            this.ponyS = c.towers[3].sOut + 30
            this.put(this.pony, this.ponyS, -0.6, this.facing(this.ponyS))
            this.pony.waddle = 1
            this.sfx.gallop()
          },
          tick: (k, _t, dt) => {
            if (k < 0.78) {
              this.ponyS += dt * 7.5
              const p = this.spot(this.ponyS, -0.6)
              this.pony.root.position.set(p.x, p.y + Math.abs(Math.sin(k * 40)) * 0.12, p.z)
              this.pony.root.rotation.y = this.facing(this.ponyS) / TO_DEG
            } else if (this.pony.waddle) {
              this.pony.waddle = 0
              this.pony.pull('wow')
            }
          },
          cues: [
            [0.6, () => this.signal(4)],
            [1.5, () => h.fx.beacon(h.land.beaconAt(5, new Vector3()))],
            [2.4, () => h.fx.beacon(h.land.beaconAt(6, new Vector3()))],
          ],
          say: S.horse,
          sayAt: 0.6,
          dur: 4.6,
        },
        {
          // Back to now: Ye Ye holds out his lantern; Hou Hou takes it.
          id: 'ask',
          turn: true,
          shot: { eye: this.v3(HOU + 3.8, 0.1, 1.35), look: this.v3(HOU, -0.6, 0.8), fov: 40, sway: 0.015 },
          start: () => {
            this.stopMusic?.()
            this.stopMusic = h.music('intro')
            this.sfx.page()
            this.memoryOn(false)
            h.setDusk(0)
            h.setTowers(() => 0)
            this.put(yeye.actor, YE, YE_LAT, fwd)
            yeye.setLantern(1)
            this.put(hou.actor, HOU, 0.4, fwd)
            hou.lantern.visible = false
            this.toward(hou.actor, yeye.actor, this.spot(HOU + 3.8, 0.1))
            this.toward(yeye.actor, hou.actor, this.spot(HOU + 3.8, 0.1))
          },
          tick: (k) => yeye.holdOut(Math.min(1, k * 2.5) * (k < 0.75 ? 1 : 0)),
          cues: [
            [0.75 * 4.8, () => {
              yeye.setLantern(0)
              hou.lantern.visible = true
              hou.actor.hop()
              this.sfx.pop()
            }],
          ],
          say: S.ask,
          sayAt: 0.5,
          dur: 4.4,
        },
        {
          id: 'help',
          shot: { eye: this.v3(HOU + 3, 0.6, 1.15), look: houHead, fov: 34, sway: 0.02 },
          start: () => {
            this.put(hou.actor, HOU, 0.4, fwd)
            hou.actor.pull('happy')
          },
          say: S.help,
          sayAt: 0.3,
          dur: 3.2,
        },
        {
          // Ye Ye cheers him off; the camera swings round behind him, ready to run.
          id: 'go',
          shot: { eye: this.v3(HOU + 3.4, -0.8, 1.4), look: yeHead, fov: 38, to: { eye: this.v3(HOU - 4.2, -0.3, 1.8), look: this.v3(HOU + 6, -0.3, 0.5), fov: 52 }, move: 2.6, ease: 'inOut' },
          start: () => this.put(hou.actor, HOU, 0.4, fwd),
          cues: [
            [0.4, () => yeye.actor.cheer()],
            [0.5, () => (yeye.actor.armsUp = 1)],
          ],
          say: S.go,
          sayAt: 0.3,
          dur: 3,
        },
      ],
      finish: () => {
        this.stopMusic?.()
        this.stopMusic = null
        this.memoryOn(false)
        h.setDusk(0)
        h.setTowers((i) => (i === 0 ? 1 : 0))
        hou.lantern.visible = true
        hou.actor.cheer()
        yeye.setLantern(0)
        yeye.holdOut(0)
        yeye.actor.armsUp = 0
        this.put(yeye.actor, sO + 0.5, -1.9, this.facing(sO) - 30)
        feng.root.visible = false
      },
    }
  }

  private ponyS = 0
  /** Tower `i`'s signal fire lights. */
  private signal(i: number) {
    this.sfx.fire()
    this.h.fx.beacon(this.h.land.beaconAt(i, new Vector3()))
  }
  /** A point `d` m to the right of the wall at tower `i`'s roof, out over the valley. */
  private sideOf(i: number, d: number) {
    const hh = this.h.course.at((this.h.course.towers[i].sIn + this.h.course.towers[i].sOut) / 2).h
    return new Vector3(Math.cos(hh) * d, 0, -Math.sin(hh) * d)
  }

  // ---------------------------------------------------------------- the summit

  /** Where he stands at the top, and the shots there. */
  summitS() {
    return this.h.course.towers[TOWER_N].sOut + 3
  }

  summit(): Film {
    const h = this.h
    const c = h.course
    const { hou, feng } = h
    const sT = this.summitS()
    const back = this.facing(sT, true)
    const houHead = this.headOf(hou.actor)
    const sMid = (c.towers[5].sIn + c.towers[5].sOut) / 2
    return {
      id: 'summit',
      beats: [
        {
          // The camera cranes far back from the summit, and the whole wall lights up tower by tower, out along the far
          // ridges too.
          id: 'glow',
          shot: { eye: this.v3(sT + 6, 2.5, 2.4), look: houHead, fov: 40, to: { eye: this.v3(sT + 90, 70, 75), look: this.v3(sMid, 0, 0), fov: 50 }, move: 7, ease: 'inOut' },
          start: () => {
            this.stopMusic?.()
            this.stopMusic = h.music('summit')
            h.setDusk(0.9)
            h.setTowers(() => 1)
            this.put(hou.actor, sT, 0, back)
            hou.lantern.visible = true
            hou.actor.armsUp = 1
          },
          tick: (k) => {
            h.land.lightAll(Math.min(1, Math.max(0, (k - 0.15) / 0.75)))
            h.setDusk(0.9 + k * 0.1)
          },
          cues: [[1.6, () => (hou.actor.armsUp = 0)]],
          say: S.glow,
          sayAt: 3.2,
          dur: 8,
        },
        {
          // Feng Feng floats down beside him, small and sorry. (Both turned to each other, cheated to the camera.)
          id: 'sorry',
          shot: { eye: this.v3(sT - 5, 0.3, 1.5), look: this.v3(sT, -0.3, 1.1), fov: 40, sway: 0.015 },
          start: () => {
            h.land.lightAll(1)
            h.setDusk(1)
            this.summitPair(this.spot(sT - 5, 0.3, 1.5))
            feng.sorry(1)
          },
          say: S.sorry,
          sayAt: 0.6,
          dur: 3.6,
        },
        {
          id: 'friends',
          shot: { eye: this.v3(sT - 4.2, 0.4, 1.3), look: this.v3(sT, -0.1, 1.0), fov: 38, sway: 0.02 },
          start: () => {
            this.summitPair(this.spot(sT - 4.2, 0.4, 1.3))
            feng.sorry(0)
            hou.actor.pull('happy')
          },
          cues: [[2.4, () => (feng.giggle(), hou.actor.hop())]],
          say: S.friends,
          sayAt: 0.4,
          dur: 3.8,
        },
      ],
      finish: () => {
        this.stopMusic?.()
        this.stopMusic = null
        h.land.lightAll(1)
        h.setDusk(1)
        h.setTowers(() => 1)
        this.memoryOn(false)
        hou.lantern.visible = true
        hou.actor.cheer()
        hou.actor.armsUp = 0
        this.summitPair(this.spot(sT - 5, 0.3, 1.5))
        feng.sorry(0)
      },
    }
  }

  /** Hou Hou and Feng Feng side by side past the summit, turned to each other and cheated toward the camera at `cam`. */
  private summitPair(cam: Vector3) {
    const { hou, feng } = this.h
    const sT = this.summitS()
    this.put(hou.actor, sT, 0.6, this.facing(sT, true))
    feng.root.visible = true
    this.spot(sT + 0.3, -1.3, 1.6, feng.root.position)
    const h = this.between(hou.actor.pos, feng.root.position, cam, 0.5)
    hou.actor.turnTo(h.x, h.z)
    const f = this.between(feng.root.position, hou.actor.pos, cam, 0.6)
    feng.root.rotation.y = Math.atan2(f.x - feng.root.position.x, f.z - feng.root.position.z)
  }
  /** A spot on the summit tower's roof deck: `c` m along the wall from its middle (− back toward the way he came),
   *  `a` m to the right, `up` m above the deck. */
  private deck(c: number, a: number, up = 0, out = new Vector3()) {
    const t = this.h.course.towers[TOWER_N]
    this.spot((t.sIn + t.sOut) / 2 + c, a, 0, out)
    out.y = this.h.land.beaconAt(TOWER_N, new Vector3()).y - DECK_BEACON + up
    return out
  }
  /** The sky lanterns: up on the summit tower's roof, the two of them at its back parapet, looking back down the whole
   *  lit wall with the full moon over it. */
  skyStage() {
    const { hou, feng } = this.h
    const far = this.deck(-80, SKY_A.lookA, 0)
    const eye = this.deck(SKY_A.eyeC, SKY_A.eyeA, SKY_A.eyeUp)
    const p = this.deck(SKY_A.houC, SKY_A.houA)
    hou.actor.place(p.x, p.y, p.z)
    // (Both three-quarters to the camera: out to the view, but their faces showing.)
    const hT = this.between(p, far, eye, 0.6)
    hou.actor.turnTo(hT.x, hT.z)
    hou.lantern.visible = true
    feng.root.visible = true
    feng.sorry(0)
    this.deck(SKY_A.fengC, SKY_A.fengA, SKY_A.fengUp, feng.root.position)
    const fT = this.between(feng.root.position, far, eye, 0.65)
    feng.root.rotation.y = Math.atan2(fT.x - feng.root.position.x, fT.z - feng.root.position.z)
  }
  /** A point to face from `p`: `k` of the way from facing `a` round to facing `b`. */
  private between(p: Vector3, a: Vector3, b: Vector3, k: number) {
    const da = a.clone().sub(p).setY(0).normalize()
    const db = b.clone().sub(p).setY(0).normalize()
    return da.lerp(db, k).add(p)
  }
  /** The sky lanterns' shot: from in front of the pavilion, over their shoulders, out over the wall under the moon. */
  skyShot(tall = false): { eye: Vector3; look: Vector3 } {
    const k = tall ? SKY_TALL : SKY_A
    return { eye: this.deck(k.eyeC, k.eyeA, k.eyeUp), look: this.deck(-80, k.lookA, k.lookUp) }
  }
  /** Where her lanterns float up from (just past the parapet, between them). */
  skyFrom(tall = false) {
    // (On the camera's line of sight, out in the open air past the parapet, so they rise up the middle of the view.)
    return this.deck(-9, tall ? SKY_TALL.fromA : 3.2, 0.4)
  }

  // ---------------------------------------------------------------- the party

  party(): Film {
    const h = this.h
    const c = h.course
    const { hou, yeye, feng, bao, dou } = h
    // (Out past the summit tower, so looking back the lit tower and its pavilion stand behind them.)
    const sT = this.summitS() + 6
    const fwd = this.facing(sT)
    const back = this.facing(sT, true)
    const sOut = c.towers[TOWER_N].sOut
    const friends = (): V3 => this.v3(sT + 1.2, 0, 0.8)
    /** Feng Feng's spot all party: up behind them, out of everyone's way. */
    const fengAt = () => {
      feng.root.visible = true
      feng.sorry(0)
      feng.root.position.copy(this.spot(sT - 1.6, 1.9, 2.6))
      feng.root.rotation.y = fwd / TO_DEG
    }
    /** Ye Ye's mark: across from Hou Hou, so a camera on either side sees them both. */
    const YE_S = sT - 0.6
    const YE_LAT = 1.3
    return {
      id: 'party',
      beats: [
        {
          // Bao Bao and Dou Dou come up the wall beyond the summit, waving.
          id: 'saw',
          // (On a phone the wide shot backed off right into the summit tower's wall: its own tall shot stays out on the
          // walkway, a little higher and wider, so the friends and the floor they walk on are clear.)
          shot: {
            eye: this.v3(sT - 2.5, -1.6, 1.5),
            look: this.v3(sT + 3.5, 0.3, 0.8),
            fov: 42,
            sway: 0.015,
            tall: { eye: this.v3(sT - 4, -1.1, 1.9), look: this.v3(sT + 4, 0.1, 0.45), fov: 58 },
          },
          start: () => {
            this.stopMusic?.()
            this.stopMusic = h.music('party')
            h.setDusk(1)
            h.setTowers(() => 1)
            h.land.lightAll(1)
            this.put(hou.actor, sT, -0.4, fwd)
            hou.lantern.visible = true
            yeye.actor.hide()
            fengAt()
            this.put(bao, sT + 9, -0.6, back)
            this.put(dou, sT + 9.6, 0.8, back)
            const a = this.spot(sT + 2.2, -0.7)
            const b = this.spot(sT + 2.6, 0.8)
            bao.walkTo(a.x, a.z, 2.6, back - 15)
            dou.walkTo(b.x, b.z, 2.8, back + 15)
            this.plate.visible = true
          },
          cues: [
            [0.6, () => bao.wave()],
            [2.9, () => hou.actor.hop()],
          ],
          say: S.saw,
          sayAt: 1.2,
          dur: 4.4,
        },
        {
          id: 'mooncakes',
          shot: { eye: this.v3(sT + 0.4, 1.8, 1.3), look: this.headOf(dou, -0.15), fov: 36, sway: 0.02 },
          start: () => {
            this.put(bao, sT + 2.2, -0.7, back - 15)
            this.put(dou, sT + 2.6, 0.8, back + 15)
          },
          cues: [[0.4, () => dou.hop()]],
          say: S.mooncakes,
          sayAt: 0.4,
          dur: 3.4,
        },
        {
          // Ye Ye arrives last, through the summit tower, puffing.
          id: 'phew',
          shot: { eye: this.v3(sT + 3.6, -0.9, 1.5), look: this.v3(YE_S - 1.2, YE_LAT * 0.6, 0.8), fov: 42, sway: 0.015 },
          start: () => {
            this.put(yeye.actor, sOut - 0.5, YE_LAT * 0.6, fwd)
            yeye.setLantern(0)
            const to = this.spot(YE_S, YE_LAT)
            yeye.actor.walkTo(to.x, to.z, 3.2, fwd - 20)
            yeye.actor.lean = 0.3
            fengAt()
          },
          cues: [[2.9, () => (yeye.actor.lean = 0)]],
          say: S.phew,
          sayAt: 1.8,
          dur: 4.6,
        },
        {
          // Everyone together under the moon and the sky lanterns.
          id: 'message',
          shot: { eye: this.v3(sT + 6.5, 1.5, 2.2), look: friends(), fov: 46, to: { eye: this.v3(sT + 7.5, 2.2, 2.8) }, move: 5 },
          start: () => {
            this.put(yeye.actor, YE_S, YE_LAT, fwd - 20)
            yeye.actor.lean = 0
            fengAt()
          },
          cues: [[0.5, () => yeye.actor.nod()]],
          say: S.message,
          sayAt: 0.4,
          dur: 4.6,
        },
        {
          id: 'thanks',
          shot: { eye: this.v3(sT + 3.2, -0.3, 1.2), look: this.headOf(hou.actor), fov: 36, sway: 0.02 },
          start: () => {
            this.put(hou.actor, sT, -0.4, fwd)
            this.put(yeye.actor, YE_S, YE_LAT, fwd - 20)
            hou.actor.pull('happy')
            fengAt()
          },
          cues: [
            [2.2, () => {
              this.sfx.cheer()
              for (const a of [hou.actor, bao, dou, yeye.actor]) a.armsUp = 1
              feng.giggle()
            }],
          ],
          say: S.thanks,
          sayAt: 0.3,
          dur: 4.2,
        },
      ],
      finish: () => {
        this.stopMusic?.()
        this.stopMusic = null
        for (const a of [hou.actor, bao, dou, yeye.actor]) a.armsUp = 0
      },
    }
  }
}

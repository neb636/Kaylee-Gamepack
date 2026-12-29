// The fire show on Hat Sai Kaew at night (samet-story.md in git history: the story's payoff; the
// first plan: samet-trip.md (retired; in git history), step 9), on the island's real beach (island/layout.ts BAY) by the lanterns, after the
// sunset at Ao Prao (sunset.ts).
//
// The story (story.ts): the gecko fire dancers Tuk and Kae lost the four fireflies that light their show, and she
// found them. `round=story` is the way-in film (the poi dark, the fireflies flying in, each one lighting a poi in its
// own color, Kae's lights for her), then the show; after the fireworks `round=thanks` is the dancers' bow and the
// fireflies' heart of light, then the way home. In between the fireflies are in the show: they chase her lights,
// swirl up on a big circle, and each leads its own surprise in at the finish. A poi burns only if its firefly was
// found (with all four: pink and gold for Tuk, blue and green for Kae).
//
// The toy (core verb): twirl the glowing poi. Kaylee stands on the sand behind the rope with a pair of light-up poi;
// her finger draws in the air in front of her and the poi follow it, the second one chasing the first, leaving ribbons
// of pink and gold light that hang in the dark a moment (ribbon.ts). With her finger up they keep swinging gently. The
// two gecko fire dancers (cast.ts) copy her: she spins fast, they spin fast; a big circle from her and they swing a
// ring of fire. The drum keeps time. The verb deepens three times (`round`), moving on by itself:
//   twirl   circles, swirls and scribbles of light, each loop a whoosh; the dancers copy her speed and size.
//   shapes  the dancers draw a shape in fire over the sea (a circle, a star, a heart) and its dots wait in front of her:
//           draw over them (any order, any way round) and when most are lit it sparkles and lifts into the sky like a
//           lantern of light. Stuck a while: the dots count from further away and the finger draws it for her.
//   finish  each pink flag adds something, one per loop she draws: the jet ski man rides by with lights (jetski), her
//           sandcastle glows with candles (sandcastle), the parrotfish and the cuttlefish light up in the waves
//           (snorkel), Dad gets up and dances (hideseek). Then a big ring waits round her: one huge circle and the
//           dancers light a ring of fire round the whole beach, then fireworks (tap the sky for more).
// Fire is for grown-ups: the dancers stay behind the rope, her poi are lights.
//
// Talk (lines.ts L.samet.finale.fire, and L.samet.story.show for the films): after the way-in film only Sparkle's one
// instruction (a link straight to the twirl gets Mom's hello first), then one a round; the gecko dancers cheer her
// loops and shapes (Tuk and Kae, each in their own voice, in the show as in the films); each firefly's surprise gets
// its friend's line; after a while with nothing done Sparkle says what to do (spendHint). The screen's TripGuide speaks them and shows the words for grown-ups; FilmOverlay shows a film's. Every
// number that decides the feel is a knob (?feel=1), with a graph of her spin against theirs.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, CylinderGeometry, Fog, Group, InstancedMesh, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, Object3D, Plane, PointLight, Quaternion, Raycaster, Scene, SphereGeometry, TorusGeometry, Vector2, Vector3, type WebGLRenderer } from 'three'
import { ACTING } from '../acting'
import { clamp, spendHint, type Line } from '../../../../../../sdk'
import { knobs, watch } from '../../../../../kit/knobs'
import type { AnchorInfo } from '../../../../../engine3d/Anchors'
import { CameraRig, type Shot } from '../../../../../engine3d/camera'
import { buildAnimal, type Rig } from '../../../../../engine3d/characters/animal'
import { FaceLife } from '../../../../../engine3d/characters/face'
import { otterRide } from '../../../../../engine3d/characters/otter'
import { Letterbox } from '../../../../../engine3d/cinema'
import { Bag } from '../../../../../engine3d/dispose'
import { FilmPlayer, type FilmState } from '../../../../../engine3d/film'
import { blobShadow, merge, P, solid } from '../../../../../engine3d/geo'
import { Particles } from '../../../../../engine3d/particles'
import { applyBands, makeLights, PAL } from '../../../../../engine3d/toon'
import type { World3D } from '../../../../../engine3d/View3D'
import { Avatar } from '../../../characters/avatar'
import { FAMILY } from '../../../characters/family'
import { Member } from '../../../characters/member'
import { L as LINES } from '../../../lines'
import { fireSfx as sfx, nightBed } from './sounds'
import { JETSKI_MAN } from '../cast'
import { BAY, bay, SEAWARD, type StopId } from '../island/layout'
import { buildProps, type Props } from '../island/props'
import { buildIsland, DAY, glowMaterial, type Island, type Key } from '../island/scenery'
import { FIREFLIES, FIREFLY_IDS, fireflySfx } from '../story/firefly'
import { makeGeckos, type Islander } from '../story/islander'
import { Flames, Glows } from './flame'
import { Ribbon } from './ribbon'
import { LoopTracker, SHAPE_IDS, shapePoints, type Pt, type ShapeId } from './shapes'
import { FireStory, POI_FLY, POI_LOOK } from './story'
import { TO_DEG, damp } from '../../../../../../sdk/math'

const FILE = 'src/world/places/thailand/activities/samet-trip/finale/fireshow.ts'
const S = LINES.samet.finale.fire
/** The section its knobs show in (the feel lab). */
const FIRE_SHOW = ['fireshow']
const POI = knobs('firePoi', 'Twirling the glowing poi', FILE, {
  follow: { value: 14, min: 2, max: 40, step: 0.5, label: 'The poi follow her finger', unit: '/s', note: 'higher = right under her finger, lower = it swings after it', main: true },
  lag: { value: 0.14, min: 0.02, max: 0.5, step: 0.01, label: 'The second poi chases at', unit: 's', note: 'how far behind the first one it follows the same path' },
  life: { value: 1.4, min: 0.3, max: 4, step: 0.05, label: 'Ribbons hang for', unit: 's' },
  width: { value: 0.14, min: 0.04, max: 0.4, step: 0.01, label: 'Ribbon width', unit: 'm' },
  reachW: { value: 2.6, min: 1, max: 5, step: 0.1, label: 'She reaches out to the side', unit: 'm', note: 'how far left and right of her the poi can go', main: true },
  reachH: { value: 2.4, min: 1, max: 4, step: 0.1, label: '…and up', unit: 'm', note: 'above her drawing middle' },
  idle: { value: 4.5, min: 0, max: 12, step: 0.25, label: 'Finger up: they swing round at', unit: 'rad/s' },
  loopR: { value: 0.3, min: 0.1, max: 1.2, step: 0.05, label: 'A loop counts from', unit: 'm', note: 'the smallest circle that counts as a loop (a whoosh, the dancers answer)', main: true },
  hum: { value: 1.2, min: 0, max: 6, step: 0.1, label: 'Their whoosh-roar from', unit: 'm/s', note: 'the poi moving faster than this: the held whoosh (louder and higher the faster)' },
}, { sections: FIRE_SHOW })
const COPY = knobs('fireCopy', 'The dancers copy her', FILE, {
  speed: { value: 1, min: 0.2, max: 2.5, step: 0.05, label: 'They spin at her speed ×' },
  min: { value: 4, min: 1, max: 10, step: 0.25, label: 'Slowest spin', unit: 'rad/s' },
  max: { value: 16, min: 6, max: 30, step: 0.5, label: 'Fastest spin', unit: 'rad/s' },
  bigR: { value: 0.85, min: 0.3, max: 2, step: 0.05, label: 'A ring of fire from', unit: 'm', note: 'a loop of hers this big: they swing one big ring of fire', main: true },
  catchUp: { value: 3, min: 0.5, max: 10, step: 0.25, label: 'They catch up', unit: '/s' },
  bpm: { value: 104, min: 60, max: 160, step: 2, label: 'The drum', unit: 'bpm' },
}, { sections: FIRE_SHOW })
const SHAPE = knobs('fireShape', 'Shapes in the sky', FILE, {
  fill: { value: 0.4, min: 0.15, max: 0.5, step: 0.01, label: 'Her shape on screen', note: 'half its width, × the screen’s narrow side: up in the sky above the family, as big as fits there' },
  gap: { value: 22, min: 0, max: 80, step: 2, label: '…clear of their heads by', unit: 'px' },
  size: { value: 1.1, min: 0.5, max: 2, step: 0.05, label: 'Her shape’s smallest size', unit: 'm', note: 'half the width of the dots she draws over, when the screen has little room' },
  tol: { value: 0.3, min: 0.1, max: 0.8, step: 0.02, label: 'A dot lights within', unit: 'm', note: 'at the smallest size; it grows with the shape', main: true },
  dot: { value: 1.3, min: 0.5, max: 3, step: 0.1, label: 'Dot size ×' },
  need: { value: 0.75, min: 0.3, max: 1, step: 0.05, label: 'Done when lit', note: 'of the dots' },
  stuck: { value: 7, min: 3, max: 20, step: 0.5, label: 'Stuck after', unit: 's', note: 'no new dot this long: the dots count from further away (+30%) and the finger draws it' },
  show: { value: 2.2, min: 0.8, max: 5, step: 0.1, label: 'The dancers draw it in', unit: 's' },
}, { sections: FIRE_SHOW })
const BIG = knobs('fireBig', 'The big finish', FILE, {
  r: { value: 1.7, min: 1, max: 3, step: 0.05, label: 'The big ring', unit: 'm' },
  need: { value: 0.55, min: 0.2, max: 1, step: 0.05, label: 'Her loop counts from', note: '× the big ring', main: true },
  flames: { value: 2.6, min: 0.8, max: 6, step: 0.1, label: 'The ring of fire lights in', unit: 's' },
  pop: { value: 0.75, min: 0.25, max: 3, step: 0.05, label: 'A firework every', unit: 's' },
}, { sections: FIRE_SHOW })
const LOOK = knobs('fireLook', 'The night of the fire show', FILE, {
  dark: { value: 1, min: 0, max: 1, step: 0.05, label: 'How dark the beach is', note: '0 = the island’s usual night, 1 = dark for the fire (the ribbons and the flames glow)' },
  firelight: { value: 1, min: 0, max: 2, step: 0.05, label: 'Firelight on the sand ×' },
  flame: { value: 1, min: 0.5, max: 2, step: 0.05, label: 'Flame size ×' },
  chain: { value: 1, min: 0, max: 1, step: 1, label: 'Chains on the fire poi', note: '1 = on' },
}, { sections: FIRE_SHOW })
const CAM = knobs('fireCam', 'The fire show camera', FILE, {
  pitch: { value: 11, min: 0, max: 40, step: 1, label: 'Looks down', unit: '°' },
  box: { value: 6.2, min: 3, max: 14, step: 0.1, label: 'Shows across', unit: 'm', note: 'half the width of beach across the screen' },
  tallBox: { value: 4.6, min: 2, max: 10, step: 0.1, label: '…on a tall screen', unit: 'm' },
}, { sections: FIRE_SHOW })

/** The rounds she plays, and with the two films either side of them (sections.ts FIRE_ROUNDS): `story` is the way in,
 *  `thanks` the dancers' bow and the fireflies' heart after the fireworks. */
export type FirePlayRound = 'twirl' | 'shapes' | 'finish'
export type FireRound = 'story' | FirePlayRound | 'thanks'
export const FIRE_ROUND_IDS: FirePlayRound[] = ['twirl', 'shapes', 'finish']
/** What each pink flag adds to the big finish, in the order they come. */
export const GIFT_ORDER: StopId[] = ['jetski', 'sandcastle', 'snorkel', 'hideseek']
export interface FireStart {
  round: FireRound
  /** The pink flags she earned (each adds something to the finish). */
  flags: StopId[]
}
export interface FireEvents {
  /** A new round began (the address bar follows). */
  round(r: FireRound): void
  /** A shape lifted into the sky (its index, 0..2). */
  shape?(i: number): void
  /** A flag's surprise arrived. */
  gift?(id: StopId): void
  /** The ring of fire and the fireworks: the show is done. `photo`: the fireworks (for Agong's wall if there's no
   *  sunset photo). */
  done(photo: string): void
  /** Someone says a line (the screen's TripGuide speaks it). */
  say?(l: Line): void
  /** A film is on (which beat), or over (null); and the words being said in it (the screen's FilmOverlay). */
  film?(s: FilmState | null): void
  filmLine?(l: Line | null): void
}

type Phase = 'film' | 'intro' | 'twirl' | 'show' | 'trace' | 'lift' | 'gifts' | 'big' | 'ring' | 'fireworks'
/** The fireworks go this long before the dancers' thank you. */
const THANKS_AT = 6.5

/** Where things stand on Sai Kaew (u along the beach, v out to sea; the water's edge is v = 0). */
const KAY = { u: -5.5, v: -6 }
const DANCE: [number, number][] = [
  [-9.8, -2.4],
  [-1.2, -2.4],
]
/** They face the sea, turned a little in toward the middle (where the camera looks in from). */
const DANCE_TURN = 0.3
const ROPE_V = -4.2
const DRUM = { u: 1.4, v: -5.4 }
const SEATS = { ji: { u: -7.6, v: -7.4 }, nick: { u: -3.4, v: -7.4 } }
const CASTLE = { u: -11.6, v: -5.6 }
/** The ring of fire round the whole beach (an ellipse on the sand, its middle and half sizes). */
const RING = { u: -5.5, v: -4.6, ru: 13, rv: 4.8, n: 44 }
const SHOW_AT = { u: -5.5, v: -10, y: 4.6, size: 1.6 }

/** The night of the fire show: darker than the island's usual night (DAY.night), so the fire is the brightest thing on
 *  the beach. The bars' lamps stay lit. */
const SHOW_NIGHT: Key = {
  ...DAY.night,
  top: '#0C0A24',
  mid: '#17133C',
  horizon: '#35285A',
  haze: '#1E1840',
  glow: '#A6A8E6',
  amb: '#7067BF',
  ambK: 0.52,
  light: '#9098DC',
  lightK: 0.23,
  cloud: '#2C2856',
  belly: '#1E1A42',
  water: ['#30527A', '#26466E', '#1D3962', '#172E56', '#112448'],
  far: '#1C2244',
  hills: ['#1A183C', '#221F48'],
  lamps: 1,
}
/** Links in each fire poi's chain. */
const LINKS = 9
/** Where the hand is in a chibi arm (animal.ts: the paw sphere). */
const HAND = new Vector3(0.05, -0.15, 0.01)
const PAPER = ['#FFCF8F', '#FFB4DA', '#D8C2FF']

const HINT_S = 6
/** Sparkle says what to do after this long with nothing done (and no sooner again). */
const SAY_S = 9
const tmp = new Vector3()
const tmp2 = new Vector3()
const tmp3 = new Vector3()
const tmpC = new Color()
const tmpQ = new Quaternion()
const UP = new Vector3(0, 1, 0)

// ---- Sounds: sounds.ts (recorded, with the synth fallbacks).

export const FIRE_ANCHORS: AnchorInfo[] = [
  { id: 'kaylee', label: 'You', kind: 'thing' },
  { id: 'family:nick', label: 'Dad', kind: 'family' },
  { id: 'family:ji', label: 'Mom', kind: 'family' },
  { id: 'dancer:0', label: 'A fire dancer', kind: 'thing' },
  { id: 'dancer:1', label: 'A fire dancer', kind: 'thing' },
  { id: 'drum', label: 'The drum', kind: 'thing' },
]

interface Dancer {
  /** Tuk or Kae (story/islander.ts): the same two as in the films. */
  who: Islander
  rig: Rig
  shadow: Mesh
  /** In a film (each 0..1, eased toward its goal): arms up holding the poi high, a bow, a wai. */
  up: number
  bow: number
  wai: number
  pose: { up: number; bow: number; wai: number }
  hands: Vector3[]
  spin: number
  theta: number
  r: number
  /** The ring of fire (0..1), and how big. */
  ring: number
  ringR: number
  ringT: number
  hop: number
  trails: Ribbon[]
  /** The wicks (the balls of the poi) and where they were last frame (their flames stream back from where they go). */
  balls: Mesh[]
  prev: Vector3[]
}
interface Gift {
  id: StopId
  root: Group
  t: number
}

export class FireShow implements World3D {
  get collisions() { return this.bag.collisions }
  readonly scene = new Scene()
  readonly rig = new CameraRig()
  stats = { fps: 0, p95: 0, calls: 0, tris: 0 }
  private bag = new Bag(ACTING)
  private lights = makeLights(this.scene, 'evening')
  private fill = new PointLight('#d6dfff', 0, 5.2)
  private isl: Island
  private props: Props
  private anchorEls = new Map<string, HTMLElement>()
  private hintEl: HTMLElement | null = null
  private raycaster = new Raycaster()
  private unwatch: () => void
  private w = 1
  private h = 1
  private top = 104
  private tall = false
  private time = 0
  private round: FireRound
  private phase: Phase = 'intro'
  private phaseT = 0
  private flags: StopId[]

  // ---- The story (story.ts): its films, the bars, the fireflies.
  private films: FilmPlayer
  private bars = new Letterbox()
  private story: FireStory
  /** The dancers are acting in a film (false: dancing at their spots), and their poi are out. */
  private staged = false
  private poiShown = true
  /** Each poi (Tuk's two, then Kae's): lit by its firefly, and how far its flame has caught (0..1). */
  private lit = [false, false, false, false]
  private litK = [0, 0, 0, 0]
  private poiFire: Flames[] = []
  private glitter: Particles
  /** Her lights are in her hooves (not before Kae gives them to her), or on their way to her over the rope. */
  private hasLights = true
  private give: { from: Vector3[]; t: number } | null = null
  /** Her lights swing low while a film is on (0..1). */
  private idleLow = 0
  private kShadow: Mesh
  /** Things to do later, on the show's clock. */
  private pending: { at: number; f: () => void }[] = []
  /** The fireworks' photo; the thank you is over (the way home is up), and since when. */
  private photo: string | null = null
  private thanked = false
  private homeAt = 0

  // ---- The drawing plane in front of her: its middle, right and the way it faces (toward the camera).
  private O: Vector3
  private right: Vector3
  private fwd: Vector3
  private plane: Plane

  // ---- Kaylee and her poi.
  private kaylee: Avatar
  private finger: { x: number; y: number; id?: string; moved: boolean; drawing: boolean; downX: number; downY: number } | null = null
  private lastTouch = 0
  private lastDraw = -99
  private aim = new Vector3()
  private poiA = new Vector3()
  private poiB = new Vector3()
  private hist: { p: Vector3; t: number }[] = []
  private idleA = 0
  private ribA: Ribbon
  private ribB: Ribbon
  private ballA: Mesh
  private ballB: Mesh
  private tether: LineSegments
  private tracker = new LoopTracker()
  private loops = 0

  // ---- The family, the dancers, the drum.
  private nick: Member
  private ji: Member
  private dancing = false
  private dancers: Dancer[] = []
  private drumG: Group
  private drumHit = 0
  private beatT = 0
  private beats = 0

  // ---- Shapes.
  private shapeIdx = 0
  private shapeId: ShapeId = 'circle'
  private guide: InstancedMesh
  private guidePts: Pt[] = []
  private hit: boolean[] = []
  private tol = 0
  /** The middle of the dots in her drawing plane (the shapes sit up in the sky above the family; the big ring round
   *  her), and how big a dot is. */
  private guideC: Pt = { x: 0, y: 0 }
  private dotK = 1
  private lastHit = 0
  private showRib: Ribbon
  private showBall: Mesh
  /** Her shapes, lifted into the sky as paper lanterns: each dot a lantern (offsets from the shape's middle). */
  private lanterns: { pts: Vector3[]; color: string; t: number; from: Vector3; to: Vector3; seed: number; k: number; g: number }[] = []
  private lanternBody: InstancedMesh
  /** The fire (every flame on the beach in one draw), the firelight on the sand, the lanterns' soft halos. */
  private fire: Flames
  private pools: Glows
  private halos: Glows
  private chains: InstancedMesh
  private darkNow = -1
  private showPrev = new Vector3()

  // ---- The finish.
  private gifts: Gift[] = []
  private giftQueue: StopId[] = []
  private castleCandles: Mesh[] = []
  private ski: { root: Group; rider: Rig; wake: Ribbon; s: number } | null = null
  private fish: { root: Group; glow: Mesh; s: number; r: number; speed: number; jump: number }[] = []
  private flameK: number[] = []
  private rockets: { p: Vector3; v: Vector3; t: number; m: Mesh }[] = []
  private nextPop = 0
  private pops = 0
  private snapPending = false

  private sparkle: Particles
  private fireworks: Particles
  private embers: Particles
  /** The last line said (for QA), and when. */
  private said: { text: string; at: number } | null = null
  private lastSay = 0
  private lastCheer = -99
  private talk = { big: 0, dancer: 0, ji: 0, nick: 0, grownups: false, watch: false, dots: false, lantern: false, home: false }
  /** The dancers' faces (and the jet ski man's): blinks, and mouths that move with their voices. */
  private faces: FaceLife[] = []
  private counts = { draws: 0, taps: 0, pokes: 0, loops: 0, rings: 0, dots: 0, shapes: 0, gifts: 0, fireworks: 0 }

  constructor(
    private renderer: WebGLRenderer,
    start: FireStart,
    private events: FireEvents,
  ) {
    const { scene, bag } = this
    scene.fog = new Fog(DAY.night.haze, 140, 900)
    applyBands()
    this.rig.fov = 46
    this.rig.lag = 0.5
    this.rig.camera.far = 3200
    this.round = start.round
    this.flags = GIFT_ORDER.filter((f) => start.flags.includes(f))
    // The night beach: waves in the dark, the fire crackling, crickets, until she leaves.
    bag.add({ dispose: nightBed() })

    // ---- Sai Kaew at night: the island, its bars, lanterns and umbrellas.
    this.isl = buildIsland(bag)
    scene.add(this.isl.root)
    this.applyDark()
    this.isl.lagoon.waves.height = 0.12
    this.props = buildProps(bag, this.isl.root, this.isl.ground, this.isl.blockers, this.isl.cullable)
    for (const id of Object.keys(this.props.flags) as StopId[]) this.props.flags[id].visible = false

    // ---- The drawing plane: a little in front of her, facing the camera (which looks in from the shallows at her, the
    // lit-up beach bar behind her). `fwd` is the way the camera looks (up the beach).
    this.fwd = new Vector3(-BAY.n.x, 0, -BAY.n.z).normalize()
    this.right = new Vector3(-this.fwd.z, 0, this.fwd.x)
    this.O = this.L(KAY.u, KAY.v + 1.1).add(new Vector3(0, 1.55, 0))
    this.plane = new Plane().setFromNormalAndCoplanarPoint(this.fwd, this.O)

    // ---- The rope she stays behind (posts and a pink rope), the drum.
    const rope: Parameters<typeof merge>[0] = []
    for (let u = -14; u <= 3; u += 2.125) {
      const p = this.L(u, ROPE_V)
      rope.push(P.cyl(0.05, 0.06, 0.7, '#E8DCC8', { at: [p.x, p.y + 0.35, p.z] }, 6))
    }
    scene.add(solid(merge(rope), bag))
    const a = this.L(-14, ROPE_V)
    const b = this.L(3, ROPE_V)
    const mid = a.clone().lerp(b, 0.5)
    const len = a.distanceTo(b)
    const ropeMesh = solid(merge([P.box(len, 0.05, 0.05, '#FF8FC8', { at: [0, 0, 0] })]), bag)
    ropeMesh.position.set(mid.x, mid.y + 0.6, mid.z)
    ropeMesh.rotation.y = Math.atan2(-BAY.t.z, BAY.t.x)
    scene.add(ropeMesh)
    this.drumG = new Group()
    this.drumG.add(solid(merge([P.cyl(0.34, 0.3, 0.6, '#C8553D', { at: [0, 0.3, 0] }, 14), P.cyl(0.35, 0.35, 0.04, '#F6E8CE', { at: [0, 0.61, 0] }, 14)]), bag))
    this.drumG.position.copy(this.L(DRUM.u, DRUM.v))
    scene.add(this.drumG)

    // ---- Kaylee behind the rope, her poi.
    this.kaylee = new Avatar(bag)
    const k0 = this.L(KAY.u, KAY.v)
    this.kaylee.place(k0.x, k0.y, k0.z, SEAWARD * TO_DEG)
    scene.add(this.kaylee.root)
    const ks = (this.kShadow = blobShadow(0.42, bag))
    ks.position.set(k0.x, k0.y + 0.02, k0.z)
    scene.add(ks)
    this.ribA = new Ribbon(bag, { head: '#FF4FB8', tail: '#9A5BFF', life: POI.life, width: POI.width })
    this.ribB = new Ribbon(bag, { head: '#FFC23A', tail: '#FF5F9E', life: POI.life, width: POI.width })
    const ballGeo = bag.add(new SphereGeometry(0.1, 12, 8))
    this.ballA = new Mesh(ballGeo, glowMaterial(bag, '#FFC2EA'))
    this.ballB = new Mesh(ballGeo, glowMaterial(bag, '#FFF0B8'))
    for (const m of [this.ballA, this.ballB]) {
      ;(m.material as MeshBasicMaterial).opacity = 1
      const halo = new Mesh(ballGeo, glowMaterial(bag, m === this.ballA ? '#FF5FB8' : '#FFC24D'))
      ;(halo.material as MeshBasicMaterial).opacity = 0.45
      halo.scale.setScalar(2.4)
      m.add(halo)
      m.renderOrder = 7
    }
    const tg = bag.add(new BufferGeometry())
    tg.setAttribute('position', new BufferAttribute(new Float32Array(12), 3))
    this.tether = new LineSegments(tg, bag.add(new LineBasicMaterial({ color: '#FFE3F4', transparent: true, opacity: 0.7, fog: false })))
    this.tether.frustumCulled = false
    scene.add(this.ribA.mesh, this.ribB.mesh, this.ballA, this.ballB, this.tether)
    this.poiA.copy(this.O)
    this.poiB.copy(this.O)

    // ---- Mom and Dad on the sand beside her.
    const fam = (id: string) => new Member({ ...FAMILY.find((m) => m.id === id)!, spot: null }, bag)
    this.ji = fam('ji')
    this.nick = fam('nick')
    for (const [m, s] of [
      [this.ji, SEATS.ji],
      [this.nick, SEATS.nick],
    ] as const) {
      const p = this.L(s.u, s.v)
      m.place(p.x, p.y, p.z, SEAWARD * TO_DEG, 'stand')
      scene.add(m.root)
    }

    // ---- The fire dancers: Tuk (green, the big brother) and Kae (mint, his little sister), the same two as in the
    // films. Each poi burns in the color of the firefly that lit it (story.ts POI_LOOK), if she found it.
    const wickGeo = bag.add(new SphereGeometry(0.075, 10, 8))
    const wickMat = bag.add(new MeshBasicMaterial({ color: '#4A3230' }))
    // A little moonlight between the dancers keeps their faces legible against the dark beach.
    scene.add(this.fill)
    const geckos = makeGeckos(bag)
    ;[geckos.tuk, geckos.kae].forEach((who, i) => {
      const rig = who.m.rig
      const p = this.L(DANCE[i][0], DANCE[i][1])
      who.place(p.x, p.y, p.z, (SEAWARD + (i ? -DANCE_TURN : DANCE_TURN)) * TO_DEG)
      scene.add(rig.root)
      const shadow = blobShadow(0.45, bag)
      shadow.position.set(p.x, p.y + 0.02, p.z)
      scene.add(shadow)
      const trails: Ribbon[] = []
      const balls: Mesh[] = []
      for (let k = 0; k < 2; k++) {
        const look = POI_LOOK[POI_FLY[i * 2 + k]]
        const tr = new Ribbon(bag, { n: 40, head: look.head, tail: look.tail, life: 0.35, width: 0.12 })
        scene.add(tr.mesh)
        trails.push(tr)
        // The wick: a dark ball on its chain, the flame drawn round it (flame.ts).
        const ball = new Mesh(wickGeo, wickMat)
        ball.renderOrder = 5
        scene.add(ball)
        balls.push(ball)
        const fire = new Flames(bag, 1, look)
        scene.add(fire.mesh)
        this.poiFire.push(fire)
      }
      this.dancers.push({ who, rig, shadow, up: 0, bow: 0, wai: 0, pose: { up: 0, bow: 0, wai: 0 }, hands: [new Vector3(), new Vector3()], spin: COPY.min, theta: i * 1.3, r: 0.42, ring: 0, ringR: 1, ringT: 0, hop: 0, trails, balls, prev: [new Vector3(), new Vector3()] })
    })
    // Their chains: little steel links from the hand to the wick, catching the firelight.
    this.chains = new InstancedMesh(bag.add(new TorusGeometry(0.02, 0.0065, 4, 8)), bag.add(new MeshBasicMaterial({ color: '#E6CFAE' })), this.dancers.length * 2 * LINKS)
    this.chains.frustumCulled = false
    scene.add(this.chains)

    // ---- The shapes: her dots, the dancers' stroke of fire over the sea.
    const dotGeo = bag.add(new SphereGeometry(0.07, 8, 6))
    const dotMat = bag.add(new MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 1, blending: AdditiveBlending, depthWrite: false, fog: false }))
    this.guide = new InstancedMesh(dotGeo, dotMat, 48)
    this.guide.frustumCulled = false
    this.guide.renderOrder = 6
    this.guide.count = 0
    scene.add(this.guide)
    this.showRib = new Ribbon(bag, { n: 120, head: '#FFE7A0', tail: '#FF6A2E', life: 3, width: 0.22 })
    this.showBall = new Mesh(ballGeo, glowMaterial(bag, '#FFD27A'))
    ;(this.showBall.material as MeshBasicMaterial).opacity = 1
    this.showBall.scale.setScalar(1.1)
    this.showBall.visible = false
    scene.add(this.showRib.mesh, this.showBall)

    // ---- The fire: the dancers' poi, the ball that draws the shapes, the candles, the ring of fire round the beach
    // (hidden until the end); the firelight on the sand; the lanterns' halos.
    this.fire = new Flames(bag, 96)
    this.pools = new Glows(bag, 96, { flat: true, soft: 1.6 })
    this.halos = new Glows(bag, 3 * 48 * 2 + 16, { soft: 2.4 })
    const lanternGeo = bag.add(new CylinderGeometry(0.075, 0.06, 0.15, 10))
    this.lanternBody = new InstancedMesh(lanternGeo, bag.add(new MeshBasicMaterial({ color: '#FFFFFF', fog: false })), 3 * 48)
    this.lanternBody.frustumCulled = false
    this.lanternBody.count = 0
    scene.add(this.fire.mesh, this.pools.mesh, this.halos.mesh, this.lanternBody)
    for (let i = 0; i < RING.n; i++) this.flameK.push(0)

    this.sparkle = new Particles({ kind: 'spray', count: 320, colors: ['#FFFFFF', '#FFF6B8', PAL.gold, PAL.pink, PAL.hotpink], gravity: -0.4 }, bag)
    this.fireworks = new Particles({ kind: 'spray', count: 900, colors: ['#FF7ACB', '#FFD86E', '#B99BFF', '#7FF0C8', '#FFFFFF', '#FF6A5A'], gravity: 1.6 }, bag)
    this.embers = new Particles({ kind: 'spray', count: 240, colors: ['#FFB347', '#FFE08A', '#FF6A2E'], gravity: -1.2 }, bag)
    // (Glitter in the fireflies' own colors, in their order: a poi catching, the heart.)
    this.glitter = new Particles({ kind: 'spray', count: 200, colors: [...FIREFLY_IDS.map((id) => FIREFLIES[id].color), '#FFFFFF'], gravity: -0.3 }, bag)
    scene.add(this.sparkle.mesh, this.fireworks.mesh, this.embers.mesh, this.glitter.mesh)

    // ---- The story: the fireflies she found, the films.
    this.films = new FilmPlayer({ line: (l) => this.events.filmLine?.(l), state: (st) => this.events.film?.(st) })
    for (let i = 0; i < 4; i++) {
      this.lit[i] = this.flags.includes(POI_FLY[i])
      this.litK[i] = this.lit[i] ? 1 : 0
    }
    this.story = new FireStory(
      {
        scene,
        bag,
        camera: this.rig.camera,
        kaylee: this.kaylee,
        ji: this.ji,
        nick: this.nick,
        tuk: geckos.tuk,
        kae: geckos.kae,
        sparkle: this.sparkle,
        glitter: this.glitter,
        kay: KAY,
        seats: SEATS,
        drawing: () => !!this.finger?.drawing || this.time - this.lastDraw < 0.6,
        tall: () => this.tall,
        toCamera: this.fwd.clone().negate(),
        at: (u, v, y = 0) => {
          const p = this.L(u, v)
          p.y += y
          return p
        },
        ground: (x, z) => Math.max(0, this.isl.ground.heightAt(x, z)),
        plane: (a, b, out) => this.planePoint(a, b, out),
        trail: (lag, out) => this.trailAt(lag, out),
        wick: (i, out) => out.copy(this.dancers[i >> 1].balls[i & 1].position),
        hand: (who, side, out = new Vector3()) => out.copy(this.dancers[who].hands[side]),
        stage: (on, poi) => this.setStage(on, poi),
        pose: (who, p) => Object.assign(this.dancers[who].pose, p),
        light: (i, on, show) => this.lightPoi(i, on, show),
        lights: (on, from) => this.setLights(on, from),
        drum: () => {
          this.drumHit = 1
          this.beatT = 0
          sfx.drum(true)
          sfx.whoomp()
        },
        after: (s, f) => this.after(s, f),
      },
      this.flags,
    )

    this.startRound(this.round, true)
    this.unwatch = watch('fireshow', () => ({
      'her spin (rad/s)': [this.tracker.spin, 20],
      'the dancers (rad/s)': [this.dancers[0].spin, 20],
      'her loop size (m)': [this.tracker.size, 2.5],
    }))
  }

  // ---------------------------------------------------------------- places

  /** A point on Sai Kaew (u along the beach, v out to sea) at the sand's height. */
  private L(u: number, v: number, out = new Vector3()) {
    const p = bay(u, v)
    return out.set(p.x, Math.max(0, this.isl.ground.heightAt(p.x, p.z)), p.z)
  }
  /** A point in her drawing plane (a right, b up from its middle). */
  private planePoint(a: number, b: number, out = new Vector3()) {
    return out.copy(this.O).addScaledVector(this.right, a).addScaledVector(UP, b)
  }
  /** A point of the dots (in the shape's unit box) in her drawing plane. */
  private guidePoint(q: Pt, out = new Vector3()) {
    return this.planePoint(this.guideC.x + q.x * this.guideSize, this.guideC.y + q.y * this.guideSize, out)
  }
  private planeLocal(p: Vector3): Pt {
    tmp2.subVectors(p, this.O)
    return { x: tmp2.dot(this.right), y: tmp2.y }
  }

  // ---------------------------------------------------------------- World3D

  setSize(w: number, h: number, top: number) {
    this.w = w
    this.h = h
    this.top = top
    this.tall = h > w
    this.rig.setSize(w, h, top)
    this.rig.setShot(this.shot(), true)
    // (The screen turned: the shape she's drawing moves to the new sky.)
    if (this.phase === 'trace' && this.guideId !== 'ring') {
      this.fitGuide()
      this.tol = SHAPE.tol * (this.guideSize / SHAPE.size)
    }
  }
  setAnchorElements(els: Map<string, HTMLElement>) {
    this.anchorEls = els
  }
  setHintElement(el: HTMLElement | null) {
    this.hintEl = el
  }
  get calm() {
    return false
  }

  /** The round chips (?feel=1) and the rounds moving on by themselves. */
  setRound(r: FireRound) {
    if (r === this.round) return
    this.startRound(r)
  }
  private startRound(r: FireRound, first = false) {
    this.round = r
    if (!first) this.events.round(r)
    this.guide.count = 0
    this.showBall.visible = false
    if (r === 'story') {
      // The way-in film (the beach as it opens while the screen comes up), then the twirl.
      this.setPhase('film')
      this.story.openIntro()
      this.after(0.3, () => this.films.play(this.story.intro(), () => this.startRound('twirl')))
    } else if (r === 'thanks') {
      // The thank you, after the fireworks (a link straight here: the ring lit, every surprise in, fireworks going),
      // then the way home.
      if (first) this.toFireworks()
      this.after(first ? 0.8 : 0, () => this.films.play(this.story.thanks(), () => this.goHome(), first ? undefined : this.rig.camera))
    } else if (r === 'twirl') {
      this.loops = 0
      this.setPhase(first ? 'intro' : 'twirl')
      // Sparkle's one instruction. (A link straight here hasn't had the film: Mom's hello first, and Sparkle waits
      // her turn behind her.)
      if (first) this.say(S.look)
      this.say(S.twirl)
    } else if (r === 'shapes') {
      this.shapeIdx = 0
      this.startShape()
    } else {
      this.giftQueue = this.flags.filter((f) => !this.gifts.some((g) => g.id === f))
      this.setPhase(this.giftQueue.length ? 'gifts' : 'big')
      if (this.phase === 'big') {
        this.showBigRing()
        this.say(S.giant)
      } else this.say(S.loops)
    }
  }
  /** The beach as dark as the knob says (the island's usual night .. SHOW_NIGHT). */
  private applyDark() {
    const k = (this.darkNow = LOOK.dark)
    this.isl.setTime({ from: 'night', to: SHOW_NIGHT, k })
    ;(this.scene.fog as Fog).color.set(DAY.night.haze).lerp(tmpC.set(SHOW_NIGHT.haze), k)
  }
  private setPhase(p: Phase) {
    this.phase = p
    this.phaseT = 0
  }
  /** Later, on the show's clock (nothing fires once the show is gone). */
  private after(s: number, f: () => void) {
    this.pending.push({ at: this.time + s, f })
  }
  /** The screen's hold-to-skip: the film jumps to its end. */
  skipFilm() {
    this.films.skip()
  }

  update(dt: number) {
    const t = (this.time += dt)
    this.phaseT += dt
    for (let i = this.pending.length - 1; i >= 0; i--) if (this.pending[i].at <= t) this.pending.splice(i, 1)[0].f()
    // A film takes the camera (and the world takes no taps, shows no hints).
    const cine = this.films.update(dt, this.w / this.h)
    if (this.films.on) {
      this.lastTouch = t
      this.finger = null
    }
    if (LOOK.dark !== this.darkNow) this.applyDark()
    this.fire.begin(t)
    for (const f of this.poiFire) f.begin(t)
    this.pools.begin()
    this.halos.begin()
    this.play(dt, t)
    this.drive(dt, t)
    this.dance(dt, t)
    this.life(dt, t)
    this.story.update(dt, t)
    this.fire.commit()
    for (const f of this.poiFire) f.commit()
    this.pools.commit()
    this.halos.commit()
    for (const p of [this.sparkle, this.fireworks, this.embers, this.glitter]) p.update(dt)

    const c = this.L(KAY.u, KAY.v + 2)
    this.isl.lagoon.update(t, c.x, c.z)
    this.lights.follow(c.x, 0, c.z)
    this.isl.cull(c.x, c.z, 80)
    this.props.setLamps(this.isl.lamps, t)
    this.isl.update(dt, t, this.rig.camera.position.x, this.rig.camera.position.z, this.lights)
    if (this.staged) {
      // The light goes with the fireflies when we cut to the horn. It warms up as each wick catches.
      const glow = (this.litK[0] + this.litK[1] + this.litK[2] + this.litK[3]) / 4
      if (cine && this.films.now?.beat === 'lights') this.fill.position.copy(cine.look).addScaledVector(this.fwd, -1.4).y += 1.25
      else this.L(KAY.u, -1.75, this.fill.position).y += 2.1
      this.fill.color.set('#d6dfff').lerp(tmpC.set('#ffb174'), glow)
      this.fill.intensity = 6 + 2 * glow
      this.lights.ambient.intensity += 0.23
    } else this.fill.intensity = 0
    this.rig.setShot(this.shot())
    this.rig.setCine(cine)
    this.rig.update(dt)
    this.bars.update(dt, this.films.on)
    this.drawHint(t)
  }

  // ---------------------------------------------------------------- the story's switches (story.ts drives them)

  /** The dancers act in a film (the story places them; their poi hang from their hands, or are put away), or dance:
   *  back at their spots, spinning. */
  private setStage(on: boolean, poi = true) {
    if (on === this.staged && poi === this.poiShown) return
    this.staged = on
    this.poiShown = poi
    this.dancers.forEach((d, i) => {
      for (const tr of d.trails) tr.clear()
      for (const p of d.prev) p.set(0, 0, 0)
      for (const b of d.balls) b.visible = poi
      d.ring = 0
      d.hop = 0
      d.rig.body.position.y = 0
      d.rig.body.rotation.z = 0
      if (on) return
      const p = this.L(DANCE[i][0], DANCE[i][1])
      d.who.place(p.x, p.y, p.z, (SEAWARD + (i ? -DANCE_TURN : DANCE_TURN)) * TO_DEG)
      d.who.m.lookAway()
      d.pose.up = d.pose.bow = d.pose.wai = 0
    })
  }
  /** A poi is lit or dark. `show`: it catches now, in its firefly's color, with its chime. */
  private lightPoi(i: number, on: boolean, show = false) {
    const was = this.lit[i]
    this.lit[i] = on
    if (!on) this.litK[i] = 0
    else if (!show && !was) this.litK[i] = 1
    if (!on || !show || was) return
    this.litK[i] = 0.001
    const p = this.dancers[i >> 1].balls[i & 1].position
    this.glitter.burst(p.x, p.y, p.z, 22, 2.2, 1.6, 0.13, i)
    this.embers.burst(p.x, p.y + 0.1, p.z, 8, 1.2, 1.8, 0.08)
    fireflySfx.chime(POI_FLY[i], 0.07)
    sfx.whoomp()
  }
  /** Her lights: none, in her hooves, or thrown to her from these two points (they land in her hooves). */
  private setLights(on: boolean, from?: Vector3[]) {
    this.hasLights = on
    this.give = on && from ? { from: from.map((p) => p.clone()), t: 0 } : null
    if (!on || from) {
      this.ribA.clear()
      this.ribB.clear()
    }
  }
  /** Where her first light was `lag` seconds ago (the fireflies chase it). */
  private trailAt(lag: number, out: Vector3) {
    const want = this.time - lag
    for (let i = this.hist.length - 1; i >= 0; i--) if (this.hist[i].t <= want) return out.copy(this.hist[i].p)
    return out.copy(this.hist.length ? this.hist[0].p : this.poiA)
  }
  /** Straight to the end of the show (a link to the thank you): every surprise in, the ring of fire lit, fireworks. */
  private toFireworks() {
    for (const id of this.flags) this.addGift(id, true)
    for (let i = 0; i < RING.n; i++) this.flameK[i] = 1
    this.setPhase('fireworks')
    this.nextPop = this.time + 0.3
  }
  /** The thank you is over: the 🔥 🏆 and the way home (with the fireworks' photo; none yet on a link straight to the
   *  thank you: it's taken as the bars open). */
  private goHome() {
    this.thanked = true
    this.homeAt = this.time
    if (this.photo) this.events.done(this.photo)
    else this.snapPending = true
  }

  // ---------------------------------------------------------------- the show

  private play(dt: number, t: number) {
    switch (this.phase) {
      case 'intro':
        // (A link straight to the twirl.) Mom's line, the dancers already spinning; her poi swing by themselves until
        // she touches.
        if (this.phaseT > 2.2 || this.counts.draws > 0) this.setPhase('twirl')
        break
      case 'twirl':
        // Six loops (or a good while of twirling) and the dancers show her a shape.
        if (this.loops >= 6 || (this.phaseT > 45 && this.loops >= 2)) this.startRound('shapes')
        break
      case 'show': {
        // A ball of fire draws the shape over the sea, leaving its stroke hanging there.
        const k = Math.min(1, this.phaseT / SHAPE.show)
        const pts = shapePoints(this.shapeId, 80)
        const i = Math.min(pts.length - 1, Math.floor(k * pts.length))
        const q = pts[i]
        const c = this.L(SHOW_AT.u, SHOW_AT.v)
        tmp.copy(c).setY(SHOW_AT.y).addScaledVector(this.right, q.x * SHOW_AT.size).addScaledVector(UP, q.y * SHOW_AT.size)
        this.showBall.visible = k < 1
        this.showBall.position.copy(tmp)
        if (k < 1) {
          // A ball of fire, its flame streaming back from where it's going.
          this.fireball(tmp, this.showPrev, dt, 0.7)
          this.showRib.push(tmp, t, 0.01)
          if (Math.random() < 0.4) this.embers.emit(tmp.x, tmp.y, tmp.z, (Math.random() - 0.5) * 0.6, 0.4, (Math.random() - 0.5) * 0.6, 0.7, 0.1)
        }
        this.showPrev.copy(tmp)
        if (k >= 1 && this.phaseT > SHAPE.show + 0.4) {
          // Her turn: the dots wait in front of her.
          this.setGuide(this.shapeId, SHAPE.size)
          this.setPhase('trace')
          this.lastHit = t
          sfx.chime()
          if (!this.talk.dots) {
            this.talk.dots = true
            this.say(S.dots)
          }
        }
        break
      }
      case 'trace':
        // Stuck: the dots count from further away (the finger draws it in drawHint).
        if (t - this.lastHit > SHAPE.stuck && this.tol < SHAPE.tol * (this.guideSize / SHAPE.size) * 2) {
          this.tol *= 1.3
          this.lastHit = t
        }
        break
      case 'lift':
        if (this.phaseT > 2.2) {
          this.shapeIdx++
          if (this.shapeIdx >= SHAPE_IDS.length) this.startRound('finish')
          else this.startShape()
        }
        break
      case 'ring': {
        // The ring of fire lights round the beach, both ways from the dancers, then the fireworks.
        const k = this.phaseT / BIG.flames
        const half = RING.n / 2
        for (let i = 0; i < RING.n; i++) {
          // Flame i lights when the wave reaches it (index 0 is straight out by the water, between the dancers).
          const d = Math.min(i, RING.n - i) / half
          if (this.flameK[i] === 0 && k >= d) {
            this.flameK[i] = 0.001
            const p = this.ringPoint(i)
            this.embers.burst(p.x, p.y + 0.3, p.z, 6, 1.2, 2.2, 0.12)
            if (i % 4 === 0) sfx.flameUp()
          }
        }
        if (this.phaseT > BIG.flames + 0.6) {
          this.setPhase('fireworks')
          this.nextPop = t
          this.snapPending = true
          sfx.cheer()
          sfx.fanfare()
          this.kaylee.showOff('cheer')
          this.ji.react('wave')
          this.nick.react('hop')
          this.say(S.wow)
        }
        break
      }
      case 'fireworks':
        // After the volley, the dancers' thank you (a film); then Mom, and the way home.
        if (!this.thanked && !this.films.on && this.round !== 'thanks' && this.phaseT > THANKS_AT) this.startRound('thanks')
        if (this.thanked && !this.talk.home && t - this.homeAt > 1.4) {
          this.talk.home = true
          this.say(S.home)
        }
        // A volley at first, then one now and then (and one wherever she taps the sky).
        if (t >= this.nextPop && (this.pops < 10 || this.phaseT < 40)) {
          this.nextPop = t + (this.pops < 8 && !this.films.on ? BIG.pop : BIG.pop * 3)
          const a = this.L(-5.5 + (Math.random() - 0.5) * 18, -15 - Math.random() * 4)
          this.rocket(a.setY(7.5 + Math.random() * 4))
        }
        break
    }
    // The rockets and the lanterns.
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i]
      r.t += dt
      r.p.addScaledVector(r.v, dt)
      r.m.position.copy(r.p)
      if (Math.random() < 0.6) this.embers.emit(r.p.x, r.p.y, r.p.z, 0, -0.5, 0, 0.5, 0.08)
      if (r.t > 1.1) {
        this.fireworks.burst(r.p.x, r.p.y, r.p.z, 90, 7.5, 1.5, 0.32)
        sfx.bang()
        for (const m of [this.nick, this.ji, this.kaylee]) m.life.join('awe')
        this.pops++
        this.counts.fireworks++
        r.m.visible = false
        this.rockets.splice(i, 1)
      }
    }
    this.drawLanterns(dt, t)
  }

  private rocket(to: Vector3) {
    const from = this.L(-5.5 + (Math.random() - 0.5) * 8, -3)
    const m = new Mesh(this.ballA.geometry, this.ballB.material)
    m.scale.setScalar(0.7)
    this.scene.add(m)
    const v = to.clone().sub(from).divideScalar(1.1)
    this.rockets.push({ p: from.clone(), v, t: 0, m })
    sfx.launch()
  }

  // ---- Shapes.
  private startShape() {
    this.shapeId = SHAPE_IDS[this.shapeIdx]
    this.guide.count = 0
    this.showRib.clear()
    this.setPhase('show')
    this.dancers.forEach((d) => (d.hop = 0.001))
    sfx.whoosh(1.4)
    if (!this.talk.watch) {
      this.talk.watch = true
      this.say(S.watch)
    }
  }
  private setGuide(id: ShapeId | 'ring', size: number) {
    this.guideId = id
    this.guidePts = id === 'ring' ? shapePoints('circle', 44) : shapePoints(id, 40)
    this.hit = this.guidePts.map(() => false)
    this.guideC = { x: 0, y: 0 }
    this.guideSize = size
    this.dotK = 1
    if (id !== 'ring') this.fitGuide()
    this.tol = SHAPE.tol * (this.guideSize / SHAPE.size)
    this.guide.count = this.guidePts.length
    const m = new Object3D()
    this.guidePts.forEach((q, i) => {
      this.guidePoint(q, m.position)
      m.scale.setScalar(this.dotK)
      m.updateMatrix()
      this.guide.setMatrixAt(i, m.matrix)
      this.guide.setColorAt(i, new Color('#B45A9C'))
    })
    this.guide.instanceMatrix.needsUpdate = true
    if (this.guide.instanceColor) this.guide.instanceColor.needsUpdate = true
  }
  private guideSize = 1
  private guideId: ShapeId | 'ring' = 'circle'
  /** The shape's dots up in the sky above the family's heads, as big as fits between them and the top bar (QA
   *  2026-11-08: at 1.1 m in front of her they were 55-65 px across and sat on Mom, Dad and her). */
  private fitGuide() {
    this.rig.camera.updateMatrixWorld()
    // The lowest the shape may come: above everyone's heads (her horn too).
    let floor = this.h
    for (const [root, height] of [
      [this.kaylee.root, this.kaylee.height * 1.08],
      [this.ji.root, this.ji.height * 1.05],
      [this.nick.root, this.nick.height * 1.05],
    ] as const) {
      const s = this.toScreen(tmp.copy(root.position).setY(root.position.y + height))
      if (s.z < 1) floor = Math.min(floor, s.y)
    }
    const top = this.top + 12
    const bottom = floor - SHAPE.gap
    const side = 20
    const want = SHAPE.fill * Math.min(this.w, this.h)
    const r = Math.max(32, Math.min(want, (bottom - top) / 2, this.w / 2 - side))
    // Its middle on screen: across from her, as low as it fits (nearest her poi), on the screen.
    const k = this.toScreen(this.kaylee.root.position)
    const sx = clamp(k.x, side + r, this.w - side - r)
    const sy = Math.max(top + r, bottom - r)
    const c = this.screenPlane(sx, sy)
    const e = this.screenPlane(sx + 100, sy)
    if (!c || !e) return
    const ppm = 100 / Math.max(1e-3, Math.hypot(e.x - c.x, e.y - c.y))
    const size = Math.max(SHAPE.size, r / ppm)
    this.guideC = c
    this.guideSize = size
    this.dotK = (size / SHAPE.size) * SHAPE.dot
  }
  /** A screen point on her drawing plane (plane coords), or null. */
  private screenPlane(x: number, y: number): Pt | null {
    this.raycaster.setFromCamera(new Vector2((x / this.w) * 2 - 1, -(y / this.h) * 2 + 1), this.rig.camera)
    const p = this.raycaster.ray.intersectPlane(this.plane, tmp3)
    return p ? this.planeLocal(p) : null
  }
  private showBigRing() {
    this.setGuide('ring', BIG.r)
    this.lastHit = this.time
  }

  /** Her poi passed `p` (plane coords): the dots it lights. */
  private traceAt(p: Pt) {
    if (this.phase !== 'trace' || !this.guidePts.length) return
    let lit = 0
    const s = this.guideSize
    const c = this.guideC
    this.guidePts.forEach((q, i) => {
      if (this.hit[i]) return
      if (Math.hypot(c.x + q.x * s - p.x, c.y + q.y * s - p.y) < this.tol) {
        this.hit[i] = true
        lit++
        this.guide.setColorAt(i, new Color('#FFE68A'))
        sfx.dotNote(this.counts.dots++)
      }
    })
    if (!lit) return
    this.lastHit = this.time
    if (this.guide.instanceColor) this.guide.instanceColor.needsUpdate = true
    const done = this.hit.filter(Boolean).length / this.hit.length
    if (done >= SHAPE.need) this.shapeDone()
  }
  private shapeDone() {
    // It sparkles and lifts into the sky like a lantern of light (and stays up there).
    // Each dot becomes a little paper lantern, glowing softly from the light inside.
    const s = this.guideSize
    const pts = this.guidePts.map((q) => new Vector3().addScaledVector(this.right, q.x * s).addScaledVector(UP, q.y * s))
    this.guidePts.forEach((q, i) => {
      const w = this.guidePoint(q, tmp)
      if (i % 2 === 0) this.sparkle.emit(w.x, w.y, w.z, (Math.random() - 0.5) * 1.5, 1 + Math.random(), (Math.random() - 0.5) * 1.5, 1.2, 0.12)
    })
    const from = this.planePoint(this.guideC.x, this.guideC.y)
    // (They rise from where she drew it to the same place in the sky, and end the same size there, however big the
    // shape was on her screen.)
    const to = this.O.clone().addScaledVector(this.fwd, 26).add(tmp.set(0, 11, 0))
    this.lanterns.push({ pts, color: PAPER[this.shapeIdx % 3], t: 0, from, to, seed: Math.random() * 10, k: Math.sqrt(s / SHAPE.size), g: (2.4 * SHAPE.size) / s })
    this.guide.count = 0
    this.counts.shapes++
    sfx.lift()
    this.dancers.forEach((d) => {
      d.hop = 0.001
      d.ring = 1
      d.ringR = 1.2
      d.ringT = 0
    })
    this.kaylee.react('hop')
    this.say(S.shapes[this.shapeIdx % S.shapes.length])
    if (!this.talk.lantern) {
      this.talk.lantern = true
      this.say(S.lantern)
    }
    this.events.shape?.(this.shapeIdx)
    this.setPhase('lift')
  }

  // ---- The finish.
  private nextGift() {
    const id = this.giftQueue.shift()
    if (!id) return
    this.addGift(id)
    if (!this.giftQueue.length) {
      // Then the big ring waits round her.
      this.after(1.4, () => {
        if (this.phase === 'gifts') {
          this.setPhase('big')
          this.showBigRing()
          sfx.chime()
          this.say(S.giant)
        }
      })
    }
  }
  /** A firefly's surprise arrives, and that firefly flies off to lead it in (then comes back to her lights).
   *  `quiet`: it's just there (a link to the end of the show). */
  private addGift(id: StopId, quiet = false) {
    const { bag } = this
    const root = new Group()
    this.scene.add(root)
    // (The castle pops up a moment later, under its firefly.)
    this.gifts.push({ id, root, t: quiet || id !== 'sandcastle' ? 0 : -0.4 })
    this.counts.gifts++
    if (!quiet) {
      sfx.fanfare()
      this.ji.react('wave')
    }
    let at: Vector3
    /** Where its firefly leads it from, and for how long. */
    let lead: (() => Vector3) | null = null
    let leadS = 5
    if (id === 'jetski') {
      // The jet ski man rides by with lights on.
      const rider = buildAnimal(JETSKI_MAN, bag)
      const ski = new Group()
      ski.add(solid(merge([P.box(0.9, 0.35, 2.1, '#FFFFFF', { at: [0, 0.18, 0] }), P.box(0.7, 0.18, 0.9, PAL.hotpink, { at: [0, 0.42, -0.2] })]), bag))
      for (const [x, z, c] of [
        [-0.4, 1, '#7FF0FF'],
        [0.4, 1, '#7FF0FF'],
        [-0.45, -0.9, '#FF7ACB'],
        [0.45, -0.9, '#FF7ACB'],
      ] as const) {
        const l = new Mesh(this.ballA.geometry, glowMaterial(bag, c))
        ;(l.material as MeshBasicMaterial).opacity = 1
        l.scale.setScalar(1.3)
        l.position.set(x, 0.38, z)
        ski.add(l)
      }
      this.faces.push(new FaceLife(rider, 'otter', bag))
      rider.root.position.set(0, 0.42, -0.25)
      otterRide(rider, 1, 0)
      rider.root.scale.setScalar(0.9)
      ski.add(rider.root)
      root.add(ski)
      const wake = new Ribbon(bag, { n: 70, head: '#BFF6FF', tail: '#4FA8FF', life: 2.2, width: 0.32 })
      this.scene.add(wake.mesh)
      this.ski = { root, rider, wake, s: 0 }
      at = this.L(-30, 2.2)
      // Zoom at its nose, like a pink headlight.
      lead = () => tmp.set(Math.sin(root.rotation.y) * 1.5, 1.05, Math.cos(root.rotation.y) * 1.5).add(root.position)
      leadS = 8
    } else if (id === 'sandcastle') {
      // Her sandcastle by the drum, candles flickering on its towers.
      const sand = '#EBD3A2'
      const parts = [P.cyl(0.55, 0.62, 0.5, sand, { at: [0, 0.25, 0] }, 12)]
      const tops: [number, number, number][] = [
        [0, 1.0, 0],
        [-0.55, 0.6, 0.15],
        [0.55, 0.6, 0.15],
      ]
      parts.push(P.cyl(0.22, 0.26, 0.6, sand, { at: [0, 0.75, 0] }, 10), P.cyl(0.16, 0.2, 0.5, sand, { at: [-0.55, 0.3, 0.15] }, 10), P.cyl(0.16, 0.2, 0.5, sand, { at: [0.55, 0.3, 0.15] }, 10))
      root.add(solid(merge(parts), bag))
      for (const [x, y, z] of tops) {
        const c = new Mesh(this.ballA.geometry, glowMaterial(bag, '#FFD27A'))
        c.scale.setScalar(0.6)
        c.position.set(x, y + 0.06, z)
        root.add(c)
        this.castleCandles.push(c)
      }
      at = this.L(CASTLE.u, CASTLE.v)
      root.position.copy(at)
      root.rotation.y = SEAWARD + Math.PI
      if (!quiet) root.scale.setScalar(0.001)
      // Sandy on its top tower.
      const top = at.clone().setY(at.y + 1.42)
      lead = () => top
    } else if (id === 'snorkel') {
      // The parrotfish and the cuttlefish light up in the waves.
      for (const [c, glow, r, speed] of [
        ['#4FD6C8', '#7FFFE8', 3.2, 0.7],
        ['#F2A0D8', '#FF9AE0', 2.2, -0.9],
        ['#4FD6C8', '#7FFFE8', 4.4, 0.5],
      ] as const) {
        const f = new Group()
        f.add(solid(merge([P.sphere(0.32, c, { at: [0, 0, 0], scale: [0.55, 0.5, 1] }, 10), P.cone(0.2, 0.3, c, { at: [0, 0, -0.38], rot: [Math.PI / 2, 0, 0] }, 6)]), bag))
        const g = new Mesh(this.ballA.geometry, glowMaterial(bag, glow))
        ;(g.material as MeshBasicMaterial).opacity = 0.7
        g.scale.setScalar(2.4)
        f.add(g)
        root.add(f)
        this.fish.push({ root: f, glow: g, s: Math.random() * 6, r, speed, jump: 2 + Math.random() * 3 })
      }
      at = this.L(-5.5, 1.2)
      root.position.copy(at).setY(0)
      // Bubbles swims along over the first fish.
      const first = this.fish[this.fish.length - 3].root
      lead = () => first.getWorldPosition(tmp).setY(Math.max(0.55, tmp.y + 0.5))
    } else {
      // Dad gets up and dances.
      const p = this.L(SEATS.nick.u, SEATS.nick.v)
      this.nick.place(p.x, p.y, p.z, SEAWARD * TO_DEG, 'stand')
      this.dancing = true
      if (!quiet) sfx.boing()
      at = p
      // Peekaboo round his head.
      const head = p.clone().setY(p.y + this.nick.height * 1.12)
      lead = () => tmp.set(Math.sin(this.time * 4) * 0.5, Math.sin(this.time * 7) * 0.08, Math.cos(this.time * 4) * 0.5).add(head)
    }
    if (quiet) return
    if (lead) this.story.lead(id, lead, leadS)
    this.sparkle.burst(at.x, at.y + 1, at.z, 40, 2.4, 3, 0.16)
    this.say(S.gift[id])
    this.events.gift?.(id)
  }
  private ringPoint(i: number, out = new Vector3()) {
    const a = (i / RING.n) * Math.PI * 2
    // Index 0 is out by the water (+v), going round both ways.
    return this.L(RING.u + Math.sin(a) * RING.ru, RING.v + Math.cos(a) * RING.rv, out)
  }
  private bigFinish() {
    this.guide.count = 0
    this.setPhase('ring')
    this.counts.rings++
    sfx.ring()
    this.say(S.ring)
    this.story.swirlUp(BIG.flames)
    this.dancers.forEach((d) => {
      d.ring = 1
      d.ringR = 1.6
      d.ringT = 0
    })
  }

  // ---------------------------------------------------------------- her poi

  private drive(dt: number, t: number) {
    // Before Kae gives them to her (the way in), she has no lights.
    const mine = [this.ballA, this.ballB, this.tether, this.ribA.mesh, this.ribB.mesh]
    if (!this.hasLights) {
      for (const m of mine) m.visible = false
      this.tracker.idle(dt)
      return
    }
    for (const m of mine) m.visible = !this.give || m === this.ballA || m === this.ballB
    const f = this.finger
    const drawing = !!f && f.drawing
    if (drawing && f) {
      const p = this.fingerPlane(f.x, f.y)
      if (p) this.aim.copy(p)
    } else {
      // Finger up: the poi keep swinging round in a small circle in front of her (in a film, low by her hooves: a
      // close shot would have them over her face).
      this.idleA += dt * POI.idle
      this.idleLow += ((this.films.on ? 1 : 0) - this.idleLow) * damp(dt, 4)
      const ir = 0.38 - 0.24 * this.idleLow
      this.planePoint(Math.sin(this.idleA) * ir, -0.15 - 1.0 * this.idleLow + Math.cos(this.idleA) * ir, this.aim)
    }
    this.poiA.lerp(this.aim, damp(dt, POI.follow))
    this.hist.push({ p: this.poiA.clone(), t })
    // The whoosh-roar of her poi while she whirls them (louder and higher the faster they go).
    if (drawing && this.hist.length > 1 && dt > 0) {
      const a = this.hist[this.hist.length - 1].p
      const speed = a.distanceTo(this.hist[this.hist.length - 2].p) / dt
      if (speed > POI.hum) {
        sfx.poi(speed)
        this.kaylee.life.keep('determined')
      }
    }
    while (this.hist.length > 2 && t - this.hist[1].t > 1) this.hist.shift()
    // The second poi: where the first one was a moment ago.
    const want = t - POI.lag
    let b = this.hist[0].p
    for (let i = this.hist.length - 1; i >= 0; i--)
      if (this.hist[i].t <= want) {
        b = this.hist[i].p
        break
      }
    this.poiB.lerp(b, damp(dt, 30))
    this.ballA.position.copy(this.poiA)
    this.ballB.position.copy(this.poiB)
    this.ribA.life = this.ribB.life = POI.life
    this.ribA.width = this.ribB.width = POI.width
    this.ribA.push(this.poiA, t)
    this.ribB.push(this.poiB, t)
    // (The camera looks out to sea: the ribbons lie flat to it.)
    tmp.copy(this.fwd).negate()
    // (Dimmer with her finger up; in a film, swinging low and small, dimmer still: close up they'd glare.)
    const ribK = drawing ? 1 : 0.75 - 0.4 * this.idleLow
    this.ribA.update(t, tmp, ribK)
    this.ribB.update(t, tmp, ribK)

    // Her poi's light on the sand round her.
    const kp = this.kaylee.root.position
    this.pools.add(tmp3.set(kp.x, kp.y + 0.04, kp.z), 3, '#FF6FC8', (drawing ? 0.32 : 0.22) * LOOK.firelight)

    const loc = this.planeLocal(this.poiA)
    if (drawing) {
      const loop = this.tracker.add(loc, dt, POI.loopR)
      if (loop) this.onLoop(loop.r)
      this.traceAt(loc)
      this.traceAt(this.planeLocal(this.poiB))
      this.lastDraw = t
    } else this.tracker.idle(dt)

    // The tether lines from her hooves to the poi, and her hooves up holding them.
    const k = this.kaylee.root.position
    const hoofL = tmp2.copy(k).addScaledVector(UP, this.kaylee.height * 0.62).addScaledVector(this.right, -0.22).addScaledVector(this.fwd, -0.25)
    const pos = this.tether.geometry.attributes.position as BufferAttribute
    pos.setXYZ(0, hoofL.x, hoofL.y, hoofL.z)
    pos.setXYZ(1, this.poiB.x, this.poiB.y, this.poiB.z)
    const hoofR = hoofL.addScaledVector(this.right, 0.44)
    pos.setXYZ(2, hoofR.x, hoofR.y, hoofR.z)
    pos.setXYZ(3, this.poiA.x, this.poiA.y, this.poiA.z)
    pos.needsUpdate = true

    // Thrown to her over the rope (the way in): each in an arc from Kae's hands, landing in her hooves.
    const g = this.give
    if (g) {
      g.t += dt
      let landed = true
      ;[this.ballA, this.ballB].forEach((ball, n) => {
        const k0 = clamp((g.t - n * 0.22) / 0.85, 0, 1)
        const e = k0 * k0 * (3 - 2 * k0)
        ball.position.lerpVectors(g.from[n], n ? this.poiB : this.poiA, e)
        ball.position.y += Math.sin(Math.PI * k0) * 1.3
        if (k0 < 1) landed = false
      })
      if (landed) {
        this.give = null
        this.ribA.clear()
        this.ribB.clear()
        sfx.jingle()
        this.sparkle.burst(this.poiA.x, this.poiA.y, this.poiA.z, 14, 1.6, 1.4, 0.1)
      }
    }
  }
  private onLoop(r: number) {
    this.loops++
    this.counts.loops++
    sfx.whoosh(0.5)
    // The fireflies on her lights: one twinkles; a big circle and they all swirl up.
    this.story.loop(r >= COPY.bigR)
    if (r >= COPY.bigR) {
      // A big circle: the dancers answer with a ring of fire.
      this.dancers.forEach((d) => {
        d.ring = 1
        d.ringR = clamp(r * 1.1, 0.8, 1.6)
        d.ringT = 0
      })
      this.counts.rings++
      sfx.drum(true)
      if (this.phase === 'twirl') this.cheer()
    }
    if (this.phase === 'gifts') this.nextGift()
    else if (this.phase === 'big' && r >= BIG.r * BIG.need) this.bigFinish()
    else if (this.phase === 'big') {
      // Not big enough yet: the ring pulses bigger, a little sparkle.
      const p = this.planePoint(0, 0, tmp)
      this.sparkle.burst(p.x, p.y, p.z, 8, 1, 1, 0.1)
    }
  }

  // ---------------------------------------------------------------- the dancers and the beach

  private dance(dt: number, t: number) {
    const staged = this.staged
    // The drum keeps time while they dance; on her loops it booms.
    this.beatT += dt
    const beat = 60 / COPY.bpm
    if (this.beatT >= beat && !staged) {
      this.beatT -= beat
      this.beats++
      sfx.drum(this.beats % 4 === 0)
      this.drumHit = Math.max(this.drumHit, 0.5)
    }
    this.drumHit = Math.max(0, this.drumHit - dt * 3)
    this.drumG.scale.set(1 + this.drumHit * 0.12, 1 - this.drumHit * 0.1, 1 + this.drumHit * 0.12)

    const active = t - this.lastDraw < 0.6
    const wantSpin = active ? clamp(this.tracker.spin * COPY.speed, COPY.min, COPY.max) : COPY.min + 1.5
    const wantR = active ? clamp(0.28 + this.tracker.size * 0.45, 0.3, 0.75) : 0.42
    const n = tmp.copy(this.fwd).negate()
    this.dancers.forEach((d, i) => {
      d.spin += (wantSpin - d.spin) * damp(dt, COPY.catchUp)
      d.r += (wantR - d.r) * damp(dt, COPY.catchUp)
      d.theta += d.spin * dt
      if (d.ring > 0) {
        d.ringT += dt
        if (d.ringT > 1.3) d.ring = Math.max(0, d.ring - dt * 2)
      }
      const rig = d.rig
      const p = rig.root.position
      const ringK = staged ? 0 : d.ring
      let hy = 0
      d.up += (d.pose.up - d.up) * damp(dt, 7)
      d.bow += (d.pose.bow - d.bow) * damp(dt, 7)
      d.wai += (d.pose.wai - d.wai) * damp(dt, 7)
      if (staged) {
        // In a film they act (story.ts): arms as the story asks (up holding the poi high, out for a bow, together
        // for a wai), then the Islander's own life on top (its droop, faces, hops, a wave).
        const up = d.up * (1 - d.wai)
        rig.armL.rotation.set(-0.3 * up - 1.75 * d.wai, 0, -1.9 * up - 0.9 * d.bow + 0.5 * d.wai)
        rig.armR.rotation.set(-0.3 * up - 1.75 * d.wai, 0, 1.9 * up + 0.9 * d.bow - 0.5 * d.wai)
        d.who.update(dt, t)
        // (They pivot at the feet, so a small lean is plenty.)
        rig.body.rotation.x += d.bow * 0.36 + d.wai * 0.13
        rig.head.rotation.x += d.bow * 0.3 + d.wai * 0.2
      } else {
        // Dancing: their own blinks and mouths, then the dance on top. A sway to the beat, a hop when they cheer.
        d.who.update(dt, t)
        const s = t * 5 + i * 1.7
        if (d.hop > 0) {
          d.hop += dt / 0.55
          hy = Math.sin(Math.PI * Math.min(1, d.hop)) * 0.35
          if (d.hop >= 1) d.hop = 0
        }
        rig.body.rotation.z = Math.sin(s * 0.5) * 0.12
        rig.body.position.y = Math.abs(Math.sin(s * 0.5)) * 0.04 + hy
        rig.head.rotation.y = Math.sin(s * 0.25) * 0.3
        // Their poi on chains: a circle round each hand (a butterfly), or one big ring over their head (the ring of fire).
        rig.armL.rotation.set(-1.25 - ringK * 1.0 + Math.sin(d.theta) * 0.25 * (1 - ringK), 0, -0.45)
        rig.armR.rotation.set(-1.25 - ringK * 1.0 - Math.sin(d.theta) * 0.25 * (1 - ringK), 0, 0.45)
      }
      d.shadow.position.set(p.x, d.shadow.position.y, p.z)
      rig.root.updateMatrixWorld(true)
      const c = tmp2.copy(p).addScaledVector(UP, 0.78 * rig.height + hy).addScaledVector(this.fwd, -0.35)
      const fl0 = 0.85 + Math.sin(t * 11 + i * 2) * 0.08 + Math.sin(t * 27 + i) * 0.07
      d.balls.forEach((ball, k) => {
        const pi = i * 2 + k
        const look = POI_LOOK[POI_FLY[pi]]
        const sign = k ? -1 : 1
        const arm = k ? rig.armR : rig.armL
        const hand = d.hands[k].copy(arm.localToWorld(tmp3.set((k ? 1 : -1) * HAND.x * rig.height, HAND.y * rig.height, HAND.z * rig.height)))
        if (staged) {
          // Hanging from the hand on its chain, swaying a little.
          ball.position.copy(hand).addScaledVector(this.right, Math.sin(t * 2.1 + pi * 1.3) * 0.035 + (k ? 0.05 : -0.05))
          ball.position.y -= 0.3
        } else {
          const a = d.theta * sign + (k ? Math.PI : 0)
          // Butterfly: round the hand.
          const bx = Math.sin(a) * d.r
          const by = Math.cos(a) * d.r
          // The ring: one big circle over the head.
          const ra = d.theta * 1.3 + k * Math.PI
          tmp.copy(c).addScaledVector(this.right, Math.sin(ra) * d.ringR).addScaledVector(UP, 0.35 + Math.cos(ra) * d.ringR)
          ball.position.copy(hand).addScaledVector(this.right, bx).addScaledVector(UP, by).lerp(tmp, ringK)
        }
        this.chain(pi * LINKS, hand, ball.position)
        // Its fire, in the color of the firefly that lit it (dark until one has): the flame catching with a little
        // leap, its ribbon, its glow, its light on the sand round their feet (brighter with the ring).
        if (this.lit[pi] && this.litK[pi] < 1) this.litK[pi] = Math.min(1, this.litK[pi] + dt / 0.5)
        const lk = this.poiShown ? this.litK[pi] : 0
        const tr = d.trails[k]
        if (lk > 0) {
          const pop = lk < 1 ? lk * (1.5 - 0.5 * lk) * (1 + 0.5 * Math.sin(Math.PI * lk)) : 1
          this.fireball(ball.position, d.prev[k], dt, (1 + ringK * 0.3) * pop, this.poiFire[pi])
          this.halos.add(ball.position, 1.25, look.pool, 0.3 * lk)
          this.pools.add(tmp3.copy(p).setY(p.y + 0.04), 5 + ringK * 2, look.pool, (0.3 + ringK * 0.15) * LOOK.firelight * fl0 * lk)
          tr.life = 0.3 + ringK * 0.7
          tr.width = 0.1 + ringK * 0.05
          if (!staged) tr.push(ball.position, t, 0.02)
          if (Math.random() < (staged ? 0.05 : 0.12 + ringK * 0.3)) this.embers.emit(ball.position.x, ball.position.y + 0.1, ball.position.z, (Math.random() - 0.5) * 0.4, 0.5, (Math.random() - 0.5) * 0.4, 0.6, 0.06)
        }
        d.prev[k].copy(ball.position)
        tr.update(t, n)
      })
    })
    this.chains.count = LOOK.chain && this.poiShown ? this.dancers.length * 2 * LINKS : 0
    this.chains.instanceMatrix.needsUpdate = true
  }

  /** A ball of fire at `p` (it was at `prev` a frame ago): its flame streams back from where it's going and up. */
  private fireball(p: Vector3, prev: Vector3, dt: number, size: number, fire = this.fire) {
    const F = LOOK.flame * size
    // (Its own vector: `p` may be the shared tmp.)
    const v = this.fireV.subVectors(p, prev).divideScalar(Math.max(dt, 1 / 120))
    const vx = v.dot(this.right)
    const vy = v.y
    const speed = prev.lengthSq() === 0 ? 0 : Math.min(Math.hypot(vx, vy), 14)
    // Back from the motion, and fire rises: the faster, the more it streams.
    const dx = -vx * 0.14
    const dy = -vy * 0.14 + 1
    const lean = Math.atan2(-dx, dy)
    const w = 0.42 * F
    fire.add(p, w, w * (1.1 + Math.min(1.4, speed * 0.16)), lean, (p.x * 3.1 + p.z * 1.7) % 1)
  }

  /** The links of a chain from `a` (the hand) to `b` (the wick), each turned 90° to the last. */
  private chain(i0: number, a: Vector3, b: Vector3) {
    const m = this.chainObj
    tmp.subVectors(b, a)
    const len = tmp.length()
    tmp.divideScalar(len || 1)
    tmpQ.setFromUnitVectors(UP, tmp)
    for (let j = 0; j < LINKS; j++) {
      m.position.copy(a).addScaledVector(tmp, ((j + 0.5) / LINKS) * len)
      m.quaternion.copy(tmpQ)
      m.rotateY(j % 2 ? Math.PI / 2 : 0)
      // (A long chain, in the ring of fire, shows gaps between its links: stretched to fill it they made a white bar.)
      m.scale.set(1, clamp(len / LINKS / 0.04, 1, 1.5), 1)
      m.updateMatrix()
      this.chains.setMatrixAt(i0 + j, m.matrix)
    }
  }
  private chainObj = new Object3D()
  private fireV = new Vector3()

  /** Her shapes in the sky: paper lanterns drifting up and away, bobbing, glowing softly from the light inside. */
  private drawLanterns(dt: number, t: number) {
    const o = this.lanternObj
    let n = 0
    for (const l of this.lanterns) {
      l.t += dt
      const k = Math.min(1, l.t / 6)
      const e = 1 - (1 - k) * (1 - k)
      const base = tmp2.copy(l.from).lerp(l.to, e)
      // Bigger as they go, so the shape still reads far away; they loosen a little as they rise.
      const grow = 1 + (l.g - 1) * e
      const sz = 1.5 * (l.k + (1 - l.k) * e) * (1 + e * 1.1)
      l.pts.forEach((q, i) => {
        if (n >= this.lanternBody.instanceMatrix.count) return
        const sd = l.seed + i * 1.37
        o.position
          .copy(base)
          .addScaledVector(q, grow)
          .add(tmp.set(Math.sin(t * 0.6 + sd) * 0.12 * e, Math.sin(t * 1.1 + sd * 2) * 0.06 + Math.sin(sd) * 0.1 * e, 0))
        o.rotation.set(Math.sin(t * 0.9 + sd) * 0.12, 0, Math.sin(t * 0.7 + sd) * 0.12)
        o.scale.setScalar(sz)
        o.updateMatrix()
        this.lanternBody.setMatrixAt(n, o.matrix)
        this.lanternBody.setColorAt(n, tmpC.set(l.color))
        n++
        // The soft glow round the paper, and the little flame's light at its bottom.
        const flick = 0.85 + Math.sin(t * 6 + sd * 3) * 0.08 + Math.sin(t * 13 + sd) * 0.05
        this.halos.add(o.position, 1.0 * sz, l.color, 0.42 * flick)
        this.halos.add(tmp.copy(o.position).setY(o.position.y - 0.05 * sz), 0.32 * sz, '#FFF0C0', 0.8 * flick)
      })
    }
    this.lanternBody.count = n
    this.lanternBody.instanceMatrix.needsUpdate = true
    if (this.lanternBody.instanceColor) this.lanternBody.instanceColor.needsUpdate = true
  }
  private lanternObj = new Object3D()

  private life(dt: number, t: number) {
    // Kaylee turns a little toward her poi and holds her hooves up. (Before she has them, in the way in, the three of
    // them watch the dancers.)
    const lit = this.hasLights && !this.give
    const a = lit ? this.poiA : tmp.copy(this.dancers[0].rig.root.position).lerp(this.dancers[1].rig.root.position, 0.5).setY(this.O.y - 0.5)
    this.kaylee.lookAt(a.x, a.y, a.z)
    this.kaylee.update(dt, t)
    const kp = this.kaylee.root.position
    this.kShadow.position.set(kp.x, this.kShadow.position.y, kp.z)
    if (!lit) {
      const r = this.kaylee.rig
      r.armR.rotation.set(0, 0, 0)
      r.armL.rotation.set(0, 0, 0)
    } else if (!this.kaylee.showingOff) {
      const r = this.kaylee.rig
      const la = this.planeLocal(this.poiA)
      const lb = this.planeLocal(this.poiB)
      const up = (y: number) => clamp(1.25 + y * 0.45, 0.8, 2.6)
      r.armR.rotation.set(-0.25 - clamp(la.x, 0, 2) * 0.25, 0, up(la.y))
      r.armL.rotation.set(-0.25 - clamp(-lb.x, 0, 2) * 0.25, 0, -up(lb.y))
    }
    // Mom and Dad watch the dancers (and her ribbons); Dad dances once his flag's surprise comes.
    this.ji.lookAt(a.x, a.y, a.z)
    this.nick.lookAt(a.x, a.y, a.z)
    this.ji.update(dt, t)
    this.nick.update(dt, t)
    if (this.dancing) {
      const n = this.nick.rig
      const s = t * (Math.PI * 2 * (COPY.bpm / 60)) * 0.5
      n.body.rotation.z = Math.sin(s) * 0.22
      n.body.position.y = Math.abs(Math.sin(s)) * 0.12
      n.armL.rotation.set(-2.4 + Math.sin(s) * 0.4, 0, 0.5)
      n.armR.rotation.set(-2.4 - Math.sin(s) * 0.4, 0, -0.5)
    }
    // The finish's surprises.
    for (const g of this.gifts) {
      g.t += dt
      const pop = clamp(g.t / 0.5, 0, 1)
      if (g.id === 'sandcastle') g.root.scale.setScalar(pop < 1 ? Math.max(0.001, pop * (1.25 - 0.25 * pop)) : 1)
    }
    this.castleCandles.forEach((c, i) => {
      // A candle flame on each tower, and its little pool of light.
      ;(c.material as MeshBasicMaterial).opacity = 0.6 + Math.sin(t * 23 + i * 2) * 0.2
      const p = c.getWorldPosition(tmp)
      this.fire.add(p, 0.16, 0.24, 0, i * 0.31 + 0.5)
      this.halos.add(p.setY(p.y + 0.06), 0.9, '#FFB060', 0.5)
    })
    if (this.ski) {
      // Back and forth past the beach, its lights and its wake.
      const sk = this.ski
      sk.s += dt * 0.09
      const ph = (Math.sin(sk.s * Math.PI * 2 - Math.PI / 2) + 1) / 2
      const u = -32 + ph * 54
      const dir = Math.cos(sk.s * Math.PI * 2 - Math.PI / 2) >= 0 ? 1 : -1
      const p = this.L(u, 2.2 + Math.sin(sk.s * 9) * 0.3)
      sk.root.position.set(p.x, Math.max(0, this.isl.lagoon.heightAt(p.x, p.z, t, 10)) + 0.05, p.z)
      sk.root.rotation.y = Math.atan2(BAY.t.x * dir, BAY.t.z * dir)
      sk.root.rotation.z = Math.sin(t * 3) * 0.06
      sk.wake.push(sk.root.position.clone().setY(0.12), t, 0.05)
      sk.wake.update(t, UP)
      // Its engine, louder as it passes in front of her.
      sfx.jetski(clamp(1 - Math.abs(u - KAY.u) / 27, 0, 1))
    }
    for (const f of this.fish) {
      f.s += dt * f.speed
      const c = this.gifts.find((g) => g.id === 'snorkel')!.root.position
      const x = c.x + Math.sin(f.s) * f.r * 1.6
      const z = c.z + Math.cos(f.s) * f.r * 0.25
      f.jump -= dt
      let y = -0.15
      if (f.jump < 0) {
        // A little leap out of the waves now and then.
        const k = -f.jump / 0.8
        y = -0.15 + Math.sin(Math.PI * Math.min(1, k)) * 1.1
        if (k >= 1) {
          f.jump = 2.5 + Math.random() * 3.5
          sfx.plop()
          this.sparkle.burst(x, 0.1, z, 6, 1, 1.5, 0.08)
        }
      }
      f.root.position.set(x - c.x, y, z - c.z)
      f.root.rotation.y = f.s * Math.sign(f.speed) + (f.speed > 0 ? Math.PI / 2 : -Math.PI / 2)
      ;(f.glow.material as MeshBasicMaterial).opacity = 0.45 + Math.sin(t * 3 + f.r) * 0.2
    }
    // The ring of fire.
    const F = LOOK.flame
    for (let i = 0; i < RING.n; i++) {
      if (this.flameK[i] <= 0) continue
      this.flameK[i] = Math.min(1, this.flameK[i] + dt * 3)
      const e = this.flameK[i]
      const p = this.ringPoint(i, tmp3)
      const fl = 0.85 + Math.sin(t * 7 + i * 1.7) * 0.15
      const w = (i % 2 ? 0.95 : 1.15) * e * F
      this.pools.add(tmp.copy(p).setY(p.y + 0.04), 3.2 * e, '#FF7A30', 0.42 * LOOK.firelight * fl)
      p.y += 0.22 * w
      this.fire.add(p, w, w * 1.5 * fl, Math.sin(t * 1.3 + i) * 0.06, i * 0.618)
      if (Math.random() < 0.04) this.embers.emit(p.x, p.y + 1, p.z, 0, 0.8, 0, 0.9, 0.09)
    }
    // The dots she draws over twinkle; the big ring breathes.
    if (this.guide.count) {
      const m = new Object3D()
      this.guidePts.forEach((q, i) => {
        this.guidePoint(q, m.position)
        const tw = this.hit[i] ? 1.5 : 1 + Math.sin(t * 5 + i * 0.7) * 0.2
        m.scale.setScalar(tw * this.dotK * (this.phase === 'big' ? 1.3 : 1))
        m.updateMatrix()
        this.guide.setMatrixAt(i, m.matrix)
      })
      this.guide.instanceMatrix.needsUpdate = true
    }
    for (const f of this.faces) f.update(dt)
    if (!this.films.on) this.stuck()
  }

  // ---------------------------------------------------------------- her finger

  private toScreen(v: Vector3) {
    const p = v.clone().project(this.rig.camera)
    return { x: ((p.x + 1) / 2) * this.w, y: ((1 - p.y) / 2) * this.h, z: p.z }
  }
  /** Her finger on the drawing plane, kept within reach. */
  private fingerPlane(x: number, y: number) {
    this.raycaster.setFromCamera(new Vector2((x / this.w) * 2 - 1, -(y / this.h) * 2 + 1), this.rig.camera)
    const hitP = this.raycaster.ray.intersectPlane(this.plane, tmp)
    if (!hitP) return null
    const l = this.planeLocal(hitP)
    // Within reach, and always as far as the dots she's drawing over (the shapes sit up in the sky).
    let x0 = -POI.reachW
    let x1 = POI.reachW
    let y1 = POI.reachH
    if (this.guide.count) {
      const g = this.guideSize * 1.3
      x0 = Math.min(x0, this.guideC.x - g)
      x1 = Math.max(x1, this.guideC.x + g)
      y1 = Math.max(y1, this.guideC.y + g)
    }
    return this.planePoint(clamp(l.x, x0, x1), clamp(l.y, -1.3, y1), new Vector3())
  }

  pointerDown(x: number, y: number, id?: string) {
    if (this.films.on || !this.hasLights) return
    this.lastTouch = this.time
    // On the open sky or the sand she draws at once; on a thing (a dancer, Mom) only once she moves.
    this.finger = { x, y, id, moved: false, drawing: !id, downX: x, downY: y }
    if (!id) this.startDraw()
  }
  private startDraw() {
    this.counts.draws++
    this.tracker.reset()
    sfx.jingle()
  }
  pointerMove(x: number, y: number, downX: number, downY: number, held: boolean) {
    const f = this.finger
    if (!held || !f) return
    this.lastTouch = this.time
    f.x = x
    f.y = y
    if (!f.moved && Math.hypot(x - downX, y - downY) > 12) {
      f.moved = true
      if (!f.drawing) {
        f.drawing = true
        this.startDraw()
      }
    }
  }
  pointerUp() {
    this.finger = null
  }

  tap(x: number, y: number, id?: string) {
    if (this.films.on || !this.hasLights) return
    this.lastTouch = this.time
    this.counts.taps++
    if (id) return this.poke(id)
    if (this.phase === 'fireworks') {
      // A firework wherever she taps the sky.
      this.raycaster.setFromCamera(new Vector2((x / this.w) * 2 - 1, -(y / this.h) * 2 + 1), this.rig.camera)
      const to = this.raycaster.ray.at(45, new Vector3())
      to.y = Math.max(8, to.y)
      this.rocket(to)
      return
    }
    // A tap in the air: her poi jingle and sparkle.
    sfx.jingle()
    this.sparkle.burst(this.poiA.x, this.poiA.y, this.poiA.z, 10, 1.4, 1.4, 0.1)
  }

  private poke(id: string) {
    this.counts.pokes++
    if (id === 'kaylee') {
      this.kaylee.react('hop')
      sfx.boing()
    } else if (id === 'family:nick') {
      this.nick.react('hop')
      sfx.haha()
      this.say(S.nickTap[this.talk.nick++ % S.nickTap.length])
    } else if (id === 'family:ji') {
      this.ji.react('wave')
      sfx.giggle()
      this.say(S.jiTap[this.talk.ji++ % S.jiTap.length])
    } else if (id.startsWith('dancer:')) {
      // A dancer swings a ring of fire for her.
      const i = +id.slice(7)
      const d = this.dancers[i]
      d.ring = 1
      d.ringR = 1.3
      d.ringT = 0
      d.hop = 0.001
      sfx.whoomp()
      sfx.tukkae()
      const mine = i ? S.dancer.kae : S.dancer.tuk
      this.say(mine[this.talk.dancer++ % mine.length])
    } else if (id === 'drum') {
      this.drumHit = 1
      sfx.drum(true)
      this.dancers.forEach((d) => (d.hop = 0.001))
    }
  }

  private say(l: Line) {
    this.said = { text: typeof l === 'string' ? l : l.text, at: this.time }
    this.events.say?.(l)
  }
  /** A big loop of hers in the twirl: the dancers cheer now and then; the first time, Sparkle's lesson. */
  private cheer() {
    if (!this.talk.grownups) {
      this.talk.grownups = true
      this.lastCheer = this.time
      return this.say(S.grownups)
    }
    if (this.time - this.lastCheer < 7) return
    this.lastCheer = this.time
    this.say(S.big[this.talk.big++ % S.big.length])
  }
  /** After a while with nothing done, Sparkle says what to do (spendHint: shown first, said at most twice a visit). */
  private stuck() {
    if (this.finger || this.phase === 'intro' || this.phase === 'show' || this.phase === 'lift' || this.phase === 'ring') return
    if (this.time - this.lastTouch < SAY_S || this.time - this.lastSay < SAY_S) return
    this.lastSay = this.time
    const l = this.phase === 'trace' ? S.hint.dots : this.phase === 'gifts' ? S.hint.loops : this.phase === 'big' ? S.hint.giant : this.phase === 'fireworks' ? S.hint.sky : S.hint.twirl
    if (spendHint(l)) this.say(l)
  }

  // ---------------------------------------------------------------- camera

  private shot(): Shot {
    // From the shallows, looking up the beach at her face, the dancers either side, the lanterns and the bar behind
    // her and the sky above for her ribbons, the lanterns of light and the fireworks.
    const c = this.L(KAY.u, KAY.v + 2.6)
    c.y += 1.9
    const b = this.tall ? CAM.tallBox : CAM.box
    const half = this.tall ? new Vector3(b, 2.8, 3.6) : new Vector3(b, 2, 3.6)
    return { center: c, half, yaw: SEAWARD * TO_DEG, pitch: CAM.pitch, follow: true, minDist: 6, maxDist: 40 }
  }

  render() {
    this.bars.render(this.renderer, this.scene, this.rig.camera, this.w, this.h)
    this.stats.calls = this.renderer.info.render.calls
    this.stats.tris = this.renderer.info.render.triangles
    if (this.snapPending && this.phaseT > 1.6 && !this.films.on && this.bars.amount < 0.01) {
      // The photo of the fireworks (for Agong's wall, if there's no sunset photo). The way home comes after the
      // dancers' thank you (goHome).
      this.snapPending = false
      this.photo = this.renderer.domElement.toDataURL('image/jpeg', 0.8)
      if (this.thanked) this.events.done(this.photo)
    }
  }

  /** The pressing finger: drawing a little circle before she's touched, along the dots she hasn't lit when stuck. */
  private drawHint(t: number) {
    const el = this.hintEl
    if (!el) return
    let at: Vector3 | null = null
    const idle = !this.finger && t - this.lastTouch > HINT_S
    if (this.films.on || this.phase === 'film') at = null
    else if ((this.phase === 'twirl' || this.phase === 'intro' || this.phase === 'gifts') && (idle || this.counts.draws === 0) && this.phaseT > 1.5) {
      const a = t * 3
      at = this.planePoint(Math.sin(a) * 0.7, Math.cos(a) * 0.7)
    } else if ((this.phase === 'trace' && (idle || t - this.lastHit > SHAPE.stuck * 0.7)) || (this.phase === 'big' && idle)) {
      // Round the dots she still needs, one after another.
      const left = this.guidePts.map((q, i) => (this.hit[i] ? null : q)).filter((q): q is Pt => !!q)
      if (left.length) {
        const q = left[Math.floor(t * 4) % left.length]
        at = this.guidePoint(q)
      }
    }
    const want = at ? '' : 'none'
    if (el.style.display !== want) el.style.display = want
    if (!at) return
    const s = this.toScreen(at)
    el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`
  }

  // ---------------------------------------------------------------- tap targets

  placeAnchors() {
    const min = Math.min(this.w, this.h) < 500 ? 64 : 88
    const place = (el: HTMLElement, base: Vector3 | null, height: number, scale = 1.2) => {
      let spot: { x: number; y: number; size: number } | null = null
      if (base) {
        const c = this.toScreen(tmp.copy(base).setY(base.y + height * 0.5))
        const top = this.toScreen(tmp2.copy(base).setY(base.y + height))
        if (c.z < 1) spot = { x: c.x, y: c.y, size: Math.max(min, Math.min(this.w * 0.2, Math.abs(c.y - top.y) * 2 * scale)) }
      }
      const show = !!spot && spot.x > -spot.size / 2 && spot.x < this.w + spot.size / 2 && spot.y > -spot.size / 2 && spot.y < this.h + spot.size / 2
      if (show && spot) {
        el.style.transform = `translate3d(${(spot.x - spot.size / 2).toFixed(1)}px, ${(spot.y - spot.size / 2).toFixed(1)}px, 0)`
        el.style.width = el.style.height = `${spot.size.toFixed(0)}px`
      }
      const want = show ? '' : 'none'
      if (el.style.display !== want) el.style.display = want
    }
    const v = new Vector3()
    // (During a film the world takes no taps: its tap targets are away.)
    const off = this.films.on || this.phase === 'film'
    for (const [id, el] of this.anchorEls) {
      if (off) place(el, null, 0)
      else if (id === 'kaylee') place(el, this.kaylee.root.getWorldPosition(v), this.kaylee.height * 0.8, 0.8)
      else if (id === 'family:nick') place(el, this.nick.root.getWorldPosition(v), this.nick.height * (this.dancing ? 0.9 : 0.6), 0.9)
      else if (id === 'family:ji') place(el, this.ji.root.getWorldPosition(v), this.ji.height * 0.6, 0.9)
      else if (id.startsWith('dancer:')) {
        const d = this.dancers[+id.slice(7)]
        place(el, d.rig.root.getWorldPosition(v), d.rig.height * 0.8, 0.8)
      } else if (id === 'drum') place(el, this.drumG.position, 0.7, 1.2)
      el.style.zIndex = id === 'kaylee' ? '3' : '1'
    }
  }

  // ---------------------------------------------------------------- QA

  qa() {
    const sc = (p: Vector3) => (({ x, y }) => ({ x: Math.round(x), y: Math.round(y) }))(this.toScreen(p))
    const o = sc(this.O)
    const edge = sc(this.planePoint(1, 0))
    return {
      section: 'fireshow',
      round: this.round,
      phase: this.phase,
      // The film and beat on screen, and the films played to the end or skipped.
      film: this.films.now,
      films: { done: this.films.done, skipped: this.films.skipped },
      // The story: which poi burn (Tuk's two, then Kae's), her lights, what each firefly is doing, the heart (0..1).
      poiLit: this.lit,
      lights: this.hasLights && !this.give,
      staged: this.staged,
      home: this.thanked,
      ...this.story.qa(),
      roundLoops: this.loops,
      shape: this.phase === 'show' || this.phase === 'trace' ? this.shapeId : null,
      lit: this.hit.filter(Boolean).length,
      dotsShown: this.guide.count,
      giftsIn: this.gifts.map((g) => g.id),
      waiting: this.giftQueue,
      flames: this.flameK.filter((v) => v > 0).length,
      lanterns: this.lanterns.length,
      spin: +this.tracker.spin.toFixed(1),
      dancerSpin: +this.dancers[0].spin.toFixed(1),
      bubble: this.said && this.time - this.said.at < 3 ? this.said.text : null,
      // Her drawing plane on screen (its middle, and pixels per meter), for scripts that draw.
      plane: { x: o.x, y: o.y, ppm: Math.abs(edge.x - o.x) },
      shapeSize: this.guideSize,
      // The dots on screen (the shape's box, and each dot still to light, in order round it), for scripts that draw.
      guideBox: this.guide.count ? this.guideBox() : null,
      dotsLeft: this.guide.count ? this.guidePts.flatMap((q, i) => (this.hit[i] ? [] : [sc(this.guidePoint(q))])) : [],
      bigR: BIG.r,
      kaylee: sc(this.kaylee.root.position.clone().setY(this.kaylee.root.position.y + 0.6)),
      ...this.counts,
    }
  }
  private guideBox() {
    let x0 = Infinity
    let y0 = Infinity
    let x1 = -Infinity
    let y1 = -Infinity
    for (const q of this.guidePts) {
      const s = this.toScreen(this.guidePoint(q, tmp))
      x0 = Math.min(x0, s.x)
      y0 = Math.min(y0, s.y)
      x1 = Math.max(x1, s.x)
      y1 = Math.max(y1, s.y)
    }
    return { x: Math.round(x0), y: Math.round(y0), w: Math.round(x1 - x0), h: Math.round(y1 - y0) }
  }
  memory() {
    return { ...this.renderer.info.memory }
  }
  dispose() {
    this.unwatch()
    this.guide.dispose()
    this.chains.dispose()
    this.lanternBody.dispose()
    this.scene.clear()
    this.bag.dispose()
  }
}


// A chapter of the story as a snow globe: a glass ball on a little base with its friend alive inside, standing on the
// Earth at its stop (trail.ts places them). It is the button: she taps the friend she wants to visit. Three looks tell
// her where she is without a word: `done` (a gold base, and a stamp from Hub.tsx), `next` (a pink base, a gold glow, it
// breathes and snows), and `later` (the glass is frosted over; the friend is a shape in the white until it's their turn).
// Built 1 round (the glass is a unit ball); the trail scales it. It lights itself, so it stays bright in the polar night.
import { BackSide, BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Points, PointsMaterial, ShaderMaterial, SphereGeometry } from 'three'
import { clamp, smooth, wobble } from '../../../../sdk'
import { buildAnimal, type Rig } from '../../../engine3d/characters/animal'
import { FaceLife } from '../../../engine3d/characters/face'
import type { Bag } from '../../../engine3d/dispose'
import { bake, merge, P, solid } from '../../../engine3d/geo'
import { radialAlpha, softTexture } from '../../../engine3d/softTexture'
import { PAL } from '../../../engine3d/toon'
import { POLES_LOOKS, type PolesFriend } from '../characters/looks'
import { Narwhal, rng } from '../story/props'

export type StopState = 'done' | 'next' | 'later'

/** The snow's top inside the glass, and how round the ball is there. */
const FLOOR = -0.42
const FLOOR_R = Math.sqrt(1 - FLOOR * FLOOR) * 0.96
const FLAKES = 46

/** What's inside each one: the friend, the air behind them, what they stand on. */
interface Scene {
  friend: PolesFriend | 'nari'
  height: number
  sky: [top: string, low: string]
  ground: string
  /** The bits of scenery round them. */
  set: () => BufferGeometry[]
}
const pine = (x: number, z: number, s: number) => [
  P.cyl(0.035 * s, 0.045 * s, 0.16 * s, '#B08968', { at: [x, FLOOR + 0.06 * s, z] }, 8),
  ...[0, 1, 2].map((i) => P.cone((0.24 - i * 0.055) * s, 0.3 * s, i === 2 ? '#F4FBFF' : '#7FCDB4', { at: [x, FLOOR + (0.24 + i * 0.17) * s, z] }, 12)),
]
const hill = (x: number, z: number, r: number, h: number, c = '#FFFFFF') => P.sphere(r, c, { at: [x, FLOOR - 0.02, z], scale: [1, h / r, 0.8] }, 18)
const SCENES: Record<string, Scene> = {
  // Ice Floe Hop: Pola on her floe, the blue sea round it.
  floe: { friend: 'pola', height: 1.12, sky: ['#7CC4F7', '#DDF3FF'], ground: '#6EC3EE', set: () => [P.cyl(0.58, 0.54, 0.1, '#FFFFFF', { at: [0, FLOOR + 0.03, 0.04] }, 9), P.cyl(0.17, 0.15, 0.07, '#F4FBFF', { at: [-0.66, FLOOR + 0.02, 0.28] }, 7), P.cyl(0.13, 0.11, 0.07, '#F4FBFF', { at: [0.7, FLOOR + 0.02, 0.2] }, 7)] },
  // Narwhal Ride: Nari up out of the sea.
  narwhal: { friend: 'nari', height: 1, sky: ['#8C9BF0', '#E3E0FF'], ground: '#56B4E4', set: () => [P.cone(0.2, 0.42, '#EAF5FF', { at: [-0.62, FLOOR + 0.16, -0.3] }, 6), P.cone(0.15, 0.3, '#D3EAFB', { at: [0.62, FLOOR + 0.12, -0.36] }, 5)] },
  // Snow Coats: the fox in his white coat, by the snowy pines.
  coats: { friend: 'snowfox', height: 1.02, sky: ['#B08CEB', '#FFDCEC'], ground: '#FFFFFF', set: () => [...pine(-0.56, -0.28, 1.15), ...pine(0.6, -0.34, 0.95), hill(0.1, -0.45, 0.5, 0.16, '#F1ECFF')] },
  // Penguin Slide: an Adelie at the top of the snowy slope.
  slide: { friend: 'adelie', height: 1.02, sky: ['#FF9CC6', '#FFE9F1'], ground: '#FFFFFF', set: () => [hill(-0.5, -0.35, 0.42, 0.5), hill(0.55, -0.4, 0.36, 0.36, '#F3EEFF')] },
  // Home: Papa, waiting under the evening sky.
  night: { friend: 'papa', height: 1.2, sky: ['#5B55B8', '#FFB9D2'], ground: '#FFFFFF', set: () => [hill(-0.6, -0.3, 0.34, 0.24, '#EFEAFF'), hill(0.62, -0.3, 0.34, 0.3, '#EFEAFF')] },
}

const BASE = { done: { wood: '#FF8FB8', band: PAL.gold }, next: { wood: PAL.hotpink, band: PAL.gold }, later: { wood: '#CFC3F5', band: '#F4EFFF' } } as const

const glassVertex = /* glsl */ `
  varying vec3 vN;
  varying vec3 vP;
  void main() {
    vN = normalize(normalMatrix * normal);
    vP = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
// The glass: nearly clear in the middle, milky toward its edge, a window's shine up on the left and a little one across
// from it. Frost grows in from the edge until the friend is only a shape in the white.
const glassFragment = /* glsl */ `
  uniform float uFrost;
  uniform vec3 uRim;
  varying vec3 vN;
  varying vec3 vP;
  void main() {
    vec3 n = normalize(vN);
    float edge = 1.0 - clamp(n.z, 0.0, 1.0);
    float rim = smoothstep(0.35, 1.0, edge);
    float shine = smoothstep(0.93, 0.965, dot(n, normalize(vec3(-0.52, 0.56, 0.65))));
    float spark = smoothstep(0.985, 0.993, dot(n, normalize(vec3(0.58, -0.3, 0.72))));
    float flower = 0.5 + 0.5 * sin(vP.x * 9.0 + sin(vP.y * 7.0) * 2.0) * sin(vP.y * 10.0 + sin(vP.x * 6.0) * 2.0);
    float frost = uFrost * clamp(0.6 + 0.3 * edge + 0.12 * flower, 0.0, 0.94);
    vec3 col = mix(uRim, vec3(0.95, 0.975, 1.0), clamp(frost * 1.4, 0.0, 1.0));
    float a = max(rim * 0.72, frost);
    float light = max(shine * 0.85, spark * 0.7);
    gl_FragColor = vec4(mix(col, vec3(1.0), light), max(a, light));
    #include <colorspace_fragment>
  }
`
const airFragment = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uLow;
  varying vec3 vP;
  void main() {
    gl_FragColor = vec4(mix(uLow, uTop, smoothstep(-0.35, 0.75, vP.y)), 1.0);
    #include <colorspace_fragment>
  }
`

export class SnowGlobe {
  /** Its middle is the glass ball's; +y up, +z toward her (the trail turns it to face the camera). */
  readonly root = new Group()
  /** Everything at the ball's own size (1 round). */
  private body = new Group()
  private inside = new Group()
  private glass: ShaderMaterial
  private rig: Rig | null = null
  private life: FaceLife | null = null
  private nari: Narwhal | null = null
  private flakes: Points
  private flakePos: Float32Array
  private flakeSeed: number[] = []
  private glow: Mesh | null = null
  private frost: number
  private frostGoal: number
  private shakeT = -1
  private hopT = -1
  /** How stirred up the snow is (1 just after a shake). */
  private stir = 0.15

  constructor(
    readonly id: string,
    readonly state: StopState,
    bag: Bag,
    /** It is thawing as she arrives: starts frosted (`thaw()` clears it). */
    frozen = false,
    /** The glass's radius on the globe. */
    size = 0.21,
  ) {
    const s = SCENES[id] ?? SCENES.floe
    this.frostGoal = state === 'later' ? 1 : 0
    this.frost = state === 'later' || frozen ? 1 : 0
    if (frozen) this.frostGoal = 1

    const c = (v: string) => ({ value: new Color(v) })
    const ball = bag.add(new SphereGeometry(1, 40, 28))
    const air = new Mesh(ball, bag.add(new ShaderMaterial({ uniforms: { uTop: c(s.sky[0]), uLow: c(s.sky[1]) }, vertexShader: glassVertex, fragmentShader: airFragment, side: BackSide })))
    air.scale.setScalar(0.985)
    // The bottom of the ball, filled to the floor, and the floor itself.
    const from = Math.acos(FLOOR)
    const fill = [bake(new SphereGeometry(0.965, 32, 10, 0, Math.PI * 2, from, Math.PI - from), s.ground), P.cyl(FLOOR_R, FLOOR_R, 0.02, s.ground, { at: [0, FLOOR, 0] }, 32), ...s.set()]
    this.inside.add(solid(merge(fill), bag, false))

    if (s.friend === 'nari') {
      this.nari = new Narwhal(bag, 0.5)
      this.nari.root.position.set(-0.14, FLOOR + 0.14, -0.16)
      this.nari.root.rotation.set(-0.1, 0.62, 0)
      this.inside.add(this.nari.root)
    } else {
      const look = POLES_LOOKS[s.friend]
      this.rig = buildAnimal({ ...look, height: s.height }, bag)
      this.rig.root.children[0].visible = false
      this.rig.root.position.set(0, FLOOR + (id === 'floe' ? 0.08 : 0.01), 0.05)
      this.life = new FaceLife(this.rig)
      this.inside.add(this.rig.root)
    }

    // The falling snow.
    const r = rng(id.length * 31 + id.charCodeAt(0))
    this.flakePos = new Float32Array(FLAKES * 3)
    for (let i = 0; i < FLAKES; i++) this.flakeSeed.push(r(), r(), r(), 0.6 + r() * 0.8)
    const geo = bag.add(new BufferGeometry())
    geo.setAttribute('position', new BufferAttribute(this.flakePos, 3))
    this.flakes = new Points(geo, bag.add(new PointsMaterial({ color: '#FFFFFF', size: 0.011, transparent: true, opacity: 0.95, depthWrite: false })))
    this.flakes.frustumCulled = false
    this.inside.add(this.flakes)

    this.glass = bag.add(new ShaderMaterial({ uniforms: { uFrost: { value: this.frost }, uRim: c(state === 'next' ? '#FFE9F4' : '#EEF6FF') }, vertexShader: glassVertex, fragmentShader: glassFragment, transparent: true, depthWrite: false }))
    const glass = new Mesh(ball, this.glass)
    glass.renderOrder = 3

    // The base: a turned wooden foot with two bands, and a heart on the front of home's.
    const b = BASE[state]
    const base = [
      P.cyl(0.66, 0.8, 0.3, b.wood, { at: [0, -0.98, 0] }, 36),
      P.cyl(0.84, 0.88, 0.12, b.wood, { at: [0, -1.17, 0] }, 36),
      P.torus(0.68, 0.055, b.band, { at: [0, -0.84, 0], rot: [Math.PI / 2, 0, 0] }),
      P.torus(0.83, 0.045, b.band, { at: [0, -1.1, 0], rot: [Math.PI / 2, 0, 0] }),
    ]
    if (id === 'night') {
      const heart = state === 'later' ? '#FFFFFF' : '#FFF0F6'
      base.push(P.sphere(0.085, heart, { at: [-0.062, -0.94, 0.77], scale: [1, 1, 0.5] }), P.sphere(0.085, heart, { at: [0.062, -0.94, 0.77], scale: [1, 1, 0.5] }), P.cone(0.128, 0.16, heart, { at: [0, -1.045, 0.78], rot: [Math.PI, 0, 0], scale: [1, 1, 0.45] }, 14))
    }

    if (state === 'next') {
      // A ring of light round the glass (clear in the middle, so the friend isn't washed out).
      // (Pixels by hand, not a canvas gradient: softTexture.ts says why.)
      const map = bag.add(softTexture(96, 96, [255, 226, 130], (x, y) => radialAlpha(Math.hypot(x - 48, y - 48), 48, [[0, 0], [0.56, 0], [0.6, 0.95], [0.72, 0.5], [1, 0]])))
      this.glow = new Mesh(bag.add(new PlaneGeometry(3.3, 3.3)), bag.add(new MeshBasicMaterial({ map, transparent: true, depthWrite: false })))
      this.glow.renderOrder = 2
      this.root.add(this.glow)
    }
    this.body.add(air, this.inside, solid(merge(base), bag, false), glass)
    this.root.add(this.body)
    this.root.scale.setScalar(size)
  }

  /** Its turn has come: the frost melts off the glass. */
  thaw() {
    this.frostGoal = 0
    this.shake()
  }

  /** A tap (or its turn): it rattles, the snow whirls up, and a friend she can see hops. */
  shake() {
    this.shakeT = 0
    this.stir = 1
    if (this.frostGoal === 0) this.hopT = 0
  }

  get busy() {
    return this.shakeT >= 0 || this.hopT >= 0 || Math.abs(this.frost - this.frostGoal) > 0.01
  }

  tick(dt: number, t: number) {
    this.frost += (this.frostGoal - this.frost) * (1 - Math.exp(-dt * 2.6))
    this.glass.uniforms.uFrost.value = this.frost
    this.life?.update(dt)
    this.nari?.update(dt, t)

    let tip = 0
    let squash = 0
    if (this.shakeT >= 0) {
      this.shakeT += dt
      tip = 0.2 * wobble(this.shakeT / 0.8, 3)
      squash = 0.07 * wobble(this.shakeT / 0.8, 2)
      if (this.shakeT > 0.8) this.shakeT = -1
    }
    const breathe = this.state === 'next' ? 0.035 * Math.sin(t * 3.4) : 0
    this.body.rotation.z = tip
    this.body.scale.set(1 + breathe + squash, 1 + breathe - squash, 1 + breathe)
    if (this.glow) this.glow.scale.setScalar(1 + 0.07 * Math.sin(t * 3.4))

    // The friend breathes, and hops and waves when the ball is shaken (the next one waves now and then by itself).
    if (this.state === 'next' && this.hopT < 0 && t % 4.2 < dt) this.hopT = 0
    let hop = 0
    let wave = 0
    if (this.hopT >= 0) {
      this.hopT += dt
      hop = Math.abs(Math.sin(clamp(this.hopT / 0.9, 0, 1) * Math.PI * 2)) * 0.13
      wave = smooth(clamp(this.hopT / 0.2, 0, 1)) * (1 - smooth(clamp((this.hopT - 1.1) / 0.3, 0, 1)))
      if (this.hopT > 1.4) this.hopT = -1
    }
    if (this.rig) {
      const bodyY = FLOOR + (this.id === 'floe' ? 0.08 : 0.01)
      this.rig.root.position.y = bodyY + hop
      this.rig.root.rotation.y = 0.12 * Math.sin(t * 0.8 + this.flakeSeed[0] * 6)
      this.rig.root.scale.set(1, 1 + 0.018 * Math.sin(t * 2.6 + this.flakeSeed[1] * 6), 1)
      this.rig.armR.rotation.z = 0.25 + wave * (1.85 + 0.35 * Math.sin(t * 15))
      this.rig.armL.rotation.z = -0.25
    } else if (this.nari) this.nari.root.position.y = FLOOR + 0.14 + hop

    // Snow: drifting down, whirling when stirred.
    this.stir += ((this.state === 'next' ? 0.3 : 0.12) - this.stir) * (1 - Math.exp(-dt * 0.9))
    for (let i = 0; i < FLAKES; i++) {
      const a = this.flakeSeed[i * 4] * Math.PI * 2 + t * (0.15 + this.stir * 2.4) * this.flakeSeed[i * 4 + 3]
      const fall = (this.flakeSeed[i * 4 + 1] + 1 - ((t * 0.07 * this.flakeSeed[i * 4 + 3]) % 1)) % 1
      const y = FLOOR + fall * (0.9 - FLOOR)
      const rad = Math.sqrt(Math.max(0, 0.86 - y * y)) * Math.sqrt(this.flakeSeed[i * 4 + 2])
      this.flakePos[i * 3] = Math.cos(a) * rad
      this.flakePos[i * 3 + 1] = y
      this.flakePos[i * 3 + 2] = Math.sin(a) * rad
    }
    this.flakes.geometry.attributes.position.needsUpdate = true
  }
}

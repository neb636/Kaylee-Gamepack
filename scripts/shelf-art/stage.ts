// The photo studio for the home screen's cards (scripts/shelf-art.mjs opens it through the dev server): one card's
// cast and props, built by the games' own builders, posed, and shot on a clear background. covers.ts says who and how.
import { Box3, DataTexture, DirectionalLight, Group, LinearFilter, Mesh, MeshBasicMaterial, MeshToonMaterial, PCFSoftShadowMap, PerspectiveCamera, Scene, SRGBColorSpace, Vector3, WebGLRenderer, type Object3D } from 'three'
import { Bag } from '../../src/world/engine3d/dispose'
import { aperture } from '../../src/world/engine3d/characters/blink'
import type { Rig } from '../../src/world/engine3d/characters/animal'
import type { Expression } from '../../src/world/engine3d/characters/expressions'
import type { Look } from '../../src/world/engine3d/characters/look'
import { applyBands, makeLights } from '../../src/world/engine3d/toon'
import { applyPose, photoFace } from '../../src/world/places/thailand/activities/boat-trip/bay/poses'
import type { PoseKind } from '../../src/world/places/thailand/activities/boat-trip/bay/part'
import { Avatar } from '../../src/world/places/thailand/characters/avatar'
import { FAMILY } from '../../src/world/places/thailand/characters/family'
import { Member } from '../../src/world/places/thailand/characters/member'
import type { Wearable } from '../../src/world/places/thailand/characters/looks'
import { parseLook, type ShowPose } from '../../src/world/places/thailand/characters/style'
import type { Pose } from '../../src/world/places/thailand/characters/types'
import { castById } from '../../src/world/places/thailand/lab/catalog'
import { MODELS } from '../../src/world/places/thailand/lab/models'
import { TOYS, type ToyAction, type ToyId } from '../../src/world/places/thailand/lab/toys'

type V3 = [number, number, number]
const deg = Math.PI / 180

/** Where something stands, how it's turned (degrees: yaw, then tipped) and its size. */
export interface Put {
  at?: V3
  yaw?: number
  tip?: V3
  scale?: number
}
export interface Act extends Put {
  pose?: Pose
  express?: Expression
  /** One of the photo poses (wave, cheer, heart, silly, tiller, point), held. */
  gesture?: PoseKind
  /** Arm pivots, radians: left x, z, right x, z (x < 0 swings forward; out and up is left z < 0, right z > 0). */
  arms?: [number, number, number, number]
  /** The head's turn, degrees: down, to the side, tilted. */
  head?: V3
  lean?: V3
  /** An open, happy mouth, 0..1. */
  mouth?: number
  /** Running at this pace, frozen mid-stride. */
  run?: number
  wind?: number
  /** Seconds it lives before the picture (where in a stride or a trick it stops). */
  secs?: number
  /** Last word on the rig, after everything else. */
  rig?: (rig: Rig) => void
}

export class Stage {
  readonly bag = new Bag()
  readonly scene = new Scene()
  readonly root = new Group()
  /** Who is in the picture, in the order they were added (alive.ts moves them). */
  readonly cast: Rig[] = []
  /** The camera: turned round them and looking down (degrees), its lens. */
  cam = { yaw: 0, pitch: 7, fov: 24 }

  constructor() {
    this.scene.add(this.root)
  }

  add<T extends Object3D>(o: T, put: Put = {}): T {
    const holder = new Group()
    holder.position.set(...(put.at ?? [0, 0, 0]))
    const [x, y, z] = put.tip ?? [0, 0, 0]
    holder.rotation.set(x * deg, y * deg + (put.yaw ?? 0) * deg, z * deg, 'YXZ')
    holder.scale.setScalar(put.scale ?? 1)
    holder.add(o)
    this.root.add(holder)
    return o
  }

  /** Kaylee: `look` from her wardrobe (`crown,gown,wings`), `wear` a game's costume, `show` a wardrobe pose. */
  kaylee(a: Act & { look?: string; wear?: Wearable[]; show?: ShowPose } = {}): Avatar {
    const k = new Avatar(this.bag)
    k.place(0, 0, 0, 0)
    k.setLook(parseLook(a.look ?? ''))
    k.wear(a.wear ?? [])
    this.live(k, a, () => a.show && k.showOff(a.show))
    return k
  }

  /** One of the family, a friend from the character lab (by id), or any look. */
  who(who: string | Look, a: Act = {}): Member {
    const entry = typeof who === 'string' ? castById(who) : undefined
    const own = typeof who === 'string' ? FAMILY.find((m) => m.id === who) : undefined
    const look = typeof who === 'string' ? entry?.look : who
    const m = own
      ? new Member({ ...own, spot: null }, this.bag)
      : new Member({ id: 'cover', name: '', who: '', height: look!.height, spot: null, pitch: 300 }, this.bag, look, 'cover')
    m.place(0, 0, 0, 0)
    if (m.onPhone) m.putPhoneDown()
    this.live(m, a)
    return m
  }

  /** A hand-built character of the lab (an elephant, an orca, the snowman), `act` seconds into its trick. */
  toy(id: ToyId, a: Put & { act?: ToyAction; secs?: number } = {}): Object3D {
    const t = TOYS[id](this.bag)
    let time = 0
    const run = (secs: number) => {
      for (let s = 0; s < secs; s += 1 / 60) t.update(1 / 60, (time += 1 / 60))
    }
    run(0.5)
    if (a.act) t.act(a.act)
    run(a.secs ?? 0.3)
    return this.add(t.root, a)
  }

  private live(c: Avatar | Member, a: Act, cue?: () => void) {
    if (a.pose) c.setPose(a.pose)
    c.setWind(a.wind ?? 0)
    if (a.express) c.life.express(a.express, 1)
    if (a.gesture === 'cheer') a.mouth ??= 0.75
    const secs = a.secs ?? 1
    let t = 0
    const step = (n: number) => {
      for (let i = 0; i < n; i++) {
        if (a.gesture === 'silly') photoFace(c.life, a.gesture, 0.4)
        if (a.mouth !== undefined) c.life.mouth(a.mouth)
        c.update(1 / 60, (t += 1 / 60), (a.run ?? 0) * c.height)
      }
    }
    step(90)
    cue?.()
    step(Math.round(secs * 60))
    const { rig } = c
    // Never mid-blink.
    if (!a.express && a.gesture !== 'silly') for (let i = 0; i < 40 && aperture(rig.eyes) < 0.98; i++) step(1)
    if (a.gesture) applyPose(rig, a.gesture, 0.35, 1)
    if (a.arms) {
      rig.armL.rotation.set(a.arms[0], 0, a.arms[1])
      rig.armR.rotation.set(a.arms[2], 0, a.arms[3])
    }
    if (a.head) rig.head.rotation.set(a.head[0] * deg, a.head[1] * deg, a.head[2] * deg)
    if (a.lean) rig.body.rotation.set(a.lean[0] * deg, a.lean[1] * deg, a.lean[2] * deg)
    a.rig?.(rig)
    this.cast.push(rig)
    this.add(c.root, a)
  }
}

/** The games shade in three flat bands. A picture this big looks better rounded: the same colors, blended. */
function softShade(): DataTexture {
  const N = 256
  const data = new Uint8Array(N * 4)
  const dark = [0.5, 0.42, 0.8]
  for (let i = 0; i < N; i++) {
    const k = Math.min(1, Math.max(0, (i / (N - 1) - 0.36) / 0.56))
    const e = k * k * (3 - 2 * k)
    for (let c = 0; c < 3; c++) data[i * 4 + c] = Math.round(255 * (dark[c] + (1 - dark[c]) * e))
    data[i * 4 + 3] = 255
  }
  const t = new DataTexture(data, N, 1)
  t.minFilter = t.magFilter = LinearFilter
  t.needsUpdate = true
  return t
}

const SIZE = 1400
let renderer: WebGLRenderer | null = null
let shade: DataTexture | null = null

/** Everyone modelled, loaded once. */
export const ready = () => Promise.all(Object.values(MODELS).flat().map((m) => m.glb.ready()))

/** A square to shoot, instead of everything there is: its middle and its side (m), and how high and how far to the left
 *  the sun stands (it lights a face more evenly closer to the camera). */
export interface Frame {
  mid: Vector3
  side: number
  sun?: { left: number; up: number }
}

/** The picture: a PNG with a clear background, everything in the frame. */
export const shoot = (make: (s: Stage) => void): string => shootEach((s) => make(s))[0]

/** Several pictures of one cast from the same camera, one for each pass `make` returns (a blink, a body without its head):
 *  they lie exactly on top of each other. A pass runs just before its picture. `at` finds a point of the scene in the
 *  frame (0..1, from the top left). */
export function shootEach(make: (s: Stage) => { passes?: (() => void)[]; frame?: Frame; done?: (at: (p: Vector3) => [number, number]) => void } | void): string[] {
  const s = new Stage()
  const { passes = [() => {}], frame, done } = make(s) ?? {}
  if (!renderer) {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
    renderer.outputColorSpace = SRGBColorSpace
    renderer.setPixelRatio(1)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = PCFSoftShadowMap
    shade = softShade()
    renderer.setSize(SIZE, SIZE, false)
    renderer.setClearColor(0x000000, 0)
  }
  applyBands()
  const { scene, root, cam } = s
  const lights = makeLights(scene)
  root.updateMatrixWorld(true)
  // The blob shadows stay home: the card has its own ground.
  root.traverse((o) => {
    if (o instanceof Mesh && o.material instanceof MeshBasicMaterial && o.material.transparent && !o.userData.keep) o.visible = false
  })
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return
    const mats = Array.isArray(o.material) ? o.material : [o.material]
    for (const m of mats) if (m instanceof MeshToonMaterial && m.gradientMap) m.gradientMap = shade
    o.castShadow = o.receiveShadow = mats.some((m) => m instanceof MeshToonMaterial && !m.transparent)
  })
  const box = new Box3()
  root.traverseVisible((o) => {
    if (o instanceof Mesh) box.expandByObject(o, true)
  })
  const mid = frame?.mid ?? box.getCenter(new Vector3())
  const r = box.getSize(new Vector3()).length() / 2
  const d = frame ? frame.side / 2 / Math.tan((cam.fov * deg) / 2) : r / Math.sin((cam.fov * deg) / 2)
  const camera = new PerspectiveCamera(cam.fov, 1, d / 50, frame ? d * 4 + r * 2 : d * 4)
  const y = cam.yaw * deg
  const p = cam.pitch * deg
  camera.position.set(mid.x + d * Math.sin(y) * Math.cos(p), mid.y + d * Math.sin(p), mid.z + d * Math.cos(y) * Math.cos(p))
  camera.lookAt(mid)
  // The sun from the camera's upper left (every card is lit the same way), and a light behind for a bright edge.
  const side = (k: number) => new Vector3(Math.cos(y) * k, 0, -Math.sin(y) * k)
  const toCam = camera.position.clone().sub(mid).normalize()
  lights.sun.target.position.copy(mid)
  lights.sun.position.copy(mid).addScaledVector(toCam, 8 + r).add(side(-(frame?.sun?.left ?? 6))).add(new Vector3(0, frame?.sun?.up ?? 8, 0))
  const { sun } = lights
  // (White fur keeps its shape: a little under full light.)
  lights.ambient.intensity *= 0.92
  sun.intensity *= 0.94
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  const cam3 = sun.shadow.camera
  cam3.left = cam3.bottom = -r
  cam3.right = cam3.top = r
  cam3.near = 0.1
  cam3.far = 30 + r * 2
  sun.shadow.radius = 6
  sun.shadow.normalBias = r * 0.012
  sun.shadow.bias = -0.0004
  const rim = new DirectionalLight('#FFFFFF', 0.4)
  rim.position.copy(mid).addScaledVector(toCam, -7).add(side(7)).add(new Vector3(0, 6, 0))
  rim.target.position.copy(mid)
  scene.add(rim, rim.target)
  const studio = renderer
  const urls = passes.map((pass) => {
    pass()
    studio.render(scene, camera)
    return studio.domElement.toDataURL('image/png')
  })
  done?.((p) => {
    const q = p.clone().project(camera)
    return [(q.x + 1) / 2, (1 - q.y) / 2]
  })
  scene.clear()
  s.bag.dispose()
  return urls
}

// What a toy in the beach house gets from the house (world.ts), and what the house asks of a toy. The house walks her
// around, moves the camera and hands touches over; each toy (toys/) is a small class that owns its own things.
import type { Object3D, PerspectiveCamera, Ray, Scene, Vector3 } from 'three'
import type { Line } from '../../../../../sdk'
import type { AnchorInfo } from '../../../../engine3d/Anchors'
import type { Shot } from '../../../../engine3d/camera'
import type { Bag } from '../../../../engine3d/dispose'
import type { XZ } from '../../../../engine3d/nav'
import type { Particles } from '../../../../engine3d/particles'
import type { Avatar } from '../../../thailand/characters/avatar'
import type { Style } from '../../../thailand/characters/style'
import type { DoorPhoto } from '../../../thailand/activities/hub/wardrobe/door'
import type { DrawerId } from '../../../thailand/activities/hub/wardrobe/furniture'
import type { AnchorSpot } from '../../../thailand/trip/legs/stage'
import type { Land } from './build/land'
import type { Shell } from './build/shell'
import type { FloorId } from './layout'
import type { HouseSave } from './save'

/** The wardrobe (toys/closet.ts): how it starts, and what the screen saves for it. */
export interface ClosetStart {
  door: DoorPhoto[]
  drawer: DrawerId | null
  onLook(s: Style): void
  onPhotos(list: DoorPhoto[]): void
  onDrawer(d: DrawerId | null): void
}

export interface Host {
  readonly scene: Scene
  readonly bag: Bag
  readonly her: Avatar
  readonly shell: Shell
  readonly land: Land
  /** What's saved now. Change it with `keep`. */
  readonly saved: HouseSave
  keep(patch: Partial<HouseSave>): void
  say(l: Line): void
  /** Says it once per visit. */
  once(l: Line): void
  /** In `s` seconds (called off when the house goes away). */
  after(s: number, run: () => void): void
  /** Walks her to a spot (through the stairs, the ladder), then runs `then`. */
  walkTo(floor: FloorId, at: XZ, then?: () => void): boolean
  /** Puts her somewhere at once, facing `face` (degrees, 0: the sea). */
  place(floor: FloorId, at: XZ, face: number): void
  splashAt(x: number, z: number, big?: number): void
  readonly floor: FloorId
  readonly swimming: boolean
  /** Is the screen taller than it's wide? */
  readonly tall: boolean
  readonly size: { w: number; h: number }
  readonly camera: PerspectiveCamera
  /** The camera takes its shot at once. */
  snapCamera(): void
  /** A JPEG of the house from `cam` (the wardrobe's mirror). */
  photo(cam: PerspectiveCamera, size: { w: number; h: number }): string
  /** The ray under a screen point. */
  ray(x: number, y: number): Ray
  /** Where a finger is on an upright plane through `through` that faces the camera. */
  onPlane(x: number, y: number, through: Vector3): Vector3
  /** A world point on the screen (px), null when it's behind the camera. */
  onScreen(at: Vector3): { x: number; y: number } | null
  /** Colored sparkles (always happy), and drops of water. */
  readonly sparkle: Particles
  readonly spray: Particles
  /** 0 morning .. 2 golden, 3 night. */
  dayTime: number
  /** 0 by day .. 1 in the dark. */
  readonly dark: number
  /** Her wardrobe's saved pictures and what it tells the screen. */
  readonly closet: ClosetStart
  readonly time: number
  /** The toy she's using now. */
  readonly using: string | null
  use(id: string | null): void
  /** The camera looks at something for a moment by itself (any touch gives it back to her). */
  glance(at: Shot, secs: number): void
  /** Her night began or ended: nothing on the screen can cut it short. */
  asleep(on: boolean): void
  /** A night is over: her stamp, if she hasn't one, in `secs` seconds, when she's not in the middle of something. */
  slept(secs: number): void
  /** Something is happening: the stamp waits at least this much longer. */
  holdStamp(secs: number): void
  /** The other toys, for the moments they share (Noodle dances too). */
  toy<T extends Toy>(id: string): T
}

export interface Toy {
  /** Which wall, repair or drawer she's at, for the address bar (a reload opens the same one). */
  readonly link?: Record<string, string>
  /** It's played from out on the porch (the front wall), not in the room. */
  readonly outside?: boolean
  readonly id: string
  /** Its tap targets. The one with the toy's own id starts it. */
  readonly anchors: readonly AnchorInfo[]
  /** Things the finger can hit that aren't anchors (their userData.pick). */
  readonly roots?: Object3D[]
  /** Where she stands to use it (a link puts her there at once). */
  stand?(which?: string): { floor: FloorId; at: XZ; face?: number }
  /** She walked up and started using it, or stopped. */
  open?(): void
  close?(): void
  /** The camera while she uses it. */
  shot?(): Shot
  anchorAt(id: string): AnchorSpot | null
  /** A tap on one of its anchors or roots. True: used. */
  tap?(id: string | null, x: number, y: number): boolean
  down?(x: number, y: number, id?: string): void
  move?(x: number, y: number): void
  up?(): void
  /** Before the unicorn's own update, and after it (to pose her on top). */
  update(dt: number, t: number): void
  pose?(dt: number, t: number): void
  /** After a while with nothing touched: where the finger points, when she's using it. */
  hintAt?(): Vector3 | null
  /** Its small sounds or shapes a robot can read. */
  qa(): Record<string, unknown>
}

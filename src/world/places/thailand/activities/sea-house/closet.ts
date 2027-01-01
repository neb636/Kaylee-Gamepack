// Her wardrobe in the sea house's bedroom: the very one from Agong's house (../hub/wardrobe/), with the same things in it,
// the same saved look and the same pictures on its door. This stands it against the back wall and gives it what it asks
// of a house (../hub/wardrobe/room.ts).
import type { Scene } from 'three'
import type { Line } from '../../../../../sdk'
import type { Bag } from '../../../../engine3d/dispose'
import type { Avatar } from '../../characters/avatar'
import type { Style } from '../../characters/style'
import type { Kit } from '../hub/build/kit'
import type { DoorPhoto } from '../hub/wardrobe/door'
import { buildWardrobe, type DrawerId } from '../hub/wardrobe/furniture'
import { WardrobePlugin } from '../hub/wardrobe/plugin'
import type { WardrobeRoom } from '../hub/wardrobe/room'
import { WARDROBE } from './layout'

export interface ClosetHost extends Pick<WardrobeRoom, 'rig' | 'snapCamera' | 'snap'> {
  bag: Bag
  scene: Scene
  k: Avatar
  size: () => { w: number; h: number }
  say(l: Line): void
  /** On her rug at once, from wherever she is. */
  place(x: number, z: number, face: number): void
  /** Walks her there, then `then`. False: there's no way. */
  walk(to: [number, number], then: () => void): boolean
  /** Its doors opened or closed, or another drawer is out. */
  state(open: boolean, drawer: DrawerId | null): void
  look(s: Style): void
  photos(l: DoorPhoto[]): void
  /** A tap on its closed doors. */
  poked(): void
}

export class Closet {
  private kit: Kit
  private plugin: WardrobePlugin

  constructor(h: ClosetHost, door: DoorPhoto[]) {
    this.kit = { bag: h.bag, pokes: new Map(), parts: new Map() }
    h.scene.add(buildWardrobe(this.kit, WARDROBE))
    this.plugin = new WardrobePlugin(
      { say: (l) => h.say(l), onLook: (s) => h.look(s), onPhotos: (l) => h.photos(l), onState: (open, drawer) => h.state(open, drawer) },
      { open: false, drawer: null, door },
      WARDROBE,
    )
    this.plugin.attach({
      kit: this.kit,
      scene: h.scene,
      kaylee: h.k,
      view: 'upstairs',
      rig: h.rig,
      get size() {
        return h.size()
      },
      trying: false,
      snapCamera: () => h.snapCamera(),
      teleport: (_, x, z, face) => h.place(x, z, face),
      walkTo: (at, then) => h.walk(at, then),
      pokeThing: () => h.poked(),
      snap: (cam, size) => h.snap(cam, size),
    })
  }

  get root() {
    return this.kit.pokes.get('wardrobe')!
  }
  get roots() {
    return [this.root, ...this.plugin.roots]
  }

  /** Over to its rug, and the doors open. With her furniture in the way, she's there in a sparkle. */
  walk() {
    if (!this.plugin.tap(0, 0, 'wardrobe')) this.plugin.openHere()
  }
  /** Open at once, from anywhere (a link), with this drawer out. */
  openNow(drawer: DrawerId | null) {
    this.plugin.openHere(drawer)
  }
  close() {
    this.plugin.close()
  }
  /** Open, only its own things count: her bed and her painted walls are right behind her, and a stray tap on them must not
   *  shut it. */
  tap(id: string | null, x: number, y: number) {
    const own = id === 'wardrobe' || id === 'kaylee' || id?.startsWith('trip:ward:')
    this.plugin.tap(x, y, own ? id! : undefined)
  }
  down(x: number, y: number, id?: string) {
    this.plugin.pointerDown(x, y, id)
  }
  move(x: number, y: number) {
    this.plugin.pointerMove(x, y)
  }
  up() {
    this.plugin.pointerUp()
  }
  step(dt: number) {
    this.plugin.update(dt)
  }
  shot() {
    return this.plugin.shot()
  }
  anchor(id: string) {
    return this.plugin.anchor(id)
  }
  qa() {
    return this.plugin.qa()
  }
}

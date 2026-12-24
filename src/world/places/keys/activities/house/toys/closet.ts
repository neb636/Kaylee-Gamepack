// Her wardrobe: the very one from Agong's house (thailand/activities/hub/wardrobe/), with the same things in it and the
// same saved look and pictures. This only stands it against the back wall and gives it what it asks of a house.
import type { Object3D } from 'three'
import { buildWardrobe } from '../../../../thailand/activities/hub/wardrobe/furniture'
import { WARDROBE_ANCHORS, WardrobePlugin } from '../../../../thailand/activities/hub/wardrobe/plugin'
import type { WardrobeRoom } from '../../../../thailand/activities/hub/wardrobe/room'
import type { Kit } from '../../../../thailand/activities/hub/build/kit'
import type { DrawerId } from '../../../../thailand/activities/hub/wardrobe/furniture'
import type { Host, Toy } from '../host'
import { FLOOR, WARDROBE } from '../layout'
import { houseSfx as sfx } from '../sounds'

export class Closet implements Toy {
  readonly id = 'wardrobe'
  readonly anchors = [{ id: 'wardrobe', label: 'Your wardrobe', kind: 'thing' as const }, ...WARDROBE_ANCHORS]
  private kit: Kit
  private plugin: WardrobePlugin
  private room: WardrobeRoom
  /** The drawer a link asks for, the first time only. */
  private drawer: DrawerId | null
  /** The drawer that's out now. */
  private pulled: DrawerId | null = null

  constructor(private h: Host) {
    this.drawer = h.closet.drawer
    this.kit = { bag: h.bag, pokes: new Map(), parts: new Map() }
    const spot = { x: WARDROBE.x, y: FLOOR, z: WARDROBE.z, turn: WARDROBE.turn }
    h.scene.add(buildWardrobe(this.kit, spot))
    this.plugin = new WardrobePlugin(
      {
        say: (l) => h.say(l),
        onLook: (s) => h.closet.onLook(s),
        onPhotos: (l) => h.closet.onPhotos(l),
        onState: (open, drawer) => {
          this.pulled = drawer
          h.closet.onDrawer(drawer)
          h.use(open ? this.id : null)
        },
      },
      { open: false, drawer: null, door: h.closet.door },
      spot,
    )
    this.room = {
      kit: this.kit,
      scene: h.scene,
      kaylee: h.her,
      view: 'upstairs',
      rig: { camera: h.camera },
      get size() {
        return h.size
      },
      trying: false,
      snapCamera: () => h.snapCamera(),
      teleport: (_, x, z, face) => h.place('house', [x, z], face),
      walkTo: (at, then) => h.walkTo('house', at, then),
      pokeThing: () => sfx.rattle(),
      snap: (cam, size) => h.photo(cam, size),
    }
    this.plugin.attach(this.room)
  }
  get link(): Record<string, string> {
    return this.pulled ? { drawer: this.pulled } : {}
  }
  get roots(): Object3D[] {
    return [this.kit.pokes.get('wardrobe')!, ...this.plugin.roots]
  }

  /** (Opened by its own doors it's already open; from a link this opens them.) */
  open() {
    this.plugin.openHere(this.drawer)
    this.drawer = null
  }
  close() {
    this.plugin.close()
  }
  shot() {
    return this.plugin.shot()!
  }
  anchorAt(id: string) {
    const { h } = this
    if (id !== 'wardrobe') return this.plugin.anchor(id)
    if (h.using || h.floor !== 'house') return null
    return { at: this.kit.pokes.get('wardrobe')!.position.clone().setY(FLOOR + 1.1), r: 0.55 }
  }
  tap(id: string | null, x: number, y: number) {
    if (this.h.using !== this.id && id !== 'wardrobe') return false
    // Open, only its own things count: her painted walls and her bed are right behind her, and a stray tap on them must
    // not shut it.
    const own = id === 'wardrobe' || id === 'kaylee' || id?.startsWith('trip:ward:')
    return this.plugin.tap(x, y, own ? id! : undefined)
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
  update(dt: number) {
    this.plugin.update(dt)
  }
  qa() {
    return this.plugin.qa()
  }
}

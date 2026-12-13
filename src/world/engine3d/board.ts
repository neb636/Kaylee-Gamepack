// Floating toy maps (engine3d/board.ts): what every 3D map board shares. Thailand's maps (the Thailand map, hub/map/, the Bangkok map,
// hub/bangkok/, the Nan map, nan-trip/map/, the Krabi map, boat-trip/map/) and Canada's (places/canada/map/) all use it:
// the board floats in the sky Sparkle's balloon flies through. A soft blue-to-pink sky behind it,
// puffy clouds round and under it, the toy tray it sits in (a cream rim with a pink edge on a lavender base), and the
// camera's entrance: when the board opens the camera is already moving behind the loading cover, then settles a
// little lower and closer (MapCover.tsx is the cover).
//
// Every floating map turns like the Thailand map: she swings the board round with a one-finger drag (or the mouse) and
// pinches it closer, within MAP_ROAM. A map gets that by framing its board with boardShot(); a Stage-based map turns
// whenever its shot allows it (Thailand's trip/legs/stage.ts), the Thailand map opts in with its own roam().
import { CanvasTexture, MeshToonMaterial, SRGBColorSpace, Vector3, type BufferGeometry, type Group, type Mesh } from 'three'
import { clamp } from '../../sdk'
import type { Roam, Shot } from './camera'
import type { Bag } from './dispose'
import { merge, P, solid } from './geo'
import { toonGradient } from './toon'
import { knobs, type KnobScope } from '../kit/knobs'

/** The sky behind the board: soft blue up top, pink down low. */
export function skyTexture(bag: Bag) {
  const c = document.createElement('canvas')
  c.width = 4
  c.height = 256
  const g = c.getContext('2d')!
  const grad = g.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, '#BFE6FF')
  grad.addColorStop(0.55, '#E4DCFF')
  grad.addColorStop(1, '#FFD9EC')
  g.fillStyle = grad
  g.fillRect(0, 0, 4, 256)
  const tex = bag.add(new CanvasTexture(c))
  tex.colorSpace = SRGBColorSpace
  return tex
}
/** The page color behind the canvas, before the first frame (the sky's top). */
export const SKY_TOP = '#CFE9FF'

let backdrop: MeshToonMaterial | null = null
/** The board itself and the clouds round it: no line on a phone (softPass.ts), so the places and friends stand out. */
function behind(toy: Group) {
  if (!backdrop) {
    backdrop = new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient() })
    backdrop.userData.backdrop = true
  }
  ;(toy.children[0] as Mesh).material = backdrop
  return toy
}

/** A puffy cloud (`rain`: a little greyer). */
export function puffCloud(bag: Bag, s = 1, rain = false): Group {
  const c = rain ? '#EEF0FF' : '#FFFFFF'
  return behind(solid(
    merge([
      P.sphere(0.26 * s, c, { at: [0, 0, 0], scale: [1, 0.72, 0.9] }, 12),
      P.sphere(0.2 * s, c, { at: [-0.27 * s, -0.04 * s, 0.02 * s], scale: [1, 0.72, 0.9] }, 11),
      P.sphere(0.22 * s, c, { at: [0.28 * s, -0.03 * s, 0], scale: [1, 0.72, 0.9] }, 11),
      P.sphere(0.16 * s, c, { at: [0.1 * s, 0.12 * s, -0.02 * s] }, 10),
      P.sphere(0.13 * s, c, { at: [-0.48 * s, -0.07 * s, 0], scale: [1, 0.7, 0.9] }, 9),
    ]),
    bag,
    1.5,
  ))
}

/** A little cloud resting on a trip map's hills or city (the `i`th: each a touch different). */
export function hillCloud(bag: Bag, i: number): Group {
  return behind(solid(
    merge([
      P.sphere(0.16, '#FFFFFF', { scale: [1.3, 0.7, 1] }),
      P.sphere(0.12, '#FFFFFF', { at: [0.16, -0.02, 0.03], scale: [1.2, 0.75, 1] }),
      P.sphere(0.11, '#F4F1FA', { at: [-0.17, -0.03, -0.02], scale: [1.2, 0.75, 1] }),
      P.sphere(0.1, '#FFFFFF', { at: [0.04, 0.07, -0.05 + i * 0.01] }),
    ]),
    bag,
    2,
  ))
}

/** The toy tray round a w × d board centered on (cx, cz): a cream rim `rim` wide whose top is at `top`, a pink edge
 *  and a lavender base below it. `k` scales the rim's height and the layers (the Thailand map is 1). */
export function mapTray(bag: Bag, w: number, d: number, top: number, rim = 0.34, k = 1, cx = 0, cz = 0): Group {
  const parts: BufferGeometry[] = []
  const h = 0.8 * k
  for (const s of [-1, 1]) {
    parts.push(P.rbox(rim, h, d + rim * 2, 0.12 * k, '#FFF7F0', { at: [cx + s * (w / 2 + rim / 2 - 0.02), top - h / 2, cz] }))
    parts.push(P.rbox(w + rim * 2, h, rim, 0.12 * k, '#FFF7F0', { at: [cx, top - h / 2, cz + s * (d / 2 + rim / 2 - 0.02)] }))
  }
  parts.push(P.rbox(w + rim * 2 + 0.3 * k, 0.6 * k, d + rim * 2 + 0.3 * k, 0.2 * k, '#FFA8C9', { at: [cx, top - 0.8 * k, cz] }))
  parts.push(P.rbox(w + rim * 2 + 0.05 * k, 0.6 * k, d + rim * 2 + 0.05 * k, 0.2 * k, '#CDBBF7', { at: [cx, top - 1.3 * k, cz] }))
  return behind(solid(merge(parts), bag, 2))
}

/** The box a floating map's camera frames (a Shot with `objectFit`, engine3d/camera.ts): the board and its tray (the
 *  same `w`, `d`, `top`, `rim`, `k`, `cx`, `cz` as mapTray), from the base's underside up to `high`, the tallest
 *  thing standing on the board. The camera centers this box's picture on every screen shape, so the map floats in the
 *  middle of the sky on an iPad either way round, an iPhone and a wide Mac window alike: don't hand-tune a center per
 *  screen shape. */
export function trayBox(w: number, d: number, top: number, high: number, rim = 0.34, k = 1, cx = 0, cz = 0) {
  const edge = rim + 0.15 * k
  const y0 = top - 1.6 * k
  const y1 = Math.max(top, high)
  return { center: new Vector3(cx, (y0 + y1) / 2, cz), half: new Vector3(w / 2 + edge, (y1 - y0) / 2, d / 2 + edge) }
}

/** How far she may turn a floating map herself (engine3d/roam.ts, Roblox-style): degrees round either way and up or
 *  down from the map's own view, and how close a pinch (a finger pinch, a Mac trackpad's pinch or a scroll) brings it:
 *  times the distance that fits the board, so 0.4 is two and a half times closer at most. It closes in on the spot
 *  between her fingers (camera.ts zoomAt). The Thailand map's numbers, shared by every map. */
export const MAP_ROAM: Roam = { yaw: [-38, 38], pitch: [-14, 22], zoom: [0.4, 1] }

/** A floating map's board view: its `trayBox`, framed object-fit: contain from `yaw` and `pitch` (`zoom` below 1:
 *  closer, as the entrance settles), and hers to swing round and pinch (MAP_ROAM). Use it for every map's overview,
 *  so a new map turns like the others without asking. */
export function boardShot(box: { center: Vector3; half: Vector3 }, yaw: number, pitch: number, zoom = 1, more: Partial<Shot> = {}): Shot {
  return { center: box.center.clone(), half: box.half.clone().multiplyScalar(zoom), yaw, pitch, objectFit: 'contain', roam: MAP_ROAM, ...more }
}

/** A map camera's entrance knobs (the feel lab, ?feel=1): each map tunes its own. They show in the map's section
 *  (`map` unless the scope says otherwise). */
export function mapCamKnobs(id: string, label: string, file: string, at: { yaw?: number; pitch?: number; zoom?: number } = {}, scope: KnobScope = { sections: ['map'] }) {
  return knobs(id, label, file, {
    yaw: { value: at.yaw ?? 8, min: -40, max: 40, step: 1, label: 'Turn', unit: '°', note: 'added to the board view, side to side (it does not animate)' },
    pitch: { value: at.pitch ?? -12, min: -30, max: 20, step: 1, label: 'Settle tilt', unit: '°', note: 'where the entrance ends: below 0 looks from lower down' },
    zoom: { value: at.zoom ?? 0.87, min: 0.6, max: 1.2, step: 0.01, label: 'Settle zoom', unit: '×', note: 'where the entrance ends: below 1 is closer' },
    intro: { value: 3.4, min: 0, max: 6, step: 0.1, label: 'Entrance', unit: 's', note: 'how long the camera takes to settle, counted from the first frame (behind the cover)' },
    hold: { value: 0, min: 0, max: 1.5, step: 0.05, label: 'Entrance wait', unit: 's', note: 'a still beat before the camera starts moving' },
    cover: { value: 1, min: 0, max: 2.5, step: 0.05, label: 'Cover', unit: 's', note: 'how long the camera moves behind the loading screen (first frames hitch) before it fades' },
    fade: { value: 0.3, min: 0.05, max: 1.2, step: 0.05, label: 'Cover fade', unit: 's', note: 'how fast the loading screen fades into the moving map' },
  }, scope)
}
export type MapCam = ReturnType<typeof mapCamKnobs>

/** Starts from rest and lands at rest: no jolt on the cut from the loading screen. */
const easeInOut = (p: number) => 0.5 - 0.5 * Math.cos(Math.PI * p)

/** The entrance's clock: how far it has got (0..1, eased), and when the cover may go. */
export class Entrance {
  /** Seconds into the entrance (it runs once, when the board opens). */
  private t = 0
  private shown = false
  constructor(
    private cam: MapCam,
    private onReveal: () => void,
  ) {}
  /** 0 at the start, 1 once it has settled. */
  get k() {
    const c = this.cam
    return c.intro > 0 ? easeInOut(clamp((this.t - c.hold) / c.intro, 0, 1)) : 1
  }
  get running() {
    return this.t < this.cam.hold + this.cam.intro
  }
  /** Straight to the end (she did something that moves the camera). */
  finish() {
    this.t = this.cam.hold + this.cam.intro
  }
  /** A frame. (A slow frame, like the first ones uploading the board's textures, slows it a moment instead of
   *  skipping ahead.) */
  step(dt: number) {
    const running = this.running
    if (running) this.t += Math.min(dt, 1 / 30)
    if (!this.shown && (this.t >= this.cam.cover || !running)) {
      this.shown = true
      this.onReveal()
    }
  }
}

// The 3D countries' maps, live on the home screen's small tiles (HomeMap3D.tsx): the same worlds as inside, with nobody to
// touch them. All of them share the page's one WebGL renderer (renderer.ts): each is drawn in turn on its small hidden
// canvas and copied onto the tile's own. One map a frame at most, only those on screen, and none while the page scrolls,
// so the home screen stays smooth; if the device can't keep up they slow down, then hold still.
//
// Drawn as the hub in a 1200 x 800 window and cut like the tile's still picture (home/cut.ts), so it fades in over it.
import type { WebGLRenderer } from 'three'
import { installDaylight } from './look'
import { slowFrame } from './loop'
import { acquireRenderer, dropRenderer, keepPasses, multisample, prime, releaseRenderer, warmUp } from './renderer'
import type { World3D } from './View3D'

type MiniWorld = Pick<World3D, 'scene' | 'rig' | 'setSize' | 'update' | 'render' | 'timers' | 'dispose'>
export type MapMaker = (renderer: WebGLRenderer) => MiniWorld
type Cut = { left: number; top: number; width: number; height: number }

/** The window the maps are laid out for, and its top bar (world.css --top-clear). */
export const VIEW = { w: 1200, h: 800, top: 104 }
/** The least time between two pictures of one map (ms), then what a slow device drops to; after that they hold still. */
const PACES = [1000 / 30, 1000 / 15]
/** Slow frames in a row (a good one takes two back) before the next pace. */
const SLOW = 60
/** Nothing is drawn until the page has been still this long (ms). */
const SCROLL_REST = 160
/** The canvas is this much of the tile's own pixels at most. */
const FINEST = 2

interface Tile {
  canvas: HTMLCanvasElement
  cut: Cut
  world: MiniWorld | null
  on: boolean
  /** Its shaders are ready. */
  ready: boolean
  drawn: number
  onShown: (shown: boolean) => void
}

const tiles = new Set<Tile>()
let renderer: WebGLRenderer | null = null
let raf = 0
let last = 0
let slow = 0
let pace = 0
let scrolled = -Infinity
/** Maps build one after another. */
let building: Promise<void> = Promise.resolve()

const onScroll = () => (scrolled = performance.now())
const onLost = (e: Event) => {
  e.preventDefault()
  if (renderer) dropRenderer(renderer)
  // The still pictures come back (a fresh home screen makes the maps again).
  for (const t of tiles) {
    t.ready = false
    t.onShown(false)
  }
}

function open(): WebGLRenderer {
  if (renderer) return renderer
  renderer = acquireRenderer()
  keepPasses(renderer, true)
  renderer.domElement.addEventListener('webglcontextlost', onLost)
  addEventListener('scroll', onScroll, { capture: true, passive: true })
  slow = pace = 0
  return renderer
}

function close() {
  if (!renderer) return
  cancelAnimationFrame(raf)
  raf = 0
  removeEventListener('scroll', onScroll, { capture: true })
  renderer.domElement.removeEventListener('webglcontextlost', onLost)
  keepPasses(renderer, false)
  releaseRenderer(renderer)
  renderer = null
}

/** One size for every tile (they are all the same), so taking turns never rebuilds the drawing targets. */
function size(r: WebGLRenderer, t: Tile) {
  const w = Math.round(t.canvas.clientWidth * Math.min(devicePixelRatio || 1, FINEST))
  if (!w) return
  const h = Math.round(w / 1.5)
  if (t.canvas.width !== w) Object.assign(t.canvas, { width: w, height: h })
  const ratio = w / (VIEW.w * 0.9)
  if (Math.abs(r.getPixelRatio() - ratio) < 0.001 && r.domElement.width === Math.floor(VIEW.w * ratio)) return
  r.setPixelRatio(ratio)
  r.setSize(VIEW.w, VIEW.h, false)
}

function draw(r: WebGLRenderer, t: Tile, now: number) {
  size(r, t)
  t.world!.update(Math.min(0.1, (now - t.drawn) / 1000))
  t.world!.render()
  t.drawn = now
  // (In the same task as the render: the renderer's canvas keeps nothing after it.)
  const from = r.domElement
  const k = from.width / VIEW.w
  t.canvas.getContext('2d', { alpha: false })!.drawImage(from, t.cut.left * k, t.cut.top * k, t.cut.width * k, t.cut.height * k, 0, 0, t.canvas.width, t.canvas.height)
}

function tick(now: number) {
  raf = 0
  let next: Tile | undefined
  let live = false
  for (const t of tiles) {
    if (!t.on || !t.ready) continue
    live = true
    if (!next || t.drawn < next.drawn) next = t
  }
  if (!live || pace >= PACES.length) return
  raf = requestAnimationFrame(tick)
  const dt = (now - last) / 1000
  last = now
  if (document.hidden || now - scrolled < SCROLL_REST) return
  // (Longer than that isn't a slow frame: the page was away, or another map was being built.)
  if (dt < 0.25) slow = slowFrame(dt) ? slow + 1 : Math.max(0, slow - 2)
  if (slow > SLOW) {
    slow = 0
    pace++
    return
  }
  // (1.5 ms of slack, as in loop.ts.)
  if (next && now - next.drawn >= PACES[pace] - 1.5) draw(renderer!, next, now)
}

function wake() {
  if (raf || !renderer) return
  last = performance.now()
  raf = requestAnimationFrame(tick)
}

export interface HomeMapHandle {
  /** On screen or not. */
  show(on: boolean): void
  dispose(): void
}

/** Builds a map and keeps it moving on `canvas`. `settle`: how long its entrance takes (s), played out before it shows. */
export function homeMap(canvas: HTMLCanvasElement, make: MapMaker, cut: Cut, settle: number, onShown: (shown: boolean) => void): HomeMapHandle {
  const tile: Tile = { canvas, cut, world: null, on: false, ready: false, drawn: 0, onShown }
  let gone = false
  tiles.add(tile)

  // Freed once, when it is both gone and done compiling (as View3D.tsx does).
  let free = () => {}
  let compiling = false

  const build = async () => {
    if (gone) return
    const r = open()
    const world = make(r)
    const daylight = installDaylight(r, world.scene)
    free = () => {
      free = () => {}
      world.timers?.dispose()
      daylight()
      world.dispose()
    }
    compiling = true
    try {
      size(r, tile)
      world.setSize(VIEW.w, VIEW.h, VIEW.top)
      multisample(r, world.scene, true)
      for (let t = 0; t <= settle; t += 1 / 30) world.update(1 / 30)
      await warmUp(r, world.scene, world.rig.camera)
      if (!gone) await prime(r, world.scene, world.rig.camera)
    } finally {
      compiling = false
      if (gone) free()
    }
    if (gone || renderer !== r || r.getContext().isContextLost()) return
    tile.world = world
    tile.ready = true
    draw(r, tile, performance.now())
    onShown(true)
    wake()
  }
  // (A map that can't be built leaves its picture.)
  building = building.then(build).catch((e) => console.warn('A home screen map could not be built', e))

  return {
    show(on) {
      tile.on = on
      if (on) wake()
    },
    dispose() {
      gone = true
      tile.ready = false
      tiles.delete(tile)
      if (!compiling) free()
      if (!tiles.size) close()
    },
  }
}

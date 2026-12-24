// Mounts one 3D world (Agong's house, the bay, any 3D country): takes the shared WebGL renderer, builds the world, runs the frame loop,
// routes taps and drags (from the canvas and from the DOM tap targets over it) and cleans everything up when it
// unmounts. If the iPad takes the GPU back (a lost context), it tells the screen, which offers to wake it.
//
// A world that roams (roam.ts) also gets Roblox's iPad controls: the thumbstick (RoamPad.tsx), a
// one-finger drag that swings the camera, a two-finger pinch that moves it in and out (toward the spot between the
// fingers), and WASD / arrows / space on a keyboard for Dad. On a Mac the trackpad's pinch and a scroll zoom too.
import { useEffect, useRef, type MutableRefObject, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import type { Camera, InstancedMesh, Mesh, Scene, WebGLRenderer } from 'three'
import type { CameraRig } from './camera'
import { camLab, type LabWorld } from './camLab'
import { automated, flag } from './flags'
import type { CollisionWorld } from './collisions'
import { collisionOverlay } from './collisionOverlay'
import { GpuWatch } from './gpuWatch'
import { installDaylight } from './look'
import { frameLoop, slowFrame } from './loop'
import { PerfHud } from './perf'
import { PerfReport } from './perfReport'
import { Profiler, profileOn } from './profile'
import { finestDpr, SceneQuality } from './quality'
import { acquireRenderer, dropRenderer, multisample, prime, releaseRenderer, warmUp } from './renderer'
import { MAP_TOUCH_ID, ROAM, ROAM_ID, type Roamable } from './roam'
import { timesLag } from '../../posthog'
import { feelLab } from '../kit/knobs'
import { RoamPad, type RoamPadHandle } from './RoamPad'
import { refreshHz } from '../../perf-log'
import { useTimers, type Timers } from '../../sdk'
import { savedKey } from '../../sdk/hooks'

export type RenderMode = 'webgl' | 'lost'

/** What View3D needs from a world. */
export interface World3D extends Roamable {
  /** Active scene or floor. See docs/collisions.md for the placement and movement contract. */
  readonly collisions: CollisionWorld
  readonly scene: Scene
  readonly rig: CameraRig
  stats: { fps: number; p95: number; calls: number; tris: number }
  /** Nothing is moving: the frame loop may drop to 30 fps. */
  readonly calm: boolean
  setSize(w: number, h: number, top: number): void
  update(dt: number): void
  render(): void
  /** Positions the DOM tap targets over their things (style writes only). */
  placeAnchors(): void
  setAnchorElements(els: Map<string, HTMLElement>): void
  /** A finger went down (on an anchor: `id`). */
  pointerDown(x: number, y: number, id?: string): void
  pointerMove(x: number, y: number, downX: number, downY: number, held: boolean): void
  pointerUp(): void
  /** A short touch that didn't move: on an anchor (`id`) or at a screen point. */
  tap(x: number, y: number, id?: string): void
  hoverAnchor?(id: string | null): void
  qa(): Record<string, unknown>
  /** One short line on what it's doing, for the ?perf=1 overlay's slow-frame log (speed, steer, particles). */
  perfNote?(): string
  /** Where the thing she's steering is on screen (px), for the ?perf=1 overlay's jerks. */
  perfFocus?(): { x: number; y: number } | null
  memory(): Record<string, number>
  /** Its delayed callbacks (sdk/timers.ts): cancelled the moment it leaves the screen, even when freeing the GPU has
   *  to wait for its shaders. */
  readonly timers?: Timers
  dispose(): void
}

/** Read-only state for tests and QA scripts (no jump hooks: use section links). */
export type QAKey = '__thaiHouseQA' | '__thaiBoatQA' | '__thaiMallQA' | '__thaiNanQA' | '__thaiCastQA' | '__thaiSametQA' | '__thaiMapQA' | '__thaiBangkokQA' | '__polesGlobeQA' | '__polesFloeQA' | '__polesSlideQA' | '__polesPartyQA' | '__polesStoryQA' | '__polesNarwhalQA' | '__polesHuddleQA' | '__polesNightQA' | '__canadaMapQA' | '__canadaBikeQA' | '__canadaCanoeQA' | '__canadaWhalesQA' | '__canadaSnowmanQA' | '__canadaPartyQA' | '__canadaStoryQA' | '__canadaCabinQA' | '__canadaBathQA' | '__canadaCampfireQA' | '__chinaWallQA' | '__christmasQA'
declare global {
  interface Window {
    /** QA only (under webdriver): the 3D world on screen, so a robot can find a character and photograph it up close
     *  (scripts/qa-mom.mjs). */
    __kaylee3d?: { scene: Scene; camera: Camera; renderer: WebGLRenderer; render(): void; qa(): Record<string, unknown> }
    __christmasQA?: () => Record<string, unknown>
    __thaiHouseQA?: () => Record<string, unknown>
    __thaiBoatQA?: () => Record<string, unknown>
    __thaiMallQA?: () => Record<string, unknown>
    __thaiNanQA?: () => Record<string, unknown>
    __thaiBangkokQA?: () => Record<string, unknown>
    __thaiCastQA?: () => Record<string, unknown>
    __thaiSametQA?: () => Record<string, unknown>
    __thaiMapQA?: () => Record<string, unknown>
    __polesGlobeQA?: () => Record<string, unknown>
    __polesFloeQA?: () => Record<string, unknown>
    __polesSlideQA?: () => Record<string, unknown>
    __polesPartyQA?: () => Record<string, unknown>
    __polesStoryQA?: () => Record<string, unknown>
    __polesNarwhalQA?: () => Record<string, unknown>
    __polesHuddleQA?: () => Record<string, unknown>
    __polesNightQA?: () => Record<string, unknown>
    __canadaMapQA?: () => Record<string, unknown>
    __canadaCabinQA?: () => Record<string, unknown>
    __canadaBathQA?: () => Record<string, unknown>
    __canadaCampfireQA?: () => Record<string, unknown>
    __canadaBikeQA?: () => Record<string, unknown>
    __canadaCanoeQA?: () => Record<string, unknown>
    __canadaWhalesQA?: () => Record<string, unknown>
    __canadaSnowmanQA?: () => Record<string, unknown>
    __canadaPartyQA?: () => Record<string, unknown>
    __canadaStoryQA?: () => Record<string, unknown>
    __chinaWallQA?: () => Record<string, unknown>
  }
}

/** What the DOM tap targets call. */
export interface AnchorInput {
  onDown: (e: ReactPointerEvent, id: string) => void
  onKey: (id: string) => void
  onHover: (id: string | null) => void
}

interface Props<W extends World3D> {
  /** Builds the world. */
  make: (renderer: WebGLRenderer) => W
  /** For the error if it can't be built. */
  name: string
  qaKey: QAKey
  onMode: (mode: RenderMode) => void
  worldRef: MutableRefObject<W | null>
  /** The DOM tap targets laid over the canvas. */
  anchors: (input: AnchorInput, els: Map<string, HTMLElement>) => ReactNode
  /** Initial quality on large touch screens. Read once when mounting, before the first render target is allocated. */
  tabletStart?: { fxaa?: boolean; maxDpr?: number }
  /** Slow thin lines (a floating map): keep edges smooth until there are no pixels left to give (quality.ts). */
  edgesLast?: boolean
  /** Hold the world still and stop drawing it (a video over it). */
  paused?: boolean
}

export function View3D<W extends World3D>({ make, name, qaKey, onMode, worldRef, anchors, tabletStart, edgesLast, paused = false }: Props<W>) {
  const timers = useTimers()
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  const host = useRef<HTMLDivElement>(null)
  const topProbe = useRef<HTMLDivElement>(null)
  const anchorEls = useRef(new Map<string, HTMLElement>())
  const modeRef = useRef(onMode)
  modeRef.current = onMode
  const tracker = useRef<{ id?: string; x: number; y: number; cx: number; cy: number; t: number; pointer: number } | null>(null)
  const downFromAnchor = useRef<((e: ReactPointerEvent, id: string) => void) | null>(null)
  const pad = useRef<RoamPadHandle>(null)

  useEffect(() => {
    const el = host.current!
    const since = performance.now()
    const renderer = acquireRenderer()
    let world: W
    try {
      world = make(renderer)
    } catch (e) {
      releaseRenderer(renderer)
      throw new Error(`${name} could not be built`, { cause: e })
    }
    const made = performance.now()
    const overlay = flag('debug') === 'collisions' ? collisionOverlay(world.scene) : null
    const releaseDaylight = installDaylight(renderer, world.scene)
    worldRef.current = world
    world.setAnchorElements(anchorEls.current)
    const canvas = renderer.domElement
    el.prepend(canvas)
    // The camera lab (?cam=1) talks to whichever world is on screen.
    const lab: LabWorld = {
      rig: world.rig,
      qa: () => world.qa(),
      host: el,
      renderer,
      snapshot: () => {
        world.render()
        return canvas.toDataURL('image/png')
      },
    }
    camLab.attach(lab)
    const qa3d = { scene: world.scene, camera: world.rig.camera, renderer, render: () => world.render(), qa: () => world.qa(), multisample: (on: boolean) => multisample(renderer, world.scene, on) }
    if (automated) window.__kaylee3d = qa3d

    // ---- Size: the canvas fills the screen; the camera keeps the framing below the top bar ----
    // The desktop Studio draws at 1.5x at most (a Retina pane at 2x costs nearly twice the GPU for little Dad can see).
    // `?dpr=N` fixes the pixel ratio (and turns off the slow-device drop below), to test whether it causes a stutter.
    const dprParam = Number(flag('dpr'))
    const fixedDpr = dprParam > 0 ? dprParam : 0
    // How fine each kind of screen is drawn, and the level this scene settled on last time: quality.ts.
    const touchScreen = navigator.maxTouchPoints > 0
    const shortSide = Math.min(window.screen.width, window.screen.height)
    const start = touchScreen && shortSide >= 600 ? tabletStart : undefined
    const finest = Math.min(finestDpr(touchScreen, shortSide), start?.maxDpr ?? Infinity)
    const full = { msaa: !start?.fxaa, dpr: Math.min(window.devicePixelRatio || 1, finest), edgesLast }
    // (A robot, or a link that fixes the picture or the frame rate, neither uses nor changes what's remembered.)
    const remembers = !automated && ['dpr', 'aa', 'fps', 'cam', 'cine'].every((k) => flag(k) === null)
    const place = location.hash.split('?')[0].split('/')[2] ?? ''
    const quality = new SceneQuality(`${place}/${name}`, full, remembers ? { storage: () => localStorage, key: savedKey('scene-quality') } : null)
    let dpr = fixedDpr || quality.now.dpr
    // Avoid a mid-play target rebuild on heavy views. The render pass still honors explicit aa overrides.
    let msaa = multisample(renderer, world.scene, quality.now.msaa)
    const msaaHeld = flag('aa') === 'msaa'
    const perf = PerfHud.on ? new PerfHud(el) : null
    // (How smooth it ran, to PostHog and the PR's review page. Not from a robot: it draws at 30 fps, in software.)
    const report = automated ? null : new PerfReport(dpr, since, timesLag ? new GpuWatch(renderer, el) : undefined)
    // (`?profile=1`: everything, every 10 s, for a long test on a real device. profile.ts)
    const prof = profileOn ? new Profiler(renderer, name) : null
    if (report && prof) report.tap = prof
    const note = () => world.perfNote?.() ?? ''
    // (Drawing has begun, after the shaders compiled; the view is going away.)
    let started = false
    let gone = false
    // The camera lab can scale the whole view. Reuse its transform during a turn or pinch so moving a
    // finger doesn't force synchronous layout of the anchors we just repositioned.
    let transform: { left: number; top: number; scale: number } | undefined
    const measure = () => {
      transform = undefined
      // Unscaled (the camera lab shows an iPad's screen scaled down; the world still lays out at the iPad's size).
      const r = el.getBoundingClientRect()
      const k = el.offsetWidth ? r.width / el.offsetWidth : 1
      const w = r.width / k
      const h = r.height / k
      renderer.setPixelRatio(dpr)
      renderer.setSize(w, h, false)
      perf?.event(`resize ${Math.round(w)}x${Math.round(h)} dpr ${dpr}`)
      prof?.look(dpr, msaa)
      prof?.event('resize', { w: Math.round(w), h: Math.round(h), dpr })
      world.setSize(w, h, topProbe.current?.offsetHeight ?? 104)
      // Resizing the canvas clears it, and the canvas is opaque with no kept buffer on a real device (renderer.ts): draw
      // again at once, or the screen flashes black until the next frame (Dad saw it on the mountain road whenever the
      // slow-device pixel-ratio drop below kicked in, or Safari's toolbar resized the page, 2026-10-26). Test browsers
      // keep the buffer, so they never showed it.
      if (started && !gone) world.render()
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    let orientTimer = 0
    const onOrient = () => {
      clearTimeout(orientTimer)
      orientTimer = timers.later(measure, 250)
    }
    window.addEventListener('orientationchange', onOrient)
    window.visualViewport?.addEventListener('resize', onOrient)

    // ---- Frame loop, frame-time stats, and on a slow device: cheaper edges and a gentle pixel-ratio drop ----
    const times: number[] = []
    const sorted: number[] = []
    let nTimes = 0
    let slow = 0
    let stop = () => {}
    /** One step less picture: the cheaper way to smooth edges, or fewer pixels (which first: `edgesLast`, quality.ts). */
    const stepDown = () => {
      while (quality.drop()) {
        const next = quality.now
        if (msaa && !next.msaa && !msaaHeld) {
          perf?.event('edges msaa→fxaa')
          msaa = multisample(renderer, world.scene, next.msaa)
          prof?.look(dpr, msaa)
          prof?.event('quality', { what: 'msaa→fxaa', dpr })
        } else if (next.dpr < dpr && !fixedDpr) {
          perf?.event(`dpr ${dpr}→${next.dpr}`)
          prof?.event('quality', { what: `dpr ${dpr}→${next.dpr}`, dpr: next.dpr })
          dpr = next.dpr
          measure()
        } else continue // (this step is held by the link)
        report?.quality(dpr)
        slow = 0
        return
      }
    }
    const settle = () => quality.end(!refreshHz() || refreshHz() > 32)
    const onHidden = () => {
      if (document.hidden) settle()
    }
    document.addEventListener('visibilitychange', onHidden)
    // The feel lab shows the controls for this shot, including turn-only maps.
    let controls: string | undefined
    let unclaimRoam: (() => void) | null = null
    const begin = () => {
      if (started || gone) return
      started = true
      const t = performance.now()
      prof?.loaded({ make_ms: Math.round(made - since), compile_ms: Math.round(compiledAt - made), prime_ms: Math.round(t - compiledAt), ready_ms: Math.round(t - since) })
      stop = frameLoop(
        (now, dt, idle) => {
          if (pausedRef.current) {
            report?.skip()
            prof?.skip()
            return
          }
          // Frozen in the camera lab: the moment holds, only the camera moves.
          const t0 = performance.now()
          if (camLab.frozen) world.rig.update(dt)
          else world.update(dt)
          overlay?.update(world.collisions)
          const t1 = performance.now()
          world.render()
          const t2 = performance.now()
          // (Hidden since the first drawing out of sight, below.)
          if (canvas.style.visibility) canvas.style.visibility = ''
          report?.frame(now, !idle && !camLab.frozen, t1 - t0, t2 - t1, world.stats.calls, world.stats.tris)
          prof?.frame(now, !idle && !camLab.frozen, t1 - t0, t2 - t1, world.stats.calls + (report?.shadowCalls ?? 0), world.stats.tris + (report?.shadowTris ?? 0), renderer.info.programs?.length ?? 0, fingers.size > 0, note)
          if (perf) {
            perf.frame(now, { update: t1 - t0, render: t2 - t1, calls: world.stats.calls, tris: world.stats.tris, dpr, programs: renderer.info.programs?.length ?? 0, finger: fingers.size > 0, note: world.perfNote?.() ?? '' }, { m: world.rig.camera.matrixWorld.elements, focus: world.perfFocus?.() ?? null })
          }
          world.placeAnchors()
          const roaming = world.roam?.() ?? null
          pad.current?.show(roaming)
          const group = roaming?.walk ? ROAM_ID : roaming && world.rig.shot?.objectFit ? MAP_TOUCH_ID : undefined
          if (group !== controls) {
            unclaimRoam?.()
            controls = group
            unclaimRoam = group ? feelLab.claim(group) : null
          }
          // The last 120 frame times in a ring; fps and p95 worked out every 30 frames (sorting every frame was garbage).
          times[nTimes++ % 120] = dt * 1000
          if (nTimes % 30 === 0) {
            const n = Math.min(nTimes, 120)
            let sum = 0
            for (let i = 0; i < n; i++) sorted[i] = times[i]
            sorted.length = n
            sorted.sort((a, b) => a - b)
            for (let i = 0; i < n; i++) sum += sorted[i]
            world.stats.fps = Math.round(1000 / (sum / n))
            world.stats.p95 = Math.round(sorted[Math.floor(n * 0.95)] ?? 0)
          }
          // (Not in the Studio: its 30 fps cap would read as a slow device.)
          if (!automated && !idle && !world.calm) {
            const late = slowFrame(dt)
            quality.frame(dt, late)
            slow = late ? slow + 1 : Math.max(0, slow - 2)
            if (slow > 90) stepDown()
          }
        },
        () => pausedRef.current || world.calm,
      )
    }
    // Compile the shaders before the first frame so the first seconds don't stutter. (It waits for every material's
    // program; an unmount waits for it, below, and warmUp drops a material another world disposed meanwhile.)
    let compiled = false
    let compiledAt = 0
    const ready = warmUp(renderer, world.scene, world.rig.camera)
    const doneCompiling = () => (compiledAt = performance.now())
    ready.then(doneCompiling, doneCompiling)
    ready.then(() => (compiled = true), () => (compiled = true))
    // Then draw it all once out of sight, or the first frame does that work with the game already moving (renderer.ts).
    canvas.style.visibility = 'hidden'
    ready.then(() => (gone ? undefined : prime(renderer, world.scene, world.rig.camera))).then(begin, begin)

    // ---- Taps and drags (the anchors call the same tracker) ----
    // In screen pixels of the world (the camera lab can show it scaled down, as an iPad inside a desktop window).
    const local = (e: { clientX: number; clientY: number }, dragging = false) => {
      if (!dragging || !transform) {
        const r = el.getBoundingClientRect()
        transform = { left: r.left, top: r.top, scale: el.offsetWidth ? r.width / el.offsetWidth : 1 }
      }
      const { left, top, scale } = transform
      return { x: (e.clientX - left) / scale, y: (e.clientY - top) / scale }
    }
    // Every finger on the world (the canvas or a tap target), for the pinch; and what the fingers are doing now.
    const fingers = new Map<number, { x: number; y: number }>()
    let gesture: { kind: 'turn'; x: number; y: number } | { kind: 'pinch'; a: number; b: number; d0: number; z0: number } | null = null
    /** The finger down is holding something of the world's own (a drag that must not turn the camera). */
    let grabbed = false
    /** Roblox's dynamic thumbstick: the finger whose drag started on the left half walks her (where it went down, in
     *  client px). Other fingers keep turning and pinching the camera meanwhile. */
    let stick: { pointer: number; cx: number; cy: number } | null = null
    const others = () => [...fingers.keys()].filter((k) => k !== stick?.pointer)
    const turnable = () => !!world.roam?.() && world.rig.turnable
    const spread = (a: number, b: number) => {
      const p = fingers.get(a)
      const q = fingers.get(b)
      return p && q ? Math.max(1, Math.hypot(p.x - q.x, p.y - q.y)) : 0
    }
    const onMove = (e: PointerEvent) => {
      if (stick?.pointer === e.pointerId) {
        pad.current?.float(stick.cx, stick.cy, e.clientX, e.clientY)
        return
      }
      const g = gesture
      const p = local(e, !!g)
      if (fingers.has(e.pointerId)) fingers.set(e.pointerId, p)
      const touch = e.pointerType === 'touch'
      if (g?.kind === 'pinch') {
        if (e.pointerId === g.a || e.pointerId === g.b) {
          const d = spread(g.a, g.b)
          const p = fingers.get(g.a)
          const q = fingers.get(g.b)
          if (d && p && q) world.rig.zoomAt((g.z0 * g.d0) / d, (p.x + q.x) / 2, (p.y + q.y) / 2, touch)
        }
        return
      }
      const t = tracker.current
      const held = !!t && t.pointer === e.pointerId
      if (held && g?.kind === 'turn') {
        // Like Roblox: drag right looks right, drag up looks up.
        world.rig.turn(-(p.x - g.x) * ROAM.turn, (p.y - g.y) * ROAM.tilt, touch)
        g.x = p.x
        g.y = p.y
        return
      }
      const travel = held && !grabbed ? Math.hypot(p.x - t.x, p.y - t.y) : 0
      if (held && travel > ROAM.dragStart) {
        // A drag that started on the left half is the thumbstick (wherever she put her finger down); anywhere else
        // it turns the camera. Either way, whatever the world started for the finger (a finger lead) lets go.
        if (world.roam?.()?.walk && !stick && t.x < el.offsetWidth * ROAM.stickSide) {
          world.pointerUp()
          stick = { pointer: t.pointer, cx: t.cx, cy: t.cy }
          tracker.current = null
          pad.current?.float(t.cx, t.cy, e.clientX, e.clientY)
          return
        }
        if (turnable()) {
          world.pointerUp()
          gesture = { kind: 'turn', x: p.x, y: p.y }
          // A phone may deliver a whole swipe in one move. Keep the part past the tap threshold.
          if (touch && world.rig.shot?.objectFit) {
            const over = 1 - ROAM.dragStart / travel
            world.rig.turn(-(p.x - t.x) * over * ROAM.turn, (p.y - t.y) * over * ROAM.tilt, true)
          }
          return
        }
      }
      world.pointerMove(p.x, p.y, t?.x ?? p.x, t?.y ?? p.y, held)
    }
    const onUp = (e: PointerEvent) => {
      const had = fingers.delete(e.pointerId)
      if (stick?.pointer === e.pointerId) {
        stick = null
        pad.current?.sink()
        return
      }
      const g = gesture
      if (g?.kind === 'pinch') {
        // Both fingers off ends the pinch; one finger left on doesn't start anything new.
        if (had && !others().length) gesture = null
        return
      }
      const t = tracker.current
      if (!t || t.pointer !== e.pointerId) return
      tracker.current = null
      grabbed = false
      if (g?.kind === 'turn') {
        gesture = null
        return
      }
      const p = local(e)
      world.pointerUp()
      if (Math.hypot(p.x - t.x, p.y - t.y) < 14 && performance.now() - t.t < 900) world.tap(p.x, p.y, t.id)
    }
    const onDown = (e: PointerEvent, id?: string) => {
      if (e.button > 0) return
      const p = local(e)
      fingers.set(e.pointerId, p)
      if (gesture?.kind === 'pinch') return
      // A second finger (besides one on the thumbstick): a pinch (the first finger's tap, lead or turn is called off).
      const free = others()
      if (free.length === 2 && turnable() && !grabbed) {
        const [a, b] = free
        if (tracker.current && gesture?.kind !== 'turn') world.pointerUp()
        tracker.current = null
        gesture = { kind: 'pinch', a, b, d0: spread(a, b), z0: world.rig.user.zoom }
        return
      }
      if (tracker.current) return
      tracker.current = { x: p.x, y: p.y, cx: e.clientX, cy: e.clientY, t: performance.now(), pointer: e.pointerId, id }
      world.pointerDown(p.x, p.y, id)
      grabbed = world.roamGrabbed?.() ?? false
    }
    // A keyboard walks her too (on a laptop): WASD or the arrows.
    const keys = new Set<string>()
    const KEY: Record<string, [number, number]> = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }
    const steerKeys = () => {
      let x = 0
      let y = 0
      for (const k of keys) {
        x += KEY[k][0]
        y += KEY[k][1]
      }
      const d = Math.hypot(x, y) || 1
      world.roamStick?.(x / d, y / d)
    }
    const typing = (e: KeyboardEvent) => e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))
    const onKeyDown = (e: KeyboardEvent) => {
      const r = world.roam?.()
      if (!r || typing(e) || e.metaKey || e.ctrlKey || e.altKey) return
      if (KEY[e.code] && r.walk) {
        keys.add(e.code)
        steerKeys()
        e.preventDefault()
      }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if (!keys.delete(e.code)) return
      steerKeys()
    }
    const onBlur = () => {
      if (!keys.size) return
      keys.clear()
      steerKeys()
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    const onCanvasDown = (e: PointerEvent) => onDown(e)
    canvas.addEventListener('pointerdown', onCanvasDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    downFromAnchor.current = (e, id) => onDown(e.nativeEvent, id)
    // No page zoom or double-tap zoom over the world (iPad Safari): a pinch zooms the world's camera instead.
    const stopGesture = (e: Event) => e.preventDefault()
    // A Mac trackpad's pinch: Safari tells it as gesture events (scale: 1 when the fingers went down), the other
    // browsers as a scroll with ctrl held. (On an iPad or iPhone the fingers' own pointers do the pinch above.)
    const mac = navigator.maxTouchPoints === 0
    let macPinch: number | null = null
    const onGestureStart = (e: Event) => {
      e.preventDefault()
      if (mac && turnable()) macPinch = world.rig.user.zoom
    }
    const onGestureChange = (e: Event) => {
      e.preventDefault()
      const g = e as Event & { scale?: number; clientX?: number; clientY?: number }
      if (macPinch === null || !g.scale || !turnable()) return
      const p = g.clientX !== undefined && g.clientY !== undefined ? local({ clientX: g.clientX, clientY: g.clientY }) : { x: el.offsetWidth / 2, y: el.offsetHeight / 2 }
      world.rig.zoomAt(macPinch / g.scale, p.x, p.y)
    }
    const onGestureEnd = (e: Event) => {
      e.preventDefault()
      macPinch = null
    }
    const onWheel = (e: WheelEvent) => {
      if (!turnable()) return
      e.preventDefault()
      if (macPinch !== null) return
      // (Lines or pages: about 16 px a line. A pinch scrolls in small steps, so it counts for more.)
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1)
      const k = e.ctrlKey ? 0.01 : 0.002
      const p = local(e)
      world.rig.zoomAt(world.rig.user.zoom * Math.exp(Math.max(-60, Math.min(60, dy)) * k), p.x, p.y)
    }
    el.addEventListener('gesturestart', onGestureStart)
    el.addEventListener('gesturechange', onGestureChange)
    el.addEventListener('gestureend', onGestureEnd)
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('dblclick', stopGesture)

    // ---- A lost GPU context (the iPad reclaims it in the background): the screen offers to wake it ----
    const onLost = (e: Event) => {
      e.preventDefault()
      stop()
      report?.end('gpu_lost')
      prof?.event('gpu_lost', {}, true)
      quality.gpuLost()
      dropRenderer(renderer)
      modeRef.current('lost')
    }
    canvas.addEventListener('webglcontextlost', onLost)

    // (programs: compiled shader programs so far; one that appears mid-play was a compile hitch, scripts/qa-perf.mjs.)
    // (vertices: the corners the GPU shades for everything showing, before culling: an indexed shape shades each once.)
    const vertices = () => {
      let n = 0
      world.scene.traverseVisible((o) => {
        const g = (o as Mesh).geometry
        if ((o as Mesh).isMesh && g?.attributes.position) n += g.attributes.position.count * ((o as InstancedMesh).isInstancedMesh ? (o as InstancedMesh).count : 1)
      })
      return n
    }
    window[qaKey] = () => ({ mode: 'webgl', ...world.qa(), stats: { ...world.stats, dpr, msaa, programs: renderer.info.programs?.length ?? 0, vertices: vertices() }, memory: world.memory() })

    return () => {
      stop()
      settle()
      document.removeEventListener('visibilitychange', onHidden)
      report?.dispose()
      prof?.dispose()
      perf?.dispose()
      unclaimRoam?.()
      camLab.detach(lab)
      if (window.__kaylee3d === qa3d) delete window.__kaylee3d
      ro.disconnect()
      clearTimeout(orientTimer)
      window.removeEventListener('orientationchange', onOrient)
      window.visualViewport?.removeEventListener('resize', onOrient)
      canvas.removeEventListener('pointerdown', onCanvasDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      canvas.removeEventListener('webglcontextlost', onLost)
      el.removeEventListener('gesturestart', onGestureStart)
      el.removeEventListener('gesturechange', onGestureChange)
      el.removeEventListener('gestureend', onGestureEnd)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('dblclick', stopGesture)
      downFromAnchor.current = null
      if (window[qaKey]) delete window[qaKey]
      gone = true
      world.timers?.dispose()
      // Left before the shaders finished compiling (a quick section link, a leg swap): free it once they have.
      const dispose = () => {
        overlay?.dispose()
        releaseDaylight()
        world.dispose()
      }
      if (compiled) dispose()
      else ready.then(dispose, dispose)
      worldRef.current = null
      canvas.remove()
      releaseRenderer(renderer)
    }
  }, [])

  return (
    // Its own stacking layer: the tap targets' z-indexes (by depth) never climb over the screen's overlays.
    <div ref={host} style={{ position: 'absolute', inset: 0, isolation: 'isolate', touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none' }}>
      <div ref={topProbe} style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 'var(--top-clear)', pointerEvents: 'none' }} />
      {anchors(
        {
          onDown: (e, id) => downFromAnchor.current?.(e, id),
          onKey: (id) => worldRef.current?.tap(0, 0, id),
          onHover: (id) => worldRef.current?.hoverAnchor?.(id),
        },
        anchorEls.current,
      )}
      <RoamPad ref={pad} onStick={(x, y) => worldRef.current?.roamStick?.(x, y)} />
    </div>
  )
}

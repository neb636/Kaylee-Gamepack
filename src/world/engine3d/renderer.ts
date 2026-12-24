// One WebGL renderer for the whole page. The house remounts on every section link and on the way back from the party
// screen (and twice in React's StrictMode); reusing one context keeps compiled shaders warm and stays far below the
// handful of contexts iOS allows. Released a minute after the last user leaves.
//
// We create the WebGL2 context ourselves: if three.js creates it and that fails, it logs console.error first (the
// smoke tests fail on any console error) and WebGL1 isn't supported any more. Every iPad has WebGL2.
import { Mesh, NoToneMapping, SRGBColorSpace, WebGLRenderer, type Camera, type Object3D, type Scene } from 'three'
import { automated } from './flags'
import { countShadows } from './gpuWatch'
import { lightStyle, prepareDaylight, type LightStyle } from './look'
import { lighting } from './goldenLook'
import { installLookPass } from './lookPass'
import { aimShadows } from './shadows'
import { installSoftPass } from './softPass'

let shared: { renderer: WebGLRenderer; users: number; timer?: ReturnType<typeof setTimeout>; pass: ReturnType<typeof scenePass> } | null = null

export function acquireRenderer(): WebGLRenderer {
  if (shared) {
    clearTimeout(shared.timer)
    shared.users++
    return shared.renderer
  }
  const canvas = document.createElement('canvas')
  // preserveDrawingBuffer only for automated screenshots (it costs a copy every frame on a real device).
  // The contact shade draws each frame into its own texture first and smooths the edges there
  // (softPass.ts), so the screen itself needn't be multisampled.
  const context = canvas.getContext('webgl2', { antialias: false, alpha: false, stencil: false, depth: true, powerPreference: 'high-performance', preserveDrawingBuffer: automated })
  if (!context) throw new Error('WebGL2 is not available')
  const renderer = new WebGLRenderer({ canvas, context, reversedDepthBuffer: true })
  const reversed = renderer.state.buffers.depth.getReversed()
  // (Inside the reversed-depth wrapper: cameras are already reversed when the contact shade reads them.)
  const pass = scenePass(renderer, reversed)
  renderer.shadowMap.enabled = true
  if (reversed) reverseDepthQuietly(renderer)
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = NoToneMapping
  countShadows(renderer)
  renderer.debug.checkShaderErrors = import.meta.env.DEV
  // (Materials with their own clippingPlanes, like the lake reflections in canada/activities/canoe, cut themselves off.)
  renderer.localClippingEnabled = true
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;-webkit-tap-highlight-color:transparent;outline:none'
  shared = { renderer, users: 1, pass }
  return renderer
}

// A single canvas survives navigation. Choose from the scene being drawn, including
// when a trip opens without a page load. Retain only one set of full-size targets.
function scenePass(renderer: WebGLRenderer, reversed: boolean) {
  const render = renderer.render.bind(renderer)
  let active: LightStyle | undefined
  let pass: ReturnType<typeof installSoftPass> | undefined
  let msaa = true
  // Small maps of both looks drawn in turn (homeMaps.ts): the look not in use waits here instead of being rebuilt each frame.
  let keeping = false
  const waiting = new Map<LightStyle | undefined, NonNullable<typeof pass>>()
  function select(style: LightStyle | undefined) {
    if (!pass || style !== active) {
      if (pass && keeping) waiting.set(active, pass)
      else pass?.dispose()
      active = style
      const kept = waiting.get(style)
      waiting.delete(style)
      pass = kept ?? (style ? installLookPass(renderer, reversed, render, lighting(style)) : installSoftPass(renderer, reversed, render))
      pass.multisample(msaa)
    }
    return pass
  }
  renderer.render = (scene, camera) => {
    const style = lightStyle(scene)
    if (renderer.getRenderTarget() !== null) {
      if (!style) prepareDaylight(scene, camera)
      return render(scene, camera)
    }
    select(style).drawFrame(scene, camera)
  }
  return {
    multisample(on: boolean, scene: Object3D) {
      const current = select(lightStyle(scene))
      msaa = on
      return current.multisample(on)
    },
    keep(on: boolean) {
      keeping = on
      if (on) return
      for (const p of waiting.values()) p.dispose()
      waiting.clear()
    },
    dispose() {
      this.keep(false)
      pass?.dispose()
    },
  }
}

/**
 * Reversed depth: the depth buffer counts from 1 at the camera to 0 far away, so the GPU's floating-point depth
 * (iPad, iPhone and Mac all draw with 32-bit float depth) keeps its precision all the way out, instead of running out a
 * few hundred meters away. That's what made flat things on a face (a tower's door, a window, a decal) shimmer far off:
 * z-fighting. Every device since iOS 17.4 has it (EXT_clip_control); without it nothing changes.
 *
 * three.js handles most of what changes with it: a polygon offset still pulls toward the camera with the usual negative
 * numbers (polygonOffsetFactor: -2 = "in front"), and see-through things still draw back to front (since r187 it flips
 * both itself; flipping them here as well would undo it, and painted eyes would sink behind the face). One thing is put
 * back here so no game has to know:
 * - three.js leaves each camera's projection matrix reversed after drawing, which flips `.project(camera).z` (games
 *   test `z < 1` for "in front of the camera" and compare z for "nearest"). Cameras are reversed only while drawing.
 */
function reverseDepthQuietly(renderer: WebGLRenderer) {
  const render = renderer.render.bind(renderer)
  renderer.render = (scene, camera) => {
    const cam = camera as Camera & { _reversedDepth?: boolean; updateProjectionMatrix?: () => void }
    if (!cam.updateProjectionMatrix || cam._reversedDepth) return render(scene, camera)
    cam._reversedDepth = true
    cam.updateProjectionMatrix()
    try {
      render(scene, camera)
    } finally {
      cam._reversedDepth = false
      cam.updateProjectionMatrix()
    }
  }
}

/**
 * How the 3D worlds' edges are smoothed: 4x multisampling (true, the best picture) or FXAA (false, about a third less
 * work for the GPU on a big screen). Returns what it is now: `?aa=msaa` or `?aa=fxaa` holds one.
 */
export function multisample(renderer: WebGLRenderer, scene: Object3D, on: boolean): boolean {
  return shared?.renderer === renderer ? shared.pass.multisample(on, scene) : on
}

/** Keep the finishing pass of every look that is drawn (true), for small pictures of different looks drawn in turn, or
 *  only the one in use (false, as for a full-size world: each holds targets as big as the canvas). */
export function keepPasses(renderer: WebGLRenderer, on: boolean) {
  if (shared?.renderer === renderer) shared.pass.keep(on)
}

export function releaseRenderer(renderer: WebGLRenderer) {
  if (!shared || shared.renderer !== renderer) return
  shared.users--
  if (shared.users > 0) return
  const s = shared
  s.timer = setTimeout(() => {
    if (shared !== s || s.users > 0) return
    shared = null
    s.pass.dispose()
    s.renderer.dispose()
    s.renderer.forceContextLoss()
  }, 60_000)
}

/** After a lost context the renderer can't be reused: the next mount makes a new one. */
export function dropRenderer(renderer: WebGLRenderer) {
  if (shared?.renderer === renderer) shared = null
}

/**
 * Shows every hidden thing under `root` (for a shader compile), and returns how to put it back. A light that is hidden
 * (itself or by a hidden parent) stays out: the number of lights is part of every shader, so counting one more would
 * compile shaders the scene never uses.
 */
function revealForCompile(root: Object3D): () => void {
  const shown: Object3D[] = []
  const dark: Object3D[] = []
  const walk = (o: Object3D, hidden: boolean) => {
    const h = hidden || !o.visible
    if ((o as Object3D & { isLight?: boolean }).isLight) {
      if (h && o.visible) {
        o.visible = false
        dark.push(o)
      }
    } else if (!o.visible) {
      o.visible = true
      shown.push(o)
    }
    for (const c of o.children) walk(c, h)
  }
  walk(root, false)
  return () => {
    for (const o of shown) o.visible = false
    for (const o of dark) o.visible = true
  }
}

/**
 * `renderer.compileAsync`, minus its crash. three.js polls every material of the scene until its shader program is
 * ready, and throws inside that poll ("reading 'isReady'", uncaught: the promise never settles and the world is never
 * drawn) when a material is disposed meanwhile. That happens when two worlds share a material and the first one is
 * freed while the second warms up: a section left during its own warm-up is freed when its shaders are done (View3D),
 * which can land in the middle of the next section's. A disposed material has nothing left to wait for, so it's dropped.
 */
export function warmUp(renderer: WebGLRenderer, scene: Object3D, camera: Camera, lightsFrom: Scene | null = null): Promise<void> {
  // three.js only compiles what's visible, so a thing hidden at the start (a steer marker, an aim ring, the next room)
  // would compile the first time it shows, mid-play: a stutter. Everything shows for the compile (nothing is drawn).
  const restore = revealForCompile(scene)
  let pending: ReturnType<WebGLRenderer['compile']>
  try {
    prepareDaylight(scene, camera)
    // (The golden look's shadows are part of every shader that takes them: set up before the compile, not on the first frame.)
    if (lightStyle(scene) && (scene as Scene).isScene) aimShadows(renderer, scene as Scene, camera)
    pending = renderer.compile(scene, camera, lightsFrom)
  } finally {
    restore()
  }
  const props = renderer.properties
  return new Promise((resolve) => {
    const check = () => {
      for (const m of pending) {
        const program = (props.get(m) as { currentProgram?: { isReady(): boolean } }).currentProgram
        if (!program || program.isReady()) pending.delete(m)
      }
      if (pending.size === 0) resolve()
      else setTimeout(check, 10)
    }
    // (Without parallel compiling, give the driver a moment first, as three.js does.)
    if (renderer.extensions.has('KHR_parallel_shader_compile')) check()
    else setTimeout(check, 10)
  })
}

/** Longest wait for the GPU to finish the hidden first picture (a phone in trouble still gets its game). */
const PRIME_MS = 1500

/**
 * Draws the whole world once before it starts: what is hidden or behind the camera too, where nobody sees it (the
 * caller keeps the canvas hidden). `warmUp` compiles the shaders, but the rest waits for the first real draw: the
 * shadows' and the contact shade's own shaders, every shape and texture on its way to the GPU, and the GPU's setup for
 * each. All of it landed in the first frame, or the moment a thing first came into view: a freeze of 80-400 ms at the
 * start of nearly every game on an iPhone, with the car already rolling. Resolves once the GPU has caught up.
 */
export function prime(renderer: WebGLRenderer, scene: Object3D, camera: Camera): Promise<void> {
  const restore = revealForCompile(scene)
  const culled: Object3D[] = []
  scene.traverse((o) => {
    if (!(o instanceof Mesh) || !o.frustumCulled) return
    o.frustumCulled = false
    culled.push(o)
  })
  try {
    // (One corner is enough: the setup is the cost, not the pixels.)
    renderer.setScissor(0, 0, 8, 8)
    renderer.setScissorTest(true)
    renderer.render(scene, camera)
  } finally {
    renderer.setScissorTest(false)
    for (const o of culled) o.frustumCulled = true
    restore()
  }
  const gl = renderer.getContext() as WebGL2RenderingContext
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
  if (!sync) return Promise.resolve()
  const from = performance.now()
  return new Promise((resolve) => {
    const check = () => {
      const state = gl.clientWaitSync(sync, gl.SYNC_FLUSH_COMMANDS_BIT, 0)
      if (state === gl.TIMEOUT_EXPIRED && performance.now() - from < PRIME_MS) return void setTimeout(check, 5)
      gl.deleteSync(sync)
      resolve()
    }
    check()
  })
}

// One WebGL renderer for the whole page. The house remounts on every section link and on the way back from the party
// screen (and twice in React's StrictMode); reusing one context keeps compiled shaders warm and stays far below the
// handful of contexts iOS allows. Released a minute after the last user leaves.
//
// We create the WebGL2 context ourselves: if three.js creates it and that fails, it logs console.error first (the
// smoke tests fail on any console error) and WebGL1 isn't supported any more. Every iPad has WebGL2.
import { NoToneMapping, SRGBColorSpace, WebGLRenderer, type Camera, type Object3D, type Scene } from 'three'
import { automated } from './flags'
import { countShadows } from './gpuWatch'
import { prepareDaylight } from './look'
import { installSoftPass, type ContactPairs } from './softPass'

let shared: { renderer: WebGLRenderer; users: number; timer?: ReturnType<typeof setTimeout>; pass: ReturnType<typeof installSoftPass> } | null = null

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
  const pass = installSoftPass(renderer, reversed)
  renderer.shadowMap.enabled = true
  if (reversed) reverseDepthQuietly(renderer, context)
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

/**
 * Reversed depth: the depth buffer counts from 1 at the camera to 0 far away, so the GPU's floating-point depth
 * (iPad, iPhone and Mac all draw with 32-bit float depth) keeps its precision all the way out, instead of running out a
 * few hundred meters away. That's what made flat things on a face (a tower's door, a window, a decal) shimmer far off:
 * z-fighting. Every device since iOS 17.4 has it (EXT_clip_control); without it nothing changes.
 *
 * Two things change with it, and both are put back here so no game has to know:
 * - A polygon offset pulls toward the camera with *positive* numbers now. Materials keep writing the usual negative
 *   ones (polygonOffsetFactor: -2 = "in front"); the context flips the sign.
 * - three.js leaves each camera's projection matrix reversed after drawing, which flips `.project(camera).z` (games
 *   test `z < 1` for "in front of the camera" and compare z for "nearest"). Cameras are reversed only while drawing.
 * - three.js's draw order sorts by that z too: see-through things would draw nearest first. Its sorts are flipped.
 */
function reverseDepthQuietly(renderer: WebGLRenderer, gl: WebGL2RenderingContext) {
  const offset = gl.polygonOffset.bind(gl)
  gl.polygonOffset = (factor, units) => offset(-factor, -units)
  // three.js sorts by projected z, which now shrinks with distance: flip the z step of its own two sorts, so see-through
  // things still draw back to front (and solid ones front to back).
  renderer.setOpaqueSort((a, b) =>
    a.groupOrder !== b.groupOrder ? a.groupOrder - b.groupOrder
    : a.renderOrder !== b.renderOrder ? a.renderOrder - b.renderOrder
    : a.material.id !== b.material.id ? a.material.id - b.material.id
    : a.z !== b.z ? b.z - a.z
    : a.id - b.id)
  renderer.setTransparentSort((a, b) =>
    a.groupOrder !== b.groupOrder ? a.groupOrder - b.groupOrder
    : a.renderOrder !== b.renderOrder ? a.renderOrder - b.renderOrder
    : a.z !== b.z ? a.z - b.z
    : a.id - b.id)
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
export function multisample(renderer: WebGLRenderer, on: boolean): boolean {
  return shared?.renderer === renderer ? shared.pass.multisample(on) : on
}

/** How finely the contact shade is sampled, for the scene that is opening. Returns what it is now. */
export function contactShade(renderer: WebGLRenderer, pairs: ContactPairs): ContactPairs {
  return shared?.renderer === renderer ? shared.pass.contactPairs(pairs) : pairs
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

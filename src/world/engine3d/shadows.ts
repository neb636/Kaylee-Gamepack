// The sun's shadows, for the looks that have them (goldenLook.ts): every 3D world gets them with no changes of its own.
//
// Before a world is drawn, its sun (the first DirectionalLight in the scene: toon.ts makeLights) is told to cast a
// shadow, every solid toon shape is told to cast and to take one, and the shadow picture is aimed: a square box in the
// sun's own view, just big enough for what the camera sees around the spot it looks at (so its pixels aren't spent on
// the far hills), moved in whole pixels so shadow edges don't crawl when the camera does.
//
// A world that plays in one spot of a wide land says so with `scene.userData.sunReach = { at: Vector3, r }`: shadows are
// only drawn within `r` meters of `at`, so they're sharp there (the far hills go without).
//
// What casts: meshes with a solid MeshToonMaterial. Not see-through things, not flat-lit ones (skies, glows, signs), not
// outlines. `userData.castShadow = true | false` on a mesh (or a group, for all in it) says otherwise (a painted land with its own shader casts; a
// ceiling that would put the whole room in the dark doesn't). What takes a shadow: every toon material, and our own
// shaders that include goldenLook.ts's SUN_SHADOW pieces.
import { BackSide, Box3, Matrix4, Object3D, Sphere, Vector3, type Camera, type DirectionalLight, type InstancedMesh, type Material, type Mesh, type PerspectiveCamera, type Scene, type WebGLRenderer } from 'three'
import { lighting, shadeGolden } from './goldenLook'
import { lightingRevision, lightStyle, type LightStyle } from './look'

interface Kept {
  sun: DirectionalLight | null
  /** Everything that casts, in one box. */
  box: Box3
  revision: number
  stamp: number
  frame: number
  /** Frames drawn, to redraw the shadow picture every `shadowEvery`. */
  n: number
  /** The camera layers it was looked through for (a floating board game upstairs has a sun on a layer of its own). */
  layers: number
}
const kept = new WeakMap<Scene, Kept>()

/** Counts every `add` anywhere, so a scene is looked through again only when something joined one. */
let stamp = 0
let counting = false
function countAdds() {
  if (counting) return
  counting = true
  const add = Object3D.prototype.add
  Object3D.prototype.add = function (this: Object3D, ...a: Object3D[]) {
    stamp++
    return add.apply(this, a)
  }
}

const sphere = new Sphere()
const view = new Matrix4()
const inv = new Matrix4()
const eye = new Vector3()
const aim = new Vector3()
const up = new Vector3(0, 1, 0)
const p = new Vector3()
const fwd = new Vector3()
const corner = new Vector3()

function casts(o: Mesh, said: boolean | undefined): boolean {
  if (typeof said === 'boolean') return said
  const m = (Array.isArray(o.material) ? o.material[0] : o.material) as (Material & { isMeshToonMaterial?: boolean }) | undefined
  return !!m && m.isMeshToonMaterial === true && !m.transparent && m.depthWrite && m.side !== BackSide && m.visible && m.opacity >= 1
}

/** Looks through the scene: finds the sun the camera sees by, says who casts and who takes shadows, and boxes up what
 *  casts and shows. */
function survey(scene: Scene, camera: Camera, k: Kept, style: LightStyle) {
  k.sun = null
  k.box.makeEmpty()
  const walk = (o: Object3D, shown: boolean, told: boolean | undefined) => {
    const vis = shown && o.visible
    // (What a group says goes for everything in it, unless something inside says otherwise.)
    const said = typeof o.userData.castShadow === 'boolean' ? (o.userData.castShadow as boolean) : told
    const light = o as DirectionalLight
    if (light.isDirectionalLight && vis && !k.sun && light.layers.test(camera.layers)) k.sun = light
    const mesh = o as Mesh
    if (mesh.isMesh) {
      if (Array.isArray(mesh.material)) {
        for (const m of mesh.material) shadeGolden(m, style)
      } else shadeGolden(mesh.material, style)
      if (mesh.userData.blobShadow) mesh.layers.disableAll()
      mesh.castShadow = casts(mesh, said)
      mesh.receiveShadow = mesh.userData.receiveShadow !== false
      if (mesh.castShadow && vis && mesh.geometry) {
        const inst = mesh as unknown as InstancedMesh
        if (inst.isInstancedMesh) {
          if (!inst.boundingSphere) inst.computeBoundingSphere()
          if (inst.boundingSphere) sphere.copy(inst.boundingSphere)
        } else {
          if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere()
          sphere.copy(mesh.geometry.boundingSphere!)
        }
        sphere.applyMatrix4(mesh.matrixWorld)
        // (A shape with no size yet, or a broken one, would spoil the box.)
        if (Number.isFinite(sphere.radius) && sphere.radius > 0 && sphere.radius < 4000) {
          k.box.expandByPoint(p.copy(sphere.center).addScalar(sphere.radius))
          k.box.expandByPoint(p.copy(sphere.center).addScalar(-sphere.radius))
        }
      }
    }
    for (const c of o.children) walk(c, vis, said)
  }
  walk(scene, true, undefined)
}

/** The scene's sun, after `aimShadows`: how far the camera is from the spot it lights (lookPass.ts fades far things by
 *  it), and which way it stands from there. */
export const SUN = { focus: 10, toward: new Vector3(0.69, 0.69, 0.22) }

/**
 * Gets `scene`'s shadows ready for a frame from `camera`: call before drawing it, and before its shaders compile
 * (renderer.ts), so they compile once, with shadows.
 */
export function aimShadows(renderer: WebGLRenderer, scene: Scene, camera: Camera) {
  const style = lightStyle(scene)
  if (!style) return
  const L = lighting(style)
  countAdds()
  // (renderer.ts turns shadows on for every world; the soft edge is three's own filter, `shadowSoft` pixels wide.)
  let k = kept.get(scene)
  if (!k) kept.set(scene, (k = { sun: null, box: new Box3(), revision: -1, stamp: -1, frame: 0, n: 0, layers: 0 }))
  const frame = renderer.info.render.frame
  // Looked through again when something was added anywhere (not more than every 10 frames), and now and then anyway
  // (things that move, things shown and hidden).
  // (And at once when the camera moves to other layers: the house's upstairs board games.)
  if (k.revision !== lightingRevision || k.layers !== camera.layers.mask || (k.stamp !== stamp && frame - k.frame >= 10) || frame - k.frame >= 45) {
    scene.updateMatrixWorld()
    survey(scene, camera, k, style)
    k.layers = camera.layers.mask
    k.revision = lightingRevision
    k.stamp = stamp
    k.frame = frame
  }
  const sun = k.sun
  const cam = camera as PerspectiveCamera
  if (!sun || !cam.isPerspectiveCamera || k.box.isEmpty()) return
  const shadow = sun.shadow
  if (!sun.castShadow) {
    sun.castShadow = true
    shadow.mapSize.set(L.shadowMap, L.shadowMap)
  }
  shadow.radius = L.shadowSoft
  shadow.intensity = 1

  // ---- The sun's own view: looking from where it stands to what it lights (as three.js will, LightShadow.js).
  sun.updateMatrixWorld()
  sun.target.updateMatrixWorld()
  eye.setFromMatrixPosition(sun.matrixWorld)
  aim.setFromMatrixPosition(sun.target.matrixWorld)
  view.lookAt(eye, aim, up).setPosition(eye)
  SUN.toward.subVectors(eye, aim).normalize()
  inv.copy(view).invert()

  // ---- What the camera sees round the spot it looks at: a ball round the near part of its view.
  cam.updateMatrixWorld()
  eye.setFromMatrixPosition(cam.matrixWorld)
  const focus = Math.max(2, eye.distanceTo(aim))
  SUN.focus = focus
  const far = Math.min(cam.far, focus * 2.4)
  const tan = Math.tan((cam.fov * Math.PI) / 360)
  const k2 = tan * tan * (1 + cam.aspect * cam.aspect)
  const d = Math.min(far, (far * (1 + k2)) / 2)
  const r = Math.sqrt((far - d) * (far - d) + far * far * k2)
  cam.getWorldDirection(fwd)
  p.copy(eye).addScaledVector(fwd, d).applyMatrix4(inv)
  let x0 = p.x - r
  let x1 = p.x + r
  let y0 = p.y - r
  let y1 = p.y + r
  let zNear = p.z + r
  let zFar = p.z - r
  // ---- ...and no bigger than everything that casts (a floating map is smaller than the view round it).
  let bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity, bz0 = Infinity, bz1 = -Infinity
  for (let i = 0; i < 8; i++) {
    corner.set(i & 1 ? k.box.max.x : k.box.min.x, i & 2 ? k.box.max.y : k.box.min.y, i & 4 ? k.box.max.z : k.box.min.z).applyMatrix4(inv)
    bx0 = Math.min(bx0, corner.x); bx1 = Math.max(bx1, corner.x)
    by0 = Math.min(by0, corner.y); by1 = Math.max(by1, corner.y)
    bz0 = Math.min(bz0, corner.z); bz1 = Math.max(bz1, corner.z)
  }
  x0 = Math.max(x0, bx0); x1 = Math.min(x1, bx1)
  y0 = Math.max(y0, by0); y1 = Math.min(y1, by1)
  const reach = scene.userData.sunReach as { at: Vector3; r: number } | undefined
  if (reach) {
    p.copy(reach.at).applyMatrix4(inv)
    x0 = Math.max(x0, p.x - reach.r); x1 = Math.min(x1, p.x + reach.r)
    y0 = Math.max(y0, p.y - reach.r); y1 = Math.min(y1, p.y + reach.r)
    zFar = Math.max(zFar, p.z - reach.r * 1.5)
  }
  if (x1 <= x0 || y1 <= y0) return
  // Anything between the sun and the view may cast into it; nothing behind the view's far side matters.
  zNear = reach ? Math.min(bz1, p.z + reach.r * 1.5) : Math.max(zNear, bz1)
  zFar = Math.max(zFar, bz0)
  // ---- Square, its size in steps (so it doesn't breathe as the camera drifts), moved in whole shadow pixels.
  const need = Math.max(x1 - x0, y1 - y0) * 1.04
  const size = Math.pow(1.1, Math.ceil(Math.log(need) / Math.log(1.1)))
  const texel = size / L.shadowMap
  const cx = Math.round((x0 + x1) / 2 / texel) * texel
  const cy = Math.round((y0 + y1) / 2 / texel) * texel
  const c = shadow.camera
  c.left = cx - size / 2
  c.right = cx + size / 2
  c.bottom = cy - size / 2
  c.top = cy + size / 2
  c.near = -zNear - 2
  c.far = -zFar + 2
  c.updateProjectionMatrix()
  // A shape mustn't shade itself: the spot looked up is nudged off the surface by a shadow pixel or so, and toward the sun.
  const depth = c.far - c.near
  shadow.normalBias = texel * (1.2 + L.shadowSoft * 0.5)
  // (The usual sign with reversed depth too: three.js flips it itself since r187.)
  shadow.bias = -(texel * 1.5 + 0.01) / depth
  // Every other frame, if the look says so: three.js keeps the last picture and where it was aimed together.
  const every = Math.max(1, Math.round(L.shadowEvery))
  shadow.autoUpdate = every === 1
  if (every > 1 && k.n++ % every === 0) shadow.needsUpdate = true
}

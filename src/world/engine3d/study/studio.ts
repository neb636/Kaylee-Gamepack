import {
  BackSide,
  Color,
  DepthTexture,
  GreaterEqualCompare,
  LessEqualCompare,
  LinearFilter,
  Matrix4,
  Mesh,
  MeshDepthMaterial,
  MeshToonMaterial,
  OrthographicCamera,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  UnsignedIntType,
  Vector3,
  WebGLRenderTarget,
  type Camera,
  type Material,
  type Object3D,
  type WebGLRenderer,
} from 'three'
import { stage, type Stage } from './mode'
import { TOY_LIGHT } from './shade'
import { surface } from './surfaces'

// The light camera covers a play area, not the whole level. One map unit can be a street or an entire province.
const setups: Record<Stage, [number, number, number, number]> = {
  // width, center x, y, z
  map: [20, 0, 0, 0],
  city: [10, 0, 0, 0],
  krabi: [10, 0, 0, 0],
  hall: [24, -3, 2, 0],
  barber: [7, 0, 1, 0],
  farm: [7, 0, 1, 0.5],
  rice: [21, 0, 0, 0],
  home: [9, 1, 4, -18],
  bay: [315, 0, 4, 0],
}
const CAST = 29
const REFLECT = 30
const prepare = new WeakMap<WebGLRenderer, (s: Object3D) => void>()

export function prepareStudy(renderer: WebGLRenderer, scene: Object3D) {
  prepare.get(renderer)?.(scene)
}

export function createStudio(renderer: WebGLRenderer, reversed: boolean) {
  const moon = { value: Number(new URLSearchParams(location.search).get('study') === 'moon') }
  const switchLight = (e: Event) => {
    const id = (e as CustomEvent).detail
    if (!where || where !== stage() || (id !== 'sun' && id !== 'moon')) return
    moon.value = Number(id === 'moon')
    // Tell the gallery that this scene handled the change without a reload.
    e.preventDefault()
  }
  window.addEventListener('light-study', switchLight)
  const sun = new OrthographicCamera()
  sun.layers.set(CAST)
  const mirrored = new PerspectiveCamera()
  mirrored.layers.set(REFLECT)
  mirrored.matrixAutoUpdate = false
  ;(mirrored as Camera & { _reversedDepth?: boolean })._reversedDepth = reversed
  const flip = new Matrix4().makeScale(1, -1, 1)
  const pool = new WebGLRenderTarget(352, 224)
  let water = false
  const dim = 1024
  const target = new WebGLRenderTarget(dim, dim)
  const depth = (target.depthTexture = new DepthTexture(dim, dim, UnsignedIntType))
  depth.minFilter = depth.magFilter = LinearFilter
  depth.compareFunction = reversed ? GreaterEqualCompare : LessEqualCompare
  const caster = new MeshDepthMaterial({ side: BackSide, colorWrite: false })
  const key = new Vector3()
  const center = new Vector3()
  const uniforms = {
    uKey: { value: key },
    uMoon: moon,
    tSun: { value: depth },
    uLightFromView: { value: new Matrix4() },
    uCast: { value: 0 },
    uBias: { value: 0 },
    uBoard: { value: 0 },
    uWorld: { value: new Matrix4() },
    uFarm: { value: 0 },
  }
  const materials = new Map<Material, () => void>()
  let current: Scene | null = null
  let where: Stage | null = null
  let width = 0
  function reset() {
    for (const undo of materials.values()) undo()
    materials.clear()
  }

  function mount(s: Object3D) {
    if (!(s instanceof Scene) || s === current) return
    reset()
    current = s
    water = false
    where = stage()
    uniforms.uCast.value = 0
    uniforms.uBoard.value = 0
    if (!where) return
    const name = where
    const board = ['map', 'city', 'krabi'].includes(name)
    uniforms.uBoard.value = Number(board)
    uniforms.uFarm.value = Number(name === 'farm')
    uniforms.uCast.value = name === 'home' ? 0.58 : name === 'bay' ? 0.82 : 1
    const [span, x, y, z] = setups[name]
    width = span
    center.set(x, y, z)
    key.set(-0.85, 1, 0.8).normalize()
    if (board) key.set(-0.72, 1, 0.38).normalize()
    if (name === 'farm') key.set(-0.54, 1, 0.74).normalize()
    if (name === 'barber') key.set(-0.69, 1, 1.33).normalize()
    sun.left = sun.bottom = -0.5 * width
    sun.right = sun.top = 0.5 * width
    sun.near = 0.1
    sun.far = 3 * width
    ;(sun as Camera & { _reversedDepth?: boolean })._reversedDepth = reversed
    sun.updateProjectionMatrix()
    uniforms.uBias.value = 1.05 / (3 * dim)
    const define = '#define ' + (board ? 'BOARD' : name.toUpperCase()) + '\n'
    s.traverse((o) => {
      if (name === 'bay' && 'isDirectionalLight' in o) o.layers.enable(REFLECT)
      if (!(o instanceof Mesh)) return
      const m = o.material
      if (m instanceof ShaderMaterial) {
        if (name === 'bay' && m.uniforms.uHazeNear) water = true
        if (!materials.has(m)) {
          const undo = surface(m, name, moon, pool.texture)
          if (undo) materials.set(m, undo)
        }
        return
      }
      if (!(m instanceof MeshToonMaterial)) return
      // Exclude whole roofs, painted terrain, skies and transparent props from the depth draw.
      if (!m.transparent && m.fog && !(board && m.map)) {
        const g = o.geometry
        if (!g.boundingBox) g.computeBoundingBox()
        const bb = g.boundingBox!
        const tall = bb.max.y - bb.min.y
        const wide = bb.max.x - bb.min.x
        const ceiling = (name === 'hall' && wide > 39) || (name === 'farm' && tall > 4) || (name === 'home' && wide > 4)
        const bulbs = name === 'barber' && bb.min.y > 1 && bb.max.z < -1.32
        if (name === 'bay' && wide > 25) o.layers.enable(REFLECT)
        if (!bulbs && !ceiling && (tall > 0.025 || wide < 2)) o.layers.enable(CAST)
      }
      if (materials.has(m)) return
      const old = m.onBeforeCompile
      const code = m.customProgramCacheKey
      const cache = code.call(m)
      m.customProgramCacheKey = () => cache + '-study-' + name
      m.onBeforeCompile = (shader, r) => {
        old.call(m, shader, r)
        shader.uniforms.uMoon = moon
        shader.uniforms.uKey = uniforms.uKey
        shader.fragmentShader = shader.fragmentShader.replace('#include <lights_toon_pars_fragment>', define + TOY_LIGHT)
      }
      m.needsUpdate = true
      materials.set(m, () => {
        m.onBeforeCompile = old
        m.customProgramCacheKey = code
        m.needsUpdate = true
      })
    })
  }
  prepare.set(renderer, mount)
  return {
    uniforms,
    get active() {
      return where !== null
    },
    shadows(s: Object3D, camera: Camera, draw: WebGLRenderer['render']) {
      mount(s)
      if (!(s instanceof Scene) || !where) return
      if (where === 'hall') center.x = (Math.round((camera.position.x * dim) / width) * width) / dim
      if (where === 'farm') center.x = camera.position.x > 4 ? 8 : 0
      sun.position.copy(center).addScaledVector(key, 1.5 * width)
      sun.lookAt(center)
      const bg = s.background
      if (where === 'barber' && bg instanceof Color) bg.set(moon.value ? '#8175b4' : '#bdcfdc')
      const mat = s.overrideMaterial
      try {
        s.background = null
        if (water) {
          // Mirror only the big scenery meshes and the key light. A rippled reflection needs very few pixels.
          if (camera.parent === null) camera.updateMatrixWorld()
          mirrored.projectionMatrix.copy(camera.projectionMatrix)
          // The water flips its texture vertically. Reflect the HUD's off-axis projection too.
          mirrored.projectionMatrix.elements[9] *= -1
          mirrored.projectionMatrixInverse.copy(mirrored.projectionMatrix).invert()
          mirrored.matrix.multiplyMatrices(flip, camera.matrixWorld).multiply(flip)
          mirrored.matrixWorldNeedsUpdate = true
          renderer.setRenderTarget(pool)
          const alpha = renderer.getClearAlpha()
          renderer.setClearAlpha(0)
          try {
            draw(s, mirrored)
          } finally {
            renderer.setClearAlpha(alpha)
          }
        }
        s.overrideMaterial = caster
        renderer.setRenderTarget(target)
        draw(s, sun)
      } finally {
        s.overrideMaterial = mat
        s.background = bg
        renderer.setRenderTarget(null)
      }
    },
    project(camera: Camera) {
      uniforms.uLightFromView.value.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse).multiply(camera.matrixWorld)
      uniforms.uWorld.value.copy(camera.matrixWorld)
    },
    dispose() {
      reset()
      prepare.delete(renderer)
      window.removeEventListener('light-study', switchLight)
      caster.dispose()
      pool.dispose()
      target.dispose()
    },
  }
}

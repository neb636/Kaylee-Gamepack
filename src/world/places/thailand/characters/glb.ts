// One modelled character's GLB (Kaylee, Mom and Dad, docs/3d-models.md): loaded once and kept. Scenes wait for
// `ready()` before they build anyone, then each rig is built from `get()`.
//
// The character lab (dev, inside DimSum: lab/models.ts) can also put in a copy loaded again after the file changed
// (`set`), and build one rig from the copy before it for a moment (`using`), so the old and the new stand side by side.
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'

export interface GlbModel {
  /** The GLB's URL as the build serves it. */
  readonly url: string
  /** The loaded model (throws before `ready()` has resolved). */
  get(): GLTF
  /** Resolves once it's loaded. If the GLB can't be fetched it rejects, and the next call tries again. */
  ready(): Promise<GLTF>
  /** The lab: this copy from now on (the file was loaded again). */
  set(gltf: GLTF): void
  /** The lab: `build` sees `gltf` as the model (the copy from before a change), then the model is back. */
  using<T>(gltf: GLTF, build: () => T): T
}

export function glbModel(url: string, name: string, readyName: string): GlbModel {
  let model: GLTF | null = null
  let ready: Promise<GLTF> | null = null
  return {
    url,
    get() {
      if (!model) throw new Error(`${name} is not loaded yet: wait for ${readyName}() first`)
      return model
    },
    ready() {
      ready ??= new GLTFLoader().loadAsync(url).then(
        (g) => (model = g),
        (e) => {
          ready = null
          throw e
        },
      )
      return ready
    },
    set(gltf) {
      model = gltf
      ready = Promise.resolve(gltf)
    },
    using(gltf, build) {
      const was = model
      model = gltf
      try {
        return build()
      } finally {
        model = was
      }
    },
  }
}

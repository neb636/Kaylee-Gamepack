// The modelled characters' GLBs in the character lab (Kaylee, Mom and Dad: characters/glb.ts), for the lab inside
// DimSum (M5): when one changes on disk (an agent's turn, Dad's recolor), the lab loads it again past every cache and
// keeps the copy it showed, so the old and the new can stand side by side. Only the lab calls this, and only framed.
import type { Mesh, Texture } from 'three'
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { GlbModel } from '../characters/glb'
import { dadGlb } from '../characters/dad-model'
import { dadBodyGlb } from '../characters/dad-body'
import { dadHeadGlb } from '../characters/dad-head'
import { momGlb } from '../characters/mom-model'
import { momBodyGlb, momHeadGlb } from '../characters/mom-rebuilt'
import { forgetTexture, kayleeGlb } from '../characters/model'

const DIR = 'src/world/places/thailand/characters/models'
/** By cast id: the GLB and its file in the repo. `body`: the entry with the rest of them, when that's a GLB of its own. */
export const MODELS: Record<string, { glb: GlbModel; file: string; body?: string }> = {
  kaylee: { glb: kayleeGlb, file: `${DIR}/kaylee.glb` },
  ji: { glb: momGlb, file: `${DIR}/mom.glb` },
  nick: { glb: dadGlb, file: `${DIR}/dad.glb` },
  'dad-head': { glb: dadHeadGlb, file: `${DIR}/dad-head.glb`, body: 'dad-body' },
  'dad-body': { glb: dadBodyGlb, file: `${DIR}/dad-body.glb` },
  'mom-rebuilt': { glb: momHeadGlb, file: `${DIR}/mom-head.glb`, body: 'mom-body' },
  'mom-body': { glb: momBodyGlb, file: `${DIR}/mom-body.glb` },
}

/** The cast id whose GLB is `file` (a path from the repo's root), if any. */
export const modelAt = (file: string) => Object.keys(MODELS).find((id) => MODELS[id].file === file)

/** The cast id that wears this model (itself, or whoever it's the body of). */
export const wearerOf = (id: string) => Object.keys(MODELS).find((k) => MODELS[k].body === id) ?? id

/** `id`'s models (their own and their body's) that have a copy from before a change. */
const changedOf = (id: string, olds: ReadonlyMap<string, GLTF>) =>
  [id, MODELS[id]?.body].flatMap((k) => {
    const gltf = k && olds.get(k)
    return k && gltf && MODELS[k] ? [{ glb: MODELS[k].glb, gltf }] : []
  })
/** Names those copies ('' if there are none). */
export const beforeMark = (id: string, olds: ReadonlyMap<string, GLTF>) => changedOf(id, olds).map((c) => c.gltf.scene.uuid).join('+')
/** `build` sees those copies as the models for the moment it takes. */
export const withBefore = <T>(id: string, olds: ReadonlyMap<string, GLTF>, build: () => T): T =>
  changedOf(id, olds).reduce<() => T>((make, { glb, gltf }) => () => glb.using(gltf, make), build)()

/** A model as the lab shows it: the GLTF and a hash of the bytes it came from. */
export interface Shown {
  gltf: GLTF
  hash: string
}

let n = 0
async function bytesOf(url: string): Promise<ArrayBuffer> {
  const res = await fetch(`${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}-${++n}`, { cache: 'no-store' })
  if (!res.ok) throw new Error(`${url}: ${res.status}`)
  return res.arrayBuffer()
}

/** FNV-1a over the bytes: enough to tell one version of a GLB from another (and needs no secure context). */
function hashOf(buf: ArrayBuffer): string {
  const b = new Uint8Array(buf)
  let h = 0x811c9dc5
  for (let i = 0; i < b.length; i++) h = Math.imul(h ^ b[i], 0x01000193)
  return `${b.length}:${(h >>> 0).toString(16)}`
}

/** What the lab shows now for `id`: the loaded model, and the hash of the file as it is (read once, when framed). */
export async function shownNow(id: string): Promise<Shown> {
  const m = MODELS[id]
  return { gltf: await m.glb.ready(), hash: hashOf(await bytesOf(m.glb.url)) }
}

/**
 * Loads `id`'s GLB again (a fresh URL, no cache) and puts it in for everyone, unless its bytes are still the ones
 * `shown` came from: then null (a turn's end and the file watcher both say so; one load is enough).
 */
export async function reloadModel(id: string, shown: Shown | undefined): Promise<Shown | null> {
  const m = MODELS[id]
  const buf = await bytesOf(m.glb.url)
  const hash = hashOf(buf)
  if (hash === shown?.hash) return null
  const gltf = await new GLTFLoader().parseAsync(buf, m.glb.url.slice(0, m.glb.url.lastIndexOf('/') + 1))
  m.glb.set(gltf)
  return { gltf, hash }
}

/**
 * Frees a model no rig shows any more (a before replaced or hidden): its textures, the toon materials made for them
 * (model.ts keeps one per texture) and its geometry. Recolor after recolor would otherwise keep every texture.
 */
export function releaseModel(gltf: GLTF) {
  gltf.scene.traverse((o) => {
    const mesh = o as Mesh
    if (!mesh.isMesh) return
    mesh.geometry.dispose()
    for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      const map = (m as { map?: Texture | null }).map
      if (map) {
        forgetTexture(map)
        map.dispose()
      }
      m.dispose()
    }
  })
}

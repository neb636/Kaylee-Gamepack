// The modelled characters' GLBs in the character lab (Kaylee, Mom and Dad: characters/glb.ts), for the lab inside
// DimSum (M5): when one changes on disk (an agent's turn), the lab loads it again past every cache and keeps the character
// as it showed them, so the old and the new can stand side by side. Only the lab calls this, and only framed.
import type { Mesh, Texture } from 'three'
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { GlbModel } from '../characters/glb'
import { dadBodyGlb, dadHeadGlb } from '../characters/dad-glb'
import { momGlb } from '../characters/mom-model'
import { kayleeBodyGlb, kayleeHeadGlb } from '../characters/kaylee-rebuilt'
import { momBodyGlb, momHeadGlb } from '../characters/mom-rebuilt'
import { forgetTexture, kayleeGlb } from '../characters/model'

const DIR = 'src/world/places/thailand/characters/models'
/** By cast id: the GLBs they're made of and their files in the repo. */
export const MODELS: Record<string, { glb: GlbModel; file: string }[]> = {
  kaylee: [{ glb: kayleeGlb, file: `${DIR}/kaylee.glb` }],
  'kaylee-rebuilt': [{ glb: kayleeHeadGlb, file: `${DIR}/kaylee-head.glb` }, { glb: kayleeBodyGlb, file: `${DIR}/kaylee-body.glb` }],
  ji: [{ glb: momGlb, file: `${DIR}/mom.glb` }],
  nick: [{ glb: dadHeadGlb, file: `${DIR}/dad-head.glb` }, { glb: dadBodyGlb, file: `${DIR}/dad-body.glb` }],
  'mom-rebuilt': [{ glb: momHeadGlb, file: `${DIR}/mom-head.glb` }, { glb: momBodyGlb, file: `${DIR}/mom-body.glb` }],
}

/** The cast id with `file` (a path from the repo's root) among their GLBs, if any. */
export const modelAt = (file: string) => Object.keys(MODELS).find((id) => MODELS[id].some((m) => m.file === file))

/** Characters from before a change, by cast id: all their GLBs as they stood together (in MODELS' order), so a before is
 *  always someone who was really shown. */
export type Befores = ReadonlyMap<string, GLTF[]>
/** Names a before ('' if there is none). */
export const beforeMark = (id: string, olds: Befores) => (olds.get(id) ?? []).map((g) => g.scene.uuid).join('+')
/** `build` sees the before's GLBs as the models for the moment it takes. */
export const withBefore = <T>(id: string, olds: Befores, build: () => T): T =>
  (olds.get(id) ?? []).reduce<() => T>((make, gltf, i) => () => MODELS[id][i].glb.using(gltf, make), build)()

/** A GLB as the lab shows it: the GLTF and a hash of the bytes it came from. */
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

/** What the lab shows now for `id`: the loaded GLBs, and the hashes of the files as they are (read once, when framed). */
export const shownNow = (id: string): Promise<Shown[]> =>
  Promise.all(MODELS[id].map(async ({ glb }) => ({ gltf: await glb.ready(), hash: hashOf(await bytesOf(glb.url)) })))

/**
 * Loads `id`'s GLBs again (fresh URLs, no cache) and puts the changed ones in for everyone, unless all their bytes are
 * still the ones `shown` came from: then null (a turn's end and the file watcher both say so; one load is enough).
 */
export async function reloadModel(id: string, shown: Shown[] | undefined): Promise<Shown[] | null> {
  const now = await Promise.all(MODELS[id].map(async ({ glb }, i): Promise<Shown> => {
    const buf = await bytesOf(glb.url)
    const hash = hashOf(buf)
    const was = shown?.[i]
    if (was?.hash === hash) return was
    return { gltf: await new GLTFLoader().parseAsync(buf, glb.url.slice(0, glb.url.lastIndexOf('/') + 1)), hash }
  }))
  if (now.every((s, i) => s === shown?.[i])) return null
  // (All of them loaded: he never changes by halves.)
  now.forEach((s, i) => MODELS[id][i].glb.set(s.gltf))
  return now
}

/**
 * Frees a model no rig shows any more (a before replaced or hidden): its textures, the toon materials made for them
 * (model.ts keeps one per texture) and its geometry. Change after change would otherwise keep every one.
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

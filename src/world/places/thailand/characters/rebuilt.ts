// What a rebuilt toy's rig is put together from (Mom: mom-model.ts, Kaylee: kaylee-model.ts; docs/3d-models.md): the pivots in its GLBs, the
// smooth one-color pieces that hang on them, colored here, and a smile drawn on the face.
import { CatmullRomCurve3, Group, Mesh, Raycaster, SphereGeometry, TubeGeometry, Vector3, type BufferGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Rig } from '../../../engine3d/characters/animal'
import { expressiveMouth } from '../../../engine3d/characters/mouth'
import type { Bag } from '../../../engine3d/dispose'
import { bake, P, solidMix } from '../../../engine3d/geo'
import { canGlow } from '../../../engine3d/glow'
import { finished, TOY_GLOW_BIAS, type Blush, type Finish } from './finish'
import type { GlbModel } from './glb'

/** The shape of one piece of a GLB, in model meters from its pivot (shared: clone it to change it). */
export function pieceOf(glb: GlbModel, name: string): BufferGeometry {
  const piece = glb.get().scene.getObjectByName(name)
  if (!(piece instanceof Mesh)) throw new Error(`${glb.url} has no ${name}`)
  return piece.geometry
}

/** The pivots a toy moves by, where the GLB has them at the size it's worn. */
export function pivotsOf<K extends string>(glb: GlbModel, names: K[], size: number) {
  return Object.fromEntries(names.map((name) => {
    const at = glb.get().scene.getObjectByName(name)
    if (!at) throw new Error(`${glb.url} has no ${name}`)
    const pivot = new Group()
    pivot.name = name
    pivot.position.copy(at.position).multiplyScalar(size)
    return [name, pivot]
  })) as Record<K, Group>
}

/** One mesh: what it's made of, and its pieces with their colors. */
export type Row = [made: Finish, pieces: Record<string, string>]
/** What hangs on each pivot. (A leg is one mesh: the walk bends its points, engine3d/characters/legs.ts.) */
export type Worn = Record<'body' | 'armL' | 'armR' | 'legL' | 'legR' | 'tail', Row[]>

/** Hangs a body on its pivots. */
export function wearBody(pivots: Record<keyof Worn, Group>, glb: GlbModel, worn: Worn, size: number, bag: Bag) {
  for (const [name, rows] of Object.entries(worn) as [keyof Worn, Row[]][]) {
    for (const [made, pieces] of rows) {
      const geometry = bag.add(mergeGeometries(Object.entries(pieces).map(([piece, color]) => bake(pieceOf(glb, piece).clone(), color, {}, true))))
      canGlow(geometry, { bias: TOY_GLOW_BIAS })
      const mesh = new Mesh(geometry, finished(made))
      // (Scaled here, not in its points: the weave of the cloth counts its threads in model meters, finish.ts.)
      mesh.scale.setScalar(size)
      mesh.name = Object.keys(pieces)[0]
      pivots[name].add(mesh)
    }
  }
}

/** The meshes of a head by name: what each is made of, its pieces with their colors, and what the highlight goes round
 *  (all of it, only its first piece `glow`, or null for a feature inside the face). */
export type HeadPieces = Record<string, [made: Finish, pieces: Record<string, string>, glow?: string | null]>

/** Puts a head's meshes on its pivot, and returns them by name. */
export function wearHead(head: Group, glb: GlbModel, meshes: HeadPieces, size: number, bag: Bag): Record<string, Mesh<BufferGeometry>> {
  return Object.fromEntries(Object.entries(meshes).map(([name, [made, pieces, glow]]) => {
    const geometry = bag.add(mergeGeometries(Object.entries(pieces).map(([piece, color]) => bake(pieceOf(glb, piece).clone(), color, { scale: [size, size, size] }, true))))
    if (glow !== null) canGlow(geometry, { bias: TOY_GLOW_BIAS, ...(glow && { count: pieceOf(glb, glow).index!.count }) })
    const mesh = new Mesh(geometry, finished(made))
    mesh.name = name
    head.add(mesh)
    return [name, mesh]
  }))
}

/** A blush measured in model meters, at the size the head is worn. */
export const blushAt = (b: Blush, size: number): Blush => ({ ...b, at: [b.at[0] * size, b.at[1] * size, b.at[2] * size], wide: b.wide * size, tall: b.tall * size })

/** A smile, in model meters from the head pivot: the middle of its arc, the arc's radius, how far round it goes (radians),
 *  how thick the line is, and how far forward the front of the face is there. */
export interface Smile {
  y: number
  r: number
  arc: number
  thick: number
  front: number
  color: string
}
const MOUTH = '#7A2745'
const TONGUE = '#FF8FA8'

/** Draws the smile on the face, one line with round ends, and the mouth that opens to talk. */
export function wearSmile(head: Group, face: BufferGeometry, smile: Smile, S: number, bag: Bag): Pick<Rig, 'mouth' | 'talk' | 'muzzle'> {
  const surface = new Mesh(face)
  const line = traceSmile(surface, smile, S)
  const at = line[line.length >> 1].clone()
  for (const p of line) p.sub(at)
  const r = smile.thick * S
  const tube = bake(new TubeGeometry(new CatmullRomCurve3(line), 40, r, 12), smile.color, {}, true)
  const ends = [line[0], line[line.length - 1]].map((p) => bake(new SphereGeometry(r, 14, 10), smile.color, { at: [p.x, p.y, p.z] }, true))
  const mouth = new Group()
  const talk = new Group()
  for (const m of [mouth, talk]) m.position.copy(at)
  mouth.add(solidMix([], [tube, ...ends], bag))
  talk.add(solidMix([], [
    P.sphere(0.02 * S, MOUTH, { at: [0, -0.002 * S, -0.002 * S], scale: [1.15, 0.9, 0.35] }, 28),
    P.sphere(0.011 * S, TONGUE, { at: [0, -0.009 * S, 0.003 * S], scale: [1.3, 0.6, 0.5] }, 24),
  ], bag))
  talk.scale.setScalar(0.001)
  talk.visible = false
  head.add(mouth, talk)
  return { mouth, talk, muzzle: () => expressiveMouth(head, surface, mouth, talk, smile.front * S, 'model', bag) }
}

/** The smile's middle line, each point where a ray from in front meets the face. */
function traceSmile(surface: Mesh<BufferGeometry>, { y, r, arc }: Smile, S: number): Vector3[] {
  const ray = new Raycaster()
  const back = new Vector3(0, 0, -1)
  return Array.from({ length: 17 }, (_, i) => {
    const a = arc * (i / 8 - 1)
    ray.set(new Vector3(r * Math.sin(a) * S, (y - r * Math.cos(a)) * S, 2), back)
    const hit = ray.intersectObject(surface, false)[0]
    if (!hit) throw new Error('the smile misses the face')
    return hit.point
  })
}

/** Resolves once all of a toy's models are loaded (one promise, so React can wait on it); after a failure the next call
 *  tries again. */
export function allReady(models: GlbModel[]) {
  let all: Promise<unknown> | undefined
  return () => (all ??= Promise.all(models.map((m) => m.ready())).catch((e: unknown) => {
    all = undefined
    throw e
  }))
}

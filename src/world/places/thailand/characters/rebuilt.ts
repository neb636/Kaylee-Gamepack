// What the rebuilt toys share (Dad: dad-head.ts and dad-body.ts; Mom: mom-rebuilt.ts; docs/3d-models.md, "Dad and Mom,
// rebuilt"): smooth one-color pieces from Blender, colored here and hung on the old model's pivots, and a smile drawn on
// the new face.
import { CatmullRomCurve3, Group, Mesh, Raycaster, SphereGeometry, TubeGeometry, Vector3, type BufferGeometry, type Object3D } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Rig } from '../../../engine3d/characters/animal'
import { expressiveMouth } from '../../../engine3d/characters/mouth'
import type { Bag } from '../../../engine3d/dispose'
import { bake, P, solidMix } from '../../../engine3d/geo'
import { canGlow } from '../../../engine3d/glow'
import { finished, type Blush, type Finish } from './finish'
import type { GlbModel } from './glb'

/** One mesh: what it's made of, and its pieces with their colors. */
export type Row = [made: Finish, pieces: Record<string, string>]
/** What hangs on each pivot. (A leg is one mesh: the walk bends its points, engine3d/characters/legs.ts.) */
export type Worn = Partial<Record<'body' | 'armL' | 'armR' | 'legL' | 'legR' | 'tail', Row[]>>

/** Takes the old body off the rig's pivots and puts the new one on. */
export function wearBody(rig: Rig, glb: GlbModel, worn: Worn, size: number, bag: Bag) {
  const parts = new Map<string, BufferGeometry>()
  glb.get().scene.traverse((o) => {
    if (o instanceof Mesh) parts.set(o.name, o.geometry)
  })
  for (const [name, rows] of Object.entries(worn) as [keyof Worn, Row[]][]) {
    const pivot = rig[name] as Object3D
    // (Only the meshes: the head, the arms and the hands hang here too.)
    pivot.remove(...pivot.children.filter((o) => o instanceof Mesh))
    const meshes = rows.map(([made, pieces]) => {
      const geometry = bag.add(mergeGeometries(Object.entries(pieces).map(([piece, color]) => {
        const g = parts.get(piece)
        if (!g) throw new Error(`${glb.url} has no ${piece}`)
        return bake(g.clone(), color, {}, true)
      })))
      canGlow(geometry)
      const mesh = new Mesh(geometry, finished(made, null))
      // (Scaled here, not in its points: the weave of the cloth counts its threads in model meters, finish.ts.)
      mesh.scale.setScalar(size)
      mesh.name = Object.keys(pieces)[0]
      return mesh
    })
    // First, where the walk looks for the leg it bends.
    const rest = [...pivot.children]
    pivot.remove(...rest)
    pivot.add(...meshes, ...rest)
  }
}

/** Every piece of a head: its color, and what it's made of. */
export type HeadPieces = Record<string, [color: string, made: Finish]>

/** Puts the new head's pieces on the (emptied) head pivot. Returns the shape of the face, `skin`'s pieces, to draw on. */
export function wearHead(head: Group, glb: GlbModel, pieces: HeadPieces, skin: string[], size: number, bag: Bag): BufferGeometry[] {
  const parts = new Map<string, BufferGeometry>()
  glb.get().scene.traverse((o) => {
    if (!(o instanceof Mesh)) return
    const piece = pieces[o.name]
    if (!piece) throw new Error(`${glb.url} has a piece with no color: ${o.name}`)
    const geometry = bag.add(bake(o.geometry.clone(), piece[0], { scale: [size, size, size] }, true))
    canGlow(geometry)
    const mesh = new Mesh(geometry, finished(piece[1], null))
    mesh.name = o.name
    parts.set(o.name, geometry)
    head.add(mesh)
  })
  return skin.map((n) => {
    const g = parts.get(n)
    if (!g) throw new Error(`${glb.url} has no ${n}`)
    return g
  })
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
export function wearSmile(head: Group, skin: BufferGeometry[], smile: Smile, S: number, bag: Bag): Pick<Rig, 'mouth' | 'talk' | 'muzzle'> {
  const surface = new Mesh(bag.add(mergeGeometries(skin)))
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

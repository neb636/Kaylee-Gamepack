// The home screen's moving pictures (scripts/shelf-alive.mjs): a card's own shot (covers.ts) taken again in loose layers,
// one for each part that moves on its own joint, with the eyes drawn over the head. How they move: src/world/home/alive.ts.
import { Box3, Mesh, MeshBasicMaterial, Vector3, type Material, type Object3D } from 'three'
import type { Rig } from '../../src/world/engine3d/characters/animal'
import { setLids } from '../../src/world/engine3d/characters/blink'
import type { ExpressionPose } from '../../src/world/engine3d/characters/expressions'
import { animatedEyes } from '../../src/world/engine3d/characters/eyes'
import { COVERS } from './covers'
import { shootEach, type Stage } from './stage'

interface Part {
  id: string
  of: Object3D[]
  /** What it turns on: this thing's own origin, or the bottom of the part itself (an ear, a flame). */
  joint: Object3D | 'foot'
  /** The part it rides on: an ear on a head. */
  on?: string
  /** Always behind everyone (a tail): nothing of it is drawn in front. */
  back?: boolean
  /** Whose eyes are on it, and the looks to shoot. */
  eyes?: { rig: Rig; rest?: Partial<ExpressionPose>; looks: Record<string, Partial<ExpressionPose>> }
}

const REST: ExpressionPose = { brow: 0, slope: 0, ask: 0, lid: 0, cheek: 0, slant: 0, shut: 0, arc: 0, wink: 0, x: 0, y: 0, pupil: 0, width: 0, curl: 0, jaw: 0 }
const BLINK = { half: { lid: 0.55 }, shut: { shut: 1, arc: -0.3 } }
const GLANCE = (x: number, y = 0) => ({ x: x * 0.4, y: y * 0.3 })

const head = (id: string, rig: Rig, looks: Record<string, Partial<ExpressionPose>>, rest?: Partial<ExpressionPose>): Part => ({ id, of: [rig.head], joint: rig.head, eyes: { rig, rest, looks: { ...BLINK, ...looks } } })
const named = (o: Object3D, name: string) => {
  const found = o.getObjectByName(name)
  if (!found) throw new Error(`no ${name}`)
  return found
}

/** What moves on each card, back to front. `s.cast` is whoever covers.ts added, in its order. */
const PARTS: Record<string, (s: Stage) => Part[]> = {
  'thailand/wardrobe': ({ cast: [k] }) => [
    { id: 'tail', of: [k.tail!], joint: k.tail!, back: true },
    head('head', k, { aside: GLANCE(1, 0.3), happy: { shut: 1, arc: 0.5 } }),
    { id: 'earL', of: [named(k.head, 'earL')], joint: 'foot', on: 'head' },
    { id: 'earR', of: [named(k.head, 'earR')], joint: 'foot', on: 'head' },
  ],
  'thailand/vet': ({ cast: [pup, k] }) => [
    head('head', k, { aside: GLANCE(1, -0.5) }),
    { id: 'arm', of: [k.armR], joint: k.armR },
    head('pup', pup, { aside: GLANCE(-1, 0.4), happy: { shut: 1, arc: 0.5 } }),
  ],
  'china/bamboo': ({ cast: [bao] }) => [
    { id: 'arm', of: [bao.armR], joint: bao.armR },
    head('head', bao, { happy: { shut: 1, arc: 0.5 }, aside: GLANCE(1, 0.4) }, { brow: 0.12, cheek: 0.1, pupil: 0.05 }),
  ],
  'canada/campfire': ({ cast: [coon], root }) => {
    // (After her: the logs, the flame, the marshmallow on its stick.)
    const [, , flame, stick] = root.children
    return [
      { id: 'tail', of: [coon.tail!], joint: coon.tail!, back: true },
      { id: 'flame', of: [flame], joint: 'foot' },
      head('head', coon, { aside: GLANCE(1, 0.2), happy: { shut: 1, arc: 0.5 } }),
      { id: 'stick', of: [stick, coon.armR], joint: coon.armR },
    ]
  },
}

const meshes = (o: Object3D) => {
  const all: Mesh[] = []
  o.traverse((m) => void (m instanceof Mesh && all.push(m)))
  return all
}

const foot = (of: Object3D[]) => {
  const box = new Box3()
  for (const o of of) box.expandByObject(o, true)
  return box.getCenter(new Vector3()).setY(box.min.y)
}

/** Not drawn, but its shadow still falls on what is. `solid`: it hides what's behind it too. */
const ghosts = new Map<Material, Material>()
const ghostOf = (of: Material, solid: boolean) => {
  let m = ghosts.get(of)
  if (!m) ghosts.set(of, (m = of.clone()))
  m.colorWrite = false
  m.depthWrite = solid
  return m
}

export interface Layers {
  /** The whole card, everyone at rest. */
  full: string
  /** Everything that never moves. */
  body: string
  parts: { id: string; on?: string; back?: boolean; /** Where it turns, 0..1 of the shot. */ joint: [number, number]; /** All of it. */ whole: string; /** What shows of it, past whoever stands in front. */ front: string; looks: Record<string, string> }[]
}

export const ids = Object.keys(PARTS)

export function layers(key: string): Layers {
  ghosts.clear()
  let parts: Part[] = []
  const joints: [number, number][] = []
  const urls = shootEach((s) => {
    COVERS[key](s)
    parts = PARTS[key](s)
    const own = new Map(meshes(s.root).map((o) => [o, { seen: o.visible, material: o.material as Material }]))
    // A part's meshes, without those of a part that rides on it.
    const its = parts.map((p) => new Set(p.of.flatMap(meshes)))
    parts.forEach((p, i) => p.on && its[i].forEach((m) => its[parts.findIndex((q) => q.id === p.on)].delete(m)))
    const moving = new Set(its.flatMap((i) => [...i]))
    const face = (p: Part, look?: string) => {
      if (!p.eyes) return
      const { rig, rest, looks } = p.eyes
      setLids(rig.eyes, 1)
      animatedEyes(rig.eyes)?.({ ...REST, ...rest, ...(look ? looks[look] : {}) })
    }
    const only = (keep: (o: Mesh) => boolean, solid: boolean) => {
      for (const [o, was] of own) {
        o.material = was.material
        o.renderOrder = 0
        // (Seen in the shot: the studio puts the blob shadows away itself, after this map was made.)
        o.visible = was.seen && !(was.material instanceof MeshBasicMaterial && was.material.transparent && !o.userData.keep)
        if (keep(o) || !o.visible) continue
        // Glass and gauze hide nothing.
        if (was.material.transparent) o.visible = false
        o.material = ghostOf(was.material, solid)
        o.renderOrder = -1
      }
    }
    return {
      passes: [
        () => (parts.forEach((p) => face(p)), only(() => true, false)),
        () => only((o) => !moving.has(o), false),
        ...parts.flatMap((p, i) => [
          () => (face(p), only((o) => its[i].has(o), false)),
          () => only((o) => its[i].has(o), true),
          ...Object.keys(p.eyes?.looks ?? {}).map((look) => () => (face(p, look), only((o) => its[i].has(o), true))),
        ]),
      ],
      done: (at) => joints.push(...parts.map((p) => at(p.joint === 'foot' ? foot(p.of) : p.joint.getWorldPosition(new Vector3())))),
    }
  })
  let n = 0
  const [full, body] = [urls[n++], urls[n++]]
  return {
    full,
    body,
    parts: parts.map(({ id, on, back, eyes }, i) => {
      const [whole, front] = [urls[n++], urls[n++]]
      return { id, on, back, joint: joints[i], whole, front, looks: Object.fromEntries(Object.keys(eyes?.looks ?? {}).map((l) => [l, urls[n++]])) }
    }),
  }
}

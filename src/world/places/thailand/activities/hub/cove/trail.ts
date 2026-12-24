import { Group } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import type { NavGrid, XZ } from '../../../../../engine3d/nav'
import { C, shell, toy } from './shapes'
import type { Targets } from './targets'

/** Leave real shells along a walkable path. The first one she can reach always stays big.
 *  She can wander off anywhere and the shells find a new way from there. */
export function trail(bag: Bag, marks: Targets) {
  const root = new Group()
  const steps = Array.from({ length: 13 }, (_, i) => {
    const s = toy(root, bag, [0, 0, 0], shell(i ? 0.153 : 0.309, [C.pink, C.pale]))
    s.userData.pick = 'guide'
    return s
  })
  marks.add('guide', steps[0], [0, 0, 0], 0.414, 3)
  let last: XZ = [Infinity, Infinity]
  let end: XZ | undefined
  function lay(nav: NavGrid, from: XZ, to: XZ) {
    end = to
    last = from
    const points = nav.path(from, to) ?? []
    let n = 0, next = 1.129
    let [x, z] = from
    for (const [qx, qz] of points) {
      const d = Math.hypot(qx - x, qz - z)
      while (n < steps.length && next <= d) {
        const u = next / d
        steps[n++].position.set(x + (qx - x) * u, 0, z + (qz - z) * u)
        next += 0.693
      }
      next -= d
      x = qx
      z = qz
    }
    if (!n && points.length) steps[n++].position.set(x, 0, z)
    steps.forEach((g, i) => { g.visible = i < n })
  }
  return {
    root,
    update(nav: NavGrid, from: XZ, to: XZ | undefined, t: number, height: (x: number, z: number) => number) {
      root.visible = !!to
      if (!to) { end = undefined; return }
      if (!end || end[0] !== to[0] || end[1] !== to[1] || Math.hypot(last[0] - from[0], last[1] - from[1]) > 0.387) lay(nav, from, to)
      steps.forEach((s, i) => {
        if (!s.visible) return
        const p = s.position
        p.y = height(p.x, p.z) + (i ? 0.124 : 0.297) + 0.053 * Math.sin(4.367 * t - i * 0.964)
        s.rotation.x = i ? -0.856 : -0.269
        s.rotation.z = 0.17 * Math.sin(t * 3 - i)
      })
    },
  }
}

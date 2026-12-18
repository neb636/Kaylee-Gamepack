// One disposable line batch. No draw calls or geometry in normal play.
import { BufferGeometry, Color, Float32BufferAttribute, LineBasicMaterial, LineSegments, Vector3, type Scene } from 'three'
import type { OBB } from 'three/addons/math/OBB.js'
import type { CollisionWorld } from './collisions'

export function collisionOverlay(scene: Scene) {
  const material = new LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.65, depthWrite: false, depthTest: false })
  const lines = new LineSegments(new BufferGeometry(), material)
  lines.renderOrder = 10000
  lines.raycast = () => {}
  scene.add(lines)
  let previous: CollisionWorld | undefined
  let version = -1
  function update(world: CollisionWorld) {
    if (previous === world && version === world.version) return
    if (previous) previous.debug = false
    world.debug = true
    previous = world
    version = world.version
    lines.position.y = world.floorY
    const vertices: number[] = [], colors: number[] = []
    const color = new Color()
    function edge(a: Vector3, b: Vector3) {
      vertices.push(a.x, a.y, a.z, b.x, b.y, b.z)
      colors.push(color.r, color.g, color.b, color.r, color.g, color.b)
    }
    function outline(b: OBB) {
      const points = Array.from({ length: 8 }, (_, i) =>
        new Vector3(i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1).multiply(b.halfSize).applyMatrix3(b.rotation).add(b.center))
      for (let i = 0; i < 8; i++) for (const bit of [1, 2, 4]) if (!(i & bit)) edge(points[i], points[i | bit])
    }
    color.set(0x368aff)
    for (const p of world.routes) outline(p.body)
    for (const s of world.solids) {
      color.set(world.hits.has(s) ? 0xff153b : world.warnings.has(s) ? 0xffcf00 : 0x24ec89)
      if (s.kind === 'box') outline(s.box)
      else {
        const ring = (i: number, axis: number) => {
          const a = Math.cos(i * Math.PI / 6) * s.reach, b = Math.sin(i * Math.PI / 6) * s.reach
          if (s.kind === 'disc') return new Vector3(s.x + a, axis ? s.top : s.bottom, s.z + b)
          return new Vector3(axis === 2 ? 0 : a, axis === 0 ? 0 : b, axis === 0 ? b : axis === 1 ? 0 : a).add(s.sphere.center)
        }
        for (let i = 0; i < 12; i++) {
          for (let axis = 0; axis < (s.kind === 'disc' ? 2 : 3); axis++) edge(ring(i, axis), ring(i + 1, axis))
          if (s.kind === 'disc' && !(i % 3)) edge(ring(i, 0), ring(i, 1))
        }
      }
    }
    lines.geometry.dispose()
    lines.geometry = new BufferGeometry()
    lines.geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
    lines.geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  }
  return { update, dispose() {
    if (previous) previous.debug = false
    lines.removeFromParent()
    lines.geometry.dispose()
    material.dispose()
  } }
}

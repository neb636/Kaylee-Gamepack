// The flicker check's math (lib/level-faces.mjs), on the kinds of clash the user kept finding by playing.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DoubleSide, InstancedMesh, Matrix4, Mesh, MeshToonMaterial, PerspectiveCamera, PlaneGeometry, Scene, Texture } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { levelFaces } from './lib/level-faces.mjs'

const box = (w, h, d, color, x, y, z, more = {}) => {
  const m = new Mesh(new BoxGeometry(w, h, d), new MeshToonMaterial({ color, ...more }))
  m.position.set(x, y, z)
  return m
}
const check = (...meshes) => {
  const scene = new Scene().add(...meshes)
  scene.updateMatrixWorld(true)
  return levelFaces(scene).findings
}

test('a stripe flush with a wall is found, a centimeter proud of it is fine', () => {
  const wall = () => box(4, 3, 0.2, '#ffffff', 0, 1.5, 0)
  const flush = check(wall(), box(3, 0.2, 0.1, '#ff4f9a', 0, 1.5, 0.05))
  assert.equal(flush.length, 1)
  assert.ok(Math.abs(flush[0].area - 0.6) < 0.01, `${flush[0].area}`)
  assert.deepEqual(flush[0].normal, [0, 0, 1])
  assert.equal(check(wall(), box(3, 0.2, 0.1, '#ff4f9a', 0, 1.5, 0.06)).length, 0)
})

test('pieces that only touch, or share a color, are fine', () => {
  assert.equal(check(box(1, 1, 1, '#ffffff', 0, 0.5, 0), box(1, 1, 1, '#ff4f9a', 1, 0.5, 0)).length, 0)
  assert.equal(check(box(1, 1, 1, '#ffffff', 0, 0.5, 0), box(1, 1, 1, '#ffffff', 0.5, 0.5, 0)).length, 0)
})

test('what nobody can see is left out: buried in a solid, or under things standing on the floor', () => {
  const pair = () => [box(1, 1, 1, '#ffffff', 0, 0.5, 0), box(0.5, 1, 0.5, '#ff4f9a', 0, 0.5, 0)]
  assert.ok(check(...pair()).some((f) => f.normal[1] === 1))
  assert.equal(check(...pair(), box(1.4, 1.4, 1.4, '#a8dcff', 0, 0.6, 0)).length, 0)
  const floor = box(9, 0.2, 9, '#fbea9a', 0, -0.1, 0)
  assert.ok(check(...pair(), floor).every((f) => f.normal[1] === 1))
})

test('paint level with the lid of its can', () => {
  const at = (r, h, color) => {
    const m = new Mesh(new CylinderGeometry(r, r, h, 24), new MeshToonMaterial({ color }))
    m.position.y = h / 2
    return m
  }
  assert.equal(check(at(0.1, 0.36, '#cccccc'), at(0.08, 0.36, '#ff4f9a')).length, 1)
})

test('overlapping shingles: one merged or instanced mesh, colored per copy, on a tilted roof', () => {
  const roof = (drop) => {
    const m = new InstancedMesh(new BoxGeometry(0.4, 0.03, 0.3), new MeshToonMaterial(), 6)
    for (let i = 0; i < 6; i++) {
      m.setMatrixAt(i, new Matrix4().makeTranslation(i * 0.35, -(i % 2) * drop, -(i % 2) * drop))
      m.setColorAt(i, new Color(['#d9ccff', '#ff8fb8'][i % 2]))
    }
    m.position.set(200, 6, -300)
    m.rotation.set(0.6, 0.4, 0)
    return m
  }
  // (Lower *and* further back: shingles that are only lower still share their front edges.)
  assert.ok(check(roof(0)).length)
  assert.equal(check(roof(0.01)).length, 0)
})

test('colors painted on the vertices of one merged mesh', () => {
  const g = new PlaneGeometry(1, 1).toNonIndexed()
  const both = new Float32Array([...g.attributes.position.array, ...g.attributes.position.array])
  const merged = new PlaneGeometry(1, 1).toNonIndexed()
  merged.setAttribute('position', new BufferAttribute(both, 3))
  merged.setAttribute('color', new BufferAttribute(new Float32Array(36).map((_, i) => (i < 18 ? 1 : 0.2)), 3))
  assert.equal(check(new Mesh(merged, new MeshToonMaterial({ vertexColors: true }))).length, 1)
})

test('decals pulled forward, and see-through things, are left alone', () => {
  const wall = box(4, 3, 0.2, '#ffffff', 0, 1.5, 0)
  for (const more of [{ polygonOffset: true, polygonOffsetFactor: -2 }, { transparent: true }]) assert.equal(check(wall, box(1, 1, 0.1, '#ff4f9a', 0, 1.5, 0.05, more)).length, 0)
})

test('two-sided panes back to back with a one-sided face', () => {
  const pane = (color, side) => new Mesh(new PlaneGeometry(1, 1), new MeshToonMaterial({ color, ...(side && { side }) }))
  assert.equal(check(pane('#ffffff', DoubleSide), pane('#ff4f9a')).length, 1)
  const back = pane('#ff4f9a')
  back.rotation.y = Math.PI
  assert.equal(check(pane('#ffffff'), back).length, 0) // each is only drawn from its own side
})

test('a one-sided wall seen from behind hides nothing; from its front it does', () => {
  const cam = new PerspectiveCamera(40, 1, 0.3, 300)
  cam.position.set(0, 1.5, 6)
  const withWall = (turn) => {
    const wall = new Mesh(new PlaneGeometry(30, 30), new MeshToonMaterial({ color: '#a8dcff' }))
    wall.position.set(0, 1.5, 0.2)
    wall.rotation.y = turn
    const scene = new Scene().add(box(4, 3, 0.2, '#ffffff', 0, 1.5, 0), box(3, 0.2, 0.1, '#ff4f9a', 0, 1.5, 0.05), wall)
    scene.updateMatrixWorld(true)
    cam.updateMatrixWorld(true)
    return levelFaces(scene, cam).findings
  }
  assert.equal(withWall(Math.PI)[0]?.onScreen, true)
  assert.equal(withWall(0).length, 0)
})

test('two colors that differ are found beside a third between them', () => {
  const flat = (color, x) => new Mesh(new PlaneGeometry(1, 1).translate(x, 0, 0), new MeshToonMaterial({ color }))
  assert.equal(check(flat('#646464', -10), flat('#6d6d6d', 0), flat('#5b5b5b', 0)).length, 1)
})

test('blended vertex colors are compared where they overlap, not by their average', () => {
  const tri = (...colors) => {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3))
    g.setAttribute('color', new BufferAttribute(new Float32Array(colors.flat()), 3))
    return new Mesh(g, new MeshToonMaterial({ vertexColors: true }))
  }
  const [r, g, b] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
  const found = check(tri(r, g, b), tri(b, r, g))
  assert.equal(found.length, 1)
  assert.ok(found[0].a.blended && found[0].b.blended)
  assert.equal(check(tri(r, g, b), tri(r, g, b)).length, 0)
})

test('one blend cut into different triangles is one color', () => {
  // The same ramp from black to red over a square, its diagonal turned the other way.
  const square = (index) => {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3))
    g.setAttribute('color', new BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0]), 3))
    g.setIndex(index)
    return new Mesh(g, new MeshToonMaterial({ vertexColors: true }))
  }
  assert.equal(check(square([0, 1, 2, 0, 2, 3]), square([0, 1, 3, 1, 2, 3])).length, 0)
})

test('nearly parallel faces are found in either order, whichever bucket they share', () => {
  const tilted = (nx, color) => {
    const m = new Mesh(new PlaneGeometry(0.2, 0.2), new MeshToonMaterial({ color }))
    m.rotation.y = Math.asin(nx)
    return m
  }
  for (const [p, q] of [[0.0018, 0.0026], [0.0026, 0.0018]]) {
    const found = check(tilted(p, '#ffffff'), tilted(q, '#ff4f9a'))
    assert.equal(found.length, 1, `${p} then ${q}`)
    assert.ok(Math.abs(found[0].area - 0.04) < 0.001, `${found[0].area}`) // once, not once per bucket
  }
})

test('two parts of one picture are found, the same part is fine', () => {
  const map = new Texture()
  const half = (from) => {
    const m = new Mesh(new PlaneGeometry(1, 1), new MeshToonMaterial({ map }))
    const uv = m.geometry.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setX(i, from + uv.getX(i) / 2)
    return m
  }
  assert.equal(check(half(0), half(0.5)).length, 1)
  assert.equal(check(half(0), half(0)).length, 0)
})

test('sixteen buried spots do not hide a smaller one in the open', () => {
  const many = (w) => mergeGeometries(Array.from({ length: 17 }, (_, i) => new PlaneGeometry(i ? w : w / 2, i ? w : w / 2).translate(i * 3, 0, 0)))
  const mesh = (color, w) => new Mesh(many(w), new MeshToonMaterial({ color }))
  const lids = Array.from({ length: 16 }, (_, i) => box(2.5, 2.5, 0.1, '#a8dcff', (i + 1) * 3, 0, 0.06))
  const found = check(mesh('#ffffff', 0.45), mesh('#ff4f9a', 0.4), ...lids).filter((f) => f.b.color === '#ff4f9a')
  assert.equal(found.length, 1)
  assert.ok(found[0].spots.every((s) => Math.abs(s.at[0]) < 0.5), JSON.stringify(found[0].spots)) // only the open one
})

test('a face that glows over one that does not', () => {
  const black = (emissive, emissiveIntensity = 1) => new Mesh(new PlaneGeometry(1, 1), new MeshToonMaterial({ color: '#000000', emissive, emissiveIntensity }))
  assert.equal(check(black('#000000'), black('#ff0000')).length, 1)
  assert.equal(check(black('#ff0000'), black('#ff0000', 0.3)).length, 1)
  assert.equal(check(black('#ff0000'), black('#ff0000')).length, 0)
})

test('a small cover over the middle of a big clash does not hide it', () => {
  const tri = (color) => {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array([-5, -5, 0, 5, -5, 0, -5, 5, 0]), 3))
    return new Mesh(g, new MeshToonMaterial({ color }))
  }
  const cam = new PerspectiveCamera(60, 1, 0.3, 300)
  cam.position.set(0, 0, 12)
  const cover = box(0.2, 0.2, 0.02, '#a8dcff', -5 / 3, -5 / 3, 0.02)
  const scene = new Scene().add(tri('#ffffff'), tri('#ff4f9a'), cover)
  scene.updateMatrixWorld(true)
  cam.updateMatrixWorld(true)
  assert.equal(levelFaces(scene, cam).findings[0]?.onScreen, true)
})

test('what is nearer than the near plane hides nothing', () => {
  const cam = new PerspectiveCamera(40, 1, 0.3, 300)
  cam.position.set(0, 0, 6)
  const at = (z) => {
    const front = new Mesh(new PlaneGeometry(9, 9), new MeshToonMaterial({ color: '#a8dcff' }))
    front.position.z = z
    const scene = new Scene().add(box(1, 1, 0.2, '#ffffff', 0, 0, -0.1), box(0.5, 0.5, 0.1, '#ff4f9a', 0, 0, -0.05), front)
    scene.updateMatrixWorld(true)
    cam.updateMatrixWorld(true)
    return levelFaces(scene, cam).findings[0].onScreen
  }
  assert.equal(at(5.9), true)
  assert.equal(at(5), false)
})

test('one pair of meshes level in two places gives both', () => {
  const two = (color, w) => new Mesh(mergeGeometries([new PlaneGeometry(w, w), new PlaneGeometry(w, w).translate(4, 0, 0)]), new MeshToonMaterial({ color }))
  const [f] = check(two('#ffffff', 1), two('#ff4f9a', 0.4))
  const xs = f.spots.map((s) => Math.round(s.at[0]))
  assert.ok(xs.includes(0) && xs.includes(4), xs.join())
})

test('says what is on screen now', () => {
  const scene = new Scene().add(box(4, 3, 0.2, '#ffffff', 0, 1.5, 0), box(3, 0.2, 0.1, '#ff4f9a', 0, 1.5, 0.05))
  const cam = new PerspectiveCamera(40, 1, 0.3, 300)
  const look = (z) => {
    cam.position.set(0, 1.5, z)
    cam.lookAt(0, 1.5, 0)
    scene.updateMatrixWorld(true)
    cam.updateMatrixWorld(true)
    return levelFaces(scene, cam).findings[0].onScreen
  }
  assert.equal(look(6), true)
  assert.equal(look(-6), false)
})

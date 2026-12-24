// A hand-sized blender. Keep the actual fruit in the jug until she presses
// the button. The colour of what she pours comes from her last six pieces.
import { Color, Group, Mesh, type BufferGeometry, type Vector3 } from 'three'
import { clamp, damp, lerp, smoothstep } from '../../../../../../sdk/math'
import type { Bag } from '../../../../../engine3d/dispose'
import { merge, P, solid } from '../../../../../engine3d/geo'
import { buildGlass, buildStraw } from '../../boat-trip/chang/drink'
import { glass as clear } from '../../mall-trip/games/cafe/props'
import { liquidMaterial, setFlat, setStripes } from '../../mall-trip/games/cafe/liquid'
import { C, FLAT, flower, oval, rod, round, toy, v } from './shapes'
import { sfx } from './sounds'
import type { Targets } from './targets'

const flesh = ['#FFAE18', '#FA4CCC', '#EE2F59', '#98DB58']
export const fruitIds = flesh.map((_, i) => 'fruit-' + i)
export const atBar = (id: string) => fruitIds.includes(id) || ['pitcher', 'cup', 'whirl'].includes(id)

export function fruit(i: number) {
  const a: BufferGeometry[] = []
  if (i === 0) {
    a.push(oval(0, 0, 0, 0.203, 0.286, 0.189, C.mango, -0.51),
      oval(-0.053, 0.032, 0.128, 0.116, 0.139, 0.059, C.gold, -0.28),
      oval(0.24, 0.247, 0, 0.068, 0.162, 0.068, C.green, -1.255))
  } else if (i === 1 || i === 3) {
    a.push(oval(0, 0, 0, 0.259, 0.265, 0.138, i === 1 ? C.pink : '#9D704F'),
      oval(0, 0, 0.063, 0.226, 0.228, 0.135, i === 1 ? '#FF81D2' : '#B8EE57'),
      oval(0, 0, 0.19, 0.077, 0.079, 0.02, i === 1 ? flesh[1] : C.white))
    for (let j = 0; j < 12; j++) {
      const a0 = j * Math.PI / 6
      a.push(oval(Math.sin(a0) * 0.124, Math.cos(a0) * 0.124, 0.18, 0.012, 0.022, 0.009, C.plum, -a0, 7))
      if (i === 1 && !(j % 2)) a.push(oval(Math.sin(a0) * 0.242, Math.cos(a0) * 0.251, -0.021,
        0.056, 0.121, 0.052, C.mint, -a0 - 0.64))
    }
  } else {
    a.push(oval(0, -0.055, 0, 0.179, 0.206, 0.166, C.pink), oval(0, 0.05, 0, 0.235, 0.182, 0.192, C.pink))
    for (let i = -1; i <= 1; i++) {
      a.push(oval(i * 0.114, 0.238, 0, 0.051, 0.119, 0.054, C.green, -i * 0.91))
      for (const y of [-0.07, 0.07]) a.push(oval(i * 0.109, y, i ? 0.143 : 0.181, 0.017, 0.029, 0.019, C.gold, 0, 7))
    }
  }
  a.push(oval(-0.063, 0.108, 0.169, 0.031, 0.054, 0.021, C.white, -0.78))
  return merge(a)
}

const JUG = -0.898, GLASS = 0.939, Z = -0.297, Y = 1.691
export function smoothies(bench: Group, bag: Bag, marks: Targets, ready: () => void) {
  toy(bench, bag, [JUG, 0.867, Z],
    round(0, 0.425, 0, 1.336, 0.794, 0.841, 0.145, C.teal),
    round(0, 0.517, 0, 1.277, 0.611, 0.861, 0.137, C.mint),
    P.cyl(0.461, 0.489, 0.071, C.milk, { at: [0, 0.799, 0] }),
    ...[-1, 1].flatMap(s => flower(s * 0.441, 0.547, 0.431, 0.122, C.white)))
  const button = toy(bench, bag, [JUG, 1.471, Z + 0.471],
    oval(0, 0, 0, 0.232, 0.232, 0.061, C.white), oval(0, 0, 0.031, 0.203, 0.203, 0.086, C.pink),
    P.prism([[-0.061, 0.102], [0.109, 0], [-0.061, -0.102]], 0.031, C.milk, { at: [0, 0, 0.113] }))
  marks.add('whirl', button, [0, 0, 0.05], 0.256, 5)
  const jug = toy(bench, bag, [JUG, Y, Z],
    P.torus(0.491, 0.045, C.teal, { rot: FLAT, at: [0, 0.943, 0] }),
    P.torus(0.388, 0.042, C.paleBlue, { rot: FLAT, at: [0, 0.067, 0] }),
    P.torus(0.238, 0.054, C.iris, { at: [-0.489, 0.513, 0] }),
    oval(0.483, 0.935, 0, 0.138, 0.046, 0.139, C.teal),
    round(-0.198, 0.711, 0.422, 0.048, 0.309, 0.033, 0.016, C.white).rotateZ(-0.099),
    ...Array.from({ length: 5 }, (_, i) => round(0.159, 0.237 + i * 0.129, 0.38 + i * 0.014, i % 2 ? 0.075 : 0.149, 0.024, 0.029, 0.008, C.milk)))
  const shell = new Mesh(bag.add(P.cyl(0.493, 0.391, 0.901, C.white, { at: [0, 0.503, 0] }, 24)), clear(bag, 0.236))
  shell.renderOrder = 2
  jug.add(shell)
  marks.add('pitcher', jug, [0, 0.522, 0.187], 0.446, 3)
  const lid = toy(bench, bag, [JUG, Y + 0.949, Z],
    P.cyl(0.462, 0.521, 0.089, C.iris), oval(0, 0.069, 0, 0.178, 0.092, 0.176, C.gold))
  const liquid = liquidMaterial(bag)
  const juice = new Mesh(bag.add(P.cyl(0.44, 0.37, 1, C.white, { at: [0, 0.5, 0] }, 24)), liquid)
  juice.position.y = 0.072
  jug.add(juice)
  const stream = new Mesh(bag.add(P.cyl(0.068, 0.054, 1, C.white)), liquid)
  bench.add(stream)
  const glass = buildGlass(bag), cup = glass.root
  cup.scale.setScalar(2.812)
  bench.add(cup)
  const straw = buildStraw(bag, 'purple')
  straw.rotation.z = -0.237
  cup.add(straw)
  marks.add('cup', cup, [0, 0.211, 0], 0.34, 3)
  toy(bench, bag, [GLASS, 0.953, Z], P.cyl(0.416, 0.413, 0.186, C.iris),
    P.torus(0.41, 0.023, C.gold, { at: [0, 0.081, 0], rot: FLAT }))
  const umbrella = toy(cup, bag, [0.022, 0.173, -0.042],
    rod([0, 0, 0], [0, 0.347, 0], 0.006, C.honey),
    P.cone(0.164, 0.085, C.rose, { at: [0, 0.321, 0] }, 9),
    ...Array.from({ length: 9 }, (_, j) => rod([0, 0.362, 0], [0, 0.279, 0.161], 0.005, C.milk).rotateY(j * Math.PI * 2 / 9)),
    oval(0, 0.364, 0, 0.023, 0.026, 0.022, C.gold))
  umbrella.rotation.z = 0.452
  const tray = fruitIds.map((id, i) => {
    const x = (i - 1.5) * 0.897
    // Keep the touch target on its plate. A berry flying through the pitcher
    // must never steal a quick "pour" tap or a second helping of the same fruit.
    const plate = toy(bench, bag, [x, 0.889, 0.552], P.cyl(0.332, 0.281, 0.066, i % 2 ? C.paleBlue : C.pale))
    const g = toy(bench, bag, [x, 1.148, 0.636], fruit(i))
    marks.add(id, plate, [0, 0.259, 0.084], 0.274, 4)
    return { g, home: g.position.clone(), start: v(), flight: 1 }
  })
  const pieces = Array.from({ length: 6 }, () => round(0, 0, 0, 0.305, 0.286, 0.316, 0.083, C.white))
  const bits = pieces.map(g => solid(g, bag))
  jug.add(...bits)
  const colors = flesh.map(c => new Color(c))
  const recipe: number[] = []
  const tint = new Color()
  const pos = v()
  let held = -1, pour = -1, whirl = -1, full = 0, sip = -1, tilt = 0, queue = false
  let serves = 0, drinks = 0, shade = true, ice = true, drinkWhenFull = false
  function add(i: number) {
    if (pour >= 0) return
    const o = tray[i]
    o.start.copy(o.flight < 1 ? o.home : o.g.position)
    o.flight = 0
    if (recipe.length >= 6) recipe.shift()
    recipe.push(i)
    recipe.forEach((f, j) => {
      const attr = pieces[j].attributes.color
      const c = colors[f]
      for (let k = 0; k < attr.count; k++) attr.setXYZ(k, c.r, c.g, c.b)
      attr.needsUpdate = true
    })
    whirl = -1
    queue = false
    sfx.plop()
  }
  function mix() {
    if (!recipe.length) add(0)
    tint.setRGB(0, 0, 0)
    for (const i of recipe) tint.add(colors[i])
    tint.multiplyScalar(1 / recipe.length).lerp(new Color(C.milk), 0.073)
    setFlat(liquid, tint)
    setStripes(liquid, recipe.map(i => colors[i]))
    whirl = 0
    sfx.blend()
  }
  function tap(id: string) {
    // She can reach for the next fruit while the cup is coming back down.
    // Remember a sip during the pour instead of ignoring her first tap.
    if (pour >= 0) {
      if (id === 'cup') drinkWhenFull = true
      return
    }
    if (sip >= 0 && id === 'cup') return
    const i = fruitIds.indexOf(id)
    if (i >= 0) add(i)
    else if (id === 'cup' && full > 0) {
      sip = 0
      drinks++
      sfx.sip()
    } else if (id === 'whirl' || whirl < 0) {
      mix()
      queue = id === 'cup'
    } else queue = true
  }
  function drag(id: string, p: Vector3) {
    if (pour >= 0) return
    held = fruitIds.indexOf(id)
    if (held >= 0) {
      pos.set(clamp(p.x, -1.794, 1.794), clamp(p.y, 1.09, 3.03), 0.747)
      tray[held].g.position.copy(pos)
    } else if (id === 'pitcher') {
      tilt = clamp((p.x - JUG) / (GLASS - JUG))
      if (tilt > 0.434 && whirl >= 0) queue = true
    }
  }
  function release(id: string) {
    if (held >= 0) add(held)
    else if ((id === 'pitcher' && whirl < 0) || id === 'whirl' || id === 'cup') tap(id)
    else if (id === 'pitcher' && pour < 0) queue = true
    held = -1
    tilt = 0
  }
  function update(dt: number, t: number) {
    tray.forEach(({ g, home, start, flight }, i) => {
      if (held === i) return
      const u = tray[i].flight = clamp(flight + dt * 1.79)
      const a = smoothstep(0, 0.944, u)
      if (u < 1) {
        g.position.set(lerp(start.x, JUG, a), lerp(start.y, 1.998, a) + Math.sin(Math.PI * u) * 1.226, lerp(start.z, Z, a))
        g.scale.setScalar(1 - smoothstep(0.75, 1, u))
      } else {
        g.position.copy(home)
        g.scale.setScalar(g.scale.x + (1 - g.scale.x) * damp(dt, 16.3))
      }
      g.rotation.z = Math.sin(t * 2.31 + i) * 0.178 + Math.PI * 2 * u
    })
    if (whirl >= 0) {
      const last = whirl
      whirl += dt
      if (whirl >= 1.15 && last < 1.15 && !queue) ready()
      if (queue && whirl >= 1.15 && sip < 0) {
        queue = false
        pour = 0
        sfx.pour()
        setFlat(glass.liquidMat, tint)
      }
    }
    if (pour >= 0) {
      pour += dt
      full = smoothstep(0.381, 1.166, pour)
      if (pour >= 1.518) {
        recipe.length = 0
        whirl = pour = -1
        serves++
        if (drinkWhenFull) { drinkWhenFull = false; tap('cup') }
      }
    }
    if (sip >= 0) {
      sip += dt
      full = 1 - smoothstep(0.201, 0.978, sip)
      if (sip >= 1.23) sip = -1
    }
    const swirl = whirl >= 0 ? smoothstep(0.096, 0.821, whirl) : 0
    const shake = whirl >= 0 ? 1 - smoothstep(0.489, 1.048, whirl) : 0
    const up = pour >= 0 ? Math.min(smoothstep(0, 0.395, pour), 1 - smoothstep(1.158, 1.518, pour)) : tilt * 0.413
    jug.rotation.z = -1.873 * up + Math.sin(44 * t) * shake * 0.033
    const tip = pos.set(0.567, 0.935, 0).applyEuler(jug.rotation)
    jug.position.set(lerp(JUG, GLASS - tip.x, up), lerp(Y, 2.326 - tip.y, up), Z)
    stream.visible = pour >= 0.337 && pour < 1.183
    if (stream.visible) {
      const bottom = 1.161 + full * 0.812
      const a = Math.min(smoothstep(0.337, 0.402, pour), 1 - smoothstep(1.089, 1.183, pour))
      const top = jug.position.y + tip.y
      stream.scale.set(a, top - bottom, a)
      stream.position.set(jug.position.x + tip.x, (top + bottom) / 2, Z)
    }
    lid.visible = shake > 0
    juice.scale.y = (0.414 + 0.051 * recipe.length) * swirl * (1 - smoothstep(0.48, 1.144, pour))
    // As the pitcher tips the last of the fruit slides towards its lip.
    juice.position.y = 0.072 + up * (0.853 - juice.scale.y)
    juice.visible = juice.scale.y > 0.006
    liquid.uniforms.uTime.value = t
    liquid.uniforms.uSpin.value = 4.651 * shake
    liquid.uniforms.uMix.value = swirl
    bits.forEach((b, i) => {
      b.visible = i < recipe.length && swirl < 1 && (i < recipe.length - 1 || tray[recipe[i]].flight > 0.779)
      if (!b.visible) return
      const a = Math.PI * i + (i > 1 ? 1.49 : 0) + shake * t * 5
      b.position.set(Math.cos(a) * 0.182, 0.241 + Math.floor(i / 2) * 0.228, Math.sin(a) * 0.19)
      b.scale.setScalar(1 - swirl)
      b.rotation.set(0.39 * i, a, 0.729 * Math.sin(t * 4.181 + i))
    })
    const h = sip < 0 ? 0 : Math.sin(Math.PI * sip / 1.23)
    cup.position.set(GLASS, 1.046 + h * 0.336, Z + h * 0.354)
    cup.rotation.z = h * -0.234
    glass.liquid.scale.y = full * 0.316
    glass.liquid.visible = full > 0.006
    glass.ice.forEach((g, i) => { g.visible = ice && full > 0.3; g.position.y = 0.04 * i + full * 0.218 })
    umbrella.visible = full > 0.38 && shade
    umbrella.rotation.y = t * 0.94
    const pulse = 1 + 0.13 * Math.sin(5.38 * t)
    button.scale.setScalar(whirl < 0 && recipe.length ? pulse : 1 - shake * 0.25)
    straw.scale.y = sip >= 0 ? 1 + Math.sin(26 * sip) * 0.093 : 1
  }
  return {
    tap, drag, update, release,
    take() {
      drinkWhenFull = false
      if (sip >= 0 || (pour < 0 && !full)) return
      if (pour >= 0) {
        serves++
        recipe.length = 0
        pour = whirl = -1
      }
      full = 0
      return (glass.liquidMat.uniforms.uFlat.value as Color).getHexString()
    },
    toggle(id: string) {
      if (id === 'ice') { ice = !ice; sfx.plop() }
      else { shade = !shade; sfx.flutter() }
      return id === 'ice' ? ice : shade
    },
    get hint() { return full ? 'cup' : whirl >= 0 ? 'pitcher' : recipe.length ? 'whirl' : 'fruit-0' },
    get qa() { return { recipe: [...recipe], whirl, pour, full, serves, drinks, shade, ice, color: tint.getHexString() } },
  }
}

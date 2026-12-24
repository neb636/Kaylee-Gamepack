// The radio stays on while she changes activities on this deck. Its large
// speaker plays, the dial changes stations and the little power switch stops it.
import { Group, type BufferGeometry } from 'three'
import { clamp } from '../../../../../../sdk/math'
import type { Bag } from '../../../../../engine3d/dispose'
import { P } from '../../../../../engine3d/geo'
import type { Avatar } from '../../../characters/avatar'
import { C, FLAT, cookie, flower, oval, plank, rod, round, shell, toy } from './shapes'
import { USE } from './layout'
import { crab } from './beach'
import { deck } from './decks'
import { dances, exercises, moves, weight, type Session } from './moves'
import { sfx } from './sounds'
import type { Targets } from './targets'

function radio(root: Group, bag: Bag, marks: Targets) {
  const colors = [C.pink, C.iris]
  const g = toy(root, bag, [-1.42, 0, -2.09],
    ...[-1, 1].map(s => round(0.629 * s, 0.164, 0, 0.211, 0.326, 0.452, 0.071, C.brown)),
    round(0, 0.296, 0, 1.859, 0.159, 0.91, 0.074, C.honey),
    round(0, 0.409, 0, 1.86, 0.118, 0.928, 0.051, C.milk),
    ...[-1, 1].map(s => rod([0.379 * s, 1.252, 0], [0.379 * s, 1.567, 0], 0.049, C.teal)),
    round(0, 1.552, 0, 0.863, 0.107, 0.123, 0.046, C.teal),
    round(0, 0.911, 0, 1.722, 0.932, 0.662, 0.138, C.pink),
    round(0, 0.911, 0.104, 1.663, 0.862, 0.524, 0.107, C.rose),
    round(0.377, 1.155, 0.359, 0.611, 0.19, 0.063, 0.03, C.plum),
    ...Array.from({ length: 9 }, (_, i) =>
      plank(0.154 + 0.056 * i, 1.158, 0.394, 0.017, i % 2 ? 0.043 : 0.083, 0.018, C.milk)),
    rod([-0.556, 1.311, -0.084], [-0.868, 1.956, -0.133], 0.022, C.milk),
    oval(-0.868, 1.956, -0.133, 0.053, 0.053, 0.053, C.gold))
  const cone = toy(g, bag, [-0.363, 0.941, 0.379],
    oval(0, 0, 0, 0.383, 0.383, 0.038, C.milk, 0, 28),
    oval(0, 0, 0.021, 0.332, 0.332, 0.04, C.iris, 0, 28),
    ...Array.from({ length: 7 }, (_, j) => round(0, (j - 3) * 0.079, 0.07,
      0.607 - 0.021 * (j - 3) ** 2, 0.035, 0.03, 0.014, '#CCA6FC')),
    ...flower(0, 0, 0.096, 0.173, C.white))
  marks.add('radio', cone, [0, 0, 0.078], 0.461, 4)
  g.userData.pick = 'radio'
  const dial = toy(g, bag, [0.395, 0.812, 0.434],
    P.cyl(0.213, 0.213, 0.152, C.teal, { rot: FLAT }),
    oval(0, 0, 0.066, 0.187, 0.187, 0.066, C.milk),
    round(0, 0.112, 0.129, 0.054, 0.137, 0.036, 0.017, C.pink))
  marks.add('tune', dial, [0, 0, 0.103], 0.292, 3)
  const pointer = toy(g, bag, [0.129, 1.159, 0.408], round(0, 0, 0, 0.046, 0.168, 0.048, 0.021, C.gold))
  const power = toy(g, bag, [0.602, 1.407, 0.109],
    round(0, 0, 0, 0.331, 0.16, 0.261, 0.058, C.milk),
    P.torus(0.071, 0.021, C.pink, { rot: FLAT }), rod([0, 0.083, 0], [0, 0.083, -0.081], 0.017, C.teal))
  marks.add('power', power, [0, 0, 0.023], 0.213, 2)
  const bubbles = Array.from({ length: 6 }, (_, i) => toy(g, bag, [0, 0, 0],
    ...flower(0, 0, 0, 0.116, i % 2 ? C.white : colors[i % 3 ? 0 : 1])))
  let station = 0, phase = 0
  let end: (() => void) | undefined
  let clock: (() => number) | undefined
  function stop() { end?.(); end = clock = undefined }
  function play() {
    if (end) return
    sfx.dial()
    end = sfx.radio(station, playTime => { clock = playTime })
    phase = 0
  }
  return {
    stop, play,
    power() { if (end) { stop(); sfx.dial() } else play() },
    tune() { stop(); station = 1 - station; play() },
    get playing() { return !!end },
    get station() { return station },
    // Sugar Shell has 72 beats in its 48 s loop, Bubble Bay has 64 in 40 s.
    get pace() { return end ? (station ? 96 : 90) / 60 : 2 },
    get beat() { return phase },
    update(dt: number) {
      phase = clock ? clock() * this.pace : phase + dt * this.pace
      dial.rotation.z = station ? -0.847 : 0.847
      pointer.position.x = station ? 0.569 : 0.209
      cone.scale.setScalar(end ? 1 + Math.sin(2 * Math.PI * phase) * 0.112 : 1)
      power.position.y = end ? 1.369 : 1.42
      bubbles.forEach((o, i) => {
        const p = (phase * 0.229 + i / bubbles.length) % 1
        o.visible = !!end
        o.scale.setScalar(1.157 * Math.sin(Math.PI * p))
        o.position.set(-0.393 + (i % 2 ? 1 : -1) * p * 0.93, 1.172 + p * 1.389, 0.515)
        o.rotation.z = phase * (i % 2 ? 1 : -1)
      })
    },
  }
}

// Three sewn medallions at the foot of each mat. The chosen one lights and bounces.
function padIcon(i: number) {
  const parts: BufferGeometry[] = []
  if (i === 0) {
    for (let j = 0; j < 19; j++) {
      const u = j * 0.426
      parts.push(oval(Math.sin(u) * j * 0.011, Math.cos(u) * j * 0.011, 0, 0.033, 0.034, 0.019, C.iris))
    }
  } else if (i === 1) {
    parts.push(oval(-0.027, -0.051, 0, 0.174, 0.119, 0.083, C.gold), oval(0.065, 0.084, 0, 0.122, 0.119, 0.083, C.gold),
      oval(0.171, 0.071, 0.024, 0.079, 0.037, 0.056, C.mango), oval(0.094, 0.106, 0.083, 0.021, 0.025, 0.014, C.plum))
  } else if (i === 2) {
    parts.push(oval(0, -0.029, 0, 0.156, 0.095, 0.044, C.pink),
      ...[-1, 1].flatMap(s => [oval(s * 0.177, 0.042, 0, 0.056, 0.077, 0.034, C.pink, -s * 0.334),
        oval(s * 0.063, 0.053, 0.038, 0.037, 0.051, 0.025, C.white),
        oval(s * 0.059, 0.063, 0.064, 0.016, 0.022, 0.018, C.plum)]))
  } else if (i === 3) parts.push(...flower(0, 0, 0, 0.213, C.pink))
  else if (i === 4) parts.push(cookie(5))
  else parts.push(...weight(C.iris))
  return parts
}
export function porch(root: Group, bag: Bag, marks: Targets, k: Avatar) {
  const foreground = deck(root, bag, marks, false)
  const music = radio(root, bag, marks)
  const action = moves(root, bag, k)
  const friend = crab(root, bag, marks)
  const rack = toy(root, bag, [2.37, 0, -2.154],
    round(0, 0.153, 0, 1.523, 0.287, 0.761, 0.053, C.teal),
    round(0, 0.278, 0, 1.536, 0.079, 0.76, 0.035, C.milk),
    ...[-1, 1].map(s => rod([s * 0.547, 0.548, 0], [s * 0.724, 0.548, 0], 0.245, C.pale)))
  const pair = toy(rack, bag, [0, 0.459, 0],
    ...[-1, 1].flatMap(s => weight(s === 1 ? C.iris : C.rose).map(p => p.scale(1.521, 1.521, 1.521).translate(s * 0.287, 0, 0))))
  marks.add('rack', rack, [0, 0.438, 0], 0.594, 3)
  const [x, z] = USE.dance, [mx, mz] = USE.exercise
  const rug = toy(root, bag, [x, 0.013, z],
    oval(0, 0, 0, 1.598, 0.024, 1.347, C.pink, 0, 36),
    oval(0, 0.01, 0, 1.548, 0.024, 1.308, C.milk, 0, 36),
    oval(0, 0.021, 0, 1.433, 0.024, 1.25, C.pale, 0, 36),
    shell(0.743).scale(1.45, 1, 0.084).rotateX(-Math.PI / 2).translate(0, 0.049, -0.12))
  marks.add('dance', rug, [0, 0.036, 0.074], 0.673)
  const mat = toy(root, bag, [mx, 0.024, mz],
    round(0, 0, 0, 2.466, 0.044, 3.059, 0.022, C.iris),
    round(0, 0.018, 0, 2.342, 0.027, 2.892, 0.013, C.mint),
    rod([-1.215, 0.11, -1.446], [1.215, 0.11, -1.446], 0.119, C.iris),
    ...[-1, 1].flatMap(s => [-1, 1].flatMap(t => flower(0, 0, 0, 0.144, C.white)
      .map(p => p.rotateX(-Math.PI / 2).translate(1.013 * s, 0.047, 1.073 * t)))))
  marks.add('exercise', mat, [0, 0.053, 0], 0.847)
  const pads = [...dances, ...exercises].map((id, i) => {
    const yoga = i >= 3
    const g = toy(root, bag, [(yoga ? mx : x) + (i % 3 - 1) * 0.809, 0.108, (yoga ? mz : z) + 0.903],
      P.cyl(0.321, 0.321, 0.064, yoga ? C.iris : C.rose), P.cyl(0.292, 0.305, 0.057, C.milk, { at: [0, 0.047, 0] }),
      ...padIcon(i).map(p => p.rotateX(-Math.PI / 2).translate(0, 0.086, 0)))
    g.rotation.x = 0.286
    const halo = toy(g, bag, [0, 0.056, 0], P.torus(0.33, 0.03, C.gold, { rot: FLAT }))
    marks.add(id, g, [0, 0.112, 0], 0.302, 3)
    return { g, halo, id }
  })
  let jump = 0
  return {
    music, action,
    finish() { foreground.visible = true; action.stop() },
    start(session: Session, move?: string) {
      foreground.visible = false
      if (session === 'dance') music.play()
      action.start(session, move)
    },
    poke(id: string) {
      if (id === 'crab') {
        jump = 1
        if (dances.includes(action.step)) action.choose('crab-dance')
        else sfx.wiggle()
      }
      else if (id === 'power') music.power()
      else if (id === 'tune') music.tune()
      else if (id === 'radio') music.power()
      else return false
      return true
    },
    update(dt: number) {
      music.update(dt)
      action.update(dt, music.pace, music.playing ? music.beat : undefined)
      const b = Math.sin(Math.PI * music.beat)
      jump = clamp(jump - dt * 0.737)
      const hop = Math.abs(b) * (music.playing ? 0.206 : 0.033) + Math.sin(jump * Math.PI) * 0.383
      friend.root.position.set(0.367 + 0.158 * b, 0.022 + hop, -1.809)
      friend.root.rotation.y = -0.379 + b * 0.18 + jump * Math.PI * 2
      friend.claws.forEach((o, i) => { o.rotation.z = b * (i ? 1 : -1) * (music.playing ? 0.634 : 0.172) })
      pair.visible = action.step !== 'weights'
      for (const { g, id, halo } of pads) {
        halo.visible = id === action.step
        g.position.y = 0.108 + (halo.visible ? 0.071 * Math.abs(b) : 0)
      }
    },
    get qa() { return { step: action.step, radio: music.playing, station: music.station } },
  }
}

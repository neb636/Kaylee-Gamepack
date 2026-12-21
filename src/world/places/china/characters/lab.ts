// China's 3D friends for the character lab (#/world/characters?country=china): each one built the way its game builds
// it, with its own moves for the lab's buttons. Hop and wave are the actor's; "wiggle" plays their big move: Hou Hou
// runs on the spot (the Great Wall's run, his lantern streaming), Ye Ye holds his lantern out, Feng Feng says sorry.
import { Group } from 'three'
import type { EyePatch } from '../../../engine3d/characters/toyEyes'
import type { Bag } from '../../../engine3d/dispose'
import type { LabToy } from '../../thailand/lab/toys'
import { FengFeng } from '../activities/wall/gust'
import { HouHou, STANDING, type RunPose } from '../activities/wall/monkey/houhou'
import { YeYe } from '../activities/wall/yeye'
import { chinaFriend } from './friends'

export type ChinaToyId = 'houhou' | 'yeye' | 'fengfeng' | 'baobao' | 'doudou'

const RUN_S = 3.2

function houhou(bag: Bag, eye?: EyePatch): LabToy {
  const h = new HouHou(bag, { eye })
  let run = 0
  const pose: RunPose = { ...STANDING }
  return {
    root: h.root,
    update: (dt) => {
      run = Math.max(0, run - dt)
      const on = run > 0.25
      pose.mode = on ? 'run' : 'stand'
      pose.speed = on ? 9 : 0
      h.treadmill = on ? 9 : 0
      h.update(dt, pose)
    },
    act: (kind) => {
      if (kind === 'hop') h.actor.hop()
      else if (kind === 'wave') h.actor.wave()
      else run = RUN_S
      return true
    },
  }
}

function yeye(bag: Bag, eye?: EyePatch): LabToy {
  const y = new YeYe(bag, eye)
  y.actor.place(0, 0, 0, 0)
  let hold = 0
  return {
    root: y.root,
    update: (dt, t) => {
      hold = Math.max(0, hold - dt)
      y.holdOut(hold > 0.4 ? 1 : 0)
      y.update(dt, t)
    },
    act: (kind) => {
      if (kind === 'hop') y.actor.hop()
      else if (kind === 'wave') y.actor.wave()
      else hold = 2.6
      return true
    },
  }
}

function fengfeng(bag: Bag, eye?: EyePatch): LabToy {
  const f = new FengFeng(bag, eye)
  f.root.visible = true
  // (She floats: lifted off the floor in a holder the studio places.)
  const root = new Group()
  f.root.position.y = 0.65
  root.add(f.root)
  let puff = 0
  let sorry = 0
  return {
    root,
    update: (dt, t) => {
      puff = Math.max(0, puff - dt)
      sorry = Math.max(0, sorry - dt)
      f.puff(puff > 0 ? 1 : 0)
      f.sorry(sorry > 0 ? 1 : 0)
      f.update(dt, t)
    },
    act: (kind) => {
      if (kind === 'hop') f.giggle()
      else if (kind === 'wave') puff = 2
      else sorry = 2.6
      return true
    },
  }
}

function friend(id: 'baobao' | 'doudou', bag: Bag, eye?: EyePatch): LabToy {
  const a = chinaFriend(id, bag, eye)
  a.place(0, 0, 0, 0)
  return {
    root: a.root,
    update: (dt, t) => a.update(dt, t),
    act: (kind) => {
      if (kind === 'hop') a.hop()
      else if (kind === 'wave') a.wave()
      else a.shake()
      return true
    },
  }
}

export const CHINA_TOYS: Record<ChinaToyId, (bag: Bag, eye?: EyePatch) => LabToy> = {
  houhou,
  yeye,
  fengfeng,
  baobao: (bag, eye) => friend('baobao', bag, eye),
  doudou: (bag, eye) => friend('doudou', bag, eye),
}

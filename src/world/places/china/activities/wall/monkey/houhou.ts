// Hou Hou, the golden snub-nosed monkey who runs the Great Wall with the last lantern flame (build.ts builds him).
// In a film he is a film actor like everyone else (engine3d/characters/actor.ts: walk, hop, wave, faces, his voice);
// on the wall the run pose takes over, eased in and out: a real run (knees up, the free arm pumping, the lantern held
// out), jumps that tuck and reach, a forward flip, a somersault roll, a lean into each lane hop, a trip and a bonk,
// a look back over his shoulder, and hanging one-handed from the dragon kite. Over all of it, his own life: the tail
// waves and curls, the crest of fur lags and bounces, the ears flick, the brows move with his eyes, and the lantern
// swings on its cord from the tip of its stick.
import { aperture, setLids } from '../../../../../engine3d/characters/blink'
import { Euler, Group, Quaternion, Vector3 } from 'three'
import { bell, clamp, damp, lerp, smooth, smoothstep } from '../../../../../../sdk'
import type { Bag } from '../../../../../engine3d/dispose'
import { GOLDEN_MONKEY } from '../../../characters/looks'
import { FilmActor } from '../../../../../engine3d/characters/actor'
import type { Hit } from '../runner'
import { ARM, buildBody, COL, LEG, SHOULDER, SPIN_Y, type Body } from './build'

export interface RunPose {
  mode: 'stand' | 'run' | 'kite'
  /** Running speed (m/s). */
  speed: number
  air: boolean
  /** Rising (+) or falling (-), m/s. */
  vy: number
  /** How far through a roll (0 none .. 1 done). */
  roll: number
  /** How far through the second jump's flip (0 none .. 1 done). */
  flip: number
  /** Cartwheel, open-arm drum turn, and signed time around a palm strike. */
  kick?: number
  kickDir?: number
  spin?: number
  chop?: number | null
  squash?: number
  /** A lane hop's way (-1 left, 1 right, 0 none) and how far through it (0..1). */
  hop: number
  hopK: number
  hit: Hit
  /** How far through a bump (0..1). */
  hitK: number
  /** How bright his lantern burns (0..1). */
  flame: number
  /** Looking back over his shoulder (0..1). */
  lookBack: number
}

export const STANDING: RunPose = { mode: 'stand', speed: 0, air: false, vy: 0, roll: 0, flip: 0, hop: 0, hopK: 1, hit: 'none', hitK: 0, flame: 1, lookBack: 0 }

/** Where his free hand grips the kite string while he hangs from it (root-local, m). */
const KITE_ARM = { z: 2.62, x: 0.3, elbow: 0.15 }
/** How far he tips forward hanging from the kite, about his middle (SPIN_Y). */
const KITE_TIP = 0.1
export const KITE_GRIP: [number, number, number] = (() => {
  const g = new Vector3(0, -(ARM.upper + ARM.fore + 0.05), 0).applyEuler(new Euler(KITE_ARM.x, 0, KITE_ARM.z)).add(new Vector3(...SHOULDER))
  g.y -= SPIN_Y
  g.applyEuler(new Euler(KITE_TIP, 0, 0))
  return [g.x, g.y + SPIN_Y, g.z]
})()

const TAU = Math.PI * 2
const v3 = () => new Vector3()

/** A little spring (for fur, ears and the tail's lag): `x` chases `goal`, overshooting a bit. */
class Spring {
  x = 0
  v = 0
  constructor(private k = 120, private d = 11) {}
  step(goal: number, dt: number) {
    const h = Math.min(dt, 1 / 30)
    this.v += ((goal - this.x) * this.k - this.v * this.d) * h
    this.x += this.v * h
    return this.x
  }
}

export class HouHou {
  readonly actor: FilmActor
  readonly root: Group
  /** The lantern on its stick (hidden until Ye Ye gives it to him). */
  readonly lantern: Group
  /** Running on the spot (the lab): how fast the ground would go by, so his lantern and tail stream as if running. */
  treadmill = 0
  private b: Body
  private t = 0
  /** How much each layer shows, eased: running, kite, in the air. */
  private wRun = 0
  private wKite = 0
  private wAir = 0
  private wHold = 1
  private phase = 0
  private stride = 0
  private lastPos = v3()
  private walkSpeed = 0
  private crest = new Spring(140, 9)
  private crestSide = new Spring(140, 9)
  private earL = new Spring(220, 10)
  private earR = new Spring(220, 10)
  private nextFlick = 2
  private headVel = 0
  private lastHeadY: number | null = null
  // The lantern's swing: a pendulum in the world, hung from the stick's tip.
  private bob = v3()
  private bobV = v3()
  private bobInit = false
  private flameK = 1

  constructor(bag: Bag, opts: { scarf?: boolean } = {}) {
    this.b = buildBody(bag, opts)
    this.actor = new FilmActor({ ...GOLDEN_MONKEY, height: this.b.rig.height, fur: COL.gold, light: COL.cream, dark: COL.goldDeep }, bag, { voice: 'houhou', rig: this.b.rig })
    this.root = this.actor.root
    this.root.visible = true
    this.lantern = this.b.lantern.root
    this.pose(STANDING, 0)
  }

  /** Where his lantern's flame is, in the world (a fireball leaps from it; it gathers the lanterns). */
  flameAt(out: Vector3) {
    return this.b.lantern.flame.getWorldPosition(out)
  }

  update(dt: number, p: RunPose) {
    if (dt <= 0) return
    this.t += dt
    if (!this.root.visible) return
    // The film actor first (his face's life, and in films everything it's told to do), then the run on top.
    this.actor.update(dt, this.t)
    this.pose(p, dt)
  }

  private pose(p: RunPose, dt: number) {
    const b = this.b
    const r = b.rig
    const t = this.t
    const running = p.mode === 'run' || p.mode === 'kite'
    this.wRun += ((p.mode === 'run' ? 1 : 0) - this.wRun) * damp(dt, 10)
    this.wKite += ((p.mode === 'kite' ? 1 : 0) - this.wKite) * damp(dt, 6)
    this.wAir += ((p.air && p.mode === 'run' ? 1 : 0) - this.wAir) * damp(dt, 14)
    this.wHold += ((this.lantern.visible ? 1 : 0) - this.wHold) * damp(dt, 6)
    const wr = this.wRun * (1 - this.wAir)
    const wa = this.wAir * this.wRun
    const wk = this.wKite

    // How fast he's going over the ground, for the stride when a film walks him.
    const wp = this.root.getWorldPosition(tmpA)
    const moved = dt > 0 ? Math.hypot(wp.x - this.lastPos.x, wp.z - this.lastPos.z) / dt : 0
    this.lastPos.copy(wp)
    this.walkSpeed += (Math.min(6, moved < 20 ? moved : 0) * (running ? 0 : 1) - this.walkSpeed) * damp(dt, 8)
    const speed = running ? Math.max(p.speed, this.treadmill) : this.walkSpeed
    // Steps a second: quick little legs, capped so it reads as running, not buzzing.
    const cadence = running ? Math.min(3.3, 1.5 + speed * 0.2) : Math.min(2.4, speed * 2.2)
    this.phase += dt * cadence * TAU
    this.stride += ((running ? 1 : Math.min(1, this.walkSpeed * 1.4)) - this.stride) * damp(dt, 8)
    const ph = this.phase

    b.shadow.visible = p.mode === 'stand'

    // ---- The whole body: lean, bob, tip, spin --------------------------------------------------------------------
    const flip = p.flip > 0 && p.flip < 1 ? smooth(p.flip) : 0
    const roll = p.roll > 0 ? clamp(p.roll) : 0
    const rollW = roll > 0 ? bell(Math.min(1, roll * 1.2)) : 0
    const hopLean = p.hop ? -p.hop * 0.32 * bell(p.hopK) : 0
    const hitK = p.hit === 'none' ? 0 : p.hitK
    const stumble = p.hit === 'stumble' ? bell(hitK) : 0
    const bonk = p.hit === 'bonk' ? bell(Math.min(1, hitK * 1.6)) * (1 - hitK * 0.4) : 0
    const kick = p.kick ?? 0
    // He faces away from us. His left leg is on the right of the screen.
    const side = -(p.kickDir ?? 0)
    const plant = bell(clamp(kick / 0.57))
    const wheel = smoothstep(0.23, 1, kick)
    const spin = p.spin ?? 0
    const star = Math.sqrt(Math.max(0, bell(spin)))
    const c = p.chop ?? 1
    const swing = smoothstep(-0.18, 0.055, c)
    const strike = smoothstep(-0.54, -0.26, c) * (1 - smoothstep(0.07, 0.26, c))
    const gather = (1 - swing) * strike
    const cut = swing * strike
    const squash = p.squash ?? 0
    const spring = Math.sin(squash * Math.PI * 2) * squash
    const runBob = Math.abs(Math.sin(ph)) * 0.035 * wr
    b.spin.rotation.set(
      0.2 * wr + 0.08 * wa - 0.24 * gather + 0.58 * cut + TAU * flip + TAU * smooth(roll) + 0.55 * stumble - 0.35 * bonk + KITE_TIP * wk,
      Math.sin(ph) * 0.1 * wr + TAU * smooth(spin) + 0.8 * gather - 0.8 * cut,
      side * (0.38 * plant + TAU * wheel) + 0.35 * gather - 0.4 * cut + hopLean * this.wRun + Math.sin(ph) * 0.05 * wr + Math.sin(t * 2.1) * 0.06 * wk,
    )
    b.spin.position.y = SPIN_Y + runBob - 0.12 * rollW + spring * 0.065
    // (Curled into a ball, he shrinks round his middle.)
    const scale = 1 - 0.12 * rollW
    b.spin.scale.set(scale - 0.13 * spring, scale + 0.22 * spring, scale - 0.13 * spring)

    // ---- Legs ------------------------------------------------------------------------------------------------------
    for (let i = 0; i < 2; i++) {
      const s = i === 0 ? -1 : 1
      const legPh = ph + (i === 0 ? 0 : Math.PI)
      const sw = Math.sin(legPh)
      const up = Math.max(0, Math.cos(legPh))
      // Running: a big swing, the knee folding as the foot comes through. Walking: the same, smaller.
      let hipX = -sw * 0.85 * this.stride * (wr + (running ? 0 : 0.45))
      let knee = (0.15 + up * 1.35) * this.stride * (wr + (running ? 0 : 0.35))
      // In the air: tucked going up, reaching down coming down.
      const rising = clamp(p.vy / 4, -1, 1)
      hipX = hipX * (1 - wa) + wa * (rising > 0 ? -1.0 - 0.15 * s : -0.35 + 0.2 * s)
      knee = knee * (1 - wa) + wa * (rising > 0 ? 1.9 : 0.6)
      // Rolled up tight; hanging from the kite, dangling and kicking a little.
      hipX = hipX * (1 - rollW) + rollW * -1.5
      knee = knee * (1 - rollW) + rollW * 2.2
      hipX = hipX * (1 - wk) + wk * (0.15 + Math.sin(t * 5 + i * 2.2) * 0.35)
      knee = knee * (1 - wk) + wk * (0.5 + Math.sin(t * 5 + i * 2.2 + 1) * 0.3)
      // A stumble kicks one leg out; a bonk sits him back.
      hipX += -0.6 * stumble * (i === 0 ? 1 : -0.3) + 0.5 * bonk
      // One foot plants on the battlement, the other knee drives through. Split the legs
      // in the drum turn and pull the leading knee up into the palm strike.
      const extend = s === side ? plant : 0
      hipX = lerp(hipX, 0, extend) + s * (0.68 * star + 0.85 * strike)
      knee = lerp(knee, 0.05, Math.max(extend, star))
      const splay = s * (extend * 1.35 + 0.72 * star) + 0.06 * s + 0.12 * s * wk + (p.hop ? -p.hop * 0.15 * bell(p.hopK) : 0) * this.wRun
      this.legPath(i, hipX, knee, splay)
    }

    // ---- Arms ------------------------------------------------------------------------------------------------------
    // The film actor has set the shoulders (hanging, a wave, a cheer); the run and the kite blend over that.
    const aR = r.armR.rotation
    const aL = r.armL.rotation
    // Free arm: pumping when running, flung up in the air, gripping the kite string overhead.
    const pump = Math.sin(ph + Math.PI)
    let frX = aR.x * (1 - wr) + wr * (pump * 0.95)
    let frZ = aR.z * (1 - wr) + wr * 0.22
    frX = frX * (1 - wa) + wa * -0.4
    frZ = frZ * (1 - wa) + wa * 1.9
    frX = frX * (1 - wk) + wk * KITE_ARM.x
    frZ = frZ * (1 - wk) + wk * KITE_ARM.z
    frX = frX * (1 - rollW) + rollW * -1.2
    frZ = frZ * (1 - rollW) + rollW * 0.35
    frZ += stumble * 1.4 * Math.sin(t * 18) * 0.5 + bonk * 0.9
    // Gather high beside his ear, then lead the turn with the free hand.
    frX = lerp(frX, -1.55, cut)
    frZ = lerp(frZ, 1.55, Math.max(star, plant))
    frZ = lerp(frZ, 2.62 - swing * 2.27, strike)
    aR.set(frX, 0, frZ)
    b.hands[1].scale.setScalar(1 + 0.55 * strike)
    // The lantern arm: held out in front when he holds it (so she sees it), steadier when running.
    const hold = this.wHold
    let lnX = aL.x + hold * -0.5 * (1 - Math.min(1, Math.abs(aL.z) / 1.4))
    let lnZ = aL.z - hold * 0.3
    // (Running, the camera is behind him: the lantern goes out to his side, where she can see it burn.)
    lnX = lnX * (1 - wr) + wr * (-0.3 + Math.sin(ph) * 0.12)
    lnZ = lnZ * (1 - wr) + wr * (-0.95 + Math.cos(ph * 2) * 0.05)
    lnX = lnX * (1 - wa) + wa * -0.6
    lnZ = lnZ * (1 - wa) + wa * -1.3
    lnX = lnX * (1 - wk) + wk * -0.5
    lnZ = lnZ * (1 - wk) + wk * -1.05
    lnX = lnX * (1 - rollW) + rollW * -1.2
    lnZ = lnZ * (1 - rollW) + rollW * -0.35
    lnZ -= stumble * 1.2 + bonk * 0.7
    lnZ = lerp(lnZ, -1.64, Math.max(star, strike))
    aL.set(lnX + cut * 0.95, 0, lnZ)
    const elbowR = (0.35 + 1.0 * wr * (0.6 + 0.4 * Math.max(0, -pump))) * (1 - wk) + wk * KITE_ARM.elbow + 0.9 * rollW
    const elbowL = (0.5 * hold + 0.25) * (1 - wk) + wk * 0.4 + 0.5 * wr + 0.9 * rollW
    this.armPath(1, lerp(elbowR, 0.12, Math.max(cut, star)))
    this.armPath(0, elbowL)

    // ---- Head ------------------------------------------------------------------------------------------------------
    const h = r.head.rotation
    // Running, he keeps his face up and ahead (against the lean); in a roll, chin tucked; a bonk knocks it back.
    h.x += -0.24 * wr - 0.1 * wa + 0.6 * rollW - 0.5 * bonk + 0.2 * wk
    h.y += p.lookBack * 1.25 * this.wRun - 0.6 * gather + 0.52 * cut
    h.z += Math.sin(t * 9) * 0.12 * bonk * (1 - hitK)
    b.spin.rotation.y += p.lookBack * 0.35 * this.wRun
    // Sad (the film actor droops him): big wet eyes rather than narrowed ones, and the brows' inner ends up.
    const sad = clamp(r.body.rotation.x / 0.12, 0, 1)
    if (sad > 0.01) setLids(r.eyes, Math.min(1, aperture(r.eyes) / Math.max(0.5, 1 - 0.5 * sad)))
    // A bonk squeezes his eyes shut for a moment.
    if (bonk > 0.2) setLids(r.eyes, Math.min(aperture(r.eyes), 0.15 + (1 - bonk) * 0.6))
    // Laughing (eyes squeezed and the mouth wide): two happy arcs instead of his eyes.
    const laughing = r.mouth.scale.x > 1.08 && aperture(r.eyes) < 0.6
    r.eyes.visible = !laughing
    b.head.happy.visible = laughing
    // The brows go with the eyes: up in surprise, down in a squeeze, tilted up in the middle when sad.
    const ey = laughing ? 1 : aperture(r.eyes)
    b.head.brows.position.y = clamp((ey - 1) * 0.05, -0.012, 0.016) + (wk > 0.5 ? 0.006 : 0) + sad * 0.008
    b.head.browPair[0].rotation.z = 0.38 * sad - 0.25 * bonk
    b.head.browPair[1].rotation.z = -0.38 * sad + 0.25 * bonk

    // The crest lags the head's ups and downs; the ears flick now and then and bounce on landings.
    const headY = r.head.getWorldPosition(tmpB).y
    const vy = dt > 0 && this.lastHeadY !== null ? (headY - this.lastHeadY) / dt : 0
    this.lastHeadY = headY
    this.headVel += (clamp(vy, -8, 8) - this.headVel) * damp(dt, 20)
    const crestGoal = clamp(this.headVel * 0.1, -0.5, 0.5) - speed * 0.02 * this.wRun
    b.head.crest.rotation.x = this.crest.step(crestGoal, dt)
    b.head.crest.rotation.z = this.crestSide.step(Math.sin(t * 1.7) * 0.03 - (p.hop ? p.hop * 0.25 * bell(p.hopK) : 0), dt)
    this.nextFlick -= dt
    if (this.nextFlick <= 0) {
      this.nextFlick = 2.5 + Math.random() * 4
      if (Math.random() < 0.5) this.earL.v += 6
      else this.earR.v -= 6
    }
    const earGoal = clamp(-this.headVel * 0.05, -0.3, 0.3)
    b.head.ears[0].rotation.x = this.earL.step(earGoal, dt)
    b.head.ears[1].rotation.x = this.earR.step(earGoal, dt)

    // ---- Tail ------------------------------------------------------------------------------------------------------
    this.tailPath(t, speed * (running ? 1 : 0.3), wk, rollW)

    // ---- Lantern ---------------------------------------------------------------------------------------------------
    // The stick angles out of his fist forward, out and up (in his body's frame, whatever the arm does): further
    // forward and up when he runs, out to the side on the kite.
    const want = tmpC.set(-0.5, 0.55, 0.66)
    want.lerp(tmpD.set(-0.7, 0.68, 0.2), this.wRun).lerp(tmpD.set(-0.85, 0.45, 0.25), wk).normalize()
    want.applyQuaternion(r.body.getWorldQuaternion(qA)).applyQuaternion(b.hands[0].getWorldQuaternion(qB).invert())
    this.lantern.quaternion.setFromUnitVectors(tmpE.set(0, 1, 0), want)
    this.swingLantern(dt, speed * (running ? 1 : 0), p.flame)
  }

  private legPts = [v3(), v3(), v3(), v3()]
  private legRad = [0, 0, 0, 0]
  /** One leg from the hip: thigh swung forward by `hipX` (negative), shin folding back by `knee`. */
  private legPath(i: number, hipX: number, knee: number, splay: number) {
    const [p0, p1, p2, p3] = this.legPts
    const s = i === 0 ? -1 : 1
    p0.set(0, LEG.thigh * 0.35, 0)
    const thigh = tmpC.set(Math.sin(splay) * LEG.thigh, -Math.cos(hipX) * LEG.thigh, -Math.sin(hipX) * LEG.thigh)
    p1.set(0, 0, 0)
    p2.copy(thigh)
    const a = hipX + knee
    p3.set(thigh.x * 1.6 + 0.004 * s, thigh.y - Math.cos(a) * LEG.shin, thigh.z - Math.sin(a) * LEG.shin)
    // A softer knee: the curve passes near the joint, not through a corner.
    const pts = [p0, p1, p2, p3]
    const rad = this.legRad
    rad[0] = LEG.r0 * 0.9
    rad[1] = LEG.r0
    rad[2] = (LEG.r0 + LEG.r1) / 2
    rad[3] = LEG.r1
    const tube = this.b.legs[i]
    const path = curvePts(pts, tube.rings, this.legCurve[i])
    tube.set(path, radii(rad, tube.rings, this.legRadOut[i]), tmpUp.set(0, 0, 1))
    // The foot: flat on the ground when standing; following the shin when it swings.
    const foot = this.b.feet[i]
    foot.position.copy(p3)
    foot.position.y -= LEG.r1 * 0.75
    foot.rotation.set(-clamp(a, -1.4, 1.2) * 0.85, 0, -splay * 0.5)
  }
  private legCurve = [[] as Vector3[], [] as Vector3[]]
  private legRadOut = [[] as number[], [] as number[]]

  private armPts = [v3(), v3(), v3(), v3()]
  /** One arm down from the shoulder pivot, bending forward at the elbow; the hand at the end, turned with the forearm. */
  private armPath(i: number, elbow: number) {
    const [p0, p1, p2, p3] = this.armPts
    const s = i === 0 ? -1 : 1
    p0.set(-0.02 * s, 0.025, 0)
    p1.set(0, -ARM.upper * 0.25, 0)
    p2.set(0, -ARM.upper, 0)
    p3.set(0, -ARM.upper - Math.cos(elbow) * ARM.fore, Math.sin(elbow) * ARM.fore)
    const tube = this.b.arms[i]
    const path = curvePts([p0, p1, p2, p3], tube.rings, this.armCurve[i])
    tube.set(path, radii([ARM.r0 * 1.05, ARM.r0, (ARM.r0 + ARM.r1) / 2, ARM.r1], tube.rings, this.armRadOut[i]), tmpUp.set(0, 0, 1))
    const hand = this.b.hands[i]
    hand.position.copy(p3)
    hand.rotation.set(-elbow, 0, 0)
  }
  private armCurve = [[] as Vector3[], [] as Vector3[]]
  private armRadOut = [[] as number[], [] as number[]]

  private tailCtl = Array.from({ length: 7 }, v3)
  private tailOut: Vector3[] = []
  private tailRad: number[] = []
  /** The tail: down and back from the rump, then up in a big S to a curl with a cream tip, waving. Running, it streams
   *  out behind and bounces; on the kite it flies like a ribbon. */
  private tailPath(t: number, speed: number, wk: number, rollW: number) {
    const c = this.tailCtl
    const stream = clamp(speed / 9, 0, 1) * (1 - wk)
    const wave = (k: number, sp: number) => Math.sin(t * sp - k * 1.6)
    for (let k = 0; k < c.length; k++) {
      const f = k / (c.length - 1)
      // At rest: an S rising behind him to a curl over the top.
      const restY = [0, -0.06, -0.02, 0.14, 0.34, 0.44, 0.38][k]
      const restZ = [0, -0.14, -0.28, -0.36, -0.36, -0.28, -0.22][k]
      // Streaming behind: long and low, rising to the tip.
      const runY = [0, -0.02, 0.02, 0.08, 0.16, 0.26, 0.32][k]
      const runZ = [0, -0.16, -0.32, -0.48, -0.62, -0.72, -0.76][k]
      const y = restY * (1 - stream) + runY * stream
      const z = restZ * (1 - stream) + runZ * stream
      const sway = wave(k, 2.2 + stream * 5) * f * (0.06 + 0.06 * stream) + wave(k, 1.1) * f * 0.03
      c[k].set(sway + Math.sin(t * 3.3 - k) * f * 0.08 * wk, y + Math.sin(t * 7 - k * 1.3) * f * 0.03 * stream, z)
      // Tucked round him in a roll.
      if (rollW > 0) c[k].lerp(tmpD.set(Math.sin(f * 3) * 0.2, -0.05 + f * 0.2, -0.15 + f * 0.25), rollW)
    }
    const tube = this.b.tail
    const n = tube.rings
    const path = curvePts(c, n, this.tailOut)
    while (this.tailRad.length < n) this.tailRad.push(0)
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1)
      // Thick at the root, slimmer along, then a fluffy tip.
      const puff = f > 0.82 ? Math.sin(((f - 0.82) / 0.18) * Math.PI * 0.85) * 0.016 : 0
      this.tailRad[i] = 0.034 - 0.012 * Math.min(1, f * 1.4) + puff + (f > 0.97 ? -0.01 : 0)
    }
    tube.set(path, this.tailRad, tmpUp.set(0, 0, -1))
  }

  /** The lantern hangs from the stick's tip and swings like a real one: it lags when he moves, streams back when he
   *  runs, and settles. The stick angles forward out of his fist. */
  private swingLantern(dt: number, speed: number, flame: number) {
    const L = this.b.lantern
    L.root.position.set(0, -0.07, 0)
    const tip = L.swing.getWorldPosition(tmpA)
    const len = 0.15
    if (!this.bobInit) {
      this.bob.copy(tip).y -= len
      this.bobInit = true
    }
    // Gravity, air drag (and the wind of running, along his back), then held on its cord.
    const back = tmpB.set(0, 0, -1).applyQuaternion(this.root.getWorldQuaternion(qA))
    const h = Math.min(dt, 1 / 30)
    this.bobV.y -= 9.8 * h
    this.bobV.addScaledVector(back, speed * 0.7 * h)
    this.bobV.multiplyScalar(Math.exp(-h * 3.2))
    this.bob.addScaledVector(this.bobV, h)
    const d = tmpC.subVectors(this.bob, tip)
    const dl = d.length() || 1
    d.multiplyScalar(len / dl)
    const fixed = tmpD.copy(tip).add(d)
    this.bobV.addScaledVector(tmpE.subVectors(fixed, this.bob), 1 / Math.max(h, 1e-3)).multiplyScalar(0.98)
    this.bob.copy(fixed)
    if (this.bob.distanceTo(tip) > 1) this.bob.copy(tip).y -= len
    // Point the cord (its -y) at the lantern, in the swing group's parent's frame.
    const parentQ = L.swing.parent!.getWorldQuaternion(qA)
    const down = d.normalize().applyQuaternion(qB.copy(parentQ).invert())
    L.swing.quaternion.setFromUnitVectors(tmpE.set(0, -1, 0), down)
    // The glow, with a gentle flicker.
    this.flameK += (flame - this.flameK) * damp(dt, 6)
    const flick = 0.9 + 0.06 * Math.sin(this.t * 13.7) + 0.04 * Math.sin(this.t * 23.1 + 1.3)
    L.glow(this.flameK, flick)
  }
}

const tmpA = v3()
const tmpB = v3()
const tmpC = v3()
const tmpD = v3()
const tmpE = v3()
const tmpUp = v3()
const qA = new Quaternion()
const qB = new Quaternion()

/** `n` points along a smooth curve through `ctrl` (Catmull-Rom). */
function curvePts(ctrl: Vector3[], n: number, out: Vector3[]) {
  while (out.length < n) out.push(v3())
  const m = ctrl.length - 1
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * m
    const k = Math.min(m - 1, Math.floor(u))
    const t = u - k
    const p0 = ctrl[Math.max(0, k - 1)]
    const p1 = ctrl[k]
    const p2 = ctrl[k + 1]
    const p3 = ctrl[Math.min(m, k + 2)]
    const t2 = t * t
    const t3 = t2 * t
    out[i].set(
      0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
      0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      0.5 * (2 * p1.z + (-p0.z + p2.z) * t + (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 + (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3),
    )
  }
  return out
}
/** Radii at the control points spread over `n` rings. */
function radii(ctl: number[], n: number, out: number[]) {
  while (out.length < n) out.push(0)
  const m = ctl.length - 1
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * m
    const k = Math.min(m - 1, Math.floor(u))
    out[i] = ctl[k] + (ctl[k + 1] - ctl[k]) * (u - k)
  }
  return out
}

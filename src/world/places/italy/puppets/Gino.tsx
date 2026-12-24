// Gino the gondolier pigeon, Venice's water taxi driver: a layered SVG puppet. He stands turned three quarters to the
// right (the way his boat goes), chest out and tail behind, like a real pigeon: a blue-lavender head, a green and purple
// shimmer on his neck, two dark bars on the folded wing, a pale bump over the beak, orange feet. Over it a gondolier's
// clothes: striped shirt, red neckerchief, straw boater with ribbon tails. Flat, no outlines: every material has a base,
// a shade (right and below) and a small light, and the near wing drops its own shade on the shirt.
//
// How he moves:
// - `oar`: both wings hold the oar. The oar swings on the side of the boat and the wings are aimed at their grips every
//   frame (`aim`), so they never slide off it; his body pushes behind the stroke and his head bobs the way pigeons' do
//   (it shoots forward, then stays put while the body catches up). `rowSpeed` / `rowRef` drives the pace.
// - `accordion`: the wings hold the two ends and the bellows really open and close.
// - `ducking` crouches under bridges, `dizzy` gives spiral eyes, `singing` opens his beak and puffs up his throat,
//   `hatOff` sends the hat flying (it drops back on when it turns off).
// - The hat, its ribbons, the neckerchief, the tail and the tuft are on springs and arrive late.
import { forwardRef, useId, useRef, useState, type CSSProperties } from 'react'
import { bell, clamp, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { BLUSH, EYE, INK, line, TONGUE } from './ink'

export const GINO_ACTIONS: Record<string, number> = { cheer: 1.3, hop: 0.9, bonk: 1, giggle: 1, nod: 0.8, wave: 1.5 }

type Part =
  | 'root' | 'shadow' | 'footL' | 'footR' | 'torso' | 'torsoFront' | 'tail' | 'body' | 'neck' | 'scarf' | 'scarfTails' | 'head' | 'tuft' | 'hat' | 'ribbons' | 'brim'
  | 'near' | 'nearShade' | 'near1' | 'near2' | 'near3' | 'far' | 'far1' | 'far2' | 'far3' | 'farGrip' | 'nearGrip' | 'oar' | 'accordion' | 'boardL' | 'boardR' | 'bellows' | 'folds' | 'pleats'
  | 'eyesOpen' | 'eyesDizzy' | 'eyesHappy' | 'spiralL' | 'spiralR' | 'pupilL' | 'pupilR' | 'lidL' | 'lidR' | 'lashL' | 'lashR' | 'brows' | 'beakTop' | 'beakLow' | 'mouth' | 'tongue'

const HEAD_C = '#9BA3D6'
const HEAD_SHADE = '#838BC4'
const HEAD_LIGHT = '#B4BAE4'
const HEAD_DEEP = '#5E64A6'
const BODY_C = '#CBC9E8'
const BODY_SHADE = '#ABA8D3'
const WING_C = '#B7B5DE'
const WING_LIGHT = '#CFCDEC'
const WING_SHADE = '#9D9BCF'
const FEATHER = '#8F8DC4'
const FEATHER_SHADE = '#7D7BB6'
const FEATHER_TIP = '#6A68A6'
const FEATHER_DEEP = '#59578F'
const GREEN = '#6FC3A4'
const GREEN_LIGHT = '#9ADFC0'
const GREEN_SHADE = '#4FA58B'
const PURPLE = '#A779CF'
const PURPLE_SHADE = '#8C60B8'
const NAVY = '#3A4E86'
const NAVY_SHADE = '#2F3F72'
const STRIPE = '#FFF7EA'
const STRIPE_SHADE = '#E6D5DF'
const BEAK_C = '#F9B45F'
const BEAK_LIGHT = '#FFCF8C'
const BEAK_SHADE = '#EC9548'
const BEAK_DEEP = '#D67637'
const CERE = '#FFF7F0'
const CERE_SHADE = '#EBD6E0'
const STRAW = '#FBD07A'
const STRAW_LIGHT = '#FFE5A6'
const STRAW_SHADE = '#E8AC58'
const RIBBON = '#E8574F'
const RIBBON_LIGHT = '#F4796C'
const RIBBON_SHADE = '#C9413F'
const FEET_C = '#F58E57'
const FEET_SHADE = '#DD7342'
const WOOD = '#C98D55'
const WOOD_LIGHT = '#DDA872'
const WOOD_SHADE = '#A66E3E'

// Shapes (viewBox 400 x 480, feet on y 468).
const BODY = 'M152 222 C118 244 92 284 82 336 C72 388 84 432 130 446 C170 456 214 456 248 444 C300 424 334 376 336 322 C338 278 314 240 272 222 C238 208 188 208 152 222Z'
const NECK = 'M146 150 C146 192 140 218 128 256 C160 286 262 286 296 254 C284 218 280 192 280 150Z'
// The head, neck, hat and face are drawn around the head's middle (HX, HY).
const HX = 212
const HY = 138
const HEAD = 'M4 -82 C56 -82 90 -46 91 2 C92 48 58 78 6 78 C-48 78 -87 48 -87 0 C-87 -48 -48 -82 4 -82Z'
const FOOT = 'M-9 -26 L7 -26 L8 -9 C20 -9 36 -5 40 2 C41 8 32 10 22 7 C26 13 20 18 13 14 L4 8 C0 14 -9 15 -12 9 L-10 5 C-18 8 -27 6 -26 0 C-24 -5 -15 -8 -9 -10Z'
// A wing from the shoulder (0,0) down to the palm at (0, REACH); three long feathers fan out from there.
const REACH = 122
const WING = 'M-34 -4 C-32 -32 26 -36 36 -6 C45 28 38 74 24 106 C16 124 -14 126 -23 106 C-38 74 -44 30 -34 -4Z'
const PLUME = 'M-13 -14 C-17 14 -13 40 -2 52 C2 55 6 52 9 47 C16 34 17 10 13 -14Z'
/** Rows of rounded feathers: the pale shoulder, and the two dark bars every rock dove wears. */
const SHOULDER = 'M-60 -50 H60 V34 Q46 52 34 39 Q23 53 12 40 Q1 54 -11 41 Q-23 53 -34 40 Q-46 52 -60 36Z'
const BARS = 'M-58 56 Q-46 70 -34 58 Q-23 70 -11 58 Q1 70 12 58 Q23 70 34 57 Q46 69 58 54 V66 Q46 81 34 69 Q23 82 12 70 Q1 82 -11 70 Q-23 82 -34 70 Q-46 82 -58 68Z M-48 85 Q-37 96 -27 86 Q-18 96 -8 87 Q2 97 12 87 Q21 96 30 85 Q39 95 48 82 V94 Q39 106 30 96 Q21 107 12 98 Q2 108 -8 98 Q-18 107 -27 97 Q-37 107 -48 97Z'
/** The far wing come round his chest, foreshortened: shoulder, one bar and the palm. */
const FAR_ARM = 'M-27 -48 C-28 -78 26 -80 28 -48 C31 -24 25 4 14 12 C4 18 -10 18 -18 10 C-27 0 -29 -24 -27 -48Z'
const NEAR_ARM = 'M-24 -40 C-14 -50 14 -50 24 -40 C28 -20 24 4 14 12 C4 18 -10 18 -18 10 C-26 0 -28 -22 -24 -40Z'
const PALM_BAR = 'M-36 -20 Q-26 -10 -17 -20 Q-8 -10 1 -20 Q10 -10 19 -20 Q28 -11 38 -22 V-10 Q28 1 19 -8 Q10 2 1 -8 Q-8 2 -17 -8 Q-26 2 -36 -8Z'
/** The side of him away from the light, and the soft shade under the neckerchief. */
const BODY_DARK = 'M276 214 C318 262 330 352 262 402 C240 420 206 436 150 460 H360 V214Z M110 236 C140 332 276 334 312 240Z M144 222 C114 254 100 294 93 338 C88 378 94 412 124 446 L60 450 V222Z'

// The oar turns on the side of the boat: the pivot, its resting slant (degrees from straight up) and how far along it
// the two wings hold it.
const PIVOT = { x: 176, y: 486 }
const SLANT = 36
const GRIP_FAR = 262
const GRIP_NEAR = 172
const NEAR = { x: 142, y: 282 }
const FAR = { x: 292, y: 276 }
const RAD = Math.PI / 180

/** Turn and stretch a wing so its palm lands exactly on a point. */
const aim = (from: { x: number; y: number }, x: number, y: number) => ({ rot: Math.atan2(from.x - x, y - from.y) / RAD, len: Math.hypot(x - from.x, y - from.y) / REACH })

export interface GinoProps {
  height?: string
  style?: CSSProperties
  flip?: boolean
  onTap?: () => void
  /** Holding the long gondola oar in both wings (his pose in the boat). */
  oar?: boolean
  /** His hat has popped off (after a bridge bonk). */
  hatOff?: boolean
  /** Spiral eyes, after driving in circles. */
  dizzy?: boolean
  /** Beak open (singing). */
  singing?: boolean
  /** 0 (still) to 1 (top speed): how hard he rows. */
  rowSpeed?: number
  /** Same, read every frame from a shared value (so a moving boat doesn't re-render him). */
  rowRef?: { current: number }
  /** Crouching low (under a bridge). */
  ducking?: boolean
  /** Playing the accordion instead of holding the oar. */
  accordion?: boolean
}

/** Gino the gondolier pigeon. Voice: gino. */
export const Gino = forwardRef<PuppetHandle, GinoProps>(function Gino({ height, style, flip, onTap, oar = false, hatOff = false, dizzy = false, singing = false, rowSpeed = 0, rowRef, ducking = false, accordion = false }, ref) {
  const props = useRef({ oar, hatOff, dizzy, singing, rowSpeed, rowRef, ducking, accordion })
  props.current = { oar, hatOff, dizzy, singing, rowSpeed, rowRef, ducking, accordion }
  const [m] = useState(() => ({
    row: 0, phase: 0, duck: 0, dizzy: 0, sing: 0, cock: 0, cockTo: 0, nextCock: 2, prevLift: 0, prevLean: 0,
    headX: spring(210, 17), headTilt: spring(150, 15), hatTilt: spring(120, 9), hatLift: spring(150, 10), ribbon: spring(60, 5), scarf: spring(80, 6), tail: spring(110, 8), tuft: spring(140, 7),
    hatAway: hatOff ? 1 : 0, wasOff: hatOff, hatBack: 1,
  }))
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'gino',
    actions: GINO_ACTIONS,
    eyes: [236, 136],
    reach: [252, 184],
    frame: (f, p) => {
      const { t, dt, p: q, action: a } = f
      const P = props.current
      const holding = P.oar && !P.accordion
      const ease = (rate: number) => Math.min(1, dt * rate)
      const breathe = Math.sin(t * 2.3)
      let sx = 1 + breathe * 0.008
      let sy = 1 - breathe * 0.008
      let lift = 0
      let lean = 0
      let tilt = f.look.x * 4
      let headX = f.look.x * 3
      let headY = breathe * 1.6 + f.look.y * 2
      let puff = 1 + breathe * 0.012
      let tail = Math.sin(t * 1.3) * 3
      let happy = false
      let open = 0
      let brow = 0
      let blink = f.blink
      let stepL = 0
      let stepR = 0
      // The wings when they're free: degrees from hanging down (out and up is + for the near one, - for the far one).
      let nearRot = 17 + breathe * 1.5
      let farRot = 3 - breathe
      let nearLen = 0.84
      let farLen = 0.6
      let nearFan = 0.05
      let farFan = 0.05
      let nearFree = holding || P.accordion ? 0 : 1
      let farFree = nearFree

      // Every few seconds he cocks his head, quick and birdlike, and holds it there a while.
      if (t > m.nextCock) {
        m.cockTo = m.cockTo ? 0 : Math.random() < 0.5 ? -9 : 8
        m.nextCock = t + (m.cockTo ? 0.9 : 2.4) + Math.random() * 1.6
      }
      m.cock += (m.cockTo - m.cock) * ease(16)
      if (!a && !P.singing) tilt += m.cock

      // Rowing. The push is quicker than the way back, and the blade lifts out of the water for the way back.
      m.row += ((holding ? (P.rowRef?.current ?? P.rowSpeed) : 0) - m.row) * ease(4)
      m.phase += dt * (1.7 + m.row * 5.6)
      const beat = m.phase + 0.45 * Math.sin(m.phase)
      const power = holding ? 0.34 + m.row * 0.66 : 0
      const push = Math.sin(beat) * power // -1 pulled back .. 1 pushed forward
      const back = Math.max(0, -Math.cos(beat)) * power // on the way back
      if (holding) {
        lean += Math.sin(beat + 0.35) * power * 8 + m.row * 3
        sy -= Math.max(0, Math.cos(beat)) * power * 0.035
        // The pigeon bob: his head shoots forward as the push begins, then waits for his chest to catch up.
        headX += Math.cos(beat - 0.5) * power * 13
        tilt -= lean * 0.7
        tail += Math.cos(beat) * power * 9
        stepL = Math.max(0, push) * 16
        // Going fast is fun: his beak drops open in a grin.
        open = smooth(span(m.row, 0.45, 0.85)) * 0.45
      }
      const oarRot = SLANT + push * 9.5
      const oarUp = back * 16

      // Singing: his throat swells, his head sways to the tune and lifts on the long notes.
      m.sing += ((P.singing ? 1 : 0) - m.sing) * ease(8)
      if (m.sing > 0.01) {
        const note = Math.sin(t * 3.4)
        open = Math.max(open, m.sing * (0.6 + Math.sin(t * 6.8) * 0.3))
        tilt += m.sing * (note * 6 - 5)
        headY -= m.sing * (3 + Math.abs(note) * 4)
        puff += m.sing * (0.07 + Math.sin(t * 6.8) * 0.035)
        brow = m.sing * 5
        if (!holding) lean += note * 3 * m.sing
      }
      // Talking: the throat puffs with his voice, the head bobs forward on the syllables.
      puff += f.mouth * 0.09
      headX += f.mouth * 5
      headY -= f.mouth * 4
      brow += f.mouth * 5
      tilt += Math.sin(t * 7) * f.mouth * 3
      if (!holding && !P.accordion) nearRot += f.mouth * 20

      // Ducking: right down, head pulled in.
      m.duck += ((P.ducking ? 1 : 0) - m.duck) * ease(14)
      sy -= m.duck * 0.24
      sx += m.duck * 0.1
      headY += m.duck * 30
      headX += m.duck * 8
      // Dizzy: the head rolls round in a circle and the body sways after it.
      m.dizzy += ((P.dizzy ? 1 : 0) - m.dizzy) * ease(6)
      tilt += Math.sin(t * 5) * 9 * m.dizzy
      headX += Math.cos(t * 5) * 10 * m.dizzy
      headY += Math.sin(t * 5) * 4 * m.dizzy
      lean += Math.sin(t * 5 - 0.9) * 4 * m.dizzy

      if (a === 'cheer' || a === 'hop') {
        const cheer = a === 'cheer'
        // Down (wings back), up like a spring, a soft landing that wobbles out.
        const crouch = bell(span(q, 0, 0.26))
        const rise = span(q, 0.2, 0.64)
        const air = 4 * rise * (1 - rise)
        const land = q > 0.64 ? bell(span(q, 0.64, 0.8)) - 0.35 * bell(span(q, 0.8, 0.94)) : 0
        const stretch = bell(span(q, 0.18, 0.42))
        sx += crouch * 0.1 - stretch * 0.07 + land * 0.1
        sy += -crouch * 0.15 + stretch * 0.1 - land * 0.13
        lift += air * (cheer ? 46 : 58)
        headY += crouch * 8 - stretch * 6 + land * 10
        brow = 6 * bell(q)
        tail += crouch * -14 + air * 22
        stepL += air * 26
        stepR += air * 18
        const flap = Math.sin(q * Math.PI * (cheer ? 13 : 11))
        const up = smooth(span(q, 0.14, 0.3)) * (1 - smooth(span(q, cheer ? 0.82 : 0.6, cheer ? 1 : 0.8)))
        nearRot += -crouch * 12
        farRot += crouch * 12
        nearRot = lerp(nearRot, (cheer ? 126 : 92) + flap * 18, up)
        farRot = lerp(farRot, (cheer ? -132 : -94) - flap * 18, up)
        nearLen = lerp(nearLen, 0.95, up)
        farLen = lerp(farLen, 0.98, up)
        nearFan = farFan = up * (0.8 + flap * 0.2)
        // In the boat he lets go with one wing and keeps the oar in the other.
        if (cheer) nearFree = Math.max(nearFree, up)
        if (cheer) {
          happy = q > 0.14 && q < 0.92
          open = Math.max(open, 0.75 * smooth(span(q, 0.12, 0.24)) * (1 - smooth(span(q, 0.84, 1))))
        }
      } else if (a === 'bonk') {
        // Bonk! His head goes down into his chest, bounces out and he shakes it off.
        const hit = bell(span(q, 0, 0.26))
        const out = q > 0.2 ? wobble(span(q, 0.2, 0.8), 2) : 0
        sy += -hit * 0.2 + out * 0.03
        sx += hit * 0.12
        headY += hit * 34 - out * 6
        tilt += Math.sin(span(q, 0.35, 1) * Math.PI * 6) * 11 * (1 - q)
        blink = Math.min(blink, 1 - smooth(span(hit, 0, 0.5)))
        nearFan = farFan = hit
        nearRot += hit * 34
        farRot -= hit * 34
      } else if (a === 'giggle') {
        // A wing over his tummy, shoulders shaking, head thrown back a little.
        const env = smooth(span(q, 0, 0.14)) * (1 - smooth(span(q, 0.84, 1)))
        const ha = Math.sin(q * Math.PI * 12)
        happy = env > 0.4
        open = Math.max(open, env * (0.55 + ha * 0.3))
        sy += ha * 0.022 * env
        sx -= ha * 0.014 * env
        headY += ha * 3.5 * env
        tilt += (-8 + ha * 2) * env
        tail += ha * 9 * env
        nearRot = lerp(nearRot, -52 + ha * 4, env)
      } else if (a === 'nod') {
        const n = bell(span((q * 2) % 1, 0, 0.8)) * (q < 0.92 ? 1 : 0)
        headY += n * 11
        headX += n * 9
        tilt += n * 7
      } else if (a === 'wave') {
        const up = smooth(span(q, 0, 0.18)) * (1 - smooth(span(q, 0.82, 1)))
        const swing = Math.sin(span(q, 0.12, 0.9) * Math.PI * 6)
        nearRot = lerp(nearRot, 132 + swing * 20, up)
        nearLen = lerp(nearLen, 0.98, up)
        nearFan = up * (0.85 - swing * 0.15)
        nearFree = Math.max(nearFree, up)
        lean += 3 * up
        tilt += (7 + swing * 2) * up
        brow = 6 * up
        happy = up > 0.6
        open = Math.max(open, up * 0.5)
      }

      // The accordion: the two ends swing apart and together, the lower edge opening wider than the top.
      const squeeze = P.accordion ? 0.5 + 0.5 * Math.sin(t * 3.4) : 0
      if (P.accordion) {
        lean += (squeeze - 0.5) * 3
        headY += (squeeze - 0.5) * 5
      }

      // Springs: everything soft arrives late.
      const dtc = Math.max(dt, 1 / 120)
      const vLift = clamp((lift - m.prevLift) / dtc, -600, 600)
      const vLean = clamp((lean - m.prevLean) / dtc, -200, 200)
      m.prevLift = lift
      m.prevLean = lean
      const hx = m.headX.step(headX, dt)
      const ht = m.headTilt.step(tilt, dt)
      const tl = m.tail.step(tail - vLift * 0.03, dt)
      const rb = m.ribbon.step(vLift * 0.05 - vLean * 0.1 + m.row * 26 - ht * 0.8 + Math.sin(t * 2.1) * 4, dt)
      const sc = m.scarf.step(vLift * 0.04 - vLean * 0.12 + m.row * 14 - lean + Math.sin(t * 1.9) * 2, dt)
      const tf = m.tuft.step(-ht * 0.6 + vLift * 0.03, dt)

      setT(p.root, `translate(0 ${-lift}) translate(200 468) scale(${sx} ${sy}) translate(-200 -468)`)
      setT(p.shadow, `translate(200 470) scale(${1 - Math.min(0.5, lift / 130)}) translate(-200 -470)`)
      setT(p.footL, `translate(158 460) rotate(${stepL})`)
      setT(p.footR, `translate(232 460) rotate(${stepR})`)
      const torso = `rotate(${lean} 200 446)`
      setT(p.torso, torso)
      setT(p.torsoFront, torso)
      setT(p.tail, `translate(108 392) rotate(${tl})`)
      setT(p.body, `translate(200 446) scale(${1 + (puff - 1) * 0.35} 1) translate(-200 -446)`)
      // The neck goes half the way with the head, so the two never come apart, and swells when he coos.
      setT(p.neck, `translate(${hx * 0.45} ${headY * 0.4}) rotate(${ht * 0.3} 210 250) translate(210 226) scale(${puff} ${1 + (puff - 1) * 0.4}) translate(-210 -226)`)
      setT(p.scarf, `translate(${hx * 0.2} ${headY * 0.15}) translate(210 250) scale(${1 + (puff - 1) * 0.6} 1)`)
      setT(p.scarfTails, `translate(42 20) rotate(${clamp(sc, -40, 50)})`)
      const headT = `translate(${hx} ${headY}) rotate(${ht} 206 222) translate(${HX} ${HY}) scale(1.07)`
      setT(p.head, headT)
      setT(p.tuft, `translate(-66 38) rotate(${tf})`)

      // The hat rides on the head, lifts off a little on the way down, flies away and drops back on.
      const hTilt = m.hatTilt.step(ht, dt)
      const hLift = m.hatLift.step(clamp(vLift * 0.035, -16, 5) - m.duck * 4, dt)
      if (P.hatOff && !m.wasOff) m.hatAway = 0
      if (!P.hatOff && m.wasOff) m.hatBack = 0
      m.wasOff = P.hatOff
      let hatAnim = ''
      let hatShown = true
      if (P.hatOff) {
        m.hatAway = Math.min(1, m.hatAway + dt / 0.7)
        const k = m.hatAway
        hatAnim = `translate(${-120 * k} ${-170 * Math.sin(Math.PI * Math.min(1, k * 1.2)) + 260 * k * k}) rotate(${-300 * k} 0 -70)`
        hatShown = k < 1
      } else if (m.hatBack < 1) {
        m.hatBack = Math.min(1, m.hatBack + dt / 0.45)
        const k = m.hatBack
        hatAnim = `translate(0 ${-140 * (1 - k) * (1 - k) + wobble(k, 2) * -10})`
      }
      setT(p.hat, `${headT} translate(0 ${Math.min(0, hLift)}) rotate(${clamp(hTilt - ht, -12, 12)} 0 -50) ${hatAnim} translate(-6 -62) rotate(-7)`)
      setT(p.ribbons, `translate(-52 -14) rotate(${clamp(rb, -30, 62)})`)
      show(p.hat, hatShown)
      show(p.brim, hatShown)

      // The oar, and where its two grips are for wings that lean with the body.
      setT(p.oar, `translate(${PIVOT.x} ${PIVOT.y}) rotate(${oarRot}) translate(0 ${-oarUp})`)
      show(p.oar, holding)
      const grip = (along: number) => {
        const d = along + oarUp
        const x = PIVOT.x + Math.sin(oarRot * RAD) * d - 200
        const y = PIVOT.y - Math.cos(oarRot * RAD) * d - 446
        const c = Math.cos(-lean * RAD)
        const s = Math.sin(-lean * RAD)
        return [200 + x * c - y * s, 446 + x * s + y * c] as const
      }
      const spread = squeeze * 34
      const boards = { L: 152 - spread, R: 262 + spread * 0.9, y: 344, tip: 2 + squeeze * 10 }
      show(p.accordion, P.accordion)
      if (P.accordion) {
        setT(p.boardL, `translate(${boards.L} ${boards.y}) rotate(${boards.tip})`)
        setT(p.boardR, `translate(${boards.R} ${boards.y}) rotate(${-boards.tip})`)
        const l = (y: number) => boards.L + 16 - Math.sin(boards.tip * RAD) * y
        const r = (y: number) => boards.R - 16 + Math.sin(boards.tip * RAD) * y
        const edge = (y: number) => Array.from({ length: 13 }, (_, i) => `${lerp(l(y), r(y), i / 12)} ${boards.y + y + (i % 2 ? Math.sign(y) * -6 : 0) + Math.sin((i / 12) * Math.PI) * 7}`)
        const top = edge(-46)
        const low = edge(46)
        setA(p.bellows, 'd', `M${top.join(' L')} L${[...low].reverse().join(' L')}Z`)
        setA(p.folds, 'd', top.map((v, i) => (i % 2 ? `M${v} L${top[i + 1]} L${low[i + 1]} L${low[i]}Z` : '')).join(' '))
        setA(p.pleats, 'd', top.map((v, i) => (i && i < 12 ? `M${v} L${low[i]}` : '')).join(' '))
      }

      // Aim each wing at what it holds; a free wing goes where the action says.
      const nearAt = holding ? grip(GRIP_NEAR) : ([boards.L - 16, boards.y + 18] as const)
      const farAt = holding ? grip(GRIP_FAR) : ([boards.R + 18, boards.y + 4] as const)
      const n = aim(NEAR, nearAt[0], nearAt[1])
      const r = aim(FAR, farAt[0], farAt[1])
      const nRot = lerp(n.rot, nearRot, nearFree)
      const rRot = lerp(r.rot, farRot, farFree)
      const nLen = lerp(n.len, nearLen, nearFree)
      const rLen = lerp(r.len, farLen, farFree)
      setT(p.near, `translate(${NEAR.x} ${NEAR.y}) rotate(${nRot}) scale(1 ${nLen})`)
      setT(p.nearShade, `translate(${NEAR.x + 9} ${NEAR.y + 9}) rotate(${nRot}) scale(1 ${nLen})`)
      setT(p.far, `translate(${FAR.x} ${FAR.y}) rotate(${rRot}) scale(0.92 ${rLen})`)
      // Feathers: shut at rest, spread when he waves, curled short round whatever he holds.
      const plumes = (parts: (Element | undefined)[], fan: number, free: number, len: number) =>
        parts.forEach((el, i) => {
          const s = i - 1
          setT(el as SVGGElement | undefined, `translate(${s * -11} ${REACH - 18}) rotate(${s * lerp(9, lerp(3, 30, fan), free)}) scale(1 ${lerp(0.8, 1, free) / Math.max(0.5, len)})`)
        })
      plumes([p.near1, p.near2, p.near3], nearFan, nearFree, nLen)
      plumes([p.far1, p.far2, p.far3], farFan, farFree, rLen)
      setT(p.farGrip, `translate(${farAt[0]} ${farAt[1]}) rotate(${P.accordion ? 14 - squeeze * 10 : oarRot - lean - 112})`)
      show(p.farGrip, farFree < 0.5)
      show(p.far, farFree >= 0.5)
      setT(p.nearGrip, `translate(${nearAt[0]} ${nearAt[1]}) rotate(-62)`)
      show(p.nearGrip, P.accordion)

      // The face.
      show(p.eyesOpen, !P.dizzy && !happy)
      show(p.eyesDizzy, P.dizzy)
      show(p.eyesHappy, happy && !P.dizzy)
      for (const [pupil, lid, lash, rx, ry] of [[p.pupilL, p.lidL, p.lashL, 27, 32], [p.pupilR, p.lidR, p.lashR, 21, 30]] as const) {
        setT(pupil, `translate(${f.look.x * 5} ${f.look.y * 6})`)
        // The lid comes down over the eye (the eye itself keeps its shape); open, the lash line is just the eye's top edge.
        const shut = 1 - blink
        const y = lerp(-ry * 0.6, ry * 0.42, shut)
        const w = rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2))
        const mid = lerp(-ry * 1.5, ry * 1.2, shut)
        setA(lid, 'd', `M${-rx - 6} ${-ry - 6} H${rx + 6} V${y} H${w} Q0 ${mid} ${-w} ${y} H${-rx - 6}Z`)
        setA(lash, 'd', `M${-w - 1} ${y} Q0 ${mid} ${w + 1} ${y}`)
      }
      if (P.dizzy) {
        setT(p.spiralL, `rotate(${t * 260})`)
        setT(p.spiralR, `rotate(${t * 260 + 90})`)
      }
      setT(p.brows, `translate(0 ${-brow})`)
      const mo = Math.min(1, Math.max(open, f.mouth * 1.15))
      setT(p.beakTop, `rotate(${-mo * 8} 8 42)`)
      setT(p.beakLow, `rotate(${mo * 27} 10 44)`)
      setA(p.mouth, 'd', mo > 0.03 ? `M10 43 L64 ${52 - mo * 6} L${52 - mo * 10} ${58 + mo * 20} Q24 ${58 + mo * 12} 10 43Z` : '')
      setA(p.tongue, 'd', mo > 0.15 ? `M22 ${50 + mo * 6} Q38 ${46 + mo * 5} ${54 - mo * 8} ${55 + mo * 11} Q38 ${58 + mo * 18} 22 ${50 + mo * 6}Z` : '')
    },
  })

  /** One long feather: a dark tip and a shade side. The outer ones are a tone darker, so the three read apart. */
  const feather = (outer: boolean) => (
    <>
      <path fill={outer ? FEATHER_SHADE : FEATHER} d={PLUME} />
      <path fill={outer ? FEATHER_DEEP : FEATHER_TIP} d="M-14.6 22 C-13 38 -8 47 -2 52 C2 55 6 52 9 47 C13 40 14.6 32 15.2 21 C6 29 -5 29 -14.6 22Z" />
    </>
  )
  const wing = (s: 'near' | 'far') => (
    <g ref={part(s)}>
      {([1, 3, 2] as const).map((i) => (
        <g key={i} ref={part(`${s}${i}` as Part)}>
          {feather(i !== 2)}
        </g>
      ))}
      <path fill={s === 'near' ? WING_C : WING_SHADE} d={WING} />
      <g clipPath={`url(#${uid}wing)`}>
        <path fill={s === 'near' ? WING_LIGHT : WING_C} d={SHOULDER} />
        {s === 'near' && <path fill={WING_SHADE} d="M20 -40 C32 10 30 70 4 130 H60 V-40Z" />}
        {s === 'near' && <path fill={WING_C} d="M20 -40 C28 -5 29 18 27 43 Q31 44 34 39 Q46 52 60 34 V-40Z" />}
        <path fill={FEATHER_TIP} d={BARS} />
      </g>
    </g>
  )
  /** The three feathers wrapped over what he holds (the wing itself may be behind it). */
  const gripG = (name: 'nearGrip' | 'farGrip') => (
    <g ref={part(name)} style={{ display: 'none' }}>
      {[-1, 1, 0].map((s) => (
        <g key={s} transform={`translate(${s * -12} -4) rotate(${s * 10}) scale(0.8 0.7)`}>
          {feather(s !== 0)}
        </g>
      ))}
      {name === 'nearGrip' ? (
        <>
          <path fill={WING_C} d={NEAR_ARM} />
          <g clipPath={`url(#${uid}nearArm)`}>
            <path fill={WING_SHADE} d="M-40 -60 L-14 -54 C-16 -30 -16 -4 -6 24 H-40Z" />
            <path fill={FEATHER_TIP} d={PALM_BAR} />
          </g>
        </>
      ) : (
        <>
          <path fill={WING_C} d={FAR_ARM} />
          <g clipPath={`url(#${uid}farArm)`}>
            <path fill={WING_LIGHT} d="M-40 -90 H40 V-34 Q24 -22 14 -33 Q5 -23 -5 -33 Q-14 -23 -24 -34 Q-32 -26 -40 -34Z" />
            {/* His shade side is underneath: this wing lies across, shoulder to the left. */}
            <path fill={WING_SHADE} d="M-40 -84 C-12 -74 -14 -20 -12 24 H-40Z" />
            <path fill={FEATHER_TIP} d={PALM_BAR} />
          </g>
        </>
      )}
    </g>
  )
  const oarG = (
    <g ref={part('oar')} style={{ display: 'none' }}>
      <path fill={WOOD} d="M-7.5 -304 C-7.5 -315 7.5 -315 7.5 -304 V110 C20 126 22 160 20 214 C19 226 -19 226 -20 214 C-22 160 -20 126 -7.5 110Z" />
      <path fill={WOOD_LIGHT} d="M-7.5 -304 C-7.5 -309 -5 -312 -3 -312 V112 C-12 128 -14 160 -13 220 C-17 219 -20 217 -20 214 C-22 160 -20 126 -7.5 110Z" />
      <path fill={WOOD_SHADE} d="M2.5 -312 C5.5 -311 7.5 -308 7.5 -304 V110 C20 126 22 160 20 214 C19 220 11 222 2.5 223Z" />
      <path fill={RIBBON} d="M-7.5 -298 H7.5 V-289 H-7.5Z" />
      <path fill={RIBBON_SHADE} d="M2.5 -298 H7.5 V-289 H2.5Z" />
    </g>
  )
  const tail = (
    <g ref={part('tail')}>
      {[-20, 14, -3].map((rot) => (
        <g key={rot} transform={`rotate(${rot + 62})`}>
          <path fill={rot === -3 ? FEATHER : FEATHER_SHADE} d="M-17 -10 C-21 28 -21 62 -14 84 C-8 94 10 94 15 84 C22 60 20 26 17 -10Z" />
          <path fill={rot === -3 ? FEATHER_TIP : FEATHER_DEEP} d="M-19 56 C-18 70 -17 77 -14 84 C-8 94 10 94 15 84 C18 76 19.4 67 19.5 54 C8 63 -8 64 -19 56Z" />
        </g>
      ))}
    </g>
  )
  const foot = (name: 'footL' | 'footR') => (
    <g ref={part(name)}>
      <path fill={name === 'footL' ? FEET_C : FEET_SHADE} d={FOOT} />
      {name === 'footL' && <path fill={FEET_SHADE} d="M-9 -26 L7 -26 L7.6 -14 C2 -10 -4 -10 -9 -14Z M-25 3 C-14 5 -8 1 -4 4 C2 9 8 5 13 6 C24 2 32 5 40 3 C40 8 32 10 22 7 C26 13 20 18 13 14 L4 8 C0 14 -9 15 -12 9 L-10 5 C-18 8 -25 7 -25 3Z" />}
    </g>
  )
  /** His shirt and belly, painted once in the light tones and once more in the shade tones. */
  const outfit = (cloth: string, stripe: string) => (
    <>
      <path fill={BODY_SHADE} d={BODY} />
      <path fill={cloth} d="M60 200 H350 V384 C290 424 130 426 60 388Z" />
      {[262, 300, 338, 376].map((y) => (
        <path key={y} fill={stripe} d={`M60 ${y - 8} C130 ${y + 26} 270 ${y + 26} 350 ${y - 14} V${y + 4} C270 ${y + 44} 130 ${y + 44} 60 ${y + 10}Z`} />
      ))}
    </>
  )
  const bodyG = (
    <g ref={part('body')} clipPath={`url(#${uid}body)`}>
      {outfit(STRIPE, NAVY)}
      <g clipPath={`url(#${uid}dark)`}>{outfit(STRIPE_SHADE, NAVY_SHADE)}</g>
      {/* His pale tummy, in the light under the hem. */}
      <path fill={BODY_C} d="M104 417 C150 432 214 434 268 423 C278 421 280 427 272 431 C236 450 186 462 140 452 C120 446 104 430 100 421 C99 417 101 416 104 417Z" />
    </g>
  )
  const neckG = (
    <g ref={part('neck')} clipPath={`url(#${uid}neck)`}>
      <path fill={GREEN} d={NECK} />
      <path fill={GREEN_LIGHT} d="M130 190 H168 C172 208 180 226 196 250 H120Z" />
      <path fill={GREEN_SHADE} d="M130 140 H300 V240 H266 C268 228 268 220 266 212 C230 226 176 222 130 190Z" />
      <path fill={PURPLE} d="M110 226 Q122 242 137 230 Q150 244 164 231 Q178 247 194 234 Q210 249 227 234 Q243 247 257 230 Q272 242 288 228 L310 226 V300 H110Z" />
      <path fill={PURPLE_SHADE} d="M257 230 Q272 242 288 228 L310 226 V300 H250Z" />
    </g>
  )
  const scarf = (
    <g ref={part('scarf')}>
      <g ref={part('scarfTails')}>
        <path fill={RIBBON_SHADE} d="M-6 0 C2 14 20 30 36 34 C38 24 30 6 12 -8Z" />
        <path fill={RIBBON} d="M-10 0 C-14 20 -10 42 2 54 C14 46 18 20 10 -2Z" />
        <path fill={RIBBON_SHADE} d="M-10.5 4 C-4 16 6 17 13.5 10 C15 26 11 45 2 54 C6 40 6 28 3 19 C-3 19 -9 15 -11.6 10Z" />
      </g>
      <path fill={RIBBON} d="M-84 -10 C-44 20 48 20 88 -14 C96 -4 94 10 84 16 C44 42 -44 42 -80 18 C-92 10 -92 -2 -84 -10Z" />
      <path fill={RIBBON_SHADE} d="M-89 5 C-44 34 6 34 24 24 C22 14 24 6 32 2 C44 -4 60 0 66 8 C76 6 86 0 92 -6 C94 3 91 12 84 16 C44 42 -44 42 -80 18 C-86 14 -89 10 -89 5Z" />
      <path fill={RIBBON_LIGHT} d="M-82 -8 C-62 6 -38 11 -16 13 C-36 15 -66 9 -84 -3 C-85 -6 -84 -8 -82 -8Z" />
      <path fill={RIBBON} d="M28 10 C36 0 54 2 58 12 C60 26 50 34 40 32 C28 30 22 20 28 10Z" />
      <ellipse fill={RIBBON_LIGHT} cx="37" cy="12" rx="6" ry="4" transform="rotate(-24 37 12)" />
    </g>
  )
  const eye = (s: 'L' | 'R', x: number, y: number, rx: number, ry: number) => (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={`${uid}eye${s}`}>
        <ellipse rx={rx + 2.5} ry={ry + 2.5} />
      </clipPath>
      <g clipPath={`url(#${uid}eye${s})`}>
        <ellipse rx={rx} ry={ry} fill="#fff" />
        <g ref={part(s === 'L' ? 'pupilL' : 'pupilR')}>
          <ellipse cx="3" cy="0" rx={rx * 0.84} ry={ry * 0.86} fill="#8A4E2C" />
          <ellipse cx="3" cy="14" rx={rx * 0.52} ry={ry * 0.36} fill="#B87445" />
          <ellipse cx="3" cy="-1" rx={rx * 0.58} ry={ry * 0.61} fill={EYE} />
          <circle cx={-rx * 0.2} cy={-ry * 0.3} r={rx * 0.32} fill="#fff" />
          <circle cx={rx * 0.42} cy={ry * 0.34} r={rx * 0.14} fill="#fff" />
        </g>
        <path ref={part(s === 'L' ? 'lidL' : 'lidR')} fill={HEAD_C} d="" />
      </g>
      <path ref={part(s === 'L' ? 'lashL' : 'lashR')} {...line(5, EYE)} d="" />
    </g>
  )
  const spiral = 'M0 0 C3 -5 10 -2 8 5 C6 13 -6 13 -10 5 C-15 -6 -5 -17 7 -15 C19 -13 23 1 17 12'
  const headG = (
    <g ref={part('head')}>
      <g ref={part('tuft')}>
        <path fill={HEAD_SHADE} d="M8 -14 C-10 -14 -24 -8 -32 2 C-22 4 -14 4 -8 3 C-16 10 -20 17 -20 24 C-4 22 10 14 16 2Z" />
      </g>
      <path fill={HEAD_C} d={HEAD} />
      <g clipPath={`url(#${uid}head)`}>
        <path fill={HEAD_SHADE} d="M-92 26 C-64 62 -20 66 22 64 C58 62 84 40 86 6 C87 -20 78 -48 62 -66 L110 -70 V96 H-96Z" />
        <path fill={HEAD_LIGHT} d="M-80 -2 C-80 -36 -58 -66 -20 -74 C-44 -54 -60 -32 -64 -2 C-66 8 -79 8 -80 -2Z" />
        {/* The shadow of the hat's brim. */}
        <path ref={part('brim')} fill={HEAD_SHADE} d="M-96 -90 H96 V-58 C50 -42 -46 -38 -96 -48Z" />
        <ellipse fill={BLUSH} cx="-44" cy="42" rx="19" ry="12" />
        <ellipse fill={BLUSH} cx="84" cy="40" rx="12" ry="11" />
      </g>
      <g ref={part('eyesOpen')}>
        {eye('L', -14, 2, 27, 32)}
        {eye('R', 60, 0, 21, 30)}
      </g>
      <g ref={part('eyesDizzy')} style={{ display: 'none' }}>
        {([['L', -14, 2, 27, 32], ['R', 60, 0, 21, 30]] as const).map(([s, x, y, rx, ry]) => (
          <g key={s} transform={`translate(${x} ${y})`}>
            <ellipse rx={rx} ry={ry} fill="#fff" />
            <path ref={part(s === 'L' ? 'spiralL' : 'spiralR')} {...line(4.5, EYE)} d={spiral} />
          </g>
        ))}
      </g>
      <path ref={part('eyesHappy')} {...line(7, EYE)} style={{ display: 'none' }} d="M-39 10 Q-14 -24 11 10 M40 8 Q60 -22 79 8" />
      <path ref={part('brows')} {...line(4.5, HEAD_DEEP)} d="M-32 -37 Q-20 -46 -7 -43 M54 -44 Q64 -46 72 -39" />
      {/* The beak: short, turned to the right, with the pigeon's pale bump on top and a smile at the corner. */}
      <path ref={part('mouth')} fill="#8E3432" d="" />
      <path ref={part('tongue')} fill={TONGUE} d="" />
      <g ref={part('beakLow')}>
        <path fill={BEAK_DEEP} d="M10 43 C24 50 42 52 59 51 C53 61 42 66 32 64 C21 62 13 55 10 43Z" />
      </g>
      <g ref={part('beakTop')}>
        <path {...line(4, HEAD_DEEP)} d="M8 43 C2 42 -2 38 -3 33" />
        <path fill={BEAK_C} d="M4 42 C6 27 20 20 34 22 C53 24 72 37 76 54 C76 62 67 63 61 58 C46 52 26 55 4 42Z" />
        <path fill={BEAK_SHADE} d="M4 42 C26 50 48 45 62 51 C68 54 73 54 75.5 51 C78 62 68 64 61 58 C46 52 26 55 4 42Z" />
        <path fill={BEAK_LIGHT} d="M47 32 C56 35 63 40 66 46 C59 42 52 39 45 38Z" />
        <path fill={CERE_SHADE} d="M13 32 C10 21 22 15 30 21 C37 15 50 20 48 32 C38 39 23 39 13 32Z" />
        <path fill={CERE} d="M13 30 C12 21 22 15 30 21 C37 15 48 20 47 29 C37 34 23 35 13 30Z" />
      </g>
    </g>
  )
  const hatG = (
    <g ref={part('hat')}>
      <g ref={part('ribbons')}>
        <path fill={RIBBON_SHADE} d="M4 -8 C-12 -4 -34 8 -50 28 L-40 32 L-38 44 C-26 26 -8 12 8 8Z" />
        <path fill={RIBBON} d="M4 -8 C-18 -10 -44 -4 -64 10 L-54 17 L-56 29 C-38 14 -14 8 8 8Z" />
      </g>
      <path fill={STRAW} d="M-55 6 L-52 -40 C-51 -56 51 -56 52 -40 L55 6Z" />
      <path fill={STRAW_LIGHT} d="M-52 -40 C-51 -54 18 -55 40 -49 C10 -47 -30 -44 -38 -34 L-40 -16 H-54Z" />
      <path fill={STRAW_SHADE} d="M30 -50.5 C44 -49 51.6 -46 52 -40 L55 6 L34 6Z" />
      <path fill={RIBBON} d="M-54.2 -21 C-30 -14 30 -14 54 -21 L55.6 6 H-55.8Z" />
      <path fill={RIBBON_SHADE} d="M32 -17 C42 -18 48 -19 54 -21 L55.6 6 H34Z" />
      <path fill={STRAW} d="M-100 2 C-100 -9 -70 -8 -54 -5 C-24 2 24 2 54 -5 C72 -9 102 -10 101 2 C98 21 48 27 0 27 C-48 27 -98 21 -100 2Z" />
      <path fill={STRAW_SHADE} d="M-99 6 C-70 17 70 17 100 5 C94 21 46 27 0 27 C-46 27 -94 21 -99 6Z" />
      <path fill={STRAW_LIGHT} d="M-92 1 C-88 -5 -70 -3 -54 0 C-40 3 -28 4 -14 5 C-40 9 -74 8 -92 1Z" />
    </g>
  )
  const board = (name: 'boardL' | 'boardR') => (
    <g ref={part(name)}>
      <rect x="-20" y="-55" width="40" height="110" rx="12" fill={RIBBON} />
      <path fill={RIBBON_SHADE} d="M8 -55 C16 -55 20 -50 20 -43 V43 C20 50 16 55 8 55 H-8 C-15 55 -20 50 -20 44 C-10 49 8 50 10 36Z" />
      <path fill={STRAW} d="M-20 -40 V-43 C-20 -50 -16 -55 -8 -55 H8 C16 -55 20 -50 20 -43 V-40Z" />
      <path fill={STRAW_SHADE} d="M9 -55 C16 -55 20 -50 20 -43 V-40 H10Z" />
      {[-24, -6, 12, 30].map((y) =>
        name === 'boardR' ? (
          <g key={y}>
            <rect x="-11" y={y - 6.5} width="22" height="13" rx="4.5" fill={STRIPE_SHADE} />
            <rect x="-11" y={y - 6.5} width="20" height="10" rx="4.5" fill={STRIPE} />
          </g>
        ) : (
          <g key={y}>
            <circle cy={y} r="6.5" fill={STRIPE_SHADE} />
            <circle cx="-0.8" cy={y - 1} r="5.2" fill={STRIPE} />
          </g>
        ),
      )}
    </g>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Gino' : undefined} style={{ height, overflow: 'visible', display: 'block', cursor: onTap ? 'pointer' : undefined, transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      {([['body', BODY], ['neck', NECK], ['head', HEAD], ['wing', WING], ['farArm', FAR_ARM], ['nearArm', NEAR_ARM]] as const).map(([name, d]) => (
        <clipPath key={name} id={`${uid}${name}`}>
          <path d={d} />
        </clipPath>
      ))}
      {/* Where his front is in the shade: the far side, under the scarf, and wherever the near wing is right now. */}
      <clipPath id={`${uid}dark`}>
        <path d={BODY_DARK} />
        <path ref={part('nearShade')} d={WING} />
      </clipPath>
      <ellipse ref={part('shadow')} cx="200" cy="470" rx="112" ry="10" fill={INK} opacity="0.16" />
      <g ref={part('root')}>
        {foot('footR')}
        {foot('footL')}
        <g ref={part('torso')}>
          {tail}
          {wing('far')}
          {bodyG}
          {neckG}
          {scarf}
          {headG}
          {hatG}
        </g>
        {oarG}
        <g ref={part('torsoFront')}>
          {wing('near')}
          <g ref={part('accordion')} style={{ display: 'none' }}>
            <path ref={part('bellows')} fill={STRIPE} d="" />
            <path ref={part('folds')} fill={STRIPE_SHADE} d="" />
            <path ref={part('pleats')} {...line(2.5, '#CDB2C6')} d="" />
            {board('boardL')}
            {board('boardR')}
          </g>
          {gripG('nearGrip')}
          {gripG('farGrip')}
        </g>
      </g>
    </svg>
  )
})

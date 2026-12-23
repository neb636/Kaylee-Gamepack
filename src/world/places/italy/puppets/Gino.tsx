// Gino the gondolier pigeon, Venice's water taxi driver: a layered SVG puppet. He stands turned three quarters to the
// right (the way his boat goes), chest out and tail behind, like a real pigeon: a blue-lavender head, a green and purple
// shimmer on his neck, two dark bars on the folded wing, a pale bump over the beak, orange feet. Over it a gondolier's
// clothes: striped shirt, red neckerchief, straw boater with ribbon tails.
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
import { BLUSH, EYE, INK, inkPass, line, TONGUE, useInk } from './ink'

export const GINO_ACTIONS: Record<string, number> = { cheer: 1.3, hop: 0.9, bonk: 1, giggle: 1, nod: 0.8, wave: 1.5 }

type Part =
  | 'root' | 'shadow' | 'footL' | 'footR' | 'torso' | 'torsoFront' | 'tail' | 'body' | 'neck' | 'scarf' | 'scarfTails' | 'head' | 'tuft' | 'hat' | 'ribbons' | 'brim'
  | 'near' | 'near1' | 'near2' | 'near3' | 'far' | 'far1' | 'far2' | 'far3' | 'farGrip' | 'nearGrip' | 'oar' | 'accordion' | 'boardL' | 'boardR' | 'bellows' | 'pleats'
  | 'eyesOpen' | 'eyesDizzy' | 'eyesHappy' | 'spiralL' | 'spiralR' | 'pupilL' | 'pupilR' | 'lidL' | 'lidR' | 'lashL' | 'lashR' | 'brows' | 'beakTop' | 'beakLow' | 'mouth' | 'tongue'

const HEAD_C = '#9BA3D6'
const HEAD_SHADE = '#838BC4'
const BODY_C = '#CBC9E8'
const BODY_SHADE = '#ABA8D3'
const WING_C = '#B7B5DE'
const WING_LIGHT = '#CFCDEC'
const FEATHER = '#8F8DC4'
const FEATHER_TIP = '#6A68A6'
const GREEN = '#6FC3A4'
const GREEN_LIGHT = '#9ADFC0'
const PURPLE = '#A779CF'
const NAVY = '#3A4E86'
const STRIPE = '#FFF7EA'
const STRIPE_SHADE = '#EBDDD8'
const BEAK_C = '#F9B45F'
const BEAK_SHADE = '#EC9548'
const CERE = '#FFF7F0'
const STRAW = '#FBD58A'
const STRAW_SHADE = '#EDB765'
const RIBBON = '#E8574F'
const RIBBON_SHADE = '#C9413F'
const FEET_C = '#F58E57'
const FEET_SHADE = '#DD7342'
const WOOD = '#C98D55'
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
  const ink = useInk<Part>()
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
        const y = lerp(-ry * 0.3, ry * 0.42, shut)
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
      ink.sync(p)
    },
  })
  const r = (name: Part, pass: boolean) => (pass ? ink.twin(name) : part(name))

  const plume = (name: Part, pass: boolean) => (
    <g key={name} ref={r(name, pass)}>
      <path fill={FEATHER} d={PLUME} />
      {!pass && <path fill={FEATHER_TIP} d="M-13 26 C-11 38 -7 47 -2 52 C2 55 6 52 9 47 C13 40 14 33 15 25 C6 31 -5 31 -13 26Z" />}
      {!pass && <path {...line(2.6)} d="M-13 -4 C-17 14 -13 40 -2 52 C2 55 6 52 9 47 C16 34 16 14 14 -4" />}
    </g>
  )
  const wing = (s: 'near' | 'far', pass: boolean) => (
    <g ref={r(s, pass)}>
      {([1, 3, 2] as const).map((i) => plume(`${s}${i}` as Part, pass))}
      <path fill={WING_C} d={WING} />
      {!pass && (
        <>
          <path fill={WING_LIGHT} d="M-30 -4 C-26 -26 22 -30 31 -6 C35 10 35 24 33 38 Q23 52 12 40 Q1 54 -11 41 Q-24 52 -36 36 C-37 20 -35 6 -30 -4Z" />
          {/* The two dark bars every rock dove wears. */}
          <path fill={FEATHER_TIP} d="M-35 57 Q-24 68 -11 58 Q1 70 12 58 Q24 68 36 54 L34 66 Q23 79 12 69 Q1 81 -11 69 Q-23 79 -33 69Z M-29 86 Q-18 95 -8 86 Q2 96 12 86 Q21 94 30 84 L26 96 Q18 104 11 97 Q2 107 -8 97 Q-17 104 -25 97Z" />
        </>
      )}
    </g>
  )
  /** The three feathers wrapped over what he holds (the wing itself may be behind it). */
  const gripG = (name: 'nearGrip' | 'farGrip', pass: boolean) => (
    <g ref={r(name, pass)} style={{ display: 'none' }}>
      {name === 'nearGrip' && <path fill={WING_C} d="M-24 -40 C-14 -50 14 -50 24 -40 C28 -20 24 4 14 12 C4 18 -10 18 -18 10 C-26 0 -28 -22 -24 -40Z" />}
      {[-1, 1, 0].map((s) => (
        <g key={s} transform={`translate(${s * -12} -4) rotate(${s * 10}) scale(0.8 0.7)`}>
          <path fill={FEATHER} d={PLUME} />
          {!pass && <path fill={FEATHER_TIP} d="M-13 26 C-11 38 -7 47 -2 52 C2 55 6 52 9 47 C13 40 14 33 15 25 C6 31 -5 31 -13 26Z" />}
          {!pass && <path {...line(3.4)} d="M-13 -14 C-17 14 -13 40 -2 52 C2 55 6 52 9 47 C16 34 17 10 13 -14" />}
        </g>
      ))}
      {/* The far wing comes round his chest toward us, so all of it is short: shoulder, bar and feathers. */}
      {name === 'farGrip' && (
        <>
          <path fill={WING_C} d="M-27 -48 C-28 -78 26 -80 28 -48 C31 -24 25 4 14 12 C4 18 -10 18 -18 10 C-27 0 -29 -24 -27 -48Z" />
          {!pass && <path fill={WING_LIGHT} d="M-23 -48 C-22 -72 22 -74 24 -48 C25 -42 25 -38 24 -33 Q14 -24 5 -33 Q-5 -23 -14 -33 Q-20 -28 -24 -34Z" />}
          {!pass && <path fill={FEATHER_TIP} d="M-27 -20 Q-17 -11 -8 -20 Q1 -10 11 -20 Q19 -12 28 -22 L26 -11 Q18 -2 11 -10 Q1 0 -8 -10 Q-17 -1 -25 -10Z" />}
        </>
      )}
    </g>
  )
  const oarG = (pass: boolean) => (
    <g ref={r('oar', pass)} style={{ display: 'none' }}>
      <rect x="-7.5" y="-312" width="15" height="452" rx="7.5" fill={WOOD} />
      <path fill={WOOD} d="M-8 110 C-20 126 -22 160 -20 214 C-19 226 19 226 20 214 C22 160 20 126 8 110Z" />
      {!pass && (
        <>
          <path fill={WOOD_SHADE} d="M1 -310 C6 -310 7.5 -307 7.5 -304 L7.5 110 C20 126 22 160 20 214 C19 221 10 223 1 223Z" opacity="0.55" />
          <rect x="-7.5" y="-298" width="15" height="9" fill={RIBBON} />
        </>
      )}
    </g>
  )
  const tail = (pass: boolean) => (
    <g ref={r('tail', pass)}>
      {[-20, 14, -3].map((rot) => (
        <g key={rot} transform={`rotate(${rot + 62})`}>
          <path fill={FEATHER} d="M-17 -10 C-21 28 -21 62 -14 84 C-8 94 10 94 15 84 C22 60 20 26 17 -10Z" />
          {!pass && <path fill={FEATHER_TIP} d="M-19 58 C-18 70 -17 77 -14 84 C-8 94 10 94 15 84 C18 76 19 67 19 56 C8 63 -8 64 -19 58Z" />}
          {!pass && <path {...line(3)} d="M-17 -10 C-21 28 -21 62 -14 84 C-8 94 10 94 15 84 C22 60 20 26 17 -10" />}
        </g>
      ))}
    </g>
  )
  const foot = (name: Part, pass: boolean) => (
    <g ref={r(name, pass)}>
      <path fill={FEET_C} d={FOOT} />
      {!pass && <path fill={FEET_SHADE} d="M-9 -26 L7 -26 L7.5 -17 C2 -14 -4 -14 -9 -17Z" />}
    </g>
  )
  const bodyG = (pass: boolean) => (
    <g ref={r('body', pass)}>
      <path fill={BODY_C} d={BODY} />
      {!pass && (
        <g clipPath={`url(#${uid}body)`}>
          <path fill={STRIPE} d="M60 200 H350 V384 C290 424 130 426 60 388Z" />
          {[262, 300, 338, 376].map((y) => (
            <path key={y} fill={NAVY} d={`M60 ${y - 8} C130 ${y + 26} 270 ${y + 26} 350 ${y - 14} V${y + 4} C270 ${y + 44} 130 ${y + 44} 60 ${y + 10}Z`} />
          ))}
          {/* One flat shade down the side away from the light, and under the hem. */}
          <path fill={INK} opacity="0.1" d="M330 220 C322 330 300 390 232 416 C280 412 330 396 350 380 V220Z" />
          <path fill={BODY_SHADE} d="M60 390 C130 428 290 426 350 386 V404 C300 436 130 440 60 402Z" />
          <path {...line(3.5)} d="M60 388 C130 426 290 424 350 384" />
        </g>
      )}
    </g>
  )
  const neckG = (pass: boolean) => (
    <g ref={r('neck', pass)}>
      <path fill={GREEN} d={NECK} />
      {!pass && (
        <>
          <path fill={PURPLE} d="M137 226 Q150 240 164 230 Q178 246 194 234 Q210 248 227 234 Q243 246 257 230 Q272 240 288 226 L298 256 C262 288 160 288 126 256Z" />
          <path fill={GREEN_LIGHT} d="M152 196 C158 208 166 214 176 217 C168 220 154 218 147 212Z" />
          <path fill={HEAD_SHADE} opacity="0.55" d="M140 176 C160 232 262 236 288 176 L288 192 C262 246 166 246 142 196Z" />
        </>
      )}
    </g>
  )
  const scarf = (pass: boolean) => (
    <g ref={r('scarf', pass)}>
      <g ref={r('scarfTails', pass)}>
        <path fill={RIBBON_SHADE} d="M-6 0 C2 14 20 30 36 34 C38 24 30 6 12 -8Z" />
        <path fill={RIBBON} d="M-10 0 C-14 20 -10 42 2 54 C14 46 18 20 10 -2Z" />
        {!pass && <path {...line(3)} d="M10 0 C17 18 14 44 2 54" />}
      </g>
      <path fill={RIBBON} d="M-84 -10 C-44 20 48 20 88 -14 C96 -4 94 10 84 16 C44 42 -44 42 -80 18 C-92 10 -92 -2 -84 -10Z" />
      {!pass && <path fill={RIBBON_SHADE} d="M-86 10 C-44 34 46 34 90 6 C89 11 87 14 84 16 C44 42 -44 42 -80 18 C-83 16 -85 13 -86 10Z" />}
      <path fill={RIBBON} d="M28 10 C36 0 54 2 58 12 C60 26 50 34 40 32 C28 30 22 20 28 10Z" />
      {!pass && <path {...line(3)} d="M28 10 C36 0 54 2 58 12 C60 26 50 34 40 32 C28 30 22 20 28 10Z" />}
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
        <ellipse rx={rx} ry={ry} fill="none" stroke={EYE} strokeWidth="4" />
        <path ref={part(s === 'L' ? 'lidL' : 'lidR')} fill={HEAD_C} d="" />
      </g>
      <path ref={part(s === 'L' ? 'lashL' : 'lashR')} {...line(5, EYE)} d="" />
    </g>
  )
  const spiral = 'M0 0 C3 -5 10 -2 8 5 C6 13 -6 13 -10 5 C-15 -6 -5 -17 7 -15 C19 -13 23 1 17 12'
  const headG = (pass: boolean) => (
    <g ref={r('head', pass)}>
      <g ref={r('tuft', pass)}>
        <path fill={HEAD_SHADE} d="M8 -14 C-10 -14 -24 -8 -32 2 C-22 4 -14 4 -8 3 C-16 10 -20 17 -20 24 C-4 22 10 14 16 2Z" />
      </g>
      <path fill={HEAD_C} d={HEAD} />
      {!pass && (
        <>
          <g clipPath={`url(#${uid}head)`}>
            <path fill={HEAD_SHADE} d="M-90 24 C-60 66 40 84 96 22 L96 90 L-90 90Z" opacity="0.6" />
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
                <ellipse rx={rx} ry={ry} fill="#fff" stroke={EYE} strokeWidth="4" />
                <path ref={part(s === 'L' ? 'spiralL' : 'spiralR')} {...line(4.5, EYE)} d={spiral} />
              </g>
            ))}
          </g>
          <path ref={part('eyesHappy')} {...line(7, EYE)} style={{ display: 'none' }} d="M-39 10 Q-14 -24 11 10 M40 8 Q60 -22 79 8" />
          <path ref={part('brows')} {...line(4.5)} d="M-32 -37 Q-20 -46 -7 -43 M54 -44 Q64 -46 72 -39" />
          {/* The beak: short, turned to the right, with the pigeon's pale bump on top and a smile at the corner. */}
          <path ref={part('mouth')} fill="#8E3432" stroke={INK} strokeWidth="4" strokeLinejoin="round" d="" />
          <path ref={part('tongue')} fill={TONGUE} d="" />
          <g ref={part('beakLow')}>
            <path fill={BEAK_SHADE} stroke={INK} strokeWidth="4" strokeLinejoin="round" d="M12 45 C24 52 42 54 57 52 C52 60 42 64 32 62 C22 60 15 54 12 45Z" />
          </g>
          <g ref={part('beakTop')}>
            <path fill={BEAK_C} stroke={INK} strokeWidth="4" strokeLinejoin="round" d="M6 42 C8 28 20 22 34 24 C52 26 70 38 74 54 C74 60 67 61 62 57 C46 51 26 54 6 42Z" />
            <path fill={CERE} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" d="M15 32 C12 22 22 17 30 23 C37 17 48 22 46 32 C37 37 24 37 15 32Z" />
            <path {...line(4)} d="M6 42 C2 41 -2 37 -2 33" />
          </g>
        </>
      )}
    </g>
  )
  const hatG = (pass: boolean) => (
    <g ref={r('hat', pass)}>
      <g ref={r('ribbons', pass)}>
        <path fill={RIBBON_SHADE} d="M4 -8 C-12 -4 -34 8 -50 28 L-40 32 L-38 44 C-26 26 -8 12 8 8Z" />
        <path fill={RIBBON} d="M4 -8 C-18 -10 -44 -4 -64 10 L-54 17 L-56 29 C-38 14 -14 8 8 8Z" />
        {!pass && <path {...line(3)} d="M-56 29 C-38 14 -14 8 8 8" />}
      </g>
      <path fill={STRAW} d="M-54 4 L-51 -42 C-50 -54 50 -54 51 -42 L54 4Z" />
      {!pass && (
        <>
          <path fill={STRAW_SHADE} d="M30 -49 C44 -48 50 -46 51 -42 L54 4 L34 4Z" opacity="0.7" />
          <path {...line(2.5, STRAW_SHADE)} d="M-50 -36 C-30 -31 28 -31 50 -36" />
          <path fill={RIBBON} d="M-52.5 -22 C-30 -15 30 -15 52.5 -22 L54 6 L-54 6Z" />
          <path fill={RIBBON_SHADE} d="M33 -18 C42 -19 48 -20 52.5 -22 L54 6 L35 6Z" />
        </>
      )}
      <path fill={STRAW} d="M-98 2 C-98 -8 -70 -7 -54 -4 C-24 3 24 3 54 -4 C72 -8 100 -9 99 2 C96 20 48 25 0 25 C-48 25 -96 20 -98 2Z" />
      {!pass && (
        <>
          <path fill={STRAW_SHADE} d="M-97 6 C-70 17 70 17 98 5 C92 20 46 25 0 25 C-46 25 -92 20 -97 6Z" />
          <path {...line(3)} d="M-54 -4 C-24 3 24 3 54 -4" />
        </>
      )}
    </g>
  )
  const board = (name: Part, keys: boolean) => (
    <g ref={part(name)}>
      <rect x="-19" y="-54" width="38" height="108" rx="11" fill={RIBBON} />
      <rect x="-19" y="-54" width="38" height="16" rx="8" fill={STRAW} strokeWidth="3.5" />
      {[-24, -6, 12, 30].map((y) => (keys ? <rect key={y} x="-10" y={y - 6} width="20" height="12" rx="4" fill={STRIPE} strokeWidth="3" /> : <circle key={y} cy={y} r="5.5" fill={STRIPE} strokeWidth="3" />))}
    </g>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Gino' : undefined} style={{ height, overflow: 'visible', display: 'block', cursor: onTap ? 'pointer' : undefined, transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <clipPath id={`${uid}body`}>
        <path d={BODY} />
      </clipPath>
      <clipPath id={`${uid}head`}>
        <path d={HEAD} />
      </clipPath>
      <ellipse ref={part('shadow')} cx="200" cy="470" rx="112" ry="10" fill={INK} opacity="0.16" />
      <g ref={part('root')}>
        <g {...inkPass()}>
          {foot('footL', true)}
          {foot('footR', true)}
        </g>
        {foot('footL', false)}
        {foot('footR', false)}
        <g ref={part('torso')}>
          <g {...inkPass()}>{tail(true)}</g>
          {tail(false)}
          <g {...inkPass()}>{wing('far', true)}</g>
          {wing('far', false)}
          {/* One outline round the head, neck and body together, so he's one bird and not a ball on a ball. */}
          <g {...inkPass()}>
            {bodyG(true)}
            {neckG(true)}
            {headG(true)}
          </g>
          {bodyG(false)}
          {neckG(false)}
          <g {...inkPass()}>{scarf(true)}</g>
          {scarf(false)}
          {headG(false)}
          <g {...inkPass()}>{hatG(true)}</g>
          {hatG(false)}
        </g>
        <g {...inkPass()}>{oarG(true)}</g>
        {oarG(false)}
        <g ref={part('torsoFront')}>
          <g {...inkPass()}>{wing('near', true)}</g>
          {wing('near', false)}
          <g ref={part('accordion')} style={{ display: 'none' }} stroke={INK} strokeWidth="4.5" strokeLinejoin="round">
            <path ref={part('bellows')} fill={STRIPE} d="" />
            <path ref={part('pleats')} fill="none" stroke={STRIPE_SHADE} strokeWidth="4" d="" />
            {board('boardL', false)}
            {board('boardR', true)}
          </g>
          {(['nearGrip', 'farGrip'] as const).map((g) => (
            <g key={g}>
              <g {...inkPass()}>{gripG(g, true)}</g>
              {gripG(g, false)}
            </g>
          ))}
        </g>
      </g>
    </svg>
  )
})

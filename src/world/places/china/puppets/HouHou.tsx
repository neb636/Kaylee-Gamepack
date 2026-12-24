// Hou Hou, a cheeky little golden snub-nosed monkey boy from the mountains of China: a layered SVG puppet
// (reference: art/source/world/china/houhou.png), flat with no outline: every fur part has a base, a shade on its lower or
// inner side and a small light. Parts move every frame: a long curly tail on a chain of four springs
// (it lags, whips and curls), round ears and a head tuft on springs, blinking eyes that follow her finger, worried
// brows for "oops", hops with a crouch before and a squash after, and a mouth that opens with his voice.
import { forwardRef, useId, useState, type CSSProperties } from 'react'
import { bell, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { TONGUE } from './ink'

export const HOUHOU_ACTIONS: Record<string, number> = { wave: 1.4, cheer: 1.2, hop: 0.8, nod: 0.7, shake: 1.0, wiggle: 0.8, oops: 1.3, run: 0.9, point: 1.2, swing: 1.3, giggle: 1.0 }

type Part =
  | 'root' | 'shadow' | 'body' | 'head' | 'tuft' | 'earL' | 'earR' | 'armL' | 'armR' | 'finger' | 'legL' | 'legR'
  | 'foreL' | 'foreR' | 'tailShade' | 'tailFill' | 'held'
  | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'shineL' | 'shineR' | 'pupilL' | 'pupilR'
  | 'browL' | 'browR' | 'blushL' | 'blushR' | 'nose' | 'mouth' | 'tongueOpen' | 'smile'

const FUR = '#FDA033'
const FUR_SHADE = '#EE8724'
const FUR_DEEP = '#D96F18'
const FUR_LIGHT = '#FFBC5E'
const CREAM = '#FFE8C4'
const CREAM_SHADE = '#F8CE9A'
const CREAM_DEEP = '#DD9C62'
const SKY = '#A6D9F7'
const SKY_SHADE = '#87C4EC'
const SKY_DEEP = '#63A9DB'
const BROWN = '#6B2E12'
/** Thin face details and creases only. */
const line = (w: number, color = FUR_DEEP) => ({ fill: 'none', stroke: color, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const })

// The shapes (viewBox 400 x 480, feet at y 470, body centred on x 200). Limbs hang down from their own pivot at 0 0.
const HEAD = 'M200 45 C262 45 310 78 326 122 C331 130 338 136 346 139 C343 147 338 152 331 154 C332 164 338 173 347 178 C340 186 332 189 323 189 C324 201 330 211 339 217 C328 225 315 227 303 222 C303 234 307 243 314 250 C300 256 285 255 272 248 C268 257 264 264 260 270 C252 270 244 265 238 259 C230 270 216 280 200 284 C184 280 170 270 162 259 C156 265 148 270 140 270 C136 264 132 257 128 248 C115 255 100 256 86 250 C93 243 97 234 97 222 C85 227 72 225 61 217 C70 211 76 201 77 189 C68 189 60 186 53 178 C62 173 68 164 69 154 C62 152 57 147 54 139 C62 136 69 130 74 122 C90 78 138 45 200 45Z'
const TUFT = 'M162 72 C154 58 154 44 160 34 C168 36 175 40 179 45 C178 30 183 16 193 6 C203 14 209 26 210 40 C216 30 225 23 236 20 C240 32 239 44 234 52 C240 58 242 64 240 72 C216 80 186 80 162 72Z'
const TORSO = 'M160 236 H240 C254 268 263 312 262 358 C262 394 262 418 250 434 H150 C138 418 138 394 138 358 C137 312 146 268 160 236Z'
const UPPER = 'M0 -21 C15 -21 23 -10 25 6 C28 26 27 46 20 58 C14 70 -14 70 -20 58 C-27 46 -28 26 -25 6 C-23 -10 -15 -21 0 -21Z'
const FORE = 'M0 -24 C16 -24 24 -12 25 4 C26 18 23 28 25 38 C27 51 18 57 10 54 C5 59 -5 59 -10 54 C-18 57 -27 51 -25 38 C-23 28 -26 18 -25 4 C-24 -12 -16 -24 0 -24Z'
const LEG = 'M-24 -24 H24 C28 0 27 26 24 50 H-24 C-27 26 -28 0 -24 -24Z'
const FOOT = 'M0 30 C18 30 30 42 31 55 C31 63 24 64 14 64 H-14 C-24 64 -31 63 -31 55 C-30 42 -18 30 0 30Z'
const FACE_RING = 'M200 114 C188 96 160 92 138 102 C108 116 94 148 98 180 C102 220 146 250 200 250 C254 250 298 220 302 180 C306 148 292 116 262 102 C240 92 212 96 200 114Z'
const MASK = 'M200 134 C188 118 164 114 146 122 C122 134 112 156 114 180 C118 212 152 234 200 234 C248 234 282 212 286 180 C288 156 278 134 254 122 C236 114 212 118 200 134Z'
const DUMPLING = 'M-36 8 C-40 -18 -20 -30 -6 -31 C-4 -38 -2 -41 1 -41 C4 -41 6 -37 7 -31 C22 -30 40 -18 36 8 C32 24 -32 24 -36 8Z'
const CLIPS = { head: HEAD, tuft: TUFT, torso: TORSO, upper: UPPER, fore: FORE, leg: LEG, foot: FOOT, ring: FACE_RING, dumpling: DUMPLING }

// The tail is ONE smooth tube: a stroked path through points that follow a chain of springs (its shade is the same
// path, wider, underneath). Nine short segments: four long ones, then four that curl into the tip.
const TAIL_LEN = [38, 38, 38, 38, 26, 22, 19, 16, 13]
const TAIL_REST = [-6, -16, -24, -30, -32, -34, -36, -38, -40]
const TAIL_W = 31
const PINK = '#FF9FA6'

/** Hou Hou the golden snub-nosed monkey. Actions: wave, cheer, hop, nod, shake, wiggle, oops, run, point, swing, giggle. Voice: houhou.
 *  `holding`: 'dumpling' or a CSS color (a brick of that color) held in his hands. `flip` mirrors him (tail to the left). */
export const HouHou = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; flip?: boolean; holding?: 'dumpling' | string; onTap?: () => void }>(function HouHou({ height, style, flip, holding, onTap }, ref) {
  const [m] = useState(() => ({
    earL: spring(140, 9), earR: spring(140, 9), tuft: spring(150, 7),
    t1: spring(110, 8), t2: spring(110, 7), t3: spring(110, 6), t4: spring(110, 5), t5: spring(110, 4.5),
    prevLift: 0, prevHead: 0, grip: 0, holding: false,
  }))
  m.holding = !!holding
  const id = useId().replace(/:/g, '')
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'houhou',
    actions: HOUHOU_ACTIONS,
    eyes: [200, 168],
    reach: [200, 208],
    frame: (f, p) => {
      const { t, p: q, action: a } = f
      const breathe = Math.sin(t * 2.4)
      let sx = 1 - breathe * 0.008
      let sy = 1 + breathe * 0.014
      let lift = 0
      let lean = 0
      let swing = 0
      let head = Math.sin(t * 0.9) * 2.5 + f.look.x * 4
      let headY = 26 + breathe * 1.5
      let armFree = 22 + Math.sin(t * 2.4) * 2
      let armL = armFree
      let armLen = 1
      let armLenL = 1
      let armR = armFree + Math.sin(t * 2.4 + 0.5) * 0.5
      let shL = 0
      let shR = 0
      let legL = 0
      let legR = 0
      let wag = Math.sin(t * 2.2) * 7
      let curl = 0
      let happy = false
      let open = 0
      let browTilt = -3
      let browY = 0
      let blush = 1
      let squint = 1
      let earPerk = 0
      let gaze = 0
      let grip = 1

      // Talking: little head bobs with his syllables.
      head += Math.sin(t * 11) * f.mouth * 3
      headY -= f.mouth * 3

      if (a === 'hop' || a === 'cheer') {
        const cheer = a === 'cheer'
        const k = cheer ? (q < 0.5 ? q / 0.5 : (q - 0.5) / 0.5) : q
        const crouch = bell(span(k, 0, 0.24))
        const air = bell(span(k, 0.24, 0.74))
        const land = wobble(span(k, 0.74, 1), 2)
        sx += crouch * 0.12 - air * 0.07 + land * 0.1
        sy += -crouch * 0.16 + air * 0.12 - land * 0.12
        lift = air * (cheer ? 54 : 74)
        headY += crouch * 12 - air * 4
        const up = cheer ? smooth(span(q, 0, 0.1)) * (1 - smooth(span(q, 0.9, 1))) : air
        armL = lerp(armL, cheer ? 132 + Math.sin(q * Math.PI * 8) * 14 : 100, up)
        armR = lerp(armR, cheer ? 132 + Math.sin(q * Math.PI * 8 + 1) * 14 : 100, up)
        if (cheer) armLen = armLenL = 1 + 0.25 * up
        shL = shR = -26 * up
        legL = legR = -crouch * 8 + air * 10
        wag = Math.sin(t * 18) * 20
        curl = air * 14
        browY = -5 * up
        browTilt = -3 - 4 * up
        grip = 1 - up
        if (cheer) ((happy = true), (open = 0.6))
      } else if (a === 'wave') {
        const up = smooth(span(q, 0, 0.16)) * (1 - smooth(span(q, 0.84, 1)))
        armR = lerp(armR, 136 + Math.sin(q * Math.PI * 7) * 18, up)
        armLen = 1 + 0.25 * up
        shR = -26 * up
        head += up * 7
        lean -= up * 3
        open = up * 0.3
        happy = up > 0.5
        wag = Math.sin(t * 9) * 16
        grip = 1 - up
      } else if (a === 'nod') {
        const n = Math.abs(Math.sin(q * Math.PI * 2)) * bell(q)
        headY += n * 15
        head += n * 3
        sy -= n * 0.03
        happy = q > 0.15 && q < 0.85
      } else if (a === 'shake') {
        // Gentle "no, not that one": a slow head shake, worried little brows, lips pressed.
        head += Math.sin(q * Math.PI * 5) * 12 * bell(q)
        browTilt += 12 * bell(q)
        browY -= 3 * bell(q)
        earPerk = -4 * bell(q)
        lean += Math.sin(q * Math.PI * 5 + 0.6) * 2 * bell(q)
        squint = 1 - 0.25 * bell(q)
        wag = Math.sin(t * 2.2) * 4 - 6 * bell(q)
      } else if (a === 'wiggle') {
        lean += Math.sin(q * Math.PI * 6) * 8 * bell(q)
        sx += Math.abs(Math.sin(q * Math.PI * 6)) * 0.04 * bell(q)
        headY += Math.abs(Math.sin(q * Math.PI * 6)) * 4 * bell(q)
        wag = Math.sin(q * Math.PI * 12) * 34
        armL = armFree + Math.sin(q * Math.PI * 6) * 20 * bell(q)
        armR = armFree - Math.sin(q * Math.PI * 6) * 20 * bell(q)
        happy = true
        open = 0.35 * bell(q)
      } else if (a === 'oops') {
        // Sheepish: hands fly to his cheeks, brows go up and worried, and he shrinks a little into his shoulders.
        const on = smooth(span(q, 0, 0.18)) * (1 - smooth(span(q, 0.82, 1)))
        const peek = wobble(span(q, 0.18, 0.5), 2)
        armL = lerp(armL, 152 + peek * 5, on)
        armR = lerp(armR, 152 + peek * 5, on)
        shL = shR = -10 * on
        sx -= 0.04 * on
        sy -= 0.07 * on
        headY += 9 * on
        head += Math.sin(q * Math.PI * 4) * 3 * on
        browTilt += 18 * on
        browY -= 7 * on
        blush = 1 + 0.25 * on
        squint = 1 - 0.2 * on
        open = 0.16 * on
        wag = -8 * on + Math.sin(q * Math.PI * 6) * 3
        curl = -10 * on
        grip = 1 - on
      } else if (a === 'run') {
        const s = Math.sin(q * Math.PI * 2 * 2)
        const b = Math.abs(s)
        lift = b * 14
        sy += (0.5 - b) * 0.08
        sx -= (0.5 - b) * 0.05
        lean += 7
        legL = s * 34
        legR = -s * 34
        armL = 20 - s * 45
        armR = 20 + s * 45
        shL = shR = -6
        head -= s * 2
        headY += (1 - b) * 4
        open = 0.4
        happy = false
        gaze = 1
        // Tail streams: stretched out behind, whipping with each step.
        wag = 16 + Math.sin(q * Math.PI * 8) * 12
        curl = -14
        grip = 0.4
      } else if (a === 'point') {
        // Pulls the arm back for a beat, then flings it out to the side and holds ("there's a gap!").
        const back = bell(span(q, 0, 0.16))
        const ext = smooth(span(q, 0.08, 0.3)) * (1 - smooth(span(q, 0.86, 1)))
        const pop = bell(span(q, 0.2, 0.42))
        armR = lerp(armR, 106, ext) - back * 14 + pop * 10
        armLen = 1 + 0.22 * ext
        shR = -20 * ext
        head += 7 * ext
        headY -= 2 * ext
        lean += 4 * ext - back * 2
        browY -= 5 * ext
        browTilt = -3 - 6 * ext
        open = 0.35 * ext
        gaze = ext
        wag = Math.sin(t * 6) * 8 + ext * 6
        grip = 1 - ext
      } else if (a === 'swing') {
        // Reaches up and grabs on, hops off the ground, swings like a pendulum with legs dangling, then lets go and lands.
        const grab = smooth(span(q, 0, 0.16)) * (1 - smooth(span(q, 0.86, 0.96)))
        const crouch = bell(span(q, 0, 0.1))
        const land = wobble(span(q, 0.9, 1), 2)
        const hang = grab * bell(span(q, 0.08, 0.92)) ** 0.5
        swing = Math.sin(q * Math.PI * 2 * 1.5) * 15 * hang
        lift = 26 * grab
        armL = lerp(armL, 142, grab)
        armR = lerp(armR, 142, grab)
        armLen = armLenL = 1 + 0.3 * grab
        shL = shR = -34 * grab
        sy += -crouch * 0.12 + 0.05 * grab - land * 0.1
        sx += crouch * 0.1 - land * 0.0 + land * 0.08
        legL = -swing * 1.3 + 8 * grab
        legR = -swing * 1.3 - 8 * grab
        happy = grab > 0.5
        open = 0.5 * grab
        wag = -swing * 0.9
        curl = 28 * grab
        grip = 1 - grab
      } else if (a === 'giggle') {
        // Hand over his mouth, shoulders bouncing, eyes squeezed shut.
        const on = smooth(span(q, 0, 0.14)) * (1 - smooth(span(q, 0.86, 1)))
        const shake = Math.sin(q * Math.PI * 16) * on
        armR = lerp(armR, -140, on)
        shR = -6 * on
        headY += Math.abs(shake) * -5 + 2 * on
        sy += shake * 0.02
        sx -= shake * 0.015
        head += 5 * on + shake * 3
        lean += shake * 1.5
        happy = on > 0.3
        open = 0.3 * on
        blush = 1 + 0.2 * on
        wag = Math.sin(t * 14) * 12 * on
        grip = 1 - on
      }

      // Holding something: both hands come in front of the belly.
      const g = m.grip + (Math.min(1, grip) - m.grip) * Math.min(1, f.dt * 14)
      m.grip = g
      const hold = m.holding ? g : 0
      if (hold > 0.001) {
        armL = lerp(armL, -12, hold)
        armR = lerp(armR, -12, hold)
      }

      // Ears, tuft and tail follow through: they lag when he rises or turns and flop when he lands.
      const dt = Math.max(f.dt, 1 / 120)
      const v = (lift - m.prevLift) / dt
      m.prevLift = lift
      const hv = (head - m.prevHead) / dt
      m.prevHead = head
      const drive = Math.max(-16, Math.min(22, -v * 0.05))
      const eL = Math.max(-14, Math.min(32, m.earL.step(2 + drive * 0.6 + earPerk - hv * 0.05 - (head - lean) * 0.3, f.dt)))
      const eR = Math.max(-14, Math.min(32, m.earR.step(2 + drive * 0.6 + earPerk + hv * 0.05 + (head + lean) * 0.3, f.dt)))
      const tf = Math.max(-40, Math.min(40, m.tuft.step(-hv * 0.06 + drive * 0.8 - lean * 0.5, f.dt)))
      // Each tail segment chases the one before it, a little later: a whip.
      const drv = wag - v * 0.04 + lean * 0.6
      const s1 = m.t1.step(drv, f.dt)
      const s2 = m.t2.step(s1, f.dt)
      const s3 = m.t3.step(s2, f.dt)
      const s4 = m.t4.step(s3, f.dt)
      const c = curl + Math.sin(t * 1.7) * 4
      const s5 = m.t5.step(s4, f.dt)
      const rot = TAIL_REST.map((r0, i) => {
        const base = [s1 * 0.5, (s2 - s1) * 0.8 - c * 0.2, (s3 - s2) * 0.9 - c * 0.3, (s4 - s3) - c * 0.4, (s5 - s4) * 0.9 - c * 0.5][Math.min(i, 4)]
        return r0 + (i < 5 ? base : (s5 - s4) * 0.35 - c * 0.35)
      })
      let tx = 250
      let ty = 404
      let ang = 0
      const pts: [number, number][] = [[tx, ty]]
      for (let i = 0; i < rot.length; i++) {
        ang += rot[i]
        tx += Math.cos((ang * Math.PI) / 180) * TAIL_LEN[i]
        ty += Math.sin((ang * Math.PI) / 180) * TAIL_LEN[i]
        pts.push([tx, ty])
      }
      const mid = (i: number) => `${((pts[i][0] + pts[i + 1][0]) / 2).toFixed(1)} ${((pts[i][1] + pts[i + 1][1]) / 2).toFixed(1)}`
      let td = `M${pts[0][0]} ${pts[0][1]} L${mid(0)}`
      for (let i = 1; i < pts.length - 1; i++) td += ` Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mid(i)}`
      td += ` L${pts[pts.length - 1][0].toFixed(1)} ${pts[pts.length - 1][1].toFixed(1)}`
      setA(p.tailShade, 'd', td)
      setA(p.tailFill, 'd', td)

      setT(p.root, `translate(0 ${-lift}) rotate(${swing} 200 -70) translate(200 468) rotate(${lean}) scale(${sx} ${sy}) translate(-200 -468)`)
      setT(p.shadow, `translate(200 470) scale(${1 - Math.min(0.5, lift / 200)})`)
      setT(p.head, `translate(0 ${headY}) rotate(${head} 200 240)`)
      setT(p.tuft, `translate(200 58) rotate(${tf}) translate(-200 -58)`)
      setT(p.earL, `translate(92 172) rotate(${eL})`)
      setT(p.earR, `translate(308 172) scale(-1 1) rotate(${eR})`)
      const bend = (ang: number) => {
        const w = (1 - smooth(span(ang, 30, 90))) * (1 - smooth(span(-ang, 30, 100)))
        return -70 * w - 14 * (1 - w)
      }
      setT(p.foreL, `translate(0 46) rotate(${bend(armL)})`)
      setT(p.foreR, `translate(0 46) rotate(${bend(armR)})`)
      setT(p.armL, `translate(${154 + shL * 0.2} ${300 + shL}) rotate(${armL}) scale(1 ${armLenL})`)
      setT(p.armR, `translate(${246 - shR * 0.2} ${300 + shR}) scale(-1 1) rotate(${armR}) scale(1 ${armLen})`)
      setT(p.legL, `translate(166 408) rotate(${legL})`)
      setT(p.legR, `translate(234 408) rotate(${-legR})`)
      show(p.finger, a === 'point' && armLen > 1.08)
      show(p.held, hold > 0.05)
      setT(p.held, `translate(200 ${352 + breathe}) scale(${(0.4 + hold * 0.6) * 1.35})`)
      setT(p.browL, `translate(0 ${browY}) rotate(${-browTilt} 156 138)`)
      setT(p.browR, `translate(0 ${browY}) rotate(${browTilt} 244 138)`)
      setT(p.blushL, `translate(126 208) scale(${blush})`)
      setT(p.blushR, `translate(274 208) scale(${blush})`)

      const lx = f.look.x + gaze * 1.2
      for (const [eye, openG, arc, pupil, shine, x] of [
        [p.eyeL, p.openL, p.happyL, p.pupilL, p.shineL, 158],
        [p.eyeR, p.openR, p.happyR, p.pupilR, p.shineR, 242],
      ] as const) {
        setT(eye, `translate(${x} 168) scale(1 ${happy ? 1 : f.blink * squint})`)
        show(openG, !happy)
        show(arc, happy)
        setT(pupil, `translate(${Math.max(-1.3, Math.min(1.3, lx)) * 3.4} ${f.look.y * 3.4})`)
        setT(shine, `translate(${lx * 1.2} ${f.look.y * 1.2})`)
      }

      const mo = Math.min(1, Math.max(open, f.mouth * 1.15))
      if (mo > 0.05) {
        const w = 13 + mo * 6
        setA(p.mouth, 'd', `M${200 - w} 209 Q200 213 ${200 + w} 209 Q${200 + w * 0.85} ${210 + 26 * mo} 200 ${212 + 26 * mo} Q${200 - w * 0.85} ${210 + 26 * mo} ${200 - w} 209Z`)
        setA(p.tongueOpen, 'd', `M190 ${207 + 22 * mo} Q200 ${199 + 16 * mo} 210 ${207 + 22 * mo} Q208 ${211 + 26 * mo} 200 ${211 + 26 * mo} Q192 ${211 + 26 * mo} 190 ${207 + 22 * mo}Z`)
      } else {
        setA(p.mouth, 'd', '')
        setA(p.tongueOpen, 'd', '')
      }
      show(p.smile, mo <= 0.05)
    },
  })

  const clip = (name: keyof typeof CLIPS) => ({ clipPath: `url(#${id}-${name})` })

  const leg = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'legL' : 'legR')}>
      <path fill={FUR} d={LEG} />
      <g {...clip('leg')}>
        <path fill={FUR_SHADE} d="M12 -30 C18 0 16 30 8 60 H40 V-30Z" />
        <path fill={FUR_SHADE} d="M-40 -30 H40 V26 Q0 40 -40 26Z" />
      </g>
      <path fill={CREAM} d={FOOT} />
      <g {...clip('foot')}>
        <path fill={CREAM_SHADE} d="M12 26 C22 40 22 52 14 58 Q0 62 -34 59 V70 H40 V26Z" />
      </g>
      <path {...line(3, CREAM_DEEP)} d="M-11 53 V60 M1 54 V61 M13 53 V60" />
    </g>
  )
  const arm = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'armL' : 'armR')}>
      <path fill={FUR} d={UPPER} />
      <g {...clip('upper')}>
        <path fill={FUR_SHADE} d="M12 -26 C24 0 17 38 4 74 H40 V-26Z" />
        <path fill={FUR_LIGHT} d="M-20 -14 C-14 4 -17 28 -27 46 H-40 V-14Z" />
      </g>
      <g ref={part(s === 'L' ? 'foreL' : 'foreR')}>
        {s === 'R' && <path ref={part('finger')} fill={FUR} d="M-8 40 C-8 62 -6 76 0 76 C6 76 8 62 8 40Z" />}
        <path fill={FUR} d={FORE} />
        <g {...clip('fore')}>
          <path fill={FUR_SHADE} d="M24 -10 C14 6 14 22 16 34 C17 46 10 52 0 62 H40 V-10Z" />
        </g>
        <path {...line(3)} d="M-9 43 L-10 53 M9 43 L10 53" />
      </g>
    </g>
  )
  const ear = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'earL' : 'earR')}>
      <ellipse fill={FUR} cx="-18" cy="0" rx="36" ry="39" />
      <path fill={FUR_SHADE} d="M-34 35 C-6 44 18 26 18 0 C18 -22 2 -40 -20 -39 C-8 -20 -10 22 -34 35Z" />
      <ellipse fill={CREAM_SHADE} cx="-20" cy="2" rx="21" ry="25" />
      <path fill={CREAM} d="M-20 27 C-32 27 -41 16 -41 2 C-41 -12 -32 -23 -20 -23 C-32 -10 -32 14 -20 27Z" />
    </g>
  )
  const item =
    holding === 'dumpling' ? (
      <g>
        <path fill="#FFF6E8" d={DUMPLING} />
        <g {...clip('dumpling')}>
          <path fill="#EDBF90" d="M18 -34 C30 -8 22 8 -2 11 C-18 13 -30 10 -40 4 V30 H44 V-34Z" />
        </g>
        <path {...line(3, '#D59C68')} d="M-4 -28 Q-13 -14 -20 0 M2 -28 Q0 -12 -1 4 M8 -27 Q17 -14 22 -1" />
      </g>
    ) : holding ? (
      <g>
        <rect x="-34" y="-21" width="68" height="42" rx="8" fill={holding} />
        <path fill="#6B1F45" opacity="0.2" d="M-34 9 H22 V-21 H26 Q34 -21 34 -13 V13 Q34 21 26 21 H-26 Q-34 21 -34 13Z" />
        <path fill="#fff" opacity="0.35" d="M-34 -9 V-13 Q-34 -21 -26 -21 H22 V-15 H-24 Q-28 -15 -28 -9Z" />
        <path {...line(3, '#6B1F45')} d="M-4 -20 V0 M-33 0 H33 M12 0 V20" opacity="0.28" />
      </g>
    ) : null
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Hou Hou' : undefined} style={{ height, overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <defs>
        {Object.entries(CLIPS).map(([name, d]) => (
          <clipPath key={name} id={`${id}-${name}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <ellipse ref={part('shadow')} rx="100" ry="12" fill="#6E3B24" opacity="0.16" />
      <g ref={part('root')}>
        <path ref={part('tailShade')} fill="none" stroke={FUR_SHADE} strokeWidth={TAIL_W} strokeLinecap="round" strokeLinejoin="round" />
        <g transform="translate(-2.5 -4)">
          <path ref={part('tailFill')} fill="none" stroke={FUR} strokeWidth={TAIL_W - 9} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <g ref={part('body')}>
          {leg('L')}
          {leg('R')}
          <path fill={FUR} d={TORSO} />
          <g {...clip('torso')}>
            <path fill={FUR_SHADE} d="M240 230 C252 330 246 396 206 416 C186 426 160 426 130 416 V440 H280 V230Z" />
            <path fill={FUR_SHADE} d="M130 230 H270 V304 Q200 346 130 304Z" />
            <path fill={FUR_DEEP} opacity="0.75" d="M130 230 H270 V286 Q200 338 130 286Z" />
          </g>
          <ellipse fill={CREAM_SHADE} cx="200" cy="358" rx="43" ry="54" />
          <path fill={CREAM} d="M200 304 C226 304 236 330 234 356 C232 388 214 404 190 410 C168 402 157 382 157 358 C157 328 176 304 200 304Z" />
          <path {...line(3, CREAM_DEEP)} d="M198 388 Q202 394 198 400" />
        </g>
        <g ref={part('head')}>
          {ear('L')}
          {ear('R')}
          <path fill={FUR} d={HEAD} />
          <g {...clip('head')}>
            <path fill={FUR_SHADE} d="M276 50 C312 110 322 176 288 212 C250 250 130 254 40 208 V300 H360 V50Z" />
            <path fill={FUR_LIGHT} d="M84 128 C94 86 134 60 180 56 C146 70 112 92 98 128 C94 136 84 138 84 128Z" />
          </g>
          <g ref={part('tuft')}>
            <path fill={FUR} d={TUFT} />
            <g {...clip('tuft')}>
              <path fill={FUR_SHADE} d="M193 0 C203 20 204 36 199 56 C206 52 210 46 210 40 L216 0Z M236 14 C233 34 226 48 212 60 C224 60 233 57 236 50 L250 40 V14Z M160 30 C169 40 172 50 170 60 C176 56 179 50 179 45 L182 34Z" />
            </g>
          </g>
          <g transform="translate(200 170) scale(1.08 1) translate(-200 -170)">
            <path fill={CREAM} d={FACE_RING} />
            <g {...clip('ring')}>
              <path fill={CREAM_SHADE} d="M296 130 C300 200 262 240 200 241 C150 240 112 220 96 190 V260 H310 V130Z" />
            </g>
            <path fill={SKY} d={MASK} />
            <path fill={SKY_SHADE} d="M116 190 C124 218 158 234 200 234 C242 234 286 210 286 172 C282 200 250 222 200 224 C158 222 130 212 116 190Z" />
          </g>
          <ellipse fill={CREAM} cx="200" cy="208" rx="46" ry="30" />
          <ellipse ref={part('blushL')} fill={PINK} rx="21" ry="13" />
          <ellipse ref={part('blushR')} fill={PINK} rx="21" ry="13" />
          {(['L', 'R'] as const).map((s) => (
            <g key={s}>
              <path ref={part(s === 'L' ? 'browL' : 'browR')} {...line(4.5, BROWN)} d={s === 'L' ? 'M140 142 Q158 130 174 140' : 'M226 140 Q242 130 260 142'} />
              <g ref={part(s === 'L' ? 'eyeL' : 'eyeR')}>
                <g ref={part(s === 'L' ? 'openL' : 'openR')}>
                  <ellipse fill="#fff" rx="25" ry="28" />
                  <g ref={part(s === 'L' ? 'pupilL' : 'pupilR')}>
                    <ellipse fill={BROWN} rx="20" ry="24" cx={s === 'L' ? 1 : -1} cy="1" />
                    <g ref={part(s === 'L' ? 'shineL' : 'shineR')}>
                      <circle fill="#fff" cx="-4" cy="-9" r="7.5" />
                      <circle fill="#fff" cx="7" cy="8" r="3.4" />
                    </g>
                  </g>
                </g>
                <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(5, BROWN)} d="M-20 6 Q0 -18 20 6" />
              </g>
            </g>
          ))}
          <g ref={part('nose')}>
            <ellipse cx="200" cy="192" rx="18.5" ry="12.5" fill={SKY_DEEP} />
            <ellipse cx="198" cy="189" rx="15" ry="8.5" fill={SKY_SHADE} />
            <circle cx="193" cy="193" r="2.8" fill={BROWN} />
            <circle cx="207" cy="193" r="2.8" fill={BROWN} />
          </g>
          <path ref={part('mouth')} fill="#8E3432" d="" />
          <path ref={part('tongueOpen')} fill={TONGUE} d="" />
          <g ref={part('smile')}>
            <path {...line(3.6, BROWN)} d="M184 210 Q200 224 216 210" />
          </g>
        </g>
        {arm('L')}
        {arm('R')}
        <g ref={part('held')}>{item}</g>
      </g>
    </svg>
  )
})

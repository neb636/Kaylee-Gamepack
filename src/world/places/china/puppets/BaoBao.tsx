// Bao Bao, a baby giant panda girl from Sichuan: a layered SVG puppet, drawn by hand. Her sticker
// (assets/baobao.webp) is a still of this puppet: after changing her look, retake it with scripts/puppet-still.mjs.
// She sits with her feet toward us. Parts move every frame: ears and bow on springs (they lag and flop), breathing, blinks,
// eyes that follow her finger, a mouth that opens with her voice, a chewing jaw, and paws that wave, hug and climb.
//
//   <BaoBao ref={bao} height="40vh" />                    await bao.current?.play('munch')
//   <BaoBao ref={bao} bamboo />                           she hugs a piece of bamboo (it lifts to her mouth on 'munch')
//   <BaoBao ref={bao} hold={<g>...</g>} />               anything else she hugs (viewBox 400x480 units; drawn over her belly, under her paws)
//   <BaoBao ref={bao} front={<g>...</g>} peek={-120} hugHalf={60} />
//                                                         something she hugs from behind, like a bamboo pole (viewBox units; drawn over
//                                                         all of her but her paws, which curl round its edges), with her head leaning out
//                                                         120 units to the left to peek around it (eases in and out); hugHalf = half the
//                                                         pole's width, so her paws find its edges
//   <BaoBao ref={bao} rollBy={260} />                    'roll' tumbles her 260 viewBox units to the right (negative = left) and she
//                                                         stays there; set rollBy back to 0 (and move her wrapper) to reset. 0 = roll in place.
import { forwardRef, useId, useState, type CSSProperties, type ReactNode } from 'react'
import { bell, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { EYE, INK, inkPass, line, useInk } from './ink'

export const BAOBAO_ACTIONS: Record<string, number> = { wave: 1.4, cheer: 1.2, hop: 0.8, nod: 0.7, shake: 0.9, wiggle: 0.8, munch: 1.6, sneeze: 1.7, roll: 1.5, climb: 1.6 }

type Part =
  | 'root' | 'shadow' | 'head' | 'earL' | 'earR' | 'bow' | 'face' | 'legL' | 'legR' | 'armL' | 'armR' | 'padsL' | 'padsR'
  | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'irisL' | 'irisR' | 'nose' | 'mouth' | 'tongue' | 'clip' | 'mouthG' | 'smile'
  | 'blushL' | 'blushR' | 'bamboo' | 'puff' | 'front' | 'capL' | 'capR'

const BLUSH = '#F9B0B4'
const DARK = '#45261A'
/** The one lighter step on her dark fur: inner ears, the sheen on her arms and feet. */
const DARK_SOFT = '#63392A'
const CREAM = '#FDF1DC'
/** The one shade step on her cream fur (under her chin, under her tummy) and the brighter fluff of muzzle and tummy. */
const CREAM_SHADE = '#F4DCC0'
const FLUFF = '#FFFAF0'
const IRIS = '#7A4326'
const LASH = '#9A6A52'
const PAD = '#FFA3B8'
const PAD_LIGHT = '#FFC4D2'
const BOW = '#FFA3B8'
const BOW_DARK = '#F27F9C'
const BOW_LIGHT = '#FFC4D2'
const MOUTH_IN = '#9B2D3A'
const TONGUE_PINK = '#F7808F'
const GREEN = '#9CD98C'
const GREEN_DARK = '#6DBB73'

// Widest at the shoulder, so a raised arm grows out of her body instead of floating beside it.
const ARM = 'M-26 4 C-26 -24 26 -24 26 4 C26 26 24 44 24 64 C24 100 -24 100 -24 64 C-24 44 -26 26 -26 4Z'
// Her dark shoulders: broad enough that both shoulder pivots sit inside them in every pose.
// The end of her arm, curled over the front of something she hugs from behind (in the arm's own units: the tip is at y≈92).
const PAW_CAP = 'M-24 64 C-25 48 -12 42 0 42 C12 42 25 48 24 64 C24 100 -24 100 -24 64Z'
const SHOULDERS = 'M200 284 C256 284 304 292 314 326 C322 366 290 402 200 402 C110 402 78 366 86 326 C96 292 144 284 200 284Z'
const LEG = 'M0 -56 C30 -56 52 -30 52 2 C52 36 28 58 0 58 C-28 58 -52 36 -52 2 C-52 -30 -30 -56 0 -56Z'
const EAR = 'M0 -68 C26 -68 46 -50 46 -28 C46 -6 26 8 0 8 C-26 8 -46 -6 -46 -28 C-46 -50 -26 -68 0 -68Z'
// Her head: smooth and round, widest low at her cheeks, with a tuft on top.
const HEAD = 'M200 58 C270 58 322 98 334 160 C340 190 346 205 346 222 C346 270 286 298 200 298 C114 298 54 270 54 222 C54 205 60 190 66 160 C78 98 130 58 200 58Z'
const TUFT = 'M184 66 C184 50 192 40 202 34 C200 44 204 50 210 50 C212 44 219 40 227 40 C221 48 220 58 222 68Z'
const CHIN_SHADE = 'M70 256 C96 286 146 298 200 298 C254 298 304 286 330 256 C300 276 252 284 200 284 C148 284 100 276 70 256Z'
const PATCH = 'M0 -46 C24 -48 42 -24 40 6 C38 36 14 52 -8 46 C-34 40 -40 14 -34 -10 C-30 -34 -14 -45 0 -46Z'
const BOWS = 'M0 0 C-2 -30 22 -48 46 -40 C64 -30 62 -2 46 10 C30 20 10 12 0 0Z M0 0 C2 30 -22 48 -46 40 C-64 30 -62 2 -46 -10 C-30 -20 -10 -12 0 0Z'

/**
 * Optional clothes, all in the 400x480 viewBox and moving with the part they sit on: `head` (hats, scarf; drawn inside the
 * head group, so it turns and bobs with her), `body` (ring, coat; over her legs and belly, under her paws), `arm` (mittens;
 * drawn in each arm's own coordinates: shoulder at 0,0, paw pads near y=78, and it is mirrored for the right arm), `face`
 * (glasses; drawn over her eyes and moving with them as she looks around).
 * Another panda is this rig in other clothes (puppets/NaiNai.tsx): `voice` is whose clips move the mouth, `plain` leaves
 * off Bao Bao's own bow and tuft, `name` is what a screen reader calls her.
 */
export interface BaoBaoWear {
  head?: ReactNode
  body?: ReactNode
  arm?: ReactNode
  face?: ReactNode
}

/** Bao Bao the baby panda. Actions: wave, cheer, hop, nod, shake, wiggle, munch, sneeze, roll, climb. Voice: baobao. */
export const BaoBao = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; flip?: boolean; onTap?: () => void; bamboo?: boolean; hold?: ReactNode; front?: ReactNode; peek?: number; hugHalf?: number; rollBy?: number; wear?: BaoBaoWear; voice?: string; plain?: boolean; name?: string }>(function BaoBao({ height, style, flip, onTap, bamboo, hold, front, peek = 0, hugHalf = 60, rollBy = 0, wear, voice = 'baobao', plain, name = 'Bao Bao' }, ref) {
  const [m] = useState(() => ({ earL: spring(150, 9), earR: spring(150, 9), bow: spring(120, 7), prevY: 0, peek: 0, rolled: false, lastAction: null as string | null, rollFrom: 0 }))
  const ink = useInk<Part>()
  const clipId = useId().replace(/:/g, '')
  const rollRef = useState(() => ({ by: 0 }))[0]
  rollRef.by = rollBy
  const peekRef = useState(() => ({ to: 0, half: 60, front: false }))[0]
  peekRef.to = peek
  peekRef.half = hugHalf
  peekRef.front = !!front
  const { svg, part } = usePuppet<Part>(ref, {
    voice,
    actions: BAOBAO_ACTIONS,
    eyes: [200, 196],
    reach: [200, 240],
    frame: (f, p) => {
      const { t, p: q, action: a } = f
      const breathe = Math.sin(t * 2.2)
      let sx = 1 - breathe * 0.007
      let sy = 1 + breathe * 0.012
      let lift = 0
      let lean = 0
      let rot = 0
      let tx = 0
      let head = Math.sin(t * 0.8) * 2 + f.look.x * 3
      let headY = breathe * 1.2
      let armL = -50 + Math.sin(t * 2.2) * 2
      let armR = -50 + Math.sin(t * 2.2 + 0.6) * 2
      let shL = 0
      let shR = 0
      let legL = 0
      let legR = 0
      let happy = false
      let open = 0.42
      let eyeS = 1
      let noseS = 1
      let earPerk = 0
      let bowKick = 0
      let cheek = 0
      let bx = 0 // bamboo pose: 0 = hugged, 1 = at her mouth
      let bob = 0
      let puff = 0
      let lookUp = 0
      let bodyS = 1

      // Talking: little head bobs with her syllables.
      head += Math.sin(t * 11) * f.mouth * 2.5
      headY -= f.mouth * 3

      if (a !== m.lastAction) {
        if (a === 'roll') m.rollFrom = m.rolled ? rollRef.by : 0
        m.lastAction = a
      }

      if (a === 'hop' || a === 'cheer') {
        const cheer = a === 'cheer'
        const k = cheer ? (q < 0.5 ? q / 0.5 : (q - 0.5) / 0.5) : q
        const crouch = bell(span(k, 0, 0.24))
        const air = bell(span(k, 0.24, 0.72))
        const land = wobble(span(k, 0.72, 1), 2)
        sx += crouch * 0.12 - air * 0.06 + land * 0.1
        sy += -crouch * 0.15 + air * 0.11 - land * 0.12
        lift = air * (cheer ? 44 : 60)
        headY += crouch * 10 - air * 4
        const up = cheer ? smooth(span(q, 0, 0.1)) * (1 - smooth(span(q, 0.9, 1))) : air * 0.8 + crouch * 0.25
        armL = lerp(armL, cheer ? 152 + Math.sin(q * Math.PI * 8) * 14 : 100, up)
        armR = lerp(armR, cheer ? 152 + Math.sin(q * Math.PI * 8 + 1) * 14 : 100, up)
        shL = shR = -16 * up
        legL = -crouch * 8 + air * 22
        legR = -legL
        open = cheer ? 0.7 : 0.55
        happy = cheer || air > 0.3
      } else if (a === 'wave') {
        const up = smooth(span(q, 0, 0.16)) * (1 - smooth(span(q, 0.84, 1)))
        armR = lerp(armR, 146 + Math.sin(q * Math.PI * 7) * 20, up)
        shR = -24 * up
        head += up * 6
        lean -= up * 3
        open = 0.35 + up * 0.35
        happy = up > 0.6 && q > 0.2 && q < 0.8
      } else if (a === 'nod') {
        const n = Math.abs(Math.sin(q * Math.PI * 2)) * bell(q)
        headY += n * 15
        head += n * 3
        sy -= n * 0.03
        happy = q > 0.15 && q < 0.85
        open = 0.35
      } else if (a === 'shake') {
        head += Math.sin(q * Math.PI * 6) * 13 * bell(q)
        earPerk = -8 * bell(q)
        open = 0.08
        eyeS = 1 - bell(q) * 0.25
      } else if (a === 'wiggle') {
        const w = Math.sin(q * Math.PI * 6) * bell(q)
        lean += w * 8
        sx += Math.abs(w) * 0.04
        headY += Math.abs(w) * 4
        legL = w * 18
        legR = w * 18
        armL += w * 8
        armR += w * 8
        head -= w * 4
        happy = true
        open = 0.6
      } else if (a === 'munch') {
        const ext = smooth(span(q, 0, 0.12)) * (1 - smooth(span(q, 0.88, 1)))
        const c = Math.abs(Math.sin(q * Math.PI * 2 * 3.5)) * ext
        bx = ext
        armL = lerp(armL, -138 - c * 6, ext)
        armR = lerp(armR, -138 - c * 6, ext)
        shL = shR = -3 * ext
        happy = ext > 0.4
        open = lerp(open, 0.08 + c * 0.42, ext)
        bob = c
        headY += c * 6 * ext
        cheek = ext * (0.4 + c * 0.6)
        sx += c * 0.012
        sy -= c * 0.014
        head += Math.sin(q * Math.PI * 7) * 2 * ext
        earPerk += c * 6
      } else if (a === 'sneeze') {
        const build = smooth(span(q, 0, 0.52))
        const snap = smooth(span(q, 0.52, 0.6))
        const rec = smooth(span(q, 0.66, 1))
        const ah = (1 - Math.cos(span(q, 0, 0.5) * Math.PI * 6)) / 2 // three "ah" pulses
        const back = build * (1 - snap)
        const fwd = snap * (1 - rec)
        headY += -back * 12 + fwd * 24
        head += back * -3 + Math.sin(q * 60) * 1.2 * back
        lean += fwd * 3 - back * 2
        sy += back * 0.03 - fwd * 0.12 + wobble(span(q, 0.62, 0.95), 2) * 0.05
        sx += -back * 0.02 + fwd * 0.1 - wobble(span(q, 0.62, 0.95), 2) * 0.04
        lift = wobble(span(q, 0.56, 0.75), 1.2) * 6 * snap
        eyeS = 1 - 0.85 * Math.max(build * (1 - snap) * 0.8 + fwd, 0)
        happy = false
        open = back * (0.25 + ah * 0.45) + fwd * 0.95 + (1 - back - fwd) * 0.3
        noseS = 1 + (ah * 0.18 + fwd * 0.3) * (1 - snap * 0.3)
        earPerk = back * 6 + fwd * 14
        bowKick = fwd * 30
        armL = lerp(armL, -28, back * 0.7)
        armR = lerp(armR, -28, back * 0.7)
        puff = smooth(span(q, 0.56, 0.7)) * (1 - smooth(span(q, 0.7, 0.86)))
        happy = q > 0.84 && q < 0.98
      } else if (a === 'roll') {
        const anti = bell(span(q, 0, 0.18))
        const spin = span(q, 0.16, 0.74)
        const air = bell(spin)
        const land = wobble(span(q, 0.74, 1), 2)
        const dir = rollRef.by < 0 ? -1 : 1
        const ease = smooth(spin)
        rot = dir * 360 * ease
        tx = lerp(m.rollFrom, rollRef.by, ease)
        lift = air * 34
        // Anticipation: lean back and squash; then tuck into a ball; squash on landing.
        lean -= dir * anti * 9
        sy += -anti * 0.1 + land * -0.14
        sx += anti * 0.08 + land * 0.13
        bodyS = 1 - air * 0.06
        const tuck = air
        armL = lerp(armL, -70, tuck)
        armR = lerp(armR, -70, tuck)
        legL = -tuck * 26
        legR = tuck * 26
        headY += tuck * 16
        head += 0
        eyeS = 1
        happy = spin > 0.05 && spin < 0.95
        open = 0.7
        earPerk = tuck * 8
      } else if (a === 'climb') {
        const ph = q * Math.PI * 2 * 2 // two pulls
        const pull = Math.sin(ph)
        const ext = smooth(span(q, 0, 0.1)) * (1 - smooth(span(q, 0.9, 1)))
        const uL = pull > 0 ? pull : 0
        const uR = pull < 0 ? -pull : 0
        armL = lerp(armL, 158 - uL * 22 + (uR > 0 ? 14 : 0), ext)
        armR = lerp(armR, 158 - uR * 22 + (uL > 0 ? 14 : 0), ext)
        shL = -20 * ext - uL * 20 * ext
        shR = -20 * ext - uR * 20 * ext
        legL = ext * (24 + uR * 24)
        legR = ext * (24 + uL * 24)
        lift = Math.abs(Math.sin(ph / 2)) * 8 * ext
        lean += pull * 3.5 * ext
        headY -= 6 * ext
        lookUp = ext
        open = 0.25 + Math.abs(pull) * 0.25
        sy += -Math.abs(pull) * 0.02
        earPerk = pull * 4
      }

      // Peeking round something she hugs from behind: her head leans out sideways and tilts, her body slides partway out
      // (so a shoulder, an arm and a leg show beside the pole), and her arms reach round behind it so her paws curl over
      // its edges: the paw on the side she peeks hugs low, the other grips high, swapping a little with each pull.
      m.peek += (peekRef.to - m.peek) * Math.min(1, f.dt * 6)
      const pk = m.peek
      const hug = Math.min(1, Math.abs(pk) / 100)
      let reachL = 1
      let reachR = 1
      let offL = 0
      let offR = 0
      if (hug > 0) {
        const pull = a === 'climb' ? Math.sin(q * Math.PI * 4) : Math.sin(t * 1.6) * 0.3
        const side = pk < 0 ? 1 : -1
        tx += pk * 0.4
        lean += -side * 4 * hug
        const hw = peekRef.half
        // Where the pole's edge (`e` from its middle, on screen) is at height y in her body's own units, through her lift,
        // sway and squash (the root transform; the pole itself stays still on screen).
        const lr = (lean * Math.PI) / 180
        const edgeX = (e: number, y: number) => 200 + (e - tx + sy * (y - 468) * Math.sin(lr)) / (sx * Math.cos(lr))
        const lowY = 372 + pull * 10
        const highY = 244 - pull * 14
        // Each paw (its tip ~68 units down the arm) lands just over the pole's edge; the arm stretches a little to get there.
        const aim = (sx0: number, tx0: number, ty: number, mirror: boolean) => {
          const dx = tx0 - sx0
          const dy = ty - 316
          return { a: (Math.atan2(mirror ? dx : -dx, dy) * 180) / Math.PI, reach: Math.min(1.35, Math.max(0.85, Math.hypot(dx, dy) / 68)) }
        }
        // The far arm (on the side away from her peek) would start behind the pole: its shoulder moves out just past the
        // pole's edge, so the arm shows coming round from behind before its paw curls over the front.
        const farL = side < 0 ? edgeX(-hw - 16, 316) - 108 : 0
        const farR = side > 0 ? edgeX(hw + 16, 316) - 292 : 0
        offL = lerp(0, farL, hug)
        offR = lerp(0, farR, hug)
        const yL = side > 0 ? lowY : highY
        const yR = side > 0 ? highY : lowY
        const L = aim(108 + farL, edgeX(-hw + 12, yL), yL, false)
        const R = aim(292 + farR, edgeX(hw - 12, yR), yR, true)
        armL = lerp(armL, L.a, hug)
        armR = lerp(armR, R.a, hug)
        reachL = lerp(1, L.reach, hug)
        reachR = lerp(1, R.reach, hug)
        shL = lerp(shL, 0, hug)
        shR = lerp(shR, 0, hug)
      }

      // Springs: ears and bow lag behind whatever the body just did, then flop back.
      const dt = Math.max(f.dt, 1 / 120)
      const y = -lift + headY * 0.6
      const v = (y - m.prevY) / dt
      m.prevY = y
      const drive = Math.max(-16, Math.min(22, v * 0.03))
      const eL = Math.max(-14, Math.min(46, m.earL.step(2 + drive + earPerk + (head - lean) * 0.5, f.dt)))
      const eR = Math.max(-14, Math.min(46, m.earR.step(2 + drive + earPerk - (head + lean) * 0.5, f.dt)))
      const bw = m.bow.step(drive * 1.3 + bowKick + (head + lean) * 0.9, f.dt)

      // She stays where she rolled (rollBy) until the parent resets it.
      if (a === 'roll' && q >= 1) m.rolled = true
      if (a !== 'roll') {
        if (rollRef.by === 0) m.rolled = false
        else if (m.rolled) tx = rollRef.by
      }

      setT(p.root, `translate(${tx} ${-lift}) translate(200 330) rotate(${rot}) scale(${bodyS}) translate(-200 -330) translate(200 468) rotate(${lean}) scale(${sx} ${sy}) translate(-200 -468)`)
      // What she hugs from behind stays put on screen: undo her body's sway, lift and squash for it.
      setT(p.front, `translate(200 468) scale(${1 / sx} ${1 / sy}) rotate(${-lean}) translate(-200 -468) translate(200 330) scale(${1 / bodyS}) rotate(${-rot}) translate(-200 -330) translate(${-tx} ${lift})`)
      setT(p.shadow, `translate(${200 + tx} 472) scale(${1 - Math.min(0.5, lift / 160)})`)
      setT(p.head, `translate(${pk * 0.6} ${headY + Math.abs(pk) * 0.12}) rotate(${head + pk * 0.12} 200 290)`)
      setT(p.earL, `translate(94 126) rotate(${eL})`)
      setT(p.earR, `translate(306 126) scale(-1 1) rotate(${eR})`)
      setT(p.bow, `translate(116 94) scale(0.85) rotate(${-12 + bw})`)
      setT(p.face, `translate(${f.look.x * 5} ${f.look.y * 3.5 - lookUp * 8})`)
      const armLT = `translate(${108 + shL * 0.2 + offL} ${316 + shL}) rotate(${armL}) scale(1 ${reachL})`
      const armRT = `translate(${292 - shR * 0.2 + offR} ${316 + shR}) scale(-1 1) rotate(${armR}) scale(1 ${reachR})`
      setT(p.armL, armLT)
      setT(p.armR, armRT)
      // Hugging from behind, we see the backs of her paws curled over the front: no pads.
      show(p.padsL, armL > 95 && hug < 0.5)
      show(p.padsR, armR > 95 && hug < 0.5)
      setT(p.capL, armLT)
      setT(p.capR, armRT)
      show(p.capL, peekRef.front && hug > 0.3)
      show(p.capR, peekRef.front && hug > 0.3)
      setT(p.legL, `translate(98 412) rotate(${-18 - legL})`)
      setT(p.legR, `translate(302 412) rotate(${18 + legR})`)
      setT(p.nose, `translate(200 214) scale(${noseS}) translate(-200 -214)`)
      for (const [blush, x] of [[p.blushL, 122], [p.blushR, 278]] as const) setT(blush, `translate(${x} 242) scale(${1 + cheek * 0.35} ${1 + cheek * 0.25})`)

      // Bamboo: hugged across her belly, lifted to her mouth while she munches.
      show(p.bamboo, !!bamboo)
      const bxx = lerp(200, 221, bx)
      const byy = lerp(378, 310, bx) + bob * 5
      setT(p.bamboo, `translate(${bxx} ${byy}) rotate(${lerp(-72, -24, bx) + bob * 4})`)

      show(p.puff, puff > 0.02)
      setT(p.puff, `translate(200 ${268 + puff * 22}) scale(${0.4 + puff * 1.2})`)
      if (p.puff) p.puff.style.opacity = String(Math.min(1, puff * 1.6))

      for (const [eye, openG, arc, iris, x, inward] of [
        [p.eyeL, p.openL, p.happyL, p.irisL, 146, 3],
        [p.eyeR, p.openR, p.happyR, p.irisR, 254, -3],
      ] as const) {
        setT(eye, `translate(${x} 196) scale(1 ${happy ? 1 : Math.max(0.06, f.blink * eyeS)})`)
        show(openG, !happy)
        show(arc, happy)
        setT(iris, `translate(${inward + f.look.x * 4} ${f.look.y * 4 - lookUp * 4})`)
      }

      const mo = Math.min(1, Math.max(open, f.mouth * 1.15))
      const w = 28 + mo * 7
      const bot = 236 + 44 * mo
      const drop = 3 + mo * 5
      setA(p.mouth, 'd', `M${200 - w} 234 Q${200 - w * 0.5} ${234 + drop} 200 ${238 + mo * 2} Q${200 + w * 0.5} ${234 + drop} ${200 + w} 234 C${200 + w * 0.9} ${bot - 4} ${200 + 12} ${bot + 2} 200 ${bot + 2} C${200 - 12} ${bot + 2} ${200 - w * 0.9} ${bot - 4} ${200 - w} 234Z`)
      setA(p.clip, 'd', `M${200 - w} 234 Q200 ${240 + mo * 2} ${200 + w} 234 C${200 + w * 0.9} ${bot - 4} ${212} ${bot + 2} 200 ${bot + 2} C188 ${bot + 2} ${200 - w * 0.9} ${bot - 4} ${200 - w} 234Z`)
      setA(p.tongue, 'd', `M${200 - w * 0.75} ${bot - 6} Q200 ${bot - 26 * Math.min(1, mo * 1.3)} ${200 + w * 0.75} ${bot - 6} L${200 + w} ${bot + 6} L${200 - w} ${bot + 6}Z`)
      show(p.mouthG, mo > 0.12)
      show(p.smile, mo <= 0.12)
      ink.sync(p)
    },
  })

  const r = (name: Part, pass: boolean) => (pass ? ink.twin(name) : part(name))

  const arm = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'armL' : 'armR', pass)}>
      <path fill={DARK} d={ARM} />
      {!pass && <ellipse fill={DARK_SOFT} cx="-14" cy="34" rx="5" ry="13" transform="rotate(4 -14 34)" />}
      {!pass && (
        <g ref={part(s === 'L' ? 'padsL' : 'padsR')}>
          {/* Toe beans at her fingertips, the heart pad below them (its point toward her wrist). */}
          <path fill={PAD} d="M0 69 C-6 76 -17 72 -17 61 C-17 51 -6 45 0 43 C6 45 17 51 17 61 C17 72 6 76 0 69Z" />
          <ellipse fill={PAD_LIGHT} cx="6" cy="63" rx="4" ry="3" />
          {[-14, 0, 14].map((x) => (
            <ellipse key={x} fill={PAD} cx={x} cy={x === 0 ? 87 : 82} rx={x === 0 ? 6 : 5.5} ry={x === 0 ? 6.5 : 6} />
          ))}
        </g>
      )}
      {!pass && wear?.arm}
    </g>
  )
  const leg = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'legL' : 'legR', pass)}>
      <path fill={DARK} d={LEG} />
      {!pass && (
        <g transform={`translate(${s === 'L' ? 4 : -4} 0)`}>
          <path fill={DARK_SOFT} d="M-41 -14 C-36 -32 -22 -43 -6 -46 C-18 -38 -28 -28 -33 -12 C-35 -6 -42 -8 -41 -14Z" transform={s === 'L' ? undefined : 'scale(-1 1)'} />
          {/* A heart-shaped sole and three toe beans. */}
          <path fill={PAD} d="M0 0 C8 -9 26 -4 26 12 C26 28 10 38 0 40 C-10 38 -26 28 -26 12 C-26 -4 -8 -9 0 0Z" />
          <ellipse fill={PAD_LIGHT} cx="-10" cy="10" rx="7" ry="5" transform="rotate(-24 -10 10)" />
          {[-23, 0, 23].map((x) => (
            <ellipse key={x} fill={PAD} cx={x} cy={x === 0 ? -27 : -17} rx={x === 0 ? 8.5 : 7.5} ry={x === 0 ? 9.5 : 8.5} transform={`rotate(${x * 0.9} ${x} ${x === 0 ? -27 : -17})`} />
          ))}
        </g>
      )}
    </g>
  )
  const torso = (pass: boolean) => (
    <>
      <path fill={DARK} d={SHOULDERS} />
      <ellipse fill={CREAM} cx="200" cy="394" rx="92" ry="75" />
      {!pass && (
        <>
          <path fill={CREAM_SHADE} d="M112 416 C126 450 160 469 200 469 C240 469 274 450 288 416 C268 442 238 454 200 454 C162 454 132 442 112 416Z" />
          <ellipse fill={FLUFF} cx="200" cy="388" rx="58" ry="50" />
        </>
      )}
    </>
  )
  const ear = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'earL' : 'earR', pass)}>
      <path fill={DARK} d={EAR} transform="translate(0 4) scale(1.16 1.08)" />
      {!pass && <ellipse fill={DARK_SOFT} cx="-4" cy="-30" rx="27" ry="21" />}
    </g>
  )
  const bow = (pass: boolean) => (
    <g ref={r('bow', pass)}>
      <path fill={BOW} d={BOWS} />
      {!pass && (
        <>
          <path fill={BOW_DARK} d="M0 0 C10 -4 24 -6 36 -2 C28 6 14 10 0 0Z M0 0 C-10 4 -24 6 -36 2 C-28 -6 -14 -10 0 0Z" />
          <path fill={BOW_LIGHT} d="M14 -30 C24 -38 38 -38 46 -32 C36 -32 26 -28 18 -22Z M-20 20 C-30 16 -42 6 -48 -2 C-48 10 -40 22 -28 26Z" />
        </>
      )}
      <ellipse fill={pass ? BOW : BOW_DARK} rx="12" ry="13" />
      {!pass && <ellipse fill={BOW} cx="-3" cy="-4" rx="4" ry="3" />}
    </g>
  )
  const headG = (pass: boolean) => (
    <g ref={r('head', pass)}>
      {ear('L', pass)}
      {ear('R', pass)}
      {!plain && <path fill={CREAM} d={TUFT} />}
      <path fill={CREAM} d={HEAD} />
      {!pass && <path fill={CREAM_SHADE} d={CHIN_SHADE} />}
      {!pass && !plain && <path {...line(3.2)} d="M204 52 C203 58 204 62 207 66" />}
      {!pass && (
        <g ref={part('face')}>
          <ellipse fill={FLUFF} cx="200" cy="232" rx="50" ry="36" />
          {/* Eye patches: dark teardrops that slope down and out. */}
          <path fill={DARK} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" d={PATCH} transform="translate(136 198) rotate(26)" />
          <path fill={DARK} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" d={PATCH} transform="translate(264 198) scale(-1 1) rotate(26)" />
          <ellipse ref={part('blushL')} fill={BLUSH} rx="21" ry="13" />
          <ellipse ref={part('blushR')} fill={BLUSH} rx="21" ry="13" />
          {(['L', 'R'] as const).map((s) => {
            const k = s === 'L' ? 1 : -1
            return (
              <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')}>
                <g ref={part(s === 'L' ? 'openL' : 'openR')}>
                  <ellipse fill="#fff" rx="22" ry="27" />
                  <g ref={part(s === 'L' ? 'irisL' : 'irisR')}>
                    <ellipse fill="#2E150B" rx="18" ry="23" />
                    <path fill={IRIS} d="M-14 8 C-10 20 10 20 14 8 C8 14 -8 14 -14 8Z" />
                    <circle fill="#fff" cx={-6 * k + 1} cy="-9" r="7.5" />
                    <circle fill="#fff" cx={7 * k} cy="6" r="3.4" />
                  </g>
                  <path {...line(3.6, LASH)} d={`M${-19 * k} -19 L${-30 * k} -26 M${-21 * k} -8 L${-33 * k} -10`} />
                </g>
                <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(5, '#2E150B')} stroke="#F7E7DA" d="M-17 5 Q0 -15 17 5" />
              </g>
            )
          })}
          <path {...line(3.5)} d="M116 138 Q128 128 142 136 M258 136 Q272 128 284 138" />
          <g ref={part('nose')}>
            <path fill={EYE} stroke={EYE} strokeWidth="3" strokeLinejoin="round" d="M186 209 C188 202 212 202 214 209 C214 218 205 225 200 225 C195 225 186 218 186 209Z" />
            <ellipse fill="#fff" opacity="0.55" cx="195" cy="209" rx="4" ry="2.2" />
          </g>
          <g ref={part('mouthG')}>
            <clipPath id={clipId}>
              <path ref={part('clip')} d="" />
            </clipPath>
            <path ref={part('mouth')} fill={MOUTH_IN} stroke={EYE} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" d="" />
            <g clipPath={`url(#${clipId})`}>
              <path ref={part('tongue')} fill={TONGUE_PINK} d="" />
            </g>
            <path {...line(4, EYE)} d="M200 224 L200 236" />
          </g>
          <g ref={part('smile')}>
            <path {...line(4, EYE)} d="M170 232 Q185 250 200 236 Q215 250 230 232 M200 224 L200 236" />
          </g>
          {wear?.face}
        </g>
      )}
      <g style={plain ? { display: 'none' } : undefined}>{bow(pass)}</g>
      {!pass && wear?.head}
    </g>
  )
  const bambooG = (
    <g ref={part('bamboo')}>
      <g {...inkPass(4)}>
        <rect x="-13" y="-72" width="26" height="144" rx="6" />
        <path d="M13 -18 C34 -30 46 -26 50 -18 C40 -10 26 -10 13 -18Z" />
      </g>
      <rect fill={GREEN} x="-13" y="-72" width="26" height="144" rx="6" />
      <rect fill={GREEN_DARK} x="4" y="-72" width="9" height="144" rx="4" />
      <path {...line(3.5)} d="M-13 -30 L13 -30 M-13 30 L13 30" />
      <path {...line(3.5)} fill={GREEN} d="M13 -18 C34 -30 46 -26 50 -18 C40 -10 26 -10 13 -18Z" />
    </g>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? name : undefined} style={{ height, overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <ellipse ref={part('shadow')} rx="120" ry="12" fill="#6E3B24" opacity="0.16" />
      <g ref={part('root')}>
        <g {...inkPass()}>{torso(true)}</g>
        {torso(false)}
        {(['L', 'R'] as const).map((s) => (
          <g key={s}>
            <g {...inkPass()}>{leg(s, true)}</g>
            {leg(s, false)}
          </g>
        ))}
        {wear?.body}
        <g {...inkPass()}>{headG(true)}</g>
        {headG(false)}
        {!front && <g ref={part('front')} />}
        {bambooG}
        {hold}
        <g ref={part('puff')} style={{ opacity: 0 }}>
          {[[-26, 0, 13], [0, 10, 16], [26, 0, 13]].map(([x, y, rr]) => (
            <circle key={x} {...line(3.5)} fill="#fff" cx={x} cy={y} r={rr} />
          ))}
        </g>
        {(['L', 'R'] as const).map((s) => (
          <g key={s}>
            <g {...inkPass()}>{arm(s, true)}</g>
            {arm(s, false)}
          </g>
        ))}
        {/* Something she hugs from behind goes over her arms; only her paws curl round to the front of it. */}
        {front && <g ref={part('front')}>{front}</g>}
        {(['L', 'R'] as const).map((s) => (
          <g key={s} ref={part(s === 'L' ? 'capL' : 'capR')} style={{ display: 'none' }}>
            <path fill={DARK} stroke={INK} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round" d={PAW_CAP} />
            <path fill={DARK_SOFT} d="M-14 62 C-10 54 4 52 12 56 C4 58 -6 60 -14 66Z" />
            <path {...line(3, INK)} d="M-9 84 L-8 76 M0 87 L0 78 M9 84 L8 76" />
          </g>
        ))}
      </g>
    </svg>
  )
})

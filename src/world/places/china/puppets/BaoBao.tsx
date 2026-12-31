// Bao Bao, a baby giant panda girl from Sichuan: a layered SVG puppet, drawn by hand in the flat look: no
// outlines, form from a base, a shade (right and underneath) and a light tone. Her sticker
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
import { EYE, line } from './ink'

export const BAOBAO_ACTIONS: Record<string, number> = { wave: 1.4, cheer: 1.2, hop: 0.8, nod: 0.7, shake: 0.9, wiggle: 0.8, munch: 1.6, sneeze: 1.7, roll: 1.5, climb: 1.6 }

type Part =
  | 'root' | 'shadow' | 'head' | 'earL' | 'earR' | 'bow' | 'face' | 'legL' | 'legR' | 'armL' | 'armR' | 'padsL' | 'padsR'
  | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'irisL' | 'irisR' | 'nose' | 'mouth' | 'tongue' | 'clip' | 'mouthG' | 'smile'
  | 'blushL' | 'blushR' | 'bamboo' | 'puff' | 'front' | 'capL' | 'capR'

const BLUSH = '#F9B0B4'
/** Her dark fur: limbs and ears in the base, so they stand off her chest and eye patches, which are a step deeper. */
const DARK = '#5B3628'
const DARK_SHADE = '#46271D'
const DARK_DEEP = '#371C14'
const DARK_SOFT = '#7A4D3B'
/** Her cream fur, warm enough that its edge holds on a cream page, and the brighter fluff of muzzle and tummy. */
const CREAM = '#FDEBD5'
const CREAM_SHADE = '#EDC4AE'
const CREAM_LIGHT = '#FFF5E8'
const FLUFF = '#FFFAF0'
const IRIS = '#7A4326'
const LASH = '#A87A63'
const PAD = '#FFA3B8'
const PAD_LIGHT = '#FFC4D2'
const PAD_DARK = '#F0819F'
const BOW = '#FFA3B8'
const BOW_DARK = '#F27F9C'
const BOW_LIGHT = '#FFC4D2'
const MOUTH_IN = '#9B2D3A'
const TONGUE_PINK = '#F7808F'
const GREEN = '#93D483'
const GREEN_DARK = '#63B36C'
const GREEN_DEEP = '#4A9A5B'
const GREEN_LIGHT = '#BDEBA9'
const PUFF_SHADE = '#D5DDF6'

// Widest at the shoulder, so a raised arm grows out of her body instead of floating beside it, with a plump round paw.
const ARM = 'M-26 4 C-26 -24 26 -24 26 4 C26 24 22 36 23 50 C23 57 27 62 27 71 C27 101 -27 101 -27 71 C-27 62 -23 57 -23 50 C-22 36 -26 24 -26 4Z'
/** The side that is underneath when she hugs. */
const ARM_SHADE = 'M-24 -6 C-26 -3 -26 0 -26 4 C-26 24 -22 36 -23 50 C-23 57 -27 62 -27 71 C-27 87 -13 94 2 93 C-10 90 -17 82 -17 71 C-17 62 -13 57 -13 48 C-13 32 -19 14 -24 -6Z'
// The end of her arm, curled over the front of something she hugs from behind (in the arm's own units: the tip is at y≈92).
const PAW_CAP = 'M-26 66 C-26 49 -13 42 0 42 C13 42 26 49 26 66 L27 71 C27 101 -27 101 -27 71Z'
const PAW_CAP_SHADE = 'M-24 58 C-25 62 -27 66 -27 71 C-27 87 -13 94 2 93 C-10 90 -17 82 -17 71 C-17 64 -14 58 -11 53 C-17 54 -22 56 -24 58Z'
// Her dark shoulders: broad enough that both shoulder pivots sit inside them in every pose.
const SHOULDERS = 'M200 284 C256 284 304 292 314 326 C322 366 290 402 200 402 C110 402 78 366 86 326 C96 292 144 284 200 284Z'
const LEG = 'M0 -56 C30 -56 52 -30 52 2 C52 36 28 58 0 58 C-28 58 -52 36 -52 2 C-52 -30 -30 -56 0 -56Z'
const LEG_SHADE = 'M42.3 -32.2 C48.5 -22.6 52 -10.8 52 2 C52 36 28 58 0 58 C-19.6 58 -37.2 47.2 -46.1 29.1 C-36 42 -19 49 0 49 C25 49 43 29 44 2 C44.5 -11 44 -22 42.3 -32.2Z'
const EAR = 'M0 -68 C26 -68 46 -50 46 -28 C46 -6 26 8 0 8 C-26 8 -46 -6 -46 -28 C-46 -50 -26 -68 0 -68Z'
// Her head: smooth and round, widest low at her cheeks, with a tuft on top.
const HEAD = 'M200 58 C270 58 322 98 334 160 C340 190 346 205 346 222 C346 270 286 298 200 298 C114 298 54 270 54 222 C54 205 60 190 66 160 C78 98 130 58 200 58Z'
const TUFT = 'M184 66 C184 50 192 40 202 34 C200 44 204 50 210 50 C212 44 219 40 227 40 C221 48 220 58 222 68Z'
/** Down her right cheek and all along under her chin. */
const HEAD_SHADE = 'M289 86 C312 104 328 129 334 160 C340 190 346 205 346 222 C346 270 286 298 200 298 C122.6 298 66.3 275.3 55.8 235.8 C78 264 134 282 200 282 C268 282 322 262 326 220 C328 176 318 124 289 86Z'
const TUMMY_SHADE = 'M276 358 C286 369 292 381 292 394 C292 436 251 469 200 469 C153 469 115 441 109 404 C126 438 160 455 200 455 C246 455 280 430 280 394 C280 381 279 369 276 358Z'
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
    },
  })

  const arm = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'armL' : 'armR')}>
      <path fill={DARK} d={ARM} />
      <path fill={DARK_SHADE} d={ARM_SHADE} />
      <path fill={DARK_SOFT} d="M14 4 C20 6 18 20 16 32 C14 40 8 38 9 30 C11 20 8 4 14 4Z" />
      <g ref={part(s === 'L' ? 'padsL' : 'padsR')}>
        {/* Toe beans at her fingertips, the heart pad below them (its point toward her wrist). */}
        <path fill={PAD} d="M0 69 C-6 76 -17 72 -17 61 C-17 51 -6 45 0 43 C6 45 17 51 17 61 C17 72 6 76 0 69Z" />
        <ellipse fill={PAD_LIGHT} cx="6" cy="63" rx="4" ry="3" />
        {[-14, 0, 14].map((x) => (
          <ellipse key={x} fill={PAD} cx={x} cy={x === 0 ? 86 : 81} rx={x === 0 ? 6 : 5.5} ry={x === 0 ? 6 : 5.5} />
        ))}
      </g>
      {wear?.arm}
    </g>
  )
  const leg = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'legL' : 'legR')}>
      <path fill={DARK} d={LEG} />
      <path fill={DARK_SHADE} d={LEG_SHADE} />
      <path fill={DARK_SOFT} d="M-44 -8 C-40 -30 -24 -46 -4 -49 C4 -50 4 -44 -2 -42 C-20 -38 -32 -26 -37 -8 C-39 -2 -45 -2 -44 -8Z" />
      <g transform={`translate(${s === 'L' ? 2 : -4} 0)`}>
        {/* A heart-shaped sole and three toe beans. */}
        <path fill={PAD} d="M0 0 C8 -9 26 -4 26 12 C26 28 10 38 0 40 C-10 38 -26 28 -26 12 C-26 -4 -8 -9 0 0Z" />
        <path fill={PAD_DARK} d="M22 1 C25 4 26 8 26 12 C26 28 10 38 0 40 C-7 39 -16 33 -21 26 C-14 31 -7 33 0 33 C12 31 21 20 22 1Z" />
        <ellipse fill={PAD_LIGHT} cx="-12" cy="8" rx="7" ry="5" transform="rotate(-24 -12 8)" />
        {[-23, 0, 23].map((x) => (
          <ellipse key={x} fill={PAD} cx={x} cy={x === 0 ? -27 : -17} rx={x === 0 ? 8.5 : 7.5} ry={x === 0 ? 9.5 : 8.5} transform={`rotate(${x * 0.9} ${x} ${x === 0 ? -27 : -17})`} />
        ))}
      </g>
    </g>
  )
  // Her chest is the deepest dark: her arms, feet and chin all stand off it.
  const torso = (
    <>
      <ellipse fill={DARK_DEEP} cx="200" cy="296" rx="68" ry="28" />
      <path fill={DARK_DEEP} d={SHOULDERS} />
      <ellipse fill={CREAM} cx="200" cy="394" rx="92" ry="75" />
      <path fill={CREAM_SHADE} d={TUMMY_SHADE} />
      <ellipse fill={FLUFF} cx="196" cy="386" rx="58" ry="48" />
      {/* Her sides sweep down behind her feet, so no chip of tummy shows between a foot and an arm. */}
      <path fill={DARK_DEEP} d="M104 328 C138 336 161 358 157 382 C155 398 146 406 130 410 L92 392Z M296 328 C262 336 239 358 243 382 C245 398 254 406 270 410 L308 392Z" />
    </>
  )
  const ear = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'earL' : 'earR')}>
      <g transform="translate(0 4) scale(1.16 1.08)">
        <path fill={s === 'L' ? DARK : DARK_SHADE} d={EAR} />
        {/* The right ear is mirrored: its light still comes from the top left. */}
        {s === 'R' && <path fill={DARK} d="M0 -68 C26 -68 46 -50 46 -28 C46 -6 26 8 0 8 C-20 8 -36 -2 -37 -24 C-38 -46 -22 -62 0 -68Z" />}
      </g>
      <ellipse fill={DARK_SOFT} cx="-4" cy="-30" rx="27" ry="21" />
    </g>
  )
  const bow = (
    <g ref={part('bow')}>
      <path fill={BOW} d={BOWS} />
      {/* The underside of each loop, the folds into the knot, and a shine on top. */}
      <path fill={BOW_DARK} d="M55 -31 C62 -18 58 1 46 10 C30 20 10 12 0 0 C16 8 32 8 42 0 C52 -8 56 -18 55 -31Z M0 0 C2 30 -22 48 -46 40 C-52 37 -55 31 -56 25 C-38 36 -10 28 0 0Z" />
      <path fill={BOW_DARK} d="M0 0 C10 -6 22 -12 32 -12 C26 -4 14 4 0 0Z M0 0 C-10 0 -24 2 -34 -2 C-26 -8 -14 -8 0 0Z" />
      <path fill={BOW_LIGHT} d="M12 -26 C22 -37 36 -38 43 -33 C33 -32 24 -27 17 -19 C13 -16 9 -22 12 -26Z M-49 4 C-46 -4 -36 -4 -28 0 C-38 2 -43 8 -44 16 C-46 20 -51 12 -49 4Z" />
      <ellipse fill={BOW_DARK} rx="12" ry="13" />
      <ellipse fill={BOW} cx="-2" cy="-2.5" rx="9" ry="9.5" />
      <ellipse fill={BOW_LIGHT} cx="-4" cy="-5" rx="4" ry="3" />
    </g>
  )
  const headG = (
    <g ref={part('head')}>
      {ear('L')}
      {ear('R')}
      {!plain && <path fill={CREAM} d={TUFT} />}
      {!plain && <path fill={CREAM_SHADE} d="M227 40 C221 48 220 58 222 70 L213 70 C211 58 215 47 227 40Z M205 47 C206 49 208 50 210 50 C208 55 207 60 208 66 C203 60 202 53 205 47Z" />}
      <path fill={CREAM} d={HEAD} />
      <path fill={CREAM_SHADE} d={HEAD_SHADE} />
      <ellipse fill={CREAM_LIGHT} cx="186" cy="114" rx="86" ry="40" transform="rotate(-14 186 114)" />
      <g ref={part('face')}>
        <ellipse fill={FLUFF} cx="200" cy="232" rx="50" ry="36" />
        {/* Eye patches: dark teardrops that slope down and out. */}
        <path fill={DARK_SHADE} d={PATCH} transform="translate(136 198) rotate(26) scale(1.04)" />
        <path fill={DARK_SHADE} d={PATCH} transform="translate(264 198) scale(-1 1) rotate(26) scale(1.04)" />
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
              <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(5, '#F7E7DA')} d="M-17 5 Q0 -15 17 5" />
            </g>
          )
        })}
        <path {...line(4, DARK_SOFT)} d="M116 138 Q128 128 142 136 M258 136 Q272 128 284 138" />
        <g ref={part('nose')}>
          <path fill={EYE} d="M184.5 209 C186 200 214 200 215.5 209 C215.5 219 206 226.5 200 226.5 C194 226.5 184.5 219 184.5 209Z" />
          <ellipse fill="#fff" opacity="0.55" cx="195" cy="208" rx="4.5" ry="2.4" />
        </g>
        <g ref={part('mouthG')}>
          <clipPath id={clipId}>
            <path ref={part('clip')} d="" />
          </clipPath>
          <path ref={part('mouth')} fill={MOUTH_IN} d="" />
          <g clipPath={`url(#${clipId})`}>
            <path ref={part('tongue')} fill={TONGUE_PINK} d="" />
          </g>
          <path {...line(4, EYE)} d="M200 224 L200 237" />
        </g>
        <g ref={part('smile')}>
          <path {...line(4, EYE)} d="M170 232 Q185 250 200 236 Q215 250 230 232 M200 224 L200 236" />
        </g>
        {wear?.face}
      </g>
      <g style={plain ? { display: 'none' } : undefined}>{bow}</g>
      {wear?.head}
    </g>
  )
  const bambooG = (
    <g ref={part('bamboo')}>
      <path fill={GREEN_DARK} d="M8 -20 C22 -38 44 -36 56 -22 C42 -8 24 -8 8 -16Z" />
      <path fill={GREEN} d="M8 -20 C22 -38 44 -36 56 -22 C40 -20 24 -20 8 -18Z" />
      <rect fill={GREEN} x="-14" y="-63" width="28" height="137" rx="8" />
      <path fill={GREEN_DARK} d="M5 -63 H6 Q14 -63 14 -55 V67 Q14 74 7 74 H5Z" />
      <path {...line(5, GREEN_LIGHT)} d="M-7 -53 V-42 M-7 -18 V18 M-7 42 V60" />
      <path {...line(4.5, GREEN_DEEP)} d="M-12 -30 Q0 -26 12 -30 M-12 30 Q0 34 12 30" />
    </g>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? name : undefined} style={{ height, overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <ellipse ref={part('shadow')} rx="120" ry="12" fill="#6E3B24" opacity="0.16" />
      <g ref={part('root')}>
        {torso}
        {leg('L')}
        {leg('R')}
        {wear?.body}
        {headG}
        {!front && <g ref={part('front')} />}
        {bambooG}
        {hold}
        <g ref={part('puff')} style={{ opacity: 0 }}>
          {[PUFF_SHADE, '#fff'].map((c, i) => (
            <g key={c} fill={c}>
              {[[-26, 0, 15], [26, 0, 15], [0, 10, 18]].map(([x, y, rr]) => (
                <circle key={x} cx={x - i * 2} cy={y - i * 2.5} r={rr - i * 3} />
              ))}
            </g>
          ))}
        </g>
        {arm('L')}
        {arm('R')}
        {/* Something she hugs from behind goes over her arms; only her paws curl round to the front of it. */}
        {front && <g ref={part('front')}>{front}</g>}
        {(['L', 'R'] as const).map((s) => (
          <g key={s} ref={part(s === 'L' ? 'capL' : 'capR')} style={{ display: 'none' }}>
            <path fill={DARK} d={PAW_CAP} />
            <path fill={DARK_SHADE} d={PAW_CAP_SHADE} />
            <path fill={DARK_SOFT} d="M-8 56 C-2 49 10 49 17 56 C20 61 15 62 11 60 C5 57 0 57 -5 60 C-9 62 -11 59 -8 56Z" />
            <path {...line(3, DARK_DEEP)} d="M-9 85 L-8 77 M0 88 L0 79 M9 85 L8 77" />
          </g>
        ))}
      </g>
    </svg>
  )
})

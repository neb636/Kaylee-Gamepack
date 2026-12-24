// Cesare, a big fluffy orange tabby from the ruins of Rome who thinks he is the emperor: a layered SVG puppet (reference:
// art/source/world/italy/cesare.png) in flat tones with no outline: a base, a shade (right and below) and a light (top left).
// He sits like a real cat (front legs straight down, big haunches, a curled striped
// tail) and wears a laurel crown that rides on a spring. His eyes are half-closed and proud most of the time, and he does
// the slow cat blink. Big moments: `call` (one paw high, then points: "Door two!"), `bow` (a slow, grand bow) and `flick`
// (an annoyed tail flick with the ears back). `hot` makes him fan himself with a paw, ears drooping, tongue out.
import { forwardRef, useId, useRef, useState, type CSSProperties } from 'react'
import { bell, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { BLUSH, EYE, INK, line, TONGUE } from './ink'

export const CESARE_ACTIONS: Record<string, number> = { hop: 0.8, cheer: 1.2, wave: 1.4, call: 1.2, flick: 0.9, bow: 1.8, nod: 0.7, wiggle: 0.8, blink: 1.2 }

type Part =
  | 'root' | 'shadow' | 'body' | 'head' | 'earL' | 'earR' | 'crown' | 'tail' | 'armL' | 'armR'
  | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'pupilL' | 'pupilR' | 'lidL' | 'lidR' | 'lidLineL' | 'lidLineR'
  | 'mouth' | 'tongueOpen' | 'tongueOut' | 'smile' | 'sweat'

const FUR = '#F7A85C'
const FUR_SHADE = '#EC9045'
const FUR_LIGHT = '#FFC384'
const STRIPE = '#E27F34'
const STRIPE_SHADE = '#CC6826'
const CREAM = '#FFEBCD'
const CREAM_SHADE = '#F3CE9F'
const CREAM_LINE = '#D69C66'
const EAR_IN = '#F8B4B4'
const EAR_DEEP = '#EC9498'
const IRIS = '#8DB25A'
const NOSE = '#EE8590'
const LEAF = '#86AE4E'
const LEAF_LIGHT = '#A9CB6C'
const LEAF_SHADE = '#6A9238'
const LEAF_DEEP = '#527829'
const DROP = '#7CC8EE'
const DROP_SHADE = '#55AEDD'

// Shapes (viewBox 400 x 480, paws at y 470). A big wide fluffy head with cheek ruffs, on a pear-shaped sitting body.
const HEAD = 'M200 66 C250 64 292 84 308 124 C313 138 317 150 324 160 C330 168 337 174 346 182 C338 188 332 190 326 192 C329 202 333 210 339 219 C330 223 322 225 315 229 C303 256 256 276 200 276 C144 276 97 256 85 229 C78 225 70 223 61 219 C67 210 71 202 74 192 C68 190 62 188 54 182 C63 174 70 168 76 160 C83 150 87 138 92 124 C108 84 150 64 200 66Z'
const HEAD_SHADE = 'M270 56 C312 104 322 168 288 214 C262 246 226 257 168 258 C142 258 116 250 92 230 V290 H360 V56Z'
const HEAD_LIGHT = 'M84 168 C84 112 126 76 196 74 C150 88 118 116 108 158 C104 172 92 176 84 168Z'
const FACE_STRIPES = 'M200 114 C194 104 191 92 190 78 C196 74 204 74 210 78 C209 92 206 104 200 114Z M183 114 C174 106 167 95 164 83 C168 80 173 79 178 79 C178 92 180 103 183 114Z M217 114 C226 106 233 95 236 83 C232 80 227 79 222 79 C222 92 220 103 217 114Z M58 180 C82 177 100 180 116 189 C98 191 80 192 62 194Z M58 214 C80 206 98 204 116 206 C102 213 86 219 66 226Z M342 180 C318 177 300 180 284 189 C302 191 320 192 338 194Z M342 214 C320 206 302 204 284 206 C298 213 314 219 334 226Z'
const MUZZLE = 'M200 180 C222 180 254 190 254 212 C254 234 226 244 200 244 C174 244 146 234 146 212 C146 190 178 180 200 180Z'
const MUZZLE_SHADE = 'M250 196 C250 222 226 234 200 234 C176 234 158 228 148 218 L140 250 H262 V196Z'
// Ear, drawn with its base at 0,0 pointing up.
const EAR = 'M-42 24 C-40 -20 -24 -62 -5 -85 C0 -91 9 -90 13 -83 C30 -52 42 -16 43 24Z'
const EAR_INNER = 'M-26 20 C-24 -14 -12 -46 3 -65 C16 -42 26 -14 27 20Z'
const BODY = 'M200 232 C222 232 244 232 260 236 C288 262 302 300 309 342 C318 366 336 390 338 426 C340 456 330 471 304 471 C270 471 235 471 200 471 C165 471 130 471 96 471 C70 471 60 456 62 426 C64 390 82 366 91 342 C98 300 112 262 140 236 C156 232 178 232 200 232Z'
// His lower half and right side; the soft shade under his head joins it.
const BODY_SHADE = 'M96 220 V262 C150 300 214 306 262 282 C272 306 276 326 274 346 C232 340 176 338 134 350 C108 358 84 372 50 400 V480 H350 V220Z'
const FLANK_STRIPES = 'M90 330 C104 317 118 314 133 319 C119 324 108 331 98 343Z M104 296 C114 287 122 284 132 286 C124 292 116 299 110 308Z M310 330 C296 317 282 314 267 319 C281 324 292 331 302 343Z M296 296 C286 287 278 284 268 286 C276 292 284 299 290 308Z'
const CHEST = 'M200 228 C222 228 244 230 256 236 C264 262 269 282 279 300 C274 303 271 304 268 304 C264 352 238 410 200 428 C162 410 136 352 132 304 C129 304 126 303 121 300 C131 282 136 262 144 236 C156 230 178 228 200 228Z'
// The fluffy front of his chest ruff: drawn over the tops of his front legs, so they grow out of the fluff.
const CHEST_FRONT = 'M200 292 C224 292 246 296 268 300 C271 320 268 338 259 356 C253 353 248 350 244 346 C242 360 236 371 228 382 C222 377 218 372 214 367 C211 378 206 387 200 396 C194 387 189 378 186 367 C182 372 178 377 172 382 C164 371 158 360 156 346 C152 350 147 353 141 356 C132 338 129 320 132 300 C154 296 176 292 200 292Z'
const CHEST_SIDE = 'M236 270 C248 300 246 334 226 356 C220 363 212 368 204 370 L199 400 H300 V270Z'
const HAUNCH_L = 'M62 428 C62 388 86 362 114 362 C144 362 162 390 162 426 C162 452 154 471 136 471 H92 C70 471 62 454 62 428Z'
const HAUNCH_R = 'M338 428 C338 388 314 362 286 362 C256 362 238 390 238 426 C238 452 246 471 264 471 H308 C330 471 338 454 338 428Z'
const HAUNCH_L_SHADE = 'M124 352 C140 392 142 424 116 440 C104 450 82 448 58 440 V480 H170 V356Z'
const HAUNCH_R_SHADE = 'M304 356 C328 392 328 426 304 440 C288 450 256 442 230 398 V480 H346 V356Z'
const HAUNCH_L_LIGHT = 'M66 414 C68 386 90 366 116 368 C94 376 80 392 76 414 L50 420Z'
const HAUNCH_R_LIGHT = 'M242 414 C244 386 266 366 292 368 C270 376 256 392 252 414 L226 420Z'
const HAUNCH_L_STRIPES = 'M56 408 C78 394 98 393 118 404 C100 403 82 408 58 422Z M72 380 C88 370 102 369 118 377 C104 378 90 382 72 394Z'
const HAUNCH_R_STRIPES = 'M344 408 C322 394 302 393 282 404 C300 403 318 408 342 422Z M328 380 C312 370 298 369 282 377 C296 378 310 382 328 394Z'
// A front leg, from the shoulder (0,0) straight down to the paw (about 160 long). Outer side at -x.
const LEG = 'M-20 0 C-20 -18 20 -18 20 0 C20 42 17 84 17 126 H-17 C-17 84 -20 42 -20 0Z'
const LEG_STRIPES = 'M-24 46 C-12 43 -2 46 6 53 C-4 54 -14 56 -24 60Z M-24 76 C-12 73 -3 76 4 82 C-5 83 -14 85 -24 89Z'
const PAW = 'M-30 3 C-30 -12 -16 -20 0 -20 C16 -20 30 -12 30 3 C30 14 22 18 12 18 H-12 C-22 18 -30 14 -30 3Z'
const PAW_SHADE = 'M14 -24 C24 -8 20 6 2 9 C-10 11 -22 10 -34 6 V24 H34 V-24Z'
// The tail curls up the right side from its base (0,0).
const TAIL = 'M-20 12 C32 20 84 2 95 -52 C105 -102 92 -150 60 -168 C38 -180 14 -170 17 -152 C19 -138 42 -134 50 -112 C60 -82 56 -52 38 -35 C22 -20 -4 -14 -20 -14Z'
const TAIL_SHADE = 'M-20 2 C26 8 70 -8 80 -56 C88 -100 78 -140 52 -160 L70 -190 L130 -100 L90 20 H-20Z'
const TAIL_STRIPES = 'M34 -40 C48 -28 58 -12 62 14 L78 4 C70 -18 58 -36 44 -50Z M48 -72 C66 -70 84 -62 102 -46 L106 -62 C88 -76 70 -84 50 -86Z M46 -112 C62 -114 82 -112 106 -100 L104 -118 C84 -126 64 -128 44 -124Z'
const TAIL_TIP = 'M0 -190 H76 C84 -166 70 -142 40 -126 L0 -120Z'
// The laurel crown: two leafy sprigs that meet at the back of his head.
// Each sprig runs from near the top of his head down the side (a quadratic curve), with leaves on both sides of it.
const STEM = { a: [-22, -6], c: [-84, -14], b: [-112, 60] } as const
const SPRIG: [number, number, number, number][] = [0.1, 0.32, 0.54, 0.76, 0.98].flatMap((u, i) => {
  const x = (1 - u) ** 2 * STEM.a[0] + 2 * u * (1 - u) * STEM.c[0] + u * u * STEM.b[0]
  const y = (1 - u) ** 2 * STEM.a[1] + 2 * u * (1 - u) * STEM.c[1] + u * u * STEM.b[1]
  const tx = 2 * (1 - u) * (STEM.c[0] - STEM.a[0]) + 2 * u * (STEM.b[0] - STEM.c[0])
  const ty = 2 * (1 - u) * (STEM.c[1] - STEM.a[1]) + 2 * u * (STEM.b[1] - STEM.c[1])
  const ang = (Math.atan2(ty, tx) * 180) / Math.PI + 90 // a leaf drawn pointing up, turned to point along the stem
  // [x, y, rotation, size]: one leaf on the outside of the stem (bigger), one on the inside (smaller); the last caps it.
  return i === 4 ? [[x, y, ang, 1]] : [[x, y, ang + 42, 1], [x, y, ang - 42, 0.78]]
})
const LEAF_D = 'M0 2 C14 -9 15 -31 0 -48 C-15 -31 -14 -9 0 2Z'
const LEAF_HALF = 'M0 2 C14 -9 15 -31 0 -48 Q3 -22 0 2Z'

/** Cesare the Roman cat. Actions: hop, cheer, wave, call, flick, bow, nod, wiggle, blink. Voice: cesare. */
export const Cesare = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; flip?: boolean; onTap?: () => void; hot?: boolean }>(function Cesare({ height, style, flip, onTap, hot = false }, ref) {
  const [m] = useState(() => ({ earL: spring(170, 9), earR: spring(170, 9), crown: spring(110, 5), tail: spring(130, 8), hot: 0, relax: 0, wasHot: false, prevLift: 0, twitch: 0, twitchSide: 0 }))
  const hotRef = useRef(hot)
  hotRef.current = hot
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'cesare',
    actions: CESARE_ACTIONS,
    eyes: [200, 168],
    reach: [200, 220],
    frame: (f, p) => {
      const { t, dt, p: q, action: a } = f
      // Hot: eases in and out; when it ends he lets out a big happy "ahh" (relax).
      m.hot += ((hotRef.current ? 1 : 0) - m.hot) * Math.min(1, dt * 4)
      if (m.wasHot && !hotRef.current) m.relax = 1
      m.wasHot = hotRef.current
      m.relax = Math.max(0, m.relax - dt / 2.2)
      const H = m.hot
      const rx = bell(1 - m.relax) * (m.relax > 0 ? 1 : 0)

      const breathe = Math.sin(t * 2) * (1 + H * 1.6)
      let sx = 1 - breathe * 0.007
      let sy = 1 + breathe * 0.012
      let lift = 0
      let lean = 0
      let head = Math.sin(t * 0.7) * 2 + f.look.x * 4
      let headY = breathe * 1.4
      let armL = 0
      let armR = 0
      let wag = Math.sin(t * 1.3) * 5
      let happy = false
      let open = 0
      let lid = 0.42 // half-closed proud eyes
      let earPerk = 0
      let tongue = 0
      let bow = 0

      head += Math.sin(t * 9) * f.mouth * 3
      headY -= f.mouth * 2.5

      // Ears twitch now and then.
      m.twitch -= dt
      if (m.twitch < -3 - Math.random() * 3) ((m.twitch = 0.25), (m.twitchSide = Math.random() < 0.5 ? 0 : 1))

      // Hot: one paw fans his face, ears droop, tongue out, quick panting.
      if (H > 0.01) {
        armR = lerp(armR, 146 + Math.sin(t * 18) * 12, H)
        head += Math.sin(t * 16) * 1.5 * H
        earPerk -= 20 * H
        tongue = H
        lid = lerp(lid, 0.62, H)
        sy -= 0.02 * H
      }
      if (rx > 0) {
        // The happy sigh: shoulders drop, eyes close blissfully, a big slow breath out.
        sy -= rx * 0.04
        sx += rx * 0.025
        headY += rx * 6
        happy = rx > 0.4
        open = rx * 0.3
        wag = lerp(wag, Math.sin(t * 3) * 14, rx)
      }

      if (a === 'hop' || a === 'cheer') {
        const cheer = a === 'cheer'
        const k = cheer ? (q < 0.5 ? q / 0.5 : (q - 0.5) / 0.5) : q
        const crouch = bell(span(k, 0, 0.24))
        const air = bell(span(k, 0.24, 0.74))
        const land = wobble(span(k, 0.74, 1), 2)
        sx += crouch * 0.12 - air * 0.07 + land * 0.1
        sy += -crouch * 0.15 + air * 0.11 - land * 0.11
        lift = air * (cheer ? 40 : 56)
        headY += crouch * 10 - air * 4
        const up = cheer ? smooth(span(q, 0, 0.1)) * (1 - smooth(span(q, 0.9, 1))) : 0
        armL = lerp(armL, 150 + Math.sin(q * Math.PI * 8) * 10, up)
        armR = lerp(armR, 150 + Math.sin(q * Math.PI * 8 + 1) * 10, up)
        wag = Math.sin(t * 14) * 18
        lid = 0.25
        if (cheer) ((happy = true), (open = 0.55))
      } else if (a === 'wave') {
        const up = smooth(span(q, 0, 0.16)) * (1 - smooth(span(q, 0.84, 1)))
        armR = lerp(armR, 150 + Math.sin(q * Math.PI * 7) * 18, up)
        head += up * 6
        lean -= up * 2
        open = up * 0.2
        lid = lerp(lid, 0.3, up)
      } else if (a === 'call') {
        // "Door two!": paw up high (announce), then swings down to point straight out at the doors.
        const raise = smooth(span(q, 0, 0.22))
        const point = smooth(span(q, 0.42, 0.6))
        const down = smooth(span(q, 0.88, 1))
        armL = lerp(lerp(0, 165, raise), 92, point) * (1 - down)
        head -= raise * 6 - point * 10
        headY -= raise * 6 * (1 - down)
        sy += raise * 0.04 * (1 - down)
        lean += point * 4 * (1 - down)
        open = bell(span(q, 0.15, 0.8)) * 0.55
        lid = lerp(lid, 0.15, bell(span(q, 0.1, 0.9)))
        earPerk = 10 * bell(q)
        wag = Math.sin(t * 6) * 12
      } else if (a === 'flick') {
        // Annoyed: ears flat back, tail whips side to side, eyes narrow.
        const env = bell(q)
        earPerk = -30 * env
        wag = Math.sin(q * Math.PI * 4) * 52 * env
        lid = lerp(lid, 0.7, env)
        head -= 9 * env // turns his nose up, "hmph"
        headY -= 4 * env
        lean -= 2 * env
      } else if (a === 'bow') {
        // A slow, grand bow: one paw to his chest, eyes closed, head and shoulders dip low, then rise proudly.
        const env = smooth(span(q, 0, 0.35)) * (1 - smooth(span(q, 0.7, 1)))
        bow = env
        armR = lerp(armR, -34, smooth(span(q, 0, 0.2)) * (1 - smooth(span(q, 0.8, 1))))
        headY += env * 46
        sy -= env * 0.08
        sx += env * 0.03
        lid = lerp(lid, 1, env)
        earPerk = -6 * env
        wag = Math.sin(t * 2) * 10 + env * 20
      } else if (a === 'nod') {
        const n = Math.abs(Math.sin(q * Math.PI * 2)) * bell(q)
        headY += n * 15
        head += n * 3
        sy -= n * 0.03
        lid = lerp(lid, 0.6, n)
      } else if (a === 'wiggle') {
        lean += Math.sin(q * Math.PI * 6) * 8 * bell(q)
        sx += Math.abs(Math.sin(q * Math.PI * 6)) * 0.04 * bell(q)
        wag = Math.sin(q * Math.PI * 12) * 34
        happy = true
        open = 0.3 * bell(q)
      } else if (a === 'blink') {
        // The slow cat blink: "I like you."
        lid = lerp(lid, 1, bell(span(q, 0.05, 0.95)) ** 0.6)
        headY += bell(q) * 4
      }

      const dtc = Math.max(dt, 1 / 120)
      const v = (lift - m.prevLift) / dtc
      m.prevLift = lift
      const drive = Math.max(-14, Math.min(18, v * 0.04))
      const tw = m.twitch > 0 ? Math.sin(m.twitch * 40) * 10 : 0
      const eL = Math.max(-40, Math.min(34, m.earL.step(-earPerk * 0.7 + drive + (head - lean) * 0.4 + (m.twitchSide === 0 ? tw : 0), dt)))
      const eR = Math.max(-40, Math.min(34, m.earR.step(-earPerk * 0.7 + drive - (head + lean) * 0.4 + (m.twitchSide === 1 ? tw : 0), dt)))
      const cr = m.crown.step(-v * 0.06 + head * 0.4 + bow * 6, dt)
      const tl = m.tail.step(wag - v * 0.04, dt)

      setT(p.root, `translate(0 ${-lift}) translate(200 468) rotate(${lean}) scale(${sx} ${sy}) translate(-200 -468)`)
      setT(p.shadow, `translate(200 470) scale(${1 - Math.min(0.5, lift / 200)})`)
      setT(p.head, `translate(0 ${headY}) rotate(${head} 200 250) translate(200 250) scale(${0.9 - bow * 0.04}) translate(-200 -250)`)
      setT(p.earL, `translate(124 102) rotate(${-24 - eL})`)
      setT(p.earR, `translate(276 102) scale(-1 1) rotate(${-24 - eR})`)
      setT(p.crown, `rotate(${Math.max(-14, Math.min(14, cr))} 200 70)`)
      setT(p.tail, `translate(290 456) rotate(${tl}) scale(1.18)`)
      setT(p.armL, `translate(166 326) rotate(${armL})`)
      setT(p.armR, `translate(234 326) scale(-1 1) rotate(${armR})`)
      show(p.sweat, H > 0.5)
      setT(p.sweat, `translate(0 ${(t * 30) % 24})`)

      const c = Math.max(0, Math.min(1, 1 - f.blink * (1 - lid)))
      const lidY = -20 + 40 * c
      const ly = Math.min(lidY, 7)
      const w = 22 * Math.sqrt(Math.max(0, 1 - (ly / 19) ** 2))
      for (const [eye, openG, arc, pupil, lidP, lineP] of [
        [p.eyeL, p.openL, p.happyL, p.pupilL, p.lidL, p.lidLineL],
        [p.eyeR, p.openR, p.happyR, p.pupilR, p.lidR, p.lidLineR],
      ] as const) {
        show(openG, !happy)
        show(arc, happy)
        setT(pupil, `translate(${f.look.x * 5} ${f.look.y * 3})`)
        setA(lidP, 'd', `M-30 -30 L30 -30 L30 ${lidY} Q0 ${lidY + 5} -30 ${lidY} Z`)
        setA(lineP, 'd', `M${-w - 3} ${ly + 1} Q0 ${ly + 6} ${w + 3} ${ly + 1}`)
        void eye
      }

      // Mouth: his voice opens it; when hot his tongue hangs out.
      const mo = Math.min(1, Math.max(open, f.mouth * 1.1))
      if (mo > 0.05) {
        const mw = 12 + mo * 6
        const d = 20 * mo
        setA(p.mouth, 'd', `M${200 - mw} 214 Q200 210 ${200 + mw} 214 Q${200 + mw * 0.9} ${216 + d} 200 ${218 + d} Q${200 - mw * 0.9} ${216 + d} ${200 - mw} 214Z`)
        setA(p.tongueOpen, 'd', `M190 ${212 + 16 * mo} Q200 ${206 + 12 * mo} 210 ${212 + 16 * mo} Q208 ${216 + 20 * mo} 200 ${216 + 20 * mo} Q192 ${216 + 20 * mo} 190 ${212 + 16 * mo}Z`)
      } else {
        setA(p.mouth, 'd', '')
        setA(p.tongueOpen, 'd', '')
      }
      show(p.smile, mo <= 0.05)
      show(p.tongueOut, tongue > 0.3 && mo <= 0.05)
      setT(p.tongueOut, `translate(200 214) scale(1 ${0.8 + Math.abs(Math.sin(t * 8)) * 0.3}) translate(-200 -214)`)
    },
  })

  /** One piece of tabby coat: the shape, its light and shade, and stripes that turn darker where the shade crosses them. */
  const coat = (id: string, d: string, shade: string, stripes: string, light?: string) => (
    <>
      <clipPath id={`${uid}${id}`}>
        <path d={d} />
      </clipPath>
      <clipPath id={`${uid}${id}Shade`}>
        <path d={shade} />
      </clipPath>
      <path fill={FUR} d={d} />
      <g clipPath={`url(#${uid}${id})`}>
        {light && <path fill={FUR_LIGHT} d={light} />}
        <path fill={FUR_SHADE} d={shade} />
        <path fill={STRIPE} d={stripes} />
        <path fill={STRIPE_SHADE} d={stripes} clipPath={`url(#${uid}${id}Shade)`} />
      </g>
    </>
  )
  const paw = (transform: string) => (
    <g transform={transform}>
      <path fill={CREAM} d={PAW} />
      <path fill={CREAM_SHADE} d={PAW_SHADE} clipPath={`url(#${uid}paw)`} />
      <path {...line(3.2, CREAM_LINE)} d="M-9 4 V14 M9 4 V14" />
    </g>
  )
  const arm = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'armL' : 'armR')}>
      {/* The right one is mirrored by its move, so its shade is drawn on the other side. */}
      {coat(`arm${s}`, LEG, s === 'L' ? 'M8 -24 C10 30 7 80 5 130 H30 V-24Z' : 'M-8 -24 C-10 30 -7 80 -5 130 H-30 V-24Z', LEG_STRIPES)}
      {paw(`translate(0 131) scale(${s === 'L' ? 0.86 : -0.86} 0.86)`)}
    </g>
  )
  const ear = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'earL' : 'earR')}>
      <path fill={s === 'L' ? FUR : FUR_SHADE} d={EAR} />
      <path fill={EAR_IN} d={EAR_INNER} />
      <path fill={EAR_DEEP} d="M3 -65 C16 -42 26 -14 27 20 H10 C14 -12 12 -40 3 -65Z" />
      <path fill={CREAM} d="M-30 22 C-28 4 -24 -12 -16 -28 C-14 -16 -10 -8 -6 -2 C-4 -10 -2 -16 2 -22 C6 -8 8 6 8 22Z" />
    </g>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Cesare' : undefined} style={{ height, overflow: 'visible', display: 'block', cursor: onTap ? 'pointer' : undefined, transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <defs>
        <clipPath id={`${uid}paw`}>
          <path d={PAW} />
        </clipPath>
        <clipPath id={`${uid}chest`}>
          <path d={CHEST} />
        </clipPath>
        <clipPath id={`${uid}front`}>
          <path d={CHEST_FRONT} />
        </clipPath>
        <clipPath id={`${uid}muzzle`}>
          <path d={MUZZLE} />
        </clipPath>
        <clipPath id={`${uid}eye`}>
          <ellipse rx="24" ry="21" />
        </clipPath>
      </defs>
      <ellipse ref={part('shadow')} rx="150" ry="13" fill={INK} opacity="0.16" />
      <g ref={part('root')}>
        <g ref={part('tail')}>
          {coat('tail', TAIL, TAIL_SHADE, TAIL_STRIPES)}
          <g clipPath={`url(#${uid}tail)`}>
            <path fill={CREAM} d={TAIL_TIP} />
            <path fill={CREAM_SHADE} d={TAIL_TIP} clipPath={`url(#${uid}tailShade)`} />
          </g>
        </g>
        <g ref={part('body')}>
          {coat('body', BODY, BODY_SHADE, FLANK_STRIPES)}
          {/* His pale chest: the part under the ruff is in shade, and so is the part under his chin. */}
          <path fill={CREAM} d={CHEST} />
          <g clipPath={`url(#${uid}chest)`} fill={CREAM_SHADE}>
            <path d="M110 220 V270 C156 300 238 300 290 266 V220Z M120 330 H280 V440 H120Z" />
            <path d={CHEST_SIDE} />
          </g>
          {coat('haunchL', HAUNCH_L, HAUNCH_L_SHADE, HAUNCH_L_STRIPES, HAUNCH_L_LIGHT)}
          {coat('haunchR', HAUNCH_R, HAUNCH_R_SHADE, HAUNCH_R_STRIPES, HAUNCH_R_LIGHT)}
          {paw('translate(94 454)')}
          {paw('translate(306 454)')}
        </g>
        <g ref={part('head')}>
          {ear('L')}
          {ear('R')}
          {coat('head', HEAD, HEAD_SHADE, FACE_STRIPES, HEAD_LIGHT)}
          <path fill={CREAM} d={MUZZLE} />
          <path fill={CREAM_SHADE} d={MUZZLE_SHADE} clipPath={`url(#${uid}muzzle)`} />
          {/* Pale patches over the eyes */}
          <ellipse fill={FUR_LIGHT} cx="150" cy="138" rx="21" ry="9" transform="rotate(-12 150 138)" />
          <ellipse fill={FUR_LIGHT} cx="250" cy="138" rx="21" ry="9" transform="rotate(12 250 138)" />
          <ellipse fill={BLUSH} cx="128" cy="207" rx="17" ry="10" />
          <ellipse fill={BLUSH} cx="272" cy="207" rx="17" ry="10" />
          {(['L', 'R'] as const).map((s) => (
            <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')} transform={`translate(${s === 'L' ? 154 : 246} 168) rotate(${s === 'L' ? 1 : -1})`}>
              <g ref={part(s === 'L' ? 'openL' : 'openR')}>
                <g clipPath={`url(#${uid}eye)`}>
                  <ellipse fill={EYE} rx="23.5" ry="20.5" />
                  <ellipse fill={IRIS} rx="20.5" ry="17.5" />
                  <g ref={part(s === 'L' ? 'pupilL' : 'pupilR')}>
                    <ellipse fill={EYE} cy="1" rx="10.5" ry="15" />
                    <circle fill="#fff" cx="-5" cy="6" r="4.6" />
                    <circle fill="#fff" cx="5" cy="11" r="2.2" />
                  </g>
                  <path ref={part(s === 'L' ? 'lidL' : 'lidR')} fill={FUR} d="" />
                </g>
                {/* The fold of his heavy eyelid */}
                <path {...line(2.6, STRIPE)} d="M-24 -6 C-19 -26 19 -26 24 -6" />
                <path ref={part(s === 'L' ? 'lidLineL' : 'lidLineR')} {...line(5, EYE)} d="" />
                {/* The outer corner and lash: it meets the lid line wherever the lid is */}
                <path {...line(3.4, EYE)} d={s === 'L' ? 'M-23 7 Q-26 0 -34 -4' : 'M23 7 Q26 0 34 -4'} />
              </g>
              <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(5, EYE)} d="M-19 4 Q0 -14 19 4" />
            </g>
          ))}
          <path fill={NOSE} d="M187 195 C187 189 213 189 213 195 C212 202 205 207 200 208 C195 207 188 202 187 195Z" />
          <path {...line(3, '#FFC0C4')} d="M193 195 Q196 193 200 193" />
          <path {...line(3, EYE)} d="M200 208 L200 212" />
          {/* Whiskers */}
          <path {...line(2.6, STRIPE_SHADE)} d="M144 210 L102 202 M144 219 L104 223 M256 210 L298 202 M256 219 L296 223" />
          <path ref={part('mouth')} fill="#8E3432" d="" />
          <path ref={part('tongueOpen')} fill={TONGUE} d="" />
          <g ref={part('smile')}>
            <path {...line(3.6, EYE)} d="M178 210 Q188 222 200 212 Q212 222 222 210" />
          </g>
          <g ref={part('tongueOut')} style={{ display: 'none' }}>
            <path fill={TONGUE} d="M190 216 Q200 213 210 216 Q212 240 200 242 Q188 240 190 216Z" />
            <path {...line(2.6, '#D96C74')} d="M200 219 V229" />
          </g>
          {/* The laurel crown */}
          <g ref={part('crown')}>
            {([1, -1] as const).map((dir) => (
              <g key={dir} transform={`translate(200 74) scale(${dir} 1)`}>
                <path {...line(5, LEAF_DEEP)} d={`M${STEM.a[0] - 12} ${STEM.a[1]} Q${STEM.c[0]} ${STEM.c[1]} ${STEM.b[0]} ${STEM.b[1]}`} />
                {SPRIG.map(([x, y, rot, k], i) => (
                  <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
                    <path fill={i % 2 ? LEAF_SHADE : LEAF_LIGHT} d={LEAF_D} />
                    <path fill={i % 2 ? LEAF_DEEP : LEAF} d={LEAF_HALF} />
                  </g>
                ))}
              </g>
            ))}
          </g>
          <g ref={part('sweat')} style={{ display: 'none' }}>
            <path fill={DROP} d="M300 106 Q314 126 314 134 A14 14 0 0 1 286 134 Q286 126 300 106Z" />
            <path fill={DROP_SHADE} d="M300 106 Q314 126 314 134 A14 14 0 0 1 290 144 Q306 142 306 128 Q306 118 300 106Z" />
            <ellipse fill="#fff" cx="294" cy="132" rx="3" ry="4.5" />
          </g>
        </g>
        {arm('L')}
        {arm('R')}
        <path fill={CREAM} d={CHEST_FRONT} />
        <path fill={CREAM_SHADE} d={CHEST_SIDE} clipPath={`url(#${uid}front)`} />
        <path {...line(3, CREAM_LINE)} d="M182 318 Q187 330 181 341 M214 314 Q209 326 215 337 M198 346 Q202 356 197 365" />
      </g>
    </svg>
  )
})

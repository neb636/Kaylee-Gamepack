// Po Po, the tiny old pangolin granny who grows Dragon Well tea on a hill in Hangzhou (activities/tea): a layered SVG
// puppet drawn by hand in the flat look (no outlines: every part is a base, a shade and a light), on the same rig as Hong and Bao Bao (breathing, blinks, eyes that follow her finger, a mouth
// that opens with her voice, ears and tail on springs). What makes her a pangolin is her scales: rows of rounded
// pointed scales that overlap like a pinecone, each with a soft shade under its tip, on her back, her forehead, her arms and her thick tail. She wears a wide
// straw hat with a pink ribbon and a lavender scarf. Her special move is `roll`: real pangolins curl into a ball when
// they get a surprise, so she startles, tucks in, spins twice as a scaly ball and uncurls dizzy and happy.
//
//   <PoPo ref={popo} height="40vh" />     await popo.current?.play('roll')
//   <PoPo basket leaf />                  the picking basket on her back, a tea sprig stuck in her hat
//   <PoPo ball />                         she curls up and stays a ball (a "round rock") until `ball` goes false
import { forwardRef, useId, useState, type CSSProperties, type ReactNode } from 'react'
import { bell, clamp, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { EYE, INK, line } from './ink'

export const POPO_ACTIONS: Record<string, number> = { roll: 2, curl: 0.6, wave: 1.4, cheer: 1.2, hop: 0.8, nod: 0.7, wiggle: 0.8, pick: 1, flap: 1.2 }

type Part =
  | 'root' | 'shadow' | 'ball' | 'head' | 'earL' | 'earR' | 'tail' | 'face' | 'legL' | 'legR' | 'armL' | 'armR'
  | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'irisL' | 'irisR' | 'mouth' | 'tongue' | 'clip' | 'mouthG' | 'smile'
  | 'blushL' | 'blushR' | 'castL' | 'castR'

const SCALE = '#E6AB75'
const SCALE_SHADE = '#CC8957'
const SCALE_DEEP = '#B57346'
/** Light, base and shade: each scale's color, and the softer dark its tip drops on the row below. */
const TONES = [
  { fill: '#F3C797', under: '#DC9F6A' },
  { fill: SCALE, under: '#CF8F5B' },
  { fill: SCALE_SHADE, under: SCALE_DEEP },
] as const
const CREAM = '#FFF1DC'
const CREAM_SHADE = '#F6D9B5'
const SNOUT = '#FFFAF1'
const BELLY = '#FCE8CB'
const BELLY_SHADE = '#EFCBA0'
const CLAW = '#FFF9EE'
const CLAW_SHADE = '#EBCFAE'
const EAR_IN = '#F4A0A8'
const HAT = '#FBE48C'
const HAT_LIGHT = '#FFF2B8'
const HAT_SHADE = '#EDC75C'
const HAT_DEEP = '#D8A942'
const PINK = '#FF8FB8'
const PINK_LIGHT = '#FFB3CF'
const PINK_SHADE = '#E7699C'
const LAV = '#D9CCFF'
const LAV_LIGHT = '#EAE2FF'
const LAV_SHADE = '#B9A6F5'
const LAV_DEEP = '#9F89E6'
const BASKET = '#E2B468'
const BASKET_LIGHT = '#F6D592'
const BASKET_SHADE = '#C9944C'
const BASKET_DEEP = '#A9743A'
const LEAF = '#7BD46A'
const LEAF_LIGHT = '#A4E58F'
const LEAF_DARK = '#4FB35A'
const BLUSH = '#F9AEB0'
const MOUTH_IN = '#9B2D3A'
const TONGUE_PINK = '#F7808F'

const BODY = 'M200 284 C248 284 284 292 292 324 C300 346 303 366 303 390 C303 444 262 472 200 472 C138 472 97 444 97 390 C97 366 100 346 108 324 C116 292 152 284 200 284Z'
const ARM = 'M-20 6 C-21 -20 21 -20 20 6 C21 28 20 44 18 62 C16 90 -16 90 -18 62 C-20 44 -21 28 -20 6Z'
/** Three long digging claws, and the shaded side of each. */
const CLAWS = 'M-17 70 C-22 88 -20 105 -12 107 C-5 104 -3 90 -4 74Z M-7 74 C-9 94 -5 112 2 112 C8 108 9 92 7 74Z M5 72 C7 90 11 104 18 104 C23 98 22 84 17 70Z'
const CLAWS_SHADE = 'M-17 70 C-22 88 -20 105 -12 107 C-15 98 -15 86 -12 74Z M-7 74 C-9 94 -5 112 2 112 C-2 102 -3 90 -2 76Z M5 72 C7 90 11 104 18 104 C13 96 11 84 10 74Z'
const HEAD = 'M200 100 C268 100 306 146 306 204 C306 250 264 300 200 300 C136 300 94 250 94 204 C94 146 132 100 200 100Z'
const FACE = 'M106 232 C108 206 150 190 200 198 C250 190 292 206 294 232 C290 268 256 298 200 298 C144 298 110 268 106 232Z'
const FACE_SHADE = 'M277 206 C288 212 293 221 294 232 C290 268 256 298 200 298 C174 298 152 291 136 280 C196 300 282 280 277 206Z'
const TAIL = 'M-26 14 C30 16 104 0 124 -62 C134 -104 116 -136 96 -130 C80 -124 86 -98 72 -68 C56 -38 16 -30 -22 -26Z'
const HAT_D = 'M200 32 C212 34 322 110 350 140 C360 156 300 170 200 170 C100 170 40 156 50 140 C78 110 188 34 200 32Z'
const HAT_LIGHT_D = 'M196 34 C180 40 78 110 50 140 C47 146 53 151 66 156 C92 116 150 66 196 34Z'
const HAT_SHADE_D = 'M203 33 C222 40 322 110 350 140 C356 150 332 160 284 166 C290 118 258 74 203 33Z'
const HAT_UNDER = 'M50 140 C44 158 104 170 200 170 C296 170 356 158 350 140 C346 151 290 160 200 160 C110 160 54 151 50 140Z'
const RIBBON = 'M60 106 Q200 146 340 106 L356 122 Q200 166 44 122Z'
const RIBBON_SHADE = 'M283 121 Q314 115 340 106 L356 122 Q322 134 286 140Z'
const SCARF = 'M130 296 C160 316 240 316 270 296 C278 310 274 326 264 334 C232 346 168 346 136 334 C126 326 122 310 130 296Z'
const SCARF_TAIL = 'M214 326 C230 334 240 350 240 374 C228 374 214 368 204 359 C204 346 207 335 214 326Z'
const BASKET_D = 'M-76 0 L76 0 L62 150 C60 164 -60 164 -62 150Z'
const BASKET_RIM = 'M-82 -12 L82 -12 C92 -12 92 10 82 10 L-82 10 C-92 10 -92 -12 -82 -12Z'
const SPRIG = 'M0 0 C-4 -14 -2 -24 0 -34 C8 -30 10 -18 6 -6Z M-2 -4 C-18 -6 -30 -16 -34 -30 C-18 -32 -6 -22 -2 -4Z M2 -4 C16 -10 30 -8 40 -20 C26 -30 10 -24 2 -4Z'
const SPRIG_LIGHT = 'M0 -4 C-3 -14 -2 -24 0 -34 C3 -26 3 -14 2 -5Z M-3 -6 C-16 -10 -28 -18 -34 -30 C-20 -28 -8 -20 -3 -6Z M4 -7 C14 -16 28 -20 40 -20 C26 -30 10 -24 4 -7Z'
/** Her tail wrapped round the ball, tip on the right. */
const WRAP = 'M-124 -2 C-70 46 18 54 60 20 C74 6 88 6 94 18 C100 34 86 56 60 68 C2 92 -84 82 -128 44Z'

/** One scale, hanging `h` down from the middle of its top edge (then turned by `turn`): rounded, with a soft point. */
function scale(x: number, y: number, w: number, h: number, turn = 0) {
  const c = Math.cos(turn)
  const s = Math.sin(turn)
  const at = (px: number, py: number) => `${(x + px * c - py * s).toFixed(1)} ${(y + px * s + py * c).toFixed(1)}`
  return `M${at(-w, 0)} C${at(-w, h * 0.62)} ${at(-w * 0.42, h * 0.96)} ${at(0, h * 1.1)} C${at(w * 0.42, h * 0.96)} ${at(w, h * 0.62)} ${at(w, 0)}Z`
}
type Spot = { x: number; y: number; w: number; h: number; turn?: number; tone: number }
/** One row of scales: first the shade each tip drops on the row below, then the scales, one path per tone. */
const scaleRow = (key: number, spots: Spot[]): ReactNode => (
  <g key={key}>
    {(['under', 'fill'] as const).map((layer) =>
      TONES.map((c, tone) => {
        const d = spots
          .filter((s) => s.tone === tone)
          .map((s) => scale(s.x, s.y, s.w, layer === 'under' ? s.h * 1.2 : s.h, s.turn))
          .join('')
        return d && <path key={layer + tone} d={d} fill={c[layer]} />
      }),
    )}
  </g>
)
/** Rows of scales filling a box, drawn bottom row first so each row overlaps the one below it, like a pinecone. */
function scales(x0: number, x1: number, y0: number, y1: number, w: number, h: number, tone: (x: number, y: number) => number): ReactNode {
  const rows: ReactNode[] = []
  const step = h * 0.7
  const n = Math.ceil((y1 - y0) / step) + 1
  for (let r = n - 1; r >= 0; r--) {
    const y = y0 - h * 0.5 + r * step
    const spots: Spot[] = []
    for (let x = x0 - w + (r % 2 ? w : 0); x <= x1 + w; x += w * 2) spots.push({ x, y, w, h, tone: tone(x, y + h * 0.7) })
    rows.push(scaleRow(r, spots))
  }
  return rows
}
type Pt = readonly [number, number]
/** Rows of scales that follow a bend from root to tip (her tail), `half` wide each side of the middle. */
function scalesAlong([a, b, c, d]: readonly [Pt, Pt, Pt, Pt], n: number, half: (k: number) => number, h: number): ReactNode {
  const rows: ReactNode[] = []
  for (let r = n - 1; r >= 0; r--) {
    const k = r / (n - 1)
    const j = 1 - k
    const mid = (i: 0 | 1) => j * j * j * a[i] + 3 * j * j * k * b[i] + 3 * j * k * k * c[i] + k * k * k * d[i]
    const dir = (i: 0 | 1) => j * j * (b[i] - a[i]) + 2 * j * k * (c[i] - b[i]) + k * k * (d[i] - c[i])
    const turn = Math.atan2(dir(1), dir(0)) - Math.PI / 2
    const w = half(k) / 2
    const spots = (r % 2 ? [-2, 0, 2] : [-3, -1, 1, 3]).map((i) => ({
      x: mid(0) + Math.cos(turn) * i * w,
      y: mid(1) + Math.sin(turn) * i * w,
      w,
      h,
      turn,
      tone: i <= -2 ? 2 : i >= 2 ? 0 : 1,
    }))
    rows.push(scaleRow(r, spots))
  }
  return rows
}
const BODY_SCALES = scales(96, 304, 286, 474, 21, 30, (x, y) => (x > 250 || y > 444 ? 2 : x < 128 && y < 420 ? 0 : 1))
const HEAD_SCALES = scales(92, 308, 150, 240, 15, 22, (x, y) => (x > 268 || y < 172 ? 2 : x < 128 ? 0 : 1))
const TAIL_SCALES = scalesAlong([[-34, -6], [62, -4], [126, -60], [94, -146]], 12, (k) => 24 - k * 7, 27)
const ARM_SCALES = scales(-20, 20, -10, 78, 10, 24, (x) => (x < -9 ? 2 : x > 9 ? 0 : 1))
const BALL_SCALES = scales(-116, 116, -116, 116, 22, 31, (x, y) => (x + y * 0.8 > 74 ? 2 : x + y * 0.8 < -78 ? 0 : 1))
const WRAP_SCALES = scalesAlong([[-140, 10], [-60, 84], [50, 84], [98, 14]], 16, () => 26, 22)
/** The basket's weave: every other cell a tone lighter. */
const WEAVE = Array.from({ length: 5 }, (_, r) => Array.from({ length: 6 }, (_, c) => ((r + c) % 2 ? '' : `M${-78 + c * 26} ${10 + r * 31} h20 q5 0 5 5 v19 q0 5 -5 5 h-20 q-5 0 -5 -5 v-19 q0 -5 5 -5Z`)).join('')).join('')

const sprig = (transform: string) => (
  <g transform={transform}>
    <path fill={LEAF_DARK} d={SPRIG} transform="translate(1.5 2.5)" />
    <path fill={LEAF} d={SPRIG} />
    <path fill={LEAF_LIGHT} d={SPRIG_LIGHT} />
  </g>
)

/** Her straw hat, in the head's coordinates (also drawn small on top of the ball). `clip` is the hat's own shape. */
const hat = (clip: string, leaf: boolean) => (
  <g>
    <path fill={HAT} d={HAT_D} />
    <path fill={HAT_LIGHT} d={HAT_LIGHT_D} />
    <path fill={HAT_SHADE} d={HAT_SHADE_D} />
    <g clipPath={clip}>
      <path {...line(2.4, HAT_DEEP)} d="M160 60 Q200 74 240 60 M118 88 Q200 114 282 88 M200 36 L166 122 M200 36 L234 122 M200 36 L116 116 M200 36 L284 116" opacity="0.45" />
      <path fill={HAT_DEEP} d={HAT_UNDER} />
      <path fill={PINK} d={RIBBON} />
      <path fill={PINK_SHADE} d={RIBBON_SHADE} />
    </g>
    {/* The ribbon's bow, at the left of the brim. */}
    <path fill={PINK_SHADE} d="M108 138 C98 146 92 156 90 166 L101 162 L108 168 C112 158 114 148 114 138Z M114 138 C122 146 128 154 131 164 L121 161 L114 167 C110 156 108 146 108 138Z" />
    <path fill={PINK} d="M112 136 C94 116 74 119 72 135 C72 151 94 153 112 136Z M112 136 C126 115 148 119 149 135 C149 151 128 153 112 136Z" />
    <path fill={PINK_LIGHT} d="M103 128 C91 119 78 123 77 133 C85 125 94 124 103 128Z M119 129 C128 120 140 121 144 129 C135 125 127 125 119 129Z" />
    <circle fill={PINK_SHADE} cx="112" cy="136" r="7" />
    {leaf && sprig('translate(258 92) rotate(28) scale(1.25)')}
  </g>
)

/** Po Po the pangolin. Actions: roll, curl, wave, cheer, hop, nod, wiggle, pick, flap. Voice: popo. */
export const PoPo = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; flip?: boolean; onTap?: () => void; basket?: boolean; leaf?: boolean; ball?: boolean }>(function PoPo({ height, style, flip, onTap, basket, leaf, ball }, ref) {
  const [m] = useState(() => ({ earL: spring(150, 9), earR: spring(150, 9), tail: spring(70, 4.5), prevY: 0, curl: 0, want: false }))
  m.want = !!ball
  const id = useId().replace(/:/g, '')
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'popo',
    actions: POPO_ACTIONS,
    eyes: [200, 216],
    reach: [200, 256],
    frame: (f, p) => {
      const { t, p: q, action: a } = f
      const breathe = Math.sin(t * 2)
      let sx = 1 - breathe * 0.007
      let sy = 1 + breathe * 0.012
      let lift = 0
      let lean = 0
      let head = Math.sin(t * 0.7) * 2 + f.look.x * 3
      let headY = breathe * 1.2
      let armL = -50 + Math.sin(t * 2) * 2
      let armR = -50 + Math.sin(t * 2 + 0.6) * 2
      let shL = 0
      let shR = 0
      let legL = 0
      let legR = 0
      let happy = false
      let open = 0.3
      let eyeS = 1
      let shut = 0
      let earPerk = 0
      let tailKick = 0
      let cheek = 0
      let spin = 0
      let ballLift = 0
      let curlA = 0

      head += Math.sin(t * 10) * f.mouth * 2.5
      headY -= f.mouth * 3

      if (a === 'roll') {
        // A surprise: a little jump with wide eyes, tuck in, spin twice as a ball, uncurl dizzy.
        const jump = bell(span(q, 0, 0.12))
        const rolling = span(q, 0.2, 0.8)
        const out = span(q, 0.84, 1)
        curlA = smooth(span(q, 0.1, 0.2)) * (1 - smooth(span(q, 0.78, 0.86)))
        lift = jump * 22
        eyeS = 1 + jump * 0.35
        open = lerp(open, 0.7, jump)
        armL = lerp(armL, 120, jump)
        armR = lerp(armR, 120, jump)
        earPerk = jump * 14
        spin = 720 * smooth(rolling)
        ballLift = Math.abs(Math.sin(rolling * Math.PI * 4)) * 16 * bell(rolling)
        if (q > 0.84) {
          const w = wobble(out, 2.5)
          lean = w * 9
          sx += w * 0.06
          sy -= w * 0.06
          head += Math.sin(out * Math.PI * 5) * 9 * (1 - out)
          happy = out < 0.85
          open = 0.55
          tailKick = w * 30
        }
      } else if (a === 'curl') {
        curlA = smooth(span(q, 0.15, 0.85))
      } else if (a === 'hop' || a === 'cheer') {
        const cheer = a === 'cheer'
        const k = cheer ? (q < 0.5 ? q / 0.5 : (q - 0.5) / 0.5) : q
        const crouch = bell(span(k, 0, 0.24))
        const air = bell(span(k, 0.24, 0.72))
        const land = wobble(span(k, 0.72, 1), 2)
        sx += crouch * 0.12 - air * 0.06 + land * 0.1
        sy += -crouch * 0.15 + air * 0.11 - land * 0.12
        lift = air * (cheer ? 34 : 46)
        headY += crouch * 10 - air * 4
        const u = cheer ? smooth(span(q, 0, 0.1)) * (1 - smooth(span(q, 0.9, 1))) : air * 0.8 + crouch * 0.25
        armL = lerp(armL, cheer ? 150 + Math.sin(q * Math.PI * 8) * 14 : 100, u)
        armR = lerp(armR, cheer ? 150 + Math.sin(q * Math.PI * 8 + 1) * 14 : 100, u)
        shL = shR = -16 * u
        legL = -crouch * 8 + air * 18
        legR = -legL
        open = cheer ? 0.7 : 0.5
        happy = cheer || air > 0.3
        tailKick = air * 22
      } else if (a === 'wave') {
        const u = smooth(span(q, 0, 0.16)) * (1 - smooth(span(q, 0.84, 1)))
        armR = lerp(armR, 146 + Math.sin(q * Math.PI * 7) * 20, u)
        shR = -22 * u
        head += u * 6
        open = 0.3 + u * 0.3
        happy = u > 0.6 && q > 0.2 && q < 0.8
      } else if (a === 'nod') {
        const n = Math.abs(Math.sin(q * Math.PI * 2)) * bell(q)
        headY += n * 15
        head += n * 3
        happy = q > 0.15 && q < 0.85
      } else if (a === 'wiggle') {
        const w = Math.sin(q * Math.PI * 6) * bell(q)
        lean += w * 8
        sx += Math.abs(w) * 0.04
        headY += Math.abs(w) * 4
        legL = legR = w * 16
        head -= w * 4
        happy = true
        open = 0.55
        tailKick = w * 34
      } else if (a === 'pick') {
        // One paw reaches up, closes on a tip and plucks it with a little tug.
        const up = smooth(span(q, 0, 0.3)) * (1 - smooth(span(q, 0.7, 1)))
        const tug = bell(span(q, 0.4, 0.62))
        armR = lerp(armR, 158 - tug * 34, up)
        shR = -24 * up + tug * 10
        lean = -up * 5 + tug * 3
        head += up * 7 - tug * 5
        headY -= up * 4
        sy += up * 0.03 - tug * 0.04
        open = 0.3 + tug * 0.3
        happy = q > 0.62 && q < 0.92
        tailKick = tug * 16
      } else if (a === 'flap') {
        // "Hot hot hot!": one paw up, shaking fast, with little hops.
        const u = smooth(span(q, 0, 0.1)) * (1 - smooth(span(q, 0.86, 1)))
        armR = lerp(armR, 118 + Math.sin(q * Math.PI * 22) * 30, u)
        shR = -18 * u
        lift = Math.abs(Math.sin(q * Math.PI * 6)) * 12 * u
        lean = Math.sin(q * Math.PI * 6) * 4 * u
        eyeS = 1 + u * 0.3
        open = lerp(open, 0.75, u)
        earPerk = u * 12
        tailKick = Math.sin(q * 40) * 12 * u
      }

      // Curled up: the `ball` prop eases in and out on its own; an action can curl her too.
      m.curl = clamp(m.curl + (m.want ? 1 : -1) * (f.dt / 0.4))
      const curl = Math.max(smooth(m.curl), curlA)
      const tuck = clamp(curl / 0.6)
      const isBall = curl > 0.6
      if (tuck > 0) {
        sy -= tuck * 0.26
        sx += tuck * 0.05
        headY += tuck * 46
        armL = lerp(armL, -96, tuck)
        armR = lerp(armR, -96, tuck)
        shut = tuck
        open = lerp(open, 0.05, tuck)
        tailKick -= tuck * 40
      }

      const dt = Math.max(f.dt, 1 / 120)
      const y = -lift + headY * 0.6
      const v = (y - m.prevY) / dt
      m.prevY = y
      const drive = Math.max(-16, Math.min(22, v * 0.03))
      const eL = Math.max(-14, Math.min(40, m.earL.step(drive + earPerk + (head - lean) * 0.5, f.dt)))
      const eR = Math.max(-14, Math.min(40, m.earR.step(drive + earPerk - (head + lean) * 0.5, f.dt)))
      const tl = m.tail.step(Math.sin(t * 1.2) * 4 + drive * 1.1 + tailKick + lean * 1.5, f.dt)

      show(p.root, !isBall)
      show(p.ball, isBall)
      const pop = isBall ? 0.82 + 0.18 * smooth((curl - 0.6) / 0.4) + breathe * 0.008 : 1
      setT(p.ball, `translate(200 ${364 - ballLift}) rotate(${spin}) scale(${pop})`)
      setT(p.root, `translate(0 ${-lift}) translate(200 468) rotate(${lean}) scale(${sx} ${sy}) translate(-200 -468)`)
      setT(p.shadow, `translate(200 472) scale(${1 - Math.min(0.5, (lift + ballLift) / 160)})`)
      setT(p.head, `translate(0 ${headY}) rotate(${head} 200 300)`)
      setT(p.earL, `translate(100 200) rotate(${-eL})`)
      setT(p.earR, `translate(300 200) scale(-1 1) rotate(${-eR})`)
      setT(p.tail, `translate(284 440) rotate(${tl})`)
      setT(p.face, `translate(${f.look.x * 5} ${f.look.y * 3.5})`)
      setT(p.armL, `translate(${108 + shL * 0.2} ${330 + shL}) rotate(${armL})`)
      setT(p.armR, `translate(${292 - shR * 0.2} ${330 + shR}) scale(-1 1) rotate(${armR})`)
      // The shade each arm drops on her body and belly (clipped to them, so a raised arm drops none on the sky).
      setT(p.castL, `translate(${107 + shL * 0.2} ${341 + shL}) rotate(${armL})`)
      setT(p.castR, `translate(${293 - shR * 0.2} ${341 + shR}) scale(-1 1) rotate(${armR})`)
      setT(p.legL, `translate(146 454) rotate(${-legL})`)
      setT(p.legR, `translate(254 454) rotate(${legR})`)
      for (const [blush, x] of [[p.blushL, 126], [p.blushR, 274]] as const) setT(blush, `translate(${x} 246) scale(${1 + cheek * 0.35} ${1 + cheek * 0.25})`)

      for (const [eye, openG, arc, iris, x] of [
        [p.eyeL, p.openL, p.happyL, p.irisL, 154],
        [p.eyeR, p.openR, p.happyR, p.irisR, 246],
      ] as const) {
        setT(eye, `translate(${x} 218) scale(${eyeS} ${happy ? 1 : Math.max(0.06, f.blink * eyeS * (1 - shut))})`)
        show(openG, !happy)
        show(arc, happy)
        setT(iris, `translate(${f.look.x * 3.5} ${f.look.y * 3.5})`)
      }

      const mo = Math.min(1, Math.max(open, f.mouth * 1.15))
      const w = 15 + mo * 6
      const top = 254
      const bot = top + 2 + 26 * mo
      setA(p.mouth, 'd', `M${200 - w} ${top} Q200 ${top + 5 + mo * 2} ${200 + w} ${top} C${200 + w * 0.9} ${bot - 3} 210 ${bot + 2} 200 ${bot + 2} C190 ${bot + 2} ${200 - w * 0.9} ${bot - 3} ${200 - w} ${top}Z`)
      setA(p.clip, 'd', `M${200 - w} ${top} Q200 ${top + 5 + mo * 2} ${200 + w} ${top} C${200 + w * 0.9} ${bot - 3} 210 ${bot + 2} 200 ${bot + 2} C190 ${bot + 2} ${200 - w * 0.9} ${bot - 3} ${200 - w} ${top}Z`)
      setA(p.tongue, 'd', `M${200 - w * 0.75} ${bot - 4} Q200 ${bot - 18 * Math.min(1, mo * 1.3)} ${200 + w * 0.75} ${bot - 4} L${200 + w} ${bot + 6} L${200 - w} ${bot + 6}Z`)
      show(p.mouthG, mo > 0.14)
      show(p.smile, mo <= 0.14)
    },
  })

  const clip = (name: string) => `${id}${name}`
  const url = (name: string) => `url(#${clip(name)})`

  const tail = (
    <g ref={part('tail')}>
      <path fill={SCALE_SHADE} d={TAIL} />
      <g clipPath={url('tail')}>{TAIL_SCALES}</g>
    </g>
  )
  const arm = (s: 'L' | 'R') => (
    <g key={`arm${s}`} ref={part(s === 'L' ? 'armL' : 'armR')}>
      <path fill={CLAW} d={CLAWS} />
      <path fill={CLAW_SHADE} d={CLAWS_SHADE} />
      <path fill={SCALE} d={ARM} />
      <g clipPath={url('arm')}>{ARM_SCALES}</g>
    </g>
  )
  const leg = (s: 'L' | 'R') => (
    <g key={`leg${s}`} ref={part(s === 'L' ? 'legL' : 'legR')}>
      <ellipse fill={SCALE} cx="0" cy="0" rx="40" ry="21" />
      <path fill={SCALE_SHADE} d="M-40 0 C-40 28 40 28 40 0 C34 17 -34 17 -40 0Z" />
      {(s === 'L' ? [-27, -9, 9] : [-9, 9, 27]).map((x) => (
        <g key={x} transform={`translate(${x} ${Math.abs(x) > 20 ? 8 : 12})`}>
          <ellipse fill={CLAW_SHADE} rx="7.5" ry="8.5" />
          <ellipse fill={CLAW} cx="-1" cy="-1" rx="6" ry="7" />
        </g>
      ))}
    </g>
  )
  const basketG = (
    <g transform="translate(112 262) rotate(-7)">
      <path fill={BASKET_SHADE} d={BASKET_D} />
      <g clipPath={url('basket')}>
        <path fill={BASKET} d={WEAVE} />
        <path fill={BASKET} d={WEAVE} transform="translate(26 0)" opacity="0.55" />
        <path fill={BASKET_DEEP} d="M-80 6 H80 V20 Q0 26 -80 20Z" opacity="0.55" />
      </g>
      {/* Tea tips over the rim. */}
      {sprig('translate(-48 -8) rotate(-18) scale(0.9)')}
      {sprig('translate(-14 -10) rotate(8)')}
      {sprig('translate(24 -8) rotate(24) scale(0.85)')}
      <path fill={BASKET} d={BASKET_RIM} />
      <path fill={BASKET_LIGHT} d="M-82 -12 L82 -12 C87 -12 90 -7 90 -2 L-90 -2 C-90 -7 -87 -12 -82 -12Z" />
      <path {...line(3, BASKET_SHADE)} d="M-70 -8 L-60 6 M-46 -8 L-36 6 M-22 -8 L-12 6 M2 -8 L12 6 M26 -8 L36 6 M50 -8 L60 6" />
    </g>
  )
  const torso = (
    <>
      <path fill={SCALE} d={BODY} />
      <g clipPath={url('body')}>
        {BODY_SCALES}
        <ellipse fill={BELLY} cx="200" cy="396" rx="66" ry="70" />
        <path fill={BELLY_SHADE} d="M250 350 C262 366 266 382 266 396 C266 436 236 466 200 466 C176 466 156 454 144 434 C196 462 252 428 250 350Z" />
        {/* The basket's straps, over her shoulders and back round her sides. */}
        {basket && (
          <>
            <path {...line(12, BASKET_SHADE)} d="M150 296 C146 344 128 382 90 408 M250 296 C254 344 272 382 310 408" />
            <path {...line(4, BASKET_LIGHT)} d="M147 296 C143 342 125 379 88 404 M247 296 C251 342 270 379 309 404" />
          </>
        )}
        <g fill={SCALE_DEEP} opacity="0.42">
          {(['L', 'R'] as const).map((s) => (
            <g key={s} ref={part(s === 'L' ? 'castL' : 'castR')}>
              <path d={ARM} />
              <path d={CLAWS} />
            </g>
          ))}
          <path d="M126 322 C130 338 160 350 200 350 C240 350 270 338 274 322 L274 290 L126 290Z" />
        </g>
      </g>
      <path fill={LAV_SHADE} d={SCARF_TAIL} />
      <path fill={LAV} d="M214 326 C224 334 231 344 233 360 C223 360 213 354 205 346 C206 338 209 332 214 326Z" />
      <path fill={LAV} d={SCARF} />
      <path fill={LAV_LIGHT} d="M128 303 C126 316 130 328 138 332 C146 334 154 336 162 337 C146 328 136 316 128 303Z" />
      <path fill={LAV_SHADE} d="M130 296 C160 316 240 316 270 296 C278 310 274 326 264 334 C250 340 224 343 200 343 C238 336 256 326 260 314 C220 328 166 326 130 296Z" />
      <circle fill={LAV_DEEP} cx="218" cy="331" r="11" />
      <circle fill={LAV} cx="216.5" cy="329" r="8.5" />
    </>
  )
  const ear = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'earL' : 'earR')}>
      <ellipse fill={s === 'L' ? SCALE : SCALE_SHADE} cx="-4" cy="0" rx="19" ry="22" />
      <ellipse fill={EAR_IN} cx="-8" cy="2" rx="10" ry="13" />
    </g>
  )
  const headG = (
    <g ref={part('head')}>
      {ear('L')}
      {ear('R')}
      <path fill={SCALE} d={HEAD} />
      <g clipPath={url('head')}>{HEAD_SCALES}</g>
      <path fill={CREAM} d={FACE} />
      <path fill={CREAM_SHADE} d={FACE_SHADE} />
      <g ref={part('face')}>
        <ellipse fill={SNOUT} cx="200" cy="254" rx="44" ry="33" />
        <ellipse ref={part('blushL')} fill={BLUSH} rx="17" ry="11" />
        <ellipse ref={part('blushR')} fill={BLUSH} rx="17" ry="11" />
        {/* Soft old eyebrows and a smile line at each eye's corner. */}
        <path {...line(6, CREAM)} d="M136 194 Q151 184 167 189 M233 189 Q249 184 264 194" />
        <path {...line(2.6, '#D9B48C')} d="M128 214 L120 210 M129 221 L121 222 M272 214 L280 210 M271 221 L279 222" />
        {(['L', 'R'] as const).map((s) => {
          const k = s === 'L' ? 1 : -1
          return (
            <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')}>
              <g ref={part(s === 'L' ? 'openL' : 'openR')}>
                <g ref={part(s === 'L' ? 'irisL' : 'irisR')}>
                  <ellipse fill="#2E150B" rx="12.5" ry="16" />
                  <circle fill="#fff" cx={-4 * k + 1} cy="-6" r="4.6" />
                  <circle fill="#fff" cx={4 * k} cy="6" r="2" />
                </g>
              </g>
              <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(5, '#2E150B')} d="M-13 5 Q0 -12 13 5" />
            </g>
          )
        })}
        <ellipse fill={EYE} cx="200" cy="240" rx="11" ry="7.5" />
        <ellipse fill="#fff" opacity="0.55" cx="196" cy="238" rx="3.2" ry="1.8" />
        <g ref={part('mouthG')}>
          <clipPath id={clip('mouth')}>
            <path ref={part('clip')} d="" />
          </clipPath>
          <path ref={part('mouth')} fill={MOUTH_IN} d="" />
          <g clipPath={url('mouth')}>
            <path ref={part('tongue')} fill={TONGUE_PINK} d="" />
          </g>
        </g>
        <g ref={part('smile')}>
          <path {...line(3.6, EYE)} d="M184 254 Q192 265 200 256 Q208 265 216 254" />
        </g>
      </g>
      {hat(url('hat'), !!leaf)}
    </g>
  )
  // Curled up: a ball of scales with her tail wrapped round it and her hat still on (drawn about its own middle).
  const ballG = (
    <>
      <circle fill={SCALE} r="112" />
      <g clipPath={url('ball')}>
        {BALL_SCALES}
        <path fill={SCALE_DEEP} opacity="0.5" d={WRAP} transform="translate(0 9)" />
        <path fill={SCALE} d={WRAP} />
        <g clipPath={url('wrap')}>{WRAP_SCALES}</g>
        {/* The shade under her hat. */}
        <path fill={SCALE_DEEP} opacity="0.42" d="M-84 -100 C-60 -74 70 -56 96 -76 L60 -130 L-60 -130Z" />
      </g>
      <g transform="translate(6 -100) rotate(10) scale(0.5) translate(-200 -150)">{hat(url('hat'), !!leaf)}</g>
    </>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Po Po' : undefined} style={{ height, overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <defs>
        {Object.entries({ body: BODY, head: HEAD, tail: TAIL, arm: ARM, hat: HAT_D, basket: BASKET_D, wrap: WRAP }).map(([name, d]) => (
          <clipPath key={name} id={clip(name)}>
            <path d={d} />
          </clipPath>
        ))}
        <clipPath id={clip('ball')}>
          <circle r="112" />
        </clipPath>
      </defs>
      <ellipse ref={part('shadow')} rx="120" ry="12" fill={INK} opacity="0.16" />
      <g ref={part('root')}>
        {basket && basketG}
        {tail}
        {leg('L')}
        {leg('R')}
        {torso}
        {headG}
        {arm('L')}
        {arm('R')}
      </g>
      <g ref={part('ball')} style={{ display: 'none' }}>
        {ballG}
      </g>
    </svg>
  )
})

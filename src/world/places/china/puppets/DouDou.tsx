// Dou Dou, a fluffy Pekingese puppy girl from Shanghai: a layered SVG puppet in the flat look: no outlines,
// form from a base, a shade (right and underneath) and a light tone (reference: art/source/world/china/doudou.png).
// She stands up on her hind legs like a cartoon character. Parts move every frame: floppy ears and a plume tail on
// springs (they lag and flop), a bouncy run, hops with a crouch before and a squash after, eyes that follow her finger,
// and a mouth that opens with her voice.
import { forwardRef, useId, useState, type CSSProperties } from 'react'
import { bell, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { BLUSH, EYE, TONGUE } from './ink'

export const DOUDOU_ACTIONS: Record<string, number> = { hop: 0.8, cheer: 1.2, wave: 1.4, run: 0.9, nod: 0.7, wiggle: 0.8, pour: 1.6, sniff: 1.1, shake: 0.9 }

type Part =
  | 'root' | 'shadow' | 'body' | 'head' | 'earL' | 'earR' | 'tail' | 'armL' | 'armR' | 'legL' | 'legR'
  | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'shineL' | 'shineR' | 'nose' | 'mouth' | 'tongueOpen' | 'smile' | 'teapot'

const FUR = '#F3B676'
const FUR_LIGHT = '#F9C58D'
const FUR_SHADE = '#E39A58'
const FUR_DEEP = '#CB7F42'
/** Her ears hang in the shade of her head, so they're a touch deeper than her face. */
const EAR_FUR = '#E8A263'
const CREAM = '#FCE3C8'
const CREAM_LIGHT = '#FFF1DF'
const CREAM_SHADE = '#F3C9A2'
const CREAM_DEEP = '#DDA276'
const TAIL = '#F7CD96'
const VEST = '#D9473F'
const VEST_LIGHT = '#EB6A5C'
const VEST_SHADE = '#B8343A'
const GOLD = '#F4C04A'
const GOLD_SHADE = '#D99A33'
const PAD = '#F4A3B4'
const BOW = '#FF9DBB'
const BOW_LIGHT = '#FFC1D4'
const BOW_SHADE = '#EC7299'
const JADE = '#7CCBA2'
const JADE_LIGHT = '#AEE5C6'
const JADE_SHADE = '#55A984'
/** A thin line for the small details: smile, lashes, creases. */
const line = (w: number, color = EYE) => ({ fill: 'none', stroke: color, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const })

/** A closed shape with a tufty (fluffy fur) edge: every side between two points becomes a little pointed tuft. */
function tufts(points: [number, number][], amp = 0.2) {
  const n = points.length
  const cx = points.reduce((s, p) => s + p[0], 0) / n
  const cy = points.reduce((s, p) => s + p[1], 0) / n
  const f = (v: number) => v.toFixed(1)
  let d = `M${points[0][0]} ${points[0][1]}`
  for (let i = 0; i < n; i++) {
    const [x1, y1] = points[i]
    const [x2, y2] = points[(i + 1) % n]
    const mx = (x1 + x2) / 2
    const my = (y1 + y2) / 2
    const len = Math.hypot(x2 - x1, y2 - y1)
    let nx = -(y2 - y1) / len
    let ny = (x2 - x1) / len
    if (nx * (mx - cx) + ny * (my - cy) < 0) ((nx = -nx), (ny = -ny))
    // The tip leans a little along the edge, like combed fur.
    const tx = mx + nx * len * amp + (x2 - x1) * 0.12
    const ty = my + ny * len * amp + (y2 - y1) * 0.12
    const b = len * 0.1
    d += ` Q${f((x1 + tx) / 2 + nx * b)} ${f((y1 + ty) / 2 + ny * b)} ${f(tx)} ${f(ty)} Q${f((tx + x2) / 2 + nx * b * 0.4)} ${f((ty + y2) / 2 + ny * b * 0.4)} ${x2} ${y2}`
  }
  return d + 'Z'
}
/** A closed shape with a soft rounded edge (no tufts): each side bulges out a little. */
function soft(points: [number, number][], amp = 0.12) {
  const n = points.length
  const cx = points.reduce((s, p) => s + p[0], 0) / n
  const cy = points.reduce((s, p) => s + p[1], 0) / n
  let d = `M${points[0][0]} ${points[0][1]}`
  for (let i = 0; i < n; i++) {
    const [x1, y1] = points[i]
    const [x2, y2] = points[(i + 1) % n]
    const mx = (x1 + x2) / 2
    const my = (y1 + y2) / 2
    const len = Math.hypot(x2 - x1, y2 - y1)
    let nx = -(y2 - y1) / len
    let ny = (x2 - x1) / len
    if (nx * (mx - cx) + ny * (my - cy) < 0) ((nx = -nx), (ny = -ny))
    d += ` Q${(mx + nx * len * amp).toFixed(1)} ${(my + ny * len * amp).toFixed(1)} ${x2} ${y2}`
  }
  return d + 'Z'
}
/** Points around an ellipse, starting at the top. */
const ring = (cx: number, cy: number, rx: number, ry: number, n: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (Math.PI * 2 * i) / n
    return [+(cx + Math.cos(a) * rx).toFixed(1), +(cy + Math.sin(a) * ry).toFixed(1)]
  })

// Precomputed shapes (viewBox 400 x 480, feet at y 470).
// The head is one smooth round dome (a few tufts on the crown) with fluffy cheeks at the bottom.
const HEAD_RX = 112
const HEAD_RY = 100
const CHEEKS = tufts([
  ...Array.from({ length: 9 }, (_, i): [number, number] => {
    const a = (Math.PI * (8 + i * 20.5)) / 180
    return [+(200 + Math.cos(a) * (HEAD_RX + 4)).toFixed(1), +(140 + Math.sin(a) * (HEAD_RY + 4)).toFixed(1)]
  }),
  [150, 150],
  [250, 150],
], 0.16)
const TOP_TUFT = 'M172 48 Q180 24 194 38 Q200 18 208 38 Q222 26 228 50 Z'
const EAR = tufts([[18, -10], [-4, -14], [-22, -2], [-34, 26], [-40, 64], [-42, 104], [-38, 138], [-26, 160], [-8, 166], [8, 156], [16, 128], [20, 90], [22, 50], [22, 14]], 0.18)
const TORSO = 'M150 212 C180 204 220 204 250 212 C286 240 306 298 309 358 C312 416 290 450 246 451 L154 451 C110 450 88 416 91 358 C94 298 114 240 150 212Z'
const BELLY = soft(ring(200, 384, 60, 57, 10), 0.12)
const RUFF = tufts([[104, 214], [150, 198], [200, 194], [250, 198], [296, 214], [306, 254], [298, 296], [282, 312], [274, 286], [262, 256], [236, 240], [200, 234], [164, 240], [144, 258], [136, 286], [124, 312], [102, 296], [94, 254]], 0.14)
// A little red qipao-style vest with a hem that slants down to one side.
const VEST_SHAPE = 'M150 234 C176 226 228 226 254 234 C262 264 268 300 272 332 C274 344 266 350 254 346 L162 320 C150 316 146 308 146 296 C144 272 146 252 150 234Z'
const MASK = soft([[124, 166], [146, 136], [176, 140], [200, 150], [224, 140], [254, 136], [276, 166], [272, 200], [246, 222], [200, 228], [154, 222], [128, 200]], 0.12)
const TAIL_BLOB = tufts(ring(50, -54, 54, 60, 11), 0.22)
const TAIL_MID = tufts(ring(46, -57, 42, 46, 10), 0.2)
const TAIL_STEM = soft([[-16, 12], [18, 2], [40, -26], [14, -44], [-12, -18]], 0.1)
const TAIL_IN = tufts(ring(43, -56, 29, 32, 8), 0.2)
const ARM = 'M-19 2 C-19 -20 19 -20 19 2 C22 16 21 34 17 50 L-17 50 C-21 34 -22 16 -19 2Z'
const LEG = 'M-32 -30 H32 C38 -6 34 20 30 42 H-30 C-34 20 -38 -6 -32 -30Z'
const POT = 'M-26 -10 C-30 -34 30 -34 26 -10 C28 12 -28 12 -26 -10Z'
const FOOT = 'M-36 7 C-36 -10 -18 -17 0 -17 C18 -17 36 -10 36 7 C36 15 28 18 18 18 H-18 C-28 18 -36 15 -36 7Z'

/** Dou Dou the Pekingese puppy. Actions: hop, cheer, wave, run, nod, wiggle, pour (tea), sniff, shake. Voice: doudou. */
export const DouDou = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; flip?: boolean; onTap?: () => void }>(function DouDou({ height, style, flip, onTap }, ref) {
  const [m] = useState(() => ({ earL: spring(120, 10), earR: spring(120, 10), tail: spring(90, 6), prevLift: 0 }))
  const id = useId().replace(/:/g, '')
  const url = (name: string) => `url(#${id}-${name})`
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'doudou',
    actions: DOUDOU_ACTIONS,
    eyes: [200, 145],
    reach: [200, 175],
    frame: (f, p) => {
      const { t, p: q, action: a } = f
      const breathe = Math.sin(t * 2.4)
      let sx = 1 - breathe * 0.008
      let sy = 1 + breathe * 0.014
      let lift = 0
      let lean = 0
      let head = Math.sin(t * 0.9) * 2.5 + f.look.x * 4
      let headY = 2 + breathe * 1.5
      let armL = 16 + Math.sin(t * 2.4) * 2
      let armR = 16 + Math.sin(t * 2.4 + 0.5) * 2
      let legL = 0
      // How far each shoulder rises (her arms are short, so a raised arm lifts from the shoulder too).
      let shL = 0
      let shR = 0
      let legR = 0
      let wag = Math.sin(t * 3.2) * 7
      let happy = false
      let open = 0
      let tip = 0
      let pot = 0
      let noseS = 1
      let squint = 1
      let earPerk = 0

      // Talking: little head bobs with her syllables.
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
        lift = air * (cheer ? 50 : 72)
        headY += crouch * 12 - air * 4
        const up = cheer ? smooth(span(q, 0, 0.1)) * (1 - smooth(span(q, 0.9, 1))) : air
        armL = lerp(armL, cheer ? 140 + Math.sin(q * Math.PI * 8) * 12 : 110, up)
        armR = lerp(armR, cheer ? 140 + Math.sin(q * Math.PI * 8 + 1) * 12 : 110, up)
        shL = shR = -22 * up
        legL = legR = -crouch * 10 + air * 8
        wag = Math.sin(t * 18) * 18
        if (cheer) ((happy = true), (open = 0.55))
      } else if (a === 'wave') {
        const up = smooth(span(q, 0, 0.16)) * (1 - smooth(span(q, 0.84, 1)))
        armR = lerp(armR, 162 + Math.sin(q * Math.PI * 7) * 20, up)
        shR = -30 * up
        head += up * 7
        lean -= up * 3
        open = up * 0.25
        happy = up > 0.5
        wag = Math.sin(t * 12) * 14
      } else if (a === 'run') {
        const s = Math.sin(q * Math.PI * 2)
        const b = Math.abs(Math.sin(q * Math.PI * 2))
        lift = b * 16
        sy += (0.5 - b) * 0.08
        sx -= (0.5 - b) * 0.05
        lean += 6
        legL = s * 30
        legR = -s * 30
        armL = 10 - s * 30
        armR = 10 + s * 30
        head -= s * 2
        headY += (1 - b) * 4
        open = 0.3
        wag = Math.sin(t * 16) * 16
      } else if (a === 'nod') {
        const n = Math.abs(Math.sin(q * Math.PI * 2)) * bell(q)
        headY += n * 17
        head += n * 4
        sy -= n * 0.03
        happy = q > 0.15 && q < 0.85
      } else if (a === 'wiggle') {
        lean += Math.sin(q * Math.PI * 6) * 9 * bell(q)
        sx += Math.abs(Math.sin(q * Math.PI * 6)) * 0.04 * bell(q)
        headY += Math.abs(Math.sin(q * Math.PI * 6)) * 4 * bell(q)
        wag = Math.sin(q * Math.PI * 14) * 40
        happy = true
        open = 0.3 * bell(q)
      } else if (a === 'shake') {
        head += Math.sin(q * Math.PI * 6) * 13 * bell(q)
        earPerk = -6 * bell(q)
      } else if (a === 'pour') {
        const ext = smooth(span(q, 0, 0.22)) * (1 - smooth(span(q, 0.82, 1)))
        pot = ext
        armR = lerp(armR, 112, ext)
        shR = -16 * ext
        tip = bell(span(q, 0.28, 0.78))
        lean += ext * 3
        head += ext * 5 + tip * 3
        headY += tip * 4
      } else if (a === 'sniff') {
        const fwd = bell(q)
        headY += fwd * 10
        head -= fwd * 5
        lean += fwd * 4
        noseS = 1 + Math.abs(Math.sin(q * Math.PI * 9)) * 0.22 * fwd
        squint = 1 - fwd * 0.55
        earPerk = 10 * fwd
      }

      // Ears and tail follow through: they flop up when she falls and lag when she rises or turns.
      const dt = Math.max(f.dt, 1 / 120)
      const v = (lift - m.prevLift) / dt
      m.prevLift = lift
      const drive = Math.max(-18, Math.min(24, -v * 0.06))
      const eL = Math.max(-8, Math.min(48, m.earL.step(4 + drive + earPerk - (head - lean) * 0.6, f.dt)))
      const eR = Math.max(-8, Math.min(48, m.earR.step(4 + drive + earPerk + (head + lean) * 0.6, f.dt)))
      const tl = m.tail.step(wag - v * 0.04, f.dt)

      setT(p.root, `translate(0 ${-lift}) translate(200 468) rotate(${lean}) scale(${sx} ${sy}) translate(-200 -468)`)
      setT(p.shadow, `translate(200 470) scale(${1 - Math.min(0.5, lift / 200)})`)
      setT(p.head, `translate(0 ${headY}) rotate(${head} 200 214)`)
      setT(p.earL, `translate(94 132) rotate(${eL})`)
      setT(p.earR, `translate(306 132) scale(-1 1) rotate(${eR})`)
      setT(p.tail, `translate(284 400) rotate(${tl})`)
      setT(p.armL, `translate(${116 + shL * 0.2} ${302 + shL}) rotate(${armL})`)
      setT(p.armR, `translate(${284 - shR * 0.2} ${302 + shR}) scale(-1 1) rotate(${armR})`)
      setT(p.legL, `translate(156 420) rotate(${legL})`)
      setT(p.legR, `translate(244 420) rotate(${-legR})`)
      setT(p.nose, `translate(200 150) scale(${noseS}) translate(-200 -150)`)
      show(p.teapot, pot > 0.02)
      setT(p.teapot, `translate(0 60) rotate(${-armR + tip * 42}) scale(${1 + pot * 0.5})`)

      for (const [eye, openG, arc, shine, x] of [
        [p.eyeL, p.openL, p.happyL, p.shineL, 150],
        [p.eyeR, p.openR, p.happyR, p.shineR, 250],
      ] as const) {
        setT(eye, `translate(${x} 150) scale(1 ${happy ? 1 : f.blink * squint})`)
        show(openG, !happy)
        show(arc, happy)
        setT(shine, `translate(${f.look.x * 4} ${f.look.y * 4})`)
      }

      const mo = Math.min(1, Math.max(open, f.mouth * 1.15))
      if (mo > 0.05) {
        const w = 13 + mo * 5
        setA(p.mouth, 'd', `M${200 - w} 166 Q200 170 ${200 + w} 166 Q${200 + w * 0.85} ${167 + 26 * mo} 200 ${169 + 26 * mo} Q${200 - w * 0.85} ${167 + 26 * mo} ${200 - w} 166Z`)
        setA(p.tongueOpen, 'd', `M${190} ${164 + 22 * mo} Q200 ${156 + 16 * mo} 210 ${164 + 22 * mo} Q208 ${168 + 26 * mo} 200 ${168 + 26 * mo} Q192 ${168 + 26 * mo} 190 ${164 + 22 * mo}Z`)
      } else {
        setA(p.mouth, 'd', '')
        setA(p.tongueOpen, 'd', '')
      }
      show(p.smile, mo <= 0.05)
    },
  })

  const tail = (
    <g ref={part('tail')}>
      <path fill={FUR_SHADE} d={TAIL_STEM} />
      {/* golden fur round the outside of the plume, so its pale middle shows on sand */}
      <path fill={FUR} d={TAIL_BLOB} />
      <path fill={FUR_SHADE} clipPath={url('tail')} d="M92 -112 C110 -70 96 -20 54 -6 C30 0 10 -6 -8 -18 V30 H130 V-112Z" />
      <path fill={TAIL} d={TAIL_MID} />
      <path fill={CREAM} d={TAIL_IN} />
      <path {...line(3, CREAM_DEEP)} d="M36 -74 Q52 -72 57 -56 Q58 -44 48 -39" />
    </g>
  )
  const leg = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'legL' : 'legR')}>
      {/* her short legs stand in her tummy's shade */}
      <path fill={FUR_SHADE} d={LEG} />
      <g transform={`translate(${s === 'L' ? -4 : 4} 36)`}>
        <path fill={CREAM} d={FOOT} />
        <g clipPath={url('foot')}>
          <path fill={CREAM_SHADE} d="M-40 6 C-26 13 18 14 30 -4 H40 V22 H-40Z" />
        </g>
        <path {...line(3, CREAM_DEEP)} d="M-10 5 V13 M8 5 V13" />
      </g>
    </g>
  )
  const trim = (color: string) => (
    <>
      <path {...line(4.5, color)} d="M150 309 L262 341 M202 238 C204 268 220 300 266 324" />
      {[272, 294].map((y, i) => (
        <g key={y} transform={`translate(${190 + i * 5} ${y})`}>
          <path {...line(3.6, color)} d="M-4 0 C-8 -7 -15 -5 -14 0 C-15 5 -8 7 -4 0 M4 0 C8 -7 15 -5 14 0 C15 5 8 7 4 0" />
          <circle fill={color} r="5" />
        </g>
      ))}
    </>
  )
  const vest = (
    <g>
      <path fill={VEST} d={VEST_SHAPE} />
      <g clipPath={url('vest')}>
        <path fill={VEST_LIGHT} d="M140 240 H164 C158 266 158 290 162 312 L140 316Z" />
        {trim(GOLD)}
      </g>
      {/* Under her chin and down the right side: the whole vest again in its shade colors. */}
      <g clipPath={url('vest')}>
        <g clipPath={url('vestShade')}>
          <path fill={VEST_SHADE} d={VEST_SHAPE} />
          {trim(GOLD_SHADE)}
        </g>
      </g>
    </g>
  )
  const lower = (
    <>
      {leg('L')}
      {leg('R')}
      <path fill={FUR} d={TORSO} />
      <g clipPath={url('torso')}>
        <path fill={FUR_SHADE} d="M264 210 C286 290 292 370 272 408 C246 446 140 444 84 396 V460 H320 V210Z" />
      </g>
      <path fill={CREAM} d={BELLY} />
      <g clipPath={url('belly')}>
        <path fill={CREAM_SHADE} d="M246 330 C254 390 232 432 150 428 V450 H270 V330Z" />
        <path fill={CREAM_SHADE} d={VEST_SHAPE} transform="translate(-2 11)" />
      </g>
      <path {...line(3, CREAM_DEEP)} d="M200 408 Q203 413 200 418" />
      {vest}
      {/* The cream mane under her chin drapes over the vest's edges. */}
      <path fill={CREAM} d={RUFF} />
      <g clipPath={url('ruff')}>
        <path fill={CREAM_SHADE} d="M90 180 H310 V320 H284 C292 290 290 270 270 262 C240 268 160 268 130 262 C112 258 100 250 90 240Z" />
      </g>
    </>
  )
  const arm = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'armL' : 'armR')}>
      <path fill={FUR} d={ARM} />
      {/* The shade is on the right on both arms (the right one is mirrored). */}
      <g transform={s === 'R' ? 'scale(-1 1)' : undefined}>
        <g clipPath={url('arm')}>
          <path fill={FUR_SHADE} d="M8 -24 C14 0 14 24 8 54 H30 V-24Z" />
        </g>
        <circle fill={CREAM_SHADE} cx="0" cy="52" r="20" />
        <circle fill={CREAM} cx="-2" cy="50.5" r="17.6" />
      </g>
      <ellipse fill={PAD} cx="0" cy="56" rx="8" ry="6.5" />
      {[-9, 0, 9].map((x) => (
        <circle key={x} fill={PAD} cx={x} cy={x === 0 ? 42 : 45} r="3.8" />
      ))}
      {s === 'R' && (
        <g ref={part('teapot')}>
          {/* A little jade teapot (only while pouring). Drawn in the mirrored arm, so the spout points outward. */}
          <g transform="scale(-1 1)">
            <path {...line(6, JADE_SHADE)} d="M-22 -18 C-44 -22 -44 8 -22 3" />
            <path fill={JADE_SHADE} d="M16 -14 C32 -12 34 -26 43 -32 L52 -25 C44 -16 40 6 14 6Z" />
            <path fill={JADE} d={POT} />
            <g clipPath={url('pot')}>
              <path fill={JADE_SHADE} d="M12 -34 C20 -10 10 4 -26 0 V14 H36 V-34Z" />
            </g>
            <path {...line(4, JADE_LIGHT)} d="M-18 -10 C-18 -17 -14 -21 -9 -23" />
            <path fill={GOLD} d="M-13 -26 C-11 -36 11 -36 13 -26 Q0 -22 -13 -26Z" />
            <path fill={GOLD_SHADE} d="M3 -33.4 C9 -32.6 12 -30 13 -26 Q8 -24.3 3 -24Z" />
            <circle fill={GOLD} cy="-36" r="4.5" />
          </g>
        </g>
      )}
    </g>
  )
  const ear = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'earL' : 'earR')}>
      <path fill={EAR_FUR} d={EAR} />
      <g clipPath={url('ear')}>
        {s === 'L' ? (
          <path fill={FUR} d="M10 -30 C-20 0 -26 50 -31 90 C-32 104 -34 112 -50 116 H-70 V-30Z" />
        ) : (
          <path fill={FUR_SHADE} d="M10 -30 C-16 10 -22 60 -24 110 C-24 130 -14 144 10 146 V190 H-70 V-30Z" />
        )}
        {/* the shade her head drops on it */}
        <path fill={FUR_DEEP} opacity="0.55" d="M-2 -20 C18 20 12 70 4 104 C6 118 16 128 34 130 V-20Z" />
      </g>
      <path {...line(3.5, FUR_DEEP)} d="M-14 66 Q-20 100 -14 134 M-30 104 Q-33 126 -26 144" />
    </g>
  )
  const head = (
    <g ref={part('head')}>
      {ear('L')}
      {ear('R')}
      <ellipse fill={FUR} cx="200" cy="140" rx={HEAD_RX} ry={HEAD_RY} />
      <path fill={FUR} d={CHEEKS} />
      <path fill={FUR} d={TOP_TUFT} />
      <g clipPath={url('head')}>
        <path fill={FUR_SHADE} d="M262 26 C304 74 310 140 290 192 C270 236 160 254 92 204 V270 H340 V26Z" />
        <path fill={FUR_LIGHT} d="M84 150 C84 84 126 36 186 36 C164 58 128 74 112 112 C106 128 100 142 84 150Z" />
      </g>
      <g transform="translate(200 160) scale(1.12) translate(-200 -160)">
        {/* Cream mask: muzzle, cheeks and eyebrow spots, with an apricot stripe down between the eyes. */}
        <path fill={CREAM} d={MASK} />
        <g clipPath={url('mask')}>
          <path fill={CREAM_SHADE} d="M284 160 C272 206 220 226 130 208 V240 H290Z" />
          <ellipse fill={CREAM_LIGHT} cx="200" cy="172" rx="42" ry="26" />
        </g>
        <ellipse fill={CREAM} cx="148" cy="108" rx="18" ry="11" transform="rotate(-14 148 108)" />
        <ellipse fill={CREAM} cx="252" cy="108" rx="18" ry="11" transform="rotate(14 252 108)" />
        <path fill={FUR} d="M186 92 C192 82 208 82 214 92 L208 138 C205 146 195 146 192 138Z" />
        <ellipse fill={BLUSH} cx="132" cy="182" rx="16" ry="10" />
        <ellipse fill={BLUSH} cx="268" cy="182" rx="16" ry="10" />
        {(['L', 'R'] as const).map((s) => (
          <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')}>
            <g ref={part(s === 'L' ? 'openL' : 'openR')}>
              <path {...line(3.5)} d={s === 'L' ? 'M-19 -13 L-29 -19 M-22 -4 L-32 -6' : 'M19 -13 L29 -19 M22 -4 L32 -6'} />
              <ellipse fill={EYE} rx="23" ry="25" />
              <g ref={part(s === 'L' ? 'shineL' : 'shineR')}>
                <circle fill="#fff" cx="-7" cy="-9" r="8.5" />
                <circle fill="#fff" cx="8" cy="8" r="3.6" />
              </g>
            </g>
            <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(5)} d="M-18 4 Q0 -16 18 4" />
          </g>
        ))}
        <g ref={part('nose')}>
          <path fill={EYE} d="M186 146 C186 138 214 138 214 146 C214 154 205 160 200 160 C195 160 186 154 186 146Z" />
          <ellipse fill="#fff" opacity="0.6" cx="194" cy="144" rx="4" ry="2.4" />
        </g>
        <path ref={part('mouth')} fill="#8E3432" d="" />
        <path ref={part('tongueOpen')} fill={TONGUE} d="" />
        <g ref={part('smile')}>
          <path fill={TONGUE} d="M187 169 Q200 164 213 169 Q216 197 200 198 Q184 197 187 169Z" />
          <path fill="#DE6E78" d="M187 169 Q200 164 213 169 L213 176 Q200 168 187 176Z" />
          <path {...line(2.4, '#DE6E78')} d="M200 176 L200 187" />
          <path {...line(3.6)} d="M178 163 Q189 175 200 162 Q211 175 222 163" />
        </g>
      </g>
      {/* Pink bow at the top of her right ear, with its soft shade on her fur. */}
      <g transform="translate(284 70) rotate(18)">
        <path fill={FUR_DEEP} opacity="0.55" d="M4 6 L-20 -8 C-30 4 -26 20 -16 25 Q-4 20 4 6Z" />
        {[-1, 1].map((k) => (
          <g key={k} transform={k === 1 ? undefined : 'scale(-1 1)'}>
            <path fill={k === 1 ? BOW_SHADE : BOW} d="M0 0 C8 -10 16 -17 24 -19 C31 -20 33 -10 32 0 C32 10 29 19 22 18 C14 17 6 10 0 0Z" />
            <path fill={k === 1 ? BOW : BOW_LIGHT} d="M4 -4 C11 -12 17 -16 24 -17 C29 -16 30 -9 29 -3 C20 -7 12 -7 4 -4Z" />
            <path {...line(2.4, k === 1 ? '#D4577F' : BOW_SHADE)} d="M9 1 Q15 1 20 4" />
          </g>
        ))}
        <circle fill={BOW_SHADE} r="8" />
        <circle fill={BOW_LIGHT} cx="-1.5" cy="-1.5" r="5.5" />
      </g>
    </g>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Dou Dou' : undefined} style={{ height, overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <defs>
        {(
          [
            ['tail', TAIL_BLOB],
            ['foot', FOOT],
            ['torso', TORSO],
            ['belly', BELLY],
            ['ruff', RUFF],
            ['vest', VEST_SHAPE],
            ['vestShade', 'M130 220 H290 V360 H256 C260 330 258 300 246 282 C234 264 200 264 130 260Z'],
            ['arm', ARM],
            ['pot', POT],
            ['ear', EAR],
            ['mask', MASK],
          ] as const
        ).map(([name, d]) => (
          <clipPath key={name} id={`${id}-${name}`}>
            <path d={d} />
          </clipPath>
        ))}
        <clipPath id={`${id}-head`}>
          <ellipse cx="200" cy="140" rx={HEAD_RX} ry={HEAD_RY} />
          <path d={CHEEKS} />
          <path d={TOP_TUFT} />
        </clipPath>
      </defs>
      <ellipse ref={part('shadow')} rx="100" ry="12" fill="#6E3B24" opacity="0.16" />
      <g ref={part('root')}>
        {tail}
        <g ref={part('body')}>{lower}</g>
        {head}
        {arm('L')}
        {arm('R')}
      </g>
    </svg>
  )
})

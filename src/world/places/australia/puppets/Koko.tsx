// Koko the koala: a layered SVG puppet in the flat look: no outlines, form from a base, a shade and a light tone.
// She breathes, blinks, watches her finger, opens her mouth as a leaf comes near, talks in her own voice, and can chew,
// say yuck, yawn, cheer, dance and wiggle. `sleepy` droops her eyelids to sleep.
import { forwardRef, useId, useRef, type CSSProperties } from 'react'
import { bell, clamp, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { ARM, BIB, BODY, EAR, FOOT, HEAD, INNER_EAR, NOSE } from './kokoShapes'

export interface KokoProps {
  height: string
  style?: CSSProperties
  /** 0 = wide awake, 1 = fast asleep (eyelids droop as it rises). */
  sleepy?: number
  /** 0..1 how full her tummy is: it gets a little rounder. */
  full?: number
}

const INK = '#402D46'
const FUR = '#BFB9E4'
const SHADE = '#A098CE'
/** Her body, a tone below her arms and feet, so they stand out in front of it. */
const BACK = '#948BC4'
const DEEP = '#8077B2'
const LIGHT = '#DAD7F4'
const DOWN = '#FFFAF6'
const DOWN_SHADE = '#DBD0EE'
const PAD = '#FA91AD'
/** A thin line for the small details: lashes, brows, smile, creases. */
const line = (w: number, color = INK) => ({ fill: 'none', stroke: color, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const })

function Ear({ flip }: { flip: boolean }) {
  return (
    <g transform={flip ? 'translate(500 0) scale(-1 1)' : undefined}>
      <path d={EAR} fill={FUR} />
      <path d="M26 108C11 139 28 168 49 180L45 166C62 192 101 195 132 170V146C104 172 74 170 58 150L59 160C42 148 31 130 26 108Z" fill={SHADE} />
      {/* the light comes from the left, so only that ear catches it */}
      {!flip && <path d="M98 36C75 30 57 36 46 49L56 50C68 42 82 40 99 45Q104 40 98 36Z" fill={LIGHT} />}
      <path d={INNER_EAR} fill={DOWN} />
      <path d="M149 87C143 71 131 62 117 59C126 84 122 116 104 131L102 122Q95 134 80 146Q106 155 133 145Z" fill={DOWN_SHADE} />
    </g>
  )
}

function Foot({ flip }: { flip: boolean }) {
  return (
    <g transform={flip ? 'translate(356 427) rotate(21) scale(-1 1)' : 'translate(144 427) rotate(-21)'}>
      <path d={FOOT} fill={FUR} />
      <path d="M-45 4C-32 50 26 48 41-18C44-9 45 0 45 9C45 41 28 54 1 54C-27 54-44 36-45 4Z" fill={SHADE} />
      {!flip && <path d="M-41-10C-37-34-22-49-4-50C-1-50 0-45-4-44C-19-41-30-30-34-9C-35-4-42-4-41-10Z" fill={LIGHT} />}
      <g fill={PAD}>
        <path d="M-22 17C-23 8-10-7 0-7C10-7 23 8 22 17C20 30 10 29 0 26C-10 29-20 30-22 17Z" />
        <ellipse cx="-23" cy="-13" rx="7" ry="9" transform="rotate(-23 -23 -13)" />
        <ellipse cy="-25" rx="8" ry="10" />
        <ellipse cx="22" cy="-14" rx="7" ry="9" transform="rotate(23 22 -14)" />
      </g>
      <path d="M-14 14Q-11 7-5 6" {...line(4, '#FFD0D8')} />
    </g>
  )
}

/** Shoulder at the origin, the elbow curves out and the paw curls back in. */
function Arm({ flip }: { flip: boolean }) {
  return (
    <>
      <path d={ARM} fill={FUR} />
      <path d="M-30 1C-27 58 0 71 32 70Q45 78 56 72Q66 70 74 59Q74 70 64 76Q59 85 47 85C19 87-15 67-25 42Q-33 23-30 1Z" fill={SHADE} />
      {!flip && <path d="M-22 6Q-21 21-15 31" {...line(6, LIGHT)} />}
      <path d="M46 83Q39 79 39 71M63 75Q55 73 55 64" {...line(3.5, DEEP)} />
    </>
  )
}

// Turning the palms out as she stretches reveals the little pads on her fingertips.
function OpenPaw({ flip }: { flip: boolean }) {
  return (
    <g transform="rotate(-36)">
      <path d="M-29 0C-26-33 24-33 28 0C32 22 31 40 29 54C44 59 47 77 40 88C43 105 29 115 17 111C10 123-10 123-17 111C-29 115-43 105-40 88C-47 77-44 59-29 54C-32 40-33 20-29 0Z" fill={FUR} />
      <path d="M-29 0C-33 20-32 40-29 54C-44 59-47 77-40 88C-43 105-29 115-17 111C-10 123 10 123 17 111C24 114 32 111 36 106C29 109 20 107 14 103C8 114-8 114-14 103C-26 105-33 97-31 87C-36 77-33 65-19 58C-21 40-22 20-18-5Z" fill={SHADE} />
      <path d="M16 109L14 101M-16 109L-14 101" {...line(3.5, DEEP)} />
      {!flip && <path d="M18 8Q21 25 19 40" {...line(6, LIGHT)} />}
      <g fill={PAD}>
        <ellipse cy="76" rx="18" ry="14" />
        <circle cx="-22" cy="95" r="6.5" />
        <circle cy="102" r="7.5" />
        <circle cx="22" cy="95" r="6.5" />
      </g>
    </g>
  )
}

type Side = 'L' | 'R'
type Part =
  | 'root' | 'above' | 'arms' | 'paws' | 'head' | 'belly' | 'body'
  | `paw${Side}` | `ear${Side}` | `arm${Side}`
  | 'mouth' | 'mouthClip' | 'tongue' | 'smile' | 'tongueOut' | 'zzz'
  | `eye${Side}${'Open' | 'Pupil' | 'Lid' | 'LidLine' | 'Happy' | 'Sleep' | 'Squeeze'}`

// The eyelid comes down over the iris. At full closure the two curves meet in a sleepy smile.
function eyelid(closed: number) {
  const y = 5 * closed
  const top = lerp(-41, 25, closed)
  const a = `M-28 ${y}C-28 ${top} 28 ${top} 28 ${y}`
  const lower = lerp(38, 25, closed)
  const lash = `M-25 ${lerp(y, top, 0.33)}q-6-1-9-7`
  return { line: a + lash, opening: `${a}C28 ${lower} -28 ${lower} -28 ${y}Z` }
}
const WIDE = eyelid(0)

function mouthPaths(m: number) {
  const w = 21 + 14 * m
  const y = 240 + 4 * m
  const bottom = y + 19 + 34 * m
  return {
    opening: `M${250 - w} ${y}Q250 ${y + 7 - 12 * m} ${250 + w} ${y}C${250 + w - 3} ${bottom + 1} ${250 - w + 3} ${bottom + 1} ${250 - w} ${y}Z`,
    tongue: `M222 ${bottom} Q250 ${bottom - 22 - 18 * m} 278 ${bottom}Z`,
  }
}
const GRIN = mouthPaths(0)

/** The map gets the same face, in her resting pose, with no animation loop of its own. */
export function KokoHead({ part }: { part?: (name: Part) => (el: SVGGraphicsElement | null) => void }) {
  const id = useId().replace(/:/g, '')
  const eye = (side: Side, x: number) => (
    <g transform={`translate(${x} 181) scale(.85)`}>
      <clipPath id={`${id}-eye${side}`}>
        <path ref={part?.(`eye${side}Lid`)} d={WIDE.opening} />
      </clipPath>
      <g ref={part?.(`eye${side}Open`)}>
        <g clipPath={`url(#${id}-eye${side})`}>
          <rect x="-30" y="-33" width="60" height="66" fill={DOWN} />
          <g ref={part?.(`eye${side}Pupil`)}>
            <ellipse cy="-3" rx="25" ry="29" fill={INK} />
            <ellipse cy="-2" rx="22" ry="25" fill="#795364" />
            <circle cy="-5" r="19" fill="#302338" />
            <circle cx="-8" cy="-13" r="7.5" fill="white" />
            <circle cx="8" cy="6" r="3.2" fill="white" />
          </g>
        </g>
        <path ref={part?.(`eye${side}LidLine`)} d={WIDE.line} {...line(5)} transform={side === 'R' ? 'scale(-1 1)' : undefined} />
      </g>
      <path ref={part?.(`eye${side}Happy`)} d="M-22 3Q-3-25 22 3" {...line(6)} style={{ display: 'none' }} />
      <path ref={part?.(`eye${side}Sleep`)} d={side === 'L' ? 'M-26 0Q0 23 24 0M-17 5Q-26 7-30 3' : 'M26 0Q0 23-24 0M17 5Q26 7 30 3'} {...line(5)} style={{ display: 'none' }} />
      <path ref={part?.(`eye${side}Squeeze`)} d={side === 'L' ? 'M-14-13L12 0L-14 13' : 'M14-13L-12 0L14 13'} {...line(6)} style={{ display: 'none' }} />
    </g>
  )

  return (
    <g ref={part?.('head')}>
      <defs>
        <clipPath id={`${id}-face`}><path d={HEAD} /></clipPath>
        <clipPath id={`${id}-mouth`}><path ref={part?.('mouthClip')} d={GRIN.opening} /></clipPath>
      </defs>
      <g ref={part?.('earL')}><Ear flip={false} /></g>
      <g ref={part?.('earR')}><Ear flip /></g>
      <g clipPath={`url(#${id}-face)`}>
        <path d={HEAD} fill={FUR} />
        <path d="M116 158C124 112 156 74 206 62L200 72Q216 64 232 66C202 78 182 90 168 108L170 97C148 112 134 134 128 160L124 150Q121 160 116 158Z" fill={LIGHT} />
        <path d="M300 38C356 74 382 128 380 196L373 190Q377 212 376 226L370 219C366 240 356 256 340 270L430 300V60Z" fill={SHADE} />
        <path d="M92 227Q128 244 163 232Q158 231 153 226C210 226 205 198 250 198C295 198 290 226 347 226Q342 231 337 232Q372 244 408 227V315H92Z" fill={DOWN} />
        <path d="M86 228H99C146 306 336 316 384 234L392 227H415V312H86Z" fill={DOWN_SHADE} />
        <g fill="#FFC2D3">
          <ellipse cx="155" cy="249" rx="19" ry="11" />
          <ellipse cx="345" cy="249" rx="19" ry="11" />
        </g>
      </g>
      <path d="M154 133Q165 122 178 126M322 126Q335 122 346 133" {...line(5, '#66557F')} />
      {eye('L', 179)}
      {eye('R', 321)}
      <path ref={part?.('mouth')} d={GRIN.opening} fill="#852D4D" />
      <path ref={part?.('tongue')} d={GRIN.tongue} fill="#FF8DA9" clipPath={`url(#${id}-mouth)`} />
      <path ref={part?.('tongueOut')} fill="#FF8DA9" style={{ display: 'none' }} />
      <path ref={part?.('smile')} d="M232 241Q250 257 268 241" {...line(4.4)} style={{ display: 'none' }} />
      <path d={NOSE} fill="#38293E" />
      <path d="M220 201C220 178 231 158 250 158C268 158 280 178 280 200C265 211 235 211 220 201Z" fill="#50405B" />
      <path d="M229 183Q234 168 246 168C254 168 252 176 244 180Q227 196 229 183Z" fill="#9F91AB" />
      <path d="M223 212Q224 202 237 212Q227 219 223 212ZM277 212Q276 202 263 212Q273 219 277 212Z" fill="#211927" />
    </g>
  )
}

/** Koko the koala. Actions: chew, yuck, yawn, cheer, dance, wiggle. Voice: koko. Eyes follow her finger; mouth opens as a leaf comes near. */
export const Koko = forwardRef<PuppetHandle, KokoProps>(function Koko({ height, style, sleepy = 0, full = 0 }, ref) {
  const armsId = useId()
  const st = useRef({ sleepy: 0, full: 0, headRot: 0, earL: spring(140, 7), earR: spring(140, 7), lid: 0, jaw: 0 }).current
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'koko',
    actions: { chew: 1.3, yuck: 1.1, yawn: 1.9, cheer: 1.1, dance: 1.8, wiggle: 0.7 },
    eyes: [250, 181],
    reach: [250, 247],
    frame: (f, p) => {
      const { t, dt, look } = f
      st.sleepy += (sleepy - st.sleepy) * Math.min(1, dt * 2.5)
      st.full += (full - st.full) * Math.min(1, dt * 4)
      const sl = st.sleepy
      const q = f.p
      const act = f.action

      // Idle: breathing (slower and deeper when sleepy), a gentle sway, glances.
      const breath = Math.sin(t * (2.3 - 1.4 * sl))
      let sx = 1 - breath * 0.006
      let sy = 1 + breath * (0.012 + 0.02 * sl)
      let rootY = 0
      let rootRot = 0
      let headRot = Math.sin(t * 1.1) * 2.5 * (1 - sl) + look.x * 3 * (1 - sl) + sl * 10 + Math.sin(t * 0.8) * 2.5 * sl
      let headY = sl * 7
      let armL = lerp(-6, -16, sl) + breath * 1.8
      let armR = -armL
      let closure = Math.max(1 - f.blink, sl < 0.97 ? sl * 0.82 : 1)
      let eye: 'open' | 'happy' | 'squeeze' | 'sleep' = sl > 0.95 ? 'sleep' : 'open'
      let mouth = f.mouth * 0.8
      let tongueOut = 0
      let pupil = 1
      let stretch = 0
      let reach = 0

      // A leaf coming close: eyes go big, mouth opens, she leans toward it.
      if (f.near > 0.15 && !act && sl < 0.5) {
        const n = (f.near - 0.15) / 0.85
        mouth = Math.max(mouth, 0.15 + 0.6 * n)
        pupil = 1 + 0.12 * n
        closure = Math.min(closure, 0.3)
        headRot += look.x * 4 * n
        headY -= 4 * n
      }

      const env = smooth(span(q, 0, 0.15)) * (1 - smooth(span(q, 0.85, 1)))
      if (act === 'chew') {
        // Close on the leaf's two crunches (0.13s and 0.56s), then one soft last chew.
        const c = Math.abs(Math.sin((q * 3 - 0.3) * Math.PI)) * env
        reach = env
        armL = lerp(armL, -101 - c * 4, reach)
        armR = -armL
        mouth = Math.max(mouth, 0.43 * c)
        eye = 'happy'
        headY += c * 4
        sy *= 1 - 0.02 * c
      } else if (act === 'yuck') {
        headRot += Math.sin(q * Math.PI * 7) * 13 * (1 - q)
        eye = 'squeeze'
        tongueOut = env
        mouth = 0
        armL = lerp(armL, 22, env)
        armR = lerp(armR, -22, env)
        sx *= 1 + Math.sin(q * Math.PI * 14) * 0.015 * env
      } else if (act === 'yawn') {
        const e = bell(span(q, 0.05, 0.85))
        mouth = Math.max(mouth, e)
        if (e > 0.3) eye = 'squeeze'
        stretch = e
        armL = lerp(armL, 162, e)
        armR = -armL
        sy *= 1 + 0.06 * e
        headRot = lerp(headRot, -4, e)
        headY -= 10 * e
      } else if (act === 'cheer') {
        const crouch = bell(span(q, 0, 0.2))
        const air = bell(span(q, 0.2, 0.7))
        const land = bell(span(q, 0.7, 0.85)) - 0.35 * bell(span(q, 0.85, 1))
        sx *= 1 + crouch * 0.1 - air * 0.06 + land * 0.08
        sy *= 1 - crouch * 0.12 + air * 0.08 - land * 0.1
        rootY -= air * 60
        stretch = env
        armL = lerp(armL, 159 + Math.sin(q * Math.PI * 8) * 10, env)
        armR = -armL
        eye = 'happy'
        mouth = Math.max(mouth, 0.7 * env)
      } else if (act === 'dance') {
        const beat = q * Math.PI * 8
        rootRot = Math.sin(beat / 2) * 10 * bell(q)
        rootY -= Math.abs(Math.sin(beat)) * 14 * env
        stretch = env
        armL = lerp(armL, 145 + Math.sin(beat) * 29, env)
        armR = lerp(armR, -145 + Math.sin(beat) * 29, env)
        headRot += Math.sin(beat / 2 + 0.6) * 6 * env
        eye = 'happy'
        mouth = Math.max(mouth, 0.45 * env)
      } else if (act === 'wiggle') {
        const w = wobble(q, 3)
        sx *= 1 + 0.07 * w
        sy *= 1 - 0.07 * w
        rootRot += w * 6
      }
      if (eye !== 'open') closure = 0

      // Ears lag behind the head, then jiggle and settle.
      const vel = (headRot - st.headRot) / Math.max(dt, 0.001)
      st.headRot = headRot
      const earL = st.earL.step(clamp(-vel * 0.05, -14, 14) - sl * 6 + rootY * 0.06, dt)
      const earR = st.earR.step(clamp(-vel * 0.05, -14, 14) + sl * 6 - rootY * 0.06, dt)

      const fx = 1 + st.full * 0.06
      setT(p.root, `translate(0 ${rootY}) rotate(${rootRot} 250 470) translate(250 470) scale(${sx} ${sy}) translate(-250 -470)`)
      setT(p.body, `translate(250 470) scale(${fx} ${1 + st.full * 0.03}) translate(-250 -470)`)
      setT(p.belly, `translate(250 470) scale(${1 + st.full * 0.12} ${1 + st.full * 0.06}) translate(-250 -470)`)
      setT(p.head, `translate(0 ${headY}) rotate(${headRot} 250 297)`)
      setT(p.earL, `rotate(${earL} 150 150)`)
      setT(p.earR, `rotate(${earR} 350 150)`)
      // As the hands turn out, change from curled fingers to the pads of her outstretched palms.
      const palms = stretch > 0.28
      show(p.above, reach > 0.2)
      show(p.arms, !palms)
      show(p.paws, palms)
      if (palms) {
        const extension = 0.82 + stretch * 0.18
        setT(p.pawL, `translate(158 303) rotate(${armL}) scale(${extension})`)
        setT(p.pawR, `translate(342 303) rotate(${armR}) scale(-${extension} ${extension})`)
      } else {
        const y = 303 + 12 * reach
        setT(p.armL, `translate(${158 - 6 * reach} ${y}) rotate(${armL})`)
        setT(p.armR, `translate(${342 + 6 * reach} ${y}) rotate(${armR}) scale(-1 1)`)
      }

      const lid = closure === st.lid ? null : closure ? eyelid(closure) : WIDE
      st.lid = closure
      for (const side of ['L', 'R'] as const) {
        show(p[`eye${side}Open`], eye === 'open')
        show(p[`eye${side}Happy`], eye === 'happy')
        show(p[`eye${side}Sleep`], eye === 'sleep')
        show(p[`eye${side}Squeeze`], eye === 'squeeze')
        setT(p[`eye${side}Pupil`], `translate(${look.x * 5} ${look.y * 5}) scale(${pupil})`)
        if (lid) {
          setA(p[`eye${side}Lid`], 'd', lid.opening)
          setA(p[`eye${side}LidLine`], 'd', lid.line)
        }
      }

      const open = mouth > 0.06 || (sl < 0.5 && act !== 'yuck' && act !== 'chew')
      show(p.mouth, open)
      show(p.tongue, open)
      show(p.smile, !open)
      if (open && st.jaw !== mouth) {
        st.jaw = mouth
        const d = mouth ? mouthPaths(mouth) : GRIN
        setA(p.mouth, 'd', d.opening)
        setA(p.mouthClip, 'd', d.opening)
        setA(p.tongue, 'd', d.tongue)
      }
      show(p.tongueOut, tongueOut > 0.05)
      if (tongueOut > 0.05) setA(p.tongueOut, 'd', `M235 244Q250 256 265 244V${244 + 13 * tongueOut}Q250 ${252 + 36 * tongueOut} 235 ${244 + 13 * tongueOut}Z`)
      show(p.zzz, sl > 0.95)
      if (sl > 0.95) setT(p.zzz, `translate(${421 + Math.sin(t * 1.3) * 6} ${51 - ((t * 14) % 22)})`)
    },
  })

  return (
    <svg ref={svg} viewBox="0 0 500 490" aria-label="Koko the koala" style={{ height, aspectRatio: '500 / 490', overflow: 'visible', display: 'block', ...style }}>
      <g ref={part('root')} strokeLinecap="round" strokeLinejoin="round">
        <g ref={part('body')}>
          <path d={BODY} fill={BACK} />
          <path d="M124 372C146 464 340 466 376 372C384 460 328 474 250 474C172 474 116 460 124 372Z" fill={DEEP} />
        </g>
        <g ref={part('belly')}>
          <path d={BIB} fill={DOWN} />
          <path d="M174 385C190 450 301 466 327 385C327 435 288 458 250 458C212 458 173 435 174 385Z" fill={DOWN_SHADE} />
        </g>
        <path d="M144 300Q250 350 356 300L339 284H161Z" fill="#7D63C4" opacity=".36" />
        <Foot flip={false} />
        <Foot flip />
        <g ref={part('arms')} id={armsId}>
          <g ref={part('armL')} transform="translate(158 303) rotate(-6)"><Arm flip={false} /></g>
          <g ref={part('armR')} transform="translate(342 303) rotate(6) scale(-1 1)"><Arm flip /></g>
        </g>
        <g ref={part('paws')} style={{ display: 'none' }}>
          <g ref={part('pawL')}><OpenPaw flip={false} /></g>
          <g ref={part('pawR')}><OpenPaw flip /></g>
        </g>
        <KokoHead part={part} />
        {/* The same paws come in front of her cheeks to eat. */}
        <use ref={part('above')} href={`#${armsId}`} style={{ display: 'none' }} />
        <g ref={part('zzz')} style={{ display: 'none' }} fontFamily="Fredoka, sans-serif" fontWeight="700" fill="#FFF5CE" stroke="#A098CE" strokeWidth="5" paintOrder="stroke">
          <text fontSize="44">z</text>
          <text x="26" y="-30" fontSize="32">z</text>
        </g>
      </g>
    </svg>
  )
})

// Koko the koala: a layered SVG puppet. She breathes, blinks, watches her finger, opens her mouth as a leaf comes near,
// talks in her own voice, and can chew, say yuck, yawn, cheer, dance and wiggle. `sleepy` droops her eyelids to sleep.
import { forwardRef, useId, useRef, type CSSProperties } from 'react'
import { bell, clamp, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { inkStyle } from '../../../kit/ink'
import { ARM, BIB, BLOSSOM, BODY, EAR, FOOT, HEAD, INNER_EAR, NOSE } from './kokoShapes'

export interface KokoProps {
  height: string
  style?: CSSProperties
  /** 0 = wide awake, 1 = fast asleep (eyelids droop as it rises). */
  sleepy?: number
  /** 0..1 how full her tummy is: it gets a little rounder. */
  full?: number
}

const INK = '#402D46'
const FUR = '#B6B1DA'
const SHADE = '#918ABB'
const DOWN = '#FFFAF6'
const { line } = inkStyle(INK, 4)
const outline = { stroke: INK, strokeWidth: 4.5, strokeLinejoin: 'round' as const }

// Two gum leaves tucked behind a little pink flower.
function Blossom() {
  return (
    <g transform="translate(347 78) rotate(12)" {...outline}>
      <path d="M0 2Q-25-15 0-57Q27-26 0 2Z" fill="#8ADCB3" />
      <path d="M0 3Q14-32 59-29Q47 6 0 3Z" fill="#53BD99" />
      <path d="M0-12L2-34M17-4L41-20" {...line(3, '#D7F6C7')} />
      <path d={BLOSSOM} fill="#FF85AF" />
      <path d="M-32 4Q-27 10-17 6Q-21 26-9 27Q-1 28 0 16Q18 36 21 14Q27 26 16 31Q7 36 0 21Q-8 36-18 29Q-27 24-20 10Q-27 10-32 4Z" stroke="none" fill="#F25B97" />
      <path d="M-11-18Q-9-29 2-27M-27 2Q-32-5-25-9M22-10Q29-10 30-4" {...line(4, '#FFD1DA')} />
      <circle r="12" fill="#FFBB4F" />
      <circle cx="-2" cy="-3" r="7" fill="#FFE583" stroke="none" />
    </g>
  )
}

function Ear({ flip }: { flip: boolean }) {
  return (
    <g transform={flip ? 'translate(500 0) scale(-1 1)' : undefined}>
      <path d={EAR} fill={flip ? '#A8A2D1' : FUR} {...outline} />
      <path d="M26 112Q36 141 53 148L51 139Q76 160 125 143L132 167C108 190 69 195 44 161L45 174Q22 154 26 112Z" fill={SHADE} />
      <path d="M31 90Q39 61 77 53L68 48Q99 33 132 56Q98 42 84 56L91 58Q55 60 31 90Z" fill="#E2DFFF" />
      <path d={INNER_EAR} fill={DOWN} />
      <path d="M140 104C121 65 76 78 71 108Q74 104 81 105Q69 121 84 136L87 129Q105 146 132 134Z" fill="#FFAFBE" />
      <path d="M140 104C127 76 91 75 77 99Q106 81 128 118Z" fill="#E782A3" />
    </g>
  )
}

function Foot({ flip }: { flip: boolean }) {
  return (
    <g transform={flip ? 'translate(356 427) rotate(21) scale(-1 1)' : 'translate(144 427) rotate(-21)'}>
      <path d={FOOT} fill={FUR} {...outline} />
      <path d="M-43 3C-29 51 26 47 43 7C43 39 25 52 1 52C-26 52-43 34-43 3Z" fill={SHADE} />
      <path d="M-35-15Q-29-41-5-44" {...line(5, '#DAD7F4')} />
      <g fill="#FA91AD">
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
function Arm() {
  return (
    <>
      <path d={ARM} fill={FUR} {...outline} />
      <path d="M-27 8Q-16 69 34 70Q45 80 57 74Q65 74 70 66Q69 71 62 74Q58 83 47 83C19 85-14 65-23 41Q-28 28-27 8Z" fill={SHADE} />
      <path d="M-19 8Q-18 21-14 28" {...line(6, '#DAD7F4')} />
      <path d="M47 85Q39 82 39 73M64 76Q54 76 54 66" {...line(3.5)} />
    </>
  )
}

// Turning the palms out as she stretches reveals the little pads on her fingertips.
function OpenPaw() {
  return (
    <g transform="rotate(-36)">
      <path d="M-30 0C-25-32 23-34 29 0Q38 29 30 61C48 84 34 119 12 117Q2 126-10 119C-28 121-37 106-36 91C-49 79-45 61-30 59Q-37 29-30 0Z" fill={FUR} {...outline} />
      <path d="M-27-1Q-25 42-20 65Q-36 69-33 87Q-46 70-27 61Q-34 29-27-1Z" fill={SHADE} />
      <path d="M13 117L12 107M-10 119L-9 108" {...line()} />
      <path d="M18 14Q22 27 19 40" {...line(6, '#DAD7F4')} />
      <g fill="#FF92AD">
        <ellipse cy="76" rx="18" ry="14" />
        <circle cx="-20" cy="96" r="6" />
        <circle cy="102" r="7" />
        <circle cx="20" cy="96" r="6" />
      </g>
    </g>
  )
}

type Side = 'L' | 'R'
type Part =
  | 'root' | 'above' | 'arms' | 'paws' | 'head' | 'belly' | 'body'
  | `paw${Side}` | `ear${Side}` | `arm${Side}` | `blush${Side}`
  | 'mouth' | 'mouthClip' | 'tongue' | 'smile' | 'tongueOut' | 'zzz'
  | `eye${Side}${'Open' | 'Pupil' | 'Lid' | 'LidLine' | 'Happy' | 'Sleep' | 'Squeeze'}`

// The eyelid comes down over the iris. At full closure the two curves meet in a sleepy smile.
function eyelid(closed: number) {
  const y = 5 * closed
  const top = lerp(-41, 25, closed)
  const a = `M-28 ${y}C-28 ${top} 28 ${top} 28 ${y}`
  const lower = lerp(38, 25, closed)
  // Lash roots on the same cubic at t = 1/8 and just under 1/4.
  const outer = lerp(y, top, 0.33)
  const inner = lerp(y, top, 0.53)
  const lashes = `M-25 ${outer}q-7-1-10-8M-20 ${inner}q-6-2-7-8`
  return { line: a + lashes, opening: `${a}C28 ${lower} -28 ${lower} -28 ${y}Z` }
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
    <g transform={`translate(${x} 181)`}>
      <clipPath id={`${id}-eye${side}`}>
        <path ref={part?.(`eye${side}Lid`)} d={WIDE.opening} />
      </clipPath>
      <g ref={part?.(`eye${side}Open`)}>
        <g clipPath={`url(#${id}-eye${side})`}>
          <rect x="-30" y="-33" width="60" height="66" fill={DOWN} />
          <g ref={part?.(`eye${side}Pupil`)}>
            <ellipse cy="-3" rx="25" ry="29" fill={INK} />
            <ellipse cy="-2" rx="22" ry="25" fill={`url(#${id}-iris)`} />
            <circle cy="-5" r="19" fill="#271C34" />
            <circle cx="-9" cy="-14" r="8" fill="white" />
            <circle cx="11" cy="0" r="3.8" fill="white" />
            <path d="M-9 15Q-6 17-2 17" {...line(2.5, '#FFCA94')} />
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
        <linearGradient id={`${id}-iris`} x2="0" y2="1">
          <stop stopColor="#4B2A45" />
          <stop offset="1" stopColor="#C3774A" />
        </linearGradient>
        <radialGradient id={`${id}-fur`} cx=".33" cy=".24" r=".75">
          <stop stopColor="#DCD9F4" />
          <stop offset="1" stopColor={FUR} />
        </radialGradient>
        <clipPath id={`${id}-face`}><path d={HEAD} /></clipPath>
        <clipPath id={`${id}-mouth`}><path ref={part?.('mouthClip')} d={GRIN.opening} /></clipPath>
      </defs>
      <g ref={part?.('earL')}><Ear flip={false} /></g>
      <g ref={part?.('earR')}><Ear flip /></g>
      <g clipPath={`url(#${id}-face)`}>
        <path d={HEAD} fill={`url(#${id}-fur)`} />
        <path d="M296 43Q380 77 384 192L378 188Q382 210 383 219L378 212C358 300 165 308 101 224L93 314H415L429 81Z" fill="#A29BC8" />
        <path d="M89 220Q126 243 163 232Q158 231 153 226C210 226 205 198 250 198C295 198 290 226 347 226Q342 231 337 232Q374 243 411 220L411 315H89Z" fill={DOWN} />
        <path d="M93 222C134 314 349 324 385 232L415 219V312H93Z" fill="#E3DBF2" />
      </g>
      <path d={HEAD} fill="none" {...outline} />
      <path d="M142 109Q161 73 206 61L200 70Q224 55 245 58Q215 65 188 88L192 80Q166 89 142 109Z" fill="#F4F2FF" />
      <path d="M154 133Q165 122 178 126M322 126Q335 122 346 133" {...line(5, '#66557F')} />
      {(['L', 'R'] as const).map((s) => (
        <g key={s} ref={part?.(`blush${s}`)} transform={`translate(${s === 'L' ? 144 : 356} 216)`}>
          <ellipse rx="27" ry="15" fill="#FFA5BA" />
          <path d="M-11 3L-7-4M0 3L4-4M11 3L15-4" {...line(3.2, '#EB759C')} />
        </g>
      ))}
      {eye('L', 179)}
      {eye('R', 321)}
      <path ref={part?.('mouth')} d={GRIN.opening} fill="#852D4D" {...outline} strokeWidth="4" />
      <path ref={part?.('tongue')} d={GRIN.tongue} fill="#FF8DA9" clipPath={`url(#${id}-mouth)`} />
      <path ref={part?.('smile')} d="M232 241Q250 257 268 241" {...line(4.4)} style={{ display: 'none' }} />
      <path ref={part?.('tongueOut')} fill="#FF8DA9" {...outline} strokeWidth="3.6" style={{ display: 'none' }} />
      <path d={NOSE} fill="#38293E" />
      <path d="M220 201C220 178 231 158 250 158C268 158 280 178 280 200C265 211 235 211 220 201Z" fill="#50405B" />
      <path d="M229 183Q234 168 246 168C254 168 252 176 244 180Q227 196 229 183Z" fill="#9F91AB" />
      <path d="M223 212Q224 202 237 212Q227 219 223 212ZM277 212Q276 202 263 212Q273 219 277 212Z" fill="#211927" />
      <Blossom />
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
      let blush = 1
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
        blush = 1 + 0.15 * env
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
      setT(p.blushL, `translate(144 216) scale(${blush})`)
      setT(p.blushR, `translate(356 216) scale(${blush})`)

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
      show(p.smile, !open && tongueOut < 0.05)
      if (open && st.jaw !== mouth) {
        st.jaw = mouth
        const d = mouth ? mouthPaths(mouth) : GRIN
        setA(p.mouth, 'd', d.opening)
        setA(p.mouthClip, 'd', d.opening)
        setA(p.tongue, 'd', d.tongue)
      }
      show(p.tongueOut, tongueOut > 0.05)
      if (tongueOut > 0.05) setA(p.tongueOut, 'd', `M233 242Q250 247 267 242V${244 + 13 * tongueOut}Q250 ${252 + 36 * tongueOut} 233 ${244 + 13 * tongueOut}Z`)
      show(p.zzz, sl > 0.95)
      if (sl > 0.95) setT(p.zzz, `translate(${421 + Math.sin(t * 1.3) * 6} ${51 - ((t * 14) % 22)})`)
    },
  })

  return (
    <svg ref={svg} viewBox="0 0 500 490" aria-label="Koko the koala" style={{ height, aspectRatio: '500 / 490', overflow: 'visible', display: 'block', ...style }}>
      <g ref={part('root')} strokeLinecap="round" strokeLinejoin="round">
        <g ref={part('body')}>
          <path d={BODY} fill={FUR} {...outline} />
          <path d="M127 377C148 464 339 468 372 356C385 439 354 472 250 472C163 472 122 448 127 377Z" fill={SHADE} />
        </g>
        <g ref={part('belly')}>
          <path d={BIB} fill={DOWN} />
          <path d="M174 385C190 450 301 466 327 385C327 435 288 458 250 458C212 458 173 435 174 385Z" fill="#E4DCF2" />
        </g>
        <path d="M144 300Q250 350 356 300L339 284H161Z" fill="#68508F" opacity=".22" />
        <Foot flip={false} />
        <Foot flip />
        <g ref={part('arms')} id={armsId}>
          <g ref={part('armL')} transform="translate(158 303) rotate(-6)"><Arm /></g>
          <g ref={part('armR')} transform="translate(342 303) rotate(6) scale(-1 1)"><Arm /></g>
        </g>
        <g ref={part('paws')} style={{ display: 'none' }}>
          <g ref={part('pawL')}><OpenPaw /></g>
          <g ref={part('pawR')}><OpenPaw /></g>
        </g>
        <KokoHead part={part} />
        {/* The same paws come in front of her cheeks to eat. */}
        <use ref={part('above')} href={`#${armsId}`} style={{ display: 'none' }} />
        <g ref={part('zzz')} style={{ display: 'none' }} fontFamily="Fredoka, sans-serif" fontWeight="700" fill="#FFF5CE" stroke="#695298" strokeWidth="5" paintOrder="stroke">
          <text fontSize="44">z</text>
          <text x="26" y="-30" fontSize="32">z</text>
        </g>
      </g>
    </svg>
  )
})

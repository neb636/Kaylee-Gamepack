// Lupa, an Italian (Apennine) wolf cub girl from Rome: a layered SVG puppet (reference: art/source/world/italy/lupa.png).
// Like Dou Dou in China she stands up on her hind legs like a cartoon character, so she can wave and cheer. Her tall
// pointy ears and bushy tail ride on springs (they perk, lag and flop), she crouches before every hop, and her big
// party trick is a howl: head back, ears flat, a round "ooo" mouth. (She dreams of singing at the opera.)
// Flat look, no outlines: every part has a base, a shade (right and lower side) and a small light (top left).
import { forwardRef, useId, useState, type CSSProperties } from 'react'
import { motion } from 'motion/react'
import { bell, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { BLUSH, EYE, INK, line, TONGUE } from './ink'

export const LUPA_ACTIONS: Record<string, number> = { hop: 0.8, cheer: 1.2, wave: 1.4, howl: 1.8, run: 0.9, nod: 0.7, wiggle: 0.8, wag: 1.2, sniff: 1.1, shake: 0.9 }

type Part =
  | 'root' | 'shadow' | 'body' | 'head' | 'earL' | 'earR' | 'tail' | 'armL' | 'armR' | 'legL' | 'legR'
  | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'shineL' | 'shineR' | 'nose' | 'mouth' | 'tongueOpen' | 'smile' | 'notes'

const FUR = '#C8B6A4'
const FUR_SHADE = '#AE9A87'
const FUR_DEEP = '#967F6C'
const FUR_LIGHT = '#DCCDBD'
const CREAM = '#FBEBD8'
const CREAM_SHADE = '#EFCFB8'
const CREASE = '#CFA389'
const EAR_IN = '#F8B4B4'
const EAR_IN_SHADE = '#E8979D'
const IRIS = '#7A4526'
const IRIS_LIGHT = '#A8683A'
const BROW = '#80604C'
const MOUTH = '#8E3432'
const TONGUE_SHADE = '#DB6E74'
const SCARF = '#FF8FB8'
const SCARF_SHADE = '#F06E9E'
const SCARF_LIGHT = '#FFB3D0'
const PAD = '#F4A3B4'
const LILAC = '#B9A6F5'

// Shapes (viewBox 400 x 480, feet at y 470). The head is a wide soft oval with two fluffy cheek tufts at each side.
const HEAD =
  'M200 42 C256 42 300 70 312 116 C316 132 318 144 324 154 Q330 165 338 172 Q342 177 335 179 Q329 181 325 181 Q328 189 331 195 Q333 201 326 201 Q316 202 308 206 C284 232 244 242 200 242 ' +
  'C156 242 116 232 92 206 Q84 202 74 201 Q67 201 69 195 Q72 189 75 181 Q71 181 65 179 Q58 177 62 172 Q70 165 76 154 C82 144 84 132 88 116 C100 70 144 42 200 42 Z'
const CROWN = 'M160 60 Q168 32 181 31 Q188 32 188 38 Q198 20 210 22 Q216 25 213 34 Q224 29 232 35 Q240 44 242 62 Z'
// Muzzle and cheeks: the cream lower face, with a soft point up between the eyes like the reference.
const MUZZLE = 'M200 130 C214 134 222 154 240 160 C264 168 296 164 304 180 C306 210 256 234 200 234 C144 234 94 210 96 180 C104 164 136 168 160 160 C178 154 186 134 200 130 Z'
// Ear, drawn with its base at 0,0 pointing up (tall and pointy).
const EAR = 'M-42 24 C-42 -30 -24 -86 -5 -114 C2 -123 11 -121 15 -112 C34 -74 44 -30 42 24 Z'
const EAR_INNER = 'M-25 20 C-26 -28 -14 -70 1 -92 Q4 -96 7 -91 C20 -64 28 -28 26 20 Z'
const EAR_TUFT = 'M-27 24 Q-27 -10 -19 -34 Q-16 -40 -13 -34 L-9 -20 Q-4 -34 1 -39 Q5 -40 6 -34 L9 -18 Q14 -24 18 -26 Q22 -26 22 -20 Q26 4 26 24 Z'
const TORSO = 'M200 204 C236 204 260 208 271 226 C286 252 304 300 309 350 C314 410 294 450 246 450 H154 C106 450 86 410 91 350 C96 300 114 252 129 226 C140 208 164 204 200 204 Z'
const CHEST =
  'M154 222 H246 C254 246 258 276 254 304 Q253 310 247 308 L244 306 Q243 334 234 354 Q231 359 226 355 L224 353 Q216 378 203 392 Q200 395 197 392 ' +
  'Q184 378 176 353 L174 355 Q169 359 166 354 Q157 334 156 306 L153 308 Q147 310 146 304 C142 276 146 246 154 222 Z'
// The tail: a big bushy brush that curls up, with a cream tip (anchored at its base, 0,0).
const TAIL =
  'M-24 14 C2 18 34 8 58 -12 Q70 -13 80 -18 Q84 -22 79 -31 C88 -41 95 -53 100 -66 Q109 -70 113 -78 Q114 -84 107 -90 C116 -122 110 -154 92 -167 Q80 -175 68 -166 C48 -150 48 -118 36 -92 C24 -66 6 -48 -24 -30 Z'
const TAIL_TIP = 'M20 -112 L46 -98 Q53 -94 55 -101 L60 -110 L70 -94 Q75 -88 79 -95 L85 -108 L98 -95 Q103 -91 106 -97 L130 -120 V-190 H20 Z'
const ARM = 'M-19 -6 C-15 -18 15 -18 19 -6 C25 10 25 26 20 38 Q14 45 9 39 Q4 45 0 39 Q-4 45 -9 39 Q-14 45 -20 38 C-25 26 -25 10 -19 -6 Z'
const PAW = 'M-19 48 C-20 34 20 34 19 48 C22 56 19 64 13 67 Q9 73 0 72 Q-9 73 -13 67 C-19 64 -22 56 -19 48 Z'
const LEG = 'M-32 -30 H32 C38 -6 36 18 30 36 H-30 C-36 18 -38 -6 -32 -30 Z'
const FOOT = 'M-40 6 C-40 -12 -22 -22 0 -22 C22 -22 40 -12 40 6 C40 16 30 20 19 20 H-19 C-30 20 -40 16 -40 6 Z'

/** Lupa the wolf cub. Actions: hop, cheer, wave, howl, run, nod, wiggle, wag, sniff, shake. Voice: lupa. */
export const Lupa = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; flip?: boolean; onTap?: () => void; mandolin?: string }>(function Lupa({ height, style, flip, onTap, mandolin }, ref) {
  const [m] = useState(() => ({ earL: spring(160, 9), earR: spring(160, 9), tail: spring(80, 6), prevLift: 0 }))
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'lupa',
    actions: LUPA_ACTIONS,
    eyes: [200, 140],
    reach: [200, 185],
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
      let shL = 0
      let shR = 0
      let legL = 0
      let legR = 0
      let wag = Math.sin(t * 2.6) * 6
      let happy = false
      let open = 0
      let round = 0 // 1 = the round "ooo" howl mouth
      let noseS = 1
      let squint = 1
      let earPerk = 0
      let notes = 0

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
        wag = Math.sin(t * 18) * 20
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
      } else if (a === 'howl') {
        // Big breath in (crouch, ears perk), then head back, ears flat, round mouth, a long "awoooo" with a wobble.
        const breath = bell(span(q, 0, 0.22))
        const sing = smooth(span(q, 0.18, 0.32)) * (1 - smooth(span(q, 0.84, 1)))
        sy += breath * -0.06 + sing * 0.05
        sx += breath * 0.04
        headY += breath * 8 - sing * 14
        head = lerp(head, -26 + Math.sin(t * 9) * 2.5, sing)
        lean -= sing * 5
        armL = lerp(armL, 40, sing)
        armR = lerp(armR, 40, sing)
        earPerk = breath * 12 - sing * 26
        round = sing
        squint = 1 - sing
        happy = sing > 0.6
        wag = Math.sin(t * 5) * 10 + sing * 16
        notes = sing
      } else if (a === 'wag') {
        const env = bell(q)
        wag = Math.sin(q * Math.PI * 12) * 34 * env
        lean += Math.sin(q * Math.PI * 12) * 3 * env
        happy = env > 0.3
        open = 0.25 * env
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
        earPerk = -8 * bell(q)
      } else if (a === 'sniff') {
        const fwd = bell(q)
        headY += fwd * 10
        head -= fwd * 5
        lean += fwd * 4
        noseS = 1 + Math.abs(Math.sin(q * Math.PI * 9)) * 0.25 * fwd
        squint = 1 - fwd * 0.55
        earPerk = 12 * fwd
      }

      // Ears stand up (they tilt outward a little and flick back when she lands); the tail lags and swishes.
      const dt = Math.max(f.dt, 1 / 120)
      const v = (lift - m.prevLift) / dt
      m.prevLift = lift
      const drive = Math.max(-14, Math.min(18, v * 0.04))
      const eL = Math.max(-40, Math.min(34, m.earL.step(-earPerk * 0.6 + drive + (head - lean) * 0.4, f.dt)))
      const eR = Math.max(-40, Math.min(34, m.earR.step(-earPerk * 0.6 + drive - (head + lean) * 0.4, f.dt)))
      const tl = m.tail.step(wag - v * 0.05, f.dt)

      setT(p.root, `translate(0 ${-lift}) translate(200 468) rotate(${lean}) scale(${sx} ${sy}) translate(-200 -468)`)
      setT(p.shadow, `translate(200 470) scale(${1 - Math.min(0.5, lift / 200)})`)
      setT(p.head, `translate(0 ${headY}) rotate(${head} 200 220)`)
      setT(p.earL, `translate(128 80) rotate(${-20 - eL})`)
      setT(p.earR, `translate(272 80) scale(-1 1) rotate(${-20 - eR})`)
      setT(p.tail, `translate(282 404) rotate(${tl})`)
      // With the instrument tucked across her belly, both paws rest on it instead of waving beside it.
      setT(p.armL, mandolin ? 'translate(116 302) rotate(-56)' : `translate(${116 + shL * 0.2} ${302 + shL}) rotate(${armL})`)
      setT(p.armR, mandolin ? 'translate(284 302) scale(-1 1) rotate(68)' : `translate(${284 - shR * 0.2} ${302 + shR}) scale(-1 1) rotate(${armR})`)
      setT(p.legL, `translate(156 420) rotate(${legL})`)
      setT(p.legR, `translate(244 420) rotate(${-legR})`)
      setT(p.nose, `translate(200 168) scale(${noseS}) translate(-200 -168)`)
      show(p.notes, notes > 0.3)
      setT(p.notes, `translate(${Math.sin(t * 3) * 6} ${-((t * 40) % 40)})`)

      for (const [eye, openG, arc, shine, x] of [
        [p.eyeL, p.openL, p.happyL, p.shineL, 148],
        [p.eyeR, p.openR, p.happyR, p.shineR, 252],
      ] as const) {
        setT(eye, `translate(${x} 142) scale(1 ${happy ? 1 : f.blink * squint})`)
        show(openG, !happy)
        show(arc, happy)
        setT(shine, `translate(${f.look.x * 4} ${f.look.y * 4})`)
      }

      // Mouth: her voice opens it; the howl makes it a round "o".
      const mo = Math.min(1, Math.max(open, round * 0.9, f.mouth * 1.15))
      if (mo > 0.05) {
        const w = lerp(13 + mo * 5, 9 + mo * 6, round)
        const d = 22 * mo
        setA(p.mouth, 'd', `M${200 - w} 186 Q200 ${186 - round * 8} ${200 + w} 186 Q${200 + w * 0.9} ${188 + d} 200 ${190 + d} Q${200 - w * 0.9} ${188 + d} ${200 - w} 186Z`)
        setA(p.tongueOpen, 'd', round > 0.5 ? '' : `M190 ${184 + 18 * mo} Q200 ${177 + 13 * mo} 210 ${184 + 18 * mo} Q208 ${188 + 22 * mo} 200 ${188 + 22 * mo} Q192 ${188 + 22 * mo} 190 ${184 + 18 * mo}Z`)
      } else {
        setA(p.mouth, 'd', '')
        setA(p.tongueOpen, 'd', '')
      }
      show(p.smile, mo <= 0.05)
    },
  })

  const clip = (name: string) => ({ clipPath: `url(#${id}-${name})` })

  const tail = (
    <g ref={part('tail')}>
      <path fill={FUR} d={TAIL} />
      <g {...clip('tail')}>
        <path fill={FUR_SHADE} d="M-30 -2 C24 -6 66 -40 84 -92 L130 -90 V30 H-30 Z" />
        {/* the root sits in her body's shade */}
        <path fill={FUR_DEEP} d="M-30 -40 C2 -38 36 -14 38 20 H-30 Z" />
        <path fill={CREAM} d={TAIL_TIP} />
        <path fill={CREAM_SHADE} d="M88 -180 C96 -150 92 -120 80 -94 L79 -95 L85 -108 L98 -95 Q103 -91 106 -97 L130 -120 V-190 Z" />
      </g>
    </g>
  )
  const leg = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'legL' : 'legR')}>
      <path fill={FUR_SHADE} d={LEG} />
      <g transform={`translate(${s === 'L' ? -4 : 4} 34)`}>
        <path fill={CREAM_SHADE} d={FOOT} />
        <path fill={CREAM} d="M-40 6 C-40 -12 -22 -22 0 -22 C18 -22 32 -14 34 -2 C35 10 24 15 8 15 H-18 C-30 15 -40 14 -40 6 Z" />
        <path {...line(3.4, CREASE)} d="M-11 3 V12 M9 3 V12" />
      </g>
    </g>
  )
  const lower = (
    <>
      {leg('L')}
      {leg('R')}
      <path fill={FUR} d={TORSO} />
      <g {...clip('torso')}>
        <path fill={FUR_SHADE} d="M262 200 C254 256 268 300 270 340 C272 402 212 442 116 436 V460 H330 V200 Z" />
        <path fill={FUR_LIGHT} d="M94 300 C104 268 116 240 128 222 L140 226 C126 248 116 272 109 296 Q102 308 94 300 Z" />
      </g>
      <path fill={CREAM} d={CHEST} />
      <g {...clip('chest')}>
        <path fill={CREAM_SHADE} d="M236 200 C242 280 240 340 192 400 H270 V200 Z" />
        {/* soft shade under her chin and her bow */}
        <path fill={CREAM_SHADE} d="M140 210 H260 V256 C246 262 236 262 230 272 C234 292 232 306 222 309 C208 312 198 304 192 298 C178 304 166 296 162 286 C162 272 158 262 140 256 Z" />
      </g>
      <path {...line(3.4, CREASE)} d="M184 322 Q189 331 186 340 M210 330 Q206 340 210 348" />
    </>
  )
  const arm = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'armL' : 'armR')}>
      <path fill={CREAM} d={PAW} />
      <g {...clip('paw')}>
        <path fill={CREAM_SHADE} transform={(s === 'R') !== !!mandolin ? 'scale(-1 1)' : undefined} d="M12 30 C18 50 13 66 -4 68 C-10 69 -15 66 -18 60 L-26 62 V78 H26 V30 Z" />
      </g>
      <ellipse fill={PAD} cx="0" cy="59" rx="8" ry="6.5" />
      {[-9, 0, 9].map((x) => (
        <circle key={x} fill={PAD} cx={x} cy={x === 0 ? 46 : 49} r="3.8" />
      ))}
      <path fill={FUR} d={ARM} />
      {/* shade on her right side for both arms (the right arm is mirrored), or underneath when they lie on the mandolin */}
      <g {...clip('arm')}>
        <path fill={FUR_SHADE} transform={(s === 'R') !== !!mandolin ? 'scale(-1 1)' : undefined} d="M21 -6 C15 10 15 24 7 46 H30 V-6 Z" />
      </g>
    </g>
  )
  const ear = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'earL' : 'earR')}>
      <path fill={FUR} d={EAR} />
      <g {...clip('ear')}>
        <path fill={s === 'L' ? FUR_LIGHT : FUR_SHADE} d="M-50 24 V-120 H2 C-18 -86 -34 -40 -34 24 Z" />
        {s === 'L' && <path fill={FUR_SHADE} d="M8 -124 C28 -84 36 -40 34 24 H50 V-124 Z" />}
      </g>
      <path fill={EAR_IN} d={EAR_INNER} />
      <g {...clip('earIn')}>
        <path fill={EAR_IN_SHADE} transform={s === 'R' ? 'scale(-1 1)' : undefined} d={s === 'L' ? 'M4 -100 C14 -60 16 -20 14 24 H34 V-100 Z' : 'M-4 -100 C10 -60 14 -20 12 24 H34 V-100 Z'} />
      </g>
      <path fill={CREAM} d={EAR_TUFT} />
    </g>
  )
  const scarf = (
    <g>
      <path fill={SCARF} d="M136 220 C170 238 230 238 264 220 L261 242 C228 260 172 260 139 242 Z" />
      <path fill={SCARF_SHADE} d="M139 242 C172 260 228 260 261 242 L264 220 Q256 225 246 228 C236 244 176 250 138 235 Z" />
      <path fill={SCARF} d="M194 246 C186 262 172 274 164 283 Q162 287 166 290 C176 297 190 297 199 287 L204 252 Z" />
      <path fill={SCARF_LIGHT} d="M190 256 C184 268 174 276 167 284 Q172 288 176 288 C184 278 192 268 196 256 Z" />
      <path fill={SCARF_SHADE} d="M203 246 C212 262 222 278 229 292 Q231 296 226 299 C214 305 198 303 190 291 Q188 288 190 284 L196 252 Z" />
      <path fill={SCARF} d="M202 248 C209 264 215 280 219 295 Q221 299 215 301 C205 302 196 299 190 291 Q188 288 190 284 L196 252 Z" />
      <circle fill={SCARF_SHADE} cx="200" cy="250" r="14" />
      <circle fill={SCARF} cx="198.5" cy="248.5" r="12" />
      <ellipse fill={SCARF_LIGHT} cx="194" cy="244" rx="4.5" ry="3" transform="rotate(-35 194 244)" />
    </g>
  )
  const headG = (
    <g ref={part('head')}>
      {ear('L')}
      {ear('R')}
      <path fill={FUR} d={CROWN} />
      <path fill={FUR} d={HEAD} />
      <g {...clip('head')}>
        <path fill={FUR_SHADE} d="M270 40 C304 90 306 150 296 190 C270 226 170 238 92 200 L60 212 V250 H350 V40 Z" />
        <path fill={FUR_LIGHT} d="M88 124 C98 84 128 58 164 50 C172 50 172 57 165 61 C134 72 112 94 101 126 C96 136 86 134 88 124 Z" />
      </g>
      <path {...line(3.6, FUR_SHADE)} d="M188 40 Q184 48 186 57 M213 36 Q208 45 211 56" />
      <path fill={CREAM} d={MUZZLE} />
      <g {...clip('muzzle')}>
        <path fill={CREAM_SHADE} d="M310 194 C284 215 240 224 200 224 C160 224 126 214 90 192 V240 H310 Z" />
      </g>
      {/* Pale patches over the eyes, and little brows */}
      <ellipse fill={FUR_LIGHT} cx="146" cy="116" rx="26" ry="12" transform="rotate(-12 146 116)" />
      <ellipse fill={FUR_LIGHT} cx="254" cy="116" rx="26" ry="12" transform="rotate(12 254 116)" />
      <path {...line(3.8, BROW)} d="M132 100 Q146 92 160 98 M240 98 Q254 92 268 100" />
      <ellipse fill={BLUSH} cx="118" cy="190" rx="18" ry="11" />
      <ellipse fill={BLUSH} cx="282" cy="190" rx="18" ry="11" />
      {(['L', 'R'] as const).map((s) => (
        <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')}>
          <g ref={part(s === 'L' ? 'openL' : 'openR')}>
            <path {...line(3.6, EYE)} d={s === 'L' ? 'M-20 -18 L-31 -24 M-25 -8 L-35 -11' : 'M20 -18 L31 -24 M25 -8 L35 -11'} />
            <ellipse fill={EYE} rx="26" ry="29" />
            <ellipse fill={IRIS} cy="3" rx="20" ry="22" />
            <path fill={IRIS_LIGHT} d="M-17 13 Q0 25 17 13 Q11 25 0 25 Q-11 25 -17 13 Z" />
            <ellipse fill={EYE} cy="2" rx="12" ry="14" />
            <g ref={part(s === 'L' ? 'shineL' : 'shineR')}>
              <circle fill="#fff" cx="-8" cy="-10" r="8.5" />
              <circle fill="#fff" cx="9" cy="9" r="3.8" />
            </g>
          </g>
          <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(5, EYE)} d="M-19 4 Q0 -16 19 4" />
        </g>
      ))}
      <g ref={part('nose')}>
        <path fill={EYE} d="M183 161 C183 152 217 152 217 161 C217 172 206 179 200 179 C194 179 183 172 183 161 Z" />
        <ellipse fill="#fff" opacity="0.6" cx="193" cy="160" rx="4.5" ry="2.6" />
      </g>
      <path {...line(3, EYE)} d="M200 178 L200 184" />
      <path ref={part('mouth')} {...line(3, MOUTH)} fill={MOUTH} d="" />
      <path ref={part('tongueOpen')} fill={TONGUE} d="" />
      <g ref={part('smile')}>
        <path fill={TONGUE} d="M188 188 Q200 184 212 188 Q214 211 200 211 Q186 211 188 188 Z" />
        <path {...line(2.6, TONGUE_SHADE)} d="M200 192 V201" />
        <path {...line(3.6, EYE)} d="M176 182 Q188 194 200 184 Q212 194 224 182" />
      </g>
      {/* Music notes float up while she howls (only during the howl). */}
      <g ref={part('notes')} style={{ display: 'none' }}>
        <g transform="translate(236 20) rotate(12)">
          <path {...line(5, SCARF_SHADE)} d="M2 0 L2 -34 L20 -40 L20 -8" />
          <ellipse fill={SCARF_SHADE} cx="-6" cy="2" rx="11" ry="9" />
          <ellipse fill={SCARF_SHADE} cx="12" cy="-6" rx="11" ry="9" />
        </g>
        <g transform="translate(150 -10) rotate(-10)">
          <path {...line(5, LILAC)} d="M2 0 L2 -32 Q4 -22 14 -20" />
          <ellipse fill={LILAC} cx="-6" cy="2" rx="11" ry="9" />
        </g>
      </g>
    </g>
  )
  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Lupa' : undefined} style={{ height, overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <defs>
        {Object.entries({ tail: TAIL, torso: TORSO, chest: CHEST, arm: ARM, paw: PAW, ear: EAR, earIn: EAR_INNER, head: HEAD, muzzle: MUZZLE }).map(([name, d]) => (
          <clipPath key={name} id={`${id}-${name}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <ellipse ref={part('shadow')} rx="100" ry="12" fill={INK} opacity="0.16" />
      <g ref={part('root')}>
        {tail}
        <g ref={part('body')}>{lower}</g>
        {scarf}
        {headG}
        {/* Inside the moving root, behind her paws: the mandolin travels with her body during a howl or hop. */}
        {mandolin && (
          <motion.g initial={{ opacity: 0, x: -160, y: -100, scale: 0.6 }} animate={{ opacity: 1, x: 0, y: 0, scale: 1 }} transition={{ type: 'spring', bounce: 0.25, duration: 0.9 }}>
            <image href={mandolin} x="128" y="245" width="220" height="235" transform="rotate(20 238 362)" />
          </motion.g>
        )}
        {arm('L')}
        {arm('R')}
      </g>
    </svg>
  )
})

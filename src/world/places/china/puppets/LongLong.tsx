// Long Long, the friendly paper dragon head of the New Year dragon dance (reference: art/source/world/china/longlong.png).
// Flat tones, no outline: every paper piece has a base, a cooler shade on its lower right and a little light on its top
// left. A layered SVG puppet: the pink mane, gold whiskers, jade horns and ears hang on springs, so when the head is dragged
// across the plaza they trail behind and flop back (the puppet measures its own on-screen speed). Idle: breathing,
// blinking, eyes that follow her finger. The jaw opens with his voice. Actions: roar (a happy one), nod, wiggle, dance, blink.
//
//   <LongLong ref={ll} height="30vh" />       ll.current?.play('roar')
import { forwardRef, useId, useState, type CSSProperties, type ReactNode } from 'react'
import { bell, lerp, setA, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { EYE } from './ink'

export const LONGLONG_ACTIONS: Record<string, number> = { roar: 1.5, nod: 0.7, wiggle: 0.8, dance: 1.6, blink: 0.3 }

type Part =
  | 'root' | 'anchor' | 'mane' | 'crest' | 'earL' | 'earR' | 'hornL' | 'hornR' | 'whiskL' | 'whiskR' | 'face' | 'jaw'
  | 'eyeL' | 'eyeR' | 'irisL' | 'irisR' | 'mouth' | 'clip' | 'tongue' | 'fangs' | 'smile' | 'nose' | 'gem' | 'blushL' | 'blushR'
  | 'lidL' | 'lidR'

const RED = '#F2484E'
const RED_D = '#D2363F'
const RED_L = '#FF6E6E'
const PINK = '#FF8FB0'
const PINK_D = '#EE6C96'
const PINK_L = '#FFB6CB'
const GOLD = '#FFD04A'
const GOLD_D = '#F2A91E'
const GOLD_L = '#FFE58C'
const JADE = '#8EDDB2'
const JADE_D = '#5FC08F'
const JADE_L = '#C2F3D8'
const CREAM = '#FFF1DC'
const CREAM_D = '#F7D3B0'
const CREAM_L = '#FFFAF0'
const SNOUT = '#F26F73'
const SNOUT_D = '#DB5560'
const MOUTH_IN = '#7A2E2A'
const TONGUE = '#FF7E93'

/** A ring of n round puffs on an ellipse, the same on both sides. `puff` is how round they are (0.5 is a half circle). */
function puffs(cx: number, cy: number, rx: number, ry: number, n: number, puff = 0.56) {
  const at = (i: number) => {
    const a = ((i + 0.5) / n) * Math.PI * 2 + Math.PI / 2
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]
  }
  let [x, y] = at(0)
  let d = `M${x.toFixed(1)} ${y.toFixed(1)}`
  for (let i = 1; i <= n; i++) {
    const [nx, ny] = at(i)
    const r = (Math.hypot(nx - x, ny - y) * puff).toFixed(1)
    d += ` A${r} ${r} 0 0 1 ${nx.toFixed(1)} ${ny.toFixed(1)}`
    ;[x, y] = [nx, ny]
  }
  return d + 'Z'
}
const MANE = puffs(200, 262, 148, 106, 14)
const MANE_MID = puffs(200, 254, 128, 88, 14)
const MANE_IN = puffs(200, 236, 117, 82, 14)
const HEAD = 'M200 78 C270 78 312 122 308 184 C304 246 262 290 200 290 C138 290 96 246 92 184 C88 122 130 78 200 78Z'
const FACE = 'M200 130 C252 128 300 150 296 204 C292 254 252 288 200 288 C148 288 108 254 104 204 C100 150 148 128 200 130Z'
const BEARD = puffs(200, 326, 45, 17, 9, 0.6)
const CREST = 'M200 40 C194 58 166 76 168 108 Q168 126 176 136 L224 136 Q232 126 232 108 C234 76 206 58 200 40Z'
const EAR = 'M8 -2 C-20 -8 -58 -6 -78 22 C-96 46 -84 92 -50 96 C-26 98 0 84 14 60Z'
const HORN = 'M-15 10 C-19 -22 -25 -42 -38 -54 C-48 -64 -32 -80 -21 -69 C-14 -62 -8 -52 -1 -48 C1 -60 3 -76 14 -83 C27 -90 34 -75 26 -66 C15 -53 15 -28 16 10Z'
const MUZZLE = 'M158 230 C160 208 240 208 242 230 C244 252 224 262 200 262 C176 262 156 252 158 230Z'
const NOSE = 'M172 224 C174 210 226 210 228 224 C230 238 216 246 200 246 C184 246 170 238 172 224Z'
const BRIDGE = 'M170 206 C184 194 216 194 230 206 C224 215 176 215 170 206Z'
const browPath = (x: number, y: number) =>
  `M${x - 34} ${y + 8} C${x - 40} ${y - 10} ${x - 16} ${y - 20} ${x - 4} ${y - 14} C${x + 4} ${y - 24} ${x + 26} ${y - 22} ${x + 30} ${y - 6} C${x + 40} ${y - 2} ${x + 38} ${y + 14} ${x + 26} ${y + 14} C${x + 10} ${y + 4} ${x - 12} ${y + 4} ${x - 34} ${y + 8}Z`

/** A whisker: a gold ribbon that starts plump at the muzzle, thins out and curls at its tip. `from` and `to` are the
 *  edges it fills, -1 (upper) to 1 (lower), so the same curve draws its darker underside. */
function whisker(from: number, to: number) {
  const curves = [
    [[6, -2], [-36, 16], [-84, 14], [-112, -8]],
    [[-112, -8], [-128, -22], [-118, -42], [-101, -38]],
    [[-101, -38], [-88, -34], [-90, -18], [-102, -17]],
  ]
  const up: string[] = []
  const down: string[] = []
  curves.forEach(([a, b, c, d], n) => {
    for (let i = n ? 1 : 0; i <= 12; i++) {
      const u = i / 12
      const v = 1 - u
      const at = (k: 0 | 1) => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]
      const dir = (k: 0 | 1) => v * v * (b[k] - a[k]) + 2 * v * u * (c[k] - b[k]) + u * u * (d[k] - c[k])
      const len = Math.hypot(dir(0), dir(1))
      const w = 7.5 - (n + u) * 1.1
      const p = (e: number) => `${(at(0) + (dir(1) / len) * w * e).toFixed(1)} ${(at(1) - (dir(0) / len) * w * e).toFixed(1)}`
      up.push(p(from))
      down.unshift(p(to))
    }
  })
  return `M${up.join('L')}L${down.join('L')}Z`
}
const WHISK = whisker(-1, 1)
const WHISK_D = whisker(0.05, 1)

/** One paper piece: a base, the shade along its lower right and the light along its top left. `flip` is for a piece
 *  inside a mirrored group, so its shade still falls on the right. */
function Paper({ id, d, fill, shade, light, by = 7, lit = 5, flip, children }: { id: string; d: string; fill: string; shade: string; light?: string; by?: number; lit?: number; flip?: boolean; children?: ReactNode }) {
  const k = flip ? -1 : 1
  const rest = `M-900 -900H1300V1300H-900Z ${d}`
  return (
    <>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={fill} />
      <g clipPath={`url(#${id})`}>
        {children}
        <path d={rest} fillRule="evenodd" fill={shade} transform={`translate(${-by * k} ${-by})`} />
        {light && <path d={rest} fillRule="evenodd" fill={light} transform={`translate(${lit * k} ${lit})`} />}
      </g>
    </>
  )
}

/** Long Long the paper dragon head. Actions: roar, nod, wiggle, dance, blink. Voice: longlong. */
export const LongLong = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; flip?: boolean; onTap?: () => void }>(function LongLong({ height, style, flip, onTap }, ref) {
  const [m] = useState(() => ({
    mane: spring(120, 6), wL: spring(90, 5), wR: spring(90, 5), hL: spring(140, 7), hR: spring(140, 7), eL: spring(160, 8), eR: spring(160, 8),
    prevX: NaN, prevY: NaN, vx: 0, vy: 0,
  }))
  const clipId = useId().replace(/:/g, '')
  const id = (name: string) => `${clipId}-${name}`
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'longlong',
    actions: LONGLONG_ACTIONS,
    eyes: [200, 190],
    frame: (f, p) => {
      const { t, p: q, action: a } = f
      const breathe = Math.sin(t * 2.4)
      let sx = 1 - breathe * 0.008
      let sy = 1 + breathe * 0.014
      let rot = Math.sin(t * 0.9) * 1.2 + f.look.x * 2
      let lift = 0
      let open = 0.55
      let eyeS = 1
      let pop = 0
      let squint = false
      let jawExtra = 0

      // Speed on screen (px/s), so the mane and whiskers trail behind when he is dragged along.
      const a0 = p.anchor.getBoundingClientRect()
      if (!Number.isNaN(m.prevX)) {
        const dt = Math.max(f.dt, 1 / 120)
        m.vx += ((a0.left - m.prevX) / dt - m.vx) * 0.35
        m.vy += ((a0.top - m.prevY) / dt - m.vy) * 0.35
      }
      m.prevX = a0.left
      m.prevY = a0.top
      const scaleFix = Math.max(0.3, a0.width || 1) // anchor is 1 unit wide, so its screen width is px per unit
      const ux = m.vx / scaleFix
      const uy = m.vy / scaleFix

      open += f.mouth * 0.75
      rot += Math.sin(t * 12) * f.mouth * 1.6
      lift += f.mouth * 3

      if (a === 'roar') {
        const anti = bell(span(q, 0, 0.26))
        const shout = bell(span(q, 0.26, 0.82))
        const land = wobble(span(q, 0.8, 1), 2)
        sy += -anti * 0.1 + shout * 0.06 + land * -0.05
        sx += anti * 0.07 - shout * 0.03 + land * 0.05
        rot += -anti * 6 + shout * 4
        lift += -anti * 8 + shout * 12
        open = lerp(open, 1, smooth(span(q, 0.22, 0.34)) * (1 - smooth(span(q, 0.8, 0.94)))) - anti * 0.25
        pop = shout
        squint = shout > 0.4
        jawExtra = shout
      } else if (a === 'nod') {
        const n = Math.abs(Math.sin(q * Math.PI * 2)) * bell(q)
        lift += n * 10
        sy -= n * 0.05
        rot += n * 2
        open = 0.6
      } else if (a === 'wiggle') {
        const w = Math.sin(q * Math.PI * 6) * bell(q)
        rot += w * 12
        sx += Math.abs(w) * 0.04
        open = 0.7
        squint = true
      } else if (a === 'dance') {
        const w = Math.sin(q * Math.PI * 6) * bell(q)
        const b = Math.abs(Math.sin(q * Math.PI * 6)) * bell(q)
        rot += w * 11
        lift += b * 26
        sy += b * 0.06
        sx -= b * 0.03
        open = 0.75
        squint = bell(q) > 0.3
        pop = b * 0.6
      } else if (a === 'blink') {
        eyeS = 1 - bell(q) * 0.95
      }

      // Springs: the mane, whiskers, horns and ears lag behind his motion and flop back.
      const dt2 = f.dt
      const push = Math.max(-40, Math.min(40, ux * 0.05))
      const rise = Math.max(-30, Math.min(30, -uy * 0.05))
      const mane = m.mane.step(push * 0.7 + rot * 0.4, dt2)
      const wL = m.wL.step(-push * 1.3 + rise * 0.9 - rot * 0.6, dt2)
      const wR = m.wR.step(push * -1.3 - rise * 0.9 - rot * 0.6, dt2)
      const hL = m.hL.step(-push * 0.8 - rise * 0.5 + rot * 0.5, dt2)
      const hR = m.hR.step(-push * 0.8 - rise * 0.5 + rot * 0.5, dt2)
      const eL = m.eL.step(rise * 0.8 - push * 0.5, dt2)
      const eR = m.eR.step(rise * 0.8 + push * 0.5, dt2)

      setT(p.root, `translate(0 ${-lift}) translate(200 340) rotate(${rot}) scale(${sx} ${sy}) translate(-200 -340)`)
      setT(p.mane, `translate(200 290) rotate(${mane * 0.6}) scale(${1 + pop * 0.06 + breathe * 0.006}) translate(-200 -290)`)
      setT(p.crest, `translate(200 130) rotate(${mane * 0.8 + Math.sin(t * 3) * 1.5}) translate(-200 -130)`)
      setT(p.earL, `translate(100 130) rotate(${-8 - eL})`)
      setT(p.earR, `translate(300 130) scale(-1 1) rotate(${-8 - eR})`)
      setT(p.hornL, `translate(140 104) rotate(${-10 + hL})`)
      setT(p.hornR, `translate(260 104) scale(-1 1) rotate(${-10 + hR})`)
      setT(p.whiskL, `translate(152 226) rotate(${wL + Math.sin(t * 2.1) * 2})`)
      setT(p.whiskR, `translate(248 226) scale(-1 1) rotate(${wR + Math.sin(t * 2.1 + 1) * 2})`)
      setT(p.face, `translate(${f.look.x * 4} ${f.look.y * 3})`)
      setT(p.gem, `translate(200 ${140 + breathe * 0.6})`)

      const shut = !squint && f.blink * eyeS < 0.25
      for (const [eye, iris, lid, x, k] of [[p.eyeL, p.irisL, p.lidL, 138, 1], [p.eyeR, p.irisR, p.lidR, 262, -1]] as const) {
        show(eye, !shut)
        show(lid, shut)
        setT(eye, `translate(${x} 186) scale(${squint ? 1.04 : 1} ${squint ? Math.max(0.52, f.blink * eyeS * 0.6) : Math.max(0.06, f.blink * eyeS)})`)
        setT(iris, `translate(${f.look.x * 6 + k * 1} ${f.look.y * 5})`)
      }
      setT(p.blushL, `translate(108 224) scale(${1 + pop * 0.2})`)
      setT(p.blushR, `translate(292 224) scale(${1 + pop * 0.2})`)

      // Mouth: a wide happy smile that opens into a big "O" of a roar.
      const mo = Math.min(1, Math.max(0.05, open))
      const w = 42 + mo * 8
      const bot = 268 + mo * 42
      setA(p.mouth, 'd', `M${200 - w} 262 Q200 ${274 + mo * 4} ${200 + w} 262 C${200 + w * 0.95} ${bot - 6} ${200 + 16} ${bot + 4} 200 ${bot + 4} C${200 - 16} ${bot + 4} ${200 - w * 0.95} ${bot - 6} ${200 - w} 262Z`)
      setA(p.clip, 'd', `M${200 - w} 262 Q200 ${274 + mo * 4} ${200 + w} 262 C${200 + w * 0.95} ${bot - 6} ${200 + 16} ${bot + 4} 200 ${bot + 4} C${200 - 16} ${bot + 4} ${200 - w * 0.95} ${bot - 6} ${200 - w} 262Z`)
      setA(p.tongue, 'd', `M${200 - w * 0.7} ${bot - 4} Q200 ${bot - 24 * Math.min(1, mo * 1.3)} ${200 + w * 0.7} ${bot - 4} L${200 + w} ${bot + 8} L${200 - w} ${bot + 8}Z`)
      show(p.fangs, mo > 0.1)
      setT(p.fangs, `translate(0 ${mo * 1.5})`)
      setT(p.jaw, `translate(0 ${mo * 18 + jawExtra * 4})`)
    },
  })
  return (
    <svg ref={svg} viewBox="0 0 400 400" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Long Long' : undefined} style={{ height, overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <rect ref={part('anchor')} x="0" y="0" width="1" height="1" fill="none" />
      <ellipse cx="200" cy="392" rx="120" ry="9" fill="#2a1240" opacity="0.28" />
      <g ref={part('root')}>
        <g ref={part('mane')}>
          <Paper id={id('mane')} d={MANE} fill={PINK} shade={PINK_D} light={PINK_L} by={8} lit={4} />
          <Paper id={id('mid')} d={MANE_MID} fill={PINK_L} shade={PINK} by={6} />
          <Paper id={id('in')} d={MANE_IN} fill={GOLD} shade={GOLD_D} by={6}>
            {/* the head's shade on its collar */}
            <path d={HEAD} fill={GOLD_D} transform="translate(5 12)" />
          </Paper>
        </g>
        <g ref={part('crest')}>
          <Paper id={id('crest')} d={CREST} fill={PINK} shade={PINK_D} light={PINK_L} by={9} lit={5} />
        </g>
        {(['L', 'R'] as const).map((s) => (
          <g key={s} ref={part(s === 'L' ? 'hornL' : 'hornR')}>
            <Paper id={id('horn' + s)} d={HORN} fill={JADE} shade={JADE_D} light={JADE_L} by={5} lit={4} flip={s === 'R'} />
          </g>
        ))}
        {(['L', 'R'] as const).map((s) => (
          <g key={s} ref={part(s === 'L' ? 'earL' : 'earR')}>
            <Paper id={id('ear' + s)} d={EAR} fill={RED} shade={RED_D} light={s === 'L' ? RED_L : undefined} by={8} flip={s === 'R'} />
            <path fill={CREAM_D} d="M4 18 C-20 10 -50 18 -60 38 C-68 56 -56 76 -40 76 C-24 76 -6 66 4 50Z" />
            <path fill={CREAM} d="M4 25 C-20 17 -46 24 -55 42 C-62 58 -52 76 -40 76 C-24 76 -6 66 4 50Z" />
            <path fill={PINK} d="M-14 32 C-28 30 -42 36 -46 48 C-48 60 -40 66 -32 64 C-22 60 -16 50 -14 32Z" />
          </g>
        ))}
        <Paper id={id('head')} d={HEAD} fill={RED} shade={RED_D} by={9}>
          <path d="M112 142 C120 112 146 94 178 91 C184 91 184 99 178 100 C152 105 134 120 124 145 C120 153 109 151 112 142Z" fill={RED_L} />
        </Paper>
        <g ref={part('face')}>
          <Paper id={id('face')} d={FACE} fill={CREAM} shade={CREAM_D} by={8}>
            <ellipse ref={part('blushL')} fill="#FF9DB4" opacity="0.8" cx="24" cy="26" rx="17" ry="10" />
            <ellipse ref={part('blushR')} fill="#FF9DB4" opacity="0.8" cx="-24" cy="26" rx="17" ry="10" />
          </Paper>
          {([[136, 154, 'L'], [264, 154, 'R']] as const).map(([x, y, s]) => (
            <Paper key={s} id={id('brow' + s)} d={browPath(x, y)} fill={GOLD} shade={GOLD_D} light={GOLD_L} by={4} lit={3} />
          ))}
          <g ref={part('gem')}>
            <circle r="17" fill={GOLD_D} />
            <circle r="15" cx="-1.4" cy="-1.4" fill={GOLD} />
            <circle r="9.5" fill="#3F9E70" />
            <circle r="8" cx="-1" cy="-1" fill={JADE_D} />
            <circle r="3" cx="-3" cy="-4" fill="#fff" opacity="0.8" />
            {[-30, 30].map((x) => (
              <g key={x}>
                <circle r="6" cx={x} cy="6" fill={GOLD_D} />
                <circle r="4.8" cx={x - 0.8} cy="5.2" fill={GOLD} />
              </g>
            ))}
          </g>
          {(['L', 'R'] as const).map((s) => (
            <g key={s}>
              <g ref={part(s === 'L' ? 'eyeL' : 'eyeR')}>
                <ellipse fill={CREAM_D} cx="1" cy="2" rx="34" ry="36" />
                <ellipse fill="#fff" rx="31" ry="33" />
                <g ref={part(s === 'L' ? 'irisL' : 'irisR')}>
                  <ellipse fill="#3A1810" rx="24" ry="26" />
                  <circle fill="#fff" cx="-6" cy="-9" r="7" />
                  <circle fill="#fff" cx="8" cy="9" r="3" />
                </g>
              </g>
              <path ref={part(s === 'L' ? 'lidL' : 'lidR')} d="M-25 -3 Q0 19 25 -3" transform={`translate(${s === 'L' ? 138 : 262} 188)`} fill="none" stroke={EYE} strokeWidth="6" strokeLinecap="round" />
            </g>
          ))}
          <clipPath id={clipId}>
            <path ref={part('clip')} d="" />
          </clipPath>
          {/* the cream stroke is his lower lip: it follows the mouth, so a big roar never runs off his face */}
          <path ref={part('mouth')} fill={MOUTH_IN} stroke={CREAM} strokeWidth="13" strokeLinejoin="round" paintOrder="stroke" d="" />
          <g clipPath={`url(#${clipId})`}>
            <path ref={part('tongue')} fill={TONGUE} d="" />
          </g>
          <g ref={part('fangs')}>
            <path fill="#fff" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" d="M164 266 L176 266 L170 284Z M224 266 L236 266 L230 284Z" />
          </g>
          <g ref={part('nose')}>
            <path fill={CREAM_D} transform="translate(2 5)" d={MUZZLE} />
            <path fill={CREAM_L} d={MUZZLE} />
            <Paper id={id('bridge')} d={BRIDGE} fill={GOLD} shade={GOLD_D} by={3} />
            <Paper id={id('nose')} d={NOSE} fill={SNOUT} shade={SNOUT_D} by={4} />
            <ellipse fill={EYE} cx="188" cy="228" rx="6" ry="7.5" />
            <ellipse fill={EYE} cx="212" cy="228" rx="6" ry="7.5" />
            <ellipse fill="#fff" opacity="0.55" cx="186" cy="217.5" rx="6" ry="2.5" />
          </g>
          <path fill="none" stroke={MOUTH_IN} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" d="M154 258 Q178 275 200 261 Q222 275 246 258" />
          <g ref={part('jaw')}>
            <Paper id={id('beard')} d={BEARD} fill={CREAM} shade={CREAM_D} by={7} />
            <path fill="none" stroke={CREAM_D} strokeWidth="4" strokeLinecap="round" d="M170 326 Q178 334 187 327 M194 335 Q203 343 212 334 M217 323 Q225 329 232 321" />
          </g>
        </g>
        {(['L', 'R'] as const).map((s) => (
          <g key={s} ref={part(s === 'L' ? 'whiskL' : 'whiskR')}>
            <circle cx="5" cy="-2" r="8.8" fill={GOLD} />
            <path d={WHISK} fill={GOLD} stroke={GOLD} strokeWidth="3" strokeLinejoin="round" />
            <path d={WHISK_D} fill={GOLD_D} stroke={GOLD_D} strokeWidth="3" strokeLinejoin="round" />
          </g>
        ))}
      </g>
    </svg>
  )
})

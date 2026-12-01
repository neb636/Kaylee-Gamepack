// The pizzeria's guests (Queen Margherita, Signora Bufala, Raffaele Esposito) share one small rig, so each of their
// files is mostly its drawing. They breathe, blink, watch her finger, talk with their own voice, and know the moves
// the pizzeria asks a customer for: jump, cheer, nod, dance, wiggle and wave.
//
// A guest is drawn on a 400 x 480 box with its feet at (200, 470), in Italy's line (ink.ts), with these parts:
//   root, shadow, head, armL, armR (each arm hangs straight down from its shoulder at 0 degrees),
//   eyeL / eyeR (each holding openL / openR and the happy arc happyL / happyR), mouth, smile.
import type { Ref } from 'react'
import { bell, lerp, setA, setT, show, smooth, span, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { EYE, line, useInk } from './ink'

export const GUEST_ACTIONS: Record<string, number> = { jump: 0.75, cheer: 1.1, nod: 0.6, dance: 1.4, wiggle: 0.6, wave: 1.3 }

export type GuestPart = 'root' | 'shadow' | 'head' | 'armL' | 'armR' | 'eyeL' | 'eyeR' | 'openL' | 'openR' | 'happyL' | 'happyR' | 'mouth' | 'smile'

export interface GuestRig {
  voice: string
  /** Where the head turns from (the neck). */
  neck: [number, number]
  eyeL: [number, number]
  eyeR: [number, number]
  /** The middle of the mouth's top lip, and half its width. */
  mouth: [number, number]
  mouthW: number
  shoulderL: [number, number]
  shoulderR: [number, number]
  /** Arm angle at rest, in degrees: 0 hangs straight down, positive swings the hand outward and up. */
  rest: number
  /** An arm that is busy (holding a basket) and stays at rest. */
  holds?: 'L' | 'R'
  /** How far the eyes travel when they look around (viewBox units). */
  gaze?: number
}

export function useGuest(ref: Ref<PuppetHandle> | undefined, rig: GuestRig) {
  const ink = useInk<GuestPart>()
  const { svg, part } = usePuppet<GuestPart>(ref, {
    voice: rig.voice,
    actions: GUEST_ACTIONS,
    eyes: [(rig.eyeL[0] + rig.eyeR[0]) / 2, rig.eyeL[1]],
    frame: (f, p) => {
      const { t, p: q, action } = f
      const breathe = Math.sin(t * 2.1)
      let lift = 0
      let sx = 1 + breathe * 0.008
      let sy = 1 - breathe * 0.012
      let lean = 0
      let head = Math.sin(t * 0.9) * 1.6 + f.look.x * 2.5 + Math.sin(t * 10) * f.mouth * 2.2
      let headY = breathe * 1.2 - f.mouth * 2.2
      let armL = rig.rest + Math.sin(t * 1.6) * 2.5
      let armR = rig.rest + Math.sin(t * 1.6 + 2) * 2.5
      let happy = false
      let open = 0

      if (action === 'jump' || action === 'cheer') {
        const crouch = bell(span(q, 0, 0.22))
        const air = bell(span(q, 0.2, 0.7))
        const land = wobble(span(q, 0.7, 1), 2)
        sx += crouch * 0.07 - air * 0.04 + land * 0.05
        sy += -crouch * 0.09 + air * 0.06 - land * 0.06
        lift = air * (action === 'cheer' ? 38 : 26)
        headY -= air * 5
        if (action === 'cheer') {
          const up = smooth(span(q, 0.12, 0.3)) * (1 - smooth(span(q, 0.8, 1)))
          armL = lerp(armL, 152 + Math.sin(q * Math.PI * 8) * 9, up)
          armR = lerp(armR, 152 - Math.sin(q * Math.PI * 8) * 9, up)
          happy = up > 0.4
          open = up * 0.6
        }
      } else if (action === 'nod') {
        head += bell(q) * 3
        headY += Math.sin(q * Math.PI * 2) ** 2 * 9
        happy = q > 0.2 && q < 0.8
      } else if (action === 'dance') {
        lean = Math.sin(q * Math.PI * 6) * 7 * bell(q)
        lift = Math.abs(Math.sin(q * Math.PI * 6)) * 12 * bell(q)
        head -= lean * 0.6
        armL = lerp(armL, 110 + Math.sin(q * Math.PI * 6) * 30, bell(q))
        armR = lerp(armR, 110 - Math.sin(q * Math.PI * 6) * 30, bell(q))
        happy = true
        open = 0.3 * bell(q)
      } else if (action === 'wiggle') {
        lean = wobble(q, 3) * 8
        head += wobble(q, 3) * 5
        sx += wobble(q, 3) * 0.03
        happy = q < 0.7
      } else if (action === 'wave') {
        const up = smooth(span(q, 0, 0.2)) * (1 - smooth(span(q, 0.82, 1)))
        armR = lerp(armR, 150 + Math.sin(q * Math.PI * 7) * 16, up)
        head += up * 4
        happy = up > 0.5
      }
      if (rig.holds === 'L') armL = rig.rest
      if (rig.holds === 'R') armR = rig.rest

      setT(p.root, `translate(0 ${-lift}) translate(200 470) rotate(${lean}) scale(${sx} ${sy}) translate(-200 -470)`)
      setT(p.shadow, `translate(200 473) scale(${1 - Math.min(0.4, lift / 110)})`)
      setT(p.head, `translate(0 ${headY}) rotate(${head} ${rig.neck[0]} ${rig.neck[1]})`)
      setT(p.armL, `translate(${rig.shoulderL[0]} ${rig.shoulderL[1]}) rotate(${armL})`)
      setT(p.armR, `translate(${rig.shoulderR[0]} ${rig.shoulderR[1]}) scale(-1 1) rotate(${armR})`)

      const g = rig.gaze ?? 3
      for (const [eye, opened, arc, at] of [
        [p.eyeL, p.openL, p.happyL, rig.eyeL],
        [p.eyeR, p.openR, p.happyR, rig.eyeR],
      ] as const) {
        setT(eye, `translate(${at[0] + (happy ? 0 : f.look.x * g)} ${at[1] + (happy ? 0 : f.look.y * g * 0.8)}) scale(1 ${happy ? 1 : f.blink})`)
        show(opened, !happy)
        show(arc, happy)
      }

      const m = Math.min(1, Math.max(open, f.mouth * 1.15))
      const [mx, my] = rig.mouth
      if (m > 0.05) {
        const w = rig.mouthW * (0.72 + m * 0.34)
        const d = 5 + rig.mouthW * 1.2 * m
        setA(p.mouth, 'd', `M${mx - w} ${my}Q${mx} ${my + 3} ${mx + w} ${my}Q${mx + w * 0.85} ${my + d} ${mx} ${my + d + 1}Q${mx - w * 0.85} ${my + d} ${mx - w} ${my}Z`)
      } else setA(p.mouth, 'd', '')
      show(p.smile, m <= 0.05)
      ink.sync(p)
    },
  })
  /** `ref={r('head', pass)}`: the part in the color copy, its twin in the ink copy. */
  const r = (name: GuestPart, pass: boolean) => (pass ? ink.twin(name) : part(name))
  return { svg, part, r }
}

/** Both eyes: dark ovals with two highlights, and the happy arcs that replace them on a cheer. */
export function Eyes({ part, size = 1, lashes }: { part: (name: GuestPart) => (el: SVGGraphicsElement | HTMLElement | null) => void; size?: number; lashes?: boolean }) {
  return (
    <>
      {(['L', 'R'] as const).map((s) => (
        <g key={s} ref={part(s === 'L' ? 'eyeL' : 'eyeR')}>
          <g ref={part(s === 'L' ? 'openL' : 'openR')}>
            <ellipse fill={EYE} rx={11 * size} ry={13 * size} />
            <circle fill="#fff" cx={-3.5 * size} cy={-5 * size} r={4 * size} />
            <circle fill="#fff" cx={4 * size} cy={5 * size} r={1.8 * size} />
            {lashes && <path {...line(3, EYE)} d={s === 'L' ? `M${-10 * size} ${-9 * size}l-7-5M${-12 * size} ${-2 * size}l-8-2` : `M${10 * size} ${-9 * size}l7-5M${12 * size} ${-2 * size}l8-2`} />}
          </g>
          <path ref={part(s === 'L' ? 'happyL' : 'happyR')} {...line(4.5, EYE)} d={`M${-13 * size} 4Q0 ${-11 * size} ${13 * size} 4`} />
        </g>
      ))}
    </>
  )
}

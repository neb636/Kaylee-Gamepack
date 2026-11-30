// The Dumpling House's customers sit behind their tables, so they share one way of moving: Grandpa Turtle, Mrs Goose,
// the Bunny Twins and Lulu all breathe, bob as they talk and act out the same few things (the actions the dining room
// plays: jump, cheer, dance, wiggle, nod, plus wave, shake and Lulu's achoo). Each puppet draws itself and applies
// the pose; arms hang from the shoulder at 0 degrees and swing out and up as the angle grows (the right arm mirrored).
import { bell, lerp, smooth, span, wobble, type PuppetFrame } from '../../../../sdk'

export const SEATED_ACTIONS: Record<string, number> = { jump: 0.75, hop: 0.75, cheer: 1.1, dance: 1.4, wiggle: 0.7, nod: 0.7, wave: 1.3, shake: 0.9, achoo: 1.7 }

export interface SeatedPose {
  /** Up off the seat (viewBox units). */
  lift: number
  sx: number
  sy: number
  /** Whole-body lean (degrees). */
  lean: number
  /** Head tilt (degrees) and drop (units, down is positive). */
  head: number
  headY: number
  armL: number
  armR: number
  happy: boolean
  /** Mouth held open by the action (0..1), on top of the voice. */
  open: number
  /** 0..1: the sneeze itself (Lulu). */
  achoo: number
  /** -1..1 swing for ears and the like, so they follow the move. */
  swing: number
}

/** Where the body is this frame. `rest` is how far the arms hang out at rest. */
export function seatedPose(f: PuppetFrame, rest = 12): SeatedPose {
  const { t, p: q, action: a } = f
  const breathe = Math.sin(t * 2.2)
  const o: SeatedPose = {
    lift: 0,
    sx: 1 - breathe * 0.008,
    sy: 1 + breathe * 0.014,
    lean: 0,
    head: Math.sin(t * 0.8) * 2.5 + f.look.x * 4,
    headY: breathe * 1.5,
    armL: rest + Math.sin(t * 2.2) * 2,
    armR: rest + Math.sin(t * 2.2 + 0.6) * 2,
    happy: false,
    open: 0,
    achoo: 0,
    swing: Math.sin(t * 1.3) * 0.15,
  }
  // Talking: little head bobs with the syllables.
  o.head += Math.sin(t * 11) * f.mouth * 3
  o.headY -= f.mouth * 3

  if (a === 'jump' || a === 'hop') {
    const crouch = bell(span(q, 0, 0.25))
    const air = bell(span(q, 0.25, 0.75))
    const land = wobble(span(q, 0.75, 1), 2)
    o.sx += crouch * 0.08 - air * 0.05 + land * 0.06
    o.sy += -crouch * 0.1 + air * 0.08 - land * 0.07
    o.lift = air * 42
    o.headY += crouch * 8
    o.armL = lerp(o.armL, 70, air)
    o.armR = lerp(o.armR, 70, air)
    o.swing = -air + land
    o.happy = true
    o.open = air * 0.5
  } else if (a === 'cheer') {
    const up = smooth(span(q, 0, 0.14)) * (1 - smooth(span(q, 0.86, 1)))
    const bob = Math.abs(Math.sin(q * Math.PI * 3))
    o.lift = bob * 16 * up
    o.armL = lerp(o.armL, 150 + Math.sin(q * Math.PI * 8) * 12, up)
    o.armR = lerp(o.armR, 150 + Math.sin(q * Math.PI * 8 + 1) * 12, up)
    o.swing = Math.sin(q * Math.PI * 6) * up
    o.happy = true
    o.open = 0.55 * up
  } else if (a === 'dance') {
    const env = smooth(span(q, 0, 0.1)) * (1 - smooth(span(q, 0.9, 1)))
    const s = Math.sin(q * Math.PI * 4)
    o.lean = s * 9 * env
    o.head = o.head - s * 8 * env
    o.lift = Math.abs(Math.cos(q * Math.PI * 4)) * 10 * env
    o.armL = lerp(o.armL, 90 + s * 40, env)
    o.armR = lerp(o.armR, 90 - s * 40, env)
    o.swing = s * env
    o.happy = true
    o.open = 0.4 * env
  } else if (a === 'wiggle') {
    const env = bell(q)
    const s = Math.sin(q * Math.PI * 6)
    o.lean = s * 7 * env
    o.sx += Math.abs(s) * 0.03 * env
    o.swing = s * env
    o.happy = true
    o.open = 0.3 * env
  } else if (a === 'nod') {
    const n = Math.abs(Math.sin(q * Math.PI * 2)) * bell(q)
    o.headY += n * 14
    o.head += n * 3
    o.happy = q > 0.15 && q < 0.85
  } else if (a === 'wave') {
    const up = smooth(span(q, 0, 0.16)) * (1 - smooth(span(q, 0.84, 1)))
    o.armR = lerp(o.armR, 150 + Math.sin(q * Math.PI * 7) * 22, up)
    o.head += up * 6
    o.happy = up > 0.5
    o.open = up * 0.25
  } else if (a === 'shake') {
    o.head += Math.sin(q * Math.PI * 6) * 12 * bell(q)
    o.swing = Math.sin(q * Math.PI * 6) * bell(q)
  } else if (a === 'achoo') {
    // Ah... ah... (head back, mouth opening) CHOO (snap forward), then a sniffly settle.
    const wind = smooth(span(q, 0, 0.5))
    const snap = bell(span(q, 0.5, 0.75))
    const after = span(q, 0.75, 1)
    o.headY += -wind * 10 * (1 - snap) + snap * 18
    o.head += -wind * 6 * (1 - snap) + snap * 4
    o.lean = -wind * 4 * (1 - snap) + snap * 6
    o.open = q < 0.5 ? wind * 0.7 : q < 0.75 ? 0.9 : 0.2 * (1 - after)
    o.achoo = snap
    o.swing = snap * 1.2 - wind * 0.4
    o.happy = q > 0.5 && q < 0.78
  }
  return o
}

/** A D-shaped open mouth around (cx, cy): `w` wide when shut, opening `mo` (0..1). */
export function openMouth(cx: number, cy: number, w: number, mo: number) {
  const ww = w * (1 + mo * 0.35)
  const h = w * 2 * mo
  return `M${cx - ww} ${cy} Q${cx} ${cy + 4} ${cx + ww} ${cy} Q${cx + ww * 0.85} ${cy + h} ${cx} ${cy + h + 2} Q${cx - ww * 0.85} ${cy + h} ${cx - ww} ${cy}Z`
}
/** The tongue at the bottom of that mouth. */
export function openTongue(cx: number, cy: number, w: number, mo: number) {
  const h = w * 2 * mo
  const tw = w * 0.6
  return `M${cx - tw} ${cy + h * 0.85} Q${cx} ${cy + h * 0.45} ${cx + tw} ${cy + h * 0.85} Q${cx + tw * 0.6} ${cy + h + 1} ${cx} ${cy + h + 1} Q${cx - tw * 0.6} ${cy + h + 1} ${cx - tw} ${cy + h * 0.85}Z`
}

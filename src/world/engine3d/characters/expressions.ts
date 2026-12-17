// The expression sheet. All distances on the upper face are in eye half-heights, so a tiny eye has
// a small performance. Positive slopes raise the end by the nose. The mouth is in head radii.
import { clamp, damp, lerp } from '../../../sdk/math'
import type { Rig } from './animal'
import { animatedEyes } from './eyes'

const rest = {
  brow: 0, slope: 0, ask: 0,   // lift both, tip both, lift just one
  lid: 0, cheek: 0, slant: 0,  // upper lid down (negative opens wide), lower lid up, inner corners up
  shut: 0, arc: 0, wink: 0,    // lids meet on a curve, or only on the left
  x: 0, y: 0, pupil: 0,                  // gaze, +x to screen right when facing us
  width: 0, curl: 0, jaw: 0,   // mouth half-width, raised corners, jaw 0..1
}

export type ExpressionPose = typeof rest
const sheet = {
  neutral: rest,
  curious:   { pupil: 0.11, ask: 0.5, lid: -0.1, cheek: 0.15, x: 0.08, y: 0.07, width: 0.105, curl: 0.03, jaw: 0.29 },
  focused:   { pupil: -0.08, brow: -0.16, slope: -0.42, lid: 0.38, slant: -0.36, cheek: 0.24, y: -0.1, width: 0.14, curl: 0.01 },
  worried:   { brow: 0.07, slope: 0.51, lid: 0.56, slant: 0.48, cheek: 0.16, y: 0.04, width: 0.145, curl: -0.078, jaw: 0.07 },
  wince:     { brow: -0.22, slope: 0.42, shut: 1, arc: -0.22, slant: 0.32, width: 0.14, curl: -0.095 },
  surprised: { pupil: -0.17, brow: 0.48, lid: -0.23, y: 0.1, width: 0.114, jaw: 0.88 },
  relieved:  { brow: 0.04, slope: 0.11, shut: 1, arc: -0.35, width: 0.21, curl: 0.11, jaw: 0.04 },
  delighted: { brow: 0.24, shut: 1, arc: 0.53, width: 0.265, curl: 0.136, jaw: 0.97 },
  wink:      { ask: 0.41, cheek: 0.38, wink: 1, arc: 0.39, width: 0.23, curl: 0.12, jaw: 0.49 },
} satisfies Record<string, Partial<ExpressionPose>>

export type Expression = keyof typeof sheet
export const EXPRESSIONS = Object.keys(sheet) as Expression[]
const channels = Object.keys(rest) as (keyof ExpressionPose)[]

/** One performance per actor. The eyes find the thing first, the brows follow, then the mouth.
 *  Always blend from the current pose, including when another event interrupts a reaction. */
export class Expressions {
  private drawEyes
  private drawMouth?: ReturnType<NonNullable<Rig['muzzle']>>
  private pose = { ...rest }
  private goal = { ...rest }
  private amount = 0
  private strength = 0

  constructor(private rig: Pick<Rig, 'eyes' | 'beak' | 'muzzle' | 'act' | 'lips'>) {
    this.drawEyes = animatedEyes(rig.eyes)
    this.drawMouth = rig.lips
  }

  set(name: Expression, strength = 1, x = 0, y = 0) {
    const target: Partial<ExpressionPose> = sheet[name]
    this.strength = name === 'neutral' ? 0 : clamp(strength)
    for (const key of channels) this.goal[key] = (target[key] ?? 0) * this.strength
    this.goal.x = clamp(this.goal.x + x * 0.23, -0.26, 0.26)
    this.goal.y = clamp(this.goal.y + y * 0.19, -0.23, 0.23)
  }

  /** Layer the stressed vowel and a small questioning brow over this
   *  frame's goal. A held wince or smile keeps its own shape. */
  accent(level: number, tone: number, glance: number) {
    const k = level * (1 - this.strength)
    this.goal.brow += k * (0.11 + 0.18 * tone)
    this.goal.cheek += k * tone * 0.11
    this.goal.ask += 0.18 * Math.abs(glance)
    this.goal.pupil += k * 0.08
  }

  /** For the lab's stills, take the final pose in one step. */
  update(dt: number, voice = 0, tone = 0.5) {
    const p = this.pose
    const glance = damp(dt, 29), lift = damp(dt, 17), lips = damp(dt, 12)
    for (const key of channels) {
      const k = key === 'x' || key === 'y' ? glance : key === 'jaw' || key === 'width' || key === 'curl' ? lips : lift
      p[key] = Math.abs(p[key] - this.goal[key]) < 0.0001 ? this.goal[key] : lerp(p[key], this.goal[key], k)
    }
    this.amount = lerp(this.amount, this.strength, lips)
    this.drawEyes?.(p)
    this.rig.act?.(p)
    const { beak } = this.rig
    // FaceLife has already played this frame's syllable. Keep its attack and release audible in a held gasp.
    if (beak) beak.open(beak.k + (1 - beak.k) * p.jaw * 0.63 * (1 - voice))
    if (this.amount > 0.003 || voice > 0.012) this.drawMouth ??= this.rig.muzzle?.()
    this.drawMouth?.(p, this.amount, voice, tone)
  }
}

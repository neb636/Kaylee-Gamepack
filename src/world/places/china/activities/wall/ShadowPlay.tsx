// Ye Ye's story as a shadow-puppet show (皮影戏, a real Chinese tradition): a lantern-lit paper screen with jointed
// cutout puppets on rods. It tells why the wall was built: a village with no wall, riders from the north on fast
// horses who take the rice, the families stacking bricks, and (later in the film) the signal fires outrunning the
// riders, who skid to a stop at the wall and trot home. It plays over the 3D world during the way-in film's memory
// (story.ts says which scene, how far into it and how solid: `ShadowNow`), so the film can dissolve from the paper
// wall into the real one.
//
// Everything is drawn here by hand in SVG and moved every frame through refs (no React state per frame). Each scene
// is a function of its own seconds, so a film that is skipped or opened half-way lands right. The stage is laid out
// around its middle and scales to fit: `hw` is half the width the action may use (narrower on a tall screen).
import { useMemo, useRef } from 'react'
import { useElementSize, useGameLoop } from '../../../../../sdk'
import { clamp, lerp, smoothstep } from '../../../../../sdk/math'

export type ShadowScene = 'village' | 'riders' | 'took' | 'built' | 'race' | 'stop'
/** What the screen shows now: which scene, seconds into it, and how solid the screen is (0: away, 1: all of it). */
export interface ShadowNow {
  scene: ShadowScene | null
  t: number
  alpha: number
}

/** When things happen in each scene (seconds into it): story.ts times its sounds and its dissolve by these. */
export const SHADOW_T = {
  /** `riders`: they are all in by now. */
  arrive: 2.6,
  /** `took`: each rider's sack is snatched at about these times. */
  grabs: [0.75, 1.0, 1.25],
  /** `built`: the last brick is on. */
  bricks: 3.0,
  /** `race`: each far tower's fire lights at about these times. */
  fires: [0.7, 1.15, 1.6, 2.05],
  /** `stop`: the horses skid, look up, turn round, and trot home. */
  skid: 0.45,
  look: 1.3,
  turn: 2.7,
  home: 3.05,
} as const

// ---------------------------------------------------------------- the look

const PAPER = '#FFEBBE'
/** The families' puppets (plum, with pink) and the riders' (midnight blue, with teal and red). */
const PLUM = '#4B2C5E'
const PLUM_2 = '#7A4F8C'
const PINK = '#EE6C96'
const NIGHT = '#27264B'
const NIGHT_2 = '#514E7C'
const TEAL = '#3FA3AD'
const RED = '#E4523F'
const GOLD = '#F0B33C'
const BRICK = ['#C9714F', '#B9603F', '#D48562']
const GROUND_Y = 170
/** The action fits in a strip this tall, whatever the screen. */
const SAFE_H = 580
const ROD = { stroke: 'rgba(70,40,60,.22)', strokeWidth: 3.5, strokeLinecap: 'round' as const }
const RIVET = { fill: PAPER, opacity: 0.9 }

/** The wall of the `built` scene: its bricks, in the order they go on (course by course, the tower last). */
const BRICK_W = 58
const BRICK_H = 27
const WALL_X = -40
const COURSES = 5
function wallBricks() {
  const list: { x: number; y: number; w: number; at: number; c: number }[] = []
  const cols = 30
  for (let k = 0; k < COURSES; k++)
    for (let i = 0; i < cols; i++) list.push({ x: WALL_X + i * BRICK_W - (k % 2 ? BRICK_W / 2 : 0), y: GROUND_Y - (k + 1) * BRICK_H, w: BRICK_W, at: k * 0.36 + i * 0.022, c: (i + k * 2) % 3 })
  // Battlements along the top.
  for (let i = 0; i < cols; i += 2) if (i < 3 || i > 5) list.push({ x: WALL_X + i * BRICK_W, y: GROUND_Y - (COURSES + 1) * BRICK_H, w: BRICK_W * 0.7, at: 1.9 + i * 0.012, c: i % 3 })
  // The tower: three courses higher, with its own battlements.
  for (let k = 0; k < 5; k++)
    for (let i = 0; i < 3; i++) {
      if (k === 4 && i === 1) continue
      list.push({ x: 134 + i * BRICK_W + (k === 4 ? i * 8 : k % 2 ? 6 : -6), y: GROUND_Y - (COURSES + 1 + k) * BRICK_H, w: k === 4 ? BRICK_W * 0.72 : BRICK_W, at: 2.1 + k * 0.17 + i * 0.05, c: (i + k) % 3 })
    }
  return list
}

// ---------------------------------------------------------------- the puppets

type Reg = (id: string) => (el: SVGElement | null) => void

/** A rounded limb hanging down from its pivot: `w` wide, `len` long. */
const limb = (w: number, len: number) => `M${-w / 2},0 a${w / 2},${w / 2} 0 0 1 ${w},0 L${w * 0.42},${len} a${w * 0.42},${w * 0.42} 0 0 1 ${-w * 0.84},0 Z`

/** A horse's leg in two parts, the pivot at its top. */
function HorseLeg({ reg, id, x, y, fill }: { reg: Reg; id: string; x: number; y: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g ref={reg(`${id}.up`)}>
        <path d={limb(19, 40)} fill={fill} />
        <g transform="translate(0 38)">
          <g ref={reg(`${id}.lo`)}>
            <path d="M-6.5,0 a6.5,6.5 0 0 1 13,0 L5.5,30 L8.5,40 L-8.5,40 L-5.5,30 Z" fill={fill} />
            <circle r="2.6" {...RIVET} />
          </g>
        </g>
        <circle r="2.8" {...RIVET} />
      </g>
    </g>
  )
}

/** A rider on a horse, facing left; the origin is the ground under the horse's middle. */
function Rider({ reg, id, flag }: { reg: Reg; id: string; flag?: boolean }) {
  const blanket = id.endsWith('1') ? TEAL : RED
  return (
    <g ref={reg(id)}>
      <g ref={reg(`${id}.flip`)}>
        <line x1="6" y1="-80" x2="6" y2="900" {...ROD} />
        <g ref={reg(`${id}.body`)}>
          <HorseLeg reg={reg} id={`${id}.fl2`} x={-34} y={-84} fill={NIGHT_2} />
          <HorseLeg reg={reg} id={`${id}.hl2`} x={52} y={-86} fill={NIGHT_2} />
          {/* The tail, flowing out behind. */}
          <g transform="translate(64 -116)">
            <g ref={reg(`${id}.tail`)}>
              <path d="M-4,-6 C22,-22 58,-10 74,26 C78,40 70,50 66,38 C58,20 40,14 26,16 C14,18 2,12 -4,6 Z" fill={NIGHT} />
              <path d="M10,-2 C28,-8 48,2 60,24" fill="none" stroke={PAPER} strokeWidth="2.4" strokeLinecap="round" opacity=".55" />
            </g>
          </g>
          {/* The barrel. */}
          <path d="M-66,-104 C-68,-136 -28,-142 6,-138 C44,-136 72,-130 72,-100 C72,-72 44,-66 2,-68 C-38,-66 -64,-74 -66,-104 Z" fill={NIGHT} />
          {/* The saddle blanket, pierced the way the leather puppets are. */}
          <path d="M-22,-140 C-6,-144 22,-144 36,-138 L40,-98 C22,-90 -8,-90 -26,-98 Z" fill={blanket} />
          {[-10, 7, 24].map((x) => (
            <circle key={x} cx={x} cy={-108} r="4.2" fill={PAPER} opacity=".85" />
          ))}
          <path d="M-22,-128 C-4,-132 22,-132 38,-126" fill="none" stroke={GOLD} strokeWidth="3.4" />
          <HorseLeg reg={reg} id={`${id}.fl`} x={-44} y={-82} fill={NIGHT} />
          <HorseLeg reg={reg} id={`${id}.hl`} x={44} y={-84} fill={NIGHT} />
          {/* The rider, astride. */}
          <g transform="translate(6 -132)">
            <g ref={reg(`${id}.rider`)}>
              {flag && (
                <g>
                  <line x1="20" y1="-10" x2="34" y2="-176" stroke={NIGHT} strokeWidth="4.4" strokeLinecap="round" />
                  <g transform="translate(34 -174)">
                    <g ref={reg(`${id}.flag`)}>
                      <path d="M0,0 C26,-8 50,10 76,2 C58,18 30,22 2,40 Z" fill={RED} />
                      <circle cx="18" cy="12" r="4.6" fill={PAPER} opacity=".8" />
                    </g>
                  </g>
                </g>
              )}
              {/* A boot against the horse's side. */}
              <path d="M-14,2 C-14,-10 6,-10 6,2 L2,36 C8,40 2,50 -12,46 C-18,44 -18,38 -14,34 Z" fill={NIGHT_2} />
              {/* The scarf, streaming behind. */}
              <g transform="translate(10 -52)">
                <g ref={reg(`${id}.scarf`)}>
                  <path d="M-4,-6 C18,-14 40,-2 64,-12 C52,4 34,10 14,10 C6,10 -2,6 -4,-6 Z" fill={RED} />
                </g>
              </g>
              <path d="M-26,6 C-30,-30 -16,-56 2,-56 C20,-56 32,-30 28,6 C14,12 -12,12 -26,6 Z" fill={NIGHT} />
              <path d="M-27,-8 C-12,-2 14,-2 29,-8 L28,4 C14,10 -12,10 -26,4 Z" fill={TEAL} />
              <g transform="translate(0 -56)">
                <g ref={reg(`${id}.head`)}>
                  {/* Pointed ears, a round head, a fur hat with a tuft. */}
                  <path d="M10,-34 L24,-58 L28,-28 Z" fill={NIGHT} />
                  <circle cx="0" cy="-22" r="26" fill={NIGHT} />
                  <path d="M-30,-30 C-22,-44 22,-44 30,-30 C22,-24 -22,-24 -30,-30 Z" fill={NIGHT_2} />
                  <path d="M-20,-36 C-14,-62 -4,-76 4,-84 C10,-70 18,-54 20,-36 Z" fill={NIGHT} />
                  <g transform="translate(4 -84)">
                    <g ref={reg(`${id}.tuft`)}>
                      <path d="M-3,0 C10,-12 26,-10 40,-18 C34,-2 22,8 6,8 Z" fill={RED} />
                    </g>
                  </g>
                  {/* A cut-out eye and a cheeky little smile: light shines through. */}
                  <ellipse cx="-11" cy="-20" rx="5" ry="5.6" fill={PAPER} />
                  <circle cx="-12.4" cy="-19.4" r="2.2" fill={NIGHT} />
                  <path d="M-21,-7 C-16,-1 -8,-1 -3,-6" fill="none" stroke={PAPER} strokeWidth="3" strokeLinecap="round" />
                </g>
              </g>
              {/* The near arm, jointed at the shoulder. */}
              <g transform="translate(-4 -40)">
                <g ref={reg(`${id}.arm`)}>
                  <path d={limb(15, 44)} fill={NIGHT_2} />
                  <circle r="2.6" {...RIVET} />
                  {/* (The sack rides in this hand once it's taken.) */}
                  <g transform="translate(0 46)">
                    <g ref={reg(`${id}.loot`)} style={{ display: 'none' }}>
                      <g transform="rotate(180)">
                        <SackShape />
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
          {/* Neck and head. */}
          <g transform="translate(-50 -118)">
            <g ref={reg(`${id}.neck`)}>
              <path d="M22,26 C14,-8 -4,-40 -26,-64 L-58,-44 C-40,-30 -26,-4 -22,30 Z" fill={NIGHT} />
              {/* The mane. */}
              <path d="M24,22 C30,2 22,-8 28,-22 C14,-22 16,-36 4,-40 C6,-52 -10,-52 -14,-66 L-24,-62 C-6,-40 10,-10 20,24 Z" fill={blanket} />
              <g transform="translate(-34 -56)">
                <g ref={reg(`${id}.hhead`)}>
                  <path d="M6,-26 L18,-50 L24,-20 Z" fill={NIGHT} />
                  <path d="M20,-20 C24,-2 8,14 -14,22 C-34,30 -58,30 -62,18 C-66,6 -52,-2 -40,-8 C-26,-16 -10,-30 6,-30 C14,-30 18,-26 20,-20 Z" fill={NIGHT} />
                  <ellipse cx="-2" cy="-10" rx="5.6" ry="6.4" fill={PAPER} />
                  <circle cx="-3.6" cy="-9.4" r="2.6" fill={NIGHT} />
                  <circle cx="-52" cy="14" r="2.6" fill={PAPER} opacity=".8" />
                  <path d="M-36,-8 C-30,2 -30,12 -34,22" fill="none" stroke={GOLD} strokeWidth="3" strokeLinecap="round" />
                </g>
              </g>
              <circle r="3" {...RIVET} />
            </g>
          </g>
        </g>
      </g>
    </g>
  )
}

/** A sack of rice, its bottom at the origin. */
function SackShape() {
  return (
    <g>
      <path d="M-26,-4 C-34,-30 -24,-50 -10,-54 C-16,-62 -14,-68 -8,-66 C-2,-70 4,-70 8,-66 C14,-68 16,-62 10,-54 C24,-50 34,-30 26,-4 C14,2 -14,2 -26,-4 Z" fill="#F3D9A0" stroke={PLUM} strokeWidth="4" strokeLinejoin="round" />
      <path d="M-12,-54 C-4,-50 4,-50 12,-54" fill="none" stroke={PINK} strokeWidth="4.4" strokeLinecap="round" />
      {/* An ear of rice. */}
      <path d="M0,-12 C0,-22 2,-32 8,-38 M0,-22 l-7,-6 M1,-28 l-6,-7 M2,-18 l8,-4" fill="none" stroke={PLUM_2} strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}

/** A panda from the village, facing right; the origin is the ground between its feet. */
function Farmer({ reg, id, tunic, basket }: { reg: Reg; id: string; tunic: string; basket?: boolean }) {
  return (
    <g ref={reg(id)}>
      <g ref={reg(`${id}.flip`)}>
        <line x1="0" y1="-40" x2="0" y2="900" {...ROD} />
        <g ref={reg(`${id}.body`)}>
          {[-15, 15].map((x, i) => (
            <g key={x} transform={`translate(${x} -24)`}>
              <g ref={reg(`${id}.leg${i}`)}>
                <path d="M-11,0 a11,11 0 0 1 22,0 L11,16 C16,18 16,26 8,26 L-10,26 C-14,26 -14,18 -11,16 Z" fill={PLUM} />
              </g>
            </g>
          ))}
          <g transform="translate(-22 -86)">
            <g ref={reg(`${id}.arm0`)}>
              <path d={limb(17, 46)} fill={PLUM_2} />
            </g>
          </g>
          <path d="M-38,-44 C-40,-82 -24,-102 0,-102 C24,-102 40,-82 38,-44 C38,-24 22,-16 0,-16 C-22,-16 -38,-24 -38,-44 Z" fill={PLUM} />
          <path d="M-38,-58 C-20,-50 20,-50 38,-58 C40,-28 22,-17 0,-17 C-22,-17 -40,-28 -38,-58 Z" fill={tunic} />
          <path d="M-6,-52 l6,8 l6,-8" fill="none" stroke={PAPER} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity=".9" />
          <g transform="translate(0 -100)">
            <g ref={reg(`${id}.head`)}>
              <circle cx="-27" cy="-56" r="14" fill={PLUM} />
              <circle cx="27" cy="-56" r="14" fill={PLUM} />
              <circle cx="0" cy="-28" r="37" fill={PLUM} />
              {/* A panda's eye patches, cut out, a dark eye in each; a cut-out nose and smile. */}
              <ellipse cx="-8" cy="-32" rx="9.5" ry="12" fill={PAPER} transform="rotate(18 -8 -32)" />
              <ellipse cx="19" cy="-32" rx="9.5" ry="12" fill={PAPER} transform="rotate(-18 19 -32)" />
              <circle cx="-6" cy="-31" r="4" fill={PLUM} />
              <circle cx="20" cy="-31" r="4" fill={PLUM} />
              <ellipse cx="8" cy="-15" rx="4.6" ry="3.2" fill={PAPER} />
              <g ref={reg(`${id}.smile`)}>
                <path d="M-2,-7 C4,-1 12,-1 18,-7" fill="none" stroke={PAPER} strokeWidth="3" strokeLinecap="round" />
              </g>
              <g ref={reg(`${id}.frown`)} style={{ display: 'none' }}>
                <ellipse cx="8" cy="-4" rx="6" ry="7" fill={PAPER} />
              </g>
            </g>
          </g>
          <g transform="translate(22 -86)">
            <g ref={reg(`${id}.arm1`)}>
              <path d={limb(17, 46)} fill={PLUM_2} />
              <circle r="2.6" {...RIVET} />
              {basket && (
                <g ref={reg(`${id}.basket`)} transform="translate(0 50)">
                  <g ref={reg(`${id}.carry`)}>
                    <path d="M-26,-22 C-18,-40 18,-40 26,-22 Z" fill="#FFF6DC" stroke={PLUM} strokeWidth="3" />
                    <path d="M-30,-22 L30,-22 L22,6 C10,10 -10,10 -22,6 Z" fill={GOLD} stroke={PLUM} strokeWidth="4" strokeLinejoin="round" />
                    <path d="M-24,-10 L24,-10 M-20,0 L20,0" stroke={PLUM} strokeWidth="2.4" opacity=".6" />
                  </g>
                </g>
              )}
            </g>
          </g>
        </g>
      </g>
    </g>
  )
}

/** A watchtower's signal fire. */
function Flame({ reg, id, s = 1 }: { reg: Reg; id: string; s?: number }) {
  return (
    <g transform={`scale(${s})`}>
      <g ref={reg(id)} style={{ display: 'none' }}>
        <circle cy="-22" r="46" fill="url(#shadow-fire-glow)" />
        <path d="M0,-58 C16,-40 22,-26 14,-10 C10,-2 -10,-2 -14,-10 C-22,-26 -10,-34 0,-58 Z" fill="#FF8A2B" />
        <path d="M0,-38 C8,-28 10,-18 6,-10 C2,-6 -4,-6 -6,-10 C-10,-18 -4,-24 0,-38 Z" fill="#FFE27A" />
      </g>
    </g>
  )
}

// ---------------------------------------------------------------- the screen

const rot = (deg: number) => `rotate(${deg.toFixed(2)})`

export function ShadowPlay({ now }: { now: () => ShadowNow | undefined }) {
  const box = useRef<HTMLDivElement>(null)
  const size = useElementSize(box)
  const els = useRef(new Map<string, SVGElement>())
  const last = useRef(new Map<string, string>())
  const scroll = useRef({ near: 0, far: 0, v: 0 })
  const bricks = useMemo(wallBricks, [])
  const reg: Reg = (id) => (el) => {
    if (el) els.current.set(id, el)
    else els.current.delete(id)
  }

  // The stage scales to fit; on a tall screen the action keeps to a narrower strip.
  const W = Math.max(1, size.width)
  const H = Math.max(1, size.height)
  const tall = W < H
  const hw = tall ? 262 : 400
  const s = Math.min(W / (hw * 2), H / SAFE_H)
  const vw = W / s
  const vh = H / s
  // (On a tall screen the ground sits a little below the middle, the words and the ⏭ under it.)
  const cy = tall ? -40 : 0
  const view = { x: -vw / 2, y: cy - vh / 2, w: vw, h: vh }

  useGameLoop((dt) => {
    const n = now()
    const root = box.current
    if (!root) return
    const a = n && n.scene ? clamp(n.alpha, 0, 1) : 0
    if (a <= 0) {
      if (root.style.visibility !== 'hidden') root.style.visibility = 'hidden'
      return
    }
    root.style.visibility = 'visible'
    root.style.opacity = a.toFixed(3)
    draw(n!.scene!, Math.max(0, n!.t), dt)
  })

  /** Sets a transform (only when it changed). */
  const tf = (id: string, v: string) => {
    if (last.current.get(id) === v) return
    last.current.set(id, v)
    els.current.get(id)?.setAttribute('transform', v)
  }
  const show = (id: string, on: boolean, opacity = 1) => {
    const v = on ? `1:${opacity.toFixed(2)}` : '0'
    if (last.current.get(`${id}#`) === v) return
    last.current.set(`${id}#`, v)
    const el = els.current.get(id)
    if (!el) return
    el.style.display = on ? '' : 'none'
    if (on) el.style.opacity = String(opacity)
  }

  /** A rider's pose. `x`: where; `gait`: 0 standing .. 1 full gallop; `phase`: how far through the stride; `dir`: -1
   *  facing left (the way they come), 1 facing right (going home); `skid`, `up`, `droop`: 0..1 of each pose. */
  const rider = (i: number, x: number, o: { gait: number; phase: number; dir?: number; skid?: number; up?: number; droop?: number; reach?: number; hold?: number; y?: number }) => {
    const id = `r${i}`
    const g = o.gait
    const ph = o.phase + i * 1.9
    const skid = o.skid ?? 0
    const up = o.up ?? 0
    const droop = o.droop ?? 0
    const dir = o.dir ?? -1
    const bob = -11 * g * Math.abs(Math.sin(ph)) - 6 * skid
    tf(id, `translate(${x.toFixed(1)} ${(GROUND_Y + (o.y ?? 0)).toFixed(1)})`)
    // (A turn squashes through flat, the way a puppet is flipped on its rod.)
    tf(`${id}.flip`, `scale(${(-dir).toFixed(3)} 1)`)
    tf(`${id}.body`, `translate(0 ${bob.toFixed(1)}) rotate(${(4.5 * g * Math.sin(ph + 0.6) + 13 * skid - 3 * up).toFixed(2)} 0 -100)`)
    const leg = (name: string, off: number, front: boolean) => {
      const sw = Math.sin(ph + off)
      const upA = g * (front ? 38 : 34) * sw + skid * (front ? 46 : 38) + droop * 4 * Math.sin(ph + off)
      const loA = g * (-34 + 30 * Math.sin(ph + off + (front ? 1.3 : -1.2))) + skid * (front ? -6 : -62)
      tf(`${id}.${name}.up`, rot(upA))
      tf(`${id}.${name}.lo`, rot(loA))
    }
    leg('fl', 0, true)
    leg('fl2', 0.55, true)
    leg('hl', Math.PI * 0.9, false)
    leg('hl2', Math.PI * 0.9 + 0.55, false)
    tf(`${id}.tail`, rot(-8 + 14 * g * Math.sin(ph - 1) - 30 * skid + 22 * droop + 4 * Math.sin(ph * 0.5)))
    tf(`${id}.neck`, rot(7 * g * Math.sin(ph + 1.2) + 16 * skid + 20 * up - 22 * droop))
    tf(`${id}.hhead`, rot(-6 * g * Math.sin(ph + 0.4) + 26 * up + 8 * skid - 10 * droop))
    tf(`${id}.rider`, `translate(0 ${(-5 * g * Math.abs(Math.sin(ph - 0.5))).toFixed(1)}) rotate(${(-7 * g + 5 * g * Math.sin(ph - 0.4) + 12 * skid + 8 * up + 9 * droop).toFixed(2)})`)
    tf(`${id}.head`, rot(4 * g * Math.sin(ph - 1) + 22 * up - 6 * skid + 14 * droop))
    tf(`${id}.scarf`, rot(-4 + g * (10 * Math.sin(ph * 1.5 + i)) + 60 * (1 - Math.max(g, skid)) + 20 * droop))
    tf(`${id}.tuft`, rot(g * 12 * Math.sin(ph * 1.5 + 1) + 70 * (1 - Math.max(g, skid))))
    if (i === 0) tf(`${id}.flag`, rot(g * 8 * Math.sin(ph * 1.3) + 46 * (1 - Math.max(g, skid)) - 20 * skid))
    // The arm: on the reins, reaching down for a sack, or holding it up.
    const reach = o.reach ?? 0
    const hold = o.hold ?? 0
    tf(`${id}.arm`, rot(lerp(lerp(52 + 6 * g * Math.sin(ph), 8, reach), 168 + 6 * Math.sin(ph), hold)))
    show(`${id}.loot`, hold > 0.5)
  }

  /** A farmer's pose. `x`: where; `dir`: 1 facing right; `hop`: how high off the ground; `arms`: each arm's angle
   *  (0 hanging, 180 straight up); `tilt`: leaning; `sad`. */
  const farmer = (i: number, x: number, o: { dir?: number; hop?: number; arms?: [number, number]; tilt?: number; sad?: boolean; walk?: number; squash?: number; y?: number; head?: number; basket?: boolean }) => {
    const id = `f${i}`
    const hop = o.hop ?? 0
    const sq = o.squash ?? 0
    tf(id, `translate(${x.toFixed(1)} ${(GROUND_Y + (o.y ?? 0)).toFixed(1)})`)
    tf(`${id}.flip`, `scale(${o.dir ?? 1} 1)`)
    tf(`${id}.body`, `translate(0 ${(-hop).toFixed(1)}) rotate(${(o.tilt ?? 0).toFixed(2)}) scale(${(1 + sq * 0.12).toFixed(3)} ${(1 - sq * 0.16).toFixed(3)})`)
    const w = o.walk ?? 0
    tf(`${id}.leg0`, rot(w * 24))
    tf(`${id}.leg1`, rot(-w * 24))
    const [a0, a1] = o.arms ?? [10, -10]
    tf(`${id}.arm0`, rot(a0))
    tf(`${id}.arm1`, rot(a1))
    // (What she carries stays level whatever the arm does.)
    tf(`${id}.carry`, rot(-a1))
    tf(`${id}.head`, rot(o.head ?? 0))
    show(`${id}.smile`, !o.sad)
    show(`${id}.frown`, !!o.sad)
    if (i === 0) show('f0.basket', !!o.basket)
  }

  const draw = (scene: ShadowScene, t: number, dt: number) => {
    const act1 = scene === 'village' || scene === 'riders' || scene === 'took' || scene === 'built'
    const k = hw / 400
    const wob = performance.now() / 1000
    // The lamp behind the screen flickers a little.
    els.current.get('lamp')?.setAttribute('opacity', (0.5 + 0.08 * Math.sin(wob * 7.3) + 0.05 * Math.sin(wob * 12.1)).toFixed(3))

    show('village', act1)
    show('sacks', scene === 'village' || scene === 'riders' || scene === 'took')
    show('bricks', scene === 'built')
    show('far', !act1)
    show('bigwall', scene === 'stop')
    show('dust', scene === 'race' || scene === 'stop' || scene === 'took' || scene === 'riders')
    show('riders', scene !== 'village' && scene !== 'built')
    show('f0', act1)
    show('f1', act1)
    show('f2', scene === 'stop')
    show('f3', scene === 'stop')

    const F0 = -hw * 0.64
    const F1 = -hw * 0.27
    const SACK = [hw * 0.02, hw * 0.02 + 62, hw * 0.02 + 31]
    const HOME = [0, 1, 2].map((i) => hw * 0.34 + i * 122 * k)
    const gallop = wob * 13

    // ------------------------------------------------ the village: no wall, baskets of rice
    if (scene === 'village') {
      const step = Math.sin(t * 5)
      // (She carries a basket to the pile and sets off back; the other one waves.)
      const go = smoothstep(0.2, 2.6, t)
      farmer(0, lerp(F0 - 60, F0 + 50, go), { basket: true, arms: [-30, -62], walk: step * (go < 1 ? 1 : 0), hop: 3 * Math.abs(step), tilt: 2 * step })
      farmer(1, F1, { arms: [12, -150 + 22 * Math.sin(t * 9)], hop: 5 * Math.abs(Math.sin(t * 4.5)), head: 4 * Math.sin(t * 4.5) })
      SACK.forEach((x, i) => tf(`s${i}`, `translate(${x.toFixed(1)} ${GROUND_Y - (i === 2 ? 50 : 0)})`))
      for (let i = 0; i < 3; i++) show(`s${i}`, true)
    }

    // ------------------------------------------------ riders come over the hill from the north
    if (scene === 'riders') {
      for (let i = 0; i < 3; i++) {
        const a = smoothstep(0.15 + i * 0.28, SHADOW_T.arrive - 0.5 + i * 0.25, t)
        const e = 1 - (1 - a) * (1 - a)
        rider(i, lerp(view.x + view.w + 180 + i * 150, HOME[i], e), { gait: lerp(1, 0.55, e), phase: gallop })
      }
      const fright = smoothstep(0.5, 1.0, t)
      farmer(0, F0 + 50, { basket: true, arms: [lerp(-30, -150, fright), lerp(-62, -160, fright)], hop: fright * 9 * Math.abs(Math.sin(t * 9)), tilt: -6 * fright, sad: fright > 0.5 })
      farmer(1, F1, { arms: [lerp(12, 150, fright), lerp(-20, -150, fright)], hop: fright * 9 * Math.abs(Math.sin(t * 9 + 1)), tilt: -6 * fright, sad: fright > 0.5 })
      SACK.forEach((x, i) => tf(`s${i}`, `translate(${x.toFixed(1)} ${GROUND_Y - (i === 2 ? 50 : 0)})`))
      for (let i = 0; i < 3; i++) show(`s${i}`, true)
    }

    // ------------------------------------------------ gallop, gallop: they take the rice
    if (scene === 'took') {
      for (let i = 0; i < 3; i++) {
        const tg = SHADOW_T.grabs[i]
        // Each sets off in turn, reaches its sack at `tg`, and gallops on out of the picture with it held high.
        const from = HOME[i]
        const to = SACK[i] + 34
        const run = clamp((t - (tg - 0.62)) / 0.62, 0, 1)
        const after = Math.max(0, t - tg)
        const x = t < tg ? lerp(from, to, run * run) : to - after * (480 + after * 260)
        rider(i, x, { gait: lerp(0.55, 1, clamp(t * 3, 0, 1)), phase: gallop, reach: smoothstep(tg - 0.4, tg - 0.05, t), hold: smoothstep(tg, tg + 0.18, t) })
        show(`s${i}`, t < tg)
        tf(`s${i}`, `translate(${SACK[i].toFixed(1)} ${GROUND_Y - (i === 2 && t < SHADOW_T.grabs[0] ? 50 : i === 2 && t < SHADOW_T.grabs[1] ? 26 : 0)})`)
      }
      // The families duck as the horses thunder by, then one shakes a paw after them and one droops.
      const by = smoothstep(0.5, 0.9, t) * (1 - smoothstep(2.0, 2.5, t))
      const aft = smoothstep(2.2, 2.7, t)
      farmer(0, F0 + 50, { dir: aft > 0.5 ? -1 : 1, arms: aft > 0.5 ? [8, -140 + 30 * Math.sin(t * 16)] : [-150, -160], squash: by, hop: aft * 6 * Math.abs(Math.sin(t * 8)), sad: true, tilt: aft > 0.5 ? -5 : 0 })
      farmer(1, F1, { dir: aft > 0.5 ? -1 : 1, arms: aft > 0.5 ? [14, -14] : [150, -150], squash: by + aft * 0.5, sad: true, head: aft * 14, tilt: aft * 4 })
    }

    // ------------------------------------------------ so the families built a wall, brick by brick
    if (scene === 'built') {
      for (let i = 0; i < bricks.length; i++) {
        const b = bricks[i]
        const a = clamp((t - b.at) / 0.2, 0, 1)
        // (Each drops into place and settles with a little bounce.)
        const sc = a <= 0 ? 0 : a < 0.7 ? lerp(0.5, 1.14, a / 0.7) : lerp(1.14, 1, (a - 0.7) / 0.3)
        tf(`b${i}`, `translate(${(b.x + b.w / 2).toFixed(1)} ${(b.y + BRICK_H / 2 - (1 - a) * 36).toFixed(1)}) scale(${sc.toFixed(3)})`)
        show(`b${i}`, a > 0)
      }
      const done = smoothstep(SHADOW_T.bricks - 0.3, SHADOW_T.bricks + 0.2, t)
      const beat = Math.abs(Math.sin(t * 7))
      farmer(0, F0 + 50, { arms: [lerp(-40, -160, done), lerp(-70 - 50 * beat, -160, done)], hop: lerp(5 * beat, 14 * Math.abs(Math.sin(t * 8)), done), tilt: 3 * Math.sin(t * 7) })
      farmer(1, F1, { arms: [lerp(40, 150, done), lerp(-60 - 60 * Math.abs(Math.sin(t * 7 + 1.5)), -150, done)], hop: lerp(5 * Math.abs(Math.sin(t * 7 + 1.5)), 14 * Math.abs(Math.sin(t * 8 + 1)), done) })
    }

    // ------------------------------------------------ the far ridge: the wall and its towers, the fires racing along
    if (!act1) {
      const sc = scroll.current
      const speed = scene === 'race' ? 1 : 1 - smoothstep(0, SHADOW_T.skid + 0.5, t)
      sc.v = speed
      sc.far += dt * 70 * speed
      sc.near += dt * 520 * speed
      const PERIOD = 600
      tf('ridge', `translate(${(((sc.far % PERIOD) + PERIOD) % PERIOD).toFixed(1)} 0)`)
      // The fires: a wave of light running left along the towers, far faster than any horse.
      const TOWERS = 8
      for (let j = 0; j < TOWERS; j++) {
        // Tower j's place on screen (they scroll right with the ridge; the strip repeats).
        const x = ((j * 300 + sc.far) % (TOWERS * 300)) - 900
        const order = Math.floor((hw + 120 - x) / 300)
        const lit = scene === 'stop' || t > (SHADOW_T.fires[clamp(order, 0, 3)] ?? 0) + Math.max(0, order - 3) * 0.3
        tf(`tw${j}`, `translate(${x.toFixed(1)} ${ridgeY(x - sc.far).toFixed(1)})`)
        // (At the wall, the towers behind the riders fade away: a flame behind a horse's ears read as its own.)
        const behind = scene === 'stop' ? smoothstep(0, 0.5, t) * smoothstep(-hw * 0.5, -hw * 0.3, x) * (1 - smoothstep(hw * 1.2, hw * 1.4, x)) : 0
        show(`tw${j}`, behind < 0.98, 1 - behind)
        show(`fl${j}`, lit)
        if (lit) tf(`fl${j}`, `scale(${(1 + 0.12 * Math.sin(wob * 17 + j * 2)).toFixed(3)} ${(1 + 0.2 * Math.sin(wob * 13 + j)).toFixed(3)})`)
      }
      // Tufts of grass rushing by underfoot.
      for (let j = 0; j < 9; j++) {
        const span = view.w + 200
        const x = ((((j * span) / 9 + sc.near) % span) + span) % span
        tf(`g${j}`, `translate(${(view.x - 100 + x).toFixed(1)} ${GROUND_Y})`)
      }
    }
    show('grass', !act1)

    if (scene === 'race') {
      for (let i = 0; i < 3; i++) rider(i, -hw * 0.42 + 236 + i * 122 * k + 26 * Math.sin(t * 1.3 + i * 2), { gait: 1, phase: gallop })
    }

    // ------------------------------------------------ horses can't climb walls
    if (scene === 'stop') {
      const T = SHADOW_T
      const wallIn = 1 - (1 - smoothstep(0, T.skid + 0.5, t)) ** 2
      // (The wall's face ends up left of the middle; the first horse stops a nose short of it.)
      const EDGE = -hw * 0.42
      const wx = lerp(view.x - 380, EDGE - 330, wallIn)
      tf('bigwall', `translate(${wx.toFixed(1)} 0)`)
      for (let i = 0; i < 3; i++) {
        const d = i * 0.12
        const skid = smoothstep(T.skid + d, T.skid + d + 0.18, t) * (1 - smoothstep(T.look - 0.25 + d, T.look + d, t))
        const up = smoothstep(T.look + d, T.look + d + 0.3, t) * (1 - smoothstep(T.turn - 0.3, T.turn, t))
        const turn = smoothstep(T.turn + d, T.turn + d + 0.3, t)
        const home = Math.max(0, t - (T.home + d))
        const gait = 1 - smoothstep(T.skid + d, T.skid + d + 0.2, t) + 0.34 * smoothstep(T.home + d, T.home + d + 0.4, t)
        const x0 = EDGE + 236 + i * 122 * k
        const slide = 70 * (1 - (1 - smoothstep(T.skid + d, T.look + d, t)) ** 2)
        rider(i, x0 - slide + home * 105, { gait, phase: home > 0 ? wob * 6.5 : gallop, skid, up, dir: lerp(-1, 1, turn), droop: smoothstep(T.home, T.home + 0.5, t) })
      }
      // Up on the wall: the family peeks over, then cheers as the riders go.
      const cheer = smoothstep(T.turn, T.turn + 0.5, t)
      const peek = smoothstep(T.skid, T.look, t)
      farmer(2, wx + 150, { y: -WALL_H + lerp(70, 6, peek), arms: [lerp(20, 150, cheer), lerp(-20, -150 + 20 * Math.sin(t * 12), cheer)], hop: cheer * 12 * Math.abs(Math.sin(t * 8)) })
      farmer(3, wx + 240, { y: -WALL_H + lerp(70, 6, peek), arms: [lerp(20, 150 + 20 * Math.sin(t * 12 + 1), cheer), lerp(-20, -150, cheer)], hop: cheer * 12 * Math.abs(Math.sin(t * 8 + 1.2)) })
      show('fl-big', true)
      tf('fl-big', `scale(${(1 + 0.1 * Math.sin(wob * 17)).toFixed(3)} ${(1 + 0.18 * Math.sin(wob * 13)).toFixed(3)})`)
    }

    // ------------------------------------------------ dust behind the hooves
    for (let j = 0; j < 8; j++) {
      const i = j % 3
      const r = els.current.get(`r${i}`)
      const on = (scene === 'race' || scene === 'riders' || scene === 'took' || (scene === 'stop' && t < SHADOW_T.look)) && !!r
      if (!on) {
        show(`d${j}`, false)
        continue
      }
      const p = (wob * 1.7 + j / 8) % 1
      const m = /translate\(([-\d.]+)/.exec(last.current.get(`r${i}`) ?? '')
      const rx = m ? +m[1] : 0
      const front = scene === 'stop' && t > SHADOW_T.skid
      tf(`d${j}`, `translate(${(rx + (front ? -70 - p * 90 : 60 + p * 130)).toFixed(1)} ${(GROUND_Y - 6 - p * 26 - (j % 2) * 8).toFixed(1)}) scale(${(0.5 + p * 1.3).toFixed(2)})`)
      show(`d${j}`, true, (1 - p) * 0.5)
    }
  }

  return (
    <div ref={box} aria-hidden style={{ position: 'absolute', inset: 0, zIndex: 39, visibility: 'hidden', pointerEvents: 'none', overflow: 'hidden', background: '#F6C98A' }}>
      <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} width="100%" height="100%" style={{ display: 'block' }}>
        <defs>
          <radialGradient id="shadow-paper" cx="50%" cy="46%" r="72%">
            <stop offset="0" stopColor="#FFF8E2" />
            <stop offset=".5" stopColor="#FFE7B4" />
            <stop offset="1" stopColor="#F3B877" />
          </radialGradient>
          <radialGradient id="shadow-lamp" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#FFFDF2" stopOpacity="1" />
            <stop offset="1" stopColor="#FFFDF2" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="shadow-fire-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#FFC24A" stopOpacity=".75" />
            <stop offset="1" stopColor="#FFC24A" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="shadow-ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#B988B4" />
            <stop offset="1" stopColor="#8E5E96" />
          </linearGradient>
        </defs>
        {/* The paper screen, a lamp glowing behind it. */}
        <rect x={view.x} y={view.y} width={view.w} height={view.h} fill="url(#shadow-paper)" />
        <circle ref={reg('lamp')} cx="0" cy="-60" r={Math.max(420, hw * 1.2)} fill="url(#shadow-lamp)" opacity=".5" />

        {/* ---------------- act one's set: soft hills, the sun, a farmhouse and a tree */}
        <g ref={reg('village')}>
          <circle cx={-hw * 0.5} cy={-196} r="50" fill={GOLD} opacity=".8" />
          <circle cx={-hw * 0.5} cy={-196} r="33" fill="none" stroke={PAPER} strokeWidth="4" opacity=".7" strokeDasharray="12 9" />
          <path d={`M${view.x},${GROUND_Y} L${view.x},60 C${-hw * 0.7},-40 ${-hw * 0.3},70 0,40 C${hw * 0.35},10 ${hw * 0.6},-130 ${hw * 1.0},-150 C${hw * 1.3},-160 ${hw * 1.6},-60 ${view.x + view.w},-40 L${view.x + view.w},${GROUND_Y} Z`} fill="#E3A9C4" opacity=".55" />
          <path d={`M${view.x},${GROUND_Y} L${view.x},120 C${-hw * 0.5},70 ${-hw * 0.1},150 ${hw * 0.3},110 C${hw * 0.7},70 ${hw * 1.1},20 ${view.x + view.w},60 L${view.x + view.w},${GROUND_Y} Z`} fill="#C98BB6" opacity=".6" />
          {/* The farmhouse: thatch, a round window, a door with the light coming through. */}
          <g transform={`translate(${-hw * 0.86} ${GROUND_Y})`}>
            <path d="M-78,0 L-78,-92 L78,-92 L78,0 Z" fill={PLUM_2} />
            <path d="M-104,-84 C-70,-150 70,-150 104,-84 C80,-74 60,-90 40,-78 C20,-90 0,-74 -20,-88 C-40,-74 -60,-90 -80,-76 C-90,-80 -98,-80 -104,-84 Z" fill={PLUM} />
            <path d="M-18,0 L-18,-44 a18,18 0 0 1 36,0 L18,0 Z" fill={PAPER} />
            <circle cx="-48" cy="-56" r="13" fill={PAPER} />
            <path d="M-48,-69 L-48,-43 M-61,-56 L-35,-56" stroke={PLUM_2} strokeWidth="3.4" />
          </g>
          <g transform={`translate(${-hw * 0.03} ${GROUND_Y})`}>
            <path d="M-9,0 C-7,-50 -9,-80 -3,-110 L7,-110 C5,-80 9,-50 11,0 Z" fill={PLUM} />
            <circle cx="-34" cy="-128" r="40" fill="#7DBB86" />
            <circle cx="30" cy="-136" r="46" fill="#6BAE7B" />
            <circle cx="0" cy="-178" r="42" fill="#8CC790" />
            {[[-40, -130], [26, -150], [2, -184], [44, -120]].map(([x, y]) => (
              <circle key={`${x}`} cx={x} cy={y} r="6" fill={PAPER} opacity=".7" />
            ))}
          </g>
        </g>

        {/* ---------------- act two's set: the far ridge, the wall along its crest, the watchtowers and their fires */}
        <g ref={reg('far')} style={{ display: 'none' }}>
          <circle cx={hw * 0.6} cy={-200} r="44" fill="#FFF6DC" opacity=".9" />
          <g ref={reg('ridge')}>
            <path d={ridgePath(-3600, 3600)} fill="#D9A3C6" opacity=".7" />
            <path d={ridgeLine(-3600, 3600, -12)} fill="none" stroke={PLUM_2} strokeWidth="20" opacity=".9" />
            <path d={ridgeLine(-3600, 3600, -27)} fill="none" stroke={PLUM_2} strokeWidth="12" strokeDasharray="13 11" opacity=".9" />
          </g>
          {Array.from({ length: 8 }, (_, j) => (
            <g key={j} ref={reg(`tw${j}`)}>
              <path d="M-26,0 L-22,-66 L-30,-66 L-30,-84 L-18,-84 L-18,-74 L-6,-74 L-6,-84 L6,-84 L6,-74 L18,-74 L18,-84 L30,-84 L30,-66 L22,-66 L26,0 Z" fill={PLUM} />
              <path d="M-8,0 L-8,-22 a8,8 0 0 1 16,0 L8,0 Z" fill={PAPER} opacity=".85" />
              <g transform="translate(0 -84)">
                <Flame reg={reg} id={`fl${j}`} s={0.8} />
              </g>
            </g>
          ))}
        </g>

        {/* ---------------- the ground: a strip of mauve paper with a scalloped edge */}
        <path d={scallops(view.x - 20, view.x + view.w + 20, GROUND_Y)} fill="url(#shadow-ground)" />
        <rect x={view.x} y={GROUND_Y + 6} width={view.w} height={Math.max(0, view.y + view.h - GROUND_Y)} fill="url(#shadow-ground)" />
        <g ref={reg('grass')} style={{ display: 'none' }}>
          {Array.from({ length: 9 }, (_, j) => (
            <g key={j} ref={reg(`g${j}`)}>
              <path d="M-14,2 C-12,-12 -8,-20 -4,-26 C-4,-16 -2,-8 0,2 C2,-14 6,-24 12,-32 C10,-18 12,-8 14,2 Z" fill={j % 2 ? '#7DBB86' : '#6BAE7B'} />
            </g>
          ))}
        </g>

        {/* ---------------- the wall the families build */}
        <g ref={reg('bricks')} style={{ display: 'none' }}>
          {bricks.map((b, i) => (
            <g key={i} ref={reg(`b${i}`)} style={{ display: 'none' }}>
              <rect x={-b.w / 2 + 2} y={-BRICK_H / 2 + 2} width={b.w - 4} height={BRICK_H - 4} rx="5" fill={BRICK[b.c]} stroke={PLUM} strokeWidth="3" />
            </g>
          ))}
        </g>

        {/* ---------------- the family up on the great wall (drawn first, so they stand behind its top) */}
        <Farmer reg={reg} id="f2" tunic={PINK} />
        <Farmer reg={reg} id="f3" tunic="#F2A65A" />
        {/* ---------------- the great wall the riders meet: far too tall for a horse */}
        <g ref={reg('bigwall')} style={{ display: 'none' }}>
          <path d={`M-900,${GROUND_Y + 4} L-900,${GROUND_Y - WALL_H} ${merlons(-900, 330, GROUND_Y - WALL_H)} L330,${GROUND_Y + 4} Z`} fill="#C9714F" stroke={PLUM} strokeWidth="5" strokeLinejoin="round" />
          {Array.from({ length: 7 }, (_, r) => (
            <path key={r} d={`M-900,${GROUND_Y - 30 - r * 30} L328,${GROUND_Y - 30 - r * 30}`} stroke={PLUM} strokeWidth="2.4" opacity=".45" />
          ))}
          {Array.from({ length: 8 }, (_, r) =>
            Array.from({ length: 9 }, (_, c) => <path key={`${r}-${c}`} d={`M${310 - c * 74 - (r % 2 ? 37 : 0)},${GROUND_Y - r * 30} l0,${r === 7 ? -22 : -30}`} stroke={PLUM} strokeWidth="2.4" opacity=".45" />),
          )}
          {/* A brazier on the corner, burning. */}
          <g transform={`translate(304 ${GROUND_Y - WALL_H - 22})`}>
            <path d="M-20,0 L20,0 L12,22 L-12,22 Z" fill={PLUM} />
            <g ref={reg('fl-big')}>
              <circle cy="-22" r="52" fill="url(#shadow-fire-glow)" />
              <path d="M0,-58 C16,-40 22,-26 14,-10 C10,-2 -10,-2 -14,-10 C-22,-26 -10,-34 0,-58 Z" fill="#FF8A2B" />
              <path d="M0,-38 C8,-28 10,-18 6,-10 C2,-6 -4,-6 -6,-10 C-10,-18 -4,-24 0,-38 Z" fill="#FFE27A" />
            </g>
          </g>
        </g>

        {/* ---------------- the puppets */}
        <Farmer reg={reg} id="f0" tunic={PINK} basket />
        <Farmer reg={reg} id="f1" tunic="#F2A65A" />
        <g ref={reg('sacks')}>
          {[0, 1, 2].map((i) => (
            <g key={i} ref={reg(`s${i}`)}>
              <SackShape />
            </g>
          ))}
        </g>
        <g ref={reg('dust')}>
          {Array.from({ length: 8 }, (_, j) => (
            <g key={j} ref={reg(`d${j}`)} style={{ display: 'none' }}>
              <circle r="15" fill="#FFF6DC" stroke={PLUM_2} strokeWidth="2" strokeOpacity=".4" />
            </g>
          ))}
        </g>
        <g ref={reg('riders')} style={{ display: 'none' }}>
          <Rider reg={reg} id="r2" />
          <Rider reg={reg} id="r1" />
          <Rider reg={reg} id="r0" flag />
        </g>

        {/* ---------------- the theatre: a cloth along the top, tassels, and the dark at the edges */}
        <g transform={`translate(0 ${view.y})`}>
          <path d={valance(view.x - 10, view.x + view.w + 10, Math.min(64, vh * 0.07))} fill="#E4577E" />
          <path d={valance(view.x - 10, view.x + view.w + 10, Math.min(64, vh * 0.07) * 0.55)} fill="#C63D69" />
        </g>
        <rect x={view.x} y={view.y} width={view.w} height={view.h} fill="none" stroke="rgba(120,60,50,.22)" strokeWidth={Math.max(40, vw * 0.05)} />
      </svg>
    </div>
  )
}

/** How tall the great wall of the last scene is. */
const WALL_H = 232

/** The far ridge's height at `x` along it (it repeats every 600). */
function ridgeY(x: number) {
  return -40 - 62 * Math.cos((x / 300) * Math.PI) - 16 * Math.cos((x / 100) * Math.PI)
}
function ridgeLine(from: number, to: number, dy: number) {
  let d = ''
  for (let x = from; x <= to; x += 20) d += `${x === from ? 'M' : 'L'}${x},${(ridgeY(x) + dy).toFixed(1)} `
  return d
}
function ridgePath(from: number, to: number) {
  return `${ridgeLine(from, to, 0)} L${to},${GROUND_Y + 10} L${from},${GROUND_Y + 10} Z`
}
/** A scalloped edge along `y`, from x0 to x1. */
function scallops(x0: number, x1: number, y: number) {
  let d = `M${x0},${y + 8}`
  for (let x = x0; x < x1; x += 44) d += ` q22,-16 44,0`
  return `${d} L${x1},${y + 30} L${x0},${y + 30} Z`
}
/** Battlements along the top of a wall from x0 to x1 at `y`. */
function merlons(x0: number, x1: number, y: number) {
  let d = ''
  for (let x = x0; x < x1 - 30; x += 60) d += `L${x},${y - 30} L${x + 34},${y - 30} L${x + 34},${y} L${Math.min(x1, x + 60)},${y} `
  return `${d} L${x1},${y}`
}
/** The cloth along the top of the theatre: scallops `h` deep. */
function valance(x0: number, x1: number, h: number) {
  let d = `M${x0},-4 L${x0},${h * 0.5}`
  const step = h * 1.5
  for (let x = x0; x < x1; x += step) d += ` q${step / 2},${h} ${step},0`
  return `${d} L${x1},-4 Z`
}

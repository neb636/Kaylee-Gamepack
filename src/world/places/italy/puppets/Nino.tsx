// Nino, a little Sicilian donkey who carries snow down from Mount Etna: a layered SVG puppet (reference:
// art/source/world/italy/nino.png). Side view, facing right. Drawn in the reference picture's own pixel space
// (viewBox ~1180 x 1200, hooves on y 1188). Flat and without outlines: every part has a base, a cool shade (right and
// underneath) and a small light, and the far legs and far ear sit in the shade tone.
// Four legs trot in diagonal pairs as he walks (`moodRef.walk` / `moodRef.phase` from the game loop), his long ears and
// tail ride on springs (they lag and flop), and the weather shows on him: in the heat his ears droop, he pants with his
// tongue out and a sweat drop runs down; in the cold he shivers when he stands still and his breath puffs out in clouds.
// `scarf` wraps a striped pink scarf round his neck whose end flaps as he trots.
import { forwardRef, useId, useRef, useState, type CSSProperties } from 'react'
import { bell, setT, show, smooth, span, spring, usePuppet, wobble, type PuppetHandle } from '../../../../sdk'
import { BLUSH, EYE, line, TONGUE } from './ink'

export const NINO_ACTIONS: Record<string, number> = { bray: 1.3, hop: 0.8, cheer: 1.1, kick: 0.9, shake: 0.9, sneeze: 1.1, nod: 0.7, munch: 1.4, giggle: 0.9 }

/** What the game loop tells him every frame: how fast he walks (0..1), where his legs are in the step (radians), and
 *  how hot (0..1) and cold (0..1) it is. */
export interface NinoMood {
  walk: number
  phase: number
  hot: number
  cold: number
}

type Part =
  | 'root' | 'shadow' | 'body' | 'head' | 'earFar' | 'earNear' | 'tail' | 'legBF' | 'legBN' | 'legFF' | 'legFN'
  | 'eyeOpen' | 'pupil' | 'eyeHappy' | 'eyeShut' | 'lid' | 'mouthOpen' | 'tongue' | 'smile' | 'sweat' | 'breath' | 'scarf' | 'scarfEnd'

const COAT = '#BDAC9F'
const COAT_LIGHT = '#D2C4B6'
const COAT_SHADE = '#A48F88'
const COAT_DEEP = '#8D766F'
const CREAM = '#F7E7DA'
const CREAM_SHADE = '#E2C8BC'
const MANE = '#5E3B2A'
const MANE_LIGHT = '#7F543F'
const HOOF = '#5A3A2A'
const HOOF_LIGHT = '#7A5340'
const EAR_IN = '#F4A7A3'
const EAR_IN_SHADE = '#DE8D8D'
const RED = '#E8574F'
const RED_SHADE = '#C53F48'
const GOLD = '#FFC83D'
const GOLD_SHADE = '#EBA02C'
const SCARF = '#FF8FB8'
const SCARF_SHADE = '#EA6C9F'
const SCARF_STRIPE = '#FFF7F0'
const SCARF_STRIPE_SHADE = '#F9D3DF'

// Shapes (reference pixel space).
const BODY = 'M300 700 C360 640 520 652 640 662 C760 672 872 706 890 780 C908 870 880 958 800 984 C700 1010 540 1010 430 992 C330 976 270 922 268 832 C266 772 276 730 300 700Z'
// The neck ends in a circle round its pivot, so it turns on his chest without a seam.
const NECK = 'M632 730 C632 684 668 640 700 606 C740 560 780 510 820 470 L960 560 C940 640 888 680 888 730 C888 801 831 858 760 858 C689 858 632 801 632 730Z'
const SKULL = 'M776 560 C770 470 840 412 922 420 C1010 428 1072 492 1082 580 C1090 650 1050 732 980 756 C900 780 820 748 790 690 C780 660 776 610 776 560Z'
const MUZZLE = 'M990 640 C1010 590 1070 580 1120 600 C1170 620 1186 676 1168 716 C1150 760 1090 776 1040 764 C996 754 976 690 990 640Z'
const MANE_D = 'M890 440 Q862 424 850 388 Q832 404 834 434 Q808 424 792 398 Q780 420 788 450 Q760 444 742 424 Q736 448 748 478 Q720 476 698 462 Q698 488 714 514 Q688 514 664 506 Q670 534 690 556 Q664 560 640 558 Q650 584 672 602 Q650 612 634 626 Q650 640 668 648 C730 590 800 530 890 486Z'
const FORELOCK = 'M848 462 Q842 432 862 406 Q880 420 884 440 Q890 412 912 396 Q928 418 926 440 Q936 424 954 416 Q964 440 952 466 Q930 494 906 496 Q864 492 848 462Z'
// Ears (origin at the base, pointing up).
const EAR_FAR = 'M-56 6 C-100 -110 -168 -290 -150 -380 C-136 -436 -66 -416 -30 -336 C0 -266 30 -120 46 6 C40 50 -40 50 -56 6Z'
const EAR_FAR_IN = 'M-34 -20 C-70 -120 -124 -280 -122 -350 C-114 -386 -80 -370 -60 -318 C-36 -256 -6 -130 14 -20Z'
const EAR_NEAR = 'M-52 0 C-56 -126 -24 -300 46 -366 C84 -398 120 -370 112 -312 C102 -220 70 -100 48 0 C40 48 -44 48 -52 0Z'
const EAR_NEAR_IN = 'M-12 -34 C-34 -130 0 -272 52 -330 C76 -352 90 -336 86 -300 C78 -220 46 -110 14 -36 Q2 -20 -12 -34Z'
// A leg hangs from its hip (0, 0) down to the hoof bottom at y 282: a round hip, a soft taper, a flared hoof.
const LEG = 'M-58 0 C-58 -76 56 -76 56 0 C56 62 46 98 44 142 C42 178 43 206 45 240 L-45 240 C-43 206 -45 178 -47 142 C-49 98 -58 62 -58 0Z'
const HOOF_D = 'M-45 226 L45 226 C51 244 58 262 54 274 Q51 284 38 284 L-42 284 Q-55 284 -57 274 C-60 262 -51 244 -42 226Z'
const TAIL_ROPE = 'M22 -18 C-24 -14 -56 80 -76 158 L-44 166 C-30 104 -10 50 26 26Z'
const TAIL_TUFT = 'M-48 136 Q-104 148 -146 208 Q-124 206 -112 214 Q-120 228 -132 242 Q-104 236 -88 242 Q-84 252 -88 266 Q-44 236 -36 176 Q-36 150 -48 136Z'
const STRAP = 'M696 600 C736 700 806 796 904 812'
const SCARF_BAND = 'M700 590 C744 690 806 760 916 776'

/** Hips and shoulders (leg pivots): back far, back near, front far, front near. */
const HIPS = { legBF: [356, 900], legBN: [440, 910], legFF: [706, 900], legFN: [792, 906] } as const
const NECK_PIVOT = [760, 730] as const
const EAR_FAR_BASE = [868, 456] as const
const EAR_NEAR_BASE = [962, 438] as const
const TAIL_BASE = [286, 738] as const

export interface NinoProps {
  height?: string
  style?: CSSProperties
  onTap?: () => void
  /** A cozy pink scarf (once she puts it on him in the cold). */
  scarf?: boolean
  /** Read every frame (so walking doesn't re-render him). */
  moodRef?: { current: NinoMood }
  /** Static weather when there's no moodRef (story screens, the puppet lab). */
  hot?: number
  cold?: number
}

/** Nino the Sicilian donkey. Voice: nino. */
export const Nino = forwardRef<PuppetHandle, NinoProps>(function Nino({ height, style, onTap, scarf = false, moodRef, hot = 0, cold = 0 }, ref) {
  const props = useRef({ scarf, moodRef, hot, cold })
  props.current = { scarf, moodRef, hot, cold }
  const [m] = useState(() => ({ earF: spring(80, 6), earN: spring(80, 6), tail: spring(60, 5), scarfEnd: spring(70, 5), flick: 0, nextFlick: 2, swish: 0, nextSwish: 3, prevBob: 0 }))
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { svg, part } = usePuppet<Part>(ref, {
    voice: 'nino',
    actions: NINO_ACTIONS,
    eyes: [962, 590],
    reach: [1100, 700],
    frame: (f, p) => {
      const { t, dt, p: q, action: a } = f
      const P = props.current
      const mood = P.moodRef?.current ?? { walk: 0, phase: 0, hot: P.hot, cold: P.cold }
      const w = Math.max(0, Math.min(1, mood.walk))
      const ph = mood.phase
      const breathe = Math.sin(t * 2.1)
      let sx = 1 + breathe * 0.008
      let sy = 1 - breathe * 0.008
      let lift = 0
      let lean = 0
      let shiverX = 0
      let headRot = Math.sin(t * 0.8) * 2 + f.look.y * 4 + mood.hot * 7
      let earBack = 0
      let open = 0
      let happy = false
      let shut = false
      const legs = { legBF: 0, legBN: 0, legFF: 0, legFN: 0 }
      const legLift = { legBF: 0, legBN: 0, legFF: 0, legFN: 0 }

      // Trot: diagonal pairs swing together; the body bobs twice per step.
      const A = Math.sin(ph)
      const B = Math.sin(ph + Math.PI)
      legs.legBF = A * 24 * w
      legs.legFN = A * 24 * w
      legs.legBN = B * 24 * w
      legs.legFF = B * 24 * w
      legLift.legBF = legLift.legFN = Math.max(0, Math.cos(ph)) * 16 * w
      legLift.legBN = legLift.legFF = Math.max(0, -Math.cos(ph)) * 16 * w
      const bob = Math.abs(Math.sin(ph)) * 14 * w
      lift += bob
      headRot += Math.sin(ph * 2) * 3 * w

      // Heat: drooping ears, panting with his tongue out while he stands. Cold: shivering, breath clouds.
      earBack += mood.hot * 26
      const panting = mood.hot > 0.5 && w < 0.4
      if (panting) open = Math.max(open, 0.25 + Math.abs(Math.sin(t * 7)) * 0.2)
      if (mood.cold > 0.45 && w < 0.25 && !a) shiverX = Math.sin(t * 46) * 5 * mood.cold
      // Talking: little head bobs with his voice.
      headRot += Math.sin(t * 11) * f.mouth * 3

      // Idle life: an ear flick and a tail swish every few seconds.
      if (t > m.nextFlick) {
        m.earN.v += (Math.random() < 0.5 ? -1 : 1) * 260
        m.nextFlick = t + 2 + Math.random() * 3
      }
      if (t > m.nextSwish) {
        m.tail.v += 320
        m.nextSwish = t + 2.5 + Math.random() * 3
      }

      if (a === 'hop' || a === 'cheer') {
        const crouch = bell(span(q, 0, 0.22))
        const air = bell(span(q, 0.22, 0.72))
        const land = wobble(span(q, 0.72, 1), 2)
        sx += crouch * 0.08 - air * 0.04 + land * 0.06
        sy += -crouch * 0.1 + air * 0.08 - land * 0.07
        lift += air * (a === 'cheer' ? 90 : 110)
        legs.legFF -= air * 22
        legs.legFN -= air * 22
        legs.legBF += air * 22
        legs.legBN += air * 22
        if (a === 'cheer') {
          happy = true
          open = Math.max(open, 0.6)
          headRot -= air * 14
        }
      } else if (a === 'bray') {
        // Head thrown back, mouth wide: "Hee-haw!"
        const up = bell(span(q, 0, 0.9))
        headRot -= up * 30
        earBack -= up * 20
        open = Math.max(open, up * (0.6 + Math.abs(Math.sin(q * Math.PI * 4)) * 0.4))
        shut = up > 0.5
      } else if (a === 'kick') {
        // A silly donkey kick: weight on the front legs, back legs fly up behind.
        const k = bell(span(q, 0.1, 0.8))
        lean = k * 9
        legs.legBF += k * 60
        legs.legBN += k * 70
        headRot += k * 10
        happy = true
        open = Math.max(open, k * 0.5)
        m.tail.v += k * 40
      } else if (a === 'shake') {
        const s = Math.sin(q * Math.PI * 9) * (1 - q)
        lean = s * 4
        shiverX += s * 10
        headRot += s * 14
        m.earF.v += s * 400
        m.earN.v -= s * 400
        shut = true
      } else if (a === 'sneeze') {
        const back = smooth(span(q, 0, 0.45))
        const snap = bell(span(q, 0.45, 0.75))
        headRot += -back * 16 * (1 - span(q, 0.45, 0.55)) + snap * 22
        shut = q > 0.3 && q < 0.85
        open = Math.max(open, q < 0.45 ? back * 0.4 : snap)
        sy -= snap * 0.06
        if (q > 0.45 && q < 0.5) ((m.earF.v -= 140), (m.earN.v += 140))
      } else if (a === 'nod') {
        headRot += Math.abs(Math.sin(q * Math.PI * 2)) * bell(q) * 14
      } else if (a === 'munch') {
        const down = bell(span(q, 0, 1))
        headRot += down * 34
        open = Math.max(open, down * Math.abs(Math.sin(q * Math.PI * 8)) * 0.4)
      } else if (a === 'giggle') {
        happy = true
        open = Math.max(open, 0.3 + Math.abs(Math.sin(q * Math.PI * 6)) * 0.3)
        headRot += Math.sin(q * Math.PI * 8) * 5
        sx += Math.sin(q * Math.PI * 10) * 0.02
      }

      // Springs: ears and tail lag behind the bob and flop.
      const bobV = (lift - m.prevBob) / Math.max(dt, 1 / 120)
      m.prevBob = lift
      const earF = m.earF.step(-earBack + Math.max(-30, Math.min(30, bobV * 0.05)), dt)
      const earN = m.earN.step(earBack * 0.9 - Math.max(-30, Math.min(30, bobV * 0.05)), dt)
      const tail = m.tail.step(Math.sin(ph * 2) * 12 * w + Math.sin(t * 1.4) * 4 + (a === 'kick' ? -40 : 0), dt)
      const scarfEnd = m.scarfEnd.step(-w * 28 + Math.sin(ph * 2) * 10 * w, dt)

      setT(p.root, `translate(${shiverX} ${-lift}) translate(600 1188) rotate(${lean}) scale(${sx} ${sy}) translate(-600 -1188)`)
      setT(p.shadow, `translate(600 1192) scale(${1 - Math.min(0.5, lift / 300)}) translate(-600 -1192)`)
      for (const leg of ['legBF', 'legBN', 'legFF', 'legFN'] as const) {
        const [hx, hy] = HIPS[leg]
        setT(p[leg], `translate(${hx} ${hy - legLift[leg]}) rotate(${legs[leg]})`)
      }
      const headT = `rotate(${headRot} ${NECK_PIVOT[0]} ${NECK_PIVOT[1]})`
      setT(p.head, headT)
      setT(p.earFar, `translate(${EAR_FAR_BASE[0]} ${EAR_FAR_BASE[1]}) rotate(${earF})`)
      setT(p.earNear, `translate(${EAR_NEAR_BASE[0]} ${EAR_NEAR_BASE[1]}) rotate(${earN})`)
      setT(p.tail, `translate(${TAIL_BASE[0]} ${TAIL_BASE[1]}) rotate(${tail})`)
      show(p.scarf, P.scarf)
      setT(p.scarfEnd, `rotate(${scarfEnd} 836 700)`)

      // Face.
      show(p.eyeOpen, !happy && !shut)
      show(p.eyeHappy, happy && !shut)
      show(p.eyeShut, shut)
      setT(p.eyeOpen, `translate(0 590) scale(1 ${f.blink}) translate(0 -590)`)
      setT(p.pupil, `translate(${f.look.x * 6} ${f.look.y * 6})`)
      // Sleepy lid in the heat.
      const lid = Math.max(0, mood.hot - 0.4) * 1.4
      show(p.lid, lid > 0.05 && !happy && !shut)
      setT(p.lid, `translate(0 ${-34 + lid * 24})`)
      const mo = Math.min(1, Math.max(open, f.mouth * 1.1))
      show(p.mouthOpen, mo > 0.05)
      show(p.smile, mo <= 0.05)
      setT(p.mouthOpen, `translate(1074 724) scale(1 ${0.3 + mo * 0.9}) translate(-1074 -724)`)
      show(p.tongue, panting)
      // A sweat drop slides down his cheek in the heat.
      const sweatK = (t * 0.6) % 1
      show(p.sweat, mood.hot > 0.55)
      setT(p.sweat, `translate(0 ${sweatK * 60})`)
      ;(p.sweat as SVGElement | undefined)?.setAttribute('opacity', String(Math.min(1, (1 - sweatK) * 2)))
      // Breath clouds in the cold: one every ~2 s, puffing out in front of his nose.
      const bk = (t / 2.1) % 1
      show(p.breath, mood.cold > 0.4)
      setT(p.breath, `translate(${1190 + bk * 90} ${700 - bk * 40}) scale(${0.3 + bk * 1.1})`)
      ;(p.breath as SVGElement | undefined)?.setAttribute('opacity', String(Math.max(0, 0.9 - bk) * Math.min(1, (mood.cold - 0.4) * 4)))
    },
  })

  const leg = (name: 'legBF' | 'legBN' | 'legFF' | 'legFN') => {
    const far = name === 'legBF' || name === 'legFF'
    return (
      <g key={name} ref={part(name)}>
        <path fill={HOOF} d={HOOF_D} />
        {!far && <path fill={HOOF_LIGHT} d="M-36 244 C-44 256 -46 266 -42 272 Q-34 268 -26 244Z" />}
        <path fill={far ? COAT_SHADE : COAT} d={LEG} />
        <g clipPath={`url(#${uid}l)`}>
          {/* A far leg sits in his belly's shade; a near one has a shade side that fades out on his hip. */}
          {far ? <path fill={COAT_DEEP} d="M-70 -80 H70 V122 Q0 146 -70 118Z" /> : <path fill={COAT_SHADE} d="M42 -46 C38 20 14 80 14 142 C14 180 16 210 18 250 H70 V-46Z" />}
        </g>
      </g>
    )
  }
  const tail = (
    <g ref={part('tail')}>
      <path fill={COAT_SHADE} d={TAIL_ROPE} />
      <path fill={MANE} stroke={MANE} strokeWidth="14" strokeLinejoin="round" d={TAIL_TUFT} />
      <path {...line(8, MANE_LIGHT)} d="M-62 164 Q-92 178 -112 198 M-58 188 Q-72 204 -82 224" />
    </g>
  )
  const body = (
    <g ref={part('body')}>
      <path fill={COAT} d={BODY} />
      <g clipPath={`url(#${uid}b)`}>
        <path fill={COAT_SHADE} d="M250 800 C290 900 400 926 520 924 C680 922 800 926 846 896 C858 860 864 800 864 740 H930 V1030 H250Z" />
        <path fill={CREAM_SHADE} d="M440 1004 C480 930 560 928 640 926 C720 924 770 914 812 900 V1030 H440Z" />
        <path fill={CREAM} d="M440 1004 C480 930 560 928 640 926 C720 924 770 914 812 900 V964 C740 976 700 980 640 980 C560 981 500 976 440 1004Z" />
        <path fill={COAT_LIGHT} d="M250 850 V630 H690 V672 C560 674 440 676 380 700 C320 724 290 768 274 850Z" />
      </g>
    </g>
  )
  const tassels = [
    [774, 738],
    [826, 784],
    [880, 806],
  ].map(([x, y], i) => (
    <g key={i} transform={`translate(${x} ${y})`}>
      <path fill={GOLD} d="M-10 8 C-14 26 -22 44 -22 56 Q0 68 22 56 C22 44 14 26 10 8Z" />
      <path fill={GOLD_SHADE} d="M2 10 C8 30 8 46 6 62 Q16 60 22 56 C22 44 14 26 10 8Z" />
      <path {...line(4, GOLD_SHADE)} d="M-7 34 L-10 54" />
      <circle r="15" fill={GOLD} />
      <circle cx="-4" cy="-5" r="5" fill="#FFE59A" />
    </g>
  ))
  const scarfWrap = (
    <g ref={part('scarf')} style={{ display: 'none' }}>
      <g ref={part('scarfEnd')}>
        <path {...line(9, SCARF_SHADE)} d="M770 880 L766 906 M786 884 L783 910 M802 888 L800 914 M818 888 L818 914" />
        <path fill={SCARF} d="M806 720 C786 780 772 830 764 872 Q764 882 774 884 L816 893 Q826 894 827 884 C832 830 846 780 864 726Z" />
        <path fill={SCARF_STRIPE} d="M780 814 L840 826 L835 846 L774 834Z M768 854 L831 866 L828 882 L764 870Z" />
        <path fill={SCARF_SHADE} d="M836 726 C820 780 808 836 802 890 L816 893 Q826 894 827 884 C832 830 846 780 864 726Z" />
        <path fill={SCARF_STRIPE_SHADE} d="M813 820.600 L840 826 L835 846 L809 840.800Z M804 860.900 L831 866 L828 882 L802 877Z" />
        {/* the band's shade on it */}
        <path fill={SCARF_SHADE} d="M795 756 L858 756 L846 808 L782 796Z" />
      </g>
      <g clipPath={`url(#${uid}n)`}>
        <path d={SCARF_BAND} fill="none" stroke={SCARF_SHADE} strokeWidth="92" />
        <path d={SCARF_BAND} fill="none" stroke={SCARF_STRIPE_SHADE} strokeWidth="92" strokeDasharray="22 40" />
        <path d={SCARF_BAND} fill="none" stroke={SCARF} strokeWidth="64" transform="translate(6 -8)" />
        <path d={SCARF_BAND} fill="none" stroke={SCARF_STRIPE} strokeWidth="64" strokeDasharray="22 40" transform="translate(6 -8)" />
      </g>
    </g>
  )
  const head = (
    <g ref={part('head')}>
      <path fill={MANE} stroke={MANE} strokeWidth="14" strokeLinejoin="round" d={MANE_D} />
      <path {...line(8, MANE_LIGHT)} d="M842 420 Q848 438 862 450 M790 428 Q800 450 816 464 M744 454 Q756 474 772 488 M704 490 Q718 508 734 518 M672 532 Q688 548 704 554" />
      <g ref={part('earFar')}>
        <path fill={COAT_SHADE} d={EAR_FAR} />
        <path fill={EAR_IN_SHADE} d={EAR_FAR_IN} />
      </g>
      <path fill={COAT} d={NECK} />
      <g clipPath={`url(#${uid}n)`}>
        {/* The shade under his chin, and down the front of his chest. */}
        <path fill={COAT_SHADE} d={SKULL} transform="translate(-20 36)" />
        <path fill={COAT_SHADE} d="M864 700 C866 760 862 800 852 830 L900 870 V700Z" />
      </g>
      {/* The red harness with gold tassels. */}
      <g clipPath={`url(#${uid}n)`}>
        <path d={STRAP} fill="none" stroke={RED_SHADE} strokeWidth="36" />
        <path d={STRAP} fill="none" stroke={RED} strokeWidth="24" transform="translate(3 -5)" />
      </g>
      {tassels}
      {/* The scarf: a striped pink band round his neck, and an end that flaps. */}
      {scarfWrap}
      <path fill={COAT} d={SKULL} />
      <g clipPath={`url(#${uid}s)`}>
        <path fill={COAT_SHADE} d="M780 660 C830 740 920 752 990 720 L1010 800 H780Z" />
        <path fill={COAT_SHADE} d="M1000 420 C1050 480 1060 540 1050 620 H1110 V420Z" />
        <path fill={COAT_LIGHT} d="M760 640 V400 H930 V436 C850 446 806 510 794 660Z" />
      </g>
      <path fill={CREAM_SHADE} d={MUZZLE} />
      <g clipPath={`url(#${uid}m)`}>
        <path fill={CREAM} d={MUZZLE} transform="translate(-16 -14)" />
      </g>
      <g ref={part('earNear')}>
        <path fill={COAT} d={EAR_NEAR} />
        <g clipPath={`url(#${uid}r)`}>
          <path fill={COAT_SHADE} d="M124 -400 C104 -230 72 -110 38 20 L80 20 L160 -200Z" />
        </g>
        <path fill={EAR_IN} d={EAR_NEAR_IN} />
      </g>
      {/* Forelock tufts between the ears. */}
      <path fill={MANE} stroke={MANE} strokeWidth="9" strokeLinejoin="round" d={FORELOCK} />
      <path {...line(7, MANE_LIGHT)} d="M866 430 Q866 452 878 466 M910 420 Q904 446 910 468" />
      {/* Face: brow, eye, blush, nostril, smile / open mouth. */}
      <path {...line(9, EYE)} d="M924 540 Q946 522 970 528" />
      <g ref={part('eyeOpen')}>
        <g ref={part('pupil')}>
          <circle cx="962" cy="590" r="36" fill={EYE} />
          <circle cx="972" cy="577" r="11" fill="#fff" />
          <circle cx="950" cy="604" r="5" fill="#fff" />
        </g>
      </g>
      <g ref={part('lid')} style={{ display: 'none' }}>
        <clipPath id={`${uid}e`}>
          <circle cx="962" cy="590" r="42" />
        </clipPath>
        <g clipPath={`url(#${uid}e)`}>
          <rect x="916" y="550" width="92" height="40" fill={COAT} />
        </g>
        <path {...line(8, EYE)} d="M928 590 L996 590" />
      </g>
      <path ref={part('eyeHappy')} style={{ display: 'none' }} {...line(11, EYE)} d="M934 600 Q962 566 990 600" />
      <path ref={part('eyeShut')} style={{ display: 'none' }} {...line(11, EYE)} d="M932 588 Q962 610 992 588" />
      <ellipse cx="912" cy="660" rx="40" ry="27" fill={BLUSH} />
      <ellipse cx="1112" cy="652" rx="10" ry="15" fill={EYE} transform="rotate(-20 1112 652)" />
      <path ref={part('smile')} {...line(9, EYE)} d="M1040 712 Q1066 734 1094 712" />
      <g ref={part('mouthOpen')} style={{ display: 'none' }}>
        <ellipse cx="1074" cy="724" rx="37" ry="27" fill="#8E3432" />
        <ellipse cx="1074" cy="737" rx="21" ry="10" fill={TONGUE} />
      </g>
      {/* Panting in the heat: tongue out. */}
      <g ref={part('tongue')} style={{ display: 'none' }}>
        <path fill={TONGUE} d="M1056 728 C1052 772 1066 794 1084 792 C1102 790 1108 768 1100 728Z" />
        <path {...line(5, '#D96A74')} d="M1079 734 Q1078 754 1081 768" />
      </g>
      {/* A sweat drop by his eye. */}
      <g ref={part('sweat')} style={{ display: 'none' }}>
        <path fill="#7CC8F0" d="M870 516 C860 538 848 554 848 568 C848 584 860 592 872 592 C886 592 896 582 896 568 C896 556 884 538 870 516Z" />
        <path {...line(6, '#E4F6FF')} d="M859 566 Q859 576 866 581" />
      </g>
    </g>
  )
  return (
    <svg ref={svg} viewBox="60 20 1200 1190" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Nino' : undefined} style={{ height, overflow: 'visible', display: 'block', cursor: onTap ? 'pointer' : undefined, ...style }}>
      <defs>
        {Object.entries({ b: BODY, l: LEG, n: NECK, s: SKULL, m: MUZZLE, r: EAR_NEAR }).map(([k, d]) => (
          <clipPath key={k} id={`${uid}${k}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <ellipse ref={part('shadow')} cx="600" cy="1192" rx="330" ry="26" fill={MANE} opacity="0.16" />
      <g ref={part('root')}>
        {tail}
        {leg('legBF')}
        {leg('legFF')}
        {body}
        {/* The near legs grow out of his side: their round hips melt into the coat. */}
        {leg('legBN')}
        {leg('legFN')}
        {head}
        {/* Breath cloud in the cold. */}
        <g ref={part('breath')} style={{ display: 'none' }}>
          <path fill="#BCD2F2" d="M-40 10 C-50 -14 -24 -30 -4 -20 C4 -40 34 -40 42 -18 C62 -24 74 0 60 14 C56 30 30 34 18 24 C6 36 -22 34 -26 20 C-42 24 -50 18 -40 10Z" />
          <path fill="#F4F8FF" d="M-40 10 C-50 -14 -24 -30 -4 -20 C4 -40 34 -40 42 -18 C62 -24 68 -6 56 6 C48 20 28 22 16 14 C4 24 -18 22 -24 11 C-32 14 -38 14 -40 10Z" />
        </g>
      </g>
    </svg>
  )
})

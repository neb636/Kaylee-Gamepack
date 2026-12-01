// Queen Margherita of Savoy, who came to Naples in 1889 and had the pizza named after her. A small storybook queen
// in Italy's line: a tiara on a tall bun of dark hair, pearls, a pink gown with puffed sleeves. She shares the
// guests' rig (guest.tsx): she breathes, blinks, watches, talks, and hops and cheers when her pizza comes.
import { forwardRef, type CSSProperties } from 'react'
import type { PuppetHandle } from '../../../../sdk'
import { Eyes, GUEST_ACTIONS, useGuest, type GuestRig } from './guest'
import { BLUSH, INK, inkPass, line } from './ink'

export const QUEEN_ACTIONS = GUEST_ACTIONS

const SKIN = '#FFE1CC'
const SKIN_SHADE = '#F6C9AE'
const HAIR = '#6B4636'
const HAIR_LIGHT = '#8A5F4A'
const GOWN = '#FF8FB8'
const GOWN_SHADE = '#E7699C'
const GOWN_LIGHT = '#FFC4DA'
const SILK = '#FFF8EE'
const SILK_SHADE = '#F3E3D0'
const GOLD = '#FFC83D'
const GOLD_SHADE = '#EBA123'
const MOUTH = '#C84F55'

const RIG: GuestRig = { voice: 'queen', neck: [200, 236], eyeL: [166, 166], eyeR: [234, 166], mouth: [200, 196], mouthW: 11, shoulderL: [138, 262], shoulderR: [262, 262], rest: -30 }

export const Queen = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; onTap?: () => void }>(function Queen({ height, style, onTap }, ref) {
  const { svg, part, r } = useGuest(ref, RIG)

  // The gown: a bell of silk with a pink overskirt drawn back at each side, and the bodice.
  const gown = (pass: boolean) => (
    <>
      <path fill={SILK} d="M150 300C108 340 66 420 60 452C58 470 342 470 340 452C334 420 292 340 250 300Z" />
      <path fill={GOWN} d="M152 228C150 262 150 288 148 306H252C250 288 250 262 248 228C232 242 168 242 152 228Z" />
      {!pass && (
        <>
          <path fill={SILK_SHADE} d="M296 366C318 404 336 436 340 452C341 462 300 466 250 468C290 440 302 402 296 366Z" />
          <path fill={GOWN} d="M150 300C116 332 82 398 70 446C112 432 146 376 172 306Z" />
          <path fill={GOWN_SHADE} d="M250 300C284 332 318 398 330 446C288 432 254 376 228 306Z" />
          <path fill={GOWN_LIGHT} d="M150 300C128 322 104 366 90 404C116 380 140 344 160 306Z" />
          <path {...line(3)} d="M172 306C146 376 112 432 70 446M228 306C254 376 288 432 330 446" />
          <path {...line(3)} d="M92 458q18-12 36 0t36 0t36 0t36 0t36 0t36 0" />
          <path fill={SILK} d="M178 238C184 262 186 286 184 306H216C214 286 216 262 222 238C212 244 188 244 178 238Z" />
          <path fill={GOWN_SHADE} d="M232 238C240 240 246 234 248 228C250 262 250 288 252 306H236C236 284 236 260 232 238Z" />
          <path {...line(2.6)} d="M184 306C186 286 184 262 178 238M216 306C214 286 216 262 222 238" />
          {[262, 282].map((y) => (
            <circle key={y} cx="200" cy={y} r="4.5" fill={GOLD} />
          ))}
          {/* A bow at her waist. */}
          <path fill={GOWN_LIGHT} stroke={INK} strokeWidth="3" strokeLinejoin="round" d="M200 304C186 292 170 294 168 304C170 314 186 316 200 304C214 292 230 294 232 304C230 314 214 316 200 304Z" />
          <circle cx="200" cy="304" r="6" fill={GOWN} stroke={INK} strokeWidth="3" />
        </>
      )}
    </>
  )
  // An arm: a puffed sleeve at the shoulder, a long white glove.
  const arm = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'armL' : 'armR', pass)}>
      <path fill={SILK} d="M-13 4C-13-6 13-6 13 4L11 62C11 80-11 80-11 62Z" />
      <circle fill={GOWN_LIGHT} cx="0" cy="2" r="27" />
      {!pass && (
        <>
          <path fill={GOWN} d="M14-21A27 27 0 0 1 4 29A32 32 0 0 0 14-21Z" opacity="0.7" />
          <path {...line(2.6)} d="M-12 22C-4 28 4 28 12 22M-11 44H11" />
        </>
      )}
    </g>
  )
  const head = (pass: boolean) => (
    <g ref={r('head', pass)}>
      {/* The bun, then the neck, the face, and the hair around it. */}
      <circle fill={HAIR} cx="200" cy="62" r="50" />
      <path fill={SKIN} d="M186 214H214V244C214 252 186 252 186 244Z" />
      <path fill={HAIR} d="M104 168C92 92 140 46 200 46C260 46 308 92 296 168C300 196 286 216 270 220L130 220C114 216 100 196 104 168Z" />
      <circle fill={HAIR} cx="110" cy="186" r="18" />
      <circle fill={HAIR} cx="290" cy="186" r="18" />
      <ellipse fill={SKIN} cx="200" cy="162" rx="84" ry="72" />
      {!pass && (
        <>
          <path fill={SKIN_SHADE} d="M186 232H214V244C206 240 194 240 186 244Z" />
          <path fill={HAIR_LIGHT} d="M166 28C176 16 196 12 212 16C196 20 182 28 174 40Z" />
          <path fill={HAIR} d="M114 164C108 110 148 78 200 78C252 78 292 110 286 164C276 128 252 106 224 102C214 116 196 124 176 122C156 120 140 112 132 104C122 120 116 140 114 164Z" />
          <path fill={HAIR_LIGHT} d="M132 104C140 92 156 84 172 82C160 90 150 100 146 112Z" />
          <path {...line(2.8)} d="M132 104C140 112 156 120 176 122C196 124 214 116 224 102" />
          <circle cx="108" cy="208" r="6.5" fill="#fff" stroke={INK} strokeWidth="2.6" />
          <circle cx="292" cy="208" r="6.5" fill="#fff" stroke={INK} strokeWidth="2.6" />
          <ellipse fill={BLUSH} cx="146" cy="190" rx="17" ry="11" />
          <ellipse fill={BLUSH} cx="254" cy="190" rx="17" ry="11" />
          <Eyes part={part} lashes />
          <path {...line(3)} d="M152 142Q166 134 180 140M220 140Q234 134 248 142" />
          <path ref={part('mouth')} {...line(3)} fill={MOUTH} d="" />
          <path ref={part('smile')} {...line(3.2)} d="M188 196Q200 207 212 196" />
          {/* Pearls. */}
          {[-36, -24, -12, 0, 12, 24, 36].map((x) => (
            <circle key={x} cx={200 + x} cy={246 - Math.abs(x) * 0.22} r="6" fill="#fff" stroke={INK} strokeWidth="2.4" />
          ))}
        </>
      )}
      {/* The tiara. */}
      <path fill={GOLD} d="M150 92C166 78 234 78 250 92L244 64L226 78L214 50L200 76L186 50L174 78L156 64Z" />
      {!pass && (
        <>
          <path fill={GOLD_SHADE} d="M150 92C166 78 234 78 250 92L248 84C232 72 168 72 152 84Z" />
          <circle cx="200" cy="72" r="7" fill={GOWN} stroke={INK} strokeWidth="2.4" />
          {[[214, 50], [186, 50], [244, 64], [156, 64]].map(([x, y]) => (
            <circle key={`${x}`} cx={x} cy={y} r="5" fill="#fff" stroke={INK} strokeWidth="2.4" />
          ))}
        </>
      )}
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Queen Margherita' : undefined} style={{ height, overflow: 'visible', display: 'block', ...style }}>
      <ellipse ref={part('shadow')} rx="124" ry="11" fill={INK} opacity="0.16" />
      <g ref={part('root')}>
        <g {...inkPass()}>{gown(true)}</g>
        {gown(false)}
        <g {...inkPass()}>{head(true)}</g>
        {head(false)}
        {(['L', 'R'] as const).map((s) => (
          <g key={s}>
            <g {...inkPass()}>{arm(s, true)}</g>
            {arm(s, false)}
          </g>
        ))}
      </g>
    </svg>
  )
})

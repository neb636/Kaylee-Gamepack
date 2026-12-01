// Raffaele Esposito, the Naples pizza maker of the 1889 story, who baked the first pizza Margherita. A small
// storybook baker in Italy's line: a soft white cap, a grand curled mustache, a red neckerchief and a peach apron.
// He shares the guests' rig (guest.tsx); in the kitchen he shows in the chef's window from the chest up.
import { forwardRef, type CSSProperties } from 'react'
import type { PuppetHandle } from '../../../../sdk'
import { Eyes, GUEST_ACTIONS, useGuest, type GuestRig } from './guest'
import { BLUSH, INK, inkPass, line } from './ink'

export const RAFFAELE_ACTIONS = GUEST_ACTIONS

const SKIN = '#FFD9BF'
const SKIN_SHADE = '#F2BFA0'
const HAIR = '#6B4636'
const SHIRT = '#FFF8EE'
const SHIRT_SHADE = '#F0E2D0'
const APRON = '#FFC2A8'
const APRON_SHADE = '#F09D80'
const RED = '#E8574F'
const RED_SHADE = '#CF4540'
const TROUSERS = '#D9CCB8'
const SHOE = '#8A5B3D'
const MOUTH = '#C84F55'

const RIG: GuestRig = { voice: 'raffaele', neck: [200, 240], eyeL: [168, 158], eyeR: [232, 158], mouth: [200, 212], mouthW: 12, shoulderL: [130, 268], shoulderR: [270, 268], rest: 12 }

export const Raffaele = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; onTap?: () => void }>(function Raffaele({ height = '100%', style, onTap }, ref) {
  const { svg, part, r } = useGuest(ref, RIG)

  const body = (pass: boolean) => (
    <>
      <path fill={TROUSERS} d="M150 390H196L194 452H152Z" />
      <path fill={TROUSERS} d="M204 390H250L248 452H206Z" />
      <path fill={SHOE} d="M140 448C140 436 198 436 198 450C198 468 140 468 140 448Z" />
      <path fill={SHOE} d="M202 450C202 436 260 436 260 448C260 468 202 468 202 450Z" />
      <path fill={SHIRT} d="M200 240C262 240 284 290 280 350C278 396 250 410 200 410C150 410 122 396 120 350C116 290 138 240 200 240Z" />
      {!pass && (
        <>
          <path fill={SHIRT_SHADE} d="M258 262C278 284 284 316 280 350C278 380 264 396 244 404C262 372 268 316 258 262Z" />
          <path fill={APRON} d="M160 288C180 282 220 282 240 288L246 330C266 334 276 344 276 356L266 420C230 430 170 430 134 420L124 356C124 344 134 334 154 330Z" />
          <path fill={APRON_SHADE} d="M246 330C266 334 276 344 276 356L266 420C252 424 238 426 224 427C246 400 252 364 246 330Z" />
          <path {...line(3)} d="M160 288C180 282 220 282 240 288L246 330C266 334 276 344 276 356L266 420C230 430 170 430 134 420L124 356C124 344 134 334 154 330Z" />
          <path {...line(2.6)} d="M126 358C170 366 230 366 274 358M178 388H222V410H178Z" />
        </>
      )}
    </>
  )
  const scarf = (pass: boolean) => (
    <>
      <path fill={RED} d="M150 246C176 262 224 262 250 246L246 262C224 278 176 278 154 262Z" />
      <path fill={RED} d="M198 270L170 304C180 314 194 310 200 298C206 310 220 314 230 304L202 270Z" />
      {!pass && <path fill={RED_SHADE} d="M200 298C206 310 220 314 230 304L214 286Z" />}
    </>
  )
  // An arm: a rolled white sleeve, then a bare forearm and hand.
  const arm = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'armL' : 'armR', pass)}>
      <path fill={SKIN} d="M-14 30H14L13 70C13 90-13 90-13 70Z" />
      <path fill={SHIRT} d="M-20-4C-20-18 20-18 20-4L18 40C18 48-18 48-18 40Z" />
      {!pass && (
        <>
          <path fill={SHIRT_SHADE} d="M-18 34H18L18 40C18 48-18 48-18 40Z" />
          <path {...line(2.6)} d="M-18 34H18" />
        </>
      )}
    </g>
  )
  const head = (pass: boolean) => (
    <g ref={r('head', pass)}>
      <path fill={SKIN} d="M186 220H214V248C214 256 186 256 186 248Z" />
      <circle fill={SKIN} cx="114" cy="166" r="17" />
      <circle fill={SKIN} cx="286" cy="166" r="17" />
      <path fill={HAIR} d="M114 150C108 104 150 82 200 82C250 82 292 104 286 150C290 160 288 176 282 180L118 180C112 176 110 160 114 150Z" />
      <ellipse fill={SKIN} cx="200" cy="160" rx="84" ry="70" />
      {!pass && (
        <>
          <path fill={SKIN_SHADE} d="M108 164A8 10 0 0 1 120 164M280 164A8 10 0 0 1 292 164" />
          <path fill={HAIR} d="M118 152C120 132 132 118 146 112C140 126 138 146 132 160C126 162 120 158 118 152ZM282 152C280 132 268 118 254 112C260 126 262 146 268 160C274 162 280 158 282 152Z" />
          <ellipse fill={BLUSH} cx="146" cy="184" rx="17" ry="11" />
          <ellipse fill={BLUSH} cx="254" cy="184" rx="17" ry="11" />
          <Eyes part={part} />
          <path {...line(5, HAIR)} d="M152 134Q168 124 184 134M216 134Q232 124 248 134" />
          <path ref={part('mouth')} {...line(3)} fill={MOUTH} d="" />
          <path ref={part('smile')} {...line(3.2)} d="M190 214Q200 222 210 214" />
          {/* The mustache curls up at both ends; his round nose sits on it. */}
          <path fill={HAIR} stroke={INK} strokeWidth="3" strokeLinejoin="round" d="M200 190C186 182 162 186 150 200C144 206 136 204 134 196C130 212 146 220 162 214C180 208 192 204 200 204C208 204 220 208 238 214C254 220 270 212 266 196C264 204 256 206 250 200C238 186 214 182 200 190Z" />
          <ellipse cx="200" cy="184" rx="13" ry="10" fill="#F9B8A0" stroke={INK} strokeWidth="3" />
          <ellipse cx="196" cy="181" rx="4" ry="2.4" fill="#fff" opacity="0.7" />
        </>
      )}
      {/* The soft baker's cap. */}
      <path fill={SHIRT} d="M110 112C92 56 148 22 204 26C262 28 308 62 288 112C262 92 140 92 110 112Z" />
      <path fill={SHIRT} d="M112 104C150 86 250 86 288 104L288 124C250 108 150 108 112 124Z" />
      {!pass && (
        <>
          <path fill={SHIRT_SHADE} d="M236 34C284 48 304 76 288 112C276 102 258 96 240 94C262 78 258 52 236 34Z" />
          <path fill={SHIRT_SHADE} d="M112 116C150 100 250 100 288 116V124C250 108 150 108 112 124Z" />
          <path {...line(3)} d="M112 104C150 86 250 86 288 104M150 50C144 62 142 76 144 88M204 34C200 52 200 70 202 86" />
        </>
      )}
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Raffaele' : undefined} style={{ height, overflow: 'visible', display: 'block', ...style }}>
      <ellipse ref={part('shadow')} rx="96" ry="11" fill={INK} opacity="0.16" />
      <g ref={part('root')}>
        <g {...inkPass()}>{body(true)}</g>
        {body(false)}
        <g {...inkPass()}>{scarf(true)}</g>
        {scarf(false)}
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

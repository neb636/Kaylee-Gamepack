// The Colosseum's tortoise, who rides up from under trapdoor III and takes the slowest bow in Rome. A little
// Hermann's tortoise in Italy's line: a domed olive shell with butter-yellow plates, soft green skin, a cream tummy
// and a pink bow. She shares the guests' rig (guest.tsx), so she breathes, blinks, watches a finger and talks.
import { forwardRef, type CSSProperties } from 'react'
import type { PuppetHandle } from '../../../../sdk'
import { Eyes, GUEST_ACTIONS, useGuest, type GuestRig } from './guest'
import { BLUSH, inkPass, line } from './ink'

export const TORTOISE_ACTIONS = GUEST_ACTIONS

const SKIN = '#B4E3A8'
const SKIN_SHADE = '#93CC8C'
const SHELL = '#9DAA4E'
const SHELL_SHADE = '#84923F'
const PLATE = '#F4DC7A'
const PLATE_SHADE = '#E3C45A'
const TUMMY = '#FFF0C2'
const TUMMY_SHADE = '#F2DA9C'
const BOW = '#FF8FB8'
const BOW_SHADE = '#E7699C'
const MOUTH = '#C84F55'

const RIG: GuestRig = { voice: 'tortoise', neck: [200, 262], eyeL: [168, 184], eyeR: [232, 184], mouth: [200, 216], mouthW: 11, shoulderL: [104, 318], shoulderR: [296, 318], rest: 16, gaze: 2.5 }

export const Tortoise = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; onTap?: () => void }>(function Tortoise({ height = '100%', style, onTap }, ref) {
  const { svg, part, r } = useGuest(ref, RIG)

  const body = (pass: boolean) => (
    <>
      <path fill={SKIN} d="M112 436C112 420 176 420 176 438C176 468 112 468 112 436Z" />
      <path fill={SKIN} d="M224 438C224 420 288 420 288 436C288 468 224 468 224 438Z" />
      {/* The shell, seen from the front: a wide dome behind her. */}
      <path fill={SHELL} d="M200 232C292 232 348 298 344 368C340 424 284 452 200 452C116 452 60 424 56 368C52 298 108 232 200 232Z" />
      {!pass && (
        <>
          <path fill={SHELL_SHADE} d="M286 258C330 290 350 332 344 368C340 424 284 452 200 452C262 440 306 404 310 350C312 314 304 284 286 258Z" />
          {[[98, 318, 22, 26], [302, 318, 22, 26], [82, 384, 16, 22], [318, 384, 16, 22], [130, 262, 22, 16], [270, 262, 22, 16]].map(([cx, cy, rx, ry], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill={i % 2 ? PLATE_SHADE : PLATE} />
          ))}
          <path fill={TUMMY} d="M200 276C256 276 284 316 282 364C280 412 248 438 200 438C152 438 120 412 118 364C116 316 144 276 200 276Z" />
          <path fill={TUMMY_SHADE} d="M254 296C276 316 284 340 282 364C280 412 248 438 200 438C236 426 258 398 260 360C261 336 260 314 254 296Z" />
          <path {...line(3)} d="M200 276C256 276 284 316 282 364C280 412 248 438 200 438C152 438 120 412 118 364C116 316 144 276 200 276Z" />
          <path {...line(2.6)} d="M200 300V438M124 340Q200 356 276 340M124 392Q200 408 276 392" opacity="0.55" />
        </>
      )}
    </>
  )
  // A stubby front leg, hanging from the shoulder.
  const arm = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'armL' : 'armR', pass)}>
      <path fill={SKIN} d="M-20-6C-20-22 20-22 20-6L17 56C17 80-17 80-17 56Z" />
      {!pass && (
        <>
          <path fill={SKIN_SHADE} d="M6-18C14-16 20-12 20-6L17 56C17 68 10 74 2 74C8 60 10 20 6-18Z" />
          <path {...line(2.4)} d="M-8 66V74M2 68V76" opacity="0.6" />
        </>
      )}
    </g>
  )
  const head = (pass: boolean) => (
    <g ref={r('head', pass)}>
      <path fill={SKIN} d="M172 232H228L232 284C232 300 168 300 168 284Z" />
      <path fill={SKIN} d="M200 112C254 112 290 146 290 188C290 230 254 256 200 256C146 256 110 230 110 188C110 146 146 112 200 112Z" />
      {!pass && (
        <>
          <path fill={SKIN_SHADE} d="M252 128C278 142 290 164 290 188C290 230 254 256 200 256C240 248 266 222 266 186C266 164 262 144 252 128Z" />
          <path fill={SKIN_SHADE} d="M168 266Q200 278 232 266L232 284C232 300 168 300 168 284Z" opacity="0.7" />
          <ellipse fill={BLUSH} cx="140" cy="208" rx="17" ry="11" />
          <ellipse fill={BLUSH} cx="260" cy="208" rx="17" ry="11" />
          <Eyes part={part} lashes />
          <path {...line(2.6)} d="M192 200L194 203M208 200L206 203" />
          <path ref={part('mouth')} {...line(3)} fill={MOUTH} d="" />
          <path ref={part('smile')} {...line(3.2)} d="M186 218Q200 230 214 218" />
        </>
      )}
      {/* Her pink bow. */}
      <path fill={BOW} d="M250 122C232 100 228 82 240 78C254 76 262 96 262 112C268 94 284 80 296 88C306 98 292 118 270 124C266 132 254 132 250 122Z" />
      {!pass && (
        <>
          <path fill={BOW_SHADE} d="M270 124C292 118 306 98 296 88C296 102 284 112 268 116Z" />
          <circle cx="260" cy="118" r="9" fill={BOW_SHADE} />
          <path {...line(2.6)} d="M251 118A9 9 0 1 0 269 118A9 9 0 1 0 251 118" />
        </>
      )}
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Tortoise' : undefined} style={{ height, overflow: 'visible', display: 'block', ...style }}>
      <ellipse ref={part('shadow')} rx="130" ry="11" fill="#6E3B24" opacity="0.16" />
      <g ref={part('root')}>
        <g {...inkPass()}>{body(true)}</g>
        {body(false)}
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

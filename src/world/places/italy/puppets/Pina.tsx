// Pina: a chubby pink piglet from a Sicilian farm, one of the three hot friends at the granita stand. In Italy's
// line, with floppy ears, a big round snout, a yellow bow and a curly tail. She shares the guests' rig (guest.tsx).
import { forwardRef, type CSSProperties } from 'react'
import type { PuppetHandle } from '../../../../sdk'
import { Eyes, useGuest, type GuestRig } from './guest'
import { BLUSH, EYE, inkPass, line } from './ink'

const SKIN = '#FFBFD0'
const SKIN_SHADE = '#F59DB6'
const SKIN_LIGHT = '#FFDCE6'
const SNOUT = '#FF93B2'
const SNOUT_SHADE = '#EE7198'
const EAR_IN = '#FF9FBA'
const TUMMY = '#FFF0F2'
const TROTTER = '#E77A9C'
const BOW = '#FFE27A'
const BOW_SHADE = '#F2C94C'
const MOUTH = '#C84F55'

const RIG: GuestRig = { voice: 'pina', neck: [200, 254], eyeL: [152, 150], eyeR: [248, 150], mouth: [200, 228], mouthW: 12, shoulderL: [116, 308], shoulderR: [284, 308], rest: -24 }

export const Pina = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; onTap?: () => void }>(function Pina({ height, style, onTap }, ref) {
  const { svg, part, r } = useGuest(ref, RIG)

  const body = (pass: boolean) => (
    <>
      {/* Her curly tail. */}
      <path fill="none" stroke={pass ? undefined : SKIN_SHADE} strokeWidth={pass ? 19 : 9} strokeLinecap="round" d="M310 400C336 398 344 374 328 366C316 360 306 372 316 380" />
      <path fill={SKIN} d="M128 404H184V448C184 468 128 468 128 448Z" />
      <path fill={SKIN} d="M216 404H272V448C272 468 216 468 216 448Z" />
      <path fill={SKIN} d="M200 248C278 248 320 302 320 368C320 428 274 450 200 450C126 450 80 428 80 368C80 302 122 248 200 248Z" />
      {!pass && (
        <>
          <path fill={TROTTER} d="M128 446H184V448C184 468 128 468 128 448ZM216 446H272V448C272 468 216 468 216 448Z" />
          <path fill={SKIN_SHADE} d="M288 286C312 310 320 340 320 368C320 416 292 440 244 448C286 424 304 376 288 286Z" />
          <ellipse fill={TUMMY} cx="200" cy="372" rx="64" ry="60" />
          <path {...line(3)} d="M128 446H184M216 446H272M156 448v14M244 448v14" />
        </>
      )}
    </>
  )
  const arm = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'armL' : 'armR', pass)}>
      <path fill={SKIN} d="M-20-6C-20-20 20-20 20-6L18 54C18 62-18 62-18 54Z" />
      <path fill={TROTTER} d="M-18 52H18V60C18 80-18 80-18 60Z" />
      {!pass && <path {...line(2.8)} d="M-18 52H18M0 62v14" />}
    </g>
  )
  const head = (pass: boolean) => (
    <g ref={r('head', pass)}>
      {/* Floppy ears that fold forward. */}
      <path fill={SKIN} d="M118 108C92 72 58 62 40 74C40 110 62 138 96 146Z" />
      <path fill={SKIN} d="M282 108C308 72 342 62 360 74C360 110 338 138 304 146Z" />
      <path fill={SKIN} d="M200 62C268 62 314 104 314 166C314 228 268 266 200 266C132 266 86 228 86 166C86 104 132 62 200 62Z" />
      {!pass && (
        <>
          <path fill={EAR_IN} d="M104 112C88 90 68 82 54 86C56 108 70 126 92 134Z" />
          <path fill={EAR_IN} d="M296 112C312 90 332 82 346 86C344 108 330 126 308 134Z" />
          <path fill={SKIN_SHADE} d="M272 90C300 110 314 136 314 166C314 224 274 260 218 266C272 244 300 172 272 90Z" />
          <path fill={SKIN_LIGHT} d="M110 132C120 102 144 84 174 76C148 92 132 114 126 140C120 140 114 138 110 132Z" />
          <ellipse fill={BLUSH} cx="118" cy="194" rx="18" ry="12" />
          <ellipse fill={BLUSH} cx="282" cy="194" rx="18" ry="12" />
          <Eyes part={part} />
          <path ref={part('mouth')} {...line(3)} fill={MOUTH} d="" />
          <path ref={part('smile')} {...line(3.4)} d="M184 230Q200 244 216 230" />
        </>
      )}
      {/* Her snout. */}
      <ellipse fill={SNOUT} cx="200" cy="194" rx="42" ry="30" />
      {!pass && (
        <>
          <path fill={SNOUT_SHADE} d="M222 168C236 174 242 184 242 194C242 210 226 222 204 224C226 214 234 192 222 168Z" />
          <ellipse fill={EYE} cx="186" cy="194" rx="6" ry="9" />
          <ellipse fill={EYE} cx="214" cy="194" rx="6" ry="9" />
          <ellipse fill={SKIN_LIGHT} cx="180" cy="176" rx="10" ry="4" transform="rotate(-16 180 176)" />
        </>
      )}
      {/* The yellow bow by her ear. */}
      <path fill={BOW} d="M286 86C262 62 246 68 250 88C246 108 262 114 286 90ZM290 86C314 62 330 68 326 88C330 108 314 114 290 90Z" />
      <circle fill={BOW} cx="288" cy="88" r="11" />
      {!pass && (
        <>
          <path fill={BOW_SHADE} d="M290 90C314 114 330 108 326 88C318 96 304 96 290 90ZM286 90C262 114 246 108 250 88C258 96 272 96 286 90Z" />
          <circle {...line(3)} cx="288" cy="88" r="11" />
        </>
      )}
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Pina' : undefined} style={{ height, overflow: 'visible', display: 'block', ...style }}>
      <ellipse ref={part('shadow')} rx="112" ry="11" fill="#6E3B24" opacity="0.16" />
      <g ref={part('root')}>
        <g {...inkPass()}>{body(true)}</g>
        {body(false)}
        <g {...inkPass()}>{head(true)}</g>
        {head(false)}
        <g {...inkPass()}>
          {arm('L', true)}
          {arm('R', true)}
        </g>
        {arm('L', false)}
        {arm('R', false)}
      </g>
    </svg>
  )
})

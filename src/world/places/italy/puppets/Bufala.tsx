// Signora Bufala: a water buffalo from the plains near Naples, where mozzarella di bufala comes from. Round and
// slate-lavender in Italy's line, with wide cream horns, a yellow flowered headscarf and a basket of fresh
// mozzarella on her arm. She shares the guests' rig (guest.tsx); the arm with the basket stays put when she cheers.
import { forwardRef, type CSSProperties } from 'react'
import type { PuppetHandle } from '../../../../sdk'
import { Eyes, GUEST_ACTIONS, useGuest, type GuestRig } from './guest'
import { BLUSH, EYE, INK, inkPass, line } from './ink'

export const BUFALA_ACTIONS = GUEST_ACTIONS

const HIDE = '#9A94B4'
const HIDE_SHADE = '#807A9C'
const HIDE_LIGHT = '#B9B4CE'
const MUZZLE = '#D6D2E4'
const HORN = '#FFF1DA'
const HORN_SHADE = '#EAD3B0'
const EAR_IN = '#F4A99A'
const HOOF = '#5E5878'
const SCARF = '#FFE27A'
const SCARF_SHADE = '#F2C94C'
const FLOWER = '#FF8FB8'
const WICKER = '#E5B78F'
const WICKER_SHADE = '#C99266'
const MOZZ = '#FFFAF0'
const MOUTH = '#C84F55'

const RIG: GuestRig = { voice: 'bufala', neck: [200, 250], eyeL: [160, 156], eyeR: [240, 156], mouth: [200, 222], mouthW: 13, shoulderL: [112, 300], shoulderR: [288, 300], rest: -34, holds: 'L' }

export const Bufala = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; onTap?: () => void }>(function Bufala({ height, style, onTap }, ref) {
  const { svg, part, r } = useGuest(ref, RIG)

  const body = (pass: boolean) => (
    <>
      <path fill={HIDE} d="M132 400H184V446C184 466 132 466 132 446Z" />
      <path fill={HIDE} d="M216 400H268V446C268 466 216 466 216 446Z" />
      <path fill={HIDE} d="M200 250C282 250 322 306 318 374C314 430 268 446 200 446C132 446 86 430 82 374C78 306 118 250 200 250Z" />
      {/* Her tail and its tuft. */}
      <path fill={HIDE} d="M306 380C334 372 348 392 344 418L332 416C334 400 324 392 310 396Z" />
      <circle fill={HOOF} cx="340" cy="426" r="13" />
      {!pass && (
        <>
          <path fill={HOOF} d="M132 444H184V446C184 466 132 466 132 446ZM216 444H268V446C268 466 216 466 216 446Z" />
          <path fill={HIDE_SHADE} d="M286 286C312 310 322 342 318 374C314 418 286 438 242 444C282 420 300 370 286 286Z" />
          <ellipse fill={HIDE_LIGHT} cx="200" cy="366" rx="58" ry="50" />
          <path {...line(3)} d="M132 444H184M216 444H268" />
        </>
      )}
    </>
  )
  // The basket of mozzarella she carries on her left arm.
  const basket = (
    <g transform="translate(42 6)">
      <path fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" d="M118 372C120 322 196 322 198 372" />
      <path fill="none" stroke={WICKER_SHADE} strokeWidth="8" strokeLinecap="round" d="M118 372C120 322 196 322 198 372" />
      {[[136, 366, 20], [176, 362, 22], [156, 350, 20]].map(([x, y, rr]) => (
        <g key={x}>
          <circle cx={x} cy={y} r={rr} fill={MOZZ} stroke={INK} strokeWidth="4" />
          <ellipse cx={x - 6} cy={y - 7} rx="6" ry="3.6" fill="#fff" />
        </g>
      ))}
      <path fill={WICKER} stroke={INK} strokeWidth="5" strokeLinejoin="round" d="M106 368H210L198 422C196 432 120 432 118 422Z" />
      <path fill={WICKER_SHADE} d="M176 370H207L196 421C194 428 174 430 162 430C176 414 180 392 176 370Z" />
      <path {...line(2.8, WICKER_SHADE)} d="M114 386H204M118 404H200M134 372L140 428M160 372V430M186 372L180 428" />
      <rect x="102" y="362" width="112" height="13" rx="6.5" fill={WICKER} stroke={INK} strokeWidth="4.5" />
    </g>
  )
  const arm = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'armL' : 'armR', pass)}>
      <path fill={HIDE} d="M-20-6C-20-20 20-20 20-6L18 56C18 64-18 64-18 56Z" />
      <path fill={HOOF} d="M-18 54H18V62C18 82-18 82-18 62Z" />
      {!pass && <path {...line(2.8)} d="M-18 54H18" />}
    </g>
  )
  const head = (pass: boolean) => (
    <g ref={r('head', pass)}>
      {/* Wide horns that sweep out and up. */}
      <path fill={HORN} d="M132 108C86 110 48 82 42 30C70 62 106 74 144 76Z" />
      <path fill={HORN} d="M268 108C314 110 352 82 358 30C330 62 294 74 256 76Z" />
      {/* Soft ears that hang to the side. */}
      <path fill={HIDE} d="M116 132C82 118 54 132 46 160C74 176 104 170 122 154Z" />
      <path fill={HIDE} d="M284 132C318 118 346 132 354 160C326 176 296 170 278 154Z" />
      <path fill={HIDE} d="M200 78C268 78 312 116 314 172C316 232 270 262 200 262C130 262 84 232 86 172C88 116 132 78 200 78Z" />
      {!pass && (
        <>
          <path fill={HORN_SHADE} d="M42 30C52 62 78 84 110 94C82 80 58 58 42 30ZM358 30C348 62 322 84 290 94C318 80 342 58 358 30Z" />
          <path fill={EAR_IN} d="M110 140C88 132 68 140 60 156C80 164 98 160 112 150Z" />
          <path fill={EAR_IN} d="M290 140C312 132 332 140 340 156C320 164 302 160 288 150Z" />
          <path fill={HIDE_SHADE} opacity="0.6" d="M98 222C118 250 154 260 200 260C246 260 282 250 302 222C284 244 248 254 200 254C152 254 116 244 98 222Z" />
          <ellipse fill={BLUSH} cx="124" cy="190" rx="18" ry="12" />
          <ellipse fill={BLUSH} cx="276" cy="190" rx="18" ry="12" />
          <Eyes part={part} lashes />
          {/* Her broad muzzle. */}
          <ellipse fill={MUZZLE} cx="200" cy="214" rx="62" ry="40" />
          <ellipse fill={EYE} cx="178" cy="202" rx="7" ry="5" />
          <ellipse fill={EYE} cx="222" cy="202" rx="7" ry="5" />
          <path ref={part('mouth')} {...line(3)} fill={MOUTH} d="" />
          <path ref={part('smile')} {...line(3.4)} d="M182 224Q200 238 218 224" />
        </>
      )}
      {/* The headscarf: yellow with pink flowers, knotted on top. */}
      <path fill={SCARF} d="M110 142C104 96 148 70 200 70C252 70 296 96 290 142C262 116 138 116 110 142Z" />
      <path fill={SCARF} d="M196 76C178 52 150 46 138 60C146 78 174 84 196 76ZM204 76C222 52 250 46 262 60C254 78 226 84 204 76Z" />
      <circle fill={SCARF} cx="200" cy="74" r="13" />
      {!pass && (
        <>
          <path fill={SCARF_SHADE} d="M250 86C278 98 294 118 290 142C278 130 258 122 236 118C246 108 250 98 250 86Z" />
          <path fill={SCARF_SHADE} d="M204 76C222 52 250 46 262 60C246 60 228 66 204 76Z" />
          <circle {...line(3)} cx="200" cy="74" r="13" />
          {[[150, 100], [198, 104], [246, 100], [174, 88], [224, 88]].map(([x, y], i) => (
            <g key={x}>
              {[0, 72, 144, 216, 288].map((d) => (
                <circle key={d} cx={x} cy={y - 5.5} r="3.6" fill={i % 2 ? '#fff' : FLOWER} transform={`rotate(${d} ${x} ${y})`} />
              ))}
              <circle cx={x} cy={y} r="2.6" fill={i % 2 ? FLOWER : '#fff'} />
            </g>
          ))}
        </>
      )}
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Signora Bufala' : undefined} style={{ height, overflow: 'visible', display: 'block', ...style }}>
      <ellipse ref={part('shadow')} rx="112" ry="11" fill={INK} opacity="0.16" />
      <g ref={part('root')}>
        <g {...inkPass()}>{body(true)}</g>
        {body(false)}
        <g {...inkPass()}>{arm('R', true)}</g>
        {arm('R', false)}
        <g {...inkPass()}>{head(true)}</g>
        {head(false)}
        {basket}
        <g {...inkPass()}>{arm('L', true)}</g>
        {arm('L', false)}
      </g>
    </svg>
  )
})

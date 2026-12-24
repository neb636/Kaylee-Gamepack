// Signora Bufala: a water buffalo from the plains near Naples, where mozzarella di bufala comes from. Round and
// slate-lavender in the flat look (no outlines: a base, a shade on the right and underneath, a little light), with wide
// cream horns, a yellow flowered headscarf and a basket of fresh mozzarella on her arm. She shares the guests' rig
// (guest.tsx); the arm with the basket stays put when she cheers.
import { forwardRef, useId, type CSSProperties } from 'react'
import type { PuppetHandle } from '../../../../sdk'
import { Eyes, GUEST_ACTIONS, useGuest, type GuestRig } from './guest'
import { BLUSH, EYE, line } from './ink'

export const BUFALA_ACTIONS = GUEST_ACTIONS

const HIDE = '#9A94B4'
const HIDE_SHADE = '#807A9C'
const HIDE_DEEP = '#6E688B'
const HIDE_LIGHT = '#B9B4CE'
const MUZZLE = '#DAD6E8'
const MUZZLE_SHADE = '#BDB6D3'
const HORN = '#FBE3C4'
const HORN_SHADE = '#E2BD95'
const HORN_DEEP = '#C99F7C'
const EAR_IN = '#F4A99A'
const EAR_IN_SHADE = '#DB8C88'
const HOOF = '#5E5878'
const HOOF_SHADE = '#4A4564'
const SCARF = '#FFE27A'
const SCARF_SHADE = '#F2C94C'
const SCARF_DEEP = '#DFAE36'
const SCARF_LIGHT = '#FFEFAE'
const FLOWER = '#FF8FB8'
const WICKER = '#E5B78F'
const WICKER_SHADE = '#C99266'
const WICKER_DEEP = '#AB7650'
const WICKER_LIGHT = '#F3CFAB'
const MOZZ = '#FFFAF0'
const MOZZ_SHADE = '#E6DCE8'
const MOUTH = '#A83C54'

// Shapes that also clip their own shade.
const BODY = 'M200 244C260 244 300 260 312 298C320 324 323 350 320 374C314 430 268 448 200 448C132 448 86 430 80 374C77 350 80 324 88 298C100 260 140 244 200 244Z'
const HEAD = 'M200 78C268 78 312 116 314 172C316 232 270 262 200 262C130 262 84 232 86 172C88 116 132 78 200 78Z'
const SCARF_CAP = 'M103 142C98 92 146 67 200 67C254 67 302 92 297 142Q296 149 289 145C260 122 140 122 111 145Q104 149 103 142Z'
const BASKET = 'M107 370H209L198 421Q195 433 158 433Q121 433 118 421Z'
const ARM = 'M-22 0C-22-29 22-29 22 0C22 22 19 36 19 60H-19C-19 36-22 22-22 0Z'

// The scarf's flowers: x, y, and whether it is a white one.
const FLOWERS: [number, number, boolean][] = [[130, 116, false], [152, 101, true], [180, 112, false], [220, 112, true], [249, 102, false], [270, 116, true]]

const RIG: GuestRig = { voice: 'bufala', neck: [200, 250], eyeL: [160, 156], eyeR: [240, 156], mouth: [200, 222], mouthW: 13, shoulderL: [112, 300], shoulderR: [288, 300], rest: -34, holds: 'L' }

/** The basket's weave: rows of plump canes, every other row shifted, over the dark between them. */
const weave = (gap: string, cane: string) => (
  <>
    <path fill={gap} d={BASKET} />
    {[385, 397, 409, 421].map((y, row) =>
      [0, 1, 2, 3, 4, 5, 6].map((i) => <path key={`${y}-${i}`} {...line(9.5, cane)} d={`M${98 + i * 20 + (row % 2) * 10} ${y}q4 1.5 8 0`} />),
    )}
  </>
)

export const Bufala = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; onTap?: () => void }>(function Bufala({ height, style, onTap }, ref) {
  const id = useId().replace(/:/g, '')
  const clip = (name: string) => `url(#${id}-${name})`
  const { svg, part } = useGuest(ref, RIG)

  const body = (
    <>
      {/* Her tail and its tuft, tucked in behind her. */}
      <path fill={HIDE_SHADE} d="M296 372C334 360 356 384 349 420L335 418C338 396 326 388 300 398Z" />
      <path fill={HOOF} d="M334 408C322 422 322 442 338 450C356 444 362 424 351 409C346 404 339 404 334 408Z" />
      <path {...line(3, HOOF_SHADE)} d="M341 420C338 427 338 433 340 438" />
      {/* Short sturdy legs, on two-toed hooves. */}
      {[158, 242].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path fill={HOOF} d="M-25 436C-34 452-32 468-14 468H14C32 468 34 452 25 436Z" />
          <path fill={HOOF_SHADE} d="M12 436H25C34 452 32 468 14 468H4C18 464 20 450 12 436Z" />
          <path {...line(3, HOOF_SHADE)} d="M0 456V466" />
        </g>
      ))}
      <path fill={HIDE} d={BODY} />
      <g clipPath={clip('body')}>
        <path fill={HIDE_SHADE} d="M302 290C312 350 296 420 200 428C140 430 104 416 84 392V460H330V290Z" />
        <ellipse fill={HIDE_LIGHT} cx="196" cy="346" rx="76" ry="72" />
        {/* the soft shade under her chin */}
        <ellipse fill={HIDE_DEEP} cx="200" cy="250" rx="66" ry="27" />
      </g>
    </>
  )
  // The basket of mozzarella she carries on her left arm.
  const basket = (
    <g transform="translate(42 6)">
      <path {...line(10, WICKER_SHADE)} d="M117 372C120 318 196 318 199 372" />
      <path {...line(3.5, WICKER)} d="M116 366C121 317 193 315 198 360" />
      {[[134, 362, 20], [182, 362, 20], [158, 352, 22]].map(([x, y, rr]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${rr / 20})`}>
          <circle r="20" fill={MOZZ_SHADE} />
          <path fill={MOZZ} d="M-20 0A20 20 0 0 1 11-16.7C17-4 8 13-11 16.7A20 20 0 0 1-20 0Z" />
          <ellipse cx="-7" cy="-9" rx="5.5" ry="3.4" fill="#fff" transform="rotate(-32 -7 -9)" />
        </g>
      ))}
      <g clipPath={clip('basket')}>
        {weave(WICKER_SHADE, WICKER)}
        <g clipPath={clip('basketShade')}>
          {weave(WICKER_DEEP, WICKER_SHADE)}
        </g>
        <path fill={WICKER_DEEP} d="M100 366H216V379Q158 386 100 379Z" />
      </g>
      <rect x="101" y="361" width="114" height="15" rx="7.5" fill={WICKER} />
      <path fill={WICKER_SHADE} d="M186 361H207.5A7.5 7.5 0 0 1 207.5 376H178Q186 370 186 361Z" />
      <path {...line(3, WICKER_LIGHT)} d="M110 366H172" />
    </g>
  )
  // An arm hangs from a round shoulder that melts into her side; its shade is the edge that faces down at rest.
  const arm = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'armL' : 'armR')}>
      <path fill={HOOF} d="M-19 54C-24 66-22 81-8 81H8C22 81 24 66 19 54Z" />
      <path fill={HOOF_SHADE} d="M-19 54C-24 66-22 81-8 81H-2C-11 77-12 66-8 54Z" />
      <path {...line(2.6, HOOF_SHADE)} d="M3 70V79" />
      <path fill={HIDE} d={ARM} />
      <path fill={HIDE_SHADE} d="M-21.6 6C-20 26-19 40-19 60H-8C-8 40-13 22-21.6 6Z" />
    </g>
  )
  const horn = 'M150 112C92 116 44 84 39 32C38 25 45 23 49 29C72 62 108 74 152 76Z'
  const ear = 'M120 130C86 112 54 128 43 156Q41 162 47 165C76 178 106 172 126 156Z'
  const earIn = 'M112 140C90 128 70 136 59 154C78 163 98 160 114 151Z'
  const head = (
    <g ref={part('head')}>
      {/* Wide horns that sweep out and up, and soft ears that hang to the side. */}
      {[false, true].map((right) => (
        <g key={right ? 'R' : 'L'} transform={right ? 'translate(400 0) scale(-1 1)' : undefined}>
          <path fill={HORN} d={horn} />
          <path fill={HORN_SHADE} d="M39 32C44 84 92 116 150 112V96C100 98 60 74 39 32Z" />
          <path {...line(3.5, HORN_DEEP)} d="M92 88Q88 95 88 101M108 93Q104 100 105 107" />
          <path fill={right ? HIDE_SHADE : HIDE} d={ear} />
          <path fill={right ? EAR_IN_SHADE : EAR_IN} d={earIn} />
        </g>
      ))}
      <path fill={HIDE} d={HEAD} />
      <g clipPath={clip('head')}>
        <path fill={HIDE_SHADE} d="M290 110C308 170 296 244 200 248C142 250 108 234 90 206V270H330V110Z" />
        {/* the scarf's shade on her brow */}
        <path fill={HIDE_SHADE} d="M76 172C130 124 270 124 324 172V120H76Z" />
      </g>
      <ellipse fill={BLUSH} cx="121" cy="190" rx="18" ry="12" />
      <ellipse fill={BLUSH} cx="279" cy="190" rx="18" ry="12" />
      <Eyes part={part} size={1.12} lashes />
      {/* Her broad muzzle. */}
      <ellipse fill={MUZZLE_SHADE} cx="200" cy="214" rx="62" ry="40" />
      <path fill={MUZZLE} d="M138 214C138 192 166 174 200 174C232 174 256 190 256 210C256 232 230 247 196 247C162 247 138 234 138 214Z" />
      <ellipse fill={EYE} cx="178" cy="202" rx="7" ry="5" />
      <ellipse fill={EYE} cx="222" cy="202" rx="7" ry="5" />
      <path ref={part('mouth')} fill={MOUTH} d="" />
      <path ref={part('smile')} {...line(3.6, EYE)} d="M182 224Q200 238 218 224" />
      {/* The headscarf: yellow with pink flowers, knotted on top. */}
      <path fill={SCARF} d={SCARF_CAP} />
      <g clipPath={clip('scarf')}>
        <path fill={SCARF_LIGHT} d="M100 140C98 92 140 68 186 66V74C146 78 116 100 114 142Z" />
        <path fill={SCARF_SHADE} d="M246 64C276 84 286 110 280 146H310V64Z" />
        <path fill={SCARF_SHADE} d="M146 72C166 92 234 92 254 72L230 60H170Z" />
      </g>
      {FLOWERS.map(([x, y, white]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((d) => (
            <circle key={d} cy="-5.5" r="4" fill={white ? '#fff' : FLOWER} transform={`rotate(${d})`} />
          ))}
          <circle r="2.8" fill={white ? FLOWER : '#fff'} />
        </g>
      ))}
      {[false, true].map((right) => (
        <g key={right ? 'R' : 'L'} transform={right ? 'translate(400 0) scale(-1 1)' : undefined}>
          <path fill={right ? SCARF_SHADE : SCARF} d="M200 80C176 96 146 92 135 68C130 56 134 44 146 42C168 38 190 52 200 68Z" />
          <path fill={right ? SCARF : SCARF_LIGHT} d="M196 66C184 52 164 44 147 47C140 49 138 56 141 64C158 58 178 60 196 66Z" />
          <path {...line(3, right ? SCARF_DEEP : SCARF_SHADE)} d="M186 74Q174 73 164 77" />
        </g>
      ))}
      <circle fill={SCARF_DEEP} cx="200" cy="73" r="13" />
      <circle fill={SCARF} cx="198.5" cy="71" r="11" />
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Signora Bufala' : undefined} style={{ height, overflow: 'visible', display: 'block', ...style }}>
      <defs>
        {(
          [
            ['body', BODY],
            ['head', HEAD],
            ['scarf', SCARF_CAP],
            ['basket', BASKET],
            ['basketShade', 'M184 360C186 396 180 416 166 440H220V360Z'],
          ] as const
        ).map(([name, d]) => (
          <clipPath key={name} id={`${id}-${name}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <ellipse ref={part('shadow')} rx="112" ry="11" fill={HOOF} opacity="0.2" />
      <g ref={part('root')}>
        {body}
        {arm('R')}
        {head}
        {basket}
        {arm('L')}
      </g>
    </svg>
  )
})

// Marina: a Mediterranean monk seal pup from the sea around Sicily, one of the three hot friends at the granita
// stand. Round and taupe in the flat look (no outlines: form from a light, a base and a shade),
// with a cream tummy, a pale whiskery muzzle and flippers that clap when she cheers. She shares the guests' rig (guest.tsx).
import { forwardRef, useId, type CSSProperties } from 'react'
import type { PuppetHandle } from '../../../../sdk'
import { Eyes, useGuest, type GuestRig } from './guest'
import { BLUSH, EYE, line } from './ink'

const FUR = '#AD9A95'
const FUR_SHADE = '#917C7B'
const FUR_NECK = '#826D6E'
const FUR_DEEP = '#796567'
const FUR_LIGHT = '#C5B4AE'
const CREAM = '#FBEBD8'
const CREAM_SHADE = '#EFD3BC'
const MUZZLE = '#FBF0E8'
const MUZZLE_SHADE = '#E6D0C8'
const BLUSH_SHADE = '#EDAFAF'
const MOUTH = '#C84F55'

const BODY = 'M200 246C276 246 318 300 320 366C322 430 276 466 200 466C124 466 78 430 80 366C82 300 124 246 200 246Z'
const TAIL = 'M140 412C104 414 70 424 50 442C40 451 46 462 58 460C62 470 76 472 84 466C94 474 122 472 150 462Z'
const ARM = 'M-19 4C-19-23 22-23 23 4C24 30 20 58 9 80C3 93-14 93-17 80C-24 56-22 28-19 4Z'
const HEAD = 'M200 56C266 56 312 100 312 164C312 228 266 266 200 266C134 266 88 228 88 164C88 100 134 56 200 56Z'

const RIG: GuestRig = { voice: 'marina', neck: [200, 252], eyeL: [156, 150], eyeR: [244, 150], mouth: [200, 212], mouthW: 11, shoulderL: [116, 306], shoulderR: [284, 306], rest: -18 }

export const Marina = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; onTap?: () => void }>(function Marina({ height, style, onTap }, ref) {
  const id = useId().replace(/:/g, '')
  const { svg, part } = useGuest(ref, RIG)

  // Her tail flippers, splayed out on the sand: three soft toes each, darker where her tummy sits on them.
  const tail = (['L', 'R'] as const).map((s) => (
    <g key={s} transform={s === 'R' ? 'translate(400 0) scale(-1 1)' : undefined}>
      <path fill={s === 'L' ? FUR : FUR_SHADE} d={TAIL} />
      <g clipPath={`url(#${id}-tail)`}>
        <path fill={s === 'L' ? FUR_SHADE : FUR_DEEP} d="M30 470C48 462 80 462 98 452C108 446 106 430 116 414H170V480H30Z" />
      </g>
      <path {...line(3, s === 'L' ? FUR_SHADE : FUR_DEEP)} d="M64 451Q70 443 80 440M84 460Q88 451 98 446" />
    </g>
  ))
  const body = (
    <>
      <path fill={FUR} d={BODY} />
      <g clipPath={`url(#${id}-body)`}>
        <path fill={FUR_LIGHT} d="M98 296H60V430H98C82 390 84 338 98 296Z" />
        <path fill={FUR_SHADE} d="M322 286C290 304 262 332 262 366C262 420 236 456 176 456C140 456 112 446 92 424L90 476H340V286Z" />
        {/* The shade under her chin. */}
        <path fill={FUR_NECK} d="M110 236H292C290 262 254 284 204 284C158 284 124 272 110 256Z" />
      </g>
      <ellipse fill={CREAM} cx="198" cy="374" rx="70" ry="72" />
      <path fill={CREAM_SHADE} d="M238 315C286 344 278 446 198 446C178 446 160 438 148 425C214 440 258 392 238 315Z" />
    </>
  )
  // A plump flipper whose round shoulder melts into her side. The left one shows by its own light and shade; the right
  // one stays in the base tone, because it lies on her body's shade.
  const arm = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'armL' : 'armR')}>
      <path fill={FUR} d={ARM} />
      {s === 'L' && (
        <g clipPath={`url(#${id}-arm)`}>
          <path fill={FUR_LIGHT} d="M-22-4C-8 14-15 50-9 92H-34Z" />
          <path fill={FUR_SHADE} d="M30-2C18 12 14 52-6 94H30Z" />
        </g>
      )}
      <path {...line(2.8, FUR_DEEP)} d="M-7 79l1-11M2 78l2-11" />
    </g>
  )
  const head = (
    <g ref={part('head')}>
      <path fill={FUR} d={HEAD} />
      <g clipPath={`url(#${id}-head)`}>
        <path fill={FUR_LIGHT} d="M98 216L60 210V40H214C146 68 106 128 98 216Z" />
        <path fill={FUR_SHADE} d="M258 60C302 104 306 170 280 208C254 242 190 254 112 226L60 290H330V60Z" />
      </g>
      <ellipse fill={BLUSH} cx="122" cy="192" rx="19" ry="12" />
      <ellipse fill={BLUSH_SHADE} cx="278" cy="192" rx="19" ry="12" />
      {/* Little pale brows, like a monk seal's spots. */}
      <ellipse fill={FUR_LIGHT} cx="158" cy="117" rx="10" ry="5.5" transform="rotate(-8 158 117)" />
      <ellipse fill={FUR_LIGHT} cx="242" cy="117" rx="10" ry="5.5" transform="rotate(8 242 117)" />
      <Eyes part={part} size={1.3} lashes />
      {/* Her whiskery muzzle: two soft puffs and a heart of a nose. */}
      <path {...line(2.4, FUR_DEEP)} d="M152 200l-34-7M152 211l-33 4M248 200l34-7M248 211l33 4" />
      <path fill={MUZZLE_SHADE} d="M200 187C222 176 254 186 254 208C254 230 224 238 200 230C176 238 146 230 146 208C146 186 178 176 200 187Z" />
      <path fill={MUZZLE} d="M200 185C218 175 247 184 247 204C247 224 220 231 200 222C180 231 146 226 146 205C146 184 180 175 200 185Z" />
      <path fill={EYE} d="M185 185C189 177 211 177 215 185C216 193 205 200 200 202C195 200 184 193 185 185Z" />
      <ellipse fill="#fff" opacity="0.55" cx="194" cy="184" rx="4.5" ry="2.2" />
      {[[163, 202], [171, 212], [237, 202], [229, 212]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill={FUR} />
      ))}
      <path ref={part('mouth')} fill={MOUTH} d="" />
      <path ref={part('smile')} {...line(3.4, EYE)} d="M184 213Q192 223 200 213Q208 223 216 213" />
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Marina' : undefined} style={{ height, overflow: 'visible', display: 'block', ...style }}>
      {([['body', BODY], ['tail', TAIL], ['arm', ARM], ['head', HEAD]] as const).map(([name, d]) => (
        <clipPath key={name} id={`${id}-${name}`}>
          <path d={d} />
        </clipPath>
      ))}
      <ellipse ref={part('shadow')} rx="120" ry="11" fill="#6E3B24" opacity="0.16" />
      <g ref={part('root')}>
        {tail}
        {body}
        {head}
        {arm('L')}
        {arm('R')}
      </g>
    </svg>
  )
})

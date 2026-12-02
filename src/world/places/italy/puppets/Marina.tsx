// Marina: a Mediterranean monk seal pup from the sea around Sicily, one of the three hot friends at the granita
// stand. Round and taupe in Italy's line, with a cream tummy, a pale whiskery muzzle and flippers that clap when she
// cheers. She shares the guests' rig (guest.tsx).
import { forwardRef, type CSSProperties } from 'react'
import type { PuppetHandle } from '../../../../sdk'
import { Eyes, useGuest, type GuestRig } from './guest'
import { BLUSH, EYE, inkPass, line } from './ink'

const FUR = '#A3948F'
const FUR_SHADE = '#877873'
const FUR_LIGHT = '#BDB0AA'
const CREAM = '#FBEBD8'
const CREAM_SHADE = '#EFD6BC'
const MUZZLE = '#F3E6DC'
const MOUTH = '#C84F55'

const RIG: GuestRig = { voice: 'marina', neck: [200, 252], eyeL: [156, 150], eyeR: [244, 150], mouth: [200, 212], mouthW: 11, shoulderL: [116, 306], shoulderR: [284, 306], rest: -18 }

export const Marina = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; onTap?: () => void }>(function Marina({ height, style, onTap }, ref) {
  const { svg, part, r } = useGuest(ref, RIG)

  const body = (pass: boolean) => (
    <>
      {/* Her tail flippers, splayed out on the sand. */}
      <path fill={FUR} d="M124 430C92 424 62 434 48 456C74 470 112 470 140 458Z" />
      <path fill={FUR} d="M276 430C308 424 338 434 352 456C326 470 288 470 260 458Z" />
      <path fill={FUR} d="M200 246C276 246 318 300 320 366C322 430 276 466 200 466C124 466 78 430 80 366C82 300 124 246 200 246Z" />
      {!pass && (
        <>
          <path fill={FUR_SHADE} d="M288 284C312 308 322 336 320 366C322 420 290 454 236 464C284 438 304 376 288 284Z" />
          <path fill={FUR_SHADE} d="M48 456C74 470 112 470 140 458L136 450C110 458 76 460 48 456ZM352 456C326 470 288 470 260 458L264 450C290 458 324 460 352 456Z" />
          <ellipse fill={CREAM} cx="200" cy="376" rx="70" ry="74" />
          <path fill={CREAM_SHADE} d="M244 318C262 340 272 362 270 384C266 420 240 446 204 450C240 432 258 386 244 318Z" />
          <path {...line(3)} d="M70 448l-10 12M88 456l-6 12M330 448l10 12M312 456l6 12" />
        </>
      )}
    </>
  )
  const arm = (s: 'L' | 'R', pass: boolean) => (
    <g ref={r(s === 'L' ? 'armL' : 'armR', pass)}>
      <path fill={FUR} d="M-22-8C-22-24 22-24 22-8C24 24 18 58 4 82C-2 90-12 88-14 80C-22 52-24 22-22-8Z" />
      {!pass && <path {...line(2.8)} d="M-6 80l2-12M4 76l0-12" />}
    </g>
  )
  const head = (pass: boolean) => (
    <g ref={r('head', pass)}>
      <path fill={FUR} d="M200 56C266 56 312 100 312 164C312 228 266 266 200 266C134 266 88 228 88 164C88 100 134 56 200 56Z" />
      {!pass && (
        <>
          <path fill={FUR_SHADE} d="M270 84C298 104 312 132 312 164C312 222 274 260 218 266C270 244 300 170 270 84Z" />
          <path fill={FUR_LIGHT} d="M112 128C122 98 146 78 176 70C150 86 134 108 128 136C122 136 116 134 112 128Z" />
          <ellipse fill={BLUSH} cx="124" cy="190" rx="18" ry="12" />
          <ellipse fill={BLUSH} cx="276" cy="190" rx="18" ry="12" />
          {/* Little pale brows, like a monk seal's spots. */}
          <ellipse fill={FUR_LIGHT} cx="156" cy="120" rx="9" ry="5" />
          <ellipse fill={FUR_LIGHT} cx="244" cy="120" rx="9" ry="5" />
          <Eyes part={part} />
          {/* Her whiskery muzzle: two soft puffs and a heart of a nose. */}
          <ellipse fill={MUZZLE} cx="178" cy="204" rx="30" ry="24" />
          <ellipse fill={MUZZLE} cx="222" cy="204" rx="30" ry="24" />
          <path fill={EYE} d="M186 184C190 178 210 178 214 184C214 192 204 198 200 200C196 198 186 192 186 184Z" />
          <path {...line(2.6)} d="M150 198l-30-6M150 208l-30 4M250 198l30-6M250 208l30 4" />
          {[[164, 202], [172, 212], [236, 202], [228, 212]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill={FUR_SHADE} />
          ))}
          <path ref={part('mouth')} {...line(3)} fill={MOUTH} d="" />
          <path ref={part('smile')} {...line(3.4)} d="M184 214Q192 224 200 214Q208 224 216 214" />
        </>
      )}
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Marina' : undefined} style={{ height, overflow: 'visible', display: 'block', ...style }}>
      <ellipse ref={part('shadow')} rx="120" ry="11" fill="#6E3B24" opacity="0.16" />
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

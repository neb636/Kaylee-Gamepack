// The Colosseum's tortoise, who rides up from under trapdoor III and takes the slowest bow in Rome. A little
// Hermann's tortoise in the flat look (no outlines: form from a light, a base and a shade): a domed olive shell with
// butter-yellow plates, soft green skin, a cream tummy and a pink bow. She shares the guests' rig (guest.tsx), so she
// breathes, blinks, watches a finger and talks.
import { forwardRef, useId, type CSSProperties } from 'react'
import type { PuppetHandle } from '../../../../sdk'
import { Eyes, GUEST_ACTIONS, useGuest, type GuestRig } from './guest'
import { BLUSH, EYE, line } from './ink'

export const TORTOISE_ACTIONS = GUEST_ACTIONS

const SKIN = '#B4E3A8'
const SKIN_SHADE = '#7DBC87'
const SKIN_DEEP = '#5F9F72'
const SKIN_LIGHT = '#CFF0C1'
const SHELL = '#9DAA4E'
const SHELL_SHADE = '#7F8D40'
const SHELL_LIGHT = '#B7C267'
const PLATE = '#F4DC7A'
const PLATE_SHADE = '#D9BA55'
const PLATE_LIGHT = '#FBEBA4'
const TUMMY = '#FFF0C2'
const TUMMY_SHADE = '#F0D596'
const TUMMY_DEEP = '#DDBB78'
const BOW = '#FF8FB8'
const BOW_SHADE = '#E7699C'
const BOW_LIGHT = '#FFB6D0'
const BLUSH_SHADE = '#EFAFAC'
const MOUTH = '#C84F55'

const SHAPES = {
  shell: 'M200 232C292 232 348 298 344 368C340 424 284 452 200 452C116 452 60 424 56 368C52 298 108 232 200 232Z',
  // Her shell's shaded side: the plates that fall in it are drawn again in their own darker yellow.
  shellSide: 'M278 220C324 262 336 326 314 372C290 424 190 448 70 400L60 480H360V220Z',
  tummy: 'M200 276C256 276 284 316 282 364C280 412 248 438 200 438C152 438 120 412 118 364C116 316 144 276 200 276Z',
  foot: 'M102 444C100 414 180 412 180 444C180 460 172 469 158 469H122C108 469 102 460 102 444Z',
  arm: 'M-22-2C-22-28 22-28 22-2C22 18 18 28 23 48C32 84-32 84-23 48C-18 28-22 18-22-2Z',
  neck: 'M170 230H230L234 280C234 303 166 303 166 280Z',
  head: 'M200 112C254 112 290 146 290 188C290 230 254 256 200 256C146 256 110 230 110 188C110 146 146 112 200 112Z',
  loop: 'M0 2C-12-26-40-40-49-26C-57-10-48 14-34 15C-20 15-8 10 0 2Z',
}
/** The plates of her shell, down each side: x, y, half width, half height, tilt. */
const PLATES = [[134, 263, 25, 15, -32], [89, 316, 25, 17, -66], [78, 382, 24, 17, -98]].flatMap(([x, y, rx, ry, a]) => [[x, y, rx, ry, a], [400 - x, y, rx, ry, -a]])

const RIG: GuestRig = { voice: 'tortoise', neck: [200, 262], eyeL: [168, 184], eyeR: [232, 184], mouth: [200, 216], mouthW: 11, shoulderL: [104, 318], shoulderR: [296, 318], rest: 16, gaze: 2.5 }

export const Tortoise = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; onTap?: () => void }>(function Tortoise({ height = '100%', style, onTap }, ref) {
  const id = useId().replace(/:/g, '')
  const { svg, part } = useGuest(ref, RIG)
  const clip = (name: keyof typeof SHAPES) => `url(#${id}-${name})`

  // Two round feet with little cream nails, darker where the shell sits over them.
  const feet = (['L', 'R'] as const).map((s) => (
    <g key={s} transform={s === 'R' ? 'translate(118 0)' : undefined}>
      <path fill={SKIN} d={SHAPES.foot} />
      <g clipPath={clip('foot')}>
        <path fill={SKIN_SHADE} d="M184 420L160 440C168 452 166 462 154 474H190Z" />
        <path fill={SKIN_DEEP} d="M90 400H190V452Q140 460 90 440Z" />
      </g>
      <path {...line(5, TUMMY)} d="M121 464v-2M136 465v-2M151 464v-2" />
    </g>
  ))
  const plates = (fill: string) => PLATES.map(([x, y, rx, ry, a]) => <ellipse key={`${x}-${y}`} fill={fill} rx={rx} ry={ry} transform={`translate(${x} ${y}) rotate(${a})`} />)
  const body = (
    <>
      {/* The shell, seen from the front: a wide dome behind her. */}
      <path fill={SHELL} d={SHAPES.shell} />
      <g clipPath={clip('shell')}>
        <path fill={SHELL_LIGHT} d="M204 226C130 238 74 296 60 392L40 400V220Z" />
        {plates(PLATE)}
        <g clipPath={clip('shellSide')}>
          <path fill={SHELL_SHADE} d="M50 210H360V480H50Z" />
          {plates(PLATE_SHADE)}
        </g>
        {PLATES.filter(([x]) => x < 200).map(([x, y, rx, ry, a]) => (
          <ellipse key={y} fill={PLATE_LIGHT} rx={rx * 0.5} ry={ry * 0.34} transform={`translate(${x} ${y}) rotate(${a}) translate(0 ${-ry * 0.42})`} />
        ))}
      </g>
      <path fill={TUMMY} d={SHAPES.tummy} />
      <g clipPath={clip('tummy')}>
        <path fill={TUMMY_SHADE} d="M256 276C276 344 262 424 146 418L150 450H300V276Z" />
        {/* The shade under her chin. */}
        <path fill={TUMMY_SHADE} d="M140 260H262C262 296 236 316 204 316C172 316 148 300 140 260Z" />
        <path {...line(3, TUMMY_DEEP)} d="M200 300V440M112 338Q200 358 288 338M112 391Q200 411 288 391" />
      </g>
    </>
  )
  // A plump front leg. Its shade is always on the right as she sits, and it ends in a round paw with three nails.
  const arm = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'armL' : 'armR')}>
      <path fill={SKIN} d={SHAPES.arm} />
      <g clipPath={clip('arm')}>
        <path fill={SKIN_SHADE} d={s === 'L' ? 'M12-30C10 0 6 24 10 48C12 66 2 74-14 74V90H34V-30Z' : 'M-14-30C-10 0-7 24-10 48C-12 64-4 72 12 74V90H-34V-30Z'} />
      </g>
      <path {...line(4.6, TUMMY)} d="M-11 68v-2M0 71v-2M11 68v-2" />
    </g>
  )
  const head = (
    <g ref={part('head')}>
      <path fill={SKIN_SHADE} d={SHAPES.neck} />
      <path clipPath={clip('neck')} fill={SKIN_DEEP} d="M150 220H250V262Q204 282 150 260Z" />
      <path fill={SKIN} d={SHAPES.head} />
      <g clipPath={clip('head')}>
        <path fill={SKIN_LIGHT} d="M108 208L90 200V100H208C154 120 118 154 108 208Z" />
        <path fill={SKIN_SHADE} d="M250 108C282 150 280 194 252 220C226 246 172 252 116 212L110 270H300V108Z" />
      </g>
      <ellipse fill={BLUSH} cx="140" cy="210" rx="17" ry="11" />
      <ellipse fill={BLUSH_SHADE} cx="260" cy="210" rx="17" ry="11" />
      <Eyes part={part} size={1.2} lashes />
      <path {...line(2.8, SKIN_DEEP)} d="M192 201L194 204M208 201L206 204" />
      <path ref={part('mouth')} fill={MOUTH} d="" />
      <path ref={part('smile')} {...line(3.4, EYE)} d="M186 217Q200 230 214 217" />
      {/* Her pink bow: two puffy loops and a knot. */}
      <g transform="translate(258 115) rotate(11)">
        <path fill={BOW_SHADE} d="M-2 2C-8 12-14 18-22 22L-10 24L-6 32C0 22 4 12 4 4ZM2 2C6 12 12 20 20 24L8 25L4 33C-1 24-3 12-2 4Z" />
        <path fill={BOW} d={SHAPES.loop} />
        <path clipPath={clip('loop')} fill={BOW_LIGHT} d="M-24-24L-30-44H-64V6H-46C-46-8-40-20-24-24Z" />
        <path fill={BOW} d="M0 2C12-26 40-40 49-26C57-10 48 14 34 15C20 15 8 10 0 2Z" />
        <path fill={BOW_SHADE} d="M49-26C57-10 48 14 34 15C20 15 8 10 0 2C18 6 46 4 49-26Z" />
        <path {...line(3, BOW_SHADE)} d="M-12-3L-26-10M12-3L25-11" />
        <ellipse fill={BOW_SHADE} rx="11" ry="12" />
        <ellipse fill={BOW} cx="-2" cy="-2" rx="8" ry="9" />
      </g>
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Tortoise' : undefined} style={{ height, overflow: 'visible', display: 'block', ...style }}>
      {Object.entries(SHAPES).map(([name, d]) => (
        <clipPath key={name} id={`${id}-${name}`}>
          <path d={d} />
        </clipPath>
      ))}
      <ellipse ref={part('shadow')} rx="130" ry="11" fill="#6E3B24" opacity="0.16" />
      <g ref={part('root')}>
        {feet}
        {body}
        {head}
        {arm('L')}
        {arm('R')}
      </g>
    </svg>
  )
})

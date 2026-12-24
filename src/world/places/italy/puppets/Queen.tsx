// Queen Margherita of Savoy, who came to Naples in 1889 and had the pizza named after her. A small storybook queen
// in the flat look: no outlines, form from a base, a shade (right and underneath) and a light tone. A tiara on a tall
// bun of dark hair, pearls, a pink gown with puffed sleeves. She shares the guests' rig (guest.tsx): she breathes,
// blinks, watches, talks, and hops and cheers when her pizza comes.
import { forwardRef, useId, type CSSProperties } from 'react'
import type { PuppetHandle } from '../../../../sdk'
import { Eyes, GUEST_ACTIONS, useGuest, type GuestRig } from './guest'
import { BLUSH, EYE, line } from './ink'

export const QUEEN_ACTIONS = GUEST_ACTIONS

const SKIN = '#FFE1CC'
const SKIN_SHADE = '#F6C9AE'
const HAIR = '#7A5040'
const HAIR_SHADE = '#5F3C30'
const HAIR_LIGHT = '#9A6C55'
const GOWN = '#FF8FB8'
const GOWN_SHADE = '#E7699C'
const GOWN_LIGHT = '#FFC4DA'
const SILK = '#FFF8EE'
const SILK_SHADE = '#F3DDD3'
const SILK_DEEP = '#E8CBC6'
const GLOVE = '#FFFFFF'
const GLOVE_SHADE = '#E6D5EC'
const GOLD = '#FFC83D'
const GOLD_SHADE = '#EBA123'
const GOLD_LIGHT = '#FFE58F'
const MOUTH = '#C84F55'

const RIG: GuestRig = { voice: 'queen', neck: [200, 236], eyeL: [166, 166], eyeR: [234, 166], mouth: [200, 196], mouthW: 11, shoulderL: [138, 262], shoulderR: [262, 262], rest: -30 }

const SKIRT = 'M150 298C108 340 66 416 58 448C54 464 76 470 88 463C100 473 120 474 132 466C146 476 166 477 178 468C190 477 210 477 222 468C234 477 254 476 268 466C280 474 300 473 312 463C324 470 346 464 342 448C334 416 292 340 250 298Z'
const BODICE = 'M153 239C152 262 153 286 151 304Q200 316 249 304C247 286 248 262 247 239Q200 260 153 239Z'
/** The overskirt, drawn back at each side. */
const DRAPE_L = 'M150 298C108 340 66 416 58 446Q84 450 104 430C142 394 162 350 176 302Z'
const DRAPE_R = 'M250 298C292 340 334 416 342 446Q316 450 296 430C258 394 238 350 224 302Z'
const FACE = 'M200 90C250 90 285 120 285 162C285 206 246 234 200 234C154 234 115 206 115 162C115 120 150 90 200 90Z'
const HAIR_BACK = 'M104 168C92 92 140 46 200 46C260 46 308 92 296 168C312 176 314 200 298 208C288 220 270 224 256 222H144C130 224 112 220 102 208C86 200 88 176 104 168Z'
const TIARA = 'M150 92C166 78 234 78 250 92L245 62L226 76L214 48L200 72L186 48L174 76L155 62Z'
const GLOVE_SHAPE = 'M-11 18L-10 42C-14 50-16 60-14 68C-10 82 9 81 11 67L12 60C18 59 19 50 15 46C12 43 10 40 10 36L11 18Z'
const PUFF = 'M0-26C18-26 29-13 28 2C27 14 21 21 15 25Q0 31-15 25C-21 21-27 14-28 2C-29-13-18-26 0-26Z'
const BUN = 'M150 62A50 50 0 0 1 250 62A50 50 0 0 1 150 62Z'

/** A pearl with a lavender shade under it. */
const pearl = (x: number, y: number, size: number) => (
  <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
    <circle r="1" fill={GLOVE_SHADE} />
    <circle cx="-0.14" cy="-0.16" r="0.78" fill="#fff" />
  </g>
)

export const Queen = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; onTap?: () => void }>(function Queen({ height, style, onTap }, ref) {
  const { svg, part } = useGuest(ref, RIG)
  const id = useId().replace(/:/g, '')
  const clip = (name: string) => `url(#${id}-${name})`

  // The gown: a bell of silk with a pink overskirt drawn back at each side, and the bodice.
  const gown = (
    <>
      {/* her neck and shoulders, tucked up behind her chin so no gap opens when she jumps */}
      <path fill={SKIN_SHADE} d="M180 200H220C221 216 234 226 248 238V256H152V238C166 226 179 216 180 200Z" />
      <path fill={SILK} d={SKIRT} />
      <g clipPath={clip('skirt')}>
        {/* the overskirt's shade on the silk, then soft folds and the ruffle at the hem */}
        <path fill={SILK_SHADE} d="M150 296H250C262 350 284 396 344 430V480H262C274 440 262 392 226 344Q200 352 172 344C164 376 142 412 108 440L90 450C140 400 160 350 150 296Z" />
        <path fill={SILK_SHADE} d="M186 372C184 402 176 430 164 450Q176 454 184 451C190 426 190 398 186 372ZM216 380C220 406 224 430 232 450Q224 454 214 451C214 428 214 404 216 380Z" />
        <path fill={SILK_SHADE} d="M50 440Q200 468 350 440V490H50Z" />
        <path fill={SILK_DEEP} d="M50 440Q200 468 350 440V445Q200 473 50 445ZM268 468C298 461 326 453 350 442V490H268Z" />
      </g>
      <path fill={GOWN} d={DRAPE_L} />
      <g clipPath={clip('drapeL')}>
        <path fill={GOWN_LIGHT} d="M146 298C100 344 60 420 50 450L78 446C92 408 122 346 158 306Z" />
        <path fill={GOWN_SHADE} d="M178 300C164 350 144 392 104 430L92 438C132 390 152 348 162 302Z" />
      </g>
      <path fill={GOWN} d={DRAPE_R} />
      <g clipPath={clip('drapeR')}>
        <path fill={GOWN_SHADE} d="M246 296C262 350 288 400 322 450H350V430C336 390 296 330 254 294Z" />
      </g>
      <path fill={GOWN} d={BODICE} />
      <g clipPath={clip('bodice')}>
        <path fill={GOWN_SHADE} d="M232 230C238 262 236 290 234 316H260V220Z" />
        <path fill={SILK} d="M176 230C184 262 186 286 184 316H216C214 286 216 262 224 230Z" />
        <path fill={SILK_SHADE} d="M150 236H250V246Q200 272 150 246ZM208 250H222L216 316H207C209 292 210 270 208 250Z" />
        <path fill={GOWN_SHADE} d="M146 230H179L182 259Q160 255 146 246ZM254 230H221L218 259Q240 255 254 246Z" />
      </g>
      {[267, 284].map((y) => (
        <g key={y}>
          <circle cx="200" cy={y} r="4.5" fill={GOLD_SHADE} />
          <circle cx="199.4" cy={y - 0.8} r="3.5" fill={GOLD} />
        </g>
      ))}
      {/* A bow at her waist. */}
      <path fill={GOWN_SHADE} d="M196 306L182 332L193 330L198 338L204 308ZM204 306L218 332L207 330L202 338L198 308Z" />
      <path fill={GOWN} d="M200 305C186 290 168 291 166 303C167 318 186 320 200 305C214 320 233 318 234 303C232 291 214 290 200 305Z" />
      <path fill={GOWN_LIGHT} d="M196 302C186 292 171 293 169 302C174 306 186 306 196 302ZM204 302C214 292 229 293 231 302C226 306 214 306 204 302Z" />
      <circle cx="200" cy="304" r="7.5" fill={GOWN_SHADE} />
      <circle cx="199" cy="303" r="5.6" fill={GOWN} />
    </>
  )
  // An arm: a puffed sleeve at the shoulder, a long white glove.
  const arm = (s: 'L' | 'R') => (
    <g key={`arm${s}`} ref={part(s === 'L' ? 'armL' : 'armR')}>
      <path fill={GLOVE} d={GLOVE_SHAPE} />
      <g clipPath={clip('glove')}>
        <path fill={GLOVE_SHADE} d="M-20 16H14V32Q2 37-5 34C-7 46-10 56-8 64C-6 73 4 75 14 72V86H-20Z" />
      </g>
      <path {...line(2.2, GLOVE_SHADE)} d="M12 60Q7 60 5 55" />
      <path fill={GOWN_LIGHT} d={PUFF} />
      <g clipPath={clip('puff')}>
        <path fill={GOWN} d="M-20-24C-20-4-10 13 28 14V34H-34V-24Z" />
      </g>
      <path {...line(2.4, GOWN_SHADE)} d="M-7 23Q-10 17-10 12M3 24Q3 18 5 14" />
      <path fill={GOWN_SHADE} d="M-15 21Q0 27 15 21Q18 25 15 29Q0 35-15 29Q-18 25-15 21Z" />
    </g>
  )
  const head = (
    <g ref={part('head')}>
      {/* The bun, then the hair behind her, the neck, the face, and the hair around it. */}
      <path fill={HAIR} d={BUN} />
      <g clipPath={clip('bun')}>
        <path fill={HAIR_SHADE} d="M222 6C244 34 236 62 200 68C176 70 158 66 146 56V120H260V6Z" />
        <path fill={HAIR_LIGHT} d="M160 44C166 26 184 16 204 18C190 24 178 34 172 50Q164 52 160 44Z" />
      </g>
      <path fill={HAIR} d={HAIR_BACK} />
      <g clipPath={clip('hair')}>
        <path fill={HAIR_SHADE} d="M104 212Q124 214 134 196H270V150H320V230H90Z" />
      </g>
      <path fill={SKIN_SHADE} d="M184 214H216V244C216 254 184 254 184 244Z" />
      <path fill={SKIN} d={FACE} />
      <g clipPath={clip('face')}>
        <path fill={SKIN_SHADE} d="M290 120C282 196 242 226 188 226C166 226 146 218 134 208L130 240H290Z" />
        {/* the shade of her hair on her forehead */}
        <path fill={SKIN_SHADE} d="M110 172C118 146 130 132 144 123C180 136 214 126 229 107C258 118 278 140 290 174V84H110Z" />
      </g>
      <path fill={HAIR} d="M112 186C98 112 140 70 200 70C260 70 302 112 288 186C288 146 266 114 227 100C212 118 178 128 143 116C124 130 112 152 112 186Z" />
      <g clipPath={clip('hair')}>
        <path fill={HAIR_SHADE} d="M244 40C268 74 286 116 288 186L320 190V40Z" />
      </g>
      <path {...line(3, HAIR_SHADE)} d="M100 200C92 190 100 178 110 182C117 186 114 195 107 194" />
      <path {...line(3, HAIR)} d="M300 200C308 190 300 178 290 182C283 186 286 195 293 194" />
      <path fill={HAIR_LIGHT} d="M116 118C122 96 136 80 150 74C147 88 139 100 128 108Q120 112 116 118Z" />
      <path {...line(2.6, HAIR_SHADE)} d="M150 104C176 112 200 107 214 94" />
      {pearl(107, 212, 8)}
      {pearl(293, 212, 8)}
      <ellipse fill={BLUSH} cx="144" cy="191" rx="16" ry="10.5" />
      <ellipse fill={BLUSH} cx="256" cy="191" rx="16" ry="10.5" />
      <Eyes part={part} lashes size={1.15} />
      <path {...line(3, HAIR)} d="M152 141Q166 133 180 139M220 139Q234 133 248 141" />
      <path ref={part('mouth')} fill={MOUTH} d="" />
      <path ref={part('smile')} {...line(3.2, EYE)} d="M188 196Q200 207 212 196" />
      {[-36, -24, -12, 0, 12, 24, 36].map((x) => pearl(200 + x, 247 - Math.abs(x) * 0.22, 6.8))}
      {/* The tiara, with its soft shade on her hair. */}
      <path fill={HAIR_SHADE} d="M150 90C166 78 234 78 250 90L249 98C232 86 168 86 151 98Z" />
      <path fill={GOLD} d={TIARA} />
      <g clipPath={clip('tiara')}>
        <path fill={GOLD_SHADE} d="M186 48L200 72L196 80L190 72ZM214 48L226 76L222 82L216 70ZM245 62L252 94L240 88Z" />
        <path fill={GOLD_LIGHT} d="M155 62L160 86L152 92L148 62ZM174 76L186 48L184 66L178 80Z" />
        <path fill={GOLD_SHADE} d="M148 94C166 78 234 78 252 94L250 85C232 71 168 71 150 85Z" />
      </g>
      <circle cx="200" cy="74" r="8" fill={GOWN_SHADE} />
      <circle cx="199" cy="73" r="6.4" fill={GOWN} />
      <circle cx="197" cy="70.5" r="2" fill={GOWN_LIGHT} />
      {pearl(214, 48, 6)}
      {pearl(186, 48, 6)}
      {pearl(245, 62, 6)}
      {pearl(155, 62, 6)}
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Queen Margherita' : undefined} style={{ height, overflow: 'visible', display: 'block', ...style }}>
      <defs>
        {(
          [
            ['skirt', SKIRT],
            ['drapeL', DRAPE_L],
            ['drapeR', DRAPE_R],
            ['bodice', BODICE],
            ['glove', GLOVE_SHAPE],
            ['puff', PUFF],
            ['bun', BUN],
            ['hair', HAIR_BACK],
            ['face', FACE],
            ['tiara', TIARA],
          ] as const
        ).map(([name, d]) => (
          <clipPath key={name} id={`${id}-${name}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <ellipse ref={part('shadow')} rx="124" ry="11" fill="#6B3A2A" opacity="0.16" />
      <g ref={part('root')}>
        {gown}
        {head}
        {arm('L')}
        {arm('R')}
      </g>
    </svg>
  )
})

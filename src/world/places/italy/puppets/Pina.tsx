// Pina: a chubby pink piglet from a Sicilian farm, one of the three hot friends at the granita stand. Drawn
// flat, with no outlines (a base, a shade and a light tone): floppy ears, a big round snout, a yellow bow and a curly
// tail. She shares the guests' rig (guest.tsx).
import { forwardRef, type CSSProperties } from 'react'
import type { PuppetHandle } from '../../../../sdk'
import { Eyes, useGuest, type GuestRig } from './guest'
import { EYE, line } from './ink'

const SKIN = '#FFBFD0'
const SKIN_SHADE = '#F59DB6'
const SKIN_DEEP = '#F092AE'
const SKIN_LIGHT = '#FFDCE6'
const SNOUT = '#FF93B2'
const SNOUT_SHADE = '#EE7198'
const EAR_IN = '#FF9FBA'
const TUMMY = '#FFF0F2'
const TUMMY_SHADE = '#FFD9E2'
const CHEEK = '#FF9DB9'
const TROTTER = '#E77A9C'
const TROTTER_SHADE = '#CF5F85'
const BOW = '#FFE27A'
const BOW_SHADE = '#F2C94C'
const BOW_DEEP = '#DDA92F'
const MOUTH = '#C84F55'

const RIG: GuestRig = { voice: 'pina', neck: [200, 254], eyeL: [152, 150], eyeR: [248, 150], mouth: [200, 228], mouthW: 12, shoulderL: [116, 308], shoulderR: [284, 308], rest: -24 }

export const Pina = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; onTap?: () => void }>(function Pina({ height, style, onTap }, ref) {
  const { svg, part } = useGuest(ref, RIG)

  const body = (
    <>
      {/* Her curly tail, tucked behind her. */}
      <path {...line(10, SKIN_SHADE)} d="M300 398C328 408 354 394 352 372C350 352 324 352 324 370C324 384 340 386 346 379" />
      {/* Short legs in the shade of her belly, on two-toed trotters. */}
      <path fill={SKIN_SHADE} d="M130 410H186V456H130ZM214 410H270V456H214Z" />
      <path fill={TROTTER} d="M130 445Q158 438 186 445C190 456 188 470 172 471Q164 471 158 464Q152 471 144 471C128 470 126 456 130 445ZM214 445Q242 438 270 445C274 456 272 470 256 471Q248 471 242 464Q236 471 228 471C212 470 210 456 214 445Z" />
      <path fill={TROTTER_SHADE} d="M173 442Q180 443 186 445C190 456 188 470 172 471Q168 471 165 469C175 464 177 453 173 442ZM257 442Q264 443 270 445C274 456 272 470 256 471Q252 471 249 469C259 464 261 453 257 442Z" />
      <path fill={SKIN} d="M200 240C278 240 320 302 320 368C320 428 274 450 200 450C126 450 80 428 80 368C80 302 122 240 200 240Z" />
      <path fill={SKIN_LIGHT} d="M92 350C95 343 104 344 104 352C102 368 104 380 109 391C112 400 102 403 98 394C91 380 89 364 92 350Z" />
      <path fill={SKIN_SHADE} d="M315 329.3C318.3 341.8 320 354.8 320 368C320 428 274 450 200 450C159.3 450 127.1 443.3 106.3 427.4C126 432 158 437 194 436C262 434 302 400 315 329.3Z" />
      <ellipse fill={TUMMY} cx="196" cy="368" rx="64" ry="58" />
      <path fill={TUMMY_SHADE} d="M236 323C250 334 260 350 260 368C260 400 231 426 196 426C174 426 155 416 144 401C158 410 172 413 188 412C226 409 250 372 236 323Z" />
      {/* The soft shade her head drops on her shoulders. */}
      <path fill={SKIN_DEEP} d="M124.1 266C143.4 249.9 168.8 240 200 240C231.2 240 256.6 249.9 275.9 266C254 280 230 283 202 283C172 283 146 279 124.1 266Z" />
    </>
  )
  /** An arm: a round shoulder that melts into her body, and a shade down its outer side to lift it off her. */
  const arm = (s: 'L' | 'R') => (
    <g ref={part(s === 'L' ? 'armL' : 'armR')}>
      <path fill={SKIN} d="M-21 0C-21-27 21-27 21 0C23 20 23 40 19 58H-19C-23 40-23 20-21 0Z" />
      <path fill={SKIN_SHADE} d="M-21 0C-23 20-23 40-19 58H-8C-12 40-14 18-21 0Z" />
      <path fill={TROTTER} d="M-20 53Q0 47 20 53C24 67 19 79 9 79Q3 79 0 74Q-3 79-9 79C-19 79-24 67-20 53Z" />
      <path fill={TROTTER_SHADE} d="M-20 53Q-15 51-9 50.5C-12 61-11 71-3 77Q-6 79-9 79C-19 79-24 67-20 53Z" />
    </g>
  )
  const head = (
    <g ref={part('head')}>
      {/* Floppy ears that fold forward. */}
      <path fill={SKIN} d="M130 112C100 74 66 62 46 70C38 73 37 80 38 88C42 116 66 142 104 150Z" />
      <path fill={EAR_IN} d="M130 116C98 88 76 80 60 83C54 84 54 90 56 95C63 116 82 134 108 144Z" />
      <path fill={SKIN_SHADE} d="M270 112C300 74 334 62 354 70C362 73 363 80 362 88C358 116 334 142 296 150Z" />
      <path fill={SNOUT_SHADE} opacity="0.55" d="M270 116C302 88 324 80 340 83C346 84 346 90 344 95C337 116 318 134 292 144Z" />
      <path fill={SKIN} d="M200 62C268 62 314 104 314 166C314 228 268 266 200 266C132 266 86 228 86 166C86 104 132 62 200 62Z" />
      <path fill={SKIN_SHADE} d="M295.4 105.2C307.4 121.8 314 142.4 314 166C314 228 268 266 200 266C166 266 137.5 256.5 117.5 239.2C138 248 166 254 196 252C258 249 299 214 299 162C299 134 296 112 295.4 105.2Z" />
      <path fill={SKIN_LIGHT} d="M104 142C110 108 138 82 176 76C186 75 188 82 179 86C150 97 132 116 124 144C120 156 102 154 104 142Z" />
      <ellipse fill={CHEEK} cx="120" cy="196" rx="19" ry="12" />
      <ellipse fill={CHEEK} cx="278" cy="196" rx="19" ry="12" />
      <Eyes part={part} size={1.12} />
      <path ref={part('mouth')} fill={MOUTH} d="" />
      <path ref={part('smile')} {...line(3.6, MOUTH)} d="M184 231Q200 245 216 231" />
      {/* Her snout, with a soft shade under it. */}
      <ellipse fill={SKIN_SHADE} cx="201" cy="199" rx="42" ry="30" />
      <ellipse fill={SNOUT} cx="200" cy="194" rx="42" ry="30" />
      <path fill={SNOUT_SHADE} d="M228 172C237 178 242 185 242 194C242 211 223 224 200 224C184 224 171 218 164 210C174 215 186 217 198 216C222 214 236 196 228 172Z" />
      <ellipse fill={EYE} cx="186" cy="194" rx="6" ry="9" />
      <ellipse fill={EYE} cx="214" cy="194" rx="6" ry="9" />
      <ellipse fill={SKIN_LIGHT} cx="180" cy="176" rx="10" ry="4" transform="rotate(-16 180 176)" />
      {/* The yellow bow by her ear. */}
      <path fill={SKIN_SHADE} d="M288 98C268 122 250 118 250 98Q268 88 288 98Z" />
      <path fill={BOW} d="M290 86C266 58 246 62 248 88C246 114 266 118 290 90ZM286 86C310 58 330 62 328 88C330 114 310 118 286 90Z" />
      <path fill={BOW_SHADE} d="M288 91C265 118 246 113 248 90C258 99 274 98 288 91ZM288 91C311 118 330 113 328 90C318 99 302 98 288 91Z" />
      <path {...line(3, BOW_DEEP)} d="M276 86Q268 82 262 82M300 86Q308 82 314 82" />
      <circle fill={BOW_DEEP} cx="288" cy="89" r="12" />
      <circle fill={BOW} cx="287" cy="87" r="10" />
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Pina' : undefined} style={{ height, overflow: 'visible', display: 'block', ...style }}>
      <ellipse ref={part('shadow')} rx="112" ry="11" fill="#6E3B24" opacity="0.16" />
      <g ref={part('root')}>
        {body}
        {head}
        {arm('L')}
        {arm('R')}
      </g>
    </svg>
  )
})

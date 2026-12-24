// Raffaele Esposito, the Naples pizza maker of the 1889 story, who baked the first pizza Margherita. A small
// storybook baker in the flat look (no outlines: a base, a shade on the right and underneath, a small light): a soft
// white cap, a grand curled mustache, a red neckerchief and a peach apron.
// He shares the guests' rig (guest.tsx); in the kitchen he shows in the chef's window from the chest up.
import { forwardRef, useId, type CSSProperties } from 'react'
import type { PuppetHandle } from '../../../../sdk'
import { Eyes, GUEST_ACTIONS, useGuest, type GuestRig } from './guest'
import { INK, line } from './ink'

export const RAFFAELE_ACTIONS = GUEST_ACTIONS

const SKIN = '#FFD5B8'
const SKIN_SHADE = '#F0B493'
const SKIN_DEEP = '#DF9C80'
const SKIN_LIGHT = '#FFE5D1'
const BLUSH = '#FBAFA9'
const NOSE = '#F9A78F'
const NOSE_SHADE = '#E98B78'
const HAIR = '#6B4636'
const HAIR_SHADE = '#54342A'
const HAIR_LIGHT = '#8D6250'
// Warm white: the base is a little creamy, so his cap and sleeves keep an edge on a cream page.
const SHIRT = '#F7E5D6'
const SHIRT_SHADE = '#E3C8BA'
const SHIRT_DEEP = '#D3B3A6'
const SHIRT_LIGHT = '#FFFAF3'
const APRON = '#FFB899'
const APRON_SHADE = '#F0967A'
const APRON_DEEP = '#DE7F66'
const APRON_LIGHT = '#FFCFB8'
const RED = '#E8574F'
const RED_SHADE = '#C93F41'
const RED_LIGHT = '#F58078'
const TROUSERS = '#CDB9A6'
const TROUSERS_SHADE = '#AE9585'
const SHOE = '#8A5B3D'
const SHOE_SHADE = '#6C432E'
const SHOE_LIGHT = '#A87552'
const MOUTH = '#B8404C'

const RIG: GuestRig = { voice: 'raffaele', neck: [200, 240], eyeL: [168, 158], eyeR: [232, 158], mouth: [200, 212], mouthW: 12, shoulderL: [130, 268], shoulderR: [270, 268], rest: 12 }

const TORSO = 'M200 242C250 242 282 256 286 300C290 340 284 352 262 380C246 400 154 400 138 380C116 352 110 340 114 300C118 256 150 242 200 242Z'
const SKIRT = 'M130 342C172 326 228 326 270 342C278 345 281 352 280 360L271 414C270 420 267 423 261 424C222 432 178 432 139 424C133 423 130 420 129 414L120 360C119 352 122 345 130 342Z'
const BIB = 'M162 284C180 279 220 279 238 284C243 286 244 290 245 294L252 346H148L155 294C156 290 157 286 162 284Z'
const FACE = 'M116 150C116 108 150 88 200 88C250 88 284 108 284 150C284 206 248 239 200 239C152 239 116 206 116 150Z'
const CAP = 'M112 114C98 98 92 74 108 56C122 38 146 38 158 34C182 18 232 18 252 36C280 36 306 58 302 84C301 98 296 106 288 114C240 100 160 100 112 114Z'
const BAND = 'M108 108C107 103 109 100 114 98C168 84 232 84 286 98C291 100 293 103 292 108L290 122C289 128 285 129 280 127C230 113 170 113 120 127C115 129 111 128 110 122Z'
const SLEEVE = 'M-21-2C-21-28 21-28 21-2L20 36C20 48-20 48-20 36Z'
const FOREARM = 'M-13 30H13C13 44 13 50 15 60C20 84 8 92 0 92C-9 92-19 84-15 60C-13 50-13 44-13 30Z'
const SCARF = 'M147 244C176 258 224 258 253 244C258 243 260 248 258 253C254 264 238 276 200 276C162 276 146 264 142 253C140 248 142 243 147 244Z'
const MUSTACHE = 'M200 191C185 181 163 185 151 199C144 207 135 204 134 197C133 191 139 189 142 192C142 184 128 184 126 195C123 212 142 222 162 216C180 211 190 205 200 205C210 205 220 211 238 216C258 222 277 212 274 195C272 184 258 184 258 192C261 189 267 191 266 197C265 204 256 207 249 199C237 185 215 181 200 191Z'

export const Raffaele = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; onTap?: () => void }>(function Raffaele({ height = '100%', style, onTap }, ref) {
  const id = useId().replace(/:/g, '')
  const { svg, part } = useGuest(ref, RIG)
  const clip = (name: string) => `url(#${id}-${name})`

  const legs = (
    <>
      <path fill={TROUSERS} d="M148 384H196V454H148Z" />
      <path fill={TROUSERS} d="M204 384H252V454H204Z" />
      {/* the apron's shade on his trousers */}
      <path fill={TROUSERS_SHADE} d="M148 384H196V435L148 431ZM204 384H252V431L204 435Z" />
      {[166, 234].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path fill={SHOE_SHADE} d="M-32 456C-34 438-16 434 0 434C16 434 34 438 32 456C31 471-31 471-32 456Z" />
          <path fill={SHOE} d="M-32 456C-34 438-16 434 0 434C14 434 27 438 26 450C24 461-20 466-32 456Z" />
          <ellipse fill={SHOE_LIGHT} cx="-13" cy="443" rx="9" ry="3.6" transform="rotate(-12 -13 443)" />
        </g>
      ))}
    </>
  )

  const body = (
    <>
      <path fill={SHIRT} d={TORSO} />
      <g clipPath={clip('torso')}>
        <path fill={SHIRT_SHADE} d="M242 240C262 290 262 360 240 420H300V240Z" />
        {/* the scarf's shade on his chest */}
        <path fill={SHIRT_SHADE} d="M140 250C150 288 250 288 262 250Z" />
      </g>
      <path fill={APRON} d={BIB} />
      <path fill={APRON} d={SKIRT} />
      <g clipPath={clip('apron')}>
        {/* the scarf's shade, then his own right side and the hem */}
        <path fill={APRON_SHADE} d="M150 270H250V282C244 292 236 296 228 306C218 322 182 322 172 306C166 296 158 292 150 286Z" />
        <path fill={APRON_LIGHT} d="M126 366C124 352 134 346 150 342C140 352 138 362 140 378L146 408C138 408 132 400 130 390Z" />
        <path fill={APRON_SHADE} d="M226 276C236 306 250 336 250 370C250 396 244 416 232 436H290V276Z" />
        <path fill={APRON_SHADE} d="M120 414Q200 432 280 414V440H120Z" />
        {/* the tie around his round tummy, darker where it turns into the shade */}
        <path {...line(5, APRON_SHADE)} d="M112 358Q200 374 288 358" />
        <path {...line(5, APRON_DEEP)} d="M252 363Q270 361 288 358" />
      </g>
      {/* a pocket */}
      <path fill={APRON_SHADE} d="M174 384H226V404C226 413 220 417 212 417H188C180 417 174 413 174 404Z" />
      <path fill={APRON_LIGHT} d="M174 382Q200 386 226 382V391Q200 395 174 391Z" />
    </>
  )

  const scarf = (
    <>
      <path fill={SKIN_SHADE} d="M180 214H220V262H180Z" />
      <path fill={SKIN_DEEP} d="M180 214H220V242Q200 251 180 242Z" />
      <path fill={RED_SHADE} d="M202 266C216 276 230 292 233 303C228 313 213 315 203 306Z" />
      <path fill={RED} d="M198 266C184 276 170 292 167 303C172 313 190 315 201 303L207 272Z" />
      <path fill={RED} d={SCARF} />
      <g clipPath={clip('scarf')}>
        <path fill={RED_SHADE} d="M262 238C240 266 200 270 150 260V284H262Z" />
        <path fill={RED_LIGHT} d="M144 246C156 254 168 258 182 260C166 264 150 258 144 246Z" />
      </g>
      <path fill={RED} d="M188 262C190 256 210 256 212 262C216 272 212 282 200 282C188 282 184 272 188 262Z" />
      <path fill={RED_SHADE} d="M211 260C216 272 212 282 200 282C193 282 188 279 186 274C198 277 209 271 211 260Z" />
    </>
  )

  // An arm: a rolled white sleeve, then a bare forearm and a mitten hand. The right one is mirrored by the rig, so its
  // shade is drawn on the other side to stay on his right.
  const arm = (s: 'L' | 'R') => {
    const flip = s === 'R' ? 'scale(-1 1)' : undefined
    return (
      <g ref={part(s === 'L' ? 'armL' : 'armR')}>
        <path fill={SKIN} d={FOREARM} />
        <g clipPath={clip('forearm')}>
          <path transform={flip} fill={SKIN_SHADE} d="M5 26C5 50 8 62 8 74C7 84 0 88-10 88V98H26V26Z" />
          <path fill={SKIN_SHADE} d="M-20 28H20V50Q0 56-20 50Z" />
        </g>
        <path fill={SHIRT} d={SLEEVE} />
        <g clipPath={clip('sleeve')}>
          <path transform={flip} fill={SHIRT_SHADE} d="M8-30C13-10 13 20 10 50H30V-30Z" />
          <path transform={flip} fill={SHIRT_LIGHT} d="M-15-4C-14-14-8-18-2-18C-8-10-9 6-9 20C-14 18-16 8-15-4Z" />
          {/* the rolled cuff */}
          <path fill={SHIRT_DEEP} d="M-24 25Q0 32 24 25V30Q0 37-24 30Z" />
        </g>
      </g>
    )
  }

  const head = (
    <g ref={part('head')}>
      <path fill={HAIR} d="M112 112H288C293 132 294 152 288 170H112C106 152 107 132 112 112Z" />
      <path fill={HAIR_SHADE} d="M270 112H288C293 132 294 152 288 170H270Z" />
      <circle fill={SKIN} cx="112" cy="168" r="17" />
      <path fill={SKIN_SHADE} d="M103 170A9 10 0 0 1 120 162V178A9 10 0 0 1 103 170Z" />
      <circle fill={SKIN_SHADE} cx="288" cy="168" r="17" />
      <path fill={NOSE_SHADE} opacity="0.6" d="M297 170A9 10 0 0 0 280 162V178A9 10 0 0 0 297 170Z" />
      <path fill={SKIN} d={FACE} />
      <g clipPath={clip('face')}>
        <path fill={SKIN_SHADE} d="M268 84C278 160 262 214 200 228C172 230 150 222 134 206L130 250H300V84Z" />
        {/* the cap's shade on his forehead */}
        <path fill={SKIN_SHADE} d="M110 90H290V136C240 119 160 119 110 136Z" />
      </g>
      <path fill={HAIR} d="M112 106H150C143 122 141 140 137 153C133 164 114 162 112 150Z" />
      <path fill={HAIR_SHADE} d="M288 106H250C257 122 259 140 263 153C267 164 286 162 288 150Z" />
      <ellipse fill={BLUSH} opacity="0.75" cx="148" cy="183" rx="16" ry="10" />
      <ellipse fill={BLUSH} opacity="0.75" cx="252" cy="183" rx="16" ry="10" />
      <Eyes part={part} />
      <path {...line(6, HAIR)} d="M153 136Q168 126 183 135M217 135Q232 126 247 136" />
      <path ref={part('mouth')} fill={MOUTH} d="" />
      <path ref={part('smile')} {...line(3.4)} d="M189 214Q200 223 211 214" />
      {/* The mustache curls up at both ends; his round nose sits on it. */}
      <path fill={HAIR} d={MUSTACHE} />
      <g clipPath={clip('mustache')}>
        <path fill={HAIR_SHADE} d="M124 206C140 218 160 212 176 205C188 199 210 199 222 204C240 211 262 210 280 190V226H120Z" />
        <path {...line(4, HAIR_LIGHT)} d="M160 197Q172 190 184 193M218 193Q228 191 236 196" />
      </g>
      <ellipse cx="200" cy="183" rx="15" ry="12" fill={NOSE_SHADE} />
      <path fill={NOSE} d="M185 183C185 167 212 167 212 180C212 192 188 194 185 183Z" />
      <ellipse cx="194" cy="178" rx="4.5" ry="2.8" fill={SKIN_LIGHT} />
      {/* The soft baker's cap: puffy on top, gathered into its band. */}
      <path fill={SHIRT} d={CAP} />
      <g clipPath={clip('cap')}>
        <path fill={SHIRT_SHADE} d="M250 20C274 46 274 80 246 97C200 88 150 92 100 106V120H310V20Z" />
        {/* where the puff gathers into the band */}
        <path fill={SHIRT_SHADE} d="M96 90C160 76 240 76 300 92V120H96Z" />
        <path fill={SHIRT_DEEP} d="M262 79C278 81 292 86 306 92V120H240L246 97C253 92 259 86 262 79Z" />
        <path fill={SHIRT_LIGHT} d="M108 78C106 60 124 48 146 47C160 46 162 34 186 33C204 32 208 40 196 44C176 50 168 58 146 60C128 62 118 72 116 82C113 88 109 86 108 78Z" />
        <path {...line(3.6, SHIRT_DEEP)} d="M142 92C139 82 141 72 147 64M178 88C175 74 176 62 181 53M221 88C225 75 225 64 221 55M256 92C261 84 262 74 259 66" />
      </g>
      <path fill={SHIRT} d={BAND} />
      <g clipPath={clip('band')}>
        <path fill={SHIRT_SHADE} d="M254 80C260 100 260 110 254 130H300V80Z" />
        <path fill={SHIRT_LIGHT} d="M121 105C142 99 164 95 184 95C190 96 190 101 184 101C164 102 142 105 122 111C116 112 115 107 121 105Z" />
      </g>
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 0 400 480" onClick={onTap} role={onTap ? 'button' : undefined} aria-label={onTap ? 'Raffaele' : undefined} style={{ height, overflow: 'visible', display: 'block', ...style }}>
      <defs>
        {Object.entries({ torso: TORSO, apron: BIB + SKIRT, face: FACE, cap: CAP, band: BAND, sleeve: SLEEVE, forearm: FOREARM, scarf: SCARF, mustache: MUSTACHE }).map(([name, d]) => (
          <clipPath key={name} id={`${id}-${name}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <ellipse ref={part('shadow')} rx="96" ry="11" fill={INK} opacity="0.16" />
      <g ref={part('root')}>
        {legs}
        {body}
        {scarf}
        {head}
        {arm('L')}
        {arm('R')}
      </g>
    </svg>
  )
})

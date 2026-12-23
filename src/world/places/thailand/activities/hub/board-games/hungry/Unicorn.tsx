import { useId, type Ref } from 'react'
import { lip } from './feast'
import { Heart, Shine, Star } from '../art/Toys'

// The hinge of the jaw is behind the lip at (0, 0). The same drawing
// appears on the lid, where we catch the pony mid-bite.
export function Unicorn({ purple = false, open = false }: { purple?: boolean; open?: boolean }) {
  const id = useId()
  const ink = purple ? '#614399' : '#ad437b'
  const shade = purple ? '#c2a1fa' : '#ffbad9'
  const mane = purple ? '#8964ed' : '#fa478f'
  const light = purple ? '#daa4ff' : '#ff9ecb'
  const streak = purple ? '#6cece8' : '#ffe074'
  const paint = (name: string) => 'url(#' + id + name + ')'
  return <g strokeLinejoin="round" strokeLinecap="round" stroke={ink} strokeWidth="4">
    <defs>
      <radialGradient id={id+'fur'} cx=".6" cy=".38" r=".64">
        <stop stopColor="#fffef7"/><stop offset=".68" stopColor={purple ? '#f2ebff' : '#fff3f3'}/><stop offset="1" stopColor={shade}/>
      </radialGradient>
      <linearGradient id={id+'lock'} x2=".3" y2="1"><stop stopColor={light}/><stop offset=".56" stopColor={mane}/><stop offset="1" stopColor={ink}/></linearGradient>
      <linearGradient id={id+'gold'} x2=".77" y2=".4"><stop stopColor="#ffab32"/><stop offset=".55" stopColor="#fff6a6"/><stop offset="1" stopColor="#ffb041"/></linearGradient>
    </defs>
    {/* Back curls, under the cheek. */}
    <g className="hu-lock">
      <path fill={paint('lock')} d="M-104 -135C-153 -192 -221 -146 -207 -86C-202 -61 -231 -59 -231 -82C-263 -42 -220 -8 -188 -31C-217 4 -244 -12 -236 -25C-270 0 -237 58 -197 36C-217 68 -183 91 -155 66L-117 29Z"/>
      <path fill={streak} stroke="none" d="M-181 -108C-195 -61 -192 -31 -227 -37C-208 -25 -191 -37 -179 -53C-175 7 -215 26 -237 5C-219 41 -142 14 -155 -68Z"/>
      <path fill={purple ? '#61b9fc' : '#b67fff'} stroke="none" d="M-163 -56C-155 28 -216 39 -238 14Q-225 49 -179 22Q-208 57 -183 67Q-191 48 -164 44L-107 26Z"/>
      <path stroke="#fff" opacity=".65" strokeWidth="6" fill="none" d="M-199 -101Q-200 -135 -170 -143M-230 -51Q-221 -47 -215 -51"/>
    </g>
    <path fill={paint('fur')} d="M-120 -125Q-104 -174 -65 -176Q-50 -146 -91 -108Z"/>
    <path fill="#ff92b6" stroke="none" d="M-99 -131Q-85 -157 -71 -165Q-69 -139 -92 -125Z"/>
    <path fill={paint('fur')} d="M-161 -71Q-170 -132 -103 -143Q-36 -151 -31 -64L-21 -19L-64 19Q-105 34 -130 11Q-178 -11 -161 -71Z"/>
    <g className="hu-ear">
      <path fill={paint('fur')} d="M-155 -102Q-190 -124 -171 -185Q-122 -176 -116 -127"/>
      <path fill="#ff8eb4" stroke="none" d="M-151 -117Q-170 -135 -165 -170Q-139 -155 -134 -127Z"/>
      <path d="M-151 -127Q-160 -145 -159 -152" fill="none" stroke="#ffbfd1" strokeWidth="6"/>
    </g>
    {/* Fluted, gilded horn. */}
    <g stroke="#dc7a2d" strokeWidth="3.5">
      <path fill={paint('gold')} d="M-86 -126Q-70 -167 -21 -207Q-13 -212 -15 -199Q-22 -158 -45 -111Z"/>
      <path d="M-67 -159Q-63 -145 -33 -141M-48 -181Q-41 -169 -24 -166M-32 -195L-19 -185" fill="none"/>
      <path d="M-56 -151L-52 -156M-37 -177L-33 -181" stroke="#fffbdc" strokeWidth="6"/>
    </g>
    <g stroke="none"><Shine x={-22} y={-199} s={1.05}/></g>
    <path fill={shade} stroke="none" opacity=".6" d="M-147 -85Q-88 -76 -80 -104Q-44 -73 -21 -109L-80 -139L-142 -124Z"/>
    <path fill={paint('lock')} d="M-158 -101C-167 -146 -122 -175 -84 -150C-54 -130 -42 -143 -42 -151C-23 -145 -21 -126 -29 -121Q-16 -116 -12 -129C1 -100 -46 -84 -80 -113Q-85 -92 -109 -93Q-132 -91 -139 -68Q-151 -72 -158 -101Z"/>
    <path stroke="none" fill={streak} d="M-150 -120Q-126 -162 -79 -137Q-42 -116 -33 -136Q-32 -109 -76 -126Q-109 -144 -150 -120Z"/>
    <path stroke="none" fill="#fff" opacity=".72" d="M-142 -137Q-128 -154 -106 -150Q-98 -148 -108 -145Q-128 -145 -142 -137M-57 -109Q-33 -103 -22 -112Q-28 -95 -57 -109"/>
    <g stroke="none">
      <Star x={-148} y={-95} r={22} tilt={-18}/>
      <Star x={-166} y={-66} r={10} tilt={14}/>
      <Shine x={-129} y={-104} s={.8}/>
      <ellipse cx="-116" cy="-26" rx="21" ry="12" fill="#ff8fb1" opacity=".78"/>
      <path stroke="#fff" opacity=".74" strokeWidth="3" d="M-127 -25l4 -5M-118 -24l4 -5"/>
      <g className="hu-eye" transform="translate(-82 -53)">
        <ellipse rx="24" ry="28" fill="white"/>
        <path d="M-20 -7Q-32 -9 -33 -20Q-27 -13 -18 -15Q-25 -21 -24 -29Q-18 -21 -11 -22Q6 -36 19 -15L15 -4Z" fill="#402345"/>
        <ellipse cx="2" rx="20" ry="25" fill="#392049"/>
        <path d="M-13 7Q0 16 18 5Q12 23 1 22Q-10 21 -13 7" fill={mane}/>
        <circle cx="-5" cy="-9" r="8.5" fill="#fff"/>
        <circle cx="12" cy="1" r="4" fill="#fff"/>
        <Shine x={2} y={15} s={.48}/>
      </g>
      <path className="hu-wink" d="M-102 -47Q-87 -73 -62 -51" strokeWidth="7" stroke="#422648" fill="none"/>
    </g>
    <g className="hu-jaw" transform={open ? 'rotate(28 -64 -5)' : undefined}>
      <path d="M-92 7Q-64 33 -30 26Q-6 23 -2 2L-21 -12L-78 -9" fill={paint('fur')}/>
      <path d="M-78 -8L-13 -6Q-29 38 -78 -8" fill="#712747" stroke="none"/>
      <path d="M-51 8Q-37 -2 -26 6Q-34 17 -51 8" fill="#ff7398" stroke="none"/>
    </g>
    <path fill={paint('fur')} d="M-35 -74Q-34 -57 -15 -46C22 -27 8 8 -20 6Q-46 5 -75 -9L-84 -13"/>
    <path stroke="none" d="M-59 -7C-50 -35 -21 -50 -7 -37Q17 -12 -12 2Q-25 10 -59 -7" fill={purple ? '#dfcaff' : '#ffcee0'}/>
    <path fill="none" d="M-81 -13Q-45 10 -12 5M-87 -9Q-85 -15 -79 -16" stroke="#6f3658" strokeWidth="4"/>
    <ellipse transform="translate(-17 -23) rotate(-33)" rx="4" ry="6" fill="#89446f" stroke="none"/>
    <path stroke="#fff" d="M-38 -25L-33 -29"/>
  </g>
}

export function Hooves({ purple }: { purple: boolean }) {
  const color = purple ? '#9360ef' : '#fc548e'
  return <g stroke={purple ? '#63399f' : '#b73771'} strokeWidth="4">
    {[0, 1].map(i => <g key={i} transform={i ? 'translate(131 23) rotate(-9)' : 'translate(43 9) rotate(12)'}>
      <ellipse cy="26" rx="42" ry="16" fill="#6b2274" opacity=".22" stroke="none"/>
      <rect x="-31" y="-49" width="62" height="78" rx="30" fill="#fff3fc"/>
      <path d="M-31 -4Q0 -17 31 -4V5Q31 35 0 35T-31 4Z" fill={color}/>
      <g stroke="none"><Heart y={12} r={11} fill="#fff7ce"/></g>
    </g>)}
  </g>
}

// Follow the skull from the shoulders, which stay planted behind the hooves.
export function neckline(x: number, y: number) {
  return `M90 371 Q86 ${y + 34} ${x - 101} ${y - 27}`
}
export function Neck({ purple, ref }: { purple: boolean; ref: Ref<SVGPathElement> }) {
  const id = useId()
  const path = '#' + id
  return <svg viewBox="0 0 1000 600" preserveAspectRatio="none" className="hu-neck" aria-hidden="true">
    <defs><path ref={ref} id={id} d={neckline(lip, 300)}/></defs>
    <g strokeLinecap="round" fill="none">
      <use href={path} stroke={purple ? '#614399' : '#ad437b'} strokeWidth="112"/>
      <use href={path} stroke={purple ? '#c2a1fa' : '#ffbad9'} strokeWidth="104"/>
      <use href={path} stroke={purple ? '#f2ebff' : '#fff3f3'} strokeWidth="90" y="-5"/>
      <use href={path} stroke={purple ? '#8964ed' : '#fc518f'} strokeWidth="41" x="-21" y="-26"/>
      <use href={path} stroke={purple ? '#74e6df' : '#ffd458'} strokeWidth="13" x="-21" y="-26"/>
      <use href={path} stroke="#fff" opacity=".69" strokeWidth="6" x="-12" y="-5"/>
    </g>
  </svg>
}

import { useId } from 'react'
import trailBack from './boxes/candy-back.webp?no-inline'
import trailFront from './boxes/candy-front.webp?no-inline'
import slidesBack from './boxes/chutes-back.webp?no-inline'
import slidesFront from './boxes/chutes-front.webp?no-inline'
import hungryBack from './boxes/hungry-back.webp?no-inline'
import hungryFront from './boxes/hungry-front.webp?no-inline'
import dashBack from './boxes/unicorn-back.webp?no-inline'
import dashFront from './boxes/unicorn-front.webp?no-inline'
import { Eye } from './Toys'

/** A game's box: a little scene from its board (scripts/table-art/scenes.ts) under the evening's light. The place stays
 *  inside the card; its friend stands out over the top and sides, never under the bottom. */
function Lid({ name, back, front, sky, foot }: { name: string; back: string; front: string; sky: [string, string]; foot: string }) {
  const id = useId()
  const square = { x: -60, y: -40, width: 420, height: 420 }
  return <svg viewBox="0 0 300 340" width="100%" height="100%" overflow="visible" aria-hidden="true">
    <defs>
      <linearGradient id={id + 'sky'} x2="0" y2="1"><stop stopColor={sky[0]}/><stop offset=".6" stopColor={sky[1]}/></linearGradient>
      <linearGradient id={id + 'foot'} x2="0" y2="1"><stop stopColor={foot} stopOpacity="0"/><stop offset=".5" stopColor={foot} stopOpacity=".9"/><stop offset="1" stopColor={foot}/></linearGradient>
      <clipPath id={id + 'card'}><rect width="300" height="340" rx="46"/></clipPath>
      <clipPath id={id + 'out'}><path d="M-60 -60H360V230H300V294A46 46 0 0 1 254 340H46A46 46 0 0 1 0 294V230H-60Z"/></clipPath>
    </defs>
    <g clipPath={`url(#${id}card)`}>
      <rect width="300" height="340" fill={`url(#${id}sky)`}/>
      <image href={back} {...square}/>
      <rect y="234" width="300" height="106" fill={`url(#${id}foot)`}/>
    </g>
    <image href={front} {...square} clipPath={`url(#${id}out)`}/>
    <text x="150" y="317" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="600" fontSize={name.length > 13 ? 34 : 39} fill="#fffaf3">{name}</text>
  </svg>
}

export function Rainbow({ x = 0, y = 0, scale = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} fill="none" strokeWidth="14">
    {['#ff4b84','#ff9655','#ffe35b','#54dfa7','#4cd0fe','#a174eb'].map((c,i) => {
      const r = 127-i*12
      return <path key={c} d={`M${-r} 0a${r} ${r} 0 0 1 ${2*r} 0`} stroke={c}/>
    })}
  </g>
}

export function Sundae({ face = true }) {
  return <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M-55 12L-6 111Q0 120 6 111L55 12" fill="#ffbd58" stroke="#b35d37" strokeWidth="4"/>
    <g fill="none" stroke="#dc8233" strokeWidth="5">
      <path d="M-35 43L7 98M-38 18L24 78M-1 20L36 58M35 43L-7 98M38 18L-24 78M1 20L-36 58"/>
    </g>
    <path d="M-53 19L-43 42L44 35L53 18" fill="#b64c28" opacity=".5"/>
    <path d="M-61 -3C-65 -86 57 -103 61 -7C84 3 67 35 48 28Q31 20 27 31Q17 43 3 31Q-7 26 -17 34Q-33 42 -40 27C-63 43 -85 14 -61 -3" fill="#f9588b" stroke="#a93760" strokeWidth="4"/>
    <path d="M-60 4C-69 -69 29 -93 52 -30Q70 6 40 15Q33 31 10 18Q-17 27 -39 14Q-68 26 -60 4" fill="#ff96bf"/>
    <path d="M-61 -24Q-47 -63 -21 -69Q-30 -92 1 -101Q1 -88 25 -82Q53 -75 57 -35C31 -52 30 -17 11 -37Q1 -46 -11 -32Q-25 -24 -35 -34Q-44 -43 -61 -24" stroke="#ffe1b1" strokeWidth="3" fill="#fff8df"/>
    <path d="M2 -88Q-2 -113 20 -121" stroke="#6c8947" fill="none" strokeWidth="5"/>
    <circle cy="-89" r="18" fill="#ec2455" stroke="#b12a44" strokeWidth="3"/>
    <ellipse cx="-6" cy="-96" rx="5" ry="4" fill="#ffb096"/>
    {['#ffc023','#ff568d','#4cc2da','#915be7','#47d69c'].map((c,i) => <path key={c} d={`M${i*19-40} ${[-46,-56,-51,-64,-49][i]}l${i%2 ? -5 : 6} -6`} stroke={c} strokeWidth="5"/>)}
    {face && <>
      <Eye x={-28} y={-8} s={0.86}/><Eye x={28} y={-8} s={0.86}/>
      <path d="M-8 -3Q0 1 8 -3Q6 11 0 10Q-7 10 -8 -3" fill="#742647"/><path d="M-4 6Q0 2 5 6Q0 12 -4 6" fill="#ff6c70"/>
      {[-40,40].map(x => <ellipse key={x} cx={x} cy="3" rx="8" ry="4" fill="#ef557b"/>)}
    </>}
  </g>
}
export function Duck({ glasses = true }) {
  return <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M-40 -10Q-66 -62 -21 -71Q-37 -95 -11 -81Q-8 -104 9 -74Q53 -62 39 -15Q50 22 64 -10C96 43 37 72 -15 66Q-62 63 -61 33Q-62 10 -32 1Z" fill="#ffa72b" stroke="#bd5d30" strokeWidth="4"/>
    <path d="M-40 -11Q-63 -56 -17 -70L-23 -79L-6 -73L-4 -85L9 -72Q51 -61 36 -17Q34 2 46 11Q63 15 65 0Q80 45 28 55Q-37 70 -57 41Q-61 14 -36 5" fill="#ffdf47"/>
    <path d="M-38 -47Q-34 -57 -23 -60" stroke="#fff79c" strokeWidth="7" fill="none"/>
    {glasses ? <g stroke="#402d64" strokeWidth="5" fill="#523879">
      <path d="M-50 -36Q-33 -43 -10 -36Q-13 -10 -32 -16Q-44 -16 -50 -36M-2 -36Q19 -43 35 -36Q32 -11 13 -16Q-1 -16 -2 -36M-13 -34L0 -34"/>
      <path d="M-39 -25L-30 -34M9 -25L18 -34" fill="none" stroke="#85eaff" strokeWidth="5" />
    </g> : <><Eye x={-30} y={-28}/><Eye x={14} y={-28}/></>}
    <path d="M-41 -4Q-21 -22 -4 -7Q8 6 -16 10Q-29 12 -42 4Q-48 0 -41 -4" fill="#ff8535" stroke="#ce4c2b" strokeWidth="3"/>
    <path d="M-41 1Q-27 6 -11 2" fill="none" stroke="#cf4827" strokeWidth="2.6"/>
    <path d="M6 18Q25 6 32 20Q57 9 46 29Q37 46 5 39" fill="#ffc32d" stroke="#ffa12b" strokeWidth="4"/>
  </g>
}

export const DashBox = () => <Lid name="Unicorn Dash" back={dashBack} front={dashFront} sky={['#a48be6', '#f3c9e6']} foot="#7558b5"/>
export const SundaeBox = () => <Lid name="Sundae Trail" back={trailBack} front={trailFront} sky={['#ffb48f', '#ffe6cf']} foot="#c9547c"/>
export const SlidesBox = () => <Lid name="Splash Slides" back={slidesBack} front={slidesFront} sky={['#5fb6e6', '#c6edf6']} foot="#23749f"/>
export const HungryBox = () => <Lid name="Hungry Unicorns" back={hungryBack} front={hungryFront} sky={['#7ccfc4', '#fdeecb']} foot="#2f8f8b"/>

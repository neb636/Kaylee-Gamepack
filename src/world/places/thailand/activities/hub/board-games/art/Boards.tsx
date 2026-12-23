import { memo, useId } from 'react'
import { H, W, ridePoint, spot, type Point } from '../layout'
import { CANDY_SPACES, LANDMARKS, colorOf, type Landmark } from '../rules/candy'
import { CHUTES, CHUTES_END, LADDERS, square } from '../rules/chutes'
import { FINISH, type RaceId, type Ride } from '../rules/round'
import { Castle, FLAVORS, Heart, Shine, Star, Sweet, SweetMark } from './Toys'
import { Duck, Rainbow, Sundae } from './Boxes'

const seq = (n: number) => Array.from({ length: n }, (_, i) => i)
const rain = ['#ff86b0', '#ffb562', '#ffe274', '#70e6c1', '#7ddcff', '#c3a4ff']
const shadow = ['#d54477','#de7237','#daa035','#32b58c','#429dda','#8857de']

function Cloud({ x, y, s = 1 }: Point & { s?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fffcf4">
    <path d="M-67 15Q-92 -8 -65 -19Q-42 -34 -30 -20Q-26 -67 13 -59Q47 -54 39 -23Q65 -37 78 -11Q91 15 58 16Z"/>
  </g>
}
function Flower({ x, y, s = 1, fill = 'white' }: Point & { s?: number; fill?: string }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    {seq(5).map(i => <ellipse key={i} cy="-10" rx="6" ry="10" transform={`rotate(${72*i})`} fill={fill}/>)}
    <circle r="7" fill="#ffbd33"/>
  </g>
}

function Tree({ x, y, s = 1, plum = false }: Point & { s?: number; plum?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse rx="52" ry="12" fill="#246b7d" opacity=".24"/>
    <path d="M-6 0V-85H6V0Z" fill="#954c61"/><path d="M0 -19L29 -48M0 -27L-20 -48" stroke="#954c61" strokeWidth="8" strokeLinecap="round"/>
    <path d="M0 -29C-86 -17 -59 -103 -32 -115Q-5 -169 28 -121C71 -94 76 -22 0 -29" fill={plum ? '#9167de' : '#e965ae'}/>
    <path d="M-29 -46Q-75 -60 -33 -117Q-2 -172 32 -111Q64 -48 -29 -46" fill={plum ? '#c695ff' : '#ff96c7'}/>
    <path d="M-33 -88Q-26 -114 -12 -118" fill="none" stroke={plum ? '#edceff' : '#ffd5e4'} strokeWidth="12" strokeLinecap="round"/>
    <Heart x={22} y={-72} r={10} fill={plum ? '#9460db' : '#ef4f98'}/>
  </g>
}

function Trail({ id }: { id: 'unicorn' | 'candy' }) {
  const pts = seq(FINISH[id]+1).map(i => spot(id,i))
  const d = pts.map((p,i) => (i ? 'L' : 'M') + p.x + ' ' + p.y).join(' ')
  return <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path d={d} stroke={id === 'unicorn' ? '#429d82' : '#b64560'} strokeWidth="59" transform="translate(0 9)" opacity=".46"/>
    <path d={d} stroke="#fff8de" strokeWidth="55"/>
    <path d={d} stroke={id === 'unicorn' ? '#ffbb65' : '#f68aa0'} strokeWidth="34"/>
    {pts.slice(1).map((p, i) => {
      const a = pts[i], angle = Math.atan2(p.y-a.y,p.x-a.x)*180/Math.PI
      return <path key={i} d="M-4 -6L3 0L-4 6" stroke="#fffafa" strokeWidth="5" transform={`translate(${(a.x+p.x)/2} ${(a.y+p.y)/2}) rotate(${angle})`}/>
    })}
  </g>
}

function Meadow() {
  const sky = useId()
  return <>
    <defs><linearGradient id={sky} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#9b7af6"/><stop offset=".55" stopColor="#ffc5e3"/><stop offset="1" stopColor="#fff1bd"/></linearGradient></defs>
    <path fill={`url(#${sky})`} d="M0 0H1000V309H0Z"/>
    <Rainbow x={362} y={190} scale={1.34}/>
    <Cloud x={34} y={105} s={1.3}/><Cloud x={179} y={165} s={1.7}/><Cloud x={608} y={92} s={1.4}/><Cloud x={997} y={109} s={1.5}/>
    <path d="M0 219Q200 65 429 220Q618 94 723 136Q852 77 1000 153V930H0" fill="#7bdbc6"/>
    <path d="M0 219Q200 178 429 242Q740 99 1000 178V930H0" fill="#a8efb0"/>
    <path d="M0 448Q134 267 453 330T1000 296V930H0" fill="#7adba1"/>
    <path d="M0 448Q113 323 468 374T1000 330V930H0" fill="#b8eb8a"/>
    <path d="M0 628Q314 523 687 640Q869 657 1000 566V930H0" fill="#8be29c"/>
    <path d="M0 749C378 591 559 866 1000 720V930H0" fill="#b4ee9a"/>
    <path d="M1008 229Q659 183 457 264Q272 303 442 336Q826 359 764 415Q707 474 343 484Q72 514 232 638T642 745Q963 750 795 964" stroke="#eaffd3" strokeWidth="91" fill="none"/>
    <path d="M1008 229Q659 183 457 264Q272 303 442 336Q826 359 764 415Q707 474 343 484Q72 514 232 638T642 745Q963 750 795 964" stroke="#62d9ed" strokeWidth="73" fill="none"/>
    {seq(92).map(i => <path key={i} d="M0 0l-4 -8M0 0l6 -10" stroke="#56bfa2" opacity=".47" strokeWidth="4" strokeLinecap="round" transform={`translate(${i*183%995} ${255+i*139%656})`}/>)}
    {seq(55).map(i => <Flower key={i} x={20 + i*141%975} y={260 + i*253%657} s={.35+(i%4)*.13} fill={['#fff7d7','#fff','#fa799f'][i%3]}/>)}
    {[[33,380],[561,280],[966,484],[48,712],[363,773],[949,925],[228,905]].map(([x,y],i) => <Tree key={i} x={x} y={y} s={i%3===1?.65:.95} plum={!!(i%2)}/>)}
    <g transform="translate(709 2) scale(1.12)"><Castle/></g>
    <Trail id="unicorn"/>
    {seq(25).map(i => {
      const { x,y } = spot('unicorn',i+1), k = i % rain.length
      return <g key={i} transform={`translate(${x} ${y})`}>
        <ellipse cy="11" rx="65" ry="60" fill="#345692" opacity=".24"/>
        <circle r="61" cy="5" fill="#fff3d3"/><circle r="61" cy="-2" fill="#fffef6"/>
        <circle r="55" cy="1" fill={shadow[k]}/><circle r="55" cy="-6" fill={rain[k]}/>
        <path d="M-43 -22Q-33 -48 -5 -51" stroke="white" strokeWidth="7" opacity=".72" strokeLinecap="round" fill="none"/>
        <text y="12" textAnchor="middle" fontSize="54" fontWeight="700" fill="#663775" paintOrder="stroke" stroke="white" strokeWidth="6">{i + 1}</text>
      </g>
    })}
    <Shine x={664} y={57} s={1.5}/><Shine x={108} y={48} s={1.3}/><Shine x={488} y={39}/>
    <Flower x={476} y={716} s={1.25}/><Star x={905} y={119} r={21}/>
  </>
}

function Sugar() {
  return <>
    <path fill="#ffdcad" d="M0 0H1000V930H0Z"/>
    {seq(22).map(i => <path key={i} d={`M${i*94-1000} 0l930 930M${i*94} 0l-930 930`} stroke="#fab972" strokeWidth="9"/>)}
    <path d="M31 73Q93 12 196 50T474 42Q698 15 838 48Q959 -12 966 107Q927 240 965 296T952 540Q984 789 926 899L73 898Q22 857 50 712T39 466Q12 330 58 222Z" fill="#ef967b" stroke="#fffbec" strokeWidth="36" strokeLinejoin="round"/>
    <rect x="46" y="46" rx="82" width="908" height="837" fill="#ffbccb"/>
    <path d="M842 936Q686 865 727 784Q786 716 588 740T93 748Q-83 645 278 602T764 574Q1004 555 1000 388V0H522Q605 148 441 156T-5 213V0H0V-5H1008V940" fill="#f68da9"/>
    <path d="M-10 425C179 338 265 491 441 450S854 477 889 320Q885 249 708 311Q319 375 319 0" stroke="#fff3d9" strokeWidth="112" fill="none"/>
    <path d="M-10 425C179 338 265 491 441 450S854 477 889 320Q885 249 708 311Q319 375 319 0" stroke="#995144" strokeWidth="89" fill="none"/>
    <path d="M-10 411C179 324 265 477 441 436S854 463 872 311Q866 275 708 302" stroke="#c57756" strokeWidth="12" strokeLinecap="round" fill="none"/>
    {seq(113).map(i => <path key={i} d="M-7 0H7" stroke={['#fff1cf','#ff5380','#8463d9','#64dccc','#e28e3f'][i%5]} strokeWidth="7" strokeLinecap="round" transform={`translate(${42+i*164%910} ${53+i*281%824}) rotate(${i*37})`}/>)}
    <path d="M0 0H520Q481 77 427 41Q403 38 385 81Q331 139 296 76Q273 130 218 104Q165 173 104 138Q50 158 0 114" fill="#fffbeb"/>
    {[[92,114,-24],[243,55,23],[395,63,-8],[937,543,14],[596,861,-7]].map(([x,y,tilt],i) =>
      <g key={i} transform={`translate(${x} ${y}) rotate(${tilt}) scale(${1+i%2*.2})`}>
        <rect x="-34" y="-14" width="68" height="32" rx="12" fill="#fffbe8" stroke="#c9696a" strokeWidth="6"/>
        <rect x="-35" y="-27" width="70" height="22" rx="11" fill={rain[i]}/>
        <rect x="-35" y="6" width="70" height="22" rx="11" fill={rain[i]}/>
      </g>)}
    <g transform="translate(521 96) rotate(-12) scale(.79)"><Sundae/></g>
    <Trail id="candy"/>
    {seq(CANDY_SPACES).map(i => {
      const { x,y } = spot('candy',i+1), c = colorOf(i+1)
      const picture = (Object.keys(LANDMARKS) as Landmark[]).find(k => LANDMARKS[k].space === i+1)
      return <g key={i} transform={`translate(${x} ${y})`}>
        <g transform={`rotate(${i%2?6:-6})`}>
          <rect x="-50" y="-43" width="100" height="100" rx="25" fill="#9b4262" opacity=".55"/>
          <rect x="-50" y="-51" width="100" height="100" rx="25" fill="#fffdf3"/>
          <rect x="-43" y="-44" width="86" height="86" rx="20" fill={FLAVORS[c]}/>
          <path d="M-32 -17Q-32 -34 -15 -34H10" fill="none" stroke="white" opacity=".6" strokeWidth="7" strokeLinecap="round"/>
          <path d="M32 12Q32 32 17 32H-14" fill="none" stroke="#803061" opacity=".23" strokeWidth="8" strokeLinecap="round"/>
          <g transform="scale(1.58)"><SweetMark color={c}/></g>
        </g>
        {picture && <g transform="translate(35 -31) scale(1.2)">
          <circle r="34" fill="#fff6d2" stroke="#f49323" strokeWidth="4"/><Sweet kind={picture}/>
        </g>}
      </g>
    })}
    <g transform="translate(632 96)">
      <circle r="63" fill="#fff6d4" stroke="#ffbd39" strokeWidth="8"/><Star r={50}/>
    </g>
  </>
}

export function RideArt({ ride }: { ride: Pick<Ride,'kind' | 'from' | 'to'> }) {
  const a = ridePoint(ride, 0), b = ridePoint(ride, 1)
  if (ride.kind === 'ladder') return <g fill="none" strokeLinecap="round">
    {seq(7).map(i => {
      const { x,y } = ridePoint(ride, (i+1)/8)
      return <path key={i} d={`M${x-18} ${y}h36`} stroke="#9b5634" strokeWidth="15"/>
    })}
    {[-1,1].map(s => <g key={s}>
      <path d={`M${a.x+19*s} ${a.y+4}V${b.y}`} stroke="#b56136" strokeWidth="21"/>
      <path d={`M${a.x+18*s} ${a.y-2}V${b.y}`} stroke="#ffc436" strokeWidth="13"/>
      <path d={`M${a.x+18*s-3} ${a.y-6}V${b.y}`} stroke="#fff093" strokeWidth="4"/>
    </g>)}
    {seq(7).map(i => {
      const { x,y } = ridePoint(ride,(i+1)/8)
      return <path key={i} d={`M${x-15} ${y-2}h30`} stroke="#ffe273" strokeWidth="9"/>
    })}
    <path d={`M${a.x-10} ${a.y+4}l10 -11 10 11`} stroke="#009672" strokeWidth="7"/>
  </g>
  const d = seq(33).map(i => { const p = ridePoint(ride, i/32); return (i?'L':'M') + p.x + ' ' + p.y }).join('')
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke="#4569ae" strokeWidth="62" transform="translate(4 7)" opacity=".35"/>
    {['#b5347d','#ff4a83','#ffacc2'].map((c,i) => <path key={i} d={d} stroke={c} strokeWidth={[59,51,32][i]}/>)}
    <path d={d} stroke="#ffedf4" strokeWidth="8" strokeDasharray="15 35"/>
    <path d={`M${a.x-11} ${a.y-3}l11 10 11 -10`} stroke="#aa235f" strokeWidth="7"/>
  </g>
}
const rides = [...Object.entries(CHUTES).map(([from,to]) => ({ kind:'chute' as const, from:+from,to })), ...Object.entries(LADDERS).map(([from,to]) => ({ kind:'ladder' as const, from:+from,to }))]

function Pool() {
  return <>
    <path fill="#35c7ea" d="M0 0H1000V930H0Z"/>
    {seq(64).map(i => <path key={i} d="M0 0q16 14 32 0q16 14 32 0" fill="none" stroke={i%2?'#87e7ef':'#1ca7df'} strokeLinecap="round" strokeWidth="7" transform={`translate(${i*177%1033-40} ${i*129%949})`}/>)}
    <path d="M0 837Q198 917 367 840Q630 793 764 824Q914 861 1000 808V930H0Z" fill="#9cf5f4"/>
    <path d="M0 870Q231 925 383 859Q524 812 747 847T1000 832V930H0Z" fill="#ffdc8c" stroke="#fffdf2" strokeWidth="9"/>
    <g transform="translate(858 854) rotate(14) scale(.71)"><Duck/></g>
    <Star x={668} y={877} r={33} tilt={-17}/><Star x={410} y={891} r={26} tilt={10}/>
    {seq(CHUTES_END).map(i => {
      const { x,y } = spot('chutes',i+1), { row,col } = square(i+1)
      // Set the numbers beside the tubes, including tiles crossed halfway.
      const offset = rides.some(r => r.from === i+1 || r.to === i+1) || [10,11,17,19].includes(i+1) ? -24
        : [26,28].includes(i+1) ? -14 : [27,29].includes(i+1) ? 13 : 0
      const finish = i+1 === CHUTES_END
      return <g key={i} transform={`translate(${x} ${y})`}>
        <rect x="-69" y="-46" width="138" height="110" rx="25" fill="#148dc4"/>
        <rect x="-69" y="-55" width="138" height="109" rx="25" fill={(col+row)%2 ? '#bcefff' : '#fff8de'} stroke="#fff" strokeWidth="5"/>
        <path d="M-51 -21Q-51 -39 -33 -39H5" stroke="white" strokeWidth="9" strokeLinecap="round" fill="none"/>
        {finish ? <Star r={45}/> : <text x={offset} y="16" fontSize={offset ? 44 : 51} fontWeight="700" textAnchor="middle" fill="#235480">{i+1}</text>}
        {!finish && <path transform={col === (row%2 ? 0 : 5) ? 'translate(0 -63) rotate(-90)' : `translate(${row%2?-77:77} 0) scale(${row%2?-1:1} 1)`} d="M-7 -11L7 0L-7 11" stroke="white" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" fill="none"/>}
      </g>
    })}
    {rides.map(r => <RideArt key={r.from} ride={r}/>)}
  </>
}

// Only one mounted print. All moving parts sit on their own small layers above it.
export const BoardArt = memo(function BoardArt({ id }: { id: RaceId }) {
  const start = spot(id,0)
  return <svg className="gn-print" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
    {id === 'unicorn' ? <Meadow/> : id === 'candy' ? <Sugar/> : <Pool/>}
    <g transform={`translate(${start.x} ${start.y})`}>
      <ellipse rx="95" ry="39" fill="#733688" opacity=".38" cy="8"/>
      <ellipse rx="95" ry="39" fill="#fff4c7" stroke="white" strokeWidth="6"/>
      <path d="M-41 1L-24 13L-11 -3L5 13L21 -3L34 12L47 1" stroke="#ffb443" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </g>
  </svg>
})

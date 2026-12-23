import { memo, useId } from 'react'
import { Heart, Shine, Star } from '../art/Toys'
import { rim } from './feast'

const colors = [
  ['#ffb6d9','#ff4080','#b61865'], ['#fff899','#ffbd19','#ea691b'],
  ['#cafbff','#2ab8ff','#3755bf'], ['#f5caff','#b262ff','#6a31b7'],
  ['#eeffad','#57df77','#0b957d'], ['#ffdf9a','#ff7f39','#dd3751'],
]
export function Candy({ n, star = false }: { n: number; star?: boolean }) {
  const id = useId()
  const [top, base, edge] = colors[n % colors.length]
  return <g>
    <ellipse cy="19" rx="26" ry="11" fill="#18507b" opacity=".29"/>
    {star ? <>
      <circle r="32" fill="#fffec0" opacity=".63"/>
      <Star r={29} tilt={-9}/>
      <path d="M-7 -2v3M7 -2v3M-3 5Q0 9 3 5" stroke="#8d4034" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <Shine x={21} y={-20} s={.85}/><Shine x={-27} y={9} s={.52}/>
    </> : <>
      <radialGradient id={id} cx=".38" cy=".25" r=".76"><stop stopColor={top}/><stop offset=".6" stopColor={base}/><stop offset="1" stopColor={edge}/></radialGradient>
      <circle r="25.5" fill={'url(#'+id+')'} stroke={edge} strokeWidth="2"/>
      <path fill="none" stroke="#fffced" strokeWidth="4.5" opacity=".85" strokeLinecap="round" d="M-23 -5C-11 -22 15 -14 10 2C6 13 -11 8 -4 -1M-16 -6C-25 14 7 29 22 5"/>
      <ellipse cx="-10" cy="-16" rx="8" ry="4" transform="rotate(-25 -10 -16)" fill="white"/>
      <circle cx="2" cy="-19" r="2.2" fill="white"/>
    </>}
  </g>
}

export const Dish = memo(function Dish() {
  const id = useId()
  return <svg viewBox="0 0 1000 600" preserveAspectRatio="none" overflow="visible" className="hu-dish" aria-hidden="true">
    <defs>
      <linearGradient id={id+'dish'} x2="0" y2="1">
        <stop stopColor="#30acc1"/><stop offset=".11" stopColor="#63dade"/><stop offset=".56" stopColor="#a2f5e1"/><stop offset="1" stopColor="#64dcdf"/>
      </linearGradient>
      <linearGradient id={id+'rim'} x2="0" y2="1"><stop stopColor="#fff7ba"/><stop offset=".55" stopColor="#fff5e0"/><stop offset="1" stopColor="#ffbe80"/></linearGradient>
    </defs>
    <g transform="translate(500 300)">
      <ellipse cy="44" rx="437" ry="304" fill="#703080" opacity=".25"/>
      <ellipse cy="25" rx="440" ry="306" fill="#cf3c82" stroke="#832c79" strokeWidth="6"/>
      <ellipse cy="14" rx="440" ry="306" fill="#f2609c" stroke="#ff9ea5" strokeWidth="7"/>
      <ellipse rx="443" ry="306" fill={'url(#'+id+'rim)'} stroke="#954273" strokeWidth="5"/>
      <ellipse rx="421" ry="287" fill="none" stroke="#fffdf0" strokeWidth="30"/>
      <ellipse rx="421" ry="287" fill="none" stroke="#ff7197" strokeWidth="28" strokeDasharray="31 24" pathLength="2420"/>
      <ellipse rx="425" ry="291" fill="none" stroke="white" opacity=".55" strokeWidth="6"/>
      <ellipse rx="392" ry="261" fill="#ffb753" stroke="#e58548" strokeWidth="4"/>
      <ellipse rx="389" ry="259" fill="none" stroke="#fff1aa" strokeWidth="8"/>
      <ellipse rx="375" ry="245" fill={'url(#'+id+'dish)'} stroke="#208ca8" strokeWidth="6"/>
      <ellipse rx="367" ry="237" fill="none" stroke="#fff" strokeWidth="5" opacity=".48"/>
      <ellipse rx={rim.x} ry={rim.y} fill="none" stroke="#e4fff9" opacity=".75" strokeWidth="5" strokeLinecap="round" strokeDasharray="5 17"/>
      <g className="hu-mark" opacity=".36" fill="#f3ffe8">
        <path d="M0 -123Q6 -10 133 0Q6 11 0 123Q-6 10 -133 0Q-6 -10 0 -123"/>
        <path d="M-74 -69Q0 -22 74 -69Q22 0 74 69Q0 20 -74 69Q-22 0 -74 -69"/>
        <circle r="80" stroke="#fff" strokeWidth="4" fill="none"/>
        <Heart r={43} fill="#40bfc8"/>
      </g>
      {Array.from({length: 14}, (_, i) => {
        const a = i * Math.PI / 7
        return <Shine key={i} x={Math.cos(a)*264} y={Math.sin(a)*163} s={i%2 ? .56 : .86} c="#ecfffa"/>
      })}
      {[-1,1].map(d => <g key={d} transform={'scale('+d+' 1)'}>
        <path stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".78" fill="none" d="M29 247Q112 244 169 220M187 214l9 -4"/>
        <Shine x={221} y={248} s={1.36}/>
        <Shine x={185} y={-260} s={1.2}/>
      </g>)}
    </g>
  </svg>
})

function Cloud({ x, y, s }: { x: number; y: number; s: number }) {
  const d = 'M-104 0C-135 -1 -139 -52 -88 -50C-87 -89 -46 -100 -26 -80C-7 -148 81 -117 69 -62Q106 -71 107 -36C147 -48 150 0 118 0Z'
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={d} fill="#f4d6fd"/>
    <path d={d} fill="#fff9f1" transform="translate(-4 -12)"/>
  </g>
}

export const Sky = memo(function Sky() {
  return <div className="hu-sky" aria-hidden="true">
    <svg viewBox="0 0 1300 920" preserveAspectRatio="xMidYMid slice">
      <g fill="none" opacity=".73" strokeWidth="34">
        {['#ff81bf','#ffb388','#ffe697','#8aefcd','#91d8ff','#b9a3ff'].map((c,i) =>
          <circle key={c} cx="650" cy="650" r={590 - i*32} stroke={c}/>)}
      </g>
      <Cloud x={454} y={314} s={.52}/><Cloud x={886} y={354} s={.56}/>
      <Cloud x={280} y={454} s={1.4}/><Cloud x={990} y={438} s={1.14}/>
    </svg>
    <svg className="hu-bottom" viewBox="0 0 1500 540" preserveAspectRatio="xMidYMax slice">
      <path fill="#d096e9" d="M0 61Q186 -47 346 295Q589 148 720 324Q939 123 1121 283Q1306 -44 1500 57V540H0"/>
      <path fill="#f5acde" d="M0 107Q244 80 355 363Q646 220 790 383Q902 213 1188 339Q1276 112 1500 123V540H0"/>
      <path fill="#fcdbed" d="M0 236Q209 132 405 437Q703 308 1117 428Q1240 209 1500 238V540H0"/>
      {Array.from({length:10}, (_,i) => <Cloud key={i} x={i*170} y={589} s={i===0 || i===9 ? 2.6 : 1.14 + .3*Math.cos(i*2)}/>)}
    </svg>
    {Array.from({ length: 22 }, (_,i) =>
      <svg key={i} viewBox="-20 -20 40 40" className="hu-shine" style={{ left:(i*37%99)+'%', top:(i*23%100)+'%', animationDelay:-i*.44+'s' }}>
        <Shine x={0} y={0} s={i%3 ? .81 : 1.3} c={i%2 ? '#fffffc' : '#fffbac'}/>
      </svg>)}
  </div>
})

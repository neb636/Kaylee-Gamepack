import { useId, type ReactNode } from 'react'
import { Castle, Eye, Heart, Pony, Shine, Star, SweetMark } from './Toys'

/** A two-line, screen-printed logo. The white keyline and a second impression
 *  a few points lower on the lid keep it readable over the illustration. */
export function Lettering({ words, ink, size = 50, gold = '#ffdb4b' }: { words: string[]; ink: string; size?: number; gold?: string }) {
  return <g transform="translate(150 54) rotate(-5)" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" strokeLinejoin="round" letterSpacing="-1">
    {words.map((word, i) => <g key={word} transform={`translate(0 ${i * 46})`} fontSize={size + i * 12}>
      <text y="4" stroke={ink} strokeWidth="15" fill={ink}>{word}</text>
      <text stroke="white" strokeWidth="13" fill="white">{word}</text>
      <text stroke={ink} strokeWidth="8" fill={ink} y="2">{word}</text>
      <text fill={i === 1 ? gold : 'white'}>{word}</text>
    </g>)}
  </g>
}

function Lid({ words, ink, top, bottom, children }: { words: string[]; ink: string; top: string; bottom: string; children: ReactNode }) {
  const id = useId()
  return <svg viewBox="0 0 300 340" width="100%" height="100%" aria-hidden="true">
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2=".2" y2="1">
        <stop stopColor={top}/><stop offset="1" stopColor={bottom}/>
      </linearGradient>
    </defs>
    <path fill={`url(#${id})`} d="M0 0H300V340H0Z"/>
    <g fill="#fff5c5" opacity=".22">
      {Array.from({ length: 14 }, (_, i) => <path key={i} transform={`translate(150 207) rotate(${i*360/14})`} d="M0 0L-16 -284H39Z"/>)}
    </g>
    {children}
    <Lettering words={words} ink={ink}/>
    <g fill="white">
      <Shine x={29} y={62} s={0.88}/><Shine x={269} y={114} s={1.12}/>
      <Shine x={25} y={246} s={0.8}/><Shine x={198} y={304} s={0.72}/>
    </g>
    <Star x={41} y={104} r={11} tilt={-16}/><Star x={263} y={34} r={13} tilt={12}/>
    <path d="M6 334H294V7" stroke={ink} strokeWidth="12" opacity=".16" fill="none"/>
    <path d="M6 335V4H293" stroke="white" strokeWidth="8" opacity=".4" fill="none"/>
    <rect x="10" y="10" width="280" height="320" rx="14" fill="none" stroke="white" strokeWidth="2" opacity=".48"/>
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

export function DashBox() {
  return <Lid ink="#8c267f" words={['Unicorn','Dash']} top="#b080ff" bottom="#ffb8e0">
    <Rainbow x={75} y={232} scale={0.86}/>
    <path d="M0 178Q27 155 40 196Q84 167 101 213Q179 177 207 204Q248 161 265 188Q270 150 300 157V340H0" fill="#fff0fb"/>
    <g transform="translate(196 98) scale(.69)"><Castle/></g>
    <path d="M0 264Q55 200 143 241Q229 206 300 225V340H0" fill="#ab72eb"/>
    <path d="M0 276Q76 277 146 260Q216 236 300 285V340H0" fill="#ed56aa"/>
    <path d="M-9 315Q65 286 194 304T310 298" fill="none" stroke="#ff94c4" strokeWidth="39" />
    <g transform="translate(15 118) rotate(-6 110 110) scale(1.055)"><Pony still/></g>
    <g transform="translate(244 266) rotate(15)" strokeWidth="4" stroke="#ba2975" strokeLinejoin="round">
      <path d="M-36 -19L-4 -35L34 -20V20L2 38L-36 21Z" fill="#e12d7d"/>
      <path d="M-36 -19L-4 -35L34 -20L2 -3Z" fill="#ff9cc7"/>
      <path d="M-36 -19L2 -3V38L-36 21Z" fill="#ff5292"/>
      <g fill="white" stroke="none">
        <ellipse cx="-2" cy="-19" rx="7" ry="4"/>
        {[-1,0,1].map(i => <circle key={i} cx={-17 + i*10} cy={9+i*14} r="4.5"/>)}
        <circle cx="12" cy="16" r="4"/><circle cx="25" cy="1" r="4"/>
      </g>
    </g>
    <Star x={46} y={299} r={18} tilt={-14}/><Heart x={43} y={142} r={11}/>
  </Lid>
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
export function SundaeBox() {
  return <Lid ink="#a63637" words={['Sundae','Trail']} top="#ff9c40" bottom="#ffe98a">
    <path d="M0 0H300V22Q287 66 260 34Q240 13 233 50Q221 95 202 52Q150 73 72 34Q48 25 48 57Q30 101 20 43Q19 30 0 44" fill="#9b4938"/>
    <path d="M0 189Q29 150 62 208Q110 186 179 236Q224 171 261 186Q272 151 300 151V340H0" fill="#ff92a5"/>
    <path d="M0 214Q105 263 170 221Q229 193 300 211V340H0" fill="#a8433d"/>
    <path d="M-4 231Q24 226 44 260Q88 251 112 287Q169 269 201 276Q232 237 256 241Q275 207 304 228V340H-4" fill="#fff0db"/>
    <path d="M0 266Q135 332 300 266V340H0" fill="#fb605f"/>
    <g transform="translate(145 223) rotate(9) scale(.912)"><Sundae/></g>
    <g transform="translate(238 267) rotate(14)" stroke="white" strokeWidth="5">
      <rect x="-24" y="-32" rx="7" width="48" height="64" fill="#4cd1a2" transform="rotate(-27 0 40)"/>
      <rect x="-24" y="-32" rx="7" width="48" height="64" fill="#ff548d"/>
      <g stroke="none"><SweetMark color="pink"/></g>
    </g>
    <g transform="translate(46 211) rotate(-22)"><path stroke="#fffcdb" strokeWidth="8" d="M0 0V65"/><circle r="32" fill="#f34277"/><path d="M28 6C29 -33 -21 -37 -23 -2C-24 25 12 25 14 4C17 -11 -6 -12 -6 -1" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round"/></g>
    <Star x={242} y={151} r={17} tilt={16}/><Heart x={53} y={300} r={14} fill="#ffe475"/>
  </Lid>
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

export function SlidesBox() {
  return <Lid ink="#25429e" words={['Splash','Slides']} top="#46b2fa" bottom="#67f8e2">
    <path d="M0 148Q22 117 55 140Q74 100 118 138L172 172Q197 116 235 140Q269 85 300 129V212H0" fill="#f3ffff"/>
    <g transform="translate(48 156) rotate(19)" stroke="#d2601b" strokeWidth="14">
      {[15,45,75,105].map(y=><path key={y} d={`M0 ${y}h56`} stroke="#ffad27"/>)}
      <path d="M0 -6V153M52 -6V153" strokeLinecap="round"/><path d="M-2 -6V153M50 -6V153" stroke="#ffda4a" strokeWidth="10" strokeLinecap="round"/>
    </g>
    {['#b53177','#ff578b','#ff99bf'].map((c,i)=><path key={c} d="M340 299C239 248 116 305 169 219S133 134 84 148Q60 152 58 173" fill="none" stroke={c} strokeWidth={[88,78,49][i]} strokeLinecap="round"/>)}
    <path d="M0 303Q29 231 91 269L167 257Q242 281 300 233V340H0" fill="#0097e1"/>
    <g transform="translate(180 210) rotate(13) scale(1.02)"><Duck/></g>
    <path d="M0 293Q59 327 100 286Q55 305 45 269Q42 255 70 269Q40 237 67 226Q88 219 99 258Q121 224 124 267Q171 296 218 258Q246 220 261 244Q269 258 250 274Q280 260 300 288V340H0" fill="#e3fffe"/>
    <path d="M0 307Q60 331 118 293T218 284Q269 251 300 306V340H0" fill="#32cbed"/>
    <g transform="translate(91 288) rotate(-24)" strokeWidth="18" fill="none">
      <circle r="31" stroke="#fb5c51"/><circle r="31" strokeDasharray="24.35 24.35" stroke="#fff9eb"/>
    </g>
    <Star x={263} y={157} r={17} tilt={13}/>
  </Lid>
}

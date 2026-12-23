// Printed on the boxes and cut out as the little standees. Local coordinates are
// shared so an icon on a card is the very same sweet she finds on the trail.
import type { UnicornColor } from '../list'
import type { CandyColor, Landmark } from '../rules/candy'

export function Star({ x = 0, y = 0, r = 10, fill = '#ffdc4c', edge = '#efa12f', tilt = 0 }) {
  return <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${r / 24})`}>
    <path d="M-5 -19Q0 -29 5 -19L10 -10L20 -8Q31 -6 23 2L15 10L16 20Q17 29 8 25L0 20L-9 25Q-18 29 -16 19L-15 9L-23 1Q-31 -7 -20 -9L-10 -10Z" fill={edge}/>
    <path d="M-5 -19Q0 -29 5 -19L10 -10L20 -8Q28 -7 21 0L12 7L14 17Q15 23 9 20L0 15L-10 20Q-16 23 -14 16L-12 7L-21 -1Q-28 -7 -20 -9L-10 -10Z" fill={fill}/>
    <path d="M-17 -4L-6 -7L-1 -17" stroke="#fff7bc" strokeWidth="4" strokeLinecap="round" fill="none" />
  </g>
}

export function Shine({ x, y, s = 1, c = 'white' }: { x: number; y: number; s?: number; c?: string }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} fill={c} d="M0 -14Q2 -2 11 0Q2 1 0 14Q-2 2 -11 0Q-2 -2 0 -14" />
}

export function Heart({ x = 0, y = 0, r = 10, fill = '#ff4c86' }) {
  return <g transform={`translate(${x} ${y}) scale(${r / 10})`}>
    <path d="M0 10C-22 -2 -8 -16 0 -7C8 -16 22 -2 0 10" fill={fill} />
    <path d="M-7 -3Q-6 -7 -3 -6" stroke="#fff" opacity=".8" strokeWidth="1.6" fill="none" strokeLinecap="round" />
  </g>
}

export const COATS: Record<UnicornColor, { coat: string; shade: string; mane: string; curl: string; dark: string }> = {
  pink: { coat: '#fff1f5', shade: '#ffb9d3', mane: '#ff609e', curl: '#ffacd5', dark: '#ce387f' },
  lavender: { coat: '#ebddff', shade: '#c4abff', mane: '#9460eb', curl: '#deabff', dark: '#6b43c1' },
  mint: { coat: '#c8ffef', shade: '#7edccc', mane: '#11b9ad', curl: '#97ffef', dark: '#197e94' },
  sunny: { coat: '#fff7ba', shade: '#ffd06d', mane: '#ff9143', curl: '#ffdb66', dark: '#d85639' },
}

export function Eye({ x = 0, y = 0, s = 1, lashes = false, shut = false }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} fill="#3c2346">
    {shut ? <path d="M-9 0Q0 9 9 -1" fill="none" stroke="#582950" strokeWidth="3" strokeLinecap="round" /> : <>
      {lashes && <path d="M-4 -4Q-12 -5 -12 -12Q-9 -7 -3 -9M-6 1Q-13 2 -14 -5Q-10 -1 -5 -3" />}
      <ellipse rx="8.5" ry="11" /><path d="M-6 2Q1 7 6 1Q5 10 0 9Q-6 9 -6 2" fill="#965281" />
      <circle cx="-2" cy="-4" r="3.2" fill="white"/><circle cx="3" cy="1" r="1.5" fill="white"/>
    </>}
  </g>
}

/** Bounding box 210 × 200. A little galloping foal with bent knees and a ribbon tail. */
export function Pony({ color = 'pink', asleep = false, still = false }: { color?: UnicornColor; asleep?: boolean; still?: boolean }) {
  const { coat, shade, mane, curl, dark } = COATS[color]
  return <g strokeLinejoin="round" strokeLinecap="round">
    <g className={still ? '' : 'gn-tail'}>
      <path d="M81 123C43 93 23 106 19 128Q13 155 2 151C16 180 60 174 61 148Q62 136 78 145" fill={dark}/>
      <path d="M80 122C44 90 23 104 17 130Q13 146 1 147C34 164 35 124 63 133L82 138" fill={mane}/>
      <path d="M59 130Q43 123 34 143Q22 165 4 151C23 180 45 163 48 149Q50 138 67 139" fill="#9c7bef"/>
      <path d="M78 132Q60 129 50 138Q33 157 48 168Q63 178 67 161Q55 172 54 157Q51 142 76 145" fill="#5cdfd4"/>
      <path d="M16 140Q24 100 52 114Q29 113 20 137" fill={curl}/>
    </g>
    <path d="M92 137Q130 142 115 159L91 184Q82 188 75 178Q72 174 81 166L90 157M129 128Q162 109 171 131L180 152Q181 166 167 164Q160 163 154 146L131 153" fill={shade} stroke={dark} strokeWidth="2"/>
    <path d="M80 167L93 182Q81 193 74 179Q72 174 80 167M160 155L178 147Q186 162 173 165Q165 167 160 155" fill={dark}/>
    <path d="M79 112Q92 101 110 104Q123 105 127 77L164 99L156 127Q144 167 104 166C48 166 47 122 79 112" fill={coat} stroke={dark} strokeWidth="2.4"/>
    <path d="M73 141Q104 166 142 131L159 106Q150 168 99 164Q72 162 65 144" fill={shade}/>
    <g className={still ? '' : 'gn-hoof'}>
      <path d="M82 122Q59 128 62 146L53 174Q53 187 72 187C79 186 78 168 84 159Q98 157 100 139" fill={coat} stroke={dark} strokeWidth="2.3"/>
      <path d="M54 170L76 176Q80 193 60 187Q50 185 54 170" fill={mane}/><path d="M59 175L64 177" stroke={curl} strokeWidth="3"/>
      <path d="M134 135Q138 121 155 125Q169 130 161 147L151 170Q143 178 131 168Q128 165 137 149L125 150" fill={coat} stroke={dark} strokeWidth="2.3"/>
      <path d="M134 156L154 165Q150 180 134 171Q125 168 134 156" fill={mane}/>
    </g>
    <Star x={92} y={129} r={10} tilt={12}/><Star x={106} y={122} r={4}/>
    <g className={still ? '' : 'gn-mane'}>
      <path d="M112 49Q78 51 77 75C74 98 55 86 59 76C41 99 61 115 79 112Q68 126 52 115C67 144 117 137 121 104L149 82" fill={dark}/>
      <path d="M90 75Q90 109 67 110Q92 113 102 91Q89 139 57 119C90 148 127 119 127 93L131 53" fill="#9675ef"/>
      <path d="M121 37Q89 32 82 64Q71 103 57 82Q40 107 74 110Q93 112 103 85L134 71" fill={mane}/>
      <path d="M112 49Q94 46 86 74Q79 103 58 92Q83 114 97 78Q100 65 112 63" fill={curl}/>
      <path d="M112 69Q111 116 74 126Q121 126 123 82" fill="#62e3db"/>
    </g>
    <g className={still ? '' : 'gn-pony-head'}>
      <path d="M152 46L179 16Q189 13 185 37L181 62" fill={shade} stroke={dark} strokeWidth="2"/>
      <path d="M117 47Q142 31 166 44Q186 52 188 78Q205 84 201 102C194 125 164 119 145 116Q104 114 104 80Q103 67 117 47" fill={coat} stroke={dark} strokeWidth="2.5"/>
      <path d="M112 91Q124 108 160 105L192 105Q184 123 141 113Q117 109 112 91" fill={shade}/>
      <ellipse cx="177" cy="99" rx="25" ry="18" fill={color === 'pink' ? '#ffd2df' : '#ffe0dc'} transform="rotate(-12 177 99)" />
      <ellipse cx="185" cy="92" rx="3" ry="2.4" fill="#a65f72" />
      <path d="M165 103Q170 110 179 103" fill="none" stroke="#713c65" strokeWidth="2.7"/>
      <ellipse cx="132" cy="94" rx="10" ry="5" fill="#ff819d" opacity=".8"/>
      <Eye x={143} y={78} s={1.18} lashes shut={asleep} />
      <path d="M127 48L102 23C93 18 93 58 112 68" fill={coat} stroke={dark} strokeWidth="2.3"/>
      <path d="M102 34Q102 50 113 57L117 49" fill="#ff8ca6"/>
      <path d="M147 40L169 4Q173 0 174 6L170 51" fill="#ffde57" stroke="#f38a35" strokeWidth="2.3"/>
      <path d="M155 29L171 25M162 18L172 15" stroke="#ffab30" strokeWidth="3.4"/>
      <path d="M110 53C98 25 137 18 166 38Q193 55 195 38C208 65 183 76 158 62Q137 48 130 65Q126 75 113 73Q124 68 117 60" fill={mane} stroke={dark} strokeWidth="2.3"/>
      <path d="M112 44Q126 16 165 46Q188 63 194 51Q187 68 165 56Q128 33 112 51" fill={curl}/>
      <path d="M123 36Q134 30 144 36" stroke="#fff3f6" strokeWidth="4" fill="none" />
      <Heart x={111} y={62} r={9}/>
    </g>
  </g>
}

export function Castle() {
  return <g strokeLinejoin="round">
    <path d="M77 37H84V0H80V19L103 10L84 3" fill="#ff5480"/>
    <path d="M79 4H85V41H79" fill="#ffc842"/>
    <rect x="52" y="61" width="58" height="73" rx="5" fill="#ffc1c7"/>
    <rect x="52" y="61" width="44" height="73" fill="#fff3db"/>
    <path d="M45 66L81 12L117 66Z" fill="#cb327d"/><path d="M45 66L81 12L92 66Z" fill="#ff629e"/>
    <path d="M45 67H118" stroke="#ffcc56" strokeWidth="7" strokeLinecap="round" />
    <Heart x={81} y={87} r={11}/>
    {[25,137].map(x => <g key={x} transform={`translate(${x} 0)`}>
      <rect x="-18" y="77" rx="7" width="36" height="68" fill="#ffb2bb"/><rect x="-18" y="76" rx="6" width="26" height="69" fill="#fff4df"/>
      <path d="M-23 79L0 33L23 79Z" fill="#834bcb"/><path d="M-23 79L0 33L6 79Z" fill="#b986ff"/>
      <path d="M-22 80H22" fill="none" stroke="#ffd460" strokeWidth="6" strokeLinecap="round"/>
      <rect x="-6" y="92" rx="6" width="12" height="20" fill="#8366bb"/><circle cy="33" r="5" fill="#ffce40"/>
    </g>)}
    <path d="M35 146V109H50V118H62V109H100V118H112V109H127V146Z" fill="#ffd399"/>
    <path d="M63 146V131A18 18 0 0 1 99 131V146" stroke="#ffb849" strokeWidth="5" fill="#814b96"/>
    <path d="M6 148H155" stroke="#ee91ad" strokeWidth="7" strokeLinecap="round" />
  </g>
}

export const FLAVORS: Record<CandyColor, string> = {
  pink: '#ff548d', orange: '#ff8a33', yellow: '#ffcf30', green: '#34ce83', blue: '#39aff4', purple: '#9c67f6',
}
export function SweetMark({ color, fill = 'white' }: { color: CandyColor; fill?: string }) {
  switch (color) {
    case 'pink': return <Heart fill={fill} r={15}/>
    case 'orange': return <Star fill={fill} r={13} edge={fill}/>
    case 'yellow': return <path fill={fill} d="M0 -16C-34 25 34 25 0 -16"/>
    case 'green': return <path fill={fill} fillRule="evenodd" d="M-9 11Q-21 -9 13 -13Q16 18 -7 13L5 -4Z"/>
    case 'blue': return <path fill={fill} d="M6 -14A15 15 0 1 0 14 7Q-4 9 6 -14"/>
    case 'purple': return <g fill={fill}>{[0,72,144,216,288].map(a => <ellipse key={a} transform={`rotate(${a})`} cy="-8" rx="6" ry="7"/>)}</g>
  }
}

export function Sweet({ kind }: { kind: Landmark }) {
  switch (kind) {
    case 'lollipop': return <g transform="rotate(24)" strokeLinecap="round">
      <path d="M0 -2V27" stroke="#994760" strokeWidth="9"/><path d="M0 -2V25" stroke="#fff5d9" strokeWidth="6"/>
      <circle cy="-8" r="21" fill="#ff4e88" stroke="#b93260" strokeWidth="2"/>
      <path d="M18 -8C16 -27 -9 -31 -16 -15Q-21 5 -3 7C14 9 13 -19 0 -18Q-12 -16 -8 -6Q-5 0 2 -6" fill="none" stroke="#fff3d7" strokeWidth="5"/>
    </g>
    case 'gumdrop': return <g stroke="#ab386a" strokeWidth="1.4">
      {['#ff4c8c','#ffc941','#44dc99'].map((c,i) => <g key={c} transform={`translate(${[0,-10,9][i]} ${[-10,5,9][i]})`}>
        <path d="M-12 6Q-11 -14 0 -13Q11 -14 12 6C13 14 -13 14 -12 6" fill={c}/>
        <path d="M-7 -2L-5 -6M0 -5L1 -6M5 1H6" stroke="#fffff3" strokeWidth="3" strokeLinecap="round"/>
      </g>)}
    </g>
    case 'icecream': return <g>
      <path d="M-15 -3L-3 25Q0 31 3 25L15 -3" fill="#ffb34e" stroke="#b95841" strokeWidth="2"/>
      <path d="M-8 2L4 15M10 2L-3 15" stroke="#cf7434" strokeWidth="2"/>
      <path d="M-17 -10A17 17 0 0 1 17 -10C24 -1 16 4 10 0Q5 -3 3 2Q-4 9 -9 0C-18 6 -23 -4 -17 -10" fill="#ff86b4" stroke="#d6386f" strokeWidth="2"/>
      <path d="M-10 -13Q-9 -19 -4 -20" stroke="white" strokeLinecap="round" strokeWidth="4" fill="none"/>
    </g>
    case 'chocolate': return <g transform="rotate(25)">
      <rect x="-17" y="-25" width="34" height="49" rx="4" fill="#693447" />
      {[0,1,2,3].map(i => <g key={i} transform={`translate(${i%2 * 15 - 14} ${Math.floor(i/2)*15 - 22})`}>
        <rect rx="2" width="13" height="13" fill="#aa5a3e"/><path d="M2 10V2H11" stroke="#de8a55" strokeWidth="2" fill="none"/>
      </g>)}
      <path d="M-19 0L-7 5L-4 1L17 -3V25H-19" fill="#e53664"/><path d="M-19 -2L-7 3L0 0L17 -5" fill="none" stroke="white" strokeWidth="4"/><Heart x={-1} y={14} fill="#fff099" r={7}/>
    </g>
  }
}

// After a pause a little glove presses the toy or traces one move, then gets
// out of the way. Its fingertip is the origin of its parent's animation.
export function Glove() {
  return <svg viewBox="0 0 88 100" overflow="visible" aria-hidden="true" className="gn-glove">
    <g stroke="#853d75" strokeWidth="4" strokeLinejoin="round" transform="rotate(-24)">
      <path fill="#fffff7" d="M-9 44V9C-9 -4 9 -4 9 9V34C12 25 24 28 25 36C30 28 41 33 42 40C53 33 60 45 58 55Q57 72 48 85H2L-22 53C-34 37 -20 30 -9 44Z"/>
      <path d="M-7 47L-4 52M9 33V41M25 35V43M42 39V46" fill="none" strokeLinecap="round"/>
      <rect x="-2" y="80" width="54" height="17" rx="7" fill="#f75298"/>
      <Heart x={25} y={89} r={6} fill="white"/>
    </g>
  </svg>
}

import { forwardRef } from 'react'
import { bell, setT, usePuppet, type PuppetHandle } from '../../../../../../../sdk'
import type { CousinId } from '../list'
import { Eye, Heart, Star } from './Toys'

export const TINT = { bb: '#ff75a8', gan: '#4ca8fa', ken: '#3ecbad' }

// The cousins look over the edge of the table. Face parts stay on the head, paws
// have their own shoulders, and the brim, ears and glasses turn with the head.
export const Friend = forwardRef<PuppetHandle, { who: CousinId; className?: string }>(function Friend({ who, className }, ref) {
  const bb = who === 'bb'
  const cap = who === 'gan'
  const coat = bb ? '#9a97cb' : '#ff9940'
  const edge = bb ? '#675385' : '#af4830'
  const shirt = TINT[who]
  const { svg, part } = usePuppet<'face' | 'eyes' | 'mouth' | 'arm' | 'left' | 'right'>(ref, {
    voice: who + 'play', eyes: [90, 89], actions: { wave: 0.94, cheer: 1.3, roll: .67, ride: .82, snooze: 1.2 },
    frame: (f, p) => {
      const beat = bell(f.p)
      const roll = f.action === 'roll' ? beat : 0
      const nap = f.action === 'snooze' ? Math.min(1, beat*2) : 0
      const slide = f.action === 'ride' ? beat * Math.sin(f.p * Math.PI * 2) : 0
      const wave = f.action && !roll && !nap ? beat : 0
      const blink = f.blink * (1 - nap * .97)
      const tilt = Math.sin(f.t * 2.6) * 1.2 + f.look.x * 3.5 + (cap ? -1 : 1) * wave * 10 + roll * 12 + nap * 15 + slide * 18
      const jump = f.action === 'cheer' ? 12 * Math.abs(Math.sin(f.p * Math.PI * 3)) : wave * 6
      setT(p.face, `translate(0 ${-jump + roll * 6 + nap * 8 + 1.6 * Math.sin(f.t * 3) - 3 * f.mouth}) rotate(${tilt} 90 120)`)
      setT(p.eyes, `translate(${f.look.x * 3 + roll * 4} ${f.look.y * 2 + roll * 3 + (1 - blink) * 86}) scale(1 ${blink})`)
      const m = 0.23 + f.mouth * 0.85 + wave * 0.4
      setT(p.mouth, `translate(0 ${(1 - m) * 111}) scale(1 ${m})`)
      setT(p.arm, `rotate(${wave * (94 + 28 * Math.sin(f.p * Math.PI * 6)) + f.mouth * 16 + roll * 74} 131 143)`)
      for (const side of [-1, 1]) setT(side === -1 ? p.left : p.right, `rotate(${side * (-f.mouth * 6 + wave * 10 + 3 * Math.sin(f.t * 2.5))} ${90 + side * 42} 62)`)
    },
  })
  return <svg ref={svg} className={className} viewBox="0 0 180 170" overflow="visible" aria-hidden="true">
    <path d="M28 158Q31 116 90 116Q149 116 152 158" fill={shirt} stroke={edge} strokeWidth="4"/>
    <path d="M64 125Q90 170 114 125" fill="#fff0e2" stroke={edge} strokeWidth="3"/>
    <g ref={part('face')} strokeLinecap="round" strokeLinejoin="round">
      {[-1, 1].map(s => <g key={s} ref={part(s === -1 ? 'left' : 'right')}>
        <g transform={`translate(90 0) scale(${s} 1)`}>
          {bb ? <>
            <path d="M47 72Q71 65 84 79Q76 106 54 90" fill={coat} stroke={edge} strokeWidth="4"/>
            <path d="M60 78Q71 75 77 81Q67 94 60 82" fill="#f89fb5"/>
            <path d="M37 53Q65 54 69 29Q71 24 74 32Q86 62 51 76" fill="#ffe9b6" stroke={edge} strokeWidth="4"/>
            <path d="M53 57Q71 50 70 37" stroke="white" strokeWidth="4" fill="none"/>
          </> : <>
            <path d="M12 47Q34 25 53 19Q62 17 64 27Q70 51 57 75" fill={coat} stroke={edge} strokeWidth="4"/>
            <path d="M32 48Q43 34 55 30Q58 50 50 61Z" fill="#ff7271"/>
          </>}
        </g>
      </g>)}
      <path d="M27 86C25 51 54 30 90 30C126 30 155 51 153 86Q166 135 90 137Q14 135 27 86" fill={coat} stroke={edge} strokeWidth="4"/>
      <path d="M31 86C36 105 57 118 90 117Q138 116 151 85Q161 132 90 135Q22 130 31 86" fill={bb ? '#8581ba' : '#ed6c32'}/>
      {!bb && <path d="M29 85Q40 76 57 85Q76 97 90 94C113 96 133 70 151 85Q156 130 90 135Q24 132 29 85" fill="#fff1d9"/>}
      {bb ? <>
        <path d="M59 51Q49 31 76 29Q88 15 104 28Q125 28 121 47Q103 34 87 45Q72 39 59 51" fill="#726ba4"/>
        <g transform="translate(50 44) rotate(-25)" stroke="#ba386c" strokeWidth="3">
          <path d="M0 0Q-29 -27 -23 5Q-24 26 0 9Q22 25 24 6Q31 -24 0 0" fill="#ff579a"/>
          <circle cy="4" r="8" fill="#ff98ba"/>
        </g>
        <ellipse cx="90" cy="109" rx="37" ry="23" fill="#e0d7f0"/>
        <ellipse cx="90" cy="103" rx="32" ry="15" fill="#f5dff1"/>
        {[-1,1].map(s => <ellipse key={s} cx={90+14*s} cy="103" rx="4" ry="3.6" fill="#654270"/>)}
      </> : <>
        <path d="M80 99Q90 94 100 99Q102 105 90 109Q78 105 80 99" fill="#45273d"/>
        <path d="M85 100H89" stroke="#fff" strokeWidth="2.8"/>
        {cap ? <g>
          <path d="M32 60Q34 15 82 15Q130 15 140 54Q97 46 32 60" fill="#489eff" stroke="#345098" strokeWidth="4"/>
          <path d="M90 17Q65 17 62 52L102 50Q105 20 90 17" fill="#6dc6ff"/>
          <ellipse cx="82" cy="16" rx="9" ry="5" fill="#2d61bc"/>
          <path d="M32 57Q98 35 156 50Q179 60 132 64Q77 50 32 61Z" fill="#3268cc" stroke="#345098" strokeWidth="4"/>
          <Star x={84} y={34} r={10} tilt={-12} />
        </g> : <path d="M66 46Q68 19 87 30Q95 13 106 33Q118 31 118 43Q107 37 98 47Q81 34 66 46" fill="#eb7433"/>}
      </>}
      {[-1, 1].map(s => <g key={s} transform={`translate(90 0) scale(${s} 1)`}>
        <path d="M20 66Q28 59 36 65" fill="none" stroke={edge} strokeWidth="3.8"/>
        <ellipse cx="44" cy="102" rx="10" ry="5" fill="#ff7995" opacity=".74"/>
      </g>)}
      <g ref={part('eyes')}>
        <Eye x={62} y={85} s={1.21} lashes={bb}/>
        <g transform="translate(180 0) scale(-1 1)"><Eye x={62} y={85} s={1.21} lashes={bb}/></g>
      </g>
      {who === 'ken' && <g stroke="#126671" strokeWidth="5" fill="none">
        <path d="M83 85Q90 80 97 85M25 81H41M138 81H155"/>
        {[62,118].map(x => <g key={x}>
          <circle cx={x} cy="85" r="21.5"/><circle cx={x} cy="85" r="21.5" strokeWidth="2" stroke="#4ccdb2"/>
          <path d={`M${x-14} 79l6 -7`} stroke="#fff" strokeWidth="3"/>
        </g>)}
      </g>}
      <g ref={part('mouth')}>
        <path d="M78 111Q90 115 102 111Q100 128 90 128Q80 128 78 111" fill="#632645"/>
        <path d="M83 122Q90 116 97 122Q90 132 83 122" fill="#ff7187"/>
      </g>
      <path d="M79 111Q90 119 101 111" stroke="#562c4b" strokeWidth="3" fill="none"/>
    </g>
    <g fill={coat} stroke={edge} strokeWidth="3">
      <ellipse cx="45" cy="147" rx="16" ry="13"/>
      <g ref={part('arm')}><path d="M123 147C111 132 139 126 148 142Q156 163 131 159Q123 159 123 147Z"/></g>
    </g>
    <Heart x={90} y={148} r={7} fill="#fff8dc"/>
  </svg>
})

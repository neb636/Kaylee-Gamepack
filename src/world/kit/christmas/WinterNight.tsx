// The far side of the snowbank. Only the hills stretch to fit. The moon, tree ornaments
// and cottages are drawn at the same scale in both axes, anchored to the edges of the stage.
import { memo, useId, useRef } from 'react'
import { useElementSize } from '../../../sdk/hooks'
import { clamp } from '../../../sdk/math'
import './winter-night.css'

// Stable speckles, even if the stage turns or the lights switch on.
function fleck(i: number) {
  const n = Math.sin(i * 137.2 + 9.3) * 43071
  return n - Math.floor(n)
}

function Sky({ id, w }: { id: string; w: number }) {
  return (
    <>
      <defs>
        <linearGradient id={id + 'sky'} x2="0" y2="1">
          <stop stopColor="#191550" />
          <stop offset=".19" stopColor="#3553b8" />
          <stop offset=".36" stopColor="#a885ea" />
          <stop offset=".49" stopColor="#ffa9cf" />
          <stop offset=".55" stopColor="#ffdebd" />
        </linearGradient>
        <linearGradient id={id + 'ribbon'} x2="0" y2="1">
          <stop stopColor="#4ce5ff" stopOpacity="0" />
          <stop offset=".55" stopColor="#63ffff" stopOpacity=".13" />
          <stop offset="1" stopColor="#7cffec" stopOpacity=".68" />
        </linearGradient>
        <linearGradient id={id + 'silk'} x2="0" y2="1">
          <stop stopColor="#c09bff" stopOpacity="0" />
          <stop offset="1" stopColor="#e7adff" stopOpacity=".46" />
        </linearGradient>
        <path id={id + 'glint'} d="M0-13Q1-1 9 0Q1 1 0 13Q-1 1-9 0Q-1-1 0-13Z" />
      </defs>
      <g transform={`scale(${w / 1600} 1)`}>
        <rect width="1600" height="1000" fill={`url(#${id}sky)`} />
        {/* Folds in the northern lights. */}
        <path d="M0-90H1600V26C1410 0 1250 308 950 191S290 345 0 178Z" fill={`url(#${id}silk)`} />
        <g fill={`url(#${id}ribbon)`}>
          <path opacity=".3" d="M33-87L72 142L69-87ZM98-87L116 155L131-87ZM169-87L195 194L203-87ZM361-87L348 210L396-87ZM447-87L440 197L485-87ZM489-87L478 198L500-87ZM530-87L516 182L553-87ZM1307-87L1249 197L1340-87ZM1353-87L1280 187L1370-87ZM1457-87L1382 141L1499-87Z" />
          <path d="M0-65H1230C1180 49 1130 280 866 185S447 399 0 110Z" />
          <path opacity=".31" d="M0-55H1245Q1140 310 890 197C689 106 478 407 0 144Z" />
          <path d="M868 174C1170 282 1170-150 1600-164V51C1389 120 1263 353 868 174Z" />
        </g>
      </g>
      <g fill="#fffbdc">
        {Array.from({ length: Math.ceil(w / 11) }, (_, i) => (
          <circle key={i} cx={fleck(i) * w} cy={fleck(i + 500) * 370} r={fleck(i + 1000) * 1.9 + 0.6} opacity={0.35 + fleck(i + 91) * 0.65} />
        ))}
        {[[.073,157], [.135,105], [.26,250], [.32,55], [.565,91], [.72,146], [.82,79], [.915,209], [.851,295]].map(([x,y]) =>
          <use key={x} href={'#' + id + 'glint'} transform={`translate(${x * w} ${y}) scale(${.5 + fleck(y) * .8})`} />
        )}
      </g>
      <g transform={`translate(${w * .204} 166) scale(${clamp(w / 980, .68, 1)})`}>
        <circle r="156" fill={`url(#${id}glow)`} opacity=".44" />
        <path d="M0-49A50 50 0 1 0 47 17A43 43 0 0 1 0-49Z" fill="#ffe48c" />
        <path d="M0-49A47 47 0 1 0 47 17A43 43 0 0 1 0-49Z" fill="#fffddb" />
        <use href={'#' + id + 'glint'} x="28" y="-18" fill="#fffbac" />
      </g>
    </>
  )
}

function Hills({ id, w }: { id: string; w: number }) {
  const range = Math.min(w * 1.45, Math.max(w, 1120))
  return (
    <>
      <g transform={`translate(${(w - range) / 2} 0) scale(${range / 1600} 1)`}>
        <path d="M0 331Q172 422 236 363T342 373L490 475L730 421L1050 489L1210 357Q1250 316 1294 369T1409 389T1600 305V602H0Z" fill="#9a89dc" />
        <path d="M0 435L122 332Q135 319 150 337L212 399Q245 439 283 449L405 322Q427 302 450 329Q628 521 740 440L1020 543L1120 401Q1130 386 1161 408L1235 460L1374 322Q1396 297 1420 322L1600 472V604H0Z" fill="#726fc7" />
        <path d="M0 435L122 332Q135 319 150 337L212 399L158 365L174 399L132 353L87 410L102 376Z M283 449L405 322Q427 302 450 329L493 377L432 342L456 398L416 355L341 460L362 392Z M1235 460L1374 322Q1396 297 1420 322L1497 386L1412 342L1424 384L1391 350L1322 437L1348 376Z" fill="#e0c7ff" />
        <path d="M0 413Q210 499 316 466T690 508L1040 500Q1170 426 1311 454T1600 395V630H0Z" fill="#645cb3" />
      </g>
      <g fill="#474c9a">
        <rect y="508" width={w} height="102" />
        <path id={id + 'pine'} d="M-14 0L-8-13L-17-10L-6-33L-12-29L-4-49L-8-46L0-73L8-46L4-49L12-29L6-33L17-10L8-13L14 0Z" />
        {Array.from({ length: Math.ceil(w / 16) }, (_, i) =>
          <use key={i} href={'#' + id + 'pine'} transform={`translate(${16 * i} ${541 + 13 * Math.cos(i * .3)}) scale(${.7 + fleck(i) * 1.1})`} />
        )}
      </g>
      <path d={`M0 496q${w * .24} 58 ${w * .58} 13T${w} 523V690H0Z`} fill="#afaeef" />
    </>
  )
}

// Village cottage, centered on the foot of its front door.
function Cottage({ id, lit }: { id: string; lit: boolean }) {
  return (
    <g id={id + 'cottage'}>
      <ellipse rx="72" ry="6" fill="#716ac2" opacity=".48" />
      <path d="M39-95q-10-8-1-18t-6-18q27 4 15 19t-1 18" fill="#fff" opacity=".45" />
      <path d="M31-63v-39h19v53" fill="#55519a" />
      <rect x="27" y="-107" width="27" height="11" rx="5.5" fill="#eeeafc" />
      <path d="M-60 0V-56L0-110L60-56V0Z" />
      <path d="M-60-36L0-86L60-36V-56L0-110L-60-56Z" fill="#382c73" opacity=".55" />
      <path d="M-71-46L0-109L71-46" stroke="#664682" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M-73-55L0-118L73-55" stroke="#e6edff" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M-73-59L0-122L73-59" stroke="#fff9fe" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M-11 0v-27a11 11 0 0 1 22 0V0" fill="#3e3774" />
      <circle cy="-64" r="15" fill="#423676" />
      <circle cy="-64" r="12" fill={lit ? '#ffffbd' : '#ffae7d'} />
      <path d="M0-76v24M-12-64h24" stroke="#995182" strokeWidth="3" />
      {[-36,36].map(x =>
        <g key={x} transform={`translate(${x} -28)`}>
          <rect x="-13" y="-16" width="26" height="32" rx="6" fill="#4b3d7b" />
          <rect x="-10" y="-13" width="20" height="26" rx="3" fill="#ffbf64" />
          <path d="M0-13v26M-11-2h22" stroke="#a46175" strokeWidth="3" />
          <rect x="-15" y="14" width="30" height="5" rx="2.5" fill="#d0dbff" />
          <circle r="42" fill={`url(#${id}glow)`} opacity={lit ? '1' : '.65'} />
        </g>
      )}
    </g>
  )
}

function Fir({ id, lit }: { id: string; lit: boolean }) {
  return (
    <g id={id + 'fir'}>
      <ellipse rx="83" ry="11" fill="#6f82d5" opacity=".42" />
      <path d="M-13 0h26l-3-49h-20z" fill="#483872" />
      <path d="M-13-16L-6-19V0H-13Z" fill="#826095" />
      <path d="M-28 4Q-16-7-8-3Q0-9 19-2Q24-4 29 2Q1 8-28 4" fill="#dfedff" />
      {/* A scallop of snow on each tier of branches. */}
      {[[0,1], [-50,.88], [-95,.69], [-139,.51]].map(([y,s]) =>
        <g key={y} transform={`translate(0 ${y}) scale(${s} 1)`}>
          <path d="M0-124Q-48-65-79-42Q-110-7-46-23Q-37-3 9-19Q50-7 55-26Q113-16 74-44Q31-82 0-124Z" fill="#163f7c" />
          <path d="M0-124Q-48-65-79-42Q-113-13-53-30Q-29-20-5-36Q14-28 38-34Q15-71 0-124Z" fill="#087d8c" />
          <path d="M-4-133Q-43-78-80-54C-101-36-77-21-54-36Q-43-23-15-38Q8-22 30-41Q52-28 66-42C84-25 106-48 79-61Q30-85 8-133Q3-139-4-133Z" fill="#91b4f3" />
          <path d="M-4-133Q-43-78-80-54Q-100-32-64-41Q-44-35-21-54Q-1-36 31-60Q58-49 75-61Q30-85 8-133Q3-139-4-133Z" fill="#d6f3ff" />
          <path d="M-62-54Q-25-79-5-118Q-24-68-62-54" fill="#fff" />
        </g>
      )}
      <path d="M-38-183Q0-149 39-185M-54-144Q0-97 52-148M-70-97Q0-41 73-101M-82-46Q0 0 84-49" fill="none" stroke="#243675" strokeWidth="2.4" />
      {[
        [-30,-175], [1,-165], [31,-177], [-47,-137], [-18,-123], [17,-123], [43,-138],
        [-59,-89], [-24,-73], [9,-71], [38,-80], [62,-93],
        [-72,-43], [-46,-31], [-14,-25], [21,-26], [52,-34], [76,-47],
      ].map(([x,y],i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          {(lit || i % 3 === 1) && <circle r="23" fill={`url(#${id}glow)`} opacity=".85" />}
          <circle r={lit ? 6 : 5} fill={['#ff658b','#ffe57e','#5ff7ed','#fff1b0'][i % 4]} />
          <circle cx="-1" cy="-1.6" r={lit ? 3.6 : 2} fill="#fff9dd" />
        </g>
      ))}
      {[[-15,-185], [30,-147], [-41,-106], [50,-52], [-14,-54]].map(([x,y],i) =>
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect x="-2" y="-10" width="4" height="7" rx="1" fill="#fbc36a" />
          <circle r="7" fill={['#d9437c','#f99d40','#9753cd'][i%3]} />
          <circle cx="-1" cy="-1.5" r="5.5" fill={['#ff7793','#ffcf51','#d397ef'][i%3]} />
          <ellipse cx="-3" cy="-3" rx="2.1" ry="1.6" fill="#fff9cd" />
        </g>
      )}
      {lit &&
        <g transform="translate(0 -277)">
          <circle r="72" fill={`url(#${id}glow)`} />
          <path d="M0-22L7-7L23-6L11 5L14 20L0 12L-14 20L-11 5L-23-6L-7-7Z" stroke="#ffcc58" strokeWidth="4" strokeLinejoin="round" fill="#fff495" />
        </g>
      }
    </g>
  )
}

function Village({ id, w, lit }: { id: string; w: number; lit: boolean }) {
  const s = clamp(w / 1350, .58, 1.12)
  return (
    <>
      <defs>
        <Cottage id={id} lit={lit} />
        <Fir id={id} lit={lit} />
        <linearGradient id={id + 'snow'} x2="0" y2="1">
          <stop stopColor="#f0faff" />
          <stop offset=".35" stopColor="#c6e7ff" />
          <stop offset="1" stopColor="#9eacf4" />
        </linearGradient>
      </defs>
      {[[.078,560,.66], [.278,543,.79], [.692,536,.62], [.914,545,.91], [.156,597,1], [.80,573,1.12]].map(([x,y,k],i) =>
        <use key={i} href={'#' + id + 'cottage'} fill={['#8d73c1','#775ca8','#5d75ba','#b25b96','#b95787','#7557ac'][i]} transform={`translate(${w * x} ${y}) scale(${s * k})`} />
      )}
      <path d={`M0 585Q${w * .32} 646 ${w * .56} 591T${w} 624V679H0Z`} fill="#cad6ff" />
      <path d={`M0 637Q${w * .14} 554 ${w / 2} 632T${w} 581V680H0Z`} fill="#99b6f7" />
      <use href={'#' + id + 'fir'} transform={`translate(${w * .25} 640) scale(${s * .76})`} />
      <use href={'#' + id + 'fir'} transform={`translate(${w * .89} 620) scale(${s * .79})`} />
      <path d={`M0 604Q${w * .47} 713 ${w} 612V1000H0Z`} fill={`url(#${id}snow)`} />
      <path d={`M0 726q${w * .4} -61 ${w * .72} 5T${w} 724V1000H0Z`} fill="#ecfaff" opacity=".64" />
      <use href={'#' + id + 'fir'} transform={`translate(${w * .034} 689) scale(${1.36 * s})`} />
      <use href={'#' + id + 'fir'} transform={`translate(${w * .964} 692) scale(${1.54 * s})`} />
      <g fill="white">
        {[[.066,751], [.168,683], [.242,774], [.756,705], [.88,768], [.944,733]].map(([x,y]) =>
          <use key={x} href={'#' + id + 'glint'} transform={`translate(${x * w} ${y}) scale(${.7 + fleck(y) * .65})`} />
        )}
        {Array.from({ length: Math.ceil(w / 28) }, (_, i) => (
          <ellipse key={i} cx={fleck(i) * w} cy={683 + fleck(i + 22) * 250} rx={fleck(i + 87) * 14 + 3} ry="2.4" opacity=".66" />
        ))}
      </g>
    </>
  )
}

// Two staggered sheets of snow. Repeating identical halves lets the whole sheet move as a
// single layer without animating individual flakes or repainting the village.
function Snow({ w, near }: { w: number; near: boolean }) {
  const id = useId()
  const size = near ? 4.5 : 2.4
  return (
    <svg viewBox={`0 0 ${w} 2000`} className="winter-night-snow" style={{ animationDuration: near ? '14s' : '26s', animationDelay: near ? '-3s' : '-9s' }}>
      <g id={id} fill="white">
        {Array.from({ length: Math.ceil(w / (near ? 26 : 14)) }, (_, i) => (
          <circle key={i} cx={fleck(i + size) * w} cy={fleck(i + 33) * 1000} r={(fleck(i + 20) + .5) * size} opacity={.42 + fleck(i + 50) * .56} />
        ))}
      </g>
      <use href={'#' + id} y="1000" />
    </svg>
  )
}

export const WinterNight = memo(function WinterNight({ lit }: { lit: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const { width, height } = useElementSize(root)
  const id = useId()
  const w = width && height ? 1000 * width / height : 1400
  return (
    <div aria-hidden ref={root} style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', background: '#282477' }}>
      <svg viewBox={`0 0 ${w} 1000`} preserveAspectRatio="none" width="100%" height="100%">
        <defs>
          <radialGradient id={id + 'glow'}>
            <stop stopColor="#fffac1" />
            <stop offset=".42" stopColor="#ffdb83" stopOpacity=".53" />
            <stop offset="1" stopColor="#ffd48e" stopOpacity="0" />
          </radialGradient>
        </defs>
        <Sky id={id} w={w} />
        <Hills id={id} w={w} />
        <Village id={id} w={w} lit={lit} />
      </svg>
      <Snow w={w} near={false} />
      <Snow w={w} near />
    </div>
  )
})

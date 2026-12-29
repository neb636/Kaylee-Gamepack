// A mouth that can do what a mouth does. Each frame the upper and the lower lip are worked out as two curves of their
// own (either corner anywhere, open round or wide, pressed, trembling, a cat's "w"), and the shader draws them on the
// skin of the muzzle: the lips' line, thinner at its ends; the dark inside; both rows of teeth, which can meet in a
// nervous grin; a tongue lying in it or poking out while someone concentrates; the soft shadow under the lower lip.
import { Mesh, MeshToonMaterial, Vector2, Vector4, type BufferGeometry, type Group, type Vector3 } from 'three'
import { clamp, lerp } from '../../../../sdk/math'
import type { Bag } from '../../dispose'
import { toonGradient } from '../../toon'
import { skin } from '../eyes'

/** Distances in mouth units (FleshPlan.lips.size), 0..1 for the rest. */
export interface Mouth {
  /** Half its width, and how far each corner is lifted. */
  half: number
  curlL: number
  curlR: number
  /** How far the upper lip is up and the lower one down in the middle. */
  up: number
  down: number
  /** 0 round .. 1 a wide flat-topped grin. */
  grin: number
  /** The "w" of an animal's lip, and the line up to its nose. */
  cat: number
  split: number
  /** Trembling. */
  wave: number
  /** The upper teeth showing, and both rows shut together. */
  teeth: number
  grit: number
  /** The tongue in the mouth raised, and its tip out at `pokeAt` (-1 .. 1 across). */
  tongue: number
  poke: number
  pokeAt: number
  /** Lips pressed together: the line thins. */
  press: number
  /** Moves the whole mouth to a side. */
  shift: number
}
export const shutMouth = (): Mouth => ({ half: 0.18, curlL: 0.06, curlR: 0.06, up: 0, down: 0, grin: 0, cat: 0, split: 0, wave: 0, teeth: 0, grit: 0, tongue: 0, poke: 0, pokeAt: 0, press: 0, shift: 0 })

const STEPS = 18
/** How far the painted patch reaches from the middle of the mouth, and how far below it the patch is centred. */
const REACH = 0.5
const DROP = 0.1

const LIPS = /* glsl */ `
  vec2 p = ( vUv - 0.5 ) * ${(2 * REACH).toFixed(2)} - vec2( 0.0, ${DROP.toFixed(2)} );
  float dUp = 9.0, dLow = 9.0, yUp = uUp[0].y, yLow = uLow[0].y, across = -1.0;
  vec2 left = uUp[0], right = uUp[${STEPS}];
  for ( int i = 0; i < ${STEPS}; i ++ ) {
    vec2 a = uUp[i], b = uUp[i + 1], ab = b - a, ap = p - a;
    dUp = min( dUp, length( ap - ab * clamp( dot( ap, ab ) / dot( ab, ab ), 0.0, 1.0 ) ) );
    vec2 c = uLow[i], e = uLow[i + 1], ce = e - c, cp = p - c;
    dLow = min( dLow, length( cp - ce * clamp( dot( cp, ce ) / dot( ce, ce ), 0.0, 1.0 ) ) );
    if ( p.x >= a.x && p.x < b.x ) {
      float t = ( p.x - a.x ) / ( b.x - a.x );
      yUp = mix( a.y, b.y, t );
      yLow = mix( c.y, e.y, t );
      across = 1.0;
    }
  }
  float inside = across > 0.0 && p.y < yUp && p.y > yLow ? 1.0 : 0.0;
  float d = mix( 1.0, - 1.0, inside ) * min( dUp, dLow );
  float gape = max( 0.0, uUp[${STEPS / 2}].y - uLow[${STEPS / 2}].y );
  // An open mouth has round corners.
  float opened = smoothstep( 0.004, 0.03, gape );
  d -= 0.026 * smoothstep( 0.03, 0.14, gape );
  float half1 = 0.5 * ( right.x - left.x );
  float s = clamp( ( p.x - 0.5 * ( left.x + right.x ) ) / half1, -1.0, 1.0 );
  float aa = clamp( fwidth( p.y ) + fwidth( p.x ), 0.002, 0.03 ) * 0.7;

  // The line of the lips tapers to its corners.
  float line = uTouch.x * mix( 0.5, 1.0, 1.0 - s * s * s * s ) * ( 1.0 - 0.35 * uTouch.y );
  float edge = 1.0 - smoothstep( line - aa, line + aa, d );
  // The groove up to the nose.
  float groove = length( vec2( p.x - 0.5 * ( left.x + right.x ), p.y - clamp( p.y, uUp[${STEPS / 2}].y, uUp[${STEPS / 2}].y + uTouch.z ) ) );
  groove = uTouch.z > 0.002 ? 1.0 - smoothstep( line * 0.62 - aa, line * 0.62 + aa, groove ) : 0.0;
  vec3 ink = vec3( 0.075, 0.012, 0.024 );

  // Inside: deep at the top, warmer toward the lower lip.
  float deep = smoothstep( yLow, yUp + 0.001, p.y );
  vec3 cave = mix( vec3( 0.36, 0.04, 0.08 ), vec3( 0.12, 0.01, 0.03 ), smoothstep( 0.05, 0.8, deep ) );
  // The tongue: a soft mound with a crease down the middle.
  float mid = 0.5 * ( left.x + right.x );
  float round1 = sqrt( max( 0.0, 1.0 - s * s / 0.5 ) );
  float mound = yLow + min( 0.1, gape * ( 0.24 + 0.2 * uTongue.x ) ) * round1;
  float on = smoothstep( - aa, aa, mound - p.y ) * smoothstep( 0.02, 0.06, gape ) * smoothstep( 0.0, 0.25, round1 );
  vec3 pink = mix( vec3( 0.95, 0.36, 0.42 ), vec3( 0.8, 0.19, 0.27 ), smoothstep( 0.0, 0.09, mound - p.y ) );
  pink = mix( pink, vec3( 1.0, 0.5, 0.52 ), 0.55 * smoothstep( 0.03, 0.008, abs( mound - p.y - 0.018 ) ) * ( 1.0 - s * s ) );
  pink *= 1.0 - 0.13 * exp( - pow( ( p.x - mid ) / 0.012, 2.0 ) );
  cave = mix( cave, pink, on );
  // Teeth follow the upper lip (and the lower one when they meet), rounded off before the corners.
  float corner = 1.0 - smoothstep( 0.72, 0.9, abs( s ) );
  float upper = uTeeth.x * min( 0.062, 0.52 * gape ) * sqrt( max( 0.0, 1.0 - 0.8 * s * s ) );
  float bite = smoothstep( - aa, aa, p.y - ( yUp - upper ) ) * corner * smoothstep( 0.012, 0.03, upper );
  float meet = mix( yLow, yUp, 0.5 );
  bite = max( bite, uTeeth.y * smoothstep( 1.0, 0.86, abs( s ) ) );
  vec3 white = vec3( 1.0, 0.97, 0.93 ) * mix( 0.8, 1.0, smoothstep( 0.0, 0.035, yUp - p.y ) );
  float seam = uTeeth.y * ( 1.0 - smoothstep( 0.003, 0.006 + aa, abs( p.y - meet ) ) );
  float gaps = uTeeth.y * ( 1.0 - smoothstep( 0.02, 0.05 + 3.0 * aa / max( half1, 0.05 ), abs( fract( s * 2.5 ) - 0.5 ) ) );
  white = mix( white, vec3( 0.52, 0.3, 0.34 ), max( 0.75 * seam, 0.3 * gaps ) );
  cave = mix( cave, white, bite );
  // Both lips shade what's just behind them.
  cave *= mix( 0.55, 1.0, smoothstep( 0.0, 0.03, dUp ) );

  float hole = max( inside, step( 0.05, gape ) ) * smoothstep( 0.0, aa * 2.0, - d ) * opened;
  vec3 mouth = mix( ink, cave, hole );
  float alpha = max( edge, groove );

  // The tip of the tongue out over the lower lip.
  if ( uTongue.y > 0.01 ) {
    float at = mid + uTongue.z * half1 * 0.6;
    float lip = mix( uLow[${STEPS / 2}].y, yLow, step( 0.0, across ) );
    vec2 tip = vec2( p.x - at, p.y - lip );
    float len = 0.085 * uTongue.y, wide = 0.05;
    float t = length( vec2( tip.x, tip.y - clamp( tip.y, - len, 0.012 ) ) * vec2( 1.0, 1.0 ) ) - wide * mix( 0.6, 1.0, uTongue.y );
    float body = ( 1.0 - smoothstep( - aa, aa, t ) ) * smoothstep( 0.012 + aa, 0.012 - aa, tip.y );
    float rim = ( 1.0 - smoothstep( 0.011 - aa, 0.011 + aa, t ) ) * smoothstep( 0.012 + aa, 0.012 - aa, tip.y );
    vec3 flap = mix( vec3( 1.0, 0.36, 0.42 ), vec3( 0.86, 0.18, 0.25 ), smoothstep( - len, 0.01, tip.y ) );
    flap *= 1.0 - 0.25 * exp( - pow( tip.x / 0.008, 2.0 ) ) * smoothstep( - len - 0.02, - 0.01, tip.y );
    mouth = mix( mouth, mix( ink * 2.5, flap, body ), rim );
    alpha = max( alpha, rim );
  }

  // A soft shadow under the lower lip and a dimple at each lifted corner sit it into the face.
  float under = exp( - pow( ( yLow - p.y - 0.045 ) / 0.028, 2.0 ) ) * max( 0.0, 1.0 - s * s ) * step( 0.0, across );
  float shade = 0.13 * under * ( 0.4 + 0.6 * opened );
  shade *= 1.0 - alpha;
  diffuseColor.rgb = mix( mouth, vec3( 0.16, 0.03, 0.05 ), shade / max( 0.001, shade + alpha ) );
  diffuseColor.a *= alpha + shade;
`

/** The mouth, laid on `surface` (head-local) at `at`. `b`: one mouth unit (meters, head-local). `lift`: how far off the skin. */
export function livingLips(head: Group, surface: Mesh<BufferGeometry>, at: Vector3, b: number, lift: number, bag: Bag) {
  const centre = at.clone()
  centre.y -= DROP * b
  const geo = skin([surface.geometry], { x: centre.x, y: centre.y, b, reach: REACH, yaw: 0 }, lift, false, at)
  const material = bag.add(new MeshToonMaterial({ gradientMap: toonGradient(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }))
  const up = Array.from({ length: STEPS + 1 }, () => new Vector2())
  const low = Array.from({ length: STEPS + 1 }, () => new Vector2())
  const touch = new Vector4()
  const teeth = new Vector2()
  const tongue = new Vector4()
  material.defines = { ...material.defines, USE_UV: '' }
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uUp: { value: up }, uLow: { value: low }, uTouch: { value: touch }, uTeeth: { value: teeth }, uTongue: { value: tongue } })
    shader.fragmentShader = `uniform vec2 uUp[${STEPS + 1}], uLow[${STEPS + 1}], uTeeth;\nuniform vec4 uTouch, uTongue;\n` +
      shader.fragmentShader.replace('#include <map_fragment>', LIPS)
  }
  material.customProgramCacheKey = () => 'living-lips'
  const mesh = new Mesh(bag.add(geo), material)
  mesh.position.copy(at)
  mesh.name = 'living-lips'
  head.add(mesh)

  return {
    mesh,
    draw(m: Mouth, t: number) {
      // (A wide open mouth is a round bowl under a nearly flat lip: left curling, it comes to a point.)
      const cat = m.cat * clamp(1 - 9 * (m.up + m.down))
      const mean = (m.curlL + m.curlR) / 2
      const open = clamp(6 * m.down)
      for (let i = 0; i <= STEPS; i++) {
        // (Closer together at the corners, where a lip turns hardest.)
        const u = 2 * i / STEPS - 1
        const s = lerp(u, Math.sin(u * Math.PI / 2), 0.6)
        const a = Math.abs(s)
        const curl = lerp(m.curlL, m.curlR, (s + 1) / 2)
        const x = m.shift + m.half * s
        let y = curl * a ** 2.1 * (1 - 0.74 * open) - 0.36 * mean
        y -= 0.05 * cat * Math.sin(Math.PI * a ** 0.85) * Math.min(1, m.half / 0.16)
        y += m.wave * 0.011 * Math.sin(s * 8 + t * 21) * (1 - a ** 4)
        const top = (1 - a ** lerp(2, 3.2, m.grin)) ** lerp(0.55, 0.9, m.grin)
        const bottom = (1 - a ** lerp(2, 2.9, m.grin)) ** 0.5
        up[i].set(x, y + m.up * top)
        low[i].set(x, y - m.down * bottom)
      }
      touch.set(0.0165, m.press, m.split * clamp(1 - 9 * m.down), 0)
      teeth.set(m.teeth, m.grit)
      tongue.set(m.tongue, m.poke, m.pokeAt, 0)
    },
  }
}
export type LivingLips = ReturnType<typeof livingLips>

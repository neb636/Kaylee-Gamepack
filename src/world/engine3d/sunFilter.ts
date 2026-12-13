import { REVISION, ShaderChunk, ShaderLib } from 'three'
import { shadowTapsOverride } from './flags'

const pars = '#include <shadowmap_pars_fragment>'
const lights = '#include <lights_fragment_begin>'
const sunCall = 'getShadow( directionalShadowMap'
const stock = ShaderChunk.shadowmap_pars_fragment
const begin = ShaderChunk.lights_fragment_begin

// Two interleaved squares, each four quarter turns. Opposite pairs cancel, with no rows
// of three samples stepping across an edge together. In units of shadowRadius, variance
// along either axis is 2*(1+.5²+.25²+.82²)/9 = .4411 (stock 7.5/17 = .4412).
const nine = /* glsl */ `
  vec2 r = shadowRadius / shadowMapSize;
  shadow = (
    texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
    texture2DCompare( shadowMap, shadowCoord.xy + r * vec2( 1., .5 ), shadowCoord.z ) +
    texture2DCompare( shadowMap, shadowCoord.xy + r * vec2( -.5, 1. ), shadowCoord.z ) +
    texture2DCompare( shadowMap, shadowCoord.xy + r * vec2( -1., -.5 ), shadowCoord.z ) +
    texture2DCompare( shadowMap, shadowCoord.xy + r * vec2( .5, -1. ), shadowCoord.z ) +
    texture2DCompare( shadowMap, shadowCoord.xy + r * vec2( .25, .82 ), shadowCoord.z ) +
    texture2DCompare( shadowMap, shadowCoord.xy + r * vec2( -.82, .25 ), shadowCoord.z ) +
    texture2DCompare( shadowMap, shadowCoord.xy + r * vec2( -.25, -.82 ), shadowCoord.z ) +
    texture2DCompare( shadowMap, shadowCoord.xy + r * vec2( .82, -.25 ), shadowCoord.z )
  ) / 9.0;
`

// Copy only getShadow for the sun. Leave spot/point calls alone and inherit three's
// frustum, bias, depth direction, intensity and non-PCF branches verbatim.
function sunChunk() {
  if (REVISION !== '180' || !ShaderLib.toon.fragmentShader.includes(pars) ||
      !ShaderLib.toon.fragmentShader.includes(lights) || begin.split(sunCall).length !== 2) return
  const fn = stock.match(/float getShadow\( sampler2D shadowMap,[\s\S]*?return mix\( 1\.0, shadow, shadowIntensity \);\s*\}/)?.[0]
  const pcf = fn?.match(/#if defined\( SHADOWMAP_TYPE_PCF \)([\s\S]*?)#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \)/)?.[1]
  if (!fn || !pcf?.includes('1.0 / 17.0') || pcf.split('texture2DCompare(').length !== 18) return
  return stock.replace(fn, fn + '\n' + fn.replace('getShadow', 'getSunShadow').replace(pcf, nine))
}

// Freeze before warm-up. A hash change during play must never recompile a shared material.
const filtered = shadowTapsOverride === '9' ? sunChunk() : undefined
export const shadowTaps = filtered ? 9 : 17
const sunLights = begin.replace(sunCall, 'getSunShadow( directionalShadowMap')
const unpack = 'unpackRGBAToDepth( texture2D( depths, uv ) )'
const asFloat = (chunk: string) => chunk.replace(unpack, 'texture2D( depths, uv ).r')
const floatStock = asFloat(stock)
const floatFiltered = filtered ? asFloat(filtered) : floatStock
export const canReadFloat = stock.split(unpack).length === 2 && ShaderLib.toon.fragmentShader.includes(pars)

export function sunFragment(source: string, float: boolean) {
  if (filtered && source.includes(pars) && source.includes(lights)) {
    return source.replace(pars, float ? floatFiltered : filtered).replace(lights, sunLights)
  }
  return float ? source.replace(pars, floatStock) : source
}

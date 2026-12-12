// Preserve the coast distance field, foam, wakes and paddy ripples. Only change the water below them.
import type { ShaderMaterial, Texture } from 'three'
import type { Stage } from './mode'

const cartography = /* glsl */ `
  float depthK = 1. - exp(-max(0.,dd)*STUDY_SCALE);
  vec3 shallows = mix(vec3(.12,.88,.78),vec3(.32,.77,.98),uMoon);
  vec3 ocean = mix(vec3(.008,.19,.46),vec3(.072,.07,.38),uMoon);
  vec3 seaColor = mix(shallows,ocean,depthK);
  float caustic = sin(p.x*2.4+uTime*.26)*sin(p.y*2.6-uTime*.18);
  seaColor *= 1.+blot*.12+caustic*.055;
  seaColor += vec3(.22,.16,.16)*(1.-smoothstep(.02,.20,dd));
  col = seaColor;
`

const bay = /* glsl */ `
  float coverage = 1.-smoothstep(.06,1.55,length(fwidth(p)));
  float wave = (sin(p.x*.64+p.y*2.77+uTime*.93)+.49*sin(p.y*6.8-p.x*1.15-uTime*1.36))*coverage;
  float fine = sin(p.y*14.+1.2*sin(p.x*3.+uTime)+uTime*.74)*coverage*coverage;
  float shine = pow(max(0.,(wave+.34*fine)*.55),8.);
  float band = .5+.5*sin((p.x+p.y*.68)*.13+wave*.20);
  vec3 seaColor = mix(vec3(.005,.12,.31),vec3(.018,.58,.61),smoothstep(-1.25,1.38,blot+.12*band));
  vec3 lilac = mix(vec3(.041,.042,.30),vec3(.16,.28,.72),smoothstep(-1.25,1.35,blot));
  float fresnel = pow(1.-clamp(cameraPosition.y/max(distance(cameraPosition,vWorld),.01),0.,1.),3.);
  col = mix(seaColor,lilac,uMoon)*(.96+.04*wave);
  col = mix(col,mix(vec3(.27,.72,.85),vec3(.94,.44,.64),uMoon),fresnel*.58);
  vec4 clip = projectionMatrix * viewMatrix * vec4(vWorld,1.);
  vec2 coord = .5+.5*vec2(1.,-1.)*clip.xy/clip.w;
  vec2 wobble = vec2(.009*wave,.018*wave+.008*fine);
  vec4 reflected = texture2D(tPool,coord+wobble);
  col += (reflected.rgb*vec3(.68,.87,.95)-col*reflected.a)*(.29+.37*fresnel);
  col += shine*vec3(.73,.65,.54)*(1.-smoothstep(16.,57.,dist));
  col = mix(col,vec3(1.,.93,.84),dash*.57);
  col = mix(col,uHaze,smoothstep(36.,205.,dist)*.23);
`

// These special materials have their own uniforms. Reuse the open-water sky's sunset blend.
export function surface(m: ShaderMaterial, where: Stage, moon: { value: number }, pool: Texture) {
  const u = m.uniforms
  const frag = m.fragmentShader
  let next = frag
  if (u.uSea && u.uRings) {
    const scale = where === 'map' ? '1.57' : where === 'city' ? '6.0' : '3.24'
    const river = where === 'city' ? 'col = mix(col, mix(vec3(.054,.86,.91),vec3(.004,.098,.40),smoothstep(.0,.13,dd)),uMoon);' : ''
    next = frag.replace('float edge =', cartography.replace('STUDY_SCALE', scale) + river + '\n float edge =')
  } else if (u.uHazeNear && u.uDash) {
    u.tPool = { value: pool }
    next = 'uniform sampler2D tPool;\nuniform mat4 projectionMatrix;\n' + frag.replace('float haze =', bay + '\n float haze =')
  } else if (where === 'rice' && u.uRip) {
    next = frag.replace('uMud, uShiny, uShine', 'uMud, mix(vec3(.095,.57,.72),vec3(.26,.29,.74),uMoon), uShine')
  } else if (where === 'bay' && u.uHorizon && u.uTop) {
    next = frag.replace(
      'gl_FragColor =',
      `vec3 sky = mix(vec3(1.,.51,.36),vec3(.20,.17,.66),smoothstep(.0,.28,h));
    float halo = exp(-7.*distance(vDir.xy,vec2(-.26,.135)));
    col = mix(col*vec3(.73,.91,1.),sky,uMoon)+halo*vec3(.62,.37,.15);
    gl_FragColor =`,
    )
  }
  if (next === frag) return
  u.uMoon = moon
  m.fragmentShader = 'uniform float uMoon;\n' + next
  m.needsUpdate = true
  return () => {
    delete u.uMoon
    delete u.tPool
    m.fragmentShader = frag
    m.needsUpdate = true
  }
}

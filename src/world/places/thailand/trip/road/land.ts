// What the Nan roads' ground is made of, drawn in one shader (the way the rice farm's surfaces are, engine3d/surface.ts):
// mottled grass, the worn asphalt with its painted lines, the dusty shoulder where they meet, rows of rice, a flooded
// field, and the village lane's cast concrete, its stained aprons and red dirt. A mesh says which with its `land` attribute: (kind, u, v), u and v in meters.
import { BufferAttribute, MeshToonMaterial, type BufferGeometry } from 'three'
import { WIND } from '../../../../engine3d/foliage'
import { noiseTexture } from '../../../../engine3d/surface'
import { toonGradient } from '../../../../engine3d/toon'

/** `road`: u across it (scaled so its edges are at ±4), v along it; `dashed` or `solid` middle line, `plain` with
 *  no paint at all. `verge`: u out from
 *  the asphalt's edge. `rice`: u across the rows. `concrete`: like a road, unpainted. `dirt`: a verge or a yard in Nan's
 *  red earth (u: 0 bare earth, 1.2 and up grass). `apron`: concrete beside the road, u out from its edge. */
export const LAND = { ground: 0, dashed: 1, solid: 2, verge: 3, rice: 4, flooded: 5, concrete: 6, dirt: 7, apron: 8, plain: 9 } as const
/** Meters between two rows of rice. */
export const ROW = 0.533

let mat: MeshToonMaterial | null = null
/** How far the haze may hide the land and its trees in clear air (0..1): the drive sets it. Under the village lane's dark
 *  hills a treeline fogged pale would stand out like a row of white balls. */
export const LAND_HAZE = { value: 0.7 }
/** Shader: in clear air the far land keeps some of its own green (fogged right out, its trees would stand white against
 *  the mountains behind them); inside the cloud the fog closes in all the way. */
export const FAR_FOG = `#ifdef USE_FOG
  float hidden = smoothstep( fogNear, fogFar, vFogDepth ) * mix( 1.0, uLandHaze, smoothstep( 120.0, 330.0, fogFar ) );
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, hidden );
#endif`

export function landToon() {
  if (mat) return mat
  const m = new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient() })
  m.onBeforeCompile = (sh) => {
    sh.uniforms.tNoise = { value: noiseTexture() }
    sh.uniforms.uBreeze = WIND
    sh.uniforms.uLandHaze = LAND_HAZE
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 land;\nvarying vec3 vLand;\nvarying vec2 vOn;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvLand = land;\nvOn = ( modelMatrix * vec4( transformed, 1.0 ) ).xz;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <fog_fragment>', FAR_FOG)
      .replace('#include <common>', '#include <common>\nuniform sampler2D tNoise;\nuniform float uBreeze;\nuniform float uLandHaze;\nvarying vec3 vLand;\nvarying vec2 vOn;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          int kind = int( vLand.x + 0.5 );
          float u = vLand.y;
          float v = vLand.z;
          bool road = kind == 1 || kind == 2 || kind == 9;
          bool poured = kind == 6 || kind == 8;
          // (Read outside the branches: a texture's level of detail breaks inside them.)
          vec2 near = road ? vec2( u, v ) * 0.42 : poured ? vOn * 0.55 : vOn * vec2( 0.36, 0.31 );
          vec2 mid = road ? vec2( u * 0.13, v * 0.035 ) : poured ? vOn * 0.058 : vOn * 0.085;
          vec2 broad = kind == 4 || kind == 5 ? vOn * 0.021 + vec2( uBreeze * 0.011, uBreeze * 0.006 ) : vOn * 0.017;
          vec4 a = texture2D( tNoise, near );
          vec4 b = texture2D( tNoise, mid );
          vec4 d = texture2D( tNoise, broad );
          float pu = fwidth( u );
          float pv = fwidth( v );
          vec3 c = diffuseColor.rgb;
          if ( kind == 0 ) {
            // Grass and forest floor: broad drifts, patches, fine blades.
            c *= mix( vec3( 0.80, 0.89, 0.86 ), vec3( 1.14, 1.08, 0.94 ), smoothstep( 0.2, 0.8, d.r * 0.55 + b.r * 0.45 ) );
            c *= mix( 0.8, 1.2, a.g ) * mix( 0.93, 1.06, a.r );
          } else if ( road ) {
            float lat = abs( u );
            // Asphalt: grit, the wheels' two pale tracks in each lane, old patches, a hairline crack here and there.
            float track = abs( abs( lat - 2.0 ) - 0.85 );
            c *= mix( 0.88, 1.12, a.g ) * mix( 0.93, 1.06, b.r );
            c *= 1.0 + 0.08 * exp( - track * track * 9.0 ) - 0.05 * exp( - ( lat - 2.0 ) * ( lat - 2.0 ) * 6.0 );
            c *= 1.0 - 0.16 * smoothstep( 0.62, 0.66, b.g );
            c *= 1.0 - 0.2 * ( 1.0 - smoothstep( 0.012, 0.05, b.b ) ) * smoothstep( 0.5, 0.7, d.r );
            // Dust blown in from the shoulder.
            c = mix( c, vec3( 0.40, 0.33, 0.25 ), 0.55 * smoothstep( 3.62, 4.1, lat + ( a.r - 0.5 ) * 0.5 ) );
            // The paint, a little worn: white at the edges, yellow down the middle.
            float worn = kind == 9 ? 0.0 : 1.0 - 0.55 * smoothstep( 0.6, 0.82, a.g * 0.6 + b.g * 0.4 );
            float soft = pu * 0.75 + 0.006;
            float side = 1.0 - smoothstep( 0.075 - soft, 0.075 + soft, abs( lat - 3.55 ) );
            float on = kind == 2 ? 1.0 : smoothstep( 0.0, pv * 1.5 + 0.03, 1.5 - abs( mod( v, 6.0 ) - 1.5 ) );
            float middle = ( 1.0 - smoothstep( 0.08 - soft, 0.08 + soft, lat ) ) * on;
            c = mix( c, vec3( 0.84, 0.83, 0.80 ), side * worn );
            c = mix( c, vec3( 0.92, 0.55, 0.06 ), middle * worn );
          } else if ( kind == 3 || kind == 7 ) {
            // The shoulder: gravel and dust by the asphalt, the grass creeping in over it.
            float edge = smoothstep( 0.12, 1.15, u + ( a.r - 0.5 ) * 1.1 + ( b.r - 0.5 ) * 1.3 );
            vec3 dust = ( kind == 7 ? vec3( 0.36, 0.205, 0.115 ) * mix( 0.72, 1.18, smoothstep( 0.25, 0.7, b.r ) ) : vec3( 0.42, 0.33, 0.235 ) ) * mix( 0.72, 1.24, a.g ) * mix( 0.9, 1.1, step( 0.6, a.a ) * smoothstep( 0.1, 0.4, a.b ) );
            vec3 grass = c * mix( vec3( 0.80, 0.89, 0.86 ), vec3( 1.14, 1.08, 0.94 ), smoothstep( 0.2, 0.8, d.r * 0.55 + b.r * 0.45 ) );
            c = mix( dust, grass * mix( 0.8, 1.2, a.g ), edge );
          } else if ( kind == 4 ) {
            // Rice: rows while they're wide enough to see, waves of wind rolling over the field.
            float row = 0.5 + 0.5 * cos( u * ${(Math.PI * 2 / ROW).toFixed(4)} );
            float seen = 1.0 - smoothstep( 0.16, 0.5, max( pu, 0.0 ) / ${ROW.toFixed(3)} );
            c *= mix( 0.93, mix( 0.62, 1.1, row ), seen );
            c *= mix( 0.84, 1.18, a.g );
            c *= mix( 0.86, 1.16, smoothstep( 0.25, 0.75, d.r ) );
          } else if ( kind == 5 ) {
            // A flooded field: muddy near, the pale sky lying on it further off, seedlings in rows.
            vec3 eye = normalize( vViewPosition );
            float glance = pow( 1.0 - saturate( dot( normalize( vNormal ), eye ) ), 2.0 );
            c = mix( c, vec3( 0.40, 0.56, 0.60 ), saturate( glance * 0.9 + 0.1 ) );
            c *= mix( 0.9, 1.07, smoothstep( 0.3, 0.7, d.r ) );
          } else {
            // Cast concrete, years old: stones showing through, a joint down the middle and one across every 6 m, cracks,
            // red mud washed in at the edges, and the last rain still dark in the low places.
            float lat = abs( u );
            float slab = fract( sin( dot( vec2( floor( v / 6.0 ), step( 0.0, u ) ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
            c *= mix( 0.84, 1.14, a.g ) * mix( 0.88, 1.08, b.g );
            c *= 1.0 + 0.13 * step( 0.8, a.a ) * smoothstep( 0.12, 0.4, a.b );
            float mud = kind == 6 ? 0.8 * smoothstep( 3.0, 4.3, lat + ( b.r - 0.5 ) * 1.8 ) : max( smoothstep( 0.5, 0.78, b.r ), 0.55 * ( 1.0 - smoothstep( 0.0, 1.1, u + ( b.r - 0.5 ) * 1.6 ) ) );
            if ( kind == 6 ) {
              c *= mix( 0.92, 1.06, slab );
              float across = abs( mod( v, 6.0 ) - 3.0 );
              float line = max( 1.0 - smoothstep( 0.02, 0.045 + pu, abs( u + ( a.r - 0.5 ) * 0.05 ) ), 0.75 * ( 1.0 - smoothstep( 0.02, 0.04 + pv, across ) ) );
              c *= 1.0 - 0.5 * line;
            }
            c *= 1.0 - 0.2 * ( 1.0 - smoothstep( 0.005, 0.028, b.b ) ) * smoothstep( 0.55, 0.75, b.g );
            c = mix( c, vec3( 0.25, 0.155, 0.10 ) * mix( 0.8, 1.2, a.g ), 0.6 * mud );
            // (It lies along the edges, where the road is lowest, hardly ever in the lane.)
            float low = b.r * 0.6 + d.g * 0.4 + ( kind == 6 ? mix( -0.13, 0.05, smoothstep( 2.2, 3.7, lat ) ) : mix( 0.05, -0.12, smoothstep( 0.6, 2.6, u ) ) ) + ( a.r - 0.5 ) * 0.03;
            float wet = smoothstep( 0.44, 0.64, low );
            float pool = smoothstep( 0.66, 0.70, low );
            c *= 1.0 - 0.32 * wet;
            float glance = pow( 1.0 - saturate( dot( normalize( vNormal ), normalize( vViewPosition ) ) ), 1.5 );
            c = mix( c, vec3( 0.36, 0.42, 0.45 ), wet * 0.15 * glance + pool * saturate( 0.15 + glance * 0.7 ) );
          }
          diffuseColor.rgb = c;
        }`,
      )
  }
  m.customProgramCacheKey = () => 'nan-land'
  return (mat = m)
}

/** Marks every corner of a shape as one kind of land; `uv` gives its (u, v) from its position. */
export function landed(g: BufferGeometry, kind: number, uv?: (x: number, y: number, z: number) => [number, number]) {
  const p = g.attributes.position
  const a = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const [u, v] = uv ? uv(p.getX(i), p.getY(i), p.getZ(i)) : [0, 0]
    a.set([kind, u, v], i * 3)
  }
  g.setAttribute('land', new BufferAttribute(a, 3))
  return g
}

/** Collects quads and triangles of land into one mesh's shape. */
export class LandSheet {
  private pos: number[] = []
  private col: number[] = []
  private land: number[] = []
  private idx: number[] = []
  corner(x: number, y: number, z: number, c: { r: number; g: number; b: number }, kind: number, u = 0, v = 0) {
    this.pos.push(x, y, z)
    this.col.push(c.r, c.g, c.b)
    this.land.push(kind, u, v)
    return this.pos.length / 3 - 1
  }
  /** Two triangles between corners a-b and c-d (a, b one side, c, d the other), seen from above. */
  quad(a: number, b: number, c: number, d: number) {
    this.idx.push(a, b, c, b, d, c)
  }
  get empty() {
    return !this.idx.length
  }
  into(g: BufferGeometry) {
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3))
    g.setAttribute('color', new BufferAttribute(new Float32Array(this.col), 3))
    g.setAttribute('land', new BufferAttribute(new Float32Array(this.land), 3))
    g.setIndex(this.idx)
    g.computeVertexNormals()
    return g
  }
}

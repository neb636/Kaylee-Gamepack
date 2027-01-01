// Octahedral impostors: a plant is drawn with every leaf near the camera, and as a picture of itself further off. So the
// near ones can have fine leaves without the far ones, which are most of a forest, costing the same.
//
// When the world is built, each kind is photographed from 8 x 8 directions over the top half of a ball (a hemi-octahedral
// map: straight down in the middle of the sheet, level with the ground round its edge). A far plant is then one flat card
// turned to the camera, showing the three photos nearest to the way it's seen, mixed. The photos hold no light, only how
// light or dark each leaf is and which way it faces, so the card takes the world's own sun, haze and weather, and each
// plant its own green.
//
// Nothing pops: between `from` and `to` meters the card fades in behind the plant, then the plant fades out in front of
// it, each plant by its own distance. Leaves on a card don't sway (out there it's under a pixel or two).
import {
  Color, DoubleSide, DynamicDrawUsage, Frustum, Group, InstancedBufferAttribute, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshToonMaterial,
  OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Sphere, Vector3, WebGLRenderTarget, type BufferGeometry, type Camera, type WebGLRenderer,
} from 'three'
import type { Bag } from './dispose'
import type { Placed } from './forest'
import { noiseTexture } from './surface'
import { toonGradient } from './toon'

/** Directions along each side of the sheet. */
const N = 8
/** The share of its square a plant fills (the rest keeps its neighbours' edges out when the sheet is shrunk). */
const FILL = 0.94

export interface CardLook {
  /** A photo's size in pixels: the sheet is 8 x 8 of them, at 4 bytes a pixel and a third more for its smaller copies. */
  px: number
  /** Meters from the camera: the whole plant up to `from`, only its card past `to`. */
  from: number
  to: number
  /** What isn't tinted: the trunk's color, and the height it's seen up to (m, at the plant's own
   *  size). Only round the plant's middle: leaves hang as low further out. */
  bark: string
  barkTo: number
  /** The clumps of leaves drawn on the plant by its own material (greens.ts `dapple`), for the photos. */
  clumps: { scale: number; gap: [number, number, number] }
  /** More for the card's shader, so it meets the place's own haze as the plant does. */
  haze?: MeshToonMaterial['onBeforeCompile']
}

export interface CardKind {
  geo: BufferGeometry
  look: CardLook
  /** What the plant is drawn with near the camera, and the same while it fades (`FADE_OUT` put in it). */
  mat: () => MeshToonMaterial
  fading: () => MeshToonMaterial
  shade?: boolean
}

/** Where the camera is, for every fading plant and card: set by `update`. */
const EYE = { value: new Vector3() }

/** A screen-door pattern with no visible grid. */
const DOOR = /* glsl */ `
float door() { return fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ); }
`

/** Makes a plant's material fade it out from the middle of its range to the end (call in onBeforeCompile, last). */
export function fadeOut(sh: Parameters<MeshToonMaterial['onBeforeCompile']>[0], { from, to }: Pick<CardLook, 'from' | 'to'>) {
  sh.uniforms.uEye = EYE
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nuniform vec3 uEye;\nvarying float vFade;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vFade = clamp( ( distance( uEye, instanceMatrix[ 3 ].xyz ) - ${from.toFixed(1)} ) / ${(to - from).toFixed(1)} * 2.0 - 1.0, 0.0, 1.0 );
      #endif`)
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', `#include <common>\nvarying float vFade;${DOOR}`)
    .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif ( door() < vFade ) discard;')
}

/** The direction (from the plant) the photo at (i, j) was taken from. The shader's `cardDir` is the same. */
export function photoDirection(i: number, j: number, out = new Vector3()) {
  const u = (i / (N - 1)) * 2 - 1
  const v = (j / (N - 1)) * 2 - 1
  const x = (u + v) / 2
  const z = (u - v) / 2
  return out.set(x, 1 - Math.abs(x) - Math.abs(z), z).normalize()
}

const photo = new ShaderMaterial({
  side: DoubleSide,
  uniforms: { tNoise: { value: null }, uScale: { value: 0 }, uGap: { value: 1 } },
  vertexShader: /* glsl */ `
    attribute vec3 color;
    attribute float tint;
    uniform float uScale;
    varying vec3 vAt;
    varying vec3 vN;
    varying vec3 vFacing;
    varying float vShade;
    void main() {
      vAt = position * uScale;
      vN = abs( normal ) + 0.01;
      vFacing = mat3( instanceMatrix ) * normal;
      vShade = color.g;
      gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
    }`,
  // (Red and green: which way the leaf faces, seen from the photo's own camera. Blue: how light it is, halved to fit.)
  fragmentShader: /* glsl */ `
    uniform sampler2D tNoise;
    uniform float uGap;
    varying vec3 vAt;
    varying vec3 vN;
    varying vec3 vFacing;
    varying float vShade;
    void main() {
      vec3 w = vN / ( vN.x + vN.y + vN.z );
      vec4 clump = texture2D( tNoise, vAt.zy ) * w.x + texture2D( tNoise, vAt.xz ) * w.y + texture2D( tNoise, vAt.xy ) * w.z;
      float shade = vShade * mix( uGap, 1.08, smoothstep( 0.02, 0.42, clump.b ) ) * mix( 0.8, 1.2, clump.g );
      gl_FragColor = vec4( normalize( vFacing ).xy * 0.5 + 0.5, shade * 0.5, 1.0 );
    }`,
})

const print = new ShaderMaterial({
  depthTest: false,
  depthWrite: false,
  uniforms: { tFrom: { value: null } },
  vertexShader: 'varying vec2 vAt; void main() { vAt = uv; gl_Position = vec4( position.xy, 0.5, 1.0 ); }',
  fragmentShader: 'uniform sampler2D tFrom; varying vec2 vAt; void main() { gl_FragColor = texture2D( tFrom, vAt ); }',
})

/** Photographs `geo` from every direction, in one draw, and prints the photos on `sheet`. (`film` has the smooth edges and
 *  the depth a drawing needs, several times a sheet's memory: one is shared by every kind and thrown away after.) */
function takePhotos(renderer: WebGLRenderer, geo: BufferGeometry, look: CardLook, ball: Sphere, film: WebGLRenderTarget, sheet: WebGLRenderTarget) {
  const scene = new Scene()
  const shots = new InstancedMesh(geo, photo, N * N)
  shots.frustumCulled = false
  const d = new Vector3()
  const right = new Vector3()
  const up = new Vector3()
  const m = new Matrix4()
  const t = new Matrix4()
  const k = FILL / ball.radius
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      photoDirection(i, j, d)
      right.set(d.z, 0, -d.x).normalize()
      up.crossVectors(d, right)
      // (The plant turned so this direction faces the camera, each in its own square.)
      m.set(right.x, right.y, right.z, 0, up.x, up.y, up.z, 0, d.x, d.y, d.z, 0, 0, 0, 0, 1)
      m.multiply(t.makeTranslation(-ball.center.x, -ball.center.y, -ball.center.z))
      m.premultiply(t.makeScale(k, k, k)).premultiply(t.makeTranslation(i * 2 + 1, j * 2 + 1, 0))
      shots.setMatrixAt(j * N + i, m)
    }
  scene.add(shots)
  const cam = new OrthographicCamera(0, N * 2, N * 2, 0, 0.1, 6)
  cam.position.z = 3
  photo.uniforms.tNoise.value = noiseTexture()
  photo.uniforms.uScale.value = look.clumps.scale
  photo.uniforms.uGap.value = look.clumps.gap[1]
  const target = renderer.getRenderTarget()
  const clear = renderer.getClearColor(new Color())
  const alpha = renderer.getClearAlpha()
  film.setSize(sheet.width, sheet.height)
  renderer.setRenderTarget(film)
  renderer.setClearColor(0x000000, 0)
  renderer.clear()
  renderer.render(scene, cam)
  const page = new Mesh(new PlaneGeometry(2, 2), print)
  page.frustumCulled = false
  print.uniforms.tFrom.value = film.texture
  renderer.setRenderTarget(sheet)
  renderer.render(new Scene().add(page), cam)
  page.geometry.dispose()
  renderer.setRenderTarget(target)
  renderer.setClearColor(clear, alpha)
  shots.dispose()
}

function cardMaterial(look: CardLook, ball: Sphere, sheet: WebGLRenderTarget) {
  // (A low cut: thin leaves seen edge-on fill only part of a photo's pixel. Smooth edges come from the multisampled picture; without one, they're cut off hard.)
  const m = new MeshToonMaterial({ gradientMap: toonGradient(), alphaToCoverage: true, alphaTest: 0.2 })
  const bark = new Color(look.bark)
  m.onBeforeCompile = (sh, renderer) => {
    look.haze?.(sh, renderer)
    Object.assign(sh.uniforms, {
      uEye: EYE, tCard: { value: sheet.texture }, uBall: { value: [ball.center.x, ball.center.y, ball.center.z, ball.radius] },
      uRange: { value: [look.from, look.to] }, uBark: { value: [bark.r / bark.g, bark.b / bark.g, look.barkTo, bark.g * 1.5] },
    })
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', /* glsl */ `#include <common>
        uniform vec3 uEye;
        uniform vec4 uBall;
        uniform vec2 uRange;
        varying vec3 vShot0;
        varying vec3 vShot1;
        varying vec3 vShot2;
        varying vec3 vMix;
        varying vec2 vTurn;
        varying float vCard;
        varying vec2 vAt0;
        varying vec2 vAt1;
        varying vec2 vAt2;
        varying vec2 vUp;
        vec3 cardDir( vec2 g ) {
          vec2 e = g / ${(N - 1).toFixed(1)} * 2.0 - 1.0;
          vec2 p = vec2( e.x + e.y, e.x - e.y ) * 0.5;
          return normalize( vec3( p.x, 1.0 - abs( p.x ) - abs( p.y ), p.y ) );
        }
        // Where the line from the eye through this corner of the card crosses a photo's own plane, in that photo.
        vec2 cardAt( vec2 g, vec3 eye, vec3 to ) {
          vec3 d = cardDir( g );
          vec3 right = normalize( vec3( d.z, 0.0, - d.x ) );
          vec3 p = eye - to * ( dot( eye, d ) / dot( to, d ) );
          return vec2( dot( p, right ), dot( p, cross( d, right ) ) ) * ${FILL.toFixed(2)} / uBall.w * 0.5 + 0.5;
        }`)
      .replace('#include <begin_vertex>', /* glsl */ `vec3 transformed = uBall.xyz;
        #ifdef USE_INSTANCING
        {
          float far = distance( uEye, instanceMatrix[ 3 ].xyz );
          vCard = clamp( ( far - uRange.x ) / ( uRange.y - uRange.x ) * 2.0, 0.0, 1.0 );
          // (The eye in the plant's own space, from the middle of its ball.)
          mat3 A = mat3( instanceMatrix );
          vec3 off = uEye - instanceMatrix[ 3 ].xyz;
          vec3 eye = vec3( dot( A[ 0 ], off ) / dot( A[ 0 ], A[ 0 ] ), dot( A[ 1 ], off ) / dot( A[ 1 ], A[ 1 ] ), dot( A[ 2 ], off ) / dot( A[ 2 ], A[ 2 ] ) ) - uBall.xyz;
          vTurn = normalize( A[ 0 ].xz );
          vec3 dir = normalize( eye );
          vec3 right = normalize( vec3( dir.z, 0.0, - dir.x + 1e-5 ) );
          // (A card still to come is folded up to nothing.)
          vec3 corner = ( right * position.x + cross( dir, right ) * position.y ) * uBall.w * step( 0.001, vCard );
          transformed += corner;
          vUp = vec2( dot( transformed, right ), transformed.y );
          // The three photos round this direction, and how much of each. (From below, the ones level with the ground.)
          vec3 o = normalize( vec3( dir.x, max( dir.y, 0.0 ), dir.z ) );
          o /= abs( o.x ) + o.y + abs( o.z );
          vec2 g = clamp( vec2( o.x + o.z, o.x - o.z ) * 0.5 + 0.5, 0.0, 1.0 ) * ${(N - 1).toFixed(1)};
          vec2 g0 = min( floor( g ), ${(N - 2).toFixed(1)} );
          vec2 f = g - g0;
          vec2 g1 = g0 + ( f.x > f.y ? vec2( 1.0, 0.0 ) : vec2( 0.0, 1.0 ) );
          vec2 g2 = g0 + 1.0;
          // (Mostly the nearest one: an even mix of three would blur the leaves.)
          vec3 k = vec3( 1.0 - max( f.x, f.y ), abs( f.x - f.y ), min( f.x, f.y ) );
          k *= k * k;
          vMix = k / ( k.x + k.y + k.z );
          vec3 to = corner - eye;
          vAt0 = cardAt( g0, eye, to );
          vAt1 = cardAt( g1, eye, to );
          vAt2 = cardAt( g2, eye, to );
          vShot0 = vec3( g0, 0.0 );
          vShot1 = vec3( g1, 0.0 );
          vShot2 = vec3( g2, 0.0 );
        }
        #endif`)
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', /* glsl */ `#include <common>
        uniform sampler2D tCard;
        uniform vec4 uBark;
        varying vec3 vShot0;
        varying vec3 vShot1;
        varying vec3 vShot2;
        varying vec3 vMix;
        varying vec2 vTurn;
        varying float vCard;
        varying vec2 vAt0;
        varying vec2 vAt1;
        varying vec2 vAt2;
        varying vec2 vUp;
        ${DOOR}
        vec3 cardFacing = vec3( 0.0 );
        vec2 cardShade = vec2( 0.0 );
        void look( vec2 g, vec2 at, float k ) {
          g = floor( g + 0.5 );
          // (Read before anything is skipped: a texture's level of detail breaks inside a branch.)
          vec4 t = texture2D( tCard, ( g + clamp( at, 0.0, 1.0 ) ) / ${N.toFixed(1)} );
          if ( t.a < 0.004 ) return;
          vec2 e = g / ${(N - 1).toFixed(1)} * 2.0 - 1.0;
          vec2 p = vec2( e.x + e.y, e.x - e.y ) * 0.5;
          vec3 d = normalize( vec3( p.x, 1.0 - abs( p.x ) - abs( p.y ), p.y ) );
          vec3 right = normalize( vec3( d.z, 0.0, - d.x ) );
          vec2 n = t.rg / t.a * 2.0 - 1.0;
          cardFacing += ( right * n.x + cross( d, right ) * n.y + d * sqrt( max( 0.0, 1.0 - dot( n, n ) ) ) ) * t.a * k;
          cardShade += vec2( t.b * 2.0, t.a ) * k;
        }`)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif ( door() >= vCard ) discard;')
      .replace('#include <color_fragment>', /* glsl */ `
        look( vShot0.xy, vAt0, vMix.x );
        look( vShot1.xy, vAt1, vMix.y );
        look( vShot2.xy, vAt2, vMix.z );
        diffuseColor.a = cardShade.y;
        {
          // (Foliage.ts's shades from dark to light: cooler and bluer underneath, even on top.)
          float s = cardShade.x / max( cardShade.y, 0.004 );
          // (Low leaves hang in front of a trunk too: they're always lighter than it.)
          bool wood = vUp.y < uBark.z && abs( vUp.x ) < 0.75 && s < uBark.w;
          // (Shrinking a photo evens it out: some of its contrast back.)
          s = max( 0.05, mix( 0.72, s, 1.15 ) );
          vec3 leaf = s * vec3( mix( 0.68, 1.0, smoothstep( 0.25, 1.1, s ) ), 1.0, 0.88 );
          diffuseColor.rgb = wood ? s * vec3( uBark.x, 1.0, uBark.y ) : leaf * vColor.rgb;
        }`)
      .replace('#include <normal_fragment_begin>', /* glsl */ `
        vec3 normal = normalize( cardFacing + vec3( 0.0, 1e-4, 0.0 ) );
        // (Turned with the plant, then into the camera's view.)
        normal = vec3( normal.x * vTurn.x - normal.z * vTurn.y, normal.y, normal.x * vTurn.y + normal.z * vTurn.x );
        normal = normalize( ( viewMatrix * vec4( normal, 0.0 ) ).xyz );
        vec3 nonPerturbedNormal = normal;`)
  }
  m.customProgramCacheKey = () => 'plant-card'
  return m
}

interface Kept {
  list: Placed[]
  look: CardLook
  /** Each plant's middle and reach, to leave out those out of view. */
  balls: Sphere[]
  whole: InstancedMesh
  fading: InstancedMesh
  /** Which plants `whole` and `fading` hold now. */
  held: [number[], number[]]
}

/** Shadows fall into view from plants out of it: this near (m), all of them are drawn. */
const ROUND_HER = 40

/** Plants drawn whole near the camera and as cards further off. `takePhotos` once before the first frame, `update` every frame. */
export class CardPlants {
  readonly root = new Group()
  private kinds: Kept[] = []
  private sheets: { geo: BufferGeometry; look: CardLook; ball: Sphere; sheet: WebGLRenderTarget }[] = []
  private view = new Matrix4()
  private frustum = new Frustum()

  constructor(private bag: Bag) {}

  add(id: string, kind: CardKind, list: Placed[]) {
    const { bag } = this
    const geo = bag.add(kind.geo)
    geo.computeBoundingBox()
    const ball = geo.boundingBox!.getBoundingSphere(new Sphere())
    // (The smallest ball round the box's middle that holds every leaf: the box's corners are empty.)
    const p = geo.attributes.position
    const v = new Vector3()
    let r = 0
    for (let i = 0; i < p.count; i++) r = Math.max(r, v.fromBufferAttribute(p, i).distanceTo(ball.center))
    ball.radius = r
    const size = kind.look.px * N
    const sheet = bag.add(new WebGLRenderTarget(size, size, { minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true, depthBuffer: false }))
    sheet.texture.anisotropy = 2
    this.sheets.push({ geo, look: kind.look, ball, sheet })

    const all = new Sphere()
    const balls = list.map((pl) => ball.clone().applyMatrix4(pl.m))
    if (balls.length) all.copy(balls[0])
    for (const b of balls) all.union(b)

    const cards = bag.add(new InstancedMesh(bag.add(new PlaneGeometry(2, 2)), bag.add(cardMaterial(kind.look, ball, sheet)), list.length))
    list.forEach((pl, i) => {
      cards.setMatrixAt(i, pl.m)
      cards.setColorAt(i, pl.c)
    })
    cards.boundingSphere = all.clone()
    cards.userData.plant = `${id} card`
    cards.userData.castShadow = false
    cards.userData.receiveShadow = false

    const near = (mat: MeshToonMaterial) => {
      const m = bag.add(new InstancedMesh(geo, mat, list.length))
      m.instanceColor = new InstancedBufferAttribute(new Float32Array(list.length * 3), 3)
      m.instanceMatrix.setUsage(DynamicDrawUsage)
      m.instanceColor.setUsage(DynamicDrawUsage)
      m.count = 0
      // (Already only what's in view; the sun's shadows need to know how far they can stand.)
      m.frustumCulled = false
      m.boundingSphere = all.clone()
      m.userData.plant = id
      if (kind.shade === false) m.userData.castShadow = false
      return m
    }
    const whole = near(kind.mat())
    const fading = near(kind.fading())
    fading.userData.castShadow = false
    this.root.add(whole, fading, cards)
    this.kinds.push({ list, look: kind.look, balls, whole, fading, held: [[], []] })
  }

  takePhotos(renderer: WebGLRenderer) {
    const film = new WebGLRenderTarget(1, 1, { samples: 4 })
    for (const s of this.sheets) takePhotos(renderer, s.geo, s.look, s.ball, film, s.sheet)
    film.dispose()
  }

  update(camera: Camera) {
    camera.updateMatrixWorld()
    EYE.value.setFromMatrixPosition(camera.matrixWorld)
    this.frustum.setFromProjectionMatrix(this.view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    for (const k of this.kinds) {
      const whole: number[] = []
      const fading: number[] = []
      for (let i = 0; i < k.list.length; i++) {
        const e = k.list[i].m.elements
        const d = Math.hypot(e[12] - EYE.value.x, e[13] - EYE.value.y, e[14] - EYE.value.z)
        if (d >= k.look.to || (d > ROUND_HER && !this.frustum.intersectsSphere(k.balls[i]))) continue
        ;(d < (k.look.from + k.look.to) / 2 ? whole : fading).push(i)
      }
      hold(k, 0, k.whole, whole)
      hold(k, 1, k.fading, fading)
    }
  }
}

/** Puts these plants in the mesh, if they aren't the ones it holds. */
function hold(k: Kept, which: 0 | 1, mesh: InstancedMesh, ids: number[]) {
  const old = k.held[which]
  if (old.length === ids.length && ids.every((id, i) => old[i] === id)) return
  k.held[which] = ids
  ids.forEach((id, i) => {
    mesh.setMatrixAt(i, k.list[id].m)
    mesh.setColorAt(i, k.list[id].c)
  })
  mesh.count = ids.length
  for (const a of [mesh.instanceMatrix, mesh.instanceColor!]) {
    if (!ids.length) continue
    a.clearUpdateRanges()
    a.addUpdateRange(0, ids.length * a.itemSize)
    a.needsUpdate = true
  }
}

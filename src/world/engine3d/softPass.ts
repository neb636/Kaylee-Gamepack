// Tight contact shade for every 3D world. Draw geometry once with depth, estimate occlusion
// at half resolution, then upsample without blending across silhouettes.
//
// Smooth edges, two ways. The frame is drawn 4x multisampled: the only way that keeps small things (a map's trees, a
// board's long straight rim) steady while they move, which shows most on a phone. It costs about a third of a frame on a
// big screen (scripts/gpu-perf.mjs), so a device that can't keep up drops to one sample and the last step smooths the
// edges instead (FXAA), before it draws fewer pixels (View3D's slow-device steps). `?aa=msaa` or `?aa=fxaa` holds one.
import {
  DepthTexture,
  FloatType,
  HalfFloatType,
  Mesh,
  NearestFilter,
  NoColorSpace,
  OrthographicCamera,
  PlaneGeometry,
  RGFormat,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  Vector4,
  WebGLRenderTarget,
  type Camera,
  type PerspectiveCamera,
  type WebGLRenderer,
} from 'three'
import { flag } from './flags'
import { prepareDaylight } from './look'

const radius = 0.008

/** Opposed pairs of samples in the contact shade: 8 is full quality, 4 is half the depth reads. */
export const CONTACT_PAIRS = [8, 4] as const
export type ContactPairs = (typeof CONTACT_PAIRS)[number]

const DEPTH = /* glsl */ `
uniform sampler2D tDepth;
uniform vec2 uUnproject;
uniform float uBg;
uniform vec4 uBounds;

// Distance from the eye (view-space depth) at a pixel of the full-size buffer; < 0 for the cleared background.
float softZ( vec2 px ) {
  // (The texel under the point, and its center: rounding the same way for every sample keeps pairs symmetric.)
  px = floor( clamp( px, uBounds.xy, uBounds.zw ) ) + 0.5;
  float d = texelFetch( tDepth, ivec2( px ), 0 ).r;
  if ( d == uBg ) return -1.0;
  return 1.0 / ( uUnproject.x * d + uUnproject.y );
}
`

const VERT = /* glsl */ `
void main() {
  gl_Position = vec4( position.xy, 0.0, 1.0 );
}
`

/** Half size: how much nearby things sit in front of each pixel (red), and the pixel's distance (green, 0: background),
 *  so the blur reads both at once. */
const AO_FRAG = /* glsl */ `
${DEPTH}
uniform float uRadius;
uniform float uHeight;
uniform float uScale;

void main() {
  vec2 px = floor( gl_FragCoord.xy ) * 2.0 + 0.5;
  float z = softZ( px );
  if ( z <= 0.0 ) {
    gl_FragColor = vec4( 0.0 );
    return;
  }
  // Pairs of samples on a spiral, turned per pixel (the blur on the way up smooths the grain). Pairs opposite each other
  // cancel on any flat surface (1/z is linear across a plane on screen), so floors and walls don't shade themselves.
  float spin = 6.2831853 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
  float r = uRadius * uHeight;
  float sum = 0.0;
  for ( int i = 0; i < PAIRS; i++ ) {
    float t = ( float( i ) + 0.5 ) / float( PAIRS );
    float a = spin + float( i ) * 2.3999632;
    vec2 o = vec2( cos( a ), sin( a ) ) * r * sqrt( t );
    for ( int s = -1; s <= 1; s += 2 ) {
      float zs = softZ( px + float( s ) * o );
      // How much nearer the sample is, as a share of the distance (> 0: it's in front).
      float d = zs > 0.0 ? ( z / zs - 1.0 ) / uScale : -1.0;
      // Something far in front (a character against the distant hills) contributes nothing.
      float w = 1.0 - smoothstep( 0.6, 2.15, abs( d ) );
      sum += clamp( d, -1.0, 1.0 ) * w;
    }
  }
  sum /= float( 2 * PAIRS );
  gl_FragColor = vec4( max( sum, 0.0 ), z, 0.0, 1.0 );
}
`

/** Full size: the frame with smoothed edges and its contact shade, softened and tinted in each color's own deeper hue. */
const COMPOSITE_FRAG = /* glsl */ `
${DEPTH}
uniform sampler2D tColor;
uniform sampler2D tAO;
uniform vec4 uAOBounds;
uniform vec2 uTexel;
uniform bool uSmooth;

vec3 colorAt( vec2 px ) {
  return texture2D( tColor, clamp( px, uBounds.xy + 0.5, uBounds.zw + 0.5 ) * uTexel ).rgb;
}
// How bright a color looks, plus some of its hue, so pink on green of the same brightness still counts as an edge.
float edgeTone( vec3 c ) {
  return dot( c, vec3( 0.35, 0.5, 0.15 ) ) + 0.25 * abs( c.r - c.b );
}
float toneAt( vec2 px ) {
  return edgeTone( colorAt( px ) );
}
// FXAA 3.11 (Timothy Lottes' quality version): find which way the edge runs, walk along it both ways to its ends, and
// shift the pixel toward the edge by how far along the stair step it sits. Long, nearly level edges come out as even
// ramps instead of steps.
vec3 smoothed( vec2 px ) {
  vec3 m = texelFetch( tColor, ivec2( px ), 0 ).rgb;
  float mid = edgeTone( m );
  float n = toneAt( px + vec2( 0.0, -1.0 ) );
  float s = toneAt( px + vec2( 0.0, 1.0 ) );
  float w = toneAt( px + vec2( -1.0, 0.0 ) );
  float e = toneAt( px + vec2( 1.0, 0.0 ) );
  float hi = max( mid, max( max( n, s ), max( w, e ) ) );
  float lo = min( mid, min( min( n, s ), min( w, e ) ) );
  float range = hi - lo;
  if ( range < max( 0.0312, hi * 0.125 ) ) return m;
  float nw = toneAt( px + vec2( -1.0, -1.0 ) );
  float ne = toneAt( px + vec2( 1.0, -1.0 ) );
  float sw = toneAt( px + vec2( -1.0, 1.0 ) );
  float se = toneAt( px + vec2( 1.0, 1.0 ) );
  float level = abs( nw + sw - 2.0 * w ) + 2.0 * abs( n + s - 2.0 * mid ) + abs( ne + se - 2.0 * e );
  float upright = abs( nw + ne - 2.0 * n ) + 2.0 * abs( w + e - 2.0 * mid ) + abs( sw + se - 2.0 * s );
  bool flat_ = level >= upright;
  // The two neighbors across the edge, and which of them the edge lies toward.
  float a = flat_ ? n : w;
  float b = flat_ ? s : e;
  float ga = abs( a - mid );
  float gb = abs( b - mid );
  bool first = ga >= gb;
  float side = first ? -1.0 : 1.0;
  float gradient = 0.25 * max( ga, gb );
  float pairTone = 0.5 * ( ( first ? a : b ) + mid );
  bool below = mid < pairTone;
  vec2 across = flat_ ? vec2( 0.0, side ) : vec2( side, 0.0 );
  vec2 along = flat_ ? vec2( 1.0, 0.0 ) : vec2( 0.0, 1.0 );
  // Walk the line between the two rows (the bilinear read averages them) until the tone leaves the edge's.
  vec2 start = px + across * 0.5;
  float dn = 0.0;
  float dp = 0.0;
  float en = 0.0;
  float ep = 0.0;
  bool doneN = false;
  bool doneP = false;
  for ( int i = 0; i < 8; i++ ) {
    float stepBy = i < 1 ? 1.0 : i < 2 ? 1.5 : i < 6 ? 2.0 : i < 7 ? 4.0 : 8.0;
    if ( !doneN ) {
      dn += stepBy;
      en = toneAt( start - along * dn ) - pairTone;
      doneN = abs( en ) >= gradient;
    }
    if ( !doneP ) {
      dp += stepBy;
      ep = toneAt( start + along * dp ) - pairTone;
      doneP = abs( ep ) >= gradient;
    }
    if ( doneN && doneP ) break;
  }
  bool nearN = dn < dp;
  bool good = ( ( nearN ? en : ep ) < 0.0 ) != below;
  float shift = good ? 0.5 - min( dn, dp ) / ( dn + dp ) : 0.0;
  // A lone speck or a line thinner than a pixel: blend it with its neighbors by how much it stands out.
  float speck = clamp( abs( ( 2.0 * ( n + s + w + e ) + nw + ne + sw + se ) / 12.0 - mid ) / range, 0.0, 1.0 );
  speck = speck * speck * ( 3.0 - 2.0 * speck );
  shift = max( shift, speck * speck * 0.75 );
  return colorAt( px + across * shift );
}

void main() {
  vec2 px = floor( gl_FragCoord.xy ) + 0.5;
  vec3 c;
  if ( uSmooth ) c = smoothed( px );
  else c = texelFetch( tColor, ivec2( px ), 0 ).rgb;
  float z = softZ( px );
  if ( z <= 0.0 ) {
    gl_FragColor = vec4( c, 1.0 );
    return;
  }
  // A 3x3 blur of the half-size shade that skips pixels at another depth, so it doesn't bleed across a silhouette.
  vec2 hp = floor( px * 0.5 );
  float ao = 0.0;
  float wsum = 0.0;
  for ( int y = -1; y <= 1; y++ ) {
    for ( int x = -1; x <= 1; x++ ) {
      vec2 near = texelFetch( tAO, ivec2( clamp( hp + vec2( x, y ), uAOBounds.xy, uAOBounds.zw ) ), 0 ).rg;
      float w = near.g > 0.0 ? exp( -abs( near.g / z - 1.0 ) * 60.0 ) : 0.0;
      w *= ( x == 0 && y == 0 ) ? 2.0 : 1.0;
      ao += near.r * w;
      wsum += w;
    }
  }
  ao /= max( wsum, 1e-4 );
  float k = clamp( ao * 1.03, 0.0, 1.0 );
  // The shade deepens toward the color's own hue (green toward teal, pink toward rose), lilac on whites and greys.
  float top = max( max( c.r, c.g ), max( c.b, 1e-3 ) );
  vec3 tint = vec3( 0.53, 0.49, 0.57 ) * mix( vec3( 1.0 ), c / top, 0.2 );
  c *= mix( vec3( 1.0 ), tint, k );
  gl_FragColor = vec4( c, 1.0 );
}
`

export function installSoftPass(renderer: WebGLRenderer, reversedDepth: boolean) {
  const render = renderer.render.bind(renderer)
  const held = flag('aa')
  let multisampled = held !== 'fxaa'
  const scene = new WebGLRenderTarget(1, 1, { samples: multisampled ? 4 : 0, depthBuffer: true })
  scene.depthTexture = new DepthTexture(1, 1, FloatType)
  // Draw into the texture exactly as onto the screen: three.js compiles shaders for a render target with linear output,
  // which would mean a second set of every world's shaders (a stall) and the wrong colors from the ones that write their
  // colors straight out. Marked as an XR target, three.js uses the texture's color space for the shaders' output instead.
  // The texture is made as a plain 8-bit one (no color space) and only then marked sRGB, so it stores the sRGB values
  // the shaders write, as the screen does (an sRGB texture would encode them a second time).
  ;(scene as WebGLRenderTarget & { isXRRenderTarget: boolean }).isXRRenderTarget = true
  const ao = new WebGLRenderTarget(1, 1, { depthBuffer: false, format: RGFormat, type: HalfFloatType, minFilter: NearestFilter, magFilter: NearestFilter })

  const depthU = {
    tDepth: { value: scene.depthTexture },
    // 1 / distance is a straight line in the depth value: its slope and start.
    uUnproject: { value: new Vector2() },
    uBg: { value: reversedDepth ? 0 : 1 },
    uBounds: { value: new Vector4() },
  }
  // (One material per sample count, kept: going back to one she has seen compiles nothing.)
  const aoUniforms = { ...depthU, uRadius: { value: radius }, uHeight: { value: 1 }, uScale: { value: 0.05 } }
  const makeAO = (n: ContactPairs) => new ShaderMaterial({
    defines: { PAIRS: n },
    vertexShader: VERT,
    fragmentShader: AO_FRAG,
    uniforms: aoUniforms,
    depthTest: false,
    depthWrite: false,
  })
  let aoMat = makeAO(8)
  const aoMats = new Map<ContactPairs, ShaderMaterial>([[8, aoMat]])
  const compMat = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: COMPOSITE_FRAG,
    uniforms: {
      ...depthU,
      tColor: { value: scene.texture },
      tAO: { value: ao.texture },
      uAOBounds: { value: new Vector4() },
      uTexel: { value: new Vector2() },
      uSmooth: { value: !multisampled },
    },
    depthTest: false,
    depthWrite: false,
  })
  const quad = new Mesh(new PlaneGeometry(2, 2), aoMat)
  quad.frustumCulled = false
  const quadScene = new Scene()
  quadScene.add(quad)
  const quadCam = new OrthographicCamera()

  const size = new Vector2()
  const view = new Vector4()
  const cut = new Vector4()

  let stale = false
  function fit(w: number, h: number) {
    if (scene.width === w && scene.height === h && !stale) return
    stale = false
    scene.dispose()
    scene.samples = multisampled ? 4 : 0
    scene.texture.colorSpace = NoColorSpace
    scene.setSize(w, h)
    renderer.initRenderTarget(scene)
    scene.texture.colorSpace = SRGBColorSpace
    ao.setSize(Math.ceil(w / 2), Math.ceil(h / 2))
    compMat.uniforms.uTexel.value.set(1 / w, 1 / h)
  }

  renderer.render = (world, camera: Camera) => {
    prepareDaylight(world, camera)
    const cam = camera as PerspectiveCamera
    if (renderer.getRenderTarget() !== null || !cam.isPerspectiveCamera) return render(world, camera)
    const pr = renderer.getPixelRatio()
    renderer.getDrawingBufferSize(size)
    fit(size.x, size.y)
    // The world's viewport and scissor (a photo's corner, the cinema bars), in buffer pixels, for the texture too.
    renderer.getViewport(view).multiplyScalar(pr).floor()
    renderer.getScissor(cut).multiplyScalar(pr).floor()
    scene.viewport.copy(view)
    scene.scissor.copy(cut)
    scene.scissorTest = renderer.getScissorTest()

    // The two halves of the snorkelling scene share a target. Never sample across the waterline.
    const bounds = depthU.uBounds.value
    bounds.set(view.x, view.y, view.x + view.z - 1, view.y + view.w - 1)
    if (scene.scissorTest) {
      bounds.x = Math.max(bounds.x, cut.x)
      bounds.y = Math.max(bounds.y, cut.y)
      bounds.z = Math.min(bounds.z, cut.x + cut.z - 1)
      bounds.w = Math.min(bounds.w, cut.y + cut.w - 1)
    }
    compMat.uniforms.uAOBounds.value.copy(bounds).multiplyScalar(0.5).floor()
    // (Reversed depth is stored as it is; normal depth is stored as 0..1 for -1..1.)
    const { 11: slope, 15: start } = cam.projectionMatrixInverse.elements
    if (reversedDepth) depthU.uUnproject.value.set(slope, start)
    else depthU.uUnproject.value.set(2 * slope, start - slope)
    aoUniforms.uHeight.value = view.w
    // How deep the shade reaches, as a share of the distance: the sample circle's own size in the world.
    aoUniforms.uScale.value = (2 * radius) / cam.projectionMatrix.elements[5]

    const reset = renderer.info.autoReset
    try {
      renderer.setRenderTarget(scene)
      render(world, camera)
      // Count the full-screen passes alongside the world.
      renderer.info.autoReset = false
      quad.material = aoMat
      renderer.setRenderTarget(ao)
      render(quadScene, quadCam)
      quad.material = compMat
      renderer.setRenderTarget(null)
      render(quadScene, quadCam)
    } finally {
      renderer.info.autoReset = reset
      if (renderer.getRenderTarget()) renderer.setRenderTarget(null)
    }
  }

  return {
    /** 4x multisampling (true) or FXAA (false); the frame's texture is made again at the next draw. Returns what it is now. */
    multisample(on: boolean) {
      if (held === 'msaa' || held === 'fxaa' || on === multisampled) return multisampled
      multisampled = on
      compMat.uniforms.uSmooth.value = !on
      stale = true
      return multisampled
    },
    /** How many opposed pairs the contact shade reads. Set it as a scene opens (a new count compiles one small shader). */
    contactPairs(n: ContactPairs) {
      aoMat = aoMats.get(n) ?? makeAO(n)
      aoMats.set(n, aoMat)
      return n
    },
    dispose() {
      renderer.render = render
      scene.depthTexture?.dispose()
      scene.dispose()
      ao.dispose()
      for (const m of aoMats.values()) m.dispose()
      compMat.dispose()
      quad.geometry.dispose()
    },
  }
}

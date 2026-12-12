// Tight contact shade for every 3D world. Draw geometry once with depth, estimate occlusion
// at half resolution, then upsample without blending across silhouettes. The same last step smooths the edges (FXAA):
// a 4x multisampled frame cost about 3 ms at an iPad's size (scripts/gpu-perf.mjs).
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
import { prepareDaylight } from './look'

const radius = 0.008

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
  for ( int i = 0; i < 8; i++ ) {
    float t = ( float( i ) + 0.5 ) / 8.0;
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
  sum /= 16.0;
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

vec3 colorAt( vec2 px ) {
  return texture2D( tColor, clamp( px, uBounds.xy + 0.5, uBounds.zw + 0.5 ) * uTexel ).rgb;
}
// How bright a color looks, plus some of its hue, so pink on green of the same brightness still counts as an edge.
float edgeTone( vec3 c ) {
  return dot( c, vec3( 0.35, 0.5, 0.15 ) ) + 0.25 * abs( c.r - c.b );
}
// FXAA (Timothy Lottes' short version): find an edge from the four corners and blend along it.
vec3 smoothed( vec2 px ) {
  vec3 m = texelFetch( tColor, ivec2( px ), 0 ).rgb;
  float nw = edgeTone( colorAt( px + vec2( -1.0, -1.0 ) ) );
  float ne = edgeTone( colorAt( px + vec2( 1.0, -1.0 ) ) );
  float sw = edgeTone( colorAt( px + vec2( -1.0, 1.0 ) ) );
  float se = edgeTone( colorAt( px + vec2( 1.0, 1.0 ) ) );
  float mid = edgeTone( m );
  float lo = min( mid, min( min( nw, ne ), min( sw, se ) ) );
  float hi = max( mid, max( max( nw, ne ), max( sw, se ) ) );
  if ( hi - lo < max( 0.02, hi * 0.06 ) ) return m;
  vec2 dir = vec2( ( sw + se ) - ( nw + ne ), ( nw + sw ) - ( ne + se ) );
  float least = max( ( nw + ne + sw + se ) * 0.03125, 0.0078125 );
  dir = clamp( dir / ( min( abs( dir.x ), abs( dir.y ) ) + least ), -8.0, 8.0 );
  vec3 a = 0.5 * ( colorAt( px - dir / 6.0 ) + colorAt( px + dir / 6.0 ) );
  vec3 b = 0.5 * a + 0.25 * ( colorAt( px - dir * 0.5 ) + colorAt( px + dir * 0.5 ) );
  float tone = edgeTone( b );
  return tone < lo || tone > hi ? a : b;
}

void main() {
  vec2 px = floor( gl_FragCoord.xy ) + 0.5;
  vec3 c = smoothed( px );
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
  const scene = new WebGLRenderTarget(1, 1, { depthBuffer: true })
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
  const aoMat = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: AO_FRAG,
    uniforms: { ...depthU, uRadius: { value: radius }, uHeight: { value: 1 }, uScale: { value: 0.05 } },
    depthTest: false,
    depthWrite: false,
  })
  const compMat = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: COMPOSITE_FRAG,
    uniforms: {
      ...depthU,
      tColor: { value: scene.texture },
      tAO: { value: ao.texture },
      uAOBounds: { value: new Vector4() },
      uTexel: { value: new Vector2() },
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

  function fit(w: number, h: number) {
    if (scene.width === w && scene.height === h) return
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
    aoMat.uniforms.uHeight.value = view.w
    // How deep the shade reaches, as a share of the distance: the sample circle's own size in the world.
    aoMat.uniforms.uScale.value = (2 * radius) / cam.projectionMatrix.elements[5]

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

  return () => {
    renderer.render = render
    scene.depthTexture?.dispose()
    scene.dispose()
    ao.dispose()
    aoMat.dispose()
    compMat.dispose()
    quad.geometry.dispose()
  }
}

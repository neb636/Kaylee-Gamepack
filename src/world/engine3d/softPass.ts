// The soft look's contact shade (look.ts): where two things meet or one stands in front of another, the one behind gets
// a soft lilac shadow, the way a clay or vinyl toy photographed under a soft lamp does. It's what keeps a green tree
// apart from the green hill behind it, a house apart from the cloud it sits in, a character's arm apart from its body,
// with no outline.
//
// How: every frame drawn to the screen is drawn into a texture first (with its depth), then put on the screen through
// one full-screen pass that darkens each pixel by how much nearby things sit in front of it (a depth-only ambient
// occlusion, at half size, softened on the way up). One extra pass, no second draw of the scene: it works on every 3D
// world at once, with no changes to any of them.
//
// Only in the soft look, and only for frames drawn to the screen with a perspective camera; anything a world draws into
// its own texture (reflections, photos) is left alone. ?soft=ao:0 turns it off.
import {
  DepthTexture,
  FloatType,
  Matrix4,
  Mesh,
  NoColorSpace,
  OrthographicCamera,
  PlaneGeometry,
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
import { SOFT_LOOK } from './look'
import { lighting } from './study/mode'
import { createStudio } from './study/studio'
import { FINISH, OCCLUSION } from './study/lens'

const DEPTH = /* glsl */ `
uniform sampler2D tDepth;
uniform mat4 uInvProj;
uniform bool uZ01;
uniform float uBg;
uniform vec4 uViewport;

// Distance from the eye (view-space depth) at a pixel of the full-size buffer; < 0 for the cleared background.
float softZ( vec2 px ) {
  // (The texel under the point, and its center: rounding the same way for every sample keeps pairs symmetric.)
  px = floor( clamp( px, uViewport.xy, uViewport.xy + uViewport.zw - 1.0 ) ) + 0.5;
  float d = texelFetch( tDepth, ivec2( px ), 0 ).r;
  if ( d == uBg ) return -1.0;
  vec2 ndc = ( px - uViewport.xy ) / uViewport.zw * 2.0 - 1.0;
  vec4 p = uInvProj * vec4( ndc, uZ01 ? d : d * 2.0 - 1.0, 1.0 );
  return -p.z / p.w;
}
`

const VERT = /* glsl */ `
void main() {
  gl_Position = vec4( position.xy, 0.0, 1.0 );
}
`

/** Half size: how much nearby things sit in front of each pixel. */
const AO_FRAG = /* glsl */ `
${DEPTH}
uniform float uRadius;
uniform float uScale;
uniform float uFar;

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
  float r = uRadius * uViewport.w;
  float sum = 0.0;
  for ( int i = 0; i < 8; i++ ) {
    float t = ( float( i ) + 0.5 ) / 8.0;
    float a = spin + float( i ) * 2.3999632;
    vec2 o = vec2( cos( a ), sin( a ) ) * r * sqrt( t );
    for ( int s = -1; s <= 1; s += 2 ) {
      float zs = softZ( px + float( s ) * o );
      // How much nearer the sample is, as a share of the distance (> 0: it's in front).
      float d = zs > 0.0 ? ( z / zs - 1.0 ) / uScale : -1.0;
      // Something far in front (a character against the distant hills) casts only a faint halo.
      float w = 1.0 - 0.7 * smoothstep( 1.0, uFar, abs( d ) );
      sum += clamp( d, -1.0, 1.0 ) * w;
    }
  }
  sum /= 16.0;
  gl_FragColor = vec4( max( sum, 0.0 ), 0.0, 0.0, 1.0 );
}
`

/** Full size: the frame with its contact shade, softened and tinted in each color's own deeper hue. */
const COMPOSITE_FRAG = /* glsl */ `
${DEPTH}
uniform sampler2D tColor;
uniform sampler2D tAO;
uniform vec2 uAOSize;
uniform float uStrength;
uniform vec3 uTint;
uniform float uRich;
uniform bool uDebug;

void main() {
  vec2 px = floor( gl_FragCoord.xy ) + 0.5;
  vec3 c = texelFetch( tColor, ivec2( px ), 0 ).rgb;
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
      vec2 q = clamp( hp + vec2( x, y ), vec2( 0.0 ), uAOSize - 1.0 );
      float zq = softZ( q * 2.0 + 0.5 );
      float w = zq > 0.0 ? exp( -abs( zq / z - 1.0 ) * 60.0 ) : 0.0;
      w *= ( x == 0 && y == 0 ) ? 2.0 : 1.0;
      ao += texelFetch( tAO, ivec2( q ), 0 ).r * w;
      wsum += w;
    }
  }
  ao /= max( wsum, 1e-4 );
  float k = clamp( ao * uStrength, 0.0, 1.0 );
  if ( uDebug ) {
    gl_FragColor = vec4( vec3( 1.0 - k ), 1.0 );
    return;
  }
  // The shade deepens toward the color's own hue (green toward teal, pink toward rose), lilac on whites and greys.
  float top = max( max( c.r, c.g ), max( c.b, 1e-3 ) );
  vec3 tint = uTint * mix( vec3( 1.0 ), c / top, uRich );
  c *= mix( vec3( 1.0 ), tint, k );
  gl_FragColor = vec4( c, 1.0 );
}
`

/**
 * Puts the contact shade on every perspective frame `renderer` draws to the screen. Call before anything else wraps
 * `renderer.render` (the reversed-depth wrapper goes outside this one, so cameras are already reversed in here).
 * Returns how to take it off and free its textures.
 */
export function installSoftPass(renderer: WebGLRenderer, reversedDepth: boolean): () => void {
  const L = SOFT_LOOK
  const render = renderer.render.bind(renderer)
  const studio = lighting ? createStudio(renderer, reversedDepth) : null

  const scene = new WebGLRenderTarget(1, 1, { samples: 4, depthBuffer: true })
  scene.depthTexture = new DepthTexture(1, 1, FloatType)
  // Draw into the texture exactly as onto the screen: three.js compiles shaders for a render target with linear output,
  // which would mean a second set of every world's shaders (a stall) and the wrong colors from the ones that write their
  // colors straight out. Marked as an XR target, three.js uses the texture's color space for the shaders' output instead.
  // The texture is made as a plain 8-bit one (no color space) and only then marked sRGB, so it stores the sRGB values
  // the shaders write, as the screen does (an sRGB texture would encode them a second time).
  ;(scene as WebGLRenderTarget & { isXRRenderTarget: boolean }).isXRRenderTarget = true
  const ao = new WebGLRenderTarget(1, 1, { depthBuffer: false })

  const depthU = {
    ...studio?.uniforms,
    tDepth: { value: scene.depthTexture },
    uInvProj: { value: new Matrix4() },
    uZ01: { value: reversedDepth },
    uBg: { value: reversedDepth ? 0 : 1 },
    uViewport: { value: new Vector4() },
  }
  const aoMat = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: AO_FRAG,
    uniforms: { ...depthU, uRadius: { value: L.aoRadius }, uScale: { value: 0.05 }, uFar: { value: L.aoFar } },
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
      uAOSize: { value: new Vector2() },
      uStrength: { value: L.ao },
      uTint: { value: L.aoTint },
      uRich: { value: L.aoRich },
      uDebug: { value: L.aoDebug > 0 },
    },
    depthTest: false,
    depthWrite: false,
  })
  const quad = new Mesh(new PlaneGeometry(2, 2))
  let inStudy = false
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
    compMat.uniforms.uAOSize.value.set(ao.width, ao.height)
  }

  renderer.render = (s, camera: Camera) => {
    const cam = camera as PerspectiveCamera
    if (L.ao <= 0 || renderer.getRenderTarget() !== null || !cam.isPerspectiveCamera) return render(s, camera)
    const pr = renderer.getPixelRatio()
    renderer.getDrawingBufferSize(size)
    fit(size.x, size.y)
    // The world's viewport and scissor (a photo's corner, the cinema bars), in buffer pixels, for the texture too.
    renderer.getViewport(view).multiplyScalar(pr).floor()
    renderer.getScissor(cut).multiplyScalar(pr).floor()
    scene.viewport.copy(view)
    scene.scissor.copy(cut)
    scene.scissorTest = renderer.getScissorTest()

    studio?.shadows(s, camera, render)
    // A game link can leave the comparison scenes while keeping the same renderer.
    if (studio && studio.active !== inStudy) {
      inStudy = studio.active
      aoMat.fragmentShader = inStudy ? DEPTH + OCCLUSION : AO_FRAG
      compMat.fragmentShader = inStudy ? DEPTH + FINISH : COMPOSITE_FRAG
      aoMat.needsUpdate = compMat.needsUpdate = true
    }
    renderer.setRenderTarget(scene)
    render(s, camera)
    studio?.project(camera)

    depthU.uInvProj.value.copy(cam.projectionMatrixInverse)
    depthU.uViewport.value.copy(view)
    // How deep the shade reaches, as a share of the distance: the sample circle's own size in the world.
    aoMat.uniforms.uScale.value = (2 * L.aoRadius) / cam.projectionMatrix.elements[5]
    aoMat.uniforms.uRadius.value = L.aoRadius
    aoMat.uniforms.uFar.value = L.aoFar
    compMat.uniforms.uStrength.value = L.ao

    // The two passes add their draws to the world's count instead of replacing it.
    renderer.info.autoReset = false
    try {
      quad.material = aoMat
      renderer.setRenderTarget(ao)
      render(quadScene, quadCam)
      quad.material = compMat
      renderer.setRenderTarget(null)
      render(quadScene, quadCam)
    } finally {
      renderer.info.autoReset = true
    }
  }

  return () => {
    studio?.dispose()
    renderer.render = render
    scene.depthTexture?.dispose()
    scene.dispose()
    ao.dispose()
    aoMat.dispose()
    compMat.dispose()
    quad.geometry.dispose()
  }
}

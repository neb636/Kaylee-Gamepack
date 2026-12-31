// How a frame is finished in the golden look (goldenLook.ts): the world is drawn into a texture (with its depth) and put
// on the screen through a few small full-screen passes, so it works on every 3D world with no changes to any of them.
//
//   contact shade  where things touch or sit just in front of each other, the one behind darkens in its own deeper hue
//                  (depth only, at half size). Kept to real contact: something standing well in front casts nothing
//                  here; the sun's shadow (shadows.ts) does that job, with a direction, so nothing wears a halo.
//   glow           bright things bloom softly into what's around them (three small blurred copies of the frame).
//   air            far things drift toward the sky's color, so what's near stands out from what's behind it.
//   soft focus     far things go a little soft, like a toy set photographed up close.
//   color          richness, contrast, a tint on the dark end and the bright end, darker corners.
//
// Only for frames drawn to the screen with a perspective camera; anything a world draws into its own texture is left
// alone. It stands in for the daylight look's pass (softPass.ts), which it follows in how it draws into its texture and
// smooths edges: 4x multisampled first, FXAA in the last pass once a device can't keep up (View3D's slow-device steps).
import {
  DepthTexture,
  FloatType,
  LinearFilter,
  Mesh,
  NoColorSpace,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderTarget,
  type Camera,
  type Fog,
  type Object3D,
  type PerspectiveCamera,
  type WebGLRenderer,
} from 'three'
import { flag } from './flags'
import { lightStyle, prepareDaylight } from './look'
import { aimShadows, SUN } from './shadows'
import type { GoldenLook } from './goldenLook'

const DEPTH = /* glsl */ `
uniform sampler2D tDepth;
uniform vec2 uUnproject;
uniform float uBg;
uniform vec4 uBounds;

// Distance from the eye (view-space depth) at a pixel of the full-size buffer; < 0 for the cleared background.
float eyeZ( vec2 px ) {
  // (The texel under the point: rounding the same way for every sample keeps opposite pairs symmetric.)
  px = floor( clamp( px, uBounds.xy, uBounds.zw ) );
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

/** Half size: how much nearby things sit just in front of each pixel. */
const AO_FRAG = /* glsl */ `
${DEPTH}
uniform float uRadius;
uniform float uScale;
uniform float uRange;
uniform float uHeight;

void main() {
  vec2 px = floor( gl_FragCoord.xy ) * 2.0 + 0.5;
  float z = eyeZ( px );
  if ( z <= 0.0 ) {
    gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
    return;
  }
  // Pairs of samples on a spiral, turned per pixel (the way up smooths the grain). Pairs opposite each other cancel on
  // any flat surface (1/z is linear across a plane on screen), so floors and walls don't shade themselves.
  float spin = 6.2831853 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
  float r = uRadius * uHeight;
  float sum = 0.0;
  for ( int i = 0; i < 6; i++ ) {
    float t = ( float( i ) + 0.5 ) / 6.0;
    float a = spin + float( i ) * 2.3999632;
    vec2 o = vec2( cos( a ), sin( a ) ) * r * sqrt( t );
    for ( int s = -1; s <= 1; s += 2 ) {
      float zs = eyeZ( px + float( s ) * o );
      // How much nearer the sample is, in sample-circle sizes (> 0: it's in front).
      float d = zs > 0.0 ? ( z / zs - 1.0 ) / uScale : -1.0;
      // Only what's close in front shades: something standing well in front leaves no halo.
      float w = 1.0 - smoothstep( 1.0, uRange, abs( d ) );
      sum += clamp( d, -1.0, 1.0 ) * w;
    }
  }
  gl_FragColor = vec4( max( sum / 12.0, 0.0 ), 0.0, 0.0, 1.0 );
}
`

/** A quarter size: each pixel the average of the 4x4 under it. Far (soft-focus) pixels count for more than near ones,
 *  so a sharp thing in front doesn't smear into the soft background behind it. */
const QUARTER_FRAG = /* glsl */ `
${DEPTH}
uniform sampler2D tColor;
uniform vec2 uTexel;
uniform vec3 uFocus;

void main() {
  vec2 at = floor( gl_FragCoord.xy ) * 4.0 + 2.0;
  vec3 c = vec3( 0.0 );
  float wsum = 0.0;
  for ( int y = -1; y <= 1; y += 2 ) {
    for ( int x = -1; x <= 1; x += 2 ) {
      vec2 p = at + vec2( x, y );
      float w = 0.02;
      if ( uFocus.z > 0.0 ) {
        float z = eyeZ( p );
        w += z > 0.0 ? smoothstep( uFocus.x, uFocus.y, z ) : 1.0;
      }
      c += texture2D( tColor, p * uTexel ).rgb * w;
      wsum += w;
    }
  }
  gl_FragColor = vec4( c / wsum, 1.0 );
}
`

/** Half the size again, blurred: the four diagonal neighbors and the middle. With uFrom below 1, only what's bright. */
const DOWN_FRAG = /* glsl */ `
uniform sampler2D tSrc;
uniform vec2 uTexel;
uniform float uFrom;

void main() {
  vec2 uv = gl_FragCoord.xy * 2.0 * uTexel;
  vec3 c = texture2D( tSrc, uv ).rgb * 4.0;
  for ( int y = -1; y <= 1; y += 2 ) for ( int x = -1; x <= 1; x += 2 ) c += texture2D( tSrc, uv + vec2( x, y ) * uTexel ).rgb;
  c /= 8.0;
  // (Bright, not just colorful: a white wall glows, a strong pink doesn't.)
  float bright = dot( c, vec3( 0.299, 0.587, 0.114 ) ) * 0.7 + min( c.r, min( c.g, c.b ) ) * 0.3;
  gl_FragColor = vec4( c * smoothstep( uFrom, 1.0, bright ), 1.0 );
}
`

/** Back up one size, blurred wider, with the sharper copy of that size added. */
const UP_FRAG = /* glsl */ `
uniform sampler2D tSrc;
uniform sampler2D tAdd;
uniform vec2 uTexel;
uniform vec2 uAddTexel;

void main() {
  vec2 uv = gl_FragCoord.xy * uAddTexel;
  vec3 c = vec3( 0.0 );
  for ( int y = -1; y <= 1; y += 2 ) for ( int x = -1; x <= 1; x += 2 ) c += texture2D( tSrc, uv + vec2( x, y ) * uTexel ).rgb;
  gl_FragColor = vec4( c * 0.25 * 0.6 + texture2D( tAdd, uv ).rgb * 0.4, 1.0 );
}
`

/** Full size: the frame with its contact shade, air, glow and color. */
const COMPOSITE_FRAG = /* glsl */ `
${DEPTH}
uniform sampler2D tColor;
uniform sampler2D tAO;
uniform sampler2D tGlow;
uniform sampler2D tSoft;
uniform vec2 uSoftTexel;
uniform vec3 uFocus;
uniform vec2 uAOSize;
uniform vec2 uSize;
uniform float uAO;
uniform vec3 uAOTint;
uniform float uAORich;
uniform float uGlow;
uniform float uSaturation;
uniform float uContrast;
uniform vec3 uDarks;
uniform vec3 uBrights;
uniform float uHaze;
uniform vec3 uHazeColor;
uniform vec2 uHazeSpan;
uniform vec2 uFogSpan;
uniform vec3 uGlare;
uniform vec2 uSunAt;
uniform float uVignette;
uniform vec3 uVignetteTint;
uniform float uVignetteRich;
uniform int uDebug;
uniform bool uSmooth;

// Smoothed edges, when the world was drawn with one sample per pixel: where the picture steps (an edge), blend along
// it (FXAA, Timothy Lottes' short version).
float edgeTone( vec3 c ) { return dot( c, vec3( 0.35, 0.5, 0.15 ) ) + 0.25 * abs( c.r - c.b ); }
vec3 smoothed( vec2 px ) {
  vec2 inv = 1.0 / uSize;
  vec2 uv = px * inv;
  vec3 m = texture2D( tColor, uv ).rgb;
  float nw = edgeTone( texture2D( tColor, uv + vec2( -1.0, -1.0 ) * inv ).rgb );
  float ne = edgeTone( texture2D( tColor, uv + vec2( 1.0, -1.0 ) * inv ).rgb );
  float sw = edgeTone( texture2D( tColor, uv + vec2( -1.0, 1.0 ) * inv ).rgb );
  float se = edgeTone( texture2D( tColor, uv + vec2( 1.0, 1.0 ) * inv ).rgb );
  float mid = edgeTone( m );
  float lo = min( mid, min( min( nw, ne ), min( sw, se ) ) );
  float hi = max( mid, max( max( nw, ne ), max( sw, se ) ) );
  if ( hi - lo < max( 0.02, hi * 0.06 ) ) return m;
  vec2 dir = vec2( -( ( nw + ne ) - ( sw + se ) ), ( nw + sw ) - ( ne + se ) );
  float least = max( ( nw + ne + sw + se ) * 0.03125, 0.0078125 );
  dir = clamp( dir / ( min( abs( dir.x ), abs( dir.y ) ) + least ), -8.0, 8.0 ) * inv;
  vec3 a = 0.5 * ( texture2D( tColor, uv + dir * ( 1.0 / 3.0 - 0.5 ) ).rgb + texture2D( tColor, uv + dir * ( 2.0 / 3.0 - 0.5 ) ).rgb );
  vec3 b = a * 0.5 + 0.25 * ( texture2D( tColor, uv - dir * 0.5 ).rgb + texture2D( tColor, uv + dir * 0.5 ).rgb );
  float tone = edgeTone( b );
  return tone < lo || tone > hi ? a : b;
}

void main() {
  vec2 px = floor( gl_FragCoord.xy ) + 0.5;
  vec3 c = uSmooth ? smoothed( px ) : texelFetch( tColor, ivec2( px ), 0 ).rgb;
  float z = eyeZ( px );
  float k = 0.0;
  vec2 uv = gl_FragCoord.xy / uSize;
  // How near the sun's side of the picture this is (it warms the air there, and glows over all of it below).
  float sunny = 1.0 - smoothstep( 0.0, 1.05, length( ( uv - uSunAt ) * vec2( 1.0, 0.85 ) ) );
  sunny *= sunny;
  // Soft focus: far things (and the sky) take the small soft copy of the frame.
  if ( uFocus.z > 0.0 ) {
    float far = uFocus.z * ( z > 0.0 ? smoothstep( uFocus.x, uFocus.y, z ) : 1.0 );
    if ( far > 0.003 ) {
      vec3 soft = texture2D( tSoft, uv ).rgb * 2.0;
      for ( int y = -1; y <= 1; y += 2 ) for ( int x = -1; x <= 1; x += 2 ) soft += texture2D( tSoft, uv + vec2( x, y ) * uSoftTexel * 1.3 ).rgb;
      c = mix( c, soft / 6.0, far );
    }
  }
  if ( z > 0.0 ) {
    // The half-size shade under this pixel and its three neighbors, skipping those at another depth, so it doesn't
    // bleed across a silhouette.
    vec2 hp = px * 0.5 - 0.5;
    vec2 base = floor( hp );
    vec2 fr = hp - base;
    float ao = 0.0;
    float wsum = 0.0;
    for ( int y = 0; y <= 1; y++ ) {
      for ( int x = 0; x <= 1; x++ ) {
        vec2 q = clamp( base + vec2( x, y ), vec2( 0.0 ), uAOSize - 1.0 );
        float zq = eyeZ( q * 2.0 + 0.5 );
        float w = zq > 0.0 ? exp( -abs( zq / z - 1.0 ) * 60.0 ) : 0.0;
        w *= ( x == 0 ? 1.0 - fr.x : fr.x ) * ( y == 0 ? 1.0 - fr.y : fr.y ) + 0.05;
        ao += texelFetch( tAO, ivec2( q ), 0 ).r * w;
        wsum += w;
      }
    }
    k = clamp( ao / max( wsum, 1e-4 ) * uAO, 0.0, 1.0 );
    // (What the fog has hidden takes no shade: it would come back as specks on the white.)
    if ( uFogSpan.y > 0.0 ) k *= 1.0 - smoothstep( uFogSpan.x, uFogSpan.y, z );
    // The shade deepens toward the color's own hue (green toward teal, pink toward rose).
    float top = max( max( c.r, c.g ), max( c.b, 1e-3 ) );
    c *= mix( vec3( 1.0 ), uAOTint * mix( vec3( 1.0 ), c / top, uAORich ), k );
    // Air between the camera and far things.
    c = mix( c, min( uHazeColor + uGlare * sunny, vec3( 1.0 ) ), uHaze * smoothstep( uHazeSpan.x, uHazeSpan.y, z ) );
  }
  if ( uDebug == 1 ) {
    gl_FragColor = vec4( vec3( 1.0 - k ), 1.0 );
    return;
  }
  // Glow, laid on like light (never past white).
  vec3 glow = texture2D( tGlow, uv ).rgb * uGlow;
  if ( uDebug == 2 ) {
    gl_FragColor = vec4( glow, 1.0 );
    return;
  }
  c = 1.0 - ( 1.0 - c ) * ( 1.0 - glow );
  // Color: richness, then contrast (an S curve: darks a little deeper, brights a little brighter, the ends held).
  float luma = dot( c, vec3( 0.299, 0.587, 0.114 ) );
  c = mix( vec3( luma ), c, uSaturation );
  c = clamp( c, 0.0, 1.0 );
  c = mix( c, c * c * ( 3.0 - 2.0 * c ), uContrast );
  c *= mix( uDarks, uBrights, smoothstep( 0.0, 1.0, luma ) );
  // The sun's own glow.
  c = 1.0 - ( 1.0 - c ) * ( 1.0 - uGlare * sunny );
  // Darker corners, deeper in each color's own hue (the edge of a lamp's pool of light).
  vec2 v = ( uv - 0.5 ) * vec2( 1.0, uSize.y / uSize.x * 1.3 );
  float vtop = max( max( c.r, c.g ), max( c.b, 1e-3 ) );
  c *= mix( vec3( 1.0 ), uVignetteTint * mix( vec3( 1.0 ), c / vtop, uVignetteRich ), uVignette * smoothstep( 0.3, 0.8, length( v ) ) );
  gl_FragColor = vec4( c, 1.0 );
}
`

/**
 * Finishes every perspective frame `renderer` draws to the screen in the look, and aims the sun's shadows first. Call
 * before anything else wraps `renderer.render` (the reversed-depth wrapper goes outside this one, so cameras are already
 * reversed in here). `lookOf` says which look's numbers a scene is finished with: read every frame, so one pass serves
 * them all. Returns how to take it off and free its textures.
 */
export function installLookPass(renderer: WebGLRenderer, reversedDepth: boolean, render: WebGLRenderer['render'], lookOf: (scene: Object3D) => GoldenLook) {
  // Multisampled unless the device fell back to FXAA. `?aa=msaa|fxaa` holds one (as softPass.ts).
  const held = flag('aa')
  const msaaSamples = 4
  let multisampled = held !== 'fxaa'
  const scene = new WebGLRenderTarget(1, 1, { samples: multisampled ? msaaSamples : 0, depthBuffer: true })
  scene.depthTexture = new DepthTexture(1, 1, FloatType)
  // Drawn into the texture exactly as onto the screen (see softPass.ts for why it's marked as an XR target and made
  // without a color space first): one set of shaders, the same colors.
  ;(scene as WebGLRenderTarget & { isXRRenderTarget: boolean }).isXRRenderTarget = true
  const small = () => new WebGLRenderTarget(1, 1, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter })
  const ao = new WebGLRenderTarget(1, 1, { depthBuffer: false })
  const g4 = small()
  const g8 = small()
  const g16 = small()
  const up8 = small()

  const depthU = {
    tDepth: { value: scene.depthTexture },
    // 1 / distance is a straight line in the depth value: its slope and start.
    uUnproject: { value: new Vector2() },
    uBg: { value: reversedDepth ? 0 : 1 },
    // The pixels this picture may read (its viewport within its scissor, first and last pixel), as softPass.ts.
    uBounds: { value: new Vector4() },
  }
  const pass = (fragmentShader: string, uniforms: ShaderMaterial['uniforms']) => new ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false })
  const aoMat = pass(AO_FRAG, { ...depthU, uRadius: { value: 0 }, uScale: { value: 0.05 }, uRange: { value: 2 }, uHeight: { value: 1 } })
  const focusU = { value: new Vector3() }
  const quarterMat = pass(QUARTER_FRAG, { ...depthU, tColor: { value: scene.texture }, uTexel: { value: new Vector2() }, uFocus: focusU })
  const downMat = pass(DOWN_FRAG, { tSrc: { value: g4.texture }, uTexel: { value: new Vector2() }, uFrom: { value: 0 } })
  const upMat = pass(UP_FRAG, { tSrc: { value: g16.texture }, tAdd: { value: g8.texture }, uTexel: { value: new Vector2() }, uAddTexel: { value: new Vector2() } })
  const compMat = pass(COMPOSITE_FRAG, {
    ...depthU,
    tColor: { value: scene.texture },
    tAO: { value: ao.texture },
    tGlow: { value: up8.texture },
    tSoft: { value: g4.texture },
    uSoftTexel: { value: new Vector2() },
    uFocus: focusU,
    uAOSize: { value: new Vector2() },
    uSize: { value: new Vector2() },
    // (The look's own numbers: dress() sets them for the scene being drawn.)
    uAO: { value: 0 },
    uAOTint: { value: [1, 1, 1] },
    uAORich: { value: 0 },
    uGlow: { value: 0 },
    uSaturation: { value: 1 },
    uContrast: { value: 0 },
    uDarks: { value: [1, 1, 1] },
    uBrights: { value: [1, 1, 1] },
    uHaze: { value: 0 },
    uHazeColor: { value: [1, 1, 1] },
    uHazeSpan: { value: new Vector2() },
    uFogSpan: { value: new Vector2() },
    uGlare: { value: new Vector3() },
    uSunAt: { value: new Vector2(1.04, 1.08) },
    uVignette: { value: 0 },
    uVignetteTint: { value: [1, 1, 1] },
    uVignetteRich: { value: 0 },
    uDebug: { value: 0 },
    // (A uniform, not a define: falling back to FXAA mid-game mustn't compile a new shader.)
    uSmooth: { value: !multisampled },
  })
  // (FXAA reads between pixels; a multisampled frame reads whole pixels, where the filter doesn't matter.)
  scene.texture.minFilter = scene.texture.magFilter = LinearFilter
  const quad = new Mesh(new PlaneGeometry(2, 2))
  quad.frustumCulled = false
  const quadScene = new Scene()
  quadScene.add(quad)
  const quadCam = new OrthographicCamera()

  let dressed: GoldenLook | null = null
  function dress(L: GoldenLook) {
    if (L === dressed) return
    dressed = L
    aoMat.uniforms.uRadius.value = L.aoRadius
    aoMat.uniforms.uRange.value = L.aoRange
    const u = compMat.uniforms
    u.uAO.value = L.ao
    u.uAOTint.value = L.aoTint
    u.uAORich.value = L.aoRich
    u.uSaturation.value = L.saturation
    u.uContrast.value = L.contrast
    u.uDarks.value = L.darks
    u.uBrights.value = L.brights
    u.uHaze.value = L.haze
    u.uHazeColor.value = L.hazeColor
    u.uVignette.value = L.vignette
    u.uVignetteTint.value = L.vignetteTint
    u.uVignetteRich.value = L.vignetteRich
    u.uDebug.value = L.debug
  }

  const size = new Vector2()
  const view = new Vector4()
  const cut = new Vector4()
  const sunward = new Vector3()

  let stale = false
  function fit(w: number, h: number) {
    if (scene.width === w && scene.height === h && !stale) return
    stale = false
    scene.dispose()
    scene.samples = multisampled ? msaaSamples : 0
    scene.texture.colorSpace = NoColorSpace
    scene.setSize(w, h)
    renderer.initRenderTarget(scene)
    scene.texture.colorSpace = SRGBColorSpace
    ao.setSize(Math.ceil(w / 2), Math.ceil(h / 2))
    g4.setSize(Math.ceil(w / 4), Math.ceil(h / 4))
    g8.setSize(Math.ceil(g4.width / 2), Math.ceil(g4.height / 2))
    up8.setSize(g8.width, g8.height)
    g16.setSize(Math.ceil(g8.width / 2), Math.ceil(g8.height / 2))
    compMat.uniforms.uAOSize.value.set(ao.width, ao.height)
    compMat.uniforms.uSize.value.set(w, h)
    compMat.uniforms.uSoftTexel.value.set(1 / g4.width, 1 / g4.height)
  }

  const draw = (material: ShaderMaterial, target: WebGLRenderTarget | null) => {
    quad.material = material
    renderer.setRenderTarget(target)
    render(quadScene, quadCam)
  }

  const drawFrame: WebGLRenderer['render'] = (s, camera: Camera) => {
    const cam = camera as PerspectiveCamera
    if (renderer.getRenderTarget() !== null || !cam.isPerspectiveCamera || !(s as Scene).isScene) return render(s, camera)
    const L = lookOf(s)
    dress(L)
    // (A world that only takes this finish keeps the daylight look's lights and shadows: look.ts.)
    if (lightStyle(s)) aimShadows(renderer, s as Scene, camera)
    else prepareDaylight(s, camera)
    // The sun's own glow comes in over the edge of the picture it stands beyond, and fades as the camera turns its back
    // on it (shadows.ts knows where it is).
    sunward.copy(SUN.toward).transformDirection(cam.matrixWorldInverse)
    const side = Math.max(-1, Math.min(1, sunward.x / 0.5))
    compMat.uniforms.uSunAt.value.set(0.5 + 0.54 * side, 1.08)
    compMat.uniforms.uGlare.value.set(...L.glareTint).multiplyScalar(L.glare * (1 - Math.max(0, Math.min(1, (sunward.z - 0.35) / 0.65)) * 0.7))
    const pr = renderer.getPixelRatio()
    renderer.getDrawingBufferSize(size)
    fit(size.x, size.y)
    // The world's viewport and scissor (a photo's corner, the cinema bars), in buffer pixels, for the texture too.
    renderer.getViewport(view).multiplyScalar(pr).floor()
    renderer.getScissor(cut).multiplyScalar(pr).floor()
    const scissor = renderer.getScissorTest()
    scene.viewport.copy(view)
    scene.scissor.copy(cut)
    scene.scissorTest = scissor

    // One count for the whole frame: the shadow picture's draws (three forgets them), the world's and the passes'.
    renderer.info.reset()
    renderer.info.autoReset = false
    try {
      renderer.setRenderTarget(scene)
      render(s, camera)
    } catch (e) {
      renderer.info.autoReset = true
      throw e
    }

    // Depth back to distance (as softPass.ts): reversed depth is stored as it is; normal depth as 0..1 for -1..1.
    const e = cam.projectionMatrix.elements
    const { 11: slope, 15: start } = cam.projectionMatrixInverse.elements
    if (reversedDepth) depthU.uUnproject.value.set(slope, start)
    else depthU.uUnproject.value.set(2 * slope, start - slope)
    // The two halves of the snorkelling scene share a target: never sample across the waterline (as softPass.ts).
    const bounds = depthU.uBounds.value
    bounds.set(view.x, view.y, view.x + view.z - 1, view.y + view.w - 1)
    if (scissor) {
      bounds.x = Math.max(bounds.x, cut.x)
      bounds.y = Math.max(bounds.y, cut.y)
      bounds.z = Math.min(bounds.z, cut.x + cut.z - 1)
      bounds.w = Math.min(bounds.w, cut.y + cut.w - 1)
    }
    aoMat.uniforms.uHeight.value = view.w
    // How deep the contact shade reaches, as a share of the distance: the sample circle's own size in the world.
    aoMat.uniforms.uScale.value = (2 * L.aoRadius) / e[5]
    // How far away what the camera looks at is (camera.ts says; else as far as the spot the sun lights).
    const focus = (cam.userData.focus as number | undefined) ?? SUN.focus
    compMat.uniforms.uHazeSpan.value.set(focus * L.hazeFrom, focus * L.hazeTo)
    // A world with thick fog can ask for its contact shade to go with it (`scene.userData.fogHidesShade`).
    const fog = (s as Scene).fog as Fog | null
    if (fog && 'far' in fog && s.userData.fogHidesShade) compMat.uniforms.uFogSpan.value.set(fog.near, fog.far)
    else compMat.uniforms.uFogSpan.value.set(0, 0)
    // A frame in a corner of the screen (a photo) or one half of it (the snorkel's waterline) gets no glow and no soft
    // focus: the small copies are of the whole screen.
    const whole = bounds.x <= 0 && bounds.y <= 0 && bounds.z >= size.x - 1 && bounds.w >= size.y - 1
    const glow = whole && L.bloom > 0
    const soft = whole && L.focus > 0
    compMat.uniforms.uGlow.value = glow ? L.bloom : 0
    focusU.value.set(focus * L.focusFrom, focus * L.focusTo, soft ? L.focus : 0)

    try {
      if (L.ao > 0) draw(aoMat, ao)
      if (glow || soft) {
        // (The small copies are drawn whole, whatever the world's viewport and scissor.)
        renderer.setScissorTest(false)
        quarterMat.uniforms.uTexel.value.set(1 / size.x, 1 / size.y)
        draw(quarterMat, g4)
        if (glow) {
          downMat.uniforms.tSrc.value = g4.texture
          downMat.uniforms.uTexel.value.set(1 / g4.width, 1 / g4.height)
          downMat.uniforms.uFrom.value = L.bloomFrom
          draw(downMat, g8)
          downMat.uniforms.tSrc.value = g8.texture
          downMat.uniforms.uTexel.value.set(1 / g8.width, 1 / g8.height)
          downMat.uniforms.uFrom.value = 0
          draw(downMat, g16)
          upMat.uniforms.uTexel.value.set(1 / g16.width, 1 / g16.height)
          upMat.uniforms.uAddTexel.value.set(1 / up8.width, 1 / up8.height)
          draw(upMat, up8)
        }
        renderer.setScissorTest(scissor)
      }
      draw(compMat, null)
    } finally {
      renderer.info.autoReset = true
    }
  }

  return {
    drawFrame,
    /** Multisampling (true) or FXAA (false); the frame's texture is made again at the next draw. Returns what it is now. */
    multisample(on: boolean) {
      if (held === 'msaa' || held === 'fxaa' || on === multisampled) return multisampled
      multisampled = on
      compMat.uniforms.uSmooth.value = !on
      stale = true
      return multisampled
    },
    dispose() {
      scene.depthTexture?.dispose()
      for (const t of [scene, ao, g4, g8, g16, up8]) t.dispose()
      for (const m of [aoMat, quarterMat, downMat, upMat, compMat]) m.dispose()
      quad.geometry.dispose()
    },
  }
}

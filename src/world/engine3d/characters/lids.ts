// Lids, gaze and light on the eye's own curved skin. The iris stays round
// behind the opening. Each eye has its own uniforms, including through a wink.
import { Color, Vector2, Vector4, type MeshToonMaterial } from 'three'
import { clamp, DEG } from '../../../sdk/math'
import type { ExpressionPose } from './expressions'
import type { EyeLook, ToyEye } from './eyes'

const lids = /* glsl */ `
  vec2 q = (vMapUv - 0.5) * uSocket.x;
  float widen = max(0., -uLids.x) + uLife.x;
  // Only the opening grows in surprise. Paint the iris on a separate
  // coordinate system, so looking to the side never bends a pupil.
  mat2 turn = mat2(uSocket.z, -uSocket.w, uSocket.w, uSocket.z);
  vec2 aperture = vec2(q.x, q.y / (1. + widen));
  vec4 eye = texture2D(map, 0.5 + aperture / uSocket.x);
  vec2 localEye = turn * aperture;
  float x = localEye.x / uSocket.y;
  float y = localEye.y;
  float aa = clamp(fwidth(y) * 0.63, 0.012, 0.2);
  vec2 p = (turn * (q - uLook.xy) - uIris.xy) / uIris.z;
  p.x /= uToy.y;
  float r = length(p);
  float edge = aa / uIris.z;
  float pupil = uIris.w * (1. + uLife.y);
  float iris = 1. - smoothstep(1. - edge, 1. + edge, r);
  float openEye = 1. - smoothstep(0.97 - aa, 1. + aa, length(vec2(x,y)));
  if (uRim.x < 0.25) openEye *= 1. - smoothstep(0.15, 0.21, y + 0.08*x*x);
  float gleam = smoothstep(0.04, 0.82, -p.y) * smoothstep(0.53, 0.92, r);
  // A dark limbal ring and a soft, jewel-coloured lower crescent.
  // (uRim.w: a plain toy's iris, flat with a thin edge and a crisp pupil.)
  float glossy = 1. - uRim.w;
  vec3 colour = mix(uPigment, uPigment * 0.23, smoothstep(-0.27, 0.73, p.y) * mix(0.22, 1., glossy));
  colour = mix(colour, uPigment * 2.42 + vec3(0.13, 0.067, 0.05), gleam * glossy);
  colour = mix(colour, vec3(0.024, 0.007, 0.014), smoothstep(mix(0.88, 0.81, glossy), 1., r) * mix(0.6, 1., glossy));
  float blur = 0.045 * mix(0.35, 1., glossy);
  colour = mix(colour, vec3(0.01, 0.005, 0.009), 1. - smoothstep(pupil - blur - edge, pupil + blur + edge, r));
  // A modelled toy's iris (uToy.x; eyes.ts TOY_EYES): plain brown paint, darker under the lid and warmer below, with a soft brown pupil.
  if (uToy.x > 0.5) {
    colour = uPigment * mix(uToyShade.x, uToyShade.y, smoothstep(uToyShade.z, uToyShade.w, p.y));
    colour *= 1. - 0.4 * smoothstep(0.88, 1., r);
    colour = mix(colour, uPigment * vec3(0.3, 0.32, 0.4), 1. - smoothstep(pupil - 0.05 - edge, pupil + 0.05 + edge, r));
  }
  // The light comes from the same side in both eyes (a plain toy's or vinyl toy's from the nose's side of each). A small parallax
  // shift leaves the glints on the cornea when the gaze changes.
  vec2 spec = p + turn * uLook.xy * 0.42;
  float spot = length((spec - uSpark.xy) * mix(vec2(1., 1.12), vec2(uToy.y, 1.), uToy.x));
  float gloss = 1. - smoothstep(uSpark.z - edge, uSpark.z + edge, spot);
  float pin = 1. - smoothstep(0.087 - edge, 0.087 + edge, length(spec + 1.31 * uSpark.xy));
  gloss = max(gloss, 0.84 * pin * uSpark.w);
  colour = mix(colour, vec3(1.), gloss);
  // Welling up (living/): the light swims in the wet, and it gathers along the lower lid.
  if (uLife.z > 0.) {
    float swim = length((spec + vec2(0.24 + 0.05 * sin(uLife.w * 3.1), 0.43 + 0.04 * cos(uLife.w * 2.3))) * vec2(0.8, 1.15));
    colour = mix(colour, vec3(1.), uLife.z * 0.8 * (1. - smoothstep(0.17, 0.27, swim)));
    colour = mix(colour, uPigment * 2.6 + vec3(0.2, 0.18, 0.2), uLife.z * 0.5 * smoothstep(0.1, 0.9, -p.y));
  }
  // The socket picture already contains the shadow of the upper lid.
  // An ink line, a lash or an opaque hood always covers the iris.
  eye.rgb *= mix(vec3(1.), colour, iris * openEye);
  float brim = uLife.z * openEye * exp(-pow((y + 0.86 * sqrt(max(0., 1. - x*x)) - 0.02 * sin(x * 9. + uLife.w * 2.6)) / 0.1, 2.));
  eye.rgb = mix(eye.rgb, vec3(0.93, 0.98, 1.), 0.75 * brim);

  float blink = uLook.w * (1. - uLids.z);
  float shut = uLids.z + blink;
  float bow = (uLids.w - 0.34 * blink) * (0.61 - x*x);
  float seam = bow + uLook.z * x - 0.07 * blink;
  float roof = uRim.x * sqrt(max(0., 1. - x*x));
  float top = mix(roof + 0.12 - max(0., uLids.x) + uLook.z*x, seam, shut);
  // The corners stay put while the upper lid sweeps down. The
  // lower lid rounds the opening and only rises late in the blink.
  float rim = -1.085 * sqrt(max(0., 1. - 0.96*x*x));
  float cheek = max(rim, -1.09 + uRim.y + uLids.y - 0.25*x*x);
  float bottom = mix(cheek, seam, shut * shut);
  float closing = smoothstep(0., 0.13, shut);
  // (A living face, the only one with a clock, moves its lids a hair at a time: the lash line has to be there at once.)
  float lid = max(smoothstep(0., uLife.w > 0. ? 0.07 : 0.2, uLids.x), closing);
  float lower = max(closing, smoothstep(0., 0.14, uLids.y));
  float under = smoothstep(-aa, aa, top - y);
  float over = smoothstep(-aa, aa, y - bottom);
  float base = eye.a;
  eye.a *= mix(1., under, lid) * mix(1., over, lower) * (1. - smoothstep(0.88, 0.99, shut));
  eye.rgb *= 1. - lower * 0.45 * (1. - smoothstep(bottom, bottom + 0.06 + aa, y));
  eye.rgb *= 1. - lid * 0.41 * smoothstep(top - 0.32, top, y);

  // Warm translucent shade picks up the actual coat below the lid, even
  // on a patch of dark fur. A thin fold catches the light above the lash.
  float endK = 1. - smoothstep(0.71, 1.04, abs(x));
  float fold = y - top;
  float skin = lid * endK * (1. - under) * (1. - smoothstep(roof - 0.13, roof + 0.06, y));
  float shade = skin * (0.065 + 0.19 * exp(-6. * max(0., fold)));
  float shine = skin * 0.088 * (1. - smoothstep(0., 0.23, abs(fold - 0.25)));
  vec3 tint = mix(vec3(0.15, 0.038, 0.055), vec3(1., 0.81, 0.7), shine / max(0.001, shade + shine));
  float layer = (shine + shade) * (1. - eye.a);
  eye.rgb = mix(eye.rgb, tint, layer / max(0.001, eye.a + layer));
  eye.a += layer;

  // A tapered moving lash. Its outside corner follows the top lid down.
  float width = (0.081 - 0.028*x + 0.014*shut) * sqrt(endK);
  float ink = 1. - smoothstep(width - aa, width + aa, abs(fold));
  ink *= lid * smoothstep(0., 0.21, endK) * mix(base, 1., smoothstep(0.15, 0.68, shut));
  float wing = clamp((-x - 0.63) / 0.53, 0., 1.);
  float flick = abs(y - (uLids.w - 0.34 * blink) * (0.61 - 0.52) + 0.07 * blink + 0.72 * uLook.z - 0.18 * wing*wing);
  ink = max(ink, uRim.z * smoothstep(0.5, 0.98, shut) * smoothstep(0., 0.28, wing) *
     (1. - smoothstep(0.65, 1., wing)) * (1. - smoothstep(0.06 - aa, 0.065 + aa, flick)));
  eye.rgb = mix(eye.rgb, mix(vec3(0.024, 0.01, 0.023), vec3(0.075, 0.02, 0.006), uToy.x), ink / max(0.001, ink + eye.a * (1. - ink)));
  eye.a += ink * (1. - eye.a);
  float glint = shut * endK * (1. - smoothstep(0.012, 0.086 + aa, abs(fold + width + 0.026)));
  glint *= 0.27 * (1. - eye.a);
  eye.rgb = mix(eye.rgb, vec3(1., 0.74, 0.6), glint / max(0.001, eye.a + glint));
  eye.a += glint;

  diffuseColor *= eye;
`

export function movingLids(material: MeshToonMaterial, reach: number, width: number, right: boolean, props: EyeLook, iris: { cx: number; cy: number; r: number; squash?: number; toy?: Pick<ToyEye, 'shine' | 'shade'> }) {
  const tilt = props.tilt * DEG
  const shine = props.shine ?? 1
  const round = props.style === 'round'
  const plain = round ? (props.plain ?? 0) : 0
  const made = iris.toy
  const pigment = new Color(props.color)
  const disc = new Vector4(iris.cx, iris.cy, iris.r, props.pupil)
  const toy = new Vector2(made ? 1 : 0, iris.squash ?? 1)
  const shade = new Vector4(...(made?.shade ?? [1, 1, 0, 1]))
  const spark = made ? new Vector4(made.shine[0], made.shine[1], made.shine[2] * shine, 0) : new Vector4((right && plain < 0.5 ? -1 : 1) * 0.31, 0.39, (round ? 0.29 : 0.243) * shine, clamp((shine - 0.46) * 2.7) * (1 - plain))
  const socket = new Vector4(2 * reach, width, Math.cos(tilt), Math.sin(tilt))
  const rim = new Vector4(props.lid ? 0.21 : 1 - 0.5 * props.hood, 0.62 * props.cheek, props.lashes ? 1 : 0, plain)
  const look = new Vector4(0, 0, 0, 0)
  const shape = new Vector4(0, 0, 0, 0)
  const life = new Vector4()
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uIris = { value: disc }
    shader.uniforms.uToy = { value: toy }
    shader.uniforms.uToyShade = { value: shade }
    shader.uniforms.uSpark = { value: spark }
    shader.uniforms.uPigment = { value: pigment }
    shader.uniforms.uSocket = { value: socket }
    shader.uniforms.uRim = { value: rim }
    shader.uniforms.uLook = { value: look }
    shader.uniforms.uLids = { value: shape }
    shader.uniforms.uLife = { value: life }
    shader.fragmentShader = 'uniform vec2 uToy; uniform vec4 uSocket, uLook, uLids, uRim, uLife, uIris, uSpark, uToyShade; uniform vec3 uPigment;\n' +
      shader.fragmentShader.replace('#include <map_fragment>', lids)
  }
  return {
    pose(p: ExpressionPose) {
      const shut = p.shut + (right ? 0 : p.wink)
      shape.set(p.lid, p.cheek, shut, p.arc * shut)
      look.set(right ? -p.x : p.x, p.y, p.slant, look.w)
      life.y = p.pupil
    },
    blink(open: number) {
      look.w = clamp((1 - open) / 0.9)
      life.x = Math.max(0, open - 1)
    },
    /** Tears standing in the eye, 0..1, and the clock their light swims to. */
    wet(k: number, t: number) {
      life.z = k
      life.w = t
    },
  }
}

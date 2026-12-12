// One existing half-resolution pass for both contact and cast shadows. The two channels are
// upsampled together. A third stores depth, saving a second set of full-resolution depth reads.
export const OCCLUSION = /* glsl */ `
uniform highp sampler2DShadow tSun;
uniform mat4 uLightFromView;
uniform float uMoon;
uniform float uBias;
uniform float uCast;

float castShade(vec3 eye, float spin) {
  if (uCast == 0.) return 0.;
  vec3 q = (uLightFromView * vec4(eye,1.)).xyz;
  float edge = max(abs(q.x),abs(q.y));
  if (edge >= 1. || abs(q.z) > 1.) return 0.;
  q.xy = q.xy*.5+.5;
  q.z = uZ01 ? q.z+uBias : q.z*.5+.5-uBias;
  float r = mix(1.65,4.70,uMoon)/float(textureSize(tSun,0).x);
  vec2 o = vec2(cos(spin),sin(spin))*r;
  float lit = 0.;
  for(int i=0;i<6;i++) {
    lit += texture(tSun,vec3(q.xy+o*sqrt((float(i)+.5)/6.),q.z));
    o = mat2(-.73737,.67549,-.67549,-.73737)*o;
  }
  return (1.-lit/6.) * (1.-smoothstep(.89,1.,edge))*uCast;
}

void main() {
  vec2 px = floor(gl_FragCoord.xy)*2.+.5;
  vec2 ndc = (px-uViewport.xy)/uViewport.zw*2.-1.;
  float z = softZ(px);
  if (z<=0.) { gl_FragColor=vec4(0.); return; }
  float spin = 6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec3 eye = (uInvProj*vec4(ndc,0.,1.)).xyz*z;
  float castK = castShade(eye,spin);
  float r = uViewport.w*mix(.014,.021,uMoon);
  float scale = (2.*r/uViewport.w)*uInvProj[1][1];
  vec2 o = vec2(cos(spin),sin(spin));
  float occ = 0.;
  for (int i=0;i<6;i++) {
    float a = (float(i)+.5)/6.;
    vec2 dxy = floor(o*max(1.,r*a)+.5);
    // Opposite pairs cancel on a tangent plane. Distant scenery cannot cast a halo.
    for(int s=-1;s<=1;s+=2) {
      float zs = softZ(px+float(s)*dxy);
      float d = zs>0. ? (z/zs-1.)/scale : -1.;
      occ += clamp(d/(.23+.86*a),-1.,1.)*(1.-smoothstep(.78,2.75,d));
    }
    o = mat2(-.73737,.67549,-.67549,-.73737)*o;
  }
  // Encode log depth to 16 bits (8-bit target, no float-attachment requirement).
  float d = clamp((log2(z)+6.)/18.,0.,1.)*255.;
  gl_FragColor = vec4(max(occ/12.,0.),castK,floor(d)/255.,fract(d));
}
`

export const FINISH = /* glsl */ `
uniform sampler2D tColor;
uniform sampler2D tAO;
uniform vec2 uAOSize;
uniform float uMoon;
uniform float uBoard;
uniform float uFarm;
uniform mat4 uWorld;

vec3 sky(vec2 uv) {
  vec2 p = (uv-vec2(.146,.801))*vec2(uViewport.z/uViewport.w,1.);
  float light = exp(-4.5*length(p));
  vec3 day = mix(vec3(.99,.83,.71),vec3(.82,.93,1.),smoothstep(.0,.43,uv.y));
  day = mix(day,vec3(.28,.65,.94),smoothstep(.25,1.16,uv.y));
  day += light*vec3(.39,.18,.06);
  vec3 eve = mix(vec3(1.,.66,.75),vec3(.52,.43,.81),smoothstep(-.08,.68,uv.y));
  eve = mix(eve,vec3(.12,.17,.51),smoothstep(.44,1.06,uv.y));
  eve += light*vec3(.49,.23,.08);
  float disc = 1.-smoothstep(.043,.046,length(p));
  float crescent = disc*smoothstep(.038,.041,length(p-vec2(.015,.016)));
  day += disc*vec3(.44,.25,.08)+.19*exp(-11.*length(p))*vec3(1.,.64,.28);
  eve += (.43*exp(-14.*length(p))+.85*crescent)*vec3(1.,.76,.29);
  // Tiny four-point stars scattered on the paper sky.
  vec2 g = uv*uViewport.zw/uViewport.w*10.;
  vec2 cell = floor(g);
  float h = fract(sin(dot(cell,vec2(127.1,311.7)))*4418.9987);
  vec2 local = abs(fract(g)-.25-.5*fract(vec2(h,h*17.)));
  float sparkle = 1.-smoothstep(.19*h,.42*h,sqrt(local.x)+sqrt(local.y));
  eve += step(.47,h)*(sparkle+.36*exp(-14.*length(local)))*vec3(1.,.92,.7);
  return mix(day,eve,uMoon);
}

void main() {
  vec2 px = floor(gl_FragCoord.xy)+.5;
  vec2 uv = (px-uViewport.xy)/uViewport.zw;
  vec3 c = texelFetch(tColor,ivec2(px),0).rgb;
  float z = softZ(px);
  if (z<=0.) {
    gl_FragColor = vec4(uBoard>.5 ? sky(uv) : c,1.);
    return;
  }
  vec2 hp = px*.5;
  vec2 shade = vec2(0.);
  float sum = 0.;
  float logZ = log2(z)+6.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) {
    vec2 q = clamp(floor(hp)+vec2(x,y),vec2(0.),uAOSize-1.);
    vec4 v = texelFetch(tAO,ivec2(q),0);
    float zdiff = abs((v.b+v.a/255.)*18.-logZ);
    vec2 delta = q+.5-hp;
    float w = exp2(-zdiff*46.-dot(delta,delta)*.81);
    shade += v.rg*w;
    sum += w;
  }
  shade /= max(sum,.00001);
  vec3 contact = mix(vec3(.60,.63,.48),vec3(.60,.74,.46),uMoon)*shade.r;
  vec3 shadow = mix(vec3(.265,.210,.105),vec3(.164,.183,.075),uMoon)*shade.g;
  c *= (1.-contact)*(1.-shadow);
  c += vec3(.014,.010,.028)*shade.g;
  if(uFarm>.5) {
    // The hanging light is behind a thin haze. Distance to the camera ray keeps its
    // glow round, even on a low beam or the far wall. Stop at the nearest surface.
    vec3 ray = mat3(uWorld)*(uInvProj*vec4(uv*2.-1.,0.,1.)).xyz;
    vec3 bulb = vec3(-.42,2.48,.3)-uWorld[3].xyz;
    float t = clamp(dot(ray,bulb)/dot(ray,ray),0.,z);
    float d = length(ray*t-bulb);
    c += vec3(1.,.63,.20)*(.56*exp(-12.*d)+.17*exp(-2.7*d))*(.65+.65*uMoon);
  }
  float vig = smoothstep(.14,.63,dot(uv-.5,uv-.5));
  c *= 1.-vig*mix(.10,.16,uMoon);
  float lum = dot(c,vec3(.24,.66,.10));
  c = mix(vec3(lum),c,mix(1.09,1.03,uMoon));
  c += .07*c*(1.-c)*(2.*c-1.);
  c += uMoon*vec3(.026,.014,.074)*(1.-lum);
  float grain = fract(52.9829189*fract(dot(px,vec2(.06711056,.00583715))))-.5;
  c += grain*mix(.004,.016,uMoon);
  gl_FragColor = vec4(c,1.);
}
`

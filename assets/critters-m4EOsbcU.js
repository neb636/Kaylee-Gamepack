!function(){try{var e="undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof globalThis?globalThis:"undefined"!=typeof self?self:{};e._posthogReleaseId=e._posthogReleaseId||"01a28c10-565f-0000-2bef-93159d7f2616";var n=(new e.Error).stack;n&&(e._posthogChunkIds=e._posthogChunkIds||{},e._posthogChunkIds[n]="b97330c8-321a-588f-83a2-0e79046d202f")}catch(e){}}();
import{At as e,Bf as t,Qd as n,Vf as r,Yd as i,cf as a,if as o}from"./index-DB7dupQe.js";import{Vt as s,bt as c,ct as l,et as u,g as d,gt as f,it as p,j as m,k as h,l as g,st as _,t as v,tt as y,yt as b}from"./gait-NndxvI0P.js";import{B as x,Bt as S,Cr as C,Et as ee,Gt as te,J as w,Jt as ne,Kt as re,Sr as T,Tt as E,Ut as ie,X as ae,Xn as D,Yn as O,Zn as oe,d as k,et as se,f as A,jt as ce,rr as le,wt as ue,y as j}from"./tune-DPLHtN0A.js";var M={uTime:{value:0},uShade:{value:1},uGlint:{value:1}},N=`
  uniform float uTime;
  uniform float uShade;
  uniform float uGlint;
  varying vec3 vPolarW;
  varying vec3 vPolarN;
  float polarHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float polarNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(polarHash(i), polarHash(i + vec2(1.0, 0.0)), u.x), mix(polarHash(i + vec2(0.0, 1.0)), polarHash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  // Big soft cloud shapes drifting with the wind (0 = in the sun, 1 = under a cloud).
  float polarCloud(vec2 p) {
    vec2 q = p * 0.02 + vec2(uTime * 0.011, uTime * 0.005);
    float n = polarNoise(q) * 0.65 + polarNoise(q * 2.3 + 7.1) * 0.35;
    return smoothstep(0.62, 0.74, n);
  }
`,de=N,P=null;function fe(){if(P)return P;let e=new ce({color:`#ffffff`,vertexColors:!0,gradientMap:c()});return e.onBeforeCompile=e=>{Object.assign(e.uniforms,M),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\n${N}`).replace(`#include <defaultnormal_vertex>`,`#include <defaultnormal_vertex>
#ifdef USE_INSTANCING
  vPolarN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);
#else
  vPolarN = normalize(mat3(modelMatrix) * objectNormal);
#endif`).replace(`#include <project_vertex>`,`#include <project_vertex>
#ifdef USE_INSTANCING
  vPolarW = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
#else
  vPolarW = (modelMatrix * vec4(transformed, 1.0)).xyz;
#endif`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${N}`).replace(`#include <opaque_fragment>`,`{
      float cs = polarCloud(vPolarW.xz) * uShade;
      // Snow: near-white, not warm (Pola's cream fur stays as it is), facing the sky.
      float snowy = smoothstep(0.86, 0.95, min(vColor.r, min(vColor.g, vColor.b))) * step(vColor.r, vColor.b + 0.02) * smoothstep(0.55, 0.85, vPolarN.y);
      float dapple = polarNoise(vPolarW.xz * 0.35) * 0.6 + polarNoise(vPolarW.xz * 1.1 + 3.0) * 0.4;
      outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.9, 0.94, 1.0), snowy * smoothstep(0.45, 0.85, dapple) * 0.8);
      // Glints: one cell in many holds a tiny star that winks; nearer ones only (no shimmer far off).
      vec2 cell = floor(vPolarW.xz * 2.6);
      float h = polarHash(cell);
      vec2 f = fract(vPolarW.xz * 2.6) - 0.5 + (vec2(polarHash(cell + 3.1), polarHash(cell + 7.7)) - 0.5) * 0.5;
      float star = smoothstep(0.11, 0.0, length(f)) + smoothstep(0.035, 0.0, abs(f.x)) * smoothstep(0.2, 0.0, abs(f.y)) * 0.6 + smoothstep(0.035, 0.0, abs(f.y)) * smoothstep(0.2, 0.0, abs(f.x)) * 0.6;
      float wink = max(0.0, sin(uTime * (1.2 + h * 2.6) + h * 50.0 + (cameraPosition.x + cameraPosition.z) * 0.6));
      float near = 1.0 - smoothstep(9.0, 26.0, distance(cameraPosition, vPolarW));
      vec3 glint = h > 0.985 ? vec3(1.0, 0.86, 0.5) : h > 0.975 ? vec3(1.0, 0.7, 0.85) : vec3(0.62, 0.88, 1.0);
      float g = step(0.965, h) * min(1.0, star) * wink * near * snowy * (1.0 - cs * 0.6) * uGlint;
      outgoingLight = mix(outgoingLight, glint, g);
      outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.86, 0.85, 0.97), cs);
    }
    #include <opaque_fragment>`)},e.customProgramCacheKey=()=>`polar-look`,P=e,e}function pe(e){let t=b(`#ffffff`,!0),n=fe();e.traverse(e=>{e instanceof E&&e.material===t&&(e.material=n)})}var F=`
  float swellAt(vec2 p, float t) {
    return 0.05 * sin(p.x * 0.21 + t * 1.3) + 0.04 * sin(p.y * 0.17 - t * 1.1) + 0.02 * sin((p.x - p.y) * 0.5 + t * 2.1);
  }
  vec2 swellSlope(vec2 p, float t) {
    float c3 = 0.01 * cos((p.x - p.y) * 0.5 + t * 2.1);
    return vec2(0.0105 * cos(p.x * 0.21 + t * 1.3) + c3, 0.0068 * cos(p.y * 0.17 - t * 1.1) - c3);
  }
`,me=`
  uniform float uTime;
  uniform float uLevel;
  uniform vec2 uCenter;
  uniform vec2 uFade;
  varying vec3 vWorld;
  varying float vFade;
  ${F}
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vFade = 1.0 - smoothstep(uFade.x, uFade.y, max(abs(w.x - uCenter.x), abs(w.z - uCenter.y)));
    w.y = uLevel + swellAt(w.xz, uTime) * vFade;
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`,he=`
  uniform vec3 uDeep;
  uniform vec3 uMid;
  uniform vec3 uSheen;
  uniform vec3 uSky;
  uniform vec3 uHaze;
  uniform vec3 uGlow;
  uniform vec3 uUnder;
  uniform vec3 uSunDir;
  uniform float uHazeNear;
  uniform float uHazeFar;
  // (The scene's own fog: under the water it is the deep blue that ends the view.)
  uniform vec3 fogColor;
  uniform float fogNear;
  uniform float fogFar;
  varying vec3 vWorld;
  varying float vFade;
  ${de}
  ${F}
  void main() {
    vec2 p = vWorld.xz;
    float t = uTime;
    float dist = distance(cameraPosition.xz, p);
    float near = 1.0 - smoothstep(14.0, 70.0, dist);
    // The painted ripple web: soft bright lines where little waves catch the light (Samet's caustics, gentler).
    float a = sin(p.x * 0.55 + sin(p.y * 0.42 + t * 0.55) * 1.6 + t * 0.4);
    float b = sin(p.y * 0.5 + sin(p.x * 0.37 - t * 0.5) * 1.6 - t * 0.35);
    float web = pow(1.0 - abs(a * b), 8.0);
    float a2 = sin(p.x * 1.3 + sin(p.y * 1.1 - t * 0.9) * 1.3 - t * 0.7);
    float b2 = sin(p.y * 1.2 + sin(p.x * 0.9 + t * 0.8) * 1.3 + t * 0.6);
    float fine = pow(1.0 - abs(a2 * b2), 10.0);
    if (!gl_FrontFacing) {
      // From under the water: the bright rippling ceiling of the sea.
      vec3 c = mix(uUnder, vec3(1.0), (web * 0.5 + fine * 0.3));
      c = mix(c, fogColor, smoothstep(fogNear, fogFar, distance(cameraPosition, vWorld)));
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
      return;
    }
    // Two blues in big soft patches drifting slowly (the light through deep water).
    float blot = polarNoise(p * 0.028 + vec2(t * 0.01, -t * 0.008)) * 0.7 + polarNoise(p * 0.07 - vec2(t * 0.02, 0.0)) * 0.3;
    vec3 col = mix(uDeep, uMid, smoothstep(0.38, 0.7, blot));
    col = mix(col, uSheen, web * 0.34 * near + fine * 0.22 * (1.0 - smoothstep(6.0, 30.0, dist)));
    // The swell's faces: toward the light a touch lighter, away a touch deeper.
    vec2 sl = swellSlope(p, t) * vFade;
    vec3 n = normalize(vec3(-sl.x * 6.0 + (a2 * 0.04), 1.0, -sl.y * 6.0 + (b2 * 0.04)));
    col *= 0.94 + 0.12 * smoothstep(-0.05, 0.05, dot(n.xz, normalize(uSunDir.xz + vec2(0.0001))));
    // The sky's horizon mirrored at a low angle.
    vec3 v = normalize(cameraPosition - vWorld);
    float fres = pow(1.0 - clamp(v.y, 0.0, 1.0), 5.0);
    col = mix(col, uSky, fres * 0.6);
    // The glitter path: little stars on the water toward the low sun, each winking on and off.
    vec3 r = reflect(-v, n);
    float s = max(0.0, dot(r, normalize(uSunDir)));
    col = mix(col, uGlow, smoothstep(0.93, 1.0, s) * 0.35);
    vec2 q = p * vec2(1.6, 2.4);
    vec2 cell = floor(q);
    float h = polarHash(cell);
    vec2 f = fract(q) - 0.5;
    float spark = step(0.55, h) * smoothstep(0.16, 0.0, length(f * vec2(1.0, 1.6))) * max(0.0, sin(t * (2.0 + h * 4.0) + h * 40.0));
    col = mix(col, vec3(1.0), spark * smoothstep(0.975, 0.997, s) * near);
    // Cloud shade drifting across the water as across the ice.
    col = mix(col, col * vec3(0.84, 0.85, 0.97), polarCloud(p) * uShade * 0.6);
    // Haze toward the horizon (solid there, so it meets the sky).
    col = mix(col, uHaze, smoothstep(uHazeNear, uHazeFar, dist));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`,I={day:{deep:`#1B67B6`,mid:`#2A86D2`,sheen:`#9BE3F7`,sky:`#D6ECFB`,haze:`#DCEEFB`,glow:`#FFF6DA`,ice:`#6FE0EE`,under:`#BDF0FF`},south:{deep:`#1C5FAE`,mid:`#2C7FCB`,sheen:`#9ADDF5`,sky:`#DCE8FA`,haze:`#E2ECFA`,glow:`#FFF6E2`,ice:`#6FDCEC`,under:`#BDF0FF`},dusk:{deep:`#2B4C9C`,mid:`#4D6DBA`,sheen:`#F0C2DC`,sky:`#E6B9CF`,haze:`#D9C3DE`,glow:`#FFD7B0`,ice:`#86D6EC`,under:`#B9D8FF`},night:{deep:`#1A2462`,mid:`#283A84`,sheen:`#7F8FE0`,sky:`#4A4590`,haze:`#3E3C7E`,glow:`#CFD6FF`,ice:`#5AA6D8`,under:`#6A88D8`}};function ge(e,t,n){let r={};for(let i of Object.keys(e))r[i]=`#`+_e.set(e[i]).lerp(ve.set(t[i]),n).getHexString();return r}var _e=new j,ve=new j,ye=class{near;far;mat;cell;skirtMats=[];constructor(e,t){let n=e.grid??160,r=this.cell=e.cell??2,i=e.colors??I.day,a=e=>({value:new j(e)});this.mat=t.add(new O({uniforms:{...s.fog,...M,uLevel:{value:e.level??0},uCenter:{value:new T},uFade:{value:new T(n*.5-24,n*.5-6)},uDeep:a(i.deep),uMid:a(i.mid),uSheen:a(i.sheen),uSky:a(i.sky),uHaze:a(i.haze),uGlow:a(i.glow),uUnder:a(i.under),uSunDir:{value:new C(-.4,.2,-.9).normalize()},uHazeNear:{value:e.hazeNear??60},uHazeFar:{value:e.hazeFar??220}},vertexShader:me,fragmentShader:he,side:2,fog:!0})),this.ice.set(i.ice);let o=Math.round(n/r);this.near=new E(t.add(new ie(n,n,o,o).rotateX(-Math.PI/2)),this.mat);let c=4e3,l=new D([new T(-4e3,-4e3),new T(c,-4e3),new T(c,c),new T(-4e3,c)]),u=n/2;l.holes.push(new S([new T(-u,-u),new T(-u,u),new T(u,u),new T(u,-u)])),this.far=new E(t.add(new oe(l).rotateX(-Math.PI/2)),this.mat),this.near.frustumCulled=this.far.frustumCulled=!1}ice=new j;get meshes(){return[this.near,this.far]}set visible(e){this.near.visible=this.far.visible=e}get level(){return this.mat.uniforms.uLevel.value}set level(e){this.mat.uniforms.uLevel.value=e;for(let t of this.skirtMats)t.uniforms.uLevel.value=e}update(e,t,n){let r=Math.round(e/this.cell)*this.cell,i=Math.round(t/this.cell)*this.cell;this.near.position.set(r,0,i),this.far.position.set(r,0,i),this.mat.uniforms.uCenter.value.set(r,i),n&&this.mat.uniforms.uSunDir.value.copy(n)}setColors(e){let t=this.mat.uniforms;t.uDeep.value.set(e.deep),t.uMid.value.set(e.mid),t.uSheen.value.set(e.sheen),t.uSky.value.set(e.sky),t.uHaze.value.set(e.haze),t.uGlow.value.set(e.glow),t.uUnder.value.set(e.under),this.ice.set(e.ice);for(let e of this.skirtMats)e.uniforms.uIce.value.copy(this.ice)}setHaze(e){this.mat.uniforms.uHaze.value.copy(e)}setHazeRange(e,t){this.mat.uniforms.uHazeNear.value=e,this.mat.uniforms.uHazeFar.value=t}skirtMaterial(e){if(this.skirtMats.length)return this.skirtMats[0];let t=e.add(new O({uniforms:{...M,uLevel:{value:this.level},uIce:{value:this.ice.clone()}},vertexShader:be,fragmentShader:xe,transparent:!0,depthWrite:!1,side:0}));return this.skirtMats.push(t),t}skirt(e,t){let n=new E(t.add(e),this.skirtMaterial(t));return n.renderOrder=2,n.frustumCulled=!1,n}},be=`
  uniform float uTime;
  uniform float uLevel;
  attribute float edge;
  attribute float along;
  varying float vEdge;
  varying float vAlong;
  varying float vDist;
  ${F}
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    w.y = uLevel + swellAt(w.xz, uTime) + 0.015;
    vEdge = edge;
    vAlong = along;
    vDist = distance(cameraPosition, w.xyz);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`,xe=`
  uniform float uTime;
  uniform vec3 uIce;
  varying float vEdge;
  varying float vAlong;
  varying float vDist;
  void main() {
    // The ice under the water: turquoise next to the floe, fading out into the deep.
    float glow = pow(1.0 - vEdge, 1.7) * 0.78;
    // Foam lapping at the edge (it breathes in and out along the outline), and a thin ring drifting out from it.
    float lap = 0.13 + 0.06 * sin(uTime * 1.7 + vAlong * 1.3) + 0.03 * sin(uTime * 2.9 - vAlong * 2.1);
    float foam = 1.0 - smoothstep(lap - 0.04, lap + 0.02, vEdge);
    float ringAt = fract(uTime * 0.18 + 0.15 * sin(vAlong * 0.7));
    float ring = smoothstep(0.035, 0.0, abs(vEdge - 0.1 - ringAt * 0.6)) * (1.0 - ringAt) * 0.55;
    float w = max(foam, ring);
    vec3 col = mix(uIce, vec3(1.0), w);
    float a = max(glow, w * 0.92) * (1.0 - smoothstep(70.0, 170.0, vDist));
    gl_FragColor = vec4(col, a);
    #include <colorspace_fragment>
  }
`;function L(e,t){let n=e.length,r=0,i=0;for(let[t,a]of e)r+=t/n,i+=a/n;let a=[],o=[],s=[],c=0;for(let l=0;l<=n;l++){let[u,d]=e[l%n],[f,p]=e[(l-1+n)%n],[m,h]=e[(l+1)%n],g=u-r,_=d-i,v=Math.hypot(g,_)||1,y=h-p,b=-(m-f),x=Math.hypot(y,b)||1,S=y/x*(g/v)+b/x*(_/v)<0?-1:1;g=g/v*.4+S*y/x*.6,_=_/v*.4+S*b/x*.6;let C=Math.hypot(g,_)||1;g/=C,_/=C,l>0&&(c+=Math.hypot(u-f,d-p)),a.push(u-g*.06,0,d-_*.06,u+g*t,0,d+_*t),o.push(0,1),s.push(c,c)}let l=[];for(let e=0;e<n;e++){let t=e*2;l.push(t,t+2,t+1,t+1,t+2,t+3)}let u=new A;u.setAttribute(`position`,new k(new Float32Array(a),3)),u.setAttribute(`edge`,new k(new Float32Array(o),1)),u.setAttribute(`along`,new k(new Float32Array(s),1)),u.setIndex(l);let d=u.attributes.position,f=d.getX(2)-d.getX(0),p=d.getZ(2)-d.getZ(0),m=d.getX(1)-d.getX(0),h=d.getZ(1)-d.getZ(0);if(p*m-f*h<0){for(let e=0;e<l.length;e+=3)[l[e+1],l[e+2]]=[l[e+2],l[e+1]];u.setIndex(l)}return u}function Se(e,t,n=28,r=1){let i=[];for(let t=0;t<n;t++){let a=t/n*Math.PI*2;i.push([Math.cos(a)*e,Math.sin(a)*e*r])}return L(i,t)}function R(e){let t=e>>>0;return()=>(t=t*1664525+0x3c6ef35f>>>0)/4294967296}var z=`#F4F8FF`,Ce=`#CFE3F7`,we=`#A9D4F5`,B=`#FFFFFF`,Te=class{root=new w;sway=new w;basketR=.62;phase=Math.random()*6;constructor(e){let t=[],n=1.75;for(let e=0;e<8;e++){let r=e%2?f.lavender:f.pink,i=e/8*Math.PI*2;t.push(u.sphere(n*.62,r,{at:[Math.sin(i)*n*.42,3.55,Math.cos(i)*n*.42],scale:[.9,1.5,.9]},14))}t.push(u.sphere(n*.78,f.pink,{at:[0,3.6999999999999997,0],scale:[1,1.32,1]},16)),t.push(u.cyl(.62,.42,.7,f.lavenderDark,{at:[0,1.5,0]},14)),t.push(u.torus(.5,.07,f.gold,{at:[0,1.15,0],rot:[Math.PI/2,0,0]})),t.push(u.sphere(.16,f.gold,{at:[0,5.8,0]},10));let r=this.basketR;t.push(u.cyl(r,r*.86,.62,`#E0A868`,{at:[0,.31,0]},14)),t.push(u.torus(r,.07,`#C98B4B`,{at:[0,.62,0],rot:[Math.PI/2,0,0]})),t.push(u.torus(r*.95,.05,`#C98B4B`,{at:[0,.3,0],rot:[Math.PI/2,0,0]}));let i=[];for(let e=0;e<4;e++){let t=e/4*Math.PI*2+Math.PI/4;i.push(u.cyl(.02,.02,.62,`#8A6A4A`,{at:[Math.sin(t)*.5,.92,Math.cos(t)*.5],rot:[Math.cos(t)*.12,0,-Math.sin(t)*.12]},5))}this.sway.add(l(t,i,e)),this.root.add(this.sway)}seat(e){return[(e===0?-1:1)*.24,.32,.12]}get basket(){return this.sway}update(e,t){this.sway.position.y=Math.sin(t*1.1+this.phase)*.12,this.sway.rotation.z=Math.sin(t*.7+this.phase)*.035,this.sway.rotation.x=Math.sin(t*.9+this.phase*2)*.025}};function Ee(e){let t=`#F0564E`,n=[u.rbox(7.2,1.5,2.3,.4,t,{at:[0,.55,0]}),u.prism([[0,-.75],[1.7,.75],[0,.75]],2.2,t,{at:[3.6,.55,0]}),u.rbox(7.25,.22,2.36,.1,`#FFFFFF`,{at:[0,1.2,0]}),u.rbox(2.6,1.3,1.7,.22,`#FFFDF7`,{at:[-1.5,1.95,0]}),u.rbox(2.9,.18,1.95,.08,t,{at:[-1.5,2.66,0]}),u.cyl(.3,.34,.9,`#FFC83D`,{at:[-2.2,3.15,0]},12),u.cyl(.32,.32,.16,f.ink,{at:[-2.2,3.62,0]},12),u.cyl(.05,.05,1.7,`#8A8FA6`,{at:[.4,2.15,0]},6),u.box(.5,.3,.03,f.mint,{at:[.67,2.85,0]})],r=[-2.3,-1.5,-.7].map(e=>u.sphere(.2,`#8FD0F5`,{at:[e,2.05,.86],scale:[1,1,.2]},10)),i=new w;return i.add(l(n,r,e)),i}function De(e){return _(p([u.rbox(.9,.08,3,.03,`#E0A868`),...[-1,-.3,.4,1.1].map(e=>u.box(.9,.05,.08,`#C98B4B`,{at:[0,.06,e]}))]),e)}function Oe(e){let t=`#E3B878`,n=`#C98B4B`,r=.9,i=[u.box(r,.06,r,n,{at:[0,.03,0]}),u.box(r,r*.8,.06,t,{at:[0,r*.4,r/2]}),u.box(r,r*.8,.06,t,{at:[0,r*.4,-.45]}),u.box(.06,r*.8,r,t,{at:[r/2,r*.4,0]}),u.box(.06,r*.8,r,t,{at:[-.45,r*.4,0]}),u.box(.96,.08,.1,n,{at:[0,r*.8,r/2]}),u.box(.96,.08,.1,n,{at:[0,r*.8,-.45]})],a=[u.sphere(.2,`#7CC4F2`,{at:[-.04,r*.42,.485],scale:[1.25,.7,.08]},10),u.cone(.13,.2,`#7CC4F2`,{at:[.26,r*.42,.485],rot:[0,0,Math.PI/2],scale:[1,1,.1]},3)],o=new w;return o.add(l(i,a,e)),o}var ke=class{root=new w;body=new w;tail;flips=[];phase=Math.random()*6;eyes;smile;talk=new w;level=0;length;speed=0;dive=0;constructor(e,t=1){let n=t;this.length=3.4*n;let r=`#AFC3DE`,i=[u.sphere(.8*n,r,{scale:[.92,.86,1.75]},20),u.sphere(.74*n,`#F4F8FF`,{at:[0,-.16*n,.1*n],scale:[.9,.78,1.7]},18)],a=[],o=R(5);for(let e=0;e<12;e++){let e=(o()-.5)*1.5,t=(o()-.6)*1.9*n,r=.8*n*Math.sqrt(Math.max(.05,1-(t/(1.4*n))**2));a.push(u.sphere((.05+o()*.05)*n,`#8CA3C4`,{at:[Math.sin(e)*r*.92,Math.cos(e)*r*.86+.01,t],scale:[1,.3,1]},8))}this.eyes=m(this.body,e,.36*n,.14*n,1.159*n,.085*n);for(let e of[-1,1])a.push(u.sphere(.11*n,`#FFB3CF`,{at:[e*.46*n,-.04*n,1.068*n],scale:[1,.6,.5]},10));this.smile=_(p(Array.from({length:17},(e,t)=>{let r=(t-8)*.018,i=3.7*r*r-.12,a=1.4*Math.sqrt(1-(r/.736)**2-(i/.688)**2);return u.sphere(.022*n,f.ink,{at:[r*n,i*n,(a-.012)*n]},8)})),e,!1),this.talk.position.set(0,-.093*n,1.376*n),this.talk.add(_(p([u.sphere(.13*n,`#581D37`,{scale:[1,.83,.34]},14),u.sphere(.077*n,`#FF8CA7`,{at:[0,-.044*n,.031*n],scale:[1,.5,.18]},12)]),e,!1)),this.talk.visible=!1,this.body.add(this.smile,this.talk),i.push(u.cone(.075*n,1.5*n,`#FFF7E0`,{at:[0,.3*n,2.02*n],rot:[Math.PI/2-.16,0,0]},10));for(let e=0;e<9;e++){let t=e/9,r=t*Math.PI*5,i=.07*n*(1-t);a.push(u.sphere(.022*n,f.gold,{at:[Math.sin(r)*i,.19*n+t*1.42*n*.16+Math.cos(r)*i,1.32*n+t*1.4*n]},6))}this.body.add(l(i,a,e));for(let t of[-1,1]){let i=new w;i.add(_(u.sphere(.3*n,r,{at:[t*.22*n,0,0],scale:[1,.16,.6]},12),e)),i.position.set(t*.62*n,-.3*n,.35*n),this.body.add(i),this.flips.push(i)}this.tail=new w,this.tail.add(_(p([u.sphere(.3*n,r,{at:[0,0,-.3*n],scale:[.7,.6,1.5]},12),...[-1,1].map(e=>u.sphere(.34*n,r,{at:[e*.3*n,0,-.78*n],scale:[1,.16,.62],rot:[0,e*.5,0]},12))]),e)),this.tail.position.set(0,.02*n,-1.2*n),this.body.add(this.tail),this.root.add(this.body),this.saddle=new w,this.saddle.position.set(0,.66*n,-.1*n),this.body.add(this.saddle)}saddle;tip(e=new C){return this.body.localToWorld(e.set(0,.52*(this.length/3.4),2.7*(this.length/3.4)))}update(e,n){this.eyes.update(e);let i=t(`nari`);this.level+=(i-this.level)*(1-Math.exp(-e*18));let a=2.4+this.speed*6;if(this.body.position.y=.2+Math.sin(n*1.5+this.phase)*.07-this.dive,this.body.rotation.x=Math.sin(n*1.5+this.phase+1)*.05-this.level*.12,this.body.rotation.z=Math.sin(n*1.1+this.phase)*.04,this.tail.rotation.x=Math.sin(n*a+this.phase)*(.22+this.speed*.3),this.flips.forEach((e,t)=>e.rotation.z=(t?1:-1)*(.25+.2*Math.sin(n*2.2+t))),this.smile.visible=this.level<.075,this.talk.visible=!this.smile.visible,this.talk.visible){let e=r(`nari`);this.talk.scale.set(.66+.45*e,.27+this.level*(1-.25*e),1)}}},V={snow:`#FFFFFF`,rim:`#EAF5FF`,side:`#CBEBFA`,water:`#7FD6EE`,under:`#3FA9D8`};function H(e,t){let n=R(t),r=7+Math.floor(n()*3),i=[];for(let t=0;t<r;t++)i.push(e*(.78+n()*.34));let a=Math.max(12,Math.min(30,Math.round(e*4))),o=n()*6,s=[];for(let e=0;e<a;e++){let t=e/a*Math.PI*2,n=e/a*r,c=Math.floor(n),l=n-c,u=l*l*(3-2*l),d=(i[c%r]*(1-u)+i[(c+1)%r]*u)*(1+.035*Math.sin(t*5+o)+.02*Math.sin(t*11+o*2));s.push([Math.cos(t)*d,-Math.sin(t)*d])}return s}function Ae(e,t=2){let n=e;for(let e=0;e<t;e++){let e=[];for(let t=0;t<n.length;t++){let[r,i]=n[t],[a,o]=n[(t+1)%n.length];e.push([r*.75+a*.25,i*.75+o*.25],[r*.25+a*.75,i*.25+o*.75])}n=e}return n}function je(e,t,n){let r=e.attributes.position,i=e.attributes.color,o=new j,s=new j(V.side),c=new j(V.water),l=new j(V.under);for(let e=0;e<r.count;e++){let u=r.getY(e);n!==null&&u>t-.01?o.set(V.snow):u>t-.025?o.set(V.rim):u>.02?o.copy(s).lerp(c,a(t-.05,.02,u)):o.copy(c).lerp(l,a(.02,-.25,u)),i.setXYZ(e,o.r,o.g,o.b)}}function U(e,t=.18,n=.5,r=!0){let i=r===!1?0:typeof r==`number`?r:Math.min(.1,n*.22),a=t-i,o=Math.min(.08,n*.18),s=Math.max(.02,n-i-o*2),c=new D(e.map(([e,t])=>new T(e,-t))),l=y(new x(c,{depth:s,bevelEnabled:!0,bevelThickness:o,bevelSize:o,bevelSegments:2,curveSegments:1}).rotateX(-Math.PI/2),z);if(l.translate(0,a-s-o,0),je(l,a,null),!r)return l;let u=0,d=0;for(let[t,n]of e)u+=t/e.length,d+=n/e.length;let f=e.reduce((e,[t,n])=>e+Math.hypot(t-u,n-d),0)/e.length,m=Math.min(.32,.1+f*.03),h=new D(e.map(([e,t])=>{let n=e-u,r=t-d,i=Math.hypot(n,r)||1,a=Math.max(.3,(i-m-.12)/i);return new T(u+n*a,-(d+r*a))})),g=i+.04,_=g*.4,v=y(new x(h,{depth:g-_*2,bevelEnabled:!0,bevelThickness:_,bevelSize:_+.05,bevelSegments:2,curveSegments:1}).rotateX(-Math.PI/2),B);return v.translate(0,a-.04+_,0),p([l,v])}function Me(e,t,n=.18,r=.5,i=!0){return U(H(e,t),n,r,i)}function Ne(e,t){return L(H(e,t),Math.max(.55,Math.min(2.2,e*.32)))}function Pe(e,t,n){let r=Math.sin(e*127.1+t*311.7+n*74.7)*43758.5453;return r-Math.floor(r)}function W(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=Math.floor(n),o=e-r,s=t-i,c=n-a,l=e=>e*e*(3-2*e),u=l(o),d=l(s),f=l(c),p=(e,t,n)=>e+(t-e)*n,m=(e,t,n)=>Pe(r+e,i+t,a+n);return p(p(p(m(0,0,0),m(1,0,0),u),p(m(0,1,0),m(1,1,0),u),d),p(p(m(0,0,1),m(1,0,1),u),p(m(0,1,1),m(1,1,1),u),d),f)}var Fe=(e,t,n)=>W(e,t,n)*.6+W(e*2.1+5,t*2.1,n*2.1)*.3+W(e*4.3,t*4.3+9,n*4.3)*.1;function G(e){let t=new ae(1,e.detail??3),n=t.index?t.toNonIndexed():t,r=n.attributes.position,i=e.rough??.55,a=e.seed*1.37,o=(e.peaks??[]).map(([e,t,n])=>({x:Math.cos(e)*t,z:Math.sin(e)*t,k:n})),s=new C;for(let t=0;t<r.count;t++){s.fromBufferAttribute(r,t);let n=Fe(s.x*1.7+a,s.y*1.7,s.z*1.7-a),c=s.x,l=s.z,u;if(s.y<0)u=s.y*(e.under??e.h*.15),c*=1.04,l*=1.04;else if(e.flat){let t=.42;u=s.y<t?s.y/t*.92:.92+(1-Math.cos((s.y-t)/.5800000000000001*Math.PI*.5))*.08;let n=s.y<t?1:Math.cos((s.y-t)/.5800000000000001*Math.PI*.5)*.25+.75;c=s.x/Math.max(1e-4,Math.hypot(s.x,s.z))*Math.sqrt(1-Math.min(s.y,t)**2)*n,l=s.z/Math.max(1e-4,Math.hypot(s.x,s.z))*Math.sqrt(1-Math.min(s.y,t)**2)*n,u*=e.h}else{let t=.35;for(let e of o){let n=Math.hypot(s.x-e.x,s.z-e.z);t=Math.max(t,e.k*Math.exp(-(n*n)/.18))}u=s.y**.85*t*e.h;let n=1-.45*s.y**1.5;c*=n,l*=n}let d=1+(n-.5)*i*.5;r.setXYZ(t,c*e.rx*d,u*(s.y>0?1+(n-.5)*i*.25:1),l*e.rz*d)}n.computeVertexNormals();let c=n.attributes.normal,l=new Float32Array(r.count*3),u=R(e.seed+3),d=new j,f=1e-4;for(let e=0;e<r.count;e++)f=Math.max(f,r.getY(e));for(let t=0;t<r.count;t+=3){let n=(r.getY(t)+r.getY(t+1)+r.getY(t+2))/3,i=(c.getY(t)+c.getY(t+1)+c.getY(t+2))/3;d.set(e.paint(n,i,n/f,u));for(let e=0;e<3;e++)l.set([d.r,d.g,d.b],(t+e)*3)}n.setAttribute(`color`,new k(l,3));for(let e of Object.keys(n.attributes))[`position`,`normal`,`color`].includes(e)||n.deleteAttribute(e);return n}function K(e,t,n,r){if(e<0)return V.under;if(t>.62)return r()<.25?`#F4FAFF`:B;if(e<.25||n<.08)return V.water;let i=r();return n<.35?i<.3?`#A6E2F4`:i<.75?`#BCE8F7`:`#D3F0FB`:i<.25?`#C4E9F8`:i<.7?`#DDF2FC`:`#EEF8FF`}function Ie(e,t,n=e<1.6?2:3){let r=R(t),i=2+Math.floor(r()*3),a=[];for(let e=0;e<i;e++)a.push([r()*Math.PI*2,r()*.55,.6+r()*.55]);return a[0][2]=1,G({rx:e*.95,rz:e*(.8+r()*.25),h:e*(1.7+r()*.9),seed:t,peaks:a,under:e*.3,detail:n,rough:.6,paint:K})}function Le(e,t,n){return G({rx:e/2,rz:t/2,h:n,seed:Math.round(e*7+t*3),flat:!0,under:n*.25,detail:3,rough:.35,paint:K})}function Re(e,t,n){let r=R(n),i=[[r()*6,r()*.15,1],[r()*6,.45+r()*.2,.55+r()*.2],[r()*6,.5+r()*.2,.45+r()*.2]];return G({rx:e,rz:e*(.7+r()*.25),h:t,seed:n+40,peaks:i,under:1,detail:3,rough:.75,paint:(e,t,n,r)=>{if(n>.62-t*.25||t>.78)return r()<.2?`#EEF3FF`:B;let i=r();return n>.35?i<.5?`#B4C0E0`:`#A5B2D8`:i<.5?`#C3CBE8`:`#B3BEE2`}})}function ze(e,t){let n=u.sphere(e,B,{scale:[1,t/e,.7]},14),r=n.attributes.position,i=n.attributes.color,o=new j;for(let e=0;e<r.count;e++)o.set(B).lerp(Be.set(`#DCE6FA`),a(t*.5,-t*.2,r.getY(e))),i.setXYZ(e,o.r,o.g,o.b);return n}var Be=new j,Ve=class{points;mat;constructor(e,t=220,n=180){let r=R(21),i=new Float32Array(t*3);for(let e=0;e<t;e++){let t=r()*Math.PI*2,a=.08+r()*.9,o=Math.sqrt(1-a*a);i.set([Math.cos(t)*o*n,a*n,Math.sin(t)*o*n],e*3)}let a=e.add(new A);a.setAttribute(`position`,new k(i,3)),this.mat=e.add(new re({color:`#FFFFFF`,size:2.4,sizeAttenuation:!1,transparent:!0,opacity:0,fog:!1,depthWrite:!1})),this.points=new te(a,this.mat),this.points.frustumCulled=!1}set opacity(e){this.mat.opacity=e,this.points.visible=e>.01}update(e){this.mat.size=2.4+.5*Math.sin(e*2.2)}},He=class{root=new w;mat;flareT=0;amount=0;constructor(e,t=`#8FE3C8`,n=`#FF8FB8`){this.mat=e.add(new O({uniforms:{uTime:{value:0},uAmount:{value:0},uLow:{value:new j(t)},uHigh:{value:new j(n)}},vertexShader:`
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec3 p = position;
            // The curtain's folds: it waves toward and away as it goes along.
            p.z += sin(p.x * 0.09 + uTime * 0.6) * 9.0 + sin(p.x * 0.23 - uTime * 0.9) * 3.0;
            p.y += sin(p.x * 0.05 + uTime * 0.4) * 4.0;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }`,fragmentShader:`
          uniform float uTime;
          uniform float uAmount;
          uniform vec3 uLow;
          uniform vec3 uHigh;
          varying vec2 vUv;
          void main() {
            // Bright along the bottom edge, fading up; streaked with rays that drift along.
            float rays = 0.55 + 0.45 * sin(vUv.x * 90.0 + uTime * 1.3 + sin(vUv.x * 17.0) * 2.0);
            float up = smoothstep(0.0, 0.08, vUv.y) * pow(1.0 - vUv.y, 1.6);
            float ends = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
            vec3 col = mix(uLow, uHigh, smoothstep(0.15, 0.85, vUv.y));
            gl_FragColor = vec4(col, up * rays * ends * uAmount * 0.85);
            #include <colorspace_fragment>
          }`,transparent:!0,blending:2,depthWrite:!1,side:2,fog:!1}));for(let[t,n,r,i,a,o]of[[-30,62,-150,240,70,.1],[50,78,-165,200,60,-.2],[-80,70,-120,160,55,.5]]){let s=new E(e.add(new ie(i,a,64,1)),this.mat);s.position.set(t,n,r),s.rotation.y=o,s.frustumCulled=!1,s.renderOrder=-1,this.root.add(s)}}flare(){this.flareT=1}update(e,t){this.flareT=Math.max(0,this.flareT-e*.7),this.mat.uniforms.uTime.value=t*(1+this.flareT*2),this.mat.uniforms.uAmount.value=this.amount*(1+this.flareT*.8),this.root.visible=this.amount>.01}};function Ue(e,t,n,r){let i=new w,a=new E(e.add(u.cyl(t,t,.01,n,{rot:[Math.PI/2,0,0]},28)),e.add(new ee({color:n,fog:!1,depthWrite:!1}))),o=new E(e.add(u.cyl(t*1.7,t*1.7,.01,r,{at:[0,0,-.5],rot:[Math.PI/2,0,0]},28)),e.add(new ee({color:r,transparent:!0,opacity:.28,fog:!1,depthWrite:!1})));return o.renderOrder=-3,a.renderOrder=-2,i.add(o,a),i}var q=.5,J=1.4,We=.3,Y=class{kind;size;root=new w;spinner=new w;tilt=new w;inner;flippers=[];rig;life;pivot;height;hopT=-1;spinT=-1;phase=Math.random()*6;full=1;constructor(t,n,r=1,i=!0){this.kind=n,this.size=r,this.root.add(this.spinner),this.spinner.add(this.tilt);let a=n===`chick`;this.height=(a?.82:1.15)*r;let o=a?`pebble`:n===`emperor`?`papa`:`adelie`,s=n===`gentoo`?{...e.adelie,dark:`#F58A3C`,extras:[]}:e[o],c=d({...s,height:this.height},t);this.rig=c,this.inner=c.root,this.pivot=We*this.height,this.flippers.push(c.armR,c.armL);let l=c.root.children[0];l.visible=i,this.root.add(l),this.life=new g(c,o),this.tilt.add(this.inner),this.tilt.position.y=this.pivot,this.inner.position.y=-this.pivot}hop(){(this.hopT<0||this.hopT>q*.7)&&(this.hopT=0)}spin(){this.spinT=0}get busy(){return this.hopT>=0||this.spinT>=0}get spinning(){return this.spinT>=0}center(e){return this.root.localToWorld(e.set(0,this.height*.5,0))}beak(e){return this.rig.head.localToWorld(e.set(...this.rig.face.mouth))}update(e,t,r={}){let a=this.inner;r.wiggle?this.life.gesture(`wince`,r.wiggle):r.flail?this.life.gesture(`surprised`,r.flail):this.hopT>=0||this.spinT>=0?this.life.gesture(`delighted`):r.lookUp&&this.life.watch(0,r.lookUp),this.life.update(e);let o=0,s=0;if(this.hopT>=0){this.hopT+=e;let t=this.hopT/q;if(t>=1)this.hopT=-1;else{let e=n(t,.2,.8);o=i(e)*.3,s=t<.2?i(t/.4)*.2:t>.8?i((t-.8)/.4)*.16:-.08*i(e)}}let c=0;if(this.spinT>=0){this.spinT+=e;let t=this.spinT/J;t>=1?this.spinT=-1:c=Math.PI*6*(1-(1-t)**2.5)}let l=r.belly??0,u=r.stretch??0,d=.025*Math.sin(t*2.6+this.phase),f=s-u;a.position.y=-this.pivot+o*this.size,a.scale.set(1+f*.5,1-f+d*(1-l),1+f*.5);let p=r.wiggle??0;this.tilt.rotation.x=l*Math.PI*.5+p*Math.PI*.42,this.spinner.rotation.y=c,v(this.rig,e,(r.waddle??0)*this.rig.height,{arms:0}),this.tilt.rotation.z=this.spinT>=0?.25*Math.sin(this.spinT*18)*(1-this.spinT/J):0;let m=this.full,h=this.rig,g=1+(m-1)*.5;h.body.scale.set(g,1+(m-1)*.2,g),h.body.rotation.set(0,p*.3*Math.sin(t*22),p*.2*Math.sin(t*17)),h.head.rotation.set(-.9*l*(1-p)-.3*(r.flail??0)-.55*(r.lookUp??0),0,.04*(h.gait?.beat??0));let _=r.swim??0,y=r.flail??0,b=r.wings??0;this.flippers.forEach((e,n)=>{let r=n?-1:1;e.rotation.x=_*.4*Math.sin(t*8+n*.4),e.rotation.z=r*(.12+b*1.25+_*(.9+.6*Math.sin(t*8))+y*(2.2+.4*Math.sin(t*19+n))+p*.8*Math.sin(t*15+n*2))})}},Ge=class{root=new w;body=new w;spinT=-1;eyes;flippers=[];length=2.6;constructor(e){let t=`#9AA3B5`;this.eyes=m(this.body,e,.15,.25,1.492,.045);for(let n of[-1,1]){let r=_(u.capsule(.11,.42,t,{at:[n*.2,-.06,0],rot:[0,0,1.2*n]}),e);r.position.set(n*.28,-.09,.55),this.body.add(r),this.flippers.push(r)}this.body.add(l([u.capsule(.42,1.6,t,{at:[0,0,0],rot:[Math.PI/2,0,0],scale:[1,1,.85]}),u.sphere(.4,t,{at:[0,.08,1.15],scale:[1,.85,1.15]}),u.cone(.32,.55,t,{at:[0,0,-1.4],rot:[-Math.PI/2,0,0],scale:[1.4,1,.35]})],[...[[.3,.25,.2],[-.25,.3,-.3],[.2,.3,-.8],[-.3,.15,.4],[0,.38,-.2]].map(([e,t,n])=>u.sphere(.07,`#5D6577`,{at:[e,t,n],scale:[1,.5,1]})),...Array.from({length:15},(e,t)=>{let n=(t-7)*.019,r=n*n*3-.052,i=1.15+.46*Math.sqrt(1-(n/.4)**2-((r-.08)/.34)**2);return u.sphere(.021,f.ink,{at:[n,r,i-.008]},8)}),u.sphere(.05,f.pink,{at:[.25,.08,1.42],scale:[1,.6,.4]}),u.sphere(.05,f.pink,{at:[-.25,.08,1.42],scale:[1,.6,.4]})],e)),this.root.add(this.body)}spin(){this.spinT<0&&(this.spinT=0)}update(e,t){this.spinT>=0&&(this.spinT+=e)>1.1&&(this.spinT=-1),this.eyes.update(e,this.spinT>.12&&this.spinT<.39),this.flippers.forEach((e,n)=>{let r=2*n-1;e.rotation.y=r*(.32+Math.sin(3.7*t+n*.43)*.28),e.rotation.z=r*(this.spinT>0?.8*i(this.spinT/1.1):Math.cos(t*3.7)*.22)}),this.body.rotation.z=this.spinT>=0?Math.PI*2*(1-(1-this.spinT/1.1)**2):.15*Math.sin(t*1.7),this.body.rotation.x=.1*Math.sin(t*2.3)}},X=`#A9AEBB`,Z=`#BDB9B6`;function Ke(e,t,n){return[-1,1].flatMap(r=>[u.sphere(e*.13,f.ink,{at:[r*e*.38,t,n]},12),u.sphere(e*.043,`#FFFFFF`,{at:[r*e*.38-e*.024,t+e*.047,n+e*.105]},8)])}var qe=class{kind;root=new w;body;front=new w;lids;actT=-1;phase=Math.random()*6;asleep=!1;height;constructor(e,t,n=1){this.kind=t;let r=t===`elephant`,i=r?`#A99783`:X,a=r?`#C9BAA6`:`#D5D9E2`,o=.44*n;this.height=o*1.7,this.body=l([u.sphere(o,i,{at:[0,o*.8,-o*.5],scale:[1.2,.85,2.2]}),u.sphere(o*.8,a,{at:[0,o*.55,-o*.3],scale:[1.15,.6,2]}),u.cone(o*.5,o*.9,i,{at:[0,o*.4,-o*2.9],rot:[-Math.PI/2,0,0],scale:[1.7,1,.4]},8),u.sphere(o*.36,i,{at:[o*1.15,o*.2,o*.4],scale:[1.5,.3,.8],rot:[0,-.5,0]},10),u.sphere(o*.36,i,{at:[-o*1.15,o*.2,o*.4],scale:[1.5,.3,.8],rot:[0,.5,0]},10)],r?[]:[[.5,1.45,-.6],[-.4,1.5,-1.1],[.2,1.52,-.2],[-.7,1.3,-.3],[.6,1.3,-1.5],[0,1.48,-1.6]].map(([e,t,n])=>u.sphere(o*.12,`#7C8394`,{at:[e*o,t*o,n*o],scale:[1,.4,1]},8)),e);let s=o*.72;this.front.position.set(0,o*.75,o*.9),this.front.add(_(p([u.sphere(s,i,{at:[0,s*.2,s*.7],scale:[1,.95,1.1]}),u.sphere(s*.55,a,{at:[0,-s*.05,s*1.5],scale:[1.2,.8,.8]},12),r?u.sphere(s*.42,`#8C7A68`,{at:[0,-s*.25,s*1.9],scale:[.9,1.3,.9]},12):u.sphere(s*.15,f.ink,{at:[0,s*.1,s*1.95],scale:[1.3,.8,.6]},8)]),e));let c=_(p(Ke(s,s*.52,s*1.634)),e,!1);this.lids=new h(s*.13,s*.38,s*.52),this.lids.cover(c,e),this.front.add(c),this.root.add(this.body,this.front)}act(){this.actT<0&&(this.actT=0)}get busy(){return this.actT>=0}update(e,t){let n=0;this.actT>=0&&(this.actT+=e,this.actT>1.5?this.actT=-1:n=i(o(this.actT/1.5)));let r=+!!this.asleep,a=Math.sin(t*(this.asleep?1.4:2.2)+this.phase);this.body.scale.set(1+n*.06,1+a*.03-n*.05,1),this.front.rotation.x=r*.55-n*.9+(1-r)*.05*a,this.front.rotation.z=n*.18*Math.sin(t*16),this.front.rotation.y=(1-r)*(1-n)*.25*Math.sin(t*.6+this.phase),this.lids.update(e,this.asleep)}},Je=class{chick;root=new w;bird=new w;head=new w;wings=[];lids;flapT=-1;phase=Math.random()*6;tucked=0;height;constructor(e,t=!1){this.chick=t;let n=t?Z:`#7C604C`,r=t?`#A39E9A`:`#5E4636`,i=t?.3:.24;this.height=t?.62:.72;let a=t?i*.92:.36,o=[u.sphere(i,n,{at:[0,a,0],scale:t?[1,.95,1]:[1,.9,1.5]})];if(t){for(let e=0;e<7;e++){let t=e*2.4;o.push(u.sphere(i*.3,e%2?n:`#CFCBC8`,{at:[Math.cos(t)*i*.8,a+(e%3-1)*i*.5,Math.sin(t)*i*.8]},8))}o.push(u.sphere(i*.26,`#CFCBC8`,{at:[0,a+i*.92,0]},8))}else o.push(u.cone(.12,.34,r,{at:[0,a+.02,-.42],rot:[-Math.PI/2,0,0],scale:[1.5,1,.3]},8),u.cyl(.02,.02,.2,`#4A4F60`,{at:[.08,.1,0]},6),u.cyl(.02,.02,.2,`#4A4F60`,{at:[-.08,.1,0]},6));this.bird.add(_(p(o),e));let s=t?.17:.15,c=_(p(Ke(s,s*.6,s*.876)),e,!1);this.lids=new h(s*.13,s*.38,s*.6),this.lids.cover(c,e),this.head.position.set(0,t?a+i*.7:a+.22,t?i*.55:.26),this.head.add(_(p([u.sphere(s,n,{at:[0,s*.4,0]},14),u.cone(s*.36,s*1.1,t?`#6A6F80`:`#3F3A3A`,{at:[0,s*.3,s*1.15],rot:[Math.PI/2,0,0]},8)]),e),c);for(let n of[1,-1]){let o=new w;o.position.set(n*i*.8,a+i*.3,0);let s=t?.2:.46;o.add(_(p([u.sphere(s,r,{at:[n*s*.8,0,-.03],scale:[1,.14,t?.7:.6]},10),...t?[]:[u.sphere(s*.3,`#FFFFFF`,{at:[n*s*1.2,.02,0],scale:[1,.16,.6]},8)]]),e)),this.wings.push(o),this.bird.add(o)}this.bird.add(this.head),this.root.add(this.bird)}flap(){this.flapT<0&&(this.flapT=0)}update(e,t){let n=0;this.flapT>=0&&(this.flapT+=e,this.flapT>1.3?this.flapT=-1:n=i(o(this.flapT/1.3))),this.lids.update(e,this.tucked>.65);let r=1-this.tucked;this.bird.position.y=n*(this.chick?.35:1.2),this.bird.scale.y=1+.03*Math.sin(t*2.4+this.phase),this.head.scale.setScalar(Math.max(.001,r)),this.head.rotation.y=r*.5*Math.sin(t*.9+this.phase),this.head.rotation.x=-n*.4,this.wings.forEach((e,t)=>{let n=t?-1:1;e.rotation.z=n*(this.flapT>=0?.9*Math.sin(this.flapT*24):-1.25*(this.chick?.9:1)),e.scale.setScalar(this.chick?Math.max(.3,r):1)})}},Ye=class{root=new w;body;fluke=new w;flippers=[];singT=-1;eyes;constructor(e,t=1){let n=`#4F6A92`,r=`#DCE8F5`,i=1.25*t;this.body=_(p([u.sphere(i,n,{scale:[1,.95,3.3]}),u.sphere(i*.9,r,{at:[0,-i*.28,i*.9],scale:[.95,.75,2.2]}),u.cone(i*.5,i*2.4,n,{at:[0,0,-i*3.6],rot:[-Math.PI/2,0,0],scale:[1,1,.8]},10),u.sphere(i*.22,n,{at:[0,i*.95,-i*1.2],scale:[.5,1,1.4]},8)]),e),this.eyes=m(this.body,e,.76*i,.05*i,2.1*i,.07*i),this.fluke.position.set(0,0,-i*4.6),this.fluke.add(_(p([1,-1].map(e=>u.sphere(i*.8,n,{at:[e*i*.7,0,-i*.2],scale:[1,.12,.55],rot:[0,e*.5,0]},10))),e));for(let t of[1,-1]){let n=new w;n.position.set(t*i*.85,-i*.3,i*1.2),n.add(_(u.sphere(i*1.1,r,{at:[t*i*1,0,-i*.2],scale:[1,.1,.3],rot:[0,t*.4,0]},10),e)),this.flippers.push(n),this.root.add(n)}this.root.add(this.body,this.fluke)}sing(){this.singT<0&&(this.singT=0)}update(e,t){let n=0;this.singT>=0&&(this.singT+=e,this.singT>2.2?this.singT=-1:n=i(o(this.singT/2.2))),this.eyes.update(e*.73,n>.88),this.fluke.rotation.x=.35*Math.sin(t*1.3),this.root.rotation.z=n*.6+.05*Math.sin(t*.7),this.root.rotation.x=.06*Math.sin(t*1.3+1),this.flippers.forEach((e,r)=>e.rotation.z=(r?-1:1)*(-.35+.2*Math.sin(t*.9+r)+(r?0:n*1.1*Math.sin(t*6))))}};function Xe(){return p([u.sphere(.5,Z,{at:[0,.05,0],scale:[1,.85,1]},16),u.torus(.48,.11,`#D8D5D2`,{at:[0,.02,0],rot:[Math.PI/2,0,0]}),u.sphere(.17,`#E9E7E5`,{at:[0,.52,0]},10)])}var Q=34,Ze=new ue,Qe=new ne,$e=new C,$=new C,et=new C(0,0,1),tt=class{kind;root=new w;found=!1;foundT=-1;wobT=-1;actT=-1;height;pen;cap;seal;chick;hat;swing;fish;fishAt=[];inner=new w;constructor(e,t){if(this.kind=t,this.root.add(this.inner),this.height=.9,t===`snowy`)this.pen=new Y(e,`adelie`,.8),this.pen.root.visible=!1,this.cap=_(p([u.sphere(.5,`#FFFFFF`,{at:[0,.36,0],scale:[1.05,.95,1.05]},14),u.sphere(.3,`#FFFFFF`,{at:[.3,.16,.2]},10),u.sphere(.28,`#FFFFFF`,{at:[-.32,.14,-.1]},10),u.sphere(.2,Z,{at:[0,.78,.02],scale:[1,.8,1]},10)]),e),this.inner.add(this.pen.root,this.cap);else if(t===`seal`)this.seal=new qe(e,`weddell`,1),this.seal.asleep=!0,this.inner.add(this.seal.root);else if(t===`skua`)this.chick=new Je(e,!0),this.chick.tucked=1,this.inner.add(this.chick.root);else if(t===`hat`)this.inner.add(_(u.sphere(.6,`#FFFFFF`,{at:[0,.1,0],scale:[1.2,.6,1.2]},14),e)),this.hat=_(Xe(),e),this.hat.scale.setScalar(.7),this.hat.position.y=.5,this.inner.add(this.hat);else if(t===`buoy`)this.swing=new w,this.swing.position.y=2.4,this.swing.add(_(p([u.cyl(.03,.03,2.4,`#8A8FA6`,{at:[0,-1,0]},6),u.sphere(.5,X,{at:[0,-2.4,0]},16),u.torus(.5,.06,f.gold,{at:[0,-2.4,0],rot:[Math.PI/2,0,0]}),u.cyl(.12,.12,.2,`#F0564E`,{at:[0,-1.85,0]},10)]),e)),this.inner.add(this.swing);else{let t=e.add(new le(.09,6,4).scale(.6,1,2.2));this.fish=e.add(new se(t,b(`#B4BCCB`),Q)),this.fish.frustumCulled=!1;for(let e=0;e<Q;e++){let t=1-2*(e+.5)/Q,n=Math.sqrt(1-t*t),r=e*2.4;this.fishAt.push(new C(Math.cos(r)*n,t,Math.sin(r)*n))}this.inner.add(this.fish)}}wobble(){this.wobT=0}reveal(e=!1){this.found||(this.found=!0,this.foundT=e?9:0,this.seal&&(this.seal.asleep=!1),this.pen&&(this.pen.root.visible=!0),this.hat&&(this.hat.visible=!1),e||this.act())}act(){this.actT=0,this.pen?.hop(),this.seal?.act(),this.chick?.flap()}update(e,t){this.foundT>=0&&(this.foundT+=e),this.actT>=0&&(this.actT+=e)>2.4&&(this.actT=-1);let n=0;this.wobT>=0&&(this.wobT+=e,this.wobT>.6?this.wobT=-1:n=Math.sin(this.wobT*26)*(1-this.wobT/.6));let r=this.found?o(this.foundT/.35):0;if(this.inner.rotation.z=n*.14,this.inner.scale.y=this.found||this.kind===`buoy`||this.kind===`fish`?1:1+.03*Math.sin(t*2.2),this.cap&&(this.cap.scale.setScalar(Math.max(.001,1-r)),this.cap.visible=r<1),this.pen?.update(e,t),this.seal?.update(e,t),this.chick&&(this.chick.tucked=1-r,this.chick.update(e,t)),this.swing){let e=this.actT>=0?Math.exp(-this.actT*1.4):0;this.swing.rotation.z=.05*Math.sin(t*.9)+n*.1+e*.7*Math.sin(this.actT*5),this.swing.rotation.x=e*.3*Math.sin(this.actT*4+1)}if(this.fish){let e=this.actT>=0?i(o(this.actT/2.4)):0,n=(this.found?1.3:.55)+e*2.6;this.fishAt.forEach((e,r)=>{let i=t*(this.found?.7:1.6)+r*.02,a=Math.cos(i),o=Math.sin(i);$.set((e.x*a-e.z*o)*n,e.y*n*.8+.05*Math.sin(t*5+r),(e.x*o+e.z*a)*n),Qe.setFromUnitVectors(et,$e.set(-(e.x*o+e.z*a),0,e.x*a-e.z*o).normalize()),Ze.compose($,Qe,$e.set(1,1,1)),this.fish.setMatrixAt(r,Ze)}),this.fish.instanceMatrix.needsUpdate=!0}}};export{ge as A,Re as C,Le as D,Ue as E,L as M,M as N,ye as O,pe as P,Ee as S,Ae as T,Me as _,Xe as a,Oe as b,He as c,we as d,Ce as f,ze as g,Ie as h,Je as i,Se as j,I as k,Te as l,Ve as m,qe as n,Y as o,ke as p,tt as r,Ge as s,Ye as t,z as u,Ne as v,R as w,De as x,U as y};
//# chunkId=b97330c8-321a-588f-83a2-0e79046d202f
!function(){try{var e="undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof globalThis?globalThis:"undefined"!=typeof self?self:{};e._posthogReleaseId=e._posthogReleaseId||"01a26ebc-c478-0000-423e-6da2372bd6a3";var n=(new e.Error).stack;n&&(e._posthogChunkIds=e._posthogChunkIds||{},e._posthogChunkIds[n]="ce109084-e5c6-55e6-a976-7ceb30cdf44a")}catch(e){}}();
import{I as e,m as t,u as n}from"./diary-DGWd_DoX.js";import{E as r,S as i}from"./sdk-D-pFHssZ.js";import{At as a}from"./index-DcAJtCx9.js";import{Bn as o,Dt as s,Gt as c,Hn as l,Ht as u,It as d,Jn as f,K as p,L as m,St as h,Vn as g,Vt as _,W as v,X as y,bt as b,d as x,f as S,mr as C,pr as w,xt as T,y as E,zt as D}from"./tune-BkzEGVLz.js";import{$ as O,F as k,H as A,P as j,R as M,U as N,c as ee,dt as te,nt as P,rt as ne,t as re}from"./face-CgJ4aN2E.js";var F={uTime:{value:0},uShade:{value:1},uGlint:{value:1}},I=`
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
`,ie=I,L=null;function ae(){if(L)return L;let e=new s({color:`#ffffff`,vertexColors:!0,gradientMap:ne()});return e.onBeforeCompile=e=>{Object.assign(e.uniforms,F),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\n${I}`).replace(`#include <defaultnormal_vertex>`,`#include <defaultnormal_vertex>
#ifdef USE_INSTANCING
  vPolarN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);
#else
  vPolarN = normalize(mat3(modelMatrix) * objectNormal);
#endif`).replace(`#include <project_vertex>`,`#include <project_vertex>
#ifdef USE_INSTANCING
  vPolarW = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
#else
  vPolarW = (modelMatrix * vec4(transformed, 1.0)).xyz;
#endif`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${I}`).replace(`#include <opaque_fragment>`,`{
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
    #include <opaque_fragment>`)},e.customProgramCacheKey=()=>`polar-look`,L=e,e}function oe(e){let t=P(`#ffffff`,!0),n=ae();e.traverse(e=>{e instanceof T&&e.material===t&&(e.material=n)})}var R=`
  float swellAt(vec2 p, float t) {
    return 0.05 * sin(p.x * 0.21 + t * 1.3) + 0.04 * sin(p.y * 0.17 - t * 1.1) + 0.02 * sin((p.x - p.y) * 0.5 + t * 2.1);
  }
  vec2 swellSlope(vec2 p, float t) {
    float c3 = 0.01 * cos((p.x - p.y) * 0.5 + t * 2.1);
    return vec2(0.0105 * cos(p.x * 0.21 + t * 1.3) + c3, 0.0068 * cos(p.y * 0.17 - t * 1.1) - c3);
  }
`,se=`
  uniform float uTime;
  uniform float uLevel;
  uniform vec2 uCenter;
  uniform vec2 uFade;
  varying vec3 vWorld;
  varying float vFade;
  ${R}
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vFade = 1.0 - smoothstep(uFade.x, uFade.y, max(abs(w.x - uCenter.x), abs(w.z - uCenter.y)));
    w.y = uLevel + swellAt(w.xz, uTime) * vFade;
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`,ce=`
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
  ${ie}
  ${R}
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
`,z={day:{deep:`#1B67B6`,mid:`#2A86D2`,sheen:`#9BE3F7`,sky:`#D6ECFB`,haze:`#DCEEFB`,glow:`#FFF6DA`,ice:`#6FE0EE`,under:`#BDF0FF`},south:{deep:`#1C5FAE`,mid:`#2C7FCB`,sheen:`#9ADDF5`,sky:`#DCE8FA`,haze:`#E2ECFA`,glow:`#FFF6E2`,ice:`#6FDCEC`,under:`#BDF0FF`},dusk:{deep:`#2B4C9C`,mid:`#4D6DBA`,sheen:`#F0C2DC`,sky:`#E6B9CF`,haze:`#D9C3DE`,glow:`#FFD7B0`,ice:`#86D6EC`,under:`#B9D8FF`},night:{deep:`#1A2462`,mid:`#283A84`,sheen:`#7F8FE0`,sky:`#4A4590`,haze:`#3E3C7E`,glow:`#CFD6FF`,ice:`#5AA6D8`,under:`#6A88D8`}};function le(e,t,n){let r={};for(let i of Object.keys(e))r[i]=`#`+ue.set(e[i]).lerp(de.set(t[i]),n).getHexString();return r}var ue=new E,de=new E,fe=class{near;far;mat;cell;skirtMats=[];constructor(e,t){let n=e.grid??160,r=this.cell=e.cell??2,i=e.colors??z.day,a=e=>({value:new E(e)});this.mat=t.add(new o({uniforms:{...te.fog,...F,uLevel:{value:e.level??0},uCenter:{value:new w},uFade:{value:new w(n*.5-24,n*.5-6)},uDeep:a(i.deep),uMid:a(i.mid),uSheen:a(i.sheen),uSky:a(i.sky),uHaze:a(i.haze),uGlow:a(i.glow),uUnder:a(i.under),uSunDir:{value:new C(-.4,.2,-.9).normalize()},uHazeNear:{value:e.hazeNear??60},uHazeFar:{value:e.hazeFar??220}},vertexShader:se,fragmentShader:ce,side:2,fog:!0})),this.ice.set(i.ice);let s=Math.round(n/r);this.near=new T(t.add(new D(n,n,s,s).rotateX(-Math.PI/2)),this.mat);let c=4e3,u=new g([new w(-4e3,-4e3),new w(c,-4e3),new w(c,c),new w(-4e3,c)]),f=n/2;u.holes.push(new d([new w(-f,-f),new w(-f,f),new w(f,f),new w(f,-f)])),this.far=new T(t.add(new l(u).rotateX(-Math.PI/2)),this.mat),this.near.frustumCulled=this.far.frustumCulled=!1}ice=new E;get meshes(){return[this.near,this.far]}set visible(e){this.near.visible=this.far.visible=e}get level(){return this.mat.uniforms.uLevel.value}set level(e){this.mat.uniforms.uLevel.value=e;for(let t of this.skirtMats)t.uniforms.uLevel.value=e}update(e,t,n){let r=Math.round(e/this.cell)*this.cell,i=Math.round(t/this.cell)*this.cell;this.near.position.set(r,0,i),this.far.position.set(r,0,i),this.mat.uniforms.uCenter.value.set(r,i),n&&this.mat.uniforms.uSunDir.value.copy(n)}setColors(e){let t=this.mat.uniforms;t.uDeep.value.set(e.deep),t.uMid.value.set(e.mid),t.uSheen.value.set(e.sheen),t.uSky.value.set(e.sky),t.uHaze.value.set(e.haze),t.uGlow.value.set(e.glow),t.uUnder.value.set(e.under),this.ice.set(e.ice);for(let e of this.skirtMats)e.uniforms.uIce.value.copy(this.ice)}setHaze(e){this.mat.uniforms.uHaze.value.copy(e)}setHazeRange(e,t){this.mat.uniforms.uHazeNear.value=e,this.mat.uniforms.uHazeFar.value=t}skirtMaterial(e){if(this.skirtMats.length)return this.skirtMats[0];let t=e.add(new o({uniforms:{...F,uLevel:{value:this.level},uIce:{value:this.ice.clone()}},vertexShader:pe,fragmentShader:me,transparent:!0,depthWrite:!1,side:0}));return this.skirtMats.push(t),t}skirt(e,t){let n=new T(t.add(e),this.skirtMaterial(t));return n.renderOrder=2,n.frustumCulled=!1,n}},pe=`
  uniform float uTime;
  uniform float uLevel;
  attribute float edge;
  attribute float along;
  varying float vEdge;
  varying float vAlong;
  varying float vDist;
  ${R}
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    w.y = uLevel + swellAt(w.xz, uTime) + 0.015;
    vEdge = edge;
    vAlong = along;
    vDist = distance(cameraPosition, w.xyz);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`,me=`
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
`;function B(e,t){let n=e.length,r=0,i=0;for(let[t,a]of e)r+=t/n,i+=a/n;let a=[],o=[],s=[],c=0;for(let l=0;l<=n;l++){let[u,d]=e[l%n],[f,p]=e[(l-1+n)%n],[m,h]=e[(l+1)%n],g=u-r,_=d-i,v=Math.hypot(g,_)||1,y=h-p,b=-(m-f),x=Math.hypot(y,b)||1,S=y/x*(g/v)+b/x*(_/v)<0?-1:1;g=g/v*.4+S*y/x*.6,_=_/v*.4+S*b/x*.6;let C=Math.hypot(g,_)||1;g/=C,_/=C,l>0&&(c+=Math.hypot(u-f,d-p)),a.push(u-g*.06,0,d-_*.06,u+g*t,0,d+_*t),o.push(0,1),s.push(c,c)}let l=[];for(let e=0;e<n;e++){let t=e*2;l.push(t,t+2,t+1,t+1,t+2,t+3)}let u=new S;u.setAttribute(`position`,new x(new Float32Array(a),3)),u.setAttribute(`edge`,new x(new Float32Array(o),1)),u.setAttribute(`along`,new x(new Float32Array(s),1)),u.setIndex(l);let d=u.attributes.position,f=d.getX(2)-d.getX(0),p=d.getZ(2)-d.getZ(0),m=d.getX(1)-d.getX(0),h=d.getZ(1)-d.getZ(0);if(p*m-f*h<0){for(let e=0;e<l.length;e+=3)[l[e+1],l[e+2]]=[l[e+2],l[e+1]];u.setIndex(l)}return u}function he(e,t,n=28,r=1){let i=[];for(let t=0;t<n;t++){let a=t/n*Math.PI*2;i.push([Math.cos(a)*e,Math.sin(a)*e*r])}return B(i,t)}function V(e){let t=e>>>0;return()=>(t=t*1664525+1013904223>>>0)/4294967296}var H=`#F4F8FF`,ge=`#CFE3F7`,_e=`#A9D4F5`,U=`#FFFFFF`,ve=class{root=new v;sway=new v;basketR=.62;phase=Math.random()*6;constructor(e){let t=[],n=1.75;for(let e=0;e<8;e++){let r=e%2?O.lavender:O.pink,i=e/8*Math.PI*2;t.push(j.sphere(n*.62,r,{at:[Math.sin(i)*n*.42,3.55,Math.cos(i)*n*.42],scale:[.9,1.5,.9]},14))}t.push(j.sphere(n*.78,O.pink,{at:[0,3.6999999999999997,0],scale:[1,1.32,1]},16)),t.push(j.cyl(.62,.42,.7,O.lavenderDark,{at:[0,1.5,0]},14)),t.push(j.torus(.5,.07,O.gold,{at:[0,1.15,0],rot:[Math.PI/2,0,0]})),t.push(j.sphere(.16,O.gold,{at:[0,5.8,0]},10));let r=this.basketR;t.push(j.cyl(r,r*.86,.62,`#E0A868`,{at:[0,.31,0]},14)),t.push(j.torus(r,.07,`#C98B4B`,{at:[0,.62,0],rot:[Math.PI/2,0,0]})),t.push(j.torus(r*.95,.05,`#C98B4B`,{at:[0,.3,0],rot:[Math.PI/2,0,0]}));let i=[];for(let e=0;e<4;e++){let t=e/4*Math.PI*2+Math.PI/4;i.push(j.cyl(.02,.02,.62,`#8A6A4A`,{at:[Math.sin(t)*.5,.92,Math.cos(t)*.5],rot:[Math.cos(t)*.12,0,-Math.sin(t)*.12]},5))}this.sway.add(N(t,i,e,3)),this.root.add(this.sway)}seat(e){return[(e===0?-1:1)*.24,.32,.12]}get basket(){return this.sway}update(e,t){this.sway.position.y=Math.sin(t*1.1+this.phase)*.12,this.sway.rotation.z=Math.sin(t*.7+this.phase)*.035,this.sway.rotation.x=Math.sin(t*.9+this.phase*2)*.025}};function ye(e){let t=`#F0564E`,n=[j.rbox(7.2,1.5,2.3,.4,t,{at:[0,.55,0]}),j.prism([[0,-.75],[1.7,.75],[0,.75]],2.2,t,{at:[3.6,.55,0]}),j.rbox(7.25,.22,2.36,.1,`#FFFFFF`,{at:[0,1.2,0]}),j.rbox(2.6,1.3,1.7,.22,`#FFFDF7`,{at:[-1.5,1.95,0]}),j.rbox(2.9,.18,1.95,.08,t,{at:[-1.5,2.66,0]}),j.cyl(.3,.34,.9,`#FFC83D`,{at:[-2.2,3.15,0]},12),j.cyl(.32,.32,.16,O.ink,{at:[-2.2,3.62,0]},12),j.cyl(.05,.05,1.7,`#8A8FA6`,{at:[.4,2.15,0]},6),j.box(.5,.3,.03,O.mint,{at:[.67,2.85,0]})],r=[-2.3,-1.5,-.7].map(e=>j.sphere(.2,`#8FD0F5`,{at:[e,2.05,.86],scale:[1,1,.2]},10)),i=new v;return i.add(N(n,r,e,3)),i}function be(e){return A(M([j.rbox(.9,.08,3,.03,`#E0A868`),...[-1,-.3,.4,1.1].map(e=>j.box(.9,.05,.08,`#C98B4B`,{at:[0,.06,e]}))]),e,2)}function xe(e){let t=`#E3B878`,n=`#C98B4B`,r=.9,i=[j.box(r,.06,r,n,{at:[0,.03,0]}),j.box(r,r*.8,.06,t,{at:[0,r*.4,r/2]}),j.box(r,r*.8,.06,t,{at:[0,r*.4,-.9/2]}),j.box(.06,r*.8,r,t,{at:[r/2,r*.4,0]}),j.box(.06,r*.8,r,t,{at:[-.9/2,r*.4,0]}),j.box(.96,.08,.1,n,{at:[0,r*.8,r/2]}),j.box(.96,.08,.1,n,{at:[0,r*.8,-.9/2]})],a=[j.sphere(.2,`#7CC4F2`,{at:[-.04,r*.42,.485],scale:[1.25,.7,.08]},10),j.cone(.13,.2,`#7CC4F2`,{at:[.26,r*.42,.485],rot:[0,0,Math.PI/2],scale:[1,1,.1]},3)],o=new v;return o.add(N(i,a,e,2.5)),o}var Se=class{root=new v;body=new v;tail;flips=[];phase=Math.random()*6;level=0;length;speed=0;dive=0;constructor(e,t=1){let n=t;this.length=3.4*n;let r=`#AFC3DE`,i=[j.sphere(.8*n,r,{scale:[.92,.86,1.75]},20),j.sphere(.74*n,`#F4F8FF`,{at:[0,-.16*n,.1*n],scale:[.9,.78,1.7]},18)],a=[],o=V(5);for(let e=0;e<12;e++){let e=(o()-.5)*1.5,t=(o()-.6)*1.9*n,r=.8*n*Math.sqrt(Math.max(.05,1-(t/(1.4*n))**2));a.push(j.sphere((.05+o()*.05)*n,`#8CA3C4`,{at:[Math.sin(e)*r*.92,Math.cos(e)*r*.86+.01,t],scale:[1,.3,1]},8))}for(let e of[-1,1])a.push(j.sphere(.085*n,O.ink,{at:[e*.36*n,.14*n,1.08*n]},10)),a.push(j.sphere(.03*n,`#FFFFFF`,{at:[e*.34*n,.18*n,1.15*n]},8)),a.push(j.sphere(.11*n,`#FFB3CF`,{at:[e*.46*n,-.04*n,.98*n],scale:[1,.6,.5]},8));a.push(j.torus(.14*n,.025*n,O.ink,{at:[0,-.02*n,1.3*n],rot:[.5,0,0]},Math.PI).rotateZ(Math.PI).translate(0,-.04*n,0)),i.push(j.cone(.075*n,1.5*n,`#FFF7E0`,{at:[0,.3*n,2.02*n],rot:[Math.PI/2-.16,0,0]},10));for(let e=0;e<9;e++){let t=e/9,r=t*Math.PI*5,i=.07*n*(1-t);a.push(j.sphere(.022*n,O.gold,{at:[Math.sin(r)*i,.19*n+t*1.42*n*.16+Math.cos(r)*i,1.32*n+t*1.4*n]},6))}this.body.add(N(i,a,e,3));for(let t of[-1,1]){let i=new v;i.add(A(j.sphere(.3*n,r,{at:[t*.22*n,0,0],scale:[1,.16,.6]},12),e,2.5)),i.position.set(t*.62*n,-.3*n,.35*n),this.body.add(i),this.flips.push(i)}this.tail=new v,this.tail.add(A(M([j.sphere(.3*n,r,{at:[0,0,-.3*n],scale:[.7,.6,1.5]},12),...[-1,1].map(e=>j.sphere(.34*n,r,{at:[e*.3*n,0,-.78*n],scale:[1,.16,.62],rot:[0,e*.5,0]},12))]),e,2.5)),this.tail.position.set(0,.02*n,-1.2*n),this.body.add(this.tail),this.root.add(this.body),this.saddle=new v,this.saddle.position.set(0,.66*n,-.1*n),this.body.add(this.saddle)}saddle;tip(e=new C){return this.body.localToWorld(e.set(0,.52*(this.length/3.4),2.7*(this.length/3.4)))}update(t,n){let r=e(`nari`);this.level+=(r-this.level)*(1-Math.exp(-t*18));let i=2.4+this.speed*6;this.body.position.y=.2+Math.sin(n*1.5+this.phase)*.07-this.dive,this.body.rotation.x=Math.sin(n*1.5+this.phase+1)*.05-this.level*.12,this.body.rotation.z=Math.sin(n*1.1+this.phase)*.04,this.tail.rotation.x=Math.sin(n*i+this.phase)*(.22+this.speed*.3),this.flips.forEach((e,t)=>e.rotation.z=(t?1:-1)*(.25+.2*Math.sin(n*2.2+t))),this.body.scale.setScalar(1+this.level*.05)}},Ce=`#7F9CC8`,W={snow:`#FFFFFF`,rim:`#EAF5FF`,side:`#CBEBFA`,water:`#7FD6EE`,under:`#3FA9D8`};function G(e,t){let n=V(t),r=7+Math.floor(n()*3),i=[];for(let t=0;t<r;t++)i.push(e*(.78+n()*.34));let a=Math.max(12,Math.min(30,Math.round(e*4))),o=n()*6,s=[];for(let e=0;e<a;e++){let t=e/a*Math.PI*2,n=e/a*r,c=Math.floor(n),l=n-c,u=l*l*(3-2*l),d=(i[c%r]*(1-u)+i[(c+1)%r]*u)*(1+.035*Math.sin(t*5+o)+.02*Math.sin(t*11+o*2));s.push([Math.cos(t)*d,-Math.sin(t)*d])}return s}function we(e,t=2){let n=e;for(let e=0;e<t;e++){let e=[];for(let t=0;t<n.length;t++){let[r,i]=n[t],[a,o]=n[(t+1)%n.length];e.push([r*.75+a*.25,i*.75+o*.25],[r*.25+a*.75,i*.25+o*.75])}n=e}return n}function Te(e,n,r){let i=e.attributes.position,a=e.attributes.color,o=new E,s=new E(W.side),c=new E(W.water),l=new E(W.under);for(let e=0;e<i.count;e++){let u=i.getY(e);r!==null&&u>n-.01?o.set(W.snow):u>n-.025?o.set(W.rim):u>.02?o.copy(s).lerp(c,t(n-.05,.02,u)):o.copy(c).lerp(l,t(.02,-.25,u)),a.setXYZ(e,o.r,o.g,o.b)}}function K(e,t=.18,n=.5,r=!0){let i=r===!1?0:typeof r==`number`?r:Math.min(.1,n*.22),a=t-i,o=Math.min(.08,n*.18),s=Math.max(.02,n-i-o*2),c=new g(e.map(([e,t])=>new w(e,-t))),l=k(new m(c,{depth:s,bevelEnabled:!0,bevelThickness:o,bevelSize:o,bevelSegments:2,curveSegments:1}).rotateX(-Math.PI/2),H);if(l.translate(0,a-s-o,0),Te(l,a,null),!r)return l;let u=0,d=0;for(let[t,n]of e)u+=t/e.length,d+=n/e.length;let f=e.reduce((e,[t,n])=>e+Math.hypot(t-u,n-d),0)/e.length,p=Math.min(.32,.1+f*.03),h=new g(e.map(([e,t])=>{let n=e-u,r=t-d,i=Math.hypot(n,r)||1,a=Math.max(.3,(i-p-.12)/i);return new w(u+n*a,-(d+r*a))})),_=i+.04,v=_*.4,y=k(new m(h,{depth:_-v*2,bevelEnabled:!0,bevelThickness:v,bevelSize:v+.05,bevelSegments:2,curveSegments:1}).rotateX(-Math.PI/2),U);return y.translate(0,a-.04+v,0),M([l,y])}function Ee(e,t,n=.18,r=.5,i=!0){return K(G(e,t),n,r,i)}function De(e,t){return B(G(e,t),Math.max(.55,Math.min(2.2,e*.32)))}function Oe(e,t,n){let r=Math.sin(e*127.1+t*311.7+n*74.7)*43758.5453;return r-Math.floor(r)}function q(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=Math.floor(n),o=e-r,s=t-i,c=n-a,l=e=>e*e*(3-2*e),u=l(o),d=l(s),f=l(c),p=(e,t,n)=>e+(t-e)*n,m=(e,t,n)=>Oe(r+e,i+t,a+n);return p(p(p(m(0,0,0),m(1,0,0),u),p(m(0,1,0),m(1,1,0),u),d),p(p(m(0,0,1),m(1,0,1),u),p(m(0,1,1),m(1,1,1),u),d),f)}var ke=(e,t,n)=>q(e,t,n)*.6+q(e*2.1+5,t*2.1,n*2.1)*.3+q(e*4.3,t*4.3+9,n*4.3)*.1;function J(e){let t=new p(1,e.detail??3),n=t.index?t.toNonIndexed():t,r=n.attributes.position,i=e.rough??.55,a=e.seed*1.37,o=(e.peaks??[]).map(([e,t,n])=>({x:Math.cos(e)*t,z:Math.sin(e)*t,k:n})),s=new C;for(let t=0;t<r.count;t++){s.fromBufferAttribute(r,t);let n=ke(s.x*1.7+a,s.y*1.7,s.z*1.7-a),c=s.x,l=s.z,u;if(s.y<0)u=s.y*(e.under??e.h*.15),c*=1.04,l*=1.04;else if(e.flat){let t=.42;u=s.y<t?s.y/t*.92:.92+(1-Math.cos((s.y-t)/.5800000000000001*Math.PI*.5))*.08;let n=s.y<t?1:Math.cos((s.y-t)/.5800000000000001*Math.PI*.5)*.25+.75;c=s.x/Math.max(1e-4,Math.hypot(s.x,s.z))*Math.sqrt(1-Math.min(s.y,t)**2)*n,l=s.z/Math.max(1e-4,Math.hypot(s.x,s.z))*Math.sqrt(1-Math.min(s.y,t)**2)*n,u*=e.h}else{let t=.35;for(let e of o){let n=Math.hypot(s.x-e.x,s.z-e.z);t=Math.max(t,e.k*Math.exp(-(n*n)/.18))}u=s.y**.85*t*e.h;let n=1-.45*s.y**1.5;c*=n,l*=n}let d=1+(n-.5)*i*.5;r.setXYZ(t,c*e.rx*d,u*(s.y>0?1+(n-.5)*i*.25:1),l*e.rz*d)}n.computeVertexNormals();let c=n.attributes.normal,l=new Float32Array(r.count*3),u=V(e.seed+3),d=new E,f=1e-4;for(let e=0;e<r.count;e++)f=Math.max(f,r.getY(e));for(let t=0;t<r.count;t+=3){let n=(r.getY(t)+r.getY(t+1)+r.getY(t+2))/3,i=(c.getY(t)+c.getY(t+1)+c.getY(t+2))/3;d.set(e.paint(n,i,n/f,u));for(let e=0;e<3;e++)l.set([d.r,d.g,d.b],(t+e)*3)}n.setAttribute(`color`,new x(l,3));for(let e of Object.keys(n.attributes))[`position`,`normal`,`color`].includes(e)||n.deleteAttribute(e);return n}function Y(e,t,n,r){if(e<0)return W.under;if(t>.62)return r()<.25?`#F4FAFF`:U;if(e<.25||n<.08)return W.water;let i=r();return n<.35?i<.3?`#A6E2F4`:i<.75?`#BCE8F7`:`#D3F0FB`:i<.25?`#C4E9F8`:i<.7?`#DDF2FC`:`#EEF8FF`}function Ae(e,t,n=e<1.6?2:3){let r=V(t),i=2+Math.floor(r()*3),a=[];for(let e=0;e<i;e++)a.push([r()*Math.PI*2,r()*.55,.6+r()*.55]);return a[0][2]=1,J({rx:e*.95,rz:e*(.8+r()*.25),h:e*(1.7+r()*.9),seed:t,peaks:a,under:e*.3,detail:n,rough:.6,paint:Y})}function je(e,t,n){return J({rx:e/2,rz:t/2,h:n,seed:Math.round(e*7+t*3),flat:!0,under:n*.25,detail:3,rough:.35,paint:Y})}function Me(e,t,n){let r=V(n),i=[[r()*6,r()*.15,1],[r()*6,.45+r()*.2,.55+r()*.2],[r()*6,.5+r()*.2,.45+r()*.2]];return J({rx:e,rz:e*(.7+r()*.25),h:t,seed:n+40,peaks:i,under:1,detail:3,rough:.75,paint:(e,t,n,r)=>{if(n>.62-t*.25||t>.78)return r()<.2?`#EEF3FF`:U;let i=r();return n>.35?i<.5?`#B4C0E0`:`#A5B2D8`:i<.5?`#C3CBE8`:`#B3BEE2`}})}function Ne(e,n){let r=j.sphere(e,U,{scale:[1,n/e,.7]},14),i=r.attributes.position,a=r.attributes.color,o=new E;for(let e=0;e<i.count;e++)o.set(U).lerp(Pe.set(`#DCE6FA`),t(n*.5,-n*.2,i.getY(e))),a.setXYZ(e,o.r,o.g,o.b);return r}var Pe=new E,Fe=class{points;mat;constructor(e,t=220,n=180){let r=V(21),i=new Float32Array(t*3);for(let e=0;e<t;e++){let t=r()*Math.PI*2,a=.08+r()*.9,o=Math.sqrt(1-a*a);i.set([Math.cos(t)*o*n,a*n,Math.sin(t)*o*n],e*3)}let a=e.add(new S);a.setAttribute(`position`,new x(i,3)),this.mat=e.add(new u({color:`#FFFFFF`,size:2.4,sizeAttenuation:!1,transparent:!0,opacity:0,fog:!1,depthWrite:!1})),this.points=new _(a,this.mat),this.points.frustumCulled=!1}set opacity(e){this.mat.opacity=e,this.points.visible=e>.01}update(e){this.mat.size=2.4+.5*Math.sin(e*2.2)}},Ie=class{root=new v;mat;flareT=0;amount=0;constructor(e,t=`#8FE3C8`,n=`#FF8FB8`){this.mat=e.add(new o({uniforms:{uTime:{value:0},uAmount:{value:0},uLow:{value:new E(t)},uHigh:{value:new E(n)}},vertexShader:`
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
          }`,transparent:!0,blending:2,depthWrite:!1,side:2,fog:!1}));for(let[t,n,r,i,a,o]of[[-30,62,-150,240,70,.1],[50,78,-165,200,60,-.2],[-80,70,-120,160,55,.5]]){let s=new T(e.add(new D(i,a,64,1)),this.mat);s.position.set(t,n,r),s.rotation.y=o,s.frustumCulled=!1,s.renderOrder=-1,this.root.add(s)}}flare(){this.flareT=1}update(e,t){this.flareT=Math.max(0,this.flareT-e*.7),this.mat.uniforms.uTime.value=t*(1+this.flareT*2),this.mat.uniforms.uAmount.value=this.amount*(1+this.flareT*.8),this.root.visible=this.amount>.01}};function Le(e,t,n,r){let i=new v,a=new T(e.add(j.cyl(t,t,.01,n,{rot:[Math.PI/2,0,0]},28)),e.add(new h({color:n,fog:!1,depthWrite:!1}))),o=new T(e.add(j.cyl(t*1.7,t*1.7,.01,r,{at:[0,0,-.5],rot:[Math.PI/2,0,0]},28)),e.add(new h({color:r,transparent:!0,opacity:.28,fog:!1,depthWrite:!1})));return o.renderOrder=-3,a.renderOrder=-2,i.add(o,a),i}var Re=.5,ze=1.4,Be=.3,X=class{kind;size;root=new v;spinner=new v;tilt=new v;inner;flippers=[];rig;life;pivot;height;hopT=-1;spinT=-1;phase=Math.random()*6;full=1;constructor(e,t,n=1,r=!0){this.kind=t,this.size=n,this.root.add(this.spinner),this.spinner.add(this.tilt);let i=t===`chick`;this.height=(i?.82:1.15)*n;let o=i?`pebble`:t===`emperor`?`papa`:`adelie`,s=t===`gentoo`?{...a.adelie,dark:`#F58A3C`,extras:[]}:a[o],c=ee({...s,height:this.height},e);this.rig=c,this.inner=c.root,this.pivot=Be*this.height,this.flippers.push(c.armR,c.armL);let l=c.root.children[0];l.visible=r,this.root.add(l),this.life=new re(c,o),this.tilt.add(this.inner),this.tilt.position.y=this.pivot,this.inner.position.y=-this.pivot}hop(){(this.hopT<0||this.hopT>Re*.7)&&(this.hopT=0)}spin(){this.spinT=0}get busy(){return this.hopT>=0||this.spinT>=0}get spinning(){return this.spinT>=0}center(e){return this.root.localToWorld(e.set(0,this.height*.5,0))}beak(e){return this.rig.head.localToWorld(e.set(...this.rig.face.mouth))}update(e,t,n={}){let a=this.inner;this.life.update(e);let o=0,s=0;if(this.hopT>=0){this.hopT+=e;let t=this.hopT/Re;if(t>=1)this.hopT=-1;else{let e=r(t,.2,.8);o=i(e)*.3,s=t<.2?i(t/.4)*.2:t>.8?i((t-.8)/.4)*.16:-.08*i(e)}}let c=0;if(this.spinT>=0){this.spinT+=e;let t=this.spinT/ze;t>=1?this.spinT=-1:c=Math.PI*6*(1-(1-t)**2.5)}let l=n.belly??0,u=n.stretch??0,d=.025*Math.sin(t*2.6+this.phase),f=s-u;a.position.y=-this.pivot+o*this.size,a.scale.set(1+f*.5,1-f+d*(1-l),1+f*.5);let p=n.wiggle??0;this.tilt.rotation.x=l*Math.PI*.5+p*Math.PI*.42,this.spinner.rotation.y=c,this.tilt.rotation.z=(n.waddle??0)*.16*Math.sin(t*11)+(this.spinT>=0?.25*Math.sin(this.spinT*18)*(1-this.spinT/ze):0);let m=this.full,h=this.rig,g=1+(m-1)*.5;h.body.scale.set(g,1+(m-1)*.2,g),h.body.rotation.set(0,p*.3*Math.sin(t*22),p*.2*Math.sin(t*17)),h.head.rotation.set(-.9*l*(1-p)-.3*(n.flail??0)-.55*(n.lookUp??0),0,(n.waddle??0)*.25*Math.sin(t*11+.6));let _=n.swim??0,v=n.flail??0,y=n.wings??0;this.flippers.forEach((e,n)=>{let r=n?-1:1;e.rotation.x=_*.4*Math.sin(t*8+n*.4),e.rotation.z=r*(.12+y*1.25+_*(.9+.6*Math.sin(t*8))+v*(2.2+.4*Math.sin(t*19+n))+p*.8*Math.sin(t*15+n*2))})}},Ve=class{root=new v;body=new v;spinT=-1;length=2.6;constructor(e){let t=`#9AA3B5`;this.body.add(N([j.capsule(.42,1.6,t,{at:[0,0,0],rot:[Math.PI/2,0,0],scale:[1,1,.85]}),j.sphere(.4,t,{at:[0,.08,1.15],scale:[1,.85,1.15]}),j.cone(.32,.55,t,{at:[0,0,-1.4],rot:[-Math.PI/2,0,0],scale:[1.4,1,.35]}),j.capsule(.11,.42,t,{at:[.48,-.15,.55],rot:[0,0,1.2]}),j.capsule(.11,.42,t,{at:[-.48,-.15,.55],rot:[0,0,-1.2]})],[...[[.3,.25,.2],[-.25,.3,-.3],[.2,.3,-.8],[-.3,.15,.4],[0,.38,-.2]].map(([e,t,n])=>j.sphere(.07,`#5D6577`,{at:[e,t,n],scale:[1,.5,1]})),j.sphere(.045,O.ink,{at:[.15,.25,1.48]}),j.sphere(.045,O.ink,{at:[-.15,.25,1.48]}),j.torus(.13,.02,O.ink,{at:[0,0,1.5],rot:[0,0,Math.PI]},Math.PI),j.sphere(.05,O.pink,{at:[.25,.08,1.42],scale:[1,.6,.4]}),j.sphere(.05,O.pink,{at:[-.25,.08,1.42],scale:[1,.6,.4]})],e,2.5)),this.root.add(this.body)}spin(){this.spinT<0&&(this.spinT=0)}update(e,t){this.spinT>=0&&(this.spinT+=e)>1.1&&(this.spinT=-1),this.body.rotation.z=this.spinT>=0?Math.PI*2*(1-(1-this.spinT/1.1)**2):.15*Math.sin(t*1.7),this.body.rotation.x=.1*Math.sin(t*2.3)}},He=`#A9AEBB`,Z=`#BDB9B6`;function Ue(e,t,n){return[j.sphere(e*.13,O.ink,{at:[e*.38,t,n]},8),j.sphere(e*.13,O.ink,{at:[-e*.38,t,n]},8)]}var We=class{kind;root=new v;body;front=new v;eyes;eyeY;actT=-1;phase=Math.random()*6;asleep=!1;height;constructor(e,t,n=1){this.kind=t;let r=t===`elephant`,i=r?`#A99783`:He,a=r?`#C9BAA6`:`#D5D9E2`,o=.44*n;this.height=o*1.7,this.body=N([j.sphere(o,i,{at:[0,o*.8,-o*.5],scale:[1.2,.85,2.2]}),j.sphere(o*.8,a,{at:[0,o*.55,-o*.3],scale:[1.15,.6,2]}),j.cone(o*.5,o*.9,i,{at:[0,o*.4,-o*2.9],rot:[-Math.PI/2,0,0],scale:[1.7,1,.4]},8),j.sphere(o*.36,i,{at:[o*1.15,o*.2,o*.4],scale:[1.5,.3,.8],rot:[0,-.5,0]},10),j.sphere(o*.36,i,{at:[-o*1.15,o*.2,o*.4],scale:[1.5,.3,.8],rot:[0,.5,0]},10)],r?[]:[[.5,1.45,-.6],[-.4,1.5,-1.1],[.2,1.52,-.2],[-.7,1.3,-.3],[.6,1.3,-1.5],[0,1.48,-1.6]].map(([e,t,n])=>j.sphere(o*.12,`#7C8394`,{at:[e*o,t*o,n*o],scale:[1,.4,1]},8)),e,2.5);let s=o*.72;this.front.position.set(0,o*.75,o*.9),this.front.add(A(M([j.sphere(s,i,{at:[0,s*.2,s*.7],scale:[1,.95,1.1]}),j.sphere(s*.55,a,{at:[0,-s*.05,s*1.5],scale:[1.2,.8,.8]},12),r?j.sphere(s*.42,`#8C7A68`,{at:[0,-s*.25,s*1.9],scale:[.9,1.3,.9]},12):j.sphere(s*.15,O.ink,{at:[0,s*.1,s*1.95],scale:[1.3,.8,.6]},8)]),e,2.5)),this.eyeY=s*.45,this.eyes=A(M(Ue(s,this.eyeY,s*1.5)),e,0),this.front.add(this.eyes),this.root.add(this.body,this.front)}act(){this.actT<0&&(this.actT=0)}get busy(){return this.actT>=0}update(e,t){let r=0;this.actT>=0&&(this.actT+=e,this.actT>1.5?this.actT=-1:r=i(n(this.actT/1.5)));let a=+!!this.asleep,o=Math.sin(t*(this.asleep?1.4:2.2)+this.phase);this.body.scale.set(1+r*.06,1+o*.03-r*.05,1),this.front.rotation.x=a*.55-r*.9+(1-a)*.05*o,this.front.rotation.z=r*.18*Math.sin(t*16),this.front.rotation.y=(1-a)*(1-r)*.25*Math.sin(t*.6+this.phase),this.eyes.scale.y=this.asleep?.15:1,this.eyes.position.y=this.asleep?this.eyeY*.85:0}},Ge=class{chick;root=new v;bird=new v;head=new v;wings=[];flapT=-1;phase=Math.random()*6;tucked=0;height;constructor(e,t=!1){this.chick=t;let n=t?Z:`#7C604C`,r=t?`#A39E9A`:`#5E4636`,i=t?.3:.24;this.height=t?.62:.72;let a=t?i*.92:.36,o=[j.sphere(i,n,{at:[0,a,0],scale:t?[1,.95,1]:[1,.9,1.5]})];if(t){for(let e=0;e<7;e++){let t=e*2.4;o.push(j.sphere(i*.3,e%2?n:`#CFCBC8`,{at:[Math.cos(t)*i*.8,a+(e%3-1)*i*.5,Math.sin(t)*i*.8]},8))}o.push(j.sphere(i*.26,`#CFCBC8`,{at:[0,a+i*.92,0]},8))}else o.push(j.cone(.12,.34,r,{at:[0,a+.02,-.42],rot:[-Math.PI/2,0,0],scale:[1.5,1,.3]},8),j.cyl(.02,.02,.2,`#4A4F60`,{at:[.08,.1,0]},6),j.cyl(.02,.02,.2,`#4A4F60`,{at:[-.08,.1,0]},6));this.bird.add(A(M(o),e,2));let s=t?.17:.15;this.head.position.set(0,t?a+i*.7:a+.22,t?i*.55:.26),this.head.add(A(M([j.sphere(s,n,{at:[0,s*.4,0]},14),j.cone(s*.36,s*1.1,t?`#6A6F80`:`#3F3A3A`,{at:[0,s*.3,s*1.15],rot:[Math.PI/2,0,0]},8)]),e,2),A(M(Ue(s,s*.6,s*.82)),e,0));for(let n of[1,-1]){let o=new v;o.position.set(n*i*.8,a+i*.3,0);let s=t?.2:.46;o.add(A(M([j.sphere(s,r,{at:[n*s*.8,0,-.03],scale:[1,.14,t?.7:.6]},10),...t?[]:[j.sphere(s*.3,`#FFFFFF`,{at:[n*s*1.2,.02,0],scale:[1,.16,.6]},8)]]),e,2)),this.wings.push(o),this.bird.add(o)}this.bird.add(this.head),this.root.add(this.bird)}flap(){this.flapT<0&&(this.flapT=0)}update(e,t){let r=0;this.flapT>=0&&(this.flapT+=e,this.flapT>1.3?this.flapT=-1:r=i(n(this.flapT/1.3)));let a=1-this.tucked;this.bird.position.y=r*(this.chick?.35:1.2),this.bird.scale.y=1+.03*Math.sin(t*2.4+this.phase),this.head.scale.setScalar(Math.max(.001,a)),this.head.rotation.y=a*.5*Math.sin(t*.9+this.phase),this.head.rotation.x=-r*.4,this.wings.forEach((e,t)=>{let n=t?-1:1;e.rotation.z=n*(this.flapT>=0?.9*Math.sin(this.flapT*24):-1.25*(this.chick?.9:1)),e.scale.setScalar(this.chick?Math.max(.3,a):1)})}},Ke=class{root=new v;body;fluke=new v;flippers=[];singT=-1;constructor(e,t=1){let n=`#4F6A92`,r=`#DCE8F5`,i=1.25*t;this.body=A(M([j.sphere(i,n,{scale:[1,.95,3.3]}),j.sphere(i*.9,r,{at:[0,-i*.28,i*.9],scale:[.95,.75,2.2]}),j.cone(i*.5,i*2.4,n,{at:[0,0,-i*3.6],rot:[-Math.PI/2,0,0],scale:[1,1,.8]},10),j.sphere(i*.22,n,{at:[0,i*.95,-i*1.2],scale:[.5,1,1.4]},8),j.sphere(i*.07,O.ink,{at:[i*.8,i*.05,i*2.1]},8),j.sphere(i*.07,O.ink,{at:[-i*.8,i*.05,i*2.1]},8)]),e,3),this.fluke.position.set(0,0,-i*4.6),this.fluke.add(A(M([1,-1].map(e=>j.sphere(i*.8,n,{at:[e*i*.7,0,-i*.2],scale:[1,.12,.55],rot:[0,e*.5,0]},10))),e,3));for(let t of[1,-1]){let n=new v;n.position.set(t*i*.85,-i*.3,i*1.2),n.add(A(j.sphere(i*1.1,r,{at:[t*i*1,0,-i*.2],scale:[1,.1,.3],rot:[0,t*.4,0]},10),e,3)),this.flippers.push(n),this.root.add(n)}this.root.add(this.body,this.fluke)}sing(){this.singT<0&&(this.singT=0)}update(e,t){let r=0;this.singT>=0&&(this.singT+=e,this.singT>2.2?this.singT=-1:r=i(n(this.singT/2.2))),this.fluke.rotation.x=.35*Math.sin(t*1.3),this.root.rotation.z=r*.6+.05*Math.sin(t*.7),this.root.rotation.x=.06*Math.sin(t*1.3+1),this.flippers.forEach((e,n)=>e.rotation.z=(n?-1:1)*(-.35+.2*Math.sin(t*.9+n)+(n?0:r*1.1*Math.sin(t*6))))}};function qe(){return M([j.sphere(.5,Z,{at:[0,.05,0],scale:[1,.85,1]},16),j.torus(.48,.11,`#D8D5D2`,{at:[0,.02,0],rot:[Math.PI/2,0,0]}),j.sphere(.17,`#E9E7E5`,{at:[0,.52,0]},10)])}var Q=34,Je=new b,Ye=new c,Xe=new C,$=new C,Ze=new C(0,0,1),Qe=class{kind;root=new v;found=!1;foundT=-1;wobT=-1;actT=-1;height;pen;cap;seal;chick;hat;swing;fish;fishAt=[];inner=new v;constructor(e,t){if(this.kind=t,this.root.add(this.inner),this.height=.9,t===`snowy`)this.pen=new X(e,`adelie`,.8),this.pen.root.visible=!1,this.cap=A(M([j.sphere(.5,`#FFFFFF`,{at:[0,.36,0],scale:[1.05,.95,1.05]},14),j.sphere(.3,`#FFFFFF`,{at:[.3,.16,.2]},10),j.sphere(.28,`#FFFFFF`,{at:[-.32,.14,-.1]},10),j.sphere(.2,Z,{at:[0,.78,.02],scale:[1,.8,1]},10)]),e,2.5),this.inner.add(this.pen.root,this.cap);else if(t===`seal`)this.seal=new We(e,`weddell`,1),this.seal.asleep=!0,this.inner.add(this.seal.root);else if(t===`skua`)this.chick=new Ge(e,!0),this.chick.tucked=1,this.inner.add(this.chick.root);else if(t===`hat`)this.inner.add(A(j.sphere(.6,`#FFFFFF`,{at:[0,.1,0],scale:[1.2,.6,1.2]},14),e,2.5)),this.hat=A(qe(),e,2.5),this.hat.scale.setScalar(.7),this.hat.position.y=.5,this.inner.add(this.hat);else if(t===`buoy`)this.swing=new v,this.swing.position.y=2.4,this.swing.add(A(M([j.cyl(.03,.03,2.4,`#8A8FA6`,{at:[0,-1,0]},6),j.sphere(.5,He,{at:[0,-2.4,0]},16),j.torus(.5,.06,O.gold,{at:[0,-2.4,0],rot:[Math.PI/2,0,0]}),j.cyl(.12,.12,.2,`#F0564E`,{at:[0,-1.85,0]},10)]),e,2.5)),this.inner.add(this.swing);else{let t=e.add(new f(.09,6,4).scale(.6,1,2.2));this.fish=e.add(new y(t,P(`#B4BCCB`),Q)),this.fish.frustumCulled=!1;for(let e=0;e<Q;e++){let t=1-2*(e+.5)/Q,n=Math.sqrt(1-t*t),r=e*2.4;this.fishAt.push(new C(Math.cos(r)*n,t,Math.sin(r)*n))}this.inner.add(this.fish)}}wobble(){this.wobT=0}reveal(e=!1){this.found||(this.found=!0,this.foundT=e?9:0,this.seal&&(this.seal.asleep=!1),this.pen&&(this.pen.root.visible=!0),this.hat&&(this.hat.visible=!1),e||this.act())}act(){this.actT=0,this.pen?.hop(),this.seal?.act(),this.chick?.flap()}update(e,t){this.foundT>=0&&(this.foundT+=e),this.actT>=0&&(this.actT+=e)>2.4&&(this.actT=-1);let r=0;this.wobT>=0&&(this.wobT+=e,this.wobT>.6?this.wobT=-1:r=Math.sin(this.wobT*26)*(1-this.wobT/.6));let a=this.found?n(this.foundT/.35):0;if(this.inner.rotation.z=r*.14,this.inner.scale.y=this.found||this.kind===`buoy`||this.kind===`fish`?1:1+.03*Math.sin(t*2.2),this.cap&&(this.cap.scale.setScalar(Math.max(.001,1-a)),this.cap.visible=a<1),this.pen?.update(e,t),this.seal?.update(e,t),this.chick&&(this.chick.tucked=1-a,this.chick.update(e,t)),this.swing){let e=this.actT>=0?Math.exp(-this.actT*1.4):0;this.swing.rotation.z=.05*Math.sin(t*.9)+r*.1+e*.7*Math.sin(this.actT*5),this.swing.rotation.x=e*.3*Math.sin(this.actT*4+1)}if(this.fish){let e=this.actT>=0?i(n(this.actT/2.4)):0,r=(this.found?1.3:.55)+e*2.6;this.fishAt.forEach((e,n)=>{let i=t*(this.found?.7:1.6)+n*.02,a=Math.cos(i),o=Math.sin(i);$.set((e.x*a-e.z*o)*r,e.y*r*.8+.05*Math.sin(t*5+n),(e.x*o+e.z*a)*r),Ye.setFromUnitVectors(Ze,Xe.set(-(e.x*o+e.z*a),0,e.x*a-e.z*o).normalize()),Je.compose($,Ye,Xe.set(1,1,1)),this.fish.setMatrixAt(n,Je)}),this.fish.instanceMatrix.needsUpdate=!0}}};export{z as A,ye as C,Le as D,we as E,oe as F,he as M,B as N,je as O,F as P,be as S,V as T,Ne as _,qe as a,K as b,Ie as c,_e as d,Ce as f,Ae as g,Fe as h,Ge as i,le as j,fe as k,ve as l,Se as m,We as n,X as o,ge as p,Qe as r,Ve as s,Ke as t,H as u,Ee as v,Me as w,xe as x,De as y};
//# chunkId=ce109084-e5c6-55e6-a976-7ceb30cdf44a
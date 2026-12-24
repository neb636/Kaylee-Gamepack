import{B as e,Bt as t,Cr as n,Et as r,Gt as i,J as a,Kt as o,Sr as s,Tt as c,Ut as l,X as u,Xn as d,Yn as f,Zn as p,d as m,f as h,jt as g,y as _}from"./tune-B9OprA7p.js";import{r as v}from"./inkLids-DPA4SNQR.js";import{Cf as y,Gd as b,wf as x}from"./index-BBX2oCHE.js";import{Ht as S,bt as C,ct as w,et as T,gt as E,it as D,st as O,tt as k,yt as ee}from"./animal-CW3xpFcz.js";var A={uTime:{value:0},uShade:{value:1},uGlint:{value:1}},j=`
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
`,M=j,N=null;function P(){if(N)return N;let e=new g({color:`#ffffff`,vertexColors:!0,gradientMap:C()});return e.onBeforeCompile=e=>{Object.assign(e.uniforms,A),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\n${j}`).replace(`#include <defaultnormal_vertex>`,`#include <defaultnormal_vertex>
#ifdef USE_INSTANCING
  vPolarN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);
#else
  vPolarN = normalize(mat3(modelMatrix) * objectNormal);
#endif`).replace(`#include <project_vertex>`,`#include <project_vertex>
#ifdef USE_INSTANCING
  vPolarW = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
#else
  vPolarW = (modelMatrix * vec4(transformed, 1.0)).xyz;
#endif`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${j}`).replace(`#include <opaque_fragment>`,`{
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
    #include <opaque_fragment>`)},e.customProgramCacheKey=()=>`polar-look`,N=e,e}function te(e){let t=ee(`#ffffff`,!0),n=P();e.traverse(e=>{e instanceof c&&e.material===t&&(e.material=n)})}var F=`
  float swellAt(vec2 p, float t) {
    return 0.05 * sin(p.x * 0.21 + t * 1.3) + 0.04 * sin(p.y * 0.17 - t * 1.1) + 0.02 * sin((p.x - p.y) * 0.5 + t * 2.1);
  }
  vec2 swellSlope(vec2 p, float t) {
    float c3 = 0.01 * cos((p.x - p.y) * 0.5 + t * 2.1);
    return vec2(0.0105 * cos(p.x * 0.21 + t * 1.3) + c3, 0.0068 * cos(p.y * 0.17 - t * 1.1) - c3);
  }
`,ne=`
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
`,re=`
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
  ${M}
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
`,I={day:{deep:`#1B67B6`,mid:`#2A86D2`,sheen:`#9BE3F7`,sky:`#D6ECFB`,haze:`#DCEEFB`,glow:`#FFF6DA`,ice:`#6FE0EE`,under:`#BDF0FF`},south:{deep:`#1C5FAE`,mid:`#2C7FCB`,sheen:`#9ADDF5`,sky:`#DCE8FA`,haze:`#E2ECFA`,glow:`#FFF6E2`,ice:`#6FDCEC`,under:`#BDF0FF`},dusk:{deep:`#2B4C9C`,mid:`#4D6DBA`,sheen:`#F0C2DC`,sky:`#E6B9CF`,haze:`#D9C3DE`,glow:`#FFD7B0`,ice:`#86D6EC`,under:`#B9D8FF`},night:{deep:`#1A2462`,mid:`#283A84`,sheen:`#7F8FE0`,sky:`#4A4590`,haze:`#3E3C7E`,glow:`#CFD6FF`,ice:`#5AA6D8`,under:`#6A88D8`}};function ie(e,t,n){let r={};for(let i of Object.keys(e))r[i]=`#`+L.set(e[i]).lerp(R.set(t[i]),n).getHexString();return r}var L=new _,R=new _,ae=class{near;far;mat;cell;skirtMats=[];constructor(e,r){let i=e.grid??160,a=this.cell=e.cell??2,o=e.colors??I.day,u=e=>({value:new _(e)});this.mat=r.add(new f({uniforms:{...S.fog,...A,uLevel:{value:e.level??0},uCenter:{value:new s},uFade:{value:new s(i*.5-24,i*.5-6)},uDeep:u(o.deep),uMid:u(o.mid),uSheen:u(o.sheen),uSky:u(o.sky),uHaze:u(o.haze),uGlow:u(o.glow),uUnder:u(o.under),uSunDir:{value:new n(-.4,.2,-.9).normalize()},uHazeNear:{value:e.hazeNear??60},uHazeFar:{value:e.hazeFar??220}},vertexShader:ne,fragmentShader:re,side:2,fog:!0})),this.ice.set(o.ice);let m=Math.round(i/a);this.near=new c(r.add(new l(i,i,m,m).rotateX(-Math.PI/2)),this.mat);let h=4e3,g=new d([new s(-4e3,-4e3),new s(h,-4e3),new s(h,h),new s(-4e3,h)]),v=i/2;g.holes.push(new t([new s(-v,-v),new s(-v,v),new s(v,v),new s(v,-v)])),this.far=new c(r.add(new p(g).rotateX(-Math.PI/2)),this.mat),this.near.frustumCulled=this.far.frustumCulled=!1}ice=new _;get meshes(){return[this.near,this.far]}set visible(e){this.near.visible=this.far.visible=e}get level(){return this.mat.uniforms.uLevel.value}set level(e){this.mat.uniforms.uLevel.value=e;for(let t of this.skirtMats)t.uniforms.uLevel.value=e}update(e,t,n){let r=Math.round(e/this.cell)*this.cell,i=Math.round(t/this.cell)*this.cell;this.near.position.set(r,0,i),this.far.position.set(r,0,i),this.mat.uniforms.uCenter.value.set(r,i),n&&this.mat.uniforms.uSunDir.value.copy(n)}setColors(e){let t=this.mat.uniforms;t.uDeep.value.set(e.deep),t.uMid.value.set(e.mid),t.uSheen.value.set(e.sheen),t.uSky.value.set(e.sky),t.uHaze.value.set(e.haze),t.uGlow.value.set(e.glow),t.uUnder.value.set(e.under),this.ice.set(e.ice);for(let e of this.skirtMats)e.uniforms.uIce.value.copy(this.ice)}setHaze(e){this.mat.uniforms.uHaze.value.copy(e)}setHazeRange(e,t){this.mat.uniforms.uHazeNear.value=e,this.mat.uniforms.uHazeFar.value=t}skirtMaterial(e){if(this.skirtMats.length)return this.skirtMats[0];let t=e.add(new f({uniforms:{...A,uLevel:{value:this.level},uIce:{value:this.ice.clone()}},vertexShader:oe,fragmentShader:se,transparent:!0,depthWrite:!1,side:0}));return this.skirtMats.push(t),t}skirt(e,t){let n=new c(t.add(e),this.skirtMaterial(t));return n.renderOrder=2,n.frustumCulled=!1,n}},oe=`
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
`,se=`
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
`;function z(e,t){let n=e.length,r=0,i=0;for(let[t,a]of e)r+=t/n,i+=a/n;let a=[],o=[],s=[],c=0;for(let l=0;l<=n;l++){let[u,d]=e[l%n],[f,p]=e[(l-1+n)%n],[m,h]=e[(l+1)%n],g=u-r,_=d-i,v=Math.hypot(g,_)||1,y=h-p,b=-(m-f),x=Math.hypot(y,b)||1,S=y/x*(g/v)+b/x*(_/v)<0?-1:1;g=g/v*.4+S*y/x*.6,_=_/v*.4+S*b/x*.6;let C=Math.hypot(g,_)||1;g/=C,_/=C,l>0&&(c+=Math.hypot(u-f,d-p)),a.push(u-g*.06,0,d-_*.06,u+g*t,0,d+_*t),o.push(0,1),s.push(c,c)}let l=[];for(let e=0;e<n;e++){let t=e*2;l.push(t,t+2,t+1,t+1,t+2,t+3)}let u=new h;u.setAttribute(`position`,new m(new Float32Array(a),3)),u.setAttribute(`edge`,new m(new Float32Array(o),1)),u.setAttribute(`along`,new m(new Float32Array(s),1)),u.setIndex(l);let d=u.attributes.position,f=d.getX(2)-d.getX(0),p=d.getZ(2)-d.getZ(0),g=d.getX(1)-d.getX(0),_=d.getZ(1)-d.getZ(0);if(p*g-f*_<0){for(let e=0;e<l.length;e+=3)[l[e+1],l[e+2]]=[l[e+2],l[e+1]];u.setIndex(l)}return u}function B(e,t,n=28,r=1){let i=[];for(let t=0;t<n;t++){let a=t/n*Math.PI*2;i.push([Math.cos(a)*e,Math.sin(a)*e*r])}return z(i,t)}function V(e){let t=e>>>0;return()=>(t=t*1664525+0x3c6ef35f>>>0)/4294967296}var H=`#F4F8FF`,U=`#CFE3F7`,W=`#A9D4F5`,G=`#FFFFFF`,K=class{root=new a;sway=new a;basketR=.62;phase=Math.random()*6;constructor(e){let t=[],n=1.75;for(let e=0;e<8;e++){let r=e%2?E.lavender:E.pink,i=e/8*Math.PI*2;t.push(T.sphere(n*.62,r,{at:[Math.sin(i)*n*.42,3.55,Math.cos(i)*n*.42],scale:[.9,1.5,.9]},14))}t.push(T.sphere(n*.78,E.pink,{at:[0,3.6999999999999997,0],scale:[1,1.32,1]},16)),t.push(T.cyl(.62,.42,.7,E.lavenderDark,{at:[0,1.5,0]},14)),t.push(T.torus(.5,.07,E.gold,{at:[0,1.15,0],rot:[Math.PI/2,0,0]})),t.push(T.sphere(.16,E.gold,{at:[0,5.8,0]},10));let r=this.basketR;t.push(T.cyl(r,r*.86,.62,`#E0A868`,{at:[0,.31,0]},14)),t.push(T.torus(r,.07,`#C98B4B`,{at:[0,.62,0],rot:[Math.PI/2,0,0]})),t.push(T.torus(r*.95,.05,`#C98B4B`,{at:[0,.3,0],rot:[Math.PI/2,0,0]}));let i=[];for(let e=0;e<4;e++){let t=e/4*Math.PI*2+Math.PI/4;i.push(T.cyl(.02,.02,.62,`#8A6A4A`,{at:[Math.sin(t)*.5,.92,Math.cos(t)*.5],rot:[Math.cos(t)*.12,0,-Math.sin(t)*.12]},5))}this.sway.add(w(t,i,e)),this.root.add(this.sway)}seat(e){return[(e===0?-1:1)*.24,.32,.12]}get basket(){return this.sway}update(e,t){this.sway.position.y=Math.sin(t*1.1+this.phase)*.12,this.sway.rotation.z=Math.sin(t*.7+this.phase)*.035,this.sway.rotation.x=Math.sin(t*.9+this.phase*2)*.025}};function ce(e){let t=`#F0564E`,n=[T.rbox(7.2,1.5,2.3,.4,t,{at:[0,.55,0]}),T.prism([[0,-.75],[1.7,.75],[0,.75]],2.2,t,{at:[3.6,.55,0]}),T.rbox(7.25,.22,2.36,.1,`#FFFFFF`,{at:[0,1.2,0]}),T.rbox(2.6,1.3,1.7,.22,`#FFFDF7`,{at:[-1.5,1.95,0]}),T.rbox(2.9,.18,1.95,.08,t,{at:[-1.5,2.66,0]}),T.cyl(.3,.34,.9,`#FFC83D`,{at:[-2.2,3.15,0]},12),T.cyl(.32,.32,.16,E.ink,{at:[-2.2,3.62,0]},12),T.cyl(.05,.05,1.7,`#8A8FA6`,{at:[.4,2.15,0]},6),T.box(.5,.3,.03,E.mint,{at:[.67,2.85,0]})],r=[-2.3,-1.5,-.7].map(e=>T.sphere(.2,`#8FD0F5`,{at:[e,2.05,.86],scale:[1,1,.2]},10)),i=new a;return i.add(w(n,r,e)),i}function le(e){return O(D([T.rbox(.9,.08,3,.03,`#E0A868`),...[-1,-.3,.4,1.1].map(e=>T.box(.9,.05,.08,`#C98B4B`,{at:[0,.06,e]}))]),e)}function ue(e){let t=`#E3B878`,n=`#C98B4B`,r=.9,i=[T.box(r,.06,r,n,{at:[0,.03,0]}),T.box(r,r*.8,.06,t,{at:[0,r*.4,r/2]}),T.box(r,r*.8,.06,t,{at:[0,r*.4,-.45]}),T.box(.06,r*.8,r,t,{at:[r/2,r*.4,0]}),T.box(.06,r*.8,r,t,{at:[-.45,r*.4,0]}),T.box(.96,.08,.1,n,{at:[0,r*.8,r/2]}),T.box(.96,.08,.1,n,{at:[0,r*.8,-.45]})],o=[T.sphere(.2,`#7CC4F2`,{at:[-.04,r*.42,.485],scale:[1.25,.7,.08]},10),T.cone(.13,.2,`#7CC4F2`,{at:[.26,r*.42,.485],rot:[0,0,Math.PI/2],scale:[1,1,.1]},3)],s=new a;return s.add(w(i,o,e)),s}var de=class{root=new a;body=new a;tail;flips=[];phase=Math.random()*6;eyes;smile;talk=new a;level=0;length;speed=0;dive=0;constructor(e,t=1,n=1){let r=t;this.length=3.4*r;let i=`#AFC3DE`,o=[T.sphere(.8*r,i,{scale:[.92,.86,1.75]},20*n),T.sphere(.74*r,`#F4F8FF`,{at:[0,-.16*r,.1*r],scale:[.9,.78,1.7]},18*n)],s=[],c=V(5);for(let e=0;e<12;e++){let e=(c()-.5)*1.5,t=(c()-.6)*1.9*r,n=.8*r*Math.sqrt(Math.max(.05,1-(t/(1.4*r))**2));s.push(T.sphere((.05+c()*.05)*r,`#8CA3C4`,{at:[Math.sin(e)*n*.92,Math.cos(e)*n*.86+.01,t],scale:[1,.3,1]},8))}this.eyes=v(this.body,e,.36*r,.14*r,1.159*r,.085*r);for(let e of[-1,1])s.push(T.sphere(.11*r,`#FFB3CF`,{at:[e*.46*r,-.04*r,1.068*r],scale:[1,.6,.5]},10));this.smile=O(D(Array.from({length:17},(e,t)=>{let n=(t-8)*.018,i=3.7*n*n-.12,a=1.4*Math.sqrt(1-(n/.736)**2-(i/.688)**2);return T.sphere(.022*r,E.ink,{at:[n*r,i*r,(a-.012)*r]},8)})),e,!1),this.talk.position.set(0,-.093*r,1.376*r),this.talk.add(O(D([T.sphere(.13*r,`#581D37`,{scale:[1,.83,.34]},14),T.sphere(.077*r,`#FF8CA7`,{at:[0,-.044*r,.031*r],scale:[1,.5,.18]},12)]),e,!1)),this.talk.visible=!1,this.body.add(this.smile,this.talk),o.push(T.cone(.075*r,1.5*r,`#FFF7E0`,{at:[0,.3*r,2.02*r],rot:[Math.PI/2-.16,0,0]},10*n));for(let e=0;e<9;e++){let t=e/9,n=t*Math.PI*5,i=.07*r*(1-t);s.push(T.sphere(.022*r,E.gold,{at:[Math.sin(n)*i,.19*r+t*1.42*r*.16+Math.cos(n)*i,1.32*r+t*1.4*r]},6))}this.body.add(w(o,s,e));for(let t of[-1,1]){let n=new a;n.add(O(T.sphere(.3*r,i,{at:[t*.22*r,0,0],scale:[1,.16,.6]},12),e)),n.position.set(t*.62*r,-.3*r,.35*r),this.body.add(n),this.flips.push(n)}this.tail=new a,this.tail.add(O(D([T.sphere(.3*r,i,{at:[0,0,-.3*r],scale:[.7,.6,1.5]},12),...[-1,1].map(e=>T.sphere(.34*r,i,{at:[e*.3*r,0,-.78*r],scale:[1,.16,.62],rot:[0,e*.5,0]},12))]),e)),this.tail.position.set(0,.02*r,-1.2*r),this.body.add(this.tail),this.root.add(this.body),this.saddle=new a,this.saddle.position.set(0,.66*r,-.1*r),this.body.add(this.saddle)}saddle;tip(e=new n){return this.body.localToWorld(e.set(0,.52*(this.length/3.4),2.7*(this.length/3.4)))}update(e,t){this.eyes.update(e);let n=y(`nari`);this.level+=(n-this.level)*(1-Math.exp(-e*18));let r=2.4+this.speed*6;if(this.body.position.y=.2+Math.sin(t*1.5+this.phase)*.07-this.dive,this.body.rotation.x=Math.sin(t*1.5+this.phase+1)*.05-this.level*.12,this.body.rotation.z=Math.sin(t*1.1+this.phase)*.04,this.tail.rotation.x=Math.sin(t*r+this.phase)*(.22+this.speed*.3),this.flips.forEach((e,n)=>e.rotation.z=(n?1:-1)*(.25+.2*Math.sin(t*2.2+n))),this.smile.visible=this.level<.075,this.talk.visible=!this.smile.visible,this.talk.visible){let e=x(`nari`);this.talk.scale.set(.66+.45*e,.27+this.level*(1-.25*e),1)}}},q={snow:`#FFFFFF`,rim:`#EAF5FF`,side:`#CBEBFA`,water:`#7FD6EE`,under:`#3FA9D8`};function J(e,t){let n=V(t),r=7+Math.floor(n()*3),i=[];for(let t=0;t<r;t++)i.push(e*(.78+n()*.34));let a=Math.max(12,Math.min(30,Math.round(e*4))),o=n()*6,s=[];for(let e=0;e<a;e++){let t=e/a*Math.PI*2,n=e/a*r,c=Math.floor(n),l=n-c,u=l*l*(3-2*l),d=(i[c%r]*(1-u)+i[(c+1)%r]*u)*(1+.035*Math.sin(t*5+o)+.02*Math.sin(t*11+o*2));s.push([Math.cos(t)*d,-Math.sin(t)*d])}return s}function fe(e,t=2){let n=e;for(let e=0;e<t;e++){let e=[];for(let t=0;t<n.length;t++){let[r,i]=n[t],[a,o]=n[(t+1)%n.length];e.push([r*.75+a*.25,i*.75+o*.25],[r*.25+a*.75,i*.25+o*.75])}n=e}return n}function pe(e,t,n){let r=e.attributes.position,i=e.attributes.color,a=new _,o=new _(q.side),s=new _(q.water),c=new _(q.under);for(let e=0;e<r.count;e++){let l=r.getY(e);n!==null&&l>t-.01?a.set(q.snow):l>t-.025?a.set(q.rim):l>.02?a.copy(o).lerp(s,b(t-.05,.02,l)):a.copy(s).lerp(c,b(.02,-.25,l)),i.setXYZ(e,a.r,a.g,a.b)}}function Y(t,n=.18,r=.5,i=!0){let a=i===!1?0:typeof i==`number`?i:Math.min(.1,r*.22),o=n-a,c=Math.min(.08,r*.18),l=Math.max(.02,r-a-c*2),u=new d(t.map(([e,t])=>new s(e,-t))),f=k(new e(u,{depth:l,bevelEnabled:!0,bevelThickness:c,bevelSize:c,bevelSegments:2,curveSegments:1}).rotateX(-Math.PI/2),H);if(f.translate(0,o-l-c,0),pe(f,o,null),!i)return f;let p=0,m=0;for(let[e,n]of t)p+=e/t.length,m+=n/t.length;let h=t.reduce((e,[t,n])=>e+Math.hypot(t-p,n-m),0)/t.length,g=Math.min(.32,.1+h*.03),_=new d(t.map(([e,t])=>{let n=e-p,r=t-m,i=Math.hypot(n,r)||1,a=Math.max(.3,(i-g-.12)/i);return new s(p+n*a,-(m+r*a))})),v=a+.04,y=v*.4,b=k(new e(_,{depth:v-y*2,bevelEnabled:!0,bevelThickness:y,bevelSize:y+.05,bevelSegments:2,curveSegments:1}).rotateX(-Math.PI/2),G);return b.translate(0,o-.04+y,0),D([f,b])}function me(e,t,n=.18,r=.5,i=!0){return Y(J(e,t),n,r,i)}function he(e,t){return z(J(e,t),Math.max(.55,Math.min(2.2,e*.32)))}function ge(e,t,n){let r=Math.sin(e*127.1+t*311.7+n*74.7)*43758.5453;return r-Math.floor(r)}function X(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=Math.floor(n),o=e-r,s=t-i,c=n-a,l=e=>e*e*(3-2*e),u=l(o),d=l(s),f=l(c),p=(e,t,n)=>e+(t-e)*n,m=(e,t,n)=>ge(r+e,i+t,a+n);return p(p(p(m(0,0,0),m(1,0,0),u),p(m(0,1,0),m(1,1,0),u),d),p(p(m(0,0,1),m(1,0,1),u),p(m(0,1,1),m(1,1,1),u),d),f)}var Z=(e,t,n)=>X(e,t,n)*.6+X(e*2.1+5,t*2.1,n*2.1)*.3+X(e*4.3,t*4.3+9,n*4.3)*.1;function Q(e){let t=new u(1,e.detail??3),r=t.index?t.toNonIndexed():t,i=r.attributes.position,a=e.rough??.55,o=e.seed*1.37,s=(e.peaks??[]).map(([e,t,n])=>({x:Math.cos(e)*t,z:Math.sin(e)*t,k:n})),c=new n;for(let t=0;t<i.count;t++){c.fromBufferAttribute(i,t);let n=Z(c.x*1.7+o,c.y*1.7,c.z*1.7-o),r=c.x,l=c.z,u;if(c.y<0)u=c.y*(e.under??e.h*.15),r*=1.04,l*=1.04;else if(e.flat){let t=.42;u=c.y<t?c.y/t*.92:.92+(1-Math.cos((c.y-t)/.5800000000000001*Math.PI*.5))*.08;let n=c.y<t?1:Math.cos((c.y-t)/.5800000000000001*Math.PI*.5)*.25+.75;r=c.x/Math.max(1e-4,Math.hypot(c.x,c.z))*Math.sqrt(1-Math.min(c.y,t)**2)*n,l=c.z/Math.max(1e-4,Math.hypot(c.x,c.z))*Math.sqrt(1-Math.min(c.y,t)**2)*n,u*=e.h}else{let t=.35;for(let e of s){let n=Math.hypot(c.x-e.x,c.z-e.z);t=Math.max(t,e.k*Math.exp(-(n*n)/.18))}u=c.y**.85*t*e.h;let n=1-.45*c.y**1.5;r*=n,l*=n}let d=1+(n-.5)*a*.5;i.setXYZ(t,r*e.rx*d,u*(c.y>0?1+(n-.5)*a*.25:1),l*e.rz*d)}r.computeVertexNormals();let l=r.attributes.normal,d=new Float32Array(i.count*3),f=V(e.seed+3),p=new _,h=1e-4;for(let e=0;e<i.count;e++)h=Math.max(h,i.getY(e));for(let t=0;t<i.count;t+=3){let n=(i.getY(t)+i.getY(t+1)+i.getY(t+2))/3,r=(l.getY(t)+l.getY(t+1)+l.getY(t+2))/3;p.set(e.paint(n,r,n/h,f));for(let e=0;e<3;e++)d.set([p.r,p.g,p.b],(t+e)*3)}r.setAttribute(`color`,new m(d,3));for(let e of Object.keys(r.attributes))[`position`,`normal`,`color`].includes(e)||r.deleteAttribute(e);return r}function $(e,t,n,r){if(e<0)return q.under;if(t>.62)return r()<.25?`#F4FAFF`:G;if(e<.25||n<.08)return q.water;let i=r();return n<.35?i<.3?`#A6E2F4`:i<.75?`#BCE8F7`:`#D3F0FB`:i<.25?`#C4E9F8`:i<.7?`#DDF2FC`:`#EEF8FF`}function _e(e,t,n=e<1.6?2:3){let r=V(t),i=2+Math.floor(r()*3),a=[];for(let e=0;e<i;e++)a.push([r()*Math.PI*2,r()*.55,.6+r()*.55]);return a[0][2]=1,Q({rx:e*.95,rz:e*(.8+r()*.25),h:e*(1.7+r()*.9),seed:t,peaks:a,under:e*.3,detail:n,rough:.6,paint:$})}function ve(e,t,n){return Q({rx:e/2,rz:t/2,h:n,seed:Math.round(e*7+t*3),flat:!0,under:n*.25,detail:3,rough:.35,paint:$})}function ye(e,t,n){let r=V(n),i=[[r()*6,r()*.15,1],[r()*6,.45+r()*.2,.55+r()*.2],[r()*6,.5+r()*.2,.45+r()*.2]];return Q({rx:e,rz:e*(.7+r()*.25),h:t,seed:n+40,peaks:i,under:1,detail:3,rough:.75,paint:(e,t,n,r)=>{if(n>.62-t*.25||t>.78)return r()<.2?`#EEF3FF`:G;let i=r();return n>.35?i<.5?`#B4C0E0`:`#A5B2D8`:i<.5?`#C3CBE8`:`#B3BEE2`}})}function be(e,t){let n=T.sphere(e,G,{scale:[1,t/e,.7]},14),r=n.attributes.position,i=n.attributes.color,a=new _;for(let e=0;e<r.count;e++)a.set(G).lerp(xe.set(`#DCE6FA`),b(t*.5,-t*.2,r.getY(e))),i.setXYZ(e,a.r,a.g,a.b);return n}var xe=new _,Se=class{points;mat;constructor(e,t=220,n=180){let r=V(21),a=new Float32Array(t*3);for(let e=0;e<t;e++){let t=r()*Math.PI*2,i=.08+r()*.9,o=Math.sqrt(1-i*i);a.set([Math.cos(t)*o*n,i*n,Math.sin(t)*o*n],e*3)}let s=e.add(new h);s.setAttribute(`position`,new m(a,3)),this.mat=e.add(new o({color:`#FFFFFF`,size:2.4,sizeAttenuation:!1,transparent:!0,opacity:0,fog:!1,depthWrite:!1})),this.points=new i(s,this.mat),this.points.frustumCulled=!1}set opacity(e){this.mat.opacity=e,this.points.visible=e>.01}update(e){this.mat.size=2.4+.5*Math.sin(e*2.2)}},Ce=class{root=new a;mat;flareT=0;amount=0;constructor(e,t=`#8FE3C8`,n=`#FF8FB8`){this.mat=e.add(new f({uniforms:{uTime:{value:0},uAmount:{value:0},uLow:{value:new _(t)},uHigh:{value:new _(n)}},vertexShader:`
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
          }`,transparent:!0,blending:2,depthWrite:!1,side:2,fog:!1}));for(let[t,n,r,i,a,o]of[[-30,62,-150,240,70,.1],[50,78,-165,200,60,-.2],[-80,70,-120,160,55,.5]]){let s=new c(e.add(new l(i,a,64,1)),this.mat);s.position.set(t,n,r),s.rotation.y=o,s.frustumCulled=!1,s.renderOrder=-1,this.root.add(s)}}flare(){this.flareT=1}update(e,t){this.flareT=Math.max(0,this.flareT-e*.7),this.mat.uniforms.uTime.value=t*(1+this.flareT*2),this.mat.uniforms.uAmount.value=this.amount*(1+this.flareT*.8),this.root.visible=this.amount>.01}};function we(e,t,n,i){let o=new a,s=new c(e.add(T.cyl(t,t,.01,n,{rot:[Math.PI/2,0,0]},28)),e.add(new r({color:n,fog:!1,depthWrite:!1}))),l=new c(e.add(T.cyl(t*1.7,t*1.7,.01,i,{at:[0,0,-.5],rot:[Math.PI/2,0,0]},28)),e.add(new r({color:i,transparent:!0,opacity:.28,fog:!1,depthWrite:!1})));return l.renderOrder=-3,s.renderOrder=-2,o.add(l,s),o}export{ie as C,te as D,A as E,I as S,z as T,V as _,U as a,ve as b,_e as c,he as d,Y as f,ye as g,ce as h,W as i,be as l,le as m,K as n,de as o,ue as p,H as r,Se as s,Ce as t,me as u,fe as v,B as w,ae as x,we as y};
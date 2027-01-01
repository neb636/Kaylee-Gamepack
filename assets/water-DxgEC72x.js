!function(){try{var e="undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof globalThis?globalThis:"undefined"!=typeof self?self:{};e._posthogReleaseId=e._posthogReleaseId||"01a2d359-bae3-0000-1556-412f3e68b357";var n=(new e.Error).stack;n&&(e._posthogChunkIds=e._posthogChunkIds||{},e._posthogChunkIds[n]="7ff6adb2-903d-516f-8223-5ba5a5fd4c8e")}catch(e){}}();
import{A as e,Bn as t,J as n,Mt as r,Tt as i,Wt as a,Xn as o,Yt as s,d as c,et as l,f as u,hr as d,ht as f,mt as p,nn as m,wr as h,wt as g,y as _}from"./tune-8wOwpoZ_.js";import{$ as v,At as y,J as b,Nt as x,Pt as S,Q as C,U as w,Y as T,mt as E,tt as D,ut as O}from"./gait-BrOJTrRs.js";import{o as k,s as A,t as j}from"./plants-DXipZgOl.js";var M=`
  float shut = clamp((1. - uAperture) / .9, 0., 1.);
  if (shut > .001) {
    float x = abs(vDot.x) - uDot.x;
    float y = vDot.y - uDot.y;
    float seam = .38 * x*x - .24;
    float upper = mix(1.32 - .28*x*x, seam, shut);
    float lower = mix(-1.25 + .22*x*x, seam, shut);
    float width = .115 * shut;
    if (y > upper + width || y < lower - width) discard;
    if (y > upper - width) diffuseColor.rgb = vec3(.025, .015, .03);
  }
`,N=class{radius;halfSpan;height;blink=new w;aperture={value:1};constructor(e,t=0,n=0){this.radius=e,this.halfSpan=t,this.height=n}cover(e,t,n=new h){let r=new h(this.halfSpan,this.height,1).divideScalar(this.radius);e.traverse(e=>{if(!(e instanceof i))return;let a=t.add(e.material.clone());a.onBeforeCompile=e=>{e.uniforms.uAperture=this.aperture,e.uniforms.uDot={value:r},e.uniforms.uOffset={value:n};let t=`varying vec2 vDot; uniform vec3 uDot;
`;e.vertexShader=t+`uniform vec3 uOffset;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vDot = (position.xy + uOffset.xy) * uDot.z;`),e.fragmentShader=t+`uniform float uAperture;
`+e.fragmentShader.replace(`#include <color_fragment>`,`#include <color_fragment>
`+M)},e.material=a})}get open(){return this.aperture.value}pose(e){this.aperture.value=e}update(e,t=!1){this.pose(t?.1:this.blink.update(e))}},P=(e,t,n,r=.03)=>[b.sphere(r,O.ink,{at:[e,t,n]}),b.sphere(r,O.ink,{at:[-e,t,n]}),b.sphere(r*.35,`#FFFFFF`,{at:[e+r*.3,t+r*.4,n+r*.7]}),b.sphere(r*.35,`#FFFFFF`,{at:[-e+r*.3,t+r*.4,n+r*.7]})];function ee(e,t,n,r,i,a,o=!1){let s=o?[...[-1,1].map(e=>b.sphere(a,`#FFF8F4`,{at:[e*n,r,i]},12)),...P(n+a*.14,r,i+a*.36,a*.8)]:P(n,r,i,a),c=D(C(s),t,!1);e.add(c);let l=new N(a,n,r);return l.cover(c,t),l}var F=`
  uniform sampler2D tBreeze;
  vec3 seaLight(vec3 water, vec3 world, vec3 sky, float light, float t) {
    vec2 q = world.xz * vec2(0.084, 0.105);
    vec4 a = texture2D(tBreeze, q + vec2(t * 0.018, t * 0.027));
    vec4 b = texture2D(tBreeze, q.yx * vec2(1.69, 1.13) - vec2(t * 0.035, t * 0.014));
    vec3 view = normalize(cameraPosition - world);
    float distanceFade = 1.0 - smoothstep(30.0, 115.0, distance(cameraPosition, world));
    float bend = a.r * 0.52 + b.r * 0.30 + (a.g + b.g) * 0.09;
    float skyward = clamp(1.0 - abs(view.y) + (bend - 0.52) * 0.72, 0.0, 1.0);
    float reflection = skyward * skyward * skyward;
    vec3 color = mix(water * (0.77 + bend * 0.42), sky, 0.26 * reflection);
    float fleck = smoothstep(0.70, 0.87, a.g * 0.34 + b.g * 0.25 + bend * 0.41);
    float shine = smoothstep(0.64, 0.82, bend) * (0.12 + 0.38 * reflection);
    return mix(color, vec3(1.0, 0.99, 0.91), min(1.0, shine + fleck) * distanceFade * light);
  }
`,I={value:0},L=null;function R(){if(L)return L;let e=new r({vertexColors:!0,gradientMap:E(),side:2});return e.onBeforeCompile=e=>{e.uniforms.uWind=I,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float tint;
attribute float sway;
uniform float uWind;`).replace(`#include <color_vertex>`,`vColor = vec4( 1.0 );
        #if defined( USE_COLOR_ALPHA )
          vColor *= color;
        #elif defined( USE_COLOR )
          vColor.rgb *= color;
        #endif
        #ifdef USE_INSTANCING_COLOR
          vColor.rgb *= mix( vec3( 1.0 ), instanceColor.rgb, tint );
        #endif`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
        {
          #ifdef USE_INSTANCING
            vec3 root = instanceMatrix[ 3 ].xyz;
          #else
            vec3 root = modelMatrix[ 3 ].xyz;
          #endif
          // A slow lean that travels over the land, and each leaf's own small flutter.
          float lean = sin( uWind * 1.1 + root.x * 0.5 + root.z * 0.35 ) * 0.7 + 0.3 * sin( uWind * 2.3 + root.x );
          float flutter = sin( uWind * 3.1 + dot( position, vec3( 9.0, 7.0, 8.0 ) ) ) * 0.35;
          transformed.x += sway * ( lean + flutter );
          transformed.z += sway * 0.5 * ( lean * 0.6 - flutter );
        }`),e.fragmentShader=e.fragmentShader.replace(`#include <normal_fragment_begin>`,`vec3 normal = normalize( vNormal );
vec3 nonPerturbedNormal = normal;`)},e.customProgramCacheKey=()=>`leaf-toon`,L=e}var z=class{pos=[];nrm=[];col=[];tint=[];swy=[];idx=[];corner(e,t,n,r,i=1){return this.pos.push(e.x,e.y,e.z),this.nrm.push(t.x,t.y,t.z),this.col.push(n.r,n.g,n.b),this.tint.push(i),this.swy.push(r),this.pos.length/3-1}tri(e,t,n){this.idx.push(e,t,n)}get indexCount(){return this.idx.length}backFaces(e){for(let t=this.idx.length-1;t>=e;--t)this.idx.push(this.idx[t])}done(){let e=new u,t=(t,n,r)=>e.setAttribute(t,new c(new Float32Array(n),r));return t(`position`,this.pos,3),t(`normal`,this.nrm,3),t(`color`,this.col,3),t(`tint`,this.tint,1),t(`sway`,this.swy,1),e.setIndex(this.idx),e}};function te(e,t,n={}){for(let t of Object.keys(e.attributes))t!==`position`&&t!==`normal`&&e.deleteAttribute(t);e.applyMatrix4(new g().compose(new h(...n.at??[0,0,0]),n.q??new s,new h(...n.scale??[1,1,1])));let r=new _(t),i=e.attributes.position.count;return e.setAttribute(`color`,new c(new Float32Array(Array.from({length:i},()=>[r.r,r.g,r.b]).flat()),3)),e.setAttribute(`tint`,new c(new Float32Array(i).fill(n.tint??0),1)),e.setAttribute(`sway`,new c(new Float32Array(i).fill(n.sway??0),1)),e}var B=new h(0,1,0);function V(e,t,n,r,i,a=7){let o=new h(...e),c=new h(...t).sub(o),l=new z,u=new s().setFromUnitVectors(B,c.clone().normalize()),d=new _(i).multiplyScalar(.78),f=new _(i);for(let e=0;e<=a;e++){let t=e/a*Math.PI*2,i=new h(Math.cos(t),0,Math.sin(t)).applyQuaternion(u);l.corner(o.clone().addScaledVector(i,n),i,d,0,0),l.corner(o.clone().add(c).addScaledVector(i,r),i,f,0,0),e<a&&(l.tri(e*2,e*2+1,e*2+2),l.tri(e*2+1,e*2+3,e*2+2))}return l.done()}var ne=new _(.42,.56,.5),H=new _(.86,.94,.84),re=new _(1.16,1.16,1.06),U={tree:{size:.4046,cover:.83,core:[5,7],fine:!1},bush:{size:.702,cover:.97,core:[4,6],fine:!1},closeBush:{size:.56,cover:1.15,core:[5,7],fine:!0},far:{size:.6265,cover:.54,core:[4,5],fine:!1},flower:{size:2,cover:1.09,core:[2,3],fine:!1}};function ie(e,t,n){let{size:r,cover:i,core:a,fine:o}=typeof t==`string`?U[t]:t,s=r*e.reduce((e,t)=>e+t.r,0)/e.length,c=A(n.seed),l=new z,u=n.sway??.02,d=Math.min(...e.map(e=>e.at[1]-e.r*(e.s?.[1]??1))),f=Math.max(...e.map(e=>e.at[1]+e.r*(e.s?.[1]??1))),p=new _,m=(e,t,n)=>{let r=Math.min(1,Math.max(0,(e-d)/(f-d)*.65+(t*.5+.5)*.35));return r<.5?p.copy(ne).lerp(H,r*2):p.copy(H).lerp(re,r*2-1),p.multiplyScalar(n)},g=new h,v=new h,y=new h,b=new h,x=new h,S=new h,C=n.rooted?.93:.86,w=n.rooted?u*.6:u,T=e=>{let[t,n]=a,r=Math.PI*2/n,i=(Math.atan2(e.z,e.x)+Math.PI*2)%r,o=Math.hypot(e.x,e.z)*Math.cos(i-r/2),s=1;for(let n=0;n<t;n++){let[i,a]=[n,n+1].map(e=>({r:Math.sin(e/t*Math.PI)*Math.cos(r/2),y:Math.cos(e/t*Math.PI)})),c=(i.y-a.y)*o+(a.r-i.r)*e.y;c>1e-6&&(s=Math.min(s,((i.y-a.y)*i.r+(a.r-i.r)*i.y)/c))}return s};for(let t of e){let r=new h(...t.s??[1,1,1]),d=new h(...t.at),[f,p]=a,_=[];for(let e=0;e<=f;e++)for(let n=0;n<=p;n++){let i=e/f*Math.PI,a=n/p*Math.PI*2;v.set(Math.sin(i)*Math.cos(a),Math.cos(i),Math.sin(i)*Math.sin(a)),g.copy(v).multiplyScalar(t.r*C).multiply(r).add(d),_.push(l.corner(g,v,m(g.y,v.y,.7),u*.6))}for(let e=0;e<f;e++)for(let t=0;t<p;t++){let n=_[e*(p+1)+t],r=_[e*(p+1)+t+1],i=_[(e+1)*(p+1)+t],a=_[(e+1)*(p+1)+t+1];l.tri(n,r,i),l.tri(r,a,i)}let E=l.indexCount,D=Math.round(4*Math.PI*t.r*t.r/(s*s*.5)*i);for(let i=0;i<D;i++){let a=1-2*(i+.5)/D,f=i*2.3999632+c()*.5,p=Math.sqrt(1-a*a);v.set(p*Math.cos(f),a,p*Math.sin(f));let h=c();if(g.copy(v).multiplyScalar(t.r*(n.rooted?C*T(v)*(.92+h*.07):.9+h*.16-(n.inset??0))).multiply(r).add(d),e.some(e=>e!==t&&S.copy(g).sub(y.set(...e.at)).divide(x.set(...e.s??[1,1,1])).length()<e.r*.84)||v.y<-.75)continue;b.set(v.x,0,v.z).normalize().multiplyScalar(.5).addScaledVector(B,-.75+c()*.5),b.x+=(c()-.5)*1.1,b.z+=(c()-.5)*1.1,b.addScaledVector(v,-b.dot(v)).normalize(),b.addScaledVector(v,.28+c()*.4).normalize(),y.crossVectors(v,b).normalize(),x.crossVectors(b,y).normalize(),x.dot(v)<0&&x.negate();let _=s*(.75+c()*.5),E=_*.36,O=v.clone().multiplyScalar(.72).addScaledVector(x,.28).normalize(),k=.86+c()*.28,A=m(g.y,v.y,k*.8).clone(),j=m(g.y,v.y,k*1.08).clone(),M=(e,t,n)=>S.copy(g).addScaledVector(b,e*_).addScaledVector(y,t*E).addScaledVector(x,n*_);if(o){let e=l.corner(M(0,0,0),O,A,w),t=l.corner(M(.32,.92,.08),O,j,u),n=l.corner(M(.7,.8,.06),O,j,u),r=l.corner(M(1,0,-.04),O,j,u),i=l.corner(M(.7,-.8,.06),O,j,u),a=l.corner(M(.32,-.92,.08),O,j,u);l.tri(e,t,n),l.tri(e,n,r),l.tri(e,r,i),l.tri(e,i,a)}else{let e=l.corner(M(0,0,0),O,A,w),t=l.corner(M(.46,.95,.08),O,j,u),n=l.corner(M(.94,.42,0),O,j,u),r=l.corner(M(.94,-.42,0),O,j,u),i=l.corner(M(.46,-.95,.08),O,j,u);l.tri(e,t,n),l.tri(e,n,r),l.tri(e,r,i)}}n.leafBacks&&l.backFaces(E)}return l.done()}function ae(e,t=6){let n=A(e),r=new z,i=new _(.62,.76,.6),a=new _(.98,1,.9),o=new _(1.34,1.22,.9);for(let e=0;e<t;e++){let s=e/t*Math.PI*2+n()*.6,c=new h(Math.sin(s),0,Math.cos(s)),l=new h(c.z,0,-c.x),u=.62+n()*.42,d=.18+n()*.5,f=.075+n()*.04,p=c.clone().multiplyScalar(.05+n()*.16),m=B.clone().addScaledVector(c,.35).normalize(),g=p.clone().addScaledVector(c,d*.3).addScaledVector(B,u*.6),_=p.clone().addScaledVector(c,d).addScaledVector(B,u),v=r.corner(p.clone().addScaledVector(l,f),m,i,0),y=r.corner(p.clone().addScaledVector(l,-f),m,i,0),b=r.corner(g.clone().addScaledVector(l,f*.8),m,a,.05),x=r.corner(g.clone().addScaledVector(l,-f*.8),m,a,.05),S=r.corner(_,m,o,.14);r.tri(v,y,b),r.tri(y,x,b),r.tri(b,x,S)}return r.done().scale(1.16,1,1.16)}function oe(e){let t=A(e.seed),n=new z,r=e.seg??8,i=new _(e.color??`#FFFFFF`),a=new _(e.rib??e.color??`#FFFFFF`),o=new h,s=new h,c=new h,l=e.sway??.05,u=[],d=e.lift;for(let f=0;f<=r;f++){let p=f/r;s.set(0,Math.sin(d),Math.cos(d)),c.set(0,Math.cos(d),-Math.sin(d));let m=e.wide/2*Math.max(0,Math.sin(Math.PI*Math.min(1,.04+p*.96)))**.62,g=n=>{let i=e.torn&&f>1&&f<r?1-e.torn*t():1;return o.clone().add(new h(n*m*i,0,0)).addScaledVector(c,m*.32)},_=(.82+p*.3)*(e.torn&&f%2?.88:1),v=a.clone().multiplyScalar(_),y=i.clone().multiplyScalar(_),b=c.clone().add(new h(.35,0,0)).normalize(),x=c.clone().add(new h(-.35,0,0)).normalize(),S=(e,t)=>o.clone().add(new h(e*m,0,0)).addScaledVector(c,m*t),C=e.thin?[n.corner(g(-1),c,y,l*p),n.corner(g(1),c,y,l*p)]:[n.corner(g(-1),b,y,l*p),n.corner(S(-.14,.03),b,y,l*p),n.corner(S(-.06,0),c,v,l*p),n.corner(S(.06,0),c,v,l*p),n.corner(S(.14,.03),x,y,l*p),n.corner(g(1),x,y,l*p)];if(f>0)for(let e=0;e<C.length-1;e++)n.tri(u[e],C[e],u[e+1]),n.tri(u[e+1],C[e],C[e+1]);u=C,o.addScaledVector(s,e.len/r),d-=e.droop/r*(.5+p)}return n.done()}function se(e=6){let t=new z,n=new _(`#6FA746`),r=new _(1,1,1),i=new _(.9,.8,.86),a=new _(`#FFC23A`),o=new h(1,0,0),c=(e,n,r,i,a,o,s)=>{let c=[e,n,r,i].map(e=>t.corner(new h(...e),o,a,.06*e[1],s));t.tri(c[0],c[1],c[2]),t.tri(c[0],c[2],c[3])};c([-.04,0,0],[.04,0,0],[.03,.8,.02],[-.03,.8,.02],n,B,0),c([0,.15,0],[.16,.34,.08],[.34,.4,.04],[.16,.24,-.04],n,B,0),c([0,.1,0],[-.16,.3,.1],[-.36,.34,.06],[-.18,.2,-.04],n,B,0);let l=new s().setFromAxisAngle(o,.6),u=(e,t,n)=>new h(e,t,n).applyQuaternion(l).add(new h(0,.84,.03)),d=new h(0,1,0).applyQuaternion(l);for(let n=0;n<e;n++){let a=n/e*Math.PI*2,o=(e,t,n)=>u(Math.sin(a+t)*e,n,Math.cos(a+t)*e),s=2.3/e,c=[t.corner(o(.05,0,0),d,i,.05),t.corner(o(.26,s,.05),d,r,.05),t.corner(o(.4,s*.5,.04),d,r,.05),t.corner(o(.4,-s*.5,.04),d,r,.05),t.corner(o(.26,-s,.05),d,r,.05)];for(let e=1;e<4;e++)t.tri(c[0],c[e],c[e+1])}let f=t.corner(u(0,.12,0),d,a,.05,0),p=Array.from({length:7},(e,n)=>t.corner(u(Math.sin(n/7*Math.PI*2)*.12,.05,Math.cos(n/7*Math.PI*2)*.12),d,a,.05,0));return p.forEach((e,n)=>t.tri(f,e,p[(n+1)%7])),t.done()}var ce=e=>j(e);function W(e,t,r,i={}){let a=new n;if(r.add(e),!t.length)return a;if(i.tile){let n=new Map;for(let e of t){let t=`${Math.floor(e.at[0]/i.tile)},${Math.floor(e.at[2]/i.tile)}`,r=n.get(t);r?r.push(e):n.set(t,[e])}for(let t of n.values())a.add(...W(e,t,r,{...i,tile:void 0}).children);return a}let o=r.add(new l(e,R(),t.length)),c=new g,u=new s,d=new s,f=new _;return t.forEach((e,t)=>{u.setFromAxisAngle(new h(0,0,1),e.lean?.[0]??0).premultiply(d.setFromAxisAngle(new h(1,0,0),e.lean?.[1]??0)),u.multiply(d.setFromAxisAngle(B,e.turn??0)),c.compose(new h(...e.at),u,typeof e.s==`number`?new h(e.s,e.s,e.s):new h(...e.s)),o.setMatrixAt(t,c),o.setColorAt(t,f.set(e.c))}),o.computeBoundingSphere(),i.shade===!1&&(o.userData.castShadow=!1),a.add(o),a}var le=[``,`soft`,`wood`,`straw`,`earth`,`grass`,`mud`];function G(e,t,n,r){let i=e*n,a=t*n,o=Math.floor(i),s=Math.floor(a),c=i-o,l=a-s,u=c*c*(3-2*c),d=l*l*(3-2*l),f=(e,t)=>k((e+n)%n,(t+n)%n,r),p=f(o,s),m=f(o+1,s),h=f(o,s+1),g=f(o+1,s+1);return p+(m-p)*u+(h-p)*d+(p-m-h+g)*u*d}var K=(e,t)=>Math.min(1,Math.max(0,(e-.5)*t+.5)),q=null;function J(){if(q)return q;let n=new Uint8Array(262144);for(let e=0;e<256;e++)for(let t=0;t<256;t++){let r=(t+.5)/256,i=(e+.5)/256,a=(G(r,i,4,1)+G(r,i,8,2)*.5+G(r,i,16,3)*.25)/1.75,o=(G(r,i,24,4)+G(r,i,48,5)*.7+G(r,i,96,6)*.5)/2.2,s=9,c=9,l=0,u=Math.floor(r*8),d=Math.floor(i*8);for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=(u+t+8)%8,a=(d+e+8)%8,o=Math.hypot(u+t+.15+.7*k(n,a,7)-r*8,d+e+.15+.7*k(n,a,8)-i*8);o<s?(c=s,s=o,l=k(n,a,9)):o<c&&(c=o)}n.set([K(a,1.9)*255,K(o,1.8)*255,Math.min(1,c-s)*255,l*255],(e*256+t)*4)}return q=new e(n,256,256,m,d),q.wrapS=q.wrapT=t,q.magFilter=p,q.minFilter=f,q.generateMipmaps=!0,q.anisotropy=4,q.needsUpdate=!0,q}var Y=null;function ue(){if(Y)return Y;let e=new r({vertexColors:!0,gradientMap:E()});return e.onBeforeCompile=e=>{e.uniforms.uBreeze=I,e.uniforms.tNoise={value:J()},e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 grain;
varying vec4 vGrain;
varying vec2 vGround;`).replace(`#include <project_vertex>`,`#include <project_vertex>
        vGrain = grain;
        {
          vec3 at = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
          vec3 wn = abs( mat3( modelMatrix ) * objectNormal );
          // (Floors are read from above, walls from the side they face.)
          vGround = wn.y > 0.6 ? at.xz : vec2( wn.x > wn.z ? at.z : at.x, at.y * 1.6 );
        }`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform sampler2D tNoise;
uniform float uBreeze;
varying vec4 vGrain;
varying vec2 vGround;
float surfaceBump = 0.0;`).replace(`#include <color_fragment>`,`#include <color_fragment>
        {
          int kind = int( vGrain.w );
          float own = fract( vGrain.w );
          // Where to read the texture for this kind: a wide look and a close one.
          vec3 g = vGrain.xyz;
          float across = g.y + g.z;
          vec2 wide = vec2( g.x, across ) * 0.6 + own * 7.0;
          vec2 near = wide * 3.0;
          if ( kind == 2 ) { wide = vec2( g.x * 0.28 + own * 9.0, across * 1.5 + own * 5.0 ); near = vec2( g.x * 0.9 + own * 3.0, across * 5.5 ); }
          else if ( kind == 3 ) { wide = vec2( g.x * 0.5 + own * 9.0, across * 2.4 ); near = vec2( g.x * 0.8, across * 6.0 + own ); }
          else if ( kind == 4 ) { wide = vGround * 0.17; near = vGround * vec2( 0.62, 0.7 ); }
          else if ( kind == 5 ) { wide = vGround * 0.07; near = vGround * vec2( 0.85, 0.6 ); }
          else if ( kind == 6 ) { wide = vGround * 0.2; near = vGround * 0.42; }
          vec4 a = texture2D( tNoise, wide );
          vec4 b = texture2D( tNoise, near );
          vec3 c = diffuseColor.rgb;
          if ( kind == 2 ) {
            // Wood: long soft streaks, finer lines in them, every plank its own tone.
            c *= mix( 0.74, 1.2, a.r ) * mix( 0.86, 1.1, b.g ) * mix( 0.88, 1.12, own );
            c = mix( c, c * vec3( 1.06, 0.97, 0.86 ), a.g );
            surfaceBump = b.g * 0.003 + a.r * 0.004;
          } else if ( kind == 3 ) {
            // Straw: fine bright and dark stalks side by side.
            c *= mix( 0.72, 1.16, b.g ) * mix( 0.88, 1.1, a.r );
            surfaceBump = b.g * 0.016;
          } else if ( kind == 4 ) {
            // Earth: warm blots, grit, a pebble here and there.
            c *= mix( 0.84, 1.1, a.r ) * mix( 0.9, 1.08, b.g );
            float pebble = step( 0.84, b.a ) * smoothstep( 0.2, 0.42, b.b );
            c = mix( c, c * 0.35 + vec3( 0.42, 0.36, 0.33 ) * 0.9, pebble * 0.42 );
            surfaceBump = b.g * 0.012 + pebble * 0.01;
          } else if ( kind == 5 ) {
            // Grass: fresh, wet green patches drifting into deeper ones (Nan's rainy season), mottled with fine blades.
            c = mix( c * vec3( 0.72, 0.88, 0.76 ), c * vec3( 1.08, 1.07, 0.93 ), smoothstep( 0.22, 0.78, a.r * 0.7 + b.r * 0.3 ) );
            // Broad patches of cool cloud shadow move over the paddies as the rain passes.
            float opening = texture2D(tNoise, vGround * 0.026 + vec2(uBreeze * 0.004, 0.35)).r;
            c *= mix(vec3(0.42, 0.64, 0.82), vec3(1.30, 1.10, 0.88), smoothstep(0.28, 0.66, opening));
            c *= mix( 0.82, 1.14, b.g );
            surfaceBump = b.g * 0.022 + b.r * 0.03;
          } else if ( kind == 6 ) {
            // Dried mud: plates with cracks between them, some paler than others.
            float crack = 1.0 - smoothstep( 0.03, 0.13, b.b + ( b.g - 0.5 ) * 0.05 );
            c *= mix( 0.9, 1.08, b.a ) * mix( 0.9, 1.08, a.r ) * mix( 1.0, 0.56, crack );
            surfaceBump = smoothstep( 0.0, 0.3, b.b ) * 0.03 + b.g * 0.006;
          } else {
            c *= mix( 0.95, 1.04, a.r );
          }
          diffuseColor.rgb = c;
        }`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
        {
          // The light catches the surface's bumps (three.js's bump mapping, from the height worked out above).
          vec3 sx = dFdx( - vViewPosition );
          vec3 sy = dFdy( - vViewPosition );
          vec3 r1 = cross( sy, normal );
          vec3 r2 = cross( normal, sx );
          float det = dot( sx, r1 );
          vec3 grad = sign( det ) * ( dFdx( surfaceBump ) * r1 + dFdy( surfaceBump ) * r2 );
          normal = normalize( abs( det ) * normal - grad );
        }`)},e.customProgramCacheKey=()=>`surface-toon`,Y=e}var X=0;function Z(e,t,n,r={}){let i=e.attributes.position,a=(X=(X+.61803398875)%1)*.98+.01,o=le.indexOf(t)+a,s=new Float32Array(i.count*4);for(let e=0;e<i.count;e++){let t=[i.getX(e),i.getY(e),i.getZ(e)];s.set([t[n],t[(n+1)%3],t[(n+2)%3],o],e*4)}return e.setAttribute(`grain`,new c(s,4)),e.applyMatrix4(v(r))}var Q=(e,t,n)=>e>=t&&e>=n?0:t>=n?1:2,$=e=>`#${new _(e).getHexString().toUpperCase()}`;function de(e){let t=new Map(Object.entries(e).map(([e,t])=>[$(e),t])),n=e=>{let n=t.get($(e));return n?[n[0],n[1]??e]:[`soft`,e]},r=(e,t,r,i)=>{let[a,o]=n(e);return Z(i(o),a,r,t)};return{P:{box:(e,t,n,i,a)=>r(i,a,Q(e,t,n),r=>b.box(e,t,n,r)),rbox:(e,t,n,i,a,o)=>r(a,o,Q(e,t,n),r=>b.rbox(e,t,n,i,r)),cyl:(e,t,n,i,a,o)=>r(i,a,1,r=>b.cyl(e,t,n,r,{},o)),cone:(e,t,n,i,a)=>r(n,i,1,n=>b.cone(e,t,n,{},a)),sphere:(e,t,n,i)=>r(t,n,0,t=>b.sphere(e,t,{},i)),capsule:(e,t,n,i)=>r(n,i,1,n=>b.capsule(e,t,n)),torus:(e,t,n,i,a)=>r(n,i,2,n=>b.torus(e,t,n,{},a)),prism:(e,t,n,i)=>r(n,i,0,n=>b.prism(e,t,n))},bake:((e,t,n,i)=>r(t,n,0,t=>T(e,t,{},i))),merge:e=>{if(e.some(e=>e.attributes.grain))for(let t of e)t.attributes.grain||Z(t,`soft`,0);return C(e)},solid:(e,t,n=!0)=>{let r=D(e,t,n);return e.attributes.grain&&(r.children[0].material=ue()),r}}}var fe=e=>`
  varying vec3 vWorld;
  ${e.vertexPars}
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
    ${e.vertex(`w`)}
  }
`,pe=(e,t)=>`
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform vec3 uDash;
  uniform vec3 uHaze;
  uniform float uTime;
  uniform float uHazeNear;
  uniform float uHazeFar;
  uniform float uAlpha;
  varying vec3 vWorld;
  ${e.fragmentPars}
  ${t?F:``}
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    vec2 p = vWorld.xz;
    // On warm seas the bottom has long, irregular shelves under the moving surface.
    // (Not called "patch": that's a reserved word in WebGL2's shading language, and the shader would silently fail.)
    float blot = sin(p.x * 0.045 + uTime * 0.05) * sin(p.y * 0.038 - uTime * 0.04) + 0.35 * sin((p.x + p.y) * 0.11);
    ${t?`
    vec4 shelf = texture2D(tBreeze, p * 0.008);
    float sand = smoothstep(-0.7, 0.94, blot + (shelf.r - 0.5) * 1.55);
    vec3 col = mix(uDeep, uShallow, sand);
    col *= 0.88 + 0.25 * shelf.g;
    vec4 dapples = texture2D(tBreeze, p * 0.096 + vec2(0.011, 0.025) * uTime + 0.081 * shelf.rg);
    float caustic = (1.0 - smoothstep(0.0, 0.08, dapples.b)) * smoothstep(0.3, 0.78, dapples.r);
    col += vec3(0.045, 0.13, 0.11) * caustic * sand * (1.0 - smoothstep(13.0, 37.0, distance(p, cameraPosition.xz)));
    col = seaLight(col, vWorld, uHaze, 0.95, uTime);
    `:`
    vec3 col = mix(uDeep, uShallow, smoothstep(0.34, 0.5, blot));
    // The sky mirrored where she looks along the water, and small stars of sunlight that wink on and off close by.
    // (Sums only, no pictures to read: open water can fill the whole screen.)
    vec3 eye = normalize(cameraPosition - vWorld);
    float low = 1.0 - clamp(eye.y, 0.0, 1.0);
    col = mix(col, uHaze, low * low * low * 0.34);
    vec2 g = p * vec2(1.5, 2.3);
    float h = hash(floor(g) + 17.0);
    float star = 1.0 - smoothstep(0.0, 0.2, length((fract(g) - 0.5) * vec2(1.0, 1.7)));
    col += step(0.8, h) * star * max(0.0, sin(uTime * (1.4 + h * 2.4) + h * 90.0)) * 0.55 * (1.0 - smoothstep(12.0, 40.0, distance(cameraPosition.xz, p)));
    `}
    // Wave dashes: short white strokes in rows, broken up cell by cell, drifting slowly.
    vec2 q = vec2(p.x * 0.7 + uTime * 0.35, p.y * 0.9);
    vec2 cell = floor(q / vec2(3.0, 1.0));
    float on = step(0.86, hash(cell));
    vec2 f = fract(q / vec2(3.0, 1.0));
    float dash = on * step(0.2, f.x) * step(f.x, 0.6) * step(0.4, f.y) * step(f.y, 0.6);
    float dist = distance(cameraPosition.xz, p);
    // Dashes thin out with distance (no shimmering far away).
    dash *= 1.0 - smoothstep(14.0, 42.0, dist);
    ${t?`
    // Tapered wavelets moving past the hull keep the sense of speed while steering.
    vec2 tip = (f - vec2(0.4, 0.5)) * vec2(6.8, 11.0);
    dash = on * (1.0 - smoothstep(0.4, 1.0, dot(tip, tip))) * (1.0 - smoothstep(15.0, 46.0, dist))
      * (0.47 + 0.32 * sin(uTime * 2.7 + cell.y * 13.0));
    `:``}
    col = sunShadowed(mix(col, uDash, dash * 0.7));
    float haze = smoothstep(uHazeNear, uHazeFar, dist);
    col = mix(col, uHaze, haze);
    // (Far off it turns solid, so the haze matches the sky's; dashes are never see-through.)
    gl_FragColor = vec4(col, mix(uAlpha, 1.0, max(haze, dash * 0.7)));
    // The colors are linear (like every material's): convert for the screen, as three's own materials do.
    #include <colorspace_fragment>
  }
`,me=class{mesh;mat;constructor(e,t){let n=!!e.tropical,r=n?x(`andaman`):y;this.mat=t.add(new o({lights:n,uniforms:{...n&&{...S(),tBreeze:{value:J()}},uDeep:{value:new _(e.deep)},uShallow:{value:new _(e.shallow)},uDash:{value:new _(`#FFFFFF`)},uHaze:{value:new _(e.haze)},uTime:{value:0},uHazeNear:{value:e.hazeNear},uHazeFar:{value:e.hazeFar},uAlpha:{value:e.opacity??1}},vertexShader:fe(r),fragmentShader:pe(r,n),transparent:(e.opacity??1)<1})),this.mesh=new i(t.add(new a(e.size,e.size)),this.mat),this.mesh.rotation.x=-Math.PI/2}update(e){this.mat.uniforms.uTime.value=e}set opacity(e){this.mat.uniforms.uAlpha.value=e}setColors(e,t,n){let r=this.mat.uniforms;r.uDeep.value.set(e),r.uShallow.value.set(t),r.uHaze.value.set(n)}};function he(e,t,n){return .05*Math.sin(e*.21+n*1.3)+.04*Math.sin(t*.17-n*1.1)+.02*Math.sin((e-t)*.5+n*2.1)}export{F as _,U as a,ee as b,oe as c,R as d,V as f,te as g,ae as h,de as i,ie as l,W as m,he as n,z as o,ce as p,J as r,I as s,me as t,se as u,N as v,P as y};
//# chunkId=7ff6adb2-903d-516f-8223-5ba5a5fd4c8e
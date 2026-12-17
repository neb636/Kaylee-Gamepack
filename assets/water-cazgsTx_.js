!function(){try{var e="undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof globalThis?globalThis:"undefined"!=typeof self?self:{};e._posthogReleaseId=e._posthogReleaseId||"01a2865a-8a63-0000-c58a-1de1600af957";var n=(new e.Error).stack;n&&(e._posthogChunkIds=e._posthogChunkIds||{},e._posthogChunkIds[n]="be554bf2-5002-5bb9-83ef-02c90f5ed87a")}catch(e){}}();
import{A as e,J as t,Jn as n,Jt as r,Rn as i,Sr as a,Tt as o,Ut as s,d as c,et as l,f as u,ht as d,jt as f,mt as p,pr as m,tn as h,wt as g,y as _}from"./tune-BSMw88tB.js";import{Mt as v,Ot as y,at as b,bt as x,c as S,et as C,it as w,jt as T,n as E,s as D,st as ee,tt as te}from"./gait-CxvvqKSw.js";var O=`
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
`,k={value:0},A=null;function j(){if(A)return A;let e=new f({vertexColors:!0,gradientMap:x(),side:2});return e.onBeforeCompile=e=>{e.uniforms.uWind=k,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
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
vec3 nonPerturbedNormal = normal;`)},e.customProgramCacheKey=()=>`leaf-toon`,A=e}var M=class{pos=[];nrm=[];col=[];tint=[];swy=[];idx=[];corner(e,t,n,r,i=1){return this.pos.push(e.x,e.y,e.z),this.nrm.push(t.x,t.y,t.z),this.col.push(n.r,n.g,n.b),this.tint.push(i),this.swy.push(r),this.pos.length/3-1}tri(e,t,n){this.idx.push(e,t,n)}done(){let e=new u,t=(t,n,r)=>e.setAttribute(t,new c(new Float32Array(n),r));return t(`position`,this.pos,3),t(`normal`,this.nrm,3),t(`color`,this.col,3),t(`tint`,this.tint,1),t(`sway`,this.swy,1),e.setIndex(this.idx),e}};function ne(e,t,n={}){for(let t of Object.keys(e.attributes))t!==`position`&&t!==`normal`&&e.deleteAttribute(t);e.applyMatrix4(new g().compose(new a(...n.at??[0,0,0]),n.q??new r,new a(...n.scale??[1,1,1])));let i=new _(t),o=e.attributes.position.count;return e.setAttribute(`color`,new c(new Float32Array(Array.from({length:o},()=>[i.r,i.g,i.b]).flat()),3)),e.setAttribute(`tint`,new c(new Float32Array(o).fill(n.tint??0),1)),e.setAttribute(`sway`,new c(new Float32Array(o).fill(n.sway??0),1)),e}var N=new a(0,1,0);function P(e,t,n,i,o,s=7){let c=new a(...e),l=new a(...t).sub(c),u=new M,d=new r().setFromUnitVectors(N,l.clone().normalize()),f=new _(o).multiplyScalar(.78),p=new _(o);for(let e=0;e<=s;e++){let t=e/s*Math.PI*2,r=new a(Math.cos(t),0,Math.sin(t)).applyQuaternion(d);u.corner(c.clone().addScaledVector(r,n),r,f,0,0),u.corner(c.clone().add(l).addScaledVector(r,i),r,p,0,0),e<s&&(u.tri(e*2,e*2+1,e*2+2),u.tri(e*2+1,e*2+3,e*2+2))}return u.done()}var F=new _(.42,.56,.5),I=new _(.86,.94,.84),L=new _(1.16,1.16,1.06);function R(e,t){let n=S(t.seed),r=new M,i=t.sway??.02,o=Math.min(...e.map(e=>e.at[1]-e.r*(e.s?.[1]??1))),s=Math.max(...e.map(e=>e.at[1]+e.r*(e.s?.[1]??1))),c=new _,l=(e,t,n)=>{let r=Math.min(1,Math.max(0,(e-o)/(s-o)*.65+(t*.5+.5)*.35));return r<.5?c.copy(F).lerp(I,r*2):c.copy(I).lerp(L,r*2-1),c.multiplyScalar(n)},u=new a,d=new a,f=new a,p=new a,m=new a,h=new a;for(let o of e){let s=new a(...o.s??[1,1,1]),c=new a(...o.at),g=[];for(let e=0;e<=6;e++)for(let t=0;t<=9;t++){let n=e/6*Math.PI,a=t/9*Math.PI*2;d.set(Math.sin(n)*Math.cos(a),Math.cos(n),Math.sin(n)*Math.sin(a)),u.copy(d).multiplyScalar(o.r*.86).multiply(s).add(c),g.push(r.corner(u,d,l(u.y,d.y,.7),i*.6))}for(let e=0;e<6;e++)for(let t=0;t<9;t++){let n=g[e*10+t],i=g[e*10+t+1],a=g[(e+1)*10+t],o=g[(e+1)*10+t+1];r.tri(n,i,a),r.tri(i,o,a)}let _=Math.round(4*Math.PI*o.r*o.r/(t.leaf*t.leaf*.5)*(t.cover??1));for(let a=0;a<_;a++){let g=1-2*(a+.5)/_,v=a*2.3999632+n()*.5,y=Math.sqrt(1-g*g);if(d.set(y*Math.cos(v),g,y*Math.sin(v)),u.copy(d).multiplyScalar(o.r*(.9+n()*.16)).multiply(s).add(c),e.some(e=>e!==o&&h.copy(u).sub(f.set(...e.at)).divide(m.set(...e.s??[1,1,1])).length()<e.r*.84)||d.y<-.75)continue;p.set(d.x,0,d.z).normalize().multiplyScalar(.5).addScaledVector(N,-.75+n()*.5),p.x+=(n()-.5)*1.1,p.z+=(n()-.5)*1.1,p.addScaledVector(d,-p.dot(d)).normalize(),p.addScaledVector(d,.28+n()*.4).normalize(),f.crossVectors(d,p).normalize(),m.crossVectors(p,f).normalize(),m.dot(d)<0&&m.negate();let b=t.leaf*(.75+n()*.5),x=b*.36,S=d.clone().multiplyScalar(.72).addScaledVector(m,.28).normalize(),C=.86+n()*.28,w=l(u.y,d.y,C*.8).clone(),T=l(u.y,d.y,C*1.08).clone(),E=(e,t,n)=>h.copy(u).addScaledVector(p,e*b).addScaledVector(f,t*x).addScaledVector(m,n*b);if(t.fine){let e=r.corner(E(0,0,0),S,w,i),t=r.corner(E(.32,.92,.08),S,T,i),n=r.corner(E(.7,.8,.06),S,T,i),a=r.corner(E(1,0,-.04),S,T,i),o=r.corner(E(.7,-.8,.06),S,T,i),s=r.corner(E(.32,-.92,.08),S,T,i);r.tri(e,t,n),r.tri(e,n,a),r.tri(e,a,o),r.tri(e,o,s)}else{let e=r.corner(E(0,0,0),S,w,i),t=r.corner(E(.46,.95,.08),S,T,i),n=r.corner(E(.94,.42,0),S,T,i),a=r.corner(E(.94,-.42,0),S,T,i),o=r.corner(E(.46,-.95,.08),S,T,i);r.tri(e,t,n),r.tri(e,n,a),r.tri(e,a,o)}}}return r.done()}function z(e,t=9){let n=S(e),r=new M,i=new _(.62,.76,.6),o=new _(.98,1,.9),s=new _(1.34,1.22,.9);for(let e=0;e<t;e++){let c=e/t*Math.PI*2+n()*.6,l=new a(Math.sin(c),0,Math.cos(c)),u=new a(l.z,0,-l.x),d=.62+n()*.42,f=.18+n()*.5,p=.075+n()*.04,m=l.clone().multiplyScalar(.05+n()*.16),h=N.clone().addScaledVector(l,.35).normalize(),g=m.clone().addScaledVector(l,f*.3).addScaledVector(N,d*.6),_=m.clone().addScaledVector(l,f).addScaledVector(N,d),v=r.corner(m.clone().addScaledVector(u,p),h,i,0),y=r.corner(m.clone().addScaledVector(u,-p),h,i,0),b=r.corner(g.clone().addScaledVector(u,p*.8),h,o,.05),x=r.corner(g.clone().addScaledVector(u,-p*.8),h,o,.05),S=r.corner(_,h,s,.14);r.tri(v,y,b),r.tri(y,x,b),r.tri(b,x,S)}return r.done()}function B(e){let t=S(e.seed),n=new M,r=e.seg??8,i=new _(e.color??`#FFFFFF`),o=new _(e.rib??e.color??`#FFFFFF`),s=new a,c=new a,l=new a,u=e.sway??.05,d=[],f=e.lift;for(let p=0;p<=r;p++){let m=p/r;c.set(0,Math.sin(f),Math.cos(f)),l.set(0,Math.cos(f),-Math.sin(f));let h=e.wide/2*Math.max(0,Math.sin(Math.PI*Math.min(1,.04+m*.96)))**.62,g=n=>{let i=e.torn&&p>1&&p<r?1-e.torn*t():1;return s.clone().add(new a(n*h*i,0,0)).addScaledVector(l,h*.32)},_=(.82+m*.3)*(e.torn&&p%2?.88:1),v=o.clone().multiplyScalar(_),y=i.clone().multiplyScalar(_),b=l.clone().add(new a(.35,0,0)).normalize(),x=l.clone().add(new a(-.35,0,0)).normalize(),S=(e,t)=>s.clone().add(new a(e*h,0,0)).addScaledVector(l,h*t),C=e.thin?[n.corner(g(-1),l,y,u*m),n.corner(g(1),l,y,u*m)]:[n.corner(g(-1),b,y,u*m),n.corner(S(-.14,.03),b,y,u*m),n.corner(S(-.06,0),l,v,u*m),n.corner(S(.06,0),l,v,u*m),n.corner(S(.14,.03),x,y,u*m),n.corner(g(1),x,y,u*m)];if(p>0)for(let e=0;e<C.length-1;e++)n.tri(d[e],C[e],d[e+1]),n.tri(d[e+1],C[e],C[e+1]);d=C,s.addScaledVector(c,e.len/r),f-=e.droop/r*(.5+m)}return n.done()}function V(e=6){let t=new M,n=new _(`#6FA746`),i=new _(1,1,1),o=new _(.9,.8,.86),s=new _(`#FFC23A`),c=new a(1,0,0),l=(e,n,r,i,o,s,c)=>{let l=[e,n,r,i].map(e=>t.corner(new a(...e),s,o,.06*e[1],c));t.tri(l[0],l[1],l[2]),t.tri(l[0],l[2],l[3])};l([-.04,0,0],[.04,0,0],[.03,.8,.02],[-.03,.8,.02],n,N,0),l([0,.15,0],[.16,.34,.08],[.34,.4,.04],[.16,.24,-.04],n,N,0),l([0,.1,0],[-.16,.3,.1],[-.36,.34,.06],[-.18,.2,-.04],n,N,0);let u=new r().setFromAxisAngle(c,.6),d=(e,t,n)=>new a(e,t,n).applyQuaternion(u).add(new a(0,.84,.03)),f=new a(0,1,0).applyQuaternion(u);for(let n=0;n<e;n++){let r=n/e*Math.PI*2,a=(e,t,n)=>d(Math.sin(r+t)*e,n,Math.cos(r+t)*e),s=2.3/e,c=[t.corner(a(.05,0,0),f,o,.05),t.corner(a(.26,s,.05),f,i,.05),t.corner(a(.4,s*.5,.04),f,i,.05),t.corner(a(.4,-s*.5,.04),f,i,.05),t.corner(a(.26,-s,.05),f,i,.05)];for(let e=1;e<4;e++)t.tri(c[0],c[e],c[e+1])}let p=t.corner(d(0,.12,0),f,s,.05,0),m=Array.from({length:7},(e,n)=>t.corner(d(Math.sin(n/7*Math.PI*2)*.12,.05,Math.cos(n/7*Math.PI*2)*.12),f,s,.05,0));return m.forEach((e,n)=>t.tri(p,e,m[(n+1)%7])),t.done()}var H=e=>E(e);function U(e,n,i,o={}){let s=new t;if(i.add(e),!n.length)return s;let c=i.add(new l(e,j(),n.length)),u=new g,d=new r,f=new r,p=new _;return n.forEach((e,t)=>{d.setFromAxisAngle(new a(0,0,1),e.lean?.[0]??0).premultiply(f.setFromAxisAngle(new a(1,0,0),e.lean?.[1]??0)),d.multiply(f.setFromAxisAngle(N,e.turn??0)),u.compose(new a(...e.at),d,typeof e.s==`number`?new a(e.s,e.s,e.s):new a(...e.s)),c.setMatrixAt(t,u),c.setColorAt(t,p.set(e.c))}),c.computeBoundingSphere(),o.shade===!1&&(c.userData.castShadow=!1),s.add(c),s}var W=[``,`soft`,`wood`,`straw`,`earth`,`grass`,`mud`];function G(e,t,n,r){let i=e*n,a=t*n,o=Math.floor(i),s=Math.floor(a),c=i-o,l=a-s,u=c*c*(3-2*c),d=l*l*(3-2*l),f=(e,t)=>D((e+n)%n,(t+n)%n,r),p=f(o,s),m=f(o+1,s),h=f(o,s+1),g=f(o+1,s+1);return p+(m-p)*u+(h-p)*d+(p-m-h+g)*u*d}var K=(e,t)=>Math.min(1,Math.max(0,(e-.5)*t+.5)),q=null;function J(){if(q)return q;let t=new Uint8Array(262144);for(let e=0;e<256;e++)for(let n=0;n<256;n++){let r=(n+.5)/256,i=(e+.5)/256,a=(G(r,i,4,1)+G(r,i,8,2)*.5+G(r,i,16,3)*.25)/1.75,o=(G(r,i,24,4)+G(r,i,48,5)*.7+G(r,i,96,6)*.5)/2.2,s=9,c=9,l=0,u=Math.floor(r*8),d=Math.floor(i*8);for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=(u+t+8)%8,a=(d+e+8)%8,o=Math.hypot(u+t+.15+.7*D(n,a,7)-r*8,d+e+.15+.7*D(n,a,8)-i*8);o<s?(c=s,s=o,l=D(n,a,9)):o<c&&(c=o)}t.set([K(a,1.9)*255,K(o,1.8)*255,Math.min(1,c-s)*255,l*255],(e*256+n)*4)}return q=new e(t,256,256,h,m),q.wrapS=q.wrapT=i,q.magFilter=p,q.minFilter=d,q.generateMipmaps=!0,q.anisotropy=4,q.needsUpdate=!0,q}var Y=null;function re(){if(Y)return Y;let e=new f({vertexColors:!0,gradientMap:x()});return e.onBeforeCompile=e=>{e.uniforms.uBreeze=k,e.uniforms.tNoise={value:J()},e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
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
        }`)},e.customProgramCacheKey=()=>`surface-toon`,Y=e}var X=0;function Z(e,t,n,r={}){let i=e.attributes.position,a=(X=(X+.61803398875)%1)*.98+.01,o=W.indexOf(t)+a,s=new Float32Array(i.count*4);for(let e=0;e<i.count;e++){let t=[i.getX(e),i.getY(e),i.getZ(e)];s.set([t[n],t[(n+1)%3],t[(n+2)%3],o],e*4)}return e.setAttribute(`grain`,new c(s,4)),e.applyMatrix4(b(r))}var Q=(e,t,n)=>e>=t&&e>=n?0:t>=n?1:2,$=e=>`#${new _(e).getHexString().toUpperCase()}`;function ie(e){let t=new Map(Object.entries(e).map(([e,t])=>[$(e),t])),n=e=>{let n=t.get($(e));return n?[n[0],n[1]??e]:[`soft`,e]},r=(e,t,r,i)=>{let[a,o]=n(e);return Z(i(o),a,r,t)};return{P:{box:(e,t,n,i,a)=>r(i,a,Q(e,t,n),r=>C.box(e,t,n,r)),rbox:(e,t,n,i,a,o)=>r(a,o,Q(e,t,n),r=>C.rbox(e,t,n,i,r)),cyl:(e,t,n,i,a,o)=>r(i,a,1,r=>C.cyl(e,t,n,r,{},o)),cone:(e,t,n,i,a)=>r(n,i,1,n=>C.cone(e,t,n,{},a)),sphere:(e,t,n,i)=>r(t,n,0,t=>C.sphere(e,t,{},i)),capsule:(e,t,n,i)=>r(n,i,1,n=>C.capsule(e,t,n)),torus:(e,t,n,i,a)=>r(n,i,2,n=>C.torus(e,t,n,{},a)),prism:(e,t,n,i)=>r(n,i,0,n=>C.prism(e,t,n))},bake:((e,t,n,i)=>r(t,n,0,t=>te(e,t,{},i))),merge:e=>{if(e.some(e=>e.attributes.grain))for(let t of e)t.attributes.grain||Z(t,`soft`,0);return w(e)},solid:(e,t,n=!0)=>{let r=ee(e,t,n);return e.attributes.grain&&(r.children[0].material=re()),r}}}var ae=e=>`
  varying vec3 vWorld;
  ${e.vertexPars}
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
    ${e.vertex(`w`)}
  }
`,oe=(e,t)=>`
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
  ${t?O:``}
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
    `:`vec3 col = blot > 0.42 ? uShallow : uDeep;`}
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
`,se=class{mesh;mat;constructor(e,t){let r=!!e.tropical,i=r?T(`andaman`):y;this.mat=t.add(new n({lights:r,uniforms:{...r&&{...v(),tBreeze:{value:J()}},uDeep:{value:new _(e.deep)},uShallow:{value:new _(e.shallow)},uDash:{value:new _(`#FFFFFF`)},uHaze:{value:new _(e.haze)},uTime:{value:0},uHazeNear:{value:e.hazeNear},uHazeFar:{value:e.hazeFar},uAlpha:{value:e.opacity??1}},vertexShader:ae(i),fragmentShader:oe(i,r),transparent:(e.opacity??1)<1})),this.mesh=new o(t.add(new s(e.size,e.size)),this.mat),this.mesh.rotation.x=-Math.PI/2}update(e){this.mat.uniforms.uTime.value=e}set opacity(e){this.mat.uniforms.uAlpha.value=e}setColors(e,t,n){let r=this.mat.uniforms;r.uDeep.value.set(e),r.uShallow.value.set(t),r.uHaze.value.set(n)}};function ce(e,t,n){return .05*Math.sin(e*.21+n*1.3)+.04*Math.sin(t*.17-n*1.1)+.02*Math.sin((e-t)*.5+n*2.1)}export{k as a,V as c,H as d,U as f,O as h,ie as i,j as l,ne as m,ce as n,B as o,z as p,J as r,R as s,se as t,P as u};
//# chunkId=be554bf2-5002-5bb9-83ef-02c90f5ed87a
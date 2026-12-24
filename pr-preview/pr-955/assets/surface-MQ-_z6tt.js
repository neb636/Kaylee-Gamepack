import{A as e,Cr as t,J as n,Jt as r,d as i,et as a,f as o,ht as s,jt as c,mr as l,mt as u,tn as d,wt as f,y as p,zn as m}from"./tune-BBqcroY1.js";import{$ as h,J as g,Q as _,Y as v,mt as y,tt as b}from"./gait-DwBVs636.js";import{o as x,s as S,t as C}from"./plants-B6Wjx-ff.js";var w=`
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
`,T={value:0},E=null;function D(){if(E)return E;let e=new c({vertexColors:!0,gradientMap:y(),side:2});return e.onBeforeCompile=e=>{e.uniforms.uWind=T,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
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
vec3 nonPerturbedNormal = normal;`)},e.customProgramCacheKey=()=>`leaf-toon`,E=e}var O=class{pos=[];nrm=[];col=[];tint=[];swy=[];idx=[];corner(e,t,n,r,i=1){return this.pos.push(e.x,e.y,e.z),this.nrm.push(t.x,t.y,t.z),this.col.push(n.r,n.g,n.b),this.tint.push(i),this.swy.push(r),this.pos.length/3-1}tri(e,t,n){this.idx.push(e,t,n)}get indexCount(){return this.idx.length}backFaces(e){for(let t=this.idx.length-1;t>=e;--t)this.idx.push(this.idx[t])}done(){let e=new o,t=(t,n,r)=>e.setAttribute(t,new i(new Float32Array(n),r));return t(`position`,this.pos,3),t(`normal`,this.nrm,3),t(`color`,this.col,3),t(`tint`,this.tint,1),t(`sway`,this.swy,1),e.setIndex(this.idx),e}};function k(e,n,a={}){for(let t of Object.keys(e.attributes))t!==`position`&&t!==`normal`&&e.deleteAttribute(t);e.applyMatrix4(new f().compose(new t(...a.at??[0,0,0]),a.q??new r,new t(...a.scale??[1,1,1])));let o=new p(n),s=e.attributes.position.count;return e.setAttribute(`color`,new i(new Float32Array(Array.from({length:s},()=>[o.r,o.g,o.b]).flat()),3)),e.setAttribute(`tint`,new i(new Float32Array(s).fill(a.tint??0),1)),e.setAttribute(`sway`,new i(new Float32Array(s).fill(a.sway??0),1)),e}var A=new t(0,1,0);function j(e,n,i,a,o,s=7){let c=new t(...e),l=new t(...n).sub(c),u=new O,d=new r().setFromUnitVectors(A,l.clone().normalize()),f=new p(o).multiplyScalar(.78),m=new p(o);for(let e=0;e<=s;e++){let n=e/s*Math.PI*2,r=new t(Math.cos(n),0,Math.sin(n)).applyQuaternion(d);u.corner(c.clone().addScaledVector(r,i),r,f,0,0),u.corner(c.clone().add(l).addScaledVector(r,a),r,m,0,0),e<s&&(u.tri(e*2,e*2+1,e*2+2),u.tri(e*2+1,e*2+3,e*2+2))}return u.done()}var M=new p(.42,.56,.5),N=new p(.86,.94,.84),P=new p(1.16,1.16,1.06),F={tree:{size:.4046,cover:.83,core:[5,7],fine:!1},bush:{size:.702,cover:.97,core:[4,6],fine:!1},closeBush:{size:.56,cover:1.15,core:[5,7],fine:!0},far:{size:.6265,cover:.54,core:[4,5],fine:!1},flower:{size:2,cover:1.09,core:[2,3],fine:!1}};function I(e,n,r){let{size:i,cover:a,core:o,fine:s}=typeof n==`string`?F[n]:n,c=i*e.reduce((e,t)=>e+t.r,0)/e.length,l=S(r.seed),u=new O,d=r.sway??.02,f=Math.min(...e.map(e=>e.at[1]-e.r*(e.s?.[1]??1))),m=Math.max(...e.map(e=>e.at[1]+e.r*(e.s?.[1]??1))),h=new p,g=(e,t,n)=>{let r=Math.min(1,Math.max(0,(e-f)/(m-f)*.65+(t*.5+.5)*.35));return r<.5?h.copy(M).lerp(N,r*2):h.copy(N).lerp(P,r*2-1),h.multiplyScalar(n)},_=new t,v=new t,y=new t,b=new t,x=new t,C=new t,w=r.rooted?.93:.86,T=r.rooted?d*.6:d,E=e=>{let[t,n]=o,r=Math.PI*2/n,i=(Math.atan2(e.z,e.x)+Math.PI*2)%r,a=Math.hypot(e.x,e.z)*Math.cos(i-r/2),s=1;for(let n=0;n<t;n++){let[i,o]=[n,n+1].map(e=>({r:Math.sin(e/t*Math.PI)*Math.cos(r/2),y:Math.cos(e/t*Math.PI)})),c=(i.y-o.y)*a+(o.r-i.r)*e.y;c>1e-6&&(s=Math.min(s,((i.y-o.y)*i.r+(o.r-i.r)*i.y)/c))}return s};for(let n of e){let i=new t(...n.s??[1,1,1]),f=new t(...n.at),[p,m]=o,h=[];for(let e=0;e<=p;e++)for(let t=0;t<=m;t++){let r=e/p*Math.PI,a=t/m*Math.PI*2;v.set(Math.sin(r)*Math.cos(a),Math.cos(r),Math.sin(r)*Math.sin(a)),_.copy(v).multiplyScalar(n.r*w).multiply(i).add(f),h.push(u.corner(_,v,g(_.y,v.y,.7),d*.6))}for(let e=0;e<p;e++)for(let t=0;t<m;t++){let n=h[e*(m+1)+t],r=h[e*(m+1)+t+1],i=h[(e+1)*(m+1)+t],a=h[(e+1)*(m+1)+t+1];u.tri(n,r,i),u.tri(r,a,i)}let S=u.indexCount,D=Math.round(4*Math.PI*n.r*n.r/(c*c*.5)*a);for(let t=0;t<D;t++){let a=1-2*(t+.5)/D,o=t*2.3999632+l()*.5,p=Math.sqrt(1-a*a);v.set(p*Math.cos(o),a,p*Math.sin(o));let m=l();if(_.copy(v).multiplyScalar(n.r*(r.rooted?w*E(v)*(.92+m*.07):.9+m*.16-(r.inset??0))).multiply(i).add(f),e.some(e=>e!==n&&C.copy(_).sub(y.set(...e.at)).divide(x.set(...e.s??[1,1,1])).length()<e.r*.84)||v.y<-.75)continue;b.set(v.x,0,v.z).normalize().multiplyScalar(.5).addScaledVector(A,-.75+l()*.5),b.x+=(l()-.5)*1.1,b.z+=(l()-.5)*1.1,b.addScaledVector(v,-b.dot(v)).normalize(),b.addScaledVector(v,.28+l()*.4).normalize(),y.crossVectors(v,b).normalize(),x.crossVectors(b,y).normalize(),x.dot(v)<0&&x.negate();let h=c*(.75+l()*.5),S=h*.36,O=v.clone().multiplyScalar(.72).addScaledVector(x,.28).normalize(),k=.86+l()*.28,j=g(_.y,v.y,k*.8).clone(),M=g(_.y,v.y,k*1.08).clone(),N=(e,t,n)=>C.copy(_).addScaledVector(b,e*h).addScaledVector(y,t*S).addScaledVector(x,n*h);if(s){let e=u.corner(N(0,0,0),O,j,T),t=u.corner(N(.32,.92,.08),O,M,d),n=u.corner(N(.7,.8,.06),O,M,d),r=u.corner(N(1,0,-.04),O,M,d),i=u.corner(N(.7,-.8,.06),O,M,d),a=u.corner(N(.32,-.92,.08),O,M,d);u.tri(e,t,n),u.tri(e,n,r),u.tri(e,r,i),u.tri(e,i,a)}else{let e=u.corner(N(0,0,0),O,j,T),t=u.corner(N(.46,.95,.08),O,M,d),n=u.corner(N(.94,.42,0),O,M,d),r=u.corner(N(.94,-.42,0),O,M,d),i=u.corner(N(.46,-.95,.08),O,M,d);u.tri(e,t,n),u.tri(e,n,r),u.tri(e,r,i)}}r.leafBacks&&u.backFaces(S)}return u.done()}function L(e,n=6){let r=S(e),i=new O,a=new p(.62,.76,.6),o=new p(.98,1,.9),s=new p(1.34,1.22,.9);for(let e=0;e<n;e++){let c=e/n*Math.PI*2+r()*.6,l=new t(Math.sin(c),0,Math.cos(c)),u=new t(l.z,0,-l.x),d=.62+r()*.42,f=.18+r()*.5,p=.075+r()*.04,m=l.clone().multiplyScalar(.05+r()*.16),h=A.clone().addScaledVector(l,.35).normalize(),g=m.clone().addScaledVector(l,f*.3).addScaledVector(A,d*.6),_=m.clone().addScaledVector(l,f).addScaledVector(A,d),v=i.corner(m.clone().addScaledVector(u,p),h,a,0),y=i.corner(m.clone().addScaledVector(u,-p),h,a,0),b=i.corner(g.clone().addScaledVector(u,p*.8),h,o,.05),x=i.corner(g.clone().addScaledVector(u,-p*.8),h,o,.05),S=i.corner(_,h,s,.14);i.tri(v,y,b),i.tri(y,x,b),i.tri(b,x,S)}return i.done().scale(1.16,1,1.16)}function R(e){let n=S(e.seed),r=new O,i=e.seg??8,a=new p(e.color??`#FFFFFF`),o=new p(e.rib??e.color??`#FFFFFF`),s=new t,c=new t,l=new t,u=e.sway??.05,d=[],f=e.lift;for(let p=0;p<=i;p++){let m=p/i;c.set(0,Math.sin(f),Math.cos(f)),l.set(0,Math.cos(f),-Math.sin(f));let h=e.wide/2*Math.max(0,Math.sin(Math.PI*Math.min(1,.04+m*.96)))**.62,g=r=>{let a=e.torn&&p>1&&p<i?1-e.torn*n():1;return s.clone().add(new t(r*h*a,0,0)).addScaledVector(l,h*.32)},_=(.82+m*.3)*(e.torn&&p%2?.88:1),v=o.clone().multiplyScalar(_),y=a.clone().multiplyScalar(_),b=l.clone().add(new t(.35,0,0)).normalize(),x=l.clone().add(new t(-.35,0,0)).normalize(),S=(e,n)=>s.clone().add(new t(e*h,0,0)).addScaledVector(l,h*n),C=e.thin?[r.corner(g(-1),l,y,u*m),r.corner(g(1),l,y,u*m)]:[r.corner(g(-1),b,y,u*m),r.corner(S(-.14,.03),b,y,u*m),r.corner(S(-.06,0),l,v,u*m),r.corner(S(.06,0),l,v,u*m),r.corner(S(.14,.03),x,y,u*m),r.corner(g(1),x,y,u*m)];if(p>0)for(let e=0;e<C.length-1;e++)r.tri(d[e],C[e],d[e+1]),r.tri(d[e+1],C[e],C[e+1]);d=C,s.addScaledVector(c,e.len/i),f-=e.droop/i*(.5+m)}return r.done()}function z(e=6){let n=new O,i=new p(`#6FA746`),a=new p(1,1,1),o=new p(.9,.8,.86),s=new p(`#FFC23A`),c=new t(1,0,0),l=(e,r,i,a,o,s,c)=>{let l=[e,r,i,a].map(e=>n.corner(new t(...e),s,o,.06*e[1],c));n.tri(l[0],l[1],l[2]),n.tri(l[0],l[2],l[3])};l([-.04,0,0],[.04,0,0],[.03,.8,.02],[-.03,.8,.02],i,A,0),l([0,.15,0],[.16,.34,.08],[.34,.4,.04],[.16,.24,-.04],i,A,0),l([0,.1,0],[-.16,.3,.1],[-.36,.34,.06],[-.18,.2,-.04],i,A,0);let u=new r().setFromAxisAngle(c,.6),d=(e,n,r)=>new t(e,n,r).applyQuaternion(u).add(new t(0,.84,.03)),f=new t(0,1,0).applyQuaternion(u);for(let t=0;t<e;t++){let r=t/e*Math.PI*2,i=(e,t,n)=>d(Math.sin(r+t)*e,n,Math.cos(r+t)*e),s=2.3/e,c=[n.corner(i(.05,0,0),f,o,.05),n.corner(i(.26,s,.05),f,a,.05),n.corner(i(.4,s*.5,.04),f,a,.05),n.corner(i(.4,-s*.5,.04),f,a,.05),n.corner(i(.26,-s,.05),f,a,.05)];for(let e=1;e<4;e++)n.tri(c[0],c[e],c[e+1])}let m=n.corner(d(0,.12,0),f,s,.05,0),h=Array.from({length:7},(e,t)=>n.corner(d(Math.sin(t/7*Math.PI*2)*.12,.05,Math.cos(t/7*Math.PI*2)*.12),f,s,.05,0));return h.forEach((e,t)=>n.tri(m,e,h[(t+1)%7])),n.done()}var B=e=>C(e);function V(e,i,o,s={}){let c=new n;if(o.add(e),!i.length)return c;if(s.tile){let t=new Map;for(let e of i){let n=`${Math.floor(e.at[0]/s.tile)},${Math.floor(e.at[2]/s.tile)}`,r=t.get(n);r?r.push(e):t.set(n,[e])}for(let n of t.values())c.add(...V(e,n,o,{...s,tile:void 0}).children);return c}let l=o.add(new a(e,D(),i.length)),u=new f,d=new r,m=new r,h=new p;return i.forEach((e,n)=>{d.setFromAxisAngle(new t(0,0,1),e.lean?.[0]??0).premultiply(m.setFromAxisAngle(new t(1,0,0),e.lean?.[1]??0)),d.multiply(m.setFromAxisAngle(A,e.turn??0)),u.compose(new t(...e.at),d,typeof e.s==`number`?new t(e.s,e.s,e.s):new t(...e.s)),l.setMatrixAt(n,u),l.setColorAt(n,h.set(e.c))}),l.computeBoundingSphere(),s.shade===!1&&(l.userData.castShadow=!1),c.add(l),c}var H=[``,`soft`,`wood`,`straw`,`earth`,`grass`,`mud`];function U(e,t,n,r){let i=e*n,a=t*n,o=Math.floor(i),s=Math.floor(a),c=i-o,l=a-s,u=c*c*(3-2*c),d=l*l*(3-2*l),f=(e,t)=>x((e+n)%n,(t+n)%n,r),p=f(o,s),m=f(o+1,s),h=f(o,s+1),g=f(o+1,s+1);return p+(m-p)*u+(h-p)*d+(p-m-h+g)*u*d}var W=(e,t)=>Math.min(1,Math.max(0,(e-.5)*t+.5)),G=null;function K(){if(G)return G;let t=new Uint8Array(262144);for(let e=0;e<256;e++)for(let n=0;n<256;n++){let r=(n+.5)/256,i=(e+.5)/256,a=(U(r,i,4,1)+U(r,i,8,2)*.5+U(r,i,16,3)*.25)/1.75,o=(U(r,i,24,4)+U(r,i,48,5)*.7+U(r,i,96,6)*.5)/2.2,s=9,c=9,l=0,u=Math.floor(r*8),d=Math.floor(i*8);for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=(u+t+8)%8,a=(d+e+8)%8,o=Math.hypot(u+t+.15+.7*x(n,a,7)-r*8,d+e+.15+.7*x(n,a,8)-i*8);o<s?(c=s,s=o,l=x(n,a,9)):o<c&&(c=o)}t.set([W(a,1.9)*255,W(o,1.8)*255,Math.min(1,c-s)*255,l*255],(e*256+n)*4)}return G=new e(t,256,256,d,l),G.wrapS=G.wrapT=m,G.magFilter=u,G.minFilter=s,G.generateMipmaps=!0,G.anisotropy=4,G.needsUpdate=!0,G}var q=null;function J(){if(q)return q;let e=new c({vertexColors:!0,gradientMap:y()});return e.onBeforeCompile=e=>{e.uniforms.uBreeze=T,e.uniforms.tNoise={value:K()},e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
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
        }`)},e.customProgramCacheKey=()=>`surface-toon`,q=e}var Y=0;function X(e,t,n,r={}){let a=e.attributes.position,o=(Y=(Y+.61803398875)%1)*.98+.01,s=H.indexOf(t)+o,c=new Float32Array(a.count*4);for(let e=0;e<a.count;e++){let t=[a.getX(e),a.getY(e),a.getZ(e)];c.set([t[n],t[(n+1)%3],t[(n+2)%3],s],e*4)}return e.setAttribute(`grain`,new i(c,4)),e.applyMatrix4(h(r))}var Z=(e,t,n)=>e>=t&&e>=n?0:t>=n?1:2,Q=e=>`#${new p(e).getHexString().toUpperCase()}`;function $(e){let t=new Map(Object.entries(e).map(([e,t])=>[Q(e),t])),n=e=>{let n=t.get(Q(e));return n?[n[0],n[1]??e]:[`soft`,e]},r=(e,t,r,i)=>{let[a,o]=n(e);return X(i(o),a,r,t)};return{P:{box:(e,t,n,i,a)=>r(i,a,Z(e,t,n),r=>g.box(e,t,n,r)),rbox:(e,t,n,i,a,o)=>r(a,o,Z(e,t,n),r=>g.rbox(e,t,n,i,r)),cyl:(e,t,n,i,a,o)=>r(i,a,1,r=>g.cyl(e,t,n,r,{},o)),cone:(e,t,n,i,a)=>r(n,i,1,n=>g.cone(e,t,n,{},a)),sphere:(e,t,n,i)=>r(t,n,0,t=>g.sphere(e,t,{},i)),capsule:(e,t,n,i)=>r(n,i,1,n=>g.capsule(e,t,n)),torus:(e,t,n,i,a)=>r(n,i,2,n=>g.torus(e,t,n,{},a)),prism:(e,t,n,i)=>r(n,i,0,n=>g.prism(e,t,n))},bake:((e,t,n,i)=>r(t,n,0,t=>v(e,t,{},i))),merge:e=>{if(e.some(e=>e.attributes.grain))for(let t of e)t.attributes.grain||X(t,`soft`,0);return _(e)},solid:(e,t,n=!0)=>{let r=b(e,t,n);return e.attributes.grain&&(r.children[0].material=J()),r}}}export{T as a,z as c,B as d,V as f,w as h,O as i,D as l,k as m,$ as n,R as o,L as p,F as r,I as s,K as t,j as u};
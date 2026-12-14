import{$d as e,Ap as t,Bd as n,Bl as r,Bp as i,Fp as a,Hl as o,Hp as s,Ip as c,Lp as l,Mf as u,Qd as d,Rp as f,Vl as p,Wl as m,Xd as h,Yd as g,Zd as _,jf as v,nf as y}from"./index-DJerHwin.js";import{$ as b,Ar as x,At as S,Bt as C,C as w,Ct as T,D as E,Dr as D,Dt as O,E as k,Er as A,Et as j,F as M,Fn as N,Fr as P,G as F,Gn as I,H as L,Ht as R,I as ee,In as te,Ir as ne,It as re,J as ie,Jn as z,Kn as ae,L as B,Ln as oe,Lr as V,M as se,Mn as H,Mr as U,Mt as ce,N as W,Nn as le,Nr as ue,Nt as de,O as fe,Or as pe,P as me,Pr as he,Pt as ge,R as _e,Rn as ve,Rr as ye,Rt as be,S as xe,Sr as Se,St as G,T as Ce,Tr as we,Tt as K,V as Te,Vt as Ee,W as De,Wn as Oe,Xt as ke,Y as q,_ as Ae,_r as je,_t as J,a as Me,ar as Ne,b as Pe,br as Fe,cr as Ie,d as Le,dr as Re,en as ze,er as Be,f as Ve,fr as He,g as Ue,gr as We,gt as Ge,h as Ke,ht as qe,j as Je,jn as Ye,jr as Xe,jt as Ze,k as Qe,kr as $e,l as et,lr as tt,mr as nt,mt as rt,n as it,pt as at,q as ot,qn as st,qt as ct,r as lt,s as ut,sr as dt,st as ft,t as pt,tn as mt,tr as ht,u as gt,ur as _t,ut as vt,v as yt,vr as bt,w as xt,wr as St,wt as Ct,x as wt,xr as Y,xt as Tt,y as X,yr as Et,z as Dt,zn as Ot,zr as kt}from"./tune-D75O2TDV.js";var At=s(i(),1);function jt(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Mt(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var Z={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Q={common:{diffuse:{value:new X(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new G},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new G}},envmap:{envMap:{value:null},envMapRotation:{value:new G},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new G}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new G}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new G},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new G},normalScale:{value:new Fe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new G},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new G}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new G}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new G}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new X(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new X(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0},uvTransform:{value:new G}},sprite:{diffuse:{value:new X(0xffffff)},opacity:{value:1},center:{value:new Fe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new G},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0}}},Nt={basic:{uniforms:P([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.fog]),vertexShader:Z.meshbasic_vert,fragmentShader:Z.meshbasic_frag},lambert:{uniforms:P([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new X(0)},envMapIntensity:{value:1}}]),vertexShader:Z.meshlambert_vert,fragmentShader:Z.meshlambert_frag},phong:{uniforms:P([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new X(0)},specular:{value:new X(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Z.meshphong_vert,fragmentShader:Z.meshphong_frag},standard:{uniforms:P([Q.common,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.roughnessmap,Q.metalnessmap,Q.fog,Q.lights,{emissive:{value:new X(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Z.meshphysical_vert,fragmentShader:Z.meshphysical_frag},toon:{uniforms:P([Q.common,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.gradientmap,Q.fog,Q.lights,{emissive:{value:new X(0)}}]),vertexShader:Z.meshtoon_vert,fragmentShader:Z.meshtoon_frag},matcap:{uniforms:P([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,{matcap:{value:null}}]),vertexShader:Z.meshmatcap_vert,fragmentShader:Z.meshmatcap_frag},points:{uniforms:P([Q.points,Q.fog]),vertexShader:Z.points_vert,fragmentShader:Z.points_frag},dashed:{uniforms:P([Q.common,Q.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Z.linedashed_vert,fragmentShader:Z.linedashed_frag},depth:{uniforms:P([Q.common,Q.displacementmap]),vertexShader:Z.depth_vert,fragmentShader:Z.depth_frag},normal:{uniforms:P([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,{opacity:{value:1}}]),vertexShader:Z.meshnormal_vert,fragmentShader:Z.meshnormal_frag},sprite:{uniforms:P([Q.sprite,Q.fog]),vertexShader:Z.sprite_vert,fragmentShader:Z.sprite_frag},background:{uniforms:{uvTransform:{value:new G},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Z.background_vert,fragmentShader:Z.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new G}},vertexShader:Z.backgroundCube_vert,fragmentShader:Z.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Z.cube_vert,fragmentShader:Z.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Z.equirect_vert,fragmentShader:Z.equirect_frag},distance:{uniforms:P([Q.common,Q.displacementmap,{referencePosition:{value:new Y},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Z.distance_vert,fragmentShader:Z.distance_frag},shadow:{uniforms:P([Q.lights,Q.fog,{color:{value:new X(0)},opacity:{value:1}}]),vertexShader:Z.shadow_vert,fragmentShader:Z.shadow_frag}};Nt.physical={uniforms:P([Nt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new G},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new G},clearcoatNormalScale:{value:new Fe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new G},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new G},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new G},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new G},sheen:{value:0},sheenColor:{value:new X(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new G},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new G},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new G},transmissionSamplerSize:{value:new Fe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new G},attenuationDistance:{value:0},attenuationColor:{value:new X(0)},specularColor:{value:new X(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new G},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new G},anisotropyVector:{value:new Fe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new G}}]),vertexShader:Z.meshphysical_vert,fragmentShader:Z.meshphysical_frag};var Pt={r:0,b:0,g:0},Ft=new T,It=new G;It.set(-1,0,0,0,1,0,0,0,1);function Lt(e,t,n,r,i,a){let o=new X(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new Ct(new gt(1,1,1),new st({name:`BackgroundCubeMaterial`,uniforms:D(Nt.backgroundCube.uniforms),vertexShader:Nt.backgroundCube.vertexShader,fragmentShader:Nt.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Ft.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(It),l.material.toneMapped=Pe.getTransfer(i.colorSpace)!==I,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new Ct(new R(2,2),new st({name:`BackgroundMaterial`,uniforms:D(Nt.background.uniforms),vertexShader:Nt.background.vertexShader,fragmentShader:Nt.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Pe.getTransfer(i.colorSpace)!==I,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(Pt,ue(e)),n.buffers.color.setClear(Pt.r,Pt.g,Pt.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function Rt(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function zt(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function Bt(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(V(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&V(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&V(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function Vt(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Ee,s=new G,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Ht=class extends we{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new xt(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new gt(5,5,5),i=new st({name:`CubemapFromEquirect`,uniforms:D(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Ct(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=at),new xe(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},Ut=256,Wt=3,Gt=20,Kt=256,qt=16,Jt=3,Yt=new Y,Xt=new X,Zt=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new xe(1,10,null),this._boxMesh=new Ct(new gt(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Yt}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Xt));let h=new xe(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=an(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=rn(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Ut,Xe(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?Ut:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Qt(e,!1,!1),n=Math.log2(e)-Wt;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Qt(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=an()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=rn()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=en(),this._integrationMaterial=tn());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/qt);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-Jt)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(Kt*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=nn());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function Qt(e,t,n){return new Ht(e,{minFilter:rt,generateMipmaps:t,type:ie,colorSpace:Ge,depthBuffer:n})}function $t(e,t,n){return new st({name:e,uniforms:t,vertexShader:Z.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function en(){return $t(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Kt}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function tn(){return $t(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:qt}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function nn(){return $t(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Gt}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function rn(){return $t(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function an(){return $t(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function on(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new Ht(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Zt(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Zt(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function sn(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&ye(`WebGLRenderer: `+e+` extension not supported.`),t}}}function cn(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?_t:tt)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function ln(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function un(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:x(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function dn(e,t,n){let r=new WeakMap,i=new Se;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new fe(h,p,m,u);g.type=L,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new Fe(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function fn(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var pn={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function mn(e,t,n,r,i,a){let o=new we(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new Ve;u.setAttribute(`position`,new Te([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new Te([0,2,0,0,2,0],2));let d=new le({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Ct(u,d),p=new be(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new we(t,n,{type:ie,depthBuffer:!1,stencilBuffer:!1}),c=new we(t,n,{type:ie,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new W(t,n),a===!0&&(l.format=se,l.type=nt)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},Pe.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=pn[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var hn=new Ne,gn=new W(1,1),_n=new w(1),vn=new fe,yn=new E,bn=new xt,xn=[],Sn=[],Cn=new Float32Array(16),wn=new Float32Array(9),Tn=new Float32Array(4);function En(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=xn[i];if(a===void 0&&(a=new Float32Array(i),xn[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function Dn(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function On(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function kn(e,t){let n=Sn[t];n===void 0&&(n=new Int32Array(t),Sn[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function An(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function jn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Dn(n,t))return;e.uniform2fv(this.addr,t),On(n,t)}}function Mn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(Dn(n,t))return;e.uniform3fv(this.addr,t),On(n,t)}}function Nn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Dn(n,t))return;e.uniform4fv(this.addr,t),On(n,t)}}function Pn(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Dn(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),On(n,t)}else{if(Dn(n,r))return;Tn.set(r),e.uniformMatrix2fv(this.addr,!1,Tn),On(n,r)}}function Fn(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Dn(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),On(n,t)}else{if(Dn(n,r))return;wn.set(r),e.uniformMatrix3fv(this.addr,!1,wn),On(n,r)}}function In(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Dn(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),On(n,t)}else{if(Dn(n,r))return;Cn.set(r),e.uniformMatrix4fv(this.addr,!1,Cn),On(n,r)}}function Ln(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Rn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Dn(n,t))return;e.uniform2iv(this.addr,t),On(n,t)}}function zn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Dn(n,t))return;e.uniform3iv(this.addr,t),On(n,t)}}function Bn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Dn(n,t))return;e.uniform4iv(this.addr,t),On(n,t)}}function Vn(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Hn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Dn(n,t))return;e.uniform2uiv(this.addr,t),On(n,t)}}function Un(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Dn(n,t))return;e.uniform3uiv(this.addr,t),On(n,t)}}function Wn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Dn(n,t))return;e.uniform4uiv(this.addr,t),On(n,t)}}function Gn(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Kn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?Gn(gn):hn,n.setTexture2D(t||a,i)}function qn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||yn,i)}function Jn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?Gn(_n):bn,n.setTextureCube(t||a,i)}function Yn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||vn,i)}function Xn(e){switch(e){case 5126:return An;case 35664:return jn;case 35665:return Mn;case 35666:return Nn;case 35674:return Pn;case 35675:return Fn;case 35676:return In;case 5124:case 35670:return Ln;case 35667:case 35671:return Rn;case 35668:case 35672:return zn;case 35669:case 35673:return Bn;case 5125:return Vn;case 36294:return Hn;case 36295:return Un;case 36296:return Wn;case 35678:case 36198:case 36298:case 36306:case 35682:return Kn;case 35679:case 36299:case 36307:return qn;case 35680:case 36300:case 36308:case 36293:return Jn;case 36289:case 36303:case 36311:case 36292:return Yn}}function Zn(e,t){e.uniform1fv(this.addr,t)}function Qn(e,t){let n=En(t,this.size,2);e.uniform2fv(this.addr,n)}function $n(e,t){let n=En(t,this.size,3);e.uniform3fv(this.addr,n)}function er(e,t){let n=En(t,this.size,4);e.uniform4fv(this.addr,n)}function tr(e,t){let n=En(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function nr(e,t){let n=En(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function rr(e,t){let n=En(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function ir(e,t){e.uniform1iv(this.addr,t)}function ar(e,t){e.uniform2iv(this.addr,t)}function or(e,t){e.uniform3iv(this.addr,t)}function sr(e,t){e.uniform4iv(this.addr,t)}function cr(e,t){e.uniform1uiv(this.addr,t)}function lr(e,t){e.uniform2uiv(this.addr,t)}function ur(e,t){e.uniform3uiv(this.addr,t)}function dr(e,t){e.uniform4uiv(this.addr,t)}function fr(e,t,n){let r=this.cache,i=t.length,a=kn(n,i);Dn(r,a)||(e.uniform1iv(this.addr,a),On(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Gn(gn):hn;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function pr(e,t,n){let r=this.cache,i=t.length,a=kn(n,i);Dn(r,a)||(e.uniform1iv(this.addr,a),On(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||yn,a[e])}function mr(e,t,n){let r=this.cache,i=t.length,a=kn(n,i);Dn(r,a)||(e.uniform1iv(this.addr,a),On(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?Gn(_n):bn;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function hr(e,t,n){let r=this.cache,i=t.length,a=kn(n,i);Dn(r,a)||(e.uniform1iv(this.addr,a),On(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||vn,a[e])}function gr(e){switch(e){case 5126:return Zn;case 35664:return Qn;case 35665:return $n;case 35666:return er;case 35674:return tr;case 35675:return nr;case 35676:return rr;case 5124:case 35670:return ir;case 35667:case 35671:return ar;case 35668:case 35672:return or;case 35669:case 35673:return sr;case 5125:return cr;case 36294:return lr;case 36295:return ur;case 36296:return dr;case 35678:case 36198:case 36298:case 36306:case 35682:return fr;case 35679:case 36299:case 36307:return pr;case 35680:case 36300:case 36308:case 36293:return mr;case 36289:case 36303:case 36311:case 36292:return hr}}var _r=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Xn(t.type)}},vr=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=gr(t.type)}},yr=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},br=/(\w+)(\])?(\[|\.)?/g;function xr(e,t){e.seq.push(t),e.map[t.id]=t}function Sr(e,t,n){let r=e.name,i=r.length;for(br.lastIndex=0;;){let a=br.exec(r),o=br.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){xr(n,l===void 0?new _r(s,e,t):new vr(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new yr(s),xr(n,e)),n=e}}}var Cr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Sr(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function wr(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Tr=37297,Er=0;function Dr(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var Or=new G;function kr(e){Pe._getMatrix(Or,Pe.workingColorSpace,e);let t=`mat3( ${Or.elements.map(e=>e.toFixed(4))} )`;switch(Pe.getTransfer(e)){case J:return[t,`LinearTransferOETF`];case I:return[t,`sRGBTransferOETF`];default:return V(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Ar(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+Dr(e.getShaderSource(t),r)}return i}function jr(e,t){let n=kr(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var Mr={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function Nr(e,t){let n=Mr[t];return n===void 0?(V(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var Pr=new Y;function Fr(){return Pe.getLuminanceCoefficients(Pr),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${Pr.x.toFixed(4)}, ${Pr.y.toFixed(4)}, ${Pr.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Ir(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(zr).join(`
`)}function Lr(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Rr(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function zr(e){return e!==``}function Br(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Vr(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Hr=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ur(e){return e.replace(Hr,Wr)}function Wr(e,t){let n=Z[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return Ur(n)}var Gr=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Kr(e){return e.replace(Gr,qr)}function qr(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Jr(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var Yr={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Xr(e){return Yr[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Zr={302:`ENVMAP_MODE_REFRACTION`};function Qr(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Zr[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var $r={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function ei(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:$r[e.combine]||`ENVMAP_BLENDING_NONE`}function ti(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Xr(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=Qr(n),d=ei(n),f=Ir(n),p=Lr(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(zr).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(zr).join(`
`),g.length>0&&(g+=`
`)):(h=[Jr(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(zr).join(`
`),g=[Jr(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Z.tonemapping_pars_fragment,n.toneMapping===0?``:Nr(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Z.colorspace_pars_fragment,jr(`linearToOutputTexel`,n.outputColorSpace),Fr(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(zr).join(`
`)),o=Ur(o),o=Br(o,n),o=Vr(o,n),s=Ur(s),s=Br(s,n),s=Vr(s,n),o=Kr(o),s=Kr(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=wr(i,i.VERTEX_SHADER,v),S=wr(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,S),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(S)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,S);else{let e=Ar(i,b,`vertex`),n=Ar(i,S,`fragment`);x(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):V(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(S),w=new Cr(i,m),T=Rr(i,m)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(m,Tr)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Er++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=S,this}var ni=0,ri=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new ii(e),t.set(e,n)),n}},ii=class{constructor(e){this.id=ni++,this.code=e,this.usedTimes=0}};function ai(e){return e===1030||e===37490||e===36285}function oi(e,t,n,r,i,a){let o=new ft,s=new ri,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&V(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=Nt[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,P=!!i.map,F=!!i.matcap,I=!!b,L=I&&b.isPMREMTexture===!0,R=!!i.aoMap,ee=!!i.lightMap,te=!!i.bumpMap&&i.wireframe===!1,ne=!!i.normalMap,re=!!i.displacementMap,ie=!!i.emissiveMap,z=!!i.metalnessMap,ae=!!i.roughnessMap,B=i.anisotropy>0,oe=i.clearcoat>0,se=i.diffuseRoughness>0,H=i.dispersion>0,U=i.retroreflectivity>0,ce=i.iridescence>0,W=i.sheen>0,le=i.transmission>0,ue=B&&!!i.anisotropyMap,de=oe&&!!i.clearcoatMap,fe=oe&&!!i.clearcoatNormalMap,pe=oe&&!!i.clearcoatRoughnessMap,me=se&&!!i.diffuseRoughnessMap,he=ce&&!!i.iridescenceMap,ge=ce&&!!i.iridescenceThicknessMap,_e=W&&!!i.sheenColorMap,ve=W&&!!i.sheenRoughnessMap,ye=!!i.specularMap,be=!!i.specularColorMap,xe=!!i.specularIntensityMap,Se=le&&!!i.transmissionMap,G=le&&!!i.thicknessMap,Ce=!!i.gradientMap,we=!!i.alphaMap,K=i.alphaTest>0,Te=!!i.alphaHash,Ee=!!i.extensions,De=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(De=e.toneMapping);let Oe=L?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,ke={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Pe.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:P,matcap:F,envMap:I,envMapMode:I&&b.mapping,envMapPMREM:L,envMapMaxLod:L?Oe.length-1:null,envMapSize:L?Oe[0].width:null,aoMap:R,lightMap:ee,bumpMap:te,normalMap:ne,displacementMap:re,emissiveMap:ie,normalMapObjectSpace:ne&&i.normalMapType===1,normalMapTangentSpace:ne&&i.normalMapType===0,packedNormalMap:ne&&i.normalMapType===0&&ai(i.normalMap.format),metalnessMap:z,roughnessMap:ae,anisotropy:B,anisotropyMap:ue,clearcoat:oe,clearcoatMap:de,clearcoatNormalMap:fe,clearcoatRoughnessMap:pe,diffuseRoughness:se,diffuseRoughnessMap:me,dispersion:H,retroreflection:U,iridescence:ce,iridescenceMap:he,iridescenceThicknessMap:ge,sheen:W,sheenColorMap:_e,sheenRoughnessMap:ve,specularMap:ye,specularColorMap:be,specularIntensityMap:xe,transmission:le,transmissionMap:Se,thicknessMap:G,gradientMap:Ce,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:we,alphaTest:K,alphaHash:Te,combine:i.combine,mapUv:P&&p(i.map.channel),aoMapUv:R&&p(i.aoMap.channel),lightMapUv:ee&&p(i.lightMap.channel),bumpMapUv:te&&p(i.bumpMap.channel),normalMapUv:ne&&p(i.normalMap.channel),displacementMapUv:re&&p(i.displacementMap.channel),emissiveMapUv:ie&&p(i.emissiveMap.channel),metalnessMapUv:z&&p(i.metalnessMap.channel),roughnessMapUv:ae&&p(i.roughnessMap.channel),anisotropyMapUv:ue&&p(i.anisotropyMap.channel),clearcoatMapUv:de&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:fe&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:pe&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:me&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:he&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:ge&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:_e&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:ve&&p(i.sheenRoughnessMap.channel),specularMapUv:ye&&p(i.specularMap.channel),specularColorMapUv:be&&p(i.specularColorMap.channel),specularIntensityMapUv:xe&&p(i.specularIntensityMap.channel),transmissionMapUv:Se&&p(i.transmissionMap.channel),thicknessMapUv:G&&p(i.thicknessMap.channel),alphaMapUv:we&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(ne||B),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(P||we),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&ne===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:De,decodeVideoTexture:P&&i.map.isVideoTexture===!0&&Pe.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ie&&i.emissiveMap.isVideoTexture===!0&&Pe.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Ee&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Ee&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return ke.vertexUv1s=c.has(1),ke.vertexUv2s=c.has(2),ke.vertexUv3s=c.has(3),c.clear(),ke}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=Nt[t];n=Re.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new ti(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function si(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function ci(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function li(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function ui(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||ci),r.length>1&&r.sort(t||li),i.length>1&&i.sort(t||li)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function di(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new ui,e.set(t,[i])):n>=r.length?(i=new ui,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function fi(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new Y,color:new X};break;case`SpotLight`:n={position:new Y,direction:new Y,color:new X,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new Y,color:new X,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new Y,skyColor:new X,groundColor:new X};break;case`RectAreaLight`:n={color:new X,position:new Y,halfWidth:new Y,halfHeight:new Y}}return e[t.id]=n,n}}}function pi(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var mi=0;function hi(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function gi(e){let t=new fi,n=pi(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new Y);let i=new Y,a=new T,o=new T;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(hi);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Q.LTC_FLOAT_1,r.rectAreaLTC2=Q.LTC_FLOAT_2):(r.rectAreaLTC1=Q.LTC_HALF_1,r.rectAreaLTC2=Q.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=mi++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function _i(e){let t=new gi(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function vi(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new _i(e),t.set(n,[a])):r>=i.length?(a=new _i(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var yi=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,bi=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,xi=[new Y(1,0,0),new Y(-1,0,0),new Y(0,1,0),new Y(0,-1,0),new Y(0,0,1),new Y(0,0,-1)],Si=[new Y(0,-1,0),new Y(0,-1,0),new Y(0,0,1),new Y(0,0,-1),new Y(0,-1,0),new Y(0,-1,0)],Ci=new T,wi=new Y,Ti=new Y;function Ei(e,t,n){let r=new De,i=new Fe,a=new Fe,o=new Se,s=new j,c=new O,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new st({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Fe},radius:{value:4}},vertexShader:yi,fragmentShader:bi}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new Ve;m.setAttribute(`position`,new Le(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new Ct(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(V(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){V(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){V(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new we(i.x,i.y,{format:Ye,type:ie,minFilter:at,magFilter:at,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new W(i.x,i.y,L),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=Je,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=ce,d.map.depthTexture.magFilter=ce}else l.isPointLight?(d.map=new Ht(i.x),d.map.depthTexture=new w(i.x,We)):(d.map=new we(i.x,i.y),d.map.depthTexture=new W(i.x,i.y,We)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=Je,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=at,d.map.depthTexture.magFilter=at):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=ce,d.map.depthTexture.magFilter=ce);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),wi.setFromMatrixPosition(l.matrixWorld),e.position.copy(wi),Ti.copy(e.position),Ti.add(xi[t]),e.up.copy(Si[t]),e.lookAt(Ti),e.updateMatrixWorld(),n.makeTranslation(-wi.x,-wi.y,-wi.z),Ci.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(Ci,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new we(i.x,i.y,{format:Ye,type:ie}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function Di(e,t){function n(){let t=!1,n=new Se,r=null,i=new Se(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ae(e.DEPTH_TEST):B(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=ve[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ae(e.STENCIL_TEST):B(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,S=null,C=null,w=null,T=new X(0,0,0),E=0,D=!1,O=null,k=null,A=null,j=null,M=null,N=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),P=!1,F=0,I=e.getParameter(e.VERSION);I.indexOf(`WebGL`)===-1?I.indexOf(`OpenGL ES`)!==-1&&(F=parseFloat(/^OpenGL ES (\d)/.exec(I)[1]),P=F>=2):(F=parseFloat(/^WebGL (\d)/.exec(I)[1]),P=F>=1);let L=null,R={},ee=e.getParameter(e.SCISSOR_BOX),te=e.getParameter(e.VIEWPORT),ne=new Se().fromArray(ee),re=new Se().fromArray(te);function ie(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let z={};z[e.TEXTURE_2D]=ie(e.TEXTURE_2D,e.TEXTURE_2D,1),z[e.TEXTURE_CUBE_MAP]=ie(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),z[e.TEXTURE_2D_ARRAY]=ie(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),z[e.TEXTURE_3D]=ie(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),ae(e.DEPTH_TEST),o.setFunc(3),le(!1),ue(1),ae(e.CULL_FACE),ce(0);function ae(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function B(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function oe(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function V(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function se(t){return h!==t&&(e.useProgram(t),h=t,!0)}let H={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};H[103]=e.MIN,H[104]=e.MAX;let U={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ce(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(B(e.BLEND),g=!1);else if(g===!1&&(ae(e.BLEND),g=!0),t!==5){if(t!==_||u!==D){if((v!==100||S!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,S=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:x(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:x(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:x(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:x(`WebGLState: Invalid blending: `,t)}y=null,b=null,C=null,w=null,T.set(0,0,0),E=0,_=t,D=u}}else a||=n,o||=r,s||=i,(n!==v||a!==S)&&(e.blendEquationSeparate(H[n],H[a]),v=n,S=a),(r!==y||i!==b||o!==C||s!==w)&&(e.blendFuncSeparate(U[r],U[i],U[o],U[s]),y=r,b=i,C=o,w=s),(c.equals(T)===!1||l!==E)&&(e.blendColor(c.r,c.g,c.b,l),T.copy(c),E=l),_=t,D=!1}function W(t,n){t.side===2?B(e.CULL_FACE):ae(e.CULL_FACE);let r=t.side===1;n&&(r=!r),le(r),t.blending===1&&t.transparent===!1?ce(0):ce(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),fe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ae(e.SAMPLE_ALPHA_TO_COVERAGE):B(e.SAMPLE_ALPHA_TO_COVERAGE)}function le(t){O!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),O=t)}function ue(t){t===0?B(e.CULL_FACE):(ae(e.CULL_FACE),t!==k&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),k=t}function de(t){t!==A&&(P&&e.lineWidth(t),A=t)}function fe(t,n,r){t?(ae(e.POLYGON_OFFSET_FILL),(j!==n||M!==r)&&(j=n,M=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):B(e.POLYGON_OFFSET_FILL)}function pe(t){t?ae(e.SCISSOR_TEST):B(e.SCISSOR_TEST)}function me(t){t===void 0&&(t=e.TEXTURE0+N-1),L!==t&&(e.activeTexture(t),L=t)}function he(t,n,r){r===void 0&&(r=L===null?e.TEXTURE0+N-1:L);let i=R[r];i===void 0&&(i={type:void 0,texture:void 0},R[r]=i),(i.type!==t||i.texture!==n)&&(L!==r&&(e.activeTexture(r),L=r),e.bindTexture(t,n||z[t]),i.type=t,i.texture=n)}function ge(){let t=R[L];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function _e(){try{e.compressedTexImage2D(...arguments)}catch(e){x(`WebGLState:`,e)}}function ye(){try{e.compressedTexImage3D(...arguments)}catch(e){x(`WebGLState:`,e)}}function be(){try{e.texSubImage2D(...arguments)}catch(e){x(`WebGLState:`,e)}}function xe(){try{e.texSubImage3D(...arguments)}catch(e){x(`WebGLState:`,e)}}function G(){try{e.compressedTexSubImage2D(...arguments)}catch(e){x(`WebGLState:`,e)}}function Ce(){try{e.compressedTexSubImage3D(...arguments)}catch(e){x(`WebGLState:`,e)}}function we(){try{e.texStorage2D(...arguments)}catch(e){x(`WebGLState:`,e)}}function K(){try{e.texStorage3D(...arguments)}catch(e){x(`WebGLState:`,e)}}function Te(){try{e.texImage2D(...arguments)}catch(e){x(`WebGLState:`,e)}}function Ee(){try{e.texImage3D(...arguments)}catch(e){x(`WebGLState:`,e)}}function De(t){return d[t]===void 0?e.getParameter(t):d[t]}function Oe(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function ke(t){ne.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ne.copy(t))}function q(t){re.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),re.copy(t))}function Ae(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function je(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function J(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},L=null,R={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,S=null,C=null,w=null,T=new X(0,0,0),E=0,D=!1,O=null,k=null,A=null,j=null,M=null,ne.set(0,0,e.canvas.width,e.canvas.height),re.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:ae,disable:B,bindFramebuffer:oe,drawBuffers:V,useProgram:se,setBlending:ce,setMaterial:W,setFlipSided:le,setCullFace:ue,setLineWidth:de,setPolygonOffset:fe,setScissorTest:pe,activeTexture:me,bindTexture:he,unbindTexture:ge,compressedTexImage2D:_e,compressedTexImage3D:ye,texImage2D:Te,texImage3D:Ee,pixelStorei:Oe,getParameter:De,updateUBOMapping:Ae,uniformBlockBinding:je,texStorage2D:we,texStorage3D:K,texSubImage2D:be,texSubImage3D:xe,compressedTexSubImage2D:G,compressedTexSubImage3D:Ce,scissor:ke,viewport:q,reset:J}}function Oi(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Fe,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):$e(`canvas`)}function v(e,t,n){let r=1,i=ye(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),V(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&V(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function S(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function C(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];V(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||V(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?J:Pe.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function w(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,V(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function T(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function E(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function D(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function O(e){A(e.target)}function k(e){j(e.target)}function A(e){e.removeEventListener(`dispose`,O),D(e),M(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function j(e){e.removeEventListener(`dispose`,k),D(e),P(e)}function M(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&N(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function N(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function P(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&A(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let F=0;function I(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function L(t,i){let a=r.get(t);if(t.isVideoTexture&&_e(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)V(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)V(`WebGLRenderer: Texture marked for update but image is incomplete`);else{B(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function R(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?H(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let ee={[oe]:e.REPEAT,[yt]:e.CLAMP_TO_EDGE,[Ze]:e.MIRRORED_REPEAT},te={[ce]:e.NEAREST,[ge]:e.NEAREST_MIPMAP_NEAREST,[de]:e.NEAREST_MIPMAP_LINEAR,[at]:e.LINEAR,[qe]:e.LINEAR_MIPMAP_NEAREST,[rt]:e.LINEAR_MIPMAP_LINEAR},ne={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function re(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&V(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,ee[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ee[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ee[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,te[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,te[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ne[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ie(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,O),E(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=I(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&N(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function z(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ae(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=z(n.start,r.width,4),c=z(t.start,r.width,4);n.start<=i+1&&a===c&&z(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function B(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ie(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=Pe.getPrimaries(Pe.workingColorSpace),r=o.colorSpace===``?null:Pe.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=ve(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=C(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);re(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,S=u.dataReady,E=T(o,t);if(o.isDepthTexture)m=w(o.format===se,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?S&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),S&&ae(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(S){if(o.layerUpdates.size>0){let t=U(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else V(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?S&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?S&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?V(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?S&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),S){if(o.layerUpdates.size>0){let i=U(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),S&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=ye(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?S&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=ye(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}S&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function H(t,o,s){if(o.image.length!==6)return;let c=ie(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=Pe.getPrimaries(Pe.workingColorSpace),r=o.colorSpace===``?null:Pe.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=ve(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=C(o.internalFormat,g,_,o.normalized,o.colorSpace),S=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=T(o,h);re(e.TEXTURE_CUBE_MAP,o);let k;if(o.isDepthTexture){if(x=w(o.format===se,o.type),E){if(S)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){S&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?S?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?V(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):S?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,S&&E){k.length>0&&O++;let t=ye(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){S?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;S?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{S?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];S?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function W(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=C(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),he(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,me(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function le(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=w(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;he(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,me(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,me(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=C(o.internalFormat,c,l,o.normalized,o.colorSpace);he(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,me(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,me(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ue(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?R(i.depthTexture,0):L(i.depthTexture,0);let u=c.__webglTexture,d=me(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)he(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)he(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function fe(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)ue(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?ue(i.__webglFramebuffer[0],t,0):ue(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),le(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),le(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let pe=[];function me(e){return Math.min(i.maxSamples,e.samples)}function he(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function _e(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function ve(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Pe.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&V(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):x(`WebGLTextures: Unsupported texture color space:`,n)),t}function ye(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=F;return e>=i.maxTextures&&V(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),F+=1,e},this.resetTextureUnits=function(){F=0},this.getTextureUnits=function(){return F},this.setTextureUnits=function(e){F=e},this.setTexture2D=L,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?B(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?B(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=R,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&W(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&fe(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,k),E(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&he(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=C(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=me(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),le(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),re(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)W(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else W(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),re(c,a),W(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),re(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)W(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else W(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&fe(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=S(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(he(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(pe.length=0,pe.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&pe.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,pe))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=fe,this.setupFrameBufferTexture=W,this.useMultisampledRTT=he,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?j(t):A(t))}m.clear(),d.clear()}}function ki(e,t){function n(n,r=``){let i,a=Pe.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var Ai=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ji=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Mi=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new _e(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new st({vertexShader:Ai,fragmentShader:ji,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ct(new R(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ni=class extends B{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new Mi,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new Fe,w=null,T=null,E=new C;E.viewport=new Se;let D=new C;D.viewport=new Se;let O=[E,D],k=new ut,j=null,M=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new A,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new A,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new A,b[e]=t),t.getHandSpace()};function N(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function P(){r.removeEventListener(`select`,N),r.removeEventListener(`selectstart`,N),r.removeEventListener(`selectend`,N),r.removeEventListener(`squeeze`,N),r.removeEventListener(`squeezestart`,N),r.removeEventListener(`squeezeend`,N),r.removeEventListener(`end`,P),r.removeEventListener(`inputsourceschange`,F);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}j=null,M=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,te.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(S.width,S.height,!1),T!==null){let e=T.camera;e.fov=T.fov,e.zoom=T.zoom,e.updateProjectionMatrix(),T=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&V(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&V(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,N),r.addEventListener(`selectstart`,N),r.addEventListener(`selectend`,N),r.addEventListener(`squeeze`,N),r.addEventListener(`squeezestart`,N),r.addEventListener(`squeezeend`,N),r.addEventListener(`end`,P),r.addEventListener(`inputsourceschange`,F),_.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?se:Je,a=_.stencil?nt:We);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new we(d.textureWidth,d.textureHeight,{format:ze,type:He,depthTexture:new W(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new we(f.framebufferWidth,f.framebufferHeight,{format:ze,type:He,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),te.setContext(r),te.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function F(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function I(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),k.near=D.near=E.near=t,k.far=D.far=E.far=n,(j!==k.near||M!==k.far)&&(r.updateRenderState({depthNear:k.near,depthFar:k.far}),j=k.near,M=k.far),k.layers.mask=e.layers.mask|6,E.layers.mask=k.layers.mask&-5,D.layers.mask=k.layers.mask&-3;let i=e.parent,a=k.cameras;I(k,i);for(let e=0;e<a.length;e++)I(a[e],i);k.projectionMatrix.copy(E.projectionMatrix),k.projectionMatrixInverse.copy(E.projectionMatrixInverse),T===null&&e.isPerspectiveCamera&&(T={camera:e,fov:e.fov,zoom:e.zoom}),L(e,k,i)};function L(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ke*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return k},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(k)},this.getCameraTexture=function(e){return g[e]};let R=null;function ee(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==k.cameras.length&&(k.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=O[n];o===void 0&&(o=new C,o.layers.enable(n),o.viewport=new Se,O[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(k.matrix.copy(o.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),i===!0&&k.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new _e,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}R&&R(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let te=new jt;te.setAnimationLoop(ee),this.setAnimationLoop=function(e){R=e},this.dispose=function(){}}},Pi=new T,Fi=new G;Fi.set(-1,0,0,0,1,0,0,0,1);function Ii(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,ue(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(Pi.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(Fi),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function Li(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=h(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?V(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):V(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var Ri=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),zi=null;function Bi(){return zi===null&&(zi=new Qe(Ri,16,16,Ye,ie),zi.name=`DFG_LUT`,zi.minFilter=at,zi.magFilter=at,zi.wrapS=yt,zi.wrapT=yt,zi.generateMipmaps=!1,zi.needsUpdate=!0),zi}var Vi=class{constructor(e={}){let{canvas:t=pe(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=He}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([mt,H,te]),g=new Set([He,We,Et,nt,je,bt]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,S=null,C=[],w=[],E=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let D=this,O=!1,k=null,A=null,j=null,M=null;this._outputColorSpace=Oe;let N=0,P=0,I=null,L=-1,R=null,ee=new Se,re=new Se,z=null,ae=new X(0),B=0,oe=t.width,se=t.height,U=1,ce=null,W=null,le=new Se(0,0,oe,se),ue=new Se(0,0,oe,se),de=!1,fe=new De,me=new F,ge=!1,_e=!1,ve=new T,ye=new Y,be=new Se,xe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},G=!1;function Ce(){return I===null?U:1}let K=n;function Te(e,n){return t.getContext(e,n)}let Ee,ke,q,Ae,J,Me,Ne,Fe,Ie,Le,Re,ze,Be,Ve,Ue,Ge,Ke,qe,Je,Ye,Xe,Ze,Qe;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,tt,!1),t.addEventListener(`webglcontextrestored`,it,!1),t.addEventListener(`webglcontextcreationerror`,at,!1),K===null){let t=`webgl2`;if(K=Te(t,e),K===null)throw Te(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}$e()}catch(e){throw t.removeEventListener(`webglcontextlost`,tt,!1),t.removeEventListener(`webglcontextrestored`,it,!1),t.removeEventListener(`webglcontextcreationerror`,at,!1),x(`WebGLRenderer: `+e.message),e}function $e(){Ee=new sn(K),Ee.init(),Xe=new ki(K,Ee),ke=new Bt(K,Ee,e,Xe),q=new Di(K,Ee),ke.reversedDepthBuffer&&d&&q.buffers.depth.setReversed(!0),A=K.createFramebuffer(),j=K.createFramebuffer(),M=K.createFramebuffer(),Ae=new un(K),J=new si,Me=new Oi(K,Ee,q,J,ke,Xe,Ae),Ne=new on(D),Fe=new Mt(K),Ze=new Rt(K,Fe),Ie=new cn(K,Fe,Ae,Ze),Le=new fn(K,Ie,Fe,Ze,Ae),qe=new dn(K,ke,Me),Ue=new Vt(J),Re=new oi(D,Ne,Ee,ke,Ze,Ue),ze=new Ii(D,J),Be=new di,Ve=new vi(Ee),Ke=new Lt(D,Ne,q,Le,p,s),Ge=new Ei(D,Le,ke),Qe=new Li(K,Ae,ke,q),Je=new zt(K,Ee,Ae),Ye=new ln(K,Ee,Ae),Ae.programs=Re.programs,D.capabilities=ke,D.extensions=Ee,D.properties=J,D.renderLists=Be,D.shadowMap=Ge,D.state=q,D.info=Ae}m!==1009&&(E=new mn(m,t.width,t.height,o,r,i));let et=new Ni(D,K);this.xr=et,this.getContext=function(){return K},this.getContextAttributes=function(){return K.getContextAttributes()},this.forceContextLoss=function(){let e=Ee.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Ee.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return U},this.setPixelRatio=function(e){e!==void 0&&(U=e,this.setSize(oe,se,!1))},this.getSize=function(e){return e.set(oe,se)},this.setSize=function(e,n,r=!0){et.isPresenting?V(`WebGLRenderer: Can't change size while VR device is presenting.`):(oe=e,se=n,t.width=Math.floor(e*U),t.height=Math.floor(n*U),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),E!==null&&E.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(oe*U,se*U).floor()},this.setDrawingBufferSize=function(e,n,r){oe=e,se=n,U=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)x(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){V(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}E.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ee)},this.getViewport=function(e){return e.copy(le)},this.setViewport=function(e,t,n,r){e.isVector4?le.set(e.x,e.y,e.z,e.w):le.set(e,t,n,r),q.viewport(ee.copy(le).multiplyScalar(Ce()).round())},this.getScissor=function(e){return e.copy(ue)},this.setScissor=function(e,t,n,r){e.isVector4?ue.set(e.x,e.y,e.z,e.w):ue.set(e,t,n,r),q.scissor(re.copy(ue).multiplyScalar(Ce()).round())},this.getScissorTest=function(){return de},this.setScissorTest=function(e){q.setScissorTest(de=e)},this.setOpaqueSort=function(e){ce=e},this.setTransparentSort=function(e){W=e},this.getClearColor=function(e){return e.copy(Ke.getClearColor())},this.setClearColor=function(){Ke.setClearColor(...arguments)},this.getClearAlpha=function(){return Ke.getClearAlpha()},this.setClearAlpha=function(){Ke.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(I!==null){let t=I.texture.format;e=h.has(t)}if(e){let e=I.texture.type,t=g.has(e),n=Ke.getClearColor(),r=Ke.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,K.clearBufferuiv(K.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,K.clearBufferiv(K.COLOR,0,v))}else r|=K.COLOR_BUFFER_BIT}t&&(r|=K.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=K.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&K.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),k=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,tt,!1),t.removeEventListener(`webglcontextrestored`,it,!1),t.removeEventListener(`webglcontextcreationerror`,at,!1),Ke.dispose(),Be.dispose(),Ve.dispose(),Me.dispose(),J.dispose(),Ne.dispose(),Le.dispose(),Ie.dispose(),Ze.dispose(),Qe.dispose(),Re.dispose(),et.dispose(),et.removeEventListener(`sessionstart`,ft),et.removeEventListener(`sessionend`,pt),ht.stop()};function tt(e){e.preventDefault(),he(`WebGLRenderer: Context Lost.`),O=!0}function it(){he(`WebGLRenderer: Context Restored.`),O=!1;let e=Ae.autoReset,t=Ge.enabled,n=Ge.autoUpdate,r=Ge.needsUpdate,i=Ge.type;$e(),Ae.autoReset=e,Ge.enabled=t,Ge.autoUpdate=n,Ge.needsUpdate=r,Ge.type=i}function at(e){x(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function ot(e){let t=e.target;t.removeEventListener(`dispose`,ot),st(t)}function st(e){ct(e),J.remove(e)}function ct(e){let t=J.get(e).programs;t!==void 0&&(t.forEach(function(e){Re.releaseProgram(e)}),e.isShaderMaterial&&Re.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=xe);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=kt(e,t,n,r,i);q.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Ie.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;Ze.setup(i,r,s,n,c);let h,g=Je;if(c!==null&&(h=Fe.get(c),g=Ye,g.setIndex(h)),i.isMesh)r.wireframe===!0?(q.setLineWidth(r.wireframeLinewidth*Ce()),g.setMode(K.LINES)):g.setMode(K.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),q.setLineWidth(e*Ce()),i.isLineSegments?g.setMode(K.LINES):i.isLineLoop?g.setMode(K.LINE_LOOP):g.setMode(K.LINE_STRIP)}else i.isPoints?g.setMode(K.POINTS):i.isSprite&&g.setMode(K.TRIANGLES);if(i.isBatchedMesh){if(Ee.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Fe.get(c).bytesPerElement:1,o=J.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(K,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function lt(e,t,n,r){k!==null&&e.isNodeMaterial&&k.setObject(r,e),ge===!0&&Ue.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,wt(e,t,r),e.side=0,e.needsUpdate=!0,wt(e,t,r),e.side=2):wt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),k!==null&&k.renderStart(e,t,n),S=Ve.get(n),S.init(t),w.push(S),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(S.pushLight(e),e.castShadow&&S.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(S.pushLight(e),e.castShadow&&S.pushShadow(e))}),S.setupLights(),k!==null&&k.updateLights(S.state.lightsArray),_e=this.localClippingEnabled,ge=Ue.init(this.clippingPlanes,_e),ge===!0&&Ue.setGlobalState(this.clippingPlanes,t),k!==null&&Ge.render(S.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];lt(o,n,t,e),r.add(o)}else lt(i,n,t,e),r.add(i)}}),S=w.pop(),k!==null&&k.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=J.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Ee.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let ut=null;function dt(e){ut&&ut(e)}function ft(){ht.stop()}function pt(){ht.start()}let ht=new jt;ht.setAnimationLoop(dt),typeof self<`u`&&ht.setContext(self),this.setAnimationLoop=function(e){ut=e,et.setAnimationLoop(e),e===null?ht.stop():ht.start()},et.addEventListener(`sessionstart`,ft),et.addEventListener(`sessionend`,pt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){x(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(O===!0)return;k!==null&&k.renderStart(e,t);let n=et.enabled===!0&&et.isPresenting===!0,r=E!==null&&(I===null||n)&&E.begin(D,I);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),et.enabled===!0&&et.isPresenting===!0&&(E===null||E.isCompositing()===!1)&&(et.cameraAutoUpdate===!0&&et.updateCamera(t),t=et.getCamera()),e.isScene===!0&&e.onBeforeRender(D,e,t,I),S=Ve.get(e,w.length),S.init(t),S.state.textureUnits=Me.getTextureUnits(),w.push(S),ve.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?me.setFromArrayCamera(t):fe.setFromProjectionMatrix(ve,St,t.reversedDepth),_e=this.localClippingEnabled,ge=Ue.init(this.clippingPlanes,_e),b=Be.get(e,C.length),b.init(),C.push(b),this.info.render.frame++,et.enabled===!0&&et.isPresenting===!0){let e=D.xr.getDepthSensingMesh();e!==null&&gt(e,t,-1/0,D.sortObjects)}gt(e,t,0,D.sortObjects),b.finish(),k!==null&&k.updateLights(S.state.lightsArray),D.sortObjects===!0&&b.sort(ce,W),G=et.enabled===!1||et.isPresenting===!1||et.hasDepthSensing()===!1,G&&Ke.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),ge===!0&&Ue.beginShadows();let i=S.state.shadowsArray;if(Ge.render(i,e,t),ge===!0&&Ue.endShadows(),(r&&E.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(S.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)vt(n,r,e,i[t]);G&&Ke.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];_t(b,e,n,n.viewport)}}else r.length>0&&vt(n,r,e,t),G&&Ke.render(e),_t(b,e,t)}I!==null&&P===0&&(Me.updateMultisampleRenderTarget(I),Me.updateRenderTargetMipmap(I)),r&&E.end(D),e.isScene===!0&&e.onAfterRender(D,e,t),Ze.resetDefaultState(),L=-1,R=null,w.pop(),w.length>0?(S=w[w.length-1],Me.setTextureUnits(S.state.textureUnits),ge===!0&&Ue.setGlobalState(D.clippingPlanes,S.state.camera)):S=null,C.pop(),b=C.length>0?C[C.length-1]:null,k!==null&&k.renderEnd()};function gt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)S.pushLight(e),e.castShadow&&S.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?me:fe;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&be.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ve);let i=Le.update(e),a=e.material;a.visible&&b.push(e,i,a,n,be.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?me:fe;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Le.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),be.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),be.copy(e.boundingSphere.center)),be.applyMatrix4(e.matrixWorld).applyMatrix4(ve)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,be.z,s,t)}}else a.visible&&b.push(e,i,a,n,be.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)gt(i[e],t,n,r)}function _t(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;S.setupLightsView(n),ge===!0&&Ue.setGlobalState(D.clippingPlanes,n),r&&q.viewport(ee.copy(r)),i.length>0&&yt(i,t,n),a.length>0&&yt(a,t,n),o.length>0&&yt(o,t,n),q.buffers.depth.setTest(!0),q.buffers.depth.setMask(!0),q.buffers.color.setMask(!0),q.setPolygonOffset(!1)}function vt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[r.id]===void 0){let e=Ee.has(`EXT_color_buffer_half_float`)||Ee.has(`EXT_color_buffer_float`);S.state.transmissionRenderTarget[r.id]=new we(1,1,{generateMipmaps:!0,type:e?ie:He,minFilter:rt,samples:Math.max(4,ke.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Pe.workingColorSpace})}let a=S.state.transmissionRenderTarget[r.id],o=r.viewport||ee;a.setSize(o.z*D.transmissionResolutionScale,o.w*D.transmissionResolutionScale);let s=D.getRenderTarget(),c=D.getActiveCubeFace(),l=D.getActiveMipmapLevel();D.setRenderTarget(a),D.getClearColor(ae),B=D.getClearAlpha(),B<1&&D.setClearColor(0xffffff,.5),D.clear(),G&&Ke.render(n);let u=D.toneMapping;D.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),S.setupLightsView(r),ge===!0&&Ue.setGlobalState(D.clippingPlanes,r),yt(e,n,r),Me.updateMultisampleRenderTarget(a),Me.updateRenderTargetMipmap(a),Ee.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,xt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(Me.updateMultisampleRenderTarget(a),Me.updateRenderTargetMipmap(a))}D.setRenderTarget(s,c,l),D.setClearColor(ae,B),d!==void 0&&(r.viewport=d),D.toneMapping=u}function yt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&xt(o,t,n,s,l,c)}}function xt(e,t,n,r,i,a){k!==null&&i.isNodeMaterial&&k.setObject(e,i),e.onBeforeRender(D,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(D,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,D.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,D.renderBufferDirect(n,t,r,i,e,a),i.side=2):D.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(D,t,n,r,i,a)}function Ct(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function wt(e,t,n){t.isScene!==!0&&(t=xe);let r=J.get(e),i=S.state.lights,a=S.state.shadowsArray,o=i.state.version,s=Re.getParameters(e,i.state,a,t,n,S.state.lightProbeGridArray),c=Re.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Ne.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,ot),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return Ot(e,s),d}else s.uniforms=Re.getUniforms(e),k!==null&&e.isNodeMaterial&&k.build(e,n,s),e.onBeforeCompile(s,D),d=Re.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Ue.uniform),Ot(e,s),r.needsLights=Z(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=Ct(S.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Tt(e,t,n,r,i){let a=J.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=wt(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function Dt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Cr.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Ot(e,t){let n=J.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function kt(e,t,n,r,i){t.isScene!==!0&&(t=xe),Me.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=I===null?D.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:Pe.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Ne.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(h=D.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=J.get(r),b=S.state.lights;if(ge===!0&&(_e===!0||e!==R)){let t=e===R&&r.id===L;Ue.setState(r,e,t)}let x=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?x=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Ue.numPlanes||v.numIntersection!==Ue.numIntersection)?x=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===Ct(S.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):x=!0:x=!0:(x=!0,v.__version=r.version);let w=v.currentProgram;(x===!0||C===!0)&&(w=C===!0?Tt(r,t,i,s,h):wt(r,t,i),k&&r.isNodeMaterial&&k.onUpdateProgram(r,w,v));let T=!1,E=!1,O=!1,A=w.getUniforms(),j=v.uniforms;if(q.useProgram(w.program)&&(T=!0,E=!0,O=!0),r.id!==L&&(L=r.id,E=!0),T||R!==e){q.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(K,`projectionMatrix`,e.projectionMatrix),A.setValue(K,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(K,ye.setFromMatrixPosition(e.matrixWorld)),ke.logarithmicDepthBuffer&&A.setValue(K,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(K,`isOrthographic`,e.isOrthographicCamera===!0),R!==e&&(R=e,E=!0,O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(K,`sunShadowMap`,b.state.sunShadowMap,Me),b.state.directionalShadowMap.length>0&&A.setValue(K,`directionalShadowMap`,b.state.directionalShadowMap,Me),b.state.spotShadowMap.length>0&&A.setValue(K,`spotShadowMap`,b.state.spotShadowMap,Me),b.state.pointShadowMap.length>0&&A.setValue(K,`pointShadowMap`,b.state.pointShadowMap,Me)),i.isSkinnedMesh){A.setOptional(K,i,`bindMatrix`),A.setOptional(K,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(K,`boneTexture`,e.boneTexture,Me))}i.isBatchedMesh&&(A.setOptional(K,i,`batchingTexture`),A.setValue(K,`batchingTexture`,i._matricesTexture,Me),A.setOptional(K,i,`batchingIdTexture`),A.setValue(K,`batchingIdTexture`,i._indirectTexture,Me),A.setOptional(K,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(K,`batchingColorTexture`,i._colorsTexture,Me));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&qe.update(i,n,w),(E||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(K,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=Bi()),E){if(A.setValue(K,`toneMappingExposure`,D.toneMappingExposure),v.needsLights&&At(j,O),a&&r.fog===!0&&ze.refreshFogUniforms(j,a),ze.refreshMaterialUniforms(j,r,U,se,S.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of S.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}Cr.upload(K,Dt(v),j,Me)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Cr.upload(K,Dt(v),j,Me),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(K,`center`,i.center),A.setValue(K,`modelViewMatrix`,i.modelViewMatrix),A.setValue(K,`normalMatrix`,i.normalMatrix),A.setValue(K,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];Qe.update(n,w),Qe.bind(n,w)}}return w}function At(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Z(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return N},this.getActiveMipmapLevel=function(){return P},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(e,t,n){let r=J.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),J.get(e.texture).__webglTexture=t,J.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=J.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){I=e,N=t,P=n;let r=null,i=!1,a=!1;if(e){let o=J.get(e);if(o.__useDefaultFramebuffer!==void 0){q.bindFramebuffer(K.FRAMEBUFFER,o.__webglFramebuffer),ee.copy(e.viewport),re.copy(e.scissor),z=e.scissorTest,q.viewport(ee),q.scissor(re),q.setScissorTest(z),L=-1;return}if(o.__webglFramebuffer===void 0)Me.setupRenderTarget(e);else if(o.__hasExternalTextures)Me.rebindTextures(e,J.get(e.texture).__webglTexture,J.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&J.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);Me.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=J.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&Me.useMultisampledRTT(e)===!1?J.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ee.copy(e.viewport),re.copy(e.scissor),z=e.scissorTest}else ee.copy(le).multiplyScalar(U).floor(),re.copy(ue).multiplyScalar(U).floor(),z=de;if(n!==0&&(r=A),q.bindFramebuffer(K.FRAMEBUFFER,r)&&q.drawBuffers(e,r),q.viewport(ee),q.scissor(re),q.setScissorTest(z),i){let r=J.get(e.texture);K.framebufferTexture2D(K.FRAMEBUFFER,K.COLOR_ATTACHMENT0,K.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=J.get(e.textures[t]);K.framebufferTextureLayer(K.FRAMEBUFFER,K.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=J.get(e.texture);K.framebufferTexture2D(K.FRAMEBUFFER,K.COLOR_ATTACHMENT0,K.TEXTURE_2D,t.__webglTexture,n)}L=-1};function Q(e){let t=J.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=ke.textureFormatReadable(e.format),t.__typeReadable=ke.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){x(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=J.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){q.bindFramebuffer(K.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&K.readBuffer(K.COLOR_ATTACHMENT0+s);let u=Q(o);if(u.__formatReadable===!1){x(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){x(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&K.readPixels(t,n,r,i,Xe.convert(c),Xe.convert(l),a)}finally{let e=I===null?null:J.get(I).__webglFramebuffer;q.bindFramebuffer(K.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=J.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){q.bindFramebuffer(K.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&K.readBuffer(K.COLOR_ATTACHMENT0+s);let d=Q(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=K.createBuffer();K.bindBuffer(K.PIXEL_PACK_BUFFER,f),K.bufferData(K.PIXEL_PACK_BUFFER,a.byteLength,K.STREAM_READ),K.readPixels(t,n,r,i,Xe.convert(l),Xe.convert(u),0),K.bindBuffer(K.PIXEL_PACK_BUFFER,null);let p=I===null?null:J.get(I).__webglFramebuffer;q.bindFramebuffer(K.FRAMEBUFFER,p);let m=K.fenceSync(K.SYNC_GPU_COMMANDS_COMPLETE,0);return K.flush(),await ne(K,m,4),K.bindBuffer(K.PIXEL_PACK_BUFFER,f),K.getBufferSubData(K.PIXEL_PACK_BUFFER,0,a),K.bindBuffer(K.PIXEL_PACK_BUFFER,null),K.deleteBuffer(f),K.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;Me.setTexture2D(e,0),K.copyTexSubImage2D(K.TEXTURE_2D,n,0,0,o,s,i,a),q.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=Xe.convert(t.format),_=Xe.convert(t.type),v;t.isData3DTexture?(Me.setTexture3D(t,0),v=K.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(Me.setTexture2DArray(t,0),v=K.TEXTURE_2D_ARRAY):(Me.setTexture2D(t,0),v=K.TEXTURE_2D),q.activeTexture(K.TEXTURE0),q.pixelStorei(K.UNPACK_FLIP_Y_WEBGL,t.flipY),q.pixelStorei(K.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),q.pixelStorei(K.UNPACK_ALIGNMENT,t.unpackAlignment);let y=q.getParameter(K.UNPACK_ROW_LENGTH),b=q.getParameter(K.UNPACK_IMAGE_HEIGHT),x=q.getParameter(K.UNPACK_SKIP_PIXELS),S=q.getParameter(K.UNPACK_SKIP_ROWS),C=q.getParameter(K.UNPACK_SKIP_IMAGES);q.pixelStorei(K.UNPACK_ROW_LENGTH,h.width),q.pixelStorei(K.UNPACK_IMAGE_HEIGHT,h.height),q.pixelStorei(K.UNPACK_SKIP_PIXELS,l),q.pixelStorei(K.UNPACK_SKIP_ROWS,u),q.pixelStorei(K.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=J.get(e),r=J.get(t),h=J.get(n.__renderTarget),g=J.get(r.__renderTarget);q.bindFramebuffer(K.READ_FRAMEBUFFER,h.__webglFramebuffer),q.bindFramebuffer(K.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(K.framebufferTextureLayer(K.READ_FRAMEBUFFER,K.COLOR_ATTACHMENT0,J.get(e).__webglTexture,i,d+n),K.framebufferTextureLayer(K.DRAW_FRAMEBUFFER,K.COLOR_ATTACHMENT0,J.get(t).__webglTexture,a,m+n)),K.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,K.DEPTH_BUFFER_BIT,K.NEAREST);q.bindFramebuffer(K.READ_FRAMEBUFFER,null),q.bindFramebuffer(K.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||J.has(e)){let n=J.get(e),r=J.get(t);q.bindFramebuffer(K.READ_FRAMEBUFFER,j),q.bindFramebuffer(K.DRAW_FRAMEBUFFER,M);for(let e=0;e<c;e++)w?K.framebufferTextureLayer(K.READ_FRAMEBUFFER,K.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):K.framebufferTexture2D(K.READ_FRAMEBUFFER,K.COLOR_ATTACHMENT0,K.TEXTURE_2D,n.__webglTexture,i),T?K.framebufferTextureLayer(K.DRAW_FRAMEBUFFER,K.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):K.framebufferTexture2D(K.DRAW_FRAMEBUFFER,K.COLOR_ATTACHMENT0,K.TEXTURE_2D,r.__webglTexture,a),i===0?T?K.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):K.copyTexSubImage2D(v,a,f,p,l,u,o,s):K.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,K.COLOR_BUFFER_BIT,K.NEAREST);q.bindFramebuffer(K.READ_FRAMEBUFFER,null),q.bindFramebuffer(K.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?K.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?K.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):K.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?K.texSubImage2D(K.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?K.compressedTexSubImage2D(K.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):K.texSubImage2D(K.TEXTURE_2D,a,f,p,o,s,g,_,h);q.pixelStorei(K.UNPACK_ROW_LENGTH,y),q.pixelStorei(K.UNPACK_IMAGE_HEIGHT,b),q.pixelStorei(K.UNPACK_SKIP_PIXELS,x),q.pixelStorei(K.UNPACK_SKIP_ROWS,S),q.pixelStorei(K.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&K.generateMipmap(v),q.unbindTexture()},this.initRenderTarget=function(e){J.get(e).__webglFramebuffer===void 0&&Me.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?Me.setTextureCube(e,0):e.isData3DTexture?Me.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?Me.setTexture2DArray(e,0):Me.setTexture2D(e,0),q.unbindTexture()},this.resetState=function(){N=0,P=0,I=null,q.reset(),Ze.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return St}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Pe._getDrawingBufferColorSpace(e),t.unpackColorSpace=Pe._getUnpackColorSpace()}},Hi=30,Ui=6,Wi=4,Gi=2,Ki=3e3,qi=500,Ji=class{host;gl;waiting=[];timer=0;since=Hi;touched=NaN;tapped=!1;down=new Set;lifted=-1/0;constructor(e,t){this.host=t,this.gl=e.getContext(),t.addEventListener(`pointerdown`,this.onDown,{capture:!0,passive:!0}),t.addEventListener(`pointermove`,this.onMove,{capture:!0,passive:!0}),addEventListener(`pointerup`,this.onUp,{capture:!0,passive:!0}),addEventListener(`pointercancel`,this.onUp,{capture:!0,passive:!0})}onDown=e=>{this.down.add(e.pointerId),this.tapped=!0,this.mark(e)};onMove=e=>{this.down.has(e.pointerId)&&this.mark(e)};onUp=e=>{this.down.delete(e.pointerId)&&(this.lifted=performance.now(),this.tapped=!0,this.mark(e))};mark(e){let t=performance.now()-e.timeStamp;isNaN(this.touched)&&t>=0&&t<Ki&&(this.touched=e.timeStamp)}touchedSince(e){return this.down.size>0||this.lifted+qi>e}drawn(e){let{touched:t,tapped:n,gl:r}=this;if(this.forget(),this.since++,!(this.since>=Hi||!isNaN(t)&&(n||this.since>=Ui))||this.waiting.length>=Wi)return;let i=r.fenceSync(r.SYNC_GPU_COMMANDS_COMPLETE,0);i&&(this.since=0,this.waiting.push({sync:i,at:performance.now(),touch:t,sink:e}),this.timer||=window.setTimeout(this.poll,Gi))}forget(){this.touched=NaN,this.tapped=!1}poll=()=>{let{gl:e,waiting:t}=this;for(this.timer=0;t.length;){let n=t[0],r=e.clientWaitSync(n.sync,e.SYNC_FLUSH_COMMANDS_BIT,0),i=performance.now(),a=r===e.ALREADY_SIGNALED||r===e.CONDITION_SATISFIED;if(!a&&r!==e.WAIT_FAILED&&i-n.at<Ki)break;a&&n.sink.delay(i-n.at,isNaN(n.touch)?void 0:i-n.touch),e.deleteSync(n.sync),t.shift()}t.length&&(this.timer=window.setTimeout(this.poll,Gi))};drop(){clearTimeout(this.timer),this.timer=0;for(let e of this.waiting)this.gl.deleteSync(e.sync);this.waiting.length=0,this.down.clear(),this.forget()}dispose(){this.drop(),this.host.removeEventListener(`pointerdown`,this.onDown,{capture:!0}),this.host.removeEventListener(`pointermove`,this.onMove,{capture:!0}),removeEventListener(`pointerup`,this.onUp,{capture:!0}),removeEventListener(`pointercancel`,this.onUp,{capture:!0})}},Yi={calls:0,tris:0};function Xi(e){let{shadowMap:t,info:n}=e,r=t.render.bind(t);t.render=(...e)=>{let{calls:t,triangles:i}=n.render;r(...e),n.autoReset&&(Yi.calls+=n.render.calls-t,Yi.tris+=n.render.triangles-i)}}function Zi(){let e={...Yi};return Yi.calls=Yi.tris=0,e}var Qi=`kaylee-look-3d`;function $i(){if(typeof location>`u`)return!1;let e=lt(`look`);if(e!==null){try{e===`golden`?localStorage.setItem(Qi,e):localStorage.removeItem(Qi)}catch{}return e===`golden`}try{return localStorage.getItem(Qi)===`golden`}catch{return!1}}var ea=$i();function ta(e){let t=typeof location>`u`?null:lt(`soft`);if(!t)return;let n=e;for(let e of t.split(`,`)){let[t,r]=e.split(`:`),i=n[t],a=(r??``).split(`/`).map(Number);a.every(Number.isFinite)&&(typeof i==`number`&&a.length===1?n[t]=a[0]:Array.isArray(i)&&i.length===a.length&&(n[t]=a))}}var na=`
varying vec3 vViewPosition;
struct ToonMaterial { vec3 diffuseColor; };
uniform bool uBoard;
uniform vec3 uSoftSun;
vec3 softLight = vec3(0.0);

vec3 dayShade() { return uBoard ? vec3(0.29, 0.29, 0.50) : vec3(0.39, 0.33, 0.45); }
vec3 daySun() { return uBoard ? vec3(1.0, 0.982, 0.944) : vec3(1.0, 1.0, 0.972); }
vec3 dayAmbient() { return uBoard ? vec3(0.956, 1.028, 1.148) : vec3(1.0, 1.028, 1.067); }

// Deepen colors toward their own hue. White and grey keep the lavender shade.
vec3 rich(vec3 c, float k) {
  return mix(vec3(1.0), c / max(max(c.r, c.g), max(c.b, 0.001)), k);
}
float whiteAmount(vec3 c) {
  return smoothstep(0.72, 0.95, min(min(c.r, c.g), c.b));
}
vec3 tint(vec3 c, bool day) {
  return day ? dayShade() * rich(c, 0.41) : vec3(0.52, 0.44, 0.74) * rich(c, 0.55);
}
// A darker contour where a shape turns away from the eye. Fade it out across floors and tables.
vec3 contour(vec3 c, float edge, float up, bool day) {
  float k = day ? 0.32 + 0.09 * whiteAmount(c) : 0.60 + 0.20 * whiteAmount(c);
  k *= pow(edge, 1.8) * (1.0 - smoothstep(0.45, 0.9, up));
  return mix(vec3(1.0), tint(c, day), k);
}

vec3 directToy(vec3 c, vec3 n, vec3 eye, vec3 sun, bool day) {
  float up = dot(n, viewMatrix[1].xyz);
  float edge = 1.0 - saturate(dot(n, eye));
  float d = dot(n, sun);
  vec2 ramp = day ? vec2(-0.24, 0.97) : vec2(-0.25, 0.6);
  float lit = smoothstep(ramp.x, ramp.y, d);
  vec3 shade = mix(tint(c, day), vec3(1.0), lit);
  float band = smoothstep(ramp.x, 0.15, d) * (1.0 - smoothstep(0.15, ramp.y, d));
  shade += band * (day ? vec3(0.085, 0.025, 0.018) : vec3(0.16, 0.07, 0.03));
  shade *= contour(c, edge, up, day);
  float sheen = pow(saturate(dot(n, normalize(sun + eye))), day ? 30.0 : 10.0) * lit;
  float rim = pow(edge, day ? 3.5 : 4.0) * (1.0 - smoothstep(0.35, 0.85, up));
  rim *= mix(0.3, 1.0, lit) * (1.0 - 0.8 * whiteAmount(c));
  vec3 rimColor = mix(c, vec3(1.0), day ? 0.5 : 0.25);
  return shade * c + sheen * (day ? 0.14 : 0.06) + rim * (day ? 0.21 : 0.3) * rimColor;
}

vec3 ambientToy(vec3 c, vec3 n, vec3 eye, bool day) {
  float up = dot(n, viewMatrix[1].xyz);
  vec3 ground = day ? vec3(0.78, 0.80, 1.03) : vec3(0.84, 0.80, 0.93);
  vec3 sky = day ? vec3(1.0, 1.04, 1.11) : vec3(1.04, 1.03, 1.0);
  vec3 hemi = mix(ground * rich(c, day ? 0.205 : 0.275), sky, up * 0.5 + 0.5);
  hemi *= mix(day ? 0.82 : 0.86, 1.0, smoothstep(0.2, 0.85, up));
  return hemi * contour(c, 1.0 - saturate(dot(n, eye)), up, day) * c;
}

// makeLights supplies one sun and ambient at 40/60. Scale their current colors so authored
// changes (sunset, the fire show) carry through both looks. Only daylight gets a cast shadow.
void directDaylight(const in IncidentLight light, const in vec3 pos, const in vec3 n, const in vec3 eye,
  const in vec3 clearcoat, const in ToonMaterial toy, inout ReflectedLight result) {
  #if NUM_DIR_LIGHTS > 0
    #if NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0
      // Keep the lanterns, firelight and flashlight local. They contribute once, at the same
      // brightness in both pictures, and must never add another copy of the sun.
      if (any(notEqual(light.direction, directionalLights[0].direction))) {
        vec3 local = directToy(toy.diffuseColor, n, eye, light.direction, false) * light.color * RECIPROCAL_PI;
        softLight += local;
        result.directDiffuse += local;
        return;
      }
    #endif
    vec3 softDir = normalize(mat3(viewMatrix) * uSoftSun);
    softLight += directToy(toy.diffuseColor, n, eye, softDir, false)
      * directionalLights[0].color * (0.50 / 0.40) * RECIPROCAL_PI;
  #endif
  result.directDiffuse += directToy(toy.diffuseColor, n, eye, light.direction, true)
    * light.color * daySun() * (0.66 / 0.40) * RECIPROCAL_PI;
}
void indirectDaylight(const in vec3 irradiance, const in vec3 pos, const in vec3 n, const in vec3 eye,
  const in vec3 clearcoat, const in ToonMaterial toy, inout ReflectedLight result) {
  softLight += ambientToy(toy.diffuseColor, n, eye, false) * irradiance * (0.50 / 0.60) * RECIPROCAL_PI;
  result.indirectDiffuse += ambientToy(toy.diffuseColor, n, eye, true)
    * irradiance * dayAmbient() * (0.34 / 0.60) * RECIPROCAL_PI;
}
#define RE_Direct directDaylight
#define RE_IndirectDiffuse indirectDaylight
`,ra=`
#include <colorspace_fragment>
vec3 softPixel = linearToOutputTexel(vec4(softLight + totalEmissiveRadiance, 1.0)).rgb;
gl_FragColor.rgb = mix(saturate(softPixel), saturate(gl_FragColor.rgb), 0.60);
`,ia=`packDepthToRGBA( fragCoordZ )`,aa=Z.shadowmap_pars_fragment.replace(`unpackRGBAToDepth( texture2D( depths, uv ) )`,`texture2D( depths, uv ).r`),oa=Nt.depth.fragmentShader.includes(ia)&&aa!==Z.shadowmap_pars_fragment,sa=e=>oa&&e.extensions.has(`EXT_color_buffer_float`),ca=(e,t)=>{sa(t)&&(e.fragmentShader=e.fragmentShader.replace(ia,`vec4( fragCoordZ )`))},la=(e,t,n,r,i,a)=>{a.onBeforeCompile=ca;let o=i.userData.steepIndices;o!==void 0&&a.side===1&&r.matrixWorld.elements[9]>Math.SQRT1_2&&i.setDrawRange(0,o)},ua={value:!1},da=new Y(5,10,7),fa={value:da.clone()},pa=new WeakSet;function ma(e){if(pa.has(e))return;pa.add(e);let t=e.onBeforeCompile,n=e.customProgramCacheKey();e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.uniforms.uBoard=ua,n.uniforms.uSoftSun=fa,sa(r)&&(n.fragmentShader=n.fragmentShader.replace(`#include <shadowmap_pars_fragment>`,aa)),n.fragmentShader=n.fragmentShader.replace(`#include <lights_toon_pars_fragment>`,na).replace(`#include <colorspace_fragment>`,ra)},e.customProgramCacheKey=()=>n+`|daylight`,e.needsUpdate=!0}var ha=new Y(3.6,10,7.8),ga=new Y(-7.3,10,2.8),_a=new Y,va=new Y,ya=new WeakMap,ba=new WeakSet;function xa(e,...t){e.userData.daylightCasters=t}function Sa(e,t){if(ea)return;ua.value=!!e.userData.daylightBoard,fa.value.copy(da);let n=e.userData.daylightCasters;if(n)for(let e of n)e.traverse(e=>ba.add(e));e.traverseVisible(e=>{if(e instanceof me&&e.layers.test(t.layers)){let t=ua.value?ga:ha;_a.subVectors(e.position,e.target.position),_a.distanceToSquared(da)<1e-8?e.position.copy(e.target.position).add(t):_a.distanceToSquared(t)>1e-8&&fa.value.copy(_a);return}if(!(e instanceof Ct))return;let r=e.material,i=!1;if(Array.isArray(r)){let e=!1;for(let t of r)t instanceof S&&!t.userData.ownLighting&&(ma(t),e=!0,t.transparent||(i=!0));if(!e)return}else{if(!(r instanceof S)||r.userData.ownLighting)return;ma(r),i=!r.transparent}e.onBeforeShadow=la,e.receiveShadow=!0,ua.value&&!ya.has(e)&&ya.set(e,e.getWorldPosition(va).y>=1.2),e.castShadow=i&&!(ua.value&&ya.get(e))&&(!n||ba.has(e))})}function Ca(e,t){if(ea)return()=>{t.traverse(e=>{e instanceof me&&e.shadow.dispose()})};let n=[],r=t.userData.daylightBoard,i=r??4.8;return t.traverse(t=>{if(!(t instanceof me))return;n.push(t);let a=t.shadow;a.mapSize.set(1536,1536),sa(e)&&(a.map=new we(a.mapSize.x,a.mapSize.y,{type:L,format:N,minFilter:ce,magFilter:ce})),Object.assign(a.camera,{left:-i,right:i,top:i,bottom:-i,near:.1,far:30}),a.camera.updateProjectionMatrix(),a.intensity=r?.48:.54,a.radius=r?3.5:6,a.bias=-15e-5,a.normalBias=r?.007:.018,t.castShadow=!0}),()=>{for(let e of n)e.shadow.dispose()}}var wa=lt(`fps`),Ta=wa!==null&&!isNaN(+wa)?+wa:it?30:60,Ea=(e,t=c())=>e>1.2/Math.min(60,Ta>0?Ta:60,Math.max(30,t||60)),Da=performance.now();for(let e of[`pointerdown`,`pointermove`,`keydown`,`wheel`,`touchstart`])addEventListener(e,()=>Da=performance.now(),{capture:!0,passive:!0});function Oa(e,t=()=>!1){let n=0,r=-1/0,i=performance.now(),a=!1,o=s=>{if(a||(n=requestAnimationFrame(o),document.hidden))return;let c=s-Da,l=Ta,u=!1;if(wa===null&&(it&&c>3e4?l=4:!it&&c>8e3&&t()&&(l=30,u=!0)),l>0){let e=1e3/l;if(s-r<e-1.5)return;r=s-r>e*2?s:r+e}let d=Math.min(.1,Math.max(0,(s-i)/1e3));i=s,e(s,d,u)};return n=requestAnimationFrame(o),()=>{a=!0,cancelAnimationFrame(n)}}var ka=25,Aa=300,ja=120,Ma=2.5,Na=.6,Pa=450,Fa=class{static on=lt(`perf`)===`1`;el;chart;ctx;text;copyBtn;times=new Float32Array(ja);n=0;log=[];events=[];moves=0;start=performance.now();lastPrograms=-1;worst=0;slow=0;copiedUntil=0;prev=null;view=null;jerks=0;onMove=()=>this.moves++;constructor(e){let t=this.el=document.createElement(`div`);t.style.cssText=`position:absolute;right:8px;top:calc(var(--top-clear, 104px) + 8px);z-index:60;width:220px;padding:6px;border-radius:10px;background:rgba(20,16,30,.72);color:#fff;font:11px/1.35 ui-monospace,Menlo,monospace;pointer-events:auto;touch-action:none`;for(let e of[`pointerdown`,`click`])t.addEventListener(e,e=>e.stopPropagation());let n=this.chart=document.createElement(`canvas`);n.width=416,n.height=112,n.style.cssText=`display:block;width:208px;height:56px`,this.ctx=n.getContext(`2d`),this.text=document.createElement(`div`),this.text.style.cssText=`margin:4px 0;white-space:pre-wrap`;let r=document.createElement(`div`);r.style.cssText=`display:flex;gap:6px`;let i=(e,t)=>{let n=document.createElement(`button`);return n.textContent=e,n.style.cssText=`flex:1;height:40px;border:none;border-radius:8px;background:#F7B6D2;color:#3A1E3A;font:600 13px system-ui`,n.addEventListener(`click`,t),r.appendChild(n),n};this.copyBtn=i(`Copy`,()=>this.copy()),i(`Clear`,()=>this.clear()),t.append(n,this.text,r),e.appendChild(t),addEventListener(`pointermove`,this.onMove,{capture:!0,passive:!0})}event(e){this.events.push(e)}frame(e,t,n){n&&this.jerk(e,t,n);let r=[...this.events];this.events.length=0,this.lastPrograms>=0&&t.programs>this.lastPrograms&&r.push(`programs +${t.programs-this.lastPrograms}`),this.lastPrograms=t.programs;let i=this.prev;if(this.prev={now:e,f:t,extra:r},!i)return;let a=e-i.now,o=i.f;this.times[this.n++%ja]=a;let s=((performance.now()-this.start)/1e3).toFixed(1);if(a>ka){this.slow++,this.worst=Math.max(this.worst,a);let e=this.times[(this.n-2+ja)%ja];this.log.push(`${s}s ${a.toFixed(0)}ms (prev ${e.toFixed(0)}) upd ${o.update.toFixed(1)} rnd ${o.render.toFixed(1)} calls ${o.calls} tris ${(o.tris/1e3).toFixed(0)}k dpr ${o.dpr} moves ${this.moves} ${o.finger?`finger`:`no-finger`}`+(o.note?` | ${o.note}`:``)+(i.extra.length?` | ${i.extra.join(`, `)}`:``)),this.log.length>Aa&&this.log.shift()}else i.extra.length&&this.log.push(`${s}s event: ${i.extra.join(`, `)}`);this.moves=0,this.n%6==0&&this.draw(o),this.copiedUntil&&performance.now()>this.copiedUntil&&(this.copiedUntil=0,this.copyBtn.textContent=`Copy`)}jerk(e,t,n){let r=n.m,i=[r[12],r[13],r[14]],a=[-r[8],-r[9],-r[10]],o=this.view,s=this.times[(this.n-1+ja)%ja];if(this.view={now:e,p:i,d:a,s:n.focus?{...n.focus}:null},!o)return;let c=(e-o.now)/1e3;if(c<=0)return;let l=i.map((e,t)=>(e-o.p[t])/c),u=a.map((e,t)=>(e-o.d[t])/c),d=n.focus&&o.s?[(n.focus.x-o.s.x)/c,(n.focus.y-o.s.y)/c]:void 0;if(Object.assign(this.view,{v:l,w:u,sv:d}),!o.v||!o.w||c*1e3>ka||s>ka)return;let f=(e,t)=>Math.hypot(...e.map((e,n)=>e-t[n])),p=f(l,o.v),m=f(u,o.w),h=d&&o.sv?f(d,o.sv):0,g=[p>Ma&&`camera speed Δ${p.toFixed(1)}m/s`,m>Na&&`camera turn Δ${m.toFixed(2)}rad/s`,h>Pa&&`on screen Δ${h.toFixed(0)}px/s`].filter(Boolean);if(!g.length)return;this.jerks++;let _=((performance.now()-this.start)/1e3).toFixed(1);this.log.push(`${_}s jerk: ${g.join(`, `)} (${(c*1e3).toFixed(0)}ms) ${t.finger?`finger`:`no-finger`}${t.note?` | ${t.note}`:``}`),this.log.length>Aa&&this.log.shift()}draw(e){let t=this.ctx;if(t){let e=this.chart.width,n=this.chart.height,r=e=>n-Math.min(1,e/66)*n;t.clearRect(0,0,e,n);let i=e/ja,a=Math.min(this.n,ja);for(let e=0;e<a;e++){let o=this.times[(this.n-a+e+240)%ja];t.fillStyle=o>33?`#FF5A6E`:o>ka?`#FFC24B`:`#7EE2A8`,t.fillRect(e*i,r(o),Math.max(1,i-1),n-r(o))}t.fillStyle=`rgba(255,255,255,.5)`,t.fillRect(0,r(16.7),e,2),t.fillRect(0,r(33.3),e,2)}let n=0,r=Math.min(this.n,ja);for(let e=0;e<r;e++)n+=this.times[e];this.text.textContent=`fps ${Math.round(1e3/(n/Math.max(1,r)))}  slow ${this.slow}  worst ${this.worst.toFixed(0)}ms  jerks ${this.jerks}\ncalls ${e.calls}  tris ${(e.tris/1e3).toFixed(0)}k  dpr ${e.dpr}\nupd ${e.update.toFixed(1)}  rnd ${e.render.toFixed(1)} ms`+(e.note?`\n${e.note}`:``)}report(){return[`perf log ${new Date().toISOString()}`,`${navigator.userAgent}`,`screen ${screen.width}x${screen.height} devicePixelRatio ${devicePixelRatio} page ${location.hash}`,`slow frames (> ${ka}ms): ${this.slow}, worst ${this.worst.toFixed(0)}ms, jerks ${this.jerks}, frames ${this.n}`,``].concat(this.log).join(`
`)}copy(){let e=this.report(),t=()=>{this.copyBtn.textContent=`Copied!`,this.copiedUntil=performance.now()+1500},n=()=>{let n=document.createElement(`textarea`);n.value=e,n.style.cssText=`position:fixed;left:0;top:0;opacity:0`,document.body.appendChild(n),n.select();try{document.execCommand(`copy`),t()}finally{n.remove()}};navigator.clipboard?.writeText?navigator.clipboard.writeText(e).then(t,n):n()}clear(){this.log.length=0,this.prev=null,this.view=null,this.jerks=0,this.slow=0,this.worst=0,this.start=performance.now()}dispose(){removeEventListener(`pointermove`,this.onMove,{capture:!0}),this.el.remove()}},Ia=5,La=1e3,Ra=25,za=100,Ba=50,Va=3e3,Ha=1e4,Ua=3,Wa=90,Ga=3001,Ka=50,qa=5,Ja=new Set([`lab`,`characters`,`dialogue`,`puppets`,`sections`]),Ya=(e,t=10)=>Math.round(e*t)/t,Xa=class{hist=new Uint32Array(Ga);n=0;add(e){this.n++,this.hist[Math.max(0,Math.min(3e3,Math.round(e)))]++}within(e){let t=this.n*e;for(let e=0;e<3e3;e++)if((t-=this.hist[e])<=0)return e;return 3e3}},Za=class{frames=0;ms=0;times=new Xa;gpu=new Xa;touch=new Xa;touchWorst=0;low=1/0;secondMs=0;secondFrames=0;slow=0;hitches=0;worst=0;update=0;render=0;calls=0;tris=0;firstFrames=0;firstMs=0;blockFrames=new Float64Array(Ua);blockMs=new Float64Array(Ua);block=0;add(e,t,n,r,i,a=!1){this.frames++,this.ms+=e,this.times.add(e),a&&e>this.touchWorst&&(this.touchWorst=e),e>Ra&&this.slow++,e>za&&this.hitches++,e>this.worst&&(this.worst=e),this.secondMs+=e,this.secondFrames++,this.secondMs>=1e3&&(this.low=Math.min(this.low,this.secondFrames*1e3/this.secondMs),this.secondMs=this.secondFrames=0),this.update+=t,this.render+=n,this.calls+=r,this.tris+=i,this.firstMs<Ha*Ua&&(this.firstFrames++,this.firstMs+=e),this.blockMs[this.block]>=Ha&&(this.block=(this.block+1)%Ua,this.blockMs[this.block]=this.blockFrames[this.block]=0),this.blockMs[this.block]+=e,this.blockFrames[this.block]++}delay(e,t){this.gpu.add(e),t!==void 0&&this.touch.add(t)}summary(){let e=Math.max(1,this.frames),t=this.ms/1e3,n=this.blockMs.reduce((e,t)=>e+t,0),r=this.blockFrames.reduce((e,t)=>e+t,0);return{seconds:Ya(t),fps:Ya(this.frames*1e3/Math.max(1,this.ms)),...this.low<1/0?{fps_low:Ya(this.low)}:{},frame_p95_ms:this.times.within(.95),slow_pct:Ya(this.slow/e*100),hitches:this.hitches,worst_ms:Math.round(this.worst),...t>=Wa?{fps_first:Ya(this.firstFrames*1e3/this.firstMs),fps_last:Ya(r*1e3/n)}:{},...this.gpu.n>=qa?{gpu_ms:this.gpu.within(.5),gpu_p95_ms:this.gpu.within(.95)}:{},...this.touch.n>=qa?{touch_ms:this.touch.within(.5),touch_p95_ms:this.touch.within(.95)}:{},...this.touchWorst?{touch_worst_ms:Math.round(this.touchWorst)}:{},update_ms:Ya(this.update/e,100),render_ms:Ya(this.render/e,100),calls:Math.round(this.calls/e),tris_k:Math.round(this.tris/e/1e3)}}},Qa=()=>[`fps`,`dpr`,`aa`,`look`,`cam`,`cine`,`debug`,`perf`,`feel`].flatMap(e=>lt(e)===null?[]:[`${e}=${lt(e)}`]).join(` `),$a=class{dpr;since;gpu;stats=new Za;scene=p();link=location.href;prev=NaN;idled=NaN;startWorst=0;settleUntil=NaN;drops=0;freezes=0;dprStart;readyMs;switches=Qa();offScene;constructor(e,t=performance.now(),n){this.dpr=e,this.since=t,this.gpu=n,this.dprStart=e,this.offScene=r(()=>{let e=p(),t=this.scene;e.place===t.place&&e.activity===t.activity&&e.section===t.section||(this.end(e.place===t.place&&e.activity===t.activity?`next`:`away`),this.scene=e),this.link=location.href}),document.addEventListener(`visibilitychange`,this.onHide),window.addEventListener(`pagehide`,this.onLeave)}onHide=()=>{document.hidden&&this.end(`hidden`)};onLeave=()=>this.end(`hidden`);frame(e,t,n,r,i,a){this.readyMs===void 0&&(this.readyMs=Math.round(performance.now()-this.since),this.settleUntil=e+La);let{prev:o,idled:s}=this;this.prev=t?e:NaN,this.idled=t?NaN:e;let c=Zi();if(!t){this.gpu?.forget();return}let l=e-s>Ka?s:o,u=e-l;u>Ba&&u<Va&&this.freezes++,l<this.settleUntil?u<Va&&(this.startWorst=Math.max(this.startWorst,u)):u<Va&&this.stats.add(u,n,r,i+c.calls,a+c.tris,this.gpu?.touchedSince(l)),e>this.settleUntil?this.gpu?.drawn(this.stats):this.gpu?.forget()}skip(){this.prev=this.idled=NaN,this.gpu?.forget()}quality(e){this.drops++,this.dpr=e}end(e){this.send();let{stats:t,scene:n,drops:r,dprStart:i,freezes:a}=this;if(this.prev=this.idled=NaN,(e===`hidden`||e===`gpu_lost`)&&this.gpu?.drop(),t.frames===0||(this.stats=new Za,this.drops=this.freezes=0,this.dprStart=this.dpr,t.ms<Ia*1e3||Ja.has(n.place)))return;let o=this.readyMs;this.readyMs=null;let s={...n,...t.summary(),run_minute:l(),quality_drops:r,freezes:a,dpr_start:i,dpr_end:this.dpr,...typeof o==`number`?{ready_ms:o,start_worst_ms:Math.round(this.startWorst)}:{},...this.switches?{overrides:this.switches}:{},ended:e,link:this.link};this.waiting=s,e===`next`?this.sendSoon=setTimeout(this.send):this.send()}waiting=null;sendSoon;send=()=>{clearTimeout(this.sendSoon);let{waiting:e}=this;this.waiting=null,e&&a(e)};dispose(){this.end(`away`),this.gpu?.dispose(),this.offScene(),document.removeEventListener(`visibilitychange`,this.onHide),window.removeEventListener(`pagehide`,this.onLeave)}},eo={sun:.66,sunAt:[8,8,2.6],sunTint:[1.12,1.03,.86],edge:[-.25,.62],shade:[.15,.12,.32],rich:.4,blush:[.1,.035,0],sky:[1.02,1.02,1.08],ground:[1.06,.92,.8],upright:.06,rim:.26,rimPower:3,rimTint:[1,.93,.74],sheen:.06,sheenPower:12,shadow:.94,shadowMap:2048,shadowSoft:3.6,shadowEvery:1,ao:.9,aoRadius:.014,aoRange:2,aoTint:[.58,.5,.7],aoRich:.5,bloom:.2,bloomFrom:.66,saturation:1.04,contrast:.16,darks:[1,.97,1.03],brights:[1.02,1,.96],haze:.22,hazeColor:[.93,.95,.96],hazeFrom:1.15,hazeTo:4.5,samples:0,focus:.45,focusFrom:1.7,focusTo:4,glare:.2,glareTint:[1,.86,.6],vignette:.05,vignetteTint:[.7,.5,.7],vignetteRich:.4,debug:0};ea&&ta(eo);var to=e=>e.toFixed(4),no=e=>`vec3(${e.map(to).join(`, `)})`;function ro(e){Z.lights_toon_pars_fragment=`
varying vec3 vViewPosition;

struct ToonMaterial {
  vec3 diffuseColor;
};

// How much of the sun reaches this pixel past what stands in its way (shadows.ts): 1 in the open, 0 in a shadow.
float goldSun = 1.0;

// Which way is up, in view space.
vec3 goldUp() {
  return normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
}

// A light multiplier that deepens a color in its own hue: 1 for white and greys, toward the color's chroma for the rest.
vec3 goldRich( vec3 c, float k ) {
  float top = max( max( c.r, c.g ), max( c.b, 1e-3 ) );
  return mix( vec3( 1.0 ), c / top, k );
}

void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
  float dotNL = dot( geometryNormal, directLight.direction );
  // A shape's own shaded side and a shadow cast on it are one shade: the darker of the two, never both.
  float form = smoothstep( ${to(e.edge[0])}, ${to(e.edge[1])}, dotNL );
  float lit = min( form, mix( 1.0, goldSun, ${to(e.shadow)} ) );
  vec3 light = mix( ${no(e.shade)} * goldRich( material.diffuseColor, ${to(e.rich)} ), ${no(e.sunTint)}, lit );
  // Light through soft vinyl: a warm band where the light turns to shade, and along a shadow's edge.
  light += 4.0 * lit * ( 1.0 - lit ) * ${no(e.blush)};
  reflectedLight.directDiffuse += light * directLight.color * BRDF_Lambert( material.diffuseColor );

  // A broad, faint satin sheen (no glossy spot).
  vec3 halfDir = normalize( directLight.direction + geometryViewDir );
  float sheen = pow( saturate( dot( geometryNormal, halfDir ) ), ${to(e.sheenPower)} ) * lit;
  reflectedLight.directDiffuse += sheen * ${to(e.sheen)} * directLight.color * RECIPROCAL_PI;

  // A soft light along the edges the sun reaches (never on floors: they'd glow under a low camera).
  float rim = pow( 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ), ${to(e.rimPower)} );
  rim *= 1.0 - smoothstep( 0.35, 0.85, dot( geometryNormal, goldUp() ) );
  rim *= lit * saturate( dotNL * 0.6 + 0.6 );
  reflectedLight.directDiffuse += rim * ${to(e.rim)} * ${no(e.rimTint)} * mix( material.diffuseColor, vec3( 1.0 ), 0.35 ) * directLight.color * RECIPROCAL_PI;
}

void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
  float up = dot( geometryNormal, goldUp() );
  vec3 hemi = mix( ${no(e.ground)} * goldRich( material.diffuseColor, ${to(e.rich*.5)} ), ${no(e.sky)}, up * 0.5 + 0.5 );
  hemi *= mix( 1.0 - ${to(e.upright)}, 1.0, smoothstep( 0.2, 0.85, up ) );
  reflectedLight.indirectDiffuse += irradiance * hemi * BRDF_Lambert( material.diffuseColor );
}

#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon
`}function io(e,t,n){let r=Z[e];r.includes(t)&&(Z[e]=r.replace(t,n))}function ao(){let e=`directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;`;io(`lights_fragment_begin`,e,`#ifdef TOON
		goldSun = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#else
		${e}
		#endif`)}var oo=()=>ea?Re.clone(Q.lights):{},so={vertexPars:``,vertex:e=>``,fragmentPars:`
vec3 sunShadowed( vec3 color ) {
  return color;
}
`},co={vertexPars:`
#include <common>
#include <shadowmap_pars_vertex>
`,vertex:e=>`
{
  vec4 worldPosition = ${e};
  vec3 transformedNormal = normalMatrix * normal;
#include <shadowmap_vertex>
}
`,fragmentPars:`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
vec3 sunShadowed( vec3 color ) {
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    DirectionalLightShadow s = directionalLightShadows[ 0 ];
    float sun = receiveShadow ? getShadow( directionalShadowMap[ 0 ], s.shadowMapSize, s.shadowIntensity, s.shadowBias, s.shadowRadius, vDirectionalShadowCoord[ 0 ] ) : 1.0;
    float top = max( max( color.r, color.g ), max( color.b, 1e-3 ) );
    vec3 dark = mix( vec3( 1.0 ), color / top, ${to(eo.rich)} ) * ${no(eo.shade)} * ${to(eo.sun)} + ${to(1-eo.sun)};
    float lit = mix( 1.0, sun, ${to(eo.shadow)} );
    return color * ( mix( dark, vec3( 1.0 ), lit ) + 4.0 * lit * ( 1.0 - lit ) * ${no(eo.blush)} * ${to(eo.sun)} );
  #else
    return color;
  #endif
}
`},lo=ea?co:so;ea&&(ro(eo),ao(),pt.sun=eo.sun,pt.ambient=1-eo.sun);var uo=ea?eo.sunAt:[5,10,7],fo=new WeakMap,po=0,mo=!1;function ho(){if(mo)return;mo=!0;let e=re.prototype.add;re.prototype.add=function(...t){return po++,e.apply(this,t)}}var go=new Be,_o=new T,vo=new T,yo=new Y,bo=new Y,xo=new Y(0,1,0),So=new Y,Co=new Y,wo=new Y;function To(e,t){if(typeof t==`boolean`)return t;let n=Array.isArray(e.material)?e.material[0]:e.material;return!!n&&n.isMeshToonMaterial===!0&&!n.transparent&&n.depthWrite&&n.side!==1&&n.visible&&n.opacity>=1}function Eo(e,t,n){n.sun=null,n.box.makeEmpty();let r=(e,i,a)=>{let o=i&&e.visible,s=typeof e.userData.castShadow==`boolean`?e.userData.castShadow:a,c=e;c.isDirectionalLight&&o&&!n.sun&&c.layers.test(t.layers)&&(n.sun=c);let l=e;if(l.isMesh&&(l.castShadow=To(l,s),l.receiveShadow=l.userData.receiveShadow!==!1,l.castShadow&&o&&l.geometry)){let e=l;e.isInstancedMesh?(e.boundingSphere||e.computeBoundingSphere(),e.boundingSphere&&go.copy(e.boundingSphere)):(l.geometry.boundingSphere||l.geometry.computeBoundingSphere(),go.copy(l.geometry.boundingSphere)),go.applyMatrix4(l.matrixWorld),Number.isFinite(go.radius)&&go.radius>0&&go.radius<4e3&&(n.box.expandByPoint(So.copy(go.center).addScalar(go.radius)),n.box.expandByPoint(So.copy(go.center).addScalar(-go.radius)))}for(let t of e.children)r(t,o,s)};r(e,!0,void 0)}var Do={focus:10};function Oo(e,t,n){let r=eo;ho();let i=fo.get(t);i||fo.set(t,i={sun:null,box:new et,stamp:-1,frame:0,n:0,layers:0});let a=e.info.render.frame;(i.stamp<0||i.layers!==n.layers.mask||i.stamp!==po&&a-i.frame>=10||a-i.frame>=45)&&(t.updateMatrixWorld(),Eo(t,n,i),i.layers=n.layers.mask,i.stamp=po,i.frame=a);let o=i.sun,s=n;if(!o||!s.isPerspectiveCamera||i.box.isEmpty())return;let c=o.shadow;o.castShadow||(o.castShadow=!0,c.mapSize.set(r.shadowMap,r.shadowMap)),c.radius=r.shadowSoft,c.intensity=1,o.updateMatrixWorld(),o.target.updateMatrixWorld(),yo.setFromMatrixPosition(o.matrixWorld),bo.setFromMatrixPosition(o.target.matrixWorld),_o.lookAt(yo,bo,xo).setPosition(yo),vo.copy(_o).invert(),s.updateMatrixWorld(),yo.setFromMatrixPosition(s.matrixWorld);let l=Math.max(2,yo.distanceTo(bo));Do.focus=l;let u=Math.min(s.far,l*2.4),d=Math.tan(s.fov*Math.PI/360),f=d*d*(1+s.aspect*s.aspect),p=Math.min(u,u*(1+f)/2),m=Math.sqrt((u-p)*(u-p)+u*u*f);s.getWorldDirection(Co),So.copy(yo).addScaledVector(Co,p).applyMatrix4(vo);let h=So.x-m,g=So.x+m,_=So.y-m,v=So.y+m,y=So.z+m,b=So.z-m,x=1/0,S=-1/0,C=1/0,w=-1/0,T=1/0,E=-1/0;for(let e=0;e<8;e++)wo.set(e&1?i.box.max.x:i.box.min.x,e&2?i.box.max.y:i.box.min.y,e&4?i.box.max.z:i.box.min.z).applyMatrix4(vo),x=Math.min(x,wo.x),S=Math.max(S,wo.x),C=Math.min(C,wo.y),w=Math.max(w,wo.y),T=Math.min(T,wo.z),E=Math.max(E,wo.z);h=Math.max(h,x),g=Math.min(g,S),_=Math.max(_,C),v=Math.min(v,w);let D=t.userData.sunReach;if(D&&(So.copy(D.at).applyMatrix4(vo),h=Math.max(h,So.x-D.r),g=Math.min(g,So.x+D.r),_=Math.max(_,So.y-D.r),v=Math.min(v,So.y+D.r),b=Math.max(b,So.z-D.r*1.5)),g<=h||v<=_)return;y=D?Math.min(E,So.z+D.r*1.5):Math.max(y,E),b=Math.max(b,T);let O=Math.max(g-h,v-_)*1.04,k=1.1**Math.ceil(Math.log(O)/Math.log(1.1)),A=k/r.shadowMap,j=Math.round((h+g)/2/A)*A,M=Math.round((_+v)/2/A)*A,N=c.camera;N.left=j-k/2,N.right=j+k/2,N.bottom=M-k/2,N.top=M+k/2,N.near=-y-2,N.far=-b+2,N.updateProjectionMatrix();let P=N.far-N.near;c.normalBias=A*(1.2+r.shadowSoft*.5),c.bias=-(A*1.5+.01)/P;let F=Math.max(1,Math.round(r.shadowEvery));c.autoUpdate=F===1,F>1&&i.n++%F===0&&(c.needsUpdate=!0)}var ko=`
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
`,Ao=`
void main() {
  gl_Position = vec4( position.xy, 0.0, 1.0 );
}
`,jo=`
${ko}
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
`,Mo=`
${ko}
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
`,No=`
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
`,Po=`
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
`,Fo=`
${ko}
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
uniform vec3 uGlare;
uniform float uVignette;
uniform vec3 uVignetteTint;
uniform float uVignetteRich;
uniform int uDebug;

#ifdef SMOOTH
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
#endif

void main() {
  vec2 px = floor( gl_FragCoord.xy ) + 0.5;
  #ifdef SMOOTH
    vec3 c = smoothed( px );
  #else
    vec3 c = texelFetch( tColor, ivec2( px ), 0 ).rgb;
  #endif
  float z = eyeZ( px );
  float k = 0.0;
  vec2 uv = gl_FragCoord.xy / uSize;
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
    // The shade deepens toward the color's own hue (green toward teal, pink toward rose).
    float top = max( max( c.r, c.g ), max( c.b, 1e-3 ) );
    c *= mix( vec3( 1.0 ), uAOTint * mix( vec3( 1.0 ), c / top, uAORich ), k );
    // Air between the camera and far things.
    c = mix( c, uHazeColor, uHaze * smoothstep( uHazeSpan.x, uHazeSpan.y, z ) );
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
  // The sun's haze, from just past the top right corner.
  float sunny = smoothstep( 1.05, 0.0, length( ( uv - vec2( 1.04, 1.08 ) ) * vec2( 1.0, 0.85 ) ) );
  c = 1.0 - ( 1.0 - c ) * ( 1.0 - uGlare * sunny * sunny );
  // Darker corners, deeper in each color's own hue (the edge of a lamp's pool of light).
  vec2 v = ( uv - 0.5 ) * vec2( 1.0, uSize.y / uSize.x * 1.3 );
  float vtop = max( max( c.r, c.g ), max( c.b, 1e-3 ) );
  c *= mix( vec3( 1.0 ), uVignetteTint * mix( vec3( 1.0 ), c / vtop, uVignetteRich ), uVignette * smoothstep( 0.3, 0.8, length( v ) ) );
  gl_FragColor = vec4( c, 1.0 );
}
`;function Io(e,t){let n=eo,r=e.render.bind(e),i=new we(1,1,{samples:n.samples,depthBuffer:!0});i.depthTexture=new W(1,1,L),i.isXRRenderTarget=!0;let a=()=>new we(1,1,{depthBuffer:!1,minFilter:at,magFilter:at}),o=new we(1,1,{depthBuffer:!1}),s=a(),c=a(),l=a(),u=a(),d={tDepth:{value:i.depthTexture},uUnproject:{value:new Fe},uBg:{value:+!t},uBounds:{value:new Se}},f=(e,t)=>new st({vertexShader:Ao,fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1}),p=f(jo,{...d,uRadius:{value:n.aoRadius},uScale:{value:.05},uRange:{value:n.aoRange},uHeight:{value:1}}),m={value:new Y},h=f(Mo,{...d,tColor:{value:i.texture},uTexel:{value:new Fe},uFocus:m}),g=f(No,{tSrc:{value:s.texture},uTexel:{value:new Fe},uFrom:{value:0}}),_=f(Po,{tSrc:{value:l.texture},tAdd:{value:c.texture},uTexel:{value:new Fe},uAddTexel:{value:new Fe}}),v=f(Fo,{...d,tColor:{value:i.texture},tAO:{value:o.texture},tGlow:{value:u.texture},tSoft:{value:s.texture},uSoftTexel:{value:new Fe},uFocus:m,uAOSize:{value:new Fe},uSize:{value:new Fe},uAO:{value:n.ao},uAOTint:{value:n.aoTint},uAORich:{value:n.aoRich},uGlow:{value:n.bloom},uSaturation:{value:n.saturation},uContrast:{value:n.contrast},uDarks:{value:n.darks},uBrights:{value:n.brights},uHaze:{value:n.haze},uHazeColor:{value:n.hazeColor},uHazeSpan:{value:new Fe},uGlare:{value:new Y(...n.glareTint).multiplyScalar(n.glare)},uVignette:{value:n.vignette},uVignetteTint:{value:n.vignetteTint},uVignetteRich:{value:n.vignetteRich},uDebug:{value:n.debug}});n.samples===0&&(v.defines={SMOOTH:``},i.texture.minFilter=i.texture.magFilter=at);let y=new Ct(new R(2,2));y.frustumCulled=!1;let b=new ae;b.add(y);let x=new be,S=new Fe,C=new Se,w=new Se;function T(t,n){(i.width!==t||i.height!==n)&&(i.texture.colorSpace=``,i.setSize(t,n),e.initRenderTarget(i),i.texture.colorSpace=Oe,o.setSize(Math.ceil(t/2),Math.ceil(n/2)),s.setSize(Math.ceil(t/4),Math.ceil(n/4)),c.setSize(Math.ceil(s.width/2),Math.ceil(s.height/2)),u.setSize(c.width,c.height),l.setSize(Math.ceil(c.width/2),Math.ceil(c.height/2)),v.uniforms.uAOSize.value.set(o.width,o.height),v.uniforms.uSize.value.set(t,n),v.uniforms.uSoftTexel.value.set(1/s.width,1/s.height))}let E=(t,n)=>{y.material=t,e.setRenderTarget(n),r(b,x)};return e.render=(a,f)=>{let y=f;if(e.getRenderTarget()!==null||!y.isPerspectiveCamera||!a.isScene)return r(a,f);Oo(e,a,f);let b=e.getPixelRatio();e.getDrawingBufferSize(S),T(S.x,S.y),e.getViewport(C).multiplyScalar(b).floor(),e.getScissor(w).multiplyScalar(b).floor();let x=e.getScissorTest();i.viewport.copy(C),i.scissor.copy(w),i.scissorTest=x,e.info.reset(),e.info.autoReset=!1;try{e.setRenderTarget(i),r(a,f)}catch(t){throw e.info.autoReset=!0,t}let D=y.projectionMatrix.elements,{11:O,15:k}=y.projectionMatrixInverse.elements;t?d.uUnproject.value.set(O,k):d.uUnproject.value.set(2*O,k-O);let A=d.uBounds.value;A.set(C.x,C.y,C.x+C.z-1,C.y+C.w-1),x&&(A.x=Math.max(A.x,w.x),A.y=Math.max(A.y,w.y),A.z=Math.min(A.z,w.x+w.z-1),A.w=Math.min(A.w,w.y+w.w-1)),p.uniforms.uHeight.value=C.w,p.uniforms.uScale.value=2*n.aoRadius/D[5];let j=y.userData.focus??Do.focus;v.uniforms.uHazeSpan.value.set(j*n.hazeFrom,j*n.hazeTo);let M=A.x<=0&&A.y<=0&&A.z>=S.x-1&&A.w>=S.y-1,N=M&&n.bloom>0,P=M&&n.focus>0;v.uniforms.uGlow.value=N?n.bloom:0,m.value.set(j*n.focusFrom,j*n.focusTo,P?n.focus:0);try{n.ao>0&&E(p,o),(N||P)&&(e.setScissorTest(!1),h.uniforms.uTexel.value.set(1/S.x,1/S.y),E(h,s),N&&(g.uniforms.tSrc.value=s.texture,g.uniforms.uTexel.value.set(1/s.width,1/s.height),g.uniforms.uFrom.value=n.bloomFrom,E(g,c),g.uniforms.tSrc.value=c.texture,g.uniforms.uTexel.value.set(1/c.width,1/c.height),g.uniforms.uFrom.value=0,E(g,l),_.uniforms.uTexel.value.set(1/l.width,1/l.height),_.uniforms.uAddTexel.value.set(1/u.width,1/u.height),E(_,u)),e.setScissorTest(x)),E(v,null)}finally{e.info.autoReset=!0}},{multisample:e=>n.samples>0,dispose(){e.render=r,i.depthTexture?.dispose();for(let e of[i,o,s,c,l,u])e.dispose();for(let e of[p,h,g,_,v])e.dispose();y.geometry.dispose()}}}var Lo=.008,Ro=`
uniform sampler2D tDepth;
uniform vec2 uUnproject;
uniform float uBg;
uniform vec4 uBounds;

// Distance from the eye (view-space depth) at a pixel of the full-size buffer; < 0 for the cleared background.
float softZ( vec2 px ) {
  // (The texel under the point, and its center: rounding the same way for every sample keeps pairs symmetric.)
  px = floor( clamp( px, uBounds.xy, uBounds.zw ) ) + 0.5;
  float d = texelFetch( tDepth, ivec2( px ), 0 ).r;
  if ( d == uBg ) return -1.0;
  return 1.0 / ( uUnproject.x * d + uUnproject.y );
}
`,zo=`
void main() {
  gl_Position = vec4( position.xy, 0.0, 1.0 );
}
`,Bo=`
${Ro}
uniform float uRadius;
uniform float uHeight;
uniform float uScale;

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
  float r = uRadius * uHeight;
  float sum = 0.0;
  for ( int i = 0; i < 8; i++ ) {
    float t = ( float( i ) + 0.5 ) / 8.0;
    float a = spin + float( i ) * 2.3999632;
    vec2 o = vec2( cos( a ), sin( a ) ) * r * sqrt( t );
    for ( int s = -1; s <= 1; s += 2 ) {
      float zs = softZ( px + float( s ) * o );
      // How much nearer the sample is, as a share of the distance (> 0: it's in front).
      float d = zs > 0.0 ? ( z / zs - 1.0 ) / uScale : -1.0;
      // Something far in front (a character against the distant hills) contributes nothing.
      float w = 1.0 - smoothstep( 0.6, 2.15, abs( d ) );
      sum += clamp( d, -1.0, 1.0 ) * w;
    }
  }
  sum /= 16.0;
  gl_FragColor = vec4( max( sum, 0.0 ), z, 0.0, 1.0 );
}
`,Vo=`
${Ro}
uniform sampler2D tColor;
uniform sampler2D tAO;
uniform vec4 uAOBounds;
uniform vec2 uTexel;
uniform bool uSmooth;

vec3 colorAt( vec2 px ) {
  return texture2D( tColor, clamp( px, uBounds.xy + 0.5, uBounds.zw + 0.5 ) * uTexel ).rgb;
}
// How bright a color looks, plus some of its hue, so pink on green of the same brightness still counts as an edge.
float edgeTone( vec3 c ) {
  return dot( c, vec3( 0.35, 0.5, 0.15 ) ) + 0.25 * abs( c.r - c.b );
}
float toneAt( vec2 px ) {
  return edgeTone( colorAt( px ) );
}
// FXAA 3.11 (Timothy Lottes' quality version): find which way the edge runs, walk along it both ways to its ends, and
// shift the pixel toward the edge by how far along the stair step it sits. Long, nearly level edges come out as even
// ramps instead of steps.
vec3 smoothed( vec2 px ) {
  vec3 m = texelFetch( tColor, ivec2( px ), 0 ).rgb;
  float mid = edgeTone( m );
  float n = toneAt( px + vec2( 0.0, -1.0 ) );
  float s = toneAt( px + vec2( 0.0, 1.0 ) );
  float w = toneAt( px + vec2( -1.0, 0.0 ) );
  float e = toneAt( px + vec2( 1.0, 0.0 ) );
  float hi = max( mid, max( max( n, s ), max( w, e ) ) );
  float lo = min( mid, min( min( n, s ), min( w, e ) ) );
  float range = hi - lo;
  if ( range < max( 0.0312, hi * 0.125 ) ) return m;
  float nw = toneAt( px + vec2( -1.0, -1.0 ) );
  float ne = toneAt( px + vec2( 1.0, -1.0 ) );
  float sw = toneAt( px + vec2( -1.0, 1.0 ) );
  float se = toneAt( px + vec2( 1.0, 1.0 ) );
  float level = abs( nw + sw - 2.0 * w ) + 2.0 * abs( n + s - 2.0 * mid ) + abs( ne + se - 2.0 * e );
  float upright = abs( nw + ne - 2.0 * n ) + 2.0 * abs( w + e - 2.0 * mid ) + abs( sw + se - 2.0 * s );
  bool flat_ = level >= upright;
  // The two neighbors across the edge, and which of them the edge lies toward.
  float a = flat_ ? n : w;
  float b = flat_ ? s : e;
  float ga = abs( a - mid );
  float gb = abs( b - mid );
  bool first = ga >= gb;
  float side = first ? -1.0 : 1.0;
  float gradient = 0.25 * max( ga, gb );
  float pairTone = 0.5 * ( ( first ? a : b ) + mid );
  bool below = mid < pairTone;
  vec2 across = flat_ ? vec2( 0.0, side ) : vec2( side, 0.0 );
  vec2 along = flat_ ? vec2( 1.0, 0.0 ) : vec2( 0.0, 1.0 );
  // Walk the line between the two rows (the bilinear read averages them) until the tone leaves the edge's.
  vec2 start = px + across * 0.5;
  float dn = 0.0;
  float dp = 0.0;
  float en = 0.0;
  float ep = 0.0;
  bool doneN = false;
  bool doneP = false;
  for ( int i = 0; i < 8; i++ ) {
    float stepBy = i < 1 ? 1.0 : i < 2 ? 1.5 : i < 6 ? 2.0 : i < 7 ? 4.0 : 8.0;
    if ( !doneN ) {
      dn += stepBy;
      en = toneAt( start - along * dn ) - pairTone;
      doneN = abs( en ) >= gradient;
    }
    if ( !doneP ) {
      dp += stepBy;
      ep = toneAt( start + along * dp ) - pairTone;
      doneP = abs( ep ) >= gradient;
    }
    if ( doneN && doneP ) break;
  }
  bool nearN = dn < dp;
  bool good = ( ( nearN ? en : ep ) < 0.0 ) != below;
  float shift = good ? 0.5 - min( dn, dp ) / ( dn + dp ) : 0.0;
  // A lone speck or a line thinner than a pixel: blend it with its neighbors by how much it stands out.
  float speck = clamp( abs( ( 2.0 * ( n + s + w + e ) + nw + ne + sw + se ) / 12.0 - mid ) / range, 0.0, 1.0 );
  speck = speck * speck * ( 3.0 - 2.0 * speck );
  shift = max( shift, speck * speck * 0.75 );
  return colorAt( px + across * shift );
}

void main() {
  vec2 px = floor( gl_FragCoord.xy ) + 0.5;
  vec3 c;
  if ( uSmooth ) c = smoothed( px );
  else c = texelFetch( tColor, ivec2( px ), 0 ).rgb;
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
      vec2 near = texelFetch( tAO, ivec2( clamp( hp + vec2( x, y ), uAOBounds.xy, uAOBounds.zw ) ), 0 ).rg;
      float w = near.g > 0.0 ? exp( -abs( near.g / z - 1.0 ) * 60.0 ) : 0.0;
      w *= ( x == 0 && y == 0 ) ? 2.0 : 1.0;
      ao += near.r * w;
      wsum += w;
    }
  }
  ao /= max( wsum, 1e-4 );
  float k = clamp( ao * 1.03, 0.0, 1.0 );
  // The shade deepens toward the color's own hue (green toward teal, pink toward rose), lilac on whites and greys.
  float top = max( max( c.r, c.g ), max( c.b, 1e-3 ) );
  vec3 tint = vec3( 0.53, 0.49, 0.57 ) * mix( vec3( 1.0 ), c / top, 0.2 );
  c *= mix( vec3( 1.0 ), tint, k );
  gl_FragColor = vec4( c, 1.0 );
}
`;function Ho(e,t){let n=e.render.bind(e),r=lt(`aa`),i=r!==`fxaa`,a=new we(1,1,{samples:i?4:0,depthBuffer:!0});a.depthTexture=new W(1,1,L),a.isXRRenderTarget=!0;let o=new we(1,1,{depthBuffer:!1,format:Ye,type:ie,minFilter:ce,magFilter:ce}),s={tDepth:{value:a.depthTexture},uUnproject:{value:new Fe},uBg:{value:+!t},uBounds:{value:new Se}},c=new st({vertexShader:zo,fragmentShader:Bo,uniforms:{...s,uRadius:{value:Lo},uHeight:{value:1},uScale:{value:.05}},depthTest:!1,depthWrite:!1}),l=new st({vertexShader:zo,fragmentShader:Vo,uniforms:{...s,tColor:{value:a.texture},tAO:{value:o.texture},uAOBounds:{value:new Se},uTexel:{value:new Fe},uSmooth:{value:!i}},depthTest:!1,depthWrite:!1}),u=new Ct(new R(2,2),c);u.frustumCulled=!1;let d=new ae;d.add(u);let f=new be,p=new Fe,m=new Se,h=new Se,g=!1;function _(t,n){(a.width!==t||a.height!==n||g)&&(g=!1,a.dispose(),a.samples=i?4:0,a.texture.colorSpace=``,a.setSize(t,n),e.initRenderTarget(a),a.texture.colorSpace=Oe,o.setSize(Math.ceil(t/2),Math.ceil(n/2)),l.uniforms.uTexel.value.set(1/t,1/n))}return e.render=(r,i)=>{Sa(r,i);let g=i;if(e.getRenderTarget()!==null||!g.isPerspectiveCamera)return n(r,i);let v=e.getPixelRatio();e.getDrawingBufferSize(p),_(p.x,p.y),e.getViewport(m).multiplyScalar(v).floor(),e.getScissor(h).multiplyScalar(v).floor(),a.viewport.copy(m),a.scissor.copy(h),a.scissorTest=e.getScissorTest();let y=s.uBounds.value;y.set(m.x,m.y,m.x+m.z-1,m.y+m.w-1),a.scissorTest&&(y.x=Math.max(y.x,h.x),y.y=Math.max(y.y,h.y),y.z=Math.min(y.z,h.x+h.z-1),y.w=Math.min(y.w,h.y+h.w-1)),l.uniforms.uAOBounds.value.copy(y).multiplyScalar(.5).floor();let{11:b,15:x}=g.projectionMatrixInverse.elements;t?s.uUnproject.value.set(b,x):s.uUnproject.value.set(2*b,x-b),c.uniforms.uHeight.value=m.w,c.uniforms.uScale.value=2*Lo/g.projectionMatrix.elements[5];let S=e.info.autoReset;try{e.setRenderTarget(a),n(r,i),e.info.autoReset=!1,u.material=c,e.setRenderTarget(o),n(d,f),u.material=l,e.setRenderTarget(null),n(d,f)}finally{e.info.autoReset=S,e.getRenderTarget()&&e.setRenderTarget(null)}},{multisample(e){return r===`msaa`||r===`fxaa`||e===i||(i=e,l.uniforms.uSmooth.value=!e,g=!0),i},dispose(){e.render=n,a.depthTexture?.dispose(),a.dispose(),o.dispose(),c.dispose(),l.dispose(),u.geometry.dispose()}}}var Uo=null;function Wo(){if(Uo)return clearTimeout(Uo.timer),Uo.users++,Uo.renderer;let e=document.createElement(`canvas`),t=e.getContext(`webgl2`,{antialias:!1,alpha:!1,stencil:!1,depth:!0,powerPreference:`high-performance`,preserveDrawingBuffer:it});if(!t)throw Error(`WebGL2 is not available`);let n=new Vi({canvas:e,context:t,reversedDepthBuffer:!0}),r=n.state.buffers.depth.getReversed(),i=ea?Io(n,r):Ho(n,r);return n.shadowMap.enabled=!0,r&&Go(n),n.outputColorSpace=Oe,n.toneMapping=0,Xi(n),n.debug.checkShaderErrors=!1,n.localClippingEnabled=!0,e.style.cssText=`display:block;width:100%;height:100%;touch-action:none;-webkit-tap-highlight-color:transparent;outline:none`,Uo={renderer:n,users:1,pass:i},n}function Go(e){let t=e.render.bind(e);e.render=(e,n)=>{let r=n;if(!r.updateProjectionMatrix||r._reversedDepth)return t(e,n);r._reversedDepth=!0,r.updateProjectionMatrix();try{t(e,n)}finally{r._reversedDepth=!1,r.updateProjectionMatrix()}}}function Ko(e,t){return Uo?.renderer===e?Uo.pass.multisample(t):t}function qo(e){if(!Uo||Uo.renderer!==e||(Uo.users--,Uo.users>0))return;let t=Uo;t.timer=setTimeout(()=>{Uo!==t||t.users>0||(Uo=null,t.pass.dispose(),t.renderer.dispose(),t.renderer.forceContextLoss())},6e4)}function Jo(e){Uo?.renderer===e&&(Uo=null)}function Yo(e){let t=[],n=[],r=(e,i)=>{let a=i||!e.visible;e.isLight?a&&e.visible&&(e.visible=!1,n.push(e)):e.visible||(e.visible=!0,t.push(e));for(let t of e.children)r(t,a)};return r(e,!1),()=>{for(let e of t)e.visible=!1;for(let e of n)e.visible=!0}}function Xo(e,t,n,r=null){let i=Yo(t),a;try{Sa(t,n),ea&&t.isScene&&Oo(e,t,n),a=e.compile(t,n,r)}finally{i()}let o=e.properties;return new Promise(t=>{let n=()=>{for(let e of a){let t=o.get(e).currentProgram;(!t||t.isReady())&&a.delete(e)}a.size===0?t():setTimeout(n,10)};e.extensions.has(`KHR_parallel_shader_compile`)?n():setTimeout(n,10)})}var Zo=1500;function Qo(e,t,n){let r=Yo(t),i=[];t.traverse(e=>{e instanceof Ct&&e.frustumCulled&&(e.frustumCulled=!1,i.push(e))});try{e.setScissor(0,0,8,8),e.setScissorTest(!0),e.render(t,n)}finally{e.setScissorTest(!1);for(let e of i)e.frustumCulled=!0;r()}let a=e.getContext(),o=a.fenceSync(a.SYNC_GPU_COMMANDS_COMPLETE,0);if(!o)return Promise.resolve();let s=performance.now();return new Promise(e=>{let t=()=>{if(a.clientWaitSync(o,a.SYNC_FLUSH_COMMANDS_BIT,0)===a.TIMEOUT_EXPIRED&&performance.now()-s<Zo)return void setTimeout(t,5);a.deleteSync(o),e()};t()})}var $o=`mapTouch`,es=m(`mapTouch`,`Map gestures`,`src/world/engine3d/roam.ts`,{lag:{value:.045,min:.01,max:.1,step:.005,label:`Touch smoothing`,unit:`s`,note:`how closely the map follows a turn or pinch`,main:!0}},{shared:!0}),ts=`roam`,ns=m(ts,`Roblox controls`,`src/world/engine3d/roam.ts`,{turn:{value:.32,min:.05,max:1,step:.01,label:`Camera turn`,unit:`°/px`,note:`degrees the camera swings per pixel of drag, side to side`,main:!0},tilt:{value:.22,min:.05,max:1,step:.01,label:`Camera tilt`,unit:`°/px`,note:`degrees it tilts per pixel of drag, up and down`},dragStart:{value:10,min:2,max:30,step:1,label:`Drag starts`,unit:`px`,note:`how far a finger moves before it turns the camera instead of tapping`},stickSide:{value:.5,min:.25,max:.7,step:.01,label:`Stick side`,note:`a drag that starts left of this share of the screen is the thumbstick`},stickReach:{value:.38,min:.2,max:.6,step:.01,label:`Stick reach`,note:`how far the knob travels, as a share of the stick`},stickDead:{value:.14,min:0,max:.4,step:.01,label:`Stick dead zone`,note:`a push smaller than this does nothing`,main:!0},speed:{value:1.25,min:.5,max:2.5,step:.05,label:`Walk speed`,unit:`×`,note:`a full push, times her walking speed`,main:!0}},{shared:!0}),rs=Math.PI/180;function is(e,t,n){let r=Math.min(1,Math.hypot(t,n)),i=ns.stickDead;if(r<=i)return{x:0,z:0,k:0};let a=(r-i)/(1-i),o=e*rs,s=-Math.sin(o),c=-Math.cos(o),l=Math.cos(o),u=-Math.sin(o),d=t/r,f=n/r;return{x:l*d+s*f,z:u*d+c*f,k:a}}var as=t(),os=`clamp(72px, 12vmin, 88px)`,ss=()=>Math.max(112,Math.min(184,Math.min(window.innerWidth,window.innerHeight)*.22))*ns.stickReach,cs=20,ls=5e4,us=()=>{document.documentElement.style.removeProperty(`--roam-left`)},ds=(0,At.forwardRef)(function({onStick:e},t){let n=y(),r=(0,At.useRef)(null),i=(0,At.useRef)(null),a=(0,At.useRef)(null),o=(0,At.useRef)(null),s=(0,At.useRef)({walk:!1}),c=(0,At.useRef)(null),l=()=>{c.current!==null&&clearTimeout(c.current),c.current=null,r.current&&(r.current.style.opacity=`0`,r.current.style.pointerEvents=`none`),document.documentElement.style.removeProperty(`--roam-left`)},u=()=>{l(),r.current&&(r.current.style.opacity=`0.8`,r.current.style.pointerEvents=`auto`),document.documentElement.style.setProperty(`--roam-left`,`calc(${os} + ${cs}px)`),c.current=n.later(l,2e3)};(0,At.useEffect)(()=>()=>{c.current!==null&&clearTimeout(c.current),us()},[]);let d=(t,n,a)=>{let o=Math.hypot(t,n);o>a&&(t*=a/o,n*=a/o);let s=(r.current?.offsetWidth??72)*ns.stickReach;i.current&&(i.current.style.transform=`translate(calc(-50% + ${(t/a*s).toFixed(1)}px), calc(-50% + ${(n/a*s).toFixed(1)}px))`),e(t/a,-n/a)},f=()=>{a.current=null,i.current&&(i.current.style.transform=`translate(-50%, -50%)`),r.current?.style.setProperty(`--lit`,`0`),e(0,0)};(0,At.useImperativeHandle)(t,()=>({show(e){let t=!!e?.walk,n=s.current;t!==n.walk&&(!t&&n.walk&&(a.current||o.current)&&(o.current=null,f()),t||l(),n.walk=t,r.current&&(r.current.style.display=t?``:`none`))},float(e,t,n,i){let c=r.current;if(!c||!s.current.walk||a.current)return;let l=o.current;l||(c.style.setProperty(`--lit`,`1`),l=o.current={cx:e,cy:t,r:ss()},u()),d(n-l.cx,i-l.cy,l.r)},sink(){o.current&&(o.current=null,f())}}));let p=e=>{let t=a.current;t&&t.pointer===e.pointerId&&d(e.clientX-t.cx,e.clientY-t.cy,t.r)};return(0,as.jsx)(as.Fragment,{children:(0,as.jsxs)(`div`,{ref:r,"aria-label":`Walk`,"data-roam":`stick`,onPointerDown:e=>{if(e.stopPropagation(),o.current)return;let t=r.current.getBoundingClientRect();r.current.setPointerCapture(e.pointerId),a.current={pointer:e.pointerId,cx:t.left+t.width/2,cy:t.top+t.height/2,r:ss()},r.current.style.setProperty(`--lit`,`1`),u(),p(e)},onPointerMove:p,onPointerUp:e=>a.current?.pointer===e.pointerId&&f(),onPointerCancel:e=>a.current?.pointer===e.pointerId&&f(),onLostPointerCapture:e=>a.current?.pointer===e.pointerId&&f(),style:{display:`none`,position:`absolute`,left:`calc(var(--safe-left, 0px) + ${cs}px)`,bottom:`calc(var(--safe-bottom, 0px) + ${cs}px)`,width:os,height:os,borderRadius:`50%`,background:`radial-gradient(circle, rgba(255,255,255,.55) 0 30%, rgba(255,182,214,.5) 31% 100%)`,border:`3px solid rgba(255,255,255,.9)`,boxShadow:`0 4px 14px rgba(43,35,48,.22), inset 0 0 0 calc(var(--lit, 0) * 6px) rgba(255,79,154,.45)`,zIndex:ls,touchAction:`none`,opacity:0,pointerEvents:`none`,transition:`opacity .3s ease-out`},children:[(0,as.jsx)(`svg`,{viewBox:`-50 -50 100 100`,width:`100%`,height:`100%`,style:{position:`absolute`,inset:0,pointerEvents:`none`,opacity:.85},children:[0,90,180,270].map(e=>(0,as.jsx)(`path`,{d:`M0,-44 L-8,-33 L8,-33 Z`,fill:`#fff`,transform:`rotate(${e})`},e))}),(0,as.jsx)(`div`,{ref:i,style:{position:`absolute`,left:`50%`,top:`50%`,width:`46%`,height:`46%`,transform:`translate(-50%, -50%)`,borderRadius:`50%`,background:`radial-gradient(circle at 38% 34%, #ff9ccb, var(--hotpink, #ff4f9a) 70%)`,border:`3px solid #fff`,boxShadow:`0 4px 10px rgba(43,35,48,.3)`,pointerEvents:`none`}})]})})});function fs({make:e,name:t,qaKey:n,onMode:r,worldRef:i,anchors:a,paused:s=!1}){let c=y(),l=(0,At.useRef)(s);l.current=s;let u=(0,At.useRef)(null),d=(0,At.useRef)(null),p=(0,At.useRef)(new Map),m=(0,At.useRef)(r);m.current=r;let h=(0,At.useRef)(null),g=(0,At.useRef)(null),_=(0,At.useRef)(null);return(0,At.useEffect)(()=>{let r=u.current,a=performance.now(),s=Wo(),v;try{v=e(s)}catch(e){throw qo(s),Error(`${t} could not be built`,{cause:e})}let y=Ca(s,v.scene);i.current=v,v.setAnchorElements(p.current);let b=s.domElement;r.prepend(b);let x={rig:v.rig,qa:()=>v.qa(),host:r,renderer:s,snapshot:()=>(v.render(),b.toDataURL(`image/png`))};kt.attach(x);let S={scene:v.scene,camera:v.rig.camera,renderer:s,render:()=>v.render(),qa:()=>v.qa(),multisample:e=>Ko(s,e)};it&&(window.__kaylee3d=S);let C=Number(lt(`dpr`)),w=C>0?C:0,T=navigator.maxTouchPoints>0?1.75:2,E=w||Math.min(window.devicePixelRatio||1,T),D=Ko(s,!0),O=lt(`aa`)===`msaa`,k=Fa.on?new Fa(r):null,A=it?null:new $a(E,a,f?new Ji(s,r):void 0),j=!1,M=!1,N,P=()=>{N=void 0;let e=r.getBoundingClientRect(),t=r.offsetWidth?e.width/r.offsetWidth:1,n=e.width/t,i=e.height/t;s.setPixelRatio(E),s.setSize(n,i,!1),k?.event(`resize ${Math.round(n)}x${Math.round(i)} dpr ${E}`),v.setSize(n,i,d.current?.offsetHeight??104),j&&!M&&v.render()};P();let F=new ResizeObserver(P);F.observe(r);let I=0,L=()=>{clearTimeout(I),I=c.later(P,250)};window.addEventListener(`orientationchange`,L),window.visualViewport?.addEventListener(`resize`,L);let R=[],ee=[],te=0,ne=0,re=()=>{},ie,z=null,ae=()=>{j||M||(j=!0,re=Oa((e,t,n)=>{if(l.current){A?.skip();return}let r=performance.now();kt.frozen?v.rig.update(t):v.update(t);let i=performance.now();v.render();let a=performance.now();b.style.visibility&&(b.style.visibility=``),A?.frame(e,!n&&!kt.frozen,i-r,a-i,v.stats.calls,v.stats.tris),k&&k.frame(e,{update:i-r,render:a-i,calls:v.stats.calls,tris:v.stats.tris,dpr:E,programs:s.info.programs?.length??0,finger:se.size>0,note:v.perfNote?.()??``},{m:v.rig.camera.matrixWorld.elements,focus:v.perfFocus?.()??null}),v.placeAnchors();let c=v.roam?.()??null;_.current?.show(c);let u=c?.walk?ts:c&&v.rig.shot?.objectFit?$o:void 0;if(u!==ie&&(z?.(),ie=u,z=u?o.claim(u):null),R[te++%120]=t*1e3,te%30==0){let e=Math.min(te,120),t=0;for(let t=0;t<e;t++)ee[t]=R[t];ee.length=e,ee.sort((e,t)=>e-t);for(let n=0;n<e;n++)t+=ee[n];v.stats.fps=Math.round(1e3/(t/e)),v.stats.p95=Math.round(ee[Math.floor(e*.95)]??0)}it||n||v.calm||(ne=Ea(t)?ne+1:Math.max(0,ne-2),ne>90&&D&&!O?(k?.event(`edges msaa→fxaa`),D=Ko(s,!1),A?.quality(E),ne=0):ne>90&&E>1&&!w&&(k?.event(`dpr ${E}→${Math.max(1,E-.25)}`),E=Math.max(1,E-.25),A?.quality(E),ne=0,P()))},()=>l.current||v.calm))},B=!1,oe=Xo(s,v.scene,v.rig.camera);oe.then(()=>B=!0,()=>B=!0),b.style.visibility=`hidden`,oe.then(()=>M?void 0:Qo(s,v.scene,v.rig.camera)).then(ae,ae);let V=(e,t=!1)=>{if(!t||!N){let e=r.getBoundingClientRect();N={left:e.left,top:e.top,scale:r.offsetWidth?e.width/r.offsetWidth:1}}let{left:n,top:i,scale:a}=N;return{x:(e.clientX-n)/a,y:(e.clientY-i)/a}},se=new Map,H=null,U=!1,ce=null,W=()=>[...se.keys()].filter(e=>e!==ce?.pointer),le=()=>!!v.roam?.()&&v.rig.turnable,ue=(e,t)=>{let n=se.get(e),r=se.get(t);return n&&r?Math.max(1,Math.hypot(n.x-r.x,n.y-r.y)):0},de=e=>{if(ce?.pointer===e.pointerId){_.current?.float(ce.cx,ce.cy,e.clientX,e.clientY);return}let t=H,n=V(e,!!t);se.has(e.pointerId)&&se.set(e.pointerId,n);let i=e.pointerType===`touch`;if(t?.kind===`pinch`){if(e.pointerId===t.a||e.pointerId===t.b){let e=ue(t.a,t.b),n=se.get(t.a),r=se.get(t.b);e&&n&&r&&v.rig.zoomAt(t.z0*t.d0/e,(n.x+r.x)/2,(n.y+r.y)/2,i)}return}let a=h.current,o=!!a&&a.pointer===e.pointerId;if(o&&t?.kind===`turn`){v.rig.turn(-(n.x-t.x)*ns.turn,(n.y-t.y)*ns.tilt,i),t.x=n.x,t.y=n.y;return}let s=o&&!U?Math.hypot(n.x-a.x,n.y-a.y):0;if(o&&s>ns.dragStart){if(v.roam?.()?.walk&&!ce&&a.x<r.offsetWidth*ns.stickSide){v.pointerUp(),ce={pointer:a.pointer,cx:a.cx,cy:a.cy},h.current=null,_.current?.float(a.cx,a.cy,e.clientX,e.clientY);return}if(le()){if(v.pointerUp(),H={kind:`turn`,x:n.x,y:n.y},i&&v.rig.shot?.objectFit){let e=1-ns.dragStart/s;v.rig.turn(-(n.x-a.x)*e*ns.turn,(n.y-a.y)*e*ns.tilt,!0)}return}}v.pointerMove(n.x,n.y,a?.x??n.x,a?.y??n.y,o)},fe=e=>{let t=se.delete(e.pointerId);if(ce?.pointer===e.pointerId){ce=null,_.current?.sink();return}let n=H;if(n?.kind===`pinch`){t&&!W().length&&(H=null);return}let r=h.current;if(!r||r.pointer!==e.pointerId)return;if(h.current=null,U=!1,n?.kind===`turn`){H=null;return}let i=V(e);v.pointerUp(),Math.hypot(i.x-r.x,i.y-r.y)<14&&performance.now()-r.t<900&&v.tap(i.x,i.y,r.id)},pe=(e,t)=>{if(e.button>0)return;let n=V(e);if(se.set(e.pointerId,n),H?.kind===`pinch`)return;let r=W();if(r.length===2&&le()&&!U){let[e,t]=r;h.current&&H?.kind!==`turn`&&v.pointerUp(),h.current=null,H={kind:`pinch`,a:e,b:t,d0:ue(e,t),z0:v.rig.user.zoom}}else h.current||(h.current={x:n.x,y:n.y,cx:e.clientX,cy:e.clientY,t:performance.now(),pointer:e.pointerId,id:t},v.pointerDown(n.x,n.y,t),U=v.roamGrabbed?.()??!1)},me=new Set,he={KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]},ge=()=>{let e=0,t=0;for(let n of me)e+=he[n][0],t+=he[n][1];let n=Math.hypot(e,t)||1;v.roamStick?.(e/n,t/n)},_e=e=>e.target instanceof HTMLElement&&(e.target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)),ve=e=>{let t=v.roam?.();!t||_e(e)||e.metaKey||e.ctrlKey||e.altKey||he[e.code]&&t.walk&&(me.add(e.code),ge(),e.preventDefault())},ye=e=>{me.delete(e.code)&&ge()},be=()=>{me.size&&(me.clear(),ge())};window.addEventListener(`keydown`,ve),window.addEventListener(`keyup`,ye),window.addEventListener(`blur`,be);let xe=e=>pe(e);b.addEventListener(`pointerdown`,xe),window.addEventListener(`pointermove`,de),window.addEventListener(`pointerup`,fe),window.addEventListener(`pointercancel`,fe),g.current=(e,t)=>pe(e.nativeEvent,t);let Se=e=>e.preventDefault(),G=navigator.maxTouchPoints===0,Ce=null,we=e=>{e.preventDefault(),G&&le()&&(Ce=v.rig.user.zoom)},K=e=>{e.preventDefault();let t=e;if(Ce===null||!t.scale||!le())return;let n=t.clientX!==void 0&&t.clientY!==void 0?V({clientX:t.clientX,clientY:t.clientY}):{x:r.offsetWidth/2,y:r.offsetHeight/2};v.rig.zoomAt(Ce/t.scale,n.x,n.y)},Te=e=>{e.preventDefault(),Ce=null},Ee=e=>{if(!le()||(e.preventDefault(),Ce!==null))return;let t=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?400:1),n=e.ctrlKey?.01:.002,r=V(e);v.rig.zoomAt(v.rig.user.zoom*Math.exp(Math.max(-60,Math.min(60,t))*n),r.x,r.y)};r.addEventListener(`gesturestart`,we),r.addEventListener(`gesturechange`,K),r.addEventListener(`gestureend`,Te),r.addEventListener(`wheel`,Ee,{passive:!1}),r.addEventListener(`dblclick`,Se);let De=e=>{e.preventDefault(),re(),A?.end(`gpu_lost`),Jo(s),m.current(`lost`)};b.addEventListener(`webglcontextlost`,De);let Oe=()=>{let e=0;return v.scene.traverseVisible(t=>{let n=t.geometry;t.isMesh&&n?.attributes.position&&(e+=n.attributes.position.count*(t.isInstancedMesh?t.count:1))}),e};return window[n]=()=>({mode:`webgl`,...v.qa(),stats:{...v.stats,dpr:E,msaa:D,programs:s.info.programs?.length??0,vertices:Oe()},memory:v.memory()}),()=>{re(),A?.dispose(),k?.dispose(),z?.(),kt.detach(x),window.__kaylee3d===S&&delete window.__kaylee3d,F.disconnect(),clearTimeout(I),window.removeEventListener(`orientationchange`,L),window.visualViewport?.removeEventListener(`resize`,L),b.removeEventListener(`pointerdown`,xe),window.removeEventListener(`pointermove`,de),window.removeEventListener(`pointerup`,fe),window.removeEventListener(`pointercancel`,fe),window.removeEventListener(`keydown`,ve),window.removeEventListener(`keyup`,ye),window.removeEventListener(`blur`,be),b.removeEventListener(`webglcontextlost`,De),r.removeEventListener(`gesturestart`,we),r.removeEventListener(`gesturechange`,K),r.removeEventListener(`gestureend`,Te),r.removeEventListener(`wheel`,Ee),r.removeEventListener(`dblclick`,Se),g.current=null,window[n]&&delete window[n],M=!0,v.timers?.dispose();let e=()=>{y(),v.dispose()};B?e():oe.then(e,e),i.current=null,b.remove(),qo(s)}},[]),(0,as.jsxs)(`div`,{ref:u,style:{position:`absolute`,inset:0,isolation:`isolate`,touchAction:`none`,userSelect:`none`,WebkitUserSelect:`none`},children:[(0,as.jsx)(`div`,{ref:d,style:{position:`absolute`,left:0,top:0,width:0,height:`var(--top-clear)`,pointerEvents:`none`}}),a({onDown:(e,t)=>g.current?.(e,t),onKey:e=>i.current?.tap(0,0,e),onHover:e=>i.current?.hoverAnchor?.(e)},p.current),(0,as.jsx)(ds,{ref:_,onStick:(e,t)=>i.current?.roamStick?.(e,t)})]})}var ps=Math.PI/180,ms=1.2,hs=class{camera=new C(pt.fov,1,.3,300);w=1;h=1;top=0;goal=null;cur={center:new Y,yaw:0,pitch:30,dist:20};fits=new Map;probe=new C;lag=.35;fov=null;over=null;quick=0;touch=!1;user={yaw:0,pitch:0,zoom:1,panX:0,panZ:0};cine=null;handBack=0;setCine(e){if(e)this.cine=e;else{if(!this.cine)return;let e=this.cine,t=e.eye.clone().sub(e.look),n=Math.max(.5,t.length()),r=Math.atan2(t.x,t.z)/ps,i=this.goal?this.aim(this.goal).yaw:r;r+=Math.round((i-r)/360)*360,this.cur.center.copy(e.look),this.cur.yaw=r,this.cur.pitch=Math.asin(Math.max(-1,Math.min(1,t.y/n)))/ps,this.cur.dist=n,this.cine=null,this.handBack=ms,this.place()}}get cinema(){return!!this.cine}get lens(){return this.over?.fov??this.fov??pt.fov}setSize(e,t,n){this.w=Math.max(1,e),this.h=Math.max(1,t),this.top=Math.max(0,Math.min(n,t*.4)),this.fits.clear();let r=this.camera;r.fov=this.lens,r.aspect=this.w/(this.h+this.top),r.setViewOffset(this.w,this.h+this.top,0,0,this.w,this.h),r.updateProjectionMatrix(),this.place()}setShot(e,t=!1){if(this.goal=e,t){let t=this.aim(e);this.cur.center.copy(t.center),this.cur.yaw=t.yaw,this.cur.pitch=t.pitch,this.cur.dist=t.dist,this.place()}}get shot(){return this.goal}setOverride(e,t=!1){let n=this.lens;this.over=e,this.lens!==n&&this.setSize(this.w,this.h,this.top),this.quick=.4,this.touch=!1,t&&this.goal&&this.setShot(this.goal,!0)}framed(){if(this.cine){let e=this.cine,t=e.eye.clone().sub(e.look),n=t.length();return{center:e.look.clone(),yaw:Math.atan2(t.x,t.z)/ps,pitch:Math.asin(t.y/Math.max(1e-6,n))/ps,dist:n,fov:e.fov}}return this.goal?{...this.aim(this.goal),fov:this.lens}:null}turn(e,t,n=!1){let r=this.goal?.roam;if(!r)return!1;let i=this.user;return i.yaw=vs(i.yaw+e,r.yaw),i.pitch=vs(i.pitch+t,r.pitch),this.touch=n,this.quick=Math.max(this.quick,.12),!0}zoomAt(e,t,n,r=!1){let i=t/this.w*2-1,a=1-n/(this.h+this.top)*2,o=this.goal,s=o?.roam;if(!o||!s)return!1;let c=this.user,l=c.zoom,u=vs(e,s.zoom);if(u!==l&&o.objectFit){let e=this.cur.dist*Math.tan(this.camera.fov*ps/2),t=e*this.camera.aspect,n=this.cur.yaw*ps,r=1-u/l,o=i*t*r,s=a*e*r/Math.max(.35,Math.sin(this.cur.pitch*ps));c.panX+=Math.cos(n)*o-Math.sin(n)*s,c.panZ+=-Math.sin(n)*o-Math.cos(n)*s}return c.zoom=u,this.touch=r,this.clampPan(o),this.quick=Math.max(this.quick,.12),!0}clampPan(e){let t=this.user,n=e.objectFit?Math.max(e.half.x,e.half.z)*Math.max(0,1-t.zoom):0;t.panX=Math.max(-n,Math.min(n,t.panX)),t.panZ=Math.max(-n,Math.min(n,t.panZ))}resetTurn(){this.user.yaw=this.user.pitch=0,this.user.zoom=1,this.user.panX=this.user.panZ=0}get turnable(){return!!this.goal?.roam}refit(){this.fits.clear(),this.camera.fov!==this.lens&&this.setSize(this.w,this.h,this.top)}update(e){let t=this.goal;if(!t){this.cine&&this.place();return}let n=this.touch&&t.objectFit&&t.roam?es.lag:.06,r=this.quick>0?Math.min(this.lag,n):this.handBack>0?Math.max(this.lag,.32+.5*(this.handBack/ms)):this.lag;this.quick=Math.max(0,this.quick-e),this.handBack=Math.max(0,this.handBack-e);let i=1-Math.exp(-e/Math.max(.01,r));!this.cine&&Math.abs(this.camera.fov-this.lens)>.001&&(this.camera.fov=this.handBack>0?this.camera.fov+(this.lens-this.camera.fov)*i:this.lens,this.camera.updateProjectionMatrix());let a=this.aim(t);this.cur.center.lerp(a.center,i),this.cur.yaw+=(a.yaw-this.cur.yaw)*i,this.cur.pitch+=(a.pitch-this.cur.pitch)*i,this.cur.dist+=(a.dist-this.cur.dist)*i,this.place()}get yaw(){return this.cur.yaw}get moving(){if(this.cine)return!0;let e=this.goal;if(!e)return!1;let t=this.aim(e);return this.cur.center.distanceToSquared(t.center)>1e-4||Math.abs(t.yaw-this.cur.yaw)>.05||Math.abs(t.dist-this.cur.dist)>.02}aim(e){let t=this.turned(e),n=this.over;if(!n){let n=this.fit(e);return{center:this.panned(t,this.centered(t,t.yaw,t.pitch,n)),yaw:t.yaw,pitch:t.pitch,dist:n*(t.zoom??1)}}let r=n.mode===`lock`?n.yaw:t.yaw+n.yaw,i=Math.max(-20,Math.min(89,n.mode===`lock`?n.pitch:t.pitch+n.pitch)),a=this.fit({...t,yaw:r,pitch:i})*n.zoom,o=a*(t.zoom??1),s=r*ps,c=this.panned(t,this.centered(t,r,i,a));return c.x+=Math.cos(s)*n.px,c.z-=Math.sin(s)*n.px,c.y+=n.py,{center:c,yaw:r,pitch:i,dist:o}}panned(e,t){return!e.roam||!e.objectFit||(t.x+=this.user.panX,t.z+=this.user.panZ),t}turned(e){let t=e.roam;if(!t)return e;let n=this.user;return n.yaw=vs(n.yaw,t.yaw),n.pitch=vs(n.pitch,t.pitch),n.zoom=vs(n.zoom,t.zoom),this.clampPan(e),!n.yaw&&!n.pitch&&n.zoom===1?e:{...e,yaw:e.yaw+n.yaw,pitch:Math.max(-20,Math.min(85,e.pitch+n.pitch)),zoom:n.zoom}}place(){let e=this.cine;if(e){let t=this.over?.fov??e.fov;Math.abs(this.camera.fov-t)>.001&&(this.camera.fov=t,this.camera.updateProjectionMatrix()),this.camera.position.copy(e.eye),this.camera.lookAt(e.look),this.camera.userData.focus=e.eye.distanceTo(e.look),e.roll&&this.camera.rotateZ(e.roll);return}let{center:t,yaw:n,pitch:r,dist:i}=this.cur;this.camera.position.copy(t).add(gs(n,r,i)),this.camera.lookAt(t),this.camera.userData.focus=i}get room(){return{x:.94,y:(this.h-this.top)/(this.h+this.top)*.94}}lensProbe(){let e=this.probe;return e.fov=this.lens,e.aspect=this.camera.aspect,e.updateProjectionMatrix(),e}spread(e,t,n,r){let i=this.lensProbe();i.position.copy(gs(t,n,r)),i.lookAt(0,0,0);let a=i.position.clone(),o=new Y(1,0,0).applyQuaternion(i.quaternion),s=new Y(0,1,0).applyQuaternion(i.quaternion),c=Math.tan(i.fov*ps/2),l=c*i.aspect,u=new Y,d=0,f=0,p=0,m=0;for(let t=0;t<5;t++){i.position.copy(a).addScaledVector(o,d).addScaledVector(s,f),i.updateMatrixWorld();let t=1/0,n=-1/0,h=1/0,g=-1/0;for(let r of[-1,1])for(let a of[-1,1])for(let o of[-1,1]){if(u.set(r*e.x,a*e.y,o*e.z).project(i),u.z>1)return null;t=Math.min(t,u.x),n=Math.max(n,u.x),h=Math.min(h,u.y),g=Math.max(g,u.y)}p=(n-t)/2,m=(g-h)/2,d+=(t+n)/2*r*l,f+=(h+g)/2*r*c}return{ax:d,ay:f,ex:p,ey:m,right:o,up:s}}centered(e,t,n,r){let i=e.center.clone();if(!e.objectFit||e.follow)return i;let a=this.spread(e.half,t,n,r);return a?i.addScaledVector(a.right,a.ax).addScaledVector(a.up,a.ay):i}fit(e){let t=e.follow?0:e.yaw,n=e.follow?void 0:e.objectFit,r=`${e.half.x.toFixed(2)},${e.half.y.toFixed(2)},${e.half.z.toFixed(2)},${t.toFixed(2)},${e.pitch.toFixed(2)},${e.minDist},${e.maxDist},${n}`,i=this.fits.get(r);if(i!==void 0)return i;let a=this.room;if(n){let i=_s(r=>{let i=this.spread(e.half,t,e.pitch,r);if(!i)return!1;let o=i.ex/a.x,s=i.ey/a.y;return(n===`cover`?Math.min(o,s):Math.max(o,s))<=1},e.minDist??2,e.maxDist??120);return this.fits.set(r,i),i}let o=this.lensProbe(),s=a.y,c=a.x,l=new Y,u=n=>{o.position.copy(gs(t,e.pitch,n)),o.lookAt(0,0,0),o.updateMatrixWorld();for(let t of[-1,1])for(let n of[-1,1])for(let r of[-1,1])if(l.set(t*e.half.x,n*e.half.y,r*e.half.z).project(o),l.z>1||Math.abs(l.x)>c||Math.abs(l.y)>s)return!1;return!0},d=e.minDist??2,f=e.maxDist??120;if(u(d))f=d;else for(let e=0;e<28;e++){let e=(d+f)/2;u(e)?f=e:d=e}return this.fits.set(r,f),f}};function gs(e,t,n){let r=e*ps,i=t*ps;return new Y(Math.sin(r)*Math.cos(i),Math.sin(i),Math.cos(r)*Math.cos(i)).multiplyScalar(n)}function _s(e,t,n){if(e(t))return t;for(let r=0;r<28;r++){let r=(t+n)/2;e(r)?n=r:t=r}return n}var vs=(e,[t,n])=>Math.max(t,Math.min(n,e)),ys=class{items=new Set;add(e){return this.items.add(e),e}dispose(){for(let e of this.items)e.dispose();this.items.clear()}},bs=new Y;function xs(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;bs.copy(t),bs[r]=0,bs.normalize();let l=.5*o/(o+s),u=1-bs.angleTo(e)/c;return Math.sign(bs[n])===1?u*l:s/(o+s)+l+l*(1-u)}var Ss=class e extends gt{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new Y,c=new Y,l=new Y(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new Y,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=xs(m,c,`z`,`y`,i,n),f[a+1]=1-xs(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-xs(m,c,`z`,`y`,i,n),f[a+1]=1-xs(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-xs(m,c,`x`,`z`,i,e),f[a+1]=xs(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-xs(m,c,`x`,`z`,i,e),f[a+1]=1-xs(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-xs(m,c,`x`,`y`,i,e),f[a+1]=1-xs(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=xs(m,c,`x`,`y`,i,e),f[a+1]=1-xs(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function Cs(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new Ve;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=ws(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=ws(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function ws(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new Le(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}function Ts(e,t=1e-4){t=Math.max(t,2**-52);let n={},r=e.getIndex(),i=e.getAttribute(`position`),a=r?r.count:i.count,o=0,s=Object.keys(e.attributes),c=[],l=new Map,u=[],d=[`getX`,`getY`,`getZ`,`getW`],f=t*.5,p=10**Math.log10(1/t),m=f*p;for(let t=0;t<a;t++){let i=r?r.getX(t):t,a=``;for(let t=0,n=s.length;t<n;t++){let n=s[t],r=e.getAttribute(n),o=r.itemSize;for(let e=0;e<o;e++)a+=`${Math.trunc(r[d[e]](i)*p+m)},`}a in n?u.push(n[a]):(c.push(i),n[a]=o,u.push(o),o++)}let h=e.clone();for(let t in e.attributes)h.setAttribute(t,Ds(e.attributes[t],c,l));for(let t in e.morphAttributes)h.morphAttributes[t]=e.morphAttributes[t].map(e=>Ds(e,c,l));return h.setIndex(u),h}function Es(e,t){if(t===0)return console.warn(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.`),e;if(t===2||t===1){let n=e.getIndex();if(n===null){let t=[],r=e.getAttribute(`position`);if(r!==void 0){for(let e=0;e<r.count;e++)t.push(e);e.setIndex(t),n=e.getIndex()}else return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.`),e}let r=n.count-2,i=[];if(t===2)for(let e=1;e<=r;e++)i.push(n.getX(0)),i.push(n.getX(e)),i.push(n.getX(e+1));else for(let e=0;e<r;e++)e%2==0?(i.push(n.getX(e)),i.push(n.getX(e+1)),i.push(n.getX(e+2))):(i.push(n.getX(e+2)),i.push(n.getX(e+1)),i.push(n.getX(e)));return i.length/3!==r&&console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.`),e.setIndex(i),e.clearGroups(),e}return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:`,t),e}function Ds(e,t,n=new Map){let r=e.isInterleavedBufferAttribute,i=r?e.data:e,a=r?i.stride:e.itemSize,o=r?n.get(i):void 0;if(o===void 0){let s=new i.array.constructor(t.length*a);for(let e=0;e<t.length;e++)for(let n=0;n<a;n++)s[e*a+n]=i.array[t[e]*a+n];o=r?new i.constructor(s,a,i.meshPerAttribute):new e.constructor(s,e.itemSize,e.normalized,e.meshPerAttribute),o.setUsage(i.usage),r&&n.set(i,o)}let s=r?new e.constructor(o,e.itemSize,e.offset,e.normalized):o;return s.name=e.name,r||(s.gpuType=e.gpuType),s}var Os={pink:`#FF8FB8`,hotpink:`#FF4F9A`,lavender:`#D9CCFF`,lavenderDark:`#B9A6F5`,butter:`#FBEA9A`,mint:`#8FE3C8`,sky:`#A8DCFF`,peach:`#FFC2A8`,cream:`#FFF7F0`,gold:`#FFC83D`,ink:`#2B2330`},ks=null;function As(){return ks||(ks=new Qe(new Uint8Array(pt.bands.length*4),pt.bands.length,1,ze),ks.minFilter=ks.magFilter=ce,ks.generateMipmaps=!1,js()),ks}function js(){if(!ks)return;let e=ks.image.data;pt.bands.forEach((t,n)=>t.forEach((t,r)=>e[n*4+r]=Math.round(t*255))),pt.bands.forEach((t,n)=>e[n*4+3]=255),ks.needsUpdate=!0}var Ms=new Map;function Ns(e=`#ffffff`,t=!1){let n=`${new X(e).getHexString()}|${t}`,r=Ms.get(n);return r||(r=new S({color:e,vertexColors:t,gradientMap:As()}),Ms.set(n,r)),r}function Ps(e,t=1){let n=ea?t:1,r=new Me(`#FFF7F0`,pt.ambient*Math.PI),i=new me(`#FFF7F0`,pt.sun*Math.PI);return i.position.set(uo[0]*n,uo[1],uo[2]),e.add(r,i,i.target),{ambient:r,sun:i,follow(e,t,a){i.target.position.set(e,t,a),i.position.set(e+uo[0]*n,t+uo[1],a+uo[2]),r.intensity=pt.ambient*Math.PI,i.intensity=pt.sun*Math.PI}}}var Fs=1.5,Is=Os.hotpink,Ls={uRes:{value:new Fe(1,1)},...Re.clone(Q.fog)},Rs=`
  #include <fog_pars_vertex>
  uniform vec2 uRes;
  uniform float uBias;
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    // Slid toward the camera along its own view ray (same spot on screen, only nearer), so a line where one piece
    // rests on another (bangs on the forehead) isn't hidden by the surface it rests on.
    mvPosition.xyz -= normalize(mvPosition.xyz) * uBias;
    vec4 clip = projectionMatrix * mvPosition;
    vec3 n = normalMatrix * normal;
    vec2 dir = (projectionMatrix * vec4(n, 0.0)).xy;
    float len = length(dir);
    dir = len > 1e-5 ? dir / len : vec2(0.0);
    // Thinner lines on things far away, never thicker than PX.
    float w = ${Fs.toFixed(2)} * clamp(14.0 / max(clip.w, 1.0), 0.55, 1.0);
    clip.xy += dir * w * 2.0 / uRes * clip.w;
    gl_Position = clip;
    #include <fog_vertex>
  }
`,zs=`
  #include <fog_pars_fragment>
  uniform vec3 uColor;
  void main() {
    gl_FragColor = vec4(uColor, 1.0);
    #include <fog_fragment>
  }
`,Bs=new Map;function Vs(e,t){let n=`${e}|${t}`,r=Bs.get(n);return r||(r=new st({uniforms:{...Ls,uColor:{value:new X(e)},uBias:{value:t}},vertexShader:Rs,fragmentShader:zs,side:1,fog:!0}),Bs.set(n,r)),r}var Hs=new WeakMap;function Us(e,t={}){Hs.set(e,t)}function Ws(e,t){let n=e.clone();for(let e of Object.keys(n.attributes))e!==`position`&&n.deleteAttribute(e);t!==void 0&&n.index&&n.setIndex(Array.from(n.index.array.slice(0,t)));let r=Ts(n,.001);return n.dispose(),r.computeVertexNormals(),r}var Gs=new WeakMap;function Ks(e,t){let n=Gs.get(e);if(!n){let r=t.hull?.()??Ws(e,t.count),i=()=>{e.removeEventListener(`dispose`,i),Gs.delete(e),r.dispose()};e.addEventListener(`dispose`,i),Gs.set(e,n=r)}return n}var qs=new WeakMap;function Js(e,t){let n=[];e.traverse(e=>{let t=e instanceof Ct&&Hs.get(e.geometry);t&&n.push([e,t])});for(let[e,r]of n){let n=qs.get(e);if(!n){if(t===null)continue;n=new Ct(Ks(e.geometry,r)),n.raycast=()=>{},n.onBeforeRender=e=>void e.getSize(Ls.uRes.value),qs.set(e,n),e.add(n)}n.visible=t!==null,t!==null&&(n.material=Vs(t,r.bias??0))}}function Ys(e,t,n,r){let i=new Uint8Array(e*t*4);for(let a=0;a<t;a++)for(let o=0;o<e;o++){let s=((t-1-a)*e+o)*4;i[s]=n[0],i[s+1]=n[1],i[s+2]=n[2],i[s+3]=Math.round(Math.min(1,Math.max(0,r(o+.5,a+.5)))*255)}let a=new Qe(i,e,t,ze,He);return a.magFilter=at,a.minFilter=rt,a.generateMipmaps=!0,a.needsUpdate=!0,a}function Xs(e,t,n){let r=e/t;if(r<=n[0][0])return n[0][1];for(let e=1;e<n.length;e++){let[t,i]=n[e];if(r<=t){let[a,o]=n[e-1];return o+(i-o)*(r-a)/(t-a||1)}}return n[n.length-1][1]}var Zs=e=>1-e.reduce((e,t)=>e*(1-t),1),Qs=(e={})=>new T().compose(new Y(...e.at??[0,0,0]),new ct().setFromEuler(new ee(...e.rot??[0,0,0],e.order??`XYZ`)),new Y(...e.scale??[1,1,1])),$s=new X;function ec(e,t,n={},r=!1){let i=e.index&&!r?e.toNonIndexed():e;i!==e&&e.dispose();for(let e of Object.keys(i.attributes))e!==`position`&&e!==`normal`&&i.deleteAttribute(e);i.applyMatrix4(Qs(n)),$s.set(t);let a=i.attributes.position.count,o=new Float32Array(a*3);for(let e=0;e<a;e++)o.set([$s.r,$s.g,$s.b],e*3);return i.setAttribute(`color`,new Le(o,3)),i}var $={box:(e,t,n,r,i)=>ec(new gt(e,t,n),r,i,!0),rbox:(e,t,n,r,i,a)=>ec(new Ss(e,t,n,2,Math.min(r,e/2,t/2,n/2)*.999),i,a,!0),cyl:(e,t,n,r,i,a=16)=>ec(new k(e,t,n,a),r,i,!0),cone:(e,t,n,r,i=16)=>ec(new wt(e,t,i),n,r,!0),sphere:(e,t,n,r=18)=>ec(new ht(e,r,Math.round(r*.7)),t,n,!0),capsule:(e,t,n,r)=>ec(new Ke(e,t,5,14),n,r,!0),torus:(e,t,n,r,i=Math.PI*2)=>ec(new dt(e,t,8,24,i),n,r,!0),prism:(e,t,n,r)=>{let i=new z(e.map(([e,t])=>new Fe(e,t)));return ec(new Dt(i,{depth:t,bevelEnabled:!1}).translate(0,0,-t/2),n,r)}};function tc(e,t,n,r){let i=$.sphere(1,e,{},t),a=i.attributes.position,o=new Y;for(let e=0;e<a.count;e++)n(o.fromBufferAttribute(a,e)),a.setXYZ(e,o.x,o.y,o.z);i.computeVertexNormals();let s=i.attributes.normal,c=new Map,l=e=>`${Math.round(a.getX(e)*1e4)},${Math.round(a.getY(e)*1e4)},${Math.round(a.getZ(e)*1e4)}`;for(let e=0;e<a.count;e++){let t=l(e),n=c.get(t);n?n.add(o.fromBufferAttribute(s,e)):c.set(t,new Y().fromBufferAttribute(s,e))}for(let e=0;e<a.count;e++){let t=o.copy(c.get(l(e))).normalize();s.setXYZ(e,t.x,t.y,t.z)}return i.applyMatrix4(Qs(r))}function nc(e,t,n){let r=[...e].sort((e,t)=>e.z-t.z),i=r[0].pts.length,a=[],o=[],s=new X,c=(e,t,n,r)=>{a.push(...e,...t,...n),s.set(r);for(let e=0;e<3;e++)o.push(s.r,s.g,s.b)},l=e=>Array.isArray(t)?t[e%t.length]:t,u=(e,t)=>[e.pts[t%i][0],e.pts[t%i][1],e.z];for(let e=0;e+1<r.length;e++)for(let t=0;t<i;t++){let n=u(r[e],t),i=u(r[e],t+1),a=u(r[e+1],t+1),o=u(r[e+1],t);c(n,i,a,l(t)),c(n,a,o,l(t))}for(let[e,t]of[[r[0],-1],[r[r.length-1],1]]){let n=[e.pts.reduce((e,t)=>e+t[0],0)/i,e.pts.reduce((e,t)=>e+t[1],0)/i,e.z];for(let r=0;r<i;r++)t>0?c(n,u(e,r),u(e,r+1),l(r)):c(n,u(e,r+1),u(e,r),l(r))}let d=new Ve;return d.setAttribute(`position`,new Le(new Float32Array(a),3)),d.applyMatrix4(Qs(n)),d.computeVertexNormals(),d.setAttribute(`color`,new Le(new Float32Array(o),3)),d}function rc(e){if(e.some(e=>e.index))for(let t of e)t.index||t.setIndex(ic(t.attributes.position.count));let t=Cs(e,!1);for(let t of e)t.dispose();if(!t)throw Error(`merge: parts have different attributes`);return t}var ic=e=>{let t=e>65535?new Uint32Array(e):new Uint16Array(e);for(let n=0;n<e;n++)t[n]=n;return new Le(t,1)};function ac(e,t,n=!0){let r=new ot;return r.add(new Ct(t.add(e),Ns(`#ffffff`,!0))),n&&Us(e),r}function oc(e,t,n){let r=e.reduce((e,t)=>e+(t.index??t.attributes.position).count,0),i=rc([...e,...t]),a=ac(i,n,!1);return r&&Us(i,{count:r}),a}var sc=null;function cc(e,t){sc??=Ys(64,64,[43,35,48],(e,t)=>Xs(Math.hypot(e-32,t-32),32,[[0,.34],[.62,.2],[1,0]]));let n=new Ct(t.add(new R(e*2,e*2)),uc());return n.rotation.x=-Math.PI/2,n.position.y=.012,n.renderOrder=1,n}var lc=null,uc=()=>lc??=new K({map:sc,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,visible:!ea}),dc=new T,fc=new ct,pc=new Y,mc=new Y,hc=new ct().setFromAxisAngle(new Y(1,0,0),-Math.PI/2),gc=class{o;mesh;pool=[];next=0;live=0;palette;constructor(e,t){this.o=e;let n=e.kind===`foam`?new Ae(.5,16):new q(.5,0),r=new K({color:e.color??`#FFFFFF`,transparent:(e.opacity??1)<1,opacity:e.opacity??1,depthWrite:e.kind!==`foam`});e.kind===`foam`&&(r.polygonOffset=!0,r.polygonOffsetFactor=-2),this.mesh=t.add(new b(t.add(n),t.add(r),e.count)),this.mesh.instanceMatrix.setUsage(M),this.mesh.frustumCulled=!1,this.mesh.renderOrder=+(e.kind===`foam`);for(let t=0;t<e.count;t++)this.pool.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,age:1,life:0,size:0,color:0});if(this.palette=(e.colors??[]).map(e=>new X(e)),this.palette.length)for(let t=0;t<e.count;t++)this.mesh.setColorAt(t,this.palette[0]);this.mesh.count=0}emit(e,t,n,r,i,a,o,s,c=-1){let l=this.pool[this.next];this.next=(this.next+1)%this.pool.length,l.x=e,l.y=t,l.z=n,l.vx=r,l.vy=i,l.vz=a,l.age=0,l.life=o,l.size=s,l.color=this.palette.length?c>=0?c%this.palette.length:Math.floor(Math.random()*this.palette.length):0}burst(e,t,n,r,i,a,o=.22,s=-1){for(let c=0;c<r;c++){let r=Math.random()*Math.PI*2,c=i*(.4+Math.random()*.6);this.emit(e,t,n,Math.cos(r)*c,a*(.6+Math.random()*.6),Math.sin(r)*c,.5+Math.random()*.4,o*(.6+Math.random()*.8),s)}}get busy(){return this.live>0}update(e){if(this.live===0&&!this.pool.some(e=>e.age<e.life)){this.mesh.visible=!1;return}let t=this.o.kind===`foam`,n=0;for(let r of this.pool){if(r.age>=r.life||(r.age+=e,r.age>=r.life))continue;let i=r.age/r.life;r.x+=r.vx*e,r.z+=r.vz*e;let a;t?(r.vx*=Math.exp(-2*e),r.vz*=Math.exp(-2*e),a=r.size*Math.sqrt(Math.min(1,i*4))*(1-i*i),fc.copy(hc)):(r.vy-=(this.o.gravity??14)*e,r.y+=r.vy*e,r.y<0&&(r.age=r.life),a=r.size*(1-i),fc.identity()),dc.compose(pc.set(r.x,r.y,r.z),fc,mc.set(a,a,a)),this.palette.length&&this.mesh.setColorAt(n,this.palette[r.color]),this.mesh.setMatrixAt(n++,dc)}if(this.live=n,this.mesh.count=n,this.mesh.visible=n>0,n===0)return;let r=this.mesh.instanceMatrix;r.clearUpdateRanges(),r.addUpdateRange(0,n*16),r.needsUpdate=!0;let i=this.mesh.instanceColor;i&&(i.clearUpdateRanges(),i.addUpdateRange(0,n*3),i.needsUpdate=!0)}},_c=`
  // Coordinates in eye half-heights, with +x always towards the nose.
  vec2 q = (vMapUv - 0.5) * uSocket.x;
  q.y /= 1.0 + max(0.0, -uLids.x);
  float x = q.x / uSocket.y;
  float edge = smoothstep(0.38, 0.99, length(vec2(x, q.y)));
  vec2 uv = 0.5 + (q - uLook.xy * (1.0 - edge)) / uSocket.x;
  vec4 eye = texture2D(map, uv);

  // The soft edge of a raised cheek and the ink edge of the upper lid converge on the
  // same line. For a grin it bows up in the middle. A sigh bows down instead.
  float blink = uLook.w * (1.0 - uLids.z);
  float closeK = uLids.z + blink;
  float bow = (uLids.w - 0.29 * blink) * (0.5 - x*x);
  float seam = bow + uLook.z * x;
  float top = mix(1.21 - max(0.0, uLids.x) - 0.48*x*x + uLook.z*x, seam, closeK);
  float bottom = mix(-1.12 + uLids.y - 0.27*x*x, seam, closeK);
  float closing = smoothstep(0.0, 0.18, closeK);
  float lid = max(smoothstep(0.0, 0.22, uLids.x), closing);
  float aa = clamp(fwidth(q.y), 0.02, 0.22);
  float under = smoothstep(-aa, aa, top - q.y);
  float over = smoothstep(-aa, aa, q.y - bottom);
  float baseAlpha = eye.a;
  eye.a *= mix(1.0, under, lid) * mix(1.0, over, max(closing, smoothstep(0.0, 0.14, uLids.y)));
  eye.a *= 1.0 - smoothstep(0.86, 0.99, closeK);
  float lowerEdge = smoothstep(0.1, 0.33, uLids.y) * (1.0 - smoothstep(bottom, bottom + 0.065 + aa, q.y));
  eye.rgb *= 1.0 - 0.59 * lowerEdge;
  eye.rgb *= 1.0 - lid * 0.25 * smoothstep(top - 0.3, top, q.y);
  // A tapered stroke, with a slightly heavier outer corner. When shut it is the entire eye.
  float endK = 1.0 - smoothstep(0.68, 1.03, abs(x));
  float width = (0.095 - 0.024*x + 0.02*closeK) * sqrt(endK);
  float ink = 1.0 - smoothstep(width - aa, width + aa, abs(q.y - top));
  ink *= lid * smoothstep(0.0, 0.18, endK) * mix(baseAlpha, 1.0, smoothstep(0.25, 0.82, closeK));
  eye.rgb = mix(eye.rgb, vec3(0.027, 0.014, 0.033), ink / max(0.001, ink + eye.a * (1.0 - ink)));
  eye.a += ink * (1.0 - eye.a);
  // A fine reflected edge under a closed lid keeps the curve readable against dark fur.
  float glint = closeK * endK * (1.0 - smoothstep(0.02, 0.095 + aa, abs(q.y - top + width + 0.025)));
  glint *= 0.24 * (1.0 - eye.a);
  eye.rgb = mix(eye.rgb, vec3(1., 0.76, 0.62), glint / max(0.001, eye.a + glint));
  eye.a += glint;
  diffuseColor *= eye;
`;function vc(e,t,n,r){let i={value:[2*t,n]},a=new Se,o=new Se;return e.onBeforeCompile=e=>{e.uniforms.uSocket=i,e.uniforms.uLook={value:a},e.uniforms.uLids={value:o},e.fragmentShader=`uniform vec2 uSocket; uniform vec4 uLook, uLids;
`+e.fragmentShader.replace(`#include <map_fragment>`,_c)},{pose(e){let t=e.shut+(r?0:e.wink);o.set(e.lid,e.cheek,t,e.arc*t),a.set(r?-e.x:e.x,e.y,e.slant,0)},blink(e){return a.w=Math.min(1,Math.max(0,(1-e)/.9)),Math.max(1,e)}}}var yc=[`painted`,`round`],bc=[`soft`,`line`,`bold`,`swoop`,`comma`,`dot`,`straight`,`bushy`],xc=[`gap`,`slide`,`angle`,`length`,`thickness`,`arch`,`peak`,`inner`,`outer`,`soft`,`hairs`];function Sc(e,t){let n=t.brow===null?null:t.brow?{...e?.brow,...t.brow}:e?.brow;return{...e,...t,...n===void 0?{}:{brow:n}}}function Cc(e){let t=e.brow===null?[[`brow`,`none`]]:Object.entries(e.brow??{}).map(([e,t])=>[`brow.${e}`,t]);return[...Object.entries(e).filter(([e])=>e!==`brow`),...t].filter(([,e])=>e!==void 0).map(([e,t])=>`${e}:${e.endsWith(`color`)?String(t).replace(`#`,``):typeof t==`boolean`?+!!t:t}`).join(`,`)}function wc(e){let t={};for(let n of e.split(`,`)){let[e,r=``]=n.split(`:`);e===`color`&&/^[0-9a-f]{6}$/i.test(r)?t.color=`#${r.toUpperCase()}`:e===`lashes`?t.lashes=r===`1`:e===`style`&&yc.includes(r)?t.style=r:(e===`width`||e===`height`||e===`iris`||e===`irisX`||e===`irisY`||e===`hood`||e===`cheek`||e===`pupil`||e===`tilt`||e===`spacing`||e===`y`||e===`lashCount`||e===`lashLength`||e===`lidLine`||e===`rim`||e===`shine`||e===`lidShow`||e===`patch`)&&r!==``&&Number.isFinite(Number(r))?t[e]=Number(r):e===`brow`&&r===`none`?t.brow=null:e===`brow.style`&&bc.includes(r)?t.brow={...t.brow,style:r}:e===`brow.color`&&/^[0-9a-f]{6}$/i.test(r)?t.brow={...t.brow,color:`#${r.toUpperCase()}`}:e.startsWith(`brow.`)&&xc.includes(e.slice(5))&&r!==``&&Number.isFinite(Number(r))&&(t.brow={...t.brow,[e.slice(5)]:Number(r)})}return t}var Tc=[`sunhat`,`spare-hat`,`sunglasses`,`floaties`,`scrubs`,`scrub-cap`,`apron`,`chef-hat`,`smock`,`gloves`,`mongkhon`],Ec={width:1.02,iris:[.84,.84],irisAt:[.22,-.07],pupil:[.345,.345],pupilAt:[.02,-.05],shine:[.36,.32,.2],reach:1.5,scale:1.04,turn:.15},Dc={style:`painted`,color:`#633219`,width:1,height:1,iris:1,irisX:0,pupil:.62,irisY:0,hood:0,cheek:0,tilt:8,spacing:1,y:0,patch:1,lashes:!1,lashCount:3,lashLength:1,lidLine:0,rim:0,shine:1,lidShow:0},Oc={iris:.8,irisAt:.15,hoodDrop:.5,cheekRise:.62,shine:[.3,.36,.29,.25],glint:[.4,-.44,.1],shineK:.8,line:[.03,.15],shadow:.4,shadowK:.32,socket:[.24,.2]},kc=[[-25,0],[0,.4],[25,.95],[70,1],[115,.75],[155,.3],[185,0]],Ac={monkey:{width:.95,height:.8,iris:1.06,irisX:.4,spacing:.77},bear:{width:1.05,height:.92,iris:1.06,irisX:.4,spacing:.9,color:`#8A5426`},hornbill:{width:.95,height:.85,iris:1.06,irisX:.4,spacing:1},pelican:{color:`#8A4A1C`,width:.95,height:.95,iris:1,irisX:.5,spacing:.95},hen:{width:.95,height:.85,iris:1.12,irisX:.5,spacing:.85,tilt:2},puppy:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.95,tilt:4},pony:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.95,tilt:4},buffalo:{width:1.05,height:.95,iris:1.06,irisX:.4,spacing:.9,tilt:5},beaver:{width:1.1,height:1,iris:1.06,irisX:.45,spacing:.95,tilt:4},panda:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.92,tilt:4},elephant:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.945,tilt:4},raccoon:{width:1,height:.92,iris:1.06,irisX:.4,spacing:.935,tilt:4},otter:{width:1,height:.92,iris:1.06,irisX:.4,spacing:.88,tilt:4},tortoise:{width:1,height:.92,iris:1.06,irisX:.4,spacing:.9,tilt:4},gecko:{width:.9,height:.7,iris:1.06,irisX:.4,spacing:.98,tilt:4}},jc={width:1,height:.95,iris:1,irisX:.75,pupil:.5,irisY:0,hood:.12,cheek:0,tilt:2},Mc={beaver:{color:`#69351B`,width:.94,height:.9,iris:.97,irisX:.35,pupil:.64,irisY:-.2,hood:.09,cheek:.21,tilt:9,spacing:.92,y:.01},moose:{color:`#79411E`,width:.91,height:.91,iris:.94,irisX:.29,pupil:.56,irisY:-.22,hood:.29,cheek:.09,tilt:3,spacing:.83,y:.07},otter:{color:`#7A4424`,width:.92,height:.92,iris:1,irisX:.5,pupil:.6,irisY:-.05,hood:.12,cheek:.1,tilt:4,spacing:.88,y:-.035},"sea-otter":{color:`#49302B`,width:.89,height:.86,iris:1.03,irisX:.36,pupil:.72,irisY:-.21,cheek:.17,tilt:5,spacing:.94},penguin:{color:`#573522`,width:.89,height:.85,iris:1,irisX:.36,pupil:.66,irisY:-.2,hood:.08,cheek:.14,tilt:6,spacing:.9,y:-.025},hornbill:{color:`#633219`,width:.85,height:.785,iris:.81,irisX:.6,pupil:.55,irisY:-.26,hood:.18,cheek:.06,tilt:4,spacing:.85,y:.1},tern:{color:`#394E69`,width:.87,height:.8,iris:.98,irisX:.32,pupil:.65,irisY:-.17,hood:.09,cheek:.15,tilt:9,spacing:.92,y:-.03},fox:{color:`#914711`,width:.93,height:.83,iris:.97,irisX:.36,pupil:.62,irisY:-.18,hood:.16,cheek:.21,tilt:12,spacing:.9,y:-.025},pony:{color:`#4C9A50`,width:1.12,height:1.2,iris:1,irisX:.32,pupil:.73,irisY:-.13,hood:.16,cheek:0,tilt:5,spacing:.98,y:-.095,lashCount:3,lashLength:.85},tortoise:{color:`#D9781E`,width:1.05,height:.885,iris:.945,irisX:.22,pupil:.7,irisY:-.16,hood:.1,cheek:.12,tilt:9,spacing:.91,y:.03,lashCount:3,lashLength:.7,lidLine:.5,rim:.1,shine:.68,lidShow:.15},puppy:{color:`#6B3A1E`,width:.85,height:.785,iris:1.04,irisX:.15,pupil:.52,irisY:-.28,hood:.2,cheek:0,tilt:11,spacing:.83},panda:{color:`#33201A`,width:.8,height:.8,iris:1.2,irisX:1,pupil:.72,irisY:-.15,hood:0,cheek:0,tilt:0,spacing:.94,y:-.02,patch:1.25},bear:{width:.88,height:.88,iris:.8,irisX:.08,pupil:.6,irisY:-.08,hood:.2,cheek:.08,tilt:4,spacing:.84,lidLine:.6,rim:.6,shine:.5},polarbear:{width:.88,height:.88,iris:.8,irisX:.08,pupil:.6,irisY:-.08,hood:.2,cheek:.08,tilt:4,spacing:.84,lidLine:.6,rim:.6,shine:.5},buffalo:{color:`#5E3418`,spacing:.92},hen:{color:`#6A3818`,width:1,height:1,iris:.64,irisX:.15,pupil:.62,irisY:-.3,hood:1,cheek:0,tilt:10,spacing:.8,lidShow:1,lidLine:.35,rim:.3,shine:.5,lashCount:5,lashLength:1.3},pelican:{color:`#8A4A1C`,width:.85,height:.785,iris:.93,irisX:.35,pupil:.67,irisY:-.18,hood:.36,cheek:.1,tilt:5,spacing:.93,y:-.06},raccoon:{color:`#3E2416`,width:1,height:.97,iris:.98,irisX:.5,pupil:.72,irisY:-.18,hood:.05,cheek:0,tilt:2,spacing:.92},gecko:{color:`#C26A1A`,width:1,height:.92,iris:1.04,irisX:.14,pupil:.74,irisY:-.27,hood:.24,cheek:.12,tilt:4,spacing:1.18},elephant:{color:`#3A2418`,width:.95,height:.95,iris:.89,irisX:.2,pupil:.58,irisY:-.3,hood:0,cheek:.14,tilt:8,spacing:.92},monkey:{color:`#4E3714`,width:.9,height:.785,iris:1,irisX:.6,pupil:.66,irisY:-.12,hood:.2,cheek:.1,tilt:0,spacing:.81}},Nc={style:`soft`,angle:-9,gap:1.5,length:.9,thickness:2.1,arch:.36,soft:.45,hairs:.5},Pc={style:`swoop`,angle:-7,gap:1.1},Fc={style:`line`,gap:1.35,angle:-5},Ic={style:`soft`,gap:1.2,thickness:1,angle:-1,length:.8,arch:.25,soft:.6},Lc={style:`round`,lashes:!1,brow:null},Rc={style:`round`,brow:null},zc={style:`painted`,color:`#3A2418`,width:.85,height:.785,iris:.97,irisX:0,tilt:7,spacing:.825,brow:{style:`straight`,color:`#2F2A3A`,thickness:1.4,angle:-6}},Bc={style:`painted`,color:`#3A2418`,width:1,height:.885,iris:1,irisX:.15,tilt:7,spacing:.93,lashes:!0,brow:{style:`comma`,angle:-10,gap:1.4,color:`#53476F`}},Vc={unicorn:()=>({style:`painted`,brow:{style:`soft`,color:`#805178`}}),pony:({mane:e})=>({style:`round`,brow:{style:`bold`,color:Hc(e?.[0]??`#804A35`),angle:-12,gap:1.35,length:.85,thickness:1.1,arch:.28}}),fox:()=>({style:`round`,brow:{style:`comma`,color:`#80412B`,angle:-4,gap:1.15}}),panda:()=>Rc,buffalo:({lashes:e})=>e?Bc:zc,beaver:({dark:e})=>({style:`round`,brow:{style:`swoop`,color:e,gap:1.3,angle:-5,length:.95,peak:.46,hairs:.43}}),moose:()=>({style:`round`,brow:{style:`bushy`,color:`#4C3027`,angle:-2,gap:1.45,length:1.04,arch:.21,inner:.86,outer:.32,soft:.48}}),otter:({dark:e})=>({style:`round`,brow:{style:`bold`,color:e,angle:-11,gap:1.05,length:1.15,thickness:1.25,arch:.3}}),"sea-otter":()=>({style:`round`,brow:{style:`soft`,color:`#594142`,length:.8,gap:1.18,angle:-4,thickness:1.3,hairs:.4}}),penguin:()=>({style:`round`,brow:{style:`dot`,color:`#615169`,angle:-1,gap:.75,thickness:.84}}),tern:()=>({style:`round`,brow:{style:`comma`,color:`#454054`,angle:4,gap:1.05,slide:.12,thickness:.91}}),hornbill:()=>({style:`round`,brow:{style:`soft`,color:`#302235`,angle:-6,gap:.7,length:.72,thickness:1.12}}),hen:()=>({style:`round`,lashes:!0,brow:{style:`line`,color:`#D9B48C`,gap:.9,angle:-9,arch:.3,thickness:.8}}),pelican:()=>({style:`round`,brow:{style:`soft`,color:`#5C3A2A`,thickness:1.25,gap:1.05,angle:-8,length:.8,arch:.3}}),tortoise:()=>({style:`round`,brow:null}),gecko:e=>Wc(e.fur),bear:e=>Jc(e.fur),polarbear:e=>Jc(e.fur),puppy:e=>qc(e.fur),elephant:e=>Kc(e.fur),monkey:e=>Gc(e.fur),raccoon:()=>Lc};function Hc(e){let[t,n,r]=Xc(e);return Zc(t,Math.min(.5,n),Math.min(.3,r*.62))}var Uc={style:`soft`,gap:.3,angle:-10,length:1.1,thickness:.7,arch:.4,peak:.5,inner:.2,outer:.2,soft:.3};function Wc(e){let[t,n,r]=Xc(e);return{style:`round`,brow:{...Uc,color:Zc(t,n*.72,r*.8)}}}function Gc(e){let t=parseInt(e.slice(1),16),n=[t>>16,t>>8&255,t&255],[r,i,a]=Xc(e),o=(Math.max(...n)-Math.min(...n))/255>.15?Zc(r+9,.59,.19):`#4E3714`,s=Zc(r-2,Math.min(.45,i*.82),Math.min(.46,a*.79));return{style:`round`,color:o,lashes:!1,brow:{...Ic,color:s}}}function Kc(e){let[t,n]=Xc(e),r=Zc(t+20,Math.min(.2,n*.5),.24);return{style:`round`,color:`#3A2418`,lashes:!1,brow:{...Fc,color:r}}}function qc(e){let t=parseInt(e.slice(1),16),n=[t>>16,t>>8&255,t&255],[r,i,a]=Xc(e),o=(Math.max(...n)-Math.min(...n))/255>.15?Zc(r-13,Math.min(.62,i*.75),.27):`#6B3A1E`,s=Zc(r-3,Math.min(.5,i*.42),Math.max(.22,a*.64));return{style:`round`,color:o,lashes:!1,brow:{...Pc,color:s}}}function Jc(e){let t=parseInt(e.slice(1),16),n=[t>>16,t>>8&255,t&255],[r,i,a]=Xc(e),o=(Math.max(...n)-Math.min(...n))/255>.15?Zc(r+10,Math.min(.76,Math.max(.5,i*1.6)),.44):`#8A5220`,s=Math.min(.6,.42/Math.max(a,.01)),c=`#`+n.map(e=>Math.round(e*s).toString(16).padStart(2,`0`)).join(``).toUpperCase();return{style:`round`,color:o,...a>.75?{lidLine:.35,rim:.2}:{},brow:{...Nc,color:c}}}function Yc(e){return Sc(Vc[e.species](e),e.eye??{})}function Xc(e){let t=parseInt(e.slice(1),16),n=(t>>16)/255,r=(t>>8&255)/255,i=(t&255)/255,a=Math.max(n,r,i),o=Math.min(n,r,i),s=(a+o)/2,c=a-o;if(!c)return[0,0,s];let l=c/(1-Math.abs(2*s-1));return[((a===n?(r-i)/c%6:a===r?(i-n)/c+2:(n-r)/c+4)*60+360)%360,l,s]}function Zc(e,t,n){let r=r=>{let i=(r+e/30)%12;return Math.round(255*(n-t*Math.min(n,1-n)*Math.max(-1,Math.min(i-3,9-i,1))))};return`#`+[r(0),r(8),r(4)].map(e=>e.toString(16).padStart(2,`0`)).join(``).toUpperCase()}var Qc={width:[.75,1.3],height:[.685,1.3],iris:[.6,1.2],irisX:[0,1],pupil:[.4,.85],irisY:[-.3,.3],hood:[0,1.2],cheek:[0,.6],tilt:[-4,16],spacing:[.77,1.3],y:[-.1,.1],lashCount:[2,7],lashLength:[.6,1.8],patch:[.7,1.6],lidLine:[0,1],rim:[0,1],shine:[.3,1.3],lidShow:[0,1]},$c={soft:{thick:.095,span:1,arch:.17,peak:.45,inner:.65,outer:.1,soft:.1,hairs:0},line:{thick:.07,span:1.04,arch:.24,peak:.42,inner:.4,outer:.05,soft:.35,hairs:.45},bold:{thick:.16,span:.96,arch:.2,peak:.52,inner:.3,outer:.08,soft:.3,hairs:.3},swoop:{thick:.16,span:.92,arch:.3,peak:.6,inner:1,outer:.05,soft:.45,hairs:.25},comma:{thick:.12,span:.55,arch:.16,peak:.55,inner:.65,outer:.1,soft:.1,hairs:0},dot:{thick:.115,span:.34,arch:.07,peak:.5,inner:1,outer:.75,soft:.2,hairs:0},straight:{thick:.11,span:1,arch:.06,peak:.5,inner:.65,outer:.1,soft:.1,hairs:0},bushy:{thick:.2,span:1,arch:.12,peak:.45,inner:.7,outer:.2,soft:.3,hairs:.8}},el={color:`#7A4A38`,gap:1,slide:0,angle:0,length:1,thickness:1},tl=nl(`soft`);function nl(e){let{arch:t,peak:n,inner:r,outer:i,soft:a,hairs:o}=$c[e];return{style:e,...el,arch:t,peak:n,inner:r,outer:i,soft:a,hairs:o}}var rl={gap:[.3,2.2],slide:[-.5,.5],angle:[-25,25],length:[.5,1.4],thickness:[.4,2.2],arch:[-.15,.5],peak:[.2,.8],inner:[0,1],outer:[0,1],soft:[0,1],hairs:[0,1]};function il(e){if(!e)return null;let t=nl(e.style&&bc.includes(e.style)?e.style:`soft`);e.color&&/^#[0-9a-f]{6}$/i.test(e.color)&&(t.color=e.color);for(let n of xc){let[r,i]=rl[n],a=e[n]===void 0?NaN:Number(e[n]);Number.isFinite(a)&&(t[n]=Math.min(i,Math.max(r,a)))}return t}function al(e,t){let n=e?.style===`round`?{...jc,...t&&Mc[t]}:t&&Ac[t],r={...Dc,...n,...e};for(let e of Object.keys(Qc)){let[t,n]=Qc[e],i=Number(r[e]);r[e]=Number.isFinite(i)?Math.min(n,Math.max(t,i)):Dc[e]}return r.lashCount=Math.round(r.lashCount??3),/^#[0-9a-f]{6}$/i.test(r.color)||(r.color=Dc.color),yc.includes(r.style)||(r.style=Dc.style),r}function ol(e){let t=Math.min(1.4,Ec.width*e.width/e.height),n=Math.min(e.iris*Math.sqrt(t/Ec.width),t*.86/Ec.iris[0],.97/Ec.iris[1]),r=Ec.iris[0]*n,i=Ec.iris[1]*n,a=(t-r-.02)*(1-e.irisX),o=Ec.irisAt[1]+e.irisY;return{A:t,ia:r,ib:i,icx:a,icy:o,pupil:[Ec.pupil[0]*(r/Ec.iris[0]),Ec.pupil[1]*(i/Ec.iris[1])],pupilAt:[a+Ec.pupilAt[0],o+Ec.pupilAt[1]],shine:[a+(Ec.shine[0]-Ec.irisAt[0])*n,o+(Ec.shine[1]-Ec.irisAt[1])*n,Ec.shine[2]*n],tilt:e.tilt*Math.PI/180,reach:sl(t,e)}}var sl=(e,t)=>Math.max(Ec.reach,e+.42)+(t.style===`round`&&t.lashes?.45*Math.max(0,(t.lashLength??1)-1):0),cl=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)],ll=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],ul=e=>e<0?0:e>1?1:e,dl=(e,t)=>Math.sqrt(e*e+t*t),fl=(e,t,n)=>{let r=ul((n-e)/(t-e));return r*r*(3-2*r)};function pl([e,t,n]){e/=255,t/=255,n/=255;let r=Math.max(e,t,n),i=Math.min(e,t,n),a=(r+i)/2,o=r-i;if(o<1e-6)return[0,0,a];let s=a>.5?o/(2-r-i):o/(r+i);return[(r===e?(t-n)/o+(t<n?6:0):r===t?(n-e)/o+2:(e-t)/o+4)/6,s,a]}function ml(e,t,n){if(t<1e-6)return[n*255,n*255,n*255];let r=n<.5?n*(1+t):n+t-n*t,i=2*n-r,a=e=>(e-=Math.floor(e),e<1/6?i+(r-i)*6*e:e<.5?r:e<2/3?i+(r-i)*(2/3-e)*6:i);return[a(e+1/3)*255,a(e)*255,a(e-1/3)*255]}var hl=cl(`#2E1A16`),gl=cl(`#5A3A34`),_l=[255,255,255],vl=cl(`#D6CEE2`),yl=cl(`#E4DDEA`),bl=cl(`#FDFBFF`),xl=cl(`#5B4A78`),Sl=cl(`#3A2438`),Cl=cl(`#6E4E58`),wl=cl(`#8A5230`);function Tl(e,t){e[t]=hl[0],e[t+1]=hl[1],e[t+2]=hl[2]}function El(e,t,n,r){let i=(1+(t+r)/Math.min(e,1))**2;return(t,a)=>{if((t/e)**2+a*a<i)return!1;for(let e of n)if(t>=e.box[0]-r&&t<=e.box[2]+r&&a>=e.box[1]-r&&a<=e.box[3]+r)return!1;return!0}}function Dl(e,t,n,r,i,a){let o=(e-n)/i,s=(t-r)/a,c=dl(o,s);if(c<1e-6)return-Math.min(i,a);let l=dl(o/i,s/a)/c;return(c-1)/l}function Ol(e,t){if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++)if(t<=e[n][0]){let[r,i]=e[n-1],[a,o]=e[n];return i+(o-i)*(t-r)/(a-r)}return e[e.length-1][1]}var kl=[[-6,0],[10,.17],[35,.27],[65,.25],[95,.18],[125,.1],[150,.04],[168,0]];function Al(e,t,n,r){let i=[],a=[];for(let o=0;o<=14;o++){let s=o/14,c=1-s;i.push([c*c*e[0]+2*c*s*t[0]+s*s*n[0],c*c*e[1]+2*c*s*t[1]+s*s*n[1]]),a.push(r*(1-s)**.85+.004)}let o=i.map(e=>e[0]),s=i.map(e=>e[1]);return{pts:i,r:a,box:[Math.min(...o)-r,Math.min(...s)-r,Math.max(...o)+r,Math.max(...s)+r]}}function jl(e,t,n){if(t<e.box[0]||t>e.box[2]||n<e.box[1]||n>e.box[3])return 1;let r=1;for(let i=1;i<e.pts.length;i++){let[a,o]=e.pts[i-1],[s,c]=e.pts[i],l=s-a,u=c-o,d=ul(((t-a)*l+(n-o)*u)/(l*l+u*u||1)),f=dl(t-a-l*d,n-o-u*d)-(e.r[i-1]+(e.r[i]-e.r[i-1])*d);f<r&&(r=f)}return r}function Ml(e,t){let n=t*Math.PI/180,r=[-Math.cos(n)/e,Math.sin(n)],i=dl(r[0],r[1]);return{at:[-e*Math.cos(n),Math.sin(n)],out:[r[0]/i,r[1]/i]}}function Nl(e){let t=(t,n,r,i)=>{let{at:a,out:o}=Ml(e,t),s=[o[0]-i,o[1]+.1],c=dl(s[0],s[1]),l=[s[0]/c,s[1]/c],u=[a[0]-o[0]*.04,a[1]-o[1]*.04],d=[u[0]+l[0]*n,u[1]+l[1]*n+.04];return Al(u,[u[0]+l[0]*n*.55,u[1]+l[1]*n*.55-.015],d,r)},{at:n}=Ml(e,12);return[Al([n[0]+.1,n[1]+.02],[n[0]-.06,n[1]-.01],[n[0]-.2,n[1]-.07],.11),t(34,.19,.075,.6),t(56,.15,.06,.5)]}function Pl(e){let t=Math.min(1.4,Ec.width*e.width/e.height),n=Math.min(Oc.iris*e.iris*Math.sqrt(t/Ec.width),t-.06),r=(t-n-.06)*(1-e.irisX),i=Oc.irisAt+e.irisY,a=1-Oc.hoodDrop*e.hood,o=(n,r)=>r>0&&e.hood>0?Dl(n,r,0,0,t,a):-1/0,[s,c]=[t*1.35,.75],l=-1-c+Oc.cheekRise*e.cheek;return{A:t,r:n,cx:r,cy:i,lidTo:o,cheekTo:(t,n)=>e.cheek>0?-Dl(t,n,0,l,s,c):-1/0,tilt:e.tilt*Math.PI/180,reach:sl(t,e)}}function Fl(e,t,n=!1){let r=new Uint8Array(t*t*4),{A:i,r:a,cx:o,cy:s,lidTo:c,cheekTo:l,tilt:u,reach:d}=Pl(e),f=2*d/t,p=e=>ul(.5-e/f),[m,h,g]=pl(cl(e.color)),_=cl(e.color),v=ml(m,Math.min(1,h*1.1),g*.42),y=ml(m,Math.min(1,h*.9),g*.22),b=ml(m,Math.min(1,h*1.2+.1),Math.min(.8,g+(1-g)*.5)),x=ml(m,h*.35,.05),S=a*e.pupil,C=n?-1:1,w=e.shine??1,T=Oc.shineK+(1-Oc.shineK)*ul((1-w)/.5),E=fl(.5,.85,w),[D,O,k,A]=[o+C*Oc.shine[0]*a,s+Oc.shine[1]*a,Oc.shine[2]*a*w,Oc.shine[3]*a*w],[j,M,N]=[o-C*Oc.glint[0]*a,s+Oc.glint[1]*a,Oc.glint[2]*a],P=e.lidLine??0,F=e.rim??0,I=ll(gl,hl,P),L=e.hood>0?e.lidShow??0:0,R=e.lashes?Il(i,1-Oc.hoodDrop*e.hood,e.lashCount??3,e.lashLength??1):[],ee=e.lid?cl(e.lid):null,te=Math.cos(u),ne=Math.sin(u),re=El(i,Oc.socket[0],R,f);for(let n=0;n<t;n++){let u=(n+.5)/t*2*d-d;for(let m=0;m<t;m++){let h=(m+.5)/t*2*d-d,g=h*te+u*ne,C=u*te-h*ne;if(re(g,C)){Tl(r,(n*t+m)*4);continue}let w=hl,ie=0,z=(e,t)=>{if(t<=0)return;let n=t+ie*(1-t);w=ll(w,e,ie<=0?1:t/n),ie=n},ae=Dl(g,C,0,0,i,1),B=c(g,C),oe=l(g,C),V=Math.max(ae,B,oe),se=Math.max(F*.8,Ol(kc,Math.atan2(C,-g/i)*180/Math.PI)),H=(Oc.line[0]+(Oc.line[1]-Oc.line[0])*se)*(1+.5*P);if(V>0&&V<Oc.socket[0]&&z(Sl,Oc.socket[1]*(1-fl(0,Oc.socket[0],V))*(.55+.45*fl(-.6,.9,C))),L>0&&B>0&&ae<.05&&oe<=0&&(z(wl,L*(.2+.14*fl(.3,0,B))*p(ae)),z(I,L*.45*p(Math.abs(ae+.012)-.014)*fl(0,.25,C))),V<H){let t=ll(bl,yl,fl(-.42,0,ae)*.8);t=ll(t,_l,fl(-.3,-.9,C)*.5),z(t,p(V));let n=dl(g-o,C-s)/a,r=(n-1)*a;if(r<f){let t=(C-s)/a,i=ll(_,v,fl(-.15,.85,t)*.8);i=ll(i,b,fl(-.05,-.85,t)*fl(e.pupil*.8,.9,n)*.85);let c=Math.sin(Math.atan2(C-s,g-o)*26)*.07*fl(e.pupil,.9,n)*(1-fl(.85,1,n));i=ll(i,c>0?b:v,Math.abs(c)),i=ll(i,y,fl(.8,1,n)*.9),z(i,Math.min(p(r),p(V))),z(x,fl(.04,-.04,(n*a-S)/a)*p(V))}z(xl,fl(-Oc.shadow,0,Math.max(ae,B))*fl(-.2,.55,C)*Oc.shadowK*p(V)),z(_l,p(Dl(g,C,D,O,k,A))*p(V)*T),z(_l,p(dl(g-j,C-M)-N)*p(V)*.95*Oc.shineK*E),ee&&z(ee,p(.2+.08*(1-(g/i)**2)-C)*p(V));let c=Math.min(p(-V-.004),p(V-H));z(ll(Cl,I,fl(.15,.55,se)),c*(.5+.5*fl(0,.4,se)))}for(let e of R){let t=jl(e,g,C);t<f&&z(hl,p(t)*p(-V))}let U=(n*t+m)*4;r[U]=Math.round(w[0]),r[U+1]=Math.round(w[1]),r[U+2]=Math.round(w[2]),r[U+3]=Math.round(ie*255)}}return r}function Il(e,t,n=3,r=1){let i=(n,r,i,a)=>{let o=Ml(e,n),s=[o.at[0],o.at[1]*t],c=o.out,l=[-c[1],c[0]],u=[s[0]-c[0]*.09,s[1]-c[1]*.09],d=[u[0]+(c[0]+l[0]*a)*r*.6,u[1]+(c[1]+l[1]*a)*r*.6];return Al(u,d,[d[0]+(c[0]+l[0]*a*.2)*r*.45,d[1]+(c[1]+l[1]*a*.2)*r*.45+r*.3],i)};if(n===3)return[i(12,.34*r,.12,.55),i(32,.42*r,.13,.6),i(54,.34*r,.11,.65)];let a=.125*Math.sqrt(3/n);return Array.from({length:n},(e,t)=>{let o=t/(n-1);return i(14+56*o,(.32+.1*Math.sin(Math.PI*Math.min(1,o*1.25)))*r,a*(1-.15*o),.5+.2*o)})}function Ll(e,t=512,n=!1){if(e.style===`round`)return Fl(e,t,n);let r=new Uint8Array(t*t*4),{A:i,ia:a,ib:o,icx:s,icy:c,pupil:[l,u],pupilAt:[d,f],shine:[p,m,h],tilt:g,reach:_}=ol(e),v=2*_/t,y=e=>ul(.5-e/v),[b,x,S]=pl(cl(e.color)),C=cl(e.color),w=ml(b,Math.min(1,x*1.05),S*.42),T=ml(b,Math.min(1,x*1.08),Math.min(.8,S+(1-S)*.24)),E=ml(b,x*.7,S*.24),D=e.lashes?Nl(i):[],O=e.lashes?1:.8,k=e.lid?cl(e.lid):null,A=Math.cos(g),j=Math.sin(g),M=El(i,.06,D,v);for(let e=0;e<t;e++){let n=(e+.5)/t*2*_-_;for(let g=0;g<t;g++){let b=(g+.5)/t*2*_-_,x=b*A+n*j,S=n*A-b*j;if(M(x,S)){Tl(r,(e*t+g)*4);continue}let N=hl,P=0,F=(e,t)=>{if(t<=0)return;let n=t+P*(1-t);N=ll(N,e,P<=0?1:t/n),P=n},I=Dl(x,S,0,0,i,1),L=Math.atan2(S,-x/i)*180/Math.PI;if(I<.06){let e=ll(_l,vl,fl(.25,.85,S)*.9);e=ll(e,yl,fl(-.14,0,I)*.8),F(e,y(I));let t=Dl(x,S,s,c,a,o);if(t<v){let e=(S-c)/o,n=dl((x-s)/a,e),r=ll(C,w,fl(-.2,.85,e)*.9);r=ll(r,T,fl(-.35,-.95,e)*.55*(1-fl(.9,1,n))),r=ll(r,w,fl(.75,1,n)*.55),r=ll(r,E,fl(.07,-.07,Dl(x,S,d,f,l,u))*.6),F(r,Math.min(y(t),y(I)))}if(F(_l,y(dl(x-p,S-m)-h)*y(I)),k){let e=.16+.1*(1-(x/i)**2);F(k,y(e-S)*y(I-.02)),F(hl,y(Math.abs(S-e)-.045*(.5+.5*fl(.6,-.8,x/i)))*y(I))}let n=k?.16+.1*(1-(x/i)**2):1/0;if(F(hl,y(Math.abs(I+.004)-.016)*.32*y(S-n)),!k&&L>0){let e=Ol(kl,L)*O;e>0&&F(hl,Math.min(y(I-Math.min(.035,e*.3)),y(-(I+e))))}}for(let e of D){let t=jl(e,x,S);t<v&&F(hl,y(t))}let R=(e*t+g)*4;r[R]=Math.round(N[0]),r[R+1]=Math.round(N[1]),r[R+2]=Math.round(N[2]),r[R+3]=Math.round(P*255)}}return r}function Rl(e,t){let n=ol(e).A,r=$c[t.style],i=r.thick*t.thickness,a=((1-Math.min(1,r.span))*.12+t.slide*.6)*n,o=-n*t.length*1.02*r.span+a,s=n*t.length*.72*r.span+a,c=Math.log(.5)/Math.log(t.peak),l=Math.tan(((e.tilt-8)*.6+t.angle)*Math.PI/180),u=new Float32Array(41),d=new Float32Array(41),f=new Float32Array(41),p=e=>Math.sin(Math.PI/2*ul(e))**.85,m=0;for(let e=0;e<=40;e++){let n=e/40;u[e]=o+(s-o)*n,d[e]=t.arch*(Math.sin(Math.PI*n**c)-.5)-l*u[e];let r=t.outer+(1-t.outer)*p(n/.55),a=t.inner+(1-t.inner)*p((1-n)/.45);f[e]=i*Math.max(.07,r*a),m=Math.max(m,Math.abs(u[e])+f[e],Math.abs(d[e])+f[e])}return{xs:u,ys:d,rs:f,N:40,thick:i,length:s-o,up:.98+.28*t.gap+i,reach:Math.max(.6,m+i*(.5*t.soft+.5*t.hairs)+.12)}}function zl(e,t,n=Bl,r=Rl(e,t).reach){let i=new Uint8Array(n*n*4),{xs:a,ys:o,rs:s,N:c,thick:l,length:u}=Rl(e,t),d=2*r/n,f=cl(t.color),p=ll(f,hl,.55),m=ll(f,[255,255,255],.35),h=(f[0]*.3+f[1]*.59+f[2]*.11)/255>.8?.8:0,g=d*.75+t.soft*(.6*l+.025),_=t.hairs*l*.75,v=l+g+_+d,y=1/0,b=-1/0;for(let e=0;e<=c;e++)y=Math.min(y,o[e]),b=Math.max(b,o[e]);let x=e=>Math.min(n,Math.max(0,Math.round((e+r)/(2*r)*n))),S=(a[c]-a[0])/c,C=Math.ceil(v/S)+1;for(let e=x(y-v);e<x(b+v);e++){let d=(e+.5)/n*2*r-r;for(let y=x(a[0]-v);y<x(a[c]+v);y++){let v=(y+.5)/n*2*r-r,b=1/0,x=0,w=0,T=Math.floor((v-a[0])/S);for(let e=Math.max(0,T-C);e<Math.min(c,T+C+1);e++){let t=a[e],n=o[e],r=a[e+1]-t,i=o[e+1]-n,l=ul(((v-t)*r+(d-n)*i)/(r*r+i*i)),u=v-t-r*l,f=d-n-i*l,p=Math.sqrt(u*u+f*f),m=p-(s[e]+(s[e+1]-s[e])*l);m<b&&(b=m,x=(e+l)/c,w=r*f-i*u>0?p:-p)}if(b>g+_)continue;let E=x*u-w*1.5,D=.5+.5*Math.sin(E*86+1.9*Math.sin(E*31+1.3)+.8*Math.sin(E*190)),O=b+_*(D-.35)*(w>0?1:.55),k=1-fl(-g,g*.6,O);if(k*=1-.45*t.soft*(1-x)**2,k<=.004)continue;let A=h?ll(f,p,fl(-.04,0,b)*h):f;t.hairs&&(A=ll(A,D>.5?p:m,t.hairs*.22*Math.abs(D-.5)*2*fl(-l*.9,-l*.2,b)));let j=(e*n+y)*4;i[j]=Math.round(A[0]),i[j+1]=Math.round(A[1]),i[j+2]=Math.round(A[2]),i[j+3]=Math.round(k*255)}}return i}var Bl=512,Vl=96,Hl=new Map;function Ul(e,t,n){let r=t&&e.style===`round`;return Wl([`eye`,e.style,e.color,+!!e.lashes,e.lid??``,e.width,e.height,e.iris,e.irisX,e.irisY,e.pupil,e.hood,e.cheek,e.tilt,e.lashCount??3,e.lashLength??1,e.lidLine??0,e.rim??0,e.shine??1,e.lidShow??0,+!!r].join(`|`),n,()=>Ll(e,n,r))}function Wl(e,t,n){e=t+`|`+e;let r=Hl.get(e);if(r)Hl.delete(e),Hl.set(e,r);else{let i=new Qe(n(),t,t,ze,He);if(i.colorSpace=Oe,i.magFilter=at,i.minFilter=rt,i.generateMipmaps=!0,i.anisotropy=4,i.needsUpdate=!0,r=new S({map:i,gradientMap:As(),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),Hl.set(e,r),Hl.size>Vl){let[e,t]=Hl.entries().next().value;Hl.delete(e),t.map?.dispose(),t.dispose()}}return r}var Gl=26,Kl=10;function ql(e,t,n,r,i){let a=t.reach*t.b,o=Math.cos(t.yaw),s=Math.sin(t.yaw),c=new Y(o,0,-s),l=new Y(s,0,o),u=new Y(t.x,t.y,Jl(e,t.x,t.y)),d=[],f=Array.from({length:100},()=>[]),p=e=>Math.min(9,Math.max(0,Math.floor((e+a)/(2*a)*Kl))),m=new Y,h=new Y;for(let t of e){let e=t.attributes.position,n=t.attributes.normal;if(!e||!n)continue;let r=t.index,i=r?r.count:e.count,o=Array(18);for(let t=0;t+2<i;t+=3){let i=1/0,s=-1/0,g=1/0,_=-1/0,v=-1/0;for(let a=0;a<3;a++){let d=r?r.getX(t+a):t+a;m.set(e.getX(d),e.getY(d),e.getZ(d)).sub(u);let f=m.dot(c),p=m.y,y=m.dot(l);h.set(n.getX(d),n.getY(d),n.getZ(d)),o[a*6]=f,o[a*6+1]=p,o[a*6+2]=y,o[a*6+3]=h.x,o[a*6+4]=h.y,o[a*6+5]=h.z,i=Math.min(i,f),s=Math.max(s,f),g=Math.min(g,p),_=Math.max(_,p),v=Math.max(v,y)}if(v<-a||s<-a||i>a||_<-a||g>a)continue;let y=d.length/18;d.push(...o);for(let e=p(i);e<=p(s);e++)for(let t=p(g);t<=p(_);t++)f[t*Kl+e].push(y)}}let g=new Float32Array(2187),_=new Float32Array(2187),v=new Float32Array(1458),y=new Uint8Array(729);for(let e=0;e<27;e++)for(let t=0;t<27;t++){let o=-a+2*a*t/Gl,s=-a+2*a*e/Gl,b=-1/0,x=0,S=0,C=0;for(let e of f[p(s)*Kl+p(o)]){let t=e*18,n=d[t],r=d[t+1],i=d[t+6],a=d[t+7],c=d[t+12],l=d[t+13],u=(a-l)*(n-c)+(c-i)*(r-l);if(Math.abs(u)<1e-14)continue;let f=((a-l)*(o-c)+(c-i)*(s-l))/u,p=((l-r)*(o-c)+(n-c)*(s-l))/u,m=1-f-p;if(f<-1e-7||p<-1e-7||m<-1e-7)continue;let h=f*d[t+2]+p*d[t+8]+m*d[t+14];h<=b||(b=h,x=f*d[t+3]+p*d[t+9]+m*d[t+15],S=f*d[t+4]+p*d[t+10]+m*d[t+16],C=f*d[t+5]+p*d[t+11]+m*d[t+17])}let w=e*27+t;b!==-1/0&&(y[w]=1,m.copy(u).addScaledVector(c,o).addScaledVector(l,b+n),m.y+=s,m.sub(i),g.set([m.x,m.y,m.z],w*3),h.set(x,S,C).normalize(),_.set([h.x,h.y,h.z],w*3),v.set([r?1-t/Gl:t/Gl,e/Gl],w*2))}let b=[];for(let e=0;e<Gl;e++)for(let t=0;t<Gl;t++){let n=e*27+t,r=n+1,i=n+27,a=i+1;y[n]&&y[r]&&y[i]&&y[a]&&b.push(n,r,a,n,a,i)}let x=new Ve;return x.setAttribute(`position`,new Le(g,3)),x.setAttribute(`normal`,new Le(_,3)),x.setAttribute(`uv`,new Le(v,2)),x.setIndex(b),x.computeBoundingSphere(),x}function Jl(e,t,n){let r=-1/0;for(let i of e){let e=i.attributes.position;if(!e)continue;let a=i.index,o=a?a.count:e.count;for(let i=0;i+2<o;i+=3){let o=a?a.getX(i):i,s=a?a.getX(i+1):i+1,c=a?a.getX(i+2):i+2,l=e.getX(o),u=e.getY(o),d=e.getX(s),f=e.getY(s),p=e.getX(c),m=e.getY(c);if(t<l&&t<d&&t<p||t>l&&t>d&&t>p||n<u&&n<f&&n<m||n>u&&n>f&&n>m)continue;let h=(f-m)*(l-p)+(p-d)*(u-m);if(Math.abs(h)<1e-14)continue;let g=((f-m)*(t-p)+(p-d)*(n-m))/h,_=((m-u)*(t-p)+(l-p)*(n-m))/h,v=1-g-_;g<-1e-7||_<-1e-7||v<-1e-7||(r=Math.max(r,g*e.getZ(o)+_*e.getZ(s)+v*e.getZ(c)))}}return r===-1/0?0:r}var Yl=new WeakMap,Xl=new T;function Zl(e,t,n){let r=new Ct(t,n),i=1,a=t.attributes.uv.array.slice();return r.userData.reset=e=>{a=e.attributes.uv.array.slice(),i=1},r.onBeforeRender=()=>{let t=Math.max(.04,e.scale.y);r.matrixWorld.multiplyMatrices(e.matrixWorld,Xl.makeScale(1,1/t,1));let n=r.userData.lids?.blink(t)??t;if(n!==i){i=n;let e=r.geometry.attributes.uv,t=e.array;for(let e=1;e<t.length;e+=2)t[e]=.5+(a[e]-.5)/n;e.needsUpdate=!0}},r}function Ql(e,t,n,r,i,a=Bl){let o=r.size*Ec.scale*t.height,s=ol(t).reach,c=r.x,l=[-1,1].map(e=>({x:e*c,y:r.y,yaw:r.yaw(e*c),b:o,reach:s})),u=r.lift??.004*r.R,d=l.map((r,o)=>{let s=Zl(e,i.add(ql(n,r,u,o===1,e.position)),Ul(t,o===1,a));return e.add(s),s}),f=il(t.brow),p=f?new ot:null,m=[];if(f&&p){p.position.copy(e.position);let{up:r,reach:s}=Rl(t,f),c=Wl([`brow`,f.style,f.color,...xc.map(e=>f[e]),t.width,t.height,t.tilt].join(`|`),a,()=>zl(t,f,a));for(let[e,t]of l.entries()){let a={...t,y:t.y+r*o,reach:s};m.push(a);let l=new Ct(i.add(ql(n,a,u,e===1,p.position)),c);l.userData.span=2*o*s,p.add(l)}}let h={width:ol(t).A,radius:Math.max(r.R,2*c),places:l,lift:u,meshes:d,bag:i,brows:p,browPlaces:m};return Yl.set(e,h),p}function $l(e){let t=Yl.get(e);if(!t)return;let n=t.meshes[0].geometry.attributes.position,r=t.radius;return{group:e,R:r,z:n.getZ((n.count-1)/2)-r*.7}}function eu(e,t,n){let r=e.children[t];r.userData.voice=n,tu(r,r.userData.lift??0,r.userData.slope??0)}function tu(e,t,n){let r=e.userData,i=((r.voice??0)+t)/r.span;if(i===r.offset&&n===r.slope)return;r.lift=t,r.slope=n,r.offset=i;let a=e.geometry.attributes.uv,o=e.userData.base??=a.array.slice();for(let e=0;e<a.count;e++)a.setY(e,o[2*e+1]-i-(o[2*e]-.5)*n);a.needsUpdate=!0}function nu(e){let t=Yl.get(e);if(!t)return;let{meshes:n,places:r,width:i,brows:a,bag:o}=t,s=n.map((e,t)=>{let n=o.add(e.material.clone());e.material=n;let a=vc(n,r[t].reach,i,t===1);return e.userData.lids=a,a});return e=>{for(let t=0;t<2;t++)if(s[t].pose(e),a){let n=e.brow+e.ask*(t?1:-.28);tu(a.children[t],n*r[t].b,e.slope/i)}}}function ru(e,t){let n=Yl.get(e);if(!n)return;let r=e.position.y-n.places[0].y;n.brows?.position.copy(e.position);let i=(i,a,o)=>{a.y+=r;let s=n.bag.add(ql(t,a,n.lift,o===1,e.position));i.geometry.dispose(),i.geometry=s,i.userData.reset?.(s),delete i.userData.base,delete i.userData.offset};n.meshes.forEach((e,t)=>i(e,n.places[t],t)),n.brows?.children.forEach((e,t)=>i(e,n.browPlaces[t],t))}var iu=`
  // In head radii. Both corners are round, even when the lips are pressed shut.
  vec2 point = (vUv - 0.5) * 0.76;
  float x = point.x / uMouth.x;
  float arch = uMouth.y * (min(1.0, x*x) - 0.49);
  float y = point.y - arch + uMouth.w;
  float rim = 0.019;
  float stroke = length(vec2(max(0.0, abs(point.x) - uMouth.x), y));
  vec2 radius = vec2(uMouth.x, uMouth.z) + rim;
  vec2 uvLip = vec2(point.x, y) / radius;
  float ellipse = (length(uvLip) - 1.0) * min(radius.x, radius.y) + rim;
  float d = mix(stroke, ellipse, smoothstep(0.0, 0.021, uMouth.z));
  float aa = clamp(fwidth(d) * 0.67, 0.003, 0.035);
  diffuseColor.a *= 1.0 - smoothstep(rim - aa, rim + aa, d);
  vec3 lip = vec3(0.089, 0.012, 0.029);
  vec3 inside = mix(vec3(0.29, 0.025, 0.065), vec3(0.07, 0.006, 0.022), smoothstep(-0.1, 0.07, y));
  float tongue = -0.1 * uMouth.z - 0.105 * x*x - y;
  inside = mix(inside, mix(vec3(1., 0.33, 0.43), vec3(0.86, 0.14, 0.22), smoothstep(0., 0.14, tongue)),
               smoothstep(-aa, aa, tongue) * smoothstep(0.018, 0.065, uMouth.z));
  diffuseColor.rgb = mix(lip, inside, (1.0 - smoothstep(-aa, aa, d)) * smoothstep(0., 0.025, uMouth.z));
`;function au(e,t,n,r,i,a,o){let s=a===`grin`,{x:c,y:l}=n.position,u=ql([t.geometry],{x:c,y:l,b:i,reach:.38,yaw:0},i*.007,!1,n.position),d=o.add(new S({gradientMap:As(),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4})),f=new Se;d.defines={USE_UV:``},d.onBeforeCompile=e=>{e.uniforms.uMouth={value:f},e.fragmentShader=`uniform vec4 uMouth;
`+e.fragmentShader.replace(`#include <map_fragment>`,iu)};let p=new Ct(o.add(u),d);return p.position.copy(n.position),p.visible=!1,e.add(p),(e,t,i,o)=>{if(p.visible=t>.003,!p.visible){s&&(n.visible=!0);return}n.visible=r.visible=!1;let c=1-t,l=e.width+c*(s?.215:a===`pony`?.23:.075),u=e.curl+c*(s?0:.075),d=e.jaw+(s?c:0),m=i*(1.16-.55*o);f.set(l*(1+(o-.5)*.65*i),u,.12*(d+m*(1-d*.55)),(a===`smile`?c*.036:0)+.032*m)}}var{smoothstep:ou}=Tt,su=e=>Math.exp(-e*e);function cu(e,t){let{position:n,color:r}=e.attributes;for(let e=0;e<n.count;e++){let i=t(n.getX(e),n.getY(e),n.getZ(e));r.setXYZ(e,i.r,i.g,i.b)}return e}function lu(e,t,n,r){let i=new Ue(t.map(e=>new Y(...e))),a=new Y;return tc(e,32,e=>{let t=(1-e.y)/2;i.getPoint(t,a);let o=(1-t)**.42*1.3;e.set(e.x*n*o,0,e.z*r*o).add(a)})}var uu=[`sunhat`,`spare-hat`,`scrub-cap`,`chef-hat`,`cap`,`officer-cap`],du=.6;function fu(e,{R:t,headY:n}){let{fur:r,light:i,dark:a}=e,[o,s=o]=e.mane??[a],c=[],l=[],u=new X(i),d=new X(`#F77E81`),f=tc(r,96,e=>{let t=su((e.y+.41)/.32);e.x*=1+.095*t,e.z*=1+.085*t+.25*t*su(e.x/.39)*Math.max(e.z,0),e.y*=.94});c.push(cu(f,(t,n,i)=>{let a=Math.abs(t),o=.1+.09*su((n-.28)/.13)+.37*ou(-n,.05,.38),s=Math.max(ou(o-a,-.035,.035)*ou(.47-n,0,.12),ou(-n-.42-.16*a,-.05,.05)),c=e.blush===!1?0:su((a-.6)/.24)*su((n+.28)/.12);return new X(r).lerp(u,s*ou(i,.1,.62)).lerp(d,c*ou(i,0,.6))}));let p=$.sphere(1,i,{at:[0,-.42,.995],scale:[.46,.325,.335]},48);c.push(cu(p,(e,t,n)=>new X(i).lerp(d,.48*ou(n,1.13,1.31)*ou(t,-.51,-.31))));for(let t of[-1,1]){l.push($.sphere(.048,a,{at:[t*.166,-.325,1.29],rot:[-.33,t*.32,-t*.35],scale:[1,.72,.45]}));let n=tc(r,40,e=>{let t=1-.55*e.y;e.set(e.x*t,e.y,e.z*t-.65*Math.max(0,e.z)**4)});cu(n,(t,n,a)=>new X(r).lerp(new X(e.ear??i),ou(a,0,.24)*(1-ou(Math.hypot(t/(1-.55*n),n),.62,.79)))),c.push(n.scale(.21,.39,.16).rotateZ(-t*.32).rotateY(t*.32).translate(t*.57,.923,.01))}let m=e.extras?.some(e=>uu.includes(e)),h=m?[lu(o,[[0,du,-.58],[0,.24,-.86],[0,-.46,-.9],[0,-.95,-1.2]],.39,.41),lu(o,[[-.16,du,.7],[-.06,.54,.83],[.08,.42,.94],[.24,.25,1.01]],.22,.16),lu(s,[[-.12,du,.76],[.06,.57,.85],[.24,.52,.9],[.44,.46,.89]],.14,.12)]:[lu(o,[[0,1.1,.26],[0,.92,-.4],[0,.24,-.86],[0,-.46,-.9],[0,-.95,-1.2]],.39,.41),lu(o,[[-.19,1.06,.34],[-.12,.84,.59],[.03,.56,.85],[.24,.3,1.01]],.24,.19),lu(s,[[-.18,1.04,.44],[-.08,.85,.68],[.16,.68,.8],[.46,.58,.84]],.17,.15),lu(o,[[.21,1.24,-.08],[-.01,1.08,.03],[-.12,.9,.26],[-.09,.7,.39]],.19,.32)];for(let e of[-1,1])for(let t=0;t<3;t++){let n=.91-t*.42,r=m?du:n;h.push(lu(t===1?s:o,[[0,Math.min(r,n),-.45],[e*.24,Math.min(r,n)-(m&&t===0?.1:.32),-.81],[e*.29,n-.68,-1],[e*.41,n-.83,-1.32]],.17,.26))}for(let e of[...c,...l,...h])e.scale(t,t,t).translate(0,n,0);let g=new Ue(Array.from({length:13},(e,n)=>{let r=n/6-1,i=.23*r,a=-.584+.077*r*r,o=1+.335*Math.sqrt(1-(i/.46)**2-((a+.42)/.325)**2);return new Y(i,a+.55,o-1.3).multiplyScalar(t)})),_=[ec(new Ie(g,24,.019*t,8),`#652F37`,{},!0)];for(let e of[0,1])_.push($.sphere(.023*t,`#652F37`,{at:g.getPoint(e).toArray()}));if(e.open){let e=(e,n,r,i,a)=>tc(e,32,e=>{let t=e.x*n,o=i+(e.y>0?.01*e.y:r*e.y)+1.456*t*t,s=1-(t/.46)**2-((o-.55+.42)/.325)**2;e.set(t,o,1+.335*Math.sqrt(Math.max(0,s))-1.3+a*e.z)}).scale(t,t,t);_.push(e(`#7A2745`,.19,.1,-.034,.012),e(`#FF8FA8`,.09,.034,-.086,.02))}return{head:c,detail:l,mane:h,rest:_,mouth:[0,n-.55*t,1.3*t]}}function pu(e,t){let{fur:n,dark:r,light:i,height:a}=e,[o,s=o]=e.mane??[r],c=[cu(tc(n,48,e=>{let t=1-.098*e.y;e.set(e.x*.154*t,.35+.196*e.y,e.z*.148*t)}),(e,t,r)=>new X(n).lerp(new X(i),ou(r,0,.08)*(1-ou(Math.hypot(e/.093,(t-.319)/.136),.85,1.05)))).scale(...t)];for(let e of[-1,1]){let i=e*.085*(1+(t[0]-1)*.7);c.push(tc(n,28,t=>{t.set(i+.072*t.x-e*.013*t.y,.14+.132*t.y,.078*t.z)})),c.push(tc(r,32,t=>{t.set(i+e*.01+.075*t.x,.04+.04*Math.sign(t.y)*Math.abs(t.y)**.65,.023+.093*t.z)}))}let l=[lu(o,[[0,.31,-.11],[0,.28,-.225],[0,.12,-.29],[-.055,.055,-.38]],.081,.08),lu(s,[[0,.3,-.17],[.035,.25,-.26],[.045,.14,-.334],[.02,.103,-.4]],.042,.046)];for(let e of[...c,...l])e.scale(a,a,a);return{torso:c,tail:l}}function mu(e,t){let n=e.height;return[$.capsule(.05,.112,e.fur,{at:[0,-.063,0]}),$.sphere(.052,e.dark,{at:[0,-.154,0],scale:[1,.91,1.06]},24)].map(e=>e.rotateZ(t*.56).scale(n,n,n))}function hu(e,t,n){let r=new z;r.moveTo(e*.46,.82);let i=(t,n,i,a,o,s)=>r.bezierCurveTo(e*t,n,e*i,a,e*o,s);i(.65,.91,.76,.98,.82,1.12),i(.88,1.32,.98,1.36,1.1,1.37),i(1.24,1.37,1.23,1.6,1.25,1.58),i(1.29,1.58,1.28,1.44,1.36,1.44),i(1.44,1.44,1.47,1.68,1.51,1.68),i(1.54,1.67,1.54,1.45,1.62,1.45),i(1.68,1.45,1.74,1.57,1.77,1.57),i(1.81,1.57,1.79,1.42,1.84,1.35),i(1.94,1.24,1.98,1.11,1.87,1.02),i(1.68,.84,1.29,.76,.96,.94),i(.84,1,.66,.78,.46,.67),r.closePath();let a=new Dt(r,{depth:.18,bevelSize:.025,bevelThickness:.045,bevelSegments:3,curveSegments:6});return a.translate(-e*.46,0,-.09),ec(a,`#E4C495`,{at:[e*.46*t,n,-.13*t],rot:[0,e*.31,0],scale:[t,t,t]})}function gu(e,t,n,r){let i=new Ot(0,1,48,12),a=i.attributes.position,o=i.attributes.normal,s=new Y;for(let r=0;r<a.count;r++){let i=a.getX(r)*.1,c=.314+a.getY(r)*.111,l=c-Math.max(.29,Math.min(.39,c)),u=Math.sqrt(.155**2-i*i-l*l);a.setXYZ(r,e*t*i,e*c,e*n*(u+.0015)),s.set(i/t,l,u/n).normalize(),o.setXYZ(r,s.x,s.y,s.z)}return ec(i,r,{},!0)}function _u(e,t,n){let r=(n,r,i)=>{let a=(r+1)/2,o=n*(.074+.105*a),s=i*.042;return[t[0]+e*(.8*o-.6*s-.25*a*a),t[1]+e*(.6*o+.8*s-.072*Math.sin(Math.PI*a)+.155*a*a),t[2]-e*a*.38]},i=$.sphere(1,n,{},48),a=i.attributes.position;for(let e=0;e<a.count;e++)a.setXYZ(e,...r(a.getX(e),a.getY(e),a.getZ(e)));i.computeVertexNormals();let o=[],s=[];for(let e of[-1,1])for(let t of[-1,1])for(let n=-3;n<=3;n++){let i=n*.235,a=Math.sqrt(.9**2-(Math.abs(i)+.02)**2);for(let n=0;n<=20;n++){let c=a*(2*n/20-1),l=o.length/3;for(let n of[-1,1]){let a=i+n*.02,s=(c-t*a)*Math.SQRT1_2,l=(t*c+a)*Math.SQRT1_2,u=e*(Math.sqrt(1-s*s-l*l)+.024);o.push(...r(s,l,u))}n>0&&(e>0?s.push(l-2,l,l-1,l-1,l,l+1):s.push(l-2,l-1,l,l-1,l+1,l))}}let c=new Ve;return c.setAttribute(`position`,new Te(o,3)),c.setIndex(s),c.computeVertexNormals(),[i,ec(c,`#4A3028`,{},!0)]}var vu=[1.18,.95,1],yu=vu,bu=`#FF9DB8`,xu=`#3A2F40`,Su=.02,Cu=.3;function wu({R:e,headY:t},n,r,i,a,o,s){let c=[],l=[],u=[],d=new Y,f=(n,i)=>{let a=Math.sqrt(Math.max(0,1-(n/yu[0])**2-(i/yu[1])**2))*yu[2];d.set(n/yu[0]**2,i/yu[1]**2,a/yu[2]**2).normalize(),c.push(r*(n+d.x*s)*e,t+(i+d.y*s)*e,(a+d.z*s)*e),l.push(r*d.x,d.y,d.z)};f(i,a);for(let e=1;e<=10;e++)for(let t=0;t<44;t++){let n=t/44*Math.PI*2,r=o(n)*e/10;f(i+Math.cos(n)*r,a+Math.sin(n)*r)}let p=(e,t)=>1+(e-1)*44+t%44,m=(e,t,n)=>r>0?u.push(e,t,n):u.push(e,n,t);for(let e=0;e<44;e++){m(0,p(1,e),p(1,e+1));for(let t=1;t<10;t++)m(p(t,e),p(t+1,e),p(t+1,e+1)),m(p(t,e),p(t+1,e+1),p(t,e+1))}let h=new Ve;return h.setAttribute(`position`,new Le(new Float32Array(c),3)),h.setAttribute(`normal`,new Le(new Float32Array(l),3)),h.setIndex(u),ec(h,n,{},!0)}var Tu=(e,t,n,r=0)=>i=>{let a=i-n,o=t*(1+r*Math.cos(a));return 1/Math.hypot(Math.cos(a)/e,Math.sin(a)/o)};function Eu(e,t,n=.62,r=.4){let i=new ht(1,20,16),a=i.attributes.position;for(let e=0;e<a.count;e++){let t=(a.getY(e)+1)/2;a.setXYZ(e,a.getX(e)*(1-n*t**1.5),a.getY(e),a.getZ(e)*r*(1-.3*t))}return i.computeVertexNormals(),ec(i,e,t,!0)}function Du(e,t){let{R:n,headY:r,eyeX:i,eyeY:a}=t,o=(e,t,i)=>[n*e,r+n*t,n*i],s=i/n,c=a/n,l=[$.sphere(n,e.fur,{at:o(0,0,0),scale:yu},40)],u=[];for(let r of[-1,1]){let i=[-.1,r*.3,-r*.52];l.push(Eu(e.fur,{at:o(r*.83,.78,-.06),rot:i,scale:[.46*n,.5*n,.46*n]},.4)),u.push(Eu(e.ear??e.dark,{at:o(r*.82,.76,.075),rot:i,scale:[.28*n,.32*n,.28*n]},.4,.3));for(let[t,i,a,s]of[[1,-.2,.25,1],[.93,-.46,.75,.9]])l.push(Eu(e.light,{at:o(r*t,i,.16),rot:[0,r*.3,-r*(Math.PI/2+a)],scale:[.27*n*s,.4*n*s,.42*n*s]},.5));u.push(wu(t,e.light,r,s+.16,c+.08,Tu(.6,.37,-.42,.1),.006)),u.push(wu(t,e.dark,r,s+.1,c-Su,Tu(.43,Cu,-.42,.18),.012)),u.push(wu(t,bu,r,.6,-.42,Tu(.13,.075,0),.016))}for(let[t,r]of[[-.1,.5],[.08,-.25]])l.push($.sphere(.16*n,e.fur,{at:o(t,.9,.3),rot:[.7,0,r],scale:[.5,1.3,.6]}));return u.push(wu(t,e.light,1,0,-.5,Tu(.62,.34,0),.008)),l.push($.sphere(.36*n,e.light,{at:o(0,-.36,.68),scale:[1.25,.72,.85]},28)),u.push($.sphere(.1*n,xu,{at:o(0,-.225,.965),scale:[1.35,.9,.8]},20)),u.push($.sphere(.026*n,`#B9A9C0`,{at:o(-.04,-.185,1.03),scale:[1.5,.6,.4]})),{main:l,plain:u,mouth:o(0,-.47,.962)}}function Ou(e,t,n,r){let i=new ht(1,28,14,0,Math.PI*2,0,Math.PI/2),a=i.attributes.position,o=i.attributes.normal,s=new Y;for(let r=0;r<a.count;r++){let i=a.getX(r)*.098,c=.33-a.getZ(r)*.15,l=c-Math.max(.29,Math.min(.39,c)),u=Math.sqrt(Math.max(0,.155**2-i*i-l*l));a.setXYZ(r,e*t*i,e*c,e*n*(u+.0015)),s.set(i/t,l,u/n).normalize(),o.setXYZ(r,s.x,s.y,s.z)}return ec(i,r,{},!0)}function ku(e,t){let n=e.height,r=(e,t=new Y)=>t.set(.04+.33*Math.sin(e*1.5),-.03+.37*e**1.6,-.07*(1-(1-e)**4)),i=new ht(1,20,42),a=i.attributes.position,o=new Y,s=new Y,c=new Y(0,0,1),l=new Y;for(let e=0;e<a.count;e++){let i=a.getY(e),u=(i+1)/2;r(u,o),s.copy(r(Math.min(1,u+.02),l)).sub(r(Math.max(0,u-.02),l)).normalize(),l.crossVectors(s,c).normalize();let d=(.062+.036*u)*Math.max(1e-4,1-i*i)**-.15;a.setXYZ(e,t[0]+n*(o.x+l.x*a.getX(e)*d),t[1]+n*(o.y+l.y*a.getX(e)*d),t[2]+n*(o.z+a.getZ(e)*d))}i.computeVertexNormals();let u=i.toNonIndexed();i.dispose();let d=u.attributes.uv.array.slice(),f=ec(u,e.fur,{}),p=f.attributes.color,m=new X(e.dark);for(let e=0;e<p.count;e+=3){let t=(Math.floor(Math.min(d[e*2+1],d[e*2+3],d[e*2+5])*42+.01)+.5)/42;if(t>.14&&t<.27||t>.41&&t<.54||t>.68&&t<.81||t>.93)for(let t=0;t<3;t++)p.setXYZ(e+t,m.r,m.g,m.b)}return f}var Au=[1.1,1,1],ju=`#3A2A33`,Mu=`#FFB5C8`;function Nu(e,t,n,r,i){let a=tc(e,t,n),o=a.attributes.position,s=a.attributes.color,c=new Y,l=new X;for(let e=0;e<o.count;e++){let t=r(c.fromBufferAttribute(o,e),e);t&&s.setXYZ(e,l.set(t).r,l.g,l.b)}return a.applyMatrix4(Qs(i))}var Pu=e=>{let t=(e.y+1)/2;e.x*=1.12-.86*t**1.25,e.z=e.z*.3*(1-.45*t)+.3*e.x*e.x};function Fu(e,t){let{R:n,headY:r}=t,i=(e,t,i)=>[n*e,r+n*t,n*i],a=[$.sphere(n,e.fur,{at:i(0,0,0),scale:Au},44)],o=[],s=e.ears===`short`&&e.ear?e.ear:`#`+new X(e.fur).lerp(new X(`#FFFFFF`),.45).getHexString();for(let t of[-1,1]){let r=[-.12,t*.3,-t*.34],c=e.ears===`short`?.62:1;a.push(tc(e.fur,36,Pu,{at:i(t*.64,.9-.54*(1-c)*.6,-.1),rot:r,scale:[.4*n,.54*c*n,.4*n]})),o.push(tc(s,28,Pu,{at:i(t*.628,.83-.54*(1-c)*.6,-.02),rot:r,scale:[.23*n,.36*c*n,.24*n]}));let l=[t*.5,-.43,.75],u=.25;a.push($.sphere(u*n,e.cheeks===`white`?e.light:Mu,{at:i(t*.63-l[0]*.2*u,-.43-l[1]*.2*u,.665-l[2]*.2*u),rot:[.52,t*.6,0],scale:[.98,.95,.42]},32))}return a.push(tc(e.light,32,e=>{let t=(e.z+1)/2;e.x*=1.15-.3*t,e.y=e.y*(1.05-.3*t)+.12*t*t},{at:i(0,-.38,.72),scale:[.4*n,.27*n,.44*n]})),a.push(tc(ju,20,e=>{e.x*=1+.25*e.y},{at:i(0,-.235,1.105),scale:[.115*n,.08*n,.085*n]})),o.push($.sphere(.026*n,`#B9A9C0`,{at:i(-.04,-.195,1.175),scale:[1.5,.6,.4]})),{main:a,plain:o,mouth:i(0,-.5,1.03)}}function Iu(e,t){let n=e.height,r=(e,t=new Y)=>t.set(.03+.3*Math.sin(e*1.35),-.04*Math.sin(e*Math.PI)+.34*e**1.7,-.02-.2*Math.sin(e*1.9)),i=new Y,a=new Y,o=new Y,s=new Y,c=new Y(0,1,0),l=[];return Nu(e.fur,40,e=>{let t=(e.y+1)/2;r(t,i),a.copy(r(Math.min(1,t+.02),o)).sub(r(Math.max(0,t-.02),s)).normalize(),o.crossVectors(a,c).normalize(),s.crossVectors(o,a).normalize();let n=Math.max(1e-4,1-e.y*e.y)**-.12,u=(.035+.095*Math.sin(Math.PI*t**.8)**.8)*n,d=e.x*u,f=e.z*u;l.push(t-.045*Math.sin(Math.atan2(e.z,e.x)*5)),e.set(i.x+o.x*d+s.x*f,i.y+o.y*d+s.y*f,i.z+o.z*d+s.z*f)},(t,n)=>l[n]>.7?e.light:null,{at:t,scale:[n,n,n]})}var Lu=`#7A2745`,Ru=`#FF8FA8`,zu=`#F291B4`,Bu=(e,t,n)=>`#`+new X(e).lerp(new X(t),n).getHexString(),Vu=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},Hu=[.138,.455,-.006],Uu=[0,.215,-.125],Wu=.125,Gu=.97;function Ku(e){let t=Math.max(0,Math.min(1,(e-Wu)/.475));return .186*Math.max(0,1-(2*t-1)**2)**.4*(1-.36*Vu(.35,.95,t))}function qu(e){let t=(e-Wu)/.475;return .016*Math.exp(-(((t-.52)/.22)**2))-.014*Math.exp(-(((t-.14)/.16)**2))}function Ju(e,t,n,r){let i=Ku(e)+n;return r.set(i*Math.sin(t),e,i*Math.cos(t)*Gu+qu(e))}function Yu(e,t,n,r,i,a){let o=r?n:n+1,s=new Float32Array((t+1)*o*3),c=new Y;for(let e=0;e<=t;e++)for(let t=0;t<o;t++)i(e,t,c),s.set([c.x,c.y,c.z],(e*o+t)*3);let l=[];for(let e=0;e<t;e++)for(let t=0;t<n;t++){let n=e*o+t,r=e*o+(t+1)%o,i=(e+1)*o+(t+1)%o,a=(e+1)*o+t;l.push(n,r,i,n,i,a)}let u=new Ve;return u.setAttribute(`position`,new Le(s,3)),u.setIndex(l),u.computeVertexNormals(),ec(u,e,a,!0)}function Xu(e,t,n,r,i,a){return tc(e,24,e=>{let a=(e.y+1)/2,o=1.15-.95*a**1.3;e.set(e.x*n*o,a*t,e.z*r*o-i*t*a*a)},a)}function Zu(e){let t=e.height,n=[t,t,t],r=[],i=[],a=new Y;r.push(tc(e.fur,48,e=>{Ju(Wu+.475*(e.y+1)/2,Math.atan2(e.x,e.z),0,e)},{scale:n}));let o=.4,s=e=>1.02*(e>=o?1:Math.sqrt(Math.max(0,1-((o-e)/.2)**2)));i.push(Yu(e.light,30,28,!1,(e,t,n)=>{let r=.2+e/30*.38499999999999995;Ju(r,(t/28*2-1)*s(r),.004,n)},{scale:n}));let c=e.ear??Bu(e.dark,e.fur,.48);for(let n of[-1,1]){let i=n*.066;r.push($.sphere(.052*t,e.fur,{at:[i*t,.162*t,-.004*t],scale:[1,1.15,1.05]},24)),r.push($.capsule(.0175*t,.1*t,c,{at:[i*t,.078*t,-.004*t]})),r.push($.sphere(.026*t,c,{at:[i*t,.024*t,0],scale:[1,.85,1.1]},16));for(let e of[-.48,0,.48]){let a=e?.062:.074;r.push($.capsule(.0165*t,a*t,c,{at:[(i+Math.sin(e+n*.1)*(a/2+.012))*t,.0175*t,Math.cos(e+n*.1)*(a/2+.012)*t],rot:[Math.PI/2,0,-(e+n*.1)]}))}r.push($.capsule(.015*t,.03*t,c,{at:[i*t,.017*t,-.035*t],rot:[Math.PI/2,0,0]}))}let l=e.outfit;if(l){let e=[[.226,.002],[.218,.02],[.222,.031],[.236,.03],[.258,.02],[.285,.013]];for(let t=1;t<=12;t++)e.push([.285+t/12*(.506-.285),.013-t/12*.003]);e.push([.514,.002]),r.push(Yu(l.color,e.length-1,48,!0,(t,n,r)=>{Ju(e[t][0],n/48*Math.PI*2-Math.PI,e[t][1],r)},{scale:n})),r.push($.torus((Ku(.506)+.013)*t,.013*t,Bu(l.color,`#FFFFFF`,.6),{at:[0,.506*t,qu(.506)*t],rot:[Math.PI/2,0,0],scale:[1,Gu,1]}));for(let e of[.43,.36])Ju(e,0,.014,a),i.push($.sphere(.0105*t,`#FFE7A8`,{at:[0,a.y*t,a.z*t],scale:[1,1,.6]},12))}return{main:r,plain:i}}var Qu=.05;function $u(e){let t=e.height,n=[t,t,t],r=`#C98A55`,i=e.outfit?.014:.004,a=-1.02,o=.292,s=.22000000000000003/(Ku(.512)-Ku(o)*Math.sin(a)),c=e=>{let t=.4;for(let n=0;n<40;n++)t+=.5*(o+s*(Ku(t)*Math.sin(e)-Ku(o)*Math.sin(a))-t);return t},l=Array.from({length:96},(e,t)=>{let n=t/96*Math.PI*2;return Ju(c(n),n,i,new Y)}),u=new Y,d=new Y,f=new Y,p=e=>.013999999999999999*(1-e**6)**.5-.005,m=Yu(r,10,96,!0,(e,t,n)=>{let r=l[t];u.subVectors(l[(t+1)%96],l[(t+96-1)%96]).normalize();let a=Math.atan2(r.x,(r.z-qu(r.y))/Gu),o=Ju(r.y+.004,a,i,d).sub(f.copy(Ju(r.y-.004,a,i,n))).clone();d.set(Math.cos(a)*Gu,0,-Math.sin(a)).cross(o).normalize(),f.crossVectors(d,u).normalize();let s=e/10*2-1;n.copy(r).addScaledVector(f,s*.0165),Ju(n.y,Math.atan2(n.x,(n.z-qu(n.y))/Gu),i+p(s),n)},{scale:n}),h=Ju(.3,a,i+.03,new Y),g=Math.sin(a),_=Math.cos(a),v=(e,n,r)=>[(h.x+e*_+r*g)*t,(.222+n)*t,(h.z-e*g+r*_)*t],y=[0,a,0];return{main:[$.rbox(.16*t,.13*t,.07*t,.02*t,r,{at:v(0,0,0),rot:y}),$.rbox(.168*t,.06*t,.078*t,.02*t,`#A86E44`,{at:v(0,.05,.002),rot:y})],plain:[$.box(.09*t,.05*t,.008*t,`#FFFFFF`,{at:v(.01,.09,.006),rot:[0,a,.12]}),$.box(.022*t,.022*t,.004*t,`#FF6FAE`,{at:v(.034,.1,.011),rot:[0,a,.12]})],strap:m}}function ed(e,t){let n=e.height,r=Bu(e.fur,`#1D1730`,.32),i=[];for(let[e,a]of[.16,.36,.58].entries())i.push(Xu(r,(.24-e*.026)*n,.04*n,.034*n,0,{at:[t*(.03-e*.003)*n,(-.115+e*.012)*n,(-.02-e*.014)*n],rot:[Math.PI+a,0,0]}));i.push(tc(e.fur,36,e=>{let n=(e.y+1)/2,r=.5+.62*Math.sin(Math.PI*Math.min(1,n*.95+.05)**1.5);e.set(t*(.012+.034*Math.sin(Math.PI*(1-n)*.85))+e.x*.052*r,.04-.3*(1-n),-.004-.04*(1-n)**1.6+e.z*.076*r)},{scale:[n,n,n]}));for(let e of i)e.rotateY(-t*.32);return e.outfit&&i.push($.sphere(.06*n,e.outfit.color,{at:[t*.024*n,-.006*n,-.002*n],scale:[1,.92,1.14]},28)),i}function td(e,t){let n=e.height,r=Bu(e.fur,`#1D1730`,.32),i=[];for(let[a,o,s]of[[-.34,.2,r],[.34,.2,r],[0,.235,e.fur]])i.push(Xu(s,o*n,.046*n,.022*n,-.08,{at:[t[0]+Math.sin(a)*.012*n,t[1]+.02*n,t[2]+.02*n],rot:[Math.PI+.72,a,0],order:`YXZ`}));return i}function nd({R:e,headY:t},n,r,i,a){let o=new Y(...r).normalize(),s=new Y(0,1,0).cross(o).normalize(),c=new Y().crossVectors(o,s);return Yu(n,8,44,!0,(n,r,l)=>{let u=-(r/44)*Math.PI*2,d=i(u)*n/8;l.copy(o).multiplyScalar(Math.cos(d)).addScaledVector(s,Math.cos(u)*Math.sin(d)).addScaledVector(c,Math.sin(u)*Math.sin(d)),l.multiplyScalar(e*(1+a)),l.y+=t})}var rd={from:.7,long:.92,drop:.66,wide:.295,tall:.415},id=rd.wide/.4;function ad(e){let t=-rd.drop*2.1*e**1.1,n=rd.long,r=Math.hypot(t,n);return{y:-.04-rd.drop*e**2.1,z:rd.from+n*e,ny:n/r,nz:-t/r,pitch:Math.atan2(-t,n)}}function od(e,t,n){let{R:r,headY:i}=t,a=(e,t,n)=>[r*e,i+r*t,r*n],o=[$.sphere(r,e.fur,{at:a(0,0,0)},48)],s=[],c=n?[[0,.5,-.76,.52,-1.1,0]]:[[0,.78,.34,.5,-.3,.06],[-.2,.76,.16,.56,-.56,.34],[.2,.75,.12,.52,-.6,-.36],[0,.82,-.02,.86,-.72,-.05],[-.16,.74,-.28,.66,-1,.24],[.15,.72,-.34,.7,-1.12,-.2],[0,.62,-.58,.64,-1.45,0]];for(let[t,n,i,s,l,u]of c)o.push(Xu(e.fur,s*r,.19*r,.13*r,.24,{at:a(t,n,i),rot:[l,0,u]}));for(let t of[-1,1])o.push(Xu(e.fur,.5*r,.16*r,.1*r,-.14,{at:a(t*.72,-.3,-.5),rot:[Math.PI+.42,0,-t*.22]})),o.push(Xu(e.fur,.46*r,.15*r,.1*r,-.14,{at:a(t*.42,-.36,-.78),rot:[Math.PI+.62,0,-t*.12]}));if(o.push(Xu(e.fur,.5*r,.16*r,.1*r,-.14,{at:a(0,-.34,-.88),rot:[Math.PI+.7,0,0]})),s.push(nd(t,e.light,[0,-.84,.54],e=>1/Math.hypot(Math.cos(e)/.98,Math.sin(e)/.6),.006)),e.blush!==!1)for(let e of[-1,1])s.push(nd(t,zu,[e*.74,-.33,.6],e=>1/Math.hypot(Math.cos(e)/.2,Math.sin(e)/.115),.012));let l=new X(Bu(e.dark,`#FFD84A`,.7)),u=new X(e.dark),d=new X(Bu(e.dark,`#E8382A`,.62)),f=new X,p=[],m=[],h=(t,n,a)=>(p.length=m.length=0,Nu(e.dark,44,e=>{let r=(e.z+1)/2,i=Math.hypot(e.x,e.y),[a,o]=i>1e-5?n(r,e.x/i,e.y/i):[0,0],s=ad(r*t);p.push(r),m.push(i>1e-5?e.y/i:0),e.set(a,s.y+o*s.ny,s.z+o*s.nz)},(e,t)=>`#`+a(p[t],m[t]).getHexString(),{at:[0,i,0],scale:[r,r,r]})),g=e=>(1-e**4)**.5,_=e=>rd.wide*g(e)*(1-.24*e),v=e=>rd.tall*g(e)*(1-.34*e)*(1+.14*Math.sin(Math.PI*Math.min(1,e/.6))),y=h(1,(e,t,n)=>[_(e)*t*(n>0?1-.42*n*n:1),n>0?v(e)*n:(.06+.5*Vu(.72,1,e))*v(e)*n],(e,t)=>f.copy(u).lerp(l,Vu(.1,.8,t)*(1-Vu(.4,.85,e))).lerp(d,.95*Vu(.42,.95,e))),b=h(.9,(e,t,n)=>[.9*_(e)*t*(n<0?1-.2*n*n:1),.3*id*g(e)*(1-.25*e)*(n<0?n:.05*n)],e=>f.copy(u).lerp(d,.3+.65*Vu(.35,.95,e))),x=tc(Lu,28,e=>{let t=(e.z+1)/2,n=Math.hypot(e.x,e.y),r=ad(t*.86),i=id*(n>1e-5?.012+.02*e.y/n:.012);e.set(n>1e-5?.76*_(t)*e.x/n:0,r.y+i*r.ny,r.z+i*r.nz)},{at:[0,i,0],scale:[r,r,r]}),S=ad(.42),C=$.sphere(r,Ru,{at:a(0,S.y+.035*id,S.z),rot:[S.pitch,0,0],scale:[.14*id,.03*id,.36*id]},20),w=ad(.36),T=[-1,1].map(t=>$.sphere(.027*r,Bu(e.dark,`#8A3A22`,.6),{at:a(t*_(.36)*.86,w.y+v(.36)*.5,w.z),rot:[w.pitch,t*.9,0],scale:[.5,.7,1.3]},12)),E=Bu(e.dark,`#6E2420`,.78),D=.1;for(;Math.hypot(_(D)*.99,ad(D).y,ad(D).z)<1.035;)D+=.005;let O=[-1,1].map(e=>{let t=[];for(let n=0;n<=14;n++){let a=D+(.93-D)*(n/14),o=ad(a);t.push(new Y(e*_(a)*.99*r,i+o.y*r,o.z*r))}let n=new Ue(t),a=new Ie(n,40,.017*r,6),o=a.attributes.position,s=new Y,c=new Y;for(let e=0;e<o.count;e++){let t=Math.floor(e/7)/40;n.getPointAt(t,c),s.fromBufferAttribute(o,e).lerp(c,1-Math.sqrt(Math.min(1,t/.12,(1-t)/.12))),o.setXYZ(e,s.x,s.y,s.z)}return ec(a,E,{},!0)}),k=ad(D-.04);return{main:o,plain:s,beakTop:[y],beakTopPlain:[...T,...O],jaw:[b],jawPlain:[x,C],jawAt:a(0,k.y,k.z),mouth:a(0,ad(.3).y,ad(.3).z)}}var sd=[1.1,.98,1],cd=`#EBD3A8`,ld=`#FFF8EC`,ud=`#3A2E40`;function dd(e,t,n){let r=new Y(.62*e*t,n+.4*t,-.06*t),i=.62*t,a=-.22-Math.PI/2,o=(n,o=new Y)=>{let s=a+2.15*n;return o.set(e*i*(Math.cos(s)-Math.cos(a)),i*(Math.sin(s)-Math.sin(a)),-.1*t*n*n).add(r)},s=new Y,c=new Y,l=new Y,u=new Y,d=new Y(0,0,1),f=[],p=new X(ld),m=new X(cd);return Nu(cd,40,e=>{let n=(e.y+1)/2;o(n,s),c.copy(o(Math.min(1,n+.02),l)).sub(o(Math.max(0,n-.02),u)).normalize(),l.crossVectors(c,d).normalize(),u.crossVectors(l,c).normalize();let r=Math.max(1e-4,1-e.y*e.y)**-.35,i=(.045+.165*(1-n)**.85)*t*Math.min(1.6,r),a=e.x*i,p=e.z*i;f.push(n),e.set(s.x+l.x*a+u.x*p,s.y+l.y*a+u.y*p,s.z+l.z*a+u.z*p)},(e,t)=>`#`+m.clone().lerp(p,Math.min(1,Math.max(0,(f[t]-.35)/.55))).getHexString(),{})}function fd(e,t){let{R:n,headY:r}=t,i=(e,t,i)=>[n*e,r+n*t,n*i],a=[$.sphere(n,e.fur,{at:i(0,0,0),scale:sd},44)],o=[];for(let t of[-1,1]){a.push(dd(t,n,r));let s=e=>{let n=(e.x*t+1)/2;e.y*=1.05-.4*n**1.6,e.z*=1-.4*n};a.push(tc(e.fur,32,s,{at:i(+t,.1,-.06),rot:[0,-t*.35,-t*.38],scale:[.34*n,.19*n,.1*n]})),o.push(tc(e.ear??e.light,24,s,{at:i(t*1.03,.095,0),rot:[0,-t*.35,-t*.38],scale:[.24*n,.12*n,.05*n]}))}a.push(tc(e.light,40,e=>{e.x*=1-.12*e.y,e.z*=1-.15*Math.max(0,e.y)},{at:i(0,-.37,.7),scale:[.45*n,.31*n,.37*n]}));for(let e of[-1,1])o.push(tc(ud,16,e=>{e.x*=1+.2*e.y},{at:i(e*.15,-.29,1.035),rot:[-.3,e*.32,e*.45],scale:[.065*n,.042*n,.03*n]}));return{main:a,plain:o,mouth:i(0,-.53,1)}}var pd=76,md=30,hd=.4,gd=.74,_d=.98,vd=[1.25,1.16,1.14],yd=-.05,bd=.915;function xd(e,{R:t,headY:n}){let r=new X(e),i=r.clone().multiplyScalar(.8),a=r.clone().lerp(new X(`#E2AE84`),.5),o=r.clone().multiplyScalar(.66),s=2387,c=new Float32Array(s*2*3),l=new Float32Array(s*2*3),u=new X;for(let e=0;e<2;e++)for(let f=0;f<=md;f++)for(let p=0;p<=pd;p++){let m=p/pd,h=f/md,g=Math.min(1,h/hd)*(Math.PI/2),v=Math.max(0,(h-hd)/.6),y=d((g-gd)/(Math.PI/2-gd))**.8,b=_d*y+.5*v**1.3,x=b+m*(Math.PI*2-b*2),S=Math.min(x-b,Math.PI*2-b-x),C=Math.sqrt(Math.min(1,S/.42)),w=_(1,C,d(g/.3)),T=Math.max(0,-Math.cos(x)),E=Math.sqrt(1-v**4),D=1+.035*Math.exp(-(((g-1.05)/.3)**2)-((S-.45)/.35)**2),O=_(_(.955,bd,y),1,w)*D;e&&(O*=1-.1*w*E);let k=1-v*(.08+.26*T)-.05*v**4,A=1.3+.22*T+.035*Math.sin(x*9),j=vd[0]*O*k*Math.sin(g)*Math.sin(x),M=yd+vd[2]*O*k*Math.sin(g)*Math.cos(x),N=v>0?-v*A:vd[1]*O*Math.cos(g),P=(e*s+f*77+p)*3;if(c[P]=j*t,c[P+1]=n+N*t,c[P+2]=M*t,e)u.copy(o);else{u.copy(i).lerp(r,d(h/.45));let e=Math.exp(-(((S-.2)/.11)**2));for(let t of[1.55,2.2,2.75,3.6,4.15,4.8])e=Math.max(e,.7*Math.exp(-(((x-t)/.07)**2)));u.lerp(a,e*d((h-.12)/.4)*.85)}l[P]=u.r,l[P+1]=u.g,l[P+2]=u.b}let f=[];for(let e=0;e<2;e++){let t=(t,n)=>e*s+n*77+t;for(let n=0;n<md;n++)for(let r=0;r<pd;r++){let i=t(r,n),a=t(r,n+1),o=t(r+1,n+1),s=t(r+1,n);e?f.push(i,o,a,i,s,o):f.push(i,a,o,i,o,s)}}let p=new Ve;return p.setAttribute(`position`,new Le(c,3)),p.setAttribute(`color`,new Le(l,3)),p.setIndex(f),p.computeVertexNormals(),p}function Sd({height:e,fur:t},n){let r=$.sphere(1,t,{},24),i=r.attributes.position;for(let t=0;t<i.count;t++){let r=(1+i.getY(t))/2;i.setXYZ(t,n[0]+e*(i.getX(t)*(.13-.09*r)+.1*r*r),n[1]+e*(i.getZ(t)*(.054-.03*r)-.125*r),n[2]+e*(.045-.45*r))}return r.computeVertexNormals(),r}var Cd={R:.26,headY:.22,shoulder:[.124,.488,0],eyeX:.45,eyeY:.1,eyeSize:.22,radius:.172,tail:[0,.2,-.1]},wd=`#FF9DB8`,Td=`#7A2745`,Ed=`#8FC9F5`,Dd=`#6FB0E6`,Od=(e,t,n)=>`#`+new X(e).lerp(new X(t),n).getHexString(),kd=e=>e.paws??Od(e.fur,e.dark,.6);function Ad(e){let t=e.length;return n=>{if(n<=e[0][0])return e[0][1];if(n>=e[t-1][0])return e[t-1][1];let r=0;for(;n>e[r+1][0];)r++;let[i,a]=e[r],[o,s]=e[r+1],[c,l]=e[Math.max(0,r-1)],[u,d]=e[Math.min(t-1,r+2)],f=o-i,p=r>0?(s-l)/(o-c):(s-a)/f,m=r+2<t?(d-a)/(u-i):(s-a)/f,h=(n-i)/f,g=h*h,_=g*h;return(2*_-3*g+1)*a+(_-2*g+h)*f*p+(-2*_+3*g)*s+(_-g)*f*m}}function jd(e,t){let n=e[0].length,r=[];for(let t of e)for(let e of t)r.push(e.x,e.y,e.z);let i=e=>e.reduce((e,t)=>e.add(t),new Y).multiplyScalar(1/n),a=i(e[0]),o=i(e[e.length-1]),s=e.length*n;r.push(a.x,a.y,a.z,o.x,o.y,o.z);let c=[];for(let t=0;t+1<e.length;t++)for(let e=0;e<n;e++){let r=t*n+e,i=t*n+(e+1)%n,a=(t+1)*n+(e+1)%n,o=(t+1)*n+e;c.push(r,i,a,r,a,o)}let l=(e.length-1)*n;for(let e=0;e<n;e++)c.push(s,(e+1)%n,e),c.push(s+1,l+e,l+(e+1)%n);let u=0,d=new Y,f=new Y,p=new Y;for(let e=0;e<c.length;e+=3)d.fromArray(r,c[e]*3),f.fromArray(r,c[e+1]*3),p.fromArray(r,c[e+2]*3),u+=d.dot(f.cross(p));if(u<0)for(let e=0;e<c.length;e+=3)[c[e+1],c[e+2]]=[c[e+2],c[e+1]];let m=new Ve;m.setAttribute(`position`,new Le(new Float32Array(r),3)),m.setIndex(c),m.computeVertexNormals();let h=m.attributes.normal,g=new Map,_=e=>`${Math.round(r[e*3]*2e4)},${Math.round(r[e*3+1]*2e4)},${Math.round(r[e*3+2]*2e4)}`,v=r.length/3;for(let e=0;e<v;e++){let t=_(e),n=g.get(t);n?n.add(d.fromBufferAttribute(h,e)):g.set(t,new Y().fromBufferAttribute(h,e))}for(let e=0;e<v;e++)d.copy(g.get(_(e))).normalize(),h.setXYZ(e,d.x,d.y,d.z);let y=ec(m,`#FFFFFF`,{},!0),b=y.attributes.color,x=new X;for(let r=0;r<e.length;r++)for(let i=0;i<n;i++)x.set(t(e[r][i],r,i)),b.setXYZ(r*n+i,x.r,x.g,x.b);return x.set(t(a,0,0)),b.setXYZ(s,x.r,x.g,x.b),x.set(t(o,e.length-1,0)),b.setXYZ(s+1,x.r,x.g,x.b),y}function Md(t,n,r,i,a,o,s=1){let c=[];for(let e=0;e<=r;e++)c.push(e/r);let l=-1;a.edge!==void 0&&!a.fade&&(l=Math.round(a.edge*r),c.splice(l,0,c[l])),a.tuck&&c.push(1);let u=a.upright?new Y(0,0,1):new Y(0,1,0),d=c.map((e,r)=>{let l=t(e),d=t(Math.min(1,e+.01)).sub(t(Math.max(0,e-.01))).normalize(),f=new Y().crossVectors(d,u).normalize(),p=new Y().crossVectors(f,d).normalize(),m=n(e)-(a.tuck&&r===c.length-1?a.tuck:0),h=[];for(let t=0;t<i;t++){let n=t/i*Math.PI*2,r=m*(o?o(e,n):1);h.push(new Y().copy(l).addScaledVector(f,Math.cos(n)*r*s).addScaledVector(p,Math.sin(n)*r/s))}return h});if(a.fade&&a.edge!==void 0&&a.to){let t=new X(a.from),n=new X(a.to),r=new X;return jd(d,(i,o)=>r.copy(t).lerp(n,e(a.edge-a.fade,a.edge+a.fade,c[o])))}return jd(d,(e,t)=>l>=0&&t>l?a.to??a.from:a.from)}var Nd=(e,t)=>e>=t?1:Math.sqrt(Math.max(0,1-(1-e/t)**2)),Pd=[.088,.607],Fd=Ad([[.088,.03],[.1,.112],[.13,.153],[.17,.174],[.22,.182],[.28,.178],[.34,.168],[.409,.156],[.478,.144],[.524,.134],[.558,.112],[.587,.08],[.607,.03]]),Id=Ad([[.088,.03],[.1,.098],[.13,.146],[.17,.162],[.22,.172],[.28,.173],[.34,.163],[.409,.15],[.478,.138],[.524,.12],[.558,.1],[.587,.072],[.607,.03]]),Ld=Ad([[.088,.03],[.1,.094],[.13,.138],[.17,.162],[.22,.168],[.28,.16],[.34,.148],[.409,.136],[.478,.124],[.524,.112],[.558,.098],[.587,.074],[.607,.03]]);function Rd(e,t,n,r,i=0,a=new Y){let o=Math.sin(r),s=Math.cos(r);return a.set(o*(Fd(n)+i)*t[0]*e,n*e,s*((s>0?Id(n):Ld(n))+i)*t[2]*e)}var zd=Ad([[.135,0],[.142,.04],[.16,.08],[.2,.108],[.27,.12],[.363,.11],[.455,.1],[.524,.1],[.593,.13]]);function Bd(e,t,n,r,i,a,o,s,c){let l=[],u=i===0;for(let e=0;e<=a;e++)l.push(u?n+(r-n)*(1-Math.cos(Math.PI*e/a))/2:n+(r-n)*e/a);let d=u?[]:[0,l.length+1];return u||(l.unshift(n),l.push(r)),jd(l.map((n,r)=>{let a=[],s=d.includes(r)?-.02:i+(c?c(n):0);for(let r=0;r<o;r++)a.push(Rd(e,t,n,r/o*Math.PI*2,s));return a}),(e,t,n)=>s(e,l[t],n/o*Math.PI*2))}function Vd(t,n,r,i){let a=t.height,o=Ad([[0,.058],[.004,.078],[.012,.09],[.026,.094],[.04,.09],[.054,.08],[.07,.071],[.12,.07],[.17,.07],[.2,.06]]),s=Ad([[0,.082],[.004,.106],[.012,.12],[.026,.126],[.04,.116],[.054,.096],[.07,.077],[.12,.07],[.17,.07],[.2,.06]]),c=Ad([[0,.038],[.004,.052],[.012,.06],[.026,.063],[.04,.064],[.054,.066],[.07,.067],[.12,.068],[.17,.068],[.2,.06]]),l=[0,.004,.008,.012,.019,.026,.033,.04,.047,.054,.062,.07,.085,.1,.12,.145,.17,.2],u=n*.22,d=(t,n)=>1+.15*e(.062,.03,t)*e(1.3,.85,Math.abs(Math.atan2(Math.sin(n),Math.cos(n))))*(Math.cos(n*5.4)-.25),f=l.map(e=>{let t=[];for(let n=0;n<60;n++){let l=n/60*Math.PI*2,f=Math.cos(l),p=Math.sin(l)*o(e)*i,m=f*(f>0?s(e)*d(e,l):c(e))*i;t.push(new Y((r+p*Math.cos(u)+m*Math.sin(u))*a,e*a,(-p*Math.sin(u)+m*Math.cos(u)+.004)*a))}return t}),p=new X(kd(t)),m=new X(t.fur),h=new X;return jd(f,t=>h.copy(p).lerp(m,e(.028,.105,t.y/a)))}var Hd=e=>.088*(1+(e-1)*.7);function Ud(e,t,n,r,i){let a=.215,o=.06,s=.008,c=[Math.max(.9*(Fd(a)+s),(r+.071*i+.014)/t[0]),Math.max(.7*(Id(a)+s),(.077*i+.03)/t[2]),Math.max(.8*(Ld(a)+s),(.067*i+.02)/t[2])],l=(n,r)=>{let i=Math.sin(r),o=Math.cos(r),l=Math.max(n,a),u=n>=a?0:((a-n)/.155)**1.4,d=Fd(l)+s+(c[0]-Fd(a)-s)*u,f=(o>0?Id(l):Ld(l))+s+(c[o>0?1:2]-(o>0?Id(a):Ld(a))-s)*u;return new Y(i*d*t[0]*e,n*e,o*f*t[2]*e)},u=Od(n.color,`#FFFFFF`,.6),d=[[.3,.196,n.color],[.196,.189,u],[.189,.172,n.color],[.172,.165,u],[.165,.121,n.color],[.121,.114,`#FFE7A8`],[.114,o,n.band]],f=[],p=[],m=(e,t,n=1)=>{let r=[];for(let t=0;t<72;t++){let i=l(e,t/72*Math.PI*2);r.push(i.set(i.x*n,i.y,i.z*n))}f.push(r),p.push(t)};m(d[0][0],n.color,.9);for(let[e,t,n]of d){let r=Math.max(1,Math.round((e-t)/.007));for(let i=0;i<=r;i++)m(e+(t-e)*i/r,n)}return m(o,n.band,.86),jd(f,(e,t)=>p[t])}function Wd(t,n){let r=t.height,i=t.chub??1,a=new X(t.fur),o=new X(t.light),s=new X,c=[],l=[];c.push(Bd(r,n,Pd[1],Pd[0],0,42,80,(i,c)=>{if(t.outfit?.shorts&&c<.135)return t.outfit.shorts;let l=(zd(c+.004)-zd(c-.004))/.008,u=i.z>0?e(-.009,.009,(zd(c)-Math.abs(i.x)/(r*n[0]))/Math.hypot(1,l)):0;return s.copy(a).lerp(o,u)}));let u=1+(i-1)*.6;for(let e of[-1,1])c.push(Vd(t,e,e*Hd(i),u));let d=t.outfit;if(d){let t=.011,a=d.kind===`dress`?.125:d.kind===`shirt`?.215:d.skirt?.272:.248,o=t=>d.kind===`dress`?.075*e(.34,.125,t):.004*e(a+.06,a,t);c.push(Bd(r,n,.584,a,t,20,64,()=>d.color,o));let s=(e,i=0,a=.004)=>{let s=(Id(e)+t+o(e))*Math.sqrt(Math.max(0,1-(i/(Fd(e)+t))**2));return[i*n[0]*r,e*r,(s+a)*n[2]*r]};if(d.shorts){c.push(Bd(r,n,.275,.118,.007,16,64,()=>d.shorts));let e=Od(d.shorts,`#1E1830`,.16);for(let t of[-1,1])c.push(Md(e=>new Y(t*(Hd(i)+.004)*r,(.215-.127*e)*r,.016*r),e=>(.089+.009*e)*u*r,12,40,{from:d.shorts,to:e,edge:.84,tuck:.022*r,upright:!0},void 0,.9))}d.skirt&&c.push(Ud(r,n,d.skirt,Hd(i),u));let f=d.lace??(d.kind===`blouse`?`#FFFFFF`:null);if(d.kind===`polo`||d.kind===`shirt`&&d.print){for(let e of[-1,1])c.push($.rbox(.085*r,.014*r,.062*r,.006*r,d.color,{at:[e*.05*r,.566*r,.108*r*n[2]],rot:[.62,0,e*-.42]}));l.push(...(d.kind===`polo`?[.51,.455]:[.48,.4,.32]).map(e=>$.sphere(.009*r,`#FFFFFF`,{at:s(e),scale:[1,1,.5]},12)))}else d.kind===`shirt`?l.push(...[.51,.435,.36,.285].map(e=>$.sphere(.011*r,`#E8B85C`,{at:s(e),scale:[1,1,.5]},12))):f&&(c.push($.torus(.118*r,.014*r,f,{at:[0,.572*r,.004*r],rot:[Math.PI/2-.12,0,0],scale:[n[0],n[2],1]})),l.push(...[.5,.43].map(e=>$.sphere(.009*r,d.lace??`#FFE7A8`,{at:s(e),scale:[1,1,.5]},12))),d.lace&&c.push($.torus((Fd(a)+t+.004)*r,.007*r,d.lace,{at:[0,a*r,.011*r*n[2]],rot:[Math.PI/2,0,0],scale:[n[0],n[2]*((Id(a)+Ld(a))/(2*Fd(a))),1]})))}return{outlined:c,plain:l}}function Gd(e,t){let n=e.height,r=new Ue([new Y(-t*.006,.016,0),new Y(t*.036,-.07,.002),new Y(t*.074,-.14,.012),new Y(t*.094,-.21,.03)].map(e=>e.multiplyScalar(n))),i=e=>r.getPoint(e),a=Ad([[0,.054],[.3,.051],[.62,.046],[.8,.056],[.9,.056],[1,.05]]),o=e=>a(e)*n*Nd(e,.1)*Nd(1-e,.13),s=t>0?Math.PI*.3:Math.PI*.7,c=[Md(i,o,24,36,{from:e.fur,to:kd(e),edge:.66,fade:.1,upright:!0},(e,t)=>{let n=Math.atan2(Math.sin(t-s),Math.cos(t-s));return 1+.3*Math.exp(-((n/.5)**2)-((e-.8)/.075)**2)})],l=e.outfit;if(l){let e=l.kind===`shirt`?.5:.4,t=.064*n,r=i(.2).normalize(),o=i(e),s=o.length();c.push(Md(e=>{let n=(s+t)*e-t;return n<=0?r.clone().multiplyScalar(n):r.clone().multiplyScalar(n).lerp(o.clone().multiplyScalar(n/s),n/s)},r=>{let i=(s+t)*r-t;return i<0?Math.sqrt(Math.max(0,t**2-i*i)):t+((a(e)+.012)*n-t)*(i/s)},18,36,{from:l.color,tuck:.018*n,upright:!0})),l.lace&&c.push(Md(t=>i(e*(.94+.06*t)),()=>(a(e)+.016)*n,2,36,{from:l.lace,upright:!0}))}return c}function Kd(e,t){let n=e.height,[r,i,a]=Cd.tail,o=new Ue([[r,i,a],[-.015,.158,-.235],[-.065,.12,-.36],[-.14,.098,-.47],[-.225,.092,-.565],[-.31,.104,-.645],[-.385,.135,-.705]].map(([e,r,i])=>new Y(e*n,r*n,i*n*t[2]))),s=Ad([[0,.086],[.25,.079],[.5,.063],[.75,.043],[1,.02]]);return Md(e=>o.getPoint(e),e=>s(e)*n*Nd(1-e,.045)*Nd(e,.05),34,36,{from:e.fur},void 0,1.07)}function qd(e,t){let n=n=>{let r=((e-n)/.29)**2+((t+.32)/.24)**2;return Math.exp(-(r**1.5))};return .244*(n(.222)+n(-.222))}var Jd=e=>1.07-.07*e,Yd=e=>.956-.036*e,Xd=-1.3,Zd=Ad([[-1.3,.6],[-1.08,.6],[-1,.595],[-.92,.6],[-.82,.68],[-.72,.825],[-.6,.93],[-.45,1.01],[-.3,1.056],[-.15,1.074],[0,1.07],[.15,1.053]]),Qd=Ad([[-1.3,.55],[-1.08,.55],[-1,.545],[-.92,.545],[-.82,.575],[-.7,.71],[-.57,.865],[-.4,.94],[-.2,.972],[0,.956],[.15,.93]]),$d=Ad([[-1.3,.43],[-1.08,.45],[-1,.465],[-.92,.49],[-.82,.52],[-.7,.63],[-.57,.78],[-.4,.89],[-.2,.925],[0,.92],[.15,.91]]),ef=.4,tf=-Cd.headY/Cd.R,nf=tf-ef;function rf(t,n){let r=Math.sqrt(Math.max(0,ef**2-Math.min(0,n-tf)**2)),i=e(-.72,-1,n),a=Math.hypot(t.x,t.z),o=1+(Math.min(1,r/a)-1)*i;return t.x*=o,t.z*=o,t}function af(e,t,n=new Y){let r=Math.cos(e),i=Math.sin(e),a=i*Math.cos(t);return n.set(i*Math.sin(t)*Jd(r),r*(1-.04*r*r),a*(a>0?Yd(r):.92)-.02),a>0&&(n.z+=qd(n.x,n.y)),n}function of(t,n,r,i=new Y){let a=Math.sin(n),o=Math.cos(n),s=e(-.9,-1.2,t);return i.set(a*Zd(t)*(1+(r[0]-1)*s),t,o*(o>0?Qd(t):$d(t))*(1+(r[2]-1)*s)-.02),o>0&&(i.z+=qd(i.x,t)),i}function sf(e,t){if(t<0){let n=Math.max(-1,Math.min(1,e/Zd(t)));return Math.sqrt(1-n*n)*Qd(t)-.02+qd(e,t)}let n=t;for(let e=0;e<3;e++)n=Math.min(.999,t/(1-.04*n*n));let r=Math.sqrt(1-n*n),i=Math.max(-1,Math.min(1,e/(r*Jd(n))));return r*Math.sqrt(1-i*i)*Yd(n)-.02+qd(e,t)}var cf=Ad([[0,-.17],[.1,-.13],[.2,-.075],[.3,-.1],[.42,-.2],[.6,-.16],[.85,.06],[1.1,.035],[1.3,-.18],[1.45,-.5],[1.55,-.9],[1.65,-2.6]]);function lf(t,n,r,i=!0){let{R:a,headY:o}=n,s=(e,t,n)=>[a*e,o+a*t,a*n],c=(e,t,n=0)=>s(e,t,sf(e,t)+n),l=new X(t.fur),u=new X(t.light),d=new X(wd),f=new X,p=[],m=e=>{let t=[];for(let n=0;n<120;n++)t.push(e(n/120*Math.PI*2));p.push(t)};for(let e=1;e<=24;e++)m(t=>af(Math.PI/2*(e/24),t));for(let e=1;e<=46;e++)t.outfit?m(t=>rf(of(nf*e/46,t,r),nf*e/46)):m(t=>of(Xd*e/46,t,r));let h=jd(p,n=>{let r=Math.atan2(Math.abs(n.x),n.z+.12),i=(cf(r+.02)-cf(r-.02))/.04/.9,a=(1.5-.86*e(-.6,-1.04,n.y)-Math.atan2(Math.abs(n.x),n.z+.02))*.6,o=e(-.115,.115,Math.min((cf(r)-n.y)/Math.hypot(1,i),a));return f.copy(l).lerp(u,o),t.blush!==!1&&n.z>0&&f.lerp(d,.3*o*Math.exp(-(((Math.abs(n.x)-.63)/.15)**2)-((n.y+.34)/.1)**2)),f});h.scale(a,a,a).translate(0,o,0);let g=[h],_=[],v=t.ear??Od(t.fur,t.dark,.45);for(let e of[-1,1]){let n=[0,e*.5,-e*.2];g.push(tc(t.fur,28,e=>e.set(e.x*.17,e.y*.175,e.z*.085),{at:s(e*1.01,.25,-.04),rot:n,scale:[a,a,a]})),_.push(tc(v,20,e=>e.set(e.x*.1,e.y*.108,e.z*.04),{at:s(e*1.03,.25,.035),rot:n,scale:[a,a,a]}));for(let t of[0,1]){let n=-.29-t*.085,r=sf(.34,n);_.push(Md(i=>new Y(...s(e*(.34+(.91-t*.08)*i),n+(.09-t*.115)*i-.18*i*i,r-.008-.31*i*i)),e=>a*(.009-.006*e),12,5,{from:`#FFFFFF`}))}for(let[n,r]of[[.21,-.32],[.32,-.345],[.255,-.39]])_.push($.sphere(.017*a,Od(t.light,t.fur,.5),{at:c(e*n,r,-.006),scale:[1,1,.5]},10))}if(i)for(let[e,n,r,i]of[[.02,.05,1,-.5],[-.09,-.03,.66,.4]])g.push(tc(t.fur,24,e=>{let t=(e.y+1)/2,n=1-.7*t**1.3;e.set(e.x*.17*n+.07*t*t,t*.13,e.z*.2*n-.17*t*t)},{at:s(e,.915,n),rot:[0,i,0],scale:[a*r,a*r,a*r]}));let y=-.195,b=sf(0,y);g.push(tc(t.dark,32,e=>e.set(e.x*.219*(1+.15*e.y-.42*e.y**2),e.y*.176,e.z*.155),{at:s(0,y,b-.014),rot:[.2,0,0],scale:[a,a,a]})),_.push($.sphere(.04*a,Od(t.dark,`#FFFFFF`,.32),{at:s(-.05,-.133,b+.13),rot:[.55,0,.2],scale:[1.6,.6,.4]},12));let x=-.45,S=c(0,x,.004),C=Od(t.dark,Td,.35),w=(e,t)=>new Y(...c(e,t,.006)).sub(new Y(...S)),T=e=>new Ue(e.map(([e,t])=>w(e,t))),E=[ec(new Ie(T([[0,-.265],[0,-.32],[0,-.36],[0,-.405],[0,x]]),6,.013*a,6,!1),C,{},!0)];for(let e of[-1,1])E.push(ec(new Ie(T([[0,x],[e*.07,-.49],[e*.15,-.485],[e*.215,-.438]]),14,.013*a,6,!1),C,{},!0),$.sphere(.013*a,C,{at:w(e*.215,-.438).toArray()},8));return{outlined:g,plain:_,mouth:S,smile:E}}var uf=new Y(0,.1,-.02),df=(e,t,n,r)=>af(t*n,r).sub(uf).multiplyScalar(e).add(uf);function ff(e,t,n,r,i){let a=[];for(let e=1;e<=19;e++){let r=[];for(let i=0;i<80;i++){let a=i/80*Math.PI*2;r.push(df(e>18?.97:t,n(a),Math.min(e,18)/18,a))}a.push(r)}return jd(a,(e,t)=>i&&t>=15?i:r).scale(e.R,e.R,e.R).translate(0,e.headY,0)}function pf(e,t,n,r,i,a,o){let s=[],c=([e,i])=>df(t,n(r+e),1-i,r+e),l=e=>s.push(e.x,e.y,e.z),u=i.length,d=(e,t)=>c([a[0]+(i[t%u][0]-a[0])*e/6,a[1]+(i[t%u][1]-a[1])*e/6]);for(let e=0;e<u;e++)for(let t=0;t<6;t++){let n=d(t,e),r=d(t+1,e),i=d(t+1,e+1),a=d(t,e+1),o=new Y().subVectors(r,n).cross(new Y().subVectors(i,n)).dot(new Y().subVectors(n,uf))>=0;for(let e of o?[n,r,i,n,i,a]:[n,i,r,n,a,i])l(e)}let f=new Ve;f.setAttribute(`position`,new Le(new Float32Array(s),3));let p=new Float32Array(s.length),m=new Y;for(let e=0;e<s.length;e+=3)m.set(s[e],s[e+1],s[e+2]).sub(uf).normalize(),p.set([m.x,m.y,m.z],e);return f.setAttribute(`normal`,new Le(p,3)),ec(f,o,{}).scale(e.R,e.R,e.R).translate(0,e.headY,0)}function mf(e,t){let{R:n,headY:r}=t,i=1.075,a=e=>.963+.405*(1-Math.cos(e))/2,o=[ff(t,i,a,Ed,Dd)],s=[];for(let e=0;e<=28;e++)s.push([.36*Math.cos(Math.PI*e/28),.115+.19*Math.sin(Math.PI*e/28)]);for(let e=1;e<8;e++)s.push([-.36+.72*e/8,.115]);let c=[pf(t,i*1.004,a,Math.PI,s,[0,.19],e.fur)],l=af(.02,0);o.push($.sphere(.075*n,Dd,{at:[0,r+(.1+(l.y-.1)*i+.02)*n,-.02*n],scale:[1,.55,1]},20));let u=[];for(let e=0;e<=48;e++){let t=Math.PI*(e/48-.5),n=.87*Math.sin(t),r=df(i,a(n),.98,n),o=[];for(let e=0;e<24;e++){let n=Math.PI*e/12,i=(1+Math.cos(n))/2,a=Math.cos(t)*i;o.push(new Y(r.x*(1+.15*a),r.y-(.115+.16*Math.sin(t)**2)*a+.047*Math.sin(n)*Math.cos(t),r.z-.05+.55*a))}u.push(o)}return o.push(jd(u,()=>`#569BDB`).scale(n,n,n).translate(0,r,0)),{outlined:o,plain:c}}var hf={k:1.085,front:.77,back:1.08,brim:.52,thick:.05,ribbon:.16};function gf(t,n,r,i){let{k:a,front:o,back:s,brim:c,thick:l,ribbon:u}=hf,d=e=>o+(s-o)*(1-Math.cos(e))/2,f=e=>e/96*Math.PI*2,p=[];for(let e=1;e<=22;e++)p.push([e/22,0]);let m=p.length;for(let e=0;e<=6;e++)p.push([1,e/6]);let h=p.map(([e,t])=>{let n=[];for(let r=0;r<96;r++){let i=d(f(r));n.push(df(a,i,((i-u)*e+u*t)/i,f(r)))}return n});h.push(h[h.length-1].map(e=>new Y(e.x*.9,e.y-.015,e.z*.9)));let g=[jd(h,(e,t)=>t>=m&&t<p.length?r:n)],_=[];for(let e=0;e<96;e++)_.push(df(a,d(f(e)),1,f(e)));let v=_.reduce((e,t)=>e.add(t),new Y).multiplyScalar(1/96),y=new Y().subVectors(_[0],_[48]),b=new Y(0,y.z,-y.y).normalize(),x=_.map(e=>{let t=new Y().subVectors(e,v),n=t.dot(b);return t.addScaledVector(b,-n),{out:t.clone().normalize(),r:t.length(),h:n}}),S=e=>-.2*e+.12*e**4,C=[];C.push([-.1,0]);for(let e=0;e<=14;e++)C.push([e/14,0]);for(let e=1;e<8;e++){let t=Math.PI*e/8;C.push([1+Math.sin(t)*l/2/c,-(1-Math.cos(t))*l/2])}for(let e=14;e>=0;e--)C.push([e/14,-l]);C.push([-.25,-l]);let w=C.map(([t,n])=>x.map(r=>new Y().copy(v).addScaledVector(r.out,r.r+c*t).addScaledVector(b,r.h*(1-e(0,.45,t))+S(Math.max(0,t))+n)));g.push(jd(w,()=>n));let E=[],D=.72,O=df(a*1.012,d(D),.88,D),k=new Y().subVectors(df(a,d(D),.87,D),df(.6,d(D),.87,D)).normalize(),A=new Y().crossVectors(new Y(0,1,0),k).normalize(),j=new Y().crossVectors(k,A),M=new T().makeBasis(A,j,k).setPosition(O);if(i){for(let e of[-1,1]){let t=tc(r,24,t=>{let n=(t.x+1)/2;t.set(e*(.02+.27*n),t.y*.15*(.4+.8*n),t.z*.07*(.6+.5*n)+.035)});g.push(t.rotateZ(e*.28).applyMatrix4(M))}g.push(tc(r,24,e=>e.set(e.x*.075,e.y*.088,e.z*.07+.045)).applyMatrix4(M))}else{for(let e=0;e<5;e++){let t=e/5*Math.PI*2+Math.PI/2;g.push(tc(`#FFFFFF`,20,e=>e.set(e.x*.075+Math.cos(t)*.085,e.y*.075+Math.sin(t)*.085,e.z*.03+.012)).applyMatrix4(M))}E.push(tc(`#FFC83D`,20,e=>e.set(e.x*.058,e.y*.058,e.z*.035+.03)).applyMatrix4(M))}for(let e of[...g,...E])e.scale(t.R,t.R,t.R).translate(0,t.headY,0);return{outlined:g,plain:E}}function _f(e,t,n=new Y){return e<=Math.PI/2?af(e,t,n):of(Math.PI/2-e,t,[1,1,1],n)}var vf=Ad([[0,.7],[.14,.76],[.5,.92],[.9,1.05],[1.2,1.14],[1.42,1.11],[1.6,1.07],[1.8,1.13],[2,1.36],[2.3,1.66],[2.7,1.82],[Math.PI,1.86]]),yf=.52,bf=new Y(0,Math.cos(yf),-Math.sin(yf)),xf=new Y(0,Math.sin(yf),Math.cos(yf));function Sf(t,n){let{R:r,headY:i}=t,a=new X(Od(n,`#B5A3CC`,.32)),o=new X(n),s=new Y,c=t=>{s.copy(t).sub(uf).normalize();let n=Math.acos(Math.max(-1,Math.min(1,s.dot(bf)))),r=Math.atan2(s.x,s.dot(xf));return(.4*Math.cos(6*r+Math.PI)+.35*Math.cos(11*r+1.3)+.25*Math.cos(17*r+.5)-(s.z>0?1.1*Math.exp(-((r/.07)**2)):0))*e(.3,.75,n)},l=[],u=[];for(let t=1;t<=35;t++){let n=[],r=[],i=Math.min(t,34)/34;for(let a=0;a<150;a++){let o=a/150*Math.PI*2,s=_f(vf(Math.abs(Math.atan2(Math.sin(o),Math.cos(o))))*i,o),l=c(s),u=t>34?.992:1.014+.034*e(1,.55,i)+.008*l*e(1,.85,i);n.push(s.sub(uf).multiplyScalar(u).add(uf)),r.push(l)}l.push(n),u.push(r)}let d=new X,f=jd(l,(t,n,r)=>d.copy(a).lerp(o,e(-1,0,u[n][r]))).scale(r,r,r).translate(0,i,0),p=new Y(0,.1,-.02).addScaledVector(bf,.99),m=tc(n,36,e=>{let t=Math.atan2(e.x,e.z),n=Math.acos(Math.max(-1,Math.min(1,e.y)));e.multiplyScalar(1+.024*Math.sin(n)*Math.cos(2*t+6*n)),e.y*=.96},{at:[p.x*r,i+p.y*r,p.z*r],rot:[-.52,0,0],scale:[.35*r,.35*r,.35*r]}),h=1.2,g=new Y(-Math.sin(h),Math.cos(h),0),_=p.clone().addScaledVector(bf,.08),v=_.clone().addScaledVector(g,.5);return{outlined:[f,m,$.capsule(.032*r,.86*r,`#FF6FAE`,{at:[_.x*r,i+_.y*r,_.z*r],rot:[0,0,h]})],plain:[$.sphere(.085*r,`#FF9CC8`,{at:[v.x*r,i+v.y*r,v.z*r]},20)]}}function Cf(e,t,n,r){let{R:i,headY:a}=e,o=.25,s=.021,c=e=>e.scale(i,i,i).translate(0,a,0),l=[],u=Math.atan((sf(n-.05,r)-sf(n+.05,r))/.1)*.8,d=sf(n,r)+.05;for(let e of[-1,1]){let i=Array.from({length:56},(t,i)=>{let a=i/56*Math.PI*2,c=o*Math.cos(a),l=n+c*Math.cos(u),f=r+o*Math.sin(a);return new Y(e*l,f,Math.max(d-c*Math.sin(u),sf(l,f)+s*1.3))});l.push(c(ec(new Ie(new Ue(i,!0),72,s,10,!0),t,{},!0)));let a=new Y(e*(n+o*Math.cos(u)),r+.02,d-o*Math.sin(u)),f=Math.atan2(Math.abs(a.x),a.z),p=[a];for(let t=1;t<=5;t++){let n=t/5,i=af(Math.acos(r+.02+.05*n),e*(f+(1.5-f)*n));p.push(i.set(i.x*1.02,i.y,(i.z+.02)*1.02-.02))}l.push(c(ec(new Ie(new Ue(p),20,s*.8,8,!1),t,{},!0)))}let f=n-o*Math.cos(u),p=new Ue([-1,0,1].map(e=>new Y(e*f,r+.04+(e?0:.035),e?d+o*Math.sin(u):sf(0,r+.07)+.06)));return l.push(c(ec(new Ie(p,12,s*.9,8,!1),t,{},!0))),l}function wf(e,t,n){e.tail&&e.tail.rotation.set(.6*t,Math.sin(n*2.1)*.09*(1-.6*t),0),t<.01||(e.armL.rotation.set(-1.2*t,0,.3*t),e.armR.rotation.z<.3&&e.armR.rotation.set(-1.2*t,0,-.3*t))}var Tf=`#3E4C8A`,Ef=`#4A5A9C`,Df=`#2B3566`,Of=`#FFC83D`,kf=1.12;function Af(e,t){let n=new T().makeTranslation(0,t+.56*e,-.01*e).multiply(new T().makeRotationX(-.12)),r=(t,n,r)=>[t*e,n*e,r*e],i=[$.cyl(.67*e,.73*e,.44*e,Tf,{at:r(0,.22,0)},48),$.cyl(.81*e,.69*e,.13*e,Ef,{at:r(0,.475,-.01)},48),$.sphere(.8*e,Ef,{at:r(0,.53,-.01),scale:[1,.1,1]},48),tc(Df,56,t=>{let n=t.x*kf,r=Math.sqrt(Math.max(0,1-t.x*t.x)),i=r>1e-4?(t.z/r+1)/2:0,a=.39*r**1.15,o=.62+(.08+a)*i,s=.032*Math.sign(t.y)*Math.min(1,Math.abs(t.y)*1.5)**.6,c=.205-.66*a*i**1.25+s;t.set(Math.sin(n)*o*e,c*e,Math.cos(n)*o*e)}),$.sphere(.11*e,Of,{at:r(0,.335,.69),scale:[1,1,.5]},24)];for(let e of i)e.applyMatrix4(n);return i}var jf={R:.235,headY:.24,eyeX:.51,eyeYaw:.36,eyeY:.155,eyeSize:.28,shoulder:[.096,.432,0],tail:[0,.2,-.085]},Mf=`#B8475F`,Nf=`#FF8FA8`,Pf=`#7C2B4C`,Ff=`#3A2233`,If=e=>Math.max(0,Math.min(1,e)),Lf=(e,t,n)=>{let r=If((n-e)/(t-e));return r*r*(3-2*r)};function Rf(e){let t=e.length,n=e.map((n,r)=>{let i=e[Math.max(0,r-1)],a=e[Math.min(t-1,r+1)];return(a[1]-i[1])/(a[0]-i[0])});return r=>{if(r<=e[0][0])return e[0][1];if(r>=e[t-1][0])return e[t-1][1];let i=0;for(;r>e[i+1][0];)i++;let a=e[i+1][0]-e[i][0],o=(r-e[i][0])/a,s=o*o,c=s*o;return(2*c-3*s+1)*e[i][1]+(c-2*s+o)*a*n[i]+(-2*c+3*s)*e[i+1][1]+(c-s)*a*n[i+1]}}var zf=(e,t,n)=>Math.sqrt(Math.max(0,1-If((e-t)/(n-t))**2));function Bf(e){let t=e;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var Vf=e=>{let t=new X(e);return(e,n,r,i)=>void i.copy(t)};function Hf(e,t,n,r){let i=(t+1)*n,a=new Float32Array((i+2)*3),o=new Float32Array((i+2)*3),s=new Y,c=new X,l=[new Y,new Y];for(let i=0;i<=t;i++)for(let u=0;u<n;u++){e(i/t,u/n,s);let d=(i*n+u)*3;a[d]=s.x,a[d+1]=s.y,a[d+2]=s.z,r(i/t,u/n,s,c),o[d]=c.r,o[d+1]=c.g,o[d+2]=c.b,i===0&&l[0].addScaledVector(s,1/n),i===t&&l[1].addScaledVector(s,1/n)}l.forEach((e,t)=>{a.set([e.x,e.y,e.z],(i+t)*3),r(t,0,e,c),o.set([c.r,c.g,c.b],(i+t)*3)});let u=[];for(let e=0;e<t;e++)for(let t=0;t<n;t++){let r=e*n+t,i=e*n+(t+1)%n,a=(e+1)*n+(t+1)%n,o=(e+1)*n+t;u.push(r,i,a,r,a,o)}let d=t*n;for(let e=0;e<n;e++)u.push(i,(e+1)%n,e),u.push(i+1,d+e,d+(e+1)%n);let f=0,p=new Y,m=new Y,h=new Y;for(let e=0;e<u.length;e+=3)p.fromArray(a,u[e]*3),m.fromArray(a,u[e+1]*3),h.fromArray(a,u[e+2]*3),f+=p.dot(m.cross(h));if(f<0)for(let e=0;e<u.length;e+=3)[u[e+1],u[e+2]]=[u[e+2],u[e+1]];let g=new Ve;return g.setAttribute(`position`,new Le(a,3)),g.setIndex(u),g.computeVertexNormals(),g.setAttribute(`color`,new Le(o,3)),g}function Uf(e,t,n){let r=.002,i=e(t,n,new Y),a=e(Math.min(1,t+r),n,new Y).sub(e(Math.max(0,t-r),n,new Y)).multiplyScalar(1/(Math.min(1,t+r)-Math.max(0,t-r))),o=e(t,n+r,new Y).sub(e(t,n-r,new Y)).multiplyScalar(.5/r),s=new Y().crossVectors(a,o).normalize(),c=e(t,n+.5,new Y).add(i).multiplyScalar(.5);return s.dot(c.sub(i))>0&&s.negate(),{p:i,n:s,du:a,dv:o}}function Wf(e,t,n,r,i,a,o=1,s=0,c=14,l=1){let{p:u,n:d,du:f,dv:p}=Uf(e,t,n),m=f.clone().normalize(),h=new Y().crossVectors(d,m).normalize(),g=f.dot(f),_=f.dot(p),v=p.dot(p),y=Math.max(1e-12,g*v-_*_),b=new Y,x=[u.x+d.x*a,u.y+d.y*a,u.z+d.z*a],S=new Y;for(let i=1;i<=l;i++)for(let u=0;u<c;u++){let C=u/c*Math.PI*2,w=Math.cos(C)*r*o*i/l,T=Math.sin(C)*r*i/l,E=w*Math.cos(s)-T*Math.sin(s),D=w*Math.sin(s)+T*Math.cos(s);b.copy(m).multiplyScalar(E).addScaledVector(h,D);let O=f.dot(b),k=p.dot(b);e(If(t+(v*O-_*k)/y),n+(g*k-_*O)/y,S),x.push(S.x+d.x*a,S.y+d.y*a,S.z+d.z*a)}let C=[],w=new Y().fromArray(x,3).sub(u),T=new Y().fromArray(x,6).sub(u),E=w.cross(T).dot(d)>0,D=(e,t,n)=>E?C.push(e,t,n):C.push(e,n,t),O=(e,t)=>1+(e-1)*c+t%c;for(let e=0;e<c;e++){D(0,O(1,e),O(1,e+1));for(let t=1;t<l;t++)D(O(t,e),O(t+1,e),O(t+1,e+1)),D(O(t,e),O(t+1,e+1),O(t,e+1))}let k=new Ve;k.setAttribute(`position`,new Le(new Float32Array(x),3)),k.setIndex(C),k.computeVertexNormals();let A=x.length/3,j=new Float32Array(A*3),M=new X(i);for(let e=0;e<A;e++)j.set([M.r,M.g,M.b],e*3);return k.setAttribute(`color`,new Le(j,3)),k}var Gf=.84;function Kf(e,t,n){let r=new Y,i=new Y;return(a,o,s)=>{if(a<=Gf)return e(a/Gf,o,s);let c=(a-Gf)/.16000000000000003;return e(1,o,r),t(1-n*c,o,i),s.copy(r).lerp(i,c*(2-c))}}var qf=e=>{let t=new X(e),n=new X(Zf(e,Ff,.34));return(e,r,i,a)=>void a.copy(t).lerp(n,Lf(Gf,.9099999999999999,e))},Jf=new Y(1,0,0);function Yf(e,t){let n=[],r=new Y,i=new Y,a=(t,n)=>n.copy(e(Math.min(1,t+.01),r).sub(e(Math.max(0,t-.01),i)).normalize()),o=new Y;for(let e=0;e<=160;e++){a(e/160,o);let t=e?n[e-1].clone():new Y().crossVectors(o,Jf);n.push(t.addScaledVector(o,-t.dot(o)).normalize())}let s=new Y,c=new Y,l=new Y;return(r,i,u)=>{let d=If(r);e(d,s),a(d,o);let f=d*160,p=Math.min(159,Math.floor(f));c.copy(n[p]).lerp(n[p+1],f-p),c.addScaledVector(o,-c.dot(o)).normalize(),l.crossVectors(c,o);let[m,h]=t(d,i*Math.PI*2);return u.copy(s).addScaledVector(l,m).addScaledVector(c,h)}}var Xf=(e,t=1)=>{let n=new Ue(e.map(e=>new Y(e[0]*t,e[1]*t,e[2]*t)));return(e,t)=>n.getPointAt(If(e),t)},Zf=(e,t,n)=>`#`+new X(e).lerp(new X(t),n).getHexString();function Qf(e,t,n,r,i,a,o){let s=new T().lookAt(new Y,r,Math.abs(r.y)>.9?new Y(0,0,1):new Y(0,1,0)),c=tc(e,18,e=>{let t=(1-e.z)/2,n=.82+.3*Math.sin(t*Math.PI*.9);e.set(e.x*a*n,e.y*a*.86*n,-t*i)});o.push(c.applyMatrix4(s).translate(n.x,n.y,n.z));let l=tc(t,18,e=>{let t=(1-e.z)/2,n=1-.45*t*t;e.set(e.x*a*.74*n,(e.y*.7-.12*t)*a*n,-(t*.95-.3)*a*1.5)}),u=n.clone().addScaledVector(r,i*.93);o.push(l.applyMatrix4(s).translate(u.x,u.y,u.z))}var $f=.13,ep=.56,tp=Rf([[.13,.09],[.17,.104],[.215,.11],[.29,.098],[.35,.1],[.4,.108],[.432,.108],[.47,.098],[.5,.087],[.535,.066],[.56,.05]]),np=Rf([[.105,0],[.22,.004],[.35,.004],[.5,-.004]]),rp=[-1,1].map(e=>new Y(e*jf.shoulder[0],jf.shoulder[1],jf.shoulder[2])),ip=Rf([[.105,1.2],[.2,.98],[.35,.84],[.5,.86]]),ap=e=>$f+.43000000000000005*(1-Math.cos(e*Math.PI/2)),op=(e,t=()=>1)=>(n,r,i)=>{let a=ap(n),o=r*Math.PI*2,s=tp(a)*zf(a,.20500000000000002,.12990000000000002)*zf(a,.53,ep)*t(a),c=Math.cos(o);return i.set(Math.sin(o)*s*e,a*e,(c*s*(c>0?1.06:1)+np(a))*e)},sp=e=>Math.abs((e+.5)%1-.5)*Math.PI*2;function cp(e,t,n=()=>1,r=()=>1){let i=Xf([[t*.062,.215,0],[t*.068,.13,.004],[t*.073,.072,.01],[t*.077,.042,.032],[t*.084,.03,.066],[t*.094,.027,.106]],e),a=Rf([[0,.06],[.35,.054],[.6,.046],[.8,.049],[1,.047]]),o=Rf([[0,.078],[.35,.062],[.6,.046],[.8,.032],[1,.025]]);return Yf(i,(t,i)=>{let s=zf(t,.86,1)*zf(t,.24,0)*n(t)*r(t,i),c=Math.sin(i);return[Math.cos(i)*a(t)*s*e,c*o(t)*s*(c<0&&t>.6?.86:1)*e]})}var lp=.517,up=Rf([[.19,.129],[.226,.1265],[.27,.121],[.33,.117],[.39,.1185],[.432,.1195],[.468,.108],[.5,.092],[.517,.058]]),dp=(e,t,n)=>(r,i,a)=>{let o=i*Math.PI*2,s=Math.cos(o),c=t+(t>.21?.042*Lf(-.45,-1,s):0),l=lp+(c-lp)*r**.82,u=Lf(.4,c,l),d=1+.024*u*(.6*Math.cos(5*o+.5)+.4*Math.cos(3*o-1.1)),f=up(l)*d*(1-(1-n)*Lf(.46,.38,l));return a.set(Math.sin(o)*f*e,(l+.0045*u*Math.cos(2*o+.4))*e,(s*f*(s>0?1.06:1)+np(l)+.003*u)*e)},fp=.47;function pp(e,t,n){let r=cp(e,t,()=>1,(e,r)=>.88+(1.2+(.2+.1*(.5+.5*Math.cos(r)*t))*Lf(.08,fp,e)+.02*Math.cos(4*r+t)-.88)*n);return(e,t,n)=>r(e*fp,t,n)}function mp(e){let t=e.height,n=[],r=[],i=new X(e.fur),a=new X(e.light),o=Zf(e.dark,Ff,.7),s=Zf(e.dark,e.fur,.42),c=op(t);n.push(Hf(c,44,60,(e,t,n,r)=>{r.copy(i).lerp(a,Lf(.1,-.06,sp(t)-ip(ap(e))))}));let l=Bf(11),u=[],d=new Y;for(let n=0;n<400&&u.length<50;n++){let n=.3+l()*.56,i=.5+(l()-.5)*.62,a=c(n,i,new Y);rp.some(e=>a.distanceTo(d.copy(e).multiplyScalar(t))<.07*t)||u.some(e=>e.distanceTo(a)<.03*t)||(u.push(a),r.push(Wf(c,n,i,(.0045+l()*.0035)*t,e.dark,.0012*t,1+l()*.25,l()*Math.PI)))}for(let i of[-1,1]){let a=cp(t,i);n.push(Hf(a,30,30,Vf(e.fur)));for(let[n,o]of[[.34,.05],[.44,.93],[.52,.12]])r.push(Wf(a,n,i>0?o:.5-o,.0058*t,e.dark,.0012*t,1.15,n*9));for(let[e,n]of[[.37,.985],[.47,.035]])r.push(Wf(a,e,i>0?n:.5-n,.0115*t,s,.001*t,1.15,e*5,18,2));for(let r of[-1,0,1]){let a=i*.24+r*.5,s=new Y(Math.sin(a),-.04,Math.cos(a)).normalize();Qf(e.fur,o,new Y((i*.087+r*.018)*t,.027*t,(.082-Math.abs(r)*.008)*t),s,.055*t,.023*t,n)}}let f=e.outfit;if(f){let e=f.kind===`dress`;if(n.push(Hf(Kf(dp(t,e?.2:.226,1),dp(t,e?.2:.226,.85),.14),50,72,qf(f.color))),e&&n.push($.cyl(.118*t,.19*t,.15*t,f.color,{at:[0,.2*t,.008*t]},48)),f.shorts){n.push(Hf(op(t,e=>.9+.185*Lf(.285,.25,e)),70,60,Vf(f.shorts)));for(let e of[-1,1])n.push(Hf(Kf(pp(t,e,1),pp(t,e,0),.2),50,36,qf(f.shorts)))}let r=f.kind===`polo`||f.kind===`shirt`||f.kind===`blouse`;n.push($.torus(.0885*t,(r?.016:.0105)*t,f.kind===`blouse`?`#FFFFFF`:r?f.color:Zf(f.color,Ff,.13),{at:[0,(r?.497:.499)*t,-.002*t],rot:[Math.PI/2+(r?0:.13),0,0]}))}return{outlined:n,plain:r}}var hp=.35;function gp(e,t){let n=e.height,r=[],i=new T().makeRotationZ(t*hp),a=e=>r.push(e.applyMatrix4(i)),o=Xf([[0,.04,0],[0,0,0],[t*.001,-.06,0],[t*.003,-.115,.002],[t*.004,-.16,.005],[t*.004,-.196,.008]],n),s=Rf([[0,.044],[.17,.044],[.4,.04],[.64,.034],[.84,.032],[1,.028]]),c=Rf([[0,.044],[.17,.044],[.4,.04],[.64,.035],[.84,.041],[1,.036]]),l=((e=()=>1)=>Yf(o,(t,r)=>{let i=zf(t,.86,1)*zf(t,.17,0)*e(t);return[Math.cos(r)*s(t)*i*n,Math.sin(r)*c(t)*i*n]}))();a(Hf(l,26,28,Vf(e.fur)));let u=[];for(let[r,i]of[[.38,.02],[.52,.94],[.64,.06]])u.push(Wf(l,r,t>0?i:.5-i,.0055*n,e.dark,.0012*n,1.15,r*7));let d=Zf(e.dark,Ff,.7),f=[];for(let r of[-1,0,1]){let i=.12+r*.5;Qf(e.fur,d,new Y(t*.004*n,-.176*n,(.007+r*.017)*n),new Y(0,-Math.cos(i),Math.sin(i)),.042*n,.0175*n,f)}f.forEach(a);let p=e.outfit;if(p){let e=.44,t=t=>{let r=Yf(o,(r,i)=>{let a=(.8*s(r)+t*(.0235+.006*Lf(.12,e,r)+.0012*Math.cos(3*i)))*zf(r,.17,0)*n;return[Math.cos(i)*a,Math.sin(i)*a]});return(t,n,i)=>r(t*e,n,i)};a(Hf(Kf(t(1),t(0),.22),50,32,qf(p.color)))}return{outlined:r,plain:u.map(e=>e.applyMatrix4(i))}}function _p(e){let t=e.height,n=Xf([[0,.21,-.06],[-.02,.16,-.19],[-.075,.13,-.29],[-.15,.15,-.36],[-.21,.23,-.37],[-.25,.28,-.34],[-.28,.25,-.31]],t),r=Rf([[0,.066],[.35,.058],[.65,.045],[.9,.025],[1,.014]]);return Hf(Yf(n,(e,n)=>{let i=r(e)*zf(e,.96,1)*t;return[Math.cos(n)*i,Math.sin(n)*i]}),48,24,Vf(e.fur))}function vp(e,t){let{H:n,R:r,headY:i}=t,a=t.eyeX/r,o=t.eyeY/r,s=new X(e.fur),c=new X(e.light),l=new X(Mf),u=.55,d=Rf([[-1,1.01],[-.3,1.06],[.23,1.09],[.55,1.02],[.8,.88],[1.05,.73],[1.3,.61],[1.55,.47],[1.75,.38]]),f=Rf([[-1,.94],[-.15,.97],[.25,.94],[.5,.86],[.75,.71],[1,.46],[1.3,.13],[1.55,.07],[1.75,.04]]),p=Rf([[-1,-.76],[0,-.85],[.5,-.85],[1,-.75],[1.75,-.55]]),m=Rf([[-1,-.1],[.1,-.2],[.48,-.24],[.71,-.21],[.97,-.295],[1.16,-.32],[1.45,-.29],[1.75,-.255]]),h=e=>e>=u?m(e):m(u)-.26*(u-e),g=e=>zf(e,-.030000000000000027,-1)*zf(e,1.41,1.75),_=e=>-1+2.75*(.5-.5*Math.cos(Math.PI*e)),v=e=>Math.acos(1-2*(e- -1)/2.75)/Math.PI,y=Math.sin(jf.eyeYaw),b=Math.cos(jf.eyeYaw);function x(e){if(e.z<=.3)return;let t=Math.abs(e.x)-a,n=e.z-1.005,r=Math.hypot(t*b-n*y,e.y-o),i=.52,s=Math.min(r,.36),c=Math.sqrt(i**2-s**2),l=.019*Math.exp(-((r/.215)**2))+c-i-(r-s)*s/c-(t*y+n*b),u=.12,d=Lf(.3,.56,e.z)*Lf(.56,.35,r)*Lf(0,.24,Math.abs(e.x))*(Math.max(0,l)+Math.max(0,u-Math.abs(l))**2/(4*u));e.x+=Math.sign(e.x)*y*d,e.z+=b*d}let S=e=>.87*e-Math.max(0,e-.84)*.34,C=e=>e.set(e.x*r,i+e.y*r,e.z*r),w=e=>Math.sign(e)*Math.abs(e)**.9,T=e=>Math.min(.17,.36*(f(e)-m(e))),E=.12,D=new X(Pf),O=(e,t)=>t.copy(l).lerp(D,Lf(1.5,.7,e)),k=new X,A=(e,t,n)=>{let r=_(e),i=t*Math.PI*2,a=Math.cos(i),o=Math.sin(i),s=g(r),c=m(r),l;if(o>=0)l=c+(f(r)-c)*s*o**.9;else{let e=1-Lf(.45000000000000007,.53,r);l=c-(c-p(r))*s*e*(-o)**1.04+(1-e)*T(r)*s*-o}return n.set(d(r)*s*w(a),l,S(r)),o>=0&&(n.x*=1-.06*Lf(-.2,.62,l),x(n)),C(n)},j=-.2,M=1.009,N=e=>j+1.9*(.5-.5*Math.cos(Math.PI*e)),P=(e,t,n)=>{let r=N(e),i=t*Math.PI*2,a=Math.cos(i),o=Math.sin(i),s=g(r+.05)*zf(r,.35000000000000003,j),c=m(r)+.004,l=o<0?c-(m(r)-p(r))*M*s*(-o)**1.04:c-E*s*o,u=M-.03399999999999992*Lf(.5700000000000001,.8500000000000001,r);return C(n.set((u+(M-u)*If(-o*3))*d(r)*s*w(a),l,S(r)))},F=[],I=[];F.push(Hf(A,90,80,(e,t,n,a)=>{let o=_(e),l=Math.sin(t*Math.PI*2),u=(n.y-i)/r;a.copy(s),l<-1e-6&&(a.lerp(c,Lf(-.6,-.25,o)*Lf(.09,-.09,u-h(o))),a.lerp(O(o,k),Lf(.55,.85,Lf(.25000000000000006,.5700000000000001,o))*Lf(.25,.4,-l)))}));let L=Xf([[0,-.085*n,.004*n],[0,-.01*n,.001*n],[0,.06*n,-.018*n],[0,i-.45*r,-.26*r]]),R=Rf([[-.085,.086],[-.03,.081],[0,.074],[.035,.068],[.07,.07],[.13,.09]]),ee=new Y,te=Yf(L,(e,t)=>{let r=R(L(e,ee).y/n)*n;return[Math.cos(t)*r,Math.sin(t)*r*.96]});F.push(Hf(te,16,40,(e,t,r,i)=>{L(e,ee);let a=Math.atan2(Math.abs(r.x),r.z-ee.z);i.copy(s).lerp(c,Lf(.1,-.06,a-(.86+.62*Lf(0,.075*n,r.y))))}));for(let[t,n,i]of[[1.2,0,.05],[.84,0,.062],[.46,0,.08],[.02,0,.07],[-.5,0,.075],[.5,.082,.058],[.22,.106,.072],[-.12,.17,.085],[-.47,.085,.065],[.3,.045,.05],[.28,.19,.06],[-.3,.225,.07],[.02,.215,.058],[-.72,.18,.06]])for(let a of n?[-1,1]:[0])I.push(Wf(A,v(t),.25+a*n,i*r,e.ear??e.light,.005*r,1,0,20,2));let ne=Zf(e.fur,Ff,.72);for(let e of[-1,1])I.push(Wf(A,v(1.68),.25+e*.1,.03*r,ne,.007*r,1.4,.3*e));let re=.34,ie=[];for(let e=0;e<=80;e++){let t=e/80*2-1,n=Math.abs(t),i=n<re?1.41+.34*Math.cos(Math.max(.04,n/re*(Math.PI/2))):1.41-.8199999999999998*((n-re)/.6599999999999999),a=.003+.003*Lf(.6900000000000001,.5900000000000001,i);ie.push({p:A(v(i),t<0?.5-a:a,new Y),r:.017*r*Math.sqrt(1-n**6)})}let z=new Y,ae=new Y,B=new Y,oe=new Y(0,1,0),V=Hf((e,t,n)=>{let i=Math.round(e*80),a=ie[i];z.copy(ie[Math.min(80,i+1)].p).sub(ie[Math.max(0,i-1)].p).normalize(),B.crossVectors(z,oe).normalize(),B.x*a.p.x+B.z*Math.max(0,a.p.z-S(1.41)*r)<0&&B.negate(),ae.crossVectors(z,B).normalize();let o=t*Math.PI*2;return n.copy(a.p).addScaledVector(B,(.2+Math.cos(o)*.6)*a.r).addScaledVector(ae,Math.sin(o)*a.r)},80,8,Vf(Zf(e.fur,Ff,.78))),se=[Hf(P,50,64,(e,t,n,a)=>{let o=N(e);a.copy(s).lerp(c,Math.max(Lf(.47000000000000003,.5900000000000001,o),Lf(.09,-.09,(n.y-i)/r-h(o)))),a.lerp(O(o,k),Lf(.12,.3,Math.sin(t*Math.PI*2)))})],H=.78,U=[0,i+(m(H)-E*.72)*r,S(H)*r],ce=[tc(Nf,28,e=>{let t=(e.z+1)/2,n=.29*(.55+.45*Math.sin(Math.PI*Math.min(1,.18+t*.9))**.7)*(t>.7?Math.sqrt(Math.max(0,1-((t-.7)/.3)**2.4)):1),i=e.y>0?.3*Math.exp(-((e.x/.3)**2))*Math.sin(Math.PI*Math.min(1,t*1.15)):0;e.set(e.x*n*r,(e.y*(1-i)*.062+.03*t*t)*r,(S(H+t*.66)-S(H))*r)},{at:U})],W=[0,i+m(.4)*r,S(.4)*r],le=e.open?{rest:[0,.1],talk:[0,.34]}:{rest:[0,0],talk:[0,.44]};return{outlined:F,plain:I,top:[],topPlain:[V],jaw:se,jawPlain:[],tongue:ce,tongueAt:U,hinge:W,swing:le,mouth:[0,i+m(1.65)*r,S(1.67)*r]}}function yp(e,t){let n=new ot;e.parent.add(n),n.add(e);let r=new ee,i=new Y;return{group:n,set(e,a,o){n.rotation.set(e,a,o),n.position.copy(t).sub(i.copy(t).applyEuler(r.set(e,a,o)))}}}var bp=class{speed;bounce;x=0;v=0;constructor(e,t=.35){this.speed=e,this.bounce=t}to(e,t){let n=Math.max(1,Math.ceil(t/.008)),r=t/n,i=this.speed*this.speed,a=2*(1-this.bounce)*this.speed;for(let t=0;t<n;t++)this.v+=(i*(e-this.x)-a*this.v)*r,this.x+=this.v*r;return this.x}kick(e){this.v+=e}},xp=[{arms:[.14,.1,.85,.52],tilt:.07,turn:.06,lean:.05},{arms:[.6,.5,.6,.5],tilt:-.03,turn:0,lean:.07},{arms:[.85,.55,.16,.12],tilt:-.08,turn:-.07,lean:.04},{arms:[.4,.3,.5,.42],tilt:.09,turn:.03,lean:.03}];function Sp(e){let t=yp(e.head,e.head.position.clone()),n=yp(e.armL,e.armL.position.clone()),r=yp(e.armR,e.armR.position.clone()),i=e.tail?yp(e.tail,e.tail.position.clone()):null,a=yp(e.body,new Y),o=e.jaw.position.z,s=new bp(34,.42),c=new bp(15,.5),l=new bp(22,.4),u=[new bp(11,.38),new bp(11,.38),new bp(11,.38),new bp(11,.38)],d=new bp(7,.3),f=new bp(7,.3),p=new bp(8,.3),m=new bp(17,.55),h=new bp(9,.6),g=0,_=0,v=1,y=1,b=-1,x=1,S=0,C=.5,w=0,T=0,E=!0,D={calm:0,update(O,k,A){let j=k>.06;if(!j&&E){e.open(0);return}T+=O;let M=1-.8*Math.min(1,Math.max(0,D.calm));if(y=j?0:y+O,j&&g<.12&&x>.25&&(b++,x=0,S=0),j?x+=O:y>.3&&(x=Math.max(x,.3)),g+=((j||y<.28?1:0)-g)*(1-Math.exp(-O*(j?9:3.2))),_+=(k-_)*(1-Math.exp(-O*7)),v+=O,w*=Math.exp(-O*5.5),k-_>.1&&v>.15){let e=Math.min(1,(k-_)*2.6);v=0,S++,w=Math.max(w,e),c.kick(1.5*e*M),m.kick(-.55*e*M);for(let t of[u[0],u[2]])t.kick(1.7*e*M);h.kick((S%2?1:-1)*2.4*e),x>1.7&&e>.55&&(b++,x=.3)}C+=j?(A-C)*(1-Math.exp(-O*16)):(.5-C)*(1-Math.exp(-O*6));let N=Math.max(0,C-.5)*2,P=Math.max(0,.5-C)*2,F=s.to(j?Math.min(1.1,k**.62*(1-.3*N)*1.08):0,O);e.open(Math.max(0,F));let I=Math.min(1,Math.max(0,F)*2.5);if(e.jaw.scale.set(1+(.03*N-.07*P)*I,1,1+.05*P*I),e.jaw.position.z=o+.03*e.R*P*I,e.tongue){let t=l.to(j?.1+.5*N*(1-.5*Math.max(0,F))+.12*Math.sin(T*13)*I:0,O);e.tongue.rotation.x=-t,e.tongue.scale.z=1+.1*I*(1-N)}let L=xp[(b%xp.length+xp.length)%xp.length],R=g*M,ee=c.to(-.1*Math.max(0,F)*(.5+.5*M),O);if(t.set(ee,f.to(L.turn*R,O),d.to(L.tilt*R,O)),e.eyes.scale.y*=1+.07*w*M,e.brow){let t=(.018*g+.05*w)*(.4+.6*M)*e.R;e.brow(0,t*(L.tilt<0?1.25:.85)),e.brow(1,t*(L.tilt>0?1.25:.85))}let te=Math.sin(T*2.3)*.05*R,ne=u[0].to(L.arms[0]*R,O),re=u[1].to(L.arms[1]*R,O),ie=u[2].to(L.arms[2]*R,O),z=u[3].to(L.arms[3]*R,O);n.set(-ne-te,0,-re),r.set(-ie+te,0,z);let ae=m.to(0,O);a.set(p.to(L.lean*R,O),0,Math.sin(T*1.9)*.018*R),a.group.scale.set(1-ae*.5,1+ae,1-ae*.5),i&&i.set(0,h.to(Math.sin(T*5.1)*.16*R,O),0),E=!j&&g<.004&&Math.abs(F)<.002&&Math.abs(ae)<.001&&ne+ie<.004,E&&(g=0,e.open(0),e.jaw.scale.set(1,1,1),e.jaw.position.z=o,e.tongue&&(e.tongue.rotation.x=0,e.tongue.scale.z=1),t.set(0,0,0),n.set(0,0,0),r.set(0,0,0),a.set(0,0,0),a.group.scale.set(1,1,1),i?.set(0,0,0),e.brow?.(0,0),e.brow?.(1,0))}};return D}var Cp={R:.165,headY:.3,eyeSize:.29,eyeY:.17,shoulder:[.14,.46,-.005]},wp=`#C9506B`,Tp=`#FF8FA8`,Ep=`#4A4458`,Dp=`#FFFFFF`,Op=(e,t,n)=>`#`+new X(e).lerp(new X(t),n).getHexString();function kp(e,t){let n=e[0].length,r=[];for(let t of e)for(let e of t)r.push(e.x,e.y,e.z);let i=e=>e.reduce((e,t)=>e.add(t),new Y).multiplyScalar(1/n),a=i(e[0]),o=i(e[e.length-1]),s=e.length*n;r.push(a.x,a.y,a.z,o.x,o.y,o.z);let c=[];for(let t=0;t+1<e.length;t++)for(let e=0;e<n;e++){let r=t*n+e,i=t*n+(e+1)%n,a=(t+1)*n+(e+1)%n,o=(t+1)*n+e;c.push(r,i,a,r,a,o)}let l=(e.length-1)*n;for(let e=0;e<n;e++)c.push(s,(e+1)%n,e),c.push(s+1,l+e,l+(e+1)%n);let u=0,d=new Y,f=new Y,p=new Y;for(let e=0;e<c.length;e+=3)d.fromArray(r,c[e]*3),f.fromArray(r,c[e+1]*3),p.fromArray(r,c[e+2]*3),u+=d.dot(f.cross(p));if(u<0)for(let e=0;e<c.length;e+=3)[c[e+1],c[e+2]]=[c[e+2],c[e+1]];let m=new Ve;m.setAttribute(`position`,new Le(new Float32Array(r),3)),m.setIndex(c),m.computeVertexNormals();let h=ec(m,`#FFFFFF`,{},!0),g=h.attributes.color,_=new X;for(let r=0;r<e.length;r++)for(let e=0;e<n;e++)_.set(t(r,e)),g.setXYZ(r*n+e,_.r,_.g,_.b);return _.set(t(0,0)),g.setXYZ(s,_.r,_.g,_.b),_.set(t(e.length-1,0)),g.setXYZ(s+1,_.r,_.g,_.b),h}var Ap=new Y(1,0,0);function jp(e,t,n,r,i,a=0,o=1){let s=[],c=[];for(let i=0;i<=n;i++){let l=a+(o-a)*i/n;c.push(l);let u=e(l),d=e(Math.min(1,l+.01)).sub(e(Math.max(0,l-.01))).normalize(),f=new Y().crossVectors(d,Ap).normalize(),p=[];for(let e=0;e<r;e++){let[n,i]=t(l,e/r*Math.PI*2);p.push(new Y(u.x+n,u.y+f.y*i,u.z+f.z*i))}s.push(p)}return kp(s,(e,t)=>i(c[e],t/r*Math.PI*2))}function Mp(e,t,n,r,i,a=.45){return tc(e,28,e=>{let i=(e.y+1)/2,o=1-a*i**1.6;e.set(e.x*r*o,i*t,e.z*n*o)}).applyMatrix4(i)}var Np=(e,t=0,n=0,r=0)=>new T().makeTranslation(...e).multiply(new T().makeRotationZ(r)).multiply(new T().makeRotationY(n)).multiply(new T().makeRotationX(t)),Pp={y:.345,rx:.196,ry:.212,rz:.2};function Fp(e){let t=1-.2*e.y,n=Math.min(1,Math.max(0,-e.z*2));e.x*=t,e.z=e.z*t*(1+.1*n)+.05*(1-e.y*e.y)-.14*n*Math.max(0,-e.y)}function Ip(e,t,n=0,r=1){let i=Math.max(-.999,Math.min(.999,(t-Pp.y)/Pp.ry)),a=Math.sqrt(1-i*i),o=new Y(Math.sin(n)*a,i,Math.cos(n)*a);return Fp(o),[o.x*Pp.rx*e*r,t*e,o.z*Pp.rz*e*r]}function Lp(e,t,n,r,i){return tc(t,48,t=>{let a=t.y>=n&&t.y<=r;Fp(t);let o=a?i:.94;t.set(t.x*Pp.rx*e*o,Pp.y*e+t.y*Pp.ry*e*(a?1+(i-1)*.6:.94),t.z*Pp.rz*e*o)})}function Rp(e){let t=e.height,n=e.ear??`#FF9A52`,r=[],i=[];r.push(tc(e.fur,48,e=>{Fp(e),e.set(e.x*Pp.rx*t,Pp.y*t+e.y*Pp.ry*t,e.z*Pp.rz*t)}));for(let e of[-1,1]){let i=e*.075*t;r.push($.cyl(.024*t,.019*t,.17*t,n,{at:[i,.1*t,.012*t]},24)),r.push($.sphere(.026*t,n,{at:[i,.085*t,.012*t],scale:[1,.8,1]},24)),r.push(tc(n,36,e=>{let n=Math.max(0,e.z),r=.42+.62*(e.z+1)/2,i=1-.16*n*(.5-.5*Math.cos(e.x*Math.PI*2));e.set(e.x*r*.072*t,e.y*.014*t,(e.z*i*.085+.035)*t)},{at:[i,.016*t,.012*t],rot:[0,e*.22,0]}));for(let a of[-.42,0,.42]){let o=a+e*.22;r.push($.capsule(.013*t,.085*t,n,{at:[i+Math.sin(o)*.062*t,.024*t,.012*t+Math.cos(o)*.062*t],rot:[Math.PI/2,o,0],order:`YXZ`}))}}let a=e.outfit;if(a){if(r.push(Lp(t,a.color,a.shorts?-.3:-.62,1,1.065)),a.shorts){r.push(Lp(t,a.shorts,-1,-.2,1.04));for(let e of[-1,1])r.push($.cyl(.04*t,.046*t,.05*t,a.shorts,{at:[e*.075*t,.142*t,.012*t]},36))}if(a.kind===`polo`||a.kind===`shirt`||a.kind===`blouse`){let e=a.kind===`blouse`?`#FFFFFF`:a.color;r.push($.torus(.086*t,.017*t,e,{at:[0,.536*t,.014*t],rot:[Math.PI/2-.1,0,0],scale:[1,1,1.2]}));for(let n of[-1,1])r.push($.rbox(.07*t,.014*t,.05*t,.007*t,e,{at:[n*.042*t,.522*t,.108*t],rot:[.75,n*-.35,n*-.3]}));for(let e of[.47,.415]){let n=Ip(t,e,0,1.075);i.push($.sphere(.01*t,Dp,{at:n,scale:[1,1,.5]},12))}}}return{main:r,plain:i}}function zp(e,t){let n=e.height,r=[],i=new T().makeRotationZ(t*.24),a=e=>r.push(e.applyMatrix4(i)),o=t*.02*n;for(let e=0;e<5;e++){let r=-.42+e*.3;a(Mp(Ep,(.125-Math.abs(e-1.2)*.008)*n,.03*n,.012*n,Np([o+t*.004*n,-.235*n,(.04-e*.027)*n],Math.PI+r,0,0)))}for(let r=0;r<3;r++)a(Mp(e.light,.11*n,.04*n,.014*n,Np([o+t*.015*n,-.16*n,(.044-r*.048)*n],Math.PI-.14+r*.2,0,0),.3));a(tc(e.fur,40,e=>{let t=(1-e.y)/2,r=1-.3*t*t;e.set(e.x*(.054-.014*t)*n+o,(e.y*.14-.118)*n,(e.z*.102*r-.014-.012*t)*n)}));let s=e.outfit;return s&&a($.sphere(.058*n,s.color,{at:[t*.006*n,-.012*n,-.004*n],scale:[.86,1,1.12]},36)),r}function Bp(e,t){let n=e.height;return[-1,0,1].map(r=>Mp(r?e.light:e.fur,(r?.14:.16)*n,.015*n,.052*n,new T().makeTranslation(...t).multiply(new T().makeRotationY(r*-.5)).multiply(new T().makeRotationX(-Math.PI/2-.72)),.3))}function Vp(e,t){let{H:n,R:r,headY:i}=t,a=(e,t,n)=>[r*e,i+r*t,r*n],o=e.dark,s=Op(e.ear??`#FF9A52`,`#E8703A`,.35),c=Op(o,`#FFE9C4`,.4),l=Op(o,e.ear??`#FF9A52`,.3),u=!!e.extras?.some(e=>e===`officer-cap`||e===`cap`||e===`sunhat`||e===`spare-hat`||e===`chef-hat`||e===`scrub-cap`),d=[],f=[];d.push(tc(e.fur,48,e=>{let t=Math.exp(-((e.y+.3)**2)/.16)*Math.max(0,e.z);e.set(e.x*(1+.05*t)*r,i+e.y*r,e.z*(1.03+.04*t)*r)}));let p=new Ue([new Y(0,-.08*n,.03*n),new Y(0,.015*n,.004*n),new Y(0,.1*n,-.04*n),new Y(0,.185*n,-.045*n),new Y(0,i-.25*r,-.02*n)]);d.push(jp(e=>p.getPoint(e),(e,t)=>{let r=(.094-.11*e+.09*e*e)*n;return[Math.cos(t)*r,Math.sin(t)*r*.94]},20,36,()=>e.fur));let m=u?[[-.8,.5,-.42,-.95,1.25,.5],[.8,.5,-.42,-.95,-1.25,.5],[-.84,.3,-.36,-.7,1.75,.4],[.84,.3,-.36,-.7,-1.75,.4]]:[[0,.9,-.1,-.5,0,.52],[-.16,.86,-.22,-.8,.25,.44],[.16,.86,-.22,-.8,-.25,.44],[0,.78,-.42,-1.15,0,.4]];for(let[t,n,i,o,s,c]of m)d.push(Mp(e.fur,c*r,.16*r,.13*r,Np(a(t,n,i),o,0,s),.8));let h=a(0,-.34,.42),g=.21,_=2.3*r,v=new Y(0,-Math.sin(g),Math.cos(g)),y=new Y(0,-Math.cos(g),-Math.sin(g)),b=(e,t)=>e<=t?1:Math.sqrt(Math.max(0,1-((e-t)/(1-t))**2)),x=e=>r*(.58-.29*e**1.15),S=e=>Math.max(0,(e-.74)/.26)**2,C=e=>new Y(...h).addScaledVector(v,_*e).addScaledVector(y,S(e)*.17*r),w=[jp(C,(e,t)=>{let n=b(e,.86),i=Math.cos(t),a=Math.sin(t),o=(.25-.14*e)*r*(.82+.18*(1-Math.abs(i))**1.5);return[i*x(e)*n,a>=0?a*o*n:a*(.05+.1*S(e))*r*n]},30,36,(e,t)=>e>.865?s:e>.1&&Math.sin(t)>.55?c:o,0,.995)],T=[jp(C,(e,t)=>{let n=b(e,.6);return[Math.cos(t)*x(e)*.86*n,Math.sin(t)>=0?0:Math.sin(t)*.075*r*n]},16,24,()=>wp,.1,.8)],E=e=>new Y(...h).addScaledVector(v,_*.97*e).addScaledVector(y,.035*r),D=e=>r*(.1+.66*Math.sin(Math.PI*Math.min(1,e/.96)**.95)**1.2)*(1-e**3),O=[jp(E,(e,t)=>{let n=b(e,.88),i=Math.cos(t),a=Math.sin(t);return[i*x(e)*.95*n,a>=0?a*.035*r*n:-(Math.abs(a)**.8)*(.04*r+D(e))*n]},30,36,()=>l,0,.995)],k=[jp(E,(e,t)=>{let n=b(e,.6);return[Math.cos(t)*x(e)*.82*n,Math.sin(t)>=0?Math.sin(t)*.052*r*n:0]},16,24,()=>wp,.1,.82)],A=E(.42).addScaledVector(y,-.06*r);k.push($.sphere(.2*r,Tp,{at:[0,A.y,A.z],rot:[g,0,0],scale:[1,.2,2.2]},24));let j=E(.5);return{main:d,plain:f,top:w,topPlain:T,jaw:O,jawPlain:k,hinge:h,swing:e.open?{rest:[.05,.17],talk:[.2,.36]}:{rest:[0,0],talk:[.24,.48]},mouth:[0,j.y,j.z]}}var Hp={R:.225,headY:.291,eyeX:.475,eyeY:.06,eyeSize:.27,glasses:1.62},Up=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},Wp=(e,t,n)=>new X(e).lerp(new X(t),n),Gp=(e,t)=>new X(e).multiplyScalar(t);function Kp(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function qp(e,t,n,r){let i=new Ve;return i.setAttribute(`position`,new Le(new Float32Array(e),3)),i.setIndex(r),t?i.setAttribute(`normal`,new Le(new Float32Array(t),3)):i.computeVertexNormals(),i.setAttribute(`color`,new Le(new Float32Array(n),3)),i}var Jp=new Y(0,0,1),Yp=new Y,Xp=new Y;function Zp(e,t,n,r,i={}){let a=[],o=[],s=[],c=i.loop?e-1:e;for(let l=0;l<=c;l++){s.push(a.length/3);let c=l===0&&i.start||l===e&&i.end?1:t;for(let e=0;e<c;e++){n(l,e,Yp),a.push(Yp.x,Yp.y,Yp.z);let t=r(l,e);o.push(t.r,t.g,t.b)}}let l=(n,r)=>{let a=i.loop?n%e:n,o=a===0&&i.start||a===e&&i.end;return s[a]+(o?0:r%t)},u=[];for(let n=0;n<e;n++)for(let e=0;e<t;e++){let t=l(n,e),r=l(n,e+1),i=l(n+1,e+1),a=l(n+1,e);t!==r&&r!==i&&t!==i&&u.push(t,r,i),t!==i&&i!==a&&t!==a&&u.push(t,i,a)}let d=qp(a,null,o,u),f=Math.max(1,Math.floor(e/2)),p=new Y;for(let e=0;e<t;e++)p.add(Yp.fromArray(a,l(f,e)*3));p.multiplyScalar(1/t);let m=l(f,0);if(Yp.fromArray(a,m*3).sub(p),Xp.fromBufferAttribute(d.attributes.normal,m),(i.facing??Yp).dot(Xp)<0){for(let e=0;e<u.length;e+=3)[u[e+1],u[e+2]]=[u[e+2],u[e+1]];d.setIndex(u),d.computeVertexNormals()}return d}var Qp=new Y,$p=new Y,em=new Y;function tm(e,t,n,r){return e.at(t+e.h,n,Qp).sub(e.at(t-e.h,n,$p)),e.at(t,n+e.h,$p).sub(e.at(t,n-e.h,em)),r.crossVectors(Qp,$p).normalize(),e.at(t,n,Qp),r.dot($p.copy(Qp).sub(e.inside(Qp,em)))<0&&r.negate(),r}function nm(e,t,n,r){let i=[];for(let a=0;a<e.length;a++){let o=e[a],s=e[(a+1)%e.length],c=o[0]*t+o[1]*n-r,l=s[0]*t+s[1]*n-r;if(c<=0&&i.push(o),c<0&&l>0||c>0&&l<0){let e=c/(c-l);i.push([o[0]+(s[0]-o[0])*e,o[1]+(s[1]-o[1])*e])}}return i}function rm(e){let t=[];for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];t.push([r[0]*.75+i[0]*.25,r[1]*.75+i[1]*.25],[r[0]*.25+i[0]*.75,r[1]*.25+i[1]*.75])}return t}var im=(e,t)=>Array.from({length:e},(n,r)=>[Math.cos(r/e*Math.PI*2)*t,Math.sin(r/e*Math.PI*2)*t]),am=class{pos=[];nor=[];col=[];idx=[];add(e,t,n,r,i,a=!1){let o=e[0].length,s=[...e.flat(),t],c=[];for(let t=0;t+1<e.length;t++)for(let e=0;e<o;e++){let n=t*o+e,r=t*o+(e+1)%o,i=(t+1)*o+(e+1)%o,a=(t+1)*o+e;c.push(n,r,i,n,i,a)}let l=(e.length-1)*o;for(let e=0;e<o;e++)c.push(l+e,l+(e+1)%o,s.length-1);if(Qp.subVectors(s[c[1]],s[c[0]]),$p.subVectors(s[c[2]],s[c[0]]),Qp.cross($p).dot(i)<0)for(let e=0;e<c.length;e+=3)[c[e+1],c[e+2]]=[c[e+2],c[e+1]];let u;if(n)u=[...n.rings.flat(),n.middle];else{u=s.map(()=>new Y);for(let e=0;e<c.length;e+=3){Qp.subVectors(s[c[e+1]],s[c[e]]),$p.subVectors(s[c[e+2]],s[c[e]]),Qp.cross($p);for(let t=0;t<3;t++)u[c[e+t]].add(Qp)}for(let e of u)e.normalize()}let d=t=>Math.min(e.length,Math.floor(t/o));if(!a){let e=this.pos.length/3;s.forEach((e,t)=>{this.pos.push(e.x,e.y,e.z),this.nor.push(u[t].x,u[t].y,u[t].z);let n=r[d(t)];this.col.push(n.r,n.g,n.b)});for(let t of c)this.idx.push(e+t);return}let f=new Map;for(let e=0;e<c.length;e+=3){let t=Math.min(d(c[e]),d(c[e+1]),d(c[e+2]));for(let n=0;n<3;n++){let i=c[e+n],a=`${t}:${i}`,o=f.get(a);if(o===void 0){o=this.pos.length/3,f.set(a,o),this.pos.push(s[i].x,s[i].y,s[i].z),this.nor.push(u[i].x,u[i].y,u[i].z);let e=r[t];this.col.push(e.r,e.g,e.b)}this.idx.push(o)}}}get empty(){return this.idx.length===0}build(){return qp(this.pos,this.nor,this.col,this.idx)}};function om(e,t,n,r,i=1.28){let a=[],o=new Y;for(let s=0;s<t;s++){let[t,s]=n();e.at(t,s,o);let c=r(o,t,s);c<=0||a.some(e=>e.p.distanceTo(o)<i*(e.r+c))||a.push({u:t,v:s,r:c,p:o.clone()})}return a}function sm(e,t,n,r,i,a){let o=new Y,s=new Y,c=new Y,l=new Y,u=new Y,d=new Y,f=new Y;t.forEach((p,m)=>{tm(e,p.u,p.v,o),l.copy(e.at(p.u+e.h,p.v,Qp)).sub(e.at(p.u-e.h,p.v,$p)).multiplyScalar(1/(2*e.h)),u.copy(e.at(p.u,p.v+e.h,Qp)).sub(e.at(p.u,p.v-e.h,$p)).multiplyScalar(1/(2*e.h)),s.copy(l).addScaledVector(o,-l.dot(o)).normalize(),c.crossVectors(o,s);let h=l.dot(s),g=u.dot(s),_=l.dot(c),v=u.dot(c),y=h*v-g*_;if(Math.abs(y)<1e-12)return;let b=(e,t)=>[(v*e-g*t)/y,(-_*e+h*t)/y],x=im(11,p.r*1.12);for(let e of t){if(e===p||(d.subVectors(e.p,p.p),d.length()>2.4*(p.r+e.r)))continue;let t=d.dot(s),r=d.dot(c),i=Math.hypot(t,r);if(!(i<1e-9)&&(x=nm(x,t/i,r/i,i*p.r/(p.r+e.r)-n/2),x.length<3))return}let S=0;for(let e=0;e<x.length;e++){let t=x[e],n=x[(e+1)%x.length];S+=t[0]*n[1]-n[0]*t[1]}if(S/2<.5*p.r*p.r)return;let C=[],w=[];for(let[t,n]of x){let[i,a]=b(t,n);for(let r=0;r<2;r++){d.subVectors(e.at(p.u+i,p.v+a,f),p.p);let r=b(t-d.dot(s),n-d.dot(c));i+=r[0],a+=r[1]}let o=tm(e,p.u+i,p.v+a,new Y);C.push(e.at(p.u+i,p.v+a,new Y).addScaledVector(o,r)),w.push(o)}a.add([C],p.p.clone().addScaledVector(o,r),{rings:[w],middle:o.clone()},[i(m),i(m)],o)})}function cm(e){let{x:t,y:n,z:r}=e,i=n>0?.84*(n+.45*n*(1-n)):.86*(n+.1*n*(1+n)),a=t*(.98+.1*Math.exp(-(((i+.2)/.6)**2))),o=r>0?.97*(r+.12*r*(1-r)):.92*r,s=Math.exp(-(((a/.6)**2+((i+.41)/.5)**2)**1.8))*Up(0,.7,r);return o+=.31*s,o-=.05*Up(-.6,-.8,i)*Up(.2,.7,r),lm(e.set(a,i,o))}function lm(e){if(e.z<=.3)return e;let t=Math.hypot(Math.abs(e.x)-.36,e.y-.09),n=Math.min(t,.32),r=Math.sqrt(.355**2-n**2),i=.036*Math.exp(-((t/.165)**2)),a=.835+r+i-(t-n)*n/r,o=.12,s=Math.max(0,o-Math.abs(a-e.z));return e.setZ(Math.max(e.z,a)+s**2/(4*o))}function um(e,t,n){let r=e*.9,i=t,a=(e,t,n)=>cm(n.set(e,t,1).normalize()),o=new Y,s=new Y,c=new Y;for(let n=0;n<14;n++){a(r,i,o);let n=e-o.x,l=t-o.y;if(Math.abs(n)+Math.abs(l)<1e-5)break;let u=.001;a(r+u,i,s),a(r,i+u,c);let d=(s.x-o.x)/u,f=(c.x-o.x)/u,p=(s.y-o.y)/u,m=(c.y-o.y)/u,h=d*m-f*p;if(Math.abs(h)<1e-9)break;let g=(m*n-f*l)/h,_=(-p*n+d*l)/h,v=Math.min(1,.6/Math.max(1e-9,Math.hypot(g,_)));r=Math.max(-6,Math.min(6,r+g*v)),i=Math.max(-6,Math.min(6,i+_*v))}return a(r,i,n)}function dm(e,t){let n=e.height,r=Hp.R*n,i=Hp.headY*n,a=e.chub??1,o=new Y;return{H:n,R:r,headY:i,shoulder:[.155*n*a,.47*n,0],eyeX:Hp.eyeX*r*t.spacing,eyeY:(Hp.eyeY+t.y)*r,eyeSize:Hp.eyeSize*r,lift:0,on:(e,t,n=0)=>(um(e/r,t/r,o),[e,i+t,o.z*r+n]),turnTo:e=>[0,Math.asin(Math.max(-1,Math.min(1,e/(1.35*r)))),0]}}function fm(e,t){return{h:.002,at:(n,r,i)=>{let a=n*n+r*r;return cm(i.set(2*n/(1+a),2*r/(1+a),(a-1)/(1+a))),i.set(i.x*e,t+i.y*e,i.z*e)},inside:(e,n)=>n.set(0,t,0)}}function pm(e,t){let{H:n,R:r,headY:i}=t,a=e.chub??1,o=new X(e.fur),s=[],c=[];s.push(tc(e.fur,64,e=>{e.z+=.5,cm(e.normalize()),e.set(e.x*r,i+e.y*r,e.z*r)}));let l=-.07*n,u=i-.45*r,d=[.05,.078].map(e=>e*n),f=[l,-.045*n,-.02*n,0];for(let e=.012*n;e<.128*n;e+=.0062*n)f.push(e);f.push(.15*n,.175*n,u);let p=1+(a-1)*.5,m=(e,t)=>{let r=e+.006*n*Math.cos(t);return d.reduce((e,t)=>Math.max(e,Math.exp(-(((r-t)/(.006*n))**2))),0)},h=Gp(e.fur,.9);s.push(Zp(f.length-1,36,(t,i,a)=>{let o=f[t],s=(o-l)/(u-l),c=i/36*Math.PI*2,d=((.082+(e.outfit?.045:.075)*(1-s)**2)*p-.0028*m(o,c))*n;a.set(Math.sin(c)*d,o,Math.cos(c)*d*.96-(e.outfit?.02:.042)*n*(1-s)**1.5+.012*n*Math.sin(Math.PI*s)-.04*r*s)},(e,t)=>o.clone().lerp(h,m(f[e],t/36*Math.PI*2))));let g=Wp(e.fur,`#2F2A22`,.74),_=.55,v=e=>-.47+.15*(Math.abs(e)/_)**2.65-.012*Math.exp(-((e/.17)**2)),y=new Y;c.push(ym(1,44,(e,t,n)=>{let a=(t/44*2-1)*_,o=.012+.008*Math.sqrt(Math.max(0,1-(Math.abs(a)/_)**4));um(a,v(a)+(e?-o:o),y);let s=1+.012/y.length();n.set(y.x*s*r,i+y.y*s*r,y.z*s*r)},g,Jp));for(let e of[-1,1])um(e*.07,-.12,y),c.push($.sphere(.024*r,g,{at:[y.x*r,i+y.y*r,y.z*r-.004*r],rot:[-.5,0,e*.3],scale:[.85,1.25,.5]},12));let b=!!e.hairdo||!!e.extras?.includes(`bun`),x=fm(r,i),S=Kp(7),C=Gp(e.fur,.81),w=om(x,1350,()=>{let e=S()*1.75-1,t=S()*Math.PI*2,n=Math.sqrt(1-e*e);return[Math.cos(t)*n/(1-e),Math.sin(t)*n/(1-e)]},e=>{let t=e.x/r,n=(e.y-i)/r,a=e.z/r,o=.18+.39*Up(-.75,.25,a)-.1*Math.exp(-((t/.24)**2))*Up(0,.5,a),s=b?0:Up(0,.16,n-o),c=Up(0,-.26,a)*Up(.74,.94,Math.abs(t))*Up(-.38,-.12,n),l=Math.max(s,c);return l<.2?0:(.05+.034*l)*r*(.86+.28*S())}),T=new am,E=w.map(()=>C.clone().multiplyScalar(.95+.1*S()));return sm(x,w,.02*r,.007*r,e=>E[e],T),T.empty||c.push(T.build()),um(0,-.52,y),{outlined:s,plain:c,mouth:[0,i+y.y*r,y.z*r+.02*r]}}var mm=e=>{let t=e.chub??1;return[t,1,1+(t-1)*.8]},hm={y:.34,half:.205,r:.15};function gm(e){let t=Math.max(-1,Math.min(1,(e-hm.y)/hm.half));return hm.r*(1-Math.abs(t)**2.5)**.4*(1-.12*Up(-.3,.8,t))}var _m={a:.242,b:.236,y:.352,z:-.03,saddle:.055,depth:.3,rim:[.031,.025],plates:22};function vm(e){let t=e.height,n=e.chub??1,r=mm(e),i=new X(e.fur),a=e.light,o=e.ear??e.light,s=[],c=[],l={h:.001,at:(e,n,i)=>i.set(Math.sin(e)*gm(n/t)*r[0]*t,n,Math.cos(e)*gm(n/t)*r[2]*t),inside:(e,t)=>t.set(0,e.y,0)};s.push(tc(e.fur,40,e=>{let n=hm.y+hm.half*e.y,i=Math.hypot(e.x,e.z),a=i>1e-6?gm(n)/i:0;e.set(e.x*a*r[0]*t,n*t,e.z*a*r[2]*t)}));let u=.508*t,d=.182*t,f=e=>1.02*(1-Math.abs((e-(u+d)/2)/((u-d)/2))**3)**.42,p=Wp(o,e.dark,.3),m=Wp(a,o,.42),h=Wp(a,o,.24),g=(e,t,n,i)=>{let a=d+(u-d)*t,o=e*f(a);return l.at(o,a,i),i.addScaledVector(Qp.set(Math.sin(o)/r[0],0,Math.cos(o)/r[2]).normalize(),n)};e.outfit||c.push(ym(12,18,(e,n,r)=>g(e/12*2-1,.004+n/18*.992,.0014*t,r),p,Jp));let _=new am,v=[0,.22,.5,.78,1],y=new Y(0,0,1);for(let e=0;e+1<v.length;e++)for(let n of[-1,1]){let r=v[e]+.022,i=v[e+1]-.022,a=.5,o=(r+i)/2,s=Array.from({length:20},(e,t)=>{let n=t/20*Math.PI*2,s=e=>Math.sign(e)*Math.abs(e)**.42;return[a+s(Math.cos(n))*.9299999999999999/2,o+s(Math.sin(n))*(i-r)/2]}),c=[1,.78,.42].map(e=>s.map(([r,i])=>g(n*(a+(r-a)*e),o+(i-o)*e,(.0026+.003*(1-e**3))*t,new Y)));_.add(c,g(n*a,o,.0056*t,new Y),null,[m,m,h,h],y)}e.outfit||c.push(_.build());let b=.094*t*(1+(n-1)*.7),x=1+(n-1)*.6,S=e=>(.064+.026*Math.max(0,1-e/(.2*t))**1.5)*x*t,C=e=>(.004+.016*Math.max(0,1-e/(.2*t))**2)*t,w=.026*t,T=.004*t,E=[[.232*t,0],[.226*t,.03*t],[.212*t,.05*t]];for(let e of[.195,.165,.135,.105,.078,.054])E.push([e*t,S(e*t)]);for(let e=0;e<=5;e++){let t=e/5*(Math.PI/2);E.push([T+w*(1-Math.sin(t)),S(0)-w+w*Math.cos(t)])}E.push([T,0]);let D=Gp(e.fur,.81),O=Kp(23);for(let e of[-1,1]){s.push(Zp(E.length-1,30,(n,r,i)=>{let[a,o]=E[n],s=r/30*Math.PI*2;i.set(e*b+Math.cos(s)*o,a,C(a)+Math.sin(s)*o*(1+.1*Math.max(0,1-a/(.2*t))**2))},()=>i,{start:!0,end:!0}));for(let n of[-1,0,1]){let r=Math.PI/2-e*.12+n*.62,i=S(0)-.004*t;c.push($.sphere(.0215*t*x,a,{at:[e*b+Math.cos(r)*i,T+.019*t,C(0)+Math.sin(r)*i*1.1],rot:[0,Math.PI/2-r,0],scale:[1,.86,.7]},12))}let n={h:.001,at:(n,r,i)=>i.set(e*b+Math.cos(n)*S(r),r,C(r)+Math.sin(n)*S(r)*(1+.1*Math.max(0,1-r/(.2*t))**2)),inside:(t,n)=>n.set(e*b,t.y,C(t.y))},r=e>0?Math.PI:0,o=om(n,170,()=>[O()*Math.PI*2,(.04+O()*.15)*t],(e,n,i)=>{let a=Up(.7,1.2,Math.abs(Math.atan2(Math.sin(n-r),Math.cos(n-r))))*Up(.04*t,.06*t,i)*Up(.19*t,.165*t,i);return a<.2?0:(.0105+.0075*a)*t*(.85+.3*O())}),l=o.map(()=>D.clone().multiplyScalar(.95+.1*O())),u=new am;sm(n,o,.0042*t,.0016*t,e=>l[e],u),u.empty||c.push(u.build())}let k=_m.a*n*t,A=_m.b*t,j=_m.depth*r[2]*t,M=e=>(_m.z-_m.saddle*e*e)*t,N={h:.001,at:(e,n,r)=>{let i=Math.min(1,e*e+n*n);return r.set(e*k,_m.y*t+n*A,M(n)-j*Math.sqrt(1-i)*(1-.08*n))},inside:(e,n)=>n.set(0,_m.y*t,_m.z*t)},P=Gp(e.dark,.66);s.push(Zp(13,48,(e,t,n)=>{let r=Math.sin(e/13*(Math.PI/2)),i=t/48*Math.PI*2;N.at(Math.cos(i)*r,Math.sin(i)*r,n)},()=>P,{start:!0}));let F=Gp(e.dark,.5);c.push(Zp(3,48,(e,n,r)=>{let i=e/3,a=n/48*Math.PI*2;r.set(Math.cos(a)*i*k,_m.y*t+Math.sin(a)*i*A,M(Math.sin(a)*i)+.012*t*(1-i*i))},()=>F,{start:!0,facing:Jp}));let I=[[0,.74],[0,.38],[0,0],[0,-.38],[0,-.74]];for(let e of[-1,1])I.push([e*.56,.55],[e*.64,.19],[e*.64,-.19],[e*.56,-.55]);let L=new am,R=[1,.84,.66,.46,.25],ee=Wp(e.dark,o,.08),te=Wp(e.dark,o,.62),ne=new Y;for(let e of I){let n=im(40,.975);for(let t of I){if(t===e)continue;let r=t[0]-e[0],i=t[1]-e[1],a=Math.hypot(r,i);n=nm(n,r/a,i/a,(e[0]*r+e[1]*i)/a+a/2-.028)}n=rm(rm(n));let r=[n.reduce((e,t)=>e+t[0],0)/n.length,n.reduce((e,t)=>e+t[1],0)/n.length],i=(e,n,r)=>N.at(e,n,new Y).addScaledVector(tm(N,Math.max(-.97,Math.min(.97,e)),Math.max(-.97,Math.min(.97,n)),Xp),(.0015+.0125*(1-r**2.4)*(1-.7*Math.min(1,e*e+n*n)**3))*t),a=R.map(e=>n.map(([t,n])=>i(r[0]+(t-r[0])*e,r[1]+(n-r[1])*e,e))),o=R.map((e,t)=>ee.clone().lerp(te,(t/(R.length-1))**1.2).multiplyScalar(t%2?.93:1.03));tm(N,r[0],r[1],ne),L.add(a,i(r[0],r[1],0),null,[...o,o[o.length-1]],ne,!0)}c.push(L.build());let re=_m.plates,ie=Wp(o,e.dark,.1),z=Wp(o,a,.3),ae=Wp(o,e.dark,.75),B=e=>{let t=e%6;return(Math.floor(e/6)+[0,.13,.32,.5,.68,.87][t])/re},oe=e=>[.66,.93,1,1,1,.93][e%6];return s.push(Zp(re*6,9,(e,n,r)=>{let i=B(e)*Math.PI*2+Math.PI/2+Math.PI/re,a=Math.cos(i),o=Math.sin(i),s=A*a,c=k*o,l=Math.hypot(s,c),u=n/9*Math.PI*2,d=oe(e),f=_m.rim[0]*t*d*Math.cos(u);r.set(a*k+s/l*f,_m.y*t+o*A+c/l*f,M(o)+_m.rim[1]*t*d*Math.sin(u))},(e,t)=>e%6==0?ae:t===0||t===1||t===8?z:ie,{loop:!0})),{outlined:s,plain:c}}function ym(e,t,n,r,i){let a=[],o=[],s=[],c=new Y;for(let i=0;i<=t;i++)for(let t=0;t<=e;t++)n(t,i,c),a.push(c.x,c.y,c.z),o.push(r.r,r.g,r.b);for(let n=0;n<t;n++)for(let t=0;t<e;t++){let r=n*(e+1)+t,i=r+1,a=r+e+2,o=r+e+1;s.push(r,i,a,r,a,o)}let l=qp(a,null,o,s);if(Yp.fromBufferAttribute(l.attributes.normal,Math.floor(a.length/6)).dot(i)<0){for(let e=0;e<s.length;e+=3)[s[e+1],s[e+2]]=[s[e+2],s[e+1]];l.setIndex(s),l.computeVertexNormals()}return l}function bm(e,t){let n=e.height,r=new X(e.fur),i=.05,a=-.27,o=Math.hypot(i,a),s=t*.27/o,c=i/o,l=(e,r)=>r.set(t*(.092*e-.046*e**3)*n,(.052+a*e)*n,.02*e*e*n),u=e=>{let t=e<.23?Math.sqrt(Math.max(0,1-(1-e/.23)**2)):e>.85?Math.sqrt(Math.max(0,1-((e-.85)/.15)**2)):1;return(.064+.006*Math.sin(Math.PI*Math.min(1,e/.6))-.026*e**1.7)*t*n},d=new Y,f=(e,t,n)=>{l(e,d);let r=u(e);return n.set(d.x+s*Math.cos(t)*r*.96,d.y+c*Math.cos(t)*r*.96,d.z+Math.sin(t)*r)},p=e=>(1-Math.cos(e/18*Math.PI))/2,m=[Zp(18,26,(e,t,n)=>void f(p(e),t/26*Math.PI*2,n),()=>r,{start:!0,end:!0})],h=[];for(let r of[-1,1])f(.955,Math.PI/2-t*(.35+r*.62),d),h.push($.sphere(.0125*n,e.light,{at:[d.x,d.y-.004*n,d.z+.002*n],rot:[.3,0,t*.28],scale:[.9,1.35,.8]},12));let g={h:.001,at:(e,t,n)=>f(t,e,n),inside:(e,t)=>l(Math.max(0,Math.min(1,(e.y/n-.052)/a)),t)},_=Kp(t>0?41:59),v=Gp(e.fur,.81),y=om(g,150,()=>[(_()*2-1)*1.9,.3+_()*.62],(e,t,r)=>{let i=Up(1.75,1.2,Math.abs(t))*Up(.3,.4,r)*Up(.93,.84,r);return i<.2?0:(.0105+.0075*i)*n*(.85+.3*_())}),b=y.map(()=>v.clone().multiplyScalar(.95+.1*_())),x=new am;return sm(g,y,.0042*n,.0016*n,e=>b[e],x),x.empty||h.push(x.build()),{outlined:m,plain:h}}var xm=[0,.118,-.05];function Sm(e,t){let n=e.height,r=new X(e.fur);return Zp(10,24,(e,r,i)=>{let a=e/10,o=r/24*Math.PI*2,s=.046*n*(1-a**1.5)**.8*(a<.1?Math.sqrt(a/.1):1);i.set(t[0]+Math.cos(o)*s,t[1]-(.045*a+.03*a*a)*n+Math.sin(o)*s,t[2]-.175*a*n)},()=>r,{start:!0,end:!0})}var Cm=`#2E2233`,wm=`#FF9DB8`,Tm=`#7A2745`,Em=`#FF8FA8`,Dm=`#FFF6E6`,Om=`#FFFFFF`,km=`#F2555F`,Am=`#7E88A0`,jm=(e,t,n,r,i)=>$.cyl(e,t,n,r,i,20);function Mm(e,t=al(Yc(e),e.species)){if(e.species===`tortoise`&&e.sculpted)return dm(e,t);let n=e.height,r=e.species===`sea-otter`||e.species===`otter`,i=e.species===`penguin`,a=e.species===`pelican`,o=e.species===`hornbill`||e.species===`tern`||e.species===`hen`,s=e.species===`gecko`&&!!e.sculpted,c=(a?Cp.R:r?Cd.R:s?jf.R:i?.27:e.species===`panda`||e.species===`elephant`||e.species===`bear`||e.species===`polarbear`||e.species===`beaver`||e.species===`moose`||e.species===`raccoon`?.26:o?.22:e.species===`puppy`||e.species===`tortoise`?.25:.24)*n,l=e.chub??1,u=a?Cp.headY*n:r?Cd.headY*n:s?jf.headY*n:i?.2*n:c*.92;return{H:n,R:c,headY:u,shoulder:e.species===`pony`?[.127*n*l,.452*n,0]:a?[Cp.shoulder[0]*n,Cp.shoulder[1]*n,Cp.shoulder[2]*n]:s?[jf.shoulder[0]*n,jf.shoulder[1]*n,jf.shoulder[2]*n]:r?[Cd.shoulder[0]*n*(1+(l-1)*.8),Cd.shoulder[1]*n,Cd.shoulder[2]*n]:i?[.3*n,.5*n,0]:e.species===`hornbill`?[Hu[0]*n,Hu[1]*n,Hu[2]*n]:e.species===`tern`?[.15*n,.45*n,-.01*n]:[.155*n*l,.47*n,0],eyeX:(s?jf.eyeX:e.species===`hornbill`?.53:r?Cd.eyeX:e.species===`gecko`?.47:e.species===`raccoon`?.46:.45)*c*t.spacing,eyeY:t.y*c+(s?jf.eyeY*c:e.species===`moose`?.18*c:r?Cd.eyeY*c:e.species===`beaver`?.19*c:e.species===`gecko`?.2*c:e.species===`unicorn`||e.species===`pony`?.12*c:i?.02*c:a?Cp.eyeY*c:o?.14*c:.05*c),eyeSize:(s?jf.eyeSize:e.species===`gecko`?.3:r?Cd.eyeSize:a?Cp.eyeSize:.21)*c,lift:i?.12*c:e.species===`raccoon`?.015*c:e.species===`monkey`?.07*c:0,on:r?(e,t,n=0)=>[e,u+t,sf(e/c,t/c)*c+n]:(e,t,n=0)=>[e,u+t,Math.sqrt(Math.max(0,c*c-e*e-t*t))+n],turnTo:e=>[0,Math.asin(Math.max(-1,Math.min(1,e/c))),0]}}var Nm=e=>Tc.includes(e),Pm=`#7FB2F0`,Fm=`#5D8FD6`;function Im(e,t,n){let{H:r,R:i,headY:a,eyeX:o,eyeY:s,on:c,turnTo:l}=t,u={head:[],headPlain:[],armL:[],armR:[],body:[],bodyPlain:[]};if((e===`sunhat`||e===`spare-hat`)&&n.species===`otter`){let n=gf(t,e===`sunhat`?`#FBEA9A`:`#FFC2A8`,e===`sunhat`?`#FF4F9A`:`#B9A6F5`,e===`sunhat`);u.head.push(...n.outlined),u.headPlain.push(...n.plain)}else if(e===`sunhat`||e===`spare-hat`){let t=e===`sunhat`,n=t?`#FBEA9A`:`#FFC2A8`,r=t?`#FF4F9A`:`#B9A6F5`,o=-.16*i,s=a+.64*i;u.head.push($.cyl(1.24*i,1.28*i,.07*i,n,{at:[0,s,o+.1*i]},32),$.torus(1.26*i,.07*i,n,{at:[0,s+.04*i,o+.1*i],rot:[Math.PI/2,0,0]}),$.cyl(.6*i,.66*i,.26*i,n,{at:[0,s+.15*i,o]},24),$.sphere(.6*i,n,{at:[0,s+.27*i,o],scale:[1,.42,1]},24),$.cyl(.675*i,.69*i,.14*i,r,{at:[0,s+.1*i,o]},24));let c=[.46*i,s+.12*i,o+.5*i];if(t){for(let e of[-1,1])u.head.push($.sphere(.13*i,r,{at:[c[0]+e*.13*i,c[1],c[2]],rot:[0,.75,e*.5],scale:[1.2,.75,.45]}));u.head.push($.sphere(.06*i,r,{at:c}))}else{for(let e=0;e<5;e++){let t=e/5*Math.PI*2;u.head.push($.sphere(.07*i,`#FFFFFF`,{at:[c[0]+Math.cos(t)*.08*i,c[1]+Math.sin(t)*.08*i,c[2]],rot:[0,.75,0],scale:[1,1,.4]}))}u.headPlain.push($.sphere(.055*i,`#FFC83D`,{at:[c[0],c[1],c[2]+.02*i]}))}}if(e===`sunglasses`){let e=t.lift+.13*i,n=(t,n,r,a,o)=>{let u=l(t);for(let l of[-1,1])o.push($.sphere(.12*i*n,r,{at:c(t+l*.085*i*n,s+.04*i,e+a),rot:u,scale:[1,1,.3]},14));o.push($.cone(.19*i*n,.22*i*n,r,{at:c(t,s-.1*i*n,e+a),rot:[0,u[1],Math.PI],scale:[1,1,.3]},14))};for(let t of[-1,1]){let r=t*o;n(r,1.38,`#FF4F9A`,0,u.head),n(r,1.05,`#5A3F66`,.041*i,u.head),u.headPlain.push($.sphere(.05*i,`#FFFFFF`,{at:c(r-t*.07*i,s+.08*i,e+.083*i),rot:l(r),scale:[1,.7,.3]})),u.headPlain.push($.sphere(.022*i,`#FFFFFF`,{at:c(r+t*.05*i,s-.04*i,e+.083*i),rot:l(r),scale:[1,1,.3]}))}u.head.push($.capsule(.035*i,o*2-.5*i,`#FF4F9A`,{at:c(0,s+.07*i,e+.02*i),rot:[0,0,Math.PI/2]}))}if(e===`scrubs`){u.body.push($.capsule(.172*r,.06*r,Pm,{at:[0,.37*r,0]})),u.body.push($.cyl(.168*r,.248*r,.18*r,Pm,{at:[0,.232*r,0]},20));for(let e of[-1,1])u.body.push($.capsule(.078*r,.05*r,Fm,{at:[e*.085*r,.115*r,0]}));u.body.push($.rbox(.07*r,.06*r,.012*r,.008*r,Fm,{at:[.075*r,.42*r,.165*r],rot:[0,.4,0]})),u.body.push($.cyl(.008*r,.008*r,.06*r,`#FF4F9A`,{at:[.06*r,.46*r,.168*r],rot:[0,0,.15]}));for(let e of[-1,1])u.bodyPlain.push($.box(.012*r,.08*r,.01*r,`#FFFFFF`,{at:[e*.022*r,.505*r,.152*r],rot:[-.35,0,e*.5]}));for(let[e,t]of[[`armL`,-1],[`armR`,1]])u[e].push($.sphere(.074*r,Pm,{at:[t*.006*r,-.02*r,0]}))}if(e===`scrub-cap`){let e=-.12*i;u.head.push($.sphere(+i,Pm,{at:[0,a+.4*i,e],scale:[1.07,.7,1.05]},24)),u.head.push($.torus(.98*i,.07*i,Fm,{at:[0,a+.42*i,e],rot:[Math.PI/2+.12,0,0],scale:[1.08,1.05,1]}));for(let[e,t]of[[-.5,.86],[.1,1.02],[.6,.82],[-.15,.7]])u.headPlain.push($.sphere(.07*i,`#FF8FB8`,{at:c(e*i,(t-.45)*i+.4*i,.08*i),scale:[1,1,.4]}))}if(e===`apron`){u.body.push($.rbox(.2*r,.15*r,.03*r,.03*r,`#FF8FB8`,{at:[0,.4*r,.15*r],rot:[-.12,0,0]})),u.body.push($.cyl(.2*r,.26*r,.2*r,`#FF8FB8`,{at:[0,.22*r,.012*r],scale:[1,1,.9]},20)),u.body.push($.torus(.19*r,.016*r,`#FFFFFF`,{at:[0,.32*r,0],rot:[Math.PI/2,0,0]}));for(let e of[-1,1])u.body.push($.capsule(.012*r,.1*r,`#FFFFFF`,{at:[e*.075*r,.5*r,.1*r],rot:[-.6,0,-e*.5]}));u.bodyPlain.push($.rbox(.09*r,.06*r,.012*r,.012*r,`#FFFFFF`,{at:[0,.2*r,.235*r],rot:[-.3,0,0]}))}if(e===`smock`){u.body.push($.capsule(.175*r,.06*r,`#C9B5F7`,{at:[0,.37*r,0]})),u.body.push($.cyl(.17*r,.25*r,.2*r,`#C9B5F7`,{at:[0,.225*r,0]},20)),u.bodyPlain.push(...[.44,.36,.28].map(e=>$.sphere(.014*r,`#FFFFFF`,{at:[.07*r,e*r,.17*r]}))),u.body.push($.rbox(.07*r,.06*r,.012*r,.008*r,`#B39CEB`,{at:[-.075*r,.42*r,.165*r],rot:[0,-.4,0]})),u.body.push($.box(.05*r,.03*r,.008*r,`#FF8FB8`,{at:[-.075*r,.465*r,.168*r],rot:[0,-.4,0]}));for(let[e,t]of[[`armL`,-1],[`armR`,1]])u[e].push($.sphere(.074*r,`#C9B5F7`,{at:[t*.006*r,-.02*r,0]}))}if(e===`chef-hat`){let e=-.32*i;u.head.push($.cyl(.62*i,.66*i,.4*i,`#FFFFFF`,{at:[0,a+.98*i,e],rot:[-.25,0,0]},24));for(let[t,n]of[[0,0],[-.32,-.1],[.32,-.1],[0,-.3],[-.18,.2],[.18,.2]])u.head.push($.sphere(.4*i,`#FFFFFF`,{at:[t*i,a+1.32*i,e+(n-.12)*i]},16));u.head.push($.torus(.65*i,.06*i,`#FFD6E6`,{at:[0,a+.8*i,e+.04*i],rot:[Math.PI/2-.25,0,0]}))}if(e===`gloves`){let e=n.species===`unicorn`?`#FF4F9A`:`#E8403F`;for(let[t,n]of[[`armL`,-1],[`armR`,1]])u[t].push($.sphere(.082*r,e,{at:[n*.054*r,-.158*r,.012*r],scale:[1,1.08,1.12]})),u[t].push($.sphere(.034*r,e,{at:[n*.012*r,-.15*r,.06*r],scale:[.9,1.4,.9]})),u[t].push($.cyl(.058*r,.062*r,.04*r,`#FFFFFF`,{at:[n*.036*r,-.098*r,.004*r],rot:[0,0,n*.35]}))}if(e===`mongkhon`&&(u.head.push($.torus(.985*i,.085*i,`#E8403F`,{at:[0,a+.3*i,-.02*i],rot:[Math.PI/2-.2,0,0],scale:[1.04,1,1]})),u.head.push($.capsule(.07*i,.4*i,`#E8403F`,{at:[.08*i,a+.02*i,-1.08*i],rot:[-.55,0,.25]})),u.headPlain.push($.sphere(.07*i,`#FFC83D`,{at:c(0,.48*i,.07*i)}))),e===`floaties`)for(let[e,t,n]of[[`armL`,-1,`#FF7FA8`],[`armR`,1,`#FF9F45`]]){let i=.058*r,a=.038*r,o=[t*Math.sin(.35),-Math.cos(.35),0],s=[t*.026*r,-.072*r,0],c=e=>[s[0]-o[0]*e,s[1]-o[1]*e,s[2]],l=[Math.PI/2,t*.35,0];u[e].push($.torus(i,a,n,{at:s,rot:l})),u[e].push($.torus(i+a*.5,a*.32,`#FFF7F0`,{at:c(a*.82),rot:l})),u[e].push($.cyl(.012*r,.012*r,.03*r,`#FFF7F0`,{at:[s[0]+t*(i+a*.9),s[1],s[2]+.01*r],rot:[0,0,t*(Math.PI/2-.35)]}))}return u}function Lm(e,t,n,r=Mm(e)){let i=Im(t,r,e),a=(e,t)=>e.length||t.length?oc(e,t,n):null;return{head:a(i.head,i.headPlain),armL:a(i.armL,[]),armR:a(i.armR,[]),body:a(i.body,i.bodyPlain)}}var Rm=class{goal=0;k=0;update(e,t,n){this.k+=(this.goal-this.k)*(1-Math.exp(-t*4));let r=this.k;e.mane&&(e.mane.rotation.x=r*(.62+Math.sin(n*13)*.08+Math.sin(n*5.3)*.06),e.mane.rotation.z=r*Math.sin(n*9.1)*.05,e.tail&&(e.tail.rotation.x=r*(.75+Math.sin(n*11+1)*.12),e.tail.rotation.y=r*Math.sin(n*7)*.12))}},zm=e=>.135*e.height;function Bm(e,t=.6){let n=zm(e);e.body.rotation.x=-t,e.body.position.set(0,n*(1-Math.cos(t)),n*Math.sin(t)),e.head.rotation.x=t*.8,e.tail&&(e.tail.visible=t===0)}function Vm(e,t){let n=al({lashes:!!e.lashes,...Yc(e)},e.species),r=Mm(e,n),{H:i,R:a,headY:o,shoulder:s,eyeX:c,eyeY:l,eyeSize:u,lift:d,on:f,turnTo:p}=r,m=e.species===`sea-otter`,h=m||e.species===`otter`,g=e.species===`penguin`,_=e.species===`pelican`,v=e.species===`hornbill`||e.species===`tern`||e.species===`hen`,y=e.species===`tern`,b=e.species===`gecko`&&!!e.sculpted,x=e.species===`polarbear`,S=e.species===`pony`,C=e.species===`tortoise`&&!!e.sculpted,w=e.species===`unicorn`||e.species===`buffalo`||e.species===`panda`||e.species===`bear`&&!e.cub||e.species===`moose`||e.species===`raccoon`||e.species===`beaver`,T=[],E=[],D=[],O=[],k=n.style===`round`?n:null,A=[],j=[],M=[0,0,0],N=[],P=[],F={rest:[0,0],talk:[.28,.5]},I=[],L=[],R=null,te=[],ne=null,re={L:[],R:[]},ie={L:[],R:[]},z=[],ae=[],B=[0,0,0],oe=null,V=[],se=[],H=e.chub??1,U=[H,1,1+(H-1)*.8],ce=.52*i;if(g){if(e.cap)for(let t=0;t<9;t++){let n=t/9*Math.PI*2+.3;T.push($.sphere(.07*i,e.fur,{at:[Math.sin(n)*.28*i,(.24+t%2*.05)*i,Math.cos(n)*.26*i],rot:[0,n,.5],scale:[.7,1,.7]}))}T.push($.sphere(.31*i,e.fur,{at:[0,.33*i,0],scale:[1,1.02,.95]},24)),T.push($.sphere(.25*i,e.light,{at:[0,.3*i,.12*i],scale:[1,1.08,.66]},20));for(let t of[-1,1])T.push($.sphere(.09*i,e.dark,{at:[t*.11*i,.025*i,.13*i],scale:[1,.42,1.45]}))}else if(_){let t=Rp(e);T.push(...t.main),E.push(...t.plain)}else if(e.species===`hornbill`){let t=Zu(e);T.push(...t.main),E.push(...t.plain)}else if(v){let t=e.species===`hen`;t?T.push($.sphere(.2*i,e.fur,{at:[0,.33*i,-.01*i],scale:[H,1.05,1.1]},22)):T.push($.sphere(.17*i,e.fur,{at:[0,.36*i,y?-.015*i:0],scale:[1,1.2,1]},20)),T.push(y?$.sphere(.16*i,e.light,{at:[0,.34*i,.035*i],scale:[1,1.15,.9]},20):$.sphere(.13*i,e.light,{at:[0,.3*i,.07*i],scale:[1,1.15,.7]}));let n=y?e.dark:t?e.ear??`#FFB45C`:e.fur;for(let e of[-1,1]){let t=e*.07*i;T.push($.capsule(.025*i,.12*i,n,{at:[t,.1*i,0]}));for(let e of[-.5,0,.5])T.push($.capsule(.017*i,.06*i,n,{at:[t+Math.sin(e)*.04*i,.015*i,Math.cos(e)*.04*i],rot:[Math.PI/2,e,0]}))}}else if(h){let t=Wd(e,U);T.push(...t.outlined),E.push(...t.plain)}else if(b){let t=mp(e);T.push(...t.outlined),E.push(...t.plain)}else if(S){let t=pu(e,U);T.push(...t.torso),z.push(...t.tail),B=[0,.26*i,-.13*i]}else if(C){let t=vm(e);T.push(...t.outlined),E.push(...t.plain)}else{let t=e.species===`panda`?e.dark:e.fur,n=e.sculpted?e.paws??`#6A4234`:w?e.dark:e.species===`tortoise`||e.cub?e.fur:e.light,r=.085*i*(1+(H-1)*.7),a=.07*i*(1+(H-1)*.6);for(let o of[-1,1])if(T.push($.capsule(a,.06*i,t,{at:[o*r,.1*i,0]})),T.push($.sphere(.075*i*(1+(H-1)*.6),n,{at:[o*r,.035*i,.02*i],scale:[1,.6,1.3]})),e.species===`tortoise`)for(let t of[-1,0,1])E.push($.sphere(.018*i*H,e.light,{at:[o*r+t*.036*i*H,.03*i,.02*i+.0975*i*(1+(H-1)*.6)-.008*i-Math.abs(t)*.012*i],scale:[1,.8,.9]},10));if(T.push($.capsule(.155*i,.1*i,e.fur,{at:[0,.34*i,0],scale:U})),e.species!==`fox`&&e.species!==`puppy`||e.outfit?.lace||T.push($.sphere(.075*i,e.light,{at:[0,.5*i,.11*i*U[2]],scale:[1.1,.8,.7]})),e.species===`beaver`&&E.push(gu(i,H,U[2],e.light)),e.species===`raccoon`&&!e.outfit&&E.push(Ou(i,H,U[2],e.light)),e.species===`buffalo`&&!e.outfit&&T.push($.sphere(.11*i,e.light,{at:[0,.27*i,.1*i],scale:[1,1.1,.55]})),e.species===`tortoise`){let t=.21*i*H,n=[0,.355*i,-.07*i*U[2]],r=[1.04,1.06,.92];T.push($.sphere(t,e.dark,{at:n,scale:r},28));let a=e.ear??e.light,o=(o,s,c,l=0)=>{let u=new Y(o,s,-Math.sqrt(Math.max(.02,1-o*o-s*s))).normalize(),d=new Y(u.x/r[0],u.y/r[1],u.z/r[2]).normalize(),f=new ct().setFromUnitVectors(new Y(0,1,0),d).multiply(new ct().setFromAxisAngle(new Y(0,1,0),l)),p=new ee().setFromQuaternion(f),m=[n[0]+u.x*t*r[0],n[1]+u.y*t*r[1],n[2]+u.z*t*r[2]];E.push($.cyl(c*i*H,c*i*H*1.08,.03*i,a,{at:m,rot:[p.x,p.y,p.z]},6)),E.push($.cyl(c*i*H*.5,c*i*H*.55,.034*i,e.light,{at:m,rot:[p.x,p.y,p.z]},6))};o(0,.62,.062,Math.PI/6),o(0,.12,.074,Math.PI/6),o(0,-.42,.062,Math.PI/6);for(let e of[-1,1])o(e*.62,.38,.062),o(e*.62,-.2,.062);let s=t*.97;T.push($.torus(s,.022*i,e.light,{at:[0,n[1],-.005*i],scale:[r[0],r[1],1]}));for(let e=0;e<18;e++){let t=e/18*Math.PI*2;E.push($.sphere(.03*i*H,a,{at:[Math.cos(t)*s*r[0]*1.03,n[1]+Math.sin(t)*s*r[1]*1.03,-.025*i],rot:[0,0,t],scale:[.7,1,.75]},12))}if(!e.outfit){T.push($.sphere(.13*i,e.light,{at:[0,.31*i,.1*i*U[2]],scale:[1.05*H,1.25,.55]}));for(let t of[.05,-.05]){let n=Math.sqrt(1-(t/.1625)**2)*.13*i;E.push($.torus(n,.005*i,e.ear??e.dark,{at:[0,(.31+t)*i,.1*i*U[2]],rot:[Math.PI/2,0,0],scale:[1.05*H*1.01,.55*1.04,1]}))}}}if(e.species===`bear`&&!e.plainChest){let t=.445*i,n=Math.sqrt(Math.max(0,(.155*i)**2-(t-.39*i)**2))*U[2];T.push($.torus(.07*i*H,.026*i,e.light,{at:[0,t+.03*i,n-.008*i],rot:[-.45,0,Math.PI],scale:[1.15,1,1]},Math.PI))}}let W=e.outfit;if(W&&!_&&!h&&!b&&e.species!==`hornbill`){if(g)T.push(jm(.3*i,.335*i,.18*i,W.color,{at:[0,.43*i,0]}));else{let e=W.kind===`shirt`;if(T.push($.capsule(.163*i,(e?.1:.06)*i,W.color,{at:[0,(e?.35:.37)*i,0],scale:U})),W.kind===`dress`&&T.push(jm(.15*i,.235*i,.17*i,W.color,{at:[0,.235*i,0],scale:U})),W.shorts&&T.push(jm(.16*i,.168*i,.09*i,W.shorts,{at:[0,.205*i,0],scale:U})),W.kind===`polo`){for(let e of[-1,1])T.push($.box(.08*i,.012*i,.06*i,W.color,{at:[e*.045*i,.535*i,.1*i],rot:[.5,0,e*-.4]}));E.push(...[.47,.42].map(e=>$.sphere(.009*i,Om,{at:[0,e*i,.162*i*U[2]]})))}if(W.kind===`blouse`&&W.lace){for(let e=0;e<11;e++){let t=-1.5+e/10*3,n=[Math.sin(t)*.9,.44,Math.cos(t)*.9],r=[Math.sin(t)*.152*i*U[0],(.476+Math.abs(t)*.024)*i,Math.cos(t)*.152*i*U[2]];T.push($.sphere(.031*i,W.lace,{at:r,rot:[-.5,t,0],scale:[1,.9,.38]},14)),E.push($.sphere(.012*i,`#FFD9E6`,{at:[r[0]+n[0]*.009*i,r[1]+n[1]*.009*i,r[2]+n[2]*.009*i],rot:[-.5,t,0],scale:[1,.9,.5]},10))}E.push(...[-.09,-.06,-.03,0,.03,.06,.09].map(e=>$.capsule(.004*i,.11*i,`#EBD3DE`,{at:[e*i,.385*i,Math.sqrt(.1645**2-e*e)*i*U[2]],rot:[0,Math.asin(e/.1645),0]}))),T.push(jm(.16*i,.184*i,.07*i,W.color,{at:[0,.283*i,0],scale:U})),T.push($.torus(.183*i,.008*i,W.lace,{at:[0,.25*i,0],rot:[Math.PI/2,0,0],scale:[U[0],U[2],1]}))}else if(W.kind===`blouse`){T.push($.torus(.075*i,.016*i,`#FFFFFF`,{at:[0,.525*i,.04*i*U[2]],rot:[Math.PI/2-.35,0,0]}));for(let e of[.46,.4]){let t=C?Math.sqrt(.163**2-(e-.4)**2):.163;E.push($.sphere(.009*i,`#FFE7A8`,{at:[0,e*i,t*i*U[2]]}))}}if(W.kind===`shirt`&&W.print){for(let e of[-1,1])T.push($.box(.085*i,.012*i,.07*i,W.color,{at:[e*.05*i,.53*i,.1*i],rot:[.55,0,e*-.45]}));E.push(...[.44,.37,.3].map(e=>$.sphere(.009*i,Om,{at:[0,e*i,.165*i*U[2]]})));let e=.165*i;[[-.6,.47],[.62,.46],[-.2,.38],[.3,.33],[1.05,.38],[-1.1,.36],[-.55,.28],[.75,.26],[1.6,.46],[-1.7,.44],[2.3,.36],[-2.4,.33],[3.1,.42],[2.8,.27],[-2.9,.26]].forEach(([t,n],r)=>{Hm(E,[Math.sin(t)*e*U[0],n*i,Math.cos(t)*e*U[2]],[0,t,0],.032*i,W.print[r%W.print.length],r)})}else W.kind===`shirt`&&(E.push(...[.47,.4,.33,.26].map(e=>$.sphere(.011*i,`#E8B85C`,{at:[0,e*i,.164*i*U[2]]}))),T.push($.box(.06*i,.06*i,.01*i,W.color,{at:[.07*i,.44*i,.15*i],rot:[0,.45,0]})))}}for(let[t,n]of[[`L`,-1],[`R`,1]]){let r=re[t];if(g)r.push($.capsule(.07*i,.14*i,e.fur,{at:[n*.015*i,-.12*i,0],rot:[0,0,n*.3],scale:[.45,1,1]})),W&&r.push($.sphere(.06*i,W.color,{at:[n*0,-.02*i,0],scale:[.8,1,1]}));else if(y)r.push($.sphere(.1*i,e.fur,{at:[n*.025*i,-.12*i,-.03*i],rot:[.35,0,n*.1],scale:[.34,1.6,.85]})),r.push($.sphere(.06*i,Am,{at:[n*.035*i,-.25*i,-.08*i],rot:[.45,0,n*.1],scale:[.36,1.7,.7]}));else if(_)r.push(...zp(e,n));else if(e.species===`hornbill`)r.push(...ed(e,n));else if(h)r.push(...Gd(e,n));else if(b){let i=gp(e,n);r.push(...i.outlined),ie[t].push(...i.plain)}else if(C){let a=bm(e,n);r.push(...a.outlined),ie[t].push(...a.plain),W&&r.push($.sphere(.068*i,W.color,{at:[n*.004*i,-.015*i,0]})),W?.lace&&r.push($.torus(.054*i,.01*i,W.lace,{at:[n*.021*i,-.062*i,0],rot:[Math.PI/2,n*.35,0]})),W?.print&&Hm(r,[n*.035*i,-.01*i,.058*i],[0,n*.55,0],.024*i,W.print[+(t===`L`)],0)}else if(v)r.push($.sphere(.08*i,e.fur,{at:[n*.02*i,-.09*i,0],rot:[0,0,n*.3],scale:[.5,1.35,.95]})),r.push($.sphere(.04*i,e.light,{at:[n*.05*i,-.18*i,.02*i],scale:[.6,1,.9]})),W&&r.push($.sphere(.06*i,W.color,{at:[0,-.01*i,0]}));else{if(S)r.push(...mu(e,n));else{let t=e.species===`panda`?e.dark:e.fur,a=e.sculpted?e.paws??`#6A4234`:w?e.dark:e.species===`fox`||e.species===`puppy`||e.species===`monkey`||x?e.light:e.fur;r.push($.capsule(.052*i,.09*i,t,{at:[n*.025*i,-.075*i,0],rot:[0,0,n*.35]})),r.push($.sphere(.054*i,a,{at:[n*.05*i,-.14*i,.005*i]})),e.cub&&r.push($.sphere(.03*i,e.light,{at:[n*.05*i,-.15*i,.046*i],scale:[1,1.1,.4]}))}W&&r.push($.sphere(.068*i,W.color,{at:[n*.004*i,-.015*i,0]})),W?.lace&&r.push($.torus(.054*i,.01*i,W.lace,{at:[n*.021*i,-.062*i,0],rot:[Math.PI/2,n*.35,0]})),W?.print&&Hm(r,[n*.035*i,-.01*i,.058*i],[0,n*.55,0],.024*i,W.print[+(t===`L`)],0)}}for(let t of[-1,1]){let n=t*c,r=.27*a;if(e.extras?.includes(`lids`))for(let e of[-1,1])O.push($.capsule(.011*a,.08*a,Cm,{at:f(n+t*r,l+e*.055*a,d+.005*a),rot:[0,p(n+t*r)[1],t*(Math.PI/2+e*.55)]}));let i=e.species===`unicorn`?-.08*a:-.2*a;h||_||S||e.species===`hornbill`||e.species===`raccoon`||e.sculpted||e.blush===!1||O.push($.sphere(.12*a,e.species===`moose`?`#B77865`:wm,{at:f(t*.58*a,i,d*.6-.02*a),rot:p(t*.58*a),scale:[1.25,.65,.3]}))}let le=(e,t)=>t===void 0?f(0,e,.005*a):[0,o+e,t],ue=!1,de=t=>{ue=e.smile!==`teeth`,M=t,e.smile===`teeth`?(A.push($.sphere(.2*a,Tm,{at:[0,-.02*a,-.1*a],scale:[1.2,.6,.7]},20)),A.push($.sphere(.17*a,Om,{at:[0,.035*a,-.07*a],scale:[1.2,.3,.7]},20)),A.push($.sphere(.08*a,Em,{at:[0,-.08*a,-.03*a],scale:[1.6,.5,.8]}))):e.open?(A.push($.sphere(.2*a,Tm,{scale:[1.15,.72,.35]})),A.push($.sphere(.1*a,Em,{at:[0,-.07*a,.03*a],scale:[1.3,.6,.5]}))):A.push($.torus(.075*a,.017*a,Tm,{rot:[0,0,Math.PI]},Math.PI))};switch(e.species){case`unicorn`:{let t=e.mane??[e.fur],n=e=>t[e%t.length];D.push($.sphere(a,e.fur,{at:[0,o,0]},26)),D.push($.sphere(.52*a,e.light,{at:[0,o-.36*a,.6*a],scale:[1.05,.66,.6]})),O.push(...[-1,1].map(e=>$.sphere(.032*a,Cm,{at:[e*.16*a,o-.27*a,.91*a],scale:[1,.7,.6]}))),de(le(-.47*a,.86*a));for(let t of[-1,1])D.push($.cone(.24*a,.7*a,e.fur,{at:[t*.62*a,o+.92*a,0*a],rot:[-.1,0,-t*.42]})),O.push($.cone(.13*a,.44*a,e.ear??e.light,{at:[t*.6*a,o+.87*a,.1*a],rot:[-.1,0,-t*.42]}));D.push($.cone(.15*a,.78*a,`#FFC83D`,{at:[0,o+1.12*a,.25*a],rot:[.28,0,0]})),O.push(...[0,1,2].map(e=>$.torus(.12*a-e*.03*a,.022*a,`#E8A92A`,{at:[0,o+(.86+e*.17)*a,(.18+e*.05)*a],rot:[Math.PI/2+.28,0,0]}))),D.push($.sphere(.88*a,n(0),{at:[0,o+.42*a,-.12*a],scale:[1.05,.62,1]})),D.push($.sphere(.32*a,n(0),{at:[-.32*a,o+.62*a,.62*a]}),$.sphere(.27*a,n(1),{at:[.02*a,o+.72*a,.6*a]}));let r=e.hair===`short`?2:e.hair===`long`?5:3,s=e.hair===`short`?0:e.hair===`long`?5:2;for(let e=0;e<r;e++)j.push($.sphere((.42-e*.03)*a,n(e+1),{at:[.05*a*(e%2),o+(.15-e*.36)*a,-.82*a+e*.04*a]}));for(let e of[-1,1])for(let t=0;t<s;t++)j.push($.sphere((.34-t*.02)*a,n(t+(e<0?2:3)),{at:[e*(.86+t*.03)*a,o+(.05-t*.34)*a,(-.2-t*.04)*a]}));[[.27,-.16,.07],[.23,-.23,.075],[.17,-.29,.075],[.11,-.31,.068],[.06,-.27,.058]].forEach(([e,t,r],a)=>z.push($.sphere(r*i,n(a),{at:[0,e*i,t*i]})));break}case`panda`:D.push($.sphere(a,e.fur,{at:[0,o,0]},26));for(let t of[-1,1])D.push($.sphere(.27*a,e.dark,{at:[t*.7*a,o+.7*a,-.12*a]})),O.push($.sphere(.15*a,e.ear??`#FFB3C7`,{at:[t*.68*a,o+.68*a,.08*a],scale:[1,1,.4]})),k?D.push($.sphere(u*Ec.scale*k.height*1.42*k.patch,e.dark,{at:f(t*(c+.02*a),l+.005*a,-.07*a),rot:[0,Math.asin(t*c/a),t*.5],scale:[.92,1.12,.36]})):D.push($.sphere(.3*a,`#62566A`,{at:f(t*c,l-.03*a,-.12*a),rot:[0,Math.asin(t*c/a),t*.45],scale:[.85,1.12,.4]}));D.push($.sphere(.42*a,e.light,{at:[0,o-.33*a,.62*a],scale:[1.1,.72,.7]})),D.push($.sphere(.1*a,e.dark,{at:[0,o-.17*a,.96*a],scale:[1.3,.8,.8]})),de(le(-.47*a,.86*a)),D.push($.sphere(.16*a,e.fur,{at:[.05*a,o+.96*a,.1*a],scale:[1.4,.7,1]}));break;case`elephant`:D.push($.sphere(a,e.fur,{at:[0,o,0],scale:[1.08,1,1]},26));for(let t of[-1,1])D.push($.sphere(.62*a,e.fur,{at:[t*1.02*a,o+.08*a,-.12*a],rot:[0,t*.45,-t*.15],scale:[1,1.12,.26]})),O.push($.sphere(.46*a,e.ear??e.dark,{at:[t*1.07*a,o+.06*a,-.03*a],rot:[0,t*.45,-t*.15],scale:[1,1.1,.2]}));for(let[t,n,r]of[[-.15,.88,.24],[-.32,.98,.21],[-.48,1.05,.19],[-.62,1.14,.17],[-.7,1.27,.155],[-.7,1.4,.145],[-.62,1.5,.14]])D.push($.sphere(r*a,e.fur,{at:[0,o+t*a,n*a]}));O.push($.torus(.09*a,.035*a,e.dark,{at:[0,o-.55*a,1.56*a],rot:[-.9,0,0]})),M=f(0,-.36*a,.01*a),A.push($.torus(.24*a,.022*a,Tm,{rot:[0,0,Math.PI]},Math.PI)),D.push(...[-.14,.04,.2].map((t,n)=>$.sphere((.15-n*.02)*a,e.dark,{at:[t*a,o+(.95-n*.04)*a,.15*a],scale:[.8,1.2,.8]}))),z.push($.capsule(.018*i,.12*i,e.fur,{at:[0,.2*i,-.19*i*U[2]],rot:[.5,0,0]})),z.push($.sphere(.035*i,e.dark,{at:[0,.13*i,-.24*i*U[2]],scale:[1,1.4,1]})),B=[0,.26*i,-.17*i*U[2]];break;case`puppy`:D.push($.sphere(a,e.fur,{at:[0,o,0],scale:[1.08,1,1]},26)),D.push($.sphere(.44*a,e.light,{at:[0,o-.36*a,.66*a],scale:[1.15,.72,.75]})),D.push($.sphere(.14*a,e.dark,{at:[0,o-.18*a,+a],scale:[1.35,.9,.8]})),de(le(-.52*a,.92*a));for(let t of[-1,1])D.push($.sphere(.38*a,e.ear??e.fur,{at:[t*.94*a,o-.02*a,-.04*a],rot:[0,0,t*.22],scale:[.58,1.38,.55]}));D.push(...[-.12,.1].map((t,n)=>$.sphere((.2-n*.03)*a,e.fur,{at:[t*a,o+(.94-n*.04)*a,.2*a],scale:[.8,1.2,.8]}))),B=[0,.24*i,-.15*i*U[2]],z.push($.sphere(.05*i,e.fur,{at:[0,.3*i,-.2*i*U[2]],rot:[-.7,0,0],scale:[.8,1.7,.8]})),z.push($.sphere(.04*i,e.light,{at:[0,.38*i,-.24*i*U[2]]}));break;case`pony`:{let t=fu(e,r);D.push(...t.head),O.push(...t.detail),j.push(...t.mane),A.push(...t.rest),ue=!0,M=t.mouth;break}case`monkey`:{D.push($.sphere(a,e.fur,{at:[0,o,0]},26));let t=k?.53*a:.46*a;for(let n of[-1,1])D.push($.sphere(t,e.light,{at:[n*(k?.31:.3)*a,o+.07*a,.6*a],scale:[1,1.08,.78]}));k&&D.push($.sphere(.28*a,e.light,{at:[0,o-.08*a,.9*a],scale:[1.3,1,.5]})),k&&D.push($.sphere(.2*a,e.light,{at:[0,o+.2*a,.92*a],scale:[1.5,1,.4]})),D.push($.sphere(.52*a,e.light,{at:[0,o-.36*a,.62*a],scale:[1.25,.8,.8]})),O.push(...[-1,1].map(e=>$.sphere(.04*a,Cm,{at:[e*.1*a,o-.2*a,1.03*a],scale:[1,.75,.6]}))),de(le(-.52*a,+a));for(let t of[-1,1])D.push($.sphere(.36*a,e.fur,{at:[t*1.02*a,o-.02*a,-.02*a],scale:[.36,1,1]})),O.push($.sphere(.24*a,e.ear??e.light,{at:[t*1.09*a,o-.02*a,.02*a],scale:[.3,1,1]}));D.push($.cone(.13*a,.36*a,e.fur,{at:[.05*a,o+1.02*a,.12*a],rot:[.2,0,-.5]})),B=[0,.2*i,-.15*i*U[2]];let n=[[.2,-.13,.034],[.17,-.22,.032],[.16,-.3,.03],[.2,-.37,.029],[.28,-.41,.028],[.37,-.4,.027],[.43,-.35,.026],[.44,-.29,.026],[.4,-.26,.026]];for(let t=0;t<n.length-1;t++){let[r,a,o]=n[t],[s,c]=n[t+1],l=Math.hypot(s-r,c-a)*i;z.push($.capsule(o*i,l,e.fur,{at:[0,(r+s)/2*i,(a+c)/2*i],rot:[Math.atan2(c-a,s-r),0,0]}))}break}case`fox`:if(e.sculpted){let t=Fu(e,r);D.push(...t.main),O.push(...t.plain),de(t.mouth),e.hairdo||D.push(...[-.2,.05,.28].map((t,n)=>$.sphere((.24-n*.03)*a,e.fur,{at:[t*a,o+(.82-n*.06)*a,.48*a]}))),B=[.02*i,.25*i,-.12*i],z.push(Iu(e,B));break}D.push($.sphere(a,e.fur,{at:[0,o,0],scale:[1.1,1,1]},26));for(let t of[-1,1])D.push($.cone(.36*a,.98*a,e.fur,{at:[t*.58*a,o+.95*a,-.08*a],rot:[-.1,0,-t*.38]})),O.push($.cone(.2*a,.6*a,e.ear??e.light,{at:[t*.56*a,o+.88*a,.06*a],rot:[-.1,0,-t*.38]})),D.push($.sphere(.34*a,e.light,{at:[t*.52*a,o-.42*a,.55*a]}));D.push($.sphere(.3*a,e.light,{at:[0,o-.36*a,.8*a],scale:[1.1,.8,.8]})),D.push($.sphere(.08*a,e.dark,{at:[0,o-.22*a,1.03*a],scale:[1.3,.85,.9]})),de(le(-.48*a,+a)),e.hairdo||D.push(...[-.2,.05,.28].map((t,n)=>$.sphere((.24-n*.03)*a,e.fur,{at:[t*a,o+(.82-n*.06)*a,.48*a]}))),z.push($.sphere(.13*i,e.fur,{at:[.05*i,.27*i,-.2*i],rot:[-.6,0,.25],scale:[.78,1.38,.78]})),z.push($.sphere(.085*i,e.light,{at:[.09*i,.42*i,-.29*i]}));break;case`buffalo`:{let t=fd(e,r);if(D.push(...t.main),O.push(...t.plain),de(t.mouth),e.hairdo||D.push(...[-.15,.12].map(e=>$.sphere(.25*a,`#7A86B0`,{at:[e*a,o+.82*a,.3*a],scale:[1.2,.7,1]}))),e.extras?.includes(`pigtails`))for(let e of[-1,1])D.push($.capsule(.16*a,.5*a,`#7A86B0`,{at:[e*1.12*a,o-.52*a,-.02*a],rot:[0,0,e*.45]})),D.push($.sphere(.13*a,`#7A86B0`,{at:[e*1.36*a,o-.98*a,.02*a]})),D.push($.cone(.13*a,.26*a,`#FF6FAE`,{at:[e*1.12*a,o-.2*a,.04*a],rot:[0,0,e*Math.PI/2]})),D.push($.cone(.13*a,.26*a,`#FF6FAE`,{at:[e*.9*a,o-.2*a,.04*a],rot:[0,0,-e*Math.PI/2]}));z.push($.capsule(.02*i,.14*i,e.fur,{at:[0,.18*i,-.19*i],rot:[.6,0,0]})),B=[0,.26*i,-.15*i],z.push($.sphere(.04*i,e.dark,{at:[0,.1*i,-.25*i],scale:[1,1.3,1]}));break}case`penguin`:{let t=e.cap??e.fur;if(D.push($.sphere(a,t,{at:[0,o,0]},26)),e.ear)for(let t of[-1,1])D.push($.sphere(.3*a,e.ear,{at:[t*.8*a,o-.3*a,.22*a],rot:[0,t*.6,t*-.3],scale:[.55,1.15,.9]}));let n=e.extras?.includes(`eye-ring`)?t:e.light;for(let e of[-1,1])D.push($.sphere(.62*a,n,{at:[e*.28*a,o-.16*a,.48*a],scale:[1,1.02,.95]}));if(e.extras?.includes(`eye-ring`)){let e=(c/a-.28)/.62,t=(l/a+.16)/.6324,n=Math.sqrt(Math.max(0,1-e*e-t*t)),r=(.48+.589*n-.043)*a;for(let i of[-1,1])O.push($.sphere(u*1.12,Om,{at:[i*c,o+l,r],rot:[-Math.atan2(t,n),i*Math.atan2(e,n),0],scale:[.95,1.03,.26]},28))}M=[0,o-(e.open?.25:.33)*a,(e.open?1.08:1.04)*a],e.open?(D.push($.cone(.2*a,.4*a,e.dark,{at:[0,o-.14*a,1.13*a],rot:[Math.PI/2,0,0],scale:[1.5,1,.65]})),D.push($.cone(.14*a,.26*a,e.dark,{at:[0,o-.33*a,1.06*a],rot:[Math.PI/2+.4,0,0],scale:[1.4,1,.6]})),A.push($.sphere(.11*a,Tm,{scale:[1.5,.6,.5]}))):D.push($.cone(.18*a,.36*a,e.dark,{at:[0,o-.2*a,1.12*a],rot:[Math.PI/2,0,0],scale:[1.45,1,.65]})),e.extras?.includes(`tuft`)&&D.push(...[-.15,.05,.24].map((e,n)=>$.sphere(.17*a,t,{at:[e*a,o+(1+n%2*.1)*a,0],rot:[0,0,-e*2.5],scale:[.7,1.5,.7]}))),e.extras?.includes(`tuft`)||D.push($.sphere(.18*a,t,{at:[.05*a,o+.93*a,.1*a],scale:[1.3,.6,1]}));break}case`tortoise`:{if(C){let t=pm(e,r);D.push(...t.outlined),O.push(...t.plain),M=t.mouth,B=[xm[0]*i,xm[1]*i,xm[2]*i*U[2]],z.push(Sm(e,B));break}D.push($.sphere(a,e.fur,{at:[0,o,0],scale:[1,.96,1.04]},26)),D.push($.sphere(.5*a,e.light,{at:[0,o-.36*a,.6*a],scale:[1.2,.68,.72]})),O.push(...[-1,1].map(e=>$.sphere(.035*a,Cm,{at:[e*.13*a,o-.17*a,1.02*a],scale:[1,.8,.6]})));let t=new X(e.fur).multiplyScalar(.82).getStyle();if(!e.hairdo&&!e.extras?.includes(`bun`))for(let[e,n,r,i]of[[0,.8,.6,.2],[-.4,.62,.68,.14],[.4,.62,.68,.14],[0,.5,.86,.11],[0,.72,-.7,.2],[-.5,.4,-.76,.15],[.5,.4,-.76,.15],[-.75,.62,0,.14],[.75,.62,0,.14]]){let s=new Y(e,n,r).normalize(),c=new ee().setFromQuaternion(new ct().setFromUnitVectors(new Y(0,0,1),s));O.push($.sphere(i*a,t,{at:[s.x*a*.99,o+s.y*a*.95,s.z*a*1.03],rot:[c.x,c.y,c.z],scale:[1.15,.9,.22]},14))}de(le(-.44*a,.92*a)),B=[0,.16*i,-.2*i*U[2]],z.push($.sphere(.034*i,e.fur,{at:[0,.15*i,-.225*i*U[2]],rot:[-.6,0,0],scale:[.8,.8,1.7]},12));break}case`bear`:{D.push($.sphere(a,e.fur,{at:[0,o,0],scale:[1.08,1,1]},26));let t=e.cub?1.15:1;for(let n of[-1,1])D.push($.sphere(.3*a*t,e.fur,{at:[n*.74*a,o+.7*a,-.08*a],scale:[1,1,.7]})),O.push($.sphere(.17*a*t,e.ear??e.light,{at:[n*.74*a,o+.69*a,(.07+(t-1)*.14)*a],scale:[1,1,.4]}));e.cub?(D.push($.sphere(.4*a,e.light,{at:[0,o-.34*a,.7*a],scale:[1.12,.82,.9]})),D.push($.sphere(.12*a,e.dark,{at:[0,o-.2*a,1.04*a],scale:[1.35,.95,.8]})),de(le(-.5*a,.95*a))):(D.push($.sphere(.5*a,e.light,{at:[0,o-.33*a,.6*a],scale:[1.25,.8,.78]})),D.push($.sphere(.14*a,e.dark,{at:[0,o-.16*a,.99*a],scale:[1.4,.9,.8]})),de(le(-.52*a,.92*a))),B=[0,.2*i,-.15*i*U[2]],z.push($.sphere(.05*i,e.fur,{at:[0,.2*i,-.17*i*U[2]]}));break}case`polarbear`:D.push($.sphere(a,e.fur,{at:[0,o,0],scale:[1.08,.98,1]},26));for(let t of[-1,1])D.push($.sphere(.25*a,e.fur,{at:[t*.78*a,o+.6*a,-.06*a],scale:[1,1,.7]})),O.push($.sphere(.14*a,e.ear??e.light,{at:[t*.79*a,o+.59*a,.07*a],scale:[1,1,.4]})),D.push($.sphere(.2*a,e.fur,{at:[t*.86*a,o-.3*a,.2*a],scale:[.7,.9,.9]}));D.push(...[-.18,.04,.22].map((t,n)=>$.sphere(.15*a,e.fur,{at:[t*a,o+(.94+n%2*.08)*a,.06*a],rot:[0,0,-t*2.2],scale:[.75,1.3,.75]}))),D.push($.sphere(.5*a,e.light,{at:[0,o-.3*a,.66*a],scale:[1.15,.78,.9]})),D.push($.sphere(.15*a,e.dark,{at:[0,o-.13*a,1.08*a],scale:[1.35,.95,.8]})),de(le(-.52*a,+a)),B=[0,.2*i,-.15*i*U[2]],z.push($.sphere(.05*i,e.fur,{at:[0,.2*i,-.17*i*U[2]]}));break;case`tern`:D.push($.sphere(a,e.light,{at:[0,o,0]},26)),D.push($.sphere(1.05*a,e.cap??Cm,{at:[0,o+.12*a,-.24*a],rot:[-.75,0,0],scale:[1.03,.8,1]},26)),D.push($.cone(.2*a,.75*a,e.dark,{at:[0,o-.16*a,1.22*a],rot:[Math.PI/2+.15,0,0],scale:[1,1,.8]})),M=[0,o-.36*a,.92*a],B=[0,.27*i,-.15*i],z.push($.sphere(.07*i,e.fur,{at:[0,.25*i,-.18*i],scale:[1,.7,1.2]}));for(let t of[-1,1])z.push($.cone(.035*i,.3*i,e.light,{at:[t*.045*i,.17*i,-.3*i],rot:[-(Math.PI/2+.6),t*.3,0]}));break;case`beaver`:{let t=$.sphere(1,e.fur,{},48),n=t.attributes.position,r=t.attributes.normal,s=new Y;for(let e=0;e<n.count;e++){let t=n.getX(e),i=n.getY(e),a=n.getZ(e),o=Math.exp(-((i+.36)**2)/.18),c=1+.17*o-.04*i,l=-.34*(i+.36)*o/.18-.04;n.setXYZ(e,t*c,i,a),s.set(t/c,i-t*t*l/c,a).normalize(),r.setXYZ(e,s.x,s.y,s.z)}D.push(t.scale(a,a,a).translate(0,o,0));for(let t of[-1,1]){let n=[t*.79*a,o+.67*a,-.04*a];D.push($.sphere(.21*a,e.fur,{at:n,scale:[1,1.07,.65]},26)),O.push($.sphere(.135*a,`#87563E`,{at:[n[0],n[1],.062*a],scale:[1,1.06,.32]},24)),O.push($.sphere(.26*a,e.light,{at:[t*.165*a,o-.175*a,.97*a],rot:[0,t*.23,t*.16],scale:[1.03,.85,.69]},32))}O.push($.sphere(.175*a,`#4D3329`,{at:[0,o-.036*a,1.115*a],scale:[1.08,.78,.74]},30)),O.push($.sphere(.032*a,`#D7B79C`,{at:[-.055*a,o+.018*a,1.224*a],scale:[1.45,.64,.38]})),M=[0,o-.29*a,.986*a];let c=$.sphere(1,`#512B2A`,{},36),l=c.attributes.position;for(let e=0;e<l.count;e++){let t=l.getX(e),n=l.getY(e);l.setXYZ(e,t*.34,n*.18+t*t*.17-.095,l.getZ(e)*.085)}c.computeVertexNormals(),A.push(c.scale(a,a,a).rotateX(.4)),A.push($.sphere(.09*a,`#C67B71`,{at:[0,-.193*a,-.017*a],rot:[.4,0,0],scale:[1.45,.47,.34]}));for(let e of[-1,1])O.push($.rbox(.122*a,.176*a,.06*a,.027*a,Dm,{at:[e*.064*a,o-.365*a,1.046*a],rot:[.3,e*.08,e*-.035]}));B=[0,.18*i,-.07*i*U[2]];let[u,d]=_u(i,B,e.dark);z.push(u),ae.push(d);break}case`moose`:D.push($.sphere(a,e.fur,{at:[0,o,0],scale:[.94,1.04,1]},26)),D.push($.sphere(a,e.fur,{at:[0,o-.2*a,.71*a],rot:[.46,0,0],scale:[.48,.43,.51]},24)),D.push($.sphere(a,e.light,{at:[0,o-.34*a,.87*a],rot:[.2,0,0],scale:[.6,.42,.55]},40)),de(le(-.5*a,1.392*a));for(let t of[-1,1]){O.push($.sphere(.085*a,e.dark,{at:[t*.255*a,o-.26*a,1.34*a],rot:[-.15,t*.52,-t*.2],scale:[.78,1.28,.36]}));let n=[0,-t*.18,-t*1.22];D.push($.sphere(a,e.fur,{at:[t*.93*a,o+.47*a,-.1*a],rot:n,scale:[.17,.33,.13]})),O.push($.sphere(a,e.ear??e.light,{at:[t*.96*a,o+.48*a,.01*a],rot:n,scale:[.1,.22,.055]})),D.push(hu(t,a,o))}for(let[t,n]of[[-.19,.85],[0,.46],[.15,-.14]])D.push($.sphere(.2*a,e.fur,{at:[t*a,o+.98*a,.27*a],rot:[.6,0,n],scale:[.45,1.42,.6]}));B=[0,.24*i,-.15*i*U[2]],z.push($.sphere(.04*i,e.fur,{at:[0,.24*i,-.17*i*U[2]]}));break;case`raccoon`:{let t=Du(e,r);D.push(...t.main),O.push(...t.plain),de(t.mouth),B=[0,.18*i,-.15*i*U[2]],z.push(ku(e,B));break}case`sea-otter`:case`otter`:{let t=lf(e,r,U,!m&&!e.extras?.some(e=>e===`cap`||e===`officer-cap`||e===`bun`||e===`sunhat`||e===`spare-hat`||e===`chef-hat`||e===`scrub-cap`));D.push(...t.outlined),O.push(...t.plain),M=t.mouth,A.push(...t.smile),B=[Cd.tail[0]*i,Cd.tail[1]*i,Cd.tail[2]*i*U[2]],z.push(m?Sd(e,B):Kd(e,U));break}case`pelican`:{let t=Vp(e,r);D.push(...t.main),O.push(...t.plain),N.push(...t.top),P.push(...t.topPlain),I.push(...t.jaw),L.push(...t.jawPlain),R=t.hinge,F=t.swing,M=t.mouth,B=[0,.3*i,-.2*i],z.push(...Bp(e,B));break}case`gecko`:{if(e.sculpted){let t=vp(e,r);D.push(...t.outlined),O.push(...t.plain),N.push(...t.top),P.push(...t.topPlain),I.push(...t.jaw),L.push(...t.jawPlain),R=t.hinge,F=t.swing,te=t.tongue,ne=t.tongueAt,M=t.mouth,B=[jf.tail[0]*i,jf.tail[1]*i,jf.tail[2]*i],z.push(_p(e));break}D.push($.sphere(a,e.fur,{at:[0,o,0],scale:[1.18,.9,1.08]},26)),D.push($.sphere(.6*a,e.light,{at:[0,o-.45*a,.5*a],scale:[1.3,.5,.8]}));for(let t of[-1,1])D.push($.sphere(.3*a,e.fur,{at:f(t*c,l+.06*a,-.12*a),rot:p(t*c),scale:[1,1,.6]})),O.push($.sphere(.03*a,Cm,{at:[t*.14*a,o-.05*a,1.06*a]}));let t=e.ear??`#FF9A3C`;for(let[e,n]of[[0,.78],[-.51,.65],[.52,.64],[-.78,.19],[.78,.14],[.1,.45]])O.push($.sphere(.09*a,t,{at:[e*a*1.12,o+n*a*.9,Math.sqrt(Math.max(.05,1-e*e-n*n))*a*1.05],scale:[1,1,.4]}));for(let[e,n]of[[.9,.4],[-.9,.42],[2.4,.36],[-2.4,.3],[3.14,.42],[.5,.28],[-.4,.24]])E.push($.sphere(.022*i,t,{at:[Math.sin(e)*.158*i*U[0],n*i,Math.cos(e)*.158*i*U[2]],scale:[1,1,.45]}));M=f(0,-.32*a,.02*a),A.push($.torus(.2*a,.02*a,Tm,{rot:[0,0,Math.PI]},Math.PI)),B=[0,.16*i,-.15*i*U[2]];for(let n=0;n<8;n++){let r=n/7;z.push($.sphere((.065-r*.04)*i,n%2?t:e.fur,{at:[Math.sin(r*2.2)*.12*i,(.1+Math.sin(r*Math.PI)*.08+r*.12)*i,(-.2-r*.32)*i*U[2]],scale:[1,.85,1.2]}))}break}case`hen`:D.push($.sphere(a,e.fur,{at:[0,o,0]},26)),D.push(...[-.22,0,.22].map((e,t)=>$.sphere((t===1?.26:.21)*a,km,{at:[0,o+(.95+(t===1?.08:0))*a,e*a+.12*a],scale:[.55,1,.9]}))),D.push($.cone(.17*a,.36*a,e.dark,{at:[0,o-.12*a,1.08*a],rot:[Math.PI/2,0,0],scale:[1.2,1,.8]})),D.push(...[-1,1].map(e=>$.sphere(.12*a,km,{at:[e*.07*a,o-.42*a,.9*a],scale:[.8,1.3,.7]}))),M=[0,o-.26*a,+a],B=[0,.32*i,-.18*i];for(let[t,n]of[-.6,-.2,.2,.6].entries())z.push($.sphere(.075*i,t%2?e.fur:e.light,{at:[Math.sin(n)*.08*i,.42*i,-.2*i],rot:[-.35,n,0],scale:[.45,1.5,.35]}));break;case`hornbill`:{let t=od(e,r,!!e.extras?.some(e=>e===`officer-cap`||e===`cap`));D.push(...t.main),O.push(...t.plain),N.push(...t.beakTop),P.push(...t.beakTopPlain),I.push(...t.jaw),L.push(...t.jawPlain),R=t.jawAt,M=t.mouth,F=e.open?{rest:[.03,.102],talk:[.07,.238]}:{rest:[0,0],talk:[.1,.34]},B=[Uu[0]*i,Uu[1]*i,Uu[2]*i],z.push(...td(e,B));break}}let fe=[...D,...O];e.hairdo&&Um(e.hairdo,r,D);for(let t of e.extras??[]){if(t===`round-glasses`&&h)D.push(...Cf(r,`#5FBFA0`,c/a,l/a));else if(C&&t===`glasses`){let e=`#E8A92A`,t=.34*a,n=o+l,r=1.25*a;for(let i of[-1,1]){D.push($.torus(t,.025*a,e,{at:[i*c,n,r]}));let o=1.035*a-c-t;D.push($.capsule(.02*a,Math.hypot(o,r),e).rotateX(-Math.PI/2).rotateY(-i*Math.atan2(o,r)).translate(i*(c+t+o/2),n,r/2))}D.push($.capsule(.023*a,2*Math.max(0,c-t),e,{at:[0,n,r],rot:[0,0,Math.PI/2]}))}else if(t===`glasses`||t===`round-glasses`){let e=t===`glasses`?`#E8A92A`:`#5FBFA0`,n=(t===`glasses`?.2:.26)*a*(C?Hp.glasses:1),r=S?.12:.06;for(let t of[-1,1])D.push($.torus(n,.03*a,e,{at:f(t*c,l,r*a),rot:[S?-.2:0,p(t*c)[1],0]}));D.push($.capsule(.025*a,c*2-n*2,e,{at:f(0,l+.03*a,(S?.08:r+.02)*a),rot:[0,0,Math.PI/2]}))}if(t===`mailbag`&&e.species===`hornbill`){let t=$u(e);T.push(...t.main),E.push(...t.plain),oe=t.strap}else if(t===`mailbag`){let e=`#C98A55`;T.push($.torus((v||_?.185:.168*H)*i,.013*i,e,{at:[0,.37*i,0],rot:[Math.PI/2,.75,0],scale:[1,1,U[2]]})),T.push($.rbox(.16*i,.13*i,.07*i,.02*i,e,{at:[-.2*i*H,.22*i,.04*i],rot:[0,-.5,0]})),T.push($.rbox(.165*i,.06*i,.075*i,.02*i,`#A86E44`,{at:[-.2*i*H,.27*i,.045*i],rot:[0,-.5,0]})),E.push($.box(.09*i,.05*i,.008*i,Om,{at:[-.21*i*H,.31*i,.03*i],rot:[0,-.5,.15]})),E.push($.box(.022*i,.022*i,.004*i,`#FF6FAE`,{at:[-.185*i*H,.325*i,.04*i],rot:[0,-.5,.15]}))}if(t===`bun`){let e=`#F4F0F6`;if(h){let t=Sf(r,e);D.push(...t.outlined),O.push(...t.plain)}else C?(D.push($.sphere(a,e,{at:[0,o+.38*a,-.16*a],scale:[1.025,.58,.95],rot:[-.32,0,0]},40)),D.push($.sphere(.325*a,e,{at:[0,o+1.105*a,-.32*a]},24)),D.push($.capsule(.035*a,.74*a,`#FF6FAE`,{at:[0,o+1.12*a,-.32*a],rot:[0,0,-1.25]})),O.push($.sphere(.08*a,`#FF9CC8`,{at:[.38*a,o+1.246*a,-.32*a]}))):(D.push($.sphere(a,e,{at:[0,o+.4*a,-.12*a],scale:[1.08,.7,1.04]},26)),D.push($.sphere(.34*a,e,{at:[0,o+1.08*a,-.3*a]},18)),D.push($.capsule(.035*a,.62*a,`#FF6FAE`,{at:[.05*a,o+1.12*a,-.3*a],rot:[0,0,1.25]})),O.push($.sphere(.08*a,`#FF9CC8`,{at:[.4*a,o+1.23*a,-.3*a]})))}if(t===`pakama`){let e=.255*i,t=.166*i*H;for(let n=0;n<30;n++)T.push($.torus(t,.026*i,n%2?`#B9404A`:`#E0645A`,{at:[0,e,0],rot:[Math.PI/2,0,n/30*Math.PI*2],scale:[1,1,.75]},Math.PI*2/30+.004));E.push($.torus(t+.02*i,.005*i,`#FFE3C8`,{at:[0,e,0],rot:[Math.PI/2,0,0]}));let n=-.07*i*H,r=Math.sqrt(Math.max(0,t*t-n*n))*U[2]+.02*i;T.push($.sphere(.038*i,`#E0645A`,{at:[n,e,r],scale:[1.2,1,.8]}));for(let[t,a]of[.25,-.2].entries()){let o=[n+(t?.035:-.03)*i,e-.075*i,r-.005*i];T.push($.rbox(.05*i,.11*i,.016*i,.008*i,t?`#B9404A`:`#E0645A`,{at:o,rot:[-.12,0,a]})),E.push($.box(.052*i,.012*i,.004*i,`#FFE3C8`,{at:[o[0]+Math.sin(-a)*-.02*i,o[1]-.025*i,o[2]+.01*i],rot:[-.12,0,a]}))}}if(t===`moustache`)for(let e of[-1,1])D.push($.capsule(.08*a,.24*a,`#F4EFF4`,{at:[e*.18*a,o-.33*a,.95*a],rot:[0,0,e*1.15]}));if(t===`cap`&&h){let t=mf(e,r);D.push(...t.outlined),O.push(...t.plain)}else if(t===`cap`){let t=e.species===`beaver`;D.push($.sphere(a,`#8FC9F5`,{at:[0,o+(t?.66:.46)*a,-.06*a],rot:[t?-.53:-.4,0,0],scale:[1.12,.72,1.06]})),D.push($.cyl(.5*a,.5*a,.06*a,`#6FB0E6`,{at:[0,o+.42*a,-1*a],rot:[.35,0,0],scale:[1,1,1.3]})),D.push($.box(.5*a,.08*a,.06*a,`#6FB0E6`,{at:[0,o+(t?.68:.55)*a,.86*a],rot:[-.55,0,0]}))}if(t===`officer-cap`&&D.push(...Af(a,o)),t===`scarf`&&e.species===`beaver`?(T.push($.torus(.15*i,.032*i,`#FF8FB8`,{at:[0,.521*i,0],rot:[1.71,0,0],scale:[1,1.1,1]})),T.push($.rbox(.065*i,.14*i,.025*i,.012*i,`#FF8FB8`,{at:[.038*i,.443*i,.157*i],rot:[-.15,.15,-.16]}))):t===`scarf`&&(T.push($.torus(.255*i,.05*i,`#FF8FB8`,{at:[0,.54*i,.02*i],rot:[Math.PI/2,0,0]},Math.PI*2)),T.push($.rbox(.09*i,.24*i,.04*i,.015*i,`#FF8FB8`,{at:[.12*i,.42*i,.27*i],rot:[.25,0,-.15]}))),t===`bib`&&T.push($.sphere(.2*i,`#A8DCFF`,{at:[0,.48*i,.2*i],scale:[1.1,.55,.45]})),t===`phone`){let e=[0,.42*i,.25*i*U[2]],t=-2.3,n=[t,0,0],r=[0,-Math.sin(t),Math.cos(t)];V.push($.rbox(.13*i,.21*i,.022*i,.016*i,`#6B5BA8`,{at:e,rot:n})),se.push($.rbox(.11*i,.18*i,.006*i,.012*i,`#BFE9FF`,{at:(t=>[e[0]+r[0]*t,e[1]+r[1]*t,e[2]+r[2]*t])(.012*i),rot:n}))}if(t===`cane`){let e=.017*i,t={x:-.065*i,y:-.125*i,z:.03*i},n=.04*i,r=[new Y(t.x-n,-s[1],t.z)];for(let e=0;e<=16;e++){let i=Math.PI-e/16*Math.PI*1.12;r.push(new Y(t.x+Math.cos(i)*n,t.y+Math.sin(i)*n,t.z))}let a=new Ce;for(let e=1;e<r.length;e++)a.add(new vt(r[e-1],r[e]));re.L.push(ec(new Ie(a,64,e,10,!1),`#B07A4A`,{},!0));let o=r[r.length-1];re.L.push($.sphere(e,`#B07A4A`,{at:[o.x,o.y,o.z]},12)),re.L.push($.cyl(e*1.15,e*1.25,.03*i,`#4A3F4F`,{at:[r[0].x,r[0].y+.012*i,r[0].z]}))}if(Nm(t)){let n=Im(t,r,e);if(h)for(let e of[...n.body,...n.bodyPlain])e.scale(1.16,1,1.2);D.push(...n.head),O.push(...n.headPlain),T.push(...n.body),E.push(...n.bodyPlain),re.L.push(...n.armL),re.R.push(...n.armR)}}let pe=new ot,me=new ot,he=new ot;he.position.y=ce;let ge=new ot,_e=new ot;ge.position.set(-s[0],s[1],s[2]),_e.position.set(s[0],s[1],s[2]),pe.add(cc((g?.3:.2*H)*i*1.3,t),me),me.add(oc(T,E,t),he,ge,_e),oe&&(me.add(ac(oe,t)),Us(oe,{bias:-Qu*i}));let ve=V.length?oc(V,se,t):null;ve&&me.add(ve);let ye=oc(D,O,t);he.add(ye);let be=new ot;be.position.y=o+l;let xe=Ql(be,{...n,lid:e.extras?.includes(`lids`)?e.light:void 0},fe,{x:c,y:o+l,size:u,R:a,lift:b?.009*a:void 0,yaw:b?e=>Math.sign(e)*jf.eyeYaw:e=>p(e)[1]*Ec.turn},t);xe&&he.add(xe),be.userData.eyeBox={size:u*n.height,x:c,z:f(c,l,d)[2]+.07*a};let Se=new ot,G=new ot;for(let e of[Se,G])e.position.set(...M);A.length&&Se.add(oc([],A,t)),G.add(oc([],[$.sphere(.17*a,Tm,{scale:[1.1,.9,.35]}),$.sphere(.09*a,Em,{at:[0,-.06*a,.03*a],scale:[1.3,.6,.5]})],t)),h&&(G.rotation.x=.42,G.position.z-=.025*a),S&&(G.rotation.x=.42),G.scale.setScalar(.001),G.visible=!1,e.species===`moose`&&(Se.rotation.x=G.rotation.x=.36),he.add(be,Se,G);let we;S&&e.open&&(we=e=>void(Se.scale.y=1+.45*e)),e.species===`beaver`&&(we=e=>{let t=Math.sqrt(e);if(Se.scale.set(1-.08*e,.86+.38*e,1),xe){let e=e=>Math.min(1,Math.abs(e.rotation.z)/2.3);eu(xe,0,(t*.022+e(ge)*.04)*a),eu(xe,1,(t*.016+e(_e)*.04)*a)}});let K,Te=null;if(R){let e=Wm(N,R,t,P),n=new ot;n.position.set(...R);for(let e of[...I,...L])e.translate(-R[0],-R[1],-R[2]);n.add(oc(I,L,t)),ne&&(Te=Wm([],ne,t,te),Te.position.set(ne[0]-R[0],ne[1]-R[1],ne[2]-R[2]),n.add(Te)),he.add(e,n),K={top:e,bottom:n,k:0,open(t){this.k=t,e.rotation.x=-(F.rest[0]+F.talk[0]*t),n.rotation.x=F.rest[1]+F.talk[1]*t}},K.open(0)}let Ee=null;j.length&&(Ee=Wm(j,e.species===`pony`?[0,o+.6*a,0]:[0,o+.5*a,-.6*a],t),he.add(Ee)),ge.add(oc(re.L,ie.L,t)),_e.add(oc(re.R,ie.R,t));let De=null;z.length&&(De=Wm(z,e.species===`unicorn`?[0,.29*i,-.15*i]:B,t,ae),me.add(De));let Oe=h||S?e=>{let t=Math.min(1,e/.16),n=(1+.12*Math.sin(t*Math.PI))*(1-(1-t)**3)*(1-Math.max(0,(e-.8)/.2)**2);_e.rotation.set(-.35*n,0,n*(1.72+Math.sin(e*Math.PI*7)*.3)),ge.rotation.z=-.14*n}:void 0,ke;if(b&&K){let e=K;ke=Sp({open:t=>e.open(t),jaw:e.bottom,tongue:Te,body:me,head:he,armL:ge,armR:_e,tail:De,eyes:be,brow:xe?(e,t)=>eu(xe,e,t):void 0,R:a})}return{root:pe,body:me,head:he,eyes:be,mouth:Se,talk:G,muzzle:ue?()=>au(he,ye.children[0],Se,G,a,e.open?`grin`:S?`pony`:`smile`,t):void 0,expression:we,speech:ke,wave:Oe,open:(!!e.open||e.smile===`teeth`)&&A.length>0&&!h,beak:K,armL:ge,armR:_e,tail:De,mane:Ee,height:i,radius:g?.3*i:h?Cd.radius*i*H:.16*i*H,phone:ve,face:{R:a,headY:o,mouth:M}}}function Hm(e,t,n,r,i,a){let o=new T().compose(new Y(...t),new ct().setFromEuler(new ee(...n)),new Y(1,1,1)),s=(e,t,n)=>{let r=new Y(e,t,n).applyMatrix4(o);return[r.x,r.y,r.z]},c=a*1.3;for(let t of[0,1]){let i=c+2.4+t*1.6;e.push($.sphere(r*.75,`#5FBF8A`,{at:s(Math.cos(i)*r*1.2,Math.sin(i)*r*1.2,.001),rot:[n[0],n[1],i],scale:[1.6,.6,.25]}))}for(let t=0;t<5;t++){let a=c+t/5*Math.PI*2;e.push($.sphere(r*.62,i,{at:s(Math.cos(a)*r*.62,Math.sin(a)*r*.62,.003),rot:n,scale:[1,1,.3]}))}e.push($.sphere(r*.3,`#FFE9A8`,{at:s(0,0,.006),rot:n,scale:[1,1,.3]}))}function Um(e,t,n){let{R:r,headY:i}=t,a=e.color;if(e.style===`long`)n.push(xd(a,t));else{n.push($.sphere(.92*r,a,{at:[0,i+.36*r,-.08*r],scale:[1.05,.68,1.06]},48));for(let[e,t,o,s]of[[0,.25,0,.35],[-.3,.3,-.35,.45],[.3,.3,.35,.45],[-.16,-.1,-.15,.05],[.16,-.1,.15,.05],[-.42,-.25,-.55,-.2],[.42,-.25,.55,-.2],[0,-.45,0,-.45],[-.12,.55,-.2,.9],[.14,.56,.25,.95]]){let c=Math.sqrt(Math.max(0,1-e*e-(t+.08)**2))*.68+.36;n.push($.cone(.17*r,.42*r,a,{at:[e*r,i+(c+.06)*r,t*r],rot:[s,0,-o]}))}}}function Wm(e,t,n,r=[]){let i=new ot;i.position.set(...t);for(let n of[...e,...r])n.translate(-t[0],-t[1],-t[2]);return i.add(oc(e,r,n)),i}var Gm={brow:0,slope:0,ask:0,lid:0,cheek:0,slant:0,shut:0,arc:0,wink:0,x:0,y:0,width:0,curl:0,jaw:0},Km={neutral:Gm,curious:{ask:.5,lid:-.1,cheek:.15,x:.08,y:.07,width:.105,curl:.03,jaw:.29},focused:{brow:-.16,slope:-.42,lid:.38,slant:-.36,cheek:.24,y:-.1,width:.14,curl:.01},worried:{brow:.07,slope:.51,lid:.56,slant:.48,cheek:.16,y:.04,width:.145,curl:-.078,jaw:.07},wince:{brow:-.22,slope:.42,shut:1,arc:-.22,slant:.32,width:.14,curl:-.095},surprised:{brow:.48,lid:-.23,y:.1,width:.114,jaw:.88},relieved:{brow:.04,slope:.11,shut:1,arc:-.35,width:.21,curl:.11,jaw:.04},delighted:{brow:.24,shut:1,arc:.53,width:.265,curl:.136,jaw:.97},wink:{ask:.41,cheek:.38,wink:1,arc:.39,width:.23,curl:.12,jaw:.49}},qm=Object.keys(Km),Jm=Object.keys(Gm),Ym=class{rig;drawEyes;drawMouth;pose={...Gm};goal={...Gm};amount=0;strength=0;constructor(e){this.rig=e,this.drawEyes=nu(e.eyes),this.drawMouth=e.muzzle?.()}set(e,t=1,n=0,r=0){let i=Km[e];this.strength=e===`neutral`?0:g(t);for(let e of Jm)this.goal[e]=(i[e]??0)*this.strength;this.goal.x=g(this.goal.x+n*.23,-.26,.26),this.goal.y=g(this.goal.y+r*.19,-.23,.23)}update(e,t=0,n=.5){let r=this.pose,i=h(e,29),a=h(e,17),o=h(e,12);for(let e of Jm){let t=e===`x`||e===`y`?i:e===`jaw`||e===`width`||e===`curl`?o:a;r[e]=Math.abs(r[e]-this.goal[e])<1e-4?this.goal[e]:_(r[e],this.goal[e],t)}this.amount=_(this.amount,this.strength,o),this.drawEyes?.(r);let{beak:s}=this.rig;s&&s.open(s.k+(1-s.k)*r.jaw*.63*(1-t)),this.drawMouth?.(r,this.amount,t,n)}},Xm=class{rig;nextBlink=.8+Math.random()*3;blink=-1;level=0;acting;voices;constructor(e,t){this.rig=e,this.voices=t===void 0?[]:typeof t==`string`?[t]:t}express(e,t=1,n=0,r=0){(this.acting||e!==`neutral`&&t||n||r)&&(this.acting??=new Ym(this.rig),this.acting.set(e,t,n,r))}update(e){let{eyes:t,mouth:r,talk:i,open:a}=this.rig;this.nextBlink-=e,this.nextBlink<=0&&(this.blink=0,this.nextBlink=Math.random()<.2?.25:2.2+Math.random()*3.5);let o=1;this.blink>=0&&(this.blink+=e/.16,o=1-.9*n(Math.min(1,this.blink)),this.blink>=1&&(this.blink=-1)),this.rig.blink?this.rig.blink(o):t.scale.y=o;let s=0,c=.5;for(let e of this.voices){let t=v(e);t>s&&(s=t,(this.rig.speech||this.acting)&&(c=u(e)))}this.level+=(s-this.level)*(1-Math.exp(-e*(s>this.level?30:14)));let l=this.level;if(this.rig.speech)this.rig.speech.update(e,l,c);else if(this.rig.beak)this.rig.beak.open(l);else if(this.rig.expression)r.visible=!0,i.visible=!1,this.rig.expression(l);else if(a)r.scale.set(1+.15*l,1+.9*l,1);else{let e=l>.04;i.visible=e,r.visible=!e,e&&i.scale.set(.55+.45*l,Math.min(1,.25+l),1)}this.acting?.update(e,l,c)}},Zm=`#2B2330`;function Qm(e){let t=e.eyes.userData.eyeBox;if(t)return t;let n=new et;e.eyes.traverse(e=>{let t=e.geometry;t&&(t.computeBoundingBox(),t.boundingBox&&n.union(t.boundingBox))});let r=(n.max.y-n.min.y)/2;return{size:r,x:Math.max(r*.9,n.max.x-r*.78),z:n.max.z}}function $m(e,t,n,r,i,a=1){let{size:o,x:s,z:c}=e,l=o*Math.max(.02,.47*n-.46);return{white:$.sphere(o*1.12*n,`#FFFFFF`,{at:[t*s,0,c-o*.42],scale:[.86,1,.42]}),dark:[$.sphere(o*.46*a,Zm,{at:[t*s+r*o,i*o,c+l],scale:[1,1,.35]},12),$.sphere(o*.14*Math.max(.5,a),`#FFFFFF`,{at:[t*s+(r-.06)*o,(i+.12)*o,c+l+o*.14]},8)]}}function eh(e,t,n){let r=Qm(t),{size:i,x:a,z:o}=r,s=new ot,c=[],l=(e,t,r=[],i=[])=>s.add(oc([e.white,t.white,...i],[...e.dark,...t.dark,...r],n)),u=t.face.mouth,d=()=>$.sphere(i*.5,`#FF7FA5`,{at:[u[0]-t.eyes.position.x,u[1]-t.eyes.position.y-i*.55,u[2]-t.eyes.position.z+i*.25],scale:[.8,1.15,.45]},10);if(e===`crossed`)l($m(r,-1,1,.44,-.3),$m(r,1,1,-.44,-.3));else if(e===`soaked`){let e=[-1.5,.2,1.6].map((e,t)=>$.sphere(i*.2,`#8FD3F7`,{at:[e*a*.8,i*(1.5-t*.22),o-i*.3],scale:[.75,1.3,.75]},8));l($m(r,-1,1.05,-.4,.38,.8),$m(r,1,1.05,-.3,-.42,.8),e,[d()])}else if(e===`dazzled`)l($m(r,-1,1.38,0,.04,.66),$m(r,1,1.38,0,.04,.66));else if(e===`dizzy`){let e=[-1,1].map(e=>$.sphere(i*1.2,`#FFFFFF`,{at:[e*a,0,o-i*.42],scale:[.86,1,.42]}));s.add(oc(e,[d()],n));for(let e of[-1,1]){let t=oc([],[$.torus(i*.62,i*.09,Zm,{},Math.PI*1.55),$.torus(i*.3,i*.09,Zm,{rot:[0,0,2.2]},Math.PI*1.6),$.sphere(i*.1,Zm,{scale:[1,1,.4]},8)],n);t.position.set(e*a,0,o+i*.06),t.scale.set(.86,1,1),s.add(t),c.push(t)}}else{let e=$m(r,-1,1.15,.1,.1,.9),t=$.torus(i*.55,i*.1,Zm,{at:[a,-i*.2,o],rot:[0,0,0]},Math.PI),c=[$.sphere(i*.62,`#FFE3F0`,{at:[a*1.25,i*1.1,o-i*.2]},10),$.sphere(i*.46,`#FFFFFF`,{at:[a*.7,i*1.3,o-i*.1]},10),$.sphere(i*.38,`#FFD0E4`,{at:[a*1.7,i*.7,o-i*.3]},10)];s.add(oc([e.white,...c],[...e.dark,t],n))}return s.position.copy(t.eyes.position),s.visible=!1,t.eyes.parent?.add(s),{root:s,spin:c}}function th(e,t){let n=new Map,r=null;return{show(i){if(i!==r){if(r&&(n.get(r).root.visible=!1),r=i,i){let r=n.get(i);r||n.set(i,r=eh(i,e,t)),r.root.visible=!0}e.eyes.visible=!i}},get face(){return r},update(e){if(r===`dizzy`)for(let t of n.get(`dizzy`).spin)t.rotation.z-=e*7}}}function nh(e,t){let n=th(e,t);return{on(e){n.show(e?`crossed`:null)},get crossed(){return n.face===`crossed`}}}export{Os as $,bc as A,nc as B,il as C,Yc as D,al as E,Sc as F,oc as G,Qs as H,gc as I,Ys as J,Zs as K,$ as L,Tc as M,Cc as N,zl as O,wc as P,Ws as Q,ec as R,Ql as S,$l as T,tc as U,rc as V,ac as W,Us as X,Is as Y,Js as Z,rl as _,qm as a,Es as at,Qc as b,Fm as c,fs as ct,Lm as d,eo as dt,js as et,zm as f,lo as ft,tl as g,Q as gt,vu as h,xa as ht,th as i,Cs as it,yc as j,ru as k,Rm as l,ns as lt,wf as m,ea as mt,nh as n,Ns as nt,Ym as o,ys as ot,Bm as p,oo as pt,Xs as q,Qm as r,As as rt,Pm as s,hs as st,Xm as t,Ps as tt,Vm as u,is as ut,$c as v,Kc as w,Mc as x,Dc as y,cc as z};
!function(){try{var e="undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof globalThis?globalThis:"undefined"!=typeof self?self:{};e._posthogReleaseId=e._posthogReleaseId||"01a27395-ea00-0000-6478-31b0ee29dc12";var n=(new e.Error).stack;n&&(e._posthogChunkIds=e._posthogChunkIds||{},e._posthogChunkIds[n]="0a768a9c-68fa-5548-a657-e8edb0b79113")}catch(e){}}();
import{$d as e,Bd as t,Bl as n,Fp as r,Hl as i,Ip as a,Lp as o,Pp as s,Qd as c,Vl as l,Vp as u,Wl as d,Zd as f,jf as p,kp as m,nf as h,zp as g}from"./index-BaxESsW9.js";import{$ as _,Ar as v,At as y,Bt as b,C as x,Ct as S,D as C,Dr as w,Dt as T,E,Er as D,Et as O,F as k,Fn as A,Fr as j,G as M,Gn as N,H as P,Ht as F,I,In as ee,Ir as te,J as ne,Jn as re,Kn as L,L as R,Ln as ie,Lr as z,M as ae,Mn as oe,Mr as se,Mt as B,N as V,Nn as ce,Nr as H,Nt as le,O as ue,Or as de,P as fe,Pr as pe,Pt as me,R as he,Rn as ge,Rr as _e,Rt as ve,S as ye,Sr as be,St as U,T as xe,Tr as Se,Tt as Ce,V as we,Vt as Te,W as Ee,Wn as De,Xt as Oe,Y as W,_ as ke,_r as Ae,_t as je,a as Me,ar as G,b as Ne,br as Pe,cr as K,d as q,dr as Fe,en as Ie,f as Le,fr as Re,g as ze,gr as Be,gt as Ve,h as He,ht as Ue,j as We,jn as Ge,jr as Ke,jt as qe,k as Je,kr as Ye,l as Xe,lr as Ze,mr as Qe,mt as $e,n as et,pt as tt,q as nt,qn as rt,qt as it,r as at,s as ot,sr as st,st as ct,t as lt,tn as ut,tr as dt,u as ft,ur as pt,ut as mt,v as ht,vr as gt,w as _t,wr as vt,wt as yt,x as bt,xr as J,xt,y as Y,yr as St,z as Ct,zn as wt,zr as Tt}from"./tune-CDQfEYLJ.js";var Et=u(g(),1);function Dt(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Ot(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var X={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},Z={common:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new U},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new U}},envmap:{envMap:{value:null},envMapRotation:{value:new U},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new U}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new U}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new U},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new U},normalScale:{value:new Pe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new U},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new U}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new U}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new U}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Y(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0},uvTransform:{value:new U}},sprite:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},center:{value:new Pe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new U},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0}}},kt={basic:{uniforms:j([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.fog]),vertexShader:X.meshbasic_vert,fragmentShader:X.meshbasic_frag},lambert:{uniforms:j([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new Y(0)},envMapIntensity:{value:1}}]),vertexShader:X.meshlambert_vert,fragmentShader:X.meshlambert_frag},phong:{uniforms:j([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new Y(0)},specular:{value:new Y(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:X.meshphong_vert,fragmentShader:X.meshphong_frag},standard:{uniforms:j([Z.common,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.roughnessmap,Z.metalnessmap,Z.fog,Z.lights,{emissive:{value:new Y(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag},toon:{uniforms:j([Z.common,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.gradientmap,Z.fog,Z.lights,{emissive:{value:new Y(0)}}]),vertexShader:X.meshtoon_vert,fragmentShader:X.meshtoon_frag},matcap:{uniforms:j([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,{matcap:{value:null}}]),vertexShader:X.meshmatcap_vert,fragmentShader:X.meshmatcap_frag},points:{uniforms:j([Z.points,Z.fog]),vertexShader:X.points_vert,fragmentShader:X.points_frag},dashed:{uniforms:j([Z.common,Z.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:X.linedashed_vert,fragmentShader:X.linedashed_frag},depth:{uniforms:j([Z.common,Z.displacementmap]),vertexShader:X.depth_vert,fragmentShader:X.depth_frag},normal:{uniforms:j([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,{opacity:{value:1}}]),vertexShader:X.meshnormal_vert,fragmentShader:X.meshnormal_frag},sprite:{uniforms:j([Z.sprite,Z.fog]),vertexShader:X.sprite_vert,fragmentShader:X.sprite_frag},background:{uniforms:{uvTransform:{value:new U},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:X.background_vert,fragmentShader:X.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new U}},vertexShader:X.backgroundCube_vert,fragmentShader:X.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:X.cube_vert,fragmentShader:X.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:X.equirect_vert,fragmentShader:X.equirect_frag},distance:{uniforms:j([Z.common,Z.displacementmap,{referencePosition:{value:new J},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:X.distance_vert,fragmentShader:X.distance_frag},shadow:{uniforms:j([Z.lights,Z.fog,{color:{value:new Y(0)},opacity:{value:1}}]),vertexShader:X.shadow_vert,fragmentShader:X.shadow_frag}};kt.physical={uniforms:j([kt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new U},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new U},clearcoatNormalScale:{value:new Pe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new U},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new U},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new U},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new U},sheen:{value:0},sheenColor:{value:new Y(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new U},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new U},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new U},transmissionSamplerSize:{value:new Pe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new U},attenuationDistance:{value:0},attenuationColor:{value:new Y(0)},specularColor:{value:new Y(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new U},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new U},anisotropyVector:{value:new Pe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new U}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag};var At={r:0,b:0,g:0},jt=new S,Mt=new U;Mt.set(-1,0,0,0,1,0,0,0,1);function Nt(e,t,n,r,i,a){let o=new Y(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new yt(new ft(1,1,1),new rt({name:`BackgroundCubeMaterial`,uniforms:w(kt.backgroundCube.uniforms),vertexShader:kt.backgroundCube.vertexShader,fragmentShader:kt.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(jt.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Mt),l.material.toneMapped=Ne.getTransfer(i.colorSpace)!==N,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new yt(new F(2,2),new rt({name:`BackgroundMaterial`,uniforms:w(kt.background.uniforms),vertexShader:kt.background.vertexShader,fragmentShader:kt.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Ne.getTransfer(i.colorSpace)!==N,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(At,H(e)),n.buffers.color.setClear(At.r,At.g,At.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function Pt(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function Ft(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function It(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(z(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&z(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&z(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function Lt(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Te,s=new U,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Rt=class extends Se{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new _t(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new ft(5,5,5),i=new rt({name:`CubemapFromEquirect`,uniforms:w(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new yt(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=tt),new ye(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},zt=256,Bt=3,Vt=20,Ht=256,Ut=16,Wt=3,Gt=new J,Kt=new Y,qt=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new ye(1,10,null),this._boxMesh=new yt(new ft(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Gt}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Kt));let h=new ye(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=en(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=$t(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(zt,Ke(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?zt:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Jt(e,!1,!1),n=Math.log2(e)-Bt;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Jt(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=en()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=$t()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Xt(),this._integrationMaterial=Zt());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/Ut);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-Wt)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(Ht*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Qt());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function Jt(e,t,n){return new Rt(e,{minFilter:$e,generateMipmaps:t,type:ne,colorSpace:Ve,depthBuffer:n})}function Yt(e,t,n){return new rt({name:e,uniforms:t,vertexShader:X.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Xt(){return Yt(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Ht}u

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
	`)}function Zt(){return Yt(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Ut}},`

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
	`)}function Qt(){return Yt(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Vt}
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
	`)}function $t(){return Yt(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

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
	`)}function en(){return Yt(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function tn(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new Rt(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new qt(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new qt(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function nn(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&_e(`WebGLRenderer: `+e+` extension not supported.`),t}}}function rn(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?pt:Ze)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function an(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function on(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:v(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function sn(e,t,n){let r=new WeakMap,i=new be;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new ue(h,p,m,u);g.type=P,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new Pe(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function cn(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var ln={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function un(e,t,n,r,i,a){let o=new Se(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new Le;u.setAttribute(`position`,new we([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new we([0,2,0,0,2,0],2));let d=new ce({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new yt(u,d),p=new ve(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new Se(t,n,{type:ne,depthBuffer:!1,stencilBuffer:!1}),c=new Se(t,n,{type:ne,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new V(t,n),a===!0&&(l.format=ae,l.type=Qe)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},Ne.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=ln[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var dn=new G,fn=new V(1,1),pn=new x(1),mn=new ue,hn=new C,gn=new _t,_n=[],vn=[],yn=new Float32Array(16),bn=new Float32Array(9),xn=new Float32Array(4);function Sn(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=_n[i];if(a===void 0&&(a=new Float32Array(i),_n[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function Cn(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function wn(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Tn(e,t){let n=vn[t];n===void 0&&(n=new Int32Array(t),vn[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function En(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Dn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Cn(n,t))return;e.uniform2fv(this.addr,t),wn(n,t)}}function On(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(Cn(n,t))return;e.uniform3fv(this.addr,t),wn(n,t)}}function kn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Cn(n,t))return;e.uniform4fv(this.addr,t),wn(n,t)}}function An(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Cn(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),wn(n,t)}else{if(Cn(n,r))return;xn.set(r),e.uniformMatrix2fv(this.addr,!1,xn),wn(n,r)}}function jn(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Cn(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),wn(n,t)}else{if(Cn(n,r))return;bn.set(r),e.uniformMatrix3fv(this.addr,!1,bn),wn(n,r)}}function Mn(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Cn(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),wn(n,t)}else{if(Cn(n,r))return;yn.set(r),e.uniformMatrix4fv(this.addr,!1,yn),wn(n,r)}}function Nn(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Pn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Cn(n,t))return;e.uniform2iv(this.addr,t),wn(n,t)}}function Fn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Cn(n,t))return;e.uniform3iv(this.addr,t),wn(n,t)}}function In(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Cn(n,t))return;e.uniform4iv(this.addr,t),wn(n,t)}}function Ln(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Rn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Cn(n,t))return;e.uniform2uiv(this.addr,t),wn(n,t)}}function zn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Cn(n,t))return;e.uniform3uiv(this.addr,t),wn(n,t)}}function Bn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Cn(n,t))return;e.uniform4uiv(this.addr,t),wn(n,t)}}function Vn(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Hn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?Vn(fn):dn,n.setTexture2D(t||a,i)}function Un(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||hn,i)}function Wn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?Vn(pn):gn,n.setTextureCube(t||a,i)}function Gn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||mn,i)}function Kn(e){switch(e){case 5126:return En;case 35664:return Dn;case 35665:return On;case 35666:return kn;case 35674:return An;case 35675:return jn;case 35676:return Mn;case 5124:case 35670:return Nn;case 35667:case 35671:return Pn;case 35668:case 35672:return Fn;case 35669:case 35673:return In;case 5125:return Ln;case 36294:return Rn;case 36295:return zn;case 36296:return Bn;case 35678:case 36198:case 36298:case 36306:case 35682:return Hn;case 35679:case 36299:case 36307:return Un;case 35680:case 36300:case 36308:case 36293:return Wn;case 36289:case 36303:case 36311:case 36292:return Gn}}function qn(e,t){e.uniform1fv(this.addr,t)}function Jn(e,t){let n=Sn(t,this.size,2);e.uniform2fv(this.addr,n)}function Yn(e,t){let n=Sn(t,this.size,3);e.uniform3fv(this.addr,n)}function Xn(e,t){let n=Sn(t,this.size,4);e.uniform4fv(this.addr,n)}function Zn(e,t){let n=Sn(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Qn(e,t){let n=Sn(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function $n(e,t){let n=Sn(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function er(e,t){e.uniform1iv(this.addr,t)}function tr(e,t){e.uniform2iv(this.addr,t)}function nr(e,t){e.uniform3iv(this.addr,t)}function rr(e,t){e.uniform4iv(this.addr,t)}function ir(e,t){e.uniform1uiv(this.addr,t)}function ar(e,t){e.uniform2uiv(this.addr,t)}function or(e,t){e.uniform3uiv(this.addr,t)}function sr(e,t){e.uniform4uiv(this.addr,t)}function cr(e,t,n){let r=this.cache,i=t.length,a=Tn(n,i);Cn(r,a)||(e.uniform1iv(this.addr,a),wn(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Vn(fn):dn;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function lr(e,t,n){let r=this.cache,i=t.length,a=Tn(n,i);Cn(r,a)||(e.uniform1iv(this.addr,a),wn(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||hn,a[e])}function ur(e,t,n){let r=this.cache,i=t.length,a=Tn(n,i);Cn(r,a)||(e.uniform1iv(this.addr,a),wn(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?Vn(pn):gn;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function dr(e,t,n){let r=this.cache,i=t.length,a=Tn(n,i);Cn(r,a)||(e.uniform1iv(this.addr,a),wn(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||mn,a[e])}function fr(e){switch(e){case 5126:return qn;case 35664:return Jn;case 35665:return Yn;case 35666:return Xn;case 35674:return Zn;case 35675:return Qn;case 35676:return $n;case 5124:case 35670:return er;case 35667:case 35671:return tr;case 35668:case 35672:return nr;case 35669:case 35673:return rr;case 5125:return ir;case 36294:return ar;case 36295:return or;case 36296:return sr;case 35678:case 36198:case 36298:case 36306:case 35682:return cr;case 35679:case 36299:case 36307:return lr;case 35680:case 36300:case 36308:case 36293:return ur;case 36289:case 36303:case 36311:case 36292:return dr}}var pr=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Kn(t.type)}},mr=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=fr(t.type)}},hr=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},gr=/(\w+)(\])?(\[|\.)?/g;function _r(e,t){e.seq.push(t),e.map[t.id]=t}function vr(e,t,n){let r=e.name,i=r.length;for(gr.lastIndex=0;;){let a=gr.exec(r),o=gr.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){_r(n,l===void 0?new pr(s,e,t):new mr(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new hr(s),_r(n,e)),n=e}}}var yr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);vr(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function br(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var xr=37297,Sr=0;function Cr(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var wr=new U;function Tr(e){Ne._getMatrix(wr,Ne.workingColorSpace,e);let t=`mat3( ${wr.elements.map(e=>e.toFixed(4))} )`;switch(Ne.getTransfer(e)){case je:return[t,`LinearTransferOETF`];case N:return[t,`sRGBTransferOETF`];default:return z(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Er(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+Cr(e.getShaderSource(t),r)}return i}function Dr(e,t){let n=Tr(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var Or={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function kr(e,t){let n=Or[t];return n===void 0?(z(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var Ar=new J;function jr(){return Ne.getLuminanceCoefficients(Ar),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${Ar.x.toFixed(4)}, ${Ar.y.toFixed(4)}, ${Ar.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Mr(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(Fr).join(`
`)}function Nr(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Pr(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function Fr(e){return e!==``}function Ir(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Lr(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Rr=/^[ \t]*#include +<([\w\d./]+)>/gm;function zr(e){return e.replace(Rr,Br)}function Br(e,t){let n=X[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return zr(n)}var Vr=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Hr(e){return e.replace(Vr,Ur)}function Ur(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Wr(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}var Gr={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Kr(e){return Gr[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var qr={302:`ENVMAP_MODE_REFRACTION`};function Jr(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:qr[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Yr={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Xr(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Yr[e.combine]||`ENVMAP_BLENDING_NONE`}function Zr(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Kr(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=Jr(n),d=Xr(n),f=Mr(n),p=Nr(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Fr).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Fr).join(`
`),g.length>0&&(g+=`
`)):(h=[Wr(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(Fr).join(`
`),g=[Wr(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:X.tonemapping_pars_fragment,n.toneMapping===0?``:kr(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,X.colorspace_pars_fragment,Dr(`linearToOutputTexel`,n.outputColorSpace),jr(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(Fr).join(`
`)),o=zr(o),o=Ir(o,n),o=Lr(o,n),s=zr(s),s=Ir(s,n),s=Lr(s,n),o=Hr(o),s=Hr(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let y=_+h+o,b=_+g+s,x=br(i,i.VERTEX_SHADER,y),S=br(i,i.FRAGMENT_SHADER,b);i.attachShader(m,x),i.attachShader(m,S),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(x)||``,a=i.getShaderInfoLog(S)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,x,S);else{let e=Er(i,x,`vertex`),n=Er(i,S,`fragment`);v(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):z(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(x),i.deleteShader(S),w=new yr(i,m),T=Pr(i,m)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(m,xr)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Sr++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=x,this.fragmentShader=S,this}var Qr=0,$r=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new ei(e),t.set(e,n)),n}},ei=class{constructor(e){this.id=Qr++,this.code=e,this.usedTimes=0}};function ti(e){return e===1030||e===37490||e===36285}function ni(e,t,n,r,i,a){let o=new ct,s=new $r,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&z(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=kt[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,P=!!i.map,F=!!i.matcap,I=!!b,ee=I&&b.isPMREMTexture===!0,te=!!i.aoMap,ne=!!i.lightMap,re=!!i.bumpMap&&i.wireframe===!1,L=!!i.normalMap,R=!!i.displacementMap,ie=!!i.emissiveMap,ae=!!i.metalnessMap,oe=!!i.roughnessMap,se=i.anisotropy>0,B=i.clearcoat>0,V=i.diffuseRoughness>0,ce=i.dispersion>0,H=i.retroreflectivity>0,le=i.iridescence>0,ue=i.sheen>0,de=i.transmission>0,fe=se&&!!i.anisotropyMap,pe=B&&!!i.clearcoatMap,me=B&&!!i.clearcoatNormalMap,he=B&&!!i.clearcoatRoughnessMap,ge=V&&!!i.diffuseRoughnessMap,_e=le&&!!i.iridescenceMap,ve=le&&!!i.iridescenceThicknessMap,ye=ue&&!!i.sheenColorMap,be=ue&&!!i.sheenRoughnessMap,U=!!i.specularMap,xe=!!i.specularColorMap,Se=!!i.specularIntensityMap,Ce=de&&!!i.transmissionMap,we=de&&!!i.thicknessMap,Te=!!i.gradientMap,Ee=!!i.alphaMap,De=i.alphaTest>0,Oe=!!i.alphaHash,W=!!i.extensions,ke=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(ke=e.toneMapping);let Ae=ee?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,je={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Ne.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:P,matcap:F,envMap:I,envMapMode:I&&b.mapping,envMapPMREM:ee,envMapMaxLod:ee?Ae.length-1:null,envMapSize:ee?Ae[0].width:null,aoMap:te,lightMap:ne,bumpMap:re,normalMap:L,displacementMap:R,emissiveMap:ie,normalMapObjectSpace:L&&i.normalMapType===1,normalMapTangentSpace:L&&i.normalMapType===0,packedNormalMap:L&&i.normalMapType===0&&ti(i.normalMap.format),metalnessMap:ae,roughnessMap:oe,anisotropy:se,anisotropyMap:fe,clearcoat:B,clearcoatMap:pe,clearcoatNormalMap:me,clearcoatRoughnessMap:he,diffuseRoughness:V,diffuseRoughnessMap:ge,dispersion:ce,retroreflection:H,iridescence:le,iridescenceMap:_e,iridescenceThicknessMap:ve,sheen:ue,sheenColorMap:ye,sheenRoughnessMap:be,specularMap:U,specularColorMap:xe,specularIntensityMap:Se,transmission:de,transmissionMap:Ce,thicknessMap:we,gradientMap:Te,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Ee,alphaTest:De,alphaHash:Oe,combine:i.combine,mapUv:P&&p(i.map.channel),aoMapUv:te&&p(i.aoMap.channel),lightMapUv:ne&&p(i.lightMap.channel),bumpMapUv:re&&p(i.bumpMap.channel),normalMapUv:L&&p(i.normalMap.channel),displacementMapUv:R&&p(i.displacementMap.channel),emissiveMapUv:ie&&p(i.emissiveMap.channel),metalnessMapUv:ae&&p(i.metalnessMap.channel),roughnessMapUv:oe&&p(i.roughnessMap.channel),anisotropyMapUv:fe&&p(i.anisotropyMap.channel),clearcoatMapUv:pe&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:me&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:he&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ge&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:_e&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:ve&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:ye&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:be&&p(i.sheenRoughnessMap.channel),specularMapUv:U&&p(i.specularMap.channel),specularColorMapUv:xe&&p(i.specularColorMap.channel),specularIntensityMapUv:Se&&p(i.specularIntensityMap.channel),transmissionMapUv:Ce&&p(i.transmissionMap.channel),thicknessMapUv:we&&p(i.thicknessMap.channel),alphaMapUv:Ee&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(L||se),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(P||Ee),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&L===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:ke,decodeVideoTexture:P&&i.map.isVideoTexture===!0&&Ne.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ie&&i.emissiveMap.isVideoTexture===!0&&Ne.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:W&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(W&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return je.vertexUv1s=c.has(1),je.vertexUv2s=c.has(2),je.vertexUv3s=c.has(3),c.clear(),je}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=kt[t];n=Fe.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new Zr(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function ri(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function ii(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function ai(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function oi(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||ii),r.length>1&&r.sort(t||ai),i.length>1&&i.sort(t||ai)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function si(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new oi,e.set(t,[i])):n>=r.length?(i=new oi,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function ci(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new J,color:new Y};break;case`SpotLight`:n={position:new J,direction:new J,color:new Y,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new J,color:new Y,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new J,skyColor:new Y,groundColor:new Y};break;case`RectAreaLight`:n={color:new Y,position:new J,halfWidth:new J,halfHeight:new J}}return e[t.id]=n,n}}}function li(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pe};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pe,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var ui=0;function di(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function fi(e){let t=new ci,n=li(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new J);let i=new J,a=new S,o=new S;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(di);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Z.LTC_FLOAT_1,r.rectAreaLTC2=Z.LTC_FLOAT_2):(r.rectAreaLTC1=Z.LTC_HALF_1,r.rectAreaLTC2=Z.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=ui++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function pi(e){let t=new fi(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function mi(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new pi(e),t.set(n,[a])):r>=i.length?(a=new pi(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var hi=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,gi=`uniform sampler2D shadow_pass;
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
}`,_i=[new J(1,0,0),new J(-1,0,0),new J(0,1,0),new J(0,-1,0),new J(0,0,1),new J(0,0,-1)],vi=[new J(0,-1,0),new J(0,-1,0),new J(0,0,1),new J(0,0,-1),new J(0,-1,0),new J(0,-1,0)],yi=new S,bi=new J,xi=new J;function Si(e,t,n){let r=new Ee,i=new Pe,a=new Pe,o=new be,s=new O,c=new T,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new rt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Pe},radius:{value:4}},vertexShader:hi,fragmentShader:gi}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new Le;m.setAttribute(`position`,new q(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new yt(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(z(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){z(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){z(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new Se(i.x,i.y,{format:Ge,type:ne,minFilter:tt,magFilter:tt,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new V(i.x,i.y,P),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=We,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=B,d.map.depthTexture.magFilter=B}else l.isPointLight?(d.map=new Rt(i.x),d.map.depthTexture=new x(i.x,Be)):(d.map=new Se(i.x,i.y),d.map.depthTexture=new V(i.x,i.y,Be)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=We,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=tt,d.map.depthTexture.magFilter=tt):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=B,d.map.depthTexture.magFilter=B);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),bi.setFromMatrixPosition(l.matrixWorld),e.position.copy(bi),xi.copy(e.position),xi.add(_i[t]),e.up.copy(vi[t]),e.lookAt(xi),e.updateMatrixWorld(),n.makeTranslation(-bi.x,-bi.y,-bi.z),yi.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(yi,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new Se(i.x,i.y,{format:Ge,type:ne}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,S)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function S(e){e.target.removeEventListener(`dispose`,S);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function Ci(e,t){function n(){let t=!1,n=new be,r=null,i=new be(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ae(e.DEPTH_TEST):oe(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=ge[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ae(e.STENCIL_TEST):oe(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,y=null,b=null,x=null,S=null,C=null,w=null,T=new Y(0,0,0),E=0,D=!1,O=null,k=null,A=null,j=null,M=null,N=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),P=!1,F=0,I=e.getParameter(e.VERSION);I.indexOf(`WebGL`)===-1?I.indexOf(`OpenGL ES`)!==-1&&(F=parseFloat(/^OpenGL ES (\d)/.exec(I)[1]),P=F>=2):(F=parseFloat(/^WebGL (\d)/.exec(I)[1]),P=F>=1);let ee=null,te={},ne=e.getParameter(e.SCISSOR_BOX),re=e.getParameter(e.VIEWPORT),L=new be().fromArray(ne),R=new be().fromArray(re);function ie(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let z={};z[e.TEXTURE_2D]=ie(e.TEXTURE_2D,e.TEXTURE_2D,1),z[e.TEXTURE_CUBE_MAP]=ie(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),z[e.TEXTURE_2D_ARRAY]=ie(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),z[e.TEXTURE_3D]=ie(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),ae(e.DEPTH_TEST),o.setFunc(3),de(!1),fe(1),ae(e.CULL_FACE),le(0);function ae(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function oe(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function se(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function B(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function V(t){return h!==t&&(e.useProgram(t),h=t,!0)}let ce={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ce[103]=e.MIN,ce[104]=e.MAX;let H={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function le(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(oe(e.BLEND),g=!1);else if(g===!1&&(ae(e.BLEND),g=!0),t!==5){if(t!==_||u!==D){if((y!==100||S!==100)&&(e.blendEquation(e.FUNC_ADD),y=100,S=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:v(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:v(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:v(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:v(`WebGLState: Invalid blending: `,t)}b=null,x=null,C=null,w=null,T.set(0,0,0),E=0,_=t,D=u}}else a||=n,o||=r,s||=i,(n!==y||a!==S)&&(e.blendEquationSeparate(ce[n],ce[a]),y=n,S=a),(r!==b||i!==x||o!==C||s!==w)&&(e.blendFuncSeparate(H[r],H[i],H[o],H[s]),b=r,x=i,C=o,w=s),(c.equals(T)===!1||l!==E)&&(e.blendColor(c.r,c.g,c.b,l),T.copy(c),E=l),_=t,D=!1}function ue(t,n){t.side===2?oe(e.CULL_FACE):ae(e.CULL_FACE);let r=t.side===1;n&&(r=!r),de(r),t.blending===1&&t.transparent===!1?le(0):le(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),me(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ae(e.SAMPLE_ALPHA_TO_COVERAGE):oe(e.SAMPLE_ALPHA_TO_COVERAGE)}function de(t){O!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),O=t)}function fe(t){t===0?oe(e.CULL_FACE):(ae(e.CULL_FACE),t!==k&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),k=t}function pe(t){t!==A&&(P&&e.lineWidth(t),A=t)}function me(t,n,r){t?(ae(e.POLYGON_OFFSET_FILL),(j!==n||M!==r)&&(j=n,M=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):oe(e.POLYGON_OFFSET_FILL)}function he(t){t?ae(e.SCISSOR_TEST):oe(e.SCISSOR_TEST)}function _e(t){t===void 0&&(t=e.TEXTURE0+N-1),ee!==t&&(e.activeTexture(t),ee=t)}function ve(t,n,r){r===void 0&&(r=ee===null?e.TEXTURE0+N-1:ee);let i=te[r];i===void 0&&(i={type:void 0,texture:void 0},te[r]=i),(i.type!==t||i.texture!==n)&&(ee!==r&&(e.activeTexture(r),ee=r),e.bindTexture(t,n||z[t]),i.type=t,i.texture=n)}function ye(){let t=te[ee];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function U(){try{e.compressedTexImage2D(...arguments)}catch(e){v(`WebGLState:`,e)}}function xe(){try{e.compressedTexImage3D(...arguments)}catch(e){v(`WebGLState:`,e)}}function Se(){try{e.texSubImage2D(...arguments)}catch(e){v(`WebGLState:`,e)}}function Ce(){try{e.texSubImage3D(...arguments)}catch(e){v(`WebGLState:`,e)}}function we(){try{e.compressedTexSubImage2D(...arguments)}catch(e){v(`WebGLState:`,e)}}function Te(){try{e.compressedTexSubImage3D(...arguments)}catch(e){v(`WebGLState:`,e)}}function Ee(){try{e.texStorage2D(...arguments)}catch(e){v(`WebGLState:`,e)}}function De(){try{e.texStorage3D(...arguments)}catch(e){v(`WebGLState:`,e)}}function Oe(){try{e.texImage2D(...arguments)}catch(e){v(`WebGLState:`,e)}}function W(){try{e.texImage3D(...arguments)}catch(e){v(`WebGLState:`,e)}}function ke(t){return d[t]===void 0?e.getParameter(t):d[t]}function Ae(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function je(t){L.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),L.copy(t))}function Me(t){R.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),R.copy(t))}function G(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Ne(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function Pe(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},ee=null,te={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,y=null,b=null,x=null,S=null,C=null,w=null,T=new Y(0,0,0),E=0,D=!1,O=null,k=null,A=null,j=null,M=null,L.set(0,0,e.canvas.width,e.canvas.height),R.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:ae,disable:oe,bindFramebuffer:se,drawBuffers:B,useProgram:V,setBlending:le,setMaterial:ue,setFlipSided:de,setCullFace:fe,setLineWidth:pe,setPolygonOffset:me,setScissorTest:he,activeTexture:_e,bindTexture:ve,unbindTexture:ye,compressedTexImage2D:U,compressedTexImage3D:xe,texImage2D:Oe,texImage3D:W,pixelStorei:Ae,getParameter:ke,updateUBOMapping:G,uniformBlockBinding:Ne,texStorage2D:Ee,texStorage3D:De,texSubImage2D:Se,texSubImage3D:Ce,compressedTexSubImage2D:we,compressedTexSubImage3D:Te,scissor:je,viewport:Me,reset:Pe}}function wi(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Pe,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):Ye(`canvas`)}function y(e,t,n){let r=1,i=U(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),z(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&z(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function b(e){return e.generateMipmaps}function x(t){e.generateMipmap(t)}function S(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function C(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];z(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||z(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?je:Ne.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function w(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,z(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function T(e,t){return b(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function E(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function D(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function O(e){A(e.target)}function k(e){j(e.target)}function A(e){e.removeEventListener(`dispose`,O),D(e),M(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function j(e){e.removeEventListener(`dispose`,k),D(e),P(e)}function M(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&N(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function N(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function P(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&A(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let F=0;function I(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function ee(t,i){let a=r.get(t);if(t.isVideoTexture&&ye(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)z(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)z(`WebGLRenderer: Texture marked for update but image is incomplete`);else{H(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function te(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?ue(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let ne={[ie]:e.REPEAT,[ht]:e.CLAMP_TO_EDGE,[qe]:e.MIRRORED_REPEAT},re={[B]:e.NEAREST,[me]:e.NEAREST_MIPMAP_NEAREST,[le]:e.NEAREST_MIPMAP_LINEAR,[tt]:e.LINEAR,[Ue]:e.LINEAR_MIPMAP_NEAREST,[$e]:e.LINEAR_MIPMAP_LINEAR},L={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function R(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&z(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,ne[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ne[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ne[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,re[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,re[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,L[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function oe(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,O),E(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=I(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&N(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function V(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ce(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=V(n.start,r.width,4),c=V(t.start,r.width,4);n.start<=i+1&&a===c&&V(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function H(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=oe(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=Ne.getPrimaries(Ne.workingColorSpace),r=o.colorSpace===``?null:Ne.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=y(o.image,!1,i.maxTextureSize);t=be(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=C(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);R(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,v=f.__version===void 0||l===!0,S=u.dataReady,E=T(o,t);if(o.isDepthTexture)m=w(o.format===ae,o.type),v&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&v&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?S&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(v&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),S&&ce(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&v&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(S){if(o.layerUpdates.size>0){let t=se(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?S&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&v&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?S&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?S&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(v&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),S){if(o.layerUpdates.size>0){let i=se(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(v&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),S&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(v){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&v){let t=U(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?S&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(v){let r=U(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}S&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);b(o)&&o.mipmapsAutoUpdate===!0&&x(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ue(t,o,s){if(o.image.length!==6)return;let c=oe(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=Ne.getPrimaries(Ne.workingColorSpace),r=o.colorSpace===``?null:Ne.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=y(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=be(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),v=C(o.internalFormat,g,_,o.normalized,o.colorSpace),S=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=T(o,h);R(e.TEXTURE_CUBE_MAP,o);let k;if(o.isDepthTexture){if(v=w(o.format===ae,o.type),E){if(S)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,h.width,h.height,0,g,_,null)}}else if(f){S&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,v,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?S?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,g,_,i.data):g===null?z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):S?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,S&&E){k.length>0&&O++;let t=U(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,v,t.width,t.height)}for(let t=0;t<6;t++)if(p){S?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;S?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,i.width,i.height,0,g,_,i.data)}}else{S?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];S?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,g,_,i.image[t])}}}b(o)&&o.mipmapsAutoUpdate===!0&&x(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function de(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=C(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),ve(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,_e(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function fe(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=w(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;ve(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,_e(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,_e(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=C(o.internalFormat,c,l,o.normalized,o.colorSpace);ve(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,_e(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,_e(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function pe(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?te(i.depthTexture,0):ee(i.depthTexture,0);let u=c.__webglTexture,d=_e(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)ve(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)ve(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function he(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)pe(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?pe(i.__webglFramebuffer[0],t,0):pe(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),fe(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),fe(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let ge=[];function _e(e){return Math.min(i.maxSamples,e.samples)}function ve(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function ye(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function be(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Ne.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&z(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):v(`WebGLTextures: Unsupported texture color space:`,n)),t}function U(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=F;return e>=i.maxTextures&&z(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),F+=1,e},this.resetTextureUnits=function(){F=0},this.getTextureUnits=function(){return F},this.setTextureUnits=function(e){F=e},this.setTexture2D=ee,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?H(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?H(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=te,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&de(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&he(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,k),E(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&ve(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=C(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=_e(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),fe(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),R(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)de(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else de(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);b(i)?x(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),R(c,a),de(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),b(a)&&x(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),R(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)de(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else de(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);b(i)?x(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&he(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(b(a)&&a.mipmapsAutoUpdate===!0){let t=S(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),x(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(ve(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(ge.length=0,ge.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&ge.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ge))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=he,this.setupFrameBufferTexture=de,this.useMultisampledRTT=ve,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?j(t):A(t))}m.clear(),d.clear()}}function Ti(e,t){function n(n,r=``){let i,a=Ne.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var Ei=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Di=`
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

}`,Oi=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new he(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new rt({vertexShader:Ei,fragmentShader:Di,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new yt(new F(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ki=class extends R{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new Oi,g={},_=t.getContextAttributes(),v=null,y=null,x=[],S=[],C=new Pe,w=null,T=null,E=new b;E.viewport=new be;let O=new b;O.viewport=new be;let k=[E,O],A=new ot,j=null,M=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=x[e];return t===void 0&&(t=new D,x[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=x[e];return t===void 0&&(t=new D,x[e]=t),t.getGripSpace()},this.getHand=function(e){let t=x[e];return t===void 0&&(t=new D,x[e]=t),t.getHandSpace()};function N(e){let t=S.indexOf(e.inputSource);if(t===-1)return;let n=x[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function P(){r.removeEventListener(`select`,N),r.removeEventListener(`selectstart`,N),r.removeEventListener(`selectend`,N),r.removeEventListener(`squeeze`,N),r.removeEventListener(`squeezestart`,N),r.removeEventListener(`squeezeend`,N),r.removeEventListener(`end`,P),r.removeEventListener(`inputsourceschange`,F);for(let e=0;e<x.length;e++){let t=S[e];t!==null&&(S[e]=null,x[e].disconnect(t))}j=null,M=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,re.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(C.width,C.height,!1),T!==null){let e=T.camera;e.fov=T.fov,e.zoom=T.zoom,e.updateProjectionMatrix(),T=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&z(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&z(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,N),r.addEventListener(`selectstart`,N),r.addEventListener(`selectend`,N),r.addEventListener(`squeeze`,N),r.addEventListener(`squeezestart`,N),r.addEventListener(`squeezeend`,N),r.addEventListener(`end`,P),r.addEventListener(`inputsourceschange`,F),_.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(C),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?ae:We,a=_.stencil?Qe:Be);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new Se(d.textureWidth,d.textureHeight,{format:Ie,type:Re,depthTexture:new V(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Se(f.framebufferWidth,f.framebufferHeight,{format:Ie,type:Re,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),re.setContext(r),re.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function F(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=S.indexOf(n);r>=0&&(S[r]=null,x[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=S.indexOf(n);if(r===-1){for(let e=0;e<x.length;e++)if(e>=S.length){S.push(n),r=e;break}else if(S[e]===null){S[e]=n,r=e;break}if(r===-1)break}let i=x[r];i&&i.connect(n)}}function I(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),A.near=O.near=E.near=t,A.far=O.far=E.far=n,(j!==A.near||M!==A.far)&&(r.updateRenderState({depthNear:A.near,depthFar:A.far}),j=A.near,M=A.far),A.layers.mask=e.layers.mask|6,E.layers.mask=A.layers.mask&-5,O.layers.mask=A.layers.mask&-3;let i=e.parent,a=A.cameras;I(A,i);for(let e=0;e<a.length;e++)I(a[e],i);A.projectionMatrix.copy(E.projectionMatrix),A.projectionMatrixInverse.copy(E.projectionMatrixInverse),T===null&&e.isPerspectiveCamera&&(T={camera:e,fov:e.fov,zoom:e.zoom}),ee(e,A,i)};function ee(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=Oe*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return A},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(A)},this.getCameraTexture=function(e){return g[e]};let te=null;function ne(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==A.cameras.length&&(A.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=k[n];o===void 0&&(o=new b,o.layers.enable(n),o.viewport=new be,k[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(A.matrix.copy(o.matrix),A.matrix.decompose(A.position,A.quaternion,A.scale)),i===!0&&A.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new he,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<x.length;e++){let t=S[e],n=x[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}te&&te(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let re=new Dt;re.setAnimationLoop(ne),this.setAnimationLoop=function(e){te=e},this.dispose=function(){}}},Ai=new S,ji=new U;ji.set(-1,0,0,0,1,0,0,0,1);function Mi(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,H(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(Ai.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(ji),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function Ni(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=h(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?z(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):z(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var Pi=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Fi=null;function Ii(){return Fi===null&&(Fi=new Je(Pi,16,16,Ge,ne),Fi.name=`DFG_LUT`,Fi.minFilter=tt,Fi.magFilter=tt,Fi.wrapS=ht,Fi.wrapT=ht,Fi.generateMipmaps=!1,Fi.needsUpdate=!0),Fi}var Li=class{constructor(e={}){let{canvas:t=de(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Re}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([ut,oe,ee]),g=new Set([Re,Be,St,Qe,Ae,gt]),_=new Uint32Array(4),y=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[]},x=null,C=null,w=[],T=[],E=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let D=this,O=!1,k=null,A=null,j=null,N=null;this._outputColorSpace=De;let P=0,F=0,I=null,re=-1,L=null,R=new be,ie=new be,ae=null,se=new Y(0),B=0,V=t.width,ce=t.height,H=1,le=null,ue=null,fe=new be(0,0,V,ce),me=new be(0,0,V,ce),he=!1,ge=new Ee,_e=new M,ve=!1,ye=!1,U=new S,xe=new J,Ce=new be,we={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Te=!1;function Oe(){return I===null?H:1}let W=n;function ke(e,n){return t.getContext(e,n)}let je,Me,G,Pe,K,q,Fe,Ie,Le,ze,Ve,He,Ue,We,Ge,Ke,qe,Je,Ye,Xe,Ze,et,tt;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,it,!1),t.addEventListener(`webglcontextrestored`,at,!1),t.addEventListener(`webglcontextcreationerror`,ot,!1),W===null){let t=`webgl2`;if(W=ke(t,e),W===null)throw ke(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}nt()}catch(e){throw t.removeEventListener(`webglcontextlost`,it,!1),t.removeEventListener(`webglcontextrestored`,at,!1),t.removeEventListener(`webglcontextcreationerror`,ot,!1),v(`WebGLRenderer: `+e.message),e}function nt(){je=new nn(W),je.init(),Ze=new Ti(W,je),Me=new It(W,je,e,Ze),G=new Ci(W,je),Me.reversedDepthBuffer&&d&&G.buffers.depth.setReversed(!0),A=W.createFramebuffer(),j=W.createFramebuffer(),N=W.createFramebuffer(),Pe=new on(W),K=new ri,q=new wi(W,je,G,K,Me,Ze,Pe),Fe=new tn(D),Ie=new Ot(W),et=new Pt(W,Ie),Le=new rn(W,Ie,Pe,et),ze=new cn(W,Le,Ie,et,Pe),Je=new sn(W,Me,q),Ge=new Lt(K),Ve=new ni(D,Fe,je,Me,et,Ge),He=new Mi(D,K),Ue=new si,We=new mi(je),qe=new Nt(D,Fe,G,ze,p,s),Ke=new Si(D,ze,Me),tt=new Ni(W,Pe,Me,G),Ye=new Ft(W,je,Pe),Xe=new an(W,je,Pe),Pe.programs=Ve.programs,D.capabilities=Me,D.extensions=je,D.properties=K,D.renderLists=Ue,D.shadowMap=Ke,D.state=G,D.info=Pe}m!==1009&&(E=new un(m,t.width,t.height,o,r,i));let rt=new ki(D,W);this.xr=rt,this.getContext=function(){return W},this.getContextAttributes=function(){return W.getContextAttributes()},this.forceContextLoss=function(){let e=je.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=je.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(e){e!==void 0&&(H=e,this.setSize(V,ce,!1))},this.getSize=function(e){return e.set(V,ce)},this.setSize=function(e,n,r=!0){rt.isPresenting?z(`WebGLRenderer: Can't change size while VR device is presenting.`):(V=e,ce=n,t.width=Math.floor(e*H),t.height=Math.floor(n*H),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),E!==null&&E.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(V*H,ce*H).floor()},this.setDrawingBufferSize=function(e,n,r){V=e,ce=n,H=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)v(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){z(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}E.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(R)},this.getViewport=function(e){return e.copy(fe)},this.setViewport=function(e,t,n,r){e.isVector4?fe.set(e.x,e.y,e.z,e.w):fe.set(e,t,n,r),G.viewport(R.copy(fe).multiplyScalar(Oe()).round())},this.getScissor=function(e){return e.copy(me)},this.setScissor=function(e,t,n,r){e.isVector4?me.set(e.x,e.y,e.z,e.w):me.set(e,t,n,r),G.scissor(ie.copy(me).multiplyScalar(Oe()).round())},this.getScissorTest=function(){return he},this.setScissorTest=function(e){G.setScissorTest(he=e)},this.setOpaqueSort=function(e){le=e},this.setTransparentSort=function(e){ue=e},this.getClearColor=function(e){return e.copy(qe.getClearColor())},this.setClearColor=function(){qe.setClearColor(...arguments)},this.getClearAlpha=function(){return qe.getClearAlpha()},this.setClearAlpha=function(){qe.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(I!==null){let t=I.texture.format;e=h.has(t)}if(e){let e=I.texture.type,t=g.has(e),n=qe.getClearColor(),r=qe.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,W.clearBufferuiv(W.COLOR,0,_)):(y[0]=i,y[1]=a,y[2]=o,y[3]=r,W.clearBufferiv(W.COLOR,0,y))}else r|=W.COLOR_BUFFER_BIT}t&&(r|=W.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=W.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&W.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),k=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,it,!1),t.removeEventListener(`webglcontextrestored`,at,!1),t.removeEventListener(`webglcontextcreationerror`,ot,!1),qe.dispose(),Ue.dispose(),We.dispose(),q.dispose(),K.dispose(),Fe.dispose(),ze.dispose(),Le.dispose(),et.dispose(),tt.dispose(),Ve.dispose(),rt.dispose(),rt.removeEventListener(`sessionstart`,mt),rt.removeEventListener(`sessionend`,ht),_t.stop()};function it(e){e.preventDefault(),pe(`WebGLRenderer: Context Lost.`),O=!0}function at(){pe(`WebGLRenderer: Context Restored.`),O=!1;let e=Pe.autoReset,t=Ke.enabled,n=Ke.autoUpdate,r=Ke.needsUpdate,i=Ke.type;nt(),Pe.autoReset=e,Ke.enabled=t,Ke.autoUpdate=n,Ke.needsUpdate=r,Ke.type=i}function ot(e){v(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function st(e){let t=e.target;t.removeEventListener(`dispose`,st),ct(t)}function ct(e){lt(e),K.remove(e)}function lt(e){let t=K.get(e).programs;t!==void 0&&(t.forEach(function(e){Ve.releaseProgram(e)}),e.isShaderMaterial&&Ve.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=we);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=At(e,t,n,r,i);G.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Le.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;et.setup(i,r,s,n,c);let h,g=Ye;if(c!==null&&(h=Ie.get(c),g=Xe,g.setIndex(h)),i.isMesh)r.wireframe===!0?(G.setLineWidth(r.wireframeLinewidth*Oe()),g.setMode(W.LINES)):g.setMode(W.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),G.setLineWidth(e*Oe()),i.isLineSegments?g.setMode(W.LINES):i.isLineLoop?g.setMode(W.LINE_LOOP):g.setMode(W.LINE_STRIP)}else i.isPoints?g.setMode(W.POINTS):i.isSprite&&g.setMode(W.TRIANGLES);if(i.isBatchedMesh){if(je.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Ie.get(c).bytesPerElement:1,o=K.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(W,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function dt(e,t,n,r){k!==null&&e.isNodeMaterial&&k.setObject(r,e),ve===!0&&Ge.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Et(e,t,r),e.side=0,e.needsUpdate=!0,Et(e,t,r),e.side=2):Et(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),k!==null&&k.renderStart(e,t,n),C=We.get(n),C.init(t),T.push(C),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(C.pushLight(e),e.castShadow&&C.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(C.pushLight(e),e.castShadow&&C.pushShadow(e))}),C.setupLights(),k!==null&&k.updateLights(C.state.lightsArray),ye=this.localClippingEnabled,ve=Ge.init(this.clippingPlanes,ye),ve===!0&&Ge.setGlobalState(this.clippingPlanes,t),k!==null&&Ke.render(C.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];dt(o,n,t,e),r.add(o)}else dt(i,n,t,e),r.add(i)}}),C=T.pop(),k!==null&&k.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=K.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}je.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let ft=null;function pt(e){ft&&ft(e)}function mt(){_t.stop()}function ht(){_t.start()}let _t=new Dt;_t.setAnimationLoop(pt),typeof self<`u`&&_t.setContext(self),this.setAnimationLoop=function(e){ft=e,rt.setAnimationLoop(e),e===null?_t.stop():_t.start()},rt.addEventListener(`sessionstart`,mt),rt.addEventListener(`sessionend`,ht),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){v(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(O===!0)return;k!==null&&k.renderStart(e,t);let n=rt.enabled===!0&&rt.isPresenting===!0,r=E!==null&&(I===null||n)&&E.begin(D,I);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),rt.enabled===!0&&rt.isPresenting===!0&&(E===null||E.isCompositing()===!1)&&(rt.cameraAutoUpdate===!0&&rt.updateCamera(t),t=rt.getCamera()),e.isScene===!0&&e.onBeforeRender(D,e,t,I),C=We.get(e,T.length),C.init(t),C.state.textureUnits=q.getTextureUnits(),T.push(C),U.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?_e.setFromArrayCamera(t):ge.setFromProjectionMatrix(U,vt,t.reversedDepth),ye=this.localClippingEnabled,ve=Ge.init(this.clippingPlanes,ye),x=Ue.get(e,w.length),x.init(),w.push(x),this.info.render.frame++,rt.enabled===!0&&rt.isPresenting===!0){let e=D.xr.getDepthSensingMesh();e!==null&&yt(e,t,-1/0,D.sortObjects)}yt(e,t,0,D.sortObjects),x.finish(),k!==null&&k.updateLights(C.state.lightsArray),D.sortObjects===!0&&x.sort(le,ue),Te=rt.enabled===!1||rt.isPresenting===!1||rt.hasDepthSensing()===!1,Te&&qe.addToRenderList(x,e),this.info.autoReset===!0&&this.info.reset(),ve===!0&&Ge.beginShadows();let i=C.state.shadowsArray;if(Ke.render(i,e,t),ve===!0&&Ge.endShadows(),(r&&E.hasRenderPass())===!1){let n=x.opaque,r=x.transmissive;if(C.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)xt(n,r,e,i[t]);Te&&qe.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];bt(x,e,n,n.viewport)}}else r.length>0&&xt(n,r,e,t),Te&&qe.render(e),bt(x,e,t)}I!==null&&F===0&&(q.updateMultisampleRenderTarget(I),q.updateRenderTargetMipmap(I)),r&&E.end(D),e.isScene===!0&&e.onAfterRender(D,e,t),et.resetDefaultState(),re=-1,L=null,T.pop(),T.length>0?(C=T[T.length-1],q.setTextureUnits(C.state.textureUnits),ve===!0&&Ge.setGlobalState(D.clippingPlanes,C.state.camera)):C=null,w.pop(),x=w.length>0?w[w.length-1]:null,k!==null&&k.renderEnd()};function yt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)C.pushLight(e),e.castShadow&&C.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?_e:ge;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&Ce.setFromMatrixPosition(e.matrixWorld).applyMatrix4(U);let i=ze.update(e),a=e.material;a.visible&&x.push(e,i,a,n,Ce.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?_e:ge;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=ze.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Ce.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Ce.copy(e.boundingSphere.center)),Ce.applyMatrix4(e.matrixWorld).applyMatrix4(U)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&x.push(e,i,c,n,Ce.z,s,t)}}else a.visible&&x.push(e,i,a,n,Ce.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)yt(i[e],t,n,r)}function bt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;C.setupLightsView(n),ve===!0&&Ge.setGlobalState(D.clippingPlanes,n),r&&G.viewport(R.copy(r)),i.length>0&&Ct(i,t,n),a.length>0&&Ct(a,t,n),o.length>0&&Ct(o,t,n),G.buffers.depth.setTest(!0),G.buffers.depth.setMask(!0),G.buffers.color.setMask(!0),G.setPolygonOffset(!1)}function xt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(C.state.transmissionRenderTarget[r.id]===void 0){let e=je.has(`EXT_color_buffer_half_float`)||je.has(`EXT_color_buffer_float`);C.state.transmissionRenderTarget[r.id]=new Se(1,1,{generateMipmaps:!0,type:e?ne:Re,minFilter:$e,samples:Math.max(4,Me.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ne.workingColorSpace})}let a=C.state.transmissionRenderTarget[r.id],o=r.viewport||R;a.setSize(o.z*D.transmissionResolutionScale,o.w*D.transmissionResolutionScale);let s=D.getRenderTarget(),c=D.getActiveCubeFace(),l=D.getActiveMipmapLevel();D.setRenderTarget(a),D.getClearColor(se),B=D.getClearAlpha(),B<1&&D.setClearColor(0xffffff,.5),D.clear(),Te&&qe.render(n);let u=D.toneMapping;D.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),C.setupLightsView(r),ve===!0&&Ge.setGlobalState(D.clippingPlanes,r),Ct(e,n,r),q.updateMultisampleRenderTarget(a),q.updateRenderTargetMipmap(a),je.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,wt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(q.updateMultisampleRenderTarget(a),q.updateRenderTargetMipmap(a))}D.setRenderTarget(s,c,l),D.setClearColor(se,B),d!==void 0&&(r.viewport=d),D.toneMapping=u}function Ct(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&wt(o,t,n,s,l,c)}}function wt(e,t,n,r,i,a){k!==null&&i.isNodeMaterial&&k.setObject(e,i),e.onBeforeRender(D,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(D,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,D.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,D.renderBufferDirect(n,t,r,i,e,a),i.side=2):D.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(D,t,n,r,i,a)}function Tt(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function Et(e,t,n){t.isScene!==!0&&(t=we);let r=K.get(e),i=C.state.lights,a=C.state.shadowsArray,o=i.state.version,s=Ve.getParameters(e,i.state,a,t,n,C.state.lightProbeGridArray),c=Ve.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Fe.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,st),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return kt(e,s),d}else s.uniforms=Ve.getUniforms(e),k!==null&&e.isNodeMaterial&&k.build(e,n,s),e.onBeforeCompile(s,D),d=Ve.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Ge.uniform),kt(e,s),r.needsLights=Mt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=Tt(C.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function X(e,t,n,r,i){let a=K.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=Et(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function Z(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=yr.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function kt(e,t){let n=K.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function At(e,t,n,r,i){t.isScene!==!0&&(t=we),q.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=I===null?D.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:Ne.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Fe.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(h=D.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=K.get(r),y=C.state.lights;if(ve===!0&&(ye===!0||e!==L)){let t=e===L&&r.id===re;Ge.setState(r,e,t)}let x=!1,S=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?x=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Ge.numPlanes||v.numIntersection!==Ge.numIntersection)?x=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===Tt(C.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(S=!0):x=!0:x=!0:(x=!0,v.__version=r.version);let w=v.currentProgram;(x===!0||S===!0)&&(w=S===!0?X(r,t,i,s,h):Et(r,t,i),k&&r.isNodeMaterial&&k.onUpdateProgram(r,w,v));let T=!1,E=!1,O=!1,A=w.getUniforms(),j=v.uniforms;if(G.useProgram(w.program)&&(T=!0,E=!0,O=!0),r.id!==re&&(re=r.id,E=!0),T||L!==e){G.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(W,`projectionMatrix`,e.projectionMatrix),A.setValue(W,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(W,xe.setFromMatrixPosition(e.matrixWorld)),Me.logarithmicDepthBuffer&&A.setValue(W,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(W,`isOrthographic`,e.isOrthographicCamera===!0),L!==e&&(L=e,E=!0,O=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&A.setValue(W,`sunShadowMap`,y.state.sunShadowMap,q),y.state.directionalShadowMap.length>0&&A.setValue(W,`directionalShadowMap`,y.state.directionalShadowMap,q),y.state.spotShadowMap.length>0&&A.setValue(W,`spotShadowMap`,y.state.spotShadowMap,q),y.state.pointShadowMap.length>0&&A.setValue(W,`pointShadowMap`,y.state.pointShadowMap,q)),i.isSkinnedMesh){A.setOptional(W,i,`bindMatrix`),A.setOptional(W,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(W,`boneTexture`,e.boneTexture,q))}i.isBatchedMesh&&(A.setOptional(W,i,`batchingTexture`),A.setValue(W,`batchingTexture`,i._matricesTexture,q),A.setOptional(W,i,`batchingIdTexture`),A.setValue(W,`batchingIdTexture`,i._indirectTexture,q),A.setOptional(W,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(W,`batchingColorTexture`,i._colorsTexture,q));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&Je.update(i,n,w),(E||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(W,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=Ii()),E){if(A.setValue(W,`toneMappingExposure`,D.toneMappingExposure),v.needsLights&&jt(j,O),a&&r.fog===!0&&He.refreshFogUniforms(j,a),He.refreshMaterialUniforms(j,r,H,ce,C.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=b,t=0;for(let n of C.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}yr.upload(W,Z(v),j,q)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(yr.upload(W,Z(v),j,q),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(W,`center`,i.center),A.setValue(W,`modelViewMatrix`,i.modelViewMatrix),A.setValue(W,`normalMatrix`,i.normalMatrix),A.setValue(W,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];tt.update(n,w),tt.bind(n,w)}}return w}function jt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Mt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return P},this.getActiveMipmapLevel=function(){return F},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(e,t,n){let r=K.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),K.get(e.texture).__webglTexture=t,K.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=K.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){I=e,P=t,F=n;let r=null,i=!1,a=!1;if(e){let o=K.get(e);if(o.__useDefaultFramebuffer!==void 0){G.bindFramebuffer(W.FRAMEBUFFER,o.__webglFramebuffer),R.copy(e.viewport),ie.copy(e.scissor),ae=e.scissorTest,G.viewport(R),G.scissor(ie),G.setScissorTest(ae),re=-1;return}if(o.__webglFramebuffer===void 0)q.setupRenderTarget(e);else if(o.__hasExternalTextures)q.rebindTextures(e,K.get(e.texture).__webglTexture,K.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&K.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);q.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=K.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&q.useMultisampledRTT(e)===!1?K.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,R.copy(e.viewport),ie.copy(e.scissor),ae=e.scissorTest}else R.copy(fe).multiplyScalar(H).floor(),ie.copy(me).multiplyScalar(H).floor(),ae=he;if(n!==0&&(r=A),G.bindFramebuffer(W.FRAMEBUFFER,r)&&G.drawBuffers(e,r),G.viewport(R),G.scissor(ie),G.setScissorTest(ae),i){let r=K.get(e.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=K.get(e.textures[t]);W.framebufferTextureLayer(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=K.get(e.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,t.__webglTexture,n)}re=-1};function Rt(e){let t=K.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Me.textureFormatReadable(e.format),t.__typeReadable=Me.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){v(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=K.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){G.bindFramebuffer(W.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+s);let u=Rt(o);if(u.__formatReadable===!1){v(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){v(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&W.readPixels(t,n,r,i,Ze.convert(c),Ze.convert(l),a)}finally{let e=I===null?null:K.get(I).__webglFramebuffer;G.bindFramebuffer(W.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=K.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){G.bindFramebuffer(W.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+s);let d=Rt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=W.createBuffer();W.bindBuffer(W.PIXEL_PACK_BUFFER,f),W.bufferData(W.PIXEL_PACK_BUFFER,a.byteLength,W.STREAM_READ),W.readPixels(t,n,r,i,Ze.convert(l),Ze.convert(u),0),W.bindBuffer(W.PIXEL_PACK_BUFFER,null);let p=I===null?null:K.get(I).__webglFramebuffer;G.bindFramebuffer(W.FRAMEBUFFER,p);let m=W.fenceSync(W.SYNC_GPU_COMMANDS_COMPLETE,0);return W.flush(),await te(W,m,4),W.bindBuffer(W.PIXEL_PACK_BUFFER,f),W.getBufferSubData(W.PIXEL_PACK_BUFFER,0,a),W.bindBuffer(W.PIXEL_PACK_BUFFER,null),W.deleteBuffer(f),W.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;q.setTexture2D(e,0),W.copyTexSubImage2D(W.TEXTURE_2D,n,0,0,o,s,i,a),G.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=Ze.convert(t.format),_=Ze.convert(t.type),v;t.isData3DTexture?(q.setTexture3D(t,0),v=W.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(q.setTexture2DArray(t,0),v=W.TEXTURE_2D_ARRAY):(q.setTexture2D(t,0),v=W.TEXTURE_2D),G.activeTexture(W.TEXTURE0),G.pixelStorei(W.UNPACK_FLIP_Y_WEBGL,t.flipY),G.pixelStorei(W.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),G.pixelStorei(W.UNPACK_ALIGNMENT,t.unpackAlignment);let y=G.getParameter(W.UNPACK_ROW_LENGTH),b=G.getParameter(W.UNPACK_IMAGE_HEIGHT),x=G.getParameter(W.UNPACK_SKIP_PIXELS),S=G.getParameter(W.UNPACK_SKIP_ROWS),C=G.getParameter(W.UNPACK_SKIP_IMAGES);G.pixelStorei(W.UNPACK_ROW_LENGTH,h.width),G.pixelStorei(W.UNPACK_IMAGE_HEIGHT,h.height),G.pixelStorei(W.UNPACK_SKIP_PIXELS,l),G.pixelStorei(W.UNPACK_SKIP_ROWS,u),G.pixelStorei(W.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=K.get(e),r=K.get(t),h=K.get(n.__renderTarget),g=K.get(r.__renderTarget);G.bindFramebuffer(W.READ_FRAMEBUFFER,h.__webglFramebuffer),G.bindFramebuffer(W.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,K.get(e).__webglTexture,i,d+n),W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,K.get(t).__webglTexture,a,m+n)),W.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,W.DEPTH_BUFFER_BIT,W.NEAREST);G.bindFramebuffer(W.READ_FRAMEBUFFER,null),G.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||K.has(e)){let n=K.get(e),r=K.get(t);G.bindFramebuffer(W.READ_FRAMEBUFFER,j),G.bindFramebuffer(W.DRAW_FRAMEBUFFER,N);for(let e=0;e<c;e++)w?W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):W.framebufferTexture2D(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,n.__webglTexture,i),T?W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):W.framebufferTexture2D(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,r.__webglTexture,a),i===0?T?W.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):W.copyTexSubImage2D(v,a,f,p,l,u,o,s):W.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,W.COLOR_BUFFER_BIT,W.NEAREST);G.bindFramebuffer(W.READ_FRAMEBUFFER,null),G.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?W.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?W.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):W.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?W.texSubImage2D(W.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?W.compressedTexSubImage2D(W.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):W.texSubImage2D(W.TEXTURE_2D,a,f,p,o,s,g,_,h);G.pixelStorei(W.UNPACK_ROW_LENGTH,y),G.pixelStorei(W.UNPACK_IMAGE_HEIGHT,b),G.pixelStorei(W.UNPACK_SKIP_PIXELS,x),G.pixelStorei(W.UNPACK_SKIP_ROWS,S),G.pixelStorei(W.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&W.generateMipmap(v),G.unbindTexture()},this.initRenderTarget=function(e){K.get(e).__webglFramebuffer===void 0&&q.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?q.setTextureCube(e,0):e.isData3DTexture?q.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?q.setTexture2DArray(e,0):q.setTexture2D(e,0),G.unbindTexture()},this.resetState=function(){P=0,F=0,I=null,G.reset(),et.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return vt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ne._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ne._getUnpackColorSpace()}},Ri=30,zi=6,Bi=4,Vi=2,Hi=3e3,Ui=500,Wi=class{host;gl;waiting=[];timer=0;since=Ri;touched=NaN;tapped=!1;down=new Set;lifted=-1/0;constructor(e,t){this.host=t,this.gl=e.getContext(),t.addEventListener(`pointerdown`,this.onDown,{capture:!0,passive:!0}),t.addEventListener(`pointermove`,this.onMove,{capture:!0,passive:!0}),addEventListener(`pointerup`,this.onUp,{capture:!0,passive:!0}),addEventListener(`pointercancel`,this.onUp,{capture:!0,passive:!0})}onDown=e=>{this.down.add(e.pointerId),this.tapped=!0,this.mark(e)};onMove=e=>{this.down.has(e.pointerId)&&this.mark(e)};onUp=e=>{this.down.delete(e.pointerId)&&(this.lifted=performance.now(),this.tapped=!0,this.mark(e))};mark(e){let t=performance.now()-e.timeStamp;isNaN(this.touched)&&t>=0&&t<Hi&&(this.touched=e.timeStamp)}touchedSince(e){return this.down.size>0||this.lifted+Ui>e}drawn(e){let{touched:t,tapped:n,gl:r}=this;if(this.forget(),this.since++,!(this.since>=Ri||!isNaN(t)&&(n||this.since>=zi))||this.waiting.length>=Bi)return;let i=r.fenceSync(r.SYNC_GPU_COMMANDS_COMPLETE,0);i&&(this.since=0,this.waiting.push({sync:i,at:performance.now(),touch:t,sink:e}),this.timer||=window.setTimeout(this.poll,Vi))}forget(){this.touched=NaN,this.tapped=!1}poll=()=>{let{gl:e,waiting:t}=this;for(this.timer=0;t.length;){let n=t[0],r=e.clientWaitSync(n.sync,e.SYNC_FLUSH_COMMANDS_BIT,0),i=performance.now(),a=r===e.ALREADY_SIGNALED||r===e.CONDITION_SATISFIED;if(!a&&r!==e.WAIT_FAILED&&i-n.at<Hi)break;a&&n.sink.delay(i-n.at,isNaN(n.touch)?void 0:i-n.touch),e.deleteSync(n.sync),t.shift()}t.length&&(this.timer=window.setTimeout(this.poll,Vi))};drop(){clearTimeout(this.timer),this.timer=0;for(let e of this.waiting)this.gl.deleteSync(e.sync);this.waiting.length=0,this.down.clear(),this.forget()}dispose(){this.drop(),this.host.removeEventListener(`pointerdown`,this.onDown,{capture:!0}),this.host.removeEventListener(`pointermove`,this.onMove,{capture:!0}),removeEventListener(`pointerup`,this.onUp,{capture:!0}),removeEventListener(`pointercancel`,this.onUp,{capture:!0})}},Gi={calls:0,tris:0};function Ki(e){let{shadowMap:t,info:n}=e,r=t.render.bind(t);t.render=(...e)=>{let{calls:t,triangles:i}=n.render;r(...e),n.autoReset&&(Gi.calls+=n.render.calls-t,Gi.tris+=n.render.triangles-i)}}function qi(){let e={...Gi};return Gi.calls=Gi.tris=0,e}var Ji=`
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
`,Yi=`
#include <colorspace_fragment>
vec3 softPixel = linearToOutputTexel(vec4(softLight + totalEmissiveRadiance, 1.0)).rgb;
gl_FragColor.rgb = mix(saturate(softPixel), saturate(gl_FragColor.rgb), 0.60);
`,Xi=`packDepthToRGBA( fragCoordZ )`,Zi=X.shadowmap_pars_fragment.replace(`unpackRGBAToDepth( texture2D( depths, uv ) )`,`texture2D( depths, uv ).r`),Qi=kt.depth.fragmentShader.includes(Xi)&&Zi!==X.shadowmap_pars_fragment,$i=e=>Qi&&e.extensions.has(`EXT_color_buffer_float`),ea=(e,t)=>{$i(t)&&(e.fragmentShader=e.fragmentShader.replace(Xi,`vec4( fragCoordZ )`))},ta=(e,t,n,r,i,a)=>{a.onBeforeCompile=ea;let o=i.userData.steepIndices;o!==void 0&&a.side===1&&r.matrixWorld.elements[9]>Math.SQRT1_2&&i.setDrawRange(0,o)},na={value:!1},ra=new J(5,10,7),ia={value:ra.clone()},aa=new WeakSet;function oa(e){if(aa.has(e))return;aa.add(e);let t=e.onBeforeCompile,n=e.customProgramCacheKey();e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.uniforms.uBoard=na,n.uniforms.uSoftSun=ia,$i(r)&&(n.fragmentShader=n.fragmentShader.replace(`#include <shadowmap_pars_fragment>`,Zi)),n.fragmentShader=n.fragmentShader.replace(`#include <lights_toon_pars_fragment>`,Ji).replace(`#include <colorspace_fragment>`,Yi)},e.customProgramCacheKey=()=>n+`|daylight`,e.needsUpdate=!0}var sa=new J(3.6,10,7.8),ca=new J(-7.3,10,2.8),la=new J,ua=new J,da=new WeakMap,fa=new WeakSet;function pa(e,...t){e.userData.daylightCasters=t}function ma(e,t){na.value=!!e.userData.daylightBoard,ia.value.copy(ra);let n=e.userData.daylightCasters;if(n)for(let e of n)e.traverse(e=>fa.add(e));e.traverseVisible(e=>{if(e instanceof fe&&e.layers.test(t.layers)){let t=na.value?ca:sa;la.subVectors(e.position,e.target.position),la.distanceToSquared(ra)<1e-8?e.position.copy(e.target.position).add(t):la.distanceToSquared(t)>1e-8&&ia.value.copy(la);return}if(!(e instanceof yt))return;let r=e.material,i=!1;if(Array.isArray(r)){let e=!1;for(let t of r)t instanceof y&&!t.userData.ownLighting&&(oa(t),e=!0,t.transparent||(i=!0));if(!e)return}else{if(!(r instanceof y)||r.userData.ownLighting)return;oa(r),i=!r.transparent}e.onBeforeShadow=ta,e.receiveShadow=!0,na.value&&!da.has(e)&&da.set(e,e.getWorldPosition(ua).y>=1.2),e.castShadow=i&&!(na.value&&da.get(e))&&(!n||fa.has(e))})}function ha(e,t){let n=[],r=t.userData.daylightBoard,i=r??4.8;return t.traverse(t=>{if(!(t instanceof fe))return;n.push(t);let a=t.shadow;a.mapSize.set(1536,1536),$i(e)&&(a.map=new Se(a.mapSize.x,a.mapSize.y,{type:P,format:A,minFilter:B,magFilter:B})),Object.assign(a.camera,{left:-i,right:i,top:i,bottom:-i,near:.1,far:30}),a.camera.updateProjectionMatrix(),a.intensity=r?.48:.54,a.radius=r?3.5:6,a.bias=-15e-5,a.normalBias=r?.007:.018,t.castShadow=!0}),()=>{for(let e of n)e.shadow.dispose()}}var ga=at(`fps`),_a=ga!==null&&!isNaN(+ga)?+ga:et?30:60,va=(e,t=r())=>e>1.2/Math.min(60,_a>0?_a:60,Math.max(30,t||60)),ya=performance.now();for(let e of[`pointerdown`,`pointermove`,`keydown`,`wheel`,`touchstart`])addEventListener(e,()=>ya=performance.now(),{capture:!0,passive:!0});function ba(e,t=()=>!1){let n=0,r=-1/0,i=performance.now(),a=!1,o=s=>{if(a||(n=requestAnimationFrame(o),document.hidden))return;let c=s-ya,l=_a,u=!1;if(ga===null&&(et&&c>3e4?l=4:!et&&c>8e3&&t()&&(l=30,u=!0)),l>0){let e=1e3/l;if(s-r<e-1.5)return;r=s-r>e*2?s:r+e}let d=Math.min(.1,Math.max(0,(s-i)/1e3));i=s,e(s,d,u)};return n=requestAnimationFrame(o),()=>{a=!0,cancelAnimationFrame(n)}}var xa=25,Sa=300,Ca=120,wa=2.5,Ta=.6,Ea=450,Da=class{static on=at(`perf`)===`1`;el;chart;ctx;text;copyBtn;times=new Float32Array(Ca);n=0;log=[];events=[];moves=0;start=performance.now();lastPrograms=-1;worst=0;slow=0;copiedUntil=0;prev=null;view=null;jerks=0;onMove=()=>this.moves++;constructor(e){let t=this.el=document.createElement(`div`);t.style.cssText=`position:absolute;right:8px;top:calc(var(--top-clear, 104px) + 8px);z-index:60;width:220px;padding:6px;border-radius:10px;background:rgba(20,16,30,.72);color:#fff;font:11px/1.35 ui-monospace,Menlo,monospace;pointer-events:auto;touch-action:none`;for(let e of[`pointerdown`,`click`])t.addEventListener(e,e=>e.stopPropagation());let n=this.chart=document.createElement(`canvas`);n.width=416,n.height=112,n.style.cssText=`display:block;width:208px;height:56px`,this.ctx=n.getContext(`2d`),this.text=document.createElement(`div`),this.text.style.cssText=`margin:4px 0;white-space:pre-wrap`;let r=document.createElement(`div`);r.style.cssText=`display:flex;gap:6px`;let i=(e,t)=>{let n=document.createElement(`button`);return n.textContent=e,n.style.cssText=`flex:1;height:40px;border:none;border-radius:8px;background:#F7B6D2;color:#3A1E3A;font:600 13px system-ui`,n.addEventListener(`click`,t),r.appendChild(n),n};this.copyBtn=i(`Copy`,()=>this.copy()),i(`Clear`,()=>this.clear()),t.append(n,this.text,r),e.appendChild(t),addEventListener(`pointermove`,this.onMove,{capture:!0,passive:!0})}event(e){this.events.push(e)}frame(e,t,n){n&&this.jerk(e,t,n);let r=[...this.events];this.events.length=0,this.lastPrograms>=0&&t.programs>this.lastPrograms&&r.push(`programs +${t.programs-this.lastPrograms}`),this.lastPrograms=t.programs;let i=this.prev;if(this.prev={now:e,f:t,extra:r},!i)return;let a=e-i.now,o=i.f;this.times[this.n++%Ca]=a;let s=((performance.now()-this.start)/1e3).toFixed(1);if(a>xa){this.slow++,this.worst=Math.max(this.worst,a);let e=this.times[(this.n-2+Ca)%Ca];this.log.push(`${s}s ${a.toFixed(0)}ms (prev ${e.toFixed(0)}) upd ${o.update.toFixed(1)} rnd ${o.render.toFixed(1)} calls ${o.calls} tris ${(o.tris/1e3).toFixed(0)}k dpr ${o.dpr} moves ${this.moves} ${o.finger?`finger`:`no-finger`}`+(o.note?` | ${o.note}`:``)+(i.extra.length?` | ${i.extra.join(`, `)}`:``)),this.log.length>Sa&&this.log.shift()}else i.extra.length&&this.log.push(`${s}s event: ${i.extra.join(`, `)}`);this.moves=0,this.n%6==0&&this.draw(o),this.copiedUntil&&performance.now()>this.copiedUntil&&(this.copiedUntil=0,this.copyBtn.textContent=`Copy`)}jerk(e,t,n){let r=n.m,i=[r[12],r[13],r[14]],a=[-r[8],-r[9],-r[10]],o=this.view,s=this.times[(this.n-1+Ca)%Ca];if(this.view={now:e,p:i,d:a,s:n.focus?{...n.focus}:null},!o)return;let c=(e-o.now)/1e3;if(c<=0)return;let l=i.map((e,t)=>(e-o.p[t])/c),u=a.map((e,t)=>(e-o.d[t])/c),d=n.focus&&o.s?[(n.focus.x-o.s.x)/c,(n.focus.y-o.s.y)/c]:void 0;if(Object.assign(this.view,{v:l,w:u,sv:d}),!o.v||!o.w||c*1e3>xa||s>xa)return;let f=(e,t)=>Math.hypot(...e.map((e,n)=>e-t[n])),p=f(l,o.v),m=f(u,o.w),h=d&&o.sv?f(d,o.sv):0,g=[p>wa&&`camera speed Δ${p.toFixed(1)}m/s`,m>Ta&&`camera turn Δ${m.toFixed(2)}rad/s`,h>Ea&&`on screen Δ${h.toFixed(0)}px/s`].filter(Boolean);if(!g.length)return;this.jerks++;let _=((performance.now()-this.start)/1e3).toFixed(1);this.log.push(`${_}s jerk: ${g.join(`, `)} (${(c*1e3).toFixed(0)}ms) ${t.finger?`finger`:`no-finger`}${t.note?` | ${t.note}`:``}`),this.log.length>Sa&&this.log.shift()}draw(e){let t=this.ctx;if(t){let e=this.chart.width,n=this.chart.height,r=e=>n-Math.min(1,e/66)*n;t.clearRect(0,0,e,n);let i=e/Ca,a=Math.min(this.n,Ca);for(let e=0;e<a;e++){let o=this.times[(this.n-a+e+240)%Ca];t.fillStyle=o>33?`#FF5A6E`:o>xa?`#FFC24B`:`#7EE2A8`,t.fillRect(e*i,r(o),Math.max(1,i-1),n-r(o))}t.fillStyle=`rgba(255,255,255,.5)`,t.fillRect(0,r(16.7),e,2),t.fillRect(0,r(33.3),e,2)}let n=0,r=Math.min(this.n,Ca);for(let e=0;e<r;e++)n+=this.times[e];this.text.textContent=`fps ${Math.round(1e3/(n/Math.max(1,r)))}  slow ${this.slow}  worst ${this.worst.toFixed(0)}ms  jerks ${this.jerks}\ncalls ${e.calls}  tris ${(e.tris/1e3).toFixed(0)}k  dpr ${e.dpr}\nupd ${e.update.toFixed(1)}  rnd ${e.render.toFixed(1)} ms`+(e.note?`\n${e.note}`:``)}report(){return[`perf log ${new Date().toISOString()}`,`${navigator.userAgent}`,`screen ${screen.width}x${screen.height} devicePixelRatio ${devicePixelRatio} page ${location.hash}`,`slow frames (> ${xa}ms): ${this.slow}, worst ${this.worst.toFixed(0)}ms, jerks ${this.jerks}, frames ${this.n}`,``].concat(this.log).join(`
`)}copy(){let e=this.report(),t=()=>{this.copyBtn.textContent=`Copied!`,this.copiedUntil=performance.now()+1500},n=()=>{let n=document.createElement(`textarea`);n.value=e,n.style.cssText=`position:fixed;left:0;top:0;opacity:0`,document.body.appendChild(n),n.select();try{document.execCommand(`copy`),t()}finally{n.remove()}};navigator.clipboard?.writeText?navigator.clipboard.writeText(e).then(t,n):n()}clear(){this.log.length=0,this.prev=null,this.view=null,this.jerks=0,this.slow=0,this.worst=0,this.start=performance.now()}dispose(){removeEventListener(`pointermove`,this.onMove,{capture:!0}),this.el.remove()}},Oa=5,ka=1e3,Aa=25,ja=100,Ma=50,Na=3e3,Pa=1e4,Fa=3,Ia=90,La=3001,Ra=50,za=5,Ba=new Set([`lab`,`characters`,`dialogue`,`puppets`,`sections`]),Va=(e,t=10)=>Math.round(e*t)/t,Ha=class{hist=new Uint32Array(La);n=0;add(e){this.n++,this.hist[Math.max(0,Math.min(3e3,Math.round(e)))]++}within(e){let t=this.n*e;for(let e=0;e<3e3;e++)if((t-=this.hist[e])<=0)return e;return 3e3}},Ua=class{frames=0;ms=0;times=new Ha;gpu=new Ha;touch=new Ha;touchWorst=0;low=1/0;secondMs=0;secondFrames=0;slow=0;hitches=0;worst=0;update=0;render=0;calls=0;tris=0;firstFrames=0;firstMs=0;blockFrames=new Float64Array(Fa);blockMs=new Float64Array(Fa);block=0;add(e,t,n,r,i,a=!1){this.frames++,this.ms+=e,this.times.add(e),a&&e>this.touchWorst&&(this.touchWorst=e),e>Aa&&this.slow++,e>ja&&this.hitches++,e>this.worst&&(this.worst=e),this.secondMs+=e,this.secondFrames++,this.secondMs>=1e3&&(this.low=Math.min(this.low,this.secondFrames*1e3/this.secondMs),this.secondMs=this.secondFrames=0),this.update+=t,this.render+=n,this.calls+=r,this.tris+=i,this.firstMs<Pa*Fa&&(this.firstFrames++,this.firstMs+=e),this.blockMs[this.block]>=Pa&&(this.block=(this.block+1)%Fa,this.blockMs[this.block]=this.blockFrames[this.block]=0),this.blockMs[this.block]+=e,this.blockFrames[this.block]++}delay(e,t){this.gpu.add(e),t!==void 0&&this.touch.add(t)}summary(){let e=Math.max(1,this.frames),t=this.ms/1e3,n=this.blockMs.reduce((e,t)=>e+t,0),r=this.blockFrames.reduce((e,t)=>e+t,0);return{seconds:Va(t),fps:Va(this.frames*1e3/Math.max(1,this.ms)),...this.low<1/0?{fps_low:Va(this.low)}:{},frame_p95_ms:this.times.within(.95),slow_pct:Va(this.slow/e*100),hitches:this.hitches,worst_ms:Math.round(this.worst),...t>=Ia?{fps_first:Va(this.firstFrames*1e3/this.firstMs),fps_last:Va(r*1e3/n)}:{},...this.gpu.n>=za?{gpu_ms:this.gpu.within(.5),gpu_p95_ms:this.gpu.within(.95)}:{},...this.touch.n>=za?{touch_ms:this.touch.within(.5),touch_p95_ms:this.touch.within(.95)}:{},...this.touchWorst?{touch_worst_ms:Math.round(this.touchWorst)}:{},update_ms:Va(this.update/e,100),render_ms:Va(this.render/e,100),calls:Math.round(this.calls/e),tris_k:Math.round(this.tris/e/1e3)}}},Wa=()=>[`fps`,`dpr`,`aa`,`look`,`cam`,`cine`,`debug`,`perf`,`feel`].flatMap(e=>at(e)===null?[]:[`${e}=${at(e)}`]).join(` `),Ga=class{dpr;since;gpu;stats=new Ua;scene=l();link=location.href;prev=NaN;idled=NaN;startWorst=0;settleUntil=NaN;drops=0;freezes=0;dprStart;readyMs;switches=Wa();offScene;constructor(e,t=performance.now(),r){this.dpr=e,this.since=t,this.gpu=r,this.dprStart=e,this.offScene=n(()=>{let e=l(),t=this.scene;e.place===t.place&&e.activity===t.activity&&e.section===t.section||(this.end(e.place===t.place&&e.activity===t.activity?`next`:`away`),this.scene=e),this.link=location.href}),document.addEventListener(`visibilitychange`,this.onHide),window.addEventListener(`pagehide`,this.onLeave)}onHide=()=>{document.hidden&&this.end(`hidden`)};onLeave=()=>this.end(`hidden`);frame(e,t,n,r,i,a){this.readyMs===void 0&&(this.readyMs=Math.round(performance.now()-this.since),this.settleUntil=e+ka);let{prev:o,idled:s}=this;this.prev=t?e:NaN,this.idled=t?NaN:e;let c=qi();if(!t){this.gpu?.forget();return}let l=e-s>Ra?s:o,u=e-l;u>Ma&&u<Na&&this.freezes++,l<this.settleUntil?u<Na&&(this.startWorst=Math.max(this.startWorst,u)):u<Na&&this.stats.add(u,n,r,i+c.calls,a+c.tris,this.gpu?.touchedSince(l)),e>this.settleUntil?this.gpu?.drawn(this.stats):this.gpu?.forget()}skip(){this.prev=this.idled=NaN,this.gpu?.forget()}quality(e){this.drops++,this.dpr=e}end(e){let{stats:t,scene:n,drops:r,dprStart:i,freezes:o}=this;if(this.prev=this.idled=NaN,(e===`hidden`||e===`gpu_lost`)&&this.gpu?.drop(),t.frames===0||(this.stats=new Ua,this.drops=this.freezes=0,this.dprStart=this.dpr,t.ms<Oa*1e3||Ba.has(n.place)))return;let c=this.readyMs;this.readyMs=null,s({...n,...t.summary(),run_minute:a(),quality_drops:r,freezes:o,dpr_start:i,dpr_end:this.dpr,...typeof c==`number`?{ready_ms:c,start_worst_ms:Math.round(this.startWorst)}:{},...this.switches?{overrides:this.switches}:{},ended:e,link:this.link})}dispose(){this.end(`away`),this.gpu?.dispose(),this.offScene(),document.removeEventListener(`visibilitychange`,this.onHide),window.removeEventListener(`pagehide`,this.onLeave)}},Ka=.008,qa=`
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
`,Ja=`
void main() {
  gl_Position = vec4( position.xy, 0.0, 1.0 );
}
`,Ya=`
${qa}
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
`,Xa=`
${qa}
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
`;function Za(e,t){let n=e.render.bind(e),r=at(`aa`),i=r!==`fxaa`,a=new Se(1,1,{samples:i?4:0,depthBuffer:!0});a.depthTexture=new V(1,1,P),a.isXRRenderTarget=!0;let o=new Se(1,1,{depthBuffer:!1,format:Ge,type:ne,minFilter:B,magFilter:B}),s={tDepth:{value:a.depthTexture},uUnproject:{value:new Pe},uBg:{value:+!t},uBounds:{value:new be}},c=new rt({vertexShader:Ja,fragmentShader:Ya,uniforms:{...s,uRadius:{value:Ka},uHeight:{value:1},uScale:{value:.05}},depthTest:!1,depthWrite:!1}),l=new rt({vertexShader:Ja,fragmentShader:Xa,uniforms:{...s,tColor:{value:a.texture},tAO:{value:o.texture},uAOBounds:{value:new be},uTexel:{value:new Pe},uSmooth:{value:!i}},depthTest:!1,depthWrite:!1}),u=new yt(new F(2,2),c);u.frustumCulled=!1;let d=new L;d.add(u);let f=new ve,p=new Pe,m=new be,h=new be,g=!1;function _(t,n){(a.width!==t||a.height!==n||g)&&(g=!1,a.dispose(),a.samples=i?4:0,a.texture.colorSpace=``,a.setSize(t,n),e.initRenderTarget(a),a.texture.colorSpace=De,o.setSize(Math.ceil(t/2),Math.ceil(n/2)),l.uniforms.uTexel.value.set(1/t,1/n))}return e.render=(r,i)=>{ma(r,i);let g=i;if(e.getRenderTarget()!==null||!g.isPerspectiveCamera)return n(r,i);let v=e.getPixelRatio();e.getDrawingBufferSize(p),_(p.x,p.y),e.getViewport(m).multiplyScalar(v).floor(),e.getScissor(h).multiplyScalar(v).floor(),a.viewport.copy(m),a.scissor.copy(h),a.scissorTest=e.getScissorTest();let y=s.uBounds.value;y.set(m.x,m.y,m.x+m.z-1,m.y+m.w-1),a.scissorTest&&(y.x=Math.max(y.x,h.x),y.y=Math.max(y.y,h.y),y.z=Math.min(y.z,h.x+h.z-1),y.w=Math.min(y.w,h.y+h.w-1)),l.uniforms.uAOBounds.value.copy(y).multiplyScalar(.5).floor();let{11:b,15:x}=g.projectionMatrixInverse.elements;t?s.uUnproject.value.set(b,x):s.uUnproject.value.set(2*b,x-b),c.uniforms.uHeight.value=m.w,c.uniforms.uScale.value=2*Ka/g.projectionMatrix.elements[5];let S=e.info.autoReset;try{e.setRenderTarget(a),n(r,i),e.info.autoReset=!1,u.material=c,e.setRenderTarget(o),n(d,f),u.material=l,e.setRenderTarget(null),n(d,f)}finally{e.info.autoReset=S,e.getRenderTarget()&&e.setRenderTarget(null)}},{multisample(e){return r===`msaa`||r===`fxaa`||e===i||(i=e,l.uniforms.uSmooth.value=!e,g=!0),i},dispose(){e.render=n,a.depthTexture?.dispose(),a.dispose(),o.dispose(),c.dispose(),l.dispose(),u.geometry.dispose()}}}var Qa=null;function $a(){if(Qa)return clearTimeout(Qa.timer),Qa.users++,Qa.renderer;let e=document.createElement(`canvas`),t=e.getContext(`webgl2`,{antialias:!1,alpha:!1,stencil:!1,depth:!0,powerPreference:`high-performance`,preserveDrawingBuffer:et});if(!t)throw Error(`WebGL2 is not available`);let n=new Li({canvas:e,context:t,reversedDepthBuffer:!0}),r=n.state.buffers.depth.getReversed(),i=Za(n,r);return n.shadowMap.enabled=!0,r&&eo(n),n.outputColorSpace=De,n.toneMapping=0,Ki(n),n.debug.checkShaderErrors=!1,n.localClippingEnabled=!0,e.style.cssText=`display:block;width:100%;height:100%;touch-action:none;-webkit-tap-highlight-color:transparent;outline:none`,Qa={renderer:n,users:1,pass:i},n}function eo(e){let t=e.render.bind(e);e.render=(e,n)=>{let r=n;if(!r.updateProjectionMatrix||r._reversedDepth)return t(e,n);r._reversedDepth=!0,r.updateProjectionMatrix();try{t(e,n)}finally{r._reversedDepth=!1,r.updateProjectionMatrix()}}}function to(e,t){return Qa?.renderer===e?Qa.pass.multisample(t):t}function no(e){if(!Qa||Qa.renderer!==e||(Qa.users--,Qa.users>0))return;let t=Qa;t.timer=setTimeout(()=>{Qa!==t||t.users>0||(Qa=null,t.pass.dispose(),t.renderer.dispose(),t.renderer.forceContextLoss())},6e4)}function ro(e){Qa?.renderer===e&&(Qa=null)}function io(e){let t=[],n=[],r=(e,i)=>{let a=i||!e.visible;e.isLight?a&&e.visible&&(e.visible=!1,n.push(e)):e.visible||(e.visible=!0,t.push(e));for(let t of e.children)r(t,a)};return r(e,!1),()=>{for(let e of t)e.visible=!1;for(let e of n)e.visible=!0}}function ao(e,t,n,r=null){let i=io(t),a;try{ma(t,n),a=e.compile(t,n,r)}finally{i()}let o=e.properties;return new Promise(t=>{let n=()=>{for(let e of a){let t=o.get(e).currentProgram;(!t||t.isReady())&&a.delete(e)}a.size===0?t():setTimeout(n,10)};e.extensions.has(`KHR_parallel_shader_compile`)?n():setTimeout(n,10)})}var oo=1500;function so(e,t,n){let r=io(t),i=[];t.traverse(e=>{e instanceof yt&&e.frustumCulled&&(e.frustumCulled=!1,i.push(e))});try{e.setScissor(0,0,8,8),e.setScissorTest(!0),e.render(t,n)}finally{e.setScissorTest(!1);for(let e of i)e.frustumCulled=!0;r()}let a=e.getContext(),o=a.fenceSync(a.SYNC_GPU_COMMANDS_COMPLETE,0);if(!o)return Promise.resolve();let s=performance.now();return new Promise(e=>{let t=()=>{if(a.clientWaitSync(o,a.SYNC_FLUSH_COMMANDS_BIT,0)===a.TIMEOUT_EXPIRED&&performance.now()-s<oo)return void setTimeout(t,5);a.deleteSync(o),e()};t()})}var co=`mapTouch`,lo=d(`mapTouch`,`Map gestures`,`src/world/engine3d/roam.ts`,{lag:{value:.045,min:.01,max:.1,step:.005,label:`Touch smoothing`,unit:`s`,note:`how closely the map follows a turn or pinch`,main:!0}},{shared:!0}),uo=`roam`,fo=d(uo,`Roblox controls`,`src/world/engine3d/roam.ts`,{turn:{value:.32,min:.05,max:1,step:.01,label:`Camera turn`,unit:`°/px`,note:`degrees the camera swings per pixel of drag, side to side`,main:!0},tilt:{value:.22,min:.05,max:1,step:.01,label:`Camera tilt`,unit:`°/px`,note:`degrees it tilts per pixel of drag, up and down`},dragStart:{value:10,min:2,max:30,step:1,label:`Drag starts`,unit:`px`,note:`how far a finger moves before it turns the camera instead of tapping`},stickSide:{value:.5,min:.25,max:.7,step:.01,label:`Stick side`,note:`a drag that starts left of this share of the screen is the thumbstick`},stickReach:{value:.38,min:.2,max:.6,step:.01,label:`Stick reach`,note:`how far the knob travels, as a share of the stick`},stickDead:{value:.14,min:0,max:.4,step:.01,label:`Stick dead zone`,note:`a push smaller than this does nothing`,main:!0},speed:{value:1.25,min:.5,max:2.5,step:.05,label:`Walk speed`,unit:`×`,note:`a full push, times her walking speed`,main:!0}},{shared:!0}),po=Math.PI/180;function mo(e,t,n){let r=Math.min(1,Math.hypot(t,n)),i=fo.stickDead;if(r<=i)return{x:0,z:0,k:0};let a=(r-i)/(1-i),o=e*po,s=-Math.sin(o),c=-Math.cos(o),l=Math.cos(o),u=-Math.sin(o),d=t/r,f=n/r;return{x:l*d+s*f,z:u*d+c*f,k:a}}var ho=m(),go=`clamp(72px, 12vmin, 88px)`,_o=()=>Math.max(112,Math.min(184,Math.min(window.innerWidth,window.innerHeight)*.22))*fo.stickReach,vo=20,yo=5e4,bo=()=>{document.documentElement.style.removeProperty(`--roam-left`)},xo=(0,Et.forwardRef)(function({onStick:e},t){let n=h(),r=(0,Et.useRef)(null),i=(0,Et.useRef)(null),a=(0,Et.useRef)(null),o=(0,Et.useRef)(null),s=(0,Et.useRef)({walk:!1}),c=(0,Et.useRef)(null),l=()=>{c.current!==null&&clearTimeout(c.current),c.current=null,r.current&&(r.current.style.opacity=`0`,r.current.style.pointerEvents=`none`),document.documentElement.style.removeProperty(`--roam-left`)},u=()=>{l(),r.current&&(r.current.style.opacity=`0.8`,r.current.style.pointerEvents=`auto`),document.documentElement.style.setProperty(`--roam-left`,`calc(${go} + ${vo}px)`),c.current=n.later(l,2e3)};(0,Et.useEffect)(()=>()=>{c.current!==null&&clearTimeout(c.current),bo()},[]);let d=(t,n,a)=>{let o=Math.hypot(t,n);o>a&&(t*=a/o,n*=a/o);let s=(r.current?.offsetWidth??72)*fo.stickReach;i.current&&(i.current.style.transform=`translate(calc(-50% + ${(t/a*s).toFixed(1)}px), calc(-50% + ${(n/a*s).toFixed(1)}px))`),e(t/a,-n/a)},f=()=>{a.current=null,i.current&&(i.current.style.transform=`translate(-50%, -50%)`),r.current?.style.setProperty(`--lit`,`0`),e(0,0)};(0,Et.useImperativeHandle)(t,()=>({show(e){let t=!!e?.walk,n=s.current;t!==n.walk&&(!t&&n.walk&&(a.current||o.current)&&(o.current=null,f()),t||l(),n.walk=t,r.current&&(r.current.style.display=t?``:`none`))},float(e,t,n,i){let c=r.current;if(!c||!s.current.walk||a.current)return;let l=o.current;l||(c.style.setProperty(`--lit`,`1`),l=o.current={cx:e,cy:t,r:_o()},u()),d(n-l.cx,i-l.cy,l.r)},sink(){o.current&&(o.current=null,f())}}));let p=e=>{let t=a.current;t&&t.pointer===e.pointerId&&d(e.clientX-t.cx,e.clientY-t.cy,t.r)};return(0,ho.jsx)(ho.Fragment,{children:(0,ho.jsxs)(`div`,{ref:r,"aria-label":`Walk`,"data-roam":`stick`,onPointerDown:e=>{if(e.stopPropagation(),o.current)return;let t=r.current.getBoundingClientRect();r.current.setPointerCapture(e.pointerId),a.current={pointer:e.pointerId,cx:t.left+t.width/2,cy:t.top+t.height/2,r:_o()},r.current.style.setProperty(`--lit`,`1`),u(),p(e)},onPointerMove:p,onPointerUp:e=>a.current?.pointer===e.pointerId&&f(),onPointerCancel:e=>a.current?.pointer===e.pointerId&&f(),onLostPointerCapture:e=>a.current?.pointer===e.pointerId&&f(),style:{display:`none`,position:`absolute`,left:`calc(var(--safe-left, 0px) + ${vo}px)`,bottom:`calc(var(--safe-bottom, 0px) + ${vo}px)`,width:go,height:go,borderRadius:`50%`,background:`radial-gradient(circle, rgba(255,255,255,.55) 0 30%, rgba(255,182,214,.5) 31% 100%)`,border:`3px solid rgba(255,255,255,.9)`,boxShadow:`0 4px 14px rgba(43,35,48,.22), inset 0 0 0 calc(var(--lit, 0) * 6px) rgba(255,79,154,.45)`,zIndex:yo,touchAction:`none`,opacity:0,pointerEvents:`none`,transition:`opacity .3s ease-out`},children:[(0,ho.jsx)(`svg`,{viewBox:`-50 -50 100 100`,width:`100%`,height:`100%`,style:{position:`absolute`,inset:0,pointerEvents:`none`,opacity:.85},children:[0,90,180,270].map(e=>(0,ho.jsx)(`path`,{d:`M0,-44 L-8,-33 L8,-33 Z`,fill:`#fff`,transform:`rotate(${e})`},e))}),(0,ho.jsx)(`div`,{ref:i,style:{position:`absolute`,left:`50%`,top:`50%`,width:`46%`,height:`46%`,transform:`translate(-50%, -50%)`,borderRadius:`50%`,background:`radial-gradient(circle at 38% 34%, #ff9ccb, var(--hotpink, #ff4f9a) 70%)`,border:`3px solid #fff`,boxShadow:`0 4px 10px rgba(43,35,48,.3)`,pointerEvents:`none`}})]})})});function So({make:e,name:t,qaKey:n,onMode:r,worldRef:a,anchors:s,paused:c=!1}){let l=h(),u=(0,Et.useRef)(c);u.current=c;let d=(0,Et.useRef)(null),f=(0,Et.useRef)(null),p=(0,Et.useRef)(new Map),m=(0,Et.useRef)(r);m.current=r;let g=(0,Et.useRef)(null),_=(0,Et.useRef)(null),v=(0,Et.useRef)(null);return(0,Et.useEffect)(()=>{let r=d.current,s=performance.now(),c=$a(),h;try{h=e(c)}catch(e){throw no(c),Error(`${t} could not be built`,{cause:e})}let y=ha(c,h.scene);a.current=h,h.setAnchorElements(p.current);let b=c.domElement;r.prepend(b);let x={rig:h.rig,qa:()=>h.qa(),host:r,renderer:c,snapshot:()=>(h.render(),b.toDataURL(`image/png`))};Tt.attach(x);let S={scene:h.scene,camera:h.rig.camera,renderer:c,render:()=>h.render(),qa:()=>h.qa(),multisample:e=>to(c,e)};et&&(window.__kaylee3d=S);let C=Number(at(`dpr`)),w=C>0?C:0,T=navigator.maxTouchPoints>0?1.75:2,E=w||Math.min(window.devicePixelRatio||1,T),D=to(c,!0),O=at(`aa`)===`msaa`,k=Da.on?new Da(r):null,A=et?null:new Ga(E,s,o?new Wi(c,r):void 0),j=!1,M=!1,N,P=()=>{N=void 0;let e=r.getBoundingClientRect(),t=r.offsetWidth?e.width/r.offsetWidth:1,n=e.width/t,i=e.height/t;c.setPixelRatio(E),c.setSize(n,i,!1),k?.event(`resize ${Math.round(n)}x${Math.round(i)} dpr ${E}`),h.setSize(n,i,f.current?.offsetHeight??104),j&&!M&&h.render()};P();let F=new ResizeObserver(P);F.observe(r);let I=0,ee=()=>{clearTimeout(I),I=l.later(P,250)};window.addEventListener(`orientationchange`,ee),window.visualViewport?.addEventListener(`resize`,ee);let te=[],ne=[],re=0,L=0,R=()=>{},ie,z=null,ae=()=>{j||M||(j=!0,R=ba((e,t,n)=>{if(u.current){A?.skip();return}let r=performance.now();Tt.frozen?h.rig.update(t):h.update(t);let a=performance.now();h.render();let o=performance.now();b.style.visibility&&(b.style.visibility=``),A?.frame(e,!n&&!Tt.frozen,a-r,o-a,h.stats.calls,h.stats.tris),k&&k.frame(e,{update:a-r,render:o-a,calls:h.stats.calls,tris:h.stats.tris,dpr:E,programs:c.info.programs?.length??0,finger:V.size>0,note:h.perfNote?.()??``},{m:h.rig.camera.matrixWorld.elements,focus:h.perfFocus?.()??null}),h.placeAnchors();let s=h.roam?.()??null;v.current?.show(s);let l=s?.walk?uo:s&&h.rig.shot?.objectFit?co:void 0;if(l!==ie&&(z?.(),ie=l,z=l?i.claim(l):null),te[re++%120]=t*1e3,re%30==0){let e=Math.min(re,120),t=0;for(let t=0;t<e;t++)ne[t]=te[t];ne.length=e,ne.sort((e,t)=>e-t);for(let n=0;n<e;n++)t+=ne[n];h.stats.fps=Math.round(1e3/(t/e)),h.stats.p95=Math.round(ne[Math.floor(e*.95)]??0)}et||n||h.calm||(L=va(t)?L+1:Math.max(0,L-2),L>90&&D&&!O?(k?.event(`edges msaa→fxaa`),D=to(c,!1),A?.quality(E),L=0):L>90&&E>1&&!w&&(k?.event(`dpr ${E}→${Math.max(1,E-.25)}`),E=Math.max(1,E-.25),A?.quality(E),L=0,P()))},()=>u.current||h.calm))},oe=!1,se=ao(c,h.scene,h.rig.camera);se.then(()=>oe=!0,()=>oe=!0),b.style.visibility=`hidden`,se.then(()=>M?void 0:so(c,h.scene,h.rig.camera)).then(ae,ae);let B=(e,t=!1)=>{if(!t||!N){let e=r.getBoundingClientRect();N={left:e.left,top:e.top,scale:r.offsetWidth?e.width/r.offsetWidth:1}}let{left:n,top:i,scale:a}=N;return{x:(e.clientX-n)/a,y:(e.clientY-i)/a}},V=new Map,ce=null,H=!1,le=null,ue=()=>[...V.keys()].filter(e=>e!==le?.pointer),de=()=>!!h.roam?.()&&h.rig.turnable,fe=(e,t)=>{let n=V.get(e),r=V.get(t);return n&&r?Math.max(1,Math.hypot(n.x-r.x,n.y-r.y)):0},pe=e=>{if(le?.pointer===e.pointerId){v.current?.float(le.cx,le.cy,e.clientX,e.clientY);return}let t=ce,n=B(e,!!t);V.has(e.pointerId)&&V.set(e.pointerId,n);let i=e.pointerType===`touch`;if(t?.kind===`pinch`){if(e.pointerId===t.a||e.pointerId===t.b){let e=fe(t.a,t.b),n=V.get(t.a),r=V.get(t.b);e&&n&&r&&h.rig.zoomAt(t.z0*t.d0/e,(n.x+r.x)/2,(n.y+r.y)/2,i)}return}let a=g.current,o=!!a&&a.pointer===e.pointerId;if(o&&t?.kind===`turn`){h.rig.turn(-(n.x-t.x)*fo.turn,(n.y-t.y)*fo.tilt,i),t.x=n.x,t.y=n.y;return}let s=o&&!H?Math.hypot(n.x-a.x,n.y-a.y):0;if(o&&s>fo.dragStart){if(h.roam?.()?.walk&&!le&&a.x<r.offsetWidth*fo.stickSide){h.pointerUp(),le={pointer:a.pointer,cx:a.cx,cy:a.cy},g.current=null,v.current?.float(a.cx,a.cy,e.clientX,e.clientY);return}if(de()){if(h.pointerUp(),ce={kind:`turn`,x:n.x,y:n.y},i&&h.rig.shot?.objectFit){let e=1-fo.dragStart/s;h.rig.turn(-(n.x-a.x)*e*fo.turn,(n.y-a.y)*e*fo.tilt,!0)}return}}h.pointerMove(n.x,n.y,a?.x??n.x,a?.y??n.y,o)},me=e=>{let t=V.delete(e.pointerId);if(le?.pointer===e.pointerId){le=null,v.current?.sink();return}let n=ce;if(n?.kind===`pinch`){t&&!ue().length&&(ce=null);return}let r=g.current;if(!r||r.pointer!==e.pointerId)return;if(g.current=null,H=!1,n?.kind===`turn`){ce=null;return}let i=B(e);h.pointerUp(),Math.hypot(i.x-r.x,i.y-r.y)<14&&performance.now()-r.t<900&&h.tap(i.x,i.y,r.id)},he=(e,t)=>{if(e.button>0)return;let n=B(e);if(V.set(e.pointerId,n),ce?.kind===`pinch`)return;let r=ue();if(r.length===2&&de()&&!H){let[e,t]=r;g.current&&ce?.kind!==`turn`&&h.pointerUp(),g.current=null,ce={kind:`pinch`,a:e,b:t,d0:fe(e,t),z0:h.rig.user.zoom}}else g.current||(g.current={x:n.x,y:n.y,cx:e.clientX,cy:e.clientY,t:performance.now(),pointer:e.pointerId,id:t},h.pointerDown(n.x,n.y,t),H=h.roamGrabbed?.()??!1)},ge=new Set,_e={KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]},ve=()=>{let e=0,t=0;for(let n of ge)e+=_e[n][0],t+=_e[n][1];let n=Math.hypot(e,t)||1;h.roamStick?.(e/n,t/n)},ye=e=>e.target instanceof HTMLElement&&(e.target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)),be=e=>{let t=h.roam?.();!t||ye(e)||e.metaKey||e.ctrlKey||e.altKey||_e[e.code]&&t.walk&&(ge.add(e.code),ve(),e.preventDefault())},U=e=>{ge.delete(e.code)&&ve()},xe=()=>{ge.size&&(ge.clear(),ve())};window.addEventListener(`keydown`,be),window.addEventListener(`keyup`,U),window.addEventListener(`blur`,xe);let Se=e=>he(e);b.addEventListener(`pointerdown`,Se),window.addEventListener(`pointermove`,pe),window.addEventListener(`pointerup`,me),window.addEventListener(`pointercancel`,me),_.current=(e,t)=>he(e.nativeEvent,t);let Ce=e=>e.preventDefault(),we=navigator.maxTouchPoints===0,Te=null,Ee=e=>{e.preventDefault(),we&&de()&&(Te=h.rig.user.zoom)},De=e=>{e.preventDefault();let t=e;if(Te===null||!t.scale||!de())return;let n=t.clientX!==void 0&&t.clientY!==void 0?B({clientX:t.clientX,clientY:t.clientY}):{x:r.offsetWidth/2,y:r.offsetHeight/2};h.rig.zoomAt(Te/t.scale,n.x,n.y)},Oe=e=>{e.preventDefault(),Te=null},W=e=>{if(!de()||(e.preventDefault(),Te!==null))return;let t=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?400:1),n=e.ctrlKey?.01:.002,r=B(e);h.rig.zoomAt(h.rig.user.zoom*Math.exp(Math.max(-60,Math.min(60,t))*n),r.x,r.y)};r.addEventListener(`gesturestart`,Ee),r.addEventListener(`gesturechange`,De),r.addEventListener(`gestureend`,Oe),r.addEventListener(`wheel`,W,{passive:!1}),r.addEventListener(`dblclick`,Ce);let ke=e=>{e.preventDefault(),R(),A?.end(`gpu_lost`),ro(c),m.current(`lost`)};b.addEventListener(`webglcontextlost`,ke);let Ae=()=>{let e=0;return h.scene.traverseVisible(t=>{let n=t.geometry;t.isMesh&&n?.attributes.position&&(e+=n.attributes.position.count*(t.isInstancedMesh?t.count:1))}),e};return window[n]=()=>({mode:`webgl`,...h.qa(),stats:{...h.stats,dpr:E,msaa:D,programs:c.info.programs?.length??0,vertices:Ae()},memory:h.memory()}),()=>{R(),A?.dispose(),k?.dispose(),z?.(),Tt.detach(x),window.__kaylee3d===S&&delete window.__kaylee3d,F.disconnect(),clearTimeout(I),window.removeEventListener(`orientationchange`,ee),window.visualViewport?.removeEventListener(`resize`,ee),b.removeEventListener(`pointerdown`,Se),window.removeEventListener(`pointermove`,pe),window.removeEventListener(`pointerup`,me),window.removeEventListener(`pointercancel`,me),window.removeEventListener(`keydown`,be),window.removeEventListener(`keyup`,U),window.removeEventListener(`blur`,xe),b.removeEventListener(`webglcontextlost`,ke),r.removeEventListener(`gesturestart`,Ee),r.removeEventListener(`gesturechange`,De),r.removeEventListener(`gestureend`,Oe),r.removeEventListener(`wheel`,W),r.removeEventListener(`dblclick`,Ce),_.current=null,window[n]&&delete window[n],M=!0,h.timers?.dispose();let e=()=>{y(),h.dispose()};oe?e():se.then(e,e),a.current=null,b.remove(),no(c)}},[]),(0,ho.jsxs)(`div`,{ref:d,style:{position:`absolute`,inset:0,isolation:`isolate`,touchAction:`none`,userSelect:`none`,WebkitUserSelect:`none`},children:[(0,ho.jsx)(`div`,{ref:f,style:{position:`absolute`,left:0,top:0,width:0,height:`var(--top-clear)`,pointerEvents:`none`}}),s({onDown:(e,t)=>_.current?.(e,t),onKey:e=>a.current?.tap(0,0,e),onHover:e=>a.current?.hoverAnchor?.(e)},p.current),(0,ho.jsx)(xo,{ref:v,onStick:(e,t)=>a.current?.roamStick?.(e,t)})]})}var Co=Math.PI/180,wo=1.2,To=class{camera=new b(lt.fov,1,.3,300);w=1;h=1;top=0;goal=null;cur={center:new J,yaw:0,pitch:30,dist:20};fits=new Map;probe=new b;lag=.35;fov=null;over=null;quick=0;touch=!1;user={yaw:0,pitch:0,zoom:1,panX:0,panZ:0};cine=null;handBack=0;setCine(e){if(e)this.cine=e;else{if(!this.cine)return;let e=this.cine,t=e.eye.clone().sub(e.look),n=Math.max(.5,t.length()),r=Math.atan2(t.x,t.z)/Co,i=this.goal?this.aim(this.goal).yaw:r;r+=Math.round((i-r)/360)*360,this.cur.center.copy(e.look),this.cur.yaw=r,this.cur.pitch=Math.asin(Math.max(-1,Math.min(1,t.y/n)))/Co,this.cur.dist=n,this.cine=null,this.handBack=wo,this.place()}}get cinema(){return!!this.cine}get lens(){return this.over?.fov??this.fov??lt.fov}setSize(e,t,n){this.w=Math.max(1,e),this.h=Math.max(1,t),this.top=Math.max(0,Math.min(n,t*.4)),this.fits.clear();let r=this.camera;r.fov=this.lens,r.aspect=this.w/(this.h+this.top),r.setViewOffset(this.w,this.h+this.top,0,0,this.w,this.h),r.updateProjectionMatrix(),this.place()}setShot(e,t=!1){if(this.goal=e,t){let t=this.aim(e);this.cur.center.copy(t.center),this.cur.yaw=t.yaw,this.cur.pitch=t.pitch,this.cur.dist=t.dist,this.place()}}get shot(){return this.goal}setOverride(e,t=!1){let n=this.lens;this.over=e,this.lens!==n&&this.setSize(this.w,this.h,this.top),this.quick=.4,this.touch=!1,t&&this.goal&&this.setShot(this.goal,!0)}framed(){if(this.cine){let e=this.cine,t=e.eye.clone().sub(e.look),n=t.length();return{center:e.look.clone(),yaw:Math.atan2(t.x,t.z)/Co,pitch:Math.asin(t.y/Math.max(1e-6,n))/Co,dist:n,fov:e.fov}}return this.goal?{...this.aim(this.goal),fov:this.lens}:null}turn(e,t,n=!1){let r=this.goal?.roam;if(!r)return!1;let i=this.user;return i.yaw=Oo(i.yaw+e,r.yaw),i.pitch=Oo(i.pitch+t,r.pitch),this.touch=n,this.quick=Math.max(this.quick,.12),!0}zoomAt(e,t,n,r=!1){let i=t/this.w*2-1,a=1-n/(this.h+this.top)*2,o=this.goal,s=o?.roam;if(!o||!s)return!1;let c=this.user,l=c.zoom,u=Oo(e,s.zoom);if(u!==l&&o.objectFit){let e=this.cur.dist*Math.tan(this.camera.fov*Co/2),t=e*this.camera.aspect,n=this.cur.yaw*Co,r=1-u/l,o=i*t*r,s=a*e*r/Math.max(.35,Math.sin(this.cur.pitch*Co));c.panX+=Math.cos(n)*o-Math.sin(n)*s,c.panZ+=-Math.sin(n)*o-Math.cos(n)*s}return c.zoom=u,this.touch=r,this.clampPan(o),this.quick=Math.max(this.quick,.12),!0}clampPan(e){let t=this.user,n=e.objectFit?Math.max(e.half.x,e.half.z)*Math.max(0,1-t.zoom):0;t.panX=Math.max(-n,Math.min(n,t.panX)),t.panZ=Math.max(-n,Math.min(n,t.panZ))}resetTurn(){this.user.yaw=this.user.pitch=0,this.user.zoom=1,this.user.panX=this.user.panZ=0}get turnable(){return!!this.goal?.roam}refit(){this.fits.clear(),this.camera.fov!==this.lens&&this.setSize(this.w,this.h,this.top)}update(e){let t=this.goal;if(!t){this.cine&&this.place();return}let n=this.touch&&t.objectFit&&t.roam?lo.lag:.06,r=this.quick>0?Math.min(this.lag,n):this.handBack>0?Math.max(this.lag,.32+.5*(this.handBack/wo)):this.lag;this.quick=Math.max(0,this.quick-e),this.handBack=Math.max(0,this.handBack-e);let i=1-Math.exp(-e/Math.max(.01,r));!this.cine&&Math.abs(this.camera.fov-this.lens)>.001&&(this.camera.fov=this.handBack>0?this.camera.fov+(this.lens-this.camera.fov)*i:this.lens,this.camera.updateProjectionMatrix());let a=this.aim(t);this.cur.center.lerp(a.center,i),this.cur.yaw+=(a.yaw-this.cur.yaw)*i,this.cur.pitch+=(a.pitch-this.cur.pitch)*i,this.cur.dist+=(a.dist-this.cur.dist)*i,this.place()}get yaw(){return this.cur.yaw}get moving(){if(this.cine)return!0;let e=this.goal;if(!e)return!1;let t=this.aim(e);return this.cur.center.distanceToSquared(t.center)>1e-4||Math.abs(t.yaw-this.cur.yaw)>.05||Math.abs(t.dist-this.cur.dist)>.02}aim(e){let t=this.turned(e),n=this.over;if(!n){let n=this.fit(e);return{center:this.panned(t,this.centered(t,t.yaw,t.pitch,n)),yaw:t.yaw,pitch:t.pitch,dist:n*(t.zoom??1)}}let r=n.mode===`lock`?n.yaw:t.yaw+n.yaw,i=Math.max(-20,Math.min(89,n.mode===`lock`?n.pitch:t.pitch+n.pitch)),a=this.fit({...t,yaw:r,pitch:i})*n.zoom,o=a*(t.zoom??1),s=r*Co,c=this.panned(t,this.centered(t,r,i,a));return c.x+=Math.cos(s)*n.px,c.z-=Math.sin(s)*n.px,c.y+=n.py,{center:c,yaw:r,pitch:i,dist:o}}panned(e,t){return!e.roam||!e.objectFit||(t.x+=this.user.panX,t.z+=this.user.panZ),t}turned(e){let t=e.roam;if(!t)return e;let n=this.user;return n.yaw=Oo(n.yaw,t.yaw),n.pitch=Oo(n.pitch,t.pitch),n.zoom=Oo(n.zoom,t.zoom),this.clampPan(e),!n.yaw&&!n.pitch&&n.zoom===1?e:{...e,yaw:e.yaw+n.yaw,pitch:Math.max(-20,Math.min(85,e.pitch+n.pitch)),zoom:n.zoom}}place(){let e=this.cine;if(e){let t=this.over?.fov??e.fov;Math.abs(this.camera.fov-t)>.001&&(this.camera.fov=t,this.camera.updateProjectionMatrix()),this.camera.position.copy(e.eye),this.camera.lookAt(e.look),e.roll&&this.camera.rotateZ(e.roll);return}let{center:t,yaw:n,pitch:r,dist:i}=this.cur;this.camera.position.copy(t).add(Eo(n,r,i)),this.camera.lookAt(t)}get room(){return{x:.94,y:(this.h-this.top)/(this.h+this.top)*.94}}lensProbe(){let e=this.probe;return e.fov=this.lens,e.aspect=this.camera.aspect,e.updateProjectionMatrix(),e}spread(e,t,n,r){let i=this.lensProbe();i.position.copy(Eo(t,n,r)),i.lookAt(0,0,0);let a=i.position.clone(),o=new J(1,0,0).applyQuaternion(i.quaternion),s=new J(0,1,0).applyQuaternion(i.quaternion),c=Math.tan(i.fov*Co/2),l=c*i.aspect,u=new J,d=0,f=0,p=0,m=0;for(let t=0;t<5;t++){i.position.copy(a).addScaledVector(o,d).addScaledVector(s,f),i.updateMatrixWorld();let t=1/0,n=-1/0,h=1/0,g=-1/0;for(let r of[-1,1])for(let a of[-1,1])for(let o of[-1,1]){if(u.set(r*e.x,a*e.y,o*e.z).project(i),u.z>1)return null;t=Math.min(t,u.x),n=Math.max(n,u.x),h=Math.min(h,u.y),g=Math.max(g,u.y)}p=(n-t)/2,m=(g-h)/2,d+=(t+n)/2*r*l,f+=(h+g)/2*r*c}return{ax:d,ay:f,ex:p,ey:m,right:o,up:s}}centered(e,t,n,r){let i=e.center.clone();if(!e.objectFit||e.follow)return i;let a=this.spread(e.half,t,n,r);return a?i.addScaledVector(a.right,a.ax).addScaledVector(a.up,a.ay):i}fit(e){let t=e.follow?0:e.yaw,n=e.follow?void 0:e.objectFit,r=`${e.half.x.toFixed(2)},${e.half.y.toFixed(2)},${e.half.z.toFixed(2)},${t.toFixed(2)},${e.pitch.toFixed(2)},${e.minDist},${e.maxDist},${n}`,i=this.fits.get(r);if(i!==void 0)return i;let a=this.room;if(n){let i=Do(r=>{let i=this.spread(e.half,t,e.pitch,r);if(!i)return!1;let o=i.ex/a.x,s=i.ey/a.y;return(n===`cover`?Math.min(o,s):Math.max(o,s))<=1},e.minDist??2,e.maxDist??120);return this.fits.set(r,i),i}let o=this.lensProbe(),s=a.y,c=a.x,l=new J,u=n=>{o.position.copy(Eo(t,e.pitch,n)),o.lookAt(0,0,0),o.updateMatrixWorld();for(let t of[-1,1])for(let n of[-1,1])for(let r of[-1,1])if(l.set(t*e.half.x,n*e.half.y,r*e.half.z).project(o),l.z>1||Math.abs(l.x)>c||Math.abs(l.y)>s)return!1;return!0},d=e.minDist??2,f=e.maxDist??120;if(u(d))f=d;else for(let e=0;e<28;e++){let e=(d+f)/2;u(e)?f=e:d=e}return this.fits.set(r,f),f}};function Eo(e,t,n){let r=e*Co,i=t*Co;return new J(Math.sin(r)*Math.cos(i),Math.sin(i),Math.cos(r)*Math.cos(i)).multiplyScalar(n)}function Do(e,t,n){if(e(t))return t;for(let r=0;r<28;r++){let r=(t+n)/2;e(r)?n=r:t=r}return n}var Oo=(e,[t,n])=>Math.max(t,Math.min(n,e)),ko=class{items=new Set;add(e){return this.items.add(e),e}dispose(){for(let e of this.items)e.dispose();this.items.clear()}},Ao=new J;function jo(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;Ao.copy(t),Ao[r]=0,Ao.normalize();let l=.5*o/(o+s),u=1-Ao.angleTo(e)/c;return Math.sign(Ao[n])===1?u*l:s/(o+s)+l+l*(1-u)}var Mo=class e extends ft{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new J,c=new J,l=new J(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new J,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=jo(m,c,`z`,`y`,i,n),f[a+1]=1-jo(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-jo(m,c,`z`,`y`,i,n),f[a+1]=1-jo(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-jo(m,c,`x`,`z`,i,e),f[a+1]=jo(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-jo(m,c,`x`,`z`,i,e),f[a+1]=1-jo(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-jo(m,c,`x`,`y`,i,e),f[a+1]=1-jo(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=jo(m,c,`x`,`y`,i,e),f[a+1]=1-jo(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function No(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new Le;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=Po(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=Po(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function Po(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new q(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}function Fo(e,t=1e-4){t=Math.max(t,2**-52);let n={},r=e.getIndex(),i=e.getAttribute(`position`),a=r?r.count:i.count,o=0,s=Object.keys(e.attributes),c=[],l=new Map,u=[],d=[`getX`,`getY`,`getZ`,`getW`],f=t*.5,p=10**Math.log10(1/t),m=f*p;for(let t=0;t<a;t++){let i=r?r.getX(t):t,a=``;for(let t=0,n=s.length;t<n;t++){let n=s[t],r=e.getAttribute(n),o=r.itemSize;for(let e=0;e<o;e++)a+=`${Math.trunc(r[d[e]](i)*p+m)},`}a in n?u.push(n[a]):(c.push(i),n[a]=o,u.push(o),o++)}let h=e.clone();for(let t in e.attributes)h.setAttribute(t,Lo(e.attributes[t],c,l));for(let t in e.morphAttributes)h.morphAttributes[t]=e.morphAttributes[t].map(e=>Lo(e,c,l));return h.setIndex(u),h}function Io(e,t){if(t===0)return console.warn(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.`),e;if(t===2||t===1){let n=e.getIndex();if(n===null){let t=[],r=e.getAttribute(`position`);if(r!==void 0){for(let e=0;e<r.count;e++)t.push(e);e.setIndex(t),n=e.getIndex()}else return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.`),e}let r=n.count-2,i=[];if(t===2)for(let e=1;e<=r;e++)i.push(n.getX(0)),i.push(n.getX(e)),i.push(n.getX(e+1));else for(let e=0;e<r;e++)e%2==0?(i.push(n.getX(e)),i.push(n.getX(e+1)),i.push(n.getX(e+2))):(i.push(n.getX(e+2)),i.push(n.getX(e+1)),i.push(n.getX(e)));return i.length/3!==r&&console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.`),e.setIndex(i),e.clearGroups(),e}return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:`,t),e}function Lo(e,t,n=new Map){let r=e.isInterleavedBufferAttribute,i=r?e.data:e,a=r?i.stride:e.itemSize,o=r?n.get(i):void 0;if(o===void 0){let s=new i.array.constructor(t.length*a);for(let e=0;e<t.length;e++)for(let n=0;n<a;n++)s[e*a+n]=i.array[t[e]*a+n];o=r?new i.constructor(s,a,i.meshPerAttribute):new e.constructor(s,e.itemSize,e.normalized,e.meshPerAttribute),o.setUsage(i.usage),r&&n.set(i,o)}let s=r?new e.constructor(o,e.itemSize,e.offset,e.normalized):o;return s.name=e.name,r||(s.gpuType=e.gpuType),s}var Ro={pink:`#FF8FB8`,hotpink:`#FF4F9A`,lavender:`#D9CCFF`,lavenderDark:`#B9A6F5`,butter:`#FBEA9A`,mint:`#8FE3C8`,sky:`#A8DCFF`,peach:`#FFC2A8`,cream:`#FFF7F0`,gold:`#FFC83D`,ink:`#2B2330`},zo=null;function Bo(){return zo||(zo=new Je(new Uint8Array(lt.bands.length*4),lt.bands.length,1,Ie),zo.minFilter=zo.magFilter=B,zo.generateMipmaps=!1,Vo()),zo}function Vo(){if(!zo)return;let e=zo.image.data;lt.bands.forEach((t,n)=>t.forEach((t,r)=>e[n*4+r]=Math.round(t*255))),lt.bands.forEach((t,n)=>e[n*4+3]=255),zo.needsUpdate=!0}var Ho=new Map;function Uo(e=`#ffffff`,t=!1){let n=`${new Y(e).getHexString()}|${t}`,r=Ho.get(n);return r||(r=new y({color:e,vertexColors:t,gradientMap:Bo()}),Ho.set(n,r)),r}function Wo(e){let t=new Me(`#FFF7F0`,lt.ambient*Math.PI),n=new fe(`#FFF7F0`,lt.sun*Math.PI);return n.position.set(5,10,7),e.add(t,n,n.target),{ambient:t,sun:n,follow(e,r,i){n.target.position.set(e,r,i),n.position.set(e+5,r+10,i+7),t.intensity=lt.ambient*Math.PI,n.intensity=lt.sun*Math.PI}}}var Go=1.5,Ko=Ro.hotpink,qo={uRes:{value:new Pe(1,1)},...Fe.clone(Z.fog)},Jo=`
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
    float w = ${Go.toFixed(2)} * clamp(14.0 / max(clip.w, 1.0), 0.55, 1.0);
    clip.xy += dir * w * 2.0 / uRes * clip.w;
    gl_Position = clip;
    #include <fog_vertex>
  }
`,Yo=`
  #include <fog_pars_fragment>
  uniform vec3 uColor;
  void main() {
    gl_FragColor = vec4(uColor, 1.0);
    #include <fog_fragment>
  }
`,Xo=new Map;function Zo(e,t){let n=`${e}|${t}`,r=Xo.get(n);return r||(r=new rt({uniforms:{...qo,uColor:{value:new Y(e)},uBias:{value:t}},vertexShader:Jo,fragmentShader:Yo,side:1,fog:!0}),Xo.set(n,r)),r}var Qo=new WeakMap;function $o(e,t={}){Qo.set(e,t)}function es(e,t){let n=e.clone();for(let e of Object.keys(n.attributes))e!==`position`&&n.deleteAttribute(e);t!==void 0&&n.index&&n.setIndex(Array.from(n.index.array.slice(0,t)));let r=Fo(n,.001);return n.dispose(),r.computeVertexNormals(),r}var ts=new WeakMap;function ns(e,t){let n=ts.get(e);if(!n){let r=t.hull?.()??es(e,t.count),i=()=>{e.removeEventListener(`dispose`,i),ts.delete(e),r.dispose()};e.addEventListener(`dispose`,i),ts.set(e,n=r)}return n}var rs=new WeakMap;function is(e,t){let n=[];e.traverse(e=>{let t=e instanceof yt&&Qo.get(e.geometry);t&&n.push([e,t])});for(let[e,r]of n){let n=rs.get(e);if(!n){if(t===null)continue;n=new yt(ns(e.geometry,r)),n.raycast=()=>{},n.onBeforeRender=e=>void e.getSize(qo.uRes.value),rs.set(e,n),e.add(n)}n.visible=t!==null,t!==null&&(n.material=Zo(t,r.bias??0))}}function as(e,t,n,r){let i=new Uint8Array(e*t*4);for(let a=0;a<t;a++)for(let o=0;o<e;o++){let s=((t-1-a)*e+o)*4;i[s]=n[0],i[s+1]=n[1],i[s+2]=n[2],i[s+3]=Math.round(Math.min(1,Math.max(0,r(o+.5,a+.5)))*255)}let a=new Je(i,e,t,Ie,Re);return a.magFilter=tt,a.minFilter=$e,a.generateMipmaps=!0,a.needsUpdate=!0,a}function os(e,t,n){let r=e/t;if(r<=n[0][0])return n[0][1];for(let e=1;e<n.length;e++){let[t,i]=n[e];if(r<=t){let[a,o]=n[e-1];return o+(i-o)*(r-a)/(t-a||1)}}return n[n.length-1][1]}var ss=e=>1-e.reduce((e,t)=>e*(1-t),1),cs=(e={})=>new S().compose(new J(...e.at??[0,0,0]),new it().setFromEuler(new I(...e.rot??[0,0,0],e.order??`XYZ`)),new J(...e.scale??[1,1,1])),ls=new Y;function us(e,t,n={},r=!1){let i=e.index&&!r?e.toNonIndexed():e;i!==e&&e.dispose();for(let e of Object.keys(i.attributes))e!==`position`&&e!==`normal`&&i.deleteAttribute(e);i.applyMatrix4(cs(n)),ls.set(t);let a=i.attributes.position.count,o=new Float32Array(a*3);for(let e=0;e<a;e++)o.set([ls.r,ls.g,ls.b],e*3);return i.setAttribute(`color`,new q(o,3)),i}var Q={box:(e,t,n,r,i)=>us(new ft(e,t,n),r,i,!0),rbox:(e,t,n,r,i,a)=>us(new Mo(e,t,n,2,Math.min(r,e/2,t/2,n/2)*.999),i,a,!0),cyl:(e,t,n,r,i,a=16)=>us(new E(e,t,n,a),r,i,!0),cone:(e,t,n,r,i=16)=>us(new bt(e,t,i),n,r,!0),sphere:(e,t,n,r=18)=>us(new dt(e,r,Math.round(r*.7)),t,n,!0),capsule:(e,t,n,r)=>us(new He(e,t,5,14),n,r,!0),torus:(e,t,n,r,i=Math.PI*2)=>us(new st(e,t,8,24,i),n,r,!0),prism:(e,t,n,r)=>{let i=new re(e.map(([e,t])=>new Pe(e,t)));return us(new Ct(i,{depth:t,bevelEnabled:!1}).translate(0,0,-t/2),n,r)}};function $(e,t,n,r){let i=Q.sphere(1,e,{},t),a=i.attributes.position,o=new J;for(let e=0;e<a.count;e++)n(o.fromBufferAttribute(a,e)),a.setXYZ(e,o.x,o.y,o.z);i.computeVertexNormals();let s=i.attributes.normal,c=new Map,l=e=>`${Math.round(a.getX(e)*1e4)},${Math.round(a.getY(e)*1e4)},${Math.round(a.getZ(e)*1e4)}`;for(let e=0;e<a.count;e++){let t=l(e),n=c.get(t);n?n.add(o.fromBufferAttribute(s,e)):c.set(t,new J().fromBufferAttribute(s,e))}for(let e=0;e<a.count;e++){let t=o.copy(c.get(l(e))).normalize();s.setXYZ(e,t.x,t.y,t.z)}return i.applyMatrix4(cs(r))}function ds(e,t,n){let r=[...e].sort((e,t)=>e.z-t.z),i=r[0].pts.length,a=[],o=[],s=new Y,c=(e,t,n,r)=>{a.push(...e,...t,...n),s.set(r);for(let e=0;e<3;e++)o.push(s.r,s.g,s.b)},l=e=>Array.isArray(t)?t[e%t.length]:t,u=(e,t)=>[e.pts[t%i][0],e.pts[t%i][1],e.z];for(let e=0;e+1<r.length;e++)for(let t=0;t<i;t++){let n=u(r[e],t),i=u(r[e],t+1),a=u(r[e+1],t+1),o=u(r[e+1],t);c(n,i,a,l(t)),c(n,a,o,l(t))}for(let[e,t]of[[r[0],-1],[r[r.length-1],1]]){let n=[e.pts.reduce((e,t)=>e+t[0],0)/i,e.pts.reduce((e,t)=>e+t[1],0)/i,e.z];for(let r=0;r<i;r++)t>0?c(n,u(e,r),u(e,r+1),l(r)):c(n,u(e,r+1),u(e,r),l(r))}let d=new Le;return d.setAttribute(`position`,new q(new Float32Array(a),3)),d.applyMatrix4(cs(n)),d.computeVertexNormals(),d.setAttribute(`color`,new q(new Float32Array(o),3)),d}function fs(e){if(e.some(e=>e.index))for(let t of e)t.index||t.setIndex(ps(t.attributes.position.count));let t=No(e,!1);for(let t of e)t.dispose();if(!t)throw Error(`merge: parts have different attributes`);return t}var ps=e=>{let t=e>65535?new Uint32Array(e):new Uint16Array(e);for(let n=0;n<e;n++)t[n]=n;return new q(t,1)};function ms(e,t,n=!0){let r=new nt;return r.add(new yt(t.add(e),Uo(`#ffffff`,!0))),n&&$o(e),r}function hs(e,t,n){let r=e.reduce((e,t)=>e+(t.index??t.attributes.position).count,0),i=fs([...e,...t]),a=ms(i,n,!1);return r&&$o(i,{count:r}),a}var gs=null;function _s(e,t){gs??=as(64,64,[43,35,48],(e,t)=>os(Math.hypot(e-32,t-32),32,[[0,.34],[.62,.2],[1,0]]));let n=new yt(t.add(new F(e*2,e*2)),ys());return n.rotation.x=-Math.PI/2,n.position.y=.012,n.renderOrder=1,n}var vs=null,ys=()=>vs??=new Ce({map:gs,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4}),bs=new S,xs=new it,Ss=new J,Cs=new J,ws=new it().setFromAxisAngle(new J(1,0,0),-Math.PI/2),Ts=class{o;mesh;pool=[];next=0;live=0;palette;constructor(e,t){this.o=e;let n=e.kind===`foam`?new ke(.5,16):new W(.5,0),r=new Ce({color:e.color??`#FFFFFF`,transparent:(e.opacity??1)<1,opacity:e.opacity??1,depthWrite:e.kind!==`foam`});e.kind===`foam`&&(r.polygonOffset=!0,r.polygonOffsetFactor=-2),this.mesh=t.add(new _(t.add(n),t.add(r),e.count)),this.mesh.instanceMatrix.setUsage(k),this.mesh.frustumCulled=!1,this.mesh.renderOrder=+(e.kind===`foam`);for(let t=0;t<e.count;t++)this.pool.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,age:1,life:0,size:0,color:0});if(this.palette=(e.colors??[]).map(e=>new Y(e)),this.palette.length)for(let t=0;t<e.count;t++)this.mesh.setColorAt(t,this.palette[0]);this.mesh.count=0}emit(e,t,n,r,i,a,o,s,c=-1){let l=this.pool[this.next];this.next=(this.next+1)%this.pool.length,l.x=e,l.y=t,l.z=n,l.vx=r,l.vy=i,l.vz=a,l.age=0,l.life=o,l.size=s,l.color=this.palette.length?c>=0?c%this.palette.length:Math.floor(Math.random()*this.palette.length):0}burst(e,t,n,r,i,a,o=.22,s=-1){for(let c=0;c<r;c++){let r=Math.random()*Math.PI*2,c=i*(.4+Math.random()*.6);this.emit(e,t,n,Math.cos(r)*c,a*(.6+Math.random()*.6),Math.sin(r)*c,.5+Math.random()*.4,o*(.6+Math.random()*.8),s)}}get busy(){return this.live>0}update(e){if(this.live===0&&!this.pool.some(e=>e.age<e.life)){this.mesh.visible=!1;return}let t=this.o.kind===`foam`,n=0;for(let r of this.pool){if(r.age>=r.life||(r.age+=e,r.age>=r.life))continue;let i=r.age/r.life;r.x+=r.vx*e,r.z+=r.vz*e;let a;t?(r.vx*=Math.exp(-2*e),r.vz*=Math.exp(-2*e),a=r.size*Math.sqrt(Math.min(1,i*4))*(1-i*i),xs.copy(ws)):(r.vy-=(this.o.gravity??14)*e,r.y+=r.vy*e,r.y<0&&(r.age=r.life),a=r.size*(1-i),xs.identity()),bs.compose(Ss.set(r.x,r.y,r.z),xs,Cs.set(a,a,a)),this.palette.length&&this.mesh.setColorAt(n,this.palette[r.color]),this.mesh.setMatrixAt(n++,bs)}if(this.live=n,this.mesh.count=n,this.mesh.visible=n>0,n===0)return;let r=this.mesh.instanceMatrix;r.clearUpdateRanges(),r.addUpdateRange(0,n*16),r.needsUpdate=!0;let i=this.mesh.instanceColor;i&&(i.clearUpdateRanges(),i.addUpdateRange(0,n*3),i.needsUpdate=!0)}},Es=[`painted`,`round`],Ds=[`soft`,`line`,`bold`,`swoop`,`comma`,`dot`,`straight`,`bushy`],Os=[`gap`,`slide`,`angle`,`length`,`thickness`,`arch`,`peak`,`inner`,`outer`,`soft`,`hairs`];function ks(e,t){let n=t.brow===null?null:t.brow?{...e?.brow,...t.brow}:e?.brow;return{...e,...t,...n===void 0?{}:{brow:n}}}function As(e){let t=e.brow===null?[[`brow`,`none`]]:Object.entries(e.brow??{}).map(([e,t])=>[`brow.${e}`,t]);return[...Object.entries(e).filter(([e])=>e!==`brow`),...t].filter(([,e])=>e!==void 0).map(([e,t])=>`${e}:${e.endsWith(`color`)?String(t).replace(`#`,``):typeof t==`boolean`?+!!t:t}`).join(`,`)}function js(e){let t={};for(let n of e.split(`,`)){let[e,r=``]=n.split(`:`);e===`color`&&/^[0-9a-f]{6}$/i.test(r)?t.color=`#${r.toUpperCase()}`:e===`lashes`?t.lashes=r===`1`:e===`style`&&Es.includes(r)?t.style=r:(e===`width`||e===`height`||e===`iris`||e===`irisX`||e===`irisY`||e===`hood`||e===`cheek`||e===`pupil`||e===`tilt`||e===`spacing`||e===`y`||e===`lashCount`||e===`lashLength`||e===`lidLine`||e===`rim`||e===`shine`||e===`lidShow`||e===`patch`)&&r!==``&&Number.isFinite(Number(r))?t[e]=Number(r):e===`brow`&&r===`none`?t.brow=null:e===`brow.style`&&Ds.includes(r)?t.brow={...t.brow,style:r}:e===`brow.color`&&/^[0-9a-f]{6}$/i.test(r)?t.brow={...t.brow,color:`#${r.toUpperCase()}`}:e.startsWith(`brow.`)&&Os.includes(e.slice(5))&&r!==``&&Number.isFinite(Number(r))&&(t.brow={...t.brow,[e.slice(5)]:Number(r)})}return t}var Ms=[`sunhat`,`spare-hat`,`sunglasses`,`floaties`,`scrubs`,`scrub-cap`,`apron`,`chef-hat`,`smock`,`gloves`,`mongkhon`],Ns={width:1.02,iris:[.84,.84],irisAt:[.22,-.07],pupil:[.345,.345],pupilAt:[.02,-.05],shine:[.36,.32,.2],reach:1.5,scale:1.04,turn:.15},Ps={style:`painted`,color:`#633219`,width:1,height:1,iris:1,irisX:0,pupil:.62,irisY:0,hood:0,cheek:0,tilt:8,spacing:1,y:0,patch:1,lashes:!1,lashCount:3,lashLength:1,lidLine:0,rim:0,shine:1,lidShow:0},Fs={iris:.8,irisAt:.15,hoodDrop:.5,cheekRise:.62,shine:[.3,.36,.29,.25],glint:[.4,-.44,.1],shineK:.8,line:[.03,.15],shadow:.4,shadowK:.32,socket:[.24,.2]},Is=[[-25,0],[0,.4],[25,.95],[70,1],[115,.75],[155,.3],[185,0]],Ls={monkey:{width:.95,height:.8,iris:1.06,irisX:.4,spacing:.77},bear:{width:1.05,height:.92,iris:1.06,irisX:.4,spacing:.9,color:`#8A5426`},hornbill:{width:.95,height:.85,iris:1.06,irisX:.4,spacing:1},pelican:{color:`#8A4A1C`,width:.95,height:.95,iris:1,irisX:.5,spacing:.95},hen:{width:.95,height:.85,iris:1.12,irisX:.5,spacing:.85,tilt:2},puppy:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.95,tilt:4},pony:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.95,tilt:4},buffalo:{width:1.05,height:.95,iris:1.06,irisX:.4,spacing:.9,tilt:5},beaver:{width:1.1,height:1,iris:1.06,irisX:.45,spacing:.95,tilt:4},panda:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.92,tilt:4},elephant:{width:1.1,height:1,iris:1.06,irisX:.4,spacing:.945,tilt:4},raccoon:{width:1,height:.92,iris:1.06,irisX:.4,spacing:.935,tilt:4},otter:{width:1,height:.92,iris:1.06,irisX:.4,spacing:.88,tilt:4},tortoise:{width:1,height:.92,iris:1.06,irisX:.4,spacing:.9,tilt:4},gecko:{width:.9,height:.7,iris:1.06,irisX:.4,spacing:.98,tilt:4}},Rs={width:1,height:.95,iris:1,irisX:.75,pupil:.5,irisY:0,hood:.12,cheek:0,tilt:2},zs={beaver:{color:`#69351B`,width:.94,height:.9,iris:.97,irisX:.35,pupil:.64,irisY:-.2,hood:.09,cheek:.21,tilt:9,spacing:.92,y:.01},moose:{color:`#79411E`,width:.91,height:.91,iris:.94,irisX:.29,pupil:.56,irisY:-.22,hood:.29,cheek:.09,tilt:3,spacing:.83,y:.07},otter:{color:`#7A4424`,width:.92,height:.92,iris:1,irisX:.5,pupil:.6,irisY:-.05,hood:.12,cheek:.1,tilt:4,spacing:.88,y:-.035},"sea-otter":{color:`#49302B`,width:.89,height:.86,iris:1.03,irisX:.36,pupil:.72,irisY:-.21,cheek:.17,tilt:5,spacing:.94},penguin:{color:`#573522`,width:.89,height:.85,iris:1,irisX:.36,pupil:.66,irisY:-.2,hood:.08,cheek:.14,tilt:6,spacing:.9,y:-.025},hornbill:{color:`#633219`,width:.85,height:.785,iris:.81,irisX:.6,pupil:.55,irisY:-.26,hood:.18,cheek:.06,tilt:4,spacing:.85,y:.1},tern:{color:`#394E69`,width:.87,height:.8,iris:.98,irisX:.32,pupil:.65,irisY:-.17,hood:.09,cheek:.15,tilt:9,spacing:.92,y:-.03},fox:{color:`#914711`,width:.93,height:.83,iris:.97,irisX:.36,pupil:.62,irisY:-.18,hood:.16,cheek:.21,tilt:12,spacing:.9,y:-.025},pony:{color:`#4C9A50`,width:.9,height:.94,iris:1.08,irisX:.45,pupil:.56,irisY:-.1,hood:.16,cheek:0,tilt:12,spacing:.98,y:.04,lashCount:5,lashLength:1.15},tortoise:{color:`#D9781E`,width:1.05,height:.885,iris:.945,irisX:.22,pupil:.7,irisY:-.16,hood:.1,cheek:.12,tilt:9,spacing:.91,y:.03,lashCount:3,lashLength:.7,lidLine:.5,rim:.1,shine:.68,lidShow:.15},puppy:{color:`#6B3A1E`,width:.85,height:.785,iris:1.04,irisX:.15,pupil:.52,irisY:-.28,hood:.2,cheek:0,tilt:11,spacing:.83},panda:{color:`#33201A`,width:.8,height:.8,iris:1.2,irisX:1,pupil:.72,irisY:-.15,hood:0,cheek:0,tilt:0,spacing:.94,y:-.02,patch:1.25},bear:{width:.88,height:.88,iris:.8,irisX:.08,pupil:.6,irisY:-.08,hood:.2,cheek:.08,tilt:4,spacing:.84,lidLine:.6,rim:.6,shine:.5},polarbear:{width:.88,height:.88,iris:.8,irisX:.08,pupil:.6,irisY:-.08,hood:.2,cheek:.08,tilt:4,spacing:.84,lidLine:.6,rim:.6,shine:.5},buffalo:{color:`#5E3418`,spacing:.92},hen:{color:`#6A3818`,width:1,height:1,iris:.64,irisX:.15,pupil:.62,irisY:-.3,hood:1,cheek:0,tilt:10,spacing:.8,lidShow:1,lidLine:.35,rim:.3,shine:.5,lashCount:5,lashLength:1.3},pelican:{color:`#8A4A1C`,width:.85,height:.785,iris:.93,irisX:.35,pupil:.67,irisY:-.18,hood:.36,cheek:.1,tilt:5,spacing:.93,y:-.06},raccoon:{color:`#3E2416`,width:1,height:.97,iris:.98,irisX:.5,pupil:.72,irisY:-.18,hood:.05,cheek:0,tilt:2,spacing:.92},gecko:{color:`#C26A1A`,width:1,height:.92,iris:1.04,irisX:.14,pupil:.74,irisY:-.27,hood:.24,cheek:.12,tilt:4,spacing:1.18},elephant:{color:`#3A2418`,width:.95,height:.95,iris:.89,irisX:.2,pupil:.58,irisY:-.3,hood:0,cheek:.14,tilt:8,spacing:.92},monkey:{color:`#4E3714`,width:.9,height:.785,iris:1,irisX:.6,pupil:.66,irisY:-.12,hood:.2,cheek:.1,tilt:0,spacing:.81}},Bs={style:`soft`,angle:-9,gap:1.5,length:.9,thickness:2.1,arch:.36,soft:.45,hairs:.5},Vs={style:`swoop`,angle:-7,gap:1.1},Hs={style:`line`,gap:1.35,angle:-5},Us={style:`soft`,gap:1.2,thickness:1,angle:-1,length:.8,arch:.25,soft:.6},Ws={style:`round`,lashes:!1,brow:null},Gs={style:`round`,brow:null},Ks={style:`painted`,color:`#3A2418`,width:.85,height:.785,iris:.97,irisX:0,tilt:7,spacing:.825,brow:{style:`straight`,color:`#2F2A3A`,thickness:1.4,angle:-6}},qs={style:`painted`,color:`#3A2418`,width:1,height:.885,iris:1,irisX:.15,tilt:7,spacing:.93,lashes:!0,brow:{style:`comma`,angle:-10,gap:1.4,color:`#53476F`}},Js={unicorn:()=>({style:`painted`,brow:{style:`soft`,color:`#805178`}}),pony:({mane:e})=>({style:`round`,brow:{style:`bold`,color:Ys(e?.[0]??`#804A35`),angle:-12,gap:1.6,length:.85,thickness:1.1,arch:.28}}),fox:()=>({style:`round`,brow:{style:`comma`,color:`#80412B`,angle:-4,gap:1.15}}),panda:()=>Gs,buffalo:({lashes:e})=>e?qs:Ks,beaver:({dark:e})=>({style:`round`,brow:{style:`swoop`,color:e,gap:1.3,angle:-5,length:.95,peak:.46,hairs:.43}}),moose:()=>({style:`round`,brow:{style:`bushy`,color:`#4C3027`,angle:-2,gap:1.45,length:1.04,arch:.21,inner:.86,outer:.32,soft:.48}}),otter:({dark:e})=>({style:`round`,brow:{style:`bold`,color:e,angle:-11,gap:1.05,length:1.15,thickness:1.25,arch:.3}}),"sea-otter":()=>({style:`round`,brow:{style:`soft`,color:`#594142`,length:.8,gap:1.18,angle:-4,thickness:1.3,hairs:.4}}),penguin:()=>({style:`round`,brow:{style:`dot`,color:`#615169`,angle:-1,gap:.75,thickness:.84}}),tern:()=>({style:`round`,brow:{style:`comma`,color:`#454054`,angle:4,gap:1.05,slide:.12,thickness:.91}}),hornbill:()=>({style:`round`,brow:{style:`soft`,color:`#302235`,angle:-6,gap:.7,length:.72,thickness:1.12}}),hen:()=>({style:`round`,lashes:!0,brow:{style:`line`,color:`#D9B48C`,gap:.9,angle:-9,arch:.3,thickness:.8}}),pelican:()=>({style:`round`,brow:{style:`soft`,color:`#5C3A2A`,thickness:1.25,gap:1.05,angle:-8,length:.8,arch:.3}}),tortoise:()=>({style:`round`,brow:null}),gecko:e=>Zs(e.fur),bear:e=>tc(e.fur),polarbear:e=>tc(e.fur),puppy:e=>ec(e.fur),elephant:e=>$s(e.fur),monkey:e=>Qs(e.fur),raccoon:()=>Ws};function Ys(e){let[t,n,r]=rc(e);return ic(t,Math.min(.5,n),Math.min(.3,r*.62))}var Xs={style:`soft`,gap:.3,angle:-10,length:1.1,thickness:.7,arch:.4,peak:.5,inner:.2,outer:.2,soft:.3};function Zs(e){let[t,n,r]=rc(e);return{style:`round`,brow:{...Xs,color:ic(t,n*.72,r*.8)}}}function Qs(e){let t=parseInt(e.slice(1),16),n=[t>>16,t>>8&255,t&255],[r,i,a]=rc(e),o=(Math.max(...n)-Math.min(...n))/255>.15?ic(r+9,.59,.19):`#4E3714`,s=ic(r-2,Math.min(.45,i*.82),Math.min(.46,a*.79));return{style:`round`,color:o,lashes:!1,brow:{...Us,color:s}}}function $s(e){let[t,n]=rc(e),r=ic(t+20,Math.min(.2,n*.5),.24);return{style:`round`,color:`#3A2418`,lashes:!1,brow:{...Hs,color:r}}}function ec(e){let t=parseInt(e.slice(1),16),n=[t>>16,t>>8&255,t&255],[r,i,a]=rc(e),o=(Math.max(...n)-Math.min(...n))/255>.15?ic(r-13,Math.min(.62,i*.75),.27):`#6B3A1E`,s=ic(r-3,Math.min(.5,i*.42),Math.max(.22,a*.64));return{style:`round`,color:o,lashes:!1,brow:{...Vs,color:s}}}function tc(e){let t=parseInt(e.slice(1),16),n=[t>>16,t>>8&255,t&255],[r,i,a]=rc(e),o=(Math.max(...n)-Math.min(...n))/255>.15?ic(r+10,Math.min(.76,Math.max(.5,i*1.6)),.44):`#8A5220`,s=Math.min(.6,.42/Math.max(a,.01)),c=`#`+n.map(e=>Math.round(e*s).toString(16).padStart(2,`0`)).join(``).toUpperCase();return{style:`round`,color:o,...a>.75?{lidLine:.35,rim:.2}:{},brow:{...Bs,color:c}}}function nc(e){return ks(Js[e.species](e),e.eye??{})}function rc(e){let t=parseInt(e.slice(1),16),n=(t>>16)/255,r=(t>>8&255)/255,i=(t&255)/255,a=Math.max(n,r,i),o=Math.min(n,r,i),s=(a+o)/2,c=a-o;if(!c)return[0,0,s];let l=c/(1-Math.abs(2*s-1));return[((a===n?(r-i)/c%6:a===r?(i-n)/c+2:(n-r)/c+4)*60+360)%360,l,s]}function ic(e,t,n){let r=r=>{let i=(r+e/30)%12;return Math.round(255*(n-t*Math.min(n,1-n)*Math.max(-1,Math.min(i-3,9-i,1))))};return`#`+[r(0),r(8),r(4)].map(e=>e.toString(16).padStart(2,`0`)).join(``).toUpperCase()}var ac={width:[.75,1.3],height:[.685,1.3],iris:[.6,1.2],irisX:[0,1],pupil:[.4,.85],irisY:[-.3,.3],hood:[0,1.2],cheek:[0,.6],tilt:[-4,16],spacing:[.77,1.3],y:[-.1,.1],lashCount:[2,7],lashLength:[.6,1.8],patch:[.7,1.6],lidLine:[0,1],rim:[0,1],shine:[.3,1.3],lidShow:[0,1]},oc={soft:{thick:.095,span:1,arch:.17,peak:.45,inner:.65,outer:.1,soft:.1,hairs:0},line:{thick:.07,span:1.04,arch:.24,peak:.42,inner:.4,outer:.05,soft:.35,hairs:.45},bold:{thick:.16,span:.96,arch:.2,peak:.52,inner:.3,outer:.08,soft:.3,hairs:.3},swoop:{thick:.16,span:.92,arch:.3,peak:.6,inner:1,outer:.05,soft:.45,hairs:.25},comma:{thick:.12,span:.55,arch:.16,peak:.55,inner:.65,outer:.1,soft:.1,hairs:0},dot:{thick:.115,span:.34,arch:.07,peak:.5,inner:1,outer:.75,soft:.2,hairs:0},straight:{thick:.11,span:1,arch:.06,peak:.5,inner:.65,outer:.1,soft:.1,hairs:0},bushy:{thick:.2,span:1,arch:.12,peak:.45,inner:.7,outer:.2,soft:.3,hairs:.8}},sc={color:`#7A4A38`,gap:1,slide:0,angle:0,length:1,thickness:1},cc=lc(`soft`);function lc(e){let{arch:t,peak:n,inner:r,outer:i,soft:a,hairs:o}=oc[e];return{style:e,...sc,arch:t,peak:n,inner:r,outer:i,soft:a,hairs:o}}var uc={gap:[.3,2.2],slide:[-.5,.5],angle:[-25,25],length:[.5,1.4],thickness:[.4,2.2],arch:[-.15,.5],peak:[.2,.8],inner:[0,1],outer:[0,1],soft:[0,1],hairs:[0,1]};function dc(e){if(!e)return null;let t=lc(e.style&&Ds.includes(e.style)?e.style:`soft`);e.color&&/^#[0-9a-f]{6}$/i.test(e.color)&&(t.color=e.color);for(let n of Os){let[r,i]=uc[n],a=e[n]===void 0?NaN:Number(e[n]);Number.isFinite(a)&&(t[n]=Math.min(i,Math.max(r,a)))}return t}function fc(e,t){let n=e?.style===`round`?{...Rs,...t&&zs[t]}:t&&Ls[t],r={...Ps,...n,...e};for(let e of Object.keys(ac)){let[t,n]=ac[e],i=Number(r[e]);r[e]=Number.isFinite(i)?Math.min(n,Math.max(t,i)):Ps[e]}return r.lashCount=Math.round(r.lashCount??3),/^#[0-9a-f]{6}$/i.test(r.color)||(r.color=Ps.color),Es.includes(r.style)||(r.style=Ps.style),r}function pc(e){let t=Math.min(1.4,Ns.width*e.width/e.height),n=Math.min(e.iris*Math.sqrt(t/Ns.width),t*.86/Ns.iris[0],.97/Ns.iris[1]),r=Ns.iris[0]*n,i=Ns.iris[1]*n,a=(t-r-.02)*(1-e.irisX),o=Ns.irisAt[1]+e.irisY;return{A:t,ia:r,ib:i,icx:a,icy:o,pupil:[Ns.pupil[0]*(r/Ns.iris[0]),Ns.pupil[1]*(i/Ns.iris[1])],pupilAt:[a+Ns.pupilAt[0],o+Ns.pupilAt[1]],shine:[a+(Ns.shine[0]-Ns.irisAt[0])*n,o+(Ns.shine[1]-Ns.irisAt[1])*n,Ns.shine[2]*n],tilt:e.tilt*Math.PI/180,reach:mc(t,e)}}var mc=(e,t)=>Math.max(Ns.reach,e+.42)+(t.style===`round`&&t.lashes?.45*Math.max(0,(t.lashLength??1)-1):0),hc=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)],gc=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],_c=e=>e<0?0:e>1?1:e,vc=(e,t)=>Math.sqrt(e*e+t*t),yc=(e,t,n)=>{let r=_c((n-e)/(t-e));return r*r*(3-2*r)};function bc([e,t,n]){e/=255,t/=255,n/=255;let r=Math.max(e,t,n),i=Math.min(e,t,n),a=(r+i)/2,o=r-i;if(o<1e-6)return[0,0,a];let s=a>.5?o/(2-r-i):o/(r+i);return[(r===e?(t-n)/o+(t<n?6:0):r===t?(n-e)/o+2:(e-t)/o+4)/6,s,a]}function xc(e,t,n){if(t<1e-6)return[n*255,n*255,n*255];let r=n<.5?n*(1+t):n+t-n*t,i=2*n-r,a=e=>(e-=Math.floor(e),e<1/6?i+(r-i)*6*e:e<.5?r:e<2/3?i+(r-i)*(2/3-e)*6:i);return[a(e+1/3)*255,a(e)*255,a(e-1/3)*255]}var Sc=hc(`#2E1A16`),Cc=hc(`#5A3A34`),wc=[255,255,255],Tc=hc(`#D6CEE2`),Ec=hc(`#E4DDEA`),Dc=hc(`#FDFBFF`),Oc=hc(`#5B4A78`),kc=hc(`#3A2438`),Ac=hc(`#6E4E58`),jc=hc(`#8A5230`);function Mc(e,t){e[t]=Sc[0],e[t+1]=Sc[1],e[t+2]=Sc[2]}function Nc(e,t,n,r){let i=(1+(t+r)/Math.min(e,1))**2;return(t,a)=>{if((t/e)**2+a*a<i)return!1;for(let e of n)if(t>=e.box[0]-r&&t<=e.box[2]+r&&a>=e.box[1]-r&&a<=e.box[3]+r)return!1;return!0}}function Pc(e,t,n,r,i,a){let o=(e-n)/i,s=(t-r)/a,c=vc(o,s);if(c<1e-6)return-Math.min(i,a);let l=vc(o/i,s/a)/c;return(c-1)/l}function Fc(e,t){if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++)if(t<=e[n][0]){let[r,i]=e[n-1],[a,o]=e[n];return i+(o-i)*(t-r)/(a-r)}return e[e.length-1][1]}var Ic=[[-6,0],[10,.17],[35,.27],[65,.25],[95,.18],[125,.1],[150,.04],[168,0]];function Lc(e,t,n,r){let i=[],a=[];for(let o=0;o<=14;o++){let s=o/14,c=1-s;i.push([c*c*e[0]+2*c*s*t[0]+s*s*n[0],c*c*e[1]+2*c*s*t[1]+s*s*n[1]]),a.push(r*(1-s)**.85+.004)}let o=i.map(e=>e[0]),s=i.map(e=>e[1]);return{pts:i,r:a,box:[Math.min(...o)-r,Math.min(...s)-r,Math.max(...o)+r,Math.max(...s)+r]}}function Rc(e,t,n){if(t<e.box[0]||t>e.box[2]||n<e.box[1]||n>e.box[3])return 1;let r=1;for(let i=1;i<e.pts.length;i++){let[a,o]=e.pts[i-1],[s,c]=e.pts[i],l=s-a,u=c-o,d=_c(((t-a)*l+(n-o)*u)/(l*l+u*u||1)),f=vc(t-a-l*d,n-o-u*d)-(e.r[i-1]+(e.r[i]-e.r[i-1])*d);f<r&&(r=f)}return r}function zc(e,t){let n=t*Math.PI/180,r=[-Math.cos(n)/e,Math.sin(n)],i=vc(r[0],r[1]);return{at:[-e*Math.cos(n),Math.sin(n)],out:[r[0]/i,r[1]/i]}}function Bc(e){let t=(t,n,r,i)=>{let{at:a,out:o}=zc(e,t),s=[o[0]-i,o[1]+.1],c=vc(s[0],s[1]),l=[s[0]/c,s[1]/c],u=[a[0]-o[0]*.04,a[1]-o[1]*.04],d=[u[0]+l[0]*n,u[1]+l[1]*n+.04];return Lc(u,[u[0]+l[0]*n*.55,u[1]+l[1]*n*.55-.015],d,r)},{at:n}=zc(e,12);return[Lc([n[0]+.1,n[1]+.02],[n[0]-.06,n[1]-.01],[n[0]-.2,n[1]-.07],.11),t(34,.19,.075,.6),t(56,.15,.06,.5)]}function Vc(e){let t=Math.min(1.4,Ns.width*e.width/e.height),n=Math.min(Fs.iris*e.iris*Math.sqrt(t/Ns.width),t-.06),r=(t-n-.06)*(1-e.irisX),i=Fs.irisAt+e.irisY,a=1-Fs.hoodDrop*e.hood,o=(n,r)=>r>0&&e.hood>0?Pc(n,r,0,0,t,a):-1/0,[s,c]=[t*1.35,.75],l=-1-c+Fs.cheekRise*e.cheek;return{A:t,r:n,cx:r,cy:i,lidTo:o,cheekTo:(t,n)=>e.cheek>0?-Pc(t,n,0,l,s,c):-1/0,tilt:e.tilt*Math.PI/180,reach:mc(t,e)}}function Hc(e,t,n=!1){let r=new Uint8Array(t*t*4),{A:i,r:a,cx:o,cy:s,lidTo:c,cheekTo:l,tilt:u,reach:d}=Vc(e),f=2*d/t,p=e=>_c(.5-e/f),[m,h,g]=bc(hc(e.color)),_=hc(e.color),v=xc(m,Math.min(1,h*1.1),g*.42),y=xc(m,Math.min(1,h*.9),g*.22),b=xc(m,Math.min(1,h*1.2+.1),Math.min(.8,g+(1-g)*.5)),x=xc(m,h*.35,.05),S=a*e.pupil,C=n?-1:1,w=e.shine??1,T=Fs.shineK+(1-Fs.shineK)*_c((1-w)/.5),E=yc(.5,.85,w),[D,O,k,A]=[o+C*Fs.shine[0]*a,s+Fs.shine[1]*a,Fs.shine[2]*a*w,Fs.shine[3]*a*w],[j,M,N]=[o-C*Fs.glint[0]*a,s+Fs.glint[1]*a,Fs.glint[2]*a],P=e.lidLine??0,F=e.rim??0,I=gc(Cc,Sc,P),ee=e.hood>0?e.lidShow??0:0,te=e.lashes?Uc(i,1-Fs.hoodDrop*e.hood,e.lashCount??3,e.lashLength??1):[],ne=e.lid?hc(e.lid):null,re=Math.cos(u),L=Math.sin(u),R=Nc(i,Fs.socket[0],te,f);for(let n=0;n<t;n++){let u=(n+.5)/t*2*d-d;for(let m=0;m<t;m++){let h=(m+.5)/t*2*d-d,g=h*re+u*L,C=u*re-h*L;if(R(g,C)){Mc(r,(n*t+m)*4);continue}let w=Sc,ie=0,z=(e,t)=>{if(t<=0)return;let n=t+ie*(1-t);w=gc(w,e,ie<=0?1:t/n),ie=n},ae=Pc(g,C,0,0,i,1),oe=c(g,C),se=l(g,C),B=Math.max(ae,oe,se),V=Math.max(F*.8,Fc(Is,Math.atan2(C,-g/i)*180/Math.PI)),ce=(Fs.line[0]+(Fs.line[1]-Fs.line[0])*V)*(1+.5*P);if(B>0&&B<Fs.socket[0]&&z(kc,Fs.socket[1]*(1-yc(0,Fs.socket[0],B))*(.55+.45*yc(-.6,.9,C))),ee>0&&oe>0&&ae<.05&&se<=0&&(z(jc,ee*(.2+.14*yc(.3,0,oe))*p(ae)),z(I,ee*.45*p(Math.abs(ae+.012)-.014)*yc(0,.25,C))),B<ce){let t=gc(Dc,Ec,yc(-.42,0,ae)*.8);t=gc(t,wc,yc(-.3,-.9,C)*.5),z(t,p(B));let n=vc(g-o,C-s)/a,r=(n-1)*a;if(r<f){let t=(C-s)/a,i=gc(_,v,yc(-.15,.85,t)*.8);i=gc(i,b,yc(-.05,-.85,t)*yc(e.pupil*.8,.9,n)*.85);let c=Math.sin(Math.atan2(C-s,g-o)*26)*.07*yc(e.pupil,.9,n)*(1-yc(.85,1,n));i=gc(i,c>0?b:v,Math.abs(c)),i=gc(i,y,yc(.8,1,n)*.9),z(i,Math.min(p(r),p(B))),z(x,yc(.04,-.04,(n*a-S)/a)*p(B))}z(Oc,yc(-Fs.shadow,0,Math.max(ae,oe))*yc(-.2,.55,C)*Fs.shadowK*p(B)),z(wc,p(Pc(g,C,D,O,k,A))*p(B)*T),z(wc,p(vc(g-j,C-M)-N)*p(B)*.95*Fs.shineK*E),ne&&z(ne,p(.2+.08*(1-(g/i)**2)-C)*p(B));let c=Math.min(p(-B-.004),p(B-ce));z(gc(Ac,I,yc(.15,.55,V)),c*(.5+.5*yc(0,.4,V)))}for(let e of te){let t=Rc(e,g,C);t<f&&z(Sc,p(t)*p(-B))}let H=(n*t+m)*4;r[H]=Math.round(w[0]),r[H+1]=Math.round(w[1]),r[H+2]=Math.round(w[2]),r[H+3]=Math.round(ie*255)}}return r}function Uc(e,t,n=3,r=1){let i=(n,r,i,a)=>{let o=zc(e,n),s=[o.at[0],o.at[1]*t],c=o.out,l=[-c[1],c[0]],u=[s[0]-c[0]*.09,s[1]-c[1]*.09],d=[u[0]+(c[0]+l[0]*a)*r*.6,u[1]+(c[1]+l[1]*a)*r*.6];return Lc(u,d,[d[0]+(c[0]+l[0]*a*.2)*r*.45,d[1]+(c[1]+l[1]*a*.2)*r*.45+r*.3],i)};if(n===3)return[i(12,.34*r,.12,.55),i(32,.42*r,.13,.6),i(54,.34*r,.11,.65)];let a=.125*Math.sqrt(3/n);return Array.from({length:n},(e,t)=>{let o=t/(n-1);return i(14+56*o,(.32+.1*Math.sin(Math.PI*Math.min(1,o*1.25)))*r,a*(1-.15*o),.5+.2*o)})}function Wc(e,t=512,n=!1){if(e.style===`round`)return Hc(e,t,n);let r=new Uint8Array(t*t*4),{A:i,ia:a,ib:o,icx:s,icy:c,pupil:[l,u],pupilAt:[d,f],shine:[p,m,h],tilt:g,reach:_}=pc(e),v=2*_/t,y=e=>_c(.5-e/v),[b,x,S]=bc(hc(e.color)),C=hc(e.color),w=xc(b,Math.min(1,x*1.05),S*.42),T=xc(b,Math.min(1,x*1.08),Math.min(.8,S+(1-S)*.24)),E=xc(b,x*.7,S*.24),D=e.lashes?Bc(i):[],O=e.lashes?1:.8,k=e.lid?hc(e.lid):null,A=Math.cos(g),j=Math.sin(g),M=Nc(i,.06,D,v);for(let e=0;e<t;e++){let n=(e+.5)/t*2*_-_;for(let g=0;g<t;g++){let b=(g+.5)/t*2*_-_,x=b*A+n*j,S=n*A-b*j;if(M(x,S)){Mc(r,(e*t+g)*4);continue}let N=Sc,P=0,F=(e,t)=>{if(t<=0)return;let n=t+P*(1-t);N=gc(N,e,P<=0?1:t/n),P=n},I=Pc(x,S,0,0,i,1),ee=Math.atan2(S,-x/i)*180/Math.PI;if(I<.06){let e=gc(wc,Tc,yc(.25,.85,S)*.9);e=gc(e,Ec,yc(-.14,0,I)*.8),F(e,y(I));let t=Pc(x,S,s,c,a,o);if(t<v){let e=(S-c)/o,n=vc((x-s)/a,e),r=gc(C,w,yc(-.2,.85,e)*.9);r=gc(r,T,yc(-.35,-.95,e)*.55*(1-yc(.9,1,n))),r=gc(r,w,yc(.75,1,n)*.55),r=gc(r,E,yc(.07,-.07,Pc(x,S,d,f,l,u))*.6),F(r,Math.min(y(t),y(I)))}if(F(wc,y(vc(x-p,S-m)-h)*y(I)),k){let e=.16+.1*(1-(x/i)**2);F(k,y(e-S)*y(I-.02)),F(Sc,y(Math.abs(S-e)-.045*(.5+.5*yc(.6,-.8,x/i)))*y(I))}let n=k?.16+.1*(1-(x/i)**2):1/0;if(F(Sc,y(Math.abs(I+.004)-.016)*.32*y(S-n)),!k&&ee>0){let e=Fc(Ic,ee)*O;e>0&&F(Sc,Math.min(y(I-Math.min(.035,e*.3)),y(-(I+e))))}}for(let e of D){let t=Rc(e,x,S);t<v&&F(Sc,y(t))}let te=(e*t+g)*4;r[te]=Math.round(N[0]),r[te+1]=Math.round(N[1]),r[te+2]=Math.round(N[2]),r[te+3]=Math.round(P*255)}}return r}function Gc(e,t){let n=pc(e).A,r=oc[t.style],i=r.thick*t.thickness,a=((1-Math.min(1,r.span))*.12+t.slide*.6)*n,o=-n*t.length*1.02*r.span+a,s=n*t.length*.72*r.span+a,c=Math.log(.5)/Math.log(t.peak),l=Math.tan(((e.tilt-8)*.6+t.angle)*Math.PI/180),u=new Float32Array(41),d=new Float32Array(41),f=new Float32Array(41),p=e=>Math.sin(Math.PI/2*_c(e))**.85,m=0;for(let e=0;e<=40;e++){let n=e/40;u[e]=o+(s-o)*n,d[e]=t.arch*(Math.sin(Math.PI*n**c)-.5)-l*u[e];let r=t.outer+(1-t.outer)*p(n/.55),a=t.inner+(1-t.inner)*p((1-n)/.45);f[e]=i*Math.max(.07,r*a),m=Math.max(m,Math.abs(u[e])+f[e],Math.abs(d[e])+f[e])}return{xs:u,ys:d,rs:f,N:40,thick:i,length:s-o,up:.98+.28*t.gap+i,reach:Math.max(.6,m+i*(.5*t.soft+.5*t.hairs)+.12)}}function Kc(e,t,n=qc,r=Gc(e,t).reach){let i=new Uint8Array(n*n*4),{xs:a,ys:o,rs:s,N:c,thick:l,length:u}=Gc(e,t),d=2*r/n,f=hc(t.color),p=gc(f,Sc,.55),m=gc(f,[255,255,255],.35),h=(f[0]*.3+f[1]*.59+f[2]*.11)/255>.8?.8:0,g=d*.75+t.soft*(.6*l+.025),_=t.hairs*l*.75,v=l+g+_+d,y=1/0,b=-1/0;for(let e=0;e<=c;e++)y=Math.min(y,o[e]),b=Math.max(b,o[e]);let x=e=>Math.min(n,Math.max(0,Math.round((e+r)/(2*r)*n))),S=(a[c]-a[0])/c,C=Math.ceil(v/S)+1;for(let e=x(y-v);e<x(b+v);e++){let d=(e+.5)/n*2*r-r;for(let y=x(a[0]-v);y<x(a[c]+v);y++){let v=(y+.5)/n*2*r-r,b=1/0,x=0,w=0,T=Math.floor((v-a[0])/S);for(let e=Math.max(0,T-C);e<Math.min(c,T+C+1);e++){let t=a[e],n=o[e],r=a[e+1]-t,i=o[e+1]-n,l=_c(((v-t)*r+(d-n)*i)/(r*r+i*i)),u=v-t-r*l,f=d-n-i*l,p=Math.sqrt(u*u+f*f),m=p-(s[e]+(s[e+1]-s[e])*l);m<b&&(b=m,x=(e+l)/c,w=r*f-i*u>0?p:-p)}if(b>g+_)continue;let E=x*u-w*1.5,D=.5+.5*Math.sin(E*86+1.9*Math.sin(E*31+1.3)+.8*Math.sin(E*190)),O=b+_*(D-.35)*(w>0?1:.55),k=1-yc(-g,g*.6,O);if(k*=1-.45*t.soft*(1-x)**2,k<=.004)continue;let A=h?gc(f,p,yc(-.04,0,b)*h):f;t.hairs&&(A=gc(A,D>.5?p:m,t.hairs*.22*Math.abs(D-.5)*2*yc(-l*.9,-l*.2,b)));let j=(e*n+y)*4;i[j]=Math.round(A[0]),i[j+1]=Math.round(A[1]),i[j+2]=Math.round(A[2]),i[j+3]=Math.round(k*255)}}return i}var qc=512,Jc=96,Yc=new Map;function Xc(e,t,n){let r=t&&e.style===`round`;return Zc([`eye`,e.style,e.color,+!!e.lashes,e.lid??``,e.width,e.height,e.iris,e.irisX,e.irisY,e.pupil,e.hood,e.cheek,e.tilt,e.lashCount??3,e.lashLength??1,e.lidLine??0,e.rim??0,e.shine??1,e.lidShow??0,+!!r].join(`|`),n,()=>Wc(e,n,r))}function Zc(e,t,n){e=t+`|`+e;let r=Yc.get(e);if(r)Yc.delete(e),Yc.set(e,r);else{let i=new Je(n(),t,t,Ie,Re);if(i.colorSpace=De,i.magFilter=tt,i.minFilter=$e,i.generateMipmaps=!0,i.anisotropy=4,i.needsUpdate=!0,r=new y({map:i,gradientMap:Bo(),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),Yc.set(e,r),Yc.size>Jc){let[e,t]=Yc.entries().next().value;Yc.delete(e),t.map?.dispose(),t.dispose()}}return r}var Qc=26,$c=10;function el(e,t,n,r,i){let a=t.reach*t.b,o=Math.cos(t.yaw),s=Math.sin(t.yaw),c=new J(o,0,-s),l=new J(s,0,o),u=new J(t.x,t.y,tl(e,t.x,t.y)),d=[],f=Array.from({length:100},()=>[]),p=e=>Math.min(9,Math.max(0,Math.floor((e+a)/(2*a)*$c))),m=new J,h=new J;for(let t of e){let e=t.attributes.position,n=t.attributes.normal;if(!e||!n)continue;let r=t.index,i=r?r.count:e.count,o=Array(18);for(let t=0;t+2<i;t+=3){let i=1/0,s=-1/0,g=1/0,_=-1/0,v=-1/0;for(let a=0;a<3;a++){let d=r?r.getX(t+a):t+a;m.set(e.getX(d),e.getY(d),e.getZ(d)).sub(u);let f=m.dot(c),p=m.y,y=m.dot(l);h.set(n.getX(d),n.getY(d),n.getZ(d)),o[a*6]=f,o[a*6+1]=p,o[a*6+2]=y,o[a*6+3]=h.x,o[a*6+4]=h.y,o[a*6+5]=h.z,i=Math.min(i,f),s=Math.max(s,f),g=Math.min(g,p),_=Math.max(_,p),v=Math.max(v,y)}if(v<-a||s<-a||i>a||_<-a||g>a)continue;let y=d.length/18;d.push(...o);for(let e=p(i);e<=p(s);e++)for(let t=p(g);t<=p(_);t++)f[t*$c+e].push(y)}}let g=new Float32Array(2187),_=new Float32Array(2187),v=new Float32Array(1458),y=new Uint8Array(729);for(let e=0;e<27;e++)for(let t=0;t<27;t++){let o=-a+2*a*t/Qc,s=-a+2*a*e/Qc,b=-1/0,x=0,S=0,C=0;for(let e of f[p(s)*$c+p(o)]){let t=e*18,n=d[t],r=d[t+1],i=d[t+6],a=d[t+7],c=d[t+12],l=d[t+13],u=(a-l)*(n-c)+(c-i)*(r-l);if(Math.abs(u)<1e-14)continue;let f=((a-l)*(o-c)+(c-i)*(s-l))/u,p=((l-r)*(o-c)+(n-c)*(s-l))/u,m=1-f-p;if(f<-1e-7||p<-1e-7||m<-1e-7)continue;let h=f*d[t+2]+p*d[t+8]+m*d[t+14];h<=b||(b=h,x=f*d[t+3]+p*d[t+9]+m*d[t+15],S=f*d[t+4]+p*d[t+10]+m*d[t+16],C=f*d[t+5]+p*d[t+11]+m*d[t+17])}let w=e*27+t;b!==-1/0&&(y[w]=1,m.copy(u).addScaledVector(c,o).addScaledVector(l,b+n),m.y+=s,m.sub(i),g.set([m.x,m.y,m.z],w*3),h.set(x,S,C).normalize(),_.set([h.x,h.y,h.z],w*3),v.set([r?1-t/Qc:t/Qc,e/Qc],w*2))}let b=[];for(let e=0;e<Qc;e++)for(let t=0;t<Qc;t++){let n=e*27+t,r=n+1,i=n+27,a=i+1;y[n]&&y[r]&&y[i]&&y[a]&&b.push(n,r,a,n,a,i)}let x=new Le;return x.setAttribute(`position`,new q(g,3)),x.setAttribute(`normal`,new q(_,3)),x.setAttribute(`uv`,new q(v,2)),x.setIndex(b),x.computeBoundingSphere(),x}function tl(e,t,n){let r=-1/0;for(let i of e){let e=i.attributes.position;if(!e)continue;let a=i.index,o=a?a.count:e.count;for(let i=0;i+2<o;i+=3){let o=a?a.getX(i):i,s=a?a.getX(i+1):i+1,c=a?a.getX(i+2):i+2,l=e.getX(o),u=e.getY(o),d=e.getX(s),f=e.getY(s),p=e.getX(c),m=e.getY(c);if(t<l&&t<d&&t<p||t>l&&t>d&&t>p||n<u&&n<f&&n<m||n>u&&n>f&&n>m)continue;let h=(f-m)*(l-p)+(p-d)*(u-m);if(Math.abs(h)<1e-14)continue;let g=((f-m)*(t-p)+(p-d)*(n-m))/h,_=((m-u)*(t-p)+(l-p)*(n-m))/h,v=1-g-_;g<-1e-7||_<-1e-7||v<-1e-7||(r=Math.max(r,g*e.getZ(o)+_*e.getZ(s)+v*e.getZ(c)))}}return r===-1/0?0:r}var nl=new WeakMap,rl=new S;function il(e,t,n){let r=new yt(t,n),i=1,a=t.attributes.uv.array.slice();return r.userData.reset=e=>{a=e.attributes.uv.array.slice(),i=1},r.onBeforeRender=()=>{let t=Math.max(.04,e.scale.y);if(r.matrixWorld.multiplyMatrices(e.matrixWorld,rl.makeScale(1,1/t,1)),t!==i){i=t;let e=r.geometry.attributes.uv,n=e.array;for(let e=1;e<n.length;e+=2)n[e]=.5+(a[e]-.5)/t;e.needsUpdate=!0}},r}function al(e,t,n,r,i,a=qc){let o=r.size*Ns.scale*t.height,s=pc(t).reach,c=r.x,l=[-1,1].map(e=>({x:e*c,y:r.y,yaw:r.yaw(e*c),b:o,reach:s})),u=r.lift??.004*r.R,d=l.map((r,o)=>{let s=il(e,i.add(el(n,r,u,o===1,e.position)),Xc(t,o===1,a));return e.add(s),s}),f=dc(t.brow),p=f?new nt:null,m=[];if(f&&p){p.position.copy(e.position);let{up:r,reach:s}=Gc(t,f),c=Zc([`brow`,f.style,f.color,...Os.map(e=>f[e]),t.width,t.height,t.tilt].join(`|`),a,()=>Kc(t,f,a));for(let[e,t]of l.entries()){let a={...t,y:t.y+r*o,reach:s};m.push(a);let l=new yt(i.add(el(n,a,u,e===1,p.position)),c);l.userData.span=2*o*s,p.add(l)}}let h={radius:Math.max(r.R,2*c),places:l,lift:u,meshes:d,bag:i,brows:p,browPlaces:m};return nl.set(e,h),p}function ol(e){let t=nl.get(e);if(!t)return;let n=t.meshes[0].geometry.attributes.position,r=t.radius;return{group:e,R:r,z:n.getZ((n.count-1)/2)-r*.7}}function sl(e,t,n){let r=e.children[t],i=r.geometry.attributes.uv,a=n/r.userData.span;if(a===r.userData.offset)return;r.userData.offset=a;let o=r.userData.base??=i.array.slice();for(let e=0;e<i.count;e++)i.setY(e,o[2*e+1]-a);i.needsUpdate=!0}function cl(e,t){let n=nl.get(e);if(!n)return;let r=e.position.y-n.places[0].y;n.brows?.position.copy(e.position);let i=(i,a,o)=>{a.y+=r;let s=n.bag.add(el(t,a,n.lift,o===1,e.position));i.geometry.dispose(),i.geometry=s,i.userData.reset?.(s),delete i.userData.base,delete i.userData.offset};n.meshes.forEach((e,t)=>i(e,n.places[t],t)),n.brows?.children.forEach((e,t)=>i(e,n.browPlaces[t],t))}var{smoothstep:ll}=xt,ul=e=>Math.exp(-e*e);function dl(e,t){let{position:n,color:r}=e.attributes;for(let e=0;e<n.count;e++){let i=t(n.getX(e),n.getY(e),n.getZ(e));r.setXYZ(e,i.r,i.g,i.b)}return e}function fl(e,t,n,r){let i=new ze(t.map(e=>new J(...e))),a=new J;return $(e,32,e=>{let t=(1-e.y)/2;i.getPoint(t,a);let o=(1-t)**.42*1.3;e.set(e.x*n*o,0,e.z*r*o).add(a)})}function pl(e,{R:t,headY:n}){let{fur:r,light:i,dark:a}=e,[o,s=o]=e.mane??[a],c=[],l=[],u=new Y(i),d=new Y(`#F77E81`),f=$(r,96,e=>{let t=ul((e.y+.41)/.32);e.x*=1+.095*t,e.z*=1+.085*t+.25*t*ul(e.x/.39)*Math.max(e.z,0),e.y*=.94});c.push(dl(f,(t,n,i)=>{let a=Math.abs(t),o=.1+.09*ul((n-.28)/.13)+.37*ll(-n,.05,.38),s=Math.max(ll(o-a,-.035,.035)*ll(.47-n,0,.12),ll(-n-.42-.16*a,-.05,.05)),c=e.blush===!1?0:ul((a-.6)/.24)*ul((n+.28)/.12);return new Y(r).lerp(u,s*ll(i,.1,.62)).lerp(d,c*ll(i,0,.6))}));let p=Q.sphere(1,i,{at:[0,-.42,.995],scale:[.46,.325,.335]},48);c.push(dl(p,(e,t,n)=>new Y(i).lerp(d,.48*ll(n,1.13,1.31)*ll(t,-.51,-.31))));for(let t of[-1,1]){l.push(Q.sphere(.048,a,{at:[t*.166,-.325,1.29],rot:[-.33,t*.32,-t*.35],scale:[1,.72,.45]}));let n=$(r,40,e=>{let t=1-.55*e.y;e.set(e.x*t,e.y,e.z*t-.65*Math.max(0,e.z)**4)});dl(n,(t,n,a)=>new Y(r).lerp(new Y(e.ear??i),ll(a,0,.24)*(1-ll(Math.hypot(t/(1-.55*n),n),.62,.79)))),c.push(n.scale(.21,.39,.16).rotateZ(-t*.32).rotateY(t*.32).translate(t*.57,.923,.01))}let m=[fl(o,[[0,1.1,.26],[0,.92,-.4],[0,.24,-.86],[0,-.46,-.9],[0,-.95,-1.2]],.39,.41),fl(o,[[-.19,1.06,.34],[-.12,.84,.59],[.03,.56,.85],[.24,.3,1.01]],.24,.19),fl(s,[[-.18,1.04,.44],[-.08,.85,.68],[.16,.68,.8],[.46,.58,.84]],.17,.15),fl(o,[[.21,1.24,-.08],[-.01,1.08,.03],[-.12,.9,.26],[-.09,.7,.39]],.19,.32)];for(let e of[-1,1])for(let t=0;t<3;t++){let n=.91-t*.42;m.push(fl(t===1?s:o,[[0,n,-.45],[e*.24,n-.32,-.81],[e*.29,n-.68,-1],[e*.41,n-.83,-1.32]],.17,.26))}for(let e of[...c,...l,...m])e.scale(t,t,t).translate(0,n,0);let h=new ze(Array.from({length:13},(e,n)=>{let r=n/6-1,i=.23*r,a=-.584+.077*r*r,o=1+.335*Math.sqrt(1-(i/.46)**2-((a+.42)/.325)**2);return new J(i,a+.55,o-1.3).multiplyScalar(t)})),g=[us(new K(h,24,.019*t,8),`#652F37`,{},!0)];for(let e of[0,1])g.push(Q.sphere(.023*t,`#652F37`,{at:h.getPoint(e).toArray()}));return{head:c,detail:l,mane:m,rest:g,mouth:[0,n-.55*t,1.3*t]}}function ml(e,t){let{fur:n,dark:r,light:i,height:a}=e,[o,s=o]=e.mane??[r],c=[dl($(n,48,e=>{let t=1-.098*e.y;e.set(e.x*.154*t,.35+.196*e.y,e.z*.148*t)}),(e,t,r)=>new Y(n).lerp(new Y(i),ll(r,0,.08)*(1-ll(Math.hypot(e/.093,(t-.319)/.136),.85,1.05)))).scale(...t)];for(let e of[-1,1]){let i=e*.085*(1+(t[0]-1)*.7);c.push($(n,28,t=>{t.set(i+.072*t.x-e*.013*t.y,.14+.132*t.y,.078*t.z)})),c.push($(r,32,t=>{t.set(i+e*.01+.075*t.x,.04+.04*Math.sign(t.y)*Math.abs(t.y)**.65,.023+.093*t.z)}))}let l=[fl(o,[[0,.31,-.11],[0,.28,-.225],[0,.12,-.29],[-.055,.055,-.38]],.081,.08),fl(s,[[0,.3,-.17],[.035,.25,-.26],[.045,.14,-.334],[.02,.103,-.4]],.042,.046)];for(let e of[...c,...l])e.scale(a,a,a);return{torso:c,tail:l}}function hl(e,t){let n=e.height;return[Q.capsule(.05,.112,e.fur,{at:[0,-.063,0]}),Q.sphere(.052,e.dark,{at:[0,-.154,0],scale:[1,.91,1.06]},24)].map(e=>e.rotateZ(t*.56).scale(n,n,n))}function gl(e,t,n){let r=new re;r.moveTo(e*.46,.82);let i=(t,n,i,a,o,s)=>r.bezierCurveTo(e*t,n,e*i,a,e*o,s);i(.65,.91,.76,.98,.82,1.12),i(.88,1.32,.98,1.36,1.1,1.37),i(1.24,1.37,1.23,1.6,1.25,1.58),i(1.29,1.58,1.28,1.44,1.36,1.44),i(1.44,1.44,1.47,1.68,1.51,1.68),i(1.54,1.67,1.54,1.45,1.62,1.45),i(1.68,1.45,1.74,1.57,1.77,1.57),i(1.81,1.57,1.79,1.42,1.84,1.35),i(1.94,1.24,1.98,1.11,1.87,1.02),i(1.68,.84,1.29,.76,.96,.94),i(.84,1,.66,.78,.46,.67),r.closePath();let a=new Ct(r,{depth:.18,bevelSize:.025,bevelThickness:.045,bevelSegments:3,curveSegments:6});return a.translate(-e*.46,0,-.09),us(a,`#E4C495`,{at:[e*.46*t,n,-.13*t],rot:[0,e*.31,0],scale:[t,t,t]})}function _l(e,t,n,r){let i=new wt(0,1,48,12),a=i.attributes.position,o=i.attributes.normal,s=new J;for(let r=0;r<a.count;r++){let i=a.getX(r)*.1,c=.314+a.getY(r)*.111,l=c-Math.max(.29,Math.min(.39,c)),u=Math.sqrt(.155**2-i*i-l*l);a.setXYZ(r,e*t*i,e*c,e*n*(u+.0015)),s.set(i/t,l,u/n).normalize(),o.setXYZ(r,s.x,s.y,s.z)}return us(i,r,{},!0)}function vl(e,t,n){let r=(n,r,i)=>{let a=(r+1)/2,o=n*(.074+.105*a),s=i*.042;return[t[0]+e*(.8*o-.6*s-.25*a*a),t[1]+e*(.6*o+.8*s-.072*Math.sin(Math.PI*a)+.155*a*a),t[2]-e*a*.38]},i=Q.sphere(1,n,{},48),a=i.attributes.position;for(let e=0;e<a.count;e++)a.setXYZ(e,...r(a.getX(e),a.getY(e),a.getZ(e)));i.computeVertexNormals();let o=[],s=[];for(let e of[-1,1])for(let t of[-1,1])for(let n=-3;n<=3;n++){let i=n*.235,a=Math.sqrt(.9**2-(Math.abs(i)+.02)**2);for(let n=0;n<=20;n++){let c=a*(2*n/20-1),l=o.length/3;for(let n of[-1,1]){let a=i+n*.02,s=(c-t*a)*Math.SQRT1_2,l=(t*c+a)*Math.SQRT1_2,u=e*(Math.sqrt(1-s*s-l*l)+.024);o.push(...r(s,l,u))}n>0&&(e>0?s.push(l-2,l,l-1,l-1,l,l+1):s.push(l-2,l-1,l,l-1,l+1,l))}}let c=new Le;return c.setAttribute(`position`,new we(o,3)),c.setIndex(s),c.computeVertexNormals(),[i,us(c,`#4A3028`,{},!0)]}var yl=[1.18,.95,1],bl=yl,xl=`#FF9DB8`,Sl=`#3A2F40`,Cl=.02,wl=.3;function Tl({R:e,headY:t},n,r,i,a,o,s){let c=[],l=[],u=[],d=new J,f=(n,i)=>{let a=Math.sqrt(Math.max(0,1-(n/bl[0])**2-(i/bl[1])**2))*bl[2];d.set(n/bl[0]**2,i/bl[1]**2,a/bl[2]**2).normalize(),c.push(r*(n+d.x*s)*e,t+(i+d.y*s)*e,(a+d.z*s)*e),l.push(r*d.x,d.y,d.z)};f(i,a);for(let e=1;e<=10;e++)for(let t=0;t<44;t++){let n=t/44*Math.PI*2,r=o(n)*e/10;f(i+Math.cos(n)*r,a+Math.sin(n)*r)}let p=(e,t)=>1+(e-1)*44+t%44,m=(e,t,n)=>r>0?u.push(e,t,n):u.push(e,n,t);for(let e=0;e<44;e++){m(0,p(1,e),p(1,e+1));for(let t=1;t<10;t++)m(p(t,e),p(t+1,e),p(t+1,e+1)),m(p(t,e),p(t+1,e+1),p(t,e+1))}let h=new Le;return h.setAttribute(`position`,new q(new Float32Array(c),3)),h.setAttribute(`normal`,new q(new Float32Array(l),3)),h.setIndex(u),us(h,n,{},!0)}var El=(e,t,n,r=0)=>i=>{let a=i-n,o=t*(1+r*Math.cos(a));return 1/Math.hypot(Math.cos(a)/e,Math.sin(a)/o)};function Dl(e,t,n=.62,r=.4){let i=new dt(1,20,16),a=i.attributes.position;for(let e=0;e<a.count;e++){let t=(a.getY(e)+1)/2;a.setXYZ(e,a.getX(e)*(1-n*t**1.5),a.getY(e),a.getZ(e)*r*(1-.3*t))}return i.computeVertexNormals(),us(i,e,t,!0)}function Ol(e,t){let{R:n,headY:r,eyeX:i,eyeY:a}=t,o=(e,t,i)=>[n*e,r+n*t,n*i],s=i/n,c=a/n,l=[Q.sphere(n,e.fur,{at:o(0,0,0),scale:bl},40)],u=[];for(let r of[-1,1]){let i=[-.1,r*.3,-r*.52];l.push(Dl(e.fur,{at:o(r*.83,.78,-.06),rot:i,scale:[.46*n,.5*n,.46*n]},.4)),u.push(Dl(e.ear??e.dark,{at:o(r*.82,.76,.075),rot:i,scale:[.28*n,.32*n,.28*n]},.4,.3));for(let[t,i,a,s]of[[1,-.2,.25,1],[.93,-.46,.75,.9]])l.push(Dl(e.light,{at:o(r*t,i,.16),rot:[0,r*.3,-r*(Math.PI/2+a)],scale:[.27*n*s,.4*n*s,.42*n*s]},.5));u.push(Tl(t,e.light,r,s+.16,c+.08,El(.6,.37,-.42,.1),.006)),u.push(Tl(t,e.dark,r,s+.1,c-Cl,El(.43,wl,-.42,.18),.012)),u.push(Tl(t,xl,r,.6,-.42,El(.13,.075,0),.016))}for(let[t,r]of[[-.1,.5],[.08,-.25]])l.push(Q.sphere(.16*n,e.fur,{at:o(t,.9,.3),rot:[.7,0,r],scale:[.5,1.3,.6]}));return u.push(Tl(t,e.light,1,0,-.5,El(.62,.34,0),.008)),l.push(Q.sphere(.36*n,e.light,{at:o(0,-.36,.68),scale:[1.25,.72,.85]},28)),u.push(Q.sphere(.1*n,Sl,{at:o(0,-.225,.965),scale:[1.35,.9,.8]},20)),u.push(Q.sphere(.026*n,`#B9A9C0`,{at:o(-.04,-.185,1.03),scale:[1.5,.6,.4]})),{main:l,plain:u,mouth:o(0,-.47,.962)}}function kl(e,t,n,r){let i=new dt(1,28,14,0,Math.PI*2,0,Math.PI/2),a=i.attributes.position,o=i.attributes.normal,s=new J;for(let r=0;r<a.count;r++){let i=a.getX(r)*.098,c=.33-a.getZ(r)*.15,l=c-Math.max(.29,Math.min(.39,c)),u=Math.sqrt(Math.max(0,.155**2-i*i-l*l));a.setXYZ(r,e*t*i,e*c,e*n*(u+.0015)),s.set(i/t,l,u/n).normalize(),o.setXYZ(r,s.x,s.y,s.z)}return us(i,r,{},!0)}function Al(e,t){let n=e.height,r=(e,t=new J)=>t.set(.04+.33*Math.sin(e*1.5),-.03+.37*e**1.6,-.07*(1-(1-e)**4)),i=new dt(1,20,42),a=i.attributes.position,o=new J,s=new J,c=new J(0,0,1),l=new J;for(let e=0;e<a.count;e++){let i=a.getY(e),u=(i+1)/2;r(u,o),s.copy(r(Math.min(1,u+.02),l)).sub(r(Math.max(0,u-.02),l)).normalize(),l.crossVectors(s,c).normalize();let d=(.062+.036*u)*Math.max(1e-4,1-i*i)**-.15;a.setXYZ(e,t[0]+n*(o.x+l.x*a.getX(e)*d),t[1]+n*(o.y+l.y*a.getX(e)*d),t[2]+n*(o.z+a.getZ(e)*d))}i.computeVertexNormals();let u=i.toNonIndexed();i.dispose();let d=u.attributes.uv.array.slice(),f=us(u,e.fur,{}),p=f.attributes.color,m=new Y(e.dark);for(let e=0;e<p.count;e+=3){let t=(Math.floor(Math.min(d[e*2+1],d[e*2+3],d[e*2+5])*42+.01)+.5)/42;if(t>.14&&t<.27||t>.41&&t<.54||t>.68&&t<.81||t>.93)for(let t=0;t<3;t++)p.setXYZ(e+t,m.r,m.g,m.b)}return f}var jl=[1.1,1,1],Ml=`#3A2A33`,Nl=`#FFB5C8`;function Pl(e,t,n,r,i){let a=$(e,t,n),o=a.attributes.position,s=a.attributes.color,c=new J,l=new Y;for(let e=0;e<o.count;e++){let t=r(c.fromBufferAttribute(o,e),e);t&&s.setXYZ(e,l.set(t).r,l.g,l.b)}return a.applyMatrix4(cs(i))}var Fl=e=>{let t=(e.y+1)/2;e.x*=1.12-.86*t**1.25,e.z=e.z*.3*(1-.45*t)+.3*e.x*e.x};function Il(e,t){let{R:n,headY:r}=t,i=(e,t,i)=>[n*e,r+n*t,n*i],a=[Q.sphere(n,e.fur,{at:i(0,0,0),scale:jl},44)],o=[],s=e.ears===`short`&&e.ear?e.ear:`#`+new Y(e.fur).lerp(new Y(`#FFFFFF`),.45).getHexString();for(let t of[-1,1]){let r=[-.12,t*.3,-t*.34],c=e.ears===`short`?.62:1;a.push($(e.fur,36,Fl,{at:i(t*.64,.9-.54*(1-c)*.6,-.1),rot:r,scale:[.4*n,.54*c*n,.4*n]})),o.push($(s,28,Fl,{at:i(t*.628,.83-.54*(1-c)*.6,-.02),rot:r,scale:[.23*n,.36*c*n,.24*n]}));let l=[t*.5,-.43,.75],u=.25;a.push(Q.sphere(u*n,e.cheeks===`white`?e.light:Nl,{at:i(t*.63-l[0]*.2*u,-.43-l[1]*.2*u,.665-l[2]*.2*u),rot:[.52,t*.6,0],scale:[.98,.95,.42]},32))}return a.push($(e.light,32,e=>{let t=(e.z+1)/2;e.x*=1.15-.3*t,e.y=e.y*(1.05-.3*t)+.12*t*t},{at:i(0,-.38,.72),scale:[.4*n,.27*n,.44*n]})),a.push($(Ml,20,e=>{e.x*=1+.25*e.y},{at:i(0,-.235,1.105),scale:[.115*n,.08*n,.085*n]})),o.push(Q.sphere(.026*n,`#B9A9C0`,{at:i(-.04,-.195,1.175),scale:[1.5,.6,.4]})),{main:a,plain:o,mouth:i(0,-.5,1.03)}}function Ll(e,t){let n=e.height,r=(e,t=new J)=>t.set(.03+.3*Math.sin(e*1.35),-.04*Math.sin(e*Math.PI)+.34*e**1.7,-.02-.2*Math.sin(e*1.9)),i=new J,a=new J,o=new J,s=new J,c=new J(0,1,0),l=[];return Pl(e.fur,40,e=>{let t=(e.y+1)/2;r(t,i),a.copy(r(Math.min(1,t+.02),o)).sub(r(Math.max(0,t-.02),s)).normalize(),o.crossVectors(a,c).normalize(),s.crossVectors(o,a).normalize();let n=Math.max(1e-4,1-e.y*e.y)**-.12,u=(.035+.095*Math.sin(Math.PI*t**.8)**.8)*n,d=e.x*u,f=e.z*u;l.push(t-.045*Math.sin(Math.atan2(e.z,e.x)*5)),e.set(i.x+o.x*d+s.x*f,i.y+o.y*d+s.y*f,i.z+o.z*d+s.z*f)},(t,n)=>l[n]>.7?e.light:null,{at:t,scale:[n,n,n]})}var Rl=`#7A2745`,zl=`#FF8FA8`,Bl=`#F291B4`,Vl=(e,t,n)=>`#`+new Y(e).lerp(new Y(t),n).getHexString(),Hl=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},Ul=[.138,.455,-.006],Wl=[0,.215,-.125],Gl=.125,Kl=.97;function ql(e){let t=Math.max(0,Math.min(1,(e-Gl)/.475));return .186*Math.max(0,1-(2*t-1)**2)**.4*(1-.36*Hl(.35,.95,t))}function Jl(e){let t=(e-Gl)/.475;return .016*Math.exp(-(((t-.52)/.22)**2))-.014*Math.exp(-(((t-.14)/.16)**2))}function Yl(e,t,n,r){let i=ql(e)+n;return r.set(i*Math.sin(t),e,i*Math.cos(t)*Kl+Jl(e))}function Xl(e,t,n,r,i,a){let o=r?n:n+1,s=new Float32Array((t+1)*o*3),c=new J;for(let e=0;e<=t;e++)for(let t=0;t<o;t++)i(e,t,c),s.set([c.x,c.y,c.z],(e*o+t)*3);let l=[];for(let e=0;e<t;e++)for(let t=0;t<n;t++){let n=e*o+t,r=e*o+(t+1)%o,i=(e+1)*o+(t+1)%o,a=(e+1)*o+t;l.push(n,r,i,n,i,a)}let u=new Le;return u.setAttribute(`position`,new q(s,3)),u.setIndex(l),u.computeVertexNormals(),us(u,e,a,!0)}function Zl(e,t,n,r,i,a){return $(e,24,e=>{let a=(e.y+1)/2,o=1.15-.95*a**1.3;e.set(e.x*n*o,a*t,e.z*r*o-i*t*a*a)},a)}function Ql(e){let t=e.height,n=[t,t,t],r=[],i=[],a=new J;r.push($(e.fur,48,e=>{Yl(Gl+.475*(e.y+1)/2,Math.atan2(e.x,e.z),0,e)},{scale:n}));let o=.4,s=e=>1.02*(e>=o?1:Math.sqrt(Math.max(0,1-((o-e)/.2)**2)));i.push(Xl(e.light,30,28,!1,(e,t,n)=>{let r=.2+e/30*.38499999999999995;Yl(r,(t/28*2-1)*s(r),.004,n)},{scale:n}));let c=e.ear??Vl(e.dark,e.fur,.48);for(let n of[-1,1]){let i=n*.066;r.push(Q.sphere(.052*t,e.fur,{at:[i*t,.162*t,-.004*t],scale:[1,1.15,1.05]},24)),r.push(Q.capsule(.0175*t,.1*t,c,{at:[i*t,.078*t,-.004*t]})),r.push(Q.sphere(.026*t,c,{at:[i*t,.024*t,0],scale:[1,.85,1.1]},16));for(let e of[-.48,0,.48]){let a=e?.062:.074;r.push(Q.capsule(.0165*t,a*t,c,{at:[(i+Math.sin(e+n*.1)*(a/2+.012))*t,.0175*t,Math.cos(e+n*.1)*(a/2+.012)*t],rot:[Math.PI/2,0,-(e+n*.1)]}))}r.push(Q.capsule(.015*t,.03*t,c,{at:[i*t,.017*t,-.035*t],rot:[Math.PI/2,0,0]}))}let l=e.outfit;if(l){let e=[[.226,.002],[.218,.02],[.222,.031],[.236,.03],[.258,.02],[.285,.013]];for(let t=1;t<=12;t++)e.push([.285+t/12*(.506-.285),.013-t/12*.003]);e.push([.514,.002]),r.push(Xl(l.color,e.length-1,48,!0,(t,n,r)=>{Yl(e[t][0],n/48*Math.PI*2-Math.PI,e[t][1],r)},{scale:n})),r.push(Q.torus((ql(.506)+.013)*t,.013*t,Vl(l.color,`#FFFFFF`,.6),{at:[0,.506*t,Jl(.506)*t],rot:[Math.PI/2,0,0],scale:[1,Kl,1]}));for(let e of[.43,.36])Yl(e,0,.014,a),i.push(Q.sphere(.0105*t,`#FFE7A8`,{at:[0,a.y*t,a.z*t],scale:[1,1,.6]},12))}return{main:r,plain:i}}var $l=.05;function eu(e){let t=e.height,n=[t,t,t],r=`#C98A55`,i=e.outfit?.014:.004,a=-1.02,o=.292,s=.22000000000000003/(ql(.512)-ql(o)*Math.sin(a)),c=e=>{let t=.4;for(let n=0;n<40;n++)t+=.5*(o+s*(ql(t)*Math.sin(e)-ql(o)*Math.sin(a))-t);return t},l=Array.from({length:96},(e,t)=>{let n=t/96*Math.PI*2;return Yl(c(n),n,i,new J)}),u=new J,d=new J,f=new J,p=e=>.013999999999999999*(1-e**6)**.5-.005,m=Xl(r,10,96,!0,(e,t,n)=>{let r=l[t];u.subVectors(l[(t+1)%96],l[(t+96-1)%96]).normalize();let a=Math.atan2(r.x,(r.z-Jl(r.y))/Kl),o=Yl(r.y+.004,a,i,d).sub(f.copy(Yl(r.y-.004,a,i,n))).clone();d.set(Math.cos(a)*Kl,0,-Math.sin(a)).cross(o).normalize(),f.crossVectors(d,u).normalize();let s=e/10*2-1;n.copy(r).addScaledVector(f,s*.0165),Yl(n.y,Math.atan2(n.x,(n.z-Jl(n.y))/Kl),i+p(s),n)},{scale:n}),h=Yl(.3,a,i+.03,new J),g=Math.sin(a),_=Math.cos(a),v=(e,n,r)=>[(h.x+e*_+r*g)*t,(.222+n)*t,(h.z-e*g+r*_)*t],y=[0,a,0];return{main:[Q.rbox(.16*t,.13*t,.07*t,.02*t,r,{at:v(0,0,0),rot:y}),Q.rbox(.168*t,.06*t,.078*t,.02*t,`#A86E44`,{at:v(0,.05,.002),rot:y})],plain:[Q.box(.09*t,.05*t,.008*t,`#FFFFFF`,{at:v(.01,.09,.006),rot:[0,a,.12]}),Q.box(.022*t,.022*t,.004*t,`#FF6FAE`,{at:v(.034,.1,.011),rot:[0,a,.12]})],strap:m}}function tu(e,t){let n=e.height,r=Vl(e.fur,`#1D1730`,.32),i=[];for(let[e,a]of[.16,.36,.58].entries())i.push(Zl(r,(.24-e*.026)*n,.04*n,.034*n,0,{at:[t*(.03-e*.003)*n,(-.115+e*.012)*n,(-.02-e*.014)*n],rot:[Math.PI+a,0,0]}));i.push($(e.fur,36,e=>{let n=(e.y+1)/2,r=.5+.62*Math.sin(Math.PI*Math.min(1,n*.95+.05)**1.5);e.set(t*(.012+.034*Math.sin(Math.PI*(1-n)*.85))+e.x*.052*r,.04-.3*(1-n),-.004-.04*(1-n)**1.6+e.z*.076*r)},{scale:[n,n,n]}));for(let e of i)e.rotateY(-t*.32);return e.outfit&&i.push(Q.sphere(.06*n,e.outfit.color,{at:[t*.024*n,-.006*n,-.002*n],scale:[1,.92,1.14]},28)),i}function nu(e,t){let n=e.height,r=Vl(e.fur,`#1D1730`,.32),i=[];for(let[a,o,s]of[[-.34,.2,r],[.34,.2,r],[0,.235,e.fur]])i.push(Zl(s,o*n,.046*n,.022*n,-.08,{at:[t[0]+Math.sin(a)*.012*n,t[1]+.02*n,t[2]+.02*n],rot:[Math.PI+.72,a,0],order:`YXZ`}));return i}function ru({R:e,headY:t},n,r,i,a){let o=new J(...r).normalize(),s=new J(0,1,0).cross(o).normalize(),c=new J().crossVectors(o,s);return Xl(n,8,44,!0,(n,r,l)=>{let u=-(r/44)*Math.PI*2,d=i(u)*n/8;l.copy(o).multiplyScalar(Math.cos(d)).addScaledVector(s,Math.cos(u)*Math.sin(d)).addScaledVector(c,Math.sin(u)*Math.sin(d)),l.multiplyScalar(e*(1+a)),l.y+=t})}var iu={from:.7,long:.92,drop:.66,wide:.295,tall:.415},au=iu.wide/.4;function ou(e){let t=-iu.drop*2.1*e**1.1,n=iu.long,r=Math.hypot(t,n);return{y:-.04-iu.drop*e**2.1,z:iu.from+n*e,ny:n/r,nz:-t/r,pitch:Math.atan2(-t,n)}}function su(e,t,n){let{R:r,headY:i}=t,a=(e,t,n)=>[r*e,i+r*t,r*n],o=[Q.sphere(r,e.fur,{at:a(0,0,0)},48)],s=[],c=n?[[0,.5,-.76,.52,-1.1,0]]:[[0,.78,.34,.5,-.3,.06],[-.2,.76,.16,.56,-.56,.34],[.2,.75,.12,.52,-.6,-.36],[0,.82,-.02,.86,-.72,-.05],[-.16,.74,-.28,.66,-1,.24],[.15,.72,-.34,.7,-1.12,-.2],[0,.62,-.58,.64,-1.45,0]];for(let[t,n,i,s,l,u]of c)o.push(Zl(e.fur,s*r,.19*r,.13*r,.24,{at:a(t,n,i),rot:[l,0,u]}));for(let t of[-1,1])o.push(Zl(e.fur,.5*r,.16*r,.1*r,-.14,{at:a(t*.72,-.3,-.5),rot:[Math.PI+.42,0,-t*.22]})),o.push(Zl(e.fur,.46*r,.15*r,.1*r,-.14,{at:a(t*.42,-.36,-.78),rot:[Math.PI+.62,0,-t*.12]}));if(o.push(Zl(e.fur,.5*r,.16*r,.1*r,-.14,{at:a(0,-.34,-.88),rot:[Math.PI+.7,0,0]})),s.push(ru(t,e.light,[0,-.84,.54],e=>1/Math.hypot(Math.cos(e)/.98,Math.sin(e)/.6),.006)),e.blush!==!1)for(let e of[-1,1])s.push(ru(t,Bl,[e*.74,-.33,.6],e=>1/Math.hypot(Math.cos(e)/.2,Math.sin(e)/.115),.012));let l=new Y(Vl(e.dark,`#FFD84A`,.7)),u=new Y(e.dark),d=new Y(Vl(e.dark,`#E8382A`,.62)),f=new Y,p=[],m=[],h=(t,n,a)=>(p.length=m.length=0,Pl(e.dark,44,e=>{let r=(e.z+1)/2,i=Math.hypot(e.x,e.y),[a,o]=i>1e-5?n(r,e.x/i,e.y/i):[0,0],s=ou(r*t);p.push(r),m.push(i>1e-5?e.y/i:0),e.set(a,s.y+o*s.ny,s.z+o*s.nz)},(e,t)=>`#`+a(p[t],m[t]).getHexString(),{at:[0,i,0],scale:[r,r,r]})),g=e=>(1-e**4)**.5,_=e=>iu.wide*g(e)*(1-.24*e),v=e=>iu.tall*g(e)*(1-.34*e)*(1+.14*Math.sin(Math.PI*Math.min(1,e/.6))),y=h(1,(e,t,n)=>[_(e)*t*(n>0?1-.42*n*n:1),n>0?v(e)*n:(.06+.5*Hl(.72,1,e))*v(e)*n],(e,t)=>f.copy(u).lerp(l,Hl(.1,.8,t)*(1-Hl(.4,.85,e))).lerp(d,.95*Hl(.42,.95,e))),b=h(.9,(e,t,n)=>[.9*_(e)*t*(n<0?1-.2*n*n:1),.3*au*g(e)*(1-.25*e)*(n<0?n:.05*n)],e=>f.copy(u).lerp(d,.3+.65*Hl(.35,.95,e))),x=$(Rl,28,e=>{let t=(e.z+1)/2,n=Math.hypot(e.x,e.y),r=ou(t*.86),i=au*(n>1e-5?.012+.02*e.y/n:.012);e.set(n>1e-5?.76*_(t)*e.x/n:0,r.y+i*r.ny,r.z+i*r.nz)},{at:[0,i,0],scale:[r,r,r]}),S=ou(.42),C=Q.sphere(r,zl,{at:a(0,S.y+.035*au,S.z),rot:[S.pitch,0,0],scale:[.14*au,.03*au,.36*au]},20),w=ou(.36),T=[-1,1].map(t=>Q.sphere(.027*r,Vl(e.dark,`#8A3A22`,.6),{at:a(t*_(.36)*.86,w.y+v(.36)*.5,w.z),rot:[w.pitch,t*.9,0],scale:[.5,.7,1.3]},12)),E=Vl(e.dark,`#6E2420`,.78),D=.1;for(;Math.hypot(_(D)*.99,ou(D).y,ou(D).z)<1.035;)D+=.005;let O=[-1,1].map(e=>{let t=[];for(let n=0;n<=14;n++){let a=D+(.93-D)*(n/14),o=ou(a);t.push(new J(e*_(a)*.99*r,i+o.y*r,o.z*r))}let n=new ze(t),a=new K(n,40,.017*r,6),o=a.attributes.position,s=new J,c=new J;for(let e=0;e<o.count;e++){let t=Math.floor(e/7)/40;n.getPointAt(t,c),s.fromBufferAttribute(o,e).lerp(c,1-Math.sqrt(Math.min(1,t/.12,(1-t)/.12))),o.setXYZ(e,s.x,s.y,s.z)}return us(a,E,{},!0)}),k=ou(D-.04);return{main:o,plain:s,beakTop:[y],beakTopPlain:[...T,...O],jaw:[b],jawPlain:[x,C],jawAt:a(0,k.y,k.z),mouth:a(0,ou(.3).y,ou(.3).z)}}var cu=[1.1,.98,1],lu=`#EBD3A8`,uu=`#FFF8EC`,du=`#3A2E40`;function fu(e,t,n){let r=new J(.62*e*t,n+.4*t,-.06*t),i=.62*t,a=-.22-Math.PI/2,o=(n,o=new J)=>{let s=a+2.15*n;return o.set(e*i*(Math.cos(s)-Math.cos(a)),i*(Math.sin(s)-Math.sin(a)),-.1*t*n*n).add(r)},s=new J,c=new J,l=new J,u=new J,d=new J(0,0,1),f=[],p=new Y(uu),m=new Y(lu);return Pl(lu,40,e=>{let n=(e.y+1)/2;o(n,s),c.copy(o(Math.min(1,n+.02),l)).sub(o(Math.max(0,n-.02),u)).normalize(),l.crossVectors(c,d).normalize(),u.crossVectors(l,c).normalize();let r=Math.max(1e-4,1-e.y*e.y)**-.35,i=(.045+.165*(1-n)**.85)*t*Math.min(1.6,r),a=e.x*i,p=e.z*i;f.push(n),e.set(s.x+l.x*a+u.x*p,s.y+l.y*a+u.y*p,s.z+l.z*a+u.z*p)},(e,t)=>`#`+m.clone().lerp(p,Math.min(1,Math.max(0,(f[t]-.35)/.55))).getHexString(),{})}function pu(e,t){let{R:n,headY:r}=t,i=(e,t,i)=>[n*e,r+n*t,n*i],a=[Q.sphere(n,e.fur,{at:i(0,0,0),scale:cu},44)],o=[];for(let t of[-1,1]){a.push(fu(t,n,r));let s=e=>{let n=(e.x*t+1)/2;e.y*=1.05-.4*n**1.6,e.z*=1-.4*n};a.push($(e.fur,32,s,{at:i(+t,.1,-.06),rot:[0,-t*.35,-t*.38],scale:[.34*n,.19*n,.1*n]})),o.push($(e.ear??e.light,24,s,{at:i(t*1.03,.095,0),rot:[0,-t*.35,-t*.38],scale:[.24*n,.12*n,.05*n]}))}a.push($(e.light,40,e=>{e.x*=1-.12*e.y,e.z*=1-.15*Math.max(0,e.y)},{at:i(0,-.37,.7),scale:[.45*n,.31*n,.37*n]}));for(let e of[-1,1])o.push($(du,16,e=>{e.x*=1+.2*e.y},{at:i(e*.15,-.29,1.035),rot:[-.3,e*.32,e*.45],scale:[.065*n,.042*n,.03*n]}));return{main:a,plain:o,mouth:i(0,-.53,1)}}var mu=76,hu=30,gu=.4,_u=.74,vu=.98,yu=[1.25,1.16,1.14],bu=-.05,xu=.915;function Su(e,{R:t,headY:n}){let r=new Y(e),i=r.clone().multiplyScalar(.8),a=r.clone().lerp(new Y(`#E2AE84`),.5),o=r.clone().multiplyScalar(.66),s=2387,l=new Float32Array(s*2*3),u=new Float32Array(s*2*3),d=new Y;for(let e=0;e<2;e++)for(let p=0;p<=hu;p++)for(let m=0;m<=mu;m++){let h=m/mu,g=p/hu,_=Math.min(1,g/gu)*(Math.PI/2),v=Math.max(0,(g-gu)/.6),y=c((_-_u)/(Math.PI/2-_u))**.8,b=vu*y+.5*v**1.3,x=b+h*(Math.PI*2-b*2),S=Math.min(x-b,Math.PI*2-b-x),C=Math.sqrt(Math.min(1,S/.42)),w=f(1,C,c(_/.3)),T=Math.max(0,-Math.cos(x)),E=Math.sqrt(1-v**4),D=1+.035*Math.exp(-(((_-1.05)/.3)**2)-((S-.45)/.35)**2),O=f(f(.955,xu,y),1,w)*D;e&&(O*=1-.1*w*E);let k=1-v*(.08+.26*T)-.05*v**4,A=1.3+.22*T+.035*Math.sin(x*9),j=yu[0]*O*k*Math.sin(_)*Math.sin(x),M=bu+yu[2]*O*k*Math.sin(_)*Math.cos(x),N=v>0?-v*A:yu[1]*O*Math.cos(_),P=(e*s+p*77+m)*3;if(l[P]=j*t,l[P+1]=n+N*t,l[P+2]=M*t,e)d.copy(o);else{d.copy(i).lerp(r,c(g/.45));let e=Math.exp(-(((S-.2)/.11)**2));for(let t of[1.55,2.2,2.75,3.6,4.15,4.8])e=Math.max(e,.7*Math.exp(-(((x-t)/.07)**2)));d.lerp(a,e*c((g-.12)/.4)*.85)}u[P]=d.r,u[P+1]=d.g,u[P+2]=d.b}let p=[];for(let e=0;e<2;e++){let t=(t,n)=>e*s+n*77+t;for(let n=0;n<hu;n++)for(let r=0;r<mu;r++){let i=t(r,n),a=t(r,n+1),o=t(r+1,n+1),s=t(r+1,n);e?p.push(i,o,a,i,s,o):p.push(i,a,o,i,o,s)}}let m=new Le;return m.setAttribute(`position`,new q(l,3)),m.setAttribute(`color`,new q(u,3)),m.setIndex(p),m.computeVertexNormals(),m}function Cu({height:e,fur:t},n){let r=Q.sphere(1,t,{},24),i=r.attributes.position;for(let t=0;t<i.count;t++){let r=(1+i.getY(t))/2;i.setXYZ(t,n[0]+e*(i.getX(t)*(.13-.09*r)+.1*r*r),n[1]+e*(i.getZ(t)*(.054-.03*r)-.125*r),n[2]+e*(.045-.45*r))}return r.computeVertexNormals(),r}var wu={R:.26,headY:.22,shoulder:[.124,.488,0],eyeX:.45,eyeY:.1,eyeSize:.22,radius:.172,tail:[0,.2,-.1]},Tu=`#FF9DB8`,Eu=`#7A2745`,Du=`#8FC9F5`,Ou=`#6FB0E6`,ku=(e,t,n)=>`#`+new Y(e).lerp(new Y(t),n).getHexString(),Au=e=>e.paws??ku(e.fur,e.dark,.6);function ju(e){let t=e.length;return n=>{if(n<=e[0][0])return e[0][1];if(n>=e[t-1][0])return e[t-1][1];let r=0;for(;n>e[r+1][0];)r++;let[i,a]=e[r],[o,s]=e[r+1],[c,l]=e[Math.max(0,r-1)],[u,d]=e[Math.min(t-1,r+2)],f=o-i,p=r>0?(s-l)/(o-c):(s-a)/f,m=r+2<t?(d-a)/(u-i):(s-a)/f,h=(n-i)/f,g=h*h,_=g*h;return(2*_-3*g+1)*a+(_-2*g+h)*f*p+(-2*_+3*g)*s+(_-g)*f*m}}function Mu(e,t){let n=e[0].length,r=[];for(let t of e)for(let e of t)r.push(e.x,e.y,e.z);let i=e=>e.reduce((e,t)=>e.add(t),new J).multiplyScalar(1/n),a=i(e[0]),o=i(e[e.length-1]),s=e.length*n;r.push(a.x,a.y,a.z,o.x,o.y,o.z);let c=[];for(let t=0;t+1<e.length;t++)for(let e=0;e<n;e++){let r=t*n+e,i=t*n+(e+1)%n,a=(t+1)*n+(e+1)%n,o=(t+1)*n+e;c.push(r,i,a,r,a,o)}let l=(e.length-1)*n;for(let e=0;e<n;e++)c.push(s,(e+1)%n,e),c.push(s+1,l+e,l+(e+1)%n);let u=0,d=new J,f=new J,p=new J;for(let e=0;e<c.length;e+=3)d.fromArray(r,c[e]*3),f.fromArray(r,c[e+1]*3),p.fromArray(r,c[e+2]*3),u+=d.dot(f.cross(p));if(u<0)for(let e=0;e<c.length;e+=3)[c[e+1],c[e+2]]=[c[e+2],c[e+1]];let m=new Le;m.setAttribute(`position`,new q(new Float32Array(r),3)),m.setIndex(c),m.computeVertexNormals();let h=m.attributes.normal,g=new Map,_=e=>`${Math.round(r[e*3]*2e4)},${Math.round(r[e*3+1]*2e4)},${Math.round(r[e*3+2]*2e4)}`,v=r.length/3;for(let e=0;e<v;e++){let t=_(e),n=g.get(t);n?n.add(d.fromBufferAttribute(h,e)):g.set(t,new J().fromBufferAttribute(h,e))}for(let e=0;e<v;e++)d.copy(g.get(_(e))).normalize(),h.setXYZ(e,d.x,d.y,d.z);let y=us(m,`#FFFFFF`,{},!0),b=y.attributes.color,x=new Y;for(let r=0;r<e.length;r++)for(let i=0;i<n;i++)x.set(t(e[r][i],r,i)),b.setXYZ(r*n+i,x.r,x.g,x.b);return x.set(t(a,0,0)),b.setXYZ(s,x.r,x.g,x.b),x.set(t(o,e.length-1,0)),b.setXYZ(s+1,x.r,x.g,x.b),y}function Nu(t,n,r,i,a,o,s=1){let c=[];for(let e=0;e<=r;e++)c.push(e/r);let l=-1;a.edge!==void 0&&!a.fade&&(l=Math.round(a.edge*r),c.splice(l,0,c[l])),a.tuck&&c.push(1);let u=a.upright?new J(0,0,1):new J(0,1,0),d=c.map((e,r)=>{let l=t(e),d=t(Math.min(1,e+.01)).sub(t(Math.max(0,e-.01))).normalize(),f=new J().crossVectors(d,u).normalize(),p=new J().crossVectors(f,d).normalize(),m=n(e)-(a.tuck&&r===c.length-1?a.tuck:0),h=[];for(let t=0;t<i;t++){let n=t/i*Math.PI*2,r=m*(o?o(e,n):1);h.push(new J().copy(l).addScaledVector(f,Math.cos(n)*r*s).addScaledVector(p,Math.sin(n)*r/s))}return h});if(a.fade&&a.edge!==void 0&&a.to){let t=new Y(a.from),n=new Y(a.to),r=new Y;return Mu(d,(i,o)=>r.copy(t).lerp(n,e(a.edge-a.fade,a.edge+a.fade,c[o])))}return Mu(d,(e,t)=>l>=0&&t>l?a.to??a.from:a.from)}var Pu=(e,t)=>e>=t?1:Math.sqrt(Math.max(0,1-(1-e/t)**2)),Fu=[.088,.607],Iu=ju([[.088,.03],[.1,.112],[.13,.153],[.17,.174],[.22,.182],[.28,.178],[.34,.168],[.409,.156],[.478,.144],[.524,.134],[.558,.112],[.587,.08],[.607,.03]]),Lu=ju([[.088,.03],[.1,.098],[.13,.146],[.17,.162],[.22,.172],[.28,.173],[.34,.163],[.409,.15],[.478,.138],[.524,.12],[.558,.1],[.587,.072],[.607,.03]]),Ru=ju([[.088,.03],[.1,.094],[.13,.138],[.17,.162],[.22,.168],[.28,.16],[.34,.148],[.409,.136],[.478,.124],[.524,.112],[.558,.098],[.587,.074],[.607,.03]]);function zu(e,t,n,r,i=0,a=new J){let o=Math.sin(r),s=Math.cos(r);return a.set(o*(Iu(n)+i)*t[0]*e,n*e,s*((s>0?Lu(n):Ru(n))+i)*t[2]*e)}var Bu=ju([[.135,0],[.142,.04],[.16,.08],[.2,.108],[.27,.12],[.363,.11],[.455,.1],[.524,.1],[.593,.13]]);function Vu(e,t,n,r,i,a,o,s,c){let l=[],u=i===0;for(let e=0;e<=a;e++)l.push(u?n+(r-n)*(1-Math.cos(Math.PI*e/a))/2:n+(r-n)*e/a);let d=u?[]:[0,l.length+1];return u||(l.unshift(n),l.push(r)),Mu(l.map((n,r)=>{let a=[],s=d.includes(r)?-.02:i+(c?c(n):0);for(let r=0;r<o;r++)a.push(zu(e,t,n,r/o*Math.PI*2,s));return a}),(e,t,n)=>s(e,l[t],n/o*Math.PI*2))}function Hu(t,n,r,i){let a=t.height,o=ju([[0,.058],[.004,.078],[.012,.09],[.026,.094],[.04,.09],[.054,.08],[.07,.071],[.12,.07],[.17,.07],[.2,.06]]),s=ju([[0,.082],[.004,.106],[.012,.12],[.026,.126],[.04,.116],[.054,.096],[.07,.077],[.12,.07],[.17,.07],[.2,.06]]),c=ju([[0,.038],[.004,.052],[.012,.06],[.026,.063],[.04,.064],[.054,.066],[.07,.067],[.12,.068],[.17,.068],[.2,.06]]),l=[0,.004,.008,.012,.019,.026,.033,.04,.047,.054,.062,.07,.085,.1,.12,.145,.17,.2],u=n*.22,d=(t,n)=>1+.15*e(.062,.03,t)*e(1.3,.85,Math.abs(Math.atan2(Math.sin(n),Math.cos(n))))*(Math.cos(n*5.4)-.25),f=l.map(e=>{let t=[];for(let n=0;n<60;n++){let l=n/60*Math.PI*2,f=Math.cos(l),p=Math.sin(l)*o(e)*i,m=f*(f>0?s(e)*d(e,l):c(e))*i;t.push(new J((r+p*Math.cos(u)+m*Math.sin(u))*a,e*a,(-p*Math.sin(u)+m*Math.cos(u)+.004)*a))}return t}),p=new Y(Au(t)),m=new Y(t.fur),h=new Y;return Mu(f,t=>h.copy(p).lerp(m,e(.028,.105,t.y/a)))}var Uu=e=>.088*(1+(e-1)*.7);function Wu(e,t,n,r,i){let a=.215,o=.06,s=.008,c=[Math.max(.9*(Iu(a)+s),(r+.071*i+.014)/t[0]),Math.max(.7*(Lu(a)+s),(.077*i+.03)/t[2]),Math.max(.8*(Ru(a)+s),(.067*i+.02)/t[2])],l=(n,r)=>{let i=Math.sin(r),o=Math.cos(r),l=Math.max(n,a),u=n>=a?0:((a-n)/.155)**1.4,d=Iu(l)+s+(c[0]-Iu(a)-s)*u,f=(o>0?Lu(l):Ru(l))+s+(c[o>0?1:2]-(o>0?Lu(a):Ru(a))-s)*u;return new J(i*d*t[0]*e,n*e,o*f*t[2]*e)},u=ku(n.color,`#FFFFFF`,.6),d=[[.3,.196,n.color],[.196,.189,u],[.189,.172,n.color],[.172,.165,u],[.165,.121,n.color],[.121,.114,`#FFE7A8`],[.114,o,n.band]],f=[],p=[],m=(e,t,n=1)=>{let r=[];for(let t=0;t<72;t++){let i=l(e,t/72*Math.PI*2);r.push(i.set(i.x*n,i.y,i.z*n))}f.push(r),p.push(t)};m(d[0][0],n.color,.9);for(let[e,t,n]of d){let r=Math.max(1,Math.round((e-t)/.007));for(let i=0;i<=r;i++)m(e+(t-e)*i/r,n)}return m(o,n.band,.86),Mu(f,(e,t)=>p[t])}function Gu(t,n){let r=t.height,i=t.chub??1,a=new Y(t.fur),o=new Y(t.light),s=new Y,c=[],l=[];c.push(Vu(r,n,Fu[1],Fu[0],0,42,80,(i,c)=>{if(t.outfit?.shorts&&c<.135)return t.outfit.shorts;let l=(Bu(c+.004)-Bu(c-.004))/.008,u=i.z>0?e(-.009,.009,(Bu(c)-Math.abs(i.x)/(r*n[0]))/Math.hypot(1,l)):0;return s.copy(a).lerp(o,u)}));let u=1+(i-1)*.6;for(let e of[-1,1])c.push(Hu(t,e,e*Uu(i),u));let d=t.outfit;if(d){let t=.011,a=d.kind===`dress`?.125:d.kind===`shirt`?.215:d.skirt?.272:.248,o=t=>d.kind===`dress`?.075*e(.34,.125,t):.004*e(a+.06,a,t);c.push(Vu(r,n,.584,a,t,20,64,()=>d.color,o));let s=(e,i=0,a=.004)=>{let s=(Lu(e)+t+o(e))*Math.sqrt(Math.max(0,1-(i/(Iu(e)+t))**2));return[i*n[0]*r,e*r,(s+a)*n[2]*r]};if(d.shorts){c.push(Vu(r,n,.275,.118,.007,16,64,()=>d.shorts));let e=ku(d.shorts,`#1E1830`,.16);for(let t of[-1,1])c.push(Nu(e=>new J(t*(Uu(i)+.004)*r,(.215-.127*e)*r,.016*r),e=>(.089+.009*e)*u*r,12,40,{from:d.shorts,to:e,edge:.84,tuck:.022*r,upright:!0},void 0,.9))}d.skirt&&c.push(Wu(r,n,d.skirt,Uu(i),u));let f=d.lace??(d.kind===`blouse`?`#FFFFFF`:null);if(d.kind===`polo`||d.kind===`shirt`&&d.print){for(let e of[-1,1])c.push(Q.rbox(.085*r,.014*r,.062*r,.006*r,d.color,{at:[e*.05*r,.566*r,.108*r*n[2]],rot:[.62,0,e*-.42]}));l.push(...(d.kind===`polo`?[.51,.455]:[.48,.4,.32]).map(e=>Q.sphere(.009*r,`#FFFFFF`,{at:s(e),scale:[1,1,.5]},12)))}else d.kind===`shirt`?l.push(...[.51,.435,.36,.285].map(e=>Q.sphere(.011*r,`#E8B85C`,{at:s(e),scale:[1,1,.5]},12))):f&&(c.push(Q.torus(.118*r,.014*r,f,{at:[0,.572*r,.004*r],rot:[Math.PI/2-.12,0,0],scale:[n[0],n[2],1]})),l.push(...[.5,.43].map(e=>Q.sphere(.009*r,d.lace??`#FFE7A8`,{at:s(e),scale:[1,1,.5]},12))),d.lace&&c.push(Q.torus((Iu(a)+t+.004)*r,.007*r,d.lace,{at:[0,a*r,.011*r*n[2]],rot:[Math.PI/2,0,0],scale:[n[0],n[2]*((Lu(a)+Ru(a))/(2*Iu(a))),1]})))}return{outlined:c,plain:l}}function Ku(e,t){let n=e.height,r=new ze([new J(-t*.006,.016,0),new J(t*.036,-.07,.002),new J(t*.074,-.14,.012),new J(t*.094,-.21,.03)].map(e=>e.multiplyScalar(n))),i=e=>r.getPoint(e),a=ju([[0,.054],[.3,.051],[.62,.046],[.8,.056],[.9,.056],[1,.05]]),o=e=>a(e)*n*Pu(e,.1)*Pu(1-e,.13),s=t>0?Math.PI*.3:Math.PI*.7,c=[Nu(i,o,24,36,{from:e.fur,to:Au(e),edge:.66,fade:.1,upright:!0},(e,t)=>{let n=Math.atan2(Math.sin(t-s),Math.cos(t-s));return 1+.3*Math.exp(-((n/.5)**2)-((e-.8)/.075)**2)})],l=e.outfit;if(l){let e=l.kind===`shirt`?.5:.4;c.push(Nu(t=>i(t*e),t=>(a(t*e)+.009+.003*t)*n*Pu(t,.25),16,36,{from:l.color,tuck:.018*n,upright:!0})),l.lace&&c.push(Nu(t=>i(e*(.94+.06*t)),()=>(a(e)+.016)*n,2,36,{from:l.lace,upright:!0}))}return c}function qu(e,t){let n=e.height,[r,i,a]=wu.tail,o=new ze([[r,i,a],[-.015,.158,-.235],[-.065,.12,-.36],[-.14,.098,-.47],[-.225,.092,-.565],[-.31,.104,-.645],[-.385,.135,-.705]].map(([e,r,i])=>new J(e*n,r*n,i*n*t[2]))),s=ju([[0,.086],[.25,.079],[.5,.063],[.75,.043],[1,.02]]);return Nu(e=>o.getPoint(e),e=>s(e)*n*Pu(1-e,.045)*Pu(e,.05),34,36,{from:e.fur},void 0,1.07)}function Ju(e,t){let n=n=>{let r=((e-n)/.29)**2+((t+.32)/.24)**2;return Math.exp(-(r**1.5))};return .244*(n(.222)+n(-.222))}var Yu=e=>1.07-.07*e,Xu=e=>.956-.036*e,Zu=-1.3,Qu=ju([[-1.3,.6],[-1.08,.6],[-1,.595],[-.92,.6],[-.82,.68],[-.72,.825],[-.6,.93],[-.45,1.01],[-.3,1.056],[-.15,1.074],[0,1.07],[.15,1.053]]),$u=ju([[-1.3,.55],[-1.08,.55],[-1,.545],[-.92,.545],[-.82,.575],[-.7,.71],[-.57,.865],[-.4,.94],[-.2,.972],[0,.956],[.15,.93]]),ed=ju([[-1.3,.43],[-1.08,.45],[-1,.465],[-.92,.49],[-.82,.52],[-.7,.63],[-.57,.78],[-.4,.89],[-.2,.925],[0,.92],[.15,.91]]);function td(e,t,n=new J){let r=Math.cos(e),i=Math.sin(e),a=i*Math.cos(t);return n.set(i*Math.sin(t)*Yu(r),r*(1-.04*r*r),a*(a>0?Xu(r):.92)-.02),a>0&&(n.z+=Ju(n.x,n.y)),n}function nd(t,n,r,i=new J){let a=Math.sin(n),o=Math.cos(n),s=e(-.9,-1.2,t);return i.set(a*Qu(t)*(1+(r[0]-1)*s),t,o*(o>0?$u(t):ed(t))*(1+(r[2]-1)*s)-.02),o>0&&(i.z+=Ju(i.x,t)),i}function rd(e,t){if(t<0){let n=Math.max(-1,Math.min(1,e/Qu(t)));return Math.sqrt(1-n*n)*$u(t)-.02+Ju(e,t)}let n=t;for(let e=0;e<3;e++)n=Math.min(.999,t/(1-.04*n*n));let r=Math.sqrt(1-n*n),i=Math.max(-1,Math.min(1,e/(r*Yu(n))));return r*Math.sqrt(1-i*i)*Xu(n)-.02+Ju(e,t)}var id=ju([[0,-.17],[.1,-.13],[.2,-.075],[.3,-.1],[.42,-.2],[.6,-.16],[.85,.06],[1.1,.035],[1.3,-.18],[1.45,-.5],[1.55,-.9],[1.65,-2.6]]);function ad(t,n,r,i=!0){let{R:a,headY:o}=n,s=(e,t,n)=>[a*e,o+a*t,a*n],c=(e,t,n=0)=>s(e,t,rd(e,t)+n),l=new Y(t.fur),u=new Y(t.light),d=new Y(Tu),f=new Y,p=[],m=e=>{let t=[];for(let n=0;n<120;n++)t.push(e(n/120*Math.PI*2));p.push(t)};for(let e=1;e<=24;e++)m(t=>td(Math.PI/2*(e/24),t));for(let e=1;e<=46;e++)m(t=>nd(Zu*e/46,t,r));let h=Mu(p,n=>{let r=Math.atan2(Math.abs(n.x),n.z+.12),i=(id(r+.02)-id(r-.02))/.04/.9,a=(1.5-.86*e(-.6,-1.04,n.y)-Math.atan2(Math.abs(n.x),n.z+.02))*.6,o=e(-.115,.115,Math.min((id(r)-n.y)/Math.hypot(1,i),a));return f.copy(l).lerp(u,o),t.blush!==!1&&n.z>0&&f.lerp(d,.3*o*Math.exp(-(((Math.abs(n.x)-.63)/.15)**2)-((n.y+.34)/.1)**2)),f});h.scale(a,a,a).translate(0,o,0);let g=[h],_=[],v=t.ear??ku(t.fur,t.dark,.45);for(let e of[-1,1]){let n=[0,e*.5,-e*.2];g.push($(t.fur,28,e=>e.set(e.x*.17,e.y*.175,e.z*.085),{at:s(e*1.01,.25,-.04),rot:n,scale:[a,a,a]})),_.push($(v,20,e=>e.set(e.x*.1,e.y*.108,e.z*.04),{at:s(e*1.03,.25,.035),rot:n,scale:[a,a,a]}));for(let t of[0,1]){let n=-.29-t*.085,r=rd(.34,n);_.push(Nu(i=>new J(...s(e*(.34+(.91-t*.08)*i),n+(.09-t*.115)*i-.18*i*i,r-.008-.31*i*i)),e=>a*(.009-.006*e),12,5,{from:`#FFFFFF`}))}for(let[n,r]of[[.21,-.32],[.32,-.345],[.255,-.39]])_.push(Q.sphere(.017*a,ku(t.light,t.fur,.5),{at:c(e*n,r,-.006),scale:[1,1,.5]},10))}if(i)for(let[e,n,r,i]of[[.02,.05,1,-.5],[-.09,-.03,.66,.4]])g.push($(t.fur,24,e=>{let t=(e.y+1)/2,n=1-.7*t**1.3;e.set(e.x*.17*n+.07*t*t,t*.13,e.z*.2*n-.17*t*t)},{at:s(e,.915,n),rot:[0,i,0],scale:[a*r,a*r,a*r]}));let y=-.195,b=rd(0,y);g.push($(t.dark,32,e=>e.set(e.x*.219*(1+.15*e.y-.42*e.y**2),e.y*.176,e.z*.155),{at:s(0,y,b-.014),rot:[.2,0,0],scale:[a,a,a]})),_.push(Q.sphere(.04*a,ku(t.dark,`#FFFFFF`,.32),{at:s(-.05,-.133,b+.13),rot:[.55,0,.2],scale:[1.6,.6,.4]},12));let x=-.45,S=c(0,x,.004),C=ku(t.dark,Eu,.35),w=(e,t)=>new J(...c(e,t,.006)).sub(new J(...S)),T=e=>new ze(e.map(([e,t])=>w(e,t))),E=[us(new K(T([[0,-.265],[0,-.32],[0,-.36],[0,-.405],[0,x]]),6,.013*a,6,!1),C,{},!0)];for(let e of[-1,1])E.push(us(new K(T([[0,x],[e*.07,-.49],[e*.15,-.485],[e*.215,-.438]]),14,.013*a,6,!1),C,{},!0),Q.sphere(.013*a,C,{at:w(e*.215,-.438).toArray()},8));return{outlined:g,plain:_,mouth:S,smile:E}}var od=new J(0,.1,-.02),sd=(e,t,n,r)=>td(t*n,r).sub(od).multiplyScalar(e).add(od);function cd(e,t,n,r,i){let a=[];for(let e=1;e<=19;e++){let r=[];for(let i=0;i<80;i++){let a=i/80*Math.PI*2;r.push(sd(e>18?.97:t,n(a),Math.min(e,18)/18,a))}a.push(r)}return Mu(a,(e,t)=>i&&t>=15?i:r).scale(e.R,e.R,e.R).translate(0,e.headY,0)}function ld(e,t,n,r,i,a,o){let s=[],c=([e,i])=>sd(t,n(r+e),1-i,r+e),l=e=>s.push(e.x,e.y,e.z),u=i.length,d=(e,t)=>c([a[0]+(i[t%u][0]-a[0])*e/6,a[1]+(i[t%u][1]-a[1])*e/6]);for(let e=0;e<u;e++)for(let t=0;t<6;t++){let n=d(t,e),r=d(t+1,e),i=d(t+1,e+1),a=d(t,e+1),o=new J().subVectors(r,n).cross(new J().subVectors(i,n)).dot(new J().subVectors(n,od))>=0;for(let e of o?[n,r,i,n,i,a]:[n,i,r,n,a,i])l(e)}let f=new Le;f.setAttribute(`position`,new q(new Float32Array(s),3));let p=new Float32Array(s.length),m=new J;for(let e=0;e<s.length;e+=3)m.set(s[e],s[e+1],s[e+2]).sub(od).normalize(),p.set([m.x,m.y,m.z],e);return f.setAttribute(`normal`,new q(p,3)),us(f,o,{}).scale(e.R,e.R,e.R).translate(0,e.headY,0)}function ud(e,t){let{R:n,headY:r}=t,i=1.075,a=e=>.963+.405*(1-Math.cos(e))/2,o=[cd(t,i,a,Du,Ou)],s=[];for(let e=0;e<=28;e++)s.push([.36*Math.cos(Math.PI*e/28),.115+.19*Math.sin(Math.PI*e/28)]);for(let e=1;e<8;e++)s.push([-.36+.72*e/8,.115]);let c=[ld(t,i*1.004,a,Math.PI,s,[0,.19],e.fur)],l=td(.02,0);o.push(Q.sphere(.075*n,Ou,{at:[0,r+(.1+(l.y-.1)*i+.02)*n,-.02*n],scale:[1,.55,1]},20));let u=[];for(let e=0;e<=48;e++){let t=Math.PI*(e/48-.5),n=.87*Math.sin(t),r=sd(i,a(n),.98,n),o=[];for(let e=0;e<24;e++){let n=Math.PI*e/12,i=(1+Math.cos(n))/2,a=Math.cos(t)*i;o.push(new J(r.x*(1+.15*a),r.y-(.115+.16*Math.sin(t)**2)*a+.047*Math.sin(n)*Math.cos(t),r.z-.05+.55*a))}u.push(o)}return o.push(Mu(u,()=>`#569BDB`).scale(n,n,n).translate(0,r,0)),{outlined:o,plain:c}}var dd={k:1.085,front:.77,back:1.08,brim:.52,thick:.05,ribbon:.16};function fd(t,n,r,i){let{k:a,front:o,back:s,brim:c,thick:l,ribbon:u}=dd,d=e=>o+(s-o)*(1-Math.cos(e))/2,f=e=>e/96*Math.PI*2,p=[];for(let e=1;e<=22;e++)p.push([e/22,0]);let m=p.length;for(let e=0;e<=6;e++)p.push([1,e/6]);let h=p.map(([e,t])=>{let n=[];for(let r=0;r<96;r++){let i=d(f(r));n.push(sd(a,i,((i-u)*e+u*t)/i,f(r)))}return n});h.push(h[h.length-1].map(e=>new J(e.x*.9,e.y-.015,e.z*.9)));let g=[Mu(h,(e,t)=>t>=m&&t<p.length?r:n)],_=[];for(let e=0;e<96;e++)_.push(sd(a,d(f(e)),1,f(e)));let v=_.reduce((e,t)=>e.add(t),new J).multiplyScalar(1/96),y=new J().subVectors(_[0],_[48]),b=new J(0,y.z,-y.y).normalize(),x=_.map(e=>{let t=new J().subVectors(e,v),n=t.dot(b);return t.addScaledVector(b,-n),{out:t.clone().normalize(),r:t.length(),h:n}}),C=e=>-.2*e+.12*e**4,w=[];w.push([-.1,0]);for(let e=0;e<=14;e++)w.push([e/14,0]);for(let e=1;e<8;e++){let t=Math.PI*e/8;w.push([1+Math.sin(t)*l/2/c,-(1-Math.cos(t))*l/2])}for(let e=14;e>=0;e--)w.push([e/14,-l]);w.push([-.25,-l]);let T=w.map(([t,n])=>x.map(r=>new J().copy(v).addScaledVector(r.out,r.r+c*t).addScaledVector(b,r.h*(1-e(0,.45,t))+C(Math.max(0,t))+n)));g.push(Mu(T,()=>n));let E=[],D=.72,O=sd(a*1.012,d(D),.88,D),k=new J().subVectors(sd(a,d(D),.87,D),sd(.6,d(D),.87,D)).normalize(),A=new J().crossVectors(new J(0,1,0),k).normalize(),j=new J().crossVectors(k,A),M=new S().makeBasis(A,j,k).setPosition(O);if(i){for(let e of[-1,1]){let t=$(r,24,t=>{let n=(t.x+1)/2;t.set(e*(.02+.27*n),t.y*.15*(.4+.8*n),t.z*.07*(.6+.5*n)+.035)});g.push(t.rotateZ(e*.28).applyMatrix4(M))}g.push($(r,24,e=>e.set(e.x*.075,e.y*.088,e.z*.07+.045)).applyMatrix4(M))}else{for(let e=0;e<5;e++){let t=e/5*Math.PI*2+Math.PI/2;g.push($(`#FFFFFF`,20,e=>e.set(e.x*.075+Math.cos(t)*.085,e.y*.075+Math.sin(t)*.085,e.z*.03+.012)).applyMatrix4(M))}E.push($(`#FFC83D`,20,e=>e.set(e.x*.058,e.y*.058,e.z*.035+.03)).applyMatrix4(M))}for(let e of[...g,...E])e.scale(t.R,t.R,t.R).translate(0,t.headY,0);return{outlined:g,plain:E}}function pd(e,t,n=new J){return e<=Math.PI/2?td(e,t,n):nd(Math.PI/2-e,t,[1,1,1],n)}var md=ju([[0,.7],[.14,.76],[.5,.92],[.9,1.05],[1.2,1.14],[1.42,1.11],[1.6,1.07],[1.8,1.13],[2,1.36],[2.3,1.66],[2.7,1.82],[Math.PI,1.86]]),hd=.52,gd=new J(0,Math.cos(hd),-Math.sin(hd)),_d=new J(0,Math.sin(hd),Math.cos(hd));function vd(t,n){let{R:r,headY:i}=t,a=new Y(ku(n,`#B5A3CC`,.32)),o=new Y(n),s=new J,c=t=>{s.copy(t).sub(od).normalize();let n=Math.acos(Math.max(-1,Math.min(1,s.dot(gd)))),r=Math.atan2(s.x,s.dot(_d));return(.4*Math.cos(6*r+Math.PI)+.35*Math.cos(11*r+1.3)+.25*Math.cos(17*r+.5)-(s.z>0?1.1*Math.exp(-((r/.07)**2)):0))*e(.3,.75,n)},l=[],u=[];for(let t=1;t<=35;t++){let n=[],r=[],i=Math.min(t,34)/34;for(let a=0;a<150;a++){let o=a/150*Math.PI*2,s=pd(md(Math.abs(Math.atan2(Math.sin(o),Math.cos(o))))*i,o),l=c(s),u=t>34?.992:1.014+.034*e(1,.55,i)+.008*l*e(1,.85,i);n.push(s.sub(od).multiplyScalar(u).add(od)),r.push(l)}l.push(n),u.push(r)}let d=new Y,f=Mu(l,(t,n,r)=>d.copy(a).lerp(o,e(-1,0,u[n][r]))).scale(r,r,r).translate(0,i,0),p=new J(0,.1,-.02).addScaledVector(gd,.99),m=$(n,36,e=>{let t=Math.atan2(e.x,e.z),n=Math.acos(Math.max(-1,Math.min(1,e.y)));e.multiplyScalar(1+.024*Math.sin(n)*Math.cos(2*t+6*n)),e.y*=.96},{at:[p.x*r,i+p.y*r,p.z*r],rot:[-.52,0,0],scale:[.35*r,.35*r,.35*r]}),h=1.2,g=new J(-Math.sin(h),Math.cos(h),0),_=p.clone().addScaledVector(gd,.08),v=_.clone().addScaledVector(g,.5);return{outlined:[f,m,Q.capsule(.032*r,.86*r,`#FF6FAE`,{at:[_.x*r,i+_.y*r,_.z*r],rot:[0,0,h]})],plain:[Q.sphere(.085*r,`#FF9CC8`,{at:[v.x*r,i+v.y*r,v.z*r]},20)]}}function yd(e,t,n,r){let{R:i,headY:a}=e,o=.25,s=.021,c=e=>e.scale(i,i,i).translate(0,a,0),l=[],u=Math.atan((rd(n-.05,r)-rd(n+.05,r))/.1)*.8,d=rd(n,r)+.05;for(let e of[-1,1]){let i=Array.from({length:56},(t,i)=>{let a=i/56*Math.PI*2,c=o*Math.cos(a),l=n+c*Math.cos(u),f=r+o*Math.sin(a);return new J(e*l,f,Math.max(d-c*Math.sin(u),rd(l,f)+s*1.3))});l.push(c(us(new K(new ze(i,!0),72,s,10,!0),t,{},!0)));let a=new J(e*(n+o*Math.cos(u)),r+.02,d-o*Math.sin(u)),f=Math.atan2(Math.abs(a.x),a.z),p=[a];for(let t=1;t<=5;t++){let n=t/5,i=td(Math.acos(r+.02+.05*n),e*(f+(1.5-f)*n));p.push(i.set(i.x*1.02,i.y,(i.z+.02)*1.02-.02))}l.push(c(us(new K(new ze(p),20,s*.8,8,!1),t,{},!0)))}let f=n-o*Math.cos(u),p=new ze([-1,0,1].map(e=>new J(e*f,r+.04+(e?0:.035),e?d+o*Math.sin(u):rd(0,r+.07)+.06)));return l.push(c(us(new K(p,12,s*.9,8,!1),t,{},!0))),l}function bd(e,t,n){e.tail&&e.tail.rotation.set(.6*t,Math.sin(n*2.1)*.09*(1-.6*t),0),t<.01||(e.armL.rotation.set(-1.2*t,0,.3*t),e.armR.rotation.z<.3&&e.armR.rotation.set(-1.2*t,0,-.3*t))}var xd=`#3E4C8A`,Sd=`#4A5A9C`,Cd=`#2B3566`,wd=`#FFC83D`,Td=1.12;function Ed(e,t){let n=new S().makeTranslation(0,t+.56*e,-.01*e).multiply(new S().makeRotationX(-.12)),r=(t,n,r)=>[t*e,n*e,r*e],i=[Q.cyl(.67*e,.73*e,.44*e,xd,{at:r(0,.22,0)},48),Q.cyl(.81*e,.69*e,.13*e,Sd,{at:r(0,.475,-.01)},48),Q.sphere(.8*e,Sd,{at:r(0,.53,-.01),scale:[1,.1,1]},48),$(Cd,56,t=>{let n=t.x*Td,r=Math.sqrt(Math.max(0,1-t.x*t.x)),i=r>1e-4?(t.z/r+1)/2:0,a=.39*r**1.15,o=.62+(.08+a)*i,s=.032*Math.sign(t.y)*Math.min(1,Math.abs(t.y)*1.5)**.6,c=.205-.66*a*i**1.25+s;t.set(Math.sin(n)*o*e,c*e,Math.cos(n)*o*e)}),Q.sphere(.11*e,wd,{at:r(0,.335,.69),scale:[1,1,.5]},24)];for(let e of i)e.applyMatrix4(n);return i}var Dd={R:.235,headY:.24,eyeX:.51,eyeYaw:.36,eyeY:.155,eyeSize:.28,shoulder:[.096,.432,0],tail:[0,.2,-.085]},Od=`#B8475F`,kd=`#FF8FA8`,Ad=`#3A2233`,jd=e=>Math.max(0,Math.min(1,e)),Md=(e,t,n)=>{let r=jd((n-e)/(t-e));return r*r*(3-2*r)};function Nd(e){let t=e.length,n=e.map((n,r)=>{let i=e[Math.max(0,r-1)],a=e[Math.min(t-1,r+1)];return(a[1]-i[1])/(a[0]-i[0])});return r=>{if(r<=e[0][0])return e[0][1];if(r>=e[t-1][0])return e[t-1][1];let i=0;for(;r>e[i+1][0];)i++;let a=e[i+1][0]-e[i][0],o=(r-e[i][0])/a,s=o*o,c=s*o;return(2*c-3*s+1)*e[i][1]+(c-2*s+o)*a*n[i]+(-2*c+3*s)*e[i+1][1]+(c-s)*a*n[i+1]}}var Pd=(e,t,n)=>Math.sqrt(Math.max(0,1-jd((e-t)/(n-t))**2));function Fd(e){let t=e;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var Id=e=>{let t=new Y(e);return(e,n,r,i)=>void i.copy(t)};function Ld(e,t,n,r){let i=(t+1)*n,a=new Float32Array((i+2)*3),o=new Float32Array((i+2)*3),s=new J,c=new Y,l=[new J,new J];for(let i=0;i<=t;i++)for(let u=0;u<n;u++){e(i/t,u/n,s);let d=(i*n+u)*3;a[d]=s.x,a[d+1]=s.y,a[d+2]=s.z,r(i/t,u/n,s,c),o[d]=c.r,o[d+1]=c.g,o[d+2]=c.b,i===0&&l[0].addScaledVector(s,1/n),i===t&&l[1].addScaledVector(s,1/n)}l.forEach((e,t)=>{a.set([e.x,e.y,e.z],(i+t)*3),r(t,0,e,c),o.set([c.r,c.g,c.b],(i+t)*3)});let u=[];for(let e=0;e<t;e++)for(let t=0;t<n;t++){let r=e*n+t,i=e*n+(t+1)%n,a=(e+1)*n+(t+1)%n,o=(e+1)*n+t;u.push(r,i,a,r,a,o)}let d=t*n;for(let e=0;e<n;e++)u.push(i,(e+1)%n,e),u.push(i+1,d+e,d+(e+1)%n);let f=0,p=new J,m=new J,h=new J;for(let e=0;e<u.length;e+=3)p.fromArray(a,u[e]*3),m.fromArray(a,u[e+1]*3),h.fromArray(a,u[e+2]*3),f+=p.dot(m.cross(h));if(f<0)for(let e=0;e<u.length;e+=3)[u[e+1],u[e+2]]=[u[e+2],u[e+1]];let g=new Le;return g.setAttribute(`position`,new q(a,3)),g.setIndex(u),g.computeVertexNormals(),g.setAttribute(`color`,new q(o,3)),g}function Rd(e,t,n){let r=.002,i=e(t,n,new J),a=e(Math.min(1,t+r),n,new J).sub(e(Math.max(0,t-r),n,new J)).multiplyScalar(1/(Math.min(1,t+r)-Math.max(0,t-r))),o=e(t,n+r,new J).sub(e(t,n-r,new J)).multiplyScalar(.5/r),s=new J().crossVectors(a,o).normalize(),c=e(t,n+.5,new J).add(i).multiplyScalar(.5);return s.dot(c.sub(i))>0&&s.negate(),{p:i,n:s,du:a,dv:o}}function zd(e,t,n,r,i,a,o=1,s=0,c=14,l=1){let{p:u,n:d,du:f,dv:p}=Rd(e,t,n),m=f.clone().normalize(),h=new J().crossVectors(d,m).normalize(),g=f.dot(f),_=f.dot(p),v=p.dot(p),y=Math.max(1e-12,g*v-_*_),b=new J,x=[u.x+d.x*a,u.y+d.y*a,u.z+d.z*a],S=new J;for(let i=1;i<=l;i++)for(let u=0;u<c;u++){let C=u/c*Math.PI*2,w=Math.cos(C)*r*o*i/l,T=Math.sin(C)*r*i/l,E=w*Math.cos(s)-T*Math.sin(s),D=w*Math.sin(s)+T*Math.cos(s);b.copy(m).multiplyScalar(E).addScaledVector(h,D);let O=f.dot(b),k=p.dot(b);e(jd(t+(v*O-_*k)/y),n+(g*k-_*O)/y,S),x.push(S.x+d.x*a,S.y+d.y*a,S.z+d.z*a)}let C=[],w=new J().fromArray(x,3).sub(u),T=new J().fromArray(x,6).sub(u),E=w.cross(T).dot(d)>0,D=(e,t,n)=>E?C.push(e,t,n):C.push(e,n,t),O=(e,t)=>1+(e-1)*c+t%c;for(let e=0;e<c;e++){D(0,O(1,e),O(1,e+1));for(let t=1;t<l;t++)D(O(t,e),O(t+1,e),O(t+1,e+1)),D(O(t,e),O(t+1,e+1),O(t,e+1))}let k=new Le;k.setAttribute(`position`,new q(new Float32Array(x),3)),k.setIndex(C),k.computeVertexNormals();let A=x.length/3,j=new Float32Array(A*3),M=new Y(i);for(let e=0;e<A;e++)j.set([M.r,M.g,M.b],e*3);return k.setAttribute(`color`,new q(j,3)),k}var Bd=new J(1,0,0);function Vd(e,t){let n=[],r=new J,i=new J,a=(t,n)=>n.copy(e(Math.min(1,t+.01),r).sub(e(Math.max(0,t-.01),i)).normalize()),o=new J;for(let e=0;e<=160;e++){a(e/160,o);let t=e?n[e-1].clone():new J().crossVectors(o,Bd);n.push(t.addScaledVector(o,-t.dot(o)).normalize())}let s=new J,c=new J,l=new J;return(r,i,u)=>{let d=jd(r);e(d,s),a(d,o);let f=d*160,p=Math.min(159,Math.floor(f));c.copy(n[p]).lerp(n[p+1],f-p),c.addScaledVector(o,-c.dot(o)).normalize(),l.crossVectors(c,o);let[m,h]=t(d,i*Math.PI*2);return u.copy(s).addScaledVector(l,m).addScaledVector(c,h)}}var Hd=(e,t=1)=>{let n=new ze(e.map(e=>new J(e[0]*t,e[1]*t,e[2]*t)));return(e,t)=>n.getPointAt(jd(e),t)},Ud=(e,t,n)=>`#`+new Y(e).lerp(new Y(t),n).getHexString();function Wd(e,t,n,r,i,a,o){let s=new S().lookAt(new J,r,Math.abs(r.y)>.9?new J(0,0,1):new J(0,1,0)),c=$(e,18,e=>{let t=(1-e.z)/2,n=.82+.3*Math.sin(t*Math.PI*.9);e.set(e.x*a*n,e.y*a*.86*n,-t*i)});o.push(c.applyMatrix4(s).translate(n.x,n.y,n.z));let l=$(t,18,e=>{let t=(1-e.z)/2,n=1-.45*t*t;e.set(e.x*a*.74*n,(e.y*.7-.12*t)*a*n,-(t*.95-.3)*a*1.5)}),u=n.clone().addScaledVector(r,i*.93);o.push(l.applyMatrix4(s).translate(u.x,u.y,u.z))}var Gd=.13,Kd=.56,qd=Nd([[.13,.09],[.17,.104],[.215,.11],[.29,.098],[.35,.1],[.4,.108],[.432,.108],[.47,.098],[.5,.087],[.535,.066],[.56,.05]]),Jd=Nd([[.105,0],[.22,.004],[.35,.004],[.5,-.004]]),Yd=[-1,1].map(e=>new J(e*Dd.shoulder[0],Dd.shoulder[1],Dd.shoulder[2])),Xd=Nd([[.105,1.2],[.2,.98],[.35,.84],[.5,.86]]),Zd=e=>Gd+.43000000000000005*(1-Math.cos(e*Math.PI/2)),Qd=(e,t=()=>1)=>(n,r,i)=>{let a=Zd(n),o=r*Math.PI*2,s=qd(a)*Pd(a,.20500000000000002,.12990000000000002)*Pd(a,.53,Kd)*t(a),c=Math.cos(o);return i.set(Math.sin(o)*s*e,a*e,(c*s*(c>0?1.06:1)+Jd(a))*e)},$d=e=>Math.abs((e+.5)%1-.5)*Math.PI*2;function ef(e,t,n=()=>1){let r=Hd([[t*.062,.215,0],[t*.068,.13,.004],[t*.073,.072,.01],[t*.077,.042,.032],[t*.084,.03,.066],[t*.094,.027,.106]],e),i=Nd([[0,.06],[.35,.054],[.6,.046],[.8,.049],[1,.047]]),a=Nd([[0,.078],[.35,.062],[.6,.046],[.8,.032],[1,.025]]);return Vd(r,(t,r)=>{let o=Pd(t,.86,1)*Pd(t,.24,0)*n(t),s=Math.sin(r);return[Math.cos(r)*i(t)*o*e,s*a(t)*o*(s<0&&t>.6?.86:1)*e]})}function tf(e){let t=e.height,n=[],r=[],i=new Y(e.fur),a=new Y(e.light),o=Ud(e.dark,Ad,.7),s=Ud(e.dark,e.fur,.42),c=Qd(t);n.push(Ld(c,44,60,(e,t,n,r)=>{r.copy(i).lerp(a,Md(.1,-.06,$d(t)-Xd(Zd(e))))}));let l=Fd(11),u=[],d=new J;for(let n=0;n<400&&u.length<50;n++){let n=.3+l()*.56,i=.5+(l()-.5)*.62,a=c(n,i,new J);Yd.some(e=>a.distanceTo(d.copy(e).multiplyScalar(t))<.07*t)||u.some(e=>e.distanceTo(a)<.03*t)||(u.push(a),r.push(zd(c,n,i,(.0045+l()*.0035)*t,e.dark,.0012*t,1+l()*.25,l()*Math.PI)))}for(let i of[-1,1]){let a=ef(t,i);n.push(Ld(a,30,30,Id(e.fur)));for(let[n,o]of[[.34,.05],[.44,.93],[.52,.12]])r.push(zd(a,n,i>0?o:.5-o,.0058*t,e.dark,.0012*t,1.15,n*9));for(let[e,n]of[[.37,.985],[.47,.035]])r.push(zd(a,e,i>0?n:.5-n,.0115*t,s,.001*t,1.15,e*5,18,2));for(let r of[-1,0,1]){let a=i*.24+r*.5,s=new J(Math.sin(a),-.04,Math.cos(a)).normalize();Wd(e.fur,o,new J((i*.087+r*.018)*t,.027*t,(.082-Math.abs(r)*.008)*t),s,.055*t,.023*t,n)}}let f=e.outfit;if(f){let e=f.kind===`dress`?.14:f.shorts?.25:.215;if(n.push(Ld(Qd(t,t=>t>e&&t<.5?1.07:.9),70,60,Id(f.color))),f.kind===`dress`&&n.push(Q.cyl(.112*t,.19*t,.15*t,f.color,{at:[0,.215*t,.008*t]},48)),f.shorts){n.push(Ld(Qd(t,e=>e<.265?1.05:.9),70,60,Id(f.shorts)));for(let e of[-1,1])n.push(Ld(ef(t,e,e=>e<.36?1.14:.85),50,30,Id(f.shorts)))}(f.kind===`polo`||f.kind===`shirt`||f.kind===`blouse`)&&n.push(Q.torus(.088*t,.016*t,f.kind===`blouse`?`#FFFFFF`:f.color,{at:[0,.497*t,-.002*t],rot:[Math.PI/2,0,0]}))}return{outlined:n,plain:r}}var nf=.35;function rf(e,t){let n=e.height,r=[],i=new S().makeRotationZ(t*nf),a=e=>r.push(e.applyMatrix4(i)),o=Hd([[0,.04,0],[0,0,0],[t*.001,-.06,0],[t*.003,-.115,.002],[t*.004,-.16,.005],[t*.004,-.196,.008]],n),s=Nd([[0,.044],[.17,.044],[.4,.04],[.64,.034],[.84,.032],[1,.028]]),c=Nd([[0,.044],[.17,.044],[.4,.04],[.64,.035],[.84,.041],[1,.036]]),l=(e=()=>1)=>Vd(o,(t,r)=>{let i=Pd(t,.86,1)*Pd(t,.17,0)*e(t);return[Math.cos(r)*s(t)*i*n,Math.sin(r)*c(t)*i*n]}),u=l();a(Ld(u,26,28,Id(e.fur)));let d=[];for(let[r,i]of[[.38,.02],[.52,.94],[.64,.06]])d.push(zd(u,r,t>0?i:.5-i,.0055*n,e.dark,.0012*n,1.15,r*7));let f=Ud(e.dark,Ad,.7),p=[];for(let r of[-1,0,1]){let i=.12+r*.5;Wd(e.fur,f,new J(t*.004*n,-.176*n,(.007+r*.017)*n),new J(0,-Math.cos(i),Math.sin(i)),.042*n,.0175*n,p)}p.forEach(a);let m=e.outfit;return m&&a(Ld(l(e=>e<.48?1.24:.8),50,30,Id(m.color))),{outlined:r,plain:d.map(e=>e.applyMatrix4(i))}}function af(e){let t=e.height,n=Hd([[0,.21,-.06],[-.02,.16,-.19],[-.075,.13,-.29],[-.15,.15,-.36],[-.21,.23,-.37],[-.25,.28,-.34],[-.28,.25,-.31]],t),r=Nd([[0,.066],[.35,.058],[.65,.045],[.9,.025],[1,.014]]);return Ld(Vd(n,(e,n)=>{let i=r(e)*Pd(e,.96,1)*t;return[Math.cos(n)*i,Math.sin(n)*i]}),48,24,Id(e.fur))}function of(e,t){let{H:n,R:r,headY:i}=t,a=t.eyeX/r,o=t.eyeY/r,s=new Y(e.fur),c=new Y(e.light),l=new Y(Od),u=.55,d=Nd([[-1,1.01],[-.3,1.06],[.23,1.09],[.55,1.02],[.8,.88],[1.05,.73],[1.3,.61],[1.55,.47],[1.75,.38]]),f=Nd([[-1,.94],[-.15,.97],[.25,.94],[.5,.86],[.75,.71],[1,.46],[1.3,.13],[1.55,.07],[1.75,.04]]),p=Nd([[-1,-.76],[0,-.85],[.5,-.85],[1,-.75],[1.75,-.55]]),m=Nd([[-1,-.1],[.1,-.2],[.48,-.24],[.71,-.21],[.97,-.295],[1.16,-.32],[1.45,-.29],[1.75,-.255]]),h=e=>e>=u?m(e):m(u)-.26*(u-e),g=e=>Pd(e,-.030000000000000027,-1)*Pd(e,1.41,1.75),_=e=>-1+2.75*(.5-.5*Math.cos(Math.PI*e)),v=e=>Math.acos(1-2*(e- -1)/2.75)/Math.PI,y=Math.sin(Dd.eyeYaw),b=Math.cos(Dd.eyeYaw);function x(e){if(e.z<=.3)return;let t=Math.abs(e.x)-a,n=e.z-1.005,r=Math.hypot(t*b-n*y,e.y-o),i=.52,s=Math.min(r,.36),c=Math.sqrt(i**2-s**2),l=.019*Math.exp(-((r/.215)**2))+c-i-(r-s)*s/c-(t*y+n*b),u=.12,d=Md(.3,.56,e.z)*Md(.56,.35,r)*Md(0,.24,Math.abs(e.x))*(Math.max(0,l)+Math.max(0,u-Math.abs(l))**2/(4*u));e.x+=Math.sign(e.x)*y*d,e.z+=b*d}let S=e=>.87*e-Math.max(0,e-.84)*.34,C=e=>e.set(e.x*r,i+e.y*r,e.z*r),w=e=>Math.sign(e)*Math.abs(e)**.9,T=(e,t,n)=>{let r=_(e),i=t*Math.PI*2,a=Math.cos(i),o=Math.sin(i),s=g(r),c=m(r),l;if(o>=0)l=c+(f(r)-c)*s*o**.9;else{let e=1-Md(.45000000000000007,.53,r);l=c-(c-p(r))*s*e*(-o)**1.04+(1-e)*.04*s*-o}return n.set(d(r)*s*w(a),l,S(r)),o>=0&&(n.x*=1-.06*Md(-.2,.62,l),x(n)),C(n)},E=-.2,D=1.009,O=e=>E+1.9*(.5-.5*Math.cos(Math.PI*e)),k=(e,t,n)=>{let r=O(e),i=t*Math.PI*2,a=Math.cos(i),o=Math.sin(i),s=g(r+.05)*Pd(r,.35000000000000003,E),c=m(r)+.004,l=o<0?c-(m(r)-p(r))*D*s*(-o)**1.04:c-.04*s*o,u=D-.03399999999999992*Md(.5700000000000001,.8500000000000001,r);return C(n.set((u+(D-u)*jd(-o*3))*d(r)*s*w(a),l,S(r)))},A=[],j=[];A.push(Ld(T,90,80,(e,t,n,a)=>{let o=_(e),u=Math.sin(t*Math.PI*2),d=(n.y-i)/r;a.copy(s),u<-1e-6&&(a.lerp(c,Md(-.6,-.25,o)*Md(.09,-.09,d-h(o))),a.lerp(l,Md(.55,.85,Md(.25000000000000006,.5700000000000001,o))*Md(.25,.4,-u)))}));let M=Hd([[0,-.085*n,.004*n],[0,-.01*n,.001*n],[0,.06*n,-.018*n],[0,i-.45*r,-.26*r]]),N=Nd([[-.085,.086],[-.03,.081],[0,.074],[.035,.068],[.07,.07],[.13,.09]]),P=new J,F=Vd(M,(e,t)=>{let r=N(M(e,P).y/n)*n;return[Math.cos(t)*r,Math.sin(t)*r*.96]});A.push(Ld(F,16,40,(e,t,r,i)=>{M(e,P);let a=Math.atan2(Math.abs(r.x),r.z-P.z);i.copy(s).lerp(c,Md(.1,-.06,a-(.86+.62*Md(0,.075*n,r.y))))}));for(let[t,n,i]of[[1.2,0,.05],[.84,0,.062],[.46,0,.08],[.02,0,.07],[-.5,0,.075],[.5,.082,.058],[.22,.106,.072],[-.12,.17,.085],[-.47,.085,.065],[.3,.045,.05],[.28,.19,.06],[-.3,.225,.07],[.02,.215,.058],[-.72,.18,.06]])for(let a of n?[-1,1]:[0])j.push(zd(T,v(t),.25+a*n,i*r,e.ear??e.light,.005*r,1,0,20,2));let I=Ud(e.fur,Ad,.72);for(let e of[-1,1])j.push(zd(T,v(1.68),.25+e*.1,.03*r,I,.007*r,1.4,.3*e));let ee=.34,te=[];for(let e=0;e<=80;e++){let t=e/80*2-1,n=Math.abs(t),i=n<ee?1.41+.34*Math.cos(Math.max(.04,n/ee*(Math.PI/2))):1.41-.8199999999999998*((n-ee)/.6599999999999999),a=.003+.003*Md(.6900000000000001,.5900000000000001,i);te.push({p:T(v(i),t<0?.5-a:a,new J),r:.017*r*Math.sqrt(1-n**6)})}let ne=new J,re=new J,L=new J,R=new J(0,1,0),ie=Ld((e,t,n)=>{let i=Math.round(e*80),a=te[i];ne.copy(te[Math.min(80,i+1)].p).sub(te[Math.max(0,i-1)].p).normalize(),L.crossVectors(ne,R).normalize(),L.x*a.p.x+L.z*Math.max(0,a.p.z-S(1.41)*r)<0&&L.negate(),re.crossVectors(ne,L).normalize();let o=t*Math.PI*2;return n.copy(a.p).addScaledVector(L,(.2+Math.cos(o)*.6)*a.r).addScaledVector(re,Math.sin(o)*a.r)},80,8,Id(Ud(e.fur,Ad,.78))),z=[Ld(k,50,64,(e,t,n,a)=>{let o=O(e);a.copy(s).lerp(c,Math.max(Md(.47000000000000003,.5900000000000001,o),Md(.09,-.09,(n.y-i)/r-h(o)))),a.lerp(l,Md(.12,.3,Math.sin(t*Math.PI*2)))})],ae=[Q.sphere(r,kd,{at:[0,i+(m(1.15)-.04)*r,S(1.15)*r],scale:[.24,.05,.21]},36)],oe=[0,i+m(.4)*r,S(.4)*r],se=e.open?{rest:[0,.1],talk:[0,.2]}:{rest:[0,0],talk:[0,.25]};return{outlined:A,plain:j,top:[],topPlain:[ie],jaw:z,jawPlain:ae,hinge:oe,swing:se,mouth:[0,i+m(1.65)*r,S(1.67)*r]}}var sf={R:.165,headY:.3,eyeSize:.29,eyeY:.17,shoulder:[.14,.46,-.005]},cf=`#C9506B`,lf=`#FF8FA8`,uf=`#4A4458`,df=`#FFFFFF`,ff=(e,t,n)=>`#`+new Y(e).lerp(new Y(t),n).getHexString();function pf(e,t){let n=e[0].length,r=[];for(let t of e)for(let e of t)r.push(e.x,e.y,e.z);let i=e=>e.reduce((e,t)=>e.add(t),new J).multiplyScalar(1/n),a=i(e[0]),o=i(e[e.length-1]),s=e.length*n;r.push(a.x,a.y,a.z,o.x,o.y,o.z);let c=[];for(let t=0;t+1<e.length;t++)for(let e=0;e<n;e++){let r=t*n+e,i=t*n+(e+1)%n,a=(t+1)*n+(e+1)%n,o=(t+1)*n+e;c.push(r,i,a,r,a,o)}let l=(e.length-1)*n;for(let e=0;e<n;e++)c.push(s,(e+1)%n,e),c.push(s+1,l+e,l+(e+1)%n);let u=0,d=new J,f=new J,p=new J;for(let e=0;e<c.length;e+=3)d.fromArray(r,c[e]*3),f.fromArray(r,c[e+1]*3),p.fromArray(r,c[e+2]*3),u+=d.dot(f.cross(p));if(u<0)for(let e=0;e<c.length;e+=3)[c[e+1],c[e+2]]=[c[e+2],c[e+1]];let m=new Le;m.setAttribute(`position`,new q(new Float32Array(r),3)),m.setIndex(c),m.computeVertexNormals();let h=us(m,`#FFFFFF`,{},!0),g=h.attributes.color,_=new Y;for(let r=0;r<e.length;r++)for(let e=0;e<n;e++)_.set(t(r,e)),g.setXYZ(r*n+e,_.r,_.g,_.b);return _.set(t(0,0)),g.setXYZ(s,_.r,_.g,_.b),_.set(t(e.length-1,0)),g.setXYZ(s+1,_.r,_.g,_.b),h}var mf=new J(1,0,0);function hf(e,t,n,r,i,a=0,o=1){let s=[],c=[];for(let i=0;i<=n;i++){let l=a+(o-a)*i/n;c.push(l);let u=e(l),d=e(Math.min(1,l+.01)).sub(e(Math.max(0,l-.01))).normalize(),f=new J().crossVectors(d,mf).normalize(),p=[];for(let e=0;e<r;e++){let[n,i]=t(l,e/r*Math.PI*2);p.push(new J(u.x+n,u.y+f.y*i,u.z+f.z*i))}s.push(p)}return pf(s,(e,t)=>i(c[e],t/r*Math.PI*2))}function gf(e,t,n,r,i,a=.45){return $(e,28,e=>{let i=(e.y+1)/2,o=1-a*i**1.6;e.set(e.x*r*o,i*t,e.z*n*o)}).applyMatrix4(i)}var _f=(e,t=0,n=0,r=0)=>new S().makeTranslation(...e).multiply(new S().makeRotationZ(r)).multiply(new S().makeRotationY(n)).multiply(new S().makeRotationX(t)),vf={y:.345,rx:.196,ry:.212,rz:.2};function yf(e){let t=1-.2*e.y,n=Math.min(1,Math.max(0,-e.z*2));e.x*=t,e.z=e.z*t*(1+.1*n)+.05*(1-e.y*e.y)-.14*n*Math.max(0,-e.y)}function bf(e,t,n=0,r=1){let i=Math.max(-.999,Math.min(.999,(t-vf.y)/vf.ry)),a=Math.sqrt(1-i*i),o=new J(Math.sin(n)*a,i,Math.cos(n)*a);return yf(o),[o.x*vf.rx*e*r,t*e,o.z*vf.rz*e*r]}function xf(e,t,n,r,i){return $(t,48,t=>{let a=t.y>=n&&t.y<=r;yf(t);let o=a?i:.94;t.set(t.x*vf.rx*e*o,vf.y*e+t.y*vf.ry*e*(a?1+(i-1)*.6:.94),t.z*vf.rz*e*o)})}function Sf(e){let t=e.height,n=e.ear??`#FF9A52`,r=[],i=[];r.push($(e.fur,48,e=>{yf(e),e.set(e.x*vf.rx*t,vf.y*t+e.y*vf.ry*t,e.z*vf.rz*t)}));for(let e of[-1,1]){let i=e*.075*t;r.push(Q.cyl(.024*t,.019*t,.17*t,n,{at:[i,.1*t,.012*t]},24)),r.push(Q.sphere(.026*t,n,{at:[i,.085*t,.012*t],scale:[1,.8,1]},24)),r.push($(n,36,e=>{let n=Math.max(0,e.z),r=.42+.62*(e.z+1)/2,i=1-.16*n*(.5-.5*Math.cos(e.x*Math.PI*2));e.set(e.x*r*.072*t,e.y*.014*t,(e.z*i*.085+.035)*t)},{at:[i,.016*t,.012*t],rot:[0,e*.22,0]}));for(let a of[-.42,0,.42]){let o=a+e*.22;r.push(Q.capsule(.013*t,.085*t,n,{at:[i+Math.sin(o)*.062*t,.024*t,.012*t+Math.cos(o)*.062*t],rot:[Math.PI/2,o,0],order:`YXZ`}))}}let a=e.outfit;if(a){if(r.push(xf(t,a.color,a.shorts?-.3:-.62,1,1.065)),a.shorts){r.push(xf(t,a.shorts,-1,-.2,1.04));for(let e of[-1,1])r.push(Q.cyl(.04*t,.046*t,.05*t,a.shorts,{at:[e*.075*t,.142*t,.012*t]},36))}if(a.kind===`polo`||a.kind===`shirt`||a.kind===`blouse`){let e=a.kind===`blouse`?`#FFFFFF`:a.color;r.push(Q.torus(.086*t,.017*t,e,{at:[0,.536*t,.014*t],rot:[Math.PI/2-.1,0,0],scale:[1,1,1.2]}));for(let n of[-1,1])r.push(Q.rbox(.07*t,.014*t,.05*t,.007*t,e,{at:[n*.042*t,.522*t,.108*t],rot:[.75,n*-.35,n*-.3]}));for(let e of[.47,.415]){let n=bf(t,e,0,1.075);i.push(Q.sphere(.01*t,df,{at:n,scale:[1,1,.5]},12))}}}return{main:r,plain:i}}function Cf(e,t){let n=e.height,r=[],i=new S().makeRotationZ(t*.24),a=e=>r.push(e.applyMatrix4(i)),o=t*.02*n;for(let e=0;e<5;e++){let r=-.42+e*.3;a(gf(uf,(.125-Math.abs(e-1.2)*.008)*n,.03*n,.012*n,_f([o+t*.004*n,-.235*n,(.04-e*.027)*n],Math.PI+r,0,0)))}for(let r=0;r<3;r++)a(gf(e.light,.11*n,.04*n,.014*n,_f([o+t*.015*n,-.16*n,(.044-r*.048)*n],Math.PI-.14+r*.2,0,0),.3));a($(e.fur,40,e=>{let t=(1-e.y)/2,r=1-.3*t*t;e.set(e.x*(.054-.014*t)*n+o,(e.y*.14-.118)*n,(e.z*.102*r-.014-.012*t)*n)}));let s=e.outfit;return s&&a(Q.sphere(.058*n,s.color,{at:[t*.006*n,-.012*n,-.004*n],scale:[.86,1,1.12]},36)),r}function wf(e,t){let n=e.height;return[-1,0,1].map(r=>gf(r?e.light:e.fur,(r?.14:.16)*n,.015*n,.052*n,new S().makeTranslation(...t).multiply(new S().makeRotationY(r*-.5)).multiply(new S().makeRotationX(-Math.PI/2-.72)),.3))}function Tf(e,t){let{H:n,R:r,headY:i}=t,a=(e,t,n)=>[r*e,i+r*t,r*n],o=e.dark,s=ff(e.ear??`#FF9A52`,`#E8703A`,.35),c=ff(o,`#FFE9C4`,.4),l=ff(o,e.ear??`#FF9A52`,.3),u=!!e.extras?.some(e=>e===`officer-cap`||e===`cap`||e===`sunhat`||e===`spare-hat`||e===`chef-hat`||e===`scrub-cap`),d=[],f=[];d.push($(e.fur,48,e=>{let t=Math.exp(-((e.y+.3)**2)/.16)*Math.max(0,e.z);e.set(e.x*(1+.05*t)*r,i+e.y*r,e.z*(1.03+.04*t)*r)}));let p=new ze([new J(0,-.08*n,.03*n),new J(0,.015*n,.004*n),new J(0,.1*n,-.04*n),new J(0,.185*n,-.045*n),new J(0,i-.25*r,-.02*n)]);d.push(hf(e=>p.getPoint(e),(e,t)=>{let r=(.094-.11*e+.09*e*e)*n;return[Math.cos(t)*r,Math.sin(t)*r*.94]},20,36,()=>e.fur));let m=u?[[-.8,.5,-.42,-.95,1.25,.5],[.8,.5,-.42,-.95,-1.25,.5],[-.84,.3,-.36,-.7,1.75,.4],[.84,.3,-.36,-.7,-1.75,.4]]:[[0,.9,-.1,-.5,0,.52],[-.16,.86,-.22,-.8,.25,.44],[.16,.86,-.22,-.8,-.25,.44],[0,.78,-.42,-1.15,0,.4]];for(let[t,n,i,o,s,c]of m)d.push(gf(e.fur,c*r,.16*r,.13*r,_f(a(t,n,i),o,0,s),.8));let h=a(0,-.34,.42),g=.21,_=2.3*r,v=new J(0,-Math.sin(g),Math.cos(g)),y=new J(0,-Math.cos(g),-Math.sin(g)),b=(e,t)=>e<=t?1:Math.sqrt(Math.max(0,1-((e-t)/(1-t))**2)),x=e=>r*(.58-.29*e**1.15),S=e=>Math.max(0,(e-.74)/.26)**2,C=e=>new J(...h).addScaledVector(v,_*e).addScaledVector(y,S(e)*.17*r),w=[hf(C,(e,t)=>{let n=b(e,.86),i=Math.cos(t),a=Math.sin(t),o=(.25-.14*e)*r*(.82+.18*(1-Math.abs(i))**1.5);return[i*x(e)*n,a>=0?a*o*n:a*(.05+.1*S(e))*r*n]},30,36,(e,t)=>e>.865?s:e>.1&&Math.sin(t)>.55?c:o,0,.995)],T=[hf(C,(e,t)=>{let n=b(e,.6);return[Math.cos(t)*x(e)*.86*n,Math.sin(t)>=0?0:Math.sin(t)*.075*r*n]},16,24,()=>cf,.1,.8)],E=e=>new J(...h).addScaledVector(v,_*.97*e).addScaledVector(y,.035*r),D=e=>r*(.1+.66*Math.sin(Math.PI*Math.min(1,e/.96)**.95)**1.2)*(1-e**3),O=[hf(E,(e,t)=>{let n=b(e,.88),i=Math.cos(t),a=Math.sin(t);return[i*x(e)*.95*n,a>=0?a*.035*r*n:-(Math.abs(a)**.8)*(.04*r+D(e))*n]},30,36,()=>l,0,.995)],k=[hf(E,(e,t)=>{let n=b(e,.6);return[Math.cos(t)*x(e)*.82*n,Math.sin(t)>=0?Math.sin(t)*.052*r*n:0]},16,24,()=>cf,.1,.82)],A=E(.42).addScaledVector(y,-.06*r);k.push(Q.sphere(.2*r,lf,{at:[0,A.y,A.z],rot:[g,0,0],scale:[1,.2,2.2]},24));let j=E(.5);return{main:d,plain:f,top:w,topPlain:T,jaw:O,jawPlain:k,hinge:h,swing:e.open?{rest:[.05,.17],talk:[.2,.36]}:{rest:[0,0],talk:[.24,.48]},mouth:[0,j.y,j.z]}}var Ef={R:.225,headY:.291,eyeX:.475,eyeY:.06,eyeSize:.27,glasses:1.62},Df=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},Of=(e,t,n)=>new Y(e).lerp(new Y(t),n),kf=(e,t)=>new Y(e).multiplyScalar(t);function Af(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function jf(e,t,n,r){let i=new Le;return i.setAttribute(`position`,new q(new Float32Array(e),3)),i.setIndex(r),t?i.setAttribute(`normal`,new q(new Float32Array(t),3)):i.computeVertexNormals(),i.setAttribute(`color`,new q(new Float32Array(n),3)),i}var Mf=new J(0,0,1),Nf=new J,Pf=new J;function Ff(e,t,n,r,i={}){let a=[],o=[],s=[],c=i.loop?e-1:e;for(let l=0;l<=c;l++){s.push(a.length/3);let c=l===0&&i.start||l===e&&i.end?1:t;for(let e=0;e<c;e++){n(l,e,Nf),a.push(Nf.x,Nf.y,Nf.z);let t=r(l,e);o.push(t.r,t.g,t.b)}}let l=(n,r)=>{let a=i.loop?n%e:n,o=a===0&&i.start||a===e&&i.end;return s[a]+(o?0:r%t)},u=[];for(let n=0;n<e;n++)for(let e=0;e<t;e++){let t=l(n,e),r=l(n,e+1),i=l(n+1,e+1),a=l(n+1,e);t!==r&&r!==i&&t!==i&&u.push(t,r,i),t!==i&&i!==a&&t!==a&&u.push(t,i,a)}let d=jf(a,null,o,u),f=Math.max(1,Math.floor(e/2)),p=new J;for(let e=0;e<t;e++)p.add(Nf.fromArray(a,l(f,e)*3));p.multiplyScalar(1/t);let m=l(f,0);if(Nf.fromArray(a,m*3).sub(p),Pf.fromBufferAttribute(d.attributes.normal,m),(i.facing??Nf).dot(Pf)<0){for(let e=0;e<u.length;e+=3)[u[e+1],u[e+2]]=[u[e+2],u[e+1]];d.setIndex(u),d.computeVertexNormals()}return d}var If=new J,Lf=new J,Rf=new J;function zf(e,t,n,r){return e.at(t+e.h,n,If).sub(e.at(t-e.h,n,Lf)),e.at(t,n+e.h,Lf).sub(e.at(t,n-e.h,Rf)),r.crossVectors(If,Lf).normalize(),e.at(t,n,If),r.dot(Lf.copy(If).sub(e.inside(If,Rf)))<0&&r.negate(),r}function Bf(e,t,n,r){let i=[];for(let a=0;a<e.length;a++){let o=e[a],s=e[(a+1)%e.length],c=o[0]*t+o[1]*n-r,l=s[0]*t+s[1]*n-r;if(c<=0&&i.push(o),c<0&&l>0||c>0&&l<0){let e=c/(c-l);i.push([o[0]+(s[0]-o[0])*e,o[1]+(s[1]-o[1])*e])}}return i}function Vf(e){let t=[];for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];t.push([r[0]*.75+i[0]*.25,r[1]*.75+i[1]*.25],[r[0]*.25+i[0]*.75,r[1]*.25+i[1]*.75])}return t}var Hf=(e,t)=>Array.from({length:e},(n,r)=>[Math.cos(r/e*Math.PI*2)*t,Math.sin(r/e*Math.PI*2)*t]),Uf=class{pos=[];nor=[];col=[];idx=[];add(e,t,n,r,i,a=!1){let o=e[0].length,s=[...e.flat(),t],c=[];for(let t=0;t+1<e.length;t++)for(let e=0;e<o;e++){let n=t*o+e,r=t*o+(e+1)%o,i=(t+1)*o+(e+1)%o,a=(t+1)*o+e;c.push(n,r,i,n,i,a)}let l=(e.length-1)*o;for(let e=0;e<o;e++)c.push(l+e,l+(e+1)%o,s.length-1);if(If.subVectors(s[c[1]],s[c[0]]),Lf.subVectors(s[c[2]],s[c[0]]),If.cross(Lf).dot(i)<0)for(let e=0;e<c.length;e+=3)[c[e+1],c[e+2]]=[c[e+2],c[e+1]];let u;if(n)u=[...n.rings.flat(),n.middle];else{u=s.map(()=>new J);for(let e=0;e<c.length;e+=3){If.subVectors(s[c[e+1]],s[c[e]]),Lf.subVectors(s[c[e+2]],s[c[e]]),If.cross(Lf);for(let t=0;t<3;t++)u[c[e+t]].add(If)}for(let e of u)e.normalize()}let d=t=>Math.min(e.length,Math.floor(t/o));if(!a){let e=this.pos.length/3;s.forEach((e,t)=>{this.pos.push(e.x,e.y,e.z),this.nor.push(u[t].x,u[t].y,u[t].z);let n=r[d(t)];this.col.push(n.r,n.g,n.b)});for(let t of c)this.idx.push(e+t);return}let f=new Map;for(let e=0;e<c.length;e+=3){let t=Math.min(d(c[e]),d(c[e+1]),d(c[e+2]));for(let n=0;n<3;n++){let i=c[e+n],a=`${t}:${i}`,o=f.get(a);if(o===void 0){o=this.pos.length/3,f.set(a,o),this.pos.push(s[i].x,s[i].y,s[i].z),this.nor.push(u[i].x,u[i].y,u[i].z);let e=r[t];this.col.push(e.r,e.g,e.b)}this.idx.push(o)}}}get empty(){return this.idx.length===0}build(){return jf(this.pos,this.nor,this.col,this.idx)}};function Wf(e,t,n,r,i=1.28){let a=[],o=new J;for(let s=0;s<t;s++){let[t,s]=n();e.at(t,s,o);let c=r(o,t,s);c<=0||a.some(e=>e.p.distanceTo(o)<i*(e.r+c))||a.push({u:t,v:s,r:c,p:o.clone()})}return a}function Gf(e,t,n,r,i,a){let o=new J,s=new J,c=new J,l=new J,u=new J,d=new J,f=new J;t.forEach((p,m)=>{zf(e,p.u,p.v,o),l.copy(e.at(p.u+e.h,p.v,If)).sub(e.at(p.u-e.h,p.v,Lf)).multiplyScalar(1/(2*e.h)),u.copy(e.at(p.u,p.v+e.h,If)).sub(e.at(p.u,p.v-e.h,Lf)).multiplyScalar(1/(2*e.h)),s.copy(l).addScaledVector(o,-l.dot(o)).normalize(),c.crossVectors(o,s);let h=l.dot(s),g=u.dot(s),_=l.dot(c),v=u.dot(c),y=h*v-g*_;if(Math.abs(y)<1e-12)return;let b=(e,t)=>[(v*e-g*t)/y,(-_*e+h*t)/y],x=Hf(11,p.r*1.12);for(let e of t){if(e===p||(d.subVectors(e.p,p.p),d.length()>2.4*(p.r+e.r)))continue;let t=d.dot(s),r=d.dot(c),i=Math.hypot(t,r);if(!(i<1e-9)&&(x=Bf(x,t/i,r/i,i*p.r/(p.r+e.r)-n/2),x.length<3))return}let S=0;for(let e=0;e<x.length;e++){let t=x[e],n=x[(e+1)%x.length];S+=t[0]*n[1]-n[0]*t[1]}if(S/2<.5*p.r*p.r)return;let C=[],w=[];for(let[t,n]of x){let[i,a]=b(t,n);for(let r=0;r<2;r++){d.subVectors(e.at(p.u+i,p.v+a,f),p.p);let r=b(t-d.dot(s),n-d.dot(c));i+=r[0],a+=r[1]}let o=zf(e,p.u+i,p.v+a,new J);C.push(e.at(p.u+i,p.v+a,new J).addScaledVector(o,r)),w.push(o)}a.add([C],p.p.clone().addScaledVector(o,r),{rings:[w],middle:o.clone()},[i(m),i(m)],o)})}function Kf(e){let{x:t,y:n,z:r}=e,i=n>0?.84*(n+.45*n*(1-n)):.86*(n+.1*n*(1+n)),a=t*(.98+.1*Math.exp(-(((i+.2)/.6)**2))),o=r>0?.97*(r+.12*r*(1-r)):.92*r,s=Math.exp(-(((a/.6)**2+((i+.41)/.5)**2)**1.8))*Df(0,.7,r);return o+=.31*s,o-=.05*Df(-.6,-.8,i)*Df(.2,.7,r),qf(e.set(a,i,o))}function qf(e){if(e.z<=.3)return e;let t=Math.hypot(Math.abs(e.x)-.36,e.y-.09),n=Math.min(t,.32),r=Math.sqrt(.355**2-n**2),i=.036*Math.exp(-((t/.165)**2)),a=.835+r+i-(t-n)*n/r,o=.12,s=Math.max(0,o-Math.abs(a-e.z));return e.setZ(Math.max(e.z,a)+s**2/(4*o))}function Jf(e,t,n){let r=e*.9,i=t,a=(e,t,n)=>Kf(n.set(e,t,1).normalize()),o=new J,s=new J,c=new J;for(let n=0;n<14;n++){a(r,i,o);let n=e-o.x,l=t-o.y;if(Math.abs(n)+Math.abs(l)<1e-5)break;let u=.001;a(r+u,i,s),a(r,i+u,c);let d=(s.x-o.x)/u,f=(c.x-o.x)/u,p=(s.y-o.y)/u,m=(c.y-o.y)/u,h=d*m-f*p;if(Math.abs(h)<1e-9)break;let g=(m*n-f*l)/h,_=(-p*n+d*l)/h,v=Math.min(1,.6/Math.max(1e-9,Math.hypot(g,_)));r=Math.max(-6,Math.min(6,r+g*v)),i=Math.max(-6,Math.min(6,i+_*v))}return a(r,i,n)}function Yf(e,t){let n=e.height,r=Ef.R*n,i=Ef.headY*n,a=e.chub??1,o=new J;return{H:n,R:r,headY:i,shoulder:[.155*n*a,.47*n,0],eyeX:Ef.eyeX*r*t.spacing,eyeY:(Ef.eyeY+t.y)*r,eyeSize:Ef.eyeSize*r,lift:0,on:(e,t,n=0)=>(Jf(e/r,t/r,o),[e,i+t,o.z*r+n]),turnTo:e=>[0,Math.asin(Math.max(-1,Math.min(1,e/(1.35*r)))),0]}}function Xf(e,t){return{h:.002,at:(n,r,i)=>{let a=n*n+r*r;return Kf(i.set(2*n/(1+a),2*r/(1+a),(a-1)/(1+a))),i.set(i.x*e,t+i.y*e,i.z*e)},inside:(e,n)=>n.set(0,t,0)}}function Zf(e,t){let{H:n,R:r,headY:i}=t,a=e.chub??1,o=new Y(e.fur),s=[],c=[];s.push($(e.fur,64,e=>{e.z+=.5,Kf(e.normalize()),e.set(e.x*r,i+e.y*r,e.z*r)}));let l=-.07*n,u=i-.45*r,d=[.05,.078].map(e=>e*n),f=[l,-.045*n,-.02*n,0];for(let e=.012*n;e<.128*n;e+=.0062*n)f.push(e);f.push(.15*n,.175*n,u);let p=1+(a-1)*.5,m=(e,t)=>{let r=e+.006*n*Math.cos(t);return d.reduce((e,t)=>Math.max(e,Math.exp(-(((r-t)/(.006*n))**2))),0)},h=kf(e.fur,.9);s.push(Ff(f.length-1,36,(t,i,a)=>{let o=f[t],s=(o-l)/(u-l),c=i/36*Math.PI*2,d=((.082+(e.outfit?.045:.075)*(1-s)**2)*p-.0028*m(o,c))*n;a.set(Math.sin(c)*d,o,Math.cos(c)*d*.96-(e.outfit?.02:.042)*n*(1-s)**1.5+.012*n*Math.sin(Math.PI*s)-.04*r*s)},(e,t)=>o.clone().lerp(h,m(f[e],t/36*Math.PI*2))));let g=Of(e.fur,`#2F2A22`,.74),_=.55,v=e=>-.47+.15*(Math.abs(e)/_)**2.65-.012*Math.exp(-((e/.17)**2)),y=new J;c.push(rp(1,44,(e,t,n)=>{let a=(t/44*2-1)*_,o=.012+.008*Math.sqrt(Math.max(0,1-(Math.abs(a)/_)**4));Jf(a,v(a)+(e?-o:o),y);let s=1+.012/y.length();n.set(y.x*s*r,i+y.y*s*r,y.z*s*r)},g,Mf));for(let e of[-1,1])Jf(e*.07,-.12,y),c.push(Q.sphere(.024*r,g,{at:[y.x*r,i+y.y*r,y.z*r-.004*r],rot:[-.5,0,e*.3],scale:[.85,1.25,.5]},12));let b=!!e.hairdo||!!e.extras?.includes(`bun`),x=Xf(r,i),S=Af(7),C=kf(e.fur,.81),w=Wf(x,1350,()=>{let e=S()*1.75-1,t=S()*Math.PI*2,n=Math.sqrt(1-e*e);return[Math.cos(t)*n/(1-e),Math.sin(t)*n/(1-e)]},e=>{let t=e.x/r,n=(e.y-i)/r,a=e.z/r,o=.18+.39*Df(-.75,.25,a)-.1*Math.exp(-((t/.24)**2))*Df(0,.5,a),s=b?0:Df(0,.16,n-o),c=Df(0,-.26,a)*Df(.74,.94,Math.abs(t))*Df(-.38,-.12,n),l=Math.max(s,c);return l<.2?0:(.05+.034*l)*r*(.86+.28*S())}),T=new Uf,E=w.map(()=>C.clone().multiplyScalar(.95+.1*S()));return Gf(x,w,.02*r,.007*r,e=>E[e],T),T.empty||c.push(T.build()),Jf(0,-.52,y),{outlined:s,plain:c,mouth:[0,i+y.y*r,y.z*r+.02*r]}}var Qf=e=>{let t=e.chub??1;return[t,1,1+(t-1)*.8]},$f={y:.34,half:.205,r:.15};function ep(e){let t=Math.max(-1,Math.min(1,(e-$f.y)/$f.half));return $f.r*(1-Math.abs(t)**2.5)**.4*(1-.12*Df(-.3,.8,t))}var tp={a:.242,b:.236,y:.352,z:-.03,saddle:.055,depth:.3,rim:[.031,.025],plates:22};function np(e){let t=e.height,n=e.chub??1,r=Qf(e),i=new Y(e.fur),a=e.light,o=e.ear??e.light,s=[],c=[],l={h:.001,at:(e,n,i)=>i.set(Math.sin(e)*ep(n/t)*r[0]*t,n,Math.cos(e)*ep(n/t)*r[2]*t),inside:(e,t)=>t.set(0,e.y,0)};s.push($(e.fur,40,e=>{let n=$f.y+$f.half*e.y,i=Math.hypot(e.x,e.z),a=i>1e-6?ep(n)/i:0;e.set(e.x*a*r[0]*t,n*t,e.z*a*r[2]*t)}));let u=.508*t,d=.182*t,f=e=>1.02*(1-Math.abs((e-(u+d)/2)/((u-d)/2))**3)**.42,p=Of(o,e.dark,.3),m=Of(a,o,.42),h=Of(a,o,.24),g=(e,t,n,i)=>{let a=d+(u-d)*t,o=e*f(a);return l.at(o,a,i),i.addScaledVector(If.set(Math.sin(o)/r[0],0,Math.cos(o)/r[2]).normalize(),n)};e.outfit||c.push(rp(12,18,(e,n,r)=>g(e/12*2-1,.004+n/18*.992,.0014*t,r),p,Mf));let _=new Uf,v=[0,.22,.5,.78,1],y=new J(0,0,1);for(let e=0;e+1<v.length;e++)for(let n of[-1,1]){let r=v[e]+.022,i=v[e+1]-.022,a=.5,o=(r+i)/2,s=Array.from({length:20},(e,t)=>{let n=t/20*Math.PI*2,s=e=>Math.sign(e)*Math.abs(e)**.42;return[a+s(Math.cos(n))*.9299999999999999/2,o+s(Math.sin(n))*(i-r)/2]}),c=[1,.78,.42].map(e=>s.map(([r,i])=>g(n*(a+(r-a)*e),o+(i-o)*e,(.0026+.003*(1-e**3))*t,new J)));_.add(c,g(n*a,o,.0056*t,new J),null,[m,m,h,h],y)}e.outfit||c.push(_.build());let b=.094*t*(1+(n-1)*.7),x=1+(n-1)*.6,S=e=>(.064+.026*Math.max(0,1-e/(.2*t))**1.5)*x*t,C=e=>(.004+.016*Math.max(0,1-e/(.2*t))**2)*t,w=.026*t,T=.004*t,E=[[.232*t,0],[.226*t,.03*t],[.212*t,.05*t]];for(let e of[.195,.165,.135,.105,.078,.054])E.push([e*t,S(e*t)]);for(let e=0;e<=5;e++){let t=e/5*(Math.PI/2);E.push([T+w*(1-Math.sin(t)),S(0)-w+w*Math.cos(t)])}E.push([T,0]);let D=kf(e.fur,.81),O=Af(23);for(let e of[-1,1]){s.push(Ff(E.length-1,30,(n,r,i)=>{let[a,o]=E[n],s=r/30*Math.PI*2;i.set(e*b+Math.cos(s)*o,a,C(a)+Math.sin(s)*o*(1+.1*Math.max(0,1-a/(.2*t))**2))},()=>i,{start:!0,end:!0}));for(let n of[-1,0,1]){let r=Math.PI/2-e*.12+n*.62,i=S(0)-.004*t;c.push(Q.sphere(.0215*t*x,a,{at:[e*b+Math.cos(r)*i,T+.019*t,C(0)+Math.sin(r)*i*1.1],rot:[0,Math.PI/2-r,0],scale:[1,.86,.7]},12))}let n={h:.001,at:(n,r,i)=>i.set(e*b+Math.cos(n)*S(r),r,C(r)+Math.sin(n)*S(r)*(1+.1*Math.max(0,1-r/(.2*t))**2)),inside:(t,n)=>n.set(e*b,t.y,C(t.y))},r=e>0?Math.PI:0,o=Wf(n,170,()=>[O()*Math.PI*2,(.04+O()*.15)*t],(e,n,i)=>{let a=Df(.7,1.2,Math.abs(Math.atan2(Math.sin(n-r),Math.cos(n-r))))*Df(.04*t,.06*t,i)*Df(.19*t,.165*t,i);return a<.2?0:(.0105+.0075*a)*t*(.85+.3*O())}),l=o.map(()=>D.clone().multiplyScalar(.95+.1*O())),u=new Uf;Gf(n,o,.0042*t,.0016*t,e=>l[e],u),u.empty||c.push(u.build())}let k=tp.a*n*t,A=tp.b*t,j=tp.depth*r[2]*t,M=e=>(tp.z-tp.saddle*e*e)*t,N={h:.001,at:(e,n,r)=>{let i=Math.min(1,e*e+n*n);return r.set(e*k,tp.y*t+n*A,M(n)-j*Math.sqrt(1-i)*(1-.08*n))},inside:(e,n)=>n.set(0,tp.y*t,tp.z*t)},P=kf(e.dark,.66);s.push(Ff(13,48,(e,t,n)=>{let r=Math.sin(e/13*(Math.PI/2)),i=t/48*Math.PI*2;N.at(Math.cos(i)*r,Math.sin(i)*r,n)},()=>P,{start:!0}));let F=kf(e.dark,.5);c.push(Ff(3,48,(e,n,r)=>{let i=e/3,a=n/48*Math.PI*2;r.set(Math.cos(a)*i*k,tp.y*t+Math.sin(a)*i*A,M(Math.sin(a)*i)+.012*t*(1-i*i))},()=>F,{start:!0,facing:Mf}));let I=[[0,.74],[0,.38],[0,0],[0,-.38],[0,-.74]];for(let e of[-1,1])I.push([e*.56,.55],[e*.64,.19],[e*.64,-.19],[e*.56,-.55]);let ee=new Uf,te=[1,.84,.66,.46,.25],ne=Of(e.dark,o,.08),re=Of(e.dark,o,.62),L=new J;for(let e of I){let n=Hf(40,.975);for(let t of I){if(t===e)continue;let r=t[0]-e[0],i=t[1]-e[1],a=Math.hypot(r,i);n=Bf(n,r/a,i/a,(e[0]*r+e[1]*i)/a+a/2-.028)}n=Vf(Vf(n));let r=[n.reduce((e,t)=>e+t[0],0)/n.length,n.reduce((e,t)=>e+t[1],0)/n.length],i=(e,n,r)=>N.at(e,n,new J).addScaledVector(zf(N,Math.max(-.97,Math.min(.97,e)),Math.max(-.97,Math.min(.97,n)),Pf),(.0015+.0125*(1-r**2.4)*(1-.7*Math.min(1,e*e+n*n)**3))*t),a=te.map(e=>n.map(([t,n])=>i(r[0]+(t-r[0])*e,r[1]+(n-r[1])*e,e))),o=te.map((e,t)=>ne.clone().lerp(re,(t/(te.length-1))**1.2).multiplyScalar(t%2?.93:1.03));zf(N,r[0],r[1],L),ee.add(a,i(r[0],r[1],0),null,[...o,o[o.length-1]],L,!0)}c.push(ee.build());let R=tp.plates,ie=Of(o,e.dark,.1),z=Of(o,a,.3),ae=Of(o,e.dark,.75),oe=e=>{let t=e%6;return(Math.floor(e/6)+[0,.13,.32,.5,.68,.87][t])/R},se=e=>[.66,.93,1,1,1,.93][e%6];return s.push(Ff(R*6,9,(e,n,r)=>{let i=oe(e)*Math.PI*2+Math.PI/2+Math.PI/R,a=Math.cos(i),o=Math.sin(i),s=A*a,c=k*o,l=Math.hypot(s,c),u=n/9*Math.PI*2,d=se(e),f=tp.rim[0]*t*d*Math.cos(u);r.set(a*k+s/l*f,tp.y*t+o*A+c/l*f,M(o)+tp.rim[1]*t*d*Math.sin(u))},(e,t)=>e%6==0?ae:t===0||t===1||t===8?z:ie,{loop:!0})),{outlined:s,plain:c}}function rp(e,t,n,r,i){let a=[],o=[],s=[],c=new J;for(let i=0;i<=t;i++)for(let t=0;t<=e;t++)n(t,i,c),a.push(c.x,c.y,c.z),o.push(r.r,r.g,r.b);for(let n=0;n<t;n++)for(let t=0;t<e;t++){let r=n*(e+1)+t,i=r+1,a=r+e+2,o=r+e+1;s.push(r,i,a,r,a,o)}let l=jf(a,null,o,s);if(Nf.fromBufferAttribute(l.attributes.normal,Math.floor(a.length/6)).dot(i)<0){for(let e=0;e<s.length;e+=3)[s[e+1],s[e+2]]=[s[e+2],s[e+1]];l.setIndex(s),l.computeVertexNormals()}return l}function ip(e,t){let n=e.height,r=new Y(e.fur),i=.05,a=-.27,o=Math.hypot(i,a),s=t*.27/o,c=i/o,l=(e,r)=>r.set(t*(.092*e-.046*e**3)*n,(.052+a*e)*n,.02*e*e*n),u=e=>{let t=e<.23?Math.sqrt(Math.max(0,1-(1-e/.23)**2)):e>.85?Math.sqrt(Math.max(0,1-((e-.85)/.15)**2)):1;return(.064+.006*Math.sin(Math.PI*Math.min(1,e/.6))-.026*e**1.7)*t*n},d=new J,f=(e,t,n)=>{l(e,d);let r=u(e);return n.set(d.x+s*Math.cos(t)*r*.96,d.y+c*Math.cos(t)*r*.96,d.z+Math.sin(t)*r)},p=e=>(1-Math.cos(e/18*Math.PI))/2,m=[Ff(18,26,(e,t,n)=>void f(p(e),t/26*Math.PI*2,n),()=>r,{start:!0,end:!0})],h=[];for(let r of[-1,1])f(.955,Math.PI/2-t*(.35+r*.62),d),h.push(Q.sphere(.0125*n,e.light,{at:[d.x,d.y-.004*n,d.z+.002*n],rot:[.3,0,t*.28],scale:[.9,1.35,.8]},12));let g={h:.001,at:(e,t,n)=>f(t,e,n),inside:(e,t)=>l(Math.max(0,Math.min(1,(e.y/n-.052)/a)),t)},_=Af(t>0?41:59),v=kf(e.fur,.81),y=Wf(g,150,()=>[(_()*2-1)*1.9,.3+_()*.62],(e,t,r)=>{let i=Df(1.75,1.2,Math.abs(t))*Df(.3,.4,r)*Df(.93,.84,r);return i<.2?0:(.0105+.0075*i)*n*(.85+.3*_())}),b=y.map(()=>v.clone().multiplyScalar(.95+.1*_())),x=new Uf;return Gf(g,y,.0042*n,.0016*n,e=>b[e],x),x.empty||h.push(x.build()),{outlined:m,plain:h}}var ap=[0,.118,-.05];function op(e,t){let n=e.height,r=new Y(e.fur);return Ff(10,24,(e,r,i)=>{let a=e/10,o=r/24*Math.PI*2,s=.046*n*(1-a**1.5)**.8*(a<.1?Math.sqrt(a/.1):1);i.set(t[0]+Math.cos(o)*s,t[1]-(.045*a+.03*a*a)*n+Math.sin(o)*s,t[2]-.175*a*n)},()=>r,{start:!0,end:!0})}var sp=`#2E2233`,cp=`#FF9DB8`,lp=`#7A2745`,up=`#FF8FA8`,dp=`#FFF6E6`,fp=`#FFFFFF`,pp=`#F2555F`,mp=`#7E88A0`,hp=(e,t,n,r,i)=>Q.cyl(e,t,n,r,i,20);function gp(e,t=fc(nc(e),e.species)){if(e.species===`tortoise`&&e.sculpted)return Yf(e,t);let n=e.height,r=e.species===`sea-otter`||e.species===`otter`,i=e.species===`penguin`,a=e.species===`pelican`,o=e.species===`hornbill`||e.species===`tern`||e.species===`hen`,s=e.species===`gecko`&&!!e.sculpted,c=(a?sf.R:r?wu.R:s?Dd.R:i?.27:e.species===`panda`||e.species===`elephant`||e.species===`bear`||e.species===`polarbear`||e.species===`beaver`||e.species===`moose`||e.species===`raccoon`?.26:o?.22:e.species===`puppy`||e.species===`tortoise`?.25:.24)*n,l=e.chub??1,u=a?sf.headY*n:r?wu.headY*n:s?Dd.headY*n:i?.2*n:c*.92;return{H:n,R:c,headY:u,shoulder:e.species===`pony`&&e.sculpted?[.127*n*l,.452*n,0]:a?[sf.shoulder[0]*n,sf.shoulder[1]*n,sf.shoulder[2]*n]:s?[Dd.shoulder[0]*n,Dd.shoulder[1]*n,Dd.shoulder[2]*n]:r?[wu.shoulder[0]*n*(1+(l-1)*.8),wu.shoulder[1]*n,wu.shoulder[2]*n]:i?[.3*n,.5*n,0]:e.species===`hornbill`?[Ul[0]*n,Ul[1]*n,Ul[2]*n]:e.species===`tern`?[.15*n,.45*n,-.01*n]:[.155*n*l,.47*n,0],eyeX:(s?Dd.eyeX:e.species===`hornbill`?.53:r?wu.eyeX:e.species===`gecko`?.47:e.species===`raccoon`?.46:.45)*c*t.spacing,eyeY:t.y*c+(s?Dd.eyeY*c:e.species===`moose`?.18*c:r?wu.eyeY*c:e.species===`beaver`?.19*c:e.species===`gecko`?.2*c:e.species===`unicorn`||e.species===`pony`?.12*c:i?.02*c:a?sf.eyeY*c:o?.14*c:.05*c),eyeSize:(s?Dd.eyeSize:e.species===`gecko`?.3:r?wu.eyeSize:a?sf.eyeSize:.21)*c,lift:i?.12*c:e.species===`raccoon`?.015*c:e.species===`monkey`?.07*c:0,on:r?(e,t,n=0)=>[e,u+t,rd(e/c,t/c)*c+n]:(e,t,n=0)=>[e,u+t,Math.sqrt(Math.max(0,c*c-e*e-t*t))+n],turnTo:e=>[0,Math.asin(Math.max(-1,Math.min(1,e/c))),0]}}var _p=e=>Ms.includes(e),vp=`#7FB2F0`,yp=`#5D8FD6`;function bp(e,t,n){let{H:r,R:i,headY:a,eyeX:o,eyeY:s,on:c,turnTo:l}=t,u={head:[],headPlain:[],armL:[],armR:[],body:[],bodyPlain:[]};if((e===`sunhat`||e===`spare-hat`)&&n.species===`otter`){let n=fd(t,e===`sunhat`?`#FBEA9A`:`#FFC2A8`,e===`sunhat`?`#FF4F9A`:`#B9A6F5`,e===`sunhat`);u.head.push(...n.outlined),u.headPlain.push(...n.plain)}else if(e===`sunhat`||e===`spare-hat`){let t=e===`sunhat`,n=t?`#FBEA9A`:`#FFC2A8`,r=t?`#FF4F9A`:`#B9A6F5`,o=-.16*i,s=a+.64*i;u.head.push(Q.cyl(1.24*i,1.28*i,.07*i,n,{at:[0,s,o+.1*i]},32),Q.torus(1.26*i,.07*i,n,{at:[0,s+.04*i,o+.1*i],rot:[Math.PI/2,0,0]}),Q.cyl(.6*i,.66*i,.26*i,n,{at:[0,s+.15*i,o]},24),Q.sphere(.6*i,n,{at:[0,s+.27*i,o],scale:[1,.42,1]},24),Q.cyl(.675*i,.69*i,.14*i,r,{at:[0,s+.1*i,o]},24));let c=[.46*i,s+.12*i,o+.5*i];if(t){for(let e of[-1,1])u.head.push(Q.sphere(.13*i,r,{at:[c[0]+e*.13*i,c[1],c[2]],rot:[0,.75,e*.5],scale:[1.2,.75,.45]}));u.head.push(Q.sphere(.06*i,r,{at:c}))}else{for(let e=0;e<5;e++){let t=e/5*Math.PI*2;u.head.push(Q.sphere(.07*i,`#FFFFFF`,{at:[c[0]+Math.cos(t)*.08*i,c[1]+Math.sin(t)*.08*i,c[2]],rot:[0,.75,0],scale:[1,1,.4]}))}u.headPlain.push(Q.sphere(.055*i,`#FFC83D`,{at:[c[0],c[1],c[2]+.02*i]}))}}if(e===`sunglasses`){let e=t.lift+.13*i,n=(t,n,r,a,o)=>{let u=l(t);for(let l of[-1,1])o.push(Q.sphere(.12*i*n,r,{at:c(t+l*.085*i*n,s+.04*i,e+a),rot:u,scale:[1,1,.3]},14));o.push(Q.cone(.19*i*n,.22*i*n,r,{at:c(t,s-.1*i*n,e+a),rot:[0,u[1],Math.PI],scale:[1,1,.3]},14))};for(let t of[-1,1]){let r=t*o;n(r,1.38,`#FF4F9A`,0,u.head),n(r,1.05,`#5A3F66`,.041*i,u.head),u.headPlain.push(Q.sphere(.05*i,`#FFFFFF`,{at:c(r-t*.07*i,s+.08*i,e+.083*i),rot:l(r),scale:[1,.7,.3]})),u.headPlain.push(Q.sphere(.022*i,`#FFFFFF`,{at:c(r+t*.05*i,s-.04*i,e+.083*i),rot:l(r),scale:[1,1,.3]}))}u.head.push(Q.capsule(.035*i,o*2-.5*i,`#FF4F9A`,{at:c(0,s+.07*i,e+.02*i),rot:[0,0,Math.PI/2]}))}if(e===`scrubs`){u.body.push(Q.capsule(.172*r,.06*r,vp,{at:[0,.37*r,0]})),u.body.push(Q.cyl(.168*r,.248*r,.18*r,vp,{at:[0,.232*r,0]},20));for(let e of[-1,1])u.body.push(Q.capsule(.078*r,.05*r,yp,{at:[e*.085*r,.115*r,0]}));u.body.push(Q.rbox(.07*r,.06*r,.012*r,.008*r,yp,{at:[.075*r,.42*r,.165*r],rot:[0,.4,0]})),u.body.push(Q.cyl(.008*r,.008*r,.06*r,`#FF4F9A`,{at:[.06*r,.46*r,.168*r],rot:[0,0,.15]}));for(let e of[-1,1])u.bodyPlain.push(Q.box(.012*r,.08*r,.01*r,`#FFFFFF`,{at:[e*.022*r,.505*r,.152*r],rot:[-.35,0,e*.5]}));for(let[e,t]of[[`armL`,-1],[`armR`,1]])u[e].push(Q.sphere(.074*r,vp,{at:[t*.006*r,-.02*r,0]}))}if(e===`scrub-cap`){let e=-.12*i;u.head.push(Q.sphere(+i,vp,{at:[0,a+.4*i,e],scale:[1.07,.7,1.05]},24)),u.head.push(Q.torus(.98*i,.07*i,yp,{at:[0,a+.42*i,e],rot:[Math.PI/2+.12,0,0],scale:[1.08,1.05,1]}));for(let[e,t]of[[-.5,.86],[.1,1.02],[.6,.82],[-.15,.7]])u.headPlain.push(Q.sphere(.07*i,`#FF8FB8`,{at:c(e*i,(t-.45)*i+.4*i,.08*i),scale:[1,1,.4]}))}if(e===`apron`){u.body.push(Q.rbox(.2*r,.15*r,.03*r,.03*r,`#FF8FB8`,{at:[0,.4*r,.15*r],rot:[-.12,0,0]})),u.body.push(Q.cyl(.2*r,.26*r,.2*r,`#FF8FB8`,{at:[0,.22*r,.012*r],scale:[1,1,.9]},20)),u.body.push(Q.torus(.19*r,.016*r,`#FFFFFF`,{at:[0,.32*r,0],rot:[Math.PI/2,0,0]}));for(let e of[-1,1])u.body.push(Q.capsule(.012*r,.1*r,`#FFFFFF`,{at:[e*.075*r,.5*r,.1*r],rot:[-.6,0,-e*.5]}));u.bodyPlain.push(Q.rbox(.09*r,.06*r,.012*r,.012*r,`#FFFFFF`,{at:[0,.2*r,.235*r],rot:[-.3,0,0]}))}if(e===`smock`){u.body.push(Q.capsule(.175*r,.06*r,`#C9B5F7`,{at:[0,.37*r,0]})),u.body.push(Q.cyl(.17*r,.25*r,.2*r,`#C9B5F7`,{at:[0,.225*r,0]},20)),u.bodyPlain.push(...[.44,.36,.28].map(e=>Q.sphere(.014*r,`#FFFFFF`,{at:[.07*r,e*r,.17*r]}))),u.body.push(Q.rbox(.07*r,.06*r,.012*r,.008*r,`#B39CEB`,{at:[-.075*r,.42*r,.165*r],rot:[0,-.4,0]})),u.body.push(Q.box(.05*r,.03*r,.008*r,`#FF8FB8`,{at:[-.075*r,.465*r,.168*r],rot:[0,-.4,0]}));for(let[e,t]of[[`armL`,-1],[`armR`,1]])u[e].push(Q.sphere(.074*r,`#C9B5F7`,{at:[t*.006*r,-.02*r,0]}))}if(e===`chef-hat`){let e=-.32*i;u.head.push(Q.cyl(.62*i,.66*i,.4*i,`#FFFFFF`,{at:[0,a+.98*i,e],rot:[-.25,0,0]},24));for(let[t,n]of[[0,0],[-.32,-.1],[.32,-.1],[0,-.3],[-.18,.2],[.18,.2]])u.head.push(Q.sphere(.4*i,`#FFFFFF`,{at:[t*i,a+1.32*i,e+(n-.12)*i]},16));u.head.push(Q.torus(.65*i,.06*i,`#FFD6E6`,{at:[0,a+.8*i,e+.04*i],rot:[Math.PI/2-.25,0,0]}))}if(e===`gloves`){let e=n.species===`unicorn`?`#FF4F9A`:`#E8403F`;for(let[t,n]of[[`armL`,-1],[`armR`,1]])u[t].push(Q.sphere(.082*r,e,{at:[n*.054*r,-.158*r,.012*r],scale:[1,1.08,1.12]})),u[t].push(Q.sphere(.034*r,e,{at:[n*.012*r,-.15*r,.06*r],scale:[.9,1.4,.9]})),u[t].push(Q.cyl(.058*r,.062*r,.04*r,`#FFFFFF`,{at:[n*.036*r,-.098*r,.004*r],rot:[0,0,n*.35]}))}if(e===`mongkhon`&&(u.head.push(Q.torus(.985*i,.085*i,`#E8403F`,{at:[0,a+.3*i,-.02*i],rot:[Math.PI/2-.2,0,0],scale:[1.04,1,1]})),u.head.push(Q.capsule(.07*i,.4*i,`#E8403F`,{at:[.08*i,a+.02*i,-1.08*i],rot:[-.55,0,.25]})),u.headPlain.push(Q.sphere(.07*i,`#FFC83D`,{at:c(0,.48*i,.07*i)}))),e===`floaties`)for(let[e,t,n]of[[`armL`,-1,`#FF7FA8`],[`armR`,1,`#FF9F45`]]){let i=.058*r,a=.038*r,o=[t*Math.sin(.35),-Math.cos(.35),0],s=[t*.026*r,-.072*r,0],c=e=>[s[0]-o[0]*e,s[1]-o[1]*e,s[2]],l=[Math.PI/2,t*.35,0];u[e].push(Q.torus(i,a,n,{at:s,rot:l})),u[e].push(Q.torus(i+a*.5,a*.32,`#FFF7F0`,{at:c(a*.82),rot:l})),u[e].push(Q.cyl(.012*r,.012*r,.03*r,`#FFF7F0`,{at:[s[0]+t*(i+a*.9),s[1],s[2]+.01*r],rot:[0,0,t*(Math.PI/2-.35)]}))}return u}function xp(e,t,n,r=gp(e)){let i=bp(t,r,e),a=(e,t)=>e.length||t.length?hs(e,t,n):null;return{head:a(i.head,i.headPlain),armL:a(i.armL,[]),armR:a(i.armR,[]),body:a(i.body,i.bodyPlain)}}var Sp=class{goal=0;k=0;update(e,t,n){this.k+=(this.goal-this.k)*(1-Math.exp(-t*4));let r=this.k;e.mane&&(e.mane.rotation.x=r*(.62+Math.sin(n*13)*.08+Math.sin(n*5.3)*.06),e.mane.rotation.z=r*Math.sin(n*9.1)*.05,e.tail&&(e.tail.rotation.x=r*(.75+Math.sin(n*11+1)*.12),e.tail.rotation.y=r*Math.sin(n*7)*.12))}},Cp=e=>.135*e.height;function wp(e,t=.6){let n=Cp(e);e.body.rotation.x=-t,e.body.position.set(0,n*(1-Math.cos(t)),n*Math.sin(t)),e.head.rotation.x=t*.8,e.tail&&(e.tail.visible=t===0)}function Tp(e,t){let n=fc({lashes:!!e.lashes,...nc(e)},e.species),r=gp(e,n),{H:i,R:a,headY:o,shoulder:s,eyeX:c,eyeY:l,eyeSize:u,lift:d,on:f,turnTo:p}=r,m=e.species===`sea-otter`,h=m||e.species===`otter`,g=e.species===`penguin`,_=e.species===`pelican`,v=e.species===`hornbill`||e.species===`tern`||e.species===`hen`,y=e.species===`tern`,b=e.species===`gecko`&&!!e.sculpted,x=e.species===`polarbear`,S=e.species===`pony`&&e.sculpted,C=e.species===`tortoise`&&!!e.sculpted,w=e.species===`unicorn`||e.species===`buffalo`||e.species===`panda`||e.species===`pony`||e.species===`bear`&&!e.cub||e.species===`moose`||e.species===`raccoon`||e.species===`beaver`,T=[],E=[],D=[],O=[],k=n.style===`round`?n:null,A=[],j=[],M=[0,0,0],N=[],P=[],F={rest:[0,0],talk:[.28,.5]},ee=[],te=[],ne=null,re={L:[],R:[]},L={L:[],R:[]},R=[],ie=[],z=[0,0,0],ae=null,oe=[],se=[],B=e.chub??1,V=[B,1,1+(B-1)*.8],ce=.52*i;if(g){if(e.cap)for(let t=0;t<9;t++){let n=t/9*Math.PI*2+.3;T.push(Q.sphere(.07*i,e.fur,{at:[Math.sin(n)*.28*i,(.24+t%2*.05)*i,Math.cos(n)*.26*i],rot:[0,n,.5],scale:[.7,1,.7]}))}T.push(Q.sphere(.31*i,e.fur,{at:[0,.33*i,0],scale:[1,1.02,.95]},24)),T.push(Q.sphere(.25*i,e.light,{at:[0,.3*i,.12*i],scale:[1,1.08,.66]},20));for(let t of[-1,1])T.push(Q.sphere(.09*i,e.dark,{at:[t*.11*i,.025*i,.13*i],scale:[1,.42,1.45]}))}else if(_){let t=Sf(e);T.push(...t.main),E.push(...t.plain)}else if(e.species===`hornbill`){let t=Ql(e);T.push(...t.main),E.push(...t.plain)}else if(v){let t=e.species===`hen`;t?T.push(Q.sphere(.2*i,e.fur,{at:[0,.33*i,-.01*i],scale:[B,1.05,1.1]},22)):T.push(Q.sphere(.17*i,e.fur,{at:[0,.36*i,y?-.015*i:0],scale:[1,1.2,1]},20)),T.push(y?Q.sphere(.16*i,e.light,{at:[0,.34*i,.035*i],scale:[1,1.15,.9]},20):Q.sphere(.13*i,e.light,{at:[0,.3*i,.07*i],scale:[1,1.15,.7]}));let n=y?e.dark:t?e.ear??`#FFB45C`:e.fur;for(let e of[-1,1]){let t=e*.07*i;T.push(Q.capsule(.025*i,.12*i,n,{at:[t,.1*i,0]}));for(let e of[-.5,0,.5])T.push(Q.capsule(.017*i,.06*i,n,{at:[t+Math.sin(e)*.04*i,.015*i,Math.cos(e)*.04*i],rot:[Math.PI/2,e,0]}))}}else if(h){let t=Gu(e,V);T.push(...t.outlined),E.push(...t.plain)}else if(b){let t=tf(e);T.push(...t.outlined),E.push(...t.plain)}else if(S){let t=ml(e,V);T.push(...t.torso),R.push(...t.tail),z=[0,.26*i,-.13*i]}else if(C){let t=np(e);T.push(...t.outlined),E.push(...t.plain)}else{let t=e.species===`panda`?e.dark:e.fur,n=e.sculpted?e.paws??`#6A4234`:w?e.dark:e.species===`tortoise`||e.cub?e.fur:e.light,r=.085*i*(1+(B-1)*.7),a=.07*i*(1+(B-1)*.6);for(let o of[-1,1])if(T.push(Q.capsule(a,.06*i,t,{at:[o*r,.1*i,0]})),T.push(Q.sphere(.075*i*(1+(B-1)*.6),n,{at:[o*r,.035*i,.02*i],scale:[1,.6,1.3]})),e.species===`tortoise`)for(let t of[-1,0,1])E.push(Q.sphere(.018*i*B,e.light,{at:[o*r+t*.036*i*B,.03*i,.02*i+.0975*i*(1+(B-1)*.6)-.008*i-Math.abs(t)*.012*i],scale:[1,.8,.9]},10));if(T.push(Q.capsule(.155*i,.1*i,e.fur,{at:[0,.34*i,0],scale:V})),e.species!==`fox`&&e.species!==`puppy`||e.outfit?.lace||T.push(Q.sphere(.075*i,e.light,{at:[0,.5*i,.11*i*V[2]],scale:[1.1,.8,.7]})),e.species===`beaver`&&E.push(_l(i,B,V[2],e.light)),e.species===`raccoon`&&!e.outfit&&E.push(kl(i,B,V[2],e.light)),e.species===`buffalo`&&!e.outfit&&T.push(Q.sphere(.11*i,e.light,{at:[0,.27*i,.1*i],scale:[1,1.1,.55]})),e.species===`tortoise`){let t=.21*i*B,n=[0,.355*i,-.07*i*V[2]],r=[1.04,1.06,.92];T.push(Q.sphere(t,e.dark,{at:n,scale:r},28));let a=e.ear??e.light,o=(o,s,c,l=0)=>{let u=new J(o,s,-Math.sqrt(Math.max(.02,1-o*o-s*s))).normalize(),d=new J(u.x/r[0],u.y/r[1],u.z/r[2]).normalize(),f=new it().setFromUnitVectors(new J(0,1,0),d).multiply(new it().setFromAxisAngle(new J(0,1,0),l)),p=new I().setFromQuaternion(f),m=[n[0]+u.x*t*r[0],n[1]+u.y*t*r[1],n[2]+u.z*t*r[2]];E.push(Q.cyl(c*i*B,c*i*B*1.08,.03*i,a,{at:m,rot:[p.x,p.y,p.z]},6)),E.push(Q.cyl(c*i*B*.5,c*i*B*.55,.034*i,e.light,{at:m,rot:[p.x,p.y,p.z]},6))};o(0,.62,.062,Math.PI/6),o(0,.12,.074,Math.PI/6),o(0,-.42,.062,Math.PI/6);for(let e of[-1,1])o(e*.62,.38,.062),o(e*.62,-.2,.062);let s=t*.97;T.push(Q.torus(s,.022*i,e.light,{at:[0,n[1],-.005*i],scale:[r[0],r[1],1]}));for(let e=0;e<18;e++){let t=e/18*Math.PI*2;E.push(Q.sphere(.03*i*B,a,{at:[Math.cos(t)*s*r[0]*1.03,n[1]+Math.sin(t)*s*r[1]*1.03,-.025*i],rot:[0,0,t],scale:[.7,1,.75]},12))}if(!e.outfit){T.push(Q.sphere(.13*i,e.light,{at:[0,.31*i,.1*i*V[2]],scale:[1.05*B,1.25,.55]}));for(let t of[.05,-.05]){let n=Math.sqrt(1-(t/.1625)**2)*.13*i;E.push(Q.torus(n,.005*i,e.ear??e.dark,{at:[0,(.31+t)*i,.1*i*V[2]],rot:[Math.PI/2,0,0],scale:[1.05*B*1.01,.55*1.04,1]}))}}}if(e.species===`bear`&&!e.plainChest){let t=.445*i,n=Math.sqrt(Math.max(0,(.155*i)**2-(t-.39*i)**2))*V[2];T.push(Q.torus(.07*i*B,.026*i,e.light,{at:[0,t+.03*i,n-.008*i],rot:[-.45,0,Math.PI],scale:[1.15,1,1]},Math.PI))}}let H=e.outfit;if(H&&!_&&!h&&!b&&e.species!==`hornbill`){if(g)T.push(hp(.3*i,.335*i,.18*i,H.color,{at:[0,.43*i,0]}));else{let e=H.kind===`shirt`;if(T.push(Q.capsule(.163*i,(e?.1:.06)*i,H.color,{at:[0,(e?.35:.37)*i,0],scale:V})),H.kind===`dress`&&T.push(hp(.15*i,.235*i,.17*i,H.color,{at:[0,.235*i,0],scale:V})),H.shorts&&T.push(hp(.16*i,.168*i,.09*i,H.shorts,{at:[0,.205*i,0],scale:V})),H.kind===`polo`){for(let e of[-1,1])T.push(Q.box(.08*i,.012*i,.06*i,H.color,{at:[e*.045*i,.535*i,.1*i],rot:[.5,0,e*-.4]}));E.push(...[.47,.42].map(e=>Q.sphere(.009*i,fp,{at:[0,e*i,.162*i*V[2]]})))}if(H.kind===`blouse`&&H.lace){for(let e=0;e<11;e++){let t=-1.5+e/10*3,n=[Math.sin(t)*.9,.44,Math.cos(t)*.9],r=[Math.sin(t)*.152*i*V[0],(.476+Math.abs(t)*.024)*i,Math.cos(t)*.152*i*V[2]];T.push(Q.sphere(.031*i,H.lace,{at:r,rot:[-.5,t,0],scale:[1,.9,.38]},14)),E.push(Q.sphere(.012*i,`#FFD9E6`,{at:[r[0]+n[0]*.009*i,r[1]+n[1]*.009*i,r[2]+n[2]*.009*i],rot:[-.5,t,0],scale:[1,.9,.5]},10))}E.push(...[-.09,-.06,-.03,0,.03,.06,.09].map(e=>Q.capsule(.004*i,.11*i,`#EBD3DE`,{at:[e*i,.385*i,Math.sqrt(.1645**2-e*e)*i*V[2]],rot:[0,Math.asin(e/.1645),0]}))),T.push(hp(.16*i,.184*i,.07*i,H.color,{at:[0,.283*i,0],scale:V})),T.push(Q.torus(.183*i,.008*i,H.lace,{at:[0,.25*i,0],rot:[Math.PI/2,0,0],scale:[V[0],V[2],1]}))}else if(H.kind===`blouse`){T.push(Q.torus(.075*i,.016*i,`#FFFFFF`,{at:[0,.525*i,.04*i*V[2]],rot:[Math.PI/2-.35,0,0]}));for(let e of[.46,.4]){let t=C?Math.sqrt(.163**2-(e-.4)**2):.163;E.push(Q.sphere(.009*i,`#FFE7A8`,{at:[0,e*i,t*i*V[2]]}))}}if(H.kind===`shirt`&&H.print){for(let e of[-1,1])T.push(Q.box(.085*i,.012*i,.07*i,H.color,{at:[e*.05*i,.53*i,.1*i],rot:[.55,0,e*-.45]}));E.push(...[.44,.37,.3].map(e=>Q.sphere(.009*i,fp,{at:[0,e*i,.165*i*V[2]]})));let e=.165*i;[[-.6,.47],[.62,.46],[-.2,.38],[.3,.33],[1.05,.38],[-1.1,.36],[-.55,.28],[.75,.26],[1.6,.46],[-1.7,.44],[2.3,.36],[-2.4,.33],[3.1,.42],[2.8,.27],[-2.9,.26]].forEach(([t,n],r)=>{Ep(E,[Math.sin(t)*e*V[0],n*i,Math.cos(t)*e*V[2]],[0,t,0],.032*i,H.print[r%H.print.length],r)})}else H.kind===`shirt`&&(E.push(...[.47,.4,.33,.26].map(e=>Q.sphere(.011*i,`#E8B85C`,{at:[0,e*i,.164*i*V[2]]}))),T.push(Q.box(.06*i,.06*i,.01*i,H.color,{at:[.07*i,.44*i,.15*i],rot:[0,.45,0]})))}}for(let[t,n]of[[`L`,-1],[`R`,1]]){let r=re[t];if(g)r.push(Q.capsule(.07*i,.14*i,e.fur,{at:[n*.015*i,-.12*i,0],rot:[0,0,n*.3],scale:[.45,1,1]})),H&&r.push(Q.sphere(.06*i,H.color,{at:[n*0,-.02*i,0],scale:[.8,1,1]}));else if(y)r.push(Q.sphere(.1*i,e.fur,{at:[n*.025*i,-.12*i,-.03*i],rot:[.35,0,n*.1],scale:[.34,1.6,.85]})),r.push(Q.sphere(.06*i,mp,{at:[n*.035*i,-.25*i,-.08*i],rot:[.45,0,n*.1],scale:[.36,1.7,.7]}));else if(_)r.push(...Cf(e,n));else if(e.species===`hornbill`)r.push(...tu(e,n));else if(h)r.push(...Ku(e,n));else if(b){let i=rf(e,n);r.push(...i.outlined),L[t].push(...i.plain)}else if(C){let a=ip(e,n);r.push(...a.outlined),L[t].push(...a.plain),H&&r.push(Q.sphere(.068*i,H.color,{at:[n*.004*i,-.015*i,0]})),H?.lace&&r.push(Q.torus(.054*i,.01*i,H.lace,{at:[n*.021*i,-.062*i,0],rot:[Math.PI/2,n*.35,0]})),H?.print&&Ep(r,[n*.035*i,-.01*i,.058*i],[0,n*.55,0],.024*i,H.print[+(t===`L`)],0)}else if(v)r.push(Q.sphere(.08*i,e.fur,{at:[n*.02*i,-.09*i,0],rot:[0,0,n*.3],scale:[.5,1.35,.95]})),r.push(Q.sphere(.04*i,e.light,{at:[n*.05*i,-.18*i,.02*i],scale:[.6,1,.9]})),H&&r.push(Q.sphere(.06*i,H.color,{at:[0,-.01*i,0]}));else{if(S)r.push(...hl(e,n));else{let t=e.species===`panda`?e.dark:e.fur,a=e.sculpted?e.paws??`#6A4234`:w?e.dark:e.species===`fox`||e.species===`puppy`||e.species===`monkey`||x?e.light:e.fur;r.push(Q.capsule(.052*i,.09*i,t,{at:[n*.025*i,-.075*i,0],rot:[0,0,n*.35]})),r.push(Q.sphere(.054*i,a,{at:[n*.05*i,-.14*i,.005*i]})),e.cub&&r.push(Q.sphere(.03*i,e.light,{at:[n*.05*i,-.15*i,.046*i],scale:[1,1.1,.4]}))}H&&r.push(Q.sphere(.068*i,H.color,{at:[n*.004*i,-.015*i,0]})),H?.lace&&r.push(Q.torus(.054*i,.01*i,H.lace,{at:[n*.021*i,-.062*i,0],rot:[Math.PI/2,n*.35,0]})),H?.print&&Ep(r,[n*.035*i,-.01*i,.058*i],[0,n*.55,0],.024*i,H.print[+(t===`L`)],0)}}for(let t of[-1,1]){let n=t*c,r=.27*a;if(e.extras?.includes(`lids`))for(let e of[-1,1])O.push(Q.capsule(.011*a,.08*a,sp,{at:f(n+t*r,l+e*.055*a,d+.005*a),rot:[0,p(n+t*r)[1],t*(Math.PI/2+e*.55)]}));let i=e.species===`unicorn`||e.species===`pony`?-.08*a:-.2*a;h||_||e.species===`hornbill`||e.species===`raccoon`||e.sculpted||e.blush===!1||O.push(Q.sphere(.12*a,e.species===`moose`?`#B77865`:cp,{at:f(t*.58*a,i,d*.6-.02*a),rot:p(t*.58*a),scale:[1.25,.65,.3]}))}let le=(e,t)=>t===void 0?f(0,e,.005*a):[0,o+e,t],ue=t=>{M=t,e.smile===`teeth`?(A.push(Q.sphere(.2*a,lp,{at:[0,-.02*a,-.1*a],scale:[1.2,.6,.7]},20)),A.push(Q.sphere(.17*a,fp,{at:[0,.035*a,-.07*a],scale:[1.2,.3,.7]},20)),A.push(Q.sphere(.08*a,up,{at:[0,-.08*a,-.03*a],scale:[1.6,.5,.8]}))):e.open?(A.push(Q.sphere(.2*a,lp,{scale:[1.15,.72,.35]})),A.push(Q.sphere(.1*a,up,{at:[0,-.07*a,.03*a],scale:[1.3,.6,.5]}))):A.push(Q.torus(.075*a,.017*a,lp,{rot:[0,0,Math.PI]},Math.PI))};switch(e.species){case`unicorn`:{let t=e.mane??[e.fur],n=e=>t[e%t.length];D.push(Q.sphere(a,e.fur,{at:[0,o,0]},26)),D.push(Q.sphere(.52*a,e.light,{at:[0,o-.36*a,.6*a],scale:[1.05,.66,.6]})),O.push(...[-1,1].map(e=>Q.sphere(.032*a,sp,{at:[e*.16*a,o-.27*a,.91*a],scale:[1,.7,.6]}))),ue(le(-.47*a,.86*a));for(let t of[-1,1])D.push(Q.cone(.24*a,.7*a,e.fur,{at:[t*.62*a,o+.92*a,0*a],rot:[-.1,0,-t*.42]})),O.push(Q.cone(.13*a,.44*a,e.ear??e.light,{at:[t*.6*a,o+.87*a,.1*a],rot:[-.1,0,-t*.42]}));D.push(Q.cone(.15*a,.78*a,`#FFC83D`,{at:[0,o+1.12*a,.25*a],rot:[.28,0,0]})),O.push(...[0,1,2].map(e=>Q.torus(.12*a-e*.03*a,.022*a,`#E8A92A`,{at:[0,o+(.86+e*.17)*a,(.18+e*.05)*a],rot:[Math.PI/2+.28,0,0]}))),D.push(Q.sphere(.88*a,n(0),{at:[0,o+.42*a,-.12*a],scale:[1.05,.62,1]})),D.push(Q.sphere(.32*a,n(0),{at:[-.32*a,o+.62*a,.62*a]}),Q.sphere(.27*a,n(1),{at:[.02*a,o+.72*a,.6*a]}));let r=e.hair===`short`?2:e.hair===`long`?5:3,s=e.hair===`short`?0:e.hair===`long`?5:2;for(let e=0;e<r;e++)j.push(Q.sphere((.42-e*.03)*a,n(e+1),{at:[.05*a*(e%2),o+(.15-e*.36)*a,-.82*a+e*.04*a]}));for(let e of[-1,1])for(let t=0;t<s;t++)j.push(Q.sphere((.34-t*.02)*a,n(t+(e<0?2:3)),{at:[e*(.86+t*.03)*a,o+(.05-t*.34)*a,(-.2-t*.04)*a]}));[[.27,-.16,.07],[.23,-.23,.075],[.17,-.29,.075],[.11,-.31,.068],[.06,-.27,.058]].forEach(([e,t,r],a)=>R.push(Q.sphere(r*i,n(a),{at:[0,e*i,t*i]})));break}case`panda`:D.push(Q.sphere(a,e.fur,{at:[0,o,0]},26));for(let t of[-1,1])D.push(Q.sphere(.27*a,e.dark,{at:[t*.7*a,o+.7*a,-.12*a]})),O.push(Q.sphere(.15*a,e.ear??`#FFB3C7`,{at:[t*.68*a,o+.68*a,.08*a],scale:[1,1,.4]})),k?D.push(Q.sphere(u*Ns.scale*k.height*1.42*k.patch,e.dark,{at:f(t*(c+.02*a),l+.005*a,-.07*a),rot:[0,Math.asin(t*c/a),t*.5],scale:[.92,1.12,.36]})):D.push(Q.sphere(.3*a,`#62566A`,{at:f(t*c,l-.03*a,-.12*a),rot:[0,Math.asin(t*c/a),t*.45],scale:[.85,1.12,.4]}));D.push(Q.sphere(.42*a,e.light,{at:[0,o-.33*a,.62*a],scale:[1.1,.72,.7]})),D.push(Q.sphere(.1*a,e.dark,{at:[0,o-.17*a,.96*a],scale:[1.3,.8,.8]})),ue(le(-.47*a,.86*a)),D.push(Q.sphere(.16*a,e.fur,{at:[.05*a,o+.96*a,.1*a],scale:[1.4,.7,1]}));break;case`elephant`:D.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1.08,1,1]},26));for(let t of[-1,1])D.push(Q.sphere(.62*a,e.fur,{at:[t*1.02*a,o+.08*a,-.12*a],rot:[0,t*.45,-t*.15],scale:[1,1.12,.26]})),O.push(Q.sphere(.46*a,e.ear??e.dark,{at:[t*1.07*a,o+.06*a,-.03*a],rot:[0,t*.45,-t*.15],scale:[1,1.1,.2]}));for(let[t,n,r]of[[-.15,.88,.24],[-.32,.98,.21],[-.48,1.05,.19],[-.62,1.14,.17],[-.7,1.27,.155],[-.7,1.4,.145],[-.62,1.5,.14]])D.push(Q.sphere(r*a,e.fur,{at:[0,o+t*a,n*a]}));O.push(Q.torus(.09*a,.035*a,e.dark,{at:[0,o-.55*a,1.56*a],rot:[-.9,0,0]})),M=f(0,-.36*a,.01*a),A.push(Q.torus(.24*a,.022*a,lp,{rot:[0,0,Math.PI]},Math.PI)),D.push(...[-.14,.04,.2].map((t,n)=>Q.sphere((.15-n*.02)*a,e.dark,{at:[t*a,o+(.95-n*.04)*a,.15*a],scale:[.8,1.2,.8]}))),R.push(Q.capsule(.018*i,.12*i,e.fur,{at:[0,.2*i,-.19*i*V[2]],rot:[.5,0,0]})),R.push(Q.sphere(.035*i,e.dark,{at:[0,.13*i,-.24*i*V[2]],scale:[1,1.4,1]})),z=[0,.26*i,-.17*i*V[2]];break;case`puppy`:D.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1.08,1,1]},26)),D.push(Q.sphere(.44*a,e.light,{at:[0,o-.36*a,.66*a],scale:[1.15,.72,.75]})),D.push(Q.sphere(.14*a,e.dark,{at:[0,o-.18*a,+a],scale:[1.35,.9,.8]})),ue(le(-.52*a,.92*a));for(let t of[-1,1])D.push(Q.sphere(.38*a,e.ear??e.fur,{at:[t*.94*a,o-.02*a,-.04*a],rot:[0,0,t*.22],scale:[.58,1.38,.55]}));D.push(...[-.12,.1].map((t,n)=>Q.sphere((.2-n*.03)*a,e.fur,{at:[t*a,o+(.94-n*.04)*a,.2*a],scale:[.8,1.2,.8]}))),z=[0,.24*i,-.15*i*V[2]],R.push(Q.sphere(.05*i,e.fur,{at:[0,.3*i,-.2*i*V[2]],rot:[-.7,0,0],scale:[.8,1.7,.8]})),R.push(Q.sphere(.04*i,e.light,{at:[0,.38*i,-.24*i*V[2]]}));break;case`pony`:{if(S){let t=pl(e,r);D.push(...t.head),O.push(...t.detail),j.push(...t.mane),A.push(...t.rest),M=t.mouth;break}let t=e.mane??[e.dark],n=e=>t[e%t.length];D.push(Q.sphere(a,e.fur,{at:[0,o,0]},26)),D.push(Q.sphere(.56*a,e.light,{at:[0,o-.4*a,.62*a],scale:[1.05,.72,.76]})),O.push(...[-1,1].map(e=>Q.sphere(.05*a,sp,{at:[e*.2*a,o-.32*a,1.02*a],scale:[1,1.3,.6]}))),ue(le(-.56*a,.9*a));for(let t of[-1,1])D.push(Q.cone(.22*a,.62*a,e.fur,{at:[t*.5*a,o+.98*a,-.05*a],rot:[-.1,0,-t*.28]})),O.push(Q.cone(.12*a,.38*a,e.ear??e.light,{at:[t*.49*a,o+.94*a,.05*a],rot:[-.1,0,-t*.28]}));j.push(Q.sphere(.3*a,n(0),{at:[0,o+.74*a,.62*a],scale:[1,.9,.8]}));for(let e=0;e<5;e++)j.push(Q.sphere((.36-e*.02)*a,n(e+1),{at:[0,o+(.92-e*.36)*a,(.2-e*.26)*a],scale:[.85,1,1]}));z=[0,.26*i,-.16*i],[[.27,-.2,.06],[.22,-.25,.065],[.16,-.28,.065],[.1,-.29,.058]].forEach(([e,t,r],a)=>R.push(Q.sphere(r*i,n(a),{at:[0,e*i,t*i]})));break}case`monkey`:{D.push(Q.sphere(a,e.fur,{at:[0,o,0]},26));let t=k?.53*a:.46*a;for(let n of[-1,1])D.push(Q.sphere(t,e.light,{at:[n*(k?.31:.3)*a,o+.07*a,.6*a],scale:[1,1.08,.78]}));k&&D.push(Q.sphere(.28*a,e.light,{at:[0,o-.08*a,.9*a],scale:[1.3,1,.5]})),k&&D.push(Q.sphere(.2*a,e.light,{at:[0,o+.2*a,.92*a],scale:[1.5,1,.4]})),D.push(Q.sphere(.52*a,e.light,{at:[0,o-.36*a,.62*a],scale:[1.25,.8,.8]})),O.push(...[-1,1].map(e=>Q.sphere(.04*a,sp,{at:[e*.1*a,o-.2*a,1.03*a],scale:[1,.75,.6]}))),ue(le(-.52*a,+a));for(let t of[-1,1])D.push(Q.sphere(.36*a,e.fur,{at:[t*1.02*a,o-.02*a,-.02*a],scale:[.36,1,1]})),O.push(Q.sphere(.24*a,e.ear??e.light,{at:[t*1.09*a,o-.02*a,.02*a],scale:[.3,1,1]}));D.push(Q.cone(.13*a,.36*a,e.fur,{at:[.05*a,o+1.02*a,.12*a],rot:[.2,0,-.5]})),z=[0,.2*i,-.15*i*V[2]];let n=[[.2,-.13,.034],[.17,-.22,.032],[.16,-.3,.03],[.2,-.37,.029],[.28,-.41,.028],[.37,-.4,.027],[.43,-.35,.026],[.44,-.29,.026],[.4,-.26,.026]];for(let t=0;t<n.length-1;t++){let[r,a,o]=n[t],[s,c]=n[t+1],l=Math.hypot(s-r,c-a)*i;R.push(Q.capsule(o*i,l,e.fur,{at:[0,(r+s)/2*i,(a+c)/2*i],rot:[Math.atan2(c-a,s-r),0,0]}))}break}case`fox`:if(e.sculpted){let t=Il(e,r);D.push(...t.main),O.push(...t.plain),ue(t.mouth),e.hairdo||D.push(...[-.2,.05,.28].map((t,n)=>Q.sphere((.24-n*.03)*a,e.fur,{at:[t*a,o+(.82-n*.06)*a,.48*a]}))),z=[.02*i,.25*i,-.12*i],R.push(Ll(e,z));break}D.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1.1,1,1]},26));for(let t of[-1,1])D.push(Q.cone(.36*a,.98*a,e.fur,{at:[t*.58*a,o+.95*a,-.08*a],rot:[-.1,0,-t*.38]})),O.push(Q.cone(.2*a,.6*a,e.ear??e.light,{at:[t*.56*a,o+.88*a,.06*a],rot:[-.1,0,-t*.38]})),D.push(Q.sphere(.34*a,e.light,{at:[t*.52*a,o-.42*a,.55*a]}));D.push(Q.sphere(.3*a,e.light,{at:[0,o-.36*a,.8*a],scale:[1.1,.8,.8]})),D.push(Q.sphere(.08*a,e.dark,{at:[0,o-.22*a,1.03*a],scale:[1.3,.85,.9]})),ue(le(-.48*a,+a)),e.hairdo||D.push(...[-.2,.05,.28].map((t,n)=>Q.sphere((.24-n*.03)*a,e.fur,{at:[t*a,o+(.82-n*.06)*a,.48*a]}))),R.push(Q.sphere(.13*i,e.fur,{at:[.05*i,.27*i,-.2*i],rot:[-.6,0,.25],scale:[.78,1.38,.78]})),R.push(Q.sphere(.085*i,e.light,{at:[.09*i,.42*i,-.29*i]}));break;case`buffalo`:{let t=pu(e,r);if(D.push(...t.main),O.push(...t.plain),ue(t.mouth),e.hairdo||D.push(...[-.15,.12].map(e=>Q.sphere(.25*a,`#7A86B0`,{at:[e*a,o+.82*a,.3*a],scale:[1.2,.7,1]}))),e.extras?.includes(`pigtails`))for(let e of[-1,1])D.push(Q.capsule(.16*a,.5*a,`#7A86B0`,{at:[e*1.12*a,o-.52*a,-.02*a],rot:[0,0,e*.45]})),D.push(Q.sphere(.13*a,`#7A86B0`,{at:[e*1.36*a,o-.98*a,.02*a]})),D.push(Q.cone(.13*a,.26*a,`#FF6FAE`,{at:[e*1.12*a,o-.2*a,.04*a],rot:[0,0,e*Math.PI/2]})),D.push(Q.cone(.13*a,.26*a,`#FF6FAE`,{at:[e*.9*a,o-.2*a,.04*a],rot:[0,0,-e*Math.PI/2]}));R.push(Q.capsule(.02*i,.14*i,e.fur,{at:[0,.18*i,-.19*i],rot:[.6,0,0]})),z=[0,.26*i,-.15*i],R.push(Q.sphere(.04*i,e.dark,{at:[0,.1*i,-.25*i],scale:[1,1.3,1]}));break}case`penguin`:{let t=e.cap??e.fur;if(D.push(Q.sphere(a,t,{at:[0,o,0]},26)),e.ear)for(let t of[-1,1])D.push(Q.sphere(.3*a,e.ear,{at:[t*.8*a,o-.3*a,.22*a],rot:[0,t*.6,t*-.3],scale:[.55,1.15,.9]}));let n=e.extras?.includes(`eye-ring`)?t:e.light;for(let e of[-1,1])D.push(Q.sphere(.62*a,n,{at:[e*.28*a,o-.16*a,.48*a],scale:[1,1.02,.95]}));if(e.extras?.includes(`eye-ring`)){let e=(c/a-.28)/.62,t=(l/a+.16)/.6324,n=Math.sqrt(Math.max(0,1-e*e-t*t)),r=(.48+.589*n-.043)*a;for(let i of[-1,1])O.push(Q.sphere(u*1.12,fp,{at:[i*c,o+l,r],rot:[-Math.atan2(t,n),i*Math.atan2(e,n),0],scale:[.95,1.03,.26]},28))}M=[0,o-(e.open?.25:.33)*a,(e.open?1.08:1.04)*a],e.open?(D.push(Q.cone(.2*a,.4*a,e.dark,{at:[0,o-.14*a,1.13*a],rot:[Math.PI/2,0,0],scale:[1.5,1,.65]})),D.push(Q.cone(.14*a,.26*a,e.dark,{at:[0,o-.33*a,1.06*a],rot:[Math.PI/2+.4,0,0],scale:[1.4,1,.6]})),A.push(Q.sphere(.11*a,lp,{scale:[1.5,.6,.5]}))):D.push(Q.cone(.18*a,.36*a,e.dark,{at:[0,o-.2*a,1.12*a],rot:[Math.PI/2,0,0],scale:[1.45,1,.65]})),e.extras?.includes(`tuft`)&&D.push(...[-.15,.05,.24].map((e,n)=>Q.sphere(.17*a,t,{at:[e*a,o+(1+n%2*.1)*a,0],rot:[0,0,-e*2.5],scale:[.7,1.5,.7]}))),e.extras?.includes(`tuft`)||D.push(Q.sphere(.18*a,t,{at:[.05*a,o+.93*a,.1*a],scale:[1.3,.6,1]}));break}case`tortoise`:{if(C){let t=Zf(e,r);D.push(...t.outlined),O.push(...t.plain),M=t.mouth,z=[ap[0]*i,ap[1]*i,ap[2]*i*V[2]],R.push(op(e,z));break}D.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1,.96,1.04]},26)),D.push(Q.sphere(.5*a,e.light,{at:[0,o-.36*a,.6*a],scale:[1.2,.68,.72]})),O.push(...[-1,1].map(e=>Q.sphere(.035*a,sp,{at:[e*.13*a,o-.17*a,1.02*a],scale:[1,.8,.6]})));let t=new Y(e.fur).multiplyScalar(.82).getStyle();if(!e.hairdo&&!e.extras?.includes(`bun`))for(let[e,n,r,i]of[[0,.8,.6,.2],[-.4,.62,.68,.14],[.4,.62,.68,.14],[0,.5,.86,.11],[0,.72,-.7,.2],[-.5,.4,-.76,.15],[.5,.4,-.76,.15],[-.75,.62,0,.14],[.75,.62,0,.14]]){let s=new J(e,n,r).normalize(),c=new I().setFromQuaternion(new it().setFromUnitVectors(new J(0,0,1),s));O.push(Q.sphere(i*a,t,{at:[s.x*a*.99,o+s.y*a*.95,s.z*a*1.03],rot:[c.x,c.y,c.z],scale:[1.15,.9,.22]},14))}ue(le(-.44*a,.92*a)),z=[0,.16*i,-.2*i*V[2]],R.push(Q.sphere(.034*i,e.fur,{at:[0,.15*i,-.225*i*V[2]],rot:[-.6,0,0],scale:[.8,.8,1.7]},12));break}case`bear`:{D.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1.08,1,1]},26));let t=e.cub?1.15:1;for(let n of[-1,1])D.push(Q.sphere(.3*a*t,e.fur,{at:[n*.74*a,o+.7*a,-.08*a],scale:[1,1,.7]})),O.push(Q.sphere(.17*a*t,e.ear??e.light,{at:[n*.74*a,o+.69*a,(.07+(t-1)*.14)*a],scale:[1,1,.4]}));e.cub?(D.push(Q.sphere(.4*a,e.light,{at:[0,o-.34*a,.7*a],scale:[1.12,.82,.9]})),D.push(Q.sphere(.12*a,e.dark,{at:[0,o-.2*a,1.04*a],scale:[1.35,.95,.8]})),ue(le(-.5*a,.95*a))):(D.push(Q.sphere(.5*a,e.light,{at:[0,o-.33*a,.6*a],scale:[1.25,.8,.78]})),D.push(Q.sphere(.14*a,e.dark,{at:[0,o-.16*a,.99*a],scale:[1.4,.9,.8]})),ue(le(-.52*a,.92*a))),z=[0,.2*i,-.15*i*V[2]],R.push(Q.sphere(.05*i,e.fur,{at:[0,.2*i,-.17*i*V[2]]}));break}case`polarbear`:D.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1.08,.98,1]},26));for(let t of[-1,1])D.push(Q.sphere(.25*a,e.fur,{at:[t*.78*a,o+.6*a,-.06*a],scale:[1,1,.7]})),O.push(Q.sphere(.14*a,e.ear??e.light,{at:[t*.79*a,o+.59*a,.07*a],scale:[1,1,.4]})),D.push(Q.sphere(.2*a,e.fur,{at:[t*.86*a,o-.3*a,.2*a],scale:[.7,.9,.9]}));D.push(...[-.18,.04,.22].map((t,n)=>Q.sphere(.15*a,e.fur,{at:[t*a,o+(.94+n%2*.08)*a,.06*a],rot:[0,0,-t*2.2],scale:[.75,1.3,.75]}))),D.push(Q.sphere(.5*a,e.light,{at:[0,o-.3*a,.66*a],scale:[1.15,.78,.9]})),D.push(Q.sphere(.15*a,e.dark,{at:[0,o-.13*a,1.08*a],scale:[1.35,.95,.8]})),ue(le(-.52*a,+a)),z=[0,.2*i,-.15*i*V[2]],R.push(Q.sphere(.05*i,e.fur,{at:[0,.2*i,-.17*i*V[2]]}));break;case`tern`:D.push(Q.sphere(a,e.light,{at:[0,o,0]},26)),D.push(Q.sphere(1.05*a,e.cap??sp,{at:[0,o+.12*a,-.24*a],rot:[-.75,0,0],scale:[1.03,.8,1]},26)),D.push(Q.cone(.2*a,.75*a,e.dark,{at:[0,o-.16*a,1.22*a],rot:[Math.PI/2+.15,0,0],scale:[1,1,.8]})),M=[0,o-.36*a,.92*a],z=[0,.27*i,-.15*i],R.push(Q.sphere(.07*i,e.fur,{at:[0,.25*i,-.18*i],scale:[1,.7,1.2]}));for(let t of[-1,1])R.push(Q.cone(.035*i,.3*i,e.light,{at:[t*.045*i,.17*i,-.3*i],rot:[-(Math.PI/2+.6),t*.3,0]}));break;case`beaver`:{let t=Q.sphere(1,e.fur,{},48),n=t.attributes.position,r=t.attributes.normal,s=new J;for(let e=0;e<n.count;e++){let t=n.getX(e),i=n.getY(e),a=n.getZ(e),o=Math.exp(-((i+.36)**2)/.18),c=1+.17*o-.04*i,l=-.34*(i+.36)*o/.18-.04;n.setXYZ(e,t*c,i,a),s.set(t/c,i-t*t*l/c,a).normalize(),r.setXYZ(e,s.x,s.y,s.z)}D.push(t.scale(a,a,a).translate(0,o,0));for(let t of[-1,1]){let n=[t*.79*a,o+.67*a,-.04*a];D.push(Q.sphere(.21*a,e.fur,{at:n,scale:[1,1.07,.65]},26)),O.push(Q.sphere(.135*a,`#87563E`,{at:[n[0],n[1],.062*a],scale:[1,1.06,.32]},24)),O.push(Q.sphere(.26*a,e.light,{at:[t*.165*a,o-.175*a,.97*a],rot:[0,t*.23,t*.16],scale:[1.03,.85,.69]},32))}O.push(Q.sphere(.175*a,`#4D3329`,{at:[0,o-.036*a,1.115*a],scale:[1.08,.78,.74]},30)),O.push(Q.sphere(.032*a,`#D7B79C`,{at:[-.055*a,o+.018*a,1.224*a],scale:[1.45,.64,.38]})),M=[0,o-.29*a,.986*a];let c=Q.sphere(1,`#512B2A`,{},36),l=c.attributes.position;for(let e=0;e<l.count;e++){let t=l.getX(e),n=l.getY(e);l.setXYZ(e,t*.34,n*.18+t*t*.17-.095,l.getZ(e)*.085)}c.computeVertexNormals(),A.push(c.scale(a,a,a).rotateX(.4)),A.push(Q.sphere(.09*a,`#C67B71`,{at:[0,-.193*a,-.017*a],rot:[.4,0,0],scale:[1.45,.47,.34]}));for(let e of[-1,1])O.push(Q.rbox(.122*a,.176*a,.06*a,.027*a,dp,{at:[e*.064*a,o-.365*a,1.046*a],rot:[.3,e*.08,e*-.035]}));z=[0,.18*i,-.07*i*V[2]];let[u,d]=vl(i,z,e.dark);R.push(u),ie.push(d);break}case`moose`:D.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[.94,1.04,1]},26)),D.push(Q.sphere(a,e.fur,{at:[0,o-.2*a,.71*a],rot:[.46,0,0],scale:[.48,.43,.51]},24)),D.push(Q.sphere(a,e.light,{at:[0,o-.34*a,.87*a],rot:[.2,0,0],scale:[.6,.42,.55]},40)),ue(le(-.5*a,1.392*a));for(let t of[-1,1]){O.push(Q.sphere(.085*a,e.dark,{at:[t*.255*a,o-.26*a,1.34*a],rot:[-.15,t*.52,-t*.2],scale:[.78,1.28,.36]}));let n=[0,-t*.18,-t*1.22];D.push(Q.sphere(a,e.fur,{at:[t*.93*a,o+.47*a,-.1*a],rot:n,scale:[.17,.33,.13]})),O.push(Q.sphere(a,e.ear??e.light,{at:[t*.96*a,o+.48*a,.01*a],rot:n,scale:[.1,.22,.055]})),D.push(gl(t,a,o))}for(let[t,n]of[[-.19,.85],[0,.46],[.15,-.14]])D.push(Q.sphere(.2*a,e.fur,{at:[t*a,o+.98*a,.27*a],rot:[.6,0,n],scale:[.45,1.42,.6]}));z=[0,.24*i,-.15*i*V[2]],R.push(Q.sphere(.04*i,e.fur,{at:[0,.24*i,-.17*i*V[2]]}));break;case`raccoon`:{let t=Ol(e,r);D.push(...t.main),O.push(...t.plain),ue(t.mouth),z=[0,.18*i,-.15*i*V[2]],R.push(Al(e,z));break}case`sea-otter`:case`otter`:{let t=ad(e,r,V,!m&&!e.extras?.some(e=>e===`cap`||e===`officer-cap`||e===`bun`||e===`sunhat`||e===`spare-hat`||e===`chef-hat`||e===`scrub-cap`));D.push(...t.outlined),O.push(...t.plain),M=t.mouth,A.push(...t.smile),z=[wu.tail[0]*i,wu.tail[1]*i,wu.tail[2]*i*V[2]],R.push(m?Cu(e,z):qu(e,V));break}case`pelican`:{let t=Tf(e,r);D.push(...t.main),O.push(...t.plain),N.push(...t.top),P.push(...t.topPlain),ee.push(...t.jaw),te.push(...t.jawPlain),ne=t.hinge,F=t.swing,M=t.mouth,z=[0,.3*i,-.2*i],R.push(...wf(e,z));break}case`gecko`:{if(e.sculpted){let t=of(e,r);D.push(...t.outlined),O.push(...t.plain),N.push(...t.top),P.push(...t.topPlain),ee.push(...t.jaw),te.push(...t.jawPlain),ne=t.hinge,F=t.swing,M=t.mouth,z=[Dd.tail[0]*i,Dd.tail[1]*i,Dd.tail[2]*i],R.push(af(e));break}D.push(Q.sphere(a,e.fur,{at:[0,o,0],scale:[1.18,.9,1.08]},26)),D.push(Q.sphere(.6*a,e.light,{at:[0,o-.45*a,.5*a],scale:[1.3,.5,.8]}));for(let t of[-1,1])D.push(Q.sphere(.3*a,e.fur,{at:f(t*c,l+.06*a,-.12*a),rot:p(t*c),scale:[1,1,.6]})),O.push(Q.sphere(.03*a,sp,{at:[t*.14*a,o-.05*a,1.06*a]}));let t=e.ear??`#FF9A3C`;for(let[e,n]of[[0,.78],[-.51,.65],[.52,.64],[-.78,.19],[.78,.14],[.1,.45]])O.push(Q.sphere(.09*a,t,{at:[e*a*1.12,o+n*a*.9,Math.sqrt(Math.max(.05,1-e*e-n*n))*a*1.05],scale:[1,1,.4]}));for(let[e,n]of[[.9,.4],[-.9,.42],[2.4,.36],[-2.4,.3],[3.14,.42],[.5,.28],[-.4,.24]])E.push(Q.sphere(.022*i,t,{at:[Math.sin(e)*.158*i*V[0],n*i,Math.cos(e)*.158*i*V[2]],scale:[1,1,.45]}));M=f(0,-.32*a,.02*a),A.push(Q.torus(.2*a,.02*a,lp,{rot:[0,0,Math.PI]},Math.PI)),z=[0,.16*i,-.15*i*V[2]];for(let n=0;n<8;n++){let r=n/7;R.push(Q.sphere((.065-r*.04)*i,n%2?t:e.fur,{at:[Math.sin(r*2.2)*.12*i,(.1+Math.sin(r*Math.PI)*.08+r*.12)*i,(-.2-r*.32)*i*V[2]],scale:[1,.85,1.2]}))}break}case`hen`:D.push(Q.sphere(a,e.fur,{at:[0,o,0]},26)),D.push(...[-.22,0,.22].map((e,t)=>Q.sphere((t===1?.26:.21)*a,pp,{at:[0,o+(.95+(t===1?.08:0))*a,e*a+.12*a],scale:[.55,1,.9]}))),D.push(Q.cone(.17*a,.36*a,e.dark,{at:[0,o-.12*a,1.08*a],rot:[Math.PI/2,0,0],scale:[1.2,1,.8]})),D.push(...[-1,1].map(e=>Q.sphere(.12*a,pp,{at:[e*.07*a,o-.42*a,.9*a],scale:[.8,1.3,.7]}))),M=[0,o-.26*a,+a],z=[0,.32*i,-.18*i];for(let[t,n]of[-.6,-.2,.2,.6].entries())R.push(Q.sphere(.075*i,t%2?e.fur:e.light,{at:[Math.sin(n)*.08*i,.42*i,-.2*i],rot:[-.35,n,0],scale:[.45,1.5,.35]}));break;case`hornbill`:{let t=su(e,r,!!e.extras?.some(e=>e===`officer-cap`||e===`cap`));D.push(...t.main),O.push(...t.plain),N.push(...t.beakTop),P.push(...t.beakTopPlain),ee.push(...t.jaw),te.push(...t.jawPlain),ne=t.jawAt,M=t.mouth,F=e.open?{rest:[.03,.102],talk:[.07,.238]}:{rest:[0,0],talk:[.1,.34]},z=[Wl[0]*i,Wl[1]*i,Wl[2]*i],R.push(...nu(e,z));break}}let de=[...D,...O];e.hairdo&&Dp(e.hairdo,r,D);for(let t of e.extras??[]){if(t===`round-glasses`&&h)D.push(...yd(r,`#5FBFA0`,c/a,l/a));else if(C&&t===`glasses`){let e=`#E8A92A`,t=.34*a,n=o+l,r=1.25*a;for(let i of[-1,1]){D.push(Q.torus(t,.025*a,e,{at:[i*c,n,r]}));let o=1.035*a-c-t;D.push(Q.capsule(.02*a,Math.hypot(o,r),e).rotateX(-Math.PI/2).rotateY(-i*Math.atan2(o,r)).translate(i*(c+t+o/2),n,r/2))}D.push(Q.capsule(.023*a,2*Math.max(0,c-t),e,{at:[0,n,r],rot:[0,0,Math.PI/2]}))}else if(t===`glasses`||t===`round-glasses`){let e=t===`glasses`?`#E8A92A`:`#5FBFA0`,n=(t===`glasses`?.2:.26)*a*(C?Ef.glasses:1);for(let t of[-1,1])D.push(Q.torus(n,.03*a,e,{at:f(t*c,l,.06*a),rot:p(t*c)}));D.push(Q.capsule(.025*a,c*2-n*2,e,{at:f(0,l+.03*a,.08*a),rot:[0,0,Math.PI/2]}))}if(t===`mailbag`&&e.species===`hornbill`){let t=eu(e);T.push(...t.main),E.push(...t.plain),ae=t.strap}else if(t===`mailbag`){let e=`#C98A55`;T.push(Q.torus((v||_?.185:.168*B)*i,.013*i,e,{at:[0,.37*i,0],rot:[Math.PI/2,.75,0],scale:[1,1,V[2]]})),T.push(Q.rbox(.16*i,.13*i,.07*i,.02*i,e,{at:[-.2*i*B,.22*i,.04*i],rot:[0,-.5,0]})),T.push(Q.rbox(.165*i,.06*i,.075*i,.02*i,`#A86E44`,{at:[-.2*i*B,.27*i,.045*i],rot:[0,-.5,0]})),E.push(Q.box(.09*i,.05*i,.008*i,fp,{at:[-.21*i*B,.31*i,.03*i],rot:[0,-.5,.15]})),E.push(Q.box(.022*i,.022*i,.004*i,`#FF6FAE`,{at:[-.185*i*B,.325*i,.04*i],rot:[0,-.5,.15]}))}if(t===`bun`){let e=`#F4F0F6`;if(h){let t=vd(r,e);D.push(...t.outlined),O.push(...t.plain)}else C?(D.push(Q.sphere(a,e,{at:[0,o+.38*a,-.16*a],scale:[1.025,.58,.95],rot:[-.32,0,0]},40)),D.push(Q.sphere(.325*a,e,{at:[0,o+1.105*a,-.32*a]},24)),D.push(Q.capsule(.035*a,.74*a,`#FF6FAE`,{at:[0,o+1.12*a,-.32*a],rot:[0,0,-1.25]})),O.push(Q.sphere(.08*a,`#FF9CC8`,{at:[.38*a,o+1.246*a,-.32*a]}))):(D.push(Q.sphere(a,e,{at:[0,o+.4*a,-.12*a],scale:[1.08,.7,1.04]},26)),D.push(Q.sphere(.34*a,e,{at:[0,o+1.08*a,-.3*a]},18)),D.push(Q.capsule(.035*a,.62*a,`#FF6FAE`,{at:[.05*a,o+1.12*a,-.3*a],rot:[0,0,1.25]})),O.push(Q.sphere(.08*a,`#FF9CC8`,{at:[.4*a,o+1.23*a,-.3*a]})))}if(t===`pakama`){let e=.255*i,t=.166*i*B;for(let n=0;n<30;n++)T.push(Q.torus(t,.026*i,n%2?`#B9404A`:`#E0645A`,{at:[0,e,0],rot:[Math.PI/2,0,n/30*Math.PI*2],scale:[1,1,.75]},Math.PI*2/30+.004));E.push(Q.torus(t+.02*i,.005*i,`#FFE3C8`,{at:[0,e,0],rot:[Math.PI/2,0,0]}));let n=-.07*i*B,r=Math.sqrt(Math.max(0,t*t-n*n))*V[2]+.02*i;T.push(Q.sphere(.038*i,`#E0645A`,{at:[n,e,r],scale:[1.2,1,.8]}));for(let[t,a]of[.25,-.2].entries()){let o=[n+(t?.035:-.03)*i,e-.075*i,r-.005*i];T.push(Q.rbox(.05*i,.11*i,.016*i,.008*i,t?`#B9404A`:`#E0645A`,{at:o,rot:[-.12,0,a]})),E.push(Q.box(.052*i,.012*i,.004*i,`#FFE3C8`,{at:[o[0]+Math.sin(-a)*-.02*i,o[1]-.025*i,o[2]+.01*i],rot:[-.12,0,a]}))}}if(t===`moustache`)for(let e of[-1,1])D.push(Q.capsule(.08*a,.24*a,`#F4EFF4`,{at:[e*.18*a,o-.33*a,.95*a],rot:[0,0,e*1.15]}));if(t===`cap`&&h){let t=ud(e,r);D.push(...t.outlined),O.push(...t.plain)}else if(t===`cap`){let t=e.species===`beaver`;D.push(Q.sphere(a,`#8FC9F5`,{at:[0,o+(t?.66:.46)*a,-.06*a],rot:[t?-.53:-.4,0,0],scale:[1.12,.72,1.06]})),D.push(Q.cyl(.5*a,.5*a,.06*a,`#6FB0E6`,{at:[0,o+.42*a,-1*a],rot:[.35,0,0],scale:[1,1,1.3]})),D.push(Q.box(.5*a,.08*a,.06*a,`#6FB0E6`,{at:[0,o+(t?.68:.55)*a,.86*a],rot:[-.55,0,0]}))}if(t===`officer-cap`&&D.push(...Ed(a,o)),t===`scarf`&&e.species===`beaver`?(T.push(Q.torus(.15*i,.032*i,`#FF8FB8`,{at:[0,.521*i,0],rot:[1.71,0,0],scale:[1,1.1,1]})),T.push(Q.rbox(.065*i,.14*i,.025*i,.012*i,`#FF8FB8`,{at:[.038*i,.443*i,.157*i],rot:[-.15,.15,-.16]}))):t===`scarf`&&(T.push(Q.torus(.255*i,.05*i,`#FF8FB8`,{at:[0,.54*i,.02*i],rot:[Math.PI/2,0,0]},Math.PI*2)),T.push(Q.rbox(.09*i,.24*i,.04*i,.015*i,`#FF8FB8`,{at:[.12*i,.42*i,.27*i],rot:[.25,0,-.15]}))),t===`bib`&&T.push(Q.sphere(.2*i,`#A8DCFF`,{at:[0,.48*i,.2*i],scale:[1.1,.55,.45]})),t===`phone`){let e=[0,.42*i,.25*i*V[2]],t=-2.3,n=[t,0,0],r=[0,-Math.sin(t),Math.cos(t)];oe.push(Q.rbox(.13*i,.21*i,.022*i,.016*i,`#6B5BA8`,{at:e,rot:n})),se.push(Q.rbox(.11*i,.18*i,.006*i,.012*i,`#BFE9FF`,{at:(t=>[e[0]+r[0]*t,e[1]+r[1]*t,e[2]+r[2]*t])(.012*i),rot:n}))}if(t===`cane`){let e=.017*i,t={x:-.065*i,y:-.125*i,z:.03*i},n=.04*i,r=[new J(t.x-n,-s[1],t.z)];for(let e=0;e<=16;e++){let i=Math.PI-e/16*Math.PI*1.12;r.push(new J(t.x+Math.cos(i)*n,t.y+Math.sin(i)*n,t.z))}let a=new xe;for(let e=1;e<r.length;e++)a.add(new mt(r[e-1],r[e]));re.L.push(us(new K(a,64,e,10,!1),`#B07A4A`,{},!0));let o=r[r.length-1];re.L.push(Q.sphere(e,`#B07A4A`,{at:[o.x,o.y,o.z]},12)),re.L.push(Q.cyl(e*1.15,e*1.25,.03*i,`#4A3F4F`,{at:[r[0].x,r[0].y+.012*i,r[0].z]}))}if(_p(t)){let n=bp(t,r,e);if(h)for(let e of[...n.body,...n.bodyPlain])e.scale(1.16,1,1.2);D.push(...n.head),O.push(...n.headPlain),T.push(...n.body),E.push(...n.bodyPlain),re.L.push(...n.armL),re.R.push(...n.armR)}}let fe=new nt,pe=new nt,me=new nt;me.position.y=ce;let he=new nt,ge=new nt;he.position.set(-s[0],s[1],s[2]),ge.position.set(s[0],s[1],s[2]),fe.add(_s((g?.3:.2*B)*i*1.3,t),pe),pe.add(hs(T,E,t),me,he,ge),ae&&(pe.add(ms(ae,t)),$o(ae,{bias:-$l*i}));let _e=oe.length?hs(oe,se,t):null;_e&&pe.add(_e),me.add(hs(D,O,t));let ve=new nt;ve.position.y=o+l;let ye=al(ve,{...n,lid:e.extras?.includes(`lids`)?e.light:void 0},de,{x:c,y:o+l,size:u,R:a,lift:b?.009*a:void 0,yaw:b?e=>Math.sign(e)*Dd.eyeYaw:e=>p(e)[1]*Ns.turn},t);ye&&me.add(ye),ve.userData.eyeBox={size:u*n.height,x:c,z:f(c,l,d)[2]+.07*a};let be=new nt,U=new nt;for(let e of[be,U])e.position.set(...M);A.length&&be.add(hs([],A,t)),U.add(hs([],[Q.sphere(.17*a,lp,{scale:[1.1,.9,.35]}),Q.sphere(.09*a,up,{at:[0,-.06*a,.03*a],scale:[1.3,.6,.5]})],t)),h&&(U.rotation.x=.42,U.position.z-=.025*a),S&&(U.rotation.x=.42),U.scale.setScalar(.001),U.visible=!1,e.species===`moose`&&(be.rotation.x=U.rotation.x=.36),me.add(ve,be,U);let Se;e.species===`beaver`&&(Se=e=>{let t=Math.sqrt(e);if(be.scale.set(1-.08*e,.86+.38*e,1),ye){let e=e=>Math.min(1,Math.abs(e.rotation.z)/2.3);sl(ye,0,(t*.022+e(he)*.04)*a),sl(ye,1,(t*.016+e(ge)*.04)*a)}});let Ce;if(ne){let e=Op(N,ne,t,P),n=new nt;n.position.set(...ne);for(let e of[...ee,...te])e.translate(-ne[0],-ne[1],-ne[2]);n.add(hs(ee,te,t)),me.add(e,n),Ce={top:e,bottom:n,k:0,open(t){this.k=t,e.rotation.x=-(F.rest[0]+F.talk[0]*t),n.rotation.x=F.rest[1]+F.talk[1]*t}},Ce.open(0)}let we=null;j.length&&(we=Op(j,e.species===`pony`?[0,o+.6*a,0]:[0,o+.5*a,-.6*a],t),me.add(we)),he.add(hs(re.L,L.L,t)),ge.add(hs(re.R,L.R,t));let Te=null;return R.length&&(Te=Op(R,e.species===`unicorn`?[0,.29*i,-.15*i]:z,t,ie),pe.add(Te)),{root:fe,body:pe,head:me,eyes:ve,mouth:be,talk:U,expression:Se,wave:h||S?e=>{let t=Math.min(1,e/.16),n=(1+.12*Math.sin(t*Math.PI))*(1-(1-t)**3)*(1-Math.max(0,(e-.8)/.2)**2);ge.rotation.set(-.35*n,0,n*(1.72+Math.sin(e*Math.PI*7)*.3)),he.rotation.z=-.14*n}:void 0,open:(!!e.open||e.smile===`teeth`)&&A.length>0&&!h,beak:Ce,armL:he,armR:ge,tail:Te,mane:we,height:i,radius:g?.3*i:h?wu.radius*i*B:.16*i*B,phone:_e,face:{R:a,headY:o,mouth:M}}}function Ep(e,t,n,r,i,a){let o=new S().compose(new J(...t),new it().setFromEuler(new I(...n)),new J(1,1,1)),s=(e,t,n)=>{let r=new J(e,t,n).applyMatrix4(o);return[r.x,r.y,r.z]},c=a*1.3;for(let t of[0,1]){let i=c+2.4+t*1.6;e.push(Q.sphere(r*.75,`#5FBF8A`,{at:s(Math.cos(i)*r*1.2,Math.sin(i)*r*1.2,.001),rot:[n[0],n[1],i],scale:[1.6,.6,.25]}))}for(let t=0;t<5;t++){let a=c+t/5*Math.PI*2;e.push(Q.sphere(r*.62,i,{at:s(Math.cos(a)*r*.62,Math.sin(a)*r*.62,.003),rot:n,scale:[1,1,.3]}))}e.push(Q.sphere(r*.3,`#FFE9A8`,{at:s(0,0,.006),rot:n,scale:[1,1,.3]}))}function Dp(e,t,n){let{R:r,headY:i}=t,a=e.color;if(e.style===`long`)n.push(Su(a,t));else{n.push(Q.sphere(.92*r,a,{at:[0,i+.36*r,-.08*r],scale:[1.05,.68,1.06]},48));for(let[e,t,o,s]of[[0,.25,0,.35],[-.3,.3,-.35,.45],[.3,.3,.35,.45],[-.16,-.1,-.15,.05],[.16,-.1,.15,.05],[-.42,-.25,-.55,-.2],[.42,-.25,.55,-.2],[0,-.45,0,-.45],[-.12,.55,-.2,.9],[.14,.56,.25,.95]]){let c=Math.sqrt(Math.max(0,1-e*e-(t+.08)**2))*.68+.36;n.push(Q.cone(.17*r,.42*r,a,{at:[e*r,i+(c+.06)*r,t*r],rot:[s,0,-o]}))}}}function Op(e,t,n,r=[]){let i=new nt;i.position.set(...t);for(let n of[...e,...r])n.translate(-t[0],-t[1],-t[2]);return i.add(hs(e,r,n)),i}var kp=class{rig;nextBlink=.8+Math.random()*3;blink=-1;level=0;voices;constructor(e,t){this.rig=e,this.voices=t===void 0?[]:typeof t==`string`?[t]:t}update(e){let{eyes:n,mouth:r,talk:i,open:a}=this.rig;this.nextBlink-=e,this.nextBlink<=0&&(this.blink=0,this.nextBlink=Math.random()<.2?.25:2.2+Math.random()*3.5);let o=1;this.blink>=0&&(this.blink+=e/.16,o=1-.9*t(Math.min(1,this.blink)),this.blink>=1&&(this.blink=-1)),this.rig.blink?this.rig.blink(o):n.scale.y=o;let s=0;for(let e of this.voices)s=Math.max(s,p(e));this.level+=(s-this.level)*(1-Math.exp(-e*(s>this.level?30:14)));let c=this.level;if(this.rig.beak)this.rig.beak.open(c);else if(this.rig.expression)this.rig.expression(c);else if(a)r.scale.set(1+.15*c,1+.9*c,1);else{let e=c>.04;i.visible=e,r.visible=!e,e&&i.scale.set(.55+.45*c,Math.min(1,.25+c),1)}}},Ap=`#2B2330`;function jp(e){let t=e.eyes.userData.eyeBox;if(t)return t;let n=new Xe;e.eyes.traverse(e=>{let t=e.geometry;t&&(t.computeBoundingBox(),t.boundingBox&&n.union(t.boundingBox))});let r=(n.max.y-n.min.y)/2;return{size:r,x:Math.max(r*.9,n.max.x-r*.78),z:n.max.z}}function Mp(e,t,n,r,i,a=1){let{size:o,x:s,z:c}=e,l=o*Math.max(.02,.47*n-.46);return{white:Q.sphere(o*1.12*n,`#FFFFFF`,{at:[t*s,0,c-o*.42],scale:[.86,1,.42]}),dark:[Q.sphere(o*.46*a,Ap,{at:[t*s+r*o,i*o,c+l],scale:[1,1,.35]},12),Q.sphere(o*.14*Math.max(.5,a),`#FFFFFF`,{at:[t*s+(r-.06)*o,(i+.12)*o,c+l+o*.14]},8)]}}function Np(e,t,n){let r=jp(t),{size:i,x:a,z:o}=r,s=new nt,c=[],l=(e,t,r=[],i=[])=>s.add(hs([e.white,t.white,...i],[...e.dark,...t.dark,...r],n)),u=t.face.mouth,d=()=>Q.sphere(i*.5,`#FF7FA5`,{at:[u[0]-t.eyes.position.x,u[1]-t.eyes.position.y-i*.55,u[2]-t.eyes.position.z+i*.25],scale:[.8,1.15,.45]},10);if(e===`crossed`)l(Mp(r,-1,1,.44,-.3),Mp(r,1,1,-.44,-.3));else if(e===`soaked`){let e=[-1.5,.2,1.6].map((e,t)=>Q.sphere(i*.2,`#8FD3F7`,{at:[e*a*.8,i*(1.5-t*.22),o-i*.3],scale:[.75,1.3,.75]},8));l(Mp(r,-1,1.05,-.4,.38,.8),Mp(r,1,1.05,-.3,-.42,.8),e,[d()])}else if(e===`dazzled`)l(Mp(r,-1,1.38,0,.04,.66),Mp(r,1,1.38,0,.04,.66));else if(e===`dizzy`){let e=[-1,1].map(e=>Q.sphere(i*1.2,`#FFFFFF`,{at:[e*a,0,o-i*.42],scale:[.86,1,.42]}));s.add(hs(e,[d()],n));for(let e of[-1,1]){let t=hs([],[Q.torus(i*.62,i*.09,Ap,{},Math.PI*1.55),Q.torus(i*.3,i*.09,Ap,{rot:[0,0,2.2]},Math.PI*1.6),Q.sphere(i*.1,Ap,{scale:[1,1,.4]},8)],n);t.position.set(e*a,0,o+i*.06),t.scale.set(.86,1,1),s.add(t),c.push(t)}}else{let e=Mp(r,-1,1.15,.1,.1,.9),t=Q.torus(i*.55,i*.1,Ap,{at:[a,-i*.2,o],rot:[0,0,0]},Math.PI),c=[Q.sphere(i*.62,`#FFE3F0`,{at:[a*1.25,i*1.1,o-i*.2]},10),Q.sphere(i*.46,`#FFFFFF`,{at:[a*.7,i*1.3,o-i*.1]},10),Q.sphere(i*.38,`#FFD0E4`,{at:[a*1.7,i*.7,o-i*.3]},10)];s.add(hs([e.white,...c],[...e.dark,t],n))}return s.position.copy(t.eyes.position),s.visible=!1,t.eyes.parent?.add(s),{root:s,spin:c}}function Pp(e,t){let n=new Map,r=null;return{show(i){if(i!==r){if(r&&(n.get(r).root.visible=!1),r=i,i){let r=n.get(i);r||n.set(i,r=Np(i,e,t)),r.root.visible=!0}e.eyes.visible=!i}},get face(){return r},update(e){if(r===`dizzy`)for(let t of n.get(`dizzy`).spin)t.rotation.z-=e*7}}}function Fp(e,t){let n=Pp(e,t);return{on(e){n.show(e?`crossed`:null)},get crossed(){return n.face===`crossed`}}}export{Wo as $,Ms as A,cs as B,ol as C,cl as D,Kc as E,Q as F,os as G,ms as H,us as I,$o as J,as as K,_s as L,js as M,ks as N,Ds as O,Ts as P,Vo as Q,ds as R,$s as S,nc as T,hs as U,$ as V,ss as W,es as X,is as Y,Ro as Z,Ps as _,vp as a,To as at,al as b,Tp as c,mo as ct,wp as d,Uo as et,bd as f,oc as g,uc as h,Pp as i,ko as it,As as j,Es as k,xp as l,pa as lt,cc as m,Fp as n,No as nt,yp as o,So as ot,yl as p,Ko as q,jp as r,Io as rt,Sp as s,fo as st,kp as t,Bo as tt,Cp as u,Z as ut,ac as v,fc as w,dc as x,zs as y,fs as z};
//# chunkId=0a768a9c-68fa-5548-a657-e8edb0b79113
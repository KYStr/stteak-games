import {sha256} from './rapier-init-patch.mjs';
export const THREE_HOT_PATCH={"id": "three-0.180.0-stable-sort-sign-cache-2", "inputSha256": "0eef2da0b52f29743f8f63ac536eb323835493054a4c65acb0e1c5caaefa4784", "outputSha256": "eb52bcebca93d8f554c393205765e2f60b8cdfb916d8372c4749f2302403b941"};
const determinantHelper = `// Internal winding cache; public Matrix4.determinant is unchanged.
const orbitDeterminants = new WeakMap();
function orbitDeterminantIsNegative(matrix) {

		const te = matrix.elements;

		const n11 = te[ 0 ], n12 = te[ 4 ], n13 = te[ 8 ], n14 = te[ 12 ];
		const n21 = te[ 1 ], n22 = te[ 5 ], n23 = te[ 9 ], n24 = te[ 13 ];
		const n31 = te[ 2 ], n32 = te[ 6 ], n33 = te[ 10 ], n34 = te[ 14 ];
		const n41 = te[ 3 ], n42 = te[ 7 ], n43 = te[ 11 ], n44 = te[ 15 ];

		//TODO: make this more efficient

		return (
			n41 * (
				+ n14 * n23 * n32
				 - n13 * n24 * n32
				 - n14 * n22 * n33
				 + n12 * n24 * n33
				 + n13 * n22 * n34
				 - n12 * n23 * n34
			) +
			n42 * (
				+ n11 * n23 * n34
				 - n11 * n24 * n33
				 + n14 * n21 * n33
				 - n13 * n21 * n34
				 + n13 * n24 * n31
				 - n14 * n23 * n31
			) +
			n43 * (
				+ n11 * n24 * n32
				 - n11 * n22 * n34
				 - n14 * n21 * n32
				 + n12 * n21 * n34
				 + n14 * n22 * n31
				 - n12 * n24 * n31
			) +
			n44 * (
				- n13 * n22 * n31
				 - n11 * n23 * n32
				 + n11 * n22 * n33
				 + n13 * n21 * n32
				 - n12 * n21 * n33
				 + n12 * n23 * n31
			)

		) < 0;

	}

function orbitNegativeDeterminant(matrix) {
 if(matrix.orbitCacheWinding!==true)return matrix.determinant()<0;
 let cache=orbitDeterminants.get(matrix);
 if(!cache){cache={elements:new Float64Array(16).fill(NaN),negative:false};orbitDeterminants.set(matrix,cache)}
 const elements=matrix.elements;
 let changed=false;
 for(let i=0;i<16;i++)if(cache.elements[i]!==elements[i]){changed=true;break}
 if(changed){cache.negative=orbitDeterminantIsNegative(matrix);for(let i=0;i<16;i++)cache.elements[i]=elements[i]}
 return cache.negative;
}
`;
const replacements=[
 ["} else if ( a.z !== b.z ) {\n\n\t\treturn a.z - b.z;", "} else if ( a.z !== b.z ) {\n\n\t\treturn a.z < b.z ? -1 : 1;"],
 ["} else if ( a.z !== b.z ) {\n\n\t\treturn b.z - a.z;", "} else if ( a.z !== b.z ) {\n\n\t\treturn a.z > b.z ? -1 : 1;"],
 ["object.matrixWorld.determinant() < 0", "orbitNegativeDeterminant( object.matrixWorld )"],
 ["const _frustum = new Frustum();", "const _frustum = new Frustum();\n\t\tconst orbitFrustumElements = new Float64Array(16).fill(NaN); let orbitReversedDepth;"],
 ["_frustum.setFromProjectionMatrix( _projScreenMatrix, WebGLCoordinateSystem, camera.reversedDepth );", `let orbitFrustumChanged = orbitReversedDepth !== camera.reversedDepth;
 for(let i=0;i<16;i++)if(orbitFrustumElements[i]!==_projScreenMatrix.elements[i]){orbitFrustumChanged=true;break}
 if(orbitFrustumChanged){_frustum.setFromProjectionMatrix( _projScreenMatrix, WebGLCoordinateSystem, camera.reversedDepth );orbitReversedDepth=camera.reversedDepth;for(let i=0;i<16;i++)orbitFrustumElements[i]=_projScreenMatrix.elements[i]}`],["class SingleUniform {", determinantHelper+"// Stable in-place ordering avoids native Array.sort temporary workspaces.\nfunction orbitStableSort( list, compare ) {\n for(let i=1;i<list.length;i++){const item=list[i];let j=i-1;while(j>=0&&compare(list[j],item)>0){list[j+1]=list[j];j--}list[j+1]=item}\n}\nclass SingleUniform {"], ["opaque.sort( customOpaqueSort || painterSortStable )", "orbitStableSort( opaque, customOpaqueSort || painterSortStable )"], ["transmissive.sort( customTransparentSort || reversePainterSortStable )", "orbitStableSort( transmissive, customTransparentSort || reversePainterSortStable )"], ["transparent.sort( customTransparentSort || reversePainterSortStable )", "orbitStableSort( transparent, customTransparentSort || reversePainterSortStable )"]];
export function patchThreeHot(bytes){if(!(bytes instanceof Uint8Array)||sha256(bytes)!==THREE_HOT_PATCH.inputSha256)throw Error('THREE hot path refuses unknown upstream bytes');let source=Buffer.from(bytes).toString('utf8');for(const [a,b] of replacements){if(source.split(a).length!==2)throw Error('THREE hot path requires exact single replacement');source=source.replace(a,b)}const output=Buffer.from(source);if(sha256(output)!==THREE_HOT_PATCH.outputSha256)throw Error('THREE hot path output mismatch');return output}


// Guard the pre-notice bytes emitted by patchThreeHot before applying texture
// and light-storage changes.
export const THREE_RENDER_STORAGE_PATCH = {
  "id": "three-0.180.0-render-storage-1",
  "inputSha256": "eb52bcebca93d8f554c393205765e2f60b8cdfb916d8372c4749f2302403b941",
  "outputSha256": "057d501f8de7856162e983a0bb331773a8f39b72f0e88cd19827909a0753bdd8"
};

const textureStorageReplacements = [
 [`	function getTextureCacheKey( texture ) {

		const array = [];

		array.push( texture.wrapS );
		array.push( texture.wrapT );
		array.push( texture.wrapR || 0 );
		array.push( texture.magFilter );
		array.push( texture.minFilter );
		array.push( texture.anisotropy );
		array.push( texture.internalFormat );
		array.push( texture.format );
		array.push( texture.type );
		array.push( texture.generateMipmaps );
		array.push( texture.premultiplyAlpha );
		array.push( texture.flipY );
		array.push( texture.unpackAlignment );
		array.push( texture.colorSpace );

		return array.join();

	}
`, `	// Only primitives can be cached by value. Objects may change their string
	// coercion without changing identity, so those tuples still use join.
	function isTextureKeyPrimitive( value ) {

		return value === null || value === undefined || typeof value === 'number' ||
			typeof value === 'string' || typeof value === 'boolean' || typeof value === 'bigint';

	}

	function getTextureCacheKey( texture, textureProperties ) {

		const wrapS = texture.wrapS;
		const wrapT = texture.wrapT;
		const wrapR = texture.wrapR || 0;
		const magFilter = texture.magFilter;
		const minFilter = texture.minFilter;
		const anisotropy = texture.anisotropy;
		const internalFormat = texture.internalFormat;
		const format = texture.format;
		const type = texture.type;
		const generateMipmaps = texture.generateMipmaps;
		const premultiplyAlpha = texture.premultiplyAlpha;
		const flipY = texture.flipY;
		const unpackAlignment = texture.unpackAlignment;
		const colorSpace = texture.colorSpace;

		const cached = textureProperties.__keyInputs;
		if ( cached !== undefined &&
			Object.is( cached.wrapS, wrapS ) &&
			Object.is( cached.wrapT, wrapT ) &&
			Object.is( cached.wrapR, wrapR ) &&
			Object.is( cached.magFilter, magFilter ) &&
			Object.is( cached.minFilter, minFilter ) &&
			Object.is( cached.anisotropy, anisotropy ) &&
			Object.is( cached.internalFormat, internalFormat ) &&
			Object.is( cached.format, format ) &&
			Object.is( cached.type, type ) &&
			Object.is( cached.generateMipmaps, generateMipmaps ) &&
			Object.is( cached.premultiplyAlpha, premultiplyAlpha ) &&
			Object.is( cached.flipY, flipY ) &&
			Object.is( cached.unpackAlignment, unpackAlignment ) &&
			Object.is( cached.colorSpace, colorSpace ) ) return cached.key;

		const key = [ wrapS, wrapT, wrapR, magFilter, minFilter, anisotropy, internalFormat, format, type, generateMipmaps, premultiplyAlpha, flipY, unpackAlignment, colorSpace ].join();

		if (
			isTextureKeyPrimitive( wrapS ) &&
			isTextureKeyPrimitive( wrapT ) &&
			isTextureKeyPrimitive( wrapR ) &&
			isTextureKeyPrimitive( magFilter ) &&
			isTextureKeyPrimitive( minFilter ) &&
			isTextureKeyPrimitive( anisotropy ) &&
			isTextureKeyPrimitive( internalFormat ) &&
			isTextureKeyPrimitive( format ) &&
			isTextureKeyPrimitive( type ) &&
			isTextureKeyPrimitive( generateMipmaps ) &&
			isTextureKeyPrimitive( premultiplyAlpha ) &&
			isTextureKeyPrimitive( flipY ) &&
			isTextureKeyPrimitive( unpackAlignment ) &&
			isTextureKeyPrimitive( colorSpace ) ) {

			textureProperties.__keyInputs = {
				wrapS, wrapT, wrapR, magFilter,
				minFilter, anisotropy, internalFormat, format,
				type, generateMipmaps, premultiplyAlpha, flipY,
				unpackAlignment, colorSpace,
				key
			};

		}

		return key;

	}
`, 1],
 ["const textureCacheKey = getTextureCacheKey( texture );", "const textureCacheKey = getTextureCacheKey( texture, textureProperties );", 1]
];

const lightStorageReplacements = [
 [`function orbitStableSort( list, compare ) {
 for(let i=1;i<list.length;`, `function orbitStableSort( list, compare, length = list.length ) {
 for(let i=1;i<length;`, 1],
 ["function setup( lights ) {", "function setup( lights, count ) {", 1],
 ["lights.sort( shadowCastingAndTexturingLightsFirst );", "orbitStableSort( lights, shadowCastingAndTexturingLightsFirst, count );", 1],
 ["function setupView( lights, camera ) {", "function setupView( lights, count, camera ) {", 1],
 ["for ( let i = 0, l = lights.length; i < l; i ++ ) {", "for ( let i = 0; i < count; i ++ ) {", 2],
 [`const lightsArray = [];
	const shadowsArray`, `const lightsArray = [];
	let lightCount = 0;
	const shadowsArray`, 1],
 ["lightsArray.length = 0;", `// Release the previous frame's lights while retaining the backing array.
		for ( let i = 0; i < lightCount; i ++ ) lightsArray[ i ] = null;
		lightCount = 0;`, 1],
 ["lightsArray.push( light );", "lightsArray[ lightCount ++ ] = light;", 1],
 ["lights.setup( lightsArray );", "lights.setup( lightsArray, lightCount );", 1],
 ["lights.setupView( lightsArray, camera );", "lights.setupView( lightsArray, lightCount, camera );", 1],
 [`		lightsArray: lightsArray,
`, "", 1]
];

export function patchThreeRenderStorage( bytes ) {
 if (!(bytes instanceof Uint8Array) || sha256(bytes) !== THREE_RENDER_STORAGE_PATCH.inputSha256) {
  throw Error('THREE render storage refuses unknown upstream bytes');
 }
 let source = Buffer.from(bytes).toString('utf8');
 for (const [before, after, count] of [...textureStorageReplacements, ...lightStorageReplacements]) {
  if (source.split(before).length !== count + 1) {
   throw Error('THREE render storage requires exact replacement count: ' + before);
  }
  source = source.replaceAll(before, after);
 }
 const output = Buffer.from(source);
 if (sha256(output) !== THREE_RENDER_STORAGE_PATCH.outputSha256) {
  throw Error('THREE render storage output mismatch');
 }
 return output;
}


// Inline the cache copy on the measured .elements paths after uploading.
export const THREE_MATRIX_CACHE_COPY_PATCH = {
  "id": "three-0.180.0-matrix-cache-copy-1",
  "inputSha256": "057d501f8de7856162e983a0bb331773a8f39b72f0e88cd19827909a0753bdd8",
  "outputSha256": "2191c64715a896b21c516f099409c568dc642ad2b6851411234809f8955da976"
};

export function patchThreeMatrixCacheCopy( bytes ) {
 if (!(bytes instanceof Uint8Array) || sha256(bytes) !== THREE_MATRIX_CACHE_COPY_PATCH.inputSha256) {
  throw Error('THREE matrix cache copy refuses unknown upstream bytes');
 }
 let source = Buffer.from(bytes).toString('utf8');
 for (const width of [3, 4]) {
  const upload = `gl.uniformMatrix${width}fv( this.addr, false, this.uploadBuffer );`;
  const before = upload + '\n\n\t\tcopyArray( cache, elements );';
  const after = upload + '\n\n\t\tfor ( let i = 0, l = elements.length; i < l; i ++ ) cache[ i ] = elements[ i ];';
  if (source.split(before).length !== 2) {
   throw Error('THREE matrix cache copy requires one .elements replacement for matrix width ' + width);
  }
  source = source.replace(before, after);
 }
 const output = Buffer.from(source);
 if (sha256(output) !== THREE_MATRIX_CACHE_COPY_PATCH.outputSha256) {
  throw Error('THREE matrix cache copy output mismatch');
 }
 return output;
}

// Keep vector precedence while avoiding the numeric Color discriminator load.
export const THREE_V3F_COLOR_DISCRIMINATOR_PATCH = {
 id: 'three-0.180.0-v3f-color-discriminator-1',
 inputSha256: THREE_MATRIX_CACHE_COPY_PATCH.outputSha256,
 outputSha256: '358227e8a9050ced7e16a489f02488219f0d3a86a51ee018bdbd4e434b8cf146'
};

export function patchThreeV3fColorDiscriminator( bytes ) {
 const {inputSha256, outputSha256}=THREE_V3F_COLOR_DISCRIMINATOR_PATCH;
 if (!(bytes instanceof Uint8Array) || sha256(bytes) !== inputSha256) {
  throw Error('THREE V3f Color discriminator refuses unknown upstream bytes');
 }
 const source = Buffer.from(bytes).toString('utf8');
 const setter = /^function setValueV3f\( gl, v \) \{\n[\s\S]*?^\}/gm;
 const matches = [...source.matchAll(setter)];
 const before = 'else if ( v.r !== undefined )';
 const after = "else if ( 'r' in v )";
 if (matches.length !== 1 || matches[0][0].split(before).length !== 2) {
  throw Error('THREE V3f Color discriminator replacement count mismatch');
 }
 const output = Buffer.from(source.replace(setter, body => body.replace(before, after)));
 if (sha256(output) !== outputSha256) {
  throw Error('THREE V3f Color discriminator output mismatch');
 }
 return output;
}

export const THREE_V3F_RESIDUAL_PATCH = {
 id: "three-0.180.0-v3f-x-discriminator-composite-1",
 inputSha256: THREE_V3F_COLOR_DISCRIMINATOR_PATCH.outputSha256,
 outputSha256: "608c96b3e32694474cbe93af162ffffee6d3a0e890802d9e6338c23aab71a9c2"
};

export function patchThreeV3fResidual( bytes ) {
 const {inputSha256, outputSha256}=THREE_V3F_RESIDUAL_PATCH;
 if (!(bytes instanceof Uint8Array) || sha256(bytes) !== inputSha256) {
  throw Error('THREE V3f residual patch refuses unknown upstream bytes');
 }
 const source = Buffer.from(bytes).toString('utf8');
 const setter = /^function setValueV3f\( gl, v \) \{\n[\s\S]*?^\}/gm;
 const matches = [...source.matchAll(setter)];
 const before = "\tif ( v.x !== undefined ) {\n";
 const after = "\tif ( 'x' in v && v.x !== undefined ) {\n";
 if (matches.length !== 1 || matches[0][0].split(before).length !== 2) {
  throw Error('THREE V3f residual replacement count mismatch');
 }
 const output = Buffer.from(source.replace(setter, body => body.replace(before, after)));
 if (sha256(output) !== outputSha256) {
  throw Error('THREE V3f residual output mismatch');
 }
 return output;
}

export const THREE_PUSH_SHADOW_PATCH = {
 id: "three-0.180.0-shadow-list-append-1",
 inputSha256: THREE_V3F_RESIDUAL_PATCH.outputSha256,
 outputSha256: "ae3a15661dd6d55601120d1f2ff117dab0150af0e9eb88405ae9fac0e0461b0d"
};

export function patchThreePushShadow( bytes ) {
 const {inputSha256, outputSha256}=THREE_PUSH_SHADOW_PATCH;
 if (!(bytes instanceof Uint8Array) || sha256(bytes) !== inputSha256) {
  throw Error('THREE shadow list append refuses unknown upstream bytes');
 }
 const source = Buffer.from(bytes).toString('utf8');
 const before = "\t\tshadowsArray.push( shadowLight );";
 const after = "\t\tshadowsArray[ shadowsArray.length ] = shadowLight;";
 if (source.split(before).length !== 2) {
  throw Error('THREE shadow list append replacement count mismatch');
 }
 const output = Buffer.from(source.replace(before, after));
 if (sha256(output) !== outputSha256) {
  throw Error('THREE shadow list append output mismatch');
 }
 return output;
}

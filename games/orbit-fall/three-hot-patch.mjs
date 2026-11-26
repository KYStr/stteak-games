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

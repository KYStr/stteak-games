import {sha256} from './rapier-init-patch.mjs';
export const THREE_UNIFORM_PATCH={"id": "three-0.180.0-typed-uniform-uploads-3", "inputSha256": "c8211c69345d2e9949dc7a8ac969380497aa0600a5a8ac6a459c8cd02dd9cb8a", "outputSha256": "0eef2da0b52f29743f8f63ac536eb323835493054a4c65acb0e1c5caaefa4784"};
const before="class SingleUniform {\n\n\tconstructor( id, activeInfo, addr ) {\n\n\t\tthis.id = id;\n\t\tthis.addr = addr;\n\t\tthis.cache = [];",after="class SingleUniform {\n\n\tconstructor( id, activeInfo, addr ) {\n\n\t\tthis.id = id;\n\t\tthis.addr = addr;\n\t\t// Fixed double caches avoid boxing every animated uniform upload.\n\t\tconst widths = { 5126:1, 35664:2, 35665:3, 35666:4, 35674:4, 35675:9, 35676:16 };\n\t\tthis.uploadBuffer = widths[activeInfo.type] ? new Float32Array( widths[activeInfo.type] ) : null;\n\t\tthis.cache = widths[activeInfo.type] ? new Float64Array( widths[activeInfo.type] ).fill( NaN ) : [];";
export function patchThreeUniforms(bytes){
 if(!(bytes instanceof Uint8Array)||sha256(bytes)!==THREE_UNIFORM_PATCH.inputSha256)throw Error('THREE uniforms refuse unknown upstream bytes');
 let source=Buffer.from(bytes).toString('utf8');if(source.split(before).length!==2)throw Error('THREE uniforms require exact single replacement');
 source=source.replace(before,after);
 for(const [oldText,newText] of uploadReplacements){const count = oldText === 'flatten( v, this.size, 4 )' ? 2 : 1;if(source.split(oldText).length!==count+1)throw Error('THREE uniform upload requires exact replacement count: '+oldText);source=source.replaceAll(oldText,newText)}
 const vendor=Buffer.from(source);if(sha256(vendor)!==THREE_UNIFORM_PATCH.outputSha256)throw Error('THREE uniforms output mismatch');return vendor;
}

// Every replacement is guarded against the pinned upstream source. Buffers belong to
// the linked uniform and are recreated with the program after context restoration.
const uploadReplacements = [
 ['gl.uniform3f( this.addr, v.x, v.y, v.z );', 'const upload = this.uploadBuffer; upload[0] = v.x; upload[1] = v.y; upload[2] = v.z; gl.uniform3fv( this.addr, upload );'],
 ['gl.uniform3f( this.addr, v.r, v.g, v.b );', 'const upload = this.uploadBuffer; upload[0] = v.r; upload[1] = v.g; upload[2] = v.b; gl.uniform3fv( this.addr, upload );'],
 ['gl.uniform2f( this.addr, v.x, v.y );', 'const upload = this.uploadBuffer; upload[0] = v.x; upload[1] = v.y; gl.uniform2fv( this.addr, upload );'],
 ['gl.uniform4f( this.addr, v.x, v.y, v.z, v.w );', 'const upload = this.uploadBuffer; upload[0] = v.x; upload[1] = v.y; upload[2] = v.z; upload[3] = v.w; gl.uniform4fv( this.addr, upload );'],
 ...[2,3,4].flatMap(width => [
  [`gl.uniform${width}fv( this.addr, v );`, `this.uploadBuffer.set( v );\n\t\tgl.uniform${width}fv( this.addr, this.uploadBuffer );`],
  [`gl.uniformMatrix${width}fv( this.addr, false, v );`, `this.uploadBuffer.set( v );\n\t\tgl.uniformMatrix${width}fv( this.addr, false, this.uploadBuffer );`],
  [`mat${width}array.set( elements );`, 'this.uploadBuffer.set( elements );'],
  [`gl.uniformMatrix${width}fv( this.addr, false, mat${width}array );`, `gl.uniformMatrix${width}fv( this.addr, false, this.uploadBuffer );`]
 ]),
 ['this.size = activeInfo.size;', `this.size = activeInfo.size;
\t\tconst widths = { 5126:1, 35664:2, 35665:3, 35666:4, 35674:4, 35675:9, 35676:16 };
\t\tthis.uploadBuffer = widths[activeInfo.type] ? new Float32Array( activeInfo.size * widths[activeInfo.type] ) : null;`],
 ['class PureArrayUniform {', `// Numeric arrays (including NaN) and object arrays share preallocated storage.
function orbitFlattenUniform( array, target, nBlocks, blockSize ) {
 if ( ArrayBuffer.isView( array ) || typeof array[0] === 'number' ) {
  target.set( array );
 } else {
  for ( let i = 0; i < nBlocks; i ++ ) array[i].toArray( target, i * blockSize );
 }
 return target;
}
class PureArrayUniform {`],
 ...[2,3,4,9,16].map(width => [`flatten( v, this.size, ${width} )`, `orbitFlattenUniform( v, this.uploadBuffer, this.size, ${width} )`]),
 ['gl.uniform1fv( this.addr, v );', 'this.uploadBuffer.set( v ); gl.uniform1fv( this.addr, this.uploadBuffer );']
];

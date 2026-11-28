// Exact retained native return census: trace IDs may be absent on live nodes.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {readFileSync,writeFileSync} from 'node:fs';
export function retainedInventory(heap){
 const m=heap.snapshot.meta,nf=m.node_fields,ef=m.edge_fields,nt=m.node_types[0],et=m.edge_types[0],strings=heap.strings,nodes=heap.nodes,edges=heap.edges,starts=new Map(),roots=[];
 let at=0;
 for(let n=0;n<nodes.length;n+=nf.length){starts.set(n,at);const count=nodes[n+nf.indexOf('edge_count')];for(let i=0;i<count;i++,at+=ef.length){const type=et[edges[at+ef.indexOf('type')]];if(type==='context'&&strings[edges[at+ef.indexOf('name_or_index')]]==='retained')roots.push(edges[at+ef.indexOf('to_node')]);}}
 if(roots.length!==1)throw Error('Expected one diagnostic retained root');
 const root=roots[0],targets=new Set(),sizes=new Set();let bytes=0;
 at=starts.get(root);
 for(let i=0;i<nodes[root+nf.indexOf('edge_count')];i++,at+=ef.length){if(et[edges[at+ef.indexOf('type')]]!=='element')continue;const target=edges[at+ef.indexOf('to_node')];if(nt[nodes[target+nf.indexOf('type')]]!=='object'||strings[nodes[target+nf.indexOf('name')]]!=='Array')throw Error('Non-array retained return');if(targets.has(target))throw Error('Repeated native return identity');targets.add(target);const size=nodes[target+nf.indexOf('self_size')];sizes.add(size);bytes+=size;}
 return {distinctArrays:targets.size,bytes,selfSizes:[...sizes],method:'All element edges from the diagnostic retained array, including nodes with no allocation trace ID; no sampling extrapolation.'};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){const result=retainedInventory(JSON.parse(readFileSync(process.argv[2],'utf8')));assert.equal(result.distinctArrays,100000);assert.equal(result.bytes,1600000);assert.deepEqual(result.selfSizes,[16]);console.log(JSON.stringify(result));if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify(result,null,2));}

// Census primitive numeric returns through their actual tagged-array edges.
// Retention can force boxing of optimized scalar expressions. This is a native
// boundary witness, never a type reconstruction of previously collected samples.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export function retainedNumberCensus(heap,rootName='retainedNativeResults'){
 const m=heap.snapshot.meta,nf=m.node_fields,ef=m.edge_fields,ni=Object.fromEntries(nf.map((v,i)=>[v,i])),ei=Object.fromEntries(ef.map((v,i)=>[v,i])),starts=new Map(),roots=new Set();
 let edge=0;
 for(let at=0;at<heap.nodes.length;at+=nf.length){
  starts.set(at,edge);
  for(let i=0;i<heap.nodes[at+ni.edge_count];i++,edge+=ef.length){
   if(m.edge_types[0][heap.edges[edge+ei.type]]==='context'&&heap.strings[heap.edges[edge+ei.name_or_index]]===rootName)roots.add(heap.edges[edge+ei.to_node]);
  }
 }
 assert.equal(roots.size,1,'one tagged retention array root');
 const [root]=roots,identities=new Set(),groups=new Map();let elementEdges=0;
 for(let i=0,at=starts.get(root);i<heap.nodes[root+ni.edge_count];i++,at+=ef.length){
  if(m.edge_types[0][heap.edges[at+ei.type]]!=='element')continue;
  elementEdges++;const target=heap.edges[at+ei.to_node],type=m.node_types[0][heap.nodes[target+ni.type]],name=heap.strings[heap.nodes[target+ni.name]],selfSize=heap.nodes[target+ni.self_size];
  assert.equal(type,'number','all retained results must be numbers');
  const key=JSON.stringify([type,name,selfSize]);let row=groups.get(key);if(!row)groups.set(key,row={type,name,selfSize,edges:0,distinctNodes:0,bytes:0,examples:[]});row.edges++;
  if(!identities.has(target)){identities.add(target);row.distinctNodes++;row.bytes+=selfSize;if(row.examples.length<3)row.examples.push({id:heap.nodes[target+ni.id],edge:heap.edges[at+ei.name_or_index]});}
 }
 return {rootName,elementEdges,distinctNodes:identities.size,types:[...groups.values()],method:'Every element edge from the tagged retention array; distinct target IDs and self sizes, including nodes with absent allocation trace IDs.',limitation:'Retention is diagnostic and can force scalar boxing; these nodes do not identify old collected samples.'};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const result=retainedNumberCensus(JSON.parse(await readFile(process.argv[2],'utf8')),process.argv[4]);
 if(process.argv[3])await writeFile(process.argv[3],JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}

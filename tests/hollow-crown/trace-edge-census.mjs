// Exact live heap-edge census joined to allocation traces. Live nodes can have
// absent trace IDs too: tracking totals minus joined nodes are NOT a dead-object
// census. Never infer unjoined types from sizes, neighbours, or call stacks.
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export function traceEdgeCensus(heap,functions=['tickFrame','writeUpdateElapsed','writeRenderElapsed','updatePlayer']){
 const {meta}=heap.snapshot,nf=meta.node_fields,ef=meta.edge_fields,tf=meta.trace_node_fields,ff=meta.trace_function_info_fields;
 const ni=Object.fromEntries(nf.map((name,i)=>[name,i])),ei=Object.fromEntries(ef.map((name,i)=>[name,i])),traces=new Map(),incoming=new Map();
 function walk(rows,parent=[]){for(let at=0;at<rows.length;at+=tf.length){
  const field=name=>rows[at+tf.indexOf(name)],offset=field('function_info_index')*ff.length,info=name=>heap.trace_function_infos[offset+ff.indexOf(name)];
  const frame={function:heap.strings[info('name')],url:heap.strings[info('script_name')],line:info('line'),column:info('column')},stack=[...parent,frame];
  traces.set(field('id'),{id:field('id'),count:field('count'),bytes:field('size'),stack,nodes:[]});walk(field('children'),stack);
 }}walk(heap.trace_tree||[]);
 let edge=0;
 for(let at=0;at<heap.nodes.length;at+=nf.length){
  const trace=traces.get(heap.nodes[at+ni.trace_node_id]);if(trace)trace.nodes.push(at);
  for(let i=0;i<heap.nodes[at+ni.edge_count];i++,edge+=ef.length){
   const target=heap.edges[edge+ei.to_node],type=meta.edge_types[0][heap.edges[edge+ei.type]],key=heap.edges[edge+ei.name_or_index];
   let parents=incoming.get(target);if(!parents)incoming.set(target,parents=[]);
   parents.push({fromId:heap.nodes[at+ni.id],fromType:meta.node_types[0][heap.nodes[at+ni.type]],fromName:heap.strings[heap.nodes[at+ni.name]],edgeType:type,edge:type==='element'||type==='hidden'?key:heap.strings[key]});
  }
 }
 return functions.map(fn=>{
  const sites=[...traces.values()].filter(trace=>trace.stack.at(-1)?.function===fn).map(trace=>{
   const types=new Map();let liveBytes=0;
   for(const at of trace.nodes){
    const type=meta.node_types[0][heap.nodes[at+ni.type]],name=heap.strings[heap.nodes[at+ni.name]],size=heap.nodes[at+ni.self_size],key=JSON.stringify([type,name,size]);
    let group=types.get(key);if(!group)types.set(key,group={type,name,selfSize:size,count:0,bytes:0,examples:[]});group.count++;group.bytes+=size;liveBytes+=size;
    if(group.examples.length<3)group.examples.push({id:heap.nodes[at+ni.id],incoming:incoming.get(at)||[]});
   }
   return {traceId:trace.id,stack:trace.stack,trackedCount:trace.count,trackedBytes:trace.bytes,liveCount:trace.nodes.length,liveBytes,missingCount:trace.count-trace.nodes.length,missingBytes:trace.bytes-liveBytes,missingMeaning:'Unjoined tracking totals, not a dead-object count; live nodes can lack trace IDs.',liveTypes:[...types.values()],missingAllocatorType:'unresolved: no trace-to-node join; may include collected objects and live nodes without trace IDs'};
  });
  return {function:fn,trackedCount:sites.reduce((n,s)=>n+s.trackedCount,0),trackedBytes:sites.reduce((n,s)=>n+s.trackedBytes,0),liveCount:sites.reduce((n,s)=>n+s.liveCount,0),liveBytes:sites.reduce((n,s)=>n+s.liveBytes,0),missingCount:sites.reduce((n,s)=>n+s.missingCount,0),missingBytes:sites.reduce((n,s)=>n+s.missingBytes,0),sites};
 });
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const result={method:'All live nodes with matching trace_node_id, incoming edges and exact self sizes. Missing totals are unjoined, not necessarily dead: live nodes may lack trace IDs. No sampled-byte extrapolation.',leaves:traceEdgeCensus(JSON.parse(await readFile(process.argv[2],'utf8')))};
 if(process.argv[3])await writeFile(process.argv[3],JSON.stringify(result,null,2));
 console.log(JSON.stringify(result));
}

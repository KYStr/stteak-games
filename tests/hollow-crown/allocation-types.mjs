// Allocation sampling contains stacks, never object types. Allocation tracking
// joins surviving heap nodes to allocation traces; collected objects stay unknown.
export function allocationTypes(heap,{applicationFunctions=[]}={}){
 const meta=heap.snapshot.meta,nf=meta.node_fields,tf=meta.trace_node_fields,ff=meta.trace_function_info_fields;
 const traces=new Map(),groups=new Map(),strings=heap.strings;
 function visit(nodes,parent=[]){
  for(let at=0;at<nodes.length;at+=tf.length){
   const field=name=>nodes[at+tf.indexOf(name)],offset=field('function_info_index')*ff.length;
   const value=name=>heap.trace_function_infos[offset+ff.indexOf(name)];
   const frame={function:strings[value('name')],url:strings[value('script_name')],line:value('line'),column:value('column')},stack=[...parent,frame];
   traces.set(field('id'),stack);visit(field('children'),stack);
  }
 }
 visit(heap.trace_tree||[]);
 for(let at=0;at<heap.nodes.length;at+=nf.length){
  const value=name=>heap.nodes[at+nf.indexOf(name)],traceId=value('trace_node_id');if(!traceId)continue;
  const stack=traces.get(traceId)||[],leaf=stack.at(-1),type=meta.node_types[0][value('type')],name=strings[value('name')];
  // Application ancestry does not make native wrappers application-created.
  const ownership=/\/games\/hollow-crown\/(?!vendor\/)/.test(leaf?.url||'')?'application leaf':!leaf?.url&&applicationFunctions.includes(leaf?.function)?'application leaf (isolated production copy)':'unresolved/native or diagnostic';
  const key=JSON.stringify([traceId,type,name]),row=groups.get(key)||{traceId,type,name,ownership,count:0,bytes:0,stack};
  row.count++;row.bytes+=value('self_size');groups.set(key,row);
 }
 return [...groups.values()].sort((a,b)=>b.bytes-a.bytes);
}

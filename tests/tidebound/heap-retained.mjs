import {writeFile,readFile} from 'node:fs/promises';
export async function deadline(promise,label,ms=30000){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>timer=setTimeout(()=>reject(Error(`${label} exceeded ${ms}ms`)),ms))]);}finally{clearTimeout(timer);}}
export const sendCDP=(cdp,method,params={})=>deadline(cdp.send(method,params),method);
export async function retainedSnapshot(cdp,filename){
 const chunks=[],append=({chunk})=>chunks.push(chunk);cdp.on('HeapProfiler.addHeapSnapshotChunk',append);
 try{await sendCDP(cdp,'HeapProfiler.takeHeapSnapshot',{reportProgress:false});}
 finally{cdp.off('HeapProfiler.addHeapSnapshotChunk',append);}
 const raw=chunks.join('');await writeFile(filename,raw);return snapshotTotals(JSON.parse(raw));
}
export function snapshotTotals(h){const fields=h.snapshot.meta.node_fields,w=fields.length,self=fields.indexOf('self_size');let retainedBytes=0;for(let i=self;i<h.nodes.length;i+=w)retainedBytes+=h.nodes[i];return{retainedBytes,nodeCount:h.nodes.length/w,method:'sum of live snapshot node self_size; not sum of overlapping dominator retained sizes'};}
// Cooper/Harvey/Kennedy immediate dominators over the snapshot strong-edge graph.
// Weak edges do not establish reachability; shortcut edges are included.
export function dominators(h){
 const nf=h.snapshot.meta.node_fields,ef=h.snapshot.meta.edge_fields,nw=nf.length,ew=ef.length,n=h.nodes.length/nw;
 const ni=k=>nf.indexOf(k),ei=k=>ef.indexOf(k),edgeTypes=h.snapshot.meta.edge_types[ei('type')];
 const offsets=new Uint32Array(n+1),targets=[],counts=new Uint32Array(n);
 let edge=0;for(let i=0;i<n;i++){offsets[i]=targets.length;const end=edge+h.nodes[i*nw+ni('edge_count')]*ew;for(;edge<end;edge+=ew){if(edgeTypes[h.edges[edge+ei('type')]]==='weak')continue;const to=h.edges[edge+ei('to_node')]/nw;targets.push(to);counts[to]++;}}offsets[n]=targets.length;
 const predOffsets=new Uint32Array(n+1);for(let i=0;i<n;i++)predOffsets[i+1]=predOffsets[i]+counts[i];
 const pred=new Uint32Array(targets.length),cursor=predOffsets.slice();for(let i=0;i<n;i++)for(let j=offsets[i];j<offsets[i+1];j++)pred[cursor[targets[j]]++]=i;
 const seen=new Uint8Array(n),post=[],stack=[0],next=[offsets[0]];seen[0]=1;
 while(stack.length){const k=stack.length-1,v=stack[k];if(next[k]<offsets[v+1]){const to=targets[next[k]++];if(!seen[to]){seen[to]=1;stack.push(to);next.push(offsets[to]);}}else{post.push(v);stack.pop();next.pop();}}
 const rpo=post.reverse(),rank=new Int32Array(n).fill(-1),idom=new Int32Array(n).fill(-1);rpo.forEach((v,i)=>rank[v]=i);idom[0]=0;
 function intersect(a,b){while(a!==b){while(rank[a]>rank[b])a=idom[a];while(rank[b]>rank[a])b=idom[b];}return a;}
 let changed=true;while(changed){changed=false;for(let k=1;k<rpo.length;k++){const v=rpo[k];let parent=-1;for(let j=predOffsets[v];j<predOffsets[v+1];j++){const p=pred[j];if(idom[p]>=0)parent=parent<0?p:intersect(parent,p);}if(idom[v]!==parent){idom[v]=parent;changed=true;}}}
 const retained=new Float64Array(n);for(let i=0;i<n;i++)retained[i]=h.nodes[i*nw+ni('self_size')];for(let k=rpo.length-1;k>0;k--){const v=rpo[k];retained[idom[v]]+=retained[v];}
 const nodes=new Map();for(let i=0;i<n;i++){const base=i*nw,parent=idom[i],name=h.strings[h.nodes[base+ni('name')]];nodes.set(h.nodes[base+ni('id')],{id:h.nodes[base+ni('id')],name,type:h.snapshot.meta.node_types[ni('type')][h.nodes[base+ni('type')]],selfBytes:h.nodes[base+ni('self_size')],retainedBytes:retained[i],dominatorId:parent<0?null:h.nodes[parent*nw+ni('id')],dominatorName:parent<0?null:h.strings[h.nodes[parent*nw+ni('name')]]});}
 return nodes;
}
export async function retainedDiff(beforeFile,afterFile){
 const before=dominators(JSON.parse(await readFile(beforeFile,'utf8'))),after=dominators(JSON.parse(await readFile(afterFile,'utf8'))),groups=new Map(),owners=[];
 let addedBytes=0,removedBytes=0;for(const [id,v] of after){const prev=before.get(id),delta=v.retainedBytes-(prev?.retainedBytes||0);if(delta>0&&v.type!=='synthetic')owners.push({...v,beforeRetainedBytes:prev?.retainedBytes||0,retainedDelta:delta,added:!prev});if(!prev){addedBytes+=v.selfBytes;const key=v.type+':'+v.name;const g=groups.get(key)||{type:v.type,name:v.name,addedCount:0,addedSelfBytes:0};g.addedCount++;g.addedSelfBytes+=v.selfBytes;groups.set(key,g);}}
 for(const [id,v]of before)if(!after.has(id))removedBytes+=v.selfBytes;
 return{method:'node IDs and strong-edge immediate dominators (weak edges excluded, shortcut edges included); overlapping owner deltas must not be summed',addedBytes,removedBytes,netBytes:addedBytes-removedBytes,topAddedClasses:[...groups.values()].sort((a,b)=>b.addedSelfBytes-a.addedSelfBytes).slice(0,40),topRetainedOwners:owners.sort((a,b)=>b.retainedDelta-a.retainedDelta).slice(0,40),attribution:'Owner names are diagnostic; no game leak attribution without retaining-path evidence'};
}
export function windowViolations(before,after,duration){
 const violations=[];if(duration<180000)violations.push('active run shorter than 180 seconds');
 if(before.retained.status||after.retained.status)violations.push('retained snapshot MISSING');
 if(!(after.retained.retainedBytes/before.retained.retainedBytes-1<.1))violations.push('retained heap growth >=10%');
 for(const key of ['raf','listeners'])if(after[key]>before[key])violations.push(`${key} increased`);
 if(before.raf!==1||after.raf!==1)violations.push('expected one game RAF at both endpoints');
 for(const key of ['geometries','textures'])if(after.renderer[key]>before.renderer[key])violations.push(`${key} increased`);
 if(after.nodes-before.nodes>=80)violations.push('DOM nodes grew by >=80');
 if(after.renderer.sceneMeshes!==before.renderer.sceneMeshes)violations.push('scene mesh count changed');
 return violations;
}

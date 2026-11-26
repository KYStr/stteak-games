import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {patchThreeUniforms} from '../../games/orbit-fall/three-uniform-patch.mjs';
import {patchThreeHot} from '../../games/orbit-fall/three-hot-patch.mjs';
const raw=await readFile(new URL('../../assets/games/orbit-fall/vendor-sources/three-0.180.0.module.js',import.meta.url),'utf8');
const source=patchThreeHot(patchThreeUniforms(Buffer.from(raw))).toString();
function functionText(s,name){const start=s.indexOf('function '+name+'(');assert.ok(start>=0);let at=s.indexOf('{',start),depth=1;for(at++;depth;at++){if(s[at]==='{')depth++;if(s[at]==='}')depth--}return s.slice(start,at)}
test('guarded depth comparators preserve all finite sorting and tie branches',()=>{
 const items=[];let id=0;for(const z of [-100,-.1,-0,0,.01,1,100,Number.MAX_VALUE,-Number.MAX_VALUE])for(const groupOrder of [0,1])for(const renderOrder of [0,1])for(const materialId of [0,1])items.push({id:id++,z,groupOrder,renderOrder,material:{id:materialId}});
 for(const name of ['painterSortStable','reversePainterSortStable']){const old=vm.runInNewContext('('+functionText(raw,name)+')'),next=vm.runInNewContext('('+functionText(source,name)+')');assert.deepEqual([...items].sort(next).map(x=>x.id),[...items].sort(old).map(x=>x.id));for(const a of items)for(const b of items)assert.equal(Math.sign(next(a,b)),Math.sign(old(a,b)))}
});
test('numeric V3 buffers preserve values, NaN, array inputs, double changes and recreation',()=>{
 const start=source.indexOf('class SingleUniform'),end=source.indexOf('class PureArrayUniform',start);const box=vm.createContext({getSingularSetter:()=>()=>{}});
 vm.runInContext(['arraysEqual','copyArray','setValueV3f'].map(n=>functionText(source,n)).join('\n')+source.slice(start,end)+';globalThis.Uniform=SingleUniform',box);
 for(let restore=0;restore<2;restore++){
 const u=new box.Uniform('x',{type:35665},restore),buffer=u.uploadBuffer,calls=[],gl={uniform3fv:(addr,v)=>calls.push({addr,values:[...v]})};
 assert.ok([...u.cache].every(Number.isNaN));
 for(const v of [{x:0,y:0,z:0},{r:.1,g:.2,b:.3},new Float32Array([.4,.5,.6])]){const before=calls.length;box.setValueV3f.call(u,gl,v);assert.equal(calls.length,before+1);box.setValueV3f.call(u,gl,v);assert.equal(calls.length,before+1);assert.equal(u.uploadBuffer,buffer);assert.deepEqual(calls.at(-1).values,[...new Float32Array(v.x!==undefined?[v.x,v.y,v.z]:v.r!==undefined?[v.r,v.g,v.b]:v)])}
 const v={x:.1,y:.2,z:.3};box.setValueV3f.call(u,gl,v);const count=calls.length;v.x+=1e-12;box.setValueV3f.call(u,gl,v);assert.equal(calls.length,count+1);assert.equal(u.cache[0],v.x);box.setValueV3f.call(u,gl,{x:NaN,y:0,z:0});assert.ok(Number.isNaN(calls.at(-1).values[0]));
 }
});
test('internal winding cache tracks negative scales and mutations without changing Matrix4 API',async()=>{
 const {Matrix4}=await import('../../public/games/orbit-fall/vendor/three.core.js');const box=vm.createContext({});vm.runInContext('const orbitDeterminants=new WeakMap();'+functionText(source,'orbitDeterminantIsNegative')+functionText(source,'orbitNegativeDeterminant'),box);
 const matrix=new Matrix4();matrix.orbitCacheWinding=true;let calls=0;const native=matrix.determinant;matrix.determinant=function(){calls++;return native.call(this)};
 for(const scale of [1,-1,-1,2,0,-2]){matrix.makeScale(scale,2,3);assert.equal(box.orbitNegativeDeterminant(matrix),native.call(matrix)<0);const count=calls;assert.equal(box.orbitNegativeDeterminant(matrix),native.call(matrix)<0);assert.equal(calls,count)}
 assert.equal(new Matrix4().makeScale(-2,3,4).determinant(),-24);assert.equal(calls,0,'Opted-in path returns a boolean without public numeric determinant calls');
 for(let n=0;n<200;n++){matrix.fromArray(Array.from({length:16},(_,i)=>Math.sin(n*17+i*11)*10));assert.equal(box.orbitNegativeDeterminant(matrix),native.call(matrix)<0)}
 const custom=new Matrix4();custom.determinant=()=>-1;assert.equal(box.orbitNegativeDeterminant(custom),true,'Non-opted-in public overrides retain their renderer semantics');
});
test('cached renderer frustum matches public frustum for changed projections and reversed depth',async()=>{
 const {Frustum,Matrix4,WebGLCoordinateSystem}=await import('../../public/games/orbit-fall/vendor/three.core.js');
 const start=source.indexOf('let orbitFrustumChanged ='),end=source.indexOf('_localClippingEnabled =',start);
 const box=vm.createContext({_frustum:new Frustum(),_projScreenMatrix:new Matrix4(),WebGLCoordinateSystem,camera:{reversedDepth:false}});
 vm.runInContext('const orbitFrustumElements=new Float64Array(16).fill(NaN);let orbitReversedDepth;function update(){'+source.slice(start,end)+'}',box);
 let calls=0;const native=box._frustum.setFromProjectionMatrix;box._frustum.setFromProjectionMatrix=function(...args){calls++;return native.apply(this,args)};
 for(const reversedDepth of [false,true,false])for(const near of [.1,.2]){
  box.camera.reversedDepth=reversedDepth;box._projScreenMatrix.makePerspective(-.1,.1,.1,-.1,near,300,WebGLCoordinateSystem,reversedDepth);box.update();const count=calls;box.update();assert.equal(calls,count);
  const expected=new Frustum().setFromProjectionMatrix(box._projScreenMatrix,WebGLCoordinateSystem,reversedDepth);assert.deepEqual(box._frustum.planes.map(p=>p.toArray? p.toArray():[p.normal.x,p.normal.y,p.normal.z,p.constant]),expected.planes.map(p=>[p.normal.x,p.normal.y,p.normal.z,p.constant]));
 }
});

test('all float vector/matrix setters upload typed scratch with double cache precision',()=>{
 const start=source.indexOf('class SingleUniform'),end=source.indexOf('// Numeric arrays',start);
 const names=['arraysEqual','copyArray',...['V2f','V3f','V4f','M2','M3','M4'].map(n=>'setValue'+n)];
 const box=vm.createContext({getSingularSetter:()=>()=>{}});
 vm.runInContext(names.map(n=>functionText(source,n)).join('\n')+source.slice(start,end)+';globalThis.Uniform=SingleUniform',box);
 for(const [name,type,width,method] of [['V2f',35664,2,'uniform2fv'],['V3f',35665,3,'uniform3fv'],['V4f',35666,4,'uniform4fv'],['M2',35674,4,'uniformMatrix2fv'],['M3',35675,9,'uniformMatrix3fv'],['M4',35676,16,'uniformMatrix4fv']]){
  let previous;
  for(let restore=0;restore<2;restore++){
   const u=new box.Uniform(name,{type},restore),buffer=u.uploadBuffer,calls=[];
   assert.notEqual(buffer,previous);previous=buffer;
   const gl={[method]:(addr,...args)=>{if(name[0]==='M')assert.equal(args.shift(),false);const data=args[0];assert.equal(Object.prototype.toString.call(data),'[object Float32Array]');assert.equal(data,buffer);calls.push({addr,values:[...data]})}};
   const forms=name[0]==='M'?['flat','typed','object']:['flat','typed','object',...(width===3?['color']:[])];
   for(const form of forms){
    const values=Array.from({length:width},(_,i)=>(i+1)/10+forms.indexOf(form));
    const wrap=()=>form==='flat'?values:form==='typed'?new Float32Array(values):form==='object'?(name[0]==='M'?{elements:values}:Object.fromEntries(['x','y','z','w'].slice(0,width).map((key,i)=>[key,values[i]]))):{r:values[0],g:values[1],b:values[2]};
    const v=wrap(),count=calls.length;box['setValue'+name].call(u,gl,v);assert.equal(calls.length,count+1);assert.deepEqual(calls.at(-1).values,[...new Float32Array(values)]);box['setValue'+name].call(u,gl,v);assert.equal(calls.length,count+1);
    if(form==='flat'||form==='object'&&name[0]==='M'){values[0]+=1e-12;box['setValue'+name].call(u,gl,v);assert.equal(calls.length,count+2);assert.equal(u.cache[0],values[0]);}
   }
   const nan=Array(width).fill(0);nan[0]=NaN;box['setValue'+name].call(u,gl,nan);assert.ok(Number.isNaN(calls.at(-1).values[0]));assert.equal(u.uploadBuffer,buffer);
  }
 }
});

test('float uniform arrays reuse per-program typed storage for numeric and object input',()=>{
 const start=source.indexOf('class PureArrayUniform'),end=source.indexOf('class StructuredUniform',start);
 const names=['orbitFlattenUniform','setValueV1fArray',...['V2f','V3f','V4f','M2','M3','M4'].map(n=>'setValue'+n+'Array')];
 const box=vm.createContext({getPureArraySetter:()=>()=>{}});
 vm.runInContext(names.map(n=>functionText(source,n)).join('\n')+source.slice(start,end)+';globalThis.Uniform=PureArrayUniform',box);
 for(const [name,type,width,method] of [['V1f',5126,1,'uniform1fv'],['V2f',35664,2,'uniform2fv'],['V3f',35665,3,'uniform3fv'],['V4f',35666,4,'uniform4fv'],['M2',35674,4,'uniformMatrix2fv'],['M3',35675,9,'uniformMatrix3fv'],['M4',35676,16,'uniformMatrix4fv']]){
  const u=new box.Uniform(name,{type,size:2},1),buffer=u.uploadBuffer;
  const other=new box.Uniform(name,{type,size:2},2);assert.notEqual(other.uploadBuffer,buffer);
  let last,calls=0;const gl={[method]:(addr,...args)=>{if(name[0]==='M')assert.equal(args.shift(),false);assert.equal(args[0],buffer);assert.equal(Object.prototype.toString.call(args[0]),'[object Float32Array]');last=[...args[0]];calls++}};
  for(let frame=0;frame<4;frame++){
   const values=Array.from({length:width*2},(_,i)=>(frame+i)/7);if(frame===2)values[0]=NaN;
   const objects=[0,1].map(block=>({toArray:(target,offset)=>{for(let i=0;i<width;i++)target[offset+i]=values[block*width+i]}}));
   const inputs=[values,new Float32Array(values),...(width>1?[objects]:[])];
   for(const input of inputs){box['setValue'+name+'Array'].call(u,gl,input);assert.deepEqual(last,[...new Float32Array(values)]);assert.equal(u.uploadBuffer,buffer)}
  }
  assert.equal(calls,width>1?12:8);
 }
});

test('instanced room meshes share one clone per source and never regular materials',async()=>{
 const {createRoomKit,disposeObject,disposeAssetLibrary}=await import('../../public/games/orbit-fall/models.js');
 const rooms=['airlock','maintenance','habitat','core'].map(createRoomKit),regular=new Set(),instanced=new Map();
 for(const room of rooms)room.traverse(o=>{if(o.isInstancedMesh){assert.ok(o.material);const prior=instanced.get(o.material.name);if(prior)assert.equal(o.material,prior);instanced.set(o.material.name,o.material)}else if(o.isMesh)regular.add(o.material)});
 assert.deepEqual([...instanced.keys()].sort(),['amber','dark','hull','joint','trim']);
 for(const material of instanced.values()){
  assert.equal(regular.has(material),false);
  const original=[...regular].find(m=>m.name===material.name);assert.ok(original);assert.equal(material.color.getHex(),original.color.getHex());assert.equal(material.metalness,original.metalness);assert.equal(material.roughness,original.roughness);
 }
 let disposed=0;for(const m of instanced.values())m.addEventListener('dispose',()=>disposed++);
 for(const room of rooms)disposeObject(room);assert.equal(disposed,0,'Room disposal retains cached materials');
 disposeAssetLibrary();assert.equal(disposed,instanced.size,'Library disposes each cached clone once');
 const next=createRoomKit();next.traverse(o=>{if(o.isInstancedMesh)assert.notEqual(o.material,instanced.get(o.material.name))});disposeObject(next);disposeAssetLibrary();
});

test('loaded and fallback astronaut skinning materials stay separate, shared and disposed once',async()=>{
 const {createAstronaut,loadAssetLibrary,disposeObject,disposeAssetLibrary}=await import('../../public/games/orbit-fall/models.js');
 const check=()=>{
  const suits=[createAstronaut(),createAstronaut()],regular=new Set(),skinned=new Set();
  for(const suit of suits)suit.traverse(o=>{if(o.isSkinnedMesh)skinned.add(o.material);else if(o.isMesh)regular.add(o.material)});
  assert.equal(skinned.size,1,'All garments share one cached clone');
  const [skin]=skinned;assert.equal(regular.has(skin),false);
  const original=[...regular].find(m=>m.name===skin.name);assert.ok(original);
  assert.equal(skin.color.getHex(),original.color.getHex());assert.equal(skin.metalness,original.metalness);assert.equal(skin.roughness,original.roughness);
  let disposed=0;skin.addEventListener('dispose',()=>disposed++);
  for(const suit of suits)disposeObject(suit);assert.equal(disposed,0);
  disposeAssetLibrary();assert.equal(disposed,1,'Clone is disposed once even when also retained by a template');
  return skin;
 };
 const fallback=check();
 const originalFetch=globalThis.fetch,originalProgress=globalThis.ProgressEvent;
 globalThis.ProgressEvent=class {constructor(type,values){Object.assign(this,values)}};
 globalThis.fetch=async request=>new Response(await readFile(new URL(typeof request==='string'?request:request.url)));
 try{
  const result=await loadAssetLibrary();assert.deepEqual(result.failed,[]);assert.equal(result.loaded,18);
  const loaded=check();assert.notEqual(loaded,fallback);
  assert.deepEqual((await loadAssetLibrary()).failed,[]);assert.notEqual(check(),loaded,'Reload receives fresh clones');
 }finally{globalThis.fetch=originalFetch;if(originalProgress===undefined)delete globalThis.ProgressEvent;else globalThis.ProgressEvent=originalProgress;disposeAssetLibrary()}
});

test('vendor metadata and distribution match guarded patches and reject unknown input',async()=>{
 const {createHash}=await import('node:crypto'),hash=b=>createHash('sha256').update(b).digest('hex');
 const {THREE_UNIFORM_PATCH}=await import('../../games/orbit-fall/three-uniform-patch.mjs'),{THREE_HOT_PATCH}=await import('../../games/orbit-fall/three-hot-patch.mjs');
 const metadata=JSON.parse(await readFile(new URL('../../assets/games/orbit-fall/vendor-sources/allocation-patches.json',import.meta.url),'utf8'));
 assert.deepEqual(metadata.three,THREE_UNIFORM_PATCH);assert.deepEqual(metadata.threeHot,THREE_HOT_PATCH);
 assert.equal(hash(await readFile(new URL('../../public/games/orbit-fall/vendor/three.module.js',import.meta.url))),metadata.threePublicDistributionSha256);
 const changed=Buffer.from(raw);changed[0]^=1;assert.throws(()=>patchThreeUniforms(changed),/unknown upstream/);assert.throws(()=>patchThreeHot(Buffer.from(raw)),/unknown upstream/);
});

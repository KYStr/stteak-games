import test from 'node:test';
import assert from 'node:assert/strict';
import {assertRecurringAllocations} from './allocation-attribution.mjs';
const sample=(site,contract=null)=>({frames:900,steps:900,sites:{[site]:32768},siteSamples:{[site]:2},siteContracts:{[site]:contract}});
test('recurring browser gate rejects test-only controls and numeric/native samples without mechanism evidence',()=>{
 for(const site of ['qa-negative-control.js:1:qaAllocate','scene.js:881:updateCourse','main.js:865:tick'])
  assert.throws(()=>assertRecurringAllocations([sample(site)]),/Recurring application allocation/);
 assertRecurringAllocations([{frames:900,steps:900,sites:{},siteSamples:{},siteContracts:{}}]);
});
test('display cache exemption is confined to the exact guarded construction line',()=>{
 const contract={cachedDisplayStrings:true,guardedAllocationLines:[1258],mappedLine:1258};
 assertRecurringAllocations([sample('scene.js:1258:updateLabels',contract)]);
 assert.throws(()=>assertRecurringAllocations([sample('scene.js:1212:updateLabels',{...contract,mappedLine:1212})]),/Recurring application allocation/);
});

test('audio voice allocations need a discrete event contract and observed beat/event deltas',()=>{
 const w=sample('audio.js:55:tone',{discreteAudioOnly:true,mappedLine:55});
 assert.throws(()=>assertRecurringAllocations([{...w,musicBeats:0,audioEvents:0}]));
 assertRecurringAllocations([{...w,musicBeats:18,audioEvents:0}]);
 assert.throws(()=>assertRecurringAllocations([{...w,musicBeats:18,siteContracts:{}}]));
});

test('empty-URL built-ins stay native and only explicit QA URLs are instrumentation',async()=>{
 const {mkdtemp,rm}=await import('node:fs/promises');
 const {allocationMapper}=await import('./allocation-attribution.mjs');
 const out=await mkdtemp('/tmp/aetherwake-attribution-');
 try {
  const map=await allocationMapper(out);
  const names=['join','sort','reduce','(V8 API)','(IDLE_EXTERNAL)'];
  const children=names.map((functionName,id)=>({id:id+1,callFrame:{functionName,url:'',lineNumber:0,columnNumber:0},selfSize:1024,children:[]}));
  children.push({id:6,callFrame:{functionName:'observer',url:'aetherwake-qa:browser-instrumentation',lineNumber:0,columnNumber:0},selfSize:2048,children:[]});
  const result=map({profile:{head:{id:0,callFrame:{functionName:'(root)',url:'',lineNumber:0,columnNumber:0},selfSize:0,children},samples:[]},steps:1,frames:1,durationMs:1000});
  assert.deepEqual(result.totals,{application:0,three:0,instrumentation:2048,engine:5120});
  assert.equal(result.profile.head.children.length,6,'Raw tree is preserved');
 } finally {await rm(out,{recursive:true,force:true});}
});

test('native self bytes retain their raw category and still gate their application caller',async()=>{
 const {mkdtemp,rm}=await import('node:fs/promises');const {allocationMapper}=await import('./allocation-attribution.mjs');
 const out=await mkdtemp('/tmp/aetherwake-native-caller-');
 try {
  const map=await allocationMapper(out,{testOnlySources:['qa-caller.js']});
  const native={id:2,callFrame:{functionName:'join',url:'',lineNumber:0,columnNumber:0},selfSize:8192,children:[]};
  const caller={id:1,callFrame:{functionName:'hot',url:'http://example.test/qa-caller.js',lineNumber:0,columnNumber:0},selfSize:0,children:[native]};
  const sample=map({profile:{head:caller,samples:[{nodeId:2},{nodeId:2}]},steps:100,frames:100,durationMs:1000});
  assert.equal(sample.totals.engine,8192);assert.equal(sample.totals.application,0);
  assert.equal(Object.values(sample.nativeCallerSites)[0],8192);
  assert.throws(()=>assertRecurringAllocations([sample]),/Recurring application allocation/);
 }finally{await rm(out,{recursive:true,force:true});}
});

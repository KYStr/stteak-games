import test from 'node:test';
import assert from 'node:assert/strict';
import {measureMovement,assertBudget} from '../../moss-and-moon/performance.mjs';
function slowPage() {
 let time=0,frame=0,held=null;
 const world={activeRenderedFrames:0,position:[0,0,0],drawCalls:50,triangles:1000,dpr:1,textureBytesBound:1024};
 return {now:()=>time,held:()=>held,page:{
  locator:()=>({focus:async()=>{}}),viewportSize:()=>({width:1920,height:1080}),
  keyboard:{down:async key=>{held=key;},up:async()=>{held=null;},press:async()=>{}},
  waitForTimeout:async ms=>{time+=ms;},
  evaluate:async(_fn,since)=>{
   if(since===undefined)return {world};
   // One rendered frame per command models a very slow software renderer.
   frame++;return {world:{...world,activeRenderedFrames:frame,samples:[{sequence:frame,rafMs:1200,completionMs:1200,submitMs:1000,updateMs:frame===1?20:.2}]}};
  }
 }};
}
test('movement collection extends its duration to obtain actual frames and retains every outlier',async()=>{
 const mock=slowPage();
 const result=await measureMovement(mock.page,2000,{minFrames:120,maxMs:180000,now:mock.now});
 assert.equal(result.collection.complete,true);assert.ok(result.samples.length>=120);
 assert.ok(result.durationMs>2000);assert.equal(result.samples[0].updateMs,20);
 assert.equal(result.samples.filter(s=>s.updateMs===20).length,1);
 assert.equal(mock.held(),null);assertBudget(result,'slow renderer');
});
test('a starved collection is explicitly nonpassing at its finite charged deadline',async()=>{
 const mock=slowPage();
 const result=await measureMovement(mock.page,2000,{minFrames:120,maxMs:5000,now:mock.now});
 assert.equal(result.collection.complete,false);assert.ok(result.collection.budget.chargedMs>=5000);
 assert.ok(result.samples.length>0);assert.equal(mock.held(),null);
 assert.throws(()=>assertBudget(result,'starved renderer'),/collection budget exhausted/);
});

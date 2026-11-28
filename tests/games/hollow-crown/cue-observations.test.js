import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {startTutorial,step} from '../../../public/games/hollow-crown/rules.js';
import {observeTutorialCue} from '../../hollow-crown/cue-observations.mjs';
function fixture({engage=false,state}={}){
 let frame,timer,mutation,disconnected=0;const keys=[],run=state||{tutorial:{step:3},player:{x:0,z:4},enemies:[{type:'soldier',hp:12,x:3,z:0}]};const cue={visibility:'visible',display:'block',getBoundingClientRect:()=>({width:300,height:38})},text={textContent:'觀察場上動作'};
 const context={Promise,Error,JSON,setTimeout(fn){timer=fn;return 1;},clearTimeout(){},requestAnimationFrame(fn){frame=fn;return 2;},cancelAnimationFrame(){},performance:{now:()=>123},getComputedStyle:e=>e,
  window:{dispatchEvent:e=>keys.push(e),hollowCrownDiagnostics:{snapshot:()=>({overlay:'',paused:false,run})}},KeyboardEvent:class{constructor(type,options){Object.assign(this,options,{type});}},
  document:{hidden:false,body:{children:[]},querySelector:selector=>selector==='#warning-cue'?cue:text,getElementById:()=>null},
  MutationObserver:class{constructor(fn){mutation=fn;}observe(){}disconnect(){disconnected++;}}};
 const promise=vm.runInNewContext('('+observeTutorialCue.toString()+')({timeout:20,engage:'+engage+'})',context);
 return {promise,cue,text,run,keys,frame:()=>frame(),mutate:()=>mutation(),timeout:()=>timer(),disconnected:()=>disconnected};
}
test('in-page cue observer catches a full short transition and cleans up once',async()=>{
 const f=fixture();f.text.textContent='扇形提示：蓄勢';f.mutate();f.text.textContent='扇形提示：出招';f.mutate();
 const result=await f.promise;assert.ok(result.seen.windup>0);assert.ok(result.seen.strike>0);assert.equal(f.disconnected(),1);f.frame();f.timeout();assert.equal(f.disconnected(),1);
});
test('neutral is accepted only after a visible windup; hidden windup cannot satisfy the contract',async()=>{
 const f=fixture();f.cue.visibility='hidden';f.text.textContent='扇形提示：蓄勢';f.frame();f.cue.visibility='visible';f.text.textContent='觀察場上動作';f.frame();
 f.timeout();await assert.rejects(f.promise,/timed out.*"windup":0.*"step":3/);assert.equal(f.disconnected(),1);
});
test('visible windup followed by neutral satisfies the original strike/neutral alternative',async()=>{
 const f=fixture();f.text.textContent='扇形提示：蓄勢';f.frame();f.text.textContent='觀察場上動作';f.frame();const result=await f.promise;assert.equal(result.samples.at(-1).kind,'neutral');assert.equal(result.seen.windup,1);
});

test('a display-hidden ancestor with no layout box cannot count as a visible warning',async()=>{
 const f=fixture();f.cue.getBoundingClientRect=()=>({width:0,height:0});f.text.textContent='扇形提示：蓄勢';f.frame();f.text.textContent='觀察場上動作';f.frame();f.timeout();await assert.rejects(f.promise,/timed out.*"windup":0/);
});

test('engagement sends only movement and releases on reaching range and completion',async()=>{
 const f=fixture({engage:true});
 assert.deepEqual(f.keys.map(e=>[e.code,e.type]),[['KeyD','keydown'],['KeyW','keydown']]);
 f.run.player={x:3,z:1};f.frame();assert.deepEqual(f.keys.slice(2).map(e=>[e.code,e.type]),[['KeyD','keyup'],['KeyW','keyup']]);
 f.run.player={x:0,z:4};f.frame();f.text.textContent='扇形提示：蓄勢';f.mutate();f.text.textContent='扇形提示：出招';f.mutate();await f.promise;
 assert.deepEqual(f.keys.slice(-2).map(e=>[e.code,e.type]),[['KeyW','keyup'],['KeyD','keyup']]);
 assert.ok(f.keys.every(e=>['KeyW','KeyA','KeyS','KeyD'].includes(e.code)));
});
test('engagement timeout releases movement and retains the cue failure',async()=>{
 const f=fixture({engage:true});f.timeout();await assert.rejects(f.promise,/timed out/);
 assert.equal(f.keys.filter(e=>e.type==='keyup').length,2);
});
test('engagement releases when the lesson changes without advancing tutorial itself',async()=>{
 const f=fixture({engage:true});f.run.tutorial.step=4;f.frame();assert.equal(f.keys.filter(e=>e.type==='keyup').length,2);f.timeout();await assert.rejects(f.promise,/timed out/);
});

// Rules-only engagement evidence: the DOM is deliberately neutral, so this
// cannot provide browser cue visibility credit or satisfy the cue assertion.
test('movement observation re-engages a real tutorial soldier reached by gameplay inputs',async()=>{
 const run=startTutorial();
 for(let i=0;i<120&&run.tutorial.step===0;i++)step(run,{moveZ:-1},1/60);
 assert.equal(run.tutorial.step,1);
 for(let i=0;i<600&&run.tutorial.step===1;i++){
  const enemy=run.enemies[0],dx=enemy.x-run.player.x,dz=enemy.z-run.player.z;
  step(run,{moveX:Math.sign(dx),moveZ:Math.sign(dz),autoAim:true,attackPressed:i%30===0},1/60);
 }
 assert.equal(run.tutorial.step,2);
 for(let i=0;i<120&&run.tutorial.step===2;i++)step(run,{moveX:1,dodge:true},1/60);
 assert.equal(run.tutorial.step,3);
 // Let the real dodge carry the player away, then observe with movement only.
 for(let i=0;i<60;i++)step(run,{},1/60);
 const f=fixture({engage:true,state:run}),held=new Set();let consumed=0,windup=false,strike=false;
 for(let i=0;i<1500;i++){
  f.frame();
  for(;consumed<f.keys.length;consumed++){const e=f.keys[consumed];if(e.type==='keydown')held.add(e.code);else held.delete(e.code);}
  step(run,{moveX:Number(held.has('KeyD'))-Number(held.has('KeyA')),moveZ:Number(held.has('KeyS'))-Number(held.has('KeyW'))},1/60);
  windup ||= run.enemies[0].state==='telegraph';strike ||= windup&&run.enemies[0].state==='attack';
  run.events.length=0;if(strike)break;
 }
 assert.equal(windup,true);assert.equal(strike,true);assert.equal(run.tutorial.step,3);assert.equal(run.stats.parries,0);
 f.timeout();await assert.rejects(f.promise,/timed out.*"windup":0/,'neutral mock DOM must never pass the real cue contract');
});

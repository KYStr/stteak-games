import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {watchLowEnergy,captureFreshNotice,drainLowEnergy} from '../../hollow-crown/transient-observations.mjs';
function fixture(){
 let energy=100;const box=(left,top,width,height)=>({x:left,y:top,left,top,width,height,right:left+width,bottom:top+height});
 const label={textContent:''},panel={hidden:false,getBoundingClientRect:()=>box(28,100,220,60)},instructions={getBoundingClientRect:()=>box(28,500,700,100)},feedback={},nodes={'action-label':label,'action-feedback':panel,'tutorial-copy':instructions};
 const context={window:{feedback,hollowCrownDiagnostics:{snapshot:()=>({run:{player:{energy,action:'idle'}}})}},document:{getElementById:id=>nodes[id]},getComputedStyle:()=>({display:'block',visibility:'visible'}),MutationObserver:class{constructor(callback){this.callback=callback;this.disconnected=false;}observe(){}disconnect(){this.disconnected=true;}}};
 return {context,feedback,label,panel,energy(value){energy=value;},start(){vm.runInNewContext('('+watchLowEnergy.toString()+')()',context);},notify(){feedback.lowEnergyObserver.callback();}};
}
test('low-energy evidence retains simultaneous label, energy and geometry after recovery',()=>{
 const f=fixture();f.start();assert.equal(f.feedback.lowEnergySample,null);f.energy(18);f.label.textContent='精力不足 · 輕刺不耗能';f.notify();const sample=f.feedback.lowEnergySample;
 assert.equal(sample.energy,18);assert.equal(sample.label,f.label.textContent);assert.equal(sample.visible,true);assert.ok(sample.actionBox.bottom<=sample.instructions.top);assert.equal(f.feedback.lowEnergyObserver.disconnected,true);
 f.energy(100);f.label.textContent='';f.notify();assert.equal(f.feedback.lowEnergySample,sample);assert.equal(sample.energy,18);assert.match(sample.label,/精力不足/);
});
test('low-energy observation rejects stale labels, hidden panels and unrelated action feedback',()=>{
 const f=fixture();f.label.textContent='精力不足';f.energy(24);f.start();assert.equal(f.feedback.lowEnergySample,null);
 f.energy(18);f.panel.hidden=true;f.notify();assert.equal(f.feedback.lowEnergySample,null);f.panel.hidden=false;f.label.textContent='閃避 · 無敵時間';f.notify();assert.equal(f.feedback.lowEnergySample,null);
 f.label.textContent='精力不足';f.notify();assert.equal(f.feedback.lowEnergySample.energy,18);
});
test('fresh notice trigger and both visible rectangles are captured in the same task',()=>{
 let triggered=false;const toast={hidden:true,textContent:'expired',getBoundingClientRect(){assert.equal(triggered,true);return{x:28,y:20,width:174,height:30,right:202};}},boss={hidden:false,textContent:'boss',getBoundingClientRect(){assert.equal(triggered,true);return{x:440,y:20,width:400,height:60,right:840};}};
 const context={window:{dispatchEvent(event){assert.equal(event.code,'KeyM');triggered=true;toast.hidden=false;toast.textContent='fresh notice';}},KeyboardEvent:class{constructor(type,options){this.type=type;Object.assign(this,options);}},document:{getElementById:id=>id==='toast'?toast:boss},getComputedStyle:()=>({display:'block',visibility:'visible'})};
 const result=vm.runInNewContext('('+captureFreshNotice.toString()+')()',context);assert.equal(result.toast.visible,true);assert.equal(result.boss.visible,true);assert.equal(result.toast.text,'fresh notice');assert.ok(result.toast.x+result.toast.width<result.boss.x);toast.hidden=true;assert.equal(result.toast.visible,true);
});

test('in-page draining waits for consumed dodge edges and observes real energy loss',async()=>{
 const callbacks=[],events=[],player={energy:100,action:'idle',actionTime:0},stats={dodges:0},feedback={lowEnergySample:null};let tick=0,pending=false,dodgeFrames=0;
 const context={window:{feedback,hollowCrownDiagnostics:{snapshot:()=>({run:{player,stats},paused:false,overlay:null})},dispatchEvent(event){events.push(event.type);if(event.type==='keydown'){assert.notEqual(player.action,'dodge');assert.equal(pending,false);pending=true;}}},KeyboardEvent:class{constructor(type,options){this.type=type;Object.assign(this,options);}},performance:{now:()=>tick*16},requestAnimationFrame:callback=>callbacks.push(callback)};
 const result=vm.runInNewContext('('+drainLowEnergy.toString()+')()',context);
 for(;tick<100&&callbacks.length;tick++){
  callbacks.shift()();
  if(pending){stats.dodges++;player.energy-=24;player.action='dodge';player.actionTime=.3;dodgeFrames=3;pending=false;}
  else if(dodgeFrames&&!--dodgeFrames){player.action='idle';player.actionTime=0;}
  player.energy+=player.action==='dodge'?.08:.32;
  if(player.action==='idle'&&player.energy<24&&!feedback.lowEnergySample)feedback.lowEnergySample={energy:player.energy,dodges:stats.dodges,label:'精力不足'};
 }
 const evidence=await result;assert.ok(evidence.issued>=4&&evidence.issued<=5);assert.equal(evidence.issued,stats.dodges);assert.equal(evidence.baseline,0);assert.ok(evidence.sample.energy<24);assert.equal(events.filter(e=>e==='keydown').length,evidence.issued);assert.equal(events.filter(e=>e==='keyup').length,evidence.issued);
});

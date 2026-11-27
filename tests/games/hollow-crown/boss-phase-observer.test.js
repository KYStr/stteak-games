import test from 'node:test';import assert from 'node:assert/strict';import {runInNewContext} from 'node:vm';
import {observeBossPhases,stopBossObservation} from '../../hollow-crown/boss-phase-observer.mjs';
test('page observer releases pilot and pauses once at every phase before delayed screenshot acknowledgement',()=>{
 for(let repetition=0;repetition<3;repetition++){
  let next,paused=false,enemy={id:'actual-regent',type:'regent',hp:100,phase:1},time=1;const calls=[];
  const context={window:{},hollowCrownDiagnostics:{snapshot:()=>({run:{time,enemies:[enemy]},paused,overlay:paused?'pause':''})},requestAnimationFrame(fn){next=fn;return 1;},document:{querySelector(selector){assert.equal(selector,'#pause-button');return {click(){calls.push('pause');paused=true;}};}}};
  const pilot=()=>{context.window.acceptancePilot={stop(){calls.push('release');delete context.window.acceptancePilot;}};};pilot();
  runInNewContext('('+observeBossPhases.toString()+')()',context);next();const state=context.window.bossPhaseObservation;
  assert.equal(state.pending.key,'regent-phase-1');assert.equal(state.pending.id,'actual-regent');assert.equal(state.pending.boss,'regent');assert.equal(state.pending.phase,1);assert.deepEqual(calls,['release','pause']);
  for(let transfer=0;transfer<120;transfer++)next();assert.equal(state.observed.length,1);assert.equal(state.pending.key,'regent-phase-1');
  // The host acknowledges completed screenshots separately from observation.
  for(const [type,phase] of [['regent',2],['arbiter',1],['arbiter',2]]){state.pending=null;paused=false;pilot();enemy={type,phase,hp:50};time++;next();assert.equal(state.pending.key,type+'-phase-'+phase);assert.equal(paused,true);}
  assert.equal(state.observed.length,4);assert.deepEqual(calls,['release','pause','release','pause','release','pause','release','pause']);
  state.stopped=true;next();assert.equal(state.observed.length,4);
 }
});

test('observer stop cancels its owned RAF and releases page state at retention endpoints',()=>{
 const canceled=[],context={window:{},hollowCrownDiagnostics:{snapshot:()=>({overlay:'camp',paused:true})},requestAnimationFrame(){return 73;},cancelAnimationFrame(id){canceled.push(id);}};
 runInNewContext('('+observeBossPhases.toString()+')()',context);assert.equal(context.window.bossPhaseObservation.raf,73);
 const result=runInNewContext('('+stopBossObservation.toString()+')()',context);assert.equal(result.observed.length,0);assert.deepEqual(canceled,[73]);assert.equal(context.window.bossPhaseObservation,undefined);
 assert.equal(runInNewContext('('+stopBossObservation.toString()+')()',context),null);
});

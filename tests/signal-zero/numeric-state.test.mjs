import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRun,step,checkpointSnapshot,restoreRun} from '../../games/signal-zero/src/core.js';
import {LEVELS} from '../../games/signal-zero/src/levels.js';
import {RUN,PLAYER,DEVICE} from '../../games/signal-zero/src/numeric.js';
test('typed state adapters retain named player/device JSON and do not serialize buffers',()=>{
 const run=createRun(0);run.numeric[RUN.time]=12.345;run.player.numeric[PLAYER.x]=5.125;run.devices[0].numeric[DEVICE.phase]=2.25;
 assert.equal(run.time,12.345);assert.equal(run.player.x,5.125);assert.equal(run.devices[0].phase,2.25);
 run.player.vy=-2.1;assert.equal(run.player.numeric[PLAYER.vy],-2.1);assert.equal(run.devices[0].tripAt,null);
 const player=JSON.parse(JSON.stringify(run.player));assert.equal(player.x,5.125);assert.equal(player.vy,-2.1);assert.ok(!('numeric'in player));
});
test('every serialized checkpoint field round-trips through schema-1 restore',()=>{
 for(let chapter=0;chapter<6;chapter++){
  const run=createRun(chapter,null,9999),level=LEVELS[chapter];run.time=12.125;run.tracePenalty=8;run.traceRemaining=level.traceDeadline-20.125;run.alerts=2;run.alertTime=3.25;
  run.objectives=[level.terminals[0].id];run.tools[0]--;run.selectedTool=2;run.packet=true;run.player.x=level.checkpoints[0].x;run.player.y=level.checkpoints[0].y;
  step(run,{},1/120);const before=checkpointSnapshot(run);assert.ok(before);
  // Safe-checkpoint restore intentionally clears transient suspicion/search.
  for(const device of before.devices){device.state='normal';device.suspicion=0;device.searchRemaining=0;device.lastSeen=null;device.tripAt=null;device.tripLatched=false;}
  const after=checkpointSnapshot(restoreRun(JSON.parse(JSON.stringify(before))));
  assert.deepEqual(after,before,'all named fields, inventory, deadlines and patrol phases chapter '+chapter);
  assert.equal(before.schema,1);assert.ok(!JSON.stringify(before).includes('numeric'));
 }
});

import {readFileSync} from 'node:fs';
import {serializePlayer} from '../../games/signal-zero/src/core.js';
// Captured from the round-5 implementation before the persistent countdown change.
const boundedBaseline=JSON.parse(readFileSync(new URL('./fixtures/bounded-deltas.json',import.meta.url)));
test('bounded delta partitions preserve physics, objective completion, trace expiry and ordered events',()=>{
 const cases=[{name:'120Hz',deltas:[1/120]},{name:'60Hz',deltas:[1/60]},{name:'bounded',deltas:[.1]},{name:'clamped',deltas:[1]},{name:'partitioned',deltas:Array(12).fill(1/120)},{name:'invalid',deltas:[NaN,Infinity,-.1,0]},{name:'expiry',deltas:[.1],trace:.012},{name:'jump',deltas:[.1],jump:true},{name:'objective',deltas:[.1],objective:true}];
 for(const c of cases){
  const r=createRun(0);if(c.trace)r.traceRemaining=c.trace;
  if(c.objective){r.player.x=LEVELS[0].terminals[0].x;r.player.y=LEVELS[0].terminals[0].y;r.hackTarget=LEVELS[0].terminals[0].id;r.hackProgress=.99;r.hackMilestone=3;}
  const events=[];for(const dt of c.deltas)events.push(...step(r,{axis:c.objective?0:1,jumpPressed:c.jump,jumpHeld:c.jump,up:c.objective},dt).map(e=>({...e})));
  const actual={name:c.name,player:serializePlayer(r.player),time:r.time,trace:r.traceRemaining,objectives:r.objectives,phase:r.phase,events};
  assert.deepEqual(JSON.parse(JSON.stringify(actual)),boundedBaseline.find(b=>b.name===c.name),c.name);
  if(c.jump){assert.equal(events.filter(e=>e.type==='jump').length,1);assert.equal(r._subInput.jumpPressed,false);assert.equal(r.player.jumpBuffer,0);}
 }
});
test('restart and restore initialize the extra scratch slot without changing schema-1 saves',()=>{
 assert.equal(RUN.frameRemaining,11);assert.equal(RUN.subDelta,10);
 const r=createRun(0);assert.equal(r.numeric.length,12);step(r,{},.1);r.frameRemaining=.04;
 r.player.x=LEVELS[0].checkpoints[0].x;r.player.y=LEVELS[0].checkpoints[0].y;r.objectives=[LEVELS[0].terminals[0].id];step(r,{},1/120);
 const saved=checkpointSnapshot(r);assert.equal(saved.schema,1);assert.ok(!JSON.stringify(saved).includes('frameRemaining'));assert.ok(!JSON.stringify(saved).includes('subDelta'));
 for(const fresh of [createRun(0),restoreRun(saved)]){assert.equal(fresh.numeric.length,12);assert.equal(fresh.frameRemaining,0);step(fresh,{},1/60);assert.ok(Math.abs(fresh.frameRemaining)<.000001);}
});

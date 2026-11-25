import test from 'node:test';
import assert from 'node:assert/strict';
import {createHostBudget,journeyObservation,startHostWatchdog} from '../../moss-and-moon/host-budget.mjs';
function fixture() {
 let time=0;const clock=createHostBudget(()=>time);
 return {clock,tick:ms=>{time+=ms;return clock.sample();},advance:ms=>{time+=ms;}};
}
test('ordinary heartbeat time is fully charged, including an unresponsive page',()=>{
 const {clock,tick}=fixture(),origin=clock.sample();
 for(let i=0;i<1800;i++)tick(1000);
 assert.deepEqual(clock.elapsed(origin),{wallMs:1800000,hostInterruptionMs:0,chargedMs:1800000});
 assert.deepEqual(clock.interruptions,[]);
});
test('15-minute scheduling interruption records its full gap and exempts only gap minus heartbeat',()=>{
 const {clock,tick}=fixture(),origin=clock.sample();tick(900000);
 assert.deepEqual(clock.interruptions,[{from:0,to:900000,gapMs:900000,excludedMs:899000}]);
 assert.deepEqual(clock.elapsed(origin),{wallMs:900000,hostInterruptionMs:899000,chargedMs:1000});
 clock.sample();clock.elapsed(origin);
 assert.equal(clock.interruptions.length,1);
 tick(1000);assert.equal(clock.elapsed(origin).chargedMs,2000);
});
test('distinct bot origins count only their own interruptions',()=>{
 const {clock,tick}=fixture(),first=clock.sample();tick(900000);
 const second=clock.sample();tick(1000);tick(60000);
 assert.deepEqual(clock.elapsed(first),{wallMs:961000,hostInterruptionMs:958000,chargedMs:3000});
 assert.deepEqual(clock.elapsed(second),{wallMs:61000,hostInterruptionMs:59000,chargedMs:2000});
});
test('deadline sample before delayed heartbeat reconciles interruption exactly once',()=>{
 const {clock,advance}=fixture(),origin=clock.sample();advance(900000);
 assert.equal(clock.elapsed(origin).chargedMs,1000);
 clock.sample();assert.equal(clock.elapsed(origin).chargedMs,1000);
 assert.equal(clock.interruptions.length,1);
});
test('sub-threshold delay is charged; exact threshold records an interruption',()=>{
 const {clock,tick}=fixture(),origin=clock.sample();tick(59999);
 assert.equal(clock.elapsed(origin).chargedMs,59999);tick(60000);
 assert.equal(clock.elapsed(origin).chargedMs,60999);
 assert.equal(clock.interruptions[0].gapMs,60000);
});
test('terminal, stage-result and protective pause observations precede local budget errors',()=>{
 const budget={chargedMs:1440001};
 for(const status of ['won','lost'])assert.equal(journeyObservation({campaign:{status},paused:true},budget,1440000),'terminal');
 assert.equal(journeyObservation({campaign:{status:'stage-result'},paused:true},budget,1440000),'stage-result');
 assert.equal(journeyObservation({campaign:{status:'playing'},paused:true},budget,1440000),'pause');
 assert.equal(journeyObservation({campaign:{status:'playing'},paused:false},budget,1440000),'charged-budget-exhausted');
 assert.equal(journeyObservation({campaign:{status:'playing'},paused:false},{chargedMs:1},1440000),'playing');
});
test('global watchdog is finite for a hung page, closes once and clears both timers',()=>{
 const {clock,advance}=fixture(),timers=new Map();let next=0,closed=0,record;
 const watchdog=startHostWatchdog(clock,{limitMs:3000,
  schedule:fn=>{timers.set(++next,fn);return next;},cancel:id=>timers.delete(id),
  onExhausted:budget=>{record=budget;closed++;}});
 const callbacks=[...timers.values()];
 for(let i=0;i<3;i++){advance(1000);for(const fn of callbacks)fn();}
 assert.equal(closed,1);assert.equal(record.chargedMs,3000);
 assert.equal(timers.size,0);callbacks[1]();watchdog.stop();assert.equal(closed,1);
});
test('normal cleanup cancels heartbeat and watchdog without reporting exhaustion',()=>{
 const {clock}=fixture(),timers=new Set();let called=false;
 const watchdog=startHostWatchdog(clock,{limitMs:1000,schedule:fn=>{timers.add(fn);return fn;},cancel:fn=>timers.delete(fn),onExhausted:()=>{called=true;}});
 assert.equal(timers.size,2);watchdog.stop();watchdog.stop();
 assert.equal(timers.size,0);assert.equal(called,false);
});

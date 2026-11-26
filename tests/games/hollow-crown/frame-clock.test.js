import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const main=readFileSync(new URL('../../../public/games/hollow-crown/main.js',import.meta.url),'utf8');
const frameSource=main.slice(main.indexOf('function tick(now)'),main.indexOf('function dispatchEventCue'));
test('performance clock stores each fresh native sample without changing other slots',()=>{
 const source=readFileSync(new URL('../../../public/games/hollow-crown/performance-clock.js',import.meta.url),'utf8').replace('export function','function'),slots=new Float64Array([9,8,7]);let calls=0;
 const context={performance:{now(){calls++;return calls===1?1234.56789:1240.12345;}},slots};vm.runInNewContext(source+';writePerformanceNow(slots,1);writePerformanceNow(slots,2);',context);
 assert.equal(calls,2);assert.deepEqual([...slots],[9,1234.56789,1240.12345]);
});
test('elapsed performance sampling reads its own end time and preserves the start slot',()=>{
 const source=readFileSync(new URL('../../../public/games/hollow-crown/performance-clock.js',import.meta.url),'utf8').replace('export function','function'),slots=new Float64Array([1234.56789,0]);let calls=0;
 const context={slots,performance:{now(){calls++;return 1240.12345;}}};vm.runInNewContext(source+';writePerformanceNow(slots,1,0);',context);
 assert.equal(calls,1);assert.equal(slots[0],1234.56789);assert.equal(slots[1],1240.12345-1234.56789);
});
test('typed RAF timestamp preserves one scheduled frame, update-only timing and overlay throttle',()=>{
 let scheduled=0,updates=0,presentations=0,elapsed=0;const samples=[],clocks=[],clock=new Float64Array(11),state={phase:'tutorial',tutorial:{},player:{},events:[]};
 const context={disposed:false,renderUnavailable:false,frameClock:clock,frameClockBits:new Uint16Array(clock.buffer),document:{hidden:false},overlay:null,paused:false,run:state,camp:{},toastUntil:1000,profile:{settings:{autoAim:true}},
  requestAnimationFrame(callback){assert.equal(typeof callback,'function');return ++scheduled;},performance:{now(){elapsed+=3;return elapsed;}},writePerformanceNow(slots,index,start=-1){slots[index]=context.performance.now()-(start<0?0:slots[start]);},controls:{read(){return{};}},stepFromClock(run,input,work,index){assert.equal(run,state);clocks.push(work[index]);updates++;},
  timing:{frames:{pushFrom(){}},updates:{pushWords(words,index){samples.push(new Float64Array(words.buffer)[index]);}}},syncPhase(){},updateHud(){},$(){return{hidden:true};},
  view:{recordFrame(){},render(run,work){elapsed+=50;assert.equal(run,state);assert.equal(work[8],.016);return null;}},warningCueUI:{present(){presentations++;}}};
 vm.runInNewContext(frameSource+';tick(16);',context);assert.equal(scheduled,1);assert.equal(clock[10],1);assert.equal(updates,1);assert.deepEqual(clocks,[.016]);assert.deepEqual(samples,[3]);assert.equal(presentations,1);assert.equal(clock[9],16);
 context.overlay='pause';vm.runInNewContext('tick(32)',context);assert.equal(scheduled,2);assert.equal(updates,1);assert.equal(presentations,1);
 context.disposed=true;vm.runInNewContext('tick(48)',context);assert.equal(scheduled,2);
});

test('HUD meters retain rounding/clamping and write only when displayed percentages change',()=>{
 const meterIds=['hp-fill','energy-fill','charge-fill','boss-fill'],nodes=Object.fromEntries(meterIds.map(id=>[id,{style:{}}])),writes=[];
 for(const id of meterIds)Object.defineProperty(nodes[id].style,'width',{set(value){writes.push({id,value});}});
 const context={hudWork:new Float64Array(3),hudMeterInputs:new Float64Array(12),hudMeterInitialized:new Uint8Array(4),hudMeterValues:new Float64Array([NaN,NaN,NaN,NaN]),hudMeterIds:meterIds,meterWidths:Array.from({length:101},(_,i)=>i+'%'),hudNode:id=>nodes[id]};
 context.hudWorkBits=new Uint16Array(context.hudWork.buffer);context.hudMeterInputBits=new Uint16Array(context.hudMeterInputs.buffer);
 vm.createContext(context);vm.runInContext(main.slice(main.indexOf('function hudWidth('),main.indexOf('function updateHud(')),context);
 const values=[[0,0,60,120],[1,1,25,100],[2,2,.325,.65],[3,2,80,100],[0,0,-10,120],[1,1,150,100],[2,2,.65,.65]];
 for(const [index,mode,n,d] of values){context.hudWork[0]=n;context.hudWork[1]=d;const percent=mode===0?100*Math.max(0,n)/d:mode===1?100*n/d:n/d*100,expected=Math.max(0,Math.min(100,Math.round(percent)));vm.runInContext(`hudWidth(${index},${mode})`,context);assert.equal(writes.at(-1).id,meterIds[index]);assert.equal(writes.at(-1).value,expected+'%');const count=writes.length;vm.runInContext(`hudWidth(${index},${mode})`,context);assert.equal(writes.length,count);}
});

test('HUD integer kernel matches clamped Math.round at ties, adjacent doubles and exceptional inputs',()=>{
 const context={hudWork:new Float64Array(3),hudMeterInputs:new Float64Array(12),hudMeterInitialized:new Uint8Array(4),hudMeterValues:new Float64Array([NaN,NaN,NaN,NaN]),hudWriteWidth(){}};
 // Include the production write helper's dependencies; it is invoked only on
 // a changed displayed integer, and still receives the prebuilt width string.
 context.hudNode=()=>({style:{}});context.hudMeterIds=['hp','energy','charge','boss'];context.meterWidths=Array.from({length:101},(_,i)=>i+'%');
 context.hudWorkBits=new Uint16Array(context.hudWork.buffer);context.hudMeterInputBits=new Uint16Array(context.hudMeterInputs.buffer);
 vm.createContext(context);vm.runInContext(main.slice(main.indexOf('function hudWidth('),main.indexOf('function updateHud(')),context);
 const inputs=[NaN,Infinity,-Infinity,0,-0,-1,.49999999999999994,.5,.5000000000000001,99.49999999999999,99.5,99.50000000000001,100];
 for(let i=0;i<10000;i++)inputs.push(i/97-1);
 for(const mode of [0,1,2])for(const denominator of [100,.65,-100,0,Infinity,NaN])for(const numerator of inputs){
  context.hudMeterInitialized[0]=0;context.hudWork[0]=numerator;context.hudWork[1]=denominator;
  const value=mode===0?100*Math.max(0,numerator)/denominator:mode===1?100*numerator/denominator:numerator/denominator*100;
  context.hudWidth(0,mode);assert.ok(Object.is(context.hudWork[2],Math.max(0,Math.min(100,Math.round(value)))),`${mode}: ${numerator}/${denominator}`);
 }
});

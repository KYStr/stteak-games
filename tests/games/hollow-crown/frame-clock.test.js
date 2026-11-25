import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const main=readFileSync(new URL('../../../public/games/hollow-crown/main.js',import.meta.url),'utf8');
const frameSource=main.slice(main.indexOf('function tick(now)'),main.indexOf('function dispatchEventCue'));
test('typed RAF timestamp preserves one scheduled frame, update-only timing and overlay throttle',()=>{
 let scheduled=0,updates=0,presentations=0,elapsed=0;const samples=[],clocks=[],clock=new Float64Array(10),state={phase:'tutorial',tutorial:{},player:{},events:[]};
 const context={disposed:false,renderUnavailable:false,frame:0,frameClock:clock,document:{hidden:false},overlay:null,paused:false,run:state,camp:{},toastUntil:1000,profile:{settings:{autoAim:true}},
  requestAnimationFrame(callback){assert.equal(typeof callback,'function');return ++scheduled;},performance:{now(){elapsed+=3;return elapsed;}},controls:{read(){return{};}},stepFromClock(run,input,work,index){assert.equal(run,state);clocks.push(work[index]);updates++;},
  timing:{frames:{pushFrom(){}},updates:{pushFrom(work,index){samples.push(work[index]);}}},syncPhase(){},updateHud(){},$(){return{hidden:true};},
  view:{recordFrame(){},render(run,work){elapsed+=50;assert.equal(run,state);assert.equal(work[8],.016);return null;}},warningCueUI:{present(){presentations++;}}};
 vm.runInNewContext(frameSource+';tick(16);',context);assert.equal(scheduled,1);assert.equal(context.frame,1);assert.equal(updates,1);assert.deepEqual(clocks,[.016]);assert.deepEqual(samples,[3]);assert.equal(presentations,1);assert.equal(clock[9],16);
 context.overlay='pause';vm.runInNewContext('tick(32)',context);assert.equal(scheduled,2);assert.equal(updates,1);assert.equal(presentations,1);
 context.disposed=true;vm.runInNewContext('tick(48)',context);assert.equal(scheduled,2);
});

test('HUD meters retain rounding/clamping and write only when displayed percentages change',()=>{
 const meterIds=['hp-fill','energy-fill','charge-fill','boss-fill'],nodes=Object.fromEntries(meterIds.map(id=>[id,{style:{}}])),writes=[];
 for(const id of meterIds)Object.defineProperty(nodes[id].style,'width',{set(value){writes.push({id,value});}});
 const context={hudWork:new Float64Array(3),hudMeterValues:new Float64Array([NaN,NaN,NaN,NaN]),hudMeterIds:meterIds,meterWidths:Array.from({length:101},(_,i)=>i+'%'),hudNode:id=>nodes[id]};
 vm.createContext(context);vm.runInContext(main.slice(main.indexOf('function hudWidth('),main.indexOf('function updateHud(')),context);
 const values=[[0,0,60,120],[1,1,25,100],[2,2,.325,.65],[3,2,80,100],[0,0,-10,120],[1,1,150,100],[2,2,.65,.65]];
 for(const [index,mode,n,d] of values){context.hudWork[0]=n;context.hudWork[1]=d;const percent=mode===0?100*Math.max(0,n)/d:mode===1?100*n/d:n/d*100,expected=Math.max(0,Math.min(100,Math.round(percent)));vm.runInContext(`hudWidth(${index},${mode})`,context);assert.equal(writes.at(-1).id,meterIds[index]);assert.equal(writes.at(-1).value,expected+'%');const count=writes.length;vm.runInContext(`hudWidth(${index},${mode})`,context);assert.equal(writes.length,count);}
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { RenderBudget } from '../../../public/games/hollow-crown/render-budget.js';

test('sustained slow rendering lowers resolution without unbounded storage or oscillation', () => {
  const budget = new RenderBudget(true);
  for(let i=0;i<10000;i++)budget.record(85);
  assert.equal(budget.scale,.8); assert.equal(budget.sampleCount,40);
  for(let i=0;i<1200;i++)budget.record(16.7);
  assert.equal(budget.scale,1);
});
test('render budgeting ignores invalid timings and isolated scheduling stalls', () => {
  const budget = new RenderBudget();
  for(const sample of [NaN,Infinity,0,-20,5000])assert.equal(budget.record(sample),false);
  assert.equal(budget.frames,0);
  for(let i=0;i<90;i++)budget.record(i===20?800:16.7);
  assert.equal(budget.scale,1);
  budget.reset();assert.equal(budget.sampleCount,0);
});

test('software resolution has a readable floor and two-window recovery hysteresis',()=>{
 const b=new RenderBudget(true);for(let i=0;i<240;i++)b.record(100);assert.equal(b.scale,.8);
 for(let i=0;i<120;i++)b.record(16);assert.equal(b.scale,.8);
 for(let i=0;i<120;i++)b.record(16);assert.equal(b.scale,.85);
});

test('typed frame-clock timing preserves each fixed-window quality decision',()=>{
 const numeric=new RenderBudget(true),typed=new RenderBudget(true),clock=new Float64Array(1);
 for(let i=0;i<1440;i++){const ms=i<360?85:16.7;clock[0]=ms/1000;assert.equal(typed.record(clock,0),numeric.record(clock[0]*1000));assert.equal(typed.scale,numeric.scale);assert.equal(typed.sampleCount,numeric.sampleCount);assert.equal(typed.underWindows,numeric.underWindows);}
});

test('slot kernel matches independent sorted-window reference at thresholds, floors and software changes',()=>{
 for(const software of [false,true]){
  const budget=new RenderBudget(software),samples=[];let scale=1,under=0,frames=0;
  const clock=new Float64Array(1),storage=budget.slots;
  for(let window=0;window<80;window++){
   // Exact thresholds, fractional rounding, both floors, recovery interruption,
   // and twelve discarded stalls exercise every branch of the original policy.
   const ms=[39,39.001,23,22.999,85,85,16.7,16.7,30,16.7,16.7][window%11];
   if(window===40)budget.software=!software;
   for(let i=0;i<120;i++){
    const value=i>=108?800:ms;clock[0]=value/1000;const measured=clock[0]*1000;
    samples.push(measured);frames++;let changed=false;
    if(samples.length===120){
     const sorted=[...samples].sort((a,b)=>a-b);let sum=0;for(let j=0;j<108;j++)sum+=sorted[j];const mean=sum/108;let next=scale;
     if(mean>39){under=0;next=Math.max(budget.software?.8:.65,scale-.1);}
     else if(mean<23){if(++under>=2){next=Math.min(1,scale+.05);under=0;}}
     else under=0;
     if(Math.abs(next-scale)>=.001){scale=Math.round(next*100)/100;changed=true;}samples.length=0;
    }
    assert.equal(budget.record(clock,0),changed);assert.equal(budget.scale,scale);assert.equal(budget.frames,frames);assert.equal(budget.sampleCount,samples.length);assert.equal(budget.underWindows,under);assert.equal(budget.slots,storage);
   }
  }
  const scaleBefore=budget.scale;budget.reset();assert.equal(budget.scale,scaleBefore);assert.equal(budget.frames,0);assert.equal(budget.underWindows,0);
 }
});

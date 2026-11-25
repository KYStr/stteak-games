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

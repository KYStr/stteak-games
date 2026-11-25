import test from 'node:test';
import assert from 'node:assert/strict';
import {RenderBudget} from '../../games/signal-zero/src/render-budget.js';

const feed=(budget,ms,n)=>{for(let i=0;i<n;i++)budget.sample(ms)};
test('software auto starts at the visual floor; sustained stalls cannot reduce it',()=>{
 const b=new RenderBudget(true);assert.equal(b.scale,.75);feed(b,80,1000);assert.equal(b.scale,.75);assert.equal(b.count,120);
});
test('quality requires two slow windows and recovers only after five fast seconds',()=>{
 const b=new RenderBudget();feed(b,40,120);assert.equal(b.scale,1);feed(b,40,30);assert.equal(b.scale,1);feed(b,40,25);assert.equal(b.scale,.95);
 feed(b,16,500);assert.ok(b.scale>=.95&&b.scale<=1);assert.ok(b.summary.p95<=25);
});
test('paused intervals and resume warm-up never drive quality adaptation',()=>{
 const b=new RenderBudget();feed(b,NaN,500);feed(b,0,500);assert.equal(b.warmup,120);feed(b,60,120);assert.equal(b.scale,1);
 feed(b,60,100);assert.ok(b.scale<1);const previous=b.scale;b.resume();feed(b,1200,120);assert.equal(b.scale,previous);assert.equal(b.count,0);b.reset();assert.equal(b.scale,1);
});

import {readFileSync} from 'node:fs';
test('long sequence preserves every decision through warm-up, floor, recovery, resume and ring wraps',()=>{
 // Round-5 decisions and summaries, including exact threshold windows.
 const expected=JSON.parse(readFileSync(new URL('./fixtures/render-budget-sequence.json',import.meta.url)));
 const b=new RenderBudget(),samples=b.samples,sorted=b.sorted,numeric=b.numeric,summary=b.summary,decisions=[],ends=[];let frame=0;
 for(const [ms,n,resume] of [[40,120],[40,1200],[80,1200],[16,4000],[16,120,true],[16,4000],[33.4,500],[50.1,500],[20,500],[25,500],[16,4000]]){
  if(resume)b.resume();
  for(let i=0;i<n;i++){if(b.sample(ms))decisions.push([frame,b.scale]);frame++;assert.ok(Number.isFinite(b.summary.mean)&&Number.isFinite(b.summary.p95));assert.ok(b.scale>=.75&&b.scale<=1);assert.ok(b.cursor>=0&&b.cursor<120);}
  ends.push({scale:b.scale,mean:b.summary.mean,p95:b.summary.p95,count:b.count,warmup:b.warmup});
 }
 assert.deepEqual(decisions,expected.decisions);assert.deepEqual(ends,expected.ends);assert.equal(ends[2].scale,.75);assert.equal(ends.at(-1).scale,1);
 assert.equal(b.samples,samples);assert.equal(b.sorted,sorted);assert.equal(b.numeric,numeric);assert.equal(b.summary,summary);
});

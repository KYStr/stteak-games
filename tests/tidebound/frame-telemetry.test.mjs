import test from 'node:test';
import assert from 'node:assert/strict';
import {FrameTelemetry} from '../../games/tidebound/src/frame-telemetry.js';
test('frame ring keeps last 3600 percentiles and lifetime average across wraps',()=>{
 const ring=new FrameTelemetry(),storage=ring.samples;
 assert.deepEqual(ring.metrics(),{frames:0,average:null,p50:null,p95:null});
 let total=0;const reference=[];
 for(let i=1;i<=10817;i++){const value=i%97+.25;ring.record(value);total+=value;reference.push(value);if(reference.length>3600)reference.shift();
  if([1,31,3599,3600,3601,7201,10817].includes(i)){const sorted=[...reference].sort((a,b)=>a-b);assert.deepEqual(ring.metrics(),{frames:reference.length,average:total/i,p50:sorted[Math.floor(sorted.length*.5)],p95:sorted[Math.floor(sorted.length*.95)]});}
 }
 assert.equal(ring.samples,storage);assert.equal(storage.byteLength,28800);assert.equal(ring.count,3600);assert.equal(ring.writeIndex,17);
 const saved=Array.from(storage);ring.metrics();assert.deepEqual(Array.from(storage),saved);
});

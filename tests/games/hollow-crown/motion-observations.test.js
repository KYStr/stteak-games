import test from 'node:test';
import assert from 'node:assert/strict';
import {waitForMotionMedia,emulateMotion} from '../../hollow-crown/motion-observations.mjs';

test('motion diagnostics retain pre-delivery mismatch and wait only for bounded browser media delivery',async()=>{
 const samples=[],calls=[];let media=false;
 const page={evaluate:async()=>({media,settings:{reducedMotion:false},savedExplicitOverride:null}),
  emulateMedia:async value=>calls.push(value),
  waitForFunction:async(fn,value,options)=>{assert.equal(options.timeout,30000);assert.equal(options.polling,100);assert.match(String(fn),/matchMedia/);assert.doesNotMatch(String(fn),/hollowCrownDiagnostics/);assert.equal(value,true);media=true;}};
 await emulateMotion(page,'reduce',samples);
 assert.deepEqual(calls,[{reducedMotion:'reduce'}]);assert.equal(samples.length,3);
 assert.equal(samples[1].media,false);assert.equal(samples[2].media,true);assert.equal(samples[2].settings.reducedMotion,false);
});
test('motion delivery timeout is reported separately with the original samples preserved',async()=>{
 const samples=[{stage:'original mismatch',media:false}],page={evaluate:async()=>({media:false,settings:{reducedMotion:false}}),waitForFunction:async()=>{throw Error('timeout');}};
 await assert.rejects(waitForMotionMedia(page,true,samples,'test'),/Browser reduced-motion media delivery timeout/);
 assert.equal(samples[0].stage,'original mismatch');assert.equal(samples[1].mediaDeliveryTimeout,true);assert.equal(samples[1].requested,true);
});

test('boot navigates to the game origin before storage sampling and renderer readiness',async()=>{
 const {bootMotionPage}=await import('../../hollow-crown/motion-observations.mjs');
 const calls=[],samples=[];let delivered=false,navigated=false;
 const page={evaluate:async()=>{assert.equal(navigated,true,'storage sampling requires game origin');return {media:delivered};},emulateMedia:async value=>{assert.deepEqual(value,{reducedMotion:'reduce'});calls.push('emulate resolved');delivered=true;},
  waitForFunction:async(fn,expected,options)=>{assert.equal(delivered,true);assert.equal(expected,true);assert.equal(options.timeout,30000);calls.push('media observed');},
  goto:async url=>{assert.equal(url,'fixture');navigated=true;calls.push('navigate');}};
 await bootMotionPage(page,'fixture',samples,'boot',async()=>calls.push('renderer ready'));
 assert.deepEqual(calls,['navigate','emulate resolved','media observed','media observed','renderer ready']);
});

test('graphics recovery redelivers and acknowledges target media before renderer/settings checks',async()=>{
 const {recoverMotionPage}=await import('../../hollow-crown/motion-observations.mjs');let delivered=false;const calls=[],samples=[];
 const page={evaluate:async()=>({media:delivered}),emulateMedia:async({reducedMotion})=>{assert.equal(reducedMotion,'reduce');delivered=true;calls.push('override');},waitForFunction:async()=>{assert.equal(delivered,true);calls.push('acknowledge');}};
 await recoverMotionPage(page,'reduce',samples,'graphics',async()=>calls.push('ready'));
 assert.deepEqual(calls,['override','acknowledge','acknowledge','ready']);
});

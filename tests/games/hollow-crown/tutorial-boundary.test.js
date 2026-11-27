import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';
import {stopAtTutorialBoundary} from '../../hollow-crown/tutorial-boundary.mjs';
test('tutorial observer stops and releases in-page on the first step three sample, resolving once',async()=>{
 let step=2,next,stops=0,resolutions=0;const released=[];
 const context={setTimeout(){return 1;},clearTimeout(){},cancelAnimationFrame(){},hollowCrownDiagnostics:{snapshot:()=>({run:{tutorial:{step},time:9}})},window:{createAcceptancePilot(){},acceptancePilot:{stop(){stops++;}},dispatchEvent(e){released.push(e.code);}},KeyboardEvent:class{constructor(type,options){assert.equal(type,'keyup');Object.assign(this,options);}},requestAnimationFrame(fn){next=fn;}};
 const promise=vm.runInNewContext('('+stopAtTutorialBoundary.toString()+')()',context);promise.then(()=>{resolutions++;});assert.equal(stops,0);
 step=3;next();assert.equal(stops,1,'stop occurs before host Promise resolution');assert.equal(released.length,7);next();const value=await promise;assert.equal(value.step,3);assert.equal(stops,1);await Promise.resolve();assert.equal(resolutions,1);
});

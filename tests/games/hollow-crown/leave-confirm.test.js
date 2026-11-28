import test from 'node:test';
import assert from 'node:assert/strict';
import {leaveConfirm} from '../../hollow-crown/leave-confirm.mjs';
function fixture(){
 const calls=[],report={},errors=['existing error'];let saves=0,blocked=false;
 const button={boundingBox:async()=>({x:10,y:10,width:80,height:30}),count:async()=>1,isVisible:async()=>true,isEnabled:async()=>true,click:async options=>{calls.push(['click',options.timeout]);if(blocked){const error=Error('hollow-leave-pointer-blocker intercepts pointer events');error.name='TimeoutError';throw error;}}};
 const page={waitForFunction:async(fn,arg,options)=>{calls.push([String(fn).includes("==='confirm'")?'confirm':'camp',options.timeout]);},locator:selector=>{assert.equal(selector,'#overlay [data-action="confirm"]');return button;},evaluate:async(fn,arg)=>{if(arg?.id==='hollow-leave-pointer-blocker')return true;if(arg==='hollow-leave-pointer-blocker'){blocked=String(fn).includes('createElement');return;}return {overlay:'<section>confirm</section>',snapshot:{overlay:'confirm'}};}};
 return {page,button,calls,report,errors,persist:()=>saves++,saves:()=>saves};
}
test('leave confirmation requires blocked-pointer rejection then real click and camp',async()=>{
 const f=fixture();await leaveConfirm(f.page,f);
 assert.deepEqual(f.calls,[['confirm',20000],['click',5000],['confirm',3000],['click',20000],['camp',20000]]);
 assert.equal(f.report.leaveConfirmBlockedPointer.passed,true);
});
test('leave confirmation timeout durably preserves overlay, snapshot and collected errors',async()=>{
 const f=fixture(),click=f.button.click;f.button.click=options=>options.timeout===5000?click(options):new Promise(()=>{});
 await assert.rejects(leaveConfirm(f.page,{...f,timeout:10}),/pointer\/state timeout/);
 assert.equal(f.report.leaveConfirmFailure.snapshot.overlay,'confirm');
 assert.match(f.report.leaveConfirmFailure.overlay,/confirm/);assert.deepEqual(f.report.leaveConfirmFailure.errors,['existing error']);assert.ok(f.saves()>=3);
});
test('leave confirmation rejects a pointer implementation that ignores the blocker',async()=>{
 const f=fixture();f.button.click=async()=>{};
 await assert.rejects(leaveConfirm(f.page,f),/Missing explicit blocker/);
 assert.equal(f.report.leaveConfirmBlockedPointer.passed,false);
 assert.ok(!f.calls.some(([name])=>name==='camp'));
});
test('leave confirmation rejects unavailable controls before pointer input',async()=>{
 const f=fixture();f.button.isEnabled=async()=>false;
 await assert.rejects(leaveConfirm(f.page,f),/unavailable/);assert.equal(f.calls.length,1);assert.equal(f.report.leaveConfirmFailure.diagnosticsPending,false);
});

test('negative control rejects a non-intercepting blocker before clicking',async()=>{
 const f=fixture(),evaluate=f.page.evaluate;f.page.evaluate=(fn,arg)=>arg?.id?false:evaluate(fn,arg);
 await assert.rejects(leaveConfirm(f.page,f),/does not intercept confirm center/);
 assert.ok(!f.calls.some(([name])=>name==='click'));
});
test('generic locator timeout is insufficient interception evidence',async()=>{
 const f=fixture();f.button.click=async()=>{const error=Error('waiting for locator');error.name='TimeoutError';throw error;};
 await assert.rejects(leaveConfirm(f.page,f),/Missing explicit blocker/);
});

test('blocked-pointer probe has its own budget before a successful bounded real click',async()=>{
 const f=fixture(),click=f.button.click;
 f.button.click=async options=>{if(options.timeout===5000)await new Promise(resolve=>setTimeout(resolve,15));else{assert.equal(options.noWaitAfter,true);await new Promise(resolve=>setTimeout(resolve,15));}return click(options);};
 await leaveConfirm(f.page,{...f,timeout:25});
 assert.deepEqual(f.report.leaveConfirmTimings.map(row=>row.stage),['confirm state','available target','interception negative probe','real pointer click','camp state','pointer/state flow']);
 assert.equal(f.report.leaveConfirmStage,'camp state');
});
test('camp observation remains bounded after a successful click',async()=>{
 const f=fixture(),wait=f.page.waitForFunction;f.page.waitForFunction=(fn,...args)=>String(fn).includes("==='camp'")?new Promise(()=>{}):wait(fn,...args);
 await assert.rejects(leaveConfirm(f.page,{...f,timeout:10}),/timeout: (camp state|pointer\/state flow)/);
 assert.equal(f.report.leaveConfirmFailure.stage,'camp state');assert.equal(f.report.leaveConfirmBlockedPointer.passed,true);
});
test('positive pointer and camp acknowledgement retain one shared deadline',async()=>{
 const f=fixture(),click=f.button.click,wait=f.page.waitForFunction;
 f.button.click=async options=>{if(options.timeout!==5000)await new Promise(resolve=>setTimeout(resolve,20));return click(options);};
 f.page.waitForFunction=async(fn,...args)=>{if(String(fn).includes("==='camp'"))await new Promise(resolve=>setTimeout(resolve,20));return wait(fn,...args);};
 await assert.rejects(leaveConfirm(f.page,{...f,timeout:30}),/pointer\/state timeout/);
 assert.equal(f.report.leaveConfirmBlockedPointer.passed,true);
});

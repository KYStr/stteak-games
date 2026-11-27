import test from 'node:test';
import assert from 'node:assert/strict';
import {leaveConfirm} from '../../hollow-crown/leave-confirm.mjs';
function fixture(){
 const calls=[],report={},errors=['existing error'];let saves=0,blocked=false;
 const button={count:async()=>1,isVisible:async()=>true,isEnabled:async()=>true,click:async options=>{calls.push(['click',options.timeout]);if(blocked){const error=Error('intercepts pointer events');error.name='TimeoutError';throw error;}}};
 const page={waitForFunction:async(fn,arg,options)=>{calls.push([String(fn).includes("==='confirm'")?'confirm':'camp',options.timeout]);},locator:selector=>{assert.equal(selector,'#overlay [data-action="confirm"]');return button;},evaluate:async(fn,arg)=>{if(arg==='hollow-leave-pointer-blocker'){blocked=String(fn).includes('createElement');return;}return {overlay:'<section>confirm</section>',snapshot:{overlay:'confirm'}};}};
 return {page,button,calls,report,errors,persist:()=>saves++,saves:()=>saves};
}
test('leave confirmation requires blocked-pointer rejection then real click and camp',async()=>{
 const f=fixture();await leaveConfirm(f.page,f);
 assert.deepEqual(f.calls,[['confirm',20000],['click',750],['confirm',3000],['click',20000],['camp',20000]]);
 assert.equal(f.report.leaveConfirmBlockedPointer.passed,true);
});
test('leave confirmation timeout durably preserves overlay, snapshot and collected errors',async()=>{
 const f=fixture(),click=f.button.click;f.button.click=options=>options.timeout===750?click(options):new Promise(()=>{});
 await assert.rejects(leaveConfirm(f.page,{...f,timeout:10}),/pointer\/state timeout/);
 assert.equal(f.report.leaveConfirmFailure.snapshot.overlay,'confirm');
 assert.match(f.report.leaveConfirmFailure.overlay,/confirm/);assert.deepEqual(f.report.leaveConfirmFailure.errors,['existing error']);assert.ok(f.saves()>=3);
});
test('leave confirmation rejects a pointer implementation that ignores the blocker',async()=>{
 const f=fixture();f.button.click=async()=>{};
 await assert.rejects(leaveConfirm(f.page,f),/failed to block/);
 assert.equal(f.report.leaveConfirmBlockedPointer.passed,false);
 assert.ok(!f.calls.some(([name])=>name==='camp'));
});
test('leave confirmation rejects unavailable controls before pointer input',async()=>{
 const f=fixture();f.button.isEnabled=async()=>false;
 await assert.rejects(leaveConfirm(f.page,f),/unavailable/);assert.equal(f.calls.length,1);assert.equal(f.report.leaveConfirmFailure.diagnosticsPending,false);
});

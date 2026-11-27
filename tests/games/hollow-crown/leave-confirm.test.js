import test from 'node:test';
import assert from 'node:assert/strict';
import {leaveConfirm} from '../../hollow-crown/leave-confirm.mjs';
function fixture(){
 const calls=[],report={},errors=['existing error'];let saves=0;
 const button={count:async()=>1,isVisible:async()=>true,isEnabled:async()=>true,dispatchEvent:async(...args)=>calls.push(['dispatch',...args])};
 const page={waitForFunction:async(fn,arg,options)=>{calls.push([String(fn).includes("==='confirm'")?'confirm':'camp',options.timeout]);},locator:selector=>{assert.equal(selector,'#overlay [data-action="confirm"]');return button;},evaluate:async()=>({overlay:'<section>confirm</section>',snapshot:{overlay:'confirm'}})};
 return {page,button,calls,report,errors,persist:()=>saves++,saves:()=>saves};
}
test('leave confirmation waits for dialog then dispatches the real button and verifies camp',async()=>{
 const f=fixture();await leaveConfirm(f.page,f);
 assert.deepEqual(f.calls,[['confirm',20000],['dispatch','click',{bubbles:true,cancelable:true,composed:true},{timeout:20000}],['camp',20000]]);
});
test('leave confirmation timeout durably preserves overlay, snapshot and collected errors',async()=>{
 const f=fixture();f.button.dispatchEvent=()=>new Promise(()=>{});
 await assert.rejects(leaveConfirm(f.page,{...f,timeout:10}),/dispatch\/state timeout/);
 assert.equal(f.saves(),3);assert.equal(f.report.leaveConfirmFailure.snapshot.overlay,'confirm');
 assert.match(f.report.leaveConfirmFailure.overlay,/confirm/);assert.deepEqual(f.report.leaveConfirmFailure.errors,['existing error']);
});
test('leave confirmation rejects unavailable controls before dispatch',async()=>{
 const f=fixture();f.button.isEnabled=async()=>false;
 await assert.rejects(leaveConfirm(f.page,f),/unavailable/);assert.equal(f.calls.length,1);assert.equal(f.report.leaveConfirmFailure.diagnosticsPending,false);
});

// Exercise browser hit testing: a transparent intercepting surface must block
// the same real pointer action used to confirm departure.
export async function rejectBlockedPointer(page,button,report,persist){
 const id='hollow-leave-pointer-blocker';
 await page.evaluate(id=>{const blocker=document.createElement('div');blocker.id=id;Object.assign(blocker.style,{position:'fixed',inset:'0',zIndex:'2147483647',background:'transparent',pointerEvents:'auto'});document.body.append(blocker);},id);
 let failure;
 try{await button.click({timeout:750});}catch(error){failure=error;}
 finally{await page.evaluate(id=>document.getElementById(id)?.remove(),id);}
 report.leaveConfirmBlockedPointer={passed:!!failure,error:failure?.message};persist();
 if(!failure)throw Error('Intercepting transparent element failed to block leave pointer');
 if(failure.name!=='TimeoutError')throw failure;
 await page.waitForFunction(()=>window.hollowCrownDiagnostics?.snapshot().overlay==='confirm',null,{timeout:3000});
}
export async function leaveConfirm(page,{persist,report,errors,timeout=20000}){
 let timer,expired=false;
 const flow=async()=>{
  await page.waitForFunction(()=>window.hollowCrownDiagnostics?.snapshot().overlay==='confirm',null,{timeout});
  const button=page.locator('#overlay [data-action="confirm"]');
  if(await button.count()!==1)throw Error('Expected one leave confirmation button');
  if(!await button.isVisible()||!await button.isEnabled())throw Error('Leave confirmation button is unavailable');
  report.leaveConfirmBeforeClick=await page.evaluate(()=>({overlay:document.getElementById('overlay')?.outerHTML,snapshot:window.hollowCrownDiagnostics?.snapshot()}));persist();
  if(expired)throw Error('Leave confirmation expired before pointer click');
  await rejectBlockedPointer(page,button,report,persist);
  if(expired)throw Error('Leave confirmation expired before pointer click');
  await button.click({timeout});
  await page.waitForFunction(()=>window.hollowCrownDiagnostics?.snapshot().overlay==='camp',null,{timeout});
 };
 try{
  await Promise.race([flow(),new Promise((_,reject)=>{timer=setTimeout(()=>{expired=true;reject(Error('Leave confirmation pointer/state timeout'));},timeout);})]);
 }catch(error){
  // Persist the failure first; a blocked renderer must not block its report.
  report.leaveConfirmFailure={...report.leaveConfirmBeforeClick,error:error.stack,errors:[...errors],diagnosticsPending:true};persist();
  let diagnosticTimer;
  try{
   const diagnostics=await Promise.race([page.evaluate(()=>({overlay:document.getElementById('overlay')?.outerHTML,snapshot:window.hollowCrownDiagnostics?.snapshot()})),new Promise((_,reject)=>{diagnosticTimer=setTimeout(()=>reject(Error('Leave confirmation diagnostics timeout')),3000);})]);
   Object.assign(report.leaveConfirmFailure,diagnostics,{diagnosticsPending:false});
  }catch(diagnosticError){report.leaveConfirmFailure.diagnosticError=diagnosticError.message;}
  finally{clearTimeout(diagnosticTimer);persist();}
  throw error;
 }finally{clearTimeout(timer);}
}

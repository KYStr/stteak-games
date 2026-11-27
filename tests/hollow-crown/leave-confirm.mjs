// Dispatch through the actual button and its bubbling click handler. Keep both
// dispatch and the resulting state bounded even when Playwright's pointer click
// waits indefinitely for the post-click browser action to finish.
export async function leaveConfirm(page,{persist,report,errors,timeout=20000}){
 let timer,expired=false;
 const flow=async()=>{
  await page.waitForFunction(()=>window.hollowCrownDiagnostics?.snapshot().overlay==='confirm',null,{timeout});
  const button=page.locator('#overlay [data-action="confirm"]');
  if(await button.count()!==1)throw Error('Expected one leave confirmation button');
  if(!await button.isVisible()||!await button.isEnabled())throw Error('Leave confirmation button is unavailable');
  report.leaveConfirmBeforeDispatch=await page.evaluate(()=>({overlay:document.getElementById('overlay')?.outerHTML,snapshot:window.hollowCrownDiagnostics?.snapshot()}));persist();
  if(expired)throw Error('Leave confirmation expired before dispatch');
  await button.dispatchEvent('click',{bubbles:true,cancelable:true,composed:true},{timeout});
  await page.waitForFunction(()=>window.hollowCrownDiagnostics?.snapshot().overlay==='camp',null,{timeout});
 };
 try{
  await Promise.race([flow(),new Promise((_,reject)=>{timer=setTimeout(()=>{expired=true;reject(Error('Leave confirmation dispatch/state timeout'));},timeout);})]);
 }catch(error){
  // Persist the failure first; a blocked renderer must not block its report.
  report.leaveConfirmFailure={...report.leaveConfirmBeforeDispatch,error:error.stack,errors:[...errors],diagnosticsPending:true};persist();
  let diagnosticTimer;
  try{
   const diagnostics=await Promise.race([page.evaluate(()=>({overlay:document.getElementById('overlay')?.outerHTML,snapshot:window.hollowCrownDiagnostics?.snapshot()})),new Promise((_,reject)=>{diagnosticTimer=setTimeout(()=>reject(Error('Leave confirmation diagnostics timeout')),3000);})]);
   Object.assign(report.leaveConfirmFailure,diagnostics,{diagnosticsPending:false});
  }catch(diagnosticError){report.leaveConfirmFailure.diagnosticError=diagnosticError.message;}
  finally{clearTimeout(diagnosticTimer);persist();}
  throw error;
 }finally{clearTimeout(timer);}
}

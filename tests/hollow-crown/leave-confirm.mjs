// Exercise browser hit testing: a transparent intercepting surface must block
// the same real pointer action used to confirm departure.
export async function rejectBlockedPointer(page,button,report,persist){
 const id='hollow-leave-pointer-blocker';
 await page.evaluate(id=>{const blocker=document.createElement('div');blocker.id=id;Object.assign(blocker.style,{position:'fixed',inset:'0',zIndex:'2147483647',background:'transparent',pointerEvents:'auto'});document.body.append(blocker);},id);
 let failure,hit;
 try{
  const box=await button.boundingBox();if(!box||box.width<=0||box.height<=0)throw Error('Confirm button has no visible center');
  hit=await page.evaluate(({x,y,id})=>document.elementFromPoint(x,y)?.id===id,{x:box.x+box.width/2,y:box.y+box.height/2,id});
  if(!hit)throw Error('Injected blocker does not intercept confirm center');
  try{await button.click({timeout:5000});}catch(error){failure=error;}
  const interception=failure?.name==='TimeoutError'&&/intercepts pointer events/i.test(failure.message)&&failure.message.includes(id);
  report.leaveConfirmBlockedPointer={passed:interception,hit,error:failure?.message};persist();
  if(!interception)throw Error('Missing explicit blocker pointer-interception evidence',{cause:failure});
  await page.waitForFunction(()=>window.hollowCrownDiagnostics?.snapshot().overlay==='confirm',null,{timeout:3000});
 }finally{await page.evaluate(id=>document.getElementById(id)?.remove(),id);}

}
export async function leaveConfirm(page,{persist,report,errors,timeout=20000}){
 // Each stage owns a deadline. The deliberate blocked click must not spend
 // the later real click's budget; retain the stage and timing on any failure.
 const stage=async(name,work,ms=timeout)=>{
  report.leaveConfirmStage=name;persist();const started=Date.now();let timer;
  try{return await Promise.race([Promise.resolve().then(work),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Leave confirmation pointer/state timeout: '+name)),ms);})]);}
  finally{clearTimeout(timer);(report.leaveConfirmTimings||=[]).push({stage:name,elapsedMs:Date.now()-started});persist();}
 };
 try{
  await stage('confirm state',()=>page.waitForFunction(()=>window.hollowCrownDiagnostics?.snapshot().overlay==='confirm',null,{timeout,polling:100}));
  const button=page.locator('#overlay [data-action="confirm"]');
  await stage('available target',async()=>{
   if(await button.count()!==1)throw Error('Expected one leave confirmation button');
   if(!await button.isVisible()||!await button.isEnabled())throw Error('Leave confirmation button is unavailable');
   report.leaveConfirmBeforeClick=await page.evaluate(()=>({overlay:document.getElementById('overlay')?.outerHTML,snapshot:window.hollowCrownDiagnostics?.snapshot()}));persist();
  });
  await stage('interception negative probe',()=>rejectBlockedPointer(page,button,report,persist));
  // The positive click plus camp acknowledgement still share the original
  // timeout; only the deliberate negative probe has an independent budget.
  await stage('pointer/state flow',async()=>{
   await stage('real pointer click',()=>button.click({timeout,noWaitAfter:true}));
  // Camp is persistent, so timer polling avoids relying on the throttled
  // overlay RAF. The click still uses Playwright's real hit-tested pointer.
   await stage('camp state',()=>page.waitForFunction(()=>window.hollowCrownDiagnostics?.snapshot().overlay==='camp',null,{timeout,polling:100}));
  });
 }catch(error){
  // Persist the failure first; a blocked renderer must not block its report.
  report.leaveConfirmFailure={...report.leaveConfirmBeforeClick,error:error.stack,errors:[...errors],diagnosticsPending:true,stage:report.leaveConfirmStage,timings:report.leaveConfirmTimings};persist();
  let diagnosticTimer;
  try{
   const diagnostics=await Promise.race([page.evaluate(()=>({overlay:document.getElementById('overlay')?.outerHTML,snapshot:window.hollowCrownDiagnostics?.snapshot()})),new Promise((_,reject)=>{diagnosticTimer=setTimeout(()=>reject(Error('Leave confirmation diagnostics timeout')),3000);})]);
   Object.assign(report.leaveConfirmFailure,diagnostics,{diagnosticsPending:false});
  }catch(diagnosticError){report.leaveConfirmFailure.diagnosticError=diagnosticError.message;}
  finally{clearTimeout(diagnosticTimer);persist();}
  throw error;
 }
}

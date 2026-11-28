import {writeFile,rename} from 'node:fs/promises';

async function bounded(work,ms,label){
  let timer;
  try{return await Promise.race([work,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(`${label} timed out after ${ms}ms`)),ms);})]);}
  finally{clearTimeout(timer);}
}
// With no caller session, each retry creates and releases its own session.
// Retention measurements pass their one persistent session throughout. The last attempt reads the viewport surface
// through the window path. Neither path changes gameplay, styles or animation.
export async function capturePage(page,{path,timeout=15000,attempts=3,expectedBoss,expectedLive,session:callerSession}){
  if(!Number.isInteger(attempts)||attempts<1||attempts>3)throw Error('capture attempts must be 1..3');
  const started=Date.now(),diagnostics={method:'Page.captureScreenshot',path,attempts:[],url:page.url(),viewport:page.viewportSize()};
  const readIdentity=()=>bounded(page.evaluate(()=>{const s=window.hollowCrownDiagnostics?.snapshot();return {overlay:s?.overlay,paused:s?.paused,phase:s?.run?.phase,room:s?.run?.room?.id,runId:s?.runId,journey:(()=>{const e=document.querySelector('#journey');if(!e)return false;const r=e.getBoundingClientRect(),style=getComputedStyle(e);return !e.hidden&&style.display!=='none'&&style.visibility==='visible'&&r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;})(),bosses:s?.run?.enemies.filter(e=>e.hp>0&&['regent','arbiter'].includes(e.type)).map(e=>({id:e.id,boss:e.type,phase:e.phase})),viewport:{width:innerWidth,height:innerHeight}};}),timeout,'capture identity');
  const validate=identity=>{if(expectedLive&&(identity.overlay!==expectedLive.overlay||identity.paused!==expectedLive.paused||identity.phase!==expectedLive.phase||(expectedLive.room!==undefined&&identity.room!==expectedLive.room)||(expectedLive.runId!==undefined&&identity.runId!==expectedLive.runId)||(expectedLive.journey&&identity.journey!==true)))throw Error('Capture live state changed');if(!expectedBoss)return;const boss=identity.bosses?.find(e=>e.id===expectedBoss.id);if(!boss||boss.boss!==expectedBoss.boss||boss.phase!==expectedBoss.phase||identity.overlay!==expectedBoss.overlay||identity.viewport.width!==expectedBoss.viewport.width||identity.viewport.height!==expectedBoss.viewport.height)throw Error('Capture boss identity/phase/overlay/viewport changed');};
  let failure;
  for(let attempt=0;attempt<attempts;attempt++){
    let session,finished=false;const at=Date.now(),fromSurface=attempt<2;
    try{
      const before=await readIdentity();diagnostics.identity={expected:expectedBoss,expectedLive,before};validate(before);
      const result=await bounded((async()=>{
        session=callerSession||await page.context().newCDPSession(page);
        if(finished&&!callerSession){await session.detach().catch(()=>{});throw Error('capture session arrived after deadline');}
        return session.send('Page.captureScreenshot',{format:'png',fromSurface,captureBeyondViewport:false});
      })(),timeout,'Page.captureScreenshot');
      if(typeof result.data!=='string'||!result.data.length)throw Error('Page.captureScreenshot returned no PNG data');
      // Retain the actual image even if identity observation fails or gameplay changed.
      await writeFile(path+'.failed.png',Buffer.from(result.data,'base64'));
      const after=await readIdentity();diagnostics.identity.after=after;
      validate(after);
      diagnostics.identity={expected:expectedBoss,expectedLive,before,after};
      await rename(path+'.failed.png',path);
      diagnostics.attempts.push({attempt:attempt+1,fromSurface,elapsedMs:Date.now()-at,passed:true});
      await writeFile(path+'.capture.json',JSON.stringify(diagnostics,null,2));
      return;
    }catch(error){
      failure=error;diagnostics.attempts.push({attempt:attempt+1,fromSurface,elapsedMs:Date.now()-at,error:String(error)});
    }finally{
      finished=true;
      if(session&&!callerSession)await bounded(session.detach(),2000,'capture session detach').catch(error=>{diagnostics.attempts.at(-1).detachError=String(error);});
    }
    if(String(failure).includes('Capture boss identity/phase/overlay/viewport changed')||String(failure).includes('Capture live state changed'))break;
    // A protocol/main-thread round trip lets the browser service compositor work
    // between attempts; this probe has its own deadline and is retained on success.
    try{diagnostics.page=await bounded(page.evaluate(()=>({readyState:document.readyState,hidden:document.hidden,fonts:document.fonts?.status,width:innerWidth,height:innerHeight,visibility:document.visibilityState})),2000,'capture diagnostics');}
    catch(error){diagnostics.probeError=String(error);}
  }
  diagnostics.elapsedMs=Date.now()-started;diagnostics.error=String(failure);
  await writeFile(path+'.failure.json',JSON.stringify(diagnostics,null,2));
  throw failure;
}

import {writeFile} from 'node:fs/promises';

async function bounded(work,ms,label){
  let timer;
  try{return await Promise.race([work,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(`${label} timed out after ${ms}ms`)),ms);})]);}
  finally{clearTimeout(timer);}
}
// Each retry owns a fresh session so a stalled compositor command cannot queue
// the next request behind itself. The last attempt reads the viewport surface
// through the window path. Neither path changes gameplay, styles or animation.
export async function capturePage(page,{path,timeout=15000,attempts=3,expectedBoss}){
  if(!Number.isInteger(attempts)||attempts<1||attempts>3)throw Error('capture attempts must be 1..3');
  const started=Date.now(),diagnostics={method:'Page.captureScreenshot',path,attempts:[],url:page.url(),viewport:page.viewportSize()};
  const readIdentity=()=>bounded(page.evaluate(()=>{const s=window.hollowCrownDiagnostics?.snapshot();return {overlay:s?.overlay,paused:s?.paused,bosses:s?.run?.enemies.filter(e=>e.hp>0&&['regent','arbiter'].includes(e.type)).map(e=>({id:e.id,boss:e.type,phase:e.phase})),viewport:{width:innerWidth,height:innerHeight}};}),timeout,'capture identity');
  const validate=identity=>{if(!expectedBoss)return;const boss=identity.bosses?.find(e=>e.id===expectedBoss.id);if(!boss||boss.boss!==expectedBoss.boss||boss.phase!==expectedBoss.phase||identity.overlay!==expectedBoss.overlay||identity.viewport.width!==expectedBoss.viewport.width||identity.viewport.height!==expectedBoss.viewport.height)throw Error('Capture boss identity/phase/overlay/viewport changed');};
  let failure;
  for(let attempt=0;attempt<attempts;attempt++){
    let session,finished=false;const at=Date.now(),fromSurface=attempt<2;
    try{
      const before=await readIdentity();diagnostics.identity={expected:expectedBoss,before};validate(before);
      const result=await bounded((async()=>{
        session=await page.context().newCDPSession(page);
        if(finished){await session.detach().catch(()=>{});throw Error('capture session arrived after deadline');}
        return session.send('Page.captureScreenshot',{format:'png',fromSurface,captureBeyondViewport:false});
      })(),timeout,'Page.captureScreenshot');
      if(typeof result.data!=='string'||!result.data.length)throw Error('Page.captureScreenshot returned no PNG data');
      const after=await readIdentity();diagnostics.identity.after=after;validate(after);
      diagnostics.identity={expected:expectedBoss,before,after};
      await writeFile(path,Buffer.from(result.data,'base64'));
      diagnostics.attempts.push({attempt:attempt+1,fromSurface,elapsedMs:Date.now()-at,passed:true});
      await writeFile(path+'.capture.json',JSON.stringify(diagnostics,null,2));
      return;
    }catch(error){
      failure=error;diagnostics.attempts.push({attempt:attempt+1,fromSurface,elapsedMs:Date.now()-at,error:String(error)});
    }finally{
      finished=true;
      if(session)await bounded(session.detach(),2000,'capture session detach').catch(error=>{diagnostics.attempts.at(-1).detachError=String(error);});
    }
    if(String(failure).includes('Capture boss identity/phase/overlay/viewport changed'))break;
    // A protocol/main-thread round trip lets the browser service compositor work
    // between attempts; this probe has its own deadline and is retained on success.
    try{diagnostics.page=await bounded(page.evaluate(()=>({readyState:document.readyState,hidden:document.hidden,fonts:document.fonts?.status,width:innerWidth,height:innerHeight,visibility:document.visibilityState})),2000,'capture diagnostics');}
    catch(error){diagnostics.probeError=String(error);}
  }
  diagnostics.elapsedMs=Date.now()-started;diagnostics.error=String(failure);
  await writeFile(path+'.failure.json',JSON.stringify(diagnostics,null,2));
  throw failure;
}

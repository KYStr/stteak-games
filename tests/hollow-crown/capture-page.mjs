import {writeFile} from 'node:fs/promises';

async function bounded(work,ms,label){
  let timer;
  try{return await Promise.race([work,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(`${label} timed out after ${ms}ms`)),ms);})]);}
  finally{clearTimeout(timer);}
}
// Capture the current real compositor surface without Playwright's font/RAF
// stabilization wait. No animation, input, style or gameplay state is changed.
export async function capturePage(page,{path,timeout=15000}){
  let session,finished=false;
  const started=Date.now();
  try{
    const result=await bounded((async()=>{
      session=await page.context().newCDPSession(page);
      if(finished){await session.detach().catch(()=>{});throw Error('capture session arrived after deadline');}
      return session.send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:false});
    })(),timeout,'Page.captureScreenshot');
    if(typeof result.data!=='string'||!result.data.length)throw Error('Page.captureScreenshot returned no PNG data');
    await writeFile(path,Buffer.from(result.data,'base64'));
  }catch(error){
    const diagnostics={method:'Page.captureScreenshot',path,elapsedMs:Date.now()-started,error:String(error),url:page.url(),viewport:page.viewportSize()};
    try{diagnostics.page=await bounded(page.evaluate(()=>({readyState:document.readyState,hidden:document.hidden,fonts:document.fonts?.status,width:innerWidth,height:innerHeight,visibility:document.visibilityState})),2000,'capture diagnostics');}
    catch(probeError){diagnostics.probeError=String(probeError);}
    await writeFile(path+'.failure.json',JSON.stringify(diagnostics,null,2));
    throw error;
  }finally{
    finished=true;
    if(session)await bounded(session.detach(),2000,'capture session detach').catch(()=>{});
  }
}

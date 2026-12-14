import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {snapshot,press,fly,dismissInterruption} from './flight.mjs';
import {analyzeAllocation} from './allocation-analysis.mjs';
import {graphicsProbe} from './graphics-probe.mjs';
import {probePage,busyRoom,optics} from './probe-page.mjs';

export function coldLoad(browser,url){
 const requests={};
 async function beforeLoad(session){
  session.on('Network.requestWillBeSent',e=>requests[e.requestId]={url:e.request.url});
  session.on('Network.responseReceived',e=>Object.assign(requests[e.requestId],{status:e.response.status,cached:e.response.fromDiskCache}));
  session.on('Network.loadingFinished',e=>{if(requests[e.requestId])requests[e.requestId].bytes=e.encodedDataLength});
  await session.send('Network.enable');
  await session.send('Network.setCacheDisabled',{cacheDisabled:true});
 }
 return probePage(browser,url,{beforeLoad},async page=>{
  await page.waitForLoadState('networkidle');
  return {requests,interactive:await page.isVisible('#story')};
 });
}

export function renderSweep(browser,url){
 return probePage(browser,url,{room:busyRoom,init:[graphicsProbe]},page=>page.evaluate(async peaks=>{
  const rooms=(await import('./content.js')).getCampaign(2).rooms.map(r=>r.id),series=[];
  for(const quality of ['high','low']){
   if(quality==='low')selectLow();
   for(const room of rooms){
    restartTo(room);
    for(let camera=0;camera<2;camera++){
     await wait(500);
     const frames=[];
     for(let i=0;i<12;i++){await frame();frames.push(frameCounts())}
     series.push({room,quality,frames});tap('c');
    }
   }
   for(const room of peaks){
    restartTo(room);await wait(1200);key('w');
    const frames=[];
    for(let i=0;i<100;i++){await frame();frames.push(frameCounts())}
    key('w',false);series.push({quality,room,moving:true,frames});
   }
  }
  return {rooms,series,textures:ledger()};
 },[busyRoom,optics]));
}

// The shipped diagnostics ring spans input through HUD immediately before
// view.render(). Slice it by active frame count, never by wall time.
export function timing(browser,url,rate){
 function stallClock(){
  const raf=requestAnimationFrame.bind(window);
  let previous,offset=0;
  window.requestAnimationFrame=fn=>fn.name!=='animate'?raf(fn):raf(t=>{
   if(window.injectGap){
    const before=snap(),ms=window.injectGap;
    window.injectGap=0;
    offset+=previous+ms-(t+offset);fn(t+offset);
    window.injected={ms,steps:snap().simulationSteps-before.simulationSteps,modal:snap().modal};
   }else fn(t+offset);
   previous=t+offset;
  });
 }
 return probePage(browser,url,{room:busyRoom,scale:2,rate,init:[stallClock]},page=>page.evaluate(async({rooms,rate})=>{
  const initial=snap(),auto=[],runs=[],stalls=[];
  if(rate===4){
   const start=performance.now();
   while(!auto.length||auto.at(-1).ms<12000){
    await frame();
    auto.push({ms:performance.now()-start,...snap().renderer});
   }
   selectLow();
  }
  for(const room of rooms){
   restartTo(room);await wait(1600);
   const begin=snap(),responses=[],residency=[];
   for(let i=0;i<32;i++){
    const k=i%2?'a':'d',before=snap(),t=performance.now();
    key(k);
    let after,changed;
    do{
     await frame();after=snap();
     changed=after.simulationSteps>before.simulationSteps&&Math.hypot(after.velocity.x-before.velocity.x,after.velocity.z-before.velocity.z)>.001;
    }while(!changed&&performance.now()-t<500);
    responses.push({k,changed,ms:performance.now()-t,before:before.velocity,after:after.velocity,steps:after.simulationSteps-before.simulationSteps,input:after.input});
    residency.push(after.renderer);
    await wait(75);key(k,false);key(' ');await wait(190);key(' ',false);
   }
   const end=snap(),count=end.totalActiveFrames-begin.totalActiveFrames;
   runs.push({room,begin,end,count,responses,residency,updates:__orbitDiagnostics.updates().slice(-count),intervals:__orbitDiagnostics.frames().slice(-count)});
  }
  for(const ms of [250,900,999,1100]){
   await frame();const before=snap(),t=performance.now(),series=[];
   while(performance.now()-t<ms){}
   for(let i=0;i<12;i++){
    await frame();const s=snap();
    series.push({ms:performance.now()-t,steps:s.simulationSteps-before.simulationSteps,modal:s.modal,elapsed:s.elapsed-before.elapsed,active:s.activeBrowserSeconds-before.activeBrowserSeconds});
    if(s.modal==='interruption')clickSel('#resume');
   }
   stalls.push({ms,series});
  }
  // Last frame only. Inject an exact sub-interruption gap independently
  // of OS timer jitter. No simulated time feeds back into gameplay tests.
  const {sanitizeSettings}=await import('./settings.js');
  const tiers=['low','mid','medium','high'].filter(quality=>sanitizeSettings({quality}).quality===quality);
  await frame();window.injectGap=999;await frame();
  return {initial,auto,runs,stalls,tiers,injected:window.injected};
 },{rooms:[busyRoom,optics],rate}));
}

export function hudAllocations(browser,url){
 function audit(){
  const format=Number.prototype.toFixed;
  Number.prototype.toFixed=function(n){
   if(window.sites){
    const site=new Error().stack.split('\n')[2];
    if(site.includes('updateHud'))sites[site]=(sites[site]||0)+1;
   }
   return format.call(this,n);
  };
 }
 return probePage(browser,url,{room:busyRoom,init:[audit]},page=>page.evaluate(async()=>{
  const windows=[];
  for(let j=0;j<2;j++){
   const before=snap();window.sites={};
   for(let i=0;i<10;i++){
    const k=i%2?'d':'a';key(k);await wait(200);key(k,false);key(' ');await wait(260);key(' ',false);
   }
   const end=snap();
   windows.push({steps:end.simulationSteps-before.simulationSteps,sites,modal:end.modal});
   window.sites=null;
  }
  return {windows};
 }));
}

export function restore(browser,url){
 return probePage(browser,url,{room:optics,init:[graphicsProbe]},page=>page.evaluate(async()=>{
  const gl=document.querySelector('#world').getContext('webgl2'),ext=gl.getExtension('WEBGL_lose_context'),before=snap();
  ext.loseContext();await wait(800);
  const lost=snap();ext.restoreContext();
  for(let i=0;i<100&&snap().modal==='context';i++)await wait(100);
  const restored=snap();
  if(restored.modal==='pause')clickSel('#resume');
  key('w');await wait(600);key('w',false);
  return {before,lost,restored,after:snap(),isLost:gl.isContextLost(),textures:ledger(),counts:frameCounts()};
 }));
}

export function lifetime(browser,url){
 function track(){
  const request=requestAnimationFrame.bind(window),cancel=cancelAnimationFrame.bind(window),pending=new Set();
  window.pendingCount=()=>pending.size;
  window.requestAnimationFrame=fn=>{
   const id=request(t=>{pending.delete(id);fn(t)});pending.add(id);return id;
  };
  window.cancelAnimationFrame=id=>{pending.delete(id);cancel(id)};
 }
 return probePage(browser,url,{room:optics,init:[track]},async(page,cdp)=>{
  await cdp.send('Performance.enable');
  async function sample(gc=false){
   if(gc)await cdp.send('HeapProfiler.collectGarbage');
   const {metrics}=await cdp.send('Performance.getMetrics');
   const memory=Object.fromEntries(metrics.filter(x=>['Timestamp','JSHeapUsedSize','Nodes','JSEventListeners'].includes(x.name)).map(x=>[x.name,x.value]));
   return {...memory,...await page.evaluate(()=>{
    const {roomId,modal,activeBrowserSeconds,totalActiveFrames,renderer,oxygen}=snap();
    return {roomId,modal,activeBrowserSeconds,totalActiveFrames,renderer,oxygen,pending:pendingCount()};
   })};
  }
  const restart=()=>page.evaluate(async r=>{
   const before=snap();restartTo(r);await wait(500);return {before,after:snap()};
  },optics);
  await restart();await page.waitForTimeout(5000);
  const before=await sample(true),series=[],gc=[],start=performance.now();
  let restarted;
  cdp.on('Tracing.dataCollected',({value})=>{
   for(const e of value)if(e.ph==='X'&&/GC/.test(e.name))gc.push({pid:e.pid,tid:e.tid,name:e.name,ts:e.ts,dur:e.dur});
  });
  await cdp.send('Tracing.start',{categories:'-*,v8',options:'record-continuously'});
  try{
   while(performance.now()-start<900000){
    await page.waitForTimeout(2000);
    const point=await sample();series.push(point);
    const active=point.activeBrowserSeconds-before.activeBrowserSeconds;
    if(point.modal==='interruption')await page.click('#resume');
    else if(point.modal)throw Error('Soak interrupted: '+point.modal);
    else if(active>=90&&!restarted)restarted=await restart();
    else if(active>=180)break;
   }
  }finally{
   const done=new Promise(resolve=>cdp.once('Tracing.tracingComplete',resolve));
   await cdp.send('Tracing.end');await done;
  }
  const after=await sample(true);
  const windows=Array.from({length:3},()=>({MinorGC:0,MajorGC:0}));
  const anchors=[before,...series];
  for(const e of gc){
   if(!['MinorGC','MajorGC'].includes(e.name))continue;
   const i=anchors.findIndex(p=>p.Timestamp*1e6>=e.ts);
   if(i<1)continue;
   const a=anchors[i-1],b=anchors[i],fraction=(e.ts/1e6-a.Timestamp)/(b.Timestamp-a.Timestamp);
   const active=a.activeBrowserSeconds-before.activeBrowserSeconds+fraction*(b.activeBrowserSeconds-a.activeBrowserSeconds);
   if(active>=0&&active<180)windows[Math.floor(active/60)][e.name]++;
  }
  return {before,series,restarted,after,gc,windows};
 });
}

// Sample allocation stacks apart from retained heap endpoints. Include
// collected objects and preserve single-window sites for attribution.
export function profiles(browser,url,dir){
 return probePage(browser,url,{room:optics},async(page,cdp)=>{
  const profiles=[];
  async function profile(name,work){
   const begin=await snapshot(page);
   await cdp.send('HeapProfiler.startSampling',{samplingInterval:32768,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});
   let data;
   try{await work()}finally{
    data=await cdp.send('HeapProfiler.stopSampling');
    await writeFile(new URL('allocation-profile-'+name+'.json',dir),JSON.stringify(data));
   }
   profiles.push({name,begin,end:await snapshot(page),...analyzeAllocation(data.profile)});
  }
  const steady=async()=>{
   const start=performance.now(),initial=await snapshot(page);
   while((await snapshot(page)).activeBrowserSeconds-initial.activeBrowserSeconds<15){
    if(performance.now()-start>120000)throw Error('Allocation sample stalled');
    await dismissInterruption(page);await page.waitForTimeout(500);
   }
  };
  await profile('optics-before-restart',steady);
  await profile('restart',()=>page.evaluate(r=>restartTo(r),optics));
  await page.waitForTimeout(3000);
  await profile('optics',steady);
  await page.evaluate(()=>restartTo('room-d2-cargo'));
  const {crate,repair}=await snapshot(page);
  await fly(page,[crate.x,crate.y,crate.z+1.8],{tetherApproach:true});
  await press(page,'t');assert.equal((await snapshot(page)).tethered,true);
  await profile('cargo',async()=>{
   await fly(page,[repair.target[0],repair.target[1],repair.target[2]+1.3],{radius:.45});
   await steady();
  });
  return {profiles};
 });
}

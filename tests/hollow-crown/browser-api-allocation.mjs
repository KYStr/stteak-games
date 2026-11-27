// Diagnostic only: isolate native-return allocation from application arithmetic.
// This never changes the independent four-window release sampler or classifier.
import {writeFile} from 'node:fs/promises';
import {harness,artifact} from './test-config.mjs';
import {writePerformanceStart,writeUpdateDelta,writeUpdateElapsed,writeTimingSample} from '../../public/games/hollow-crown/performance-clock.js';
let runner,page;const report={passed:false,probes:[]};
try{
 runner=await harness();page=await runner.browser.newPage();await page.setContent('<!doctype html><div id="target"></div>');
 const cdp=await page.context().newCDPSession(page);
 await page.evaluate(({clockSource,deltaSource,ringSource})=>{
  // Compile the exact production kernel before warmup/sampling. Its complete
  // allocator stacks stay in the diagnostic; this supplies no gate exemption.
  const productionClock=Function('return ('+clockSource+')')(),productionDelta=Function('return ('+deltaSource+')')();
  const target=document.getElementById('target'),observer=new MutationObserver(()=>{});observer.observe(target,{attributes:true});
  window.nativeBoundaryIdentity={bounds:target.getBoundingClientRect()!==target.getBoundingClientRect(),styles:getComputedStyle(target)!==getComputedStyle(target),animations:document.getAnimations()!==document.getAnimations(),mutationRecords:observer.takeRecords()!==observer.takeRecords()};
  const nativeRing=Function(ringSource+';return writeUpdateElapsed;')(),constantRing=Function('performance',ringSource+';return writeUpdateElapsed;')({now:()=>1234.56789});
  const ringValues=new Float64Array(720),ring={values:ringValues,words:new Uint16Array(ringValues.buffer),cursor:0,length:0};
  const slots=new Float64Array(8),slotWords=new Uint16Array(slots.buffer),style=getComputedStyle(target),noop=()=>{};
  // Match present/noInline's fresh serialized style boundary, not an empty
  // attribute shortcut. Keep API-attributed allocations in the raw profiles.
  target.setAttribute('style','visibility: visible; position: absolute; left: 12.345px; top: 23.456px; width: 123.456px; height: 78.901px;');observer.takeRecords();
  const rectSnapshot=target.getBoundingClientRect(),plainSnapshot={left:rectSnapshot.left,right:rectSnapshot.right,top:rectSnapshot.top,bottom:rectSnapshot.bottom,width:rectSnapshot.width,height:rectSnapshot.height},constantNow=performance.now(),constantClock=Function('performance','return ('+clockSource+')')({now:()=>constantNow}),constantDelta=Function('performance','return ('+deltaSource+')')({now:()=>constantNow});let returnedRect=null;
  window.probeNativeBoundary=kind=>{let checksum=0;for(let i=0;i<100000;i++){
   if(kind==='animations')checksum+=document.getAnimations().length;
   else if(kind==='elementAnimations')checksum+=target.getAnimations().length;
   else if(kind==='mutationRecords')checksum+=observer.takeRecords().length;
   else if(kind==='computedStyle')checksum+=getComputedStyle(target).display.length;
   else if(kind==='styleText')checksum+=target.getAttribute('style').length;
   else if(kind==='computedProperties')checksum+=style.backgroundImage.length+style.transform.length+style.filter.length;
   else if(kind==='rafRegistration')cancelAnimationFrame(requestAnimationFrame(noop));
   else if(kind==='bounds'){const rect=target.getBoundingClientRect();slots[0]=rect.left;slots[1]=rect.right;slots[2]=rect.top;slots[3]=rect.bottom;slots[4]=rect.width;slots[5]=rect.height;}
   // Separate fresh native wrapper creation from six numeric accessor returns.
   // Preserve both raw profiles; caller-owned boxes remain caller-owned.
   else if(kind==='boundsObject')returnedRect=target.getBoundingClientRect();
   else if(kind==='boundsProperties'){slots[0]=+rectSnapshot.left;slots[1]=+rectSnapshot.right;slots[2]=+rectSnapshot.top;slots[3]=+rectSnapshot.bottom;slots[4]=+rectSnapshot.width;slots[5]=+rectSnapshot.height;}
   else if(kind==='boundsPlainProperties'){slots[0]=+plainSnapshot.left;slots[1]=+plainSnapshot.right;slots[2]=+plainSnapshot.top;slots[3]=+plainSnapshot.bottom;slots[4]=+plainSnapshot.width;slots[5]=+plainSnapshot.height;}
   else if(kind==='constantNow')constantClock(slots,0);
   else if(kind==='constantElapsed'){constantClock(slots,6);constantDelta(slots);}
   else if(kind==='performanceNow')slots[0]=performance.now();
   else if(kind==='performanceElapsed'){slots[0]=performance.now();slots[1]=performance.now()-slots[0];}
   else if(kind==='productionUpdateRingWords'){productionClock(slots,6);nativeRing(slots,ring,slotWords);}
   else if(kind==='productionUpdateRingScalar'){productionClock(slots,6);nativeRing(slots,ring);}
   else if(kind==='constantUpdateRingWords'){slots[6]=1230.12345;constantRing(slots,ring,slotWords);}
   else if(kind==='constantUpdateRingScalar'){slots[6]=1230.12345;constantRing(slots,ring);}
   else if(kind==='productionNow')productionClock(slots,0);
   else if(kind==='productionElapsed'){productionClock(slots,6);productionDelta(slots);}
   else {slots[0]=i*.123456789;checksum+=i&1;}
  }return checksum+(kind==='boundsObject'&&returnedRect?1:0);};
 },{clockSource:writePerformanceStart.toString(),deltaSource:writeUpdateDelta.toString(),ringSource:[writeUpdateDelta,writeUpdateElapsed,writeTimingSample].map(fn=>fn.toString()).join('\n')});
 report.productionRingSource=[writeUpdateDelta,writeUpdateElapsed,writeTimingSample].map(fn=>fn.toString()).join('\n');
 report.productionClockSource=writePerformanceStart.toString();report.productionDeltaSource=writeUpdateDelta.toString();
 report.interpretation='Diagnostic controls only. Caller leaf attribution is unchanged; compare raw native and matched plain/constant control stacks before inferring ownership.';
 report.nativeFreshReturnIdentity=await page.evaluate(()=>nativeBoundaryIdentity);
 for(const kind of ['control','animations','elementAnimations','mutationRecords','computedStyle','computedProperties','styleText','bounds','boundsObject','boundsProperties','boundsPlainProperties','constantNow','constantElapsed','performanceNow','performanceElapsed','productionNow','productionElapsed','productionUpdateRingWords','productionUpdateRingScalar','constantUpdateRingWords','constantUpdateRingScalar','rafRegistration']){
  // Warm the same numeric/API kernel before sampling; retain raw stacks, including
  // caller-owned boxes, rather than changing release attribution.
  await page.evaluate(kind=>probeNativeBoundary(kind),kind);
  await cdp.send('HeapProfiler.collectGarbage');await cdp.send('HeapProfiler.startSampling',{samplingInterval:1024,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});
  const checksum=await page.evaluate(kind=>probeNativeBoundary(kind),kind),raw=await cdp.send('HeapProfiler.stopSampling');
  await writeFile(artifact('native-boundary-'+kind+'.json'),JSON.stringify(raw));
  const leaves=[];function walk(node,stack=[]){const path=[...stack,node.callFrame];if(node.selfSize)leaves.push({sampledBytes:node.selfSize,stack:path});for(const child of node.children||[])walk(child,path);}walk(raw.profile.head);
  report.probes.push({kind,calls:100000,checksum,leaves});
 }
 report.passed=true;
}catch(error){report.failure=error.stack;process.exitCode=1;}finally{await writeFile(artifact('native-boundary-audit.json'),JSON.stringify(report,null,2));await runner?.cleanup();}

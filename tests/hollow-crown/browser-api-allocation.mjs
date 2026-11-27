// Diagnostic only: isolate native-return allocation from application arithmetic.
// This never changes the independent four-window release sampler or classifier.
import {readFile,writeFile} from 'node:fs/promises';
import {harness,artifact} from './test-config.mjs';
import {writePerformanceStart,writeUpdateDelta,writeRenderDelta,writeUpdateElapsed,writeRenderElapsed,writeTimingSample} from '../../public/games/hollow-crown/performance-clock.js';
import {SceneView} from '../../public/games/hollow-crown/scene.js';
import {NumericRing} from '../../public/games/hollow-crown/ring-buffer.js';
import {copyNumberWords} from '../../public/games/hollow-crown/scalar-words.js';
let runner,page;const report={passed:false,probes:[]};
try{
 runner=await harness();page=await runner.browser.newPage();await page.setContent('<!doctype html><div id="target"></div>');
 const cdp=await page.context().newCDPSession(page);
 const mainSource=await readFile(new URL('../../public/games/hollow-crown/main.js',import.meta.url),'utf8');
 const warningSource=await readFile(new URL('../../public/games/hollow-crown/warning-cue-ui.js',import.meta.url),'utf8');
 const warningFixture=await readFile(new URL('../games/hollow-crown/warning-cue-ui.test.js',import.meta.url),'utf8');
 const fixtureSource=warningFixture.slice(warningFixture.indexOf('function fixture()'),warningFixture.indexOf("test('owned journey"));
 const productionBounds=warningSource.match(/^function copyNativeBounds\(element,out\)\{[\s\S]*?^\}/m)[0];
 report.productionBounds=productionBounds;
 const productionSources={render:SceneView.prototype.render.toString(),recordRenderTiming:SceneView.prototype.recordRenderTiming.toString(),recordUpdateTiming:mainSource.match(/^function recordUpdateTiming\(\).*$/m)[0],ring:NumericRing.toString(),copy:copyNumberWords.toString(),renderDelta:writeRenderDelta.toString(),elapsed:[writeUpdateElapsed,writeRenderElapsed].map(fn=>fn.toString()).join('\n')};
 report.productionSources=productionSources;
 productionSources.tickFrame=mainSource.slice(mainSource.indexOf('function tickFrame()'),mainSource.indexOf('function dispatchEventCue'));
 await page.evaluate(({clockSource,deltaSource,ringSource,productionSources:sources,productionBounds,warningSource,fixtureSource})=>{
  const copyBounds=Function(productionBounds+';return copyNativeBounds;')();
  // Exact production validator with matched fixed DOM/style snapshots. Only
  // fresh native empty-array APIs differ; raw caller attribution is preserved.
  const makeFixture=Function(warningSource.replaceAll('export ','')+';'+fixtureSource+';return fixture;')();
  const nativePresent=makeFixture(),stablePresent=makeFixture(),empty=[];
  const nativeObserver=new MutationObserver(()=>{});
  nativePresent.document.getAnimations=()=>document.getAnimations();
  nativePresent.ui.observer.takeRecords=()=>nativeObserver.takeRecords();
  stablePresent.document.getAnimations=()=>empty;
  stablePresent.ui.observer.takeRecords=()=>empty;

  // Compile the exact production kernel before warmup/sampling. Its complete
  // allocator stacks stay in the diagnostic; this supplies no gate exemption.
  const productionClock=Function('return ('+clockSource+')')(),productionDelta=Function('return ('+deltaSource+')')();
  const target=document.getElementById('target'),observer=new MutationObserver(()=>{});observer.observe(target,{attributes:true});
  window.nativeBoundaryIdentity={bounds:target.getBoundingClientRect()!==target.getBoundingClientRect(),styles:getComputedStyle(target)!==getComputedStyle(target),animations:document.getAnimations()!==document.getAnimations(),mutationRecords:observer.takeRecords()!==observer.takeRecords()};
  const nativeRing=Function(ringSource+';return writeUpdateElapsed;')(),constantRing=Function('performance',ringSource+';return writeUpdateElapsed;')({now:()=>1234.56789});
  const ringValues=new Float64Array(720),ring={values:ringValues,words:new Uint16Array(ringValues.buffer),cursor:0,length:0};
  const slots=new Float64Array(8),slotWords=new Uint16Array(slots.buffer),style=getComputedStyle(target),noop=()=>{};
  // Exact release caller bodies with all renderer/DOM work stubbed out. Pair
  // native time with a constant-time control in the same caller, retaining raw
  // stacks for both. This diagnoses boxing; it does not exempt caller leaves.
  function callerProbe(performance){
   return Function('performance',clockSource+';'+deltaSource+';'+sources.renderDelta+';'+sources.elapsed+';'+sources.copy+';'+sources.ring+';'+
    'const frameClock=new Float64Array(11),frameClockBits=new Uint16Array(frameClock.buffer),timing={updates:new NumericRing(720),frames:new NumericRing(720)};'+sources.recordUpdateTiming+';'+
    'const state={},view={motionWork:new Float64Array(19),warningCue:{invalidate(){}},readRenderDelta(){},renderFrame(){},renderTimes:new NumericRing(720),frames:new NumericRing(720),frameCount:0};view.motionWords=new Uint16Array(view.motionWork.buffer);'+
    'const render=({'+sources.render+'}).render,recordRender=({'+sources.recordRenderTiming+'}).recordRenderTiming;'+
    // Exercise the exact orchestration too: isolate native time from the
    // simulation, HUD and renderer while retaining caller leaf attribution.
    'const run={phase:"combat",player:{},events:[]},camp={},profile={settings:{autoAim:true}},controls={read(){return state;}},warningCueUI={present(){}};'+
    'const document={hidden:false},overlay="",paused=false,disposed=false,toastUntil=Infinity,toastNode={hidden:true};'+
    'function stepFromClock(){} function syncPhase(){} function updateHud(){} function dispatchEventCue(){};view.recordFrame=()=>{};view.render=()=>null;'+sources.tickFrame+';'+
    'return {tickFrame(){frameClock[9]+=16;tickFrame();},render(){render.call(view,state,0.016,false);},renderTiming(){recordRender.call(view);},updateTiming:recordUpdateTiming};')(performance);
  }
  const nativeCallers=callerProbe(performance),constantCallers=callerProbe({now:()=>1234.56789});
  // Match present/noInline's fresh serialized style boundary, not an empty
  // attribute shortcut. Keep API-attributed allocations in the raw profiles.
  target.setAttribute('style','visibility: visible; position: absolute; left: 12.345px; top: 23.456px; width: 123.456px; height: 78.901px;');observer.takeRecords();
  const rectSnapshot=target.getBoundingClientRect(),plainSnapshot={left:rectSnapshot.left,right:rectSnapshot.right,top:rectSnapshot.top,bottom:rectSnapshot.bottom,width:rectSnapshot.width,height:rectSnapshot.height},plainElement={getBoundingClientRect:()=>plainSnapshot},constantNow=performance.now(),constantClock=Function('performance','return ('+clockSource+')')({now:()=>constantNow}),constantDelta=Function('performance','return ('+deltaSource+')')({now:()=>constantNow});let returnedRect=null;
  window.probeNativeBoundary=kind=>{let checksum=0;for(let i=0;i<100000;i++){
   if(kind==='productionPresentNativeArrays')nativePresent.present();
   else if(kind==='productionPresentStableArrays')stablePresent.present();
   else if(kind==='animations')checksum+=document.getAnimations().length;
   else if(kind==='elementAnimations')checksum+=target.getAnimations().length;
   else if(kind==='mutationRecords')checksum+=observer.takeRecords().length;
   else if(kind==='computedStyle')checksum+=getComputedStyle(target).display.length;
   else if(kind==='styleText')checksum+=target.getAttribute('style').length;
   else if(kind==='computedProperties')checksum+=style.backgroundImage.length+style.transform.length+style.filter.length;
   else if(kind==='rafRegistration')cancelAnimationFrame(requestAnimationFrame(noop));
   else if(kind==='bounds'){const rect=target.getBoundingClientRect();slots[0]=rect.left;slots[1]=rect.right;slots[2]=rect.top;slots[3]=rect.bottom;slots[4]=rect.width;slots[5]=rect.height;}
   // Separate fresh native wrapper creation from six numeric accessor returns.
   // Preserve both raw profiles; caller-owned boxes remain caller-owned.
   else if(kind==='productionBounds')copyBounds(target,slots);
   else if(kind==='plainProductionBounds')copyBounds(plainElement,slots);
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
   else if(kind==='productionRenderEntry')nativeCallers.render();
   else if(kind==='constantRenderEntry')constantCallers.render();
   else if(kind==='productionRenderTiming')nativeCallers.renderTiming();
   else if(kind==='constantRenderTiming')constantCallers.renderTiming();
   else if(kind==='productionUpdateTiming')nativeCallers.updateTiming();
   else if(kind==='constantUpdateTiming')constantCallers.updateTiming();
   else if(kind==='productionTickFrame')nativeCallers.tickFrame();
   else if(kind==='constantTickFrame')constantCallers.tickFrame();
   else {slots[0]=i*.123456789;checksum+=i&1;}
  }return checksum+(kind==='boundsObject'&&returnedRect?1:0);};
 },{clockSource:writePerformanceStart.toString(),deltaSource:writeUpdateDelta.toString(),ringSource:[writeUpdateDelta,writeRenderDelta,writeUpdateElapsed,writeRenderElapsed,writeTimingSample].map(fn=>fn.toString()).join('\n'),productionSources,productionBounds,warningSource,fixtureSource});
 report.productionRingSource=[writeUpdateDelta,writeUpdateElapsed,writeRenderElapsed,writeTimingSample].map(fn=>fn.toString()).join('\n');
 report.productionClockSource=writePerformanceStart.toString();report.productionDeltaSource=writeUpdateDelta.toString();
 report.interpretation='Diagnostic controls only. Caller leaf attribution is unchanged; compare raw native and matched plain/constant control stacks before inferring ownership.';
 report.nativeFreshReturnIdentity=await page.evaluate(()=>nativeBoundaryIdentity);
 for(const kind of ['control','productionPresentStableArrays','productionPresentNativeArrays','animations','elementAnimations','mutationRecords','computedStyle','computedProperties','styleText','bounds','boundsObject','productionBounds','plainProductionBounds','boundsProperties','boundsPlainProperties','constantNow','constantElapsed','performanceNow','performanceElapsed','productionNow','productionElapsed','productionUpdateRingWords','productionUpdateRingScalar','constantUpdateRingWords','constantUpdateRingScalar','productionRenderEntry','constantRenderEntry','productionRenderTiming','constantRenderTiming','productionUpdateTiming','constantUpdateTiming','productionTickFrame','constantTickFrame','rafRegistration']){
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

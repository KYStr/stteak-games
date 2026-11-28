import assert from 'node:assert/strict';
import {additionalHot,inclusiveWindow} from './allocation-classifier.mjs';
// Diagnostic only: isolate native-return allocation from application arithmetic.
// This never changes the independent four-window release sampler or classifier.
import {allocationTypes} from './allocation-types.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {harness,artifact,url} from './test-config.mjs';
import {writePerformanceStart,writeUpdateElapsed,writeRenderElapsed,writeUpdateDelta,writeRenderDelta} from '../../public/games/hollow-crown/performance-clock.js';
import {SceneView} from '../../public/games/hollow-crown/scene.js';
import {setEulerAxis,writeEulerQuaternion} from '../../public/games/hollow-crown/actor-matrices.js';
import {NumericRing} from '../../public/games/hollow-crown/ring-buffer.js';
import {copyNumberWords} from '../../public/games/hollow-crown/scalar-words.js';
let runner,page,cdp;const report={passed:false,probes:[]};
try{
 runner=await harness();report.browser=runner.browser.version();report.baseUrl=url;report.sourceMode='Local production bodies compiled into the remote page; fixture dependencies served by baseUrl';page=await runner.browser.newPage();await page.goto(new URL('countdown-fixture.html',url).href);await page.waitForFunction(()=>!!window.countdownRules);
 await page.evaluate(()=>{const target=document.createElement('div');target.id='target';document.body.append(target);});
 cdp=await page.context().newCDPSession(page);
 const samplerSource=await readFile(new URL('./allocation.mjs',import.meta.url),'utf8');
 const hot=Function('return '+samplerSource.match(/^const hot=(.*);$/m)[1])(),eventSites=Function('return '+samplerSource.match(/^const eventSites=(.*);$/m)[1])();
 const mainSource=await readFile(new URL('../../public/games/hollow-crown/main.js',import.meta.url),'utf8');
 const warningSourcePath=process.env.HOLLOW_WARNING_SOURCE||new URL('../../public/games/hollow-crown/warning-cue-ui.js',import.meta.url);
 const warningSource=await readFile(warningSourcePath,'utf8');report.measuredWarningSource={path:String(warningSourcePath),sha256:createHash('sha256').update(warningSource).digest('hex')};
 const warningFixture=await readFile(new URL('../games/hollow-crown/warning-cue-ui.test.js',import.meta.url),'utf8');
 const fixtureSource=warningFixture.slice(warningFixture.indexOf('function fixture()'),warningFixture.indexOf("test('owned journey"));
 const productionBounds=warningSource.match(/^function copyNativeBounds\(element,out\)\{[\s\S]*?^\}/m)[0];
 report.productionBounds=productionBounds;
 const productionSources={warningOpacity:SceneView.prototype.writeWarningOpacity.toString(),render:SceneView.prototype.render.toString(),recordRenderTiming:SceneView.prototype.recordRenderTiming.toString(),recordUpdateTiming:mainSource.match(/^function recordUpdateTiming\(\).*$/m)[0],ring:NumericRing.toString(),copy:copyNumberWords.toString(),renderDelta:writeRenderElapsed.toString(),elapsed:[writeUpdateDelta,writeRenderDelta,writeUpdateElapsed,writeRenderElapsed].map(fn=>fn.toString()).join('\n')};
 const rulesSource=await readFile(new URL('../../public/games/hollow-crown/rules.js',import.meta.url),'utf8');
 report.sourceHashes=Object.fromEntries(await Promise.all(['main.js','warning-cue-ui.js','performance-clock.js','scene.js','rules.js','actor-matrices.js','index.html','style.css'].map(async name=>[name,createHash('sha256').update(await readFile(new URL('../../public/games/hollow-crown/'+name,import.meta.url))).digest('hex')])));
 productionSources.cone=rulesSource.match(/^function coneSpreadWithin\(a,w\)\{[\s\S]*?^\}/m)[0];
 productionSources.setEulerAxis=setEulerAxis.toString();productionSources.writeEulerQuaternion=writeEulerQuaternion.toString();
 productionSources.warningPose=SceneView.prototype.writeWarningPose.toString();
 productionSources.still=warningSource.match(/^function still\(element,animations\)\{[\s\S]*?^\}/m)[0];
 productionSources.blocked=rulesSource.match(/^function blockedAt\(room,numeric\)\{[\s\S]*?^\}/m)[0];
 report.productionSources=productionSources;
 productionSources.tick=mainSource.match(/^function tick\(now\).*$/m)[0];
 productionSources.tickFrame=mainSource.slice(mainSource.indexOf('function tickFrame()'),mainSource.indexOf('function dispatchEventCue'));
 await page.evaluate(({clockSource,deltaSource,ringSource,productionSources:sources,productionBounds,warningSource,fixtureSource})=>{
  const copyBounds=Function(productionBounds+';return copyNativeBounds;')();
  // Exact production validator with matched fixed DOM/style snapshots. Only
  // fresh native empty-array APIs differ; raw caller attribution is preserved.
  const makeFixture=Function(warningSource.replaceAll('export ','')+';'+fixtureSource+';return fixture;')();
  const nativePresent=makeFixture(),stablePresent=makeFixture(),empty=[],nativeBoundsPresent=makeFixture();
  const still=Function(sources.still+';return still;')();
  const nativeObserver=new MutationObserver(()=>{});
  nativePresent.document.getAnimations=()=>document.getAnimations();
  nativePresent.ui.observer.takeRecords=()=>nativeObserver.takeRecords();
  stablePresent.document.getAnimations=()=>empty;
  stablePresent.ui.observer.takeRecords=()=>empty;
  nativeBoundsPresent.document.getAnimations=()=>empty;nativeBoundsPresent.ui.observer.takeRecords=()=>empty;

  // Compile the exact production kernel before warmup/sampling. Its complete
  // allocator stacks stay in the diagnostic; this supplies no gate exemption.
  const productionClock=Function('return ('+clockSource+')')(),productionDelta=Function(deltaSource+';return writeUpdateElapsed;')();
  const target=document.getElementById('target'),observer=new MutationObserver(()=>{});observer.observe(target,{attributes:true});
  window.nativeBoundaryIdentity={bounds:target.getBoundingClientRect()!==target.getBoundingClientRect(),styles:getComputedStyle(target)!==getComputedStyle(target),animations:document.getAnimations()!==document.getAnimations(),mutationRecords:observer.takeRecords()!==observer.takeRecords()};
  const nativeRing=Function(ringSource+';return writeUpdateElapsed;')(),constantRing=Function('performance',ringSource+';return writeUpdateElapsed;')({now:()=>1234.56789});
  const ringValues=new Float64Array(720),ring={values:ringValues,words:new Uint16Array(ringValues.buffer),cursor:0,length:0};
  const boundsElement=document.createElement('div');boundsElement.style.cssText='position:fixed;inset:0';document.body.append(boundsElement);
  nativeBoundsPresent.nodes.get('world').getBoundingClientRect=()=>boundsElement.getBoundingClientRect();
  const nativeBoundsEntry=nativeBoundsPresent.ui.canvasBounds,plainBoundsEntry=stablePresent.ui.canvasBounds;
  if(nativeBoundsPresent.present()!=='扇形提示：蓄勢'||stablePresent.present()!=='扇形提示：蓄勢')throw Error('Bounds controls must traverse an accepted current candidate');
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
    'const renderUnavailable=false;function requestAnimationFrame(){return 1;}'+sources.tick+';'+
    'function stepFromClock(){} function syncPhase(){} function updateHud(){} function dispatchEventCue(){};view.recordFrame=()=>{};view.render=()=>null;'+sources.tickFrame+';'+
    'return {tick(){tick(1234.56789);},tickFrame(){frameClock[9]+=16.666666667;tickFrame();},render(){render.call(view,state,0.016,false);},renderTiming(){recordRender.call(view);},updateTiming:recordUpdateTiming};')(performance);
  }
  const cone=Function(sources.cone+';return coneSpreadWithin;')();
  const collider=new Float64Array([1.125,2.25,.75,0,0,0,0,NaN,NaN,NaN,-3.25,-1.125,2.25,3.75]);
  const blocked=Function('colliderBounds','blocked',sources.blocked+';return blockedAt;')(()=>collider,()=>{throw Error('Unexpected scalar fallback');});
  const coneInput=new Float64Array([0,0,0,0,0,1.23456789]),coneWork=new Float64Array(15),blockedWork=new Float64Array(15),room={};
  coneWork[9]=.67890123;coneWork[11]=.12345678;blockedWork[0]=.123456;blockedWork[1]=.234567;blockedWork[14]=.345678;
  const {startTutorial,step}=window.countdownRules,teacher=startTutorial(),teacherInput={};teacher.tutorial.step=3;
  const nativeCallers=callerProbe(performance),constantCallers=callerProbe({now:()=>1234.56789});
  const writePose=Function('numericStorage',sources.writeEulerQuaternion+';'+sources.setEulerAxis+';return ({'+sources.warningPose+'}).writeWarningPose;')(()=>{throw Error('Unexpected numeric fallback');});
  const poseEnemy={state:'telegraph'},poseOwner={numericOwner:poseEnemy,numericValues:new Float64Array(3)},poseValues=new Float64Array([1.23456789,-2.3456789,.123456789]);
  const poseRecord={attackRef:{},attackValues:poseValues,pose:new Float64Array(5),colorState:'telegraph',group:{position:{values:new Float64Array(3)},rotation:{values:new Float64Array([0,.123456789,0]),_order:'XYZ'},quaternion:{values:new Float64Array(4)}}},poseView={writeWarningOpacity(){}};
  const writeOpacity=Function('return ({'+sources.warningOpacity+'}).writeWarningOpacity;')();
  const opacityOwner={motionClock:new Float64Array([1.23456789])},opacityRecord={pose:new Float64Array(5),opacity:new Float64Array(1),tickOpacity:new Float64Array(1),material:{opacity:0},tickMaterial:{opacity:0}};
  // Hold API results in preallocated diagnostic storage so allocation tracking
  // can name surviving objects. These probes are separate from release sampling.
  const retainedNativeResults=new Array(100000).fill(null);
  window.clearNativeResults=()=>retainedNativeResults.fill(null);
  // Match present/noInline's fresh serialized style boundary, not an empty
  // attribute shortcut. Keep API-attributed allocations in the raw profiles.
  target.setAttribute('style','visibility: visible; position: absolute; left: 12.345px; top: 23.456px; width: 123.456px; height: 78.901px;');observer.takeRecords();
  const rectSnapshot=target.getBoundingClientRect(),plainSnapshot={left:rectSnapshot.left,right:rectSnapshot.right,top:rectSnapshot.top,bottom:rectSnapshot.bottom,width:rectSnapshot.width,height:rectSnapshot.height},plainElement={getBoundingClientRect:()=>plainSnapshot},constantNow=performance.now(),constantClock=Function('performance','return ('+clockSource+')')({now:()=>constantNow}),constantDelta=Function('performance',deltaSource+';return writeUpdateElapsed;')({now:()=>constantNow});let returnedRect=null;
  window.probeNativeBoundary=kind=>{let checksum=0;for(let i=0;i<100000;i++){
   if(kind==='productionWarningPose'){poseValues[0]=i/137;poseValues[1]=-i/139;poseValues[2]=i/143;writePose.call(poseView,poseRecord,poseEnemy,poseOwner);}
   else if(kind==='productionReadBoundsNative'){nativeBoundsPresent.ui.boundsVersion++;nativeBoundsPresent.ui.readBounds(nativeBoundsPresent.nodes.get('world'),nativeBoundsEntry);}
   else if(kind==='productionReadBoundsPlain'){stablePresent.ui.boundsVersion++;stablePresent.ui.readBounds(stablePresent.nodes.get('world'),plainBoundsEntry);}
   else if(kind==='productionPresentNativeBounds'){nativeBoundsPresent.ui.boundsDirty=true;nativeBoundsPresent.present();}
   else if(kind==='productionStillNative')checksum+=still(target,null);
   else if(kind==='productionStillInventory')checksum+=still(target,empty);
   else if(kind==='retainedBounds')retainedNativeResults[i]=target.getBoundingClientRect();
   else if(kind==='retainedBoundsProperties')retainedNativeResults[i]=rectSnapshot.left;
   else if(kind==='retainedPlainProperties')retainedNativeResults[i]=plainSnapshot.left;
   else if(kind==='retainedPerformanceNow')retainedNativeResults[i]=performance.now();
   else if(kind==='retainedConstantNow')retainedNativeResults[i]=constantNow;
   else if(kind==='retainedGradientText')retainedNativeResults[i]=window.nativeGradientStyle.backgroundImage;
   else if(kind==='productionPresentDOM'||kind==='productionPresentDOMStableArrays')window.probeRealPresent();
   else if(kind==='productionReadBoundsRealFixed')window.probeRealBounds();
   else if(kind==='productionPresentDOMDirtyBounds')window.probeRealPresentDirty();
   else if(kind==='activeTeacherCombat'){step(teacher,teacherInput,.016666666667);teacher.events.length=0;}
   else if(kind==='productionWarningOpacity'){opacityOwner.motionClock[0]=i/137;writeOpacity.call(opacityOwner,opacityRecord,!!(i&1));}
   else if(kind==='retainedAnimationArrays')retainedNativeResults[i]=document.getAnimations();
   else if(kind==='retainedMutationArrays')retainedNativeResults[i]=observer.takeRecords();
   else if(kind==='productionConeSpread')checksum+=cone(coneInput,coneWork);
   else if(kind==='productionBlockedAt')checksum+=blocked(room,blockedWork);
   else if(kind==='productionPresentNativeArrays')nativePresent.present();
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
   else if(kind==='constantElapsed'){constantClock(slots,6);constantDelta(slots,ring,slotWords);}
   else if(kind==='performanceNow')slots[0]=performance.now();
   else if(kind==='performanceElapsed'){slots[0]=performance.now();slots[1]=performance.now()-slots[0];}
   else if(kind==='productionUpdateRingWords'){productionClock(slots,6);nativeRing(slots,ring,slotWords);}
   else if(kind==='productionUpdateRingScalar'){productionClock(slots,6);nativeRing(slots,ring);}
   else if(kind==='constantUpdateRingWords'){slots[6]=1230.12345;constantRing(slots,ring,slotWords);}
   else if(kind==='constantUpdateRingScalar'){slots[6]=1230.12345;constantRing(slots,ring);}
   else if(kind==='productionNow')productionClock(slots,0);
   else if(kind==='productionElapsed'){productionClock(slots,6);productionDelta(slots,ring,slotWords);}
   else if(kind==='productionRenderEntry')nativeCallers.render();
   else if(kind==='constantRenderEntry')constantCallers.render();
   else if(kind==='productionRenderTiming')nativeCallers.renderTiming();
   else if(kind==='constantRenderTiming')constantCallers.renderTiming();
   else if(kind==='productionUpdateTiming')nativeCallers.updateTiming();
   else if(kind==='constantUpdateTiming')constantCallers.updateTiming();
   else if(kind==='productionTick')nativeCallers.tick();
   else if(kind==='constantTick')constantCallers.tick();
   else if(kind==='productionTickFrame')nativeCallers.tickFrame();
   else if(kind==='constantTickFrame')constantCallers.tickFrame();
   else {slots[0]=i*.123456789;checksum+=i&1;}
  }if(kind==='activeTeacherCombat'&&(teacher.phase!=='tutorial'||teacher.tutorial.step!==3))throw Error('Teacher combat diagnostic left active practice');return checksum+(kind==='boundsObject'&&returnedRect?1:0);};
 },{clockSource:writePerformanceStart.toString(),deltaSource:[writeUpdateDelta,writeUpdateElapsed].map(fn=>fn.toString()).join('\n'),ringSource:[writeUpdateDelta,writeRenderDelta,writeUpdateElapsed,writeRenderElapsed].map(fn=>fn.toString()).join('\n'),productionSources,productionBounds,warningSource,fixtureSource});
 report.productionRingSource=[writeUpdateDelta,writeRenderDelta,writeUpdateElapsed,writeRenderElapsed].map(fn=>fn.toString()).join('\n');
 report.productionClockSource=writePerformanceStart.toString();report.productionDeltaSource=writeUpdateElapsed.toString();
 report.interpretation='Diagnostic controls only. Caller leaf attribution is unchanged; compare raw native and matched plain/constant control stacks before inferring ownership.';
 report.nativeFreshReturnIdentity=await page.evaluate(()=>nativeBoundaryIdentity);
 const kinds=['control','productionWarningPose','productionReadBoundsNative','productionReadBoundsPlain','productionPresentNativeBounds','productionStillNative','productionStillInventory','retainedBounds','productionPresentStableArrays','productionPresentNativeArrays','animations','elementAnimations','mutationRecords','computedStyle','computedProperties','styleText','bounds','boundsObject','productionBounds','plainProductionBounds','boundsProperties','boundsPlainProperties','constantNow','constantElapsed','performanceNow','performanceElapsed','productionNow','productionElapsed','productionUpdateRingWords','productionUpdateRingScalar','constantUpdateRingWords','constantUpdateRingScalar','productionRenderEntry','constantRenderEntry','productionRenderTiming','constantRenderTiming','productionUpdateTiming','constantUpdateTiming','productionTickFrame','constantTickFrame','productionTick','constantTick','productionConeSpread','productionBlockedAt','activeTeacherCombat','productionWarningOpacity','retainedAnimationArrays','retainedMutationArrays','rafRegistration','retainedBoundsProperties','retainedPlainProperties','productionPresentDOM','retainedGradientText'];
 // Optional diagnostic selection only. Release sampler, classifiers, call count,
 // warmup and zero-byte assertions are unchanged; default runs every control.
 kinds.push('retainedPerformanceNow','retainedConstantNow','productionPresentDOMStableArrays','productionReadBoundsRealFixed','productionPresentDOMDirtyBounds');
 const selected=process.env.HOLLOW_NATIVE_PROBES?.split(',')||kinds;
 assert.ok(selected.length&&selected.every(kind=>kinds.includes(kind)),'known diagnostic probe names');report.selectedProbes=selected;
 let realDOMReady=false;
 for(const kind of selected){
  if((kind==='productionPresentDOM'||kind==='productionPresentDOMStableArrays'||kind==='retainedGradientText'||kind==='productionReadBoundsRealFixed'||kind==='productionPresentDOMDirtyBounds')&&!realDOMReady){
   const html=await readFile(new URL('../../public/games/hollow-crown/index.html',import.meta.url),'utf8'),css=await readFile(new URL('../../public/games/hollow-crown/style.css',import.meta.url),'utf8');
   await page.evaluate(({html,css,warningSource})=>{
    // innerHTML leaves the required boot script inert. No game loop or renderer
    // competes with this isolated real DOM/CSSOM validator measurement.
    document.documentElement.innerHTML=html;document.querySelector('link[rel="stylesheet"]').remove();
    const style=document.createElement('style');style.textContent=css;document.head.append(style);
    document.body.dataset.menu='false';document.body.dataset.tutorial='true';document.getElementById('overlay').replaceChildren();
    for(const id of ['hud','tutorial','action-feedback'])document.getElementById(id).hidden=false;
    document.getElementById('tutorial-copy').textContent='觀察守衛的蓄勢與出招';
    const UI=Function(warningSource.replaceAll('export ','')+';return WarningCueUI;')(),ui=new UI(document,window),candidate={kind:'windup',rect:new Float64Array([-.1,.1,-.3,-.1])};
    window.nativeGradientStyle=getComputedStyle(document.getElementById('vignette'));
    window.probeRealPresent=()=>ui.present(candidate,true);
    window.probeRealBounds=()=>{ui.boundsVersion++;ui.readBounds(ui.canvas,ui.canvasBounds);};
    window.probeRealPresentDirty=()=>{ui.boundsDirty=true;ui.present(candidate,true);};
    const nativeAnimations=document.getAnimations,nativeRecords=ui.observer.takeRecords,empty=[],fixed=()=>empty;
    // Matched mechanism control only: suppress fresh native array returns in
    // this static document, never in production or the release gate. Native
    // controls separately retain and type the arrays. No trust is cached in UI.
    window.setRealInventoryMode=stable=>{document.getAnimations=stable?fixed:nativeAnimations;ui.observer.takeRecords=stable?fixed:nativeRecords;};
    ui.present(candidate,true);
    if(document.getElementById('warning-cue-text').textContent!=='扇形提示：蓄勢')throw Error('Real DOM probe must accept the current unobstructed candidate');
   },{html,css,warningSource});realDOMReady=true;
  }
  if(kind==='productionPresentDOM'||kind==='productionPresentDOMStableArrays')await page.evaluate(stable=>setRealInventoryMode(stable),kind==='productionPresentDOMStableArrays');
  // Warm the same numeric/API kernel before sampling; retain raw stacks, including
  // caller-owned boxes, rather than changing release attribution.
  await cdp.send('HeapProfiler.startTrackingHeapObjects',{trackAllocations:true});
  await page.evaluate(kind=>{clearNativeResults();return probeNativeBoundary(kind);},kind);
  await page.evaluate(()=>clearNativeResults());
  await cdp.send('HeapProfiler.collectGarbage');await cdp.send('HeapProfiler.startSampling',{samplingInterval:1024,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});
  const checksum=await page.evaluate(kind=>probeNativeBoundary(kind),kind),raw=await cdp.send('HeapProfiler.stopSampling');
  if(kind==='productionPresentDOM'||kind==='productionPresentDOMStableArrays')assert.equal(await page.locator('#warning-cue-text').textContent(),'扇形提示：蓄勢','real DOM candidate remains accepted after the measured interval');
  await writeFile(artifact('native-boundary-'+kind+'.json'),JSON.stringify(raw));
  const leaves=[];function walk(node,stack=[]){const path=[...stack,node.callFrame];if(node.selfSize)leaves.push({sampledBytes:node.selfSize,stack:path});for(const child of node.children||[])walk(child,path);}walk(raw.profile.head);
  const chunks=[],onChunk=({chunk})=>chunks.push(chunk);cdp.on('HeapProfiler.addHeapSnapshotChunk',onChunk);
  try{await cdp.send('HeapProfiler.takeHeapSnapshot',{reportProgress:false});}finally{cdp.off('HeapProfiler.addHeapSnapshotChunk',onChunk);await cdp.send('HeapProfiler.stopTrackingHeapObjects');}
  const snapshot=JSON.parse(chunks.join(''));await writeFile(artifact('native-types-'+kind+'.heapsnapshot'),JSON.stringify(snapshot));
  const productionFunctions=new Set([...hot,...additionalHot]);
  const allocatorTypes=allocationTypes(snapshot,{applicationFunctions:[...productionFunctions]});
  const allocationStacks=leaves.map(row=>{
   const leaf=row.stack.at(-1),application=/\/games\/hollow-crown\/(?!vendor\/|assets\/)[^/]+\.js$/.test(leaf?.url)||productionFunctions.has(leaf?.functionName);
   return {bytes:row.sampledBytes,leafOwner:application?'application':'browser/test',category:row.stack.some(f=>eventSites.has(f.functionName))?'event/transition':application&&hot.has(leaf.functionName)?'application-hot-loop':'other',stack:row.stack.map(f=>({function:f.functionName,url:f.url}))};
  });
  const classified=inclusiveWindow({mode:kind,frames:100000,applicationHotLoopBytes:allocationStacks.filter(r=>r.category==='application-hot-loop').reduce((n,r)=>n+r.bytes,0),allocationStacks});
  report.probes.push({kind,calls:100000,checksum,leaves,allocatorTypes,classified,ownershipStatus:'Unresolved until allocator types and matched native/plain or constant controls agree; application leaf attribution is preserved.',note:'Snapshot types describe surviving objects only. Collected sampled objects remain unknown; stack ancestry alone never establishes type or native ownership.'});
  await writeFile(artifact('native-boundary-audit.json'),JSON.stringify(report,null,2));
 }
 await cdp.detach();cdp=null;
 for(const probe of report.probes)assert.equal(probe.classified.totalHotBytes,0,probe.kind+' zero production hot bytes');
 report.passed=true;
}catch(error){report.failure=error.stack;process.exitCode=1;}finally{await writeFile(artifact('native-boundary-audit.json'),JSON.stringify(report,null,2));try{await cdp?.detach();}finally{await runner?.cleanup();}}

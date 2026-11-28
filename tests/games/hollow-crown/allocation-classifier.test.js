import test from 'node:test';import assert from 'node:assert/strict';
import {inclusiveWindow,isAdditionalHot} from '../../hollow-crown/allocation-classifier.mjs';
test('inclusive fixture covers extracted first-party hot leaves once and preserves events/vendor',()=>{
 const names=['shakeIdle','readActorPose','writeActorPose','typedDistanceWithin','readCandidateRect','readViewport','writeObjectiveCoreScale','presentActorPose','updateHudMeters'];
 const row=(name,bytes,category='other',leafOwner='application')=>({bytes,category,leafOwner,stack:[{function:name,url:leafOwner==='application'?'http://localhost/games/hollow-crown/scene.js':'http://localhost/games/hollow-crown/vendor/three.module.js'}]});
 const hot=names.map((n,i)=>row(n,(i+1)*16)),original=row('warningMaterial',128,'application-hot-loop'),event=row('updateHudMeters',256,'event/transition'),vendor=row('readActorPose',512,'other','library');
 event.stack.unshift({function:'enterRoom',url:'http://localhost/games/hollow-crown/rules.js'});
 for(const s of hot)assert.equal(isAdditionalHot(s),true);for(const s of [original,event,vendor])assert.equal(isAdditionalHot(s),false);
 const result=inclusiveWindow({mode:'fixture',frames:100,applicationHotLoopBytes:128,allocationStacks:[...hot,original,event,vendor]});
 assert.equal(result.originalHotBytes,128);assert.equal(result.additionalHotBytes,720);assert.equal(result.totalHotBytes,848);assert.equal(event.category,'event/transition');assert.equal(result.additionalStacks.length,9);
});

test('clock and extracted action/spark kernels remain covered without native exemptions',()=>{
 assert.equal(isAdditionalHot({leafOwner:'application',category:'other',stack:[{function:'flushMutations'}]}),true);
 for(const name of ['positiveRenderDelta','captureBillboardOrientation','coneSpreadWithin','lineClearTyped','prepareConeSpread','prepareConeAngle','prepareConeTrig','prepareConeArc','prepareConeRadius','writeUpdateDelta','writeRenderDelta','writeTimingSample','prepareShapeDistance','typedCircleHits','typedRingHits','hudHpIndex','toastExpired','writePerformanceStart','writeUpdateElapsed','writeRenderElapsed','prepareHpLabels','invalidateEntry','hudTimeChanged','hudRememberTime','rootAuxClear','rootAuxHas','rootAuxAdd','hudObjectiveCountsChanged','hudEnemyAlive','hudCharging','hudChargeReady','hudLowEnergy','expandTouchBounds','prepareSubstep','copyNativeBounds','witnessedBounds','copyNumberWords','sameNumberWords','numericWords','pushWords'])assert.equal(isAdditionalHot({leafOwner:'application',category:'other',stack:[{function:name}]}),true,name);
 for(const name of ['writePerformanceNow','actorAction','readSparkAge','writeSparkPose','readBounds','tickFrame','recordUpdateTiming','recordRenderTiming','typedLineHits','typedConeHits','hudHpChanged','hudEnergyChanged','ageEffects','compact','hudHpLabel','hudEnergyLabel','hudPlayerMeter','hudChargeMeter','hudBossMeter','mixerScalar'])assert.equal(isAdditionalHot({leafOwner:'application',category:'other',stack:[{function:name}]}),true,name);
});

test('wave arrival non-event application leaf contributes all 16384 bytes',()=>{
 const leaf={bytes:16384,leafOwner:'application',category:'other',stack:[{function:'advanceWaveArrival'}]};
 const result=inclusiveWindow({mode:'countdown',frames:60,applicationHotLoopBytes:0,allocationStacks:[leaf]});
 assert.equal(result.additionalHotBytes,16384);assert.equal(result.totalHotBytes,16384);
 assert.equal(isAdditionalHot({...leaf,category:'event/transition'}),false);
});

test('warning opacity and both clock arithmetic kernels remain inclusive hot sites',()=>{
 const allocationStacks=['writeWarningOpacity','writeUpdateDelta','writeRenderDelta'].map(name=>({bytes:16392,leafOwner:'application',category:'other',stack:[{function:name}]}));
 assert.equal(inclusiveWindow({mode:'combat',frames:100,applicationHotLoopBytes:0,allocationStacks}).totalHotBytes,49176);
});

const nativeModule=await import('../../hollow-crown/native-floor-registry.mjs');
const {readFileSync}=await import('node:fs');
const registeredStack=()=>({bytes:32768,leafOwner:'application',category:'application-hot-loop',stack:[
 {function:'tick',url:'http://localhost/games/hollow-crown/main.js'},
 {function:'tickFrame',url:'http://localhost/games/hollow-crown/main.js'},
 {function:'present',url:'http://localhost/games/hollow-crown/warning-cue-ui.js'}
]});
const fixtureWindow=rows=>({mode:'combat',frames:100,applicationHotLoopBytes:rows.reduce((n,s)=>n+s.bytes,0),allocationStacks:rows});

test('proof-registered present has separate native bytes and zero application total',()=>{
 assert.equal(nativeModule.nativeFloorRegistry.valid,true,JSON.stringify(nativeModule.nativeFloorRegistry.errors));
 const raw=registeredStack(),classified=nativeModule.classifyAllocationStack(raw);
 assert.equal(classified.category,'native-return-floor');assert.equal(raw.category,'application-hot-loop');
 assert.equal(isAdditionalHot(classified),false);
 const report=inclusiveWindow(fixtureWindow([classified]));
 assert.equal(report.applicationHotLoopBytes,0);assert.equal(report.totalHotBytes,0);
 assert.equal(report.allApplicationBytes,0);assert.equal(report.nativeFloorBytes,32768);
 assert.equal(report.nativeFloorStacks.length,1);assert.equal(report.nativeFloorOnlyRegistered,true);
});

test('source hash mismatch fails closed even for previously tagged native stacks',()=>{
 const context=nativeModule.loadNativeFloorRegistry({read:(url,...args)=>url.pathname.endsWith('/public/games/hollow-crown/warning-cue-ui.js')?'changed source':readFileSync(url,...args)});
 assert.equal(context.valid,false);assert.match(context.errors[0],/Source hash mismatch/);
 const row={...registeredStack(),category:'native-return-floor'};
 assert.equal(nativeModule.classifyAllocationStack(row,context).category,'application-hot-loop');
 const report=inclusiveWindow(fixtureWindow([row]),context);
 assert.equal(report.applicationHotLoopBytes,32768);assert.equal(report.nativeFloorBytes,0);
 assert.equal(report.nativeFloorOnlyRegistered,false);assert.equal(report.nativeFloorRegistryValid,false);
});

test('missing proof refs, missing proof files/keys, and mismatched registry path fail closed',()=>{
 const registryUrl=new URL('../../hollow-crown/native-floor-registry.json',import.meta.url);
 const registry=JSON.parse(readFileSync(registryUrl));
 const altered=change=>{const copy=structuredClone(registry);change(copy.sites[0]);return nativeModule.loadNativeFloorRegistry({read:(url,...args)=>url.href===registryUrl.href?JSON.stringify(copy):readFileSync(url,...args)});};
 for(const context of [altered(s=>delete s.proofRefs),altered(s=>s.path='public/games/hollow-crown/scene.js'),altered(s=>s.proofRefs[0].path='./missing/report.json'),altered(s=>s.proofRefs[0].key='missing.key'),altered(s=>delete s.conditions)]){
  assert.equal(context.valid,false);const report=inclusiveWindow(fixtureWindow([registeredStack()]),context);
  assert.equal(report.nativeFloorBytes,0);assert.equal(report.applicationHotLoopBytes,32768);
 }
});

test('unregistered present paths, similar names, parents and descendants remain application',()=>{
 const variants=[
  s=>s.stack.at(-1).url='http://localhost/games/hollow-crown/scene.js',
  s=>s.stack.at(-1).url='http://localhost/other/warning-cue-ui.js',
  s=>s.stack.at(-1).function='presentLike',
  s=>s.stack.at(-2).function='otherCaller',
  s=>s.stack.at(-2).url='http://localhost/games/hollow-crown/scene.js',
  s=>s.stack.push({function:'maskStyleOkay',url:'http://localhost/games/hollow-crown/warning-cue-ui.js'}),
  s=>s.stack.splice(-1,0,{function:'wrapper',url:'http://localhost/games/hollow-crown/main.js'})
 ];
 for(const change of variants){const row=registeredStack();change(row);assert.equal(nativeModule.classifyAllocationStack(row).category,'application-hot-loop');const report=inclusiveWindow(fixtureWindow([row]));assert.equal(report.nativeFloorBytes,0);assert.equal(report.applicationHotLoopBytes,row.bytes);}
});

test('timing names at unregistered paths, player and warning leaves remain application',()=>{
 const names=['tickFrame','writeUpdateElapsed','writeRenderElapsed','updatePlayer','writeWarningPose'];
 const rows=names.map(name=>{const row=registeredStack();row.stack.at(-1).function=name;row.category='other';return row;});
 // updatePlayer is in the sampler hot set; extracted leaves are inclusive hot.
 rows[3].category='application-hot-loop';
 const report=inclusiveWindow(fixtureWindow([...rows,nativeModule.classifyAllocationStack(registeredStack())]));
 assert.equal(report.applicationHotLoopBytes,5*32768);assert.equal(report.totalHotBytes,5*32768);
 assert.equal(report.nativeFloorBytes,32768);assert.equal(report.nativeFloorStacks.length,1);
});

test('unclassified new application leaves beneath tickFrame and forged native claims cannot disappear',()=>{
 const row=registeredStack();row.category='other';row.stack.at(-1).function='newApplicationLeaf';
 assert.equal(inclusiveWindow(fixtureWindow([row])).applicationHotLoopBytes,row.bytes);
 row.category='native-return-floor';
 const report=inclusiveWindow(fixtureWindow([row]));assert.equal(report.nativeFloorOnlyRegistered,false);
 assert.equal(report.applicationHotLoopBytes,row.bytes);assert.equal(report.nativeFloorBytes,0);
});

const registryUrl=new URL('../../hollow-crown/native-floor-registry.json',import.meta.url);
const registryFixture=JSON.parse(readFileSync(registryUrl));
const timingSites=registryFixture.sites.slice(1,4);
const siteStack=site=>({bytes:16392,leafOwner:'application',category:'other',stack:[
 {function:site.parent.function,url:site.parent.function==='(root)'?'':'https://fixture.test/'+site.parent.path.replace(/^public\//,'')},
 {function:site.leaf,url:'https://fixture.test/'+site.path.replace(/^public\//,'')+'?cache=1'}
]});
const loadAlteredRegistry=change=>{
 const copy=structuredClone(registryFixture);change(copy);
 return nativeModule.loadNativeFloorRegistry({read:(url,...args)=>url.href===registryUrl.href?JSON.stringify(copy):readFileSync(url,...args)});
};
const assertGlobalApplication=context=>{
 assert.equal(context.valid,false);
 const rows=registryFixture.sites.map(site=>({...siteStack(site),category:'native-return-floor'}));
 for(const row of rows)assert.equal(nativeModule.classifyAllocationStack(row,context).category,'application-hot-loop');
 const result=inclusiveWindow(fixtureWindow(rows),context);
 assert.equal(result.nativeFloorBytes,0);assert.equal(result.applicationHotLoopBytes,5*16392);
 assert.equal(result.nativeFloorOnlyRegistered,false);assert.equal(result.nativeFloorRegistryValid,false);
};

test('all three exact timing leaves have separate native bytes, site IDs and no inclusive application bytes',()=>{
 for(const site of timingSites){
  const raw=siteStack(site),row=nativeModule.classifyAllocationStack(raw);
  assert.equal(row.category,'native-return-floor',site.leaf);assert.equal(row.nativeFloorSite,site.id);
  assert.equal(raw.category,'other');assert.equal(isAdditionalHot(row),false);
  assert.equal(isAdditionalHot(raw),true);
  assert.equal(nativeModule.matchesNativeFloor(row),true);
  const result=inclusiveWindow(fixtureWindow([raw]));
  assert.equal(result.nativeFloorBytes,raw.bytes);assert.equal(result.applicationHotLoopBytes,0);
  assert.equal(result.additionalHotBytes,0);assert.equal(result.allApplicationBytes,0);
  assert.equal(result.nativeFloorOnlyRegistered,true);
 }
 const result=inclusiveWindow(fixtureWindow(registryFixture.sites.map(siteStack)));
 assert.equal(result.nativeFloorStacks.length,5);assert.equal(result.nativeFloorBytes,5*16392);
 assert.equal(result.applicationHotLoopBytes,0);
});

test('any registered source mismatch globally invalidates timing and present, including both tickFrame bindings',()=>{
 for(const file of ['main.js','performance-clock.js','warning-cue-ui.js']){
  const context=nativeModule.loadNativeFloorRegistry({read:(url,...args)=>url.pathname.endsWith('/public/games/hollow-crown/'+file)?'changed source':readFileSync(url,...args)});
  assert.match(context.errors[0],/Source hash mismatch/);assertGlobalApplication(context);
 }
 // Supplied contexts cannot bypass either hash while retaining valid:true.
 for(const file of ['main.js','performance-clock.js']){
  const context=structuredClone(nativeModule.nativeFloorRegistry);
  context.sourceHashes['public/games/hollow-crown/'+file]='wrong';
  for(const site of registryFixture.sites)assert.equal(nativeModule.matchesNativeFloor(siteStack(site),context),false);
 }
});

test('timing leaf function, exact pathname and direct parent function/path are mandatory',()=>{
 for(const site of timingSites){
  const variants=[
   row=>row.stack.at(-1).function+='Like',
   row=>row.stack.at(-1).url='https://fixture.test/other/'+site.path.split('/').at(-1),
   row=>row.stack.at(-1).url='https://fixture.test/games/hollow-crown/'+site.path.split('/').at(-1)+'/suffix',
   row=>row.stack.at(-1).url='invalid-url',
   row=>row.stack.at(-2).function='otherCaller',
   row=>row.stack.at(-2).url='https://fixture.test/games/hollow-crown/rules.js',
   row=>row.stack.splice(-1,0,{function:'wrapper',url:row.stack.at(-2).url}),
   row=>row.stack.shift(),
   row=>row.stack.push({function:'writeUpdateDelta',url:row.stack.at(-1).url})
  ];
  for(const change of variants){
   const row=siteStack(site);change(row);
   assert.equal(nativeModule.matchesNativeFloor(row),false,site.leaf);
   // Previously tagged invalid rows also return to the inclusive application gate.
   row.category='native-return-floor';
   const result=inclusiveWindow(fixtureWindow([row]));
   assert.equal(result.nativeFloorBytes,0);assert.equal(result.applicationHotLoopBytes,row.bytes);
   assert.equal(result.nativeFloorOnlyRegistered,false);
  }
  for(const patch of [{category:'event/transition'},{leafOwner:'library'},{leafOwner:'browser/test'}]){
   const row={...siteStack(site),...patch};assert.equal(nativeModule.matchesNativeFloor(row),false);
   assert.equal(nativeModule.classifyAllocationStack(row).category,row.category);
  }
 }
});

test('registry is exactly five unique pinned sites and every proof/source/path contract fails closed',()=>{
 for(const change of [
  r=>r.sites.pop(),r=>r.sites.push(structuredClone(r.sites[0])),
  r=>r.sites[3]=structuredClone(r.sites[0]),r=>r.sites[3].id='unregistered',r=>r.version=2
 ])assertGlobalApplication(loadAlteredRegistry(change));
 for(let i=0;i<registryFixture.sites.length;i++){
  for(const change of [
   s=>s.path='public/games/hollow-crown/rules.js',s=>s.sourceSha256='wrong',
   s=>s.parent.function='other',s=>s.parent.path='public/games/hollow-crown/rules.js',s=>s.parent.direct=false,
   s=>delete s.conditions,s=>delete s.alternativesRejected,s=>s.nativeApis[0].name='Date.now()',
   s=>s.proofRefs.pop(),s=>s.proofRefs[0].key='missing.key',s=>s.proofRefs[0].sha256='wrong',
   s=>s.proofRefs[0].path='./missing/report.json'
  ])assertGlobalApplication(loadAlteredRegistry(r=>change(r.sites[i])));
 }
 assertGlobalApplication(loadAlteredRegistry(r=>delete r.sites[1].sourceBindings));
 assertGlobalApplication(loadAlteredRegistry(r=>r.sites[1].sourceBindings[0].sha256='wrong'));
});

test('missing or changed evidence file invalidates the whole registry even when labels remain intact',()=>{
 const proofUrls=new Set(registryFixture.sites.flatMap(s=>s.proofRefs.map(ref=>new URL(ref.path,registryUrl).href)));
 for(const proofUrl of proofUrls){
  for(const missing of [false,true]){
   const context=nativeModule.loadNativeFloorRegistry({read:(url,...args)=>{
    if(url.href===proofUrl){if(missing)throw Error('Missing proof file');return '{}';}
    return readFileSync(url,...args);
   }});
   assert.match(context.errors[0],missing?/Missing proof file/:/Proof hash mismatch/);
   assertGlobalApplication(context);
  }
 }
});

test('writeWarningPose, updatePlayer, blockedAt and new descendants remain application beside timing and present',()=>{
 const rows=['writeWarningPose','updatePlayer','blockedAt','newApplicationLeaf'].map(name=>({
  ...siteStack(timingSites[0]),stack:[...siteStack(timingSites[0]).stack,{function:name,url:'https://fixture.test/games/hollow-crown/rules.js'}]
 }));
 for(const row of rows){assert.equal(nativeModule.matchesNativeFloor(row),false);assert.equal(isAdditionalHot(row),true);}
 const report=inclusiveWindow(fixtureWindow([...rows,...registryFixture.sites.map(siteStack)]));
 assert.equal(report.applicationHotLoopBytes,4*16392);assert.equal(report.allApplicationBytes,4*16392);
 assert.equal(report.nativeFloorBytes,5*16392);assert.equal(report.nativeFloorStacks.length,5);
});


test('RAF timestamp site requires exact root callback stack and preserves every invalid tick as application',()=>{
 const site=registryFixture.sites.find(s=>s.id==='raf-tick-timestamp-store-boundary');
 assert.ok(site);const raw={...siteStack(site),category:'application-hot-loop'};
 assert.equal(nativeModule.classifyAllocationStack(raw).nativeFloorSite,site.id);
 const valid=inclusiveWindow(fixtureWindow([raw]));assert.equal(valid.applicationHotLoopBytes,0);assert.equal(valid.nativeFloorBytes,16392);
 for(const change of [r=>r.stack.at(-1).function='tickLike',r=>r.stack.at(-1).url='http://fixture/other/main.js',r=>r.stack[0].url='http://fixture/',r=>r.stack[0].function='requestAnimationFrame',r=>r.stack.unshift({function:'(root)',url:''}),r=>r.stack.splice(1,0,{function:'wrapper',url:raw.stack.at(-1).url}),r=>r.stack.push({function:'unregisteredTickDescendant',url:raw.stack.at(-1).url}),r=>r.stack.shift()]){
  const row=structuredClone(raw);change(row);assert.equal(nativeModule.matchesNativeFloor(row),false);
  row.category='native-return-floor';const w=inclusiveWindow(fixtureWindow([row]));assert.equal(w.applicationHotLoopBytes,16392);assert.equal(w.nativeFloorBytes,0);
 }
 for(const patch of [{leafOwner:'library'},{leafOwner:'browser/test'},{category:'event/transition'}])assert.equal(nativeModule.matchesNativeFloor({...raw,...patch}),false);
});

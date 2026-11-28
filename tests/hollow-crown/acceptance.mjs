import {leaveConfirm} from './leave-confirm.mjs';
import {durableReport,resumePrimary} from './durable-report.mjs';
import {capturePage} from './capture-page.mjs';
import {observeBossPhases,stopBossObservation} from './boss-phase-observer.mjs';
import assert from 'node:assert/strict';
import {sampleMotion,emulateMotion,recoverMotionPage,motionSession,clearMotion} from './motion-observations.mjs';
import {writeFile} from 'node:fs/promises';
import {heapOwners} from './heap-owners.mjs';
import {installPilot} from './browser-pilot.js';
import {url,artifact,harness} from './test-config.mjs';
const KEY='stteak.hollow-crown.v1';
let runner,browser,page,cdp;const errors=[],requests=[],checks=[],report={};
const persist=durableReport(report,'acceptance.json');
const gates=[];
async function collect(name,fn){try{await fn();gates.push({name,passed:true});}catch(error){gates.push({name,passed:false,error:error.stack});console.error('FAIL '+name+': '+error.message);}finally{report.gates=gates;persist();}}
const check=(label)=>{checks.push(label);report.checks=checks;persist();console.log('PASS '+label);};
const snapshot=()=>page.evaluate(()=>({...hollowCrownDiagnostics.snapshot(),hidden:document.hidden}));
const wait=(fn,timeout=20000)=>page.waitForFunction(fn,null,{timeout});
const shot=async (name,expectedKey,expectedId)=>{const live=await snapshot(),boss=live.run?.enemies.find(e=>e.hp>0&&['regent','arbiter'].includes(e.type));if(expectedKey&&(!boss||boss.type+'-phase-'+boss.phase!==expectedKey||boss.id!==expectedId))throw Error('Requested boss capture phase changed: '+expectedKey);return capturePage(page,{path:artifact(name+'.png'),session:cdp,expectedBoss:boss?{id:boss.id,boss:boss.type,phase:boss.phase,overlay:live.overlay,viewport:page.viewportSize()}:undefined});};
const sleep=ms=>page.waitForTimeout(ms);
async function activeWait(label,predicate,{activeLimit=180,wallLimit=900000}={}){
 const start=performance.now(),initial=(await snapshot()).run?.time||0;let lastActive=initial,lastProgress=start,state;
 while(performance.now()-start<wallLimit){state=await snapshot();if(predicate(state)){const result={label,wallMs:performance.now()-start,activeSeconds:(state.run?.time||0)-initial,hp:state.run?.player.hp};(report.progressWaits||=[]).push(result);return state;}
  const active=state.run?.time||0,now=performance.now();if(active>lastActive){lastProgress=now;lastActive=active;}
  if(active-initial>=activeLimit)break;
  if(!state.paused&&!state.hidden&&now-lastProgress>60000)throw Error(label+' stalled/incomplete '+JSON.stringify({active:active-initial,wallMs:now-start,hp:state.run?.player.hp,overlay:state.overlay}));
  await sleep(1000);
 }
 const result={label,incomplete:true,wallMs:performance.now()-start,activeSeconds:(state?.run?.time||0)-initial,hp:state?.run?.player.hp};(report.progressWaits||=[]).push(result);throw Error(label+' incomplete '+JSON.stringify(result));
}
async function setupInventory(){await page.evaluate(async()=>{const {SceneView}=await import('./scene.js');let view;const original=SceneView.prototype.render;SceneView.prototype.render=function(state,dt,cue){view=this;return original.call(this,state,dt,cue);};window.sceneInventoryReady=()=>!!view;window.sceneInventory=()=>{const geometries=new Map(),add=(g,owner)=>{if(!g)return;let record=geometries.get(g.uuid);if(!record){record={uuid:g.uuid,name:g.name,type:g.type,owners:[],uploaded:!!g._listeners?.dispose?.some(fn=>fn.name==='onGeometryDispose')};geometries.set(g.uuid,record);}record.owners.push(owner);};view.scene.traverse(n=>add(n.geometry,n.name||n.type));for(let i=0;i<view.extraGeometries.length;i++)add(view.extraGeometries[i],'owned['+i+']');for(const [key,parts]of view.actorGeometryCache)for(const part of parts)add(part.geometry,'actor-template:'+key);for(const [key,parts]of view.propGeometryCache)for(const part of parts)add(part.geometry,'prop-template:'+key);return{pools:Object.fromEntries([...view.actorPool].map(([key,pool])=>[key,pool.length])),actorTemplates:view.actorGeometryCache.size,propTemplates:view.propGeometryCache.size,geometries:[...geometries.values()],warnings:view.warningGroups.size,projectiles:view.projectileGroups.size,effects:view.effectGroups.size,liveActors:view.actorList.length};};});await wait(()=>window.sceneInventoryReady());}
async function boot(){await page.goto(url);await recoverMotionPage(page,(await motionSession(page,cdp)).requested,report.motionLifecycle||= [],'acceptance navigation',async()=>{});await wait(()=>!!window.hollowCrownDiagnostics);await wait(()=>window.hollowCrownDiagnostics&&hollowCrownDiagnostics.metrics().render.frameSamples>2);await setupInventory();}
async function heapSnapshot(name){const chunks=[];const onChunk=({chunk})=>chunks.push(chunk);cdp.on('HeapProfiler.addHeapSnapshotChunk',onChunk);try{await cdp.send('HeapProfiler.takeHeapSnapshot',{reportProgress:false});await writeFile(artifact(name+'.heapsnapshot'),chunks.join(''));}finally{cdp.off('HeapProfiler.addHeapSnapshotChunk',onChunk);}}
async function inventory(){return page.evaluate(()=>window.sceneInventory());}
async function memory(){await cdp.send('HeapProfiler.collectGarbage');const {metrics}=await cdp.send('Performance.getMetrics'),dom=await cdp.send('Memory.getDOMCounters');return{heap:metrics.find(x=>x.name==='JSHeapUsedSize')?.value,...dom};}
async function seed(value){await page.evaluate(({KEY,value})=>{localStorage.clear();localStorage.setItem(KEY,JSON.stringify(value));},{KEY,value});await boot();}
try{
  runner=await harness();browser=runner.browser;
  page=await browser.newPage({viewport:{width:1280,height:720}});
  await page.addInitScript(()=>{const native=requestAnimationFrame.bind(window),cancel=cancelAnimationFrame.bind(window),pending=new Set();window.requestAnimationFrame=fn=>{const id=native(t=>{pending.delete(id);fn(t);});pending.add(id);return id;};window.cancelAnimationFrame=id=>{pending.delete(id);cancel(id);};window.pendingGameRaf=()=>pending.size;});page.setDefaultTimeout(20000);
  page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
  page.on('requestfailed',r=>{if(!r.failure()?.errorText?.includes('ERR_ABORTED'))requests.push(r.url()+': '+r.failure()?.errorText);});
  page.on('response',r=>{if(r.status()>=400)requests.push(r.status()+' '+r.url());});
  cdp=await page.context().newCDPSession(page);await cdp.send('Performance.enable');(await motionSession(page,cdp)).requested='no-preference';
  await boot();assert.equal((await page.evaluate(()=>hollowCrownDiagnostics.metrics())).audio.context,'not-created');await shot('camp-1280');
  assert.equal(await page.locator('[data-config="challenge"]').inputValue(),'crown-pilgrimage');
  report.materialAudit=await page.evaluate(async()=>{const {SceneView}=await import('./scene.js');return new Promise(resolve=>{const original=SceneView.prototype.render;let frames=0;SceneView.prototype.render=function(...args){const result=original.apply(this,args);if(++frames<4)return result;SceneView.prototype.render=original;const findings=[];this.scene.traverse(o=>{if(!o.isMesh||!o.visible||!o.material)return;const m=o.material,p=this.renderer.properties.get(m),g=o.geometry;const fields={instancing:o.isInstancedMesh===true,skinning:o.isSkinnedMesh===true,vertexTangents:!!g.attributes.tangent&&(!!m.normalMap||m.anisotropy>0),morphTargets:!!g.morphAttributes.position,morphNormals:!!g.morphAttributes.normal,morphColors:!!g.morphAttributes.color,vertexAlphas:m.vertexColors===true&&!!g.attributes.color&&g.attributes.color.itemSize===4};const mismatch=Object.entries(fields).filter(([k,v])=>p[k]!==undefined&&p[k]!==v);if(mismatch.length)findings.push({object:o.name,material:m.name,type:m.type,mismatch,stored:Object.fromEntries(Object.keys(fields).map(k=>[k,p[k]]))});});resolve(findings);return result;};});});console.log('MATERIAL_AUDIT '+JSON.stringify(report.materialAudit));


  check('fresh startup, no audio before gesture, full expedition is available');
  await page.click('[data-action="settings"]');assert.equal(await page.getAttribute('#overlay','role'),'dialog');
  await page.locator('[data-setting="music"]').evaluate(el=>{el.value='.2';el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));});
  await page.click('[data-action="mute"]');let prefs=(await snapshot()).profile.settings;assert.equal(prefs.muted,true);assert.equal(prefs.music,.2);
  await page.click('[data-action="mute"]');assert.equal((await snapshot()).profile.settings.muted,false);
  await page.keyboard.press('Escape');assert.equal((await snapshot()).overlay,'camp');
  await page.click('[data-action="help"]');const buttons=page.locator('#overlay button');await buttons.last().focus();await page.keyboard.press('Tab');assert.equal(await buttons.first().evaluate(el=>el===document.activeElement),true);await page.keyboard.press('Escape');
  check('settings persist, reversible mute, dialog focus containment and Escape navigation');
  await page.click('[data-action="tutorial"]');await wait(()=>window.hollowCrownDiagnostics&&hollowCrownDiagnostics.metrics().audio.buffers===17);
  await installPilot(page);await activeWait('tutorial completion',s=>s.run?.phase==='result',{activeLimit:300});
  let s=await snapshot();assert.equal(s.run.tutorial.done,true);assert.equal(s.profile.tutorialDone,true);assert.match(await page.locator('.results').innerText(),/5 \/ 5/);assert.match(await page.locator('.results').innerText(),/試煉完成/);assert.doesNotMatch(await page.locator('.results').innerText(),/普通房完成/);await shot('tutorial-complete');await page.evaluate(()=>acceptancePilot.stop());
  check('tutorial completes using movement, light attack, dodge, timed guard and defeat');
  await page.click('[data-action="begin"]');await page.keyboard.down('KeyD');await sleep(600);await page.keyboard.up('KeyD');s=await snapshot();assert.ok(s.run.player.x>1);
  const runId=s.runId,seedNumber=s.run.seed;await page.keyboard.press('j');await wait(()=>window.hollowCrownDiagnostics&&hollowCrownDiagnostics.snapshot().run.stats.attacks>0);
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await wait(()=>window.hollowCrownDiagnostics&&hollowCrownDiagnostics.snapshot().paused);const pausedTime=(await snapshot()).run.time;await sleep(300);assert.equal((await snapshot()).run.time,pausedTime);await wait(()=>window.hollowCrownDiagnostics&&hollowCrownDiagnostics.metrics().audio.context==='suspended');
  await page.click('[data-action="settings"]');await page.keyboard.press('Escape');assert.equal((await snapshot()).overlay,'pause');await resumePrimary(page);await wait(()=>window.hollowCrownDiagnostics&&hollowCrownDiagnostics.metrics().audio.context==='running');
  await boot();await page.click('[data-action="continue"]');s=await snapshot();assert.equal(s.runId,runId);assert.equal(s.run.seed,seedNumber);assert.ok(Math.abs(s.run.player.x)<.01);assert.equal(s.profile.settings.music,.2);
  await wait(()=>window.hollowCrownDiagnostics&&hollowCrownDiagnostics.metrics().audio.context==='running');check('real movement and attacks, blur pause, suspended audio resume, reload and room-entry restore');
  await page.evaluate(()=>{window.activeRaf={raw:[],windows:[],last:performance.now(),active:false,raf:0};function sample(t){const p=activeRaf;if(!p.active)return;if(document.body.dataset.menu==='false')p.raw.push(t-p.last);p.last=t;p.raf=requestAnimationFrame(sample);}window.startRafSampling=()=>{activeRaf.active=true;activeRaf.last=performance.now();activeRaf.raf=requestAnimationFrame(sample);};window.stopRafSampling=()=>{activeRaf.active=false;cancelAnimationFrame(activeRaf.raf);};});
  await page.keyboard.press('Escape');await page.click('[data-action="leave-confirm"]');await leaveConfirm(page,{persist,report,errors});await sleep(1000);
  await installPilot(page);await page.evaluate(()=>acceptancePilot.stop()); // Same controller factory installed and stopped at both retention endpoints.
  await page.evaluate(observeBossPhases);await page.evaluate(stopBossObservation); // Compile and release observation at both retention endpoints.
  const before=await memory(),beforeSameScene=await page.evaluate(()=>hollowCrownDiagnostics.metrics());report.beforeInventory=await inventory();await writeFile(artifact('retention-before-inventory.json'),JSON.stringify(report.beforeInventory,null,2));await heapSnapshot('retention-before');await page.click('[data-action="continue"]');await page.evaluate(()=>startRafSampling());
  const soakStart=performance.now(),performanceWindows=report.performanceWindows=[];
  await page.evaluate(observeBossPhases);await installPilot(page);
  let lastLog=performance.now(),lastActive=0,lastProgress=performance.now();const bossCaptures=new Set();report.bossCaptures=[];report.bossScreenshots=[];
  while(performance.now()-soakStart<3600000){
    await sleep(1000);performanceWindows.push(await page.evaluate(()=>hollowCrownDiagnostics.metrics()));s=await snapshot();if(s.run.time>lastActive){lastActive=s.run.time;lastProgress=performance.now();}if(!s.paused&&!s.hidden&&performance.now()-lastProgress>60000)throw Error('Full expedition stalled/incomplete '+JSON.stringify({active:lastActive,wallMs:performance.now()-soakStart,hp:s.run.player.hp}));report.currentStage={active:s.run.time,roomIndex:s.run.roomIndex,phase:s.run.phase,hp:s.run.player.hp,stats:s.run.stats,rooms:s.run.roomHistory};if(!report.stageCheckpoints||report.stageCheckpoints.at(-1)?.rooms.length!==s.run.roomHistory.length)(report.stageCheckpoints||=[]).push(report.currentStage);persist();const boundary=await page.evaluate(()=>window.bossPhaseObservation.pending);
    if(boundary){
      report.bossObserved=await page.evaluate(()=>window.bossPhaseObservation.observed);persist();
      try{
        const pausedSnapshot=await snapshot();assert.equal(pausedSnapshot.paused,true,'phase observer pauses actual game before transfer');
        assert.equal(pausedSnapshot.overlay,'pause');
        const files=[];for(const width of [1280,1920]){
          await page.setViewportSize({width,height:width*9/16});
          await shot(boundary.key+'-'+width,boundary.key,boundary.id);const path=boundary.key+'-'+width+'.png';files.push(path);report.bossScreenshots.push({key:boundary.key,width,path,paused:true});persist();
          await installPilot(page,{defensive:true});
          await resumePrimary(page);
          const assertLive=async()=>{const live=await snapshot();assert.equal(live.overlay,'');assert.equal(live.paused,false);assert.equal(await page.locator('#overlay').evaluate(el=>!el.childElementCount&&!el.textContent.trim()&&getComputedStyle(el).display==='none'),true,'empty live overlay');assert.ok(live.run.enemies.some(e=>e.hp>0&&e.id===boundary.id&&e.type+'-phase-'+e.phase===boundary.key),'same live boss phase');};
          await assertLive();await shot(boundary.key+'-live-'+width,boundary.key,boundary.id);await assertLive();
          const livePath=boundary.key+'-live-'+width+'.png';files.push(livePath);report.bossScreenshots.push({key:boundary.key,width,path:livePath,paused:false,controller:'defensive keyboard'});persist();
          await page.click('#pause-button');
          await page.evaluate(()=>acceptancePilot.stop());assert.equal((await snapshot()).overlay,'pause');
        }
        bossCaptures.add(boundary.key);report.bossCaptures.push({...boundary,files});
      }catch(error){(report.bossCaptureErrors||=[]).push({key:boundary.key,error:error.stack});}
      finally{persist();await page.setViewportSize({width:1280,height:720});if((await snapshot()).overlay==='pause')await resumePrimary(page);await page.evaluate(()=>{bossPhaseObservation.pending=null;});await installPilot(page);}
    }
    if(performance.now()-lastLog>15000){console.log(`PLAY room=${s.run.roomIndex+1} phase=${s.run.phase} hp=${s.run.player.hp.toFixed(0)} time=${s.run.time.toFixed(0)}`);lastLog=performance.now();}
    if(s.run.phase==='result')break;
  }
  report.bossObservation=await page.evaluate(stopBossObservation);
  s=await snapshot();assert.equal(s.run.result?.won,true,'Twin Crown keyboard pilot must win');assert.match(await page.locator('.results').innerText(),/12 \/ 12/);assert.equal(s.run.roomHistory.length,14);assert.equal(s.profile.wins,1);assert.ok(s.profile.skins.includes('cinder'));
  report.functionalPilot={limitation:"Reads exact threat countdowns; functional smoke only, no build/depth credit",time:s.run.time,kills:s.run.stats.kills,hits:s.run.stats.hits,rooms:s.run.roomHistory};check('full twelve-room / two-boss expedition wins through keyboard input and settles once');await shot('twin-crown-victory');
  await page.evaluate(()=>acceptancePilot.stop());await page.click('[data-action="replay"]');assert.equal((await snapshot()).run.seed,seedNumber);assert.notEqual((await snapshot()).runId,runId);
  // Continue live combat for at least three wall-clock minutes including the completed run.
  await installPilot(page);const soakMs=Number(process.env.HOLLOW_SOAK_MS||180000);
  while(performance.now()-soakStart<soakMs){await sleep(Math.min(5000,soakMs-(performance.now()-soakStart)));s=await snapshot();if(s.run.phase==='result'){await page.evaluate(()=>acceptancePilot.stop());await page.click('[data-action="replay"]');await installPilot(page);}}
  const after=await memory();report.soak={wallMs:performance.now()-soakStart,before,after,metrics:await page.evaluate(()=>hollowCrownDiagnostics.metrics())};
  const measured=report.soak.metrics;report.performanceBudget={averageTargetMs:33.3,p95TargetMs:66.7,met:measured.avgFrameMs<=33.3&&measured.p95FrameMs<=66.7};
  report.independentRaf=await page.evaluate(()=>{stopRafSampling();const raw=activeRaf.raw;activeRaf.raw=[];const sorted=[...raw].sort((a,b)=>a-b);return{raw,avg:raw.reduce((a,b)=>a+b,0)/raw.length,p95:sorted[Math.floor(sorted.length*.95)]};});
  report.performanceWindows=performanceWindows;
  // QA-RUBRIC explicitly excludes absolute SwiftShader speed from release gates.
  // Keep the historical frame targets as audited reference data, never as a pass claim.
  report.frameTimingReference=report.performanceBudget;delete report.performanceBudget;
  const worst={drawCalls:Math.max(...performanceWindows.map(m=>m.render.drawCalls)),triangles:Math.max(...performanceWindows.map(m=>m.render.triangles)),updateP95Ms:Math.max(...performanceWindows.map(m=>m.updateP95Ms))};
  report.performanceBudget={criteria:'hardware-independent per QA-RUBRIC',maxDrawCalls:250,maxTriangles:1500000,maxUpdateP95Ms:6,maxTextureBytes:256*1024*1024,measured:worst,met:worst.drawCalls<=250&&worst.triangles<=1500000&&worst.updateP95Ms<=6&&performanceWindows.every(m=>m.render.textureMemoryBytes<=256*1024*1024)};
  assert.ok(report.performanceBudget.met,'Renderer/update work budget failed');
  report.activeWallMs=report.independentRaf.raw.reduce((a,b)=>a+b,0);
  report.releaseComplete=soakMs>=180000&&report.soak.wallMs>=180000&&report.activeWallMs>=180000;assert.ok(report.releaseComplete,'Development soak incomplete: release requires >=180000 active ms');
  // Final retained comparisons below use the identical camp scene after all controllers stop.
  await page.evaluate(()=>acceptancePilot.stop());await sleep(200);assert.equal(await page.evaluate(()=>pendingGameRaf()),1,'one game RAF after sampler and controller stop');check('restart and >=3 minute bounded-memory/listener run');
  for(let i=0;i<10;i++){await page.keyboard.press('Escape');await page.click('[data-action="restart-confirm"]');await page.click('[data-action="confirm"]');await sleep(200);assert.equal(await page.evaluate(()=>pendingGameRaf()),1);}
  await page.keyboard.press('Escape');await page.click('[data-action="leave-confirm"]');await leaveConfirm(page,{persist,report,errors});await sleep(1000);
  await installPilot(page);await page.evaluate(()=>acceptancePilot.stop());
  await page.evaluate(observeBossPhases);await page.evaluate(stopBossObservation);
  const retained=await memory(),afterSameScene=await page.evaluate(()=>hollowCrownDiagnostics.metrics());report.afterInventory=await inventory();await writeFile(artifact('retention-after-inventory.json'),JSON.stringify(report.afterInventory,null,2));
  report.restartAudit={restarts:10,pendingRaf:await page.evaluate(()=>pendingGameRaf()),memory:retained};
  report.retention={method:'Finite prop/actor templates prewarmed before interactive; identical camp before expedition and after ten restarts. Inventory and heap snapshots identify actual persistent owners; peak metrics are recorded separately.',before,after:retained,growth:(retained.heap-before.heap)/before.heap,beforeRender:beforeSameScene.render,afterRender:afterSameScene.render};
  persist();
  await heapSnapshot('retention-after');const ownership=await heapOwners(artifact('retention-before.heapsnapshot'),artifact('retention-after.heapsnapshot'));await writeFile(artifact('retention-code-owners.json'),JSON.stringify(ownership.codeOwners,null,2));const {codeOwners,...strongOwners}=ownership;report.heapOwners={...strongOwners,codeOwners:{method:codeOwners.method,aggregates:codeOwners.aggregates,nodeCount:codeOwners.nodes.length,path:artifact('retention-code-owners.json')}};await writeFile(artifact('retention-owners.json'),JSON.stringify(report.heapOwners,null,2));

  // Keep every retention assertion and its original measurements. Report failures
  // after independent lifecycle checks so one performance miss cannot hide them.
  const validateRetention=()=>{
    // Bounded warning pools are resident across camp; growth, rather than residency, signals a leak.
    const assertions=[['heap',()=>assert.ok(report.retention.growth<.10,'Retained heap growth must be <10%')],['listeners',()=>assert.equal(retained.jsEventListeners,before.jsEventListeners)],['geometries',()=>assert.equal(afterSameScene.render.geometries,beforeSameScene.render.geometries)],['textures',()=>assert.equal(afterSameScene.render.textures,beforeSameScene.render.textures)],['RAF',()=>assert.equal(report.restartAudit.pendingRaf,1)],['warning templates',()=>assert.equal(afterSameScene.render.warningTemplates,beforeSameScene.render.warningTemplates)],['pooled warnings',()=>assert.equal(afterSameScene.render.pooledWarnings,beforeSameScene.render.pooledWarnings)]];
    report.retention.checks=assertions.map(([name,fn])=>{try{fn();return{name,passed:true};}catch(error){return{name,passed:false,error:error.message};}});
    assert.ok(report.retention.checks.every(c=>c.passed),'Retained heap/resource assertions failed; see retention.checks');check('full expedition and ten restarts retain <10% heap and identical resources/listeners/RAF');
  };

  await collect('retention',validateRetention);
  await collect('campaign boss phase screenshots',async()=>{assert.equal(report.bossObserved?.length,4,'both phases of both crowns observed');assert.equal(bossCaptures.size,4,'both phases of both crowns written at both widths');assert.deepEqual(report.bossCaptureErrors||[],[]);});
  console.log('RETENTION '+JSON.stringify({growth:report.retention.growth,beforeGeometries:beforeSameScene.render.geometries,afterGeometries:afterSameScene.render.geometries,listeners:retained.jsEventListeners,pendingRaf:report.restartAudit.pendingRaf}));
  await collect('responsive dialogs and graphics recovery',async()=>{
  await page.click('[data-action="continue"]');await installPilot(page);
  await page.keyboard.press('Escape');await shot('pause-1280');
  await page.setViewportSize({width:1920,height:1080});await sleep(400);await shot('pause-1920');
  await page.setViewportSize({width:390,height:844});await page.click('[data-action="settings"]');await shot('settings-mobile');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.keyboard.press('Escape');await page.keyboard.press('Escape');
  await page.setViewportSize({width:1280,height:720});
  // Context loss is a terminal graphics pause, with an explicit reload recovery.
  await page.evaluate(()=>document.querySelector('#world').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());await wait(()=>window.hollowCrownDiagnostics&&hollowCrownDiagnostics.snapshot().overlay==='graphics-error');assert.equal((await snapshot()).paused,true);await shot('context-recovery');
  await page.click('[data-action="reload"]');await recoverMotionPage(page,(await motionSession(page,cdp)).requested,report.motionLifecycle||= [],'graphics reload',async()=>{});await wait(()=>window.hollowCrownDiagnostics&&hollowCrownDiagnostics.snapshot().overlay==='camp');await page.click('[data-action="continue"]');assert.equal((await snapshot()).run.phase,'combat');check('responsive dialogs and WebGL context loss reload recovery');
  });
  // Natural idle death is measured in both active and wall time, never inferred from timeout.
  await collect('natural death and restart',async()=>{
   await seed({schemaVersion:1,tutorialDone:true,settings:{quality:'auto'}});await page.locator('[data-config="challenge"]').selectOption('normal');await page.click('[data-action="begin"]');
   s=await activeWait('idle death',s=>s.run?.phase==='result',{activeLimit:180,wallLimit:900000});assert.equal(s.run.result.won,false);assert.equal(s.profile.runs,1);await page.click('[data-action="replay"]');assert.equal((await snapshot()).run.phase,'combat');check('natural combat death, settlement and restart');
  });
  await collect('corruption and backup recovery',async()=>{
  if(page.isClosed()){page=await browser.newPage({viewport:{width:1280,height:720}});await boot();}
  await page.evaluate(KEY=>{const raw=localStorage.getItem(KEY);localStorage.setItem(KEY+'.backup',raw);localStorage.setItem(KEY,'broken');},KEY);await boot();assert.match(await page.locator('#save-notice').innerText(),/備份/);
  await page.evaluate(KEY=>{localStorage.setItem(KEY,'[]');localStorage.setItem(KEY+'.backup','[]');},KEY);await boot();assert.equal((await snapshot()).profile.runs,0);assert.match(await page.locator('#save-notice').innerText(),/重建/);check('corrupt primary backup recovery and malformed-array safe rebuild');
  });
  await collect('reduced motion',async()=>{
  report.motionLifecycle=[];
  await emulateMotion(page,'reduce',report.motionLifecycle);
  await seed(null);await sampleMotion(page,report.motionLifecycle,'after seed(null) reload');
  await recoverMotionPage(page,'reduce',report.motionLifecycle,'acceptance after seed(null)',async()=>{});
  assert.equal((await snapshot()).profile.settings.reducedMotion,true);check('system reduced-motion preference');
  });
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);check('zero uncaught errors, console errors or failed HTTP requests');
  report.incomplete=false;report.passed=gates.every(g=>g.passed);assert.ok(report.passed,'Collected release gates failed; see gates');
}catch(e){report.passed=false;report.failure=e.stack;report.snapshot=page?await snapshot().catch(()=>null):null;report.metrics=page?await page.evaluate(()=>hollowCrownDiagnostics.metrics()).catch(()=>null):null;console.error(e);if(page)await shot('failure').catch(()=>{});process.exitCode=1;
}finally{if(page&&!page.isClosed()){report.bossObservation=await page.evaluate(stopBossObservation).catch(()=>null)||report.bossObservation;await page.evaluate(()=>window.acceptancePilot?.stop()).catch(()=>{});report.finalSnapshot=await snapshot().catch(()=>null);report.finalMetrics=await page.evaluate(()=>hollowCrownDiagnostics.metrics()).catch(()=>null);}report.gates=gates;report.checks=checks;report.errors=errors;report.failedRequests=requests;await writeFile(artifact(report.passed?'acceptance.json':`failure-${Date.now()}.json`),JSON.stringify(report,null,2)+'\n');persist();try{if(page)await clearMotion(page);}finally{try{await cdp?.detach();}finally{await runner?.cleanup();}}}

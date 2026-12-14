import {returnToGarage,manualPedals} from './ui-navigation.mjs';
import assert from 'node:assert/strict';
import {legalRecordFixture} from './fixture.mjs';
import {spawn} from 'node:child_process';
// On Windows npm.cmd cannot be spawned directly without a shell.
const childCommand=(cmd,args)=>cmd==='npm'&&process.platform==='win32'&&process.env.npm_execpath
  ?[process.execPath,[process.env.npm_execpath,...args]]:[cmd,args];
import {mkdir,writeFile,readFile,readdir,mkdtemp,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {openBrowserSession,collectBrowserErrors,browserErrorsEmpty,finishBrowserProcess} from './browser-env.mjs';
import {browserConfig,verifyServedBundle} from './runner-contract.mjs';
import {build} from '../../games/neon-drift/node_modules/esbuild/lib/main.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const port=Number(process.env.NEON_PORT||8105);
assert.ok(Number.isInteger(port)&&port>=1024&&port<=65535,'NEON_PORT must be an integer from 1024 to 65535');
const config=browserConfig(),url=config.gameURL;
export async function runCases(cases,output,shared=null){
await mkdir(output,{recursive:true});
const report={cases,passed:false,complete:false,port,regressions:[],benchmarks:[],soak:[],schedulerGaps:[],consoleErrors:[],failedRequests:[],policyViolations:[],performanceFailures:[]};
let session,page,server,interrupted=false,prior=null;
if(process.env.NEON_RESUME==='1')try{prior=JSON.parse(await readFile(join(output,'acceptance.json'),'utf8'));}catch{}
const checkpointPhase=async phase=>{report.completedPhases??=[];if(!report.completedPhases.includes(phase))report.completedPhases.push(phase);await writeFile(join(output,'acceptance.json'),JSON.stringify(report,null,2));};
if(!shared)for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>{interrupted=true;process.exitCode=1;void session?.close();server?.kill();});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const command=(cmd,args,env={})=>new Promise((resolve,reject)=>{const p=spawn(...childCommand(cmd,args),{cwd:root,env:{...process.env,...env},stdio:'pipe'});let log='';p.stdout.on('data',b=>log+=b);p.stderr.on('data',b=>log+=b);p.on('error',reject);p.on('close',code=>code===0?resolve(log):reject(Error(`${cmd} exited ${code}: ${log}`)));});
async function hashes(dir,prefix=''){const result={};for(const e of await readdir(dir,{withFileTypes:true})){if(e.name==='.gitattributes')continue;const path=join(prefix,e.name);if(e.isDirectory())Object.assign(result,await hashes(join(dir,e.name),path));else result[path]=createHash('sha256').update(await readFile(join(dir,e.name))).digest('hex');}return result;}
async function reproducible(){const temp=await mkdtemp(join(tmpdir(),'neon-rebuild-'));try{const shipped=await hashes(root+'public/games/neon-drift');for(let i=0;i<2;i++){await command('npm',['--prefix','games/neon-drift','run','assets']);await command('node',['games/neon-drift/tools/build.mjs'],{NEON_BUILD_OUT:join(temp,String(i))});assert.deepEqual(await hashes(join(temp,String(i))),shipped,'Independent build must exactly reproduce every shipped runtime/asset/license file');}report.rebuild={passed:true,files:Object.keys(shipped).length,hashes:shipped};}finally{await rm(temp,{recursive:true,force:true});}}
const snap=()=>page.evaluate(()=>neonDrift.snapshot());
const shot=name=>page.screenshot({path:join(output,name+'.png')});
const pass=async name=>{report.regressions.push(name);await writeFile(join(output,'acceptance.json'),JSON.stringify(report,null,2));console.log('PASS',name);};
const heldKeys=new Set();
async function resumeSchedulingGap(){
  if(!await page.evaluate(()=>window.neonDrift?.snapshot().phase==='paused'))return 0;
  const event=await page.evaluate(()=>neonDrift.events().at(-1));
  if(!['frame-gap','window-blur','document-hidden'].includes(event?.reason))return 0;
  report.schedulerGaps.push(event);await page.bringToFront();await page.locator('[data-action="resume"]').click();
  for(const key of heldKeys)if(key!=='Escape')await page.keyboard.down(key);
  return event.frameGapMs||1;
}
async function waitFor(predicate,arg,timeout=30000){
  let spent=0,previous=await page.evaluate(()=>window.neonDrift?.snapshot({renderer:false})),lastProgress=Date.now();
  while(true){
    assert.ok(browserErrorsEmpty(report),'Unexpected browser/HTTP/CSP error');const pollStart=Date.now();
    // CDP may need several round trips to install the predicate. Charge
    // simulated driving time to the same overall timeout after each poll.
    const pollBudget=config.cdpURL?Math.min(5000,timeout-spent):1000;
    try{await page.waitForFunction(predicate,arg,{timeout:pollBudget});return;}catch(error){
      if(error.name!=='TimeoutError')throw error;
      const gap=await resumeSchedulingGap();
      const current=await page.evaluate(()=>window.neonDrift?.snapshot({renderer:false}));
      const pollWallMs=Date.now()-pollStart;if(pollWallMs>pollBudget+1000){(report.hostWaitInterruptions??=[]).push({pollWallMs,phase:current?.phase,elapsed:current?.elapsed,at:Date.now()});}
      if(gap){lastProgress=Date.now();previous=current;continue;}
      if(current?.phase==='running'&&previous?.phase==='running'){
        const progress=Math.max(0,current.elapsed-previous.elapsed)+Math.max(0,previous.countdown-current.countdown);
        spent+=progress*1000;if(progress>0)lastProgress=Date.now();
      }else spent+=Date.now()-pollStart;
      previous=current;
      if(spent>=timeout||Date.now()-lastProgress>180000)throw error;
    }
  }
}
const inflight=new Set();
async function settle(){let stable=0;for(let i=0;i<300&&stable<5;i++){await page.waitForTimeout(100);stable=inflight.size===0?stable+1:0;}assert.equal(inflight.size,0,'Asset requests must settle before navigation');}
async function reload(){await settle();await page.reload();}
async function newPage(){
  page=await session.newPage();
  await collectBrowserErrors(page,report);
  const down=page.keyboard.down.bind(page.keyboard),up=page.keyboard.up.bind(page.keyboard);
  page.keyboard.down=async key=>{heldKeys.add(key);await down(key);};page.keyboard.up=async key=>{heldKeys.delete(key);await up(key);};
  await page.addInitScript(()=>{
    window.__audio=[];window.__meters=[];window.__policy=[];window.__audioConnections=new WeakMap();
    const nativeConnect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(destination,...args){__audioConnections.set(this,destination);if(destination===this.context.destination){const meter=this.context.createAnalyser();nativeConnect.call(this,meter);__meters.push(meter);}return nativeConnect.call(this,destination,...args);};
    const Native=window.AudioContext;window.AudioContext=class extends Native{constructor(...args){super(...args);__audio.push(this);}};
    document.addEventListener('securitypolicyviolation',e=>__policy.push(e.violatedDirective));
    const nativeRAF=window.requestAnimationFrame.bind(window),kinds=new WeakMap();window.__raf={pending:0,max:0};
    window.requestAnimationFrame=function(callback){let record=kinds.get(callback);if(!record){const game=new Error().stack.includes('/game.js');record={game,invoke:time=>{if(game)__raf.pending--;callback(time);}};kinds.set(callback,record);}if(record.game){__raf.pending++;__raf.max=Math.max(__raf.max,__raf.pending);}return nativeRAF(record.invoke);};
  });
  const controller=await build({entryPoints:[root+'tests/neon-drift/controller.js'],bundle:true,write:false,format:'iife'});
  await page.addInitScript({content:controller.outputFiles[0].text});
  page.on('request',r=>inflight.add(r));page.on('requestfinished',r=>inflight.delete(r));page.on('requestfailed',r=>inflight.delete(r));
  await page.goto(url+'?diagnostics=1');
  await page.waitForFunction(()=>window.neonDrift?.snapshot().renderer.loadedCarAsset,null,{timeout:config.cdpURL?150000:30000});
  assert.equal(await page.evaluate(()=>__audio.length),0,'Audio must be absent before gesture');
}
async function idle(ms){await page.waitForTimeout(ms);await resumeSchedulingGap();}
async function garage(){await page.evaluate(()=>__pilot=false);await returnToGarage(page);}
async function clearAll(){await settings();await page.locator('[data-action="confirm-reset"]').click();await page.locator('[data-action="delete-save"]').click();}
async function settings(){if(await page.locator('#modal[open] [data-action="resume"]').count())await page.locator('[data-action="resume"]').click();await page.locator('#settings-button').click();}
async function volume(value){for(const key of ['volume','musicVolume'])await page.locator(`[data-setting="${key}"]`).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));},value);}
async function noSavedProgress(){assert.deepEqual(await page.evaluate(()=>['race','save','save:backup'].map(s=>localStorage.getItem('stteak:neon-drift:'+s))),[null,null,null]);assert.equal((await snap()).resumable,false);assert.equal(await page.locator('#continue-race').isVisible(),false);assert.match(await page.locator('#tutorial-progress').textContent(),/尚未完成/);assert.equal((await snap()).audio.sfx,.55);assert.equal((await snap()).audio.music,.28);}
async function repeatEscape(){
  await waitFor(()=>neonDrift.snapshot().elapsed>1);await page.keyboard.down('Escape');const elapsed=(await snap()).elapsed;
  for(let i=0;i<3;i++)await page.keyboard.down('Escape');await page.waitForTimeout(500);
  assert.equal((await snap()).phase,'paused');assert.equal((await snap()).elapsed,elapsed);assert.equal((await snap()).audio.state,'suspended');assert.equal(await page.locator('#modal').isVisible(),true);
  await page.keyboard.up('Escape');await page.keyboard.press('Escape');assert.equal((await snap()).phase,'running');
  for(const trigger of ['#settings-button','#help-button']){
    await page.locator(trigger).click();await page.keyboard.down('Escape');assert.equal((await snap()).phase,'running');
    for(let i=0;i<3;i++)await page.keyboard.down('Escape');assert.equal((await snap()).phase,'running');await page.keyboard.up('Escape');
  }await pass('F01 Escape repeat / distinct presses / settings / help');
}
async function focusChecks(){
  for(const size of [{width:1280,height:720},{width:1920,height:1080}]){
    await page.setViewportSize(size);
    for(const [kind,ids] of [['track',['harbor','skyway','oldtown']],['car',['comet','stinger','phantom']]])for(const id of ids){
      const selector=`[data-${kind}="${id}"]`;await page.locator(selector).focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(k=>document.activeElement.dataset[k],kind),id);await page.keyboard.press('Tab');assert.notEqual(await page.evaluate(()=>document.activeElement.tagName),'BODY');
    }
    await page.locator('#customize-button').focus();await page.keyboard.press('Enter');const swatch=page.locator('[data-color]:not(:disabled)').last();const id=await swatch.getAttribute('data-color');await swatch.focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.dataset.color),id);await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>document.activeElement.id),'customize-button');
    await page.locator('#settings-button').focus();await page.keyboard.press('Enter');for(let i=0;i<30;i++){await page.keyboard.press(i<15?'Tab':'Shift+Tab');assert.equal(await page.evaluate(()=>document.querySelector('#modal').contains(document.activeElement)),true);}await page.keyboard.press('Escape');
  }
  await clearAll();await page.setViewportSize({width:1280,height:720});await pass('F03 track/car/swatch focus, opener restore and modal containment at both sizes');
}
async function resetChecks(){
  await settings();await volume(0);await page.keyboard.press('Escape');await page.locator('#launch').click();await waitFor(()=>neonDrift.snapshot().elapsed>1);await page.keyboard.press('Escape');await reload();await waitFor(()=>window.neonDrift?.snapshot().resumable);
  await settings();await page.locator('[data-action="confirm-reset"]').click();
  await page.evaluate(()=>{window.__remove=Storage.prototype.removeItem;Storage.prototype.removeItem=function(key){if(key==='stteak:neon-drift:race')throw Error('test denial');return __remove.call(this,key);};});
  await page.locator('[data-action="delete-save"]').click();assert.match(await page.locator('#modal-notice').textContent(),/未能清除/);assert.equal(await page.locator('#modal').isVisible(),true);assert.equal((await snap()).resumable,true);
  await page.evaluate(()=>Storage.prototype.removeItem=__remove);await page.locator('[data-action="delete-save"]').click();await noSavedProgress();await reload();await waitFor(()=>window.neonDrift?.snapshot().renderer.loadedCarAsset);await noSavedProgress();
  await page.locator('#launch').click();await waitFor(()=>neonDrift.snapshot().elapsed>1);await page.keyboard.press('Escape');await clearAll();await noSavedProgress();await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));await noSavedProgress();
  await pass('F02 full reset including pending race/default audio; failure notice; paused reset cannot resurrect');
}
async function audioAndLifecycle(){
  await page.locator('#launch').click();await page.keyboard.down('KeyW');await waitFor(()=>neonDrift.snapshot().elapsed>3);await page.keyboard.up('KeyW');
  await waitFor(()=>neonDrift.snapshot().audio.buffers.length===4);await waitFor(()=>{const x=new Float32Array(2048);__meters[0].getFloatTimeDomainData(x);return x.some(v=>Math.abs(v)>.001);});
  await settings();await volume(0);await page.keyboard.press('Escape');await waitFor(()=>{const x=new Float32Array(2048);__meters[0].getFloatTimeDomainData(x);return x.every(v=>Math.abs(v)<1e-6);},null,10000);
  await settings();await volume(.3);await page.keyboard.press('Escape');await page.evaluate(()=>__audio[0].suspend());await page.keyboard.press('KeyW');await waitFor(()=>__audio[0].state==='running');
  await repeatEscape();await page.evaluate(()=>window.dispatchEvent(new Event('blur')));const before=(await snap()).elapsed;await page.waitForTimeout(400);assert.equal((await snap()).elapsed,before);await waitFor(()=>neonDrift.snapshot().audio.state==='suspended');await shot('pause');
  await reload();await waitFor(()=>window.neonDrift?.snapshot().resumable);await page.locator('#continue-race').click();assert.equal((await snap()).elapsed,before);assert.equal((await snap()).phase,'paused');await page.locator('[data-action="resume"]').click();
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});assert.equal((await snap()).phase,'paused');await waitFor(()=>neonDrift.snapshot().audio.state==='suspended');await page.evaluate(()=>delete document.hidden);
  await garage();await clearAll();await pass('audio gesture/mute/recovery; blur/hidden pause; exact reload/continue');
}
async function seedRangeRestore(){
  await garage();await clearAll();await page.locator('#tour-seed').fill('4294967295');await page.locator('#tour-launch').click();await page.locator('[data-action="tour-start"]').click();await waitFor(()=>neonDrift.snapshot().elapsed>=2);await page.keyboard.press('Escape');const elapsed=(await snap()).elapsed;await reload();await waitFor(()=>window.neonDrift?.snapshot().resumable);await page.locator('#continue-race').click();assert.equal((await snap()).phase,'paused');assert.equal((await snap()).seed,4294967295);assert.equal((await snap()).tour.seed,4294967295);assert.equal((await snap()).elapsed,elapsed);await garage();await clearAll();await pass('r4 maximum uint32 Tour seed survives exact active pause/reload/Continue');
}
async function schoolSuccess(fromTour=false){
  if(fromTour){await garage();await clearAll();await manualPedals(page);await page.locator('#tour-seed').fill('1');await page.locator('#tour-launch').click();await page.locator('[data-action="tour-start"]').click();await waitFor(()=>neonDrift.snapshot().elapsed>0);await page.locator('#help-button').click();assert.match(await page.locator('[data-action="tutorial"]').textContent(),/放棄巡迴/);await page.locator('[data-action="tutorial"]').click();assert.equal((await snap()).tour,null);assert.equal((await snap()).mode,'tutorial');assert.equal(await page.evaluate(()=>neonDrift.events().at(-1).raceTrackId),'practice');await waitFor(()=>neonDrift.snapshot().elapsed>=5);await page.keyboard.press('Escape');await reload();await waitFor(()=>window.neonDrift?.snapshot().resumable);assert.equal(await page.locator('#continue-race').isVisible(),true);await page.locator('#continue-race').click();assert.equal((await snap()).tour,null);assert.equal((await snap()).phase,'paused');assert.equal((await snap()).mode,'tutorial');assert.equal(await page.evaluate(()=>neonDrift.events().find(e=>e.type==='start')?.raceTrackId),'practice');await page.locator('[data-action="resume"]').click();}
  else{await manualPedals(page);await page.locator('#tutorial-button').click();}
  if(fromTour){await page.evaluate(()=>__pilot=true);await waitFor(()=>{const t=neonDrift.snapshot().tutorial;return t.control&&t.exit;},null,90000);await page.evaluate(()=>__pilot=false);await page.keyboard.press('KeyR');}
  else await page.evaluate(()=>{
    const held=new Set(),key=(code,down)=>{if(held.has(code)===down)return;if(down)held.add(code);else held.delete(code);document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));};
    let brakingAt=null,startedAt=null;function school(){const s=neonDrift.snapshot({renderer:false});if(s.phase!=='running')return;startedAt??=s.elapsed;const elapsed=s.elapsed-startedAt;
      if(!s.tutorial.control){key('KeyW',true);key('KeyA',elapsed>=4&&elapsed<4.8);key('Space',elapsed>=4);}
      else{key('KeyW',false);key('KeyA',false);key('Space',false);brakingAt??=s.elapsed;key('KeyS',s.elapsed-brakingAt<.8);if(s.tutorial.exit){key('KeyS',false);key('KeyR',true);key('KeyR',false);return;}}
      requestAnimationFrame(school);
    }requestAnimationFrame(school);
  });await waitFor(()=>Object.values(neonDrift.snapshot().tutorial).every(Boolean),null,90000);await page.locator('#finish-school').click();assert.equal((await snap()).result.success,true);assert.match(await page.locator('#modal-content').textContent(),/五項練習已完成。返回車庫，開始自由挑戰或午夜巡迴。/);await shot('tutorial-success-next-step');assert.ok((await snap()).result.time<90);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('stteak:neon-drift:save')).tutorialComplete),true);if(fromTour){const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('stteak:neon-drift:save')));assert.equal(Object.keys(saved.tourRecords).length,0);assert.equal(Object.keys(saved.tourBests).length,0);assert.equal(saved.unlocks.medals,0);await pass('r4 Tour Help -> disclosed standalone school -> exact reload/Continue -> Finish, no Tour awards');}await garage();await reload();await waitFor(()=>window.neonDrift?.snapshot().phase==='menu');assert.match(await page.locator('#tutorial-progress').textContent(),/已完成/);await pass('documented keyboard school sequence; early Finish persists');
}
// Keep sub-countdown deadlines in the page, independent of CDP round trips.
// Use the actual buttons and Escape handlers, without changing the game clock.
async function launchAndPause(afterStart){
  await page.evaluate(afterStart=>{
    document.querySelector('#launch').addEventListener('click',()=>{
      function pause(){
        const s=neonDrift.snapshot({renderer:false});
        if(s.phase!=='running')return;
        if(afterStart&&s.elapsed<=1){requestAnimationFrame(pause);return;}
        for(const type of ['keydown','keyup'])document.querySelector('#world').dispatchEvent(new KeyboardEvent(type,{key:'Escape',code:'Escape',bubbles:true,cancelable:true}));
      }
      requestAnimationFrame(pause);
    },{once:true});
  },afterStart);
  await page.locator('#launch').click();
  await waitFor(()=>neonDrift.snapshot().phase==='paused');
  if(afterStart)assert.ok((await snap()).elapsed>1);
}
async function retryCountdown(){
  await page.evaluate(()=>{
    window.__retryState=null;
    document.addEventListener('click',()=>requestAnimationFrame(()=>{window.__retryState=neonDrift.snapshot({renderer:false});}),{once:true,capture:true});
  });
  await page.locator('[data-action="retry"]').click();
  await waitFor(()=>!!window.__retryState);
  const state=await page.evaluate(()=>__retryState);
  assert.equal(state.phase,'running');assert.ok(state.countdown>0);assert.equal(state.elapsed,0);
}
async function eventExpiry(motion){
  await garage();await page.emulateMedia({reducedMotion:motion==='system'?'reduce':'no-preference'});await settings();await page.locator('[data-setting="reducedMotion"]').setChecked(motion==='app');await page.keyboard.press('Escape');await page.locator('#launch').click();assert.equal(await page.locator('#race-event').textContent(),'');
  // Read the short-lived checkpoint message and pause before the next network hop.
  await page.evaluate(()=>{
    window.__checkpointText=null;
    const label=document.querySelector('#race-event');
    const observer=new MutationObserver(()=>{
      if(!label.classList.contains('show'))return;
      observer.disconnect();window.__checkpointText=label.textContent;__pilot=false;
      document.querySelector('#pause-button').click();
    });
    observer.observe(label,{attributes:true,attributeFilter:['class']});
    __pilot=true;
  });
  await waitFor(()=>window.__checkpointText!==null,null,45000);
  assert.ok(await page.evaluate(()=>__checkpointText));assert.equal((await snap()).phase,'paused');
  await waitFor(()=>document.querySelector('#race-event').textContent==='',null,10000);assert.equal(await page.locator('#race-event').textContent(),'');await page.keyboard.press('Escape');assert.equal(await page.locator('#race-event').textContent(),'');await pass(`F07 checkpoint expiry and pause/resume: ${motion}`);
}
async function schoolFailure(){
  await garage();await clearAll();await manualPedals(page);await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#tutorial-button').click();
  for(let i=0;i<240&&(await snap()).phase!=='result';i++)await idle(1000);
  const s=await snap();assert.equal(s.phase,'result');assert.equal(s.result.success,false);assert.match(await page.locator('#modal-content').textContent(),/下次目標：按住 W／油門，加速到 40 km\/h，完成第一項任務。/);assert.doesNotMatch(await page.locator('#modal-content').textContent(),/幽靈車/);assert.notEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('stteak:neon-drift:save')||'{}').tutorialComplete),true);await page.keyboard.press('Escape');assert.equal((await snap()).phase,'result');await shot('tutorial-loss');await retryCountdown();assert.equal(await page.locator('#race-event').textContent(),'');await garage();await page.setViewportSize({width:390,height:844});await page.locator('#launch').click();assert.equal(await page.locator('#race-event').textContent(),'');await shot('mobile-clean-countdown');await garage();await page.setViewportSize({width:1280,height:720});await pass('idle 90-second loss; result Escape locked; Retry fresh; F07 clean mobile countdown');
}
function frameMetrics(frames){const f=frames.toSorted((a,b)=>a-b);return {frames:f.length,avgMs:f.reduce((a,b)=>a+b,0)/f.length,p95Ms:f[Math.floor(f.length*.95)],maxMs:f.at(-1),over100ms:f.filter(x=>x>100).length};}
async function benchmarkMatrix(){
  await garage();await manualPedals(page);const fixture=legalRecordFixture();await page.evaluate(fixture=>{const key='stteak:neon-drift:save',old=JSON.parse(localStorage.getItem(key)||'{}');fixture.settings={...fixture.settings,...old.settings};localStorage.setItem(key,JSON.stringify(fixture));localStorage.removeItem(key+':backup');},fixture);report.retainedRecordFixture={source:'Legal fixed-tick simulation, all six Free Drive cards; no race-state mutation',records:Object.keys(fixture.records),bytes:JSON.stringify(fixture).length};await reload();await waitFor(()=>window.neonDrift?.snapshot().renderer.loadedCarAsset);await page.locator('[data-track="harbor"]').click();await page.locator('[data-mode="time"]').click();await page.locator('#launch').click();await page.evaluate(()=>__pilot=true);await waitFor(()=>neonDrift.snapshot().elapsed>=30,null,120000);await garage();
  const cdp=await page.context().newCDPSession(page);await cdp.send('Performance.enable');
  const memory=async()=>{await cdp.send('HeapProfiler.collectGarbage');const m=await cdp.send('Performance.getMetrics');return {...Object.fromEntries(m.metrics.filter(x=>['JSHeapUsedSize','Nodes','JSEventListeners'].includes(x.name)).map(x=>[x.name,x.value])),raf:await page.evaluate(()=>({...__raf})),renderer:(await snap()).renderer};};
  // Auto may disable FXAA and halos during a soak. Restore the same fully
  // rendered Harbor preview before both memory reads. Keep Auto for driving.
  async function harborMemory(){
    await settings();
    const quality=page.locator('[data-setting="quality"]');
    await quality.selectOption('high');
    await quality.selectOption('auto');
    await page.keyboard.press('Escape');
    await settle();
    await page.waitForTimeout(1000);
    // Renderer memory reflects the last submitted frame, while quality
    // changes immediately. A timeout alone can sample a pending preview.
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    const sample=await memory();
    assert.equal(sample.renderer.quality,'high','Auto starts at the full resource tier');
    return sample;
  }
  for(const viewport of [{width:1280,height:720},{width:1920,height:1080}]){
    if(report.completedViewports?.includes(viewport.width)){console.log('REUSE verified viewport',viewport.width);continue;}
    await garage();await page.setViewportSize(viewport);await page.locator('[data-track="oldtown"]').click();await settle();await page.waitForTimeout(1000);await page.locator('[data-track="harbor"]').click();await settings();await page.locator('[data-setting="ghost"]').uncheck();await page.keyboard.press('Escape');await settle();await page.waitForTimeout(1000);let active=0,baseline=await harborMemory(),after=null;const samples=[],resources=[];report.soak.push({viewport,baseline,startedAt:Date.now(),samples});
    for(const track of ['harbor','skyway','oldtown']){
      await page.locator(`[data-track="${track}"]`).click();await page.locator('[data-mode="time"]').click();await shot(`preview-${track}-${viewport.width}`);await page.locator('#launch').click();await page.evaluate(()=>__pilot=true);
      while((await snap()).elapsed<10)await idle(500);
      const index=await page.evaluate(()=>neonDrift.performance().count);const startElapsed=(await snap()).elapsed;let previous=startElapsed;
      if(!baseline){baseline=await memory();report.soak.push({viewport,baseline,startedAt:Date.now(),samples});}
      while(true){await idle(1000);const s=await snap();const delta=Math.max(0,s.elapsed-previous);active+=delta;previous=s.elapsed;samples.push({at:Date.now(),phase:s.phase,track,elapsed:s.elapsed,active,renderer:s.renderer});assert.ok(s.renderer.calls<=250&&s.renderer.triangles<=1500000&&s.renderer.textureBytes<=268435456);
        if(samples.length%20===0)console.log('Active soak',viewport.width,track,active.toFixed(1),s.lap);
        if(s.phase==='result'||s.lap>=2&&s.elapsed-startElapsed>=Math.max(30,(190-active)))break;
        assert.ok(samples.length<1000,'Benchmark must make active progress');
      }
      await shot(`race-${track}-${viewport.width}`);const perf=await page.evaluate(()=>neonDrift.performance());const measured=frameMetrics(perf.frames.slice(index));const summary={viewport,track,active:samples.at(-1).elapsed-startElapsed,...measured,updateCpu:perf.updateCpu,renderer:perf.renderer,profilingEnabled:false};report.benchmarks.push(summary);console.log('BENCHMARK',viewport.width,track,JSON.stringify(measured));
      (report.referenceFrameTimings??=[]).push({viewport,track,...measured});assert.ok(perf.updateCpu.p95<=6,`Full non-render update p95 ${perf.updateCpu.p95}`);
      assert.ok(perf.renderer.pixelRatio<=2);assert.ok(perf.renderer.calls<=250);assert.ok(perf.renderer.triangles<=1500000);assert.ok(perf.renderer.textureBytes<=268435456);assert.equal(perf.renderer.profilingEnabled,false);assert.equal(perf.renderer.gpuTimer,null);
      // Complete the first harbor time trial, using only the legal controller.
      if(track==='harbor'&&viewport.width===1280){while((await snap()).phase!=='result')await idle(1000);assert.equal((await snap()).result.success,true);report.timeTrial=(await snap()).result;await shot('result-time');assert.equal(await page.evaluate(()=>document.activeElement.dataset.action),'retry');}
      await garage();await waitFor(()=>neonDrift.snapshot().renderer.loadedCarAsset);await page.waitForTimeout(600);resources.push(await memory());
    }
    assert.ok(active>=180,`Soak must cover >=180 active seconds after warmup, got ${active}`);await page.locator('[data-track="harbor"]').click();await settle();await page.waitForTimeout(1000);after=await harborMemory();const soak=report.soak.at(-1);Object.assign(soak,{activeSeconds:active,after,resources,finishedAt:Date.now(),pilotRAF:'one additional acceptance-only RAF, excluded from game pending count'});
    assert.ok((after.JSHeapUsedSize-baseline.JSHeapUsedSize)/baseline.JSHeapUsedSize<.10,`heap ${baseline.JSHeapUsedSize} -> ${after.JSHeapUsedSize}`);assert.equal(after.renderer.geometries,baseline.renderer.geometries);assert.equal(after.renderer.textures,baseline.renderer.textures);assert.equal(after.JSEventListeners,baseline.JSEventListeners);assert.equal(after.raf.pending,1);assert.equal(after.raf.max,1);assert.ok(Math.max(...resources.map(x=>x.renderer.geometries))-Math.min(...resources.map(x=>x.renderer.geometries))<=4);report.completedViewports??=[];report.completedViewports.push(viewport.width);await writeFile(join(output,'acceptance.json'),JSON.stringify(report,null,2));
  }await pass('active 180s soak at both viewports / full lap all districts / bounded heap listeners RAF resources');
}
async function driftAndRestore(){
  if(!await page.evaluate(()=>JSON.parse(localStorage.getItem('stteak:neon-drift:save')||'{}').records?.['harbor:time']?.bestTime)){const fixture=legalRecordFixture();await page.evaluate(f=>localStorage.setItem('stteak:neon-drift:save',JSON.stringify(f)),fixture);await reload();await waitFor(()=>window.neonDrift?.snapshot().renderer.loadedCarAsset);}
  await page.locator('[data-track="harbor"]').click();await page.locator('[data-mode="drift"]').click();await page.locator('#launch').click();await page.evaluate(()=>__pilot=true);for(let i=0;i<300&&(await snap()).phase!=='result';i++)await idle(1000);const s=await snap();assert.equal(s.result.success,true);assert.ok(s.result.score>0);report.drift=s.result;await shot('result-drift');await garage();await reload();await waitFor(()=>window.neonDrift?.snapshot().renderer.loadedCarAsset);assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('stteak:neon-drift:save')).records['harbor:time'].bestTime));await clearAll();await noSavedProgress();await pass('legal scored drift, time-trial persistence; records-only reset');
}
async function contextAndProfile(){
  await page.locator('#launch').click();await waitFor(()=>neonDrift.snapshot().elapsed>1);await page.evaluate(()=>(window.__loss=document.querySelector('#world').getContext('webgl2').getExtension('WEBGL_lose_context')).loseContext());await waitFor(()=>document.querySelector('#modal-title').textContent.includes('顯示裝置'));await page.keyboard.press('Escape');assert.equal((await snap()).phase,'paused');await page.evaluate(()=>__loss.restoreContext());await waitFor(()=>document.querySelector('[data-action="resume"]'));await page.locator('[data-action="resume"]').click();assert.equal((await snap()).phase,'running');await garage();
  // Static screens stop rendering while their one RAF continues polling gamepad Start.
  await page.waitForTimeout(800);const renders=(await snap()).renderer.renderedFrames;await page.waitForTimeout(400);assert.equal((await snap()).renderer.renderedFrames,renders);await page.locator('#launch').click();await page.evaluate(()=>__pad.buttons[9].pressed=true);await waitFor(()=>neonDrift.snapshot().phase==='paused');await page.evaluate(()=>__pad.buttons[9].pressed=false);await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));await page.evaluate(()=>__pad.buttons[9].pressed=true);await waitFor(()=>neonDrift.snapshot().phase==='running');await page.evaluate(()=>__pad.buttons[9].pressed=false);await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));await garage();
  report.policyViolations.push(...await page.evaluate(()=>__policy));await settle();await page.goto(url+'?profile=1');await waitFor(()=>window.neonDrift?.snapshot().renderer.loadedCarAsset);await page.locator('#launch').click();await page.evaluate(()=>__pilot=true);await waitFor(()=>neonDrift.snapshot().elapsed>30,null,120000);const p=await page.evaluate(()=>neonDrift.performance());assert.equal(p.renderer.profilingEnabled,true);assert.ok(p.renderer.cpuTiming.samples.length>100);report.profiling={overhead:'Separate run with CPU rows, browser observers and sparse GPU timer queries enabled; test pilot adds its own RAF.',...frameMetrics(p.frames),renderer:p.renderer};await writeFile(join(output,'profile-on.json'),JSON.stringify(report.profiling,null,2));
  await page.locator('#settings-button').click();await page.locator('#modal details').evaluate(el=>el.open=true);// A remote CDP download path is on the browser host. Retain the actual
  // exported Blob and still require the browser's download event.
  if(config.cdpURL)await page.evaluate(()=>{
    const create=URL.createObjectURL;
    URL.createObjectURL=function(blob){window.__exportBlob=blob;URL.createObjectURL=create;return create.call(URL,blob);};
  });
  const download=page.waitForEvent('download');await page.locator('[data-action="export-diagnostics"]').click();const file=await download;
  const path=join(output,'diagnostics-profile.json');
  if(config.cdpURL){
    assert.equal(await file.failure(),null);
    await writeFile(path,await page.evaluate(()=>window.__exportBlob.text()));
  }else await file.saveAs(path);
  const diagnostic=JSON.parse(await readFile(join(output,'diagnostics-profile.json'),'utf8'));const submits=new Map(diagnostic.renderer.cpuTiming.samples.map(row=>[row.hostFrameSeq,row]));const columns=diagnostic.frameProfile.columns,seq=columns.indexOf('frameSeq'),elapsed=columns.indexOf('elapsed'),cpu=columns.indexOf('totalCpuMs');const nonRender=diagnostic.frameProfile.rows.filter(row=>row[elapsed]>=10&&submits.has(row[seq])).map(row=>{const r=submits.get(row[seq]);return {frameSeq:row[seq],ms:row[cpu]-r.submitMs-r.gpuPollMs};});assert.ok(nonRender.length>100);const times=nonRender.map(row=>row.ms).sort((a,b)=>a-b);report.completeNonRender={count:times.length,p95:times[Math.floor((times.length-1)*.95)],max:Math.max(...times),rows:nonRender};assert.ok(report.completeNonRender.p95<=6);await pass('context loss/restore; static rendering freezes; gamepad Start; separate opt-in profile');
}
try{
  const contract=createHash('sha256').update(await readFile(fileURLToPath(import.meta.url))).update(JSON.stringify(await hashes(root+'tests/games/neon-drift'))).update(JSON.stringify(await hashes(root+'tests/neon-drift'))).update(await readFile(root+'tests/neon-drift/controller.js')).update(await readFile(root+'tests/neon-drift/performance.mjs')).update(await readFile(root+'tests/neon-drift/ui-navigation.mjs')).digest('hex');
  if(shared){
    shared.rebuild??=reproducible().then(()=>report.rebuild);
    report.rebuild=await shared.rebuild;
  }else await reproducible();
  if(prior?.testContract===contract&&prior&&prior.cases==='all'&&prior.rebuild?.passed&&(!prior.exception||prior.interrupted)&&['consoleErrors','failedRequests','policyViolations','performanceFailures'].every(k=>Array.isArray(prior[k])&&!prior[k].length)){
    let same=false;try{assert.deepEqual(prior.rebuild.hashes,report.rebuild.hashes);same=true;}catch{}
    if(same){
      const rebuild=report.rebuild;Object.assign(report,prior,{rebuild,complete:false,passed:false,interrupted:false});
      report.completedPhases??=[];
      // Recover only explicit end-of-phase PASS markers from pre-checkpoint harnesses.
      if(prior.regressions.includes('idle 90-second loss; result Escape locked; Retry fresh; F07 clean mobile countdown')&&prior.regressions.includes('r4 maximum uint32 Tour seed survives exact active pause/reload/Continue')&&!report.completedPhases.includes('core'))report.completedPhases.push('core');
      if(prior.regressions.includes('six-stage uninterrupted Tour >=600 active seconds; mirrored routes; boundary reload; final best persists')&&prior.tour?.status==='complete'&&prior.tour.results.length===6&&!report.completedPhases.includes('tour'))report.completedPhases.push('tour');
      const widths=report.completedViewports||[];report.soak=report.soak.filter(s=>widths.includes(s.viewport.width)&&s.finishedAt);report.benchmarks=report.benchmarks.filter(b=>widths.includes(b.viewport.width));
      (report.resumeHistory??=[]).push({at:new Date().toISOString(),runtimeHash:createHash('sha256').update(JSON.stringify(rebuild.hashes)).digest('hex'),phases:[...report.completedPhases],viewports:[...widths],reason:'Explicit NEON_RESUME=1; exact runtime/model/audio/license hashes match; only fully asserted phases reused. Interrupted work is rerun.'});
      console.log('REUSE verified phases',report.completedPhases.join(', '));
    }
  }
  report.testContract=contract;await pass('deterministic asset regeneration + independent rebuild twice');
  if(!config.external){server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',root+'public'],{stdio:['ignore','ignore','pipe']});server.stderr.on('data',chunk=>{report.serverOutput=((report.serverOutput||'')+chunk).slice(-10000);});await sleep(500);assert.equal(server.exitCode,null,`Port ${port} server failed: ${report.serverOutput||''}`);assert.equal((await fetch(url)).status,200);}
  const check=()=>verifyServedBundle(url,root+'public/games/neon-drift/game.js');
  report.bundleHash=await (shared?(shared.bundle??=check()):check());
  session=await openBrowserSession(config,shared?.driver);
  // Initial navigation and screenshot transfer share the same CDP socket.
  // Queue them to avoid blocking the other contexts' input and deadlines.
  const loadMenu=async()=>{await newPage();await shot('menu-720');};
  if(shared){
    const ready=shared.queue.then(loadMenu);
    shared.queue=ready.catch(()=>{});
    await ready;
  }else await loadMenu();
  report.firstLoadBytes=await page.evaluate(()=>performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0));assert.ok(report.firstLoadBytes<=30*1024*1024);

  if(cases==='feedback'){await garageNavigationChecks();await controlFeedbackChecks();}
  if(cases==='school'){await schoolSuccess();await schoolSuccess(true);}
  const core=(cases==='all'||cases==='core')&&!report.completedPhases?.includes('core');
  if(core||cases==='lifecycle'){await garageNavigationChecks();await focusChecks();await resetChecks();await audioAndLifecycle();}
  if(core||cases==='controls')await controlFeedbackChecks();
  if(core||cases==='learning'){await seedRangeRestore();await sessionWriteFailures();await schoolSuccess();await schoolSuccess(true);for(const motion of ['normal','system','app'])await eventExpiry(motion);}
  if(core||cases==='opponents'){await round3();await schoolFailure();}
  if(core)await checkpointPhase('core');
  if((cases==='all'||cases==='tour')&&!report.completedPhases?.includes('tour')){await tourCompletion();await checkpointPhase('tour');}
  if(cases==='all'||cases==='matrix'){if(!report.completedPhases?.includes('matrix')){await benchmarkMatrix();await checkpointPhase('matrix');}if(!report.completedPhases?.includes('drift')){await driftAndRestore();await checkpointPhase('drift');}if(!report.completedPhases?.includes('context')){await contextAndProfile();await checkpointPhase('context');}}
  report.policyViolations.push(...await page.evaluate(()=>__policy));assert.deepEqual(report.consoleErrors,[]);assert.deepEqual(report.failedRequests,[]);assert.deepEqual(report.policyViolations,[]);assert.ok(browserErrorsEmpty(report),'Zero browser/HTTP/CSP errors');report.complete=true;
  assert.deepEqual(report.performanceFailures,[],'Hardware-independent resource/update budgets');report.passed=true;console.log('PASS complete acceptance');
}catch(error){report.complete=false;report.exception=error.stack;console.error(error);process.exitCode=1;try{await shot('failure');report.partialSnapshot=await snap();report.partialControlFeedback=await page.evaluate(()=>window.__feedback||null);report.partialEvents=await page.evaluate(()=>neonDrift.events());report.localStorage=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));report.partialPerformance=await page.evaluate(()=>neonDrift.performance());report.policyViolations.push(...await page.evaluate(()=>__policy));}catch{}}
finally{if(interrupted)report.complete=report.passed=false;report.interrupted=interrupted;report.finishedAt=new Date().toISOString();await writeFile(join(output,'acceptance.json'),JSON.stringify(report,null,2));await session?.close();server?.kill();console.log('Artifacts:',output,'passed:',report.passed,'complete:',report.complete);}
return report;

async function round3(){
 await garage();await manualPedals(page);await page.emulateMedia({reducedMotion:'no-preference'});await settings();await page.locator('[data-setting="reducedMotion"]').uncheck();await page.keyboard.press('Escape');await page.locator('#launch').click();await page.keyboard.down('KeyW');assert.equal(await page.locator('#control-state').textContent(),'油門');await waitFor(()=>neonDrift.snapshot().speed>1);await page.emulateMedia({reducedMotion:'reduce'});await waitFor(()=>document.body.classList.contains('reduced-motion'));assert.equal((await snap()).renderer.reducedMotion,true);await page.emulateMedia({reducedMotion:'no-preference'});await waitFor(()=>!document.body.classList.contains('reduced-motion'));await page.keyboard.up('KeyW');await garage();
 await page.locator('[data-track="skyway"]').click();await page.locator('[data-mode="drift"]').click();await page.locator('#launch').click();await page.evaluate(()=>__pilot=false);await waitFor(()=>neonDrift.snapshot().phase==='result',null,140000);const loss=await snap();assert.equal(loss.result.success,false);assert.equal(loss.result.score,0);assert.match(await page.locator('#modal-title').textContent(),/未達/);report.idleDrift=loss.result;await garage();await pass('r5 result to Garage via atomic navigation');await page.locator('#launch').click();await page.evaluate(()=>__pilot=false);await waitFor(()=>neonDrift.snapshot().phase==='result',null,140000);await retryCountdown();await garage();
 await page.locator('#launch').click();await page.evaluate(()=>{__bot='random';__pilot=true;});await waitFor(()=>neonDrift.snapshot().phase==='result',null,140000);report.randomDrift=(await snap()).result;assert.equal(report.randomDrift.success,false);await page.evaluate(()=>{__pilot=false;__bot='competent';});await garage();
 await page.locator('#launch').click();await page.evaluate(()=>{__target=23;__pilot=true;});await waitFor(()=>neonDrift.snapshot().phase==='result',null,140000);report.skyway23=(await snap()).result;assert.equal(report.skyway23.success,true);assert.ok(report.skyway23.score>=50);await garage();await page.evaluate(()=>delete window.__target);await pass('r4 Skyway COMET 23m/s wins bronze; idle/random lose at target 50');
 for(const seed of [1,2,1]){await page.locator('#tour-seed').fill(String(seed));await page.locator('#tour-launch').click();assert.match(await page.locator('#modal-content').textContent(),new RegExp(`種子 ${seed}`));await page.locator('[data-action="tour-start"]').click();const s=await snap();(report.seedLayouts??=[]).push({seed,layoutId:s.layoutId});await garage();}
 assert.notEqual(report.seedLayouts[0].layoutId,report.seedLayouts[1].layoutId);assert.equal(report.seedLayouts[0].layoutId,report.seedLayouts[2].layoutId);await pass('live reduced motion; immediate throttle; idle drift failure/retry; seeded random loses; reproducible playable variants');
}
async function tourCompletion(){
 await garage();await manualPedals(page);let first=0;
 const checkpoint=report.partialTourCheckpoint;
 if(checkpoint&&checkpoint.count>=2&&checkpoint.count<6&&checkpoint.checksum===createHash('sha256').update(JSON.stringify(checkpoint.storage)).digest('hex')){
   await page.evaluate(values=>{for(const [key,value] of Object.entries(values))localStorage.setItem(key,value);},checkpoint.storage);await reload();await waitFor(()=>window.neonDrift?.snapshot().resumable);await page.locator('#continue-race').click();assert.deepEqual((await snap()).tour,checkpoint.tour);first=checkpoint.count;assert.equal(report.tourStages.length,first);await page.locator('[data-action="tour-next"]').click();console.log('RESTORE unmodified application Tour save after stage',first);
 }else{
   await page.locator('[data-car="comet"]').click();await page.locator('#tour-seed').fill('7');await page.locator('#tour-launch').click();await reload();await waitFor(()=>window.neonDrift?.snapshot().resumable);await page.locator('#continue-race').click();assert.equal((await snap()).tour.stageIndex,0);report.tourStages=[];
 }
 for(let i=first;i<6;i++){
   await page.locator('[data-action="tour-start"]').click();await page.evaluate(()=>{__pilot=true;__bot='competent';});
   if(i===0)await page.evaluate(()=>{window.__tourSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='stteak:neon-drift:save')throw new DOMException('Acceptance denied write','SecurityError');return __tourSetItem.call(this,key,value);};});
   await waitFor(()=>neonDrift.snapshot().phase==='result',null,320000);const s=await snap();report.tourStages.push({seed:s.seed,bot:'competent',car:s.carId,stage:i,...s.result});assert.equal(s.result.success,true,`Tour stage ${i+1}`);assert.equal(s.tour.results.length,i+1);await shot(`tour-${i+1}`);
   await writeFile(join(output,'acceptance.json'),JSON.stringify(report,null,2));console.log('TOUR',i+1,s.result.activeSeconds,s.result.score,s.result.medal);if(i===0){assert.match(await page.locator('#modal-content').textContent(),/尚未保存/);assert.match(await page.locator('#modal-content').textContent(),/儲存失敗/);await page.evaluate(()=>Storage.prototype.setItem=__tourSetItem);await pass('r4 Tour reward and storage failure stay visible and honest');}
   if(i>=1&&i<5){const storage=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([key])=>key.startsWith('stteak:neon-drift:'))));report.partialTourCheckpoint={count:i+1,storage,tour:s.tour,checksum:createHash('sha256').update(JSON.stringify(storage)).digest('hex')};await writeFile(join(output,'acceptance.json'),JSON.stringify(report,null,2));}
   if(i===1){await reload();await waitFor(()=>window.neonDrift?.snapshot().resumable);await page.locator('#continue-race').click();assert.equal((await snap()).tour.results.length,2);}
   if(i<5)await page.locator('[data-action="tour-next"]').click();
 }
 const t=(await snap()).tour;assert.equal(t.status,'complete');assert.ok(t.activeSeconds>=600,`Tour active time ${t.activeSeconds}`);assert.equal(t.results.length,6);if(report.randomDrift)assert.ok(report.randomDrift.score<report.tourStages[1].score);report.tour=t;delete report.partialTourCheckpoint;await page.evaluate(()=>(window.__tourLoss=document.querySelector('#world').getContext('webgl2').getExtension('WEBGL_lose_context')).loseContext());await waitFor(()=>document.querySelector('#modal-title').textContent.includes('顯示裝置'));await page.evaluate(()=>__tourLoss.restoreContext());await waitFor(()=>document.querySelector('#modal-title').textContent.includes('巡迴完成'));assert.equal((await snap()).tour.results.length,6);await garage();await reload();await waitFor(()=>window.neonDrift?.snapshot().renderer.loadedCarAsset);assert.ok(await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('stteak:neon-drift:save')).tourBests).length));const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('stteak:neon-drift:save')));report.tourUnlocks=saved.unlocks;assert.equal(saved.unlocks.medals,6);for(let attempt=0;attempt<2;attempt++){await page.locator('#customize-button').click();assert.equal(await page.locator('[data-color]:not(:disabled)').count(),6);assert.equal(await page.locator('[data-decal]:not(:disabled)').count(),4);await page.keyboard.press('Escape');if(attempt===0){await reload();await waitFor(()=>window.neonDrift?.snapshot().renderer.loadedCarAsset);}}await page.locator('#tour-seed').fill('7');await page.locator('#tour-launch').click();assert.match(await page.locator('.tour-best').textContent(),/最佳駕駛時間.*該次總分.*種子 7/);await garage();await pass('six-stage uninterrupted Tour >=600 active seconds; mirrored routes; boundary reload; final best persists');
}

async function garageNavigationChecks(){
  await garage();
  await page.locator('#launch').click();await garage();
  for(const blur of [true,false]){
    await page.locator('#launch').click();
    if(blur)await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
    else await page.locator('#pause-button').click();
    assert.equal((await snap()).phase,'paused');
    const before=await page.evaluate(()=>neonDrift.events().filter(e=>e.type==='resume').length);
    await garage();assert.equal(await page.evaluate(()=>neonDrift.events().filter(e=>e.type==='resume').length),before);
  }
  await page.locator('#launch').click();const press=page.keyboard.press;
  page.keyboard.press=async function(key,...args){if(key==='Escape')await page.evaluate(()=>window.dispatchEvent(new Event('blur')));return press.call(this,key,...args);};
  try{await garage();}finally{page.keyboard.press=press;}
  await pass('r5 atomic Garage: menu/running/blur-paused/manual-paused/intervening blur; no unintended resume');
}

async function controlFeedbackChecks(){
  await garage();await manualPedals(page);await page.locator('#launch').click();await waitFor(()=>neonDrift.snapshot().elapsed>1&&neonDrift.snapshot().audio.state==='running');
  await page.evaluate(()=>{
    const connections=__audioConnections,targets=new WeakMap(),connect=AudioNode.prototype.connect,start=OscillatorNode.prototype.start,set=AudioParam.prototype.setValueAtTime;
    window.__feedback={samples:[],pending:null,starts:0,sources:[]};
    AudioNode.prototype.connect=function(destination,...args){connections.set(this,destination);return connect.call(this,destination,...args);};
    AudioParam.prototype.setValueAtTime=function(value,...args){targets.set(this,value);return set.call(this,value,...args);};
    const text=Object.getOwnPropertyDescriptor(Node.prototype,'textContent'),control=document.querySelector('#control-state');
    Object.defineProperty(Node.prototype,'textContent',{...text,set(value){text.set.call(this,value);const p=__feedback.pending;if(this===control&&p){p.hudMs=performance.now()-p.at;p.hud=value;}}});
    OscillatorNode.prototype.start=function(...args){
      const result=start.apply(this,args),gain=connections.get(this),bus=gain&&connections.get(gain),frequency=targets.get(this.frequency),volume=gain&&targets.get(gain.gain);
      __feedback.sources.push({type:this.type,frequency,volume,gain:gain?.constructor.name,bus:bus?.constructor.name});
      if(this.type==='triangle'&&[110,85,160].includes(frequency)&&gain instanceof GainNode&&[.025,.0125].includes(volume)){
        __feedback.starts++;const p=__feedback.pending;
        if(p){p.audioMs=performance.now()-p.at;p.frequency=frequency;p.sfxVolume=targets.get(bus.gain)??bus.gain.value;p.sfxCurrentValue=bus.gain.value;p.sharedBus=connections.get(bus) instanceof GainNode;__feedback.samples.push(p);__feedback.pending=null;}
      }
      return result;
    };
    const capture=e=>{if(['KeyW','KeyS','Space'].includes(e.code))__feedback.pending={kind:'keyboard',edge:e.type,code:e.code,at:performance.now()};};
    window.addEventListener('keydown',capture,true);window.addEventListener('keyup',capture,true);
    for(const type of ['pointerdown','pointerup'])window.addEventListener(type,e=>{if(e.target.closest('[data-control="brake"]'))__feedback.pending={kind:'touch',edge:type,at:performance.now()};},true);
  });
  for(let trial=0;trial<30;trial++){
    const key=['KeyW','KeyS','Space'][trial%3];
    for(const edge of ['down','up']){
      const before=await page.evaluate(()=>__feedback.samples.length);await page.keyboard[edge](key);
      await page.waitForFunction(count=>__feedback.samples.length===count+1,before);
    }
  }
  report.controlFeedback=await page.evaluate(()=>({samples:__feedback.samples.slice()}));
  const samples=report.controlFeedback.samples;assert.equal(samples.length,60);
  for(const s of samples){assert.ok(s.audioMs<=100,JSON.stringify(s));assert.ok(s.hudMs<=50,JSON.stringify(s));assert.equal(s.sharedBus,true);assert.equal(s.hud,s.edge==='keyup'?'滑行':s.code==='KeyW'?'油門':s.code==='KeyS'?'煞車':'手煞車 · 漂移');}
  const percentile=(values,p)=>values.sort((a,b)=>a-b)[Math.floor((values.length-1)*p)];
  Object.assign(report.controlFeedback,{count:60,trials:30,audioP95:percentile(samples.map(s=>s.audioMs),.95),audioMax:Math.max(...samples.map(s=>s.audioMs)),hudMax:Math.max(...samples.map(s=>s.hudMs))});
  await settings();for(const [key,value] of [['touchControls',true],['autoThrottle',false]])await page.locator(`[data-setting="${key}"]`).evaluate((el,v)=>{el.checked=v;el.dispatchEvent(new Event('input',{bubbles:true}));},value);await page.keyboard.press('Escape');
  const brake=page.locator('[data-control="brake"]');const box=await brake.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
  for(const edge of ['down','up']){const count=await page.evaluate(()=>__feedback.samples.length);await page.mouse[edge]();await page.waitForFunction(n=>__feedback.samples.length===n+1,count);}
  // Pad timing starts when the browser polls the changed pedal, excluding time
  // before the device sample exists. This is the same input.sample onChange path.
  await page.evaluate(()=>{window.__feedbackPad=structuredClone(__pad);Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[__feedbackPad]});});
  for(const value of [1,0]){
    const count=await page.evaluate(()=>__feedback.samples.length);
    await page.evaluate(value=>new Promise(resolve=>{const native=navigator.getGamepads;Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>{Object.defineProperty(navigator,'getGamepads',{configurable:true,value:native});__feedbackPad.buttons[6].value=value;__feedbackPad.buttons[6].pressed=!!value;const p=__feedback.pending={kind:'gamepad',edge:value?'down':'up',at:performance.now()};queueMicrotask(resolve);return [__feedbackPad];}});}),value);
    await page.waitForFunction(n=>__feedback.samples.length===n+1,count);
  }
  await page.evaluate(()=>Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[__pad]}));
  report.controlFeedback.equivalent=await page.evaluate(()=>__feedback.samples.slice(60));assert.equal(report.controlFeedback.equivalent.length,4);for(const s of report.controlFeedback.equivalent){assert.ok(s.audioMs<=100);assert.ok(s.hudMs<=50);}
  await settings();await volume(0);await page.keyboard.press('Escape');await waitFor(()=>__audio[0].state==='running');
  await waitFor(()=>{const x=new Float32Array(2048);__meters[0].getFloatTimeDomainData(x);return x.every(v=>Math.abs(v)<1e-6);},null,10000);
  const count=await page.evaluate(()=>__feedback.samples.length);await page.keyboard.down('KeyW');await page.waitForFunction(n=>__feedback.samples.length===n+1,count);await page.keyboard.up('KeyW');await page.waitForFunction(n=>__feedback.samples.length===n+2,count);const muted=await page.evaluate(()=>__feedback.samples.slice(-2));assert.ok(muted.every(s=>s.sfxVolume===0));report.controlFeedback.muted=muted;const mutedAt=await page.evaluate(()=>__audio[0].currentTime);await waitFor(at=>{const x=new Float32Array(2048);__meters[0].getFloatTimeDomainData(x);return __audio[0].currentTime>=at+.1&&x.every(v=>Math.abs(v)<1e-6);},mutedAt,10000);
  await page.keyboard.down('KeyW');const starts=await page.evaluate(()=>__feedback.starts);await page.evaluate(()=>window.dispatchEvent(new Event('blur')));assert.equal(await page.evaluate(()=>__feedback.starts),starts);await page.keyboard.up('KeyW');await page.keyboard.press('KeyW');await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>__feedback.starts),starts);
  await garage();await settings();await volume(.3);for(const [key,value] of [['touchControls',false],['autoThrottle',true]])await page.locator(`[data-setting="${key}"]`).evaluate((el,v)=>{el.checked=v;el.dispatchEvent(new Event('input',{bubbles:true}));},value);await page.keyboard.press('Escape');
  await pass('r5 30 sequential press/release trials (60 real pedal edges): HUD <=50ms / source scheduling <=100ms; touch/pad/mute/blur');
}

async function sessionWriteFailures(){
  const raceKey='stteak:neon-drift:race';
  const stored=()=>page.evaluate(key=>localStorage.getItem(key),raceKey);
  async function deny(){await page.evaluate(()=>{window.__sessionSetItem=Storage.prototype.setItem;window.__sessionAttempts=0;Storage.prototype.setItem=function(key,value){if(key==='stteak:neon-drift:race'){__sessionAttempts++;throw new DOMException('session-only test denial','QuotaExceededError');}return __sessionSetItem.call(this,key,value);};});}
  async function restore(){await page.evaluate(()=>{if(window.__sessionSetItem){Storage.prototype.setItem=__sessionSetItem;delete window.__sessionSetItem;}});}
  async function failed(name){assert.equal(await page.locator('#modal-notice').isVisible(),true);assert.match(await page.locator('#modal-notice').textContent(),/本次暫停的進度未能保存/);assert.doesNotMatch(await page.locator('#modal-content').textContent(),/已自動保存|本局已暫存/);await shot(name);}
  await garage();await clearAll();await launchAndPause(false);
  assert.ok((await snap()).countdown>0);assert.equal(await stored(),null);assert.match(await page.locator('#modal-content').textContent(),/倒數尚未結束，本次倒數尚未暫存/);assert.doesNotMatch(await page.locator('#modal-content').textContent(),/已自動保存/);await shot('countdown-pause-unsaved');await garage();
  // Failure before any autosave must remain visible after the dialog opens.
  await deny();
  try{await launchAndPause(true);assert.ok((await snap()).elapsed<5);assert.equal(await stored(),null);await failed('session-write-failure-pause');}finally{await restore();}
  await garage();await page.locator('#launch').click();await waitFor(()=>neonDrift.snapshot().elapsed>1);await page.keyboard.press('Escape');
  const previous=await stored();assert.ok(previous);await page.locator('[data-action="resume"]').click();await deny();
  try{
    await waitFor(()=>__sessionAttempts>=1);assert.equal(await stored(),previous);
    const [attempts,afterDelay]=await page.evaluate(async()=>{
      const before=__sessionAttempts;await new Promise(resolve=>setTimeout(resolve,700));return [before,__sessionAttempts];
    });assert.equal(afterDelay,attempts,'failed autosave is throttled');
    await page.keyboard.press('Escape');await failed('autosave-failure-then-pause');assert.equal(await stored(),previous);
  }finally{await restore();}
  await page.locator('[data-action="resume"]').click();await waitFor(()=>neonDrift.snapshot().elapsed>7);await page.keyboard.press('Escape');
  const exact=(await snap()).elapsed;assert.match(await page.locator('#modal-content').textContent(),/已自動保存/);assert.equal(await page.locator('#modal-notice').isVisible(),false);assert.notEqual(await stored(),previous);
  await reload();await waitFor(()=>window.neonDrift?.snapshot().resumable);await page.locator('#continue-race').click();assert.equal((await snap()).elapsed,exact);
  await page.locator('[data-action="resume"]').click();const beforeContext=await stored();await deny();
  try{
    await page.evaluate(()=>(window.__sessionLoss=document.querySelector('#world').getContext('webgl2').getExtension('WEBGL_lose_context')).loseContext());
    await waitFor(()=>document.querySelector('#modal-title').textContent.includes('顯示裝置'));await failed('session-write-failure-context-loss');assert.equal(await stored(),beforeContext);
    await page.evaluate(()=>__sessionLoss.restoreContext());await waitFor(()=>document.querySelector('[data-action="resume"]'));await failed('session-write-failure-context-restored');
  }finally{await restore();}
  assert.deepEqual(report.consoleErrors,[]);await garage();await pass('r6 session-only write denial: early pause, autosave retry cadence, preserved snapshot, exact successful reload, context restore, countdown copy');
}

}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  await runCases(process.env.NEON_CASES||'all',process.env.NEON_ARTIFACT_DIR||'/tmp/neon-drift-acceptance');
  await finishBrowserProcess(config);
}

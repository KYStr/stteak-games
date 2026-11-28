import {writeFileSync,appendFileSync,existsSync} from 'node:fs';
import {cdpEndpoint,pcBase,playwright,servedHash,disconnect} from './browser-runner.mjs';
import {runLifecycle} from './lifecycle.mjs';
import {driveDive} from './dive-pilot.mjs';
import {assertBudgets,sampleCountsFor,updateP95For} from './performance-budget.mjs';
import {auditHotContainers,summarizeAllocations,assertAllocationWindows} from './allocation-audit.mjs';
import {retainedSnapshot,retainedDiff,sendCDP,deadline,windowViolations} from './heap-retained.mjs';
import {build} from '../../games/tidebound/node_modules/esbuild/lib/main.js';
// Real browser inputs drive the short commission. Save fixtures separately cover dive/endgame recovery.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {availableParallelism} from 'node:os';
import {fileURLToPath} from 'node:url';
import {runRegressions} from './regressions.mjs';
import {runStory} from './story.mjs';
import {runBots} from './bots.mjs';
import {createState,depart,dock,interact,startDive,serialize} from '../../games/tidebound/src/rules.js';
import {ISLANDS,DIVE_SITES} from '../../games/tidebound/src/world.js';
const {chromium}=await playwright();
const scenario=process.env.TIDEBOUND_SCENARIO||'all';if(!['all','smoke','regressions','story','bots','performance','lifecycle'].includes(scenario))throw Error('Invalid TIDEBOUND_SCENARIO');
const port=Number(process.env.TIDEBOUND_PORT??8108);if(!Number.isInteger(port)||port<1024||port>65535)throw Error('TIDEBOUND_PORT must be an integer from 1024 to 65535');
const root=fileURLToPath(new URL('../../',import.meta.url)),base=cdpEndpoint?pcBase:`http://127.0.0.1:${port}/games/tidebound/`;
const output=process.env.TIDEBOUND_ARTIFACTS||fileURLToPath(new URL('../../games/tidebound/test-results/',import.meta.url));await mkdir(output,{recursive:true});
async function bounded(promise,label,ms=120000){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>timer=setTimeout(()=>reject(Error(label+' exceeded '+ms+'ms')),ms))]);}finally{clearTimeout(timer);}}
let server,browser,page;const ownedContexts=new Set();async function closeBrowser(){for(const context of ownedContexts){await context.close();ownedContexts.delete(context);}if(cdpEndpoint)await disconnect(browser);else await browser?.close();}const report={scope:scenario,passed:false,status:'running',environment:{availableCPUs:availableParallelism(),port,soakMs:Number(process.env.TIDEBOUND_SOAK_MS||180000)},runtimeSha256:createHash('sha256').update(await readFile(root+'public/games/tidebound/game.js')).digest('hex'),checks:[],errors:[],requests:[]};const persist=()=>writeFileSync(output+'/acceptance.json',JSON.stringify(report,null,2));const phase=label=>{report.phase=label;report.phaseStartedAt=Date.now();persist();console.log('PHASE',label)};const check=name=>{report.checks.push(name);console.log('PASS',name);writeFileSync(output+'/acceptance.json',JSON.stringify(report,null,2))};
let cleaning=false;async function signalCleanup(signal){if(cleaning)return;cleaning=true;report.interrupted=signal;report.status='interrupted';report.passed=false;report.cleanupStartedAt=Date.now();persist();try{await closeBrowser();report.browserClosed=true;}finally{if(server&&!server.killed)server.kill('SIGTERM');report.serverClosed=!!server;await writeFile(output+'/acceptance.json',JSON.stringify(report,null,2));process.exit(130);}}for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>signalCleanup(signal));
try{
  if(scenario==='performance'&&!cdpEndpoint)throw Error('performance scope requires TIDEBOUND_CDP');
  if(!cdpEndpoint){
  let existing=false;try{const response=await fetch(base);if(!response.ok||!(await response.text()).includes('逐潮'))throw Error('Port is serving a different application');existing=true}catch(e){if(e.message.includes('different application'))throw e;}
  if(!existing){writeFileSync(output+'/server.stdout.log','');writeFileSync(output+'/server.stderr.log','');server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',root+'public'],{stdio:['ignore','pipe','pipe']});server.stdout.on('data',data=>appendFileSync(output+'/server.stdout.log',data));server.stderr.on('data',data=>appendFileSync(output+'/server.stderr.log',data));for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break}catch{}await new Promise(r=>setTimeout(r,100));}}
  report.serverPid=server?.pid||null;console.log('Owned server PID',report.serverPid);
  const chromePath=process.env.TIDEBOUND_CHROME||(existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':chromium.executablePath());
  browser=await chromium.launch({executablePath:chromePath,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  }else{browser=await chromium.connectOverCDP(cdpEndpoint);report.connection='CDP';report.base=base;}
  report.networkFailures=[];async function newPageForPhase(label,{native=false}={}){phase(label);if(page){const previous=page.context();await bounded(previous.close(),'close previous context',30000);ownedContexts.delete(previous);}
const context=await browser.newContext({viewport:{width:1280,height:720}});ownedContexts.add(context);page=await bounded(context.newPage(),'new page');const evaluate=page.evaluate.bind(page);page.evaluate=(...args)=>bounded(evaluate(...args),'page.evaluate '+String(args[0]).slice(0,80),600000);page.setDefaultTimeout(120000);page.setDefaultNavigationTimeout(120000);
  const event=(kind,data={})=>{const record={kind,at:Date.now(),phase:report.phase,...data};(report.navigationEvents??=[]).push(record);appendFileSync(output+'/navigation.jsonl',JSON.stringify(record)+'\n');};
  page.on('request',r=>event('request',{url:r.url(),method:r.method(),resourceType:r.resourceType()}));
  page.on('response',r=>event('response',{url:r.url(),status:r.status()}));
  page.on('requestfailed',r=>event('requestfailed',{url:r.url(),failure:r.failure()}));
  page.on('domcontentloaded',()=>event('domcontentloaded',{url:page.url()}));page.on('load',()=>event('load',{url:page.url()}));
  const reload=page.reload.bind(page);
  page.reload=async(...args)=>{
   const before=await bounded(page.evaluate(()=>{let fixture;try{fixture=JSON.parse(sessionStorage.getItem('tidebound.test.fixture'))}catch{}return{url:location.href,fixture:fixture?{site:fixture.activeDive,mode:fixture.mode,island:fixture.currentIsland}:null,lastTelemetry:window.tidebound?.metrics()}}),'pre-reload diagnostics',5000).catch(e=>({diagnosticError:e.message}));
   const navigation={phase:report.phase,wallStart:Date.now(),...before};(report.reloads??=[]).push(navigation);persist();
   try{const response=await reload(...args);await page.waitForFunction(()=>window.tidebound,{},{timeout:120000});navigation.moduleReadyAt=Date.now();event('module-ready',{url:page.url()});persist();return response;}
   catch(e){navigation.failure=e.stack;report.passed=false;report.failure=e.stack;persist();throw e;}
  };
  page.on('console',m=>{event('console',{type:m.type(),text:m.text()});if(m.type()==='error')report.errors.push({text:m.text(),location:m.location(),url:page.url(),timestamp:Date.now()})});page.on('pageerror',e=>{event('pageerror',{message:e.message});report.errors.push(e.message)});page.on('requestfailed',r=>report.requests.push(r.url()+': '+r.failure()?.errorText));page.on('response',r=>{if(r.status()>=400)report.requests.push(r.status()+': '+r.url())});
  if(native)await page.addInitScript(()=>{const original=WebGL2RenderingContext.prototype.getParameter;WebGL2RenderingContext.prototype.getParameter=function(parameter){return parameter===37446?'QA native renderer':original.call(this,parameter);};});
  await page.addInitScript(()=>{
    if(sessionStorage.getItem('tidebound.test.fresh')){localStorage.clear();sessionStorage.removeItem('tidebound.test.fresh');}
    const fixture=sessionStorage.getItem('tidebound.test.fixture');if(fixture!==null){localStorage.setItem('stteak.tidebound.save.v1',fixture);sessionStorage.removeItem('tidebound.test.fixture');}
    const boundedPush=(a,v)=>{if(a.length===256)a.shift();a.push(v)};window.__testAudio=[];window.__qa={sources:[],raf:new Set(),pointer:null,pageShows:[],inputs:[]};
    const raf=window.requestAnimationFrame.bind(window),cancel=window.cancelAnimationFrame.bind(window);window.__nativeRAF=raf;
    window.requestAnimationFrame=cb=>{const id=raf(t=>{__qa.raf.delete(id);cb(t)});__qa.raf.add(id);return id};window.cancelAnimationFrame=id=>{__qa.raf.delete(id);cancel(id)};
    const C=window.AudioContext;window.AudioContext=class extends C{constructor(...args){super(...args);window.__testAudio.push(this)}createBufferSource(){const s=super.createBufferSource(),start=s.start;s.start=function(...a){boundedPush(__qa.sources,{loop:s.loop,sound:s.sound,time:performance.now()});return start.apply(s,a)};return s}};
    document.addEventListener('keydown',e=>{__qa.lastInputAt=performance.now();boundedPush(__qa.inputs,{kind:'key',key:e.key,time:__qa.lastInputAt});},true);document.addEventListener('click',e=>{__qa.lastInputAt=performance.now();boundedPush(__qa.inputs,{kind:'click',id:e.target.id,time:__qa.lastInputAt});},true);
    window.addEventListener('pointerdown',e=>__qa.pointer=e.pointerId,true);window.addEventListener('pageshow',e=>boundedPush(__qa.pageShows,e.persisted));
  });
  const network=await page.context().newCDPSession(page);await sendCDP(network,'Network.enable');network.on('Network.loadingFailed',e=>report.networkFailures.push(e));network.on('Network.responseReceived',e=>{if(e.response.status>=400)report.networkFailures.push({url:e.response.url,status:e.response.status,type:e.type})});
await page.bringToFront();}
  await newPageForPhase('initial');
  const load=async()=>{report.initialization={phase:report.phase,navigationStart:Date.now()};persist();await page.goto(base,{waitUntil:'domcontentloaded'});report.initialization.domReady=Date.now();await page.waitForFunction(()=>window.tidebound);report.initialization.gameReady=Date.now();(report.initializations??=[]).push({...report.initialization});persist();};const snapshot=()=>page.evaluate(()=>tidebound.snapshot());const metrics=()=>page.evaluate(()=>tidebound.metrics());
  await load();report.servedRuntimeSha256Before=await servedHash(page,base);assert.equal(report.servedRuntimeSha256Before,report.runtimeSha256,'served runtime must match local build');persist();assert.equal((await metrics()).audio.context,'locked');assert.equal(report.errors.length,0);await page.screenshot({path:output+'/harbor-1280.png'});check('clean load; sound locked before gesture; visible launch');
  async function fixture(state){await page.evaluate(raw=>sessionStorage.setItem('tidebound.test.fixture',raw),serialize(state));await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.tidebound);}
  async function representativeSample(label,collection,{since}={}){
   phase(label);const cold=await metrics(),coldState=await snapshot(),mode=coldState.mode;
   const baseline=since||sampleCountsFor(cold);
   const record={label,mode,sampleBaseline:baseline,activeDive:coldState.activeDive,wallStart:Date.now(),cold,sampleCounts:sampleCountsFor(cold),coldUpdateP95:updateP95For(cold),samplingMethod:'Cumulative telemetry, no reset; >=180 additional scene and >=20 additional HUD updates in this scene; physics must be zero in inactive scenes or populated with >=180 samples; independent 120s wall deadline'};
   collection.push(record);persist();
   try{
    await page.waitForFunction(({active,baseline})=>{const m=tidebound.metrics(),physics=m.cpu.step.count;return m.renderer.cpu.update.count-baseline.scene>=180&&m.cpu.hud.count-baseline.hud>=20&&((!active&&physics===0)||physics>=180)},{active:['sailing','diving'].includes(mode),baseline},{timeout:120000,polling:250});
    const m=await metrics();Object.assign(record,m,{sampleCounts:sampleCountsFor(m),sceneSampleCounts:{scene:m.renderer.cpu.update.count-baseline.scene,hud:m.cpu.hud.count-baseline.hud,physics:m.cpu.step.count-baseline.physics},scoredUpdateP95:updateP95For(m),transferBytes:await page.evaluate(()=>performance.getEntriesByType('resource').reduce((sum,r)=>sum+r.transferSize,0)),sampledAt:Date.now(),samplingWallMs:Date.now()-record.wallStart,scoredState:await snapshot()});persist();
    assert.ok(record.samplingWallMs<=120000,'sampling exceeded independent 120-second wall deadline');
    assert.equal(record.scoredState.mode,mode,'sampling must retain the intended scene');assert.equal(record.scoredState.activeDive,coldState.activeDive);
    record.updateP95=assertBudgets({...record,textureBytes:m.renderer.textureBytesUpperBound});persist();return record;
   }catch(e){record.failure=e.stack;record.lastTelemetry=await bounded(metrics(),'sampling failure diagnostics',5000).catch(()=>null);persist();throw e;}
  }
  async function sampleHomecomingApproach(label){
   // Keep the initial physics sample in cumulative telemetry. Gather actual
   // sailing updates before E stops physics, rather than score one entry call.
   const cdp=await page.context().newCDPSession(page),file=label+'-cpu-profile.json';
   (report.cpuProfiles??=[]).push({label,file});persist();await sendCDP(cdp,'Profiler.enable');await sendCDP(cdp,'Profiler.start');
   try{return await representativeSample(label,report.homecomingApproaches??=[]);}
   finally{const profile=await sendCDP(cdp,'Profiler.stop');await writeFile(output+'/'+file,JSON.stringify(profile));await deadline(cdp.detach(),'CDP detach');}
  }
  if(['all','smoke','regressions'].includes(scenario)){
   report.coldGestures=[];
   for(let trial=0;trial<3;trial++){
    await newPageForPhase('cold-normal-autoplay-'+trial);const cdp=await page.context().newCDPSession(page);await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});await load();
    assert.equal((await metrics()).audio.context,'locked');assert.equal((await metrics()).audio.loaded,9);assert.equal(await page.evaluate(()=>__qa.sources.length),0);
    await page.click('#depart');await page.keyboard.down('w');await page.waitForFunction(()=>tidebound.snapshot().boat.sail>0);await page.keyboard.up('w');
    const data=await page.evaluate(()=>{const click=__qa.inputs.find(e=>e.id==='depart'),key=__qa.inputs.find(e=>e.key==='w'),sails=__qa.sources.filter(e=>e.sound==='sail'&&!e.loop);return{click,key,sails,departureDelay:sails.find(e=>e.time>=click.time)?.time-click.time,keyDelay:sails.find(e=>e.time>=key.time)?.time-key.time,visualDelay:Number(document.querySelector('#sail-label').dataset.cueAt)-key.time,audio:tidebound.metrics().audio,wavRequests:performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.wav')).map(r=>r.name)}});
    report.coldGestures.push(data);assert.ok(data.departureDelay>=0&&data.departureDelay<=100,JSON.stringify(data));assert.ok(data.keyDelay>=0&&data.keyDelay<=100,JSON.stringify(data));assert.ok(data.visualDelay>=0&&data.visualDelay<=100);assert.equal(data.wavRequests.length,9);assert.equal(new Set(data.wavRequests).size,9);
   }
   check('three uncached normal-autoplay launches: silent preparation, cold departure and W feedback within 100ms');await newPageForPhase('initial-after-cold');await load();
  }
  if(['all','smoke'].includes(scenario)){
  await page.selectOption('#contract','gull-watch');await page.click('#depart');await page.waitForFunction(()=>tidebound.metrics().audio.loaded===9);assert.equal((await metrics()).audio.loops,2);report.coldAudio=await page.evaluate(()=>({gestureToReadyMs:performance.now()-__qa.lastInputAt,firstActionSource:__qa.sources.find(s=>!s.loop),loaded:tidebound.metrics().audio.loaded}));check('start unlocks nine local sounds and two ambient loops');
  // Keyboard movement and barrier semantics.
  const sources=await page.evaluate(()=>__qa.sources.filter(s=>!s.loop).length);await page.keyboard.down('w');await page.waitForFunction(()=>tidebound.snapshot().boat.speed>.1);await page.keyboard.up('w');assert.ok((await snapshot()).boat.speed>.1);assert.ok(await page.evaluate(n=>__qa.sources.filter(s=>!s.loop).length>n,sources),'keyboard sailing must play SFX');report.inputResponse=(await metrics()).inputResponse;assert.ok(report.inputResponse.p95<=50,'input control processing p95 exceeds 50ms');
  await page.keyboard.press('m');let frozen=await snapshot();await page.waitForTimeout(600);assert.equal((await snapshot()).time,frozen.time);assert.equal((await metrics()).audio.loops,0);await page.keyboard.press('Escape');
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));assert.equal((await metrics()).paused,true);frozen=await snapshot();await page.waitForTimeout(500);assert.equal((await snapshot()).time,frozen.time);
  await page.keyboard.press('Tab');assert.ok(await page.evaluate(()=>!!document.activeElement.closest('#modal-content')));await page.click('#save-voyage');const saved=await snapshot();await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.tidebound);assert.equal((await snapshot()).time,saved.time);assert.deepEqual((await snapshot()).boat,saved.boat);await page.click('#continue-voyage');check('map/blur freeze time and audio; modal focus contained; save/reload restores exact live boat');
  await page.evaluate(()=>window.__testAudio[0].suspend());await page.waitForFunction(()=>tidebound.metrics().audio.context==='running');check('AudioContext suspend automatically resumes');
  let held=new Set();async function hold(wanted){const next=new Set(wanted);for(const k of held)if(!next.has(k))await page.keyboard.up(k);for(const k of next)if(!held.has(k))await page.keyboard.down(k);held=next;}
  async function sailTo(point){const end=Date.now()+3600000;let polls=0;while(Date.now()<end){const s=await snapshot();assert.equal(s.mode,'sailing','unexpected rescue during navigation');const dx=point.x-s.boat.x,dz=point.z-s.boat.z,d=Math.hypot(dx,dz);if(polls++%100===0)console.log('Navigation',Math.round(d)+'m',s.boat.speed.toFixed(1)+'m/s',Math.round(s.time)+'s');if(d<11){await hold(['Space']);for(let j=0;j<20&&(await snapshot()).boat.speed>1;j++)await page.waitForTimeout(100);await hold([]);await page.keyboard.press('e');return;}
      const angle=Math.atan2(dx,-dz),error=Math.atan2(Math.sin(angle-s.boat.heading),Math.cos(angle-s.boat.heading));const wanted=[];if(Math.abs(error)>.045)wanted.push(error>0?'d':'a');if(Math.abs(error)>.85)wanted.push('Space');else wanted.push('w');await hold(wanted);await page.waitForTimeout(180);
    }throw Error('sailing leg deadline '+JSON.stringify({state:await snapshot(),metrics:await metrics(),held:[...held]}));}
  console.log('Sailing commission to Whitewing Island…');const gull=ISLANDS.find(i=>i.id==='gull'),home=ISLANDS[0];await sailTo(gull.dock);assert.equal((await snapshot()).currentIsland,'gull');await page.click('#investigate');assert.ok((await snapshot()).discoveries.includes('tern'));await page.screenshot({path:output+'/island-1280.png'});
  await page.click('#leave-island');console.log('Returning to harbour…');await sailTo(home.dock);const result=await snapshot();assert.equal(result.mode,'result');assert.ok(result.completed.includes('gull-watch'));assert.ok(result.credits>=35);await page.screenshot({path:output+'/result-1280.png'});check('real keyboard sail → dock → investigate → return → commission win');
  await page.click('#next-voyage');await page.click('#depart');await page.keyboard.press('Escape');await page.click('#restart-button');await page.click('#confirm-restart');assert.equal((await snapshot()).currentIsland,'harbor');assert.ok((await snapshot()).completed.includes('gull-watch'));check('restart returns to harbour with earned progress');
  // Controlled saved-state fixtures exercise late states without mutating the live game model.
  const d=createState();depart(d);Object.assign(d.boat,ISLANDS.find(i=>i.id==='coral').dock,{speed:0});dock(d);interact(d);startDive(d,'coral-dive');await fixture(d);await page.click('#continue-voyage');const site=DIVE_SITES[0];
  await driveDive({page,snap:snapshot,hold});assert.ok((await snapshot()).parts.includes(site.partId));await page.keyboard.press('Escape');await page.click('#save-voyage');const diveSaved=await snapshot();await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.tidebound);assert.equal((await snapshot()).oxygen,diveSaved.oxygen);assert.equal((await snapshot()).mode,'diving');await page.click('#continue-voyage');await page.screenshot({path:output+'/dive-1280.png'});await page.click('#surface-button');assert.equal((await snapshot()).mode,'island');check('dive save fixture: real swim, collect part, reload with exact oxygen, surface');
  const ending=createState();ending.parts=DIVE_SITES.map(s=>s.partId);ending.lighthouseFixed=true;depart(ending);await fixture(ending);await page.click('#continue-voyage');await page.keyboard.press('e');assert.equal((await snapshot()).storyComplete,true);await page.screenshot({path:output+'/ending-1280.png'});check('endgame fixture: lighthouse return triggers story ending');
  await page.click('#next-voyage');await page.click('#depart');await page.evaluate(()=>{const gl=document.querySelector('#sea').getContext('webgl2');window.__testLoss=gl.getExtension('WEBGL_lose_context');window.__testLoss.loseContext()});await page.waitForFunction(()=>tidebound.metrics().contextLost);frozen=await snapshot();await page.waitForTimeout(500);assert.equal((await snapshot()).time,frozen.time);await page.evaluate(()=>window.__testLoss.restoreContext());await page.waitForFunction(()=>!tidebound.metrics().contextLost);await page.keyboard.press('Escape');assert.equal((await metrics()).paused,false);check('WebGL loss pauses safely and restoration resumes rendering');
  await page.keyboard.press('Escape');await page.locator('#music').fill('0');await page.locator('#sfx').fill('0');await page.check('#reduced');await page.keyboard.press('Escape');assert.equal((await metrics()).audio.music,0);assert.equal((await metrics()).audio.sfx,0);check('music/effects mute and reduced motion settings');
  await page.setViewportSize({width:1920,height:1080});await page.waitForTimeout(1000);await page.screenshot({path:output+'/sailing-1920.png'});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await page.setViewportSize({width:1280,height:720});
  }
  if(['all','story'].includes(scenario)){await newPageForPhase('story');await load();await runStory({page,base,output,report,check,fresh:true});}
  if(['all','regressions'].includes(scenario)){await newPageForPhase('regressions');await load();await runRegressions({page,base,output,report,check,setPhase:phase});}
  if(['all','bots'].includes(scenario)){await newPageForPhase('bots');await load();await runBots({page,fixture,snapshot,metrics,report,check});}
  if(['all','lifecycle'].includes(scenario)){await newPageForPhase('lifecycle');await load();await runLifecycle({page,base,report,check});}
  if(['all','regressions','performance'].includes(scenario)){
   await newPageForPhase('standard-renderer-branch',{native:true});await load();assert.equal((await metrics()).renderer.software,false);await page.waitForFunction(()=>tidebound.metrics().renderer.frames>0);
   report.standardRenderer=[];for(const label of ['harbor','celebration']){if(label==='celebration'){const s=createState();s.parts=DIVE_SITES.map(s=>s.partId);s.lighthouseFixed=true;depart(s);await fixture(s);await page.click('#continue-voyage');await sampleHomecomingApproach('standard-homecoming-approach');await page.keyboard.press('e');await page.waitForFunction(()=>tidebound.metrics().renderer.celebration.visible&&tidebound.metrics().renderer.celebration.confetti);}
    await representativeSample('standard-'+label,report.standardRenderer);await page.screenshot({path:output+'/standard-'+label+'.png'});
   }check('standard shadow/batching branch remains within hardware-independent budgets (actual SwiftShader)');
  }
  if(['all','performance'].includes(scenario)){
  await newPageForPhase('performance');await load();
  const sources=Object.fromEntries(await Promise.all(['main.js','rules.js','scene.js'].map(async file=>[file,await readFile(root+'games/tidebound/src/'+file,'utf8')])));report.hotContainerAudit=auditHotContainers(sources);
  let allocationMap;
  if(process.env.TIDEBOUND_ALLOCATION_MAP){const prepared=JSON.parse(await readFile(process.env.TIDEBOUND_ALLOCATION_MAP,'utf8'));assert.equal(prepared.runtimeSha256,report.runtimeSha256,'prepared allocation map runtime hash');allocationMap=prepared.map;}
  else{const mapped=await build({entryPoints:[root+'games/tidebound/src/main.js'],bundle:true,minify:true,format:'esm',target:'es2022',legalComments:'eof',sourcemap:'external',outfile:root+'public/games/tidebound/game.js',write:false});assert.equal(mapped.outputFiles.find(f=>f.path.endsWith('game.js')).text,await readFile(root+'public/games/tidebound/game.js','utf8'));allocationMap=JSON.parse(mapped.outputFiles.find(f=>f.path.endsWith('.map')).text);}
  await writeFile(output+'/allocation-source-map.json',JSON.stringify(allocationMap));
  const cdp=await page.context().newCDPSession(page);await sendCDP(cdp,'Performance.enable');
  report.windowViolations=[];
  async function memory(filename){
    // Both endpoints use snapshot's own live-object collection, plus the original
    // forced-GC Performance.getMetrics diagnostic. All counters precede asserts.
    let retained;try{retained=await retainedSnapshot(cdp,output+'/'+filename);}catch(e){retained={status:'MISSING',failure:e.message};}
    await sendCDP(cdp,'HeapProfiler.collectGarbage');
    const m=Object.fromEntries((await sendCDP(cdp,'Performance.getMetrics')).metrics.map(v=>[v.name,v.value]));
    const counters=await page.evaluate(()=>({raf:__qa.raf.size,renderer:tidebound.metrics().renderer}));
    return{retained,snapshot:filename,heap:m.JSHeapUsedSize,nodes:m.Nodes,listeners:m.JSEventListeners,...counters};
  }
  async function restartSailing(){await page.keyboard.press('Escape');await page.click('#restart-button');await page.click('#confirm-restart');await page.click('#depart');}
  async function soakCase(label,duration){
    phase(label);const filename=label.replaceAll(' ','-'),sceneBaseline=sampleCountsFor(await metrics());
    const gated=['fresh stationary sailing','restored stationary sailing'].includes(label);await page.waitForTimeout(3000);
    const before=await memory(filename+'-baseline.heapsnapshot');
    const frameBefore=await page.evaluate(()=>tidebound.metrics().renderer.frames),activeStart=Date.now();let restarted=false;
    // No snapshot, tracing or sampling work is inside this active wall interval.
    while(Date.now()-activeStart<duration){await page.waitForTimeout(Math.min(15000,duration-(Date.now()-activeStart)));const elapsed=Date.now()-activeStart;console.log(label,elapsed/1000,'seconds');if(gated&&!restarted&&elapsed>=duration/2){await restartSailing();restarted=true;}}
    const activeRunMs=Date.now()-activeStart,perf=await metrics();
    const after=await memory(filename+'-end.heapsnapshot');
    const result={label,before,after,activeRunMs,restarted,frames:perf.renderer.frames-frameBefore,average:perf.average,p95:perf.p95,cpu:perf.cpu,retainedGrowthPct:(after.retained.retainedBytes/before.retained.retainedBytes-1)*100,getMetricsGrowthPct:(after.heap/before.heap-1)*100,violations:gated?windowViolations(before,after,activeRunMs):windowViolations(before,after,180000),passed:false};
    report.performance??=[];report.performance.push(result);persist();
    try{result.retainedDiff=before.retained.status||after.retained.status?{status:'MISSING',before:before.retained,after:after.retained}:await retainedDiff(output+'/'+before.snapshot,output+'/'+after.snapshot);}catch(e){result.retainedDiff={status:'MISSING',failure:e.message};result.violations.push('retained diff MISSING');}await writeFile(output+'/'+filename+'-retained-diff.json',JSON.stringify(result.retainedDiff,null,2));persist();
    // Budget scoring also accumulates failures after complete endpoint collection.
    try{const sampled=await representativeSample(label+'-scored',report.soakSamples??=[],{since:sceneBaseline});Object.assign(result,{sampleCounts:sampled.sampleCounts,mode:sampled.mode,transferBytes:sampled.transferBytes,coldUpdateP95:sampled.coldUpdateP95,scoredUpdateP95:sampled.scoredUpdateP95,samplingMethod:sampled.samplingMethod});}catch(e){result.violations.push('render budget: '+e.message);}
    result.passed=result.violations.length===0;report.windowViolations.push(...result.violations.map(v=>label+': '+v));persist();
    return result;
  }
  async function allocationWindow(label,duration=30000){
    // Separate diagnostic window: snapshots never pollute normalized GC counts.
    const trace=[],collect=e=>trace.push(...e.value);let started=false,sampling=false,complete;
    const tracingDone=new Promise(resolve=>{complete=resolve;cdp.on('Tracing.tracingComplete',complete)});
    cdp.on('Tracing.dataCollected',collect);
    try{
      await sendCDP(cdp,'Tracing.start',{categories:'v8',options:'record-as-much-as-possible'});started=true;
      await sendCDP(cdp,'HeapProfiler.startSampling',{samplingInterval:65536,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});sampling=true;
      const before=await page.evaluate(()=>tidebound.metrics().renderer.frames);await page.waitForTimeout(duration);const frames=await page.evaluate(()=>tidebound.metrics().renderer.frames)-before;
      const profile=await sendCDP(cdp,'HeapProfiler.stopSampling');sampling=false;
      await sendCDP(cdp,'Tracing.end');started=false;await deadline(tracingDone,'Tracing.tracingComplete');
      await writeFile(output+'/'+label+'-allocations.json',JSON.stringify(profile));const gc=trace.filter(e=>/MinorGC|MajorGC/.test(e.name));await writeFile(output+'/'+label+'-gc.json',JSON.stringify(gc));
      return{label,duration,frames,gcEvents:gc.filter(e=>e.ph==='X'||e.ph==='B').length,allocations:summarizeAllocations(profile,allocationMap,frames)};
    }finally{
      try{if(sampling)await sendCDP(cdp,'HeapProfiler.stopSampling');if(started){await sendCDP(cdp,'Tracing.end');await deadline(tracingDone,'Tracing cleanup');}}
      finally{cdp.off('Tracing.dataCollected',collect);cdp.off('Tracing.tracingComplete',complete);}
    }
  }
  // Stationary sailing, fresh and restored context, full three-minute runs.
  await fixture(createState());await page.click('#depart');
  await page.keyboard.press('Escape');await page.check('#reduced');await page.locator('#music').fill('0');await page.locator('#sfx').fill('0');await page.keyboard.press('Escape');
  // Warm the restart's shore camera and skinned island models before taking the baseline.
  await page.keyboard.press('Escape');await page.click('#restart-button');await page.click('#confirm-restart');await page.waitForTimeout(3000);await page.click('#depart');report.restartWarmup=true;
  const soak=Number(process.env.TIDEBOUND_SOAK_MS||180000);await soakCase('fresh stationary sailing',soak);
  report.allocationWindows=[await allocationWindow('allocation-fresh')];persist();
  await page.evaluate(()=>{window.__testLoss=document.querySelector('#sea').getContext('webgl2').getExtension('WEBGL_lose_context');__testLoss.loseContext()});await page.waitForFunction(()=>tidebound.metrics().contextLost);await page.waitForTimeout(500);await page.evaluate(()=>__testLoss.restoreContext());await page.waitForFunction(()=>!tidebound.metrics().contextLost);await page.keyboard.press('Escape');await restartSailing();await page.waitForTimeout(3000);await soakCase('restored stationary sailing',soak);
  report.allocationWindows.push(await allocationWindow('allocation-restored'));persist();
  try{for(const w of report.allocationWindows){assert.ok(w.gcEvents>0,'GC tracing must contain actual collections');assert.ok(w.allocations.applicationBytes>0&&w.allocations.engineBytes>0,'allocation map must attribute both application and engine samples');}report.allocationGate=assertAllocationWindows(...report.allocationWindows,report.hotContainerAudit);}
  catch(e){report.windowViolations.push('normalized GC/allocation: '+e.message);report.allocationGate={status:'FAIL',failure:e.message};}
  persist();
  await page.setViewportSize({width:1920,height:1080});await soakCase('1920 stationary sailing',15000);await page.screenshot({path:output+'/performance-1920.png'});await page.setViewportSize({width:1280,height:720});
  const dive=createState();depart(dive);Object.assign(dive.boat,ISLANDS.find(i=>i.id==='coral').dock);dock(dive);startDive(dive,'coral-dive');await fixture(dive);await page.click('#continue-voyage');await soakCase('representative stationary dive',15000);
  const late=createState();late.parts=DIVE_SITES.map(s=>s.partId);late.lighthouseFixed=true;depart(late);await fixture(late);await page.click('#continue-voyage');await page.keyboard.press('Escape');await page.selectOption('#quality','high');await page.keyboard.press('Escape');await sampleHomecomingApproach('high-quality-homecoming-approach');await page.keyboard.press('e');await soakCase('high quality homecoming shadow and celebration',15000);await page.screenshot({path:output+'/high-celebration-1920.png'});
  for(const perf of report.performance){try{perf.updateP95=assertBudgets({renderer:perf.after.renderer,cpu:perf.cpu,textureBytes:perf.after.renderer.textureBytesUpperBound,transferBytes:perf.transferBytes,sampleCounts:perf.sampleCounts,mode:perf.mode});}catch(e){report.windowViolations.push(perf.label+': '+e.message);}}if(!report.windowViolations.some(v=>/budget|draw|texture|CPU|update/i.test(v)))check('render/texture/update budgets pass');
  await newPageForPhase('post-soak-standard-dives',{native:true});await load();report.standardDives=[];
  for(const site of DIVE_SITES){const s=createState();s.parts=DIVE_SITES.filter(d=>d.id!==site.id).map(d=>d.partId);depart(s);Object.assign(s.boat,ISLANDS.find(i=>i.id===site.islandId).dock);dock(s);startDive(s,site.id);await fixture(s);await page.click('#continue-voyage');await page.keyboard.press('Escape');await page.selectOption('#quality','high');await page.keyboard.press('Escape');const sample=await representativeSample('post-soak-high-'+site.id,report.standardDives);assert.equal(sample.renderer.software,false);assert.equal(sample.renderer.quality,'high');assert.equal(sample.scoredState.mode,'diving');assert.equal(sample.scoredState.activeDive,site.id);}
  check('post-soak high-quality Coral, Reef and Ruin representative samples pass unchanged budgets');
  assert.equal(report.windowViolations.length,0,JSON.stringify(report.windowViolations));
  }
  phase('corrupt-save-recovery');await page.evaluate(()=>{sessionStorage.setItem('tidebound.test.fixture','{broken');localStorage.setItem('stteak.tidebound.preferences.v1','null')});await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.tidebound);assert.equal((await snapshot()).mode,'harbor');assert.ok(await page.locator('#depart').isVisible());check('corrupt save/preferences recover to playable harbour');
  report.servedRuntimeSha256After=await servedHash(page,base);assert.equal(report.servedRuntimeSha256After,report.servedRuntimeSha256Before,'served runtime changed');
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.requests,[]);assert.deepEqual(report.networkFailures,[]);assert.equal(createHash('sha256').update(await readFile(root+'public/games/tidebound/game.js')).digest('hex'),report.runtimeSha256);check('zero console errors, uncaught exceptions, HTTP errors or failed requests');report.assertionsPassed=true;report.scope=scenario;console.log(JSON.stringify(report.performance,null,2));
}catch(e){report.passed=false;report.failure=e.stack;report.failedAt=Date.now();persist();if(page){report.initializationFailure=await bounded(page.evaluate(()=>({url:location.href,dom:document.readyState,loading:document.querySelector('#loading')?.innerText,tideboundPresent:!!window.tidebound,metrics:window.tidebound?.metrics(),resources:performance.getEntriesByType('resource').map(r=>({url:r.name,start:r.startTime,duration:r.duration,transferSize:r.transferSize,responseEnd:r.responseEnd}))})),'failure diagnostics',5000).catch(()=>null);persist();report.snapshot=await bounded(page.evaluate(()=>window.tidebound?.snapshot()),'failure snapshot',5000).catch(()=>null);persist();await page.screenshot({path:output+'/failure.png',timeout:10000}).catch(()=>{});}throw e;}finally{if(page)report.servedRuntimeSha256After=await bounded(servedHash(page,base),'final served runtime hash',10000).catch(()=> 'MISSING');report.runtimeSha256After=createHash('sha256').update(await readFile(root+'public/games/tidebound/game.js')).digest('hex');report.cleanupStartedAt=Date.now();report.passed=false;report.status='cleanup-incomplete';persist();try{await bounded(closeBrowser(),'owned contexts cleanup and disconnect',30000);report.browserClosed=true;}finally{if(server&&server.exitCode===null&&server.signalCode===null){server.kill('SIGTERM');await bounded(new Promise(r=>server.once('exit',r)),'server cleanup',10000);}report.serverClosed=server?server.exitCode!==null||server.signalCode!==null:null;report.cleanupFinishedAt=Date.now();report.passed=report.assertionsPassed===true&&(report.windowViolations?.length??0)===0&&report.browserClosed===true&&(!server||report.serverClosed===true);report.status=report.passed?'passed':'failed';persist();console.log('browserClosed',report.browserClosed,'serverClosed',report.serverClosed);}}

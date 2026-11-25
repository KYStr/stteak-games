import {activate,settledTravel,movementProbe} from './interactions.mjs';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {openBrowser} from './browser.mjs';
import {base,ensureServer} from './server.mjs';
const artifacts=(process.env.MOSS_ARTIFACTS||'/tmp/moss-and-moon-acceptance')+'/regressions';await mkdir(artifacts,{recursive:true});
let browser,server;const report={errors:[],failed:[],escape:[],feedback:[]};
try {
 server=await ensureServer();browser=await openBrowser({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 // Fetch in Chrome before installing the route: the PC server is not reachable
 // from Node in bridge mode. This also avoids recursively intercepting the fetch.
 assert.equal((await page.goto(base)).status(),200,'source page response is HTTP 200');
 const original=await page.evaluate(async url=>{
  const response=await fetch(url,{cache:'no-store'});
  return {status:response.status,source:await response.text()};
 },new URL('main.js',base).href);
 assert.equal(original.status,200,'main.js source response is HTTP 200');
 // Add a read-only observation at the actual assignment, without changing the
 // action result, save path, render work or any game state/time/input.
 await page.route('**/games/moss-and-moon/main.js',async route=>{
  const source=original.source,needle='  state = result.state;';
  assert.equal(source.split(needle).length-1,1,'one known state assignment for telemetry');
  const body=source.replace(needle,needle+'window.__measureMutation?.(a.type,state.revision);');
  const hash=value=>createHash('sha256').update(value).digest('hex');
  report.instrumentation={kind:'read-only state assignment timestamp',originalSha256:hash(source),instrumentedSha256:hash(body),substitutions:1};
  await route.fulfill({status:200,contentType:'text/javascript; charset=utf-8',body});
 });
 page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});page.on('requestfailed',r=>report.failed.push(r.url()));
 await page.addInitScript(()=>{
   window.__feedback=[];window.__feedbackPhase='startup';let input=0;
   window.__measureMutation=(action,revision)=>window.__feedback.push({kind:'mutation',phase:window.__feedbackPhase,at:performance.now(),latency:performance.now()-input,action,revision});
   const raf=requestAnimationFrame.bind(window);window.__heldTravel=[];window.__holdTravel=false;
   window.requestAnimationFrame=fn=>{
     if(window.__holdTravel&&fn.toString().includes('requestAnimationFrame(resolve)')) {window.__heldTravel.push(fn);return -window.__heldTravel.length;}
     return raf(fn);
   };
   window.__releaseTravel=()=>{window.__holdTravel=false;for(const fn of window.__heldTravel)raf(fn);window.__heldTravel.length=0;};
   document.addEventListener('click',e=>{if(e.isTrusted){input=performance.now();window.__feedback.push({kind:'input',at:input,action:{...e.target.closest('button')?.dataset}});}},true);
   const Original=window.AudioContext;window.__contexts=[];
   window.AudioContext=class extends Original {constructor(...args){super(...args);window.__contexts.push(this);}createBufferSource(){const source=super.createBufferSource(),start=source.start.bind(source);source.start=(...args)=>{window.__feedback.push({kind:'sound',phase:window.__feedbackPhase,loop:source.loop,at:performance.now(),latency:performance.now()-input});return start(...args);};return source;}};
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){const result=set.call(this,k,v);if(k==='moss-and-moon:v1:slot:1')window.__feedback.push({kind:'commit',phase:window.__feedbackPhase,at:performance.now(),latency:performance.now()-input,revision:JSON.parse(JSON.parse(v).payload).revision});return result;};
   // Timestamp the actual synchronous DOM write. Observer delivery can follow
   // unrelated scene/save work later in this task; retain both measurements.
   const disabled=Object.getOwnPropertyDescriptor(HTMLButtonElement.prototype,'disabled');
   Object.defineProperty(HTMLButtonElement.prototype,'disabled',{...disabled,set(value){
     const result=disabled.set.call(this,value);
     if(this.id==='start'&&value)window.__feedback.push({kind:'start-acknowledgement',at:performance.now(),latency:performance.now()-input});
     return result;
   }});
   const textContent=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
   Object.defineProperty(Node.prototype,'textContent',{...textContent,set(value){
     const result=textContent.set.call(this,value);
     if(this.id==='travel-status')window.__feedback.push({kind:'acknowledgement',id:this.id,at:performance.now(),latency:performance.now()-input,text:String(value)});
     return result;
   }});
   new MutationObserver(records=>{for(const r of records)if(r.target.id==='toast'||r.target.id==='travel-status')window.__feedback.push({kind:'status',id:r.target.id,at:performance.now(),latency:performance.now()-input,text:r.target.textContent});}).observe(document,{subtree:true,childList:true});
 });
 assert.equal((await page.goto(base)).status(),200,'game response is HTTP 200');await page.waitForFunction(()=>window.mossDiagnostics);
 const diag=()=>page.evaluate(()=>window.mossDiagnostics());
 await page.locator('#switch-slot').click();
 for(let i=0;i<5;i++)await page.keyboard.down('Escape');await page.keyboard.up('Escape');assert.equal(await page.locator('#panel').evaluate(el=>el.open),false);assert.equal((await diag()).started,false);
 await page.locator('#new-mode').selectOption('free');await page.locator('#start').click();await page.keyboard.press('Escape');await page.waitForFunction(()=>window.mossDiagnostics().audio.ready);
 await page.evaluate(()=>window.__feedbackPhase='gameplay');
 const baseline=await page.context().newCDPSession(page);await baseline.send('HeapProfiler.collectGarbage');
 const before=await baseline.send('Memory.getDOMCounters');
 for(let sequence=0;sequence<25;sequence++){
  await page.keyboard.down('w');
  for(let i=0;i<5;i++){await page.keyboard.down('Escape');const d=await diag();report.escape.push({sequence,i,paused:d.paused});assert.equal(d.paused,true);}
  await page.keyboard.up('w');await page.keyboard.up('Escape');await page.waitForFunction(()=>window.mossDiagnostics().audio.state==='suspended');await page.keyboard.press('Escape');
  const pos=(await diag()).world.position;await page.waitForTimeout(30);assert.deepEqual((await diag()).world.position,pos);
 }
 const after=await baseline.send('Memory.getDOMCounters');assert.equal(after.jsEventListeners,before.jsEventListeners);
 await page.locator('[data-open="shop"]').click();
 const prior=await diag();await page.locator('[data-buy="seed:moss"]').click();await page.locator('[data-buy="seed:moss"]').click();
 const bought=await diag();assert.equal(bought.revision,prior.revision+2);assert.equal(bought.audio.confirmationStarts,prior.audio.confirmationStarts+2);
 await page.keyboard.press('Escape');
 for(const region of ['forest','brook','ridge','garden']) {
  await page.locator('[data-open="map"]').click();
  await page.locator(`#panel [data-region="${region}"]`).click();
  // Status is a synchronous visible acknowledgment; cold scene work runs after two frame callbacks.
  const acknowledged=await page.locator('#travel-status').evaluate(el=>({busy:document.querySelector('#world').getAttribute('aria-busy'),text:el.textContent}));
  report.feedback.push({region,acknowledged});
  if(await page.locator("#travel-status").isVisible()) await page.screenshot({path:artifacts+"/transition-"+region+".png"});
  await settledTravel(page,region);
  assert.equal((await diag()).region,region);
 }
 report.movement=[];
 for(let repeat=0;repeat<2;repeat++) {
  await page.keyboard.press("Escape");await activate(page, '#panel [data-open="help"]');await page.keyboard.press("Escape");
  report.movement.push(await movementProbe(page));
 }
 // Hold only the transition's paint boundary, preserving real canvas/UI frames.
 await page.evaluate(()=>window.__holdTravel=true);
 await page.locator('[data-open="map"]').click();await page.locator('#panel [data-region="forest"]').click();
 assert.equal((await diag()).transitioning,true);
 await page.screenshot({path:artifacts+'/transition-visible.png'});
 await page.keyboard.press('Escape');assert.equal((await diag()).paused,true);
 const committedRevision=(await diag()).revision;
 await page.locator('#import-file').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{broken')});
 await page.waitForFunction(()=>document.querySelector('#toast').textContent.includes('匯入失敗'));
 assert.equal((await diag()).revision,committedRevision);assert.equal((await diag()).world.sceneRegion,'forest');
 await page.evaluate(()=>window.__releaseTravel());
 await page.waitForTimeout(200);assert.equal((await diag()).paused,true);assert.equal((await diag()).world.sceneRegion,'forest');
 await page.locator('[data-resume]').click();
 // Queue a transition and cancel it by switching gardens before the deferred scene callback.
 await page.evaluate(()=>window.__holdTravel=true);
 await page.locator('[data-open="map"]').click();await page.locator('#panel [data-region="forest"]').click();await page.keyboard.press('Escape');
 if(!(await diag()).paused)await page.keyboard.press('Escape');
 await page.locator('#panel [data-open="slots"]').click();await page.locator('[data-slot="2"]').click();await page.evaluate(()=>window.__releaseTravel());await page.waitForFunction(()=>!window.mossDiagnostics().transitioning);assert.equal((await diag()).slot,2);assert.equal((await diag()).region,'garden');
 report.events=await page.evaluate(()=>window.__feedback);
 const startup=report.events.filter(e=>e.kind==='start-acknowledgement');
 assert.equal(startup.length,1);assert.ok(startup.every(e=>e.latency<=100),'immediate Start acknowledgement <=100ms');
 report.startup=report.events.filter(e=>e.phase==='startup'||e.kind==='start-acknowledgement');
 const mutations=report.events.filter(e=>e.kind==='mutation'&&e.phase==='gameplay');assert.ok(mutations.length>=8,'actual purchase and travel state assignments observed');assert.ok(mutations.every(e=>e.latency<=50),'state mutation latency <=50ms');
 const sounds=report.events.filter(e=>e.kind==='sound'&&!e.loop&&e.phase==='gameplay');assert.ok(sounds.every(e=>e.latency<=100),'feedback source start <=100ms');
 // Direct status writes precede scene construction; observer delivery stays in raw events.
 const statuses=report.events.filter(e=>e.kind==='acknowledgement'&&e.id==='travel-status'&&e.text==='正在前往…');assert.ok(statuses.length>=4);assert.ok(statuses.every(e=>e.latency<=100));
 await page.screenshot({path:artifacts+'/final.png'});assert.deepEqual(report.errors,[]);assert.deepEqual(report.failed,[]);
 await writeFile(artifacts+'/regressions.json',JSON.stringify(report,null,2));console.log('PASS Escape/audio/transition regressions');
} catch(error){await writeFile(artifacts+'/failure.json',JSON.stringify({...report,error:String(error)},null,2));throw error;}
finally{await browser?.close();server?.kill('SIGTERM');}

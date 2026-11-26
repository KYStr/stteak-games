import assert from 'node:assert/strict';
import {downloadDiagnostics} from './browser-transport.mjs';
import {writeFile,readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {snapshot,device,fly,travel,press,pauseMenu,resumeGame,dismissInterruption} from './flight.mjs';
import {unlockFixture} from './fixtures.mjs';
import {controllerWatchdog} from './controller-watchdog.mjs';
import {solveRepair} from './campaign-bots.mjs';

// Explicit saved-state fixtures. All subsequent movement/operations use normal
// keyboard input; no live progression, positions, angles or power are assigned.
async function roomFixture(page,{room,variantVersion=2,seed=123,phaseIndex=0,sequence=[],circuitPowered=true,angles,completed=false,player=[0,1.8,5],bypass=false,oxygen=100}={}){
 await page.locator('#boot').waitFor({state:'hidden',timeout:60000});
 if((await snapshot(page)).modal!=='start'){await pauseMenu(page);await page.click('#title-back')}

 await page.evaluate(async options=>{
  const {room,variantVersion,seed,phaseIndex,sequence,circuitPowered,angles,completed,player,bypass,oxygen}=options,rules=await import('./rules.js'),c=(await import('./content.js')).getCampaign(),r=rules.createRun('story',{seed,variantVersion});
  r.oxygen=oxygen;r.tools=['thruster','boots','tether'];r.solvedPuzzles=c.requiredPuzzleIds.filter(id=>completed||id!==c.roomById[room].puzzleId);rules.refreshUnlocks(r);r.roomId=room;r.endings=['beacon'];r.snapshots[room]={phaseIndex,sequence,circuitPowered,angles,player,bypass,route:bypass?'bypass':'direct',objects:[]};
  for(const suffix of ['',':pending',':backup'])localStorage.removeItem('stteak:orbit-fall:story'+suffix);localStorage.setItem('stteak:orbit-fall:story',JSON.stringify(r));
 },{room,variantVersion,seed,phaseIndex,sequence,circuitPowered,angles,completed,player,bypass,oxygen});await page.reload();await page.locator('#continue').waitFor({timeout:60000});await page.click('#continue');const observed=await snapshot(page);assert.equal(observed.roomId,room);assert.equal(observed.variantVersion,variantVersion);assert.equal(observed.seed,seed);assert.equal(observed.phaseIndex,phaseIndex);
}
async function settle(page){const before=await snapshot(page);while((await snapshot(page)).totalActiveFrames<before.totalActiveFrames+8){await dismissInterruption(page);await page.waitForTimeout(100)}}
async function capture(page,evidence,name){await settle(page);await page.screenshot({path:fileURLToPath(new URL(name,evidence))})}

export async function round5Regressions(browser,url,evidence){
 const result={fixtureAssisted:'explicit saved-room setup; operations use real keyboard input',cases:[],failures:[]};
 const runCase=async(name,fn)=>{const context=await browser.newContext({viewport:{width:1280,height:720},acceptDownloads:true}),page=await context.newPage(),errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('requestfailed',r=>requests.push(r.url()));const record={name};await page.addInitScript(()=>{const Native=window.AudioContext;window.testAudioContexts=[];window.AudioContext=new Proxy(Native,{construct(Target,args){const c=new Target(...args);window.testAudioContexts.push(c);return c}})});try{await page.goto(url);await page.locator('#story').waitFor({timeout:60000});await page.click('#preferences');await page.check('#reduced');await page.check('#low');await page.click('#preferences-back');await fn(page,context,record);assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);record.passed=true}catch(error){record.failure=error.stack;record.controllerDiagnostics=error.controllerDiagnostics;record.lastSnapshot=await snapshot(page).catch(()=>null);result.failures.push(name);await page.screenshot({path:fileURLToPath(new URL(`r5-${name}-failure.png`,evidence))}).catch(()=>{})}finally{record.errors=errors;record.requests=requests;result.cases.push(record);await context.close();await writeFile(new URL('round5-regressions.json',evidence),JSON.stringify(result,null,2))}};
 await runCase('controller-watchdog',async(page,context,record)=>{
  await page.addInitScript(controllerWatchdog);await page.reload();await page.locator('#story').waitFor({timeout:60000});await page.click('#story');await snapshot(page);await page.keyboard.down('w');await page.waitForTimeout(2300);const paused=await snapshot(page);await page.keyboard.up('w');assert.equal(paused.modal,'pause');assert.deepEqual(paused.input,[]);await page.waitForTimeout(200);assert.equal((await snapshot(page)).elapsed,paused.elapsed);assert.equal(await dismissInterruption(page),true);await resumeGame(page);await page.waitForFunction(()=>{window.testControllerHeartbeat?.();return window.__orbitDiagnostics.snapshot().modal===null},null,{timeout:5000});assert.equal((await snapshot(page)).modal,null);record.events=await page.evaluate(()=>testControllerWatchdog.events);assert.ok(record.events.length>0);
 });
 await runCase('pressure',async(page,context,record)=>{
  const room='room-d2-work-5';
  await roomFixture(page,{room,variantVersion:1,sequence:[0,2]});let s=await snapshot(page);assert.deepEqual(s.sequence,[]);assert.match(await page.locator('#toast').innerText(),/舊步驟安全重設/);const persisted=await page.evaluate(()=>JSON.parse(JSON.parse(localStorage.getItem('stteak:orbit-fall:story')).payload));assert.deepEqual(persisted.snapshots[room].sequence,[]);assert.equal(persisted.solvedPuzzles.length,17);
  await pauseMenu(page);await page.reload();await page.click('#continue');assert.deepEqual((await snapshot(page)).sequence,[]);
  await pauseMenu(page);await roomFixture(page,{room,variantVersion:1,sequence:[0,1]});assert.deepEqual((await snapshot(page)).sequence,[0,1]);await pauseMenu(page);
  await roomFixture(page,{room});s=await snapshot(page);const vent=s.repair.valveLabels.findIndex(label=>label.includes('通風'));assert.equal(vent,1);await device(page,'valve-0');await device(page,`valve-${vent}`);assert.deepEqual((await snapshot(page)).sequence,[0,1]);assert.doesNotMatch(await page.locator('#toast').innerText(),/順序不符/);await solveRepair(page);assert.ok((await snapshot(page)).solvedPuzzles.includes(s.repair.id));record.semanticSequence=[0,1];record.recoveredOnlyCurrentPrefix=true;
 });
 await runCase('seed17-semantic-stop',async(page,context,record)=>{
  // Distance-matched saved-state repro: r5 publishes the 2.267253m distance,
  // but this VM contains no raw final-position artifact. Label the fixture.
  record.fixture='seed17 phase2 prefix[0,1,2,0], 2.267253m valve-2 reachability';
  await unlockFixture(page);
  await page.evaluate(async()=>{
   const rules=await import('./rules.js'),story=rules.createRun('story',{seed:17});story.endings=['beacon'];const {run:r}=rules.startChallenge('challenge-engineering',story,{seed:17,mode:'standard'});
   r.roomId='room-d2-airlock';r.challengeTime=10;r.snapshots[r.roomId]={phaseIndex:2,sequence:[0,1,2,0],player:[-2.267253,1.5,1.65],objects:[]};
   for(const suffix of ['',':pending',':backup'])localStorage.removeItem('stteak:orbit-fall:challenge'+suffix);
   localStorage.setItem('stteak:orbit-fall:challenge',JSON.stringify(r));
  });await page.reload();await page.locator('#challenge-continue').waitFor({timeout:60000});await page.click('#challenge-continue');
  const before=await snapshot(page);assert.equal(before.seed,17);assert.equal(before.phaseIndex,2);assert.deepEqual(before.sequence,[0,1,2,0]);
  await press(page,'f');const after=await snapshot(page);assert.ok(after.solvedPuzzles.includes(before.repair.id));assert.ok(after.challengeTime>0);assert.ok(Math.hypot(after.position.x-before.position.x,after.position.y-before.position.y,after.position.z-before.position.z)<.05);record.before=before;record.after=after;
 });
 await runCase('isolation',async(page,context,record)=>{
  await roomFixture(page,{room:'room-d3-work-3',seed:4019130972});let s=await snapshot(page);assert.equal(s.repair.requiresIsolation,true);const angles=s.angles;await device(page,'mirror-0');assert.deepEqual((await snapshot(page)).angles,angles);assert.match(await page.locator('#toast').innerText(),/先斷電/);
  await device(page,'power');s=await snapshot(page);assert.equal(s.circuitPowered,false);await device(page,'mirror-0');const before=await snapshot(page);await page.keyboard.down('w');await page.evaluate(()=>dispatchEvent(new Event('blur')));await page.keyboard.up('w');assert.equal((await snapshot(page)).modal,'pause');assert.deepEqual((await snapshot(page)).input,[]);await page.click('#save-now');await page.reload();await page.click('#continue');s=await snapshot(page);assert.equal(s.circuitPowered,false);assert.equal(s.phaseIndex,before.phaseIndex);assert.deepEqual(s.angles,before.angles);assert.ok(Math.hypot(s.velocity.x,s.velocity.y,s.velocity.z)<.1);await capture(page,evidence,'isolation-reloaded-1280.png');
  await solveRepair(page);s=await snapshot(page);assert.ok(s.solvedPuzzles.includes(s.repair.id));record.savedIsolationReload=true;record.completedWithPowerCycle=true;await page.evaluate(()=>testAudioContexts[0].suspend());assert.equal((await snapshot(page)).audio.state,'suspended');await pauseMenu(page);await resumeGame(page);await page.waitForFunction(()=>__orbitDiagnostics.snapshot().audio.state==='running');assert.deepEqual((await snapshot(page)).audio.errors,[]);assert.deepEqual((await snapshot(page)).audio.playbackErrors,[]);record.audioRecoveredAfterIsolation=true;await travel(page,'room-d3-work-4');assert.equal((await snapshot(page)).roomId,'room-d3-work-4');record.exitAfterIsolation=true;
  for(const width of [1280,1920]){await page.setViewportSize({width,height:width*9/16});await pauseMenu(page);await roomFixture(page,{room:'room-d3-work-5'});await pauseMenu(page);await page.uncheck('#low');await page.uncheck('#reduced');await resumeGame(page);await capture(page,evidence,`compact-interlock-${width}.png`);await pauseMenu(page);await roomFixture(page,{room:'room-d3-work-3'});await device(page,'power');await capture(page,evidence,`optical-isolation-${width}.png`)}
 });
 await runCase('protected-exposure',async(page,context,record)=>{
  record.samples=[];for(const bypass of [false,true]){await roomFixture(page,{room:'room-d2-cargo',player:[0,3.5,-1],bypass});await page.keyboard.down('Space');try{const start=await snapshot(page);while((await snapshot(page)).elapsed-start.elapsed<.5){await dismissInterruption(page);await page.waitForTimeout(50)}const end=await snapshot(page);const exposure=end.stats.hazardExposureSeconds-start.stats.hazardExposureSeconds;assert.ok(bypass?exposure===0:Math.abs(exposure-(end.elapsed-start.elapsed))<1/60);if(bypass){assert.equal(end.health,100);assert.equal(end.stats.hazardHits,0)}record.samples.push({bypass,simulationSeconds:end.elapsed-start.elapsed,eligibleCorridorExposure:exposure,health:end.health,hits:end.stats.hazardHits})}finally{await page.keyboard.up('Space')}}
 });
 await runCase('bypass-approach-boundary',async(page,context,record)=>{
  // Previous phase socket is across the corridor from the next bypass switch.
  await roomFixture(page,{room:'room-d2-cargo',phaseIndex:1,player:[-4,1.5,-3.35]});
  const before=await snapshot(page),events=[];await solveRepair(page,{route:'bypass',log:events});const after=await snapshot(page);
  const protectedEvents=events.filter(e=>e.event==='bypass-protection');assert.equal(protectedEvents.length,before.repair.phaseCount-before.phaseIndex);
  assert.ok(after.solvedPuzzles.includes(before.repair.id));assert.ok(after.stats.hazardExposureSeconds>before.stats.hazardExposureSeconds,'Real unprotected corridor approach exposure remains measured');
  assert.ok(protectedEvents.every(e=>e.protectedHits===0&&e.protectedExposure===0));record.events=events;record.totalExposure=after.stats.hazardExposureSeconds-before.stats.hazardExposureSeconds;
 });
 await runCase('diagnostics',async(page,context,record)=>{
  await page.goto(url+'?diagnostics');await page.locator('#story').waitFor({timeout:60000});await page.click('#story');await page.getByRole('button',{name:'開始量測',exact:true}).click();const start=await snapshot(page);while((await snapshot(page)).activeBrowserSeconds-start.activeBrowserSeconds<2.5){await dismissInterruption(page);await page.waitForTimeout(200)}await page.getByRole('button',{name:'顯示量測報告',exact:true}).click();const report=JSON.parse(await page.locator('#measurement-report').innerText());assert.ok(report.samples>0);assert.ok(report.snapshotCount>=2&&report.snapshotCount<=1800);assert.ok(report.renderer.drawCalls>0);assert.equal(report.room,'room-d1-safe');assert.equal(await page.locator('#diagnostics').count(),0);
  const path=fileURLToPath(new URL('diagnostics-export.json',evidence));await downloadDiagnostics(page,page.getByRole('button',{name:'下載完整量測 JSON',exact:true}),path);const raw=JSON.parse(await readFile(path,'utf8'));assert.ok(raw.frameMs.length>0);assert.ok(raw.snapshots.length>=2);assert.ok(raw.snapshots.every(s=>s.renderer&&s.room));record.report=report;
 });
 await runCase('presentation',async(page,context,record)=>{
  await page.click('#preferences');await page.uncheck('#low');await page.uncheck('#reduced');await page.click('#preferences-back');
  for(const width of [1280,1920]){await page.setViewportSize({width,height:width*9/16});await page.screenshot({path:fileURLToPath(new URL(`title-normal-${width}.png`,evidence))})}
  await roomFixture(page,{room:'room-d2-cargo'});const cargo=await snapshot(page);await fly(page,[cargo.crate.x,cargo.crate.y,cargo.crate.z+1.8],{tetherApproach:true});await press(page,'t');assert.equal((await snapshot(page)).tethered,true);
  for(const width of [1280,1920]){await page.setViewportSize({width,height:width*9/16});await capture(page,evidence,`active-cargo-${width}.png`);await press(page,'m');await page.screenshot({path:fileURLToPath(new URL(`map-normal-${width}.png`,evidence))});await press(page,'Escape');await pauseMenu(page);await page.screenshot({path:fileURLToPath(new URL(`pause-normal-${width}.png`,evidence))});await resumeGame(page)}
  await roomFixture(page,{room:'room-d2-cargo',oxygen:.001});await page.locator('#recover').waitFor();assert.equal((await snapshot(page)).status,'failed');for(const width of [1280,1920]){await page.setViewportSize({width,height:width*9/16});await page.screenshot({path:fileURLToPath(new URL(`failure-normal-${width}.png`,evidence))})}await page.click('#recover');assert.equal((await snapshot(page)).status,'running');
 });
 await runCase('markers',async(page,context,record)=>{
  record.observations=[];
  const rooms=await page.evaluate(async()=>(await import('./content.js')).getCampaign().rooms.map(r=>r.id));
  for(const width of [1280,1920])for(const room of rooms){await page.setViewportSize({width,height:width*9/16});await roomFixture(page,{room,completed:true});await settle(page);const markers=await page.locator('.player-marker,.world-marker').evaluateAll(nodes=>nodes.filter(el=>!el.hidden).map(el=>{const r=el.getBoundingClientRect();return {text:el.textContent,x:r.x,y:r.y,width:r.width,height:r.height,transform:el.style.transform||el.attributeStyleMap?.get('transform')?.toString()}}));
   assert.ok(markers.every(p=>p.x>0&&p.y>0&&p.width>0));for(let i=0;i<markers.length;i++){const p=markers[i];assert.ok(p.x>=0&&p.x+p.width<=width);for(let j=0;j<i;j++){const q=markers[j],dx=Math.min(p.x+p.width,q.x+q.width)-Math.max(p.x,q.x),dy=Math.min(p.y+p.height,q.y+q.height)-Math.max(p.y,q.y);assert.ok(dx<=0||dy<=0,`${width} ${room}: ${p.text} overlaps ${q.text} ${JSON.stringify({p,q})}`)}}record.observations.push({width,room,markers});await pauseMenu(page);
  }
  for(const width of [1280,1920]){await page.setViewportSize({width,height:width*9/16});await roomFixture(page,{room:'room-d2-work-4',variantVersion:1});await settle(page);const labels=await page.locator('.player-marker,.world-marker').evaluateAll(nodes=>nodes.filter(n=>!n.hidden).map(el=>{const r=el.getBoundingClientRect();return {text:el.textContent,x:r.x,y:r.y,w:r.width,h:r.height}}));const player=labels.find(p=>p.text.includes('你'));for(const q of labels.filter(p=>p!==player))assert.ok(Math.min(q.x+q.w,player.x+player.w)<=Math.max(q.x,player.x)||Math.min(q.y+q.h,player.y+player.h)<=Math.max(q.y,player.y));await capture(page,evidence,`v1-unsolved-B5-${width}.png`);await pauseMenu(page)}
 });
 assert.deepEqual(result.failures,[]);result.passed=true;await writeFile(new URL('round5-regressions.json',evidence),JSON.stringify(result,null,2));return result;
}

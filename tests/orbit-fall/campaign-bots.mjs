import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {unlockFixture} from './fixtures.mjs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {openBrowser} from './browser-transport.mjs';
import {controllerWatchdog} from './controller-watchdog.mjs';
import {graphicsProbe} from './graphics-probe.mjs';
import {snapshot,press,fly,travel,device,pauseMenu,dismissInterruption} from './flight.mjs';

export async function waitActive(page,predicate,{timeout=30000,brake=false}={}){const start=performance.now(),initial=await snapshot(page);if(brake)await page.keyboard.down('Space');try{while(performance.now()-start<3600000){const s=await snapshot(page);if(s.elapsed-initial.elapsed>timeout/1000)throw Error('Active wait exceeded simulation budget: '+JSON.stringify(s));if(predicate(s))return s;if(await dismissInterruption(page)){if(brake)await page.keyboard.down('Space')}else assert.equal(s.modal,null,`Unexpected modal ${s.modal}`);await page.waitForTimeout(100)}throw Error('Timed out: '+JSON.stringify(await snapshot(page)))}finally{if(brake)await page.keyboard.up('Space')}}
export function protectedPhaseEvent(start,end,puzzleId,index){
 assert.equal(start.bypass,true,'Protection baseline starts after activation');
 const boundary=end.phaseCompletions.findLast(e=>e.roomId===start.roomId&&e.puzzleId===puzzleId&&e.phaseIndex===index&&e.elapsed>=start.elapsed&&e.serial>(start.phaseCompletions?.at(-1)?.serial??0));
 assert.ok(boundary,'Exact completion boundary must be present');assert.equal(boundary.bypass,true);
 const event={event:'bypass-protection',room:boundary.roomId,puzzleId,index,protectedHits:boundary.hazardHits-start.stats.hazardHits,protectedExposure:boundary.hazardExposureSeconds-start.stats.hazardExposureSeconds,elapsed:boundary.elapsed};
 assert.equal(event.protectedHits,0);assert.equal(event.protectedExposure,0);return event;
}
export async function solveRepair(page,{route='direct',log=[],reloadPhase=false}={}){
 let first=await snapshot(page);const id=first.repair.id;let reloaded=false;
 while(!(await snapshot(page)).solvedPuzzles.includes(id)){
  let s=await snapshot(page);const p=s.repair,index=s.phaseIndex;let protectedStart=null;const solved=s.solvedPuzzles.length,phaseDone=q=>q.phaseIndex!==index||(q.solvedCount??q.solvedPuzzles.length)!==solved;console.log(`${p.roomId} ${index+1}/${p.phaseCount} ${p.type} @ ${s.elapsed.toFixed(1)}s`);
  log.push({event:'phase-start',health:s.health,oxygen:s.oxygen,stats:s.stats,deadline:s.challengeTime,room:s.roomId,index,type:p.type,renderer:s.renderer,feature:p.requiresIsolation?'optical-isolation':p.phases.some(ph=>ph.type!==p.phases[0].type)?(p.deck===1?'mixed-relay':p.deck===2?'cold-restart':'power-distribution'):p.routeEnabled?(p.deck===3?'core-freight':'freight-routes'):p.type==='reflection'?(p.mirrorPositions.length===2?'two-mirror':p.deck===3?'core-optics':p.deck===2?'height-relay':'bypass-optics'):p.type==='airlock'?(p.valvePositions.length>3?(p.phases.length>3?'four-chamber-relay':'chamber-transfer'):p.deck===3?'core-interlock':p.deck===2?'vertical-interlock':'pressure-interlock'):'multi-cell',elapsed:s.elapsed,activeBrowserSeconds:s.activeBrowserSeconds+log.filter(e=>e.event==='reload').reduce((n,e)=>n+e.previousPageActiveSeconds,0),controllerMs:performance.now()});
  phaseWork: {
  if(p.type==='momentum'){
   if(p.routeEnabled&&route==='bypass'){await device(page,'bypass');protectedStart=await snapshot(page);assert.equal(protectedStart.bypass,true,'Each cargo phase must activate bypass');assert.equal(protectedStart.phaseIndex,index);log.push({event:'bypass-activated',room:s.roomId,puzzleId:id,index,hits:protectedStart.stats.hazardHits,exposure:protectedStart.stats.hazardExposureSeconds})}s=await snapshot(page);
   if(Math.hypot(s.position.x-s.crate.x,s.position.y-s.crate.y,s.position.z-s.crate.z)>3.5)await fly(page,[s.crate.x,s.crate.y,s.crate.z+1.8],{radius:.55,tetherApproach:true,until:phaseDone});if(phaseDone(await snapshot(page)))break phaseWork;
   for(let attempt=0;attempt<3&&!(await snapshot(page)).tethered;attempt++){
    if(attempt>0){s=await snapshot(page);await fly(page,[s.crate.x,s.crate.y,s.crate.z+1],{radius:.3,tetherApproach:true,until:phaseDone});s=await snapshot(page);if(phaseDone(s))break phaseWork;if(s.tethered)break}
    await press(page,'t');const tetherDeadline=performance.now()+5000;
    while(!(await snapshot(page)).tethered&&performance.now()<tetherDeadline)await page.waitForTimeout(100);
   }
   assert.equal((await snapshot(page)).tethered,true);
   if(p.routeEnabled&&route==='rail'){
    await device(page,'rail-0');if(phaseDone(await snapshot(page)))break phaseWork;
    for(let i=0;i<3;i++){
     if(i>0)await device(page,`rail-${i}`);if(phaseDone(await snapshot(page)))break;const goal=p.railPoints[i],protectedStart=await snapshot(page);await waitActive(page,s=>phaseDone(s)||Math.hypot(s.position.x-goal[0],s.position.y-goal[1],s.position.z-goal[2])<.35,{timeout:30000});const protectedEnd=await snapshot(page);assert.equal(protectedEnd.stats.hazardExposureSeconds,protectedStart.stats.hazardExposureSeconds,'Anchored rail movement cannot accumulate eligible corridor exposure');log.push({event:'rail-protection',elapsed:protectedEnd.elapsed,eligibleExposureDelta:protectedEnd.stats.hazardExposureSeconds-protectedStart.stats.hazardExposureSeconds});
    }
    if(phaseDone(await snapshot(page)))break phaseWork;
    // A crate can rest against the suit on the far side of the rail grip.
    // Releasing and stepping aside physically clears its path into the socket.
    const settling=await snapshot(page);await waitActive(page,q=>phaseDone(q)||q.elapsed-settling.elapsed>=2.5,{brake:true,timeout:5000});if(phaseDone(await snapshot(page)))break phaseWork;
    const arrived=await snapshot(page);log.push({event:'rail-clearance',room:s.roomId,index,elapsed:arrived.elapsed,position:arrived.position,crate:arrived.crate});if(Math.hypot(arrived.crate.x-p.target[0],arrived.crate.y-p.target[1],arrived.crate.z-p.target[2])>p.targetRadius){await press(page,'Shift');const side=p.target[0]>0?-1:1;await fly(page,[p.target[0]+side*1.5,p.target[1],p.target[2]+.6],{radius:.8,stopSpeed:.35,stopStableDecisions:3,until:phaseDone})}
   }else await fly(page,[p.target[0],p.target[1],p.target[2]+1.3],{radius:.8,stopSpeed:.35,stopStableDecisions:3,until:phaseDone});
   if(phaseDone(await snapshot(page)))break phaseWork;await waitActive(page,s=>s.phaseIndex!==index||s.solvedPuzzles.includes(id),{brake:true,timeout:20000});
  }else if(p.type==='reflection'){
   if(p.requiresIsolation){if((await snapshot(page)).circuitPowered)await device(page,'power');assert.equal((await snapshot(page)).circuitPowered,false)}
   for(let i=0;i<p.mirrorPositions.length;i++){
    s=await snapshot(page);if(s.phaseIndex!==index||s.solvedPuzzles.includes(id))break;
    await device(page,`mirror-${i}`);
    for(let turns=1;turns<8;turns++){s=await snapshot(page);if(s.phaseIndex!==index||s.solvedPuzzles.includes(id)||s.angles[i]===p.targetAngles[i])break;await device(page,`mirror-${i}`)}
   }
   if(p.requiresIsolation){assert.equal((await snapshot(page)).phaseIndex,index);await device(page,'power')}
  }else{
   for(let n=s.sequence.length;n<p.sequence.length;n++)await device(page,`valve-${p.sequence[n]}`);
  }
  }
  s=await snapshot(page);assert.ok(s.phaseIndex!==index||s.solvedPuzzles.includes(id),'Each physical work cycle must advance');
  if(protectedStart){
   log.push(protectedPhaseEvent(protectedStart,s,id,index));
  }
  if(p.type!=='momentum'&&s.status==='running'&&s.health<65&&(!s.solvedPuzzles.includes(id)||s.challengeId)){const room=s.roomId;await travel(page,`room-d${p.deck}-safe`);assert.equal((await snapshot(page)).health,100);await travel(page,room);s=await snapshot(page);log.push({event:'suit-refill',room,elapsed:s.elapsed,phaseIndex:s.phaseIndex})}
  if(reloadPhase&&!reloaded&&!s.solvedPuzzles.includes(id)){
   await press(page,'Escape');await page.click('#save-now');const before=await snapshot(page);await page.reload();await page.click('#continue');s=await snapshot(page);assert.equal(s.phaseIndex,before.phaseIndex);assert.equal(s.seed,before.seed);assert.deepEqual(s.repair,before.repair);assert.ok(Math.hypot(s.velocity.x,s.velocity.y,s.velocity.z)<.2);reloaded=true;log.push({event:'reload',elapsed:s.elapsed,previousPageActiveSeconds:before.activeBrowserSeconds});
  }
 }
 return snapshot(page);
}

export async function campaign(browser,url,evidence,{seed=null,reloadPhase=true}={}){
 const result={fresh:true,progressionMutation:false,clockAcceleration:false,events:[],errors:[],requests:[]},start=performance.now();let context,page;
 try{
  context=await browser.newContext({viewport:{width:1280,height:720}});await context.addInitScript(graphicsProbe);await context.addInitScript(observeStart);await context.addInitScript(controllerWatchdog);page=await context.newPage();page.on('pageerror',e=>result.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')result.errors.push(m.text())});page.on('requestfailed',r=>result.requests.push(r.url()));
  await page.goto(url);await page.locator('#story').waitFor({timeout:60000});result.initialTransferBytes=await page.evaluate(()=>performance.getEntriesByType('resource').reduce((sum,r)=>sum+r.transferSize,0)+performance.getEntriesByType('navigation')[0].transferSize);await page.click('#preferences');await page.check('#reduced');await page.check('#low');await page.click('#preferences-back');if(seed!==null){result.seededSetup={seed,zeroProgress:true};await page.evaluate(async seed=>{const r=(await import('./rules.js')).createRun('story',{seed});localStorage.setItem('stteak:orbit-fall:story',JSON.stringify(r))},seed);await page.reload();await page.locator('#continue').waitFor({timeout:60000});await page.click('#continue')}else await page.click('#story');await device(page,'tools');
  // Unseeded journeys use crypto. Deterministic reproductions install a clearly
  // labelled zero-progress save before gameplay, never mutate a live campaign.
  result.seed=(await snapshot(page)).seed;result.firstAction=await page.evaluate(()=>actionLog);
  const content=await page.evaluate(async()=>{const c=(await import('./content.js')).getCampaign();return {decks:c.decks,rooms:c.rooms}});

  for(const deck of content.decks){const begin=await snapshot(page),stage={deck:deck.id,startElapsed:begin.elapsed,startActive:begin.activeBrowserSeconds+result.events.filter(e=>e.event==='reload').reduce((n,e)=>n+e.previousPageActiveSeconds,0)};
   if(deck.id>1)await travel(page,`room-d${deck.id}-safe`);
   for(const id of deck.puzzleIds){const room=content.rooms.find(r=>r.puzzleId===id);await travel(page,room.id);await solveRepair(page,{route:'bypass',log:result.events,reloadPhase:reloadPhase&&id===deck.puzzleIds[0]});if(room.signalId){await device(page,'signal');await page.click('#signal-back')}
    // Refill between long standard repairs; this is physical travel via the exit.
    if((await snapshot(page)).oxygen<35||(await snapshot(page)).health<65)await travel(page,`room-d${deck.id}-safe`);
   }
   const story=content.rooms.find(r=>r.deck===deck.id&&r.type==='signal');await travel(page,story.id);await device(page,'signal');await page.click('#signal-back');const end=await snapshot(page);Object.assign(stage,{endElapsed:end.elapsed,endActive:end.activeBrowserSeconds+result.events.filter(e=>e.event==='reload').reduce((n,e)=>n+e.previousPageActiveSeconds,0),health:end.health,oxygen:end.oxygen,deaths:end.stats.deaths});(result.stages ||= []).push(stage);
  }
  await pauseMenu(page);await page.uncheck('#low');await page.click('#resume');await device(page,'ending');await page.click('[data-ending=beacon]');result.firstEnding=await snapshot(page);result.controllerMonotonicMs=performance.now()-start;result.simulationSeconds=result.firstEnding.elapsed;result.activeBrowserSeconds=result.firstEnding.activeBrowserSeconds+result.events.filter(e=>e.event==='reload').reduce((n,e)=>n+e.previousPageActiveSeconds,0);
  result.exposures=[];const seen=new Set();for(const event of result.events){const feature=event.feature;if(feature&&!seen.has(feature)){seen.add(feature);result.exposures.push({feature,simulationSeconds:event.elapsed,activeBrowserSeconds:event.activeBrowserSeconds})}}
  result.exposureGaps=result.exposures.slice(1).map((e,i)=>e.simulationSeconds-result.exposures[i].simulationSeconds);result.exposureGaps.unshift(result.exposures[0].simulationSeconds);result.exposureGaps.push(result.simulationSeconds-result.exposures.at(-1).simulationSeconds);
  for(const width of [1280,1920]){await page.setViewportSize({width,height:width*9/16});await page.screenshot({path:fileURLToPath(new URL(`new-ending-${width}.png`,evidence))})}
  await page.click('#result-continue');await press(page,'f');await page.click('[data-ending=memory]');await context.storageState({path:fileURLToPath(new URL('campaign-storage.json',evidence))});assert.deepEqual((await snapshot(page)).endings,['beacon','memory']);assert.equal(result.firstEnding.solvedPuzzles.length,18);assert.equal(result.firstEnding.signals.length,6);
  result.controllerInterruptions=await page.evaluate(()=>window.testControllerWatchdog?.events||[]);result.hostInterruptions=await page.evaluate(()=>window.testHostInterruptions||[]);assert.deepEqual(result.errors,[]);assert.deepEqual(result.requests,[]);
  result.maxDrawCalls=Math.max(...result.events.filter(e=>e.renderer).map(e=>e.renderer.drawCalls));result.maxTriangles=Math.max(...result.events.filter(e=>e.renderer).map(e=>e.renderer.triangles));result.textureBudget=await page.evaluate(()=>window.testTextureBudget);assert.ok(result.maxDrawCalls<=180);assert.ok(result.maxTriangles<=900000);assert.ok(result.textureBudget.peakBytes<=160000000);assert.ok(result.initialTransferBytes<=20000000);
  result.durationPassed=result.simulationSeconds>=600&&result.activeBrowserSeconds>=600;
  assert.ok(result.exposureGaps.every(gap=>gap<=180),'New mechanic exposure gaps <=180 simulation seconds');assert.equal(result.durationPassed,true,`Active campaign duration: simulation ${result.simulationSeconds}s, active browser ${result.activeBrowserSeconds}s; needs >=600 each`);
  result.passed=true;return result;
 }catch(e){result.failure=e.stack;result.controllerDiagnostics=e.controllerDiagnostics;result.lastSnapshot=page?await snapshot(page).catch(()=>null):null;await context?.storageState({path:fileURLToPath(new URL('campaign-recovery-storage.json',evidence))}).catch(()=>{});if(page)await page.screenshot({path:fileURLToPath(new URL('campaign-failure.png',evidence))}).catch(()=>{});throw e}finally{await writeFile(new URL('campaign.json',evidence),JSON.stringify(result,null,2));await context?.close()}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const evidence=process.env.ORBIT_TEST_EVIDENCE?pathToFileURL(process.env.ORBIT_TEST_EVIDENCE.replace(/\/$/,'')+'/'):new URL(`./evidence/campaign-${Date.now()}/`,import.meta.url);
 await mkdir(evidence,{recursive:true});const browser=await openBrowser();let stopping=false;
 for(const [signal,code] of [['SIGTERM',143],['SIGINT',130]])process.once(signal,async()=>{
  if(stopping)return;stopping=true;const record={status:'interrupted',passed:false,signal};
  try{for(const context of browser.contexts())for(const page of context.pages()){let timer;try{record.lastSnapshot=await Promise.race([page.evaluate(()=>window.__orbitDiagnostics?.snapshot()),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Snapshot timeout')),3000)})])}catch(error){record.snapshotError=error.message}finally{clearTimeout(timer)}}await writeFile(new URL('campaign-interrupted.json',evidence),JSON.stringify(record,null,2))}finally{await browser.close();process.exit(code)}
 });
 try{await campaign(browser,process.env.ORBIT_TEST_URL||'http://127.0.0.1:8172/games/orbit-fall/',evidence);console.log('Fresh campaign passed')}finally{await browser.close()}
}

import {probePage} from './probe-page.mjs';
import {observeStart} from './observers.mjs';
import {brakingPoint,steeringFor,thrustPulseMs} from './flight.mjs';

export const seeds=[123,456,17,29,43,61,89,131,197,263];
export const tiers=['cargo','engineering','core'];
export const routes=['direct','rail','bypass'];

async function launch(page,tier,seed){
 await page.evaluate(()=>{tap('m');clickSel('#challenge-menu')});
 await page.fill('#challenge-seed',String(seed));
 await page.selectOption('#challenge-mode','standard');
 await page.click('[data-challenge=challenge-'+tier+']');
 const start=await snapshot(page);
 assert.equal(start.seed,seed);
 assert.equal(start.challengeId,'challenge-'+tier);
 assert.equal(start.solvedPuzzles.length,0);
 return start;
}

// Reuse the flight controller on the page to keep CDP latency out of the
// closed loop. Only keyboard events change the simulation.
const steering={content:'window.steer=(()=>{const thrustPulseMs='+thrustPulseMs+';'+brakingPoint+';return '+steeringFor+'})()'};
export function cargoBot(browser,url,kind,rate=1){
 return probePage(browser,url,{init:[observeStart,steering],room:'room-d1-safe',rate},async page=>{
  if(rate===4)await page.evaluate(()=>selectLow());
  const start=await launch(page,'cargo',421);
  const trial=await page.evaluate(async kind=>{
   const events=[],dismissals=[],held=new Set(),begin=performance.now();
   let rng=421,inputs=0,last='',i=0;
   function set(wants){
    for(const k of held)if(!wants.has(k)){key(k==='Space'?' ':k,false);held.delete(k)}
    for(const k of wants)if(!held.has(k)){key(k==='Space'?' ':k);held.add(k);inputs++}
   }
   while(performance.now()-begin<240000){
    let s=snap();
    if(s.status!=='running')break;
    if(s.modal==='interruption'){clickSel('#resume');held.clear();continue}
    // A random interaction near the starting hatch opens the map. Keep
    // playing through ordinary overlays without consuming another RNG draw.
    if(kind==='random'&&s.modal&&!['result','failure'].includes(s.modal)){
     set(new Set());dismissals.push({modal:s.modal,elapsed:s.elapsed});
     tap('Escape');await frame();
     if(snap().modal===s.modal)break;
     continue;
    }
    if(s.modal)break;
    const phase=s.phaseIndex+'-'+s.tethered;
    if(last!==phase||i++%8===0){
     last=phase;
     events.push({phase,elapsed:s.elapsed,position:s.position,crate:s.crate,stats:s.stats,health:s.health,quality:s.renderer.quality,dpr:s.renderer.dpr});
    }
    if(kind==='competent'){
     if(!s.tethered&&Math.hypot(...[...'xyz'].map(k=>s.position[k]-s.crate[k]))<3.3){tap('t');s=snap()}
     const goal=s.tethered?[s.repair.target[0],s.repair.target[1],s.repair.target[2]+1.3]:[s.crate.x,s.crate.y,s.crate.z+1.8];
     set(steer(s,goal,s.tethered?.65:.4,{horizon:.07,tetherApproach:!s.tethered}));
     await wait(70);
    }else if(kind==='random'){
     rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;
     set(new Set(['wasdqe ft'[Math.floor((rng>>>0)/4294967296*9)]]));
     await wait(250);set(new Set());
    }else await wait(500);
   }
   set(new Set());
   return {events,dismissals,inputs,log:actionLog,end:snap(),wallMs:performance.now()-begin};
  },kind);
  if(rate===4&&trial.end.status==='completed'){
   await page.click('#result-retry');
   trial.retry=await page.evaluate(async()=>{
    const before=snap();key('w');await wait(800);key('w',false);
    return {before,after:snap()};
   });
  }
  return {fixture:'story unlock only',kind,start,...trial};
 });
}

export function challenge(browser,url,{tier,seed,route,trial}){
 return probePage(browser,url,{room:'room-d1-safe',init:[observeStart]},async page=>{
  const start=await launch(page,tier,seed),events=[],stages=[];
  const tasks=await page.evaluate(async id=>{
   const c=await import('./content.js');
   return c.challenges.find(x=>x.id===id).puzzleIds.map(id=>({id,room:c.puzzles[id].roomId}));
  },start.challengeId);
  const result={fixture:'story unlock only',tier,seed,route,trial,start,events,stages,tasks};
  try{
   for(const task of tasks){
    if(route&&task.room!=='room-d2-cargo')continue;
    if((await snapshot(page)).roomId!==task.room)await travel(page,task.room);
    const before=await snapshot(page);
    const stage={task,before};stages.push(stage);
    await solveRepair(page,{route,log:events});
    const after=stage.after=await snapshot(page);
    Object.assign(stage,{seconds:after.elapsed-before.elapsed,health:after.health,oxygen:after.stats.oxygenUsed-before.stats.oxygenUsed,
     thrust:after.stats.thrustSeconds-before.stats.thrustSeconds,hits:after.stats.hazardHits-before.stats.hazardHits,
     exposure:after.stats.hazardExposureSeconds-before.stats.hazardExposureSeconds,win:after.solvedPuzzles.includes(task.id)});
   }
  }catch(e){result.controllerFailure=e.stack;result.controllerDiagnostics=e.controllerDiagnostics}
  return {...result,log:await page.evaluate(()=>actionLog),end:await snapshot(page)};
 });
}

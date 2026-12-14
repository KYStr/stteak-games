import assert from 'node:assert/strict';
import {join} from 'node:path';
export const snapshot=page=>page.evaluate(()=>{window.testControllerHeartbeat?.();return window.__orbitDiagnostics.snapshot()});
// Extract in the page so only controller fields cross the browser bridge.
export const flightSnapshot=page=>page.evaluate(()=>{
 window.testControllerHeartbeat?.();
 const s=window.__orbitDiagnostics.snapshot();
 return {
  position:s.position,velocity:s.velocity,forward:s.forward,modal:s.modal,
  hidden:s.hidden,longGaps:s.longGaps,elapsed:s.elapsed,simulationSteps:s.simulationSteps,
  roomId:s.roomId,status:s.status,phaseIndex:s.phaseIndex,solvedCount:s.solvedPuzzles.length,
  phaseCompletions:s.phaseCompletions,
  devices:s.devices?.map(d=>({id:d.id,position:d.position,range:d.range})),
  crate:s.crate,tethered:s.tethered,anchored:s.anchored,railIndex:s.railIndex,route:s.route,
  repair:s.repair?{type:s.repair.type}:null
 };
});
export const solvedCount=s=>s.solvedCount??s.solvedPuzzles.length;
export const phaseDone=(s,phase,solved)=>s.phaseIndex!==phase||solvedCount(s)!==solved;
// Corrections made with Space held need short pulses to limit brake damping.
export const thrustPulseMs=(horizon,braking=false)=>braking?50:Math.max(50,Math.min(300,Math.round(horizon*450)));
// Transport latency adaptation applies only to harness flight leg budgets.
// Game deadlines, oxygen/challenge limits and case assertions are unchanged.
const contextFlightOptions=new WeakMap();
const optionsFor=page=>contextFlightOptions.get(page.context?.())??{};
// Scope runner choices to its contexts; standalone helpers retain their defaults.
export function withFlightOptions(browser,options){
 const flightOptions=Object.freeze({...options});
 return new Proxy(browser,{get(target,key){
  if(key==='newContext')return async options=>{const context=await target.newContext(options);contextFlightOptions.set(context,flightOptions);return context};
  const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;
 }});
}
export function recordFlightDecision(trace,s,goal,horizon,wants){
 const distance=Math.hypot(...goal.map((n,i)=>n-s.position[['x','y','z'][i]]));
 const speed=Math.hypot(s.velocity.x,s.velocity.y,s.velocity.z),keys=[...wants].filter(k=>k!=='Space');
 trace.push({elapsed:s.elapsed,distance,speed,horizon,action:keys.length?'thrust':'brake',key:keys.join('+')||'Space',...(wants.brakePulseMs?{brakeMs:wants.brakePulseMs,thrustMs:wants.thrustMs}:{})});
 if(trace.length>24)trace.shift();
}
// Bound directional input in the page: a delayed CDP key-up otherwise stretches
// a 50ms precision correction into a full observation interval and can produce
// equal opposite corrections forever. These are ordinary input events; Space
// remains owned by Playwright for sustained brake decisions.
export async function timedThrust({keys,ms,brakeMs=0}){
 if(brakeMs){
  try{
   window.dispatchEvent(new KeyboardEvent('keydown',{key:' ',code:'Space',bubbles:true}));
   await new Promise(resolve=>setTimeout(resolve,brakeMs));
  }finally{window.dispatchEvent(new KeyboardEvent('keyup',{key:' ',code:'Space',bubbles:true}))}
 }
 try{
  for(const key of keys)window.dispatchEvent(new KeyboardEvent('keydown',{key,code:`Key${key.toUpperCase()}`,bubbles:true}));
  await new Promise(resolve=>setTimeout(resolve,ms));
 }finally{
  for(const key of keys)window.dispatchEvent(new KeyboardEvent('keyup',{key,code:`Key${key.toUpperCase()}`,bubbles:true}));
 }
}
// Select transport explicitly through flight/context options, never ambient env.
export async function pulseThrust(page,wants,held,horizon=.2,{timedPulses=false}=optionsFor(page)){
 if(timedPulses){
  if(wants.has('Space')&&!held.has('Space')){held.add('Space');await page.keyboard.down('Space')}
  if(!wants.has('Space')&&held.has('Space')){await page.keyboard.up('Space');held.delete('Space')}
  const keys=[...wants].filter(k=>k!=='Space');
  await page.evaluate(timedThrust,{keys,ms:wants.thrustMs??thrustPulseMs(horizon,wants.has('Space')),...(wants.brakePulseMs?{brakeMs:wants.brakePulseMs}:{})});
  return;
 }
 if(wants.brakePulseMs){
  const releases=await Promise.allSettled([...held].map(async k=>{await page.keyboard.up(k);held.delete(k)}));
  const failure=releases.find(r=>r.status==='rejected');if(failure)throw failure.reason;
  held.add('Space');
  try{await page.keyboard.down('Space');await page.waitForTimeout(wants.brakePulseMs)}finally{await page.keyboard.up('Space');held.delete('Space')}
 }
 const releases=[...held].filter(k=>!wants.has(k));
 await Promise.all(releases.map(async k=>{await page.keyboard.up(k);held.delete(k)}));
 await Promise.all([...wants].filter(k=>!held.has(k)).map(async k=>{held.add(k);await page.keyboard.down(k)}));
 try{await page.waitForTimeout(wants.thrustMs??thrustPulseMs(horizon,wants.has('Space')))}finally{
  const released=await Promise.allSettled([...held].filter(k=>k!=='Space').map(async k=>{await page.keyboard.up(k);held.delete(k)}));
  const failure=released.find(r=>r.status==='rejected');if(failure)throw failure.reason;
 }
}
export const controllerPaused=(page,s)=>s.modal==='pause'?page.evaluate(()=>Boolean(window.testControllerWatchdog?.paused)):false;
export async function dismissInterruption(page){
 const s=await snapshot(page);if(s.modal!=='interruption'&&!await controllerPaused(page,s))return false;
 await page.evaluate(s=>{(window.testHostInterruptions ||= []).push({...s,controllerDelay:!!window.testControllerWatchdog?.paused});if(window.testControllerWatchdog)window.testControllerWatchdog.paused=false;document.querySelector('#overlay #resume')?.click()},s);return true;
}
export async function resumeGame(page){
 const waitForResume=async()=>{
  try{await page.waitForFunction(()=>{window.testControllerHeartbeat?.();return window.__orbitDiagnostics.snapshot().modal===null},null,{timeout:5000});return true}
  catch(error){if(error.name!=='TimeoutError')throw error;return false}
 };
 for(let attempt=0;attempt<3;attempt++){
  await dismissInterruption(page);if(await waitForResume())break;
  const s=await snapshot(page);if(s.modal===null)break;
  assert.equal(s.modal,'pause',`Resume expected pause, got ${s.modal}`);
  try{await page.locator('.overlay[data-screen="pause"] #resume').click({timeout:5000})}
  catch(error){if(error.name!=='TimeoutError')throw error}
  if(await waitForResume())break;
 }
 assert.equal((await snapshot(page)).modal,null);
}
export async function pauseMenu(page){
 for(let i=0;i<4;i++){await dismissInterruption(page);const s=await snapshot(page);if(s.modal==='pause')return;assert.equal(s.modal,null,`Cannot open pause from ${s.modal}`);await page.keyboard.press('Escape');await page.waitForTimeout(120)}
 throw Error('Pause menu did not open: '+JSON.stringify(await snapshot(page)));
}
export async function press(page,key){await dismissInterruption(page);await page.keyboard.press(key);await page.waitForTimeout(120)}
export function obstaclesFor(s){
 const boxes=[],add=(x,y,z,hx,hy,hz)=>boxes.push({x,y,z,hx:hx+.5,hy:hy+.86,hz:hz+.5});
 for(const d of s.devices){const [x,y,z]=d.position;
  // Hazards are contact regions, never hard colliders. PhysicsRoom fixtures only.
  if(d.id==='signal')add(x,1.05,z,.78,1.05,.55);
  if(d.id==='power')add(x,1,z,.78,1.05,.55);
  if(d.id==='tools')add(x,1.05,z,.78,1.05,.55);
  if(d.id==='oxygen')add(x,1.3,z,1,1.3,.7);
  if(d.id==='ending')add(x,1.3,z,1,1.3,.8);
  if(d.id.startsWith('valve'))add(x,y-.5,z,.78,1.05,.55);
  if(d.id.startsWith('mirror')){add(x,y/2,z,.16,y/2,.16);add(x,y,z,.72,.75,.16)}
 }
 return boxes;
}
function clearLine(a,b,boxes){
 for(const box of boxes){let lo=0,hi=1;const center=[box.x,box.y,box.z],half=[box.hx,box.hy,box.hz];let inside=true,dot=0;
  for(let i=0;i<3;i++){inside&&=Math.abs(a[i]-center[i])<half[i];dot+=(a[i]-center[i])*(b[i]-a[i]);const delta=b[i]-a[i];if(Math.abs(delta)<1e-7){if(Math.abs(a[i]-center[i])>half[i]){lo=2;break}}else{let t1=(center[i]-half[i]-a[i])/delta,t2=(center[i]+half[i]-a[i])/delta;if(t1>t2)[t1,t2]=[t2,t1];lo=Math.max(lo,t1);hi=Math.min(hi,t2)}}
  if(lo<=hi&&hi>1e-4&&lo<.9999&&!(inside&&dot>0))return false;
 }
 return true;
}
export function routeFor(s,goal){
 const start=[s.position.x,s.position.y,s.position.z],boxes=obstaclesFor(s);if(clearLine(start,goal,boxes))return [goal];
 const points=[start,goal],heights=[start[1],goal[1],6.9];
 for(const b of boxes)for(const y of heights)for(const x of [b.x-b.hx-.22,b.x+b.hx+.22])for(const z of [b.z-b.hz-.22,b.z+b.hz+.22])if(Math.abs(x)<7.5&&z>-6.5&&z<6.8)points.push([x,y,z]);
 const dist=Array(points.length).fill(Infinity),parent=Array(points.length).fill(-1),done=new Set();dist[0]=0;
 for(let count=0;count<points.length;count++){let i=-1,best=Infinity;for(let j=0;j<points.length;j++)if(!done.has(j)&&dist[j]<best){i=j;best=dist[j]}if(i<0)break;if(i===1){const path=[];while(i>0){path.unshift(points[i]);i=parent[i]}return path}done.add(i);for(let j=1;j<points.length;j++)if(!done.has(j)&&clearLine(points[i],points[j],boxes)){const cost=best+Math.hypot(...points[i].map((n,k)=>n-points[j][k]));if(cost<dist[j]){dist[j]=cost;parent[j]=i}}}
 throw Error('No clear route: '+JSON.stringify({start,goal,room:s.roomId}));
}
export async function fly(page,goal,options={}){
 options={...optionsFor(page),...options};
 try{
  for(let retry=0;retry<5;retry++){
   try{const route=routeFor(await flightSnapshot(page),goal);let result;for(let i=0;i<route.length;i++){result=await flyLeg(page,route[i],{...options,radius:i===route.length-1?(options.radius??.65):.2});if(options.until?.(result))return result;}return result}
   catch(error){if(error.code!=='STALLED'||retry===4)throw error;
    const s=await flightSnapshot(page),escape=[s.position.x,Math.max(1.2,Math.min(6.9,s.position.y+(s.position.y>5.4?-1.5:1.5))),s.position.z];
    await page.evaluate(v=>(window.testFlightRecoveries ||= []).push(v),{goal,escape,room:s.roomId,elapsed:s.elapsed});
    await flyLeg(page,escape,{budgetScale:options.budgetScale,timedPulses:options.timedPulses,radius:.25,timeout:12000,recover:false});
   }
  }
 }catch(error){let s;try{s=await snapshot(page)}catch(snapshotError){error.controllerDiagnostics={goal,snapshotError:snapshotError.message};throw error}error.controllerDiagnostics={goal,colliders:obstaclesFor(s),nearest:nearestFor(s)?.id,snapshot:s};if(process.env.ORBIT_TEST_EVIDENCE){try{await page.screenshot({path:join(process.env.ORBIT_TEST_EVIDENCE,`flight-failure-${Date.now()}.png`)})}catch{ /* Evidence capture must preserve the original flight error. */ }}throw error}
}
// Include command/snapshot latency plus brake drift (0.88 per 1/60s tick).
export function brakingPoint(s,horizon=.2){
 return ['x','y','z'].map(k=>s.position[k]+s.velocity[k]*(horizon+1/60/(1-.88)));
}
export function steeringFor(s,goal,radius=.65,{horizon=.2,tetherApproach=false}={}){
 const p=s.position,v=s.velocity,axes=['x','y','z'],d=goal.map((n,i)=>n-p[axes[i]]),distance=Math.hypot(...d),speed=Math.hypot(v.x,v.y,v.z),wants=new Set();
 const stop=brakingPoint(s,horizon),stopDistance=Math.hypot(...goal.map((n,i)=>n-stop[i]));
 // Distant travel uses the full cruise cap; nearby targets retain latency scaling.
 const cruiseCap=s.tethered?2.8:3.2;
 const cap=distance>2.5?cruiseCap:Math.min(cruiseCap,2.4,distance*1.5,distance/(horizon+.35));
 // Use the arrival predicate's radius for the predicted stop, including latency
 // and braking drift. Brake above the speed cap or before entering
 // an untethered crate. Do not steer through the crate to correct an overshoot.
 const crate=s.crate,crateDistance=crate?Math.hypot(...axes.map(k=>p[k]-crate[k])):Infinity;
 const crateClosing=crate&&crateDistance?axes.reduce((n,k)=>n+v[k]*(crate[k]-p[k]),0)/crateDistance:0;
 if(stopDistance<radius||speed>cap+.15||tetherApproach&&crateDistance-crateClosing*(horizon+.14)<1.5)return new Set(['Space']);
 // Use fine corrections only within 1.2m; predicted stopping handles overshoot.
 // At slow observations, brake briefly before thrust, then coast between decisions.
 const precision=distance<1.2;
 if(precision){if(horizon<=.5)wants.add('Space');else wants.brakePulseMs=300}
 const f=s.forward,fl=Math.hypot(f.x,f.z)||1,fx=f.x/fl,fz=f.z/fl;
 // Precision pulses start after 18 braking ticks, so steer using residual velocity.
 const residual=wants.brakePulseMs ? .88**18 : 1;
 const error=d.map((n,i)=>n/distance*cap-v[axes[i]]*residual),horizontal=error[0]*(-fz)+error[2]*fx,forward=error[0]*fx+error[2]*fz,threshold=precision?.025:.14;
 if(Math.abs(horizontal)>threshold)wants.add(horizontal>0?'d':'a');
 if(Math.abs(forward)>threshold)wants.add(forward>0?'w':'s');
 if(Math.abs(error[1])>threshold)wants.add(error[1]>0?'q':'e');
 if(!precision&&wants.size){
  // Bound added travel acceleration by the remaining speed margin across axes.
  // Keep the horizon-adaptive pulse ceiling without accelerating past the cap.
  wants.thrustMs=Math.min(thrustPulseMs(horizon),Math.max(1000/60,Math.max(0,cap-speed)/7.5/Math.sqrt(wants.size)*1000));
 }
 if(wants.brakePulseMs){
  // After the brake, horizontal velocity coasts until the next observation;
  // vertical assist damps between pulses (1/60/(1-.965), about .46s).
  // Size thrust to the remaining gap; preserve the 300ms maximum pulse.
  const gap=d.map((n,i)=>n-v[axes[i]]*(1/60/(1-.88))),sideGap=gap[0]*(-fz)+gap[2]*fx,forwardGap=gap[0]*fx+gap[2]*fz;
  const durations=[];
  if(wants.has('a')||wants.has('d'))durations.push(Math.abs(sideGap)/7.5/Math.max(.2,horizon-.3));
  if(wants.has('w')||wants.has('s'))durations.push(Math.abs(forwardGap)/7.5/Math.max(.2,horizon-.3));
  if(wants.has('q')||wants.has('e'))durations.push(Math.sqrt(.46**2+2*Math.abs(gap[1])/7.5)-.46);
  wants.thrustMs=Math.max(1000/60,Math.min(300,Math.min(...durations)*1000));
 }
 return wants;
}
async function flyLeg(page,goal,{radius=.65,stopSpeed=.1,stopStableDecisions,timeout=120000,tetherApproach=false,recover=true,until=null,budgetScale=1,timedPulses=false}={}){
  const wallStart=Date.now(),started=performance.now(),initial=await flightSnapshot(page);let last=null,held=new Set(),watchPosition=initial.position,watchTime=initial.elapsed,previousElapsed=initial.elapsed,horizon=.2,stableDecisions=0,flightError;
  const decisionTrace=[],budgetMs=timeout*budgetScale;
  try {
    while(performance.now()-started<3600000){
      const s=await flightSnapshot(page);if(until?.(s))return s;if(s.modal==='interruption'||await controllerPaused(page,s)){stableDecisions=0;for(const k of held)await page.keyboard.up(k);held.clear();await dismissInterruption(page);continue;}assert.equal(s.modal,null,`Flight interrupted: ${JSON.stringify({modal:s.modal,hidden:s.hidden,longGaps:s.longGaps,elapsed:s.elapsed,simulationSteps:s.simulationSteps})}`);
      if(s.elapsed-initial.elapsed>budgetMs/1000)throw Error('Flight simulation budget exhausted: '+JSON.stringify({goal,budgetMs,last:s,decisionTrace}));
      const p=s.position,v=s.velocity,d=goal.map((n,i)=>n-p[['x','y','z'][i]]),distance=Math.hypot(...d),speed=Math.hypot(v.x,v.y,v.z);
      if(tetherApproach&&s.crate&&Math.hypot(p.x-s.crate.x,p.y-s.crate.y,p.z-s.crate.z)<3.5&&speed<.4)return s;
      stableDecisions=distance<radius?stableDecisions+1:0;
      if(distance<radius&&(speed<stopSpeed||(stopStableDecisions>0&&stableDecisions>=stopStableDecisions)))return s;
      if(recover&&s.elapsed-watchTime>4){const moved=Math.hypot(p.x-watchPosition.x,p.y-watchPosition.y,p.z-watchPosition.z);watchTime=s.elapsed;watchPosition=p;if(moved<.2&&distance>Math.max(.35,radius*2))throw Object.assign(Error('No movement for four active seconds'),{code:'STALLED'})}
      horizon=Math.max(.2,s.elapsed-previousElapsed);previousElapsed=s.elapsed;
      const wants=steeringFor(s,goal,radius,{horizon,tetherApproach});
      recordFlightDecision(decisionTrace,s,goal,horizon,wants);
      await pulseThrust(page,wants,held,horizon,{timedPulses});last=s;await page.waitForTimeout(16);
    }
    throw Error(`Flight timed out: ${JSON.stringify({goal,wallMs:Date.now()-wallStart,controllerMonotonicMs:performance.now()-started,clockSkewMs:Date.now()-wallStart-(performance.now()-started),simulationSeconds:last?.elapsed-initial.elapsed,simulationSteps:last?.simulationSteps-initial.simulationSteps,lastProgress:last,hostInterrupted:!!last?.longGaps.length})}`);
  } catch(error){flightError=error;throw error} finally {
    const releases=await Promise.allSettled([...held].map(k=>page.keyboard.up(k))),failure=releases.find(r=>r.status==='rejected');
    if(failure){if(flightError)flightError.keyReleaseError=failure.reason.message;else throw failure.reason}
    const clock={wallMs:Date.now()-wallStart,monotonicMs:performance.now()-started};
    if(Math.abs(clock.wallMs-clock.monotonicMs)>1000)try{await page.evaluate(clock=>{(window.testClockAdjustments ||= []).push(clock)},clock)}catch(error){if(!flightError)throw error}
  }
}
export async function openMap(page){
 for(let attempt=0;attempt<3;attempt++){
  const s=await snapshot(page);if(s.modal==='map')return;
  if(s.modal==='interruption'){await page.evaluate(s=>{(window.testHostInterruptions ||= []).push(s);document.querySelector('#resume')?.click()},s)}
  await press(page,'m');if((await snapshot(page)).modal==='map')return;
 }
 throw Error('Map did not open: '+JSON.stringify(await snapshot(page)));
}
export async function travel(page,id){
  let s=await snapshot(page);if(!s.roomId.endsWith('safe'))await fly(page,[0,1.8,s.repair?.requiresIsolation?6:5],{radius:.6});
  await openMap(page);await page.click(`[data-room="${id}"]`);await page.waitForTimeout(200);assert.equal((await snapshot(page)).roomId,id);
}
const distanceTo=(point,d)=>Math.hypot(point[0]-d.position[0],point[1]-d.position[1],point[2]-d.position[2]);
function eligible(s,d){return !['hazard','target','light-target'].includes(d.id)&&!d.id.startsWith('crate-cell-')&&!d.id.startsWith('chamber-')&&!(s.tethered&&d.id==='crate')&&(!d.id.startsWith('rail-')||Number(d.id.slice(5))===s.railIndex+1)}
export function nearestFor(s,point=[s.position.x,s.position.y,s.position.z]){
 if(s.anchored&&s.route==='rail'&&s.railIndex<2)return s.devices.find(d=>d.id===`rail-${s.railIndex+1}`);
 return s.devices.filter(d=>eligible(s,d)&&distanceTo(point,d)<(d.range??3)).sort((a,b)=>distanceTo(point,a)-distanceTo(point,b))[0];
}
function airflowAt(s,point){return point[0]>3.8&&point[2]<1.2&&s.devices.some(d=>d.id==='hazard'&&d.position[0]===7&&d.position[2]===-5)}
// Keep the full arrival radius clear when planning. Validate actual positions at the original boundary.
const deviceRadius=.12;
export function unsafeControlAt(s,point,clearance=0){
 if(s.repair?.type==='momentum')return false;
 if(s.devices.some(d=>d.id==='hazard'&&d.position[0]===0&&d.position[1]===1&&d.position[2]===-4)&&point[1]<4&&Math.hypot(point[0],point[2]+4)<2.35)return true;
 return s.roomId==='room-d3-airlock'&&point[1]<6.3+clearance&&Math.abs(point[2]+1)<1.5+clearance;
}
export function approachFor(s,d){
 const [x,y,z]=d.position,height=Math.max(1.3,y),boxes=obstaclesFor(s),candidates=[];
 for(const radius of [1.45,1.65,1.8,1.95])for(const [dx,dz]of [[0,1],[1,0],[-1,0],[0,-1],[.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]])candidates.push([x+radius*dx,height,z+radius*dz]);
 candidates.push([x,Math.min(6.9,height+1.9),z]);let best=null;
 for(const goal of candidates){
  const distance=distanceTo(goal,d);if(Math.abs(goal[0])>7.5||Math.abs(goal[2])>7.5||distance>(d.range??3)-.5||!clearLine(goal,goal,boxes))continue;
  if(s.devices.some(other=>other.id!==d.id&&eligible(s,other)&&distanceTo(goal,other)<(other.range??3)&&distanceTo(goal,other)<distance+.5))continue;
  try{const route=routeFor(s,goal);let prev=[s.position.x,s.position.y,s.position.z],cost=distance*2;for(const q of route){cost+=Math.hypot(...q.map((n,i)=>n-prev[i]));prev=q}if(airflowAt(s,goal)||unsafeControlAt(s,goal,deviceRadius))cost+=1000;if(!best||cost<best.cost)best={goal,route,cost}}catch{}
 }
 if(best)return best;throw Error('No reachable unambiguous device approach: '+JSON.stringify({id:d.id,room:s.roomId,position:s.position,device:d,boxes}));
}
export function canOperate(s,id){
 const target=s.devices.find(d=>d.id===id),point=[s.position.x,s.position.y,s.position.z];
 return Boolean(target&&nearestFor(s)?.id===id&&distanceTo(point,target)<(target.range??3)-.05
  &&!s.devices.some(other=>other.id!==id&&eligible(s,other)&&distanceTo(point,other)<(other.range??3)&&distanceTo(point,other)<distanceTo(point,target)+.15)
  &&!airflowAt(s,point)&&!unsafeControlAt(s,point));
}
export function stoppedForDevice(s,id){
 return canOperate(s,id)&&Math.hypot(s.velocity.x,s.velocity.y,s.velocity.z)<.1
  &&canOperate({...s,position:Object.fromEntries(brakingPoint(s).map((v,i)=>[['x','y','z'][i],v]))},id);
}
export async function device(page,id,replanAttempt=0){
 await dismissInterruption(page);let s=await snapshot(page);const phase=s.phaseIndex,solved=solvedCount(s),done=q=>phaseDone(q,phase,solved);let d=s.devices.find(d=>d.id===id);assert.ok(d,`Missing ${id}`);
 if(!canOperate(s,id)){const {goal}=approachFor(s,d);await fly(page,goal,{radius:deviceRadius,until:q=>done(q)||stoppedForDevice(q,id)});if(done(await snapshot(page)))return}
 await page.keyboard.down('Space');
 try{
  for(let i=0;i<100;i++){await dismissInterruption(page);await page.keyboard.down('Space');s=await snapshot(page);if(done(s))return;if(Math.hypot(s.velocity.x,s.velocity.y,s.velocity.z)<.1)break;await page.waitForTimeout(100)}
  s=await snapshot(page);if(done(s))return;if(nearestFor(s)?.id!==id||!canOperate(s,id)){await page.keyboard.up('Space');assert.ok(replanAttempt<5,'Bounded device re-approach exhausted');return await device(page,id,replanAttempt+1)}assert.ok(Math.hypot(s.velocity.x,s.velocity.y,s.velocity.z)<.1,'Brake before interaction');assert.equal(nearestFor(s)?.id,id,`Nearest device must be intended ${id}: ${JSON.stringify(s)}`);
  const before=s;await press(page,'f');s=await snapshot(page);
  if(await controllerPaused(page,s)){await dismissInterruption(page);const unchanged=s.phaseIndex===before.phaseIndex&&s.solvedPuzzles.length===before.solvedPuzzles.length&&JSON.stringify(s.angles)===JSON.stringify(before.angles)&&JSON.stringify(s.sequence)===JSON.stringify(before.sequence)&&s.circuitPowered===before.circuitPowered&&s.railIndex===before.railIndex&&s.bypass===before.bypass&&s.tethered===before.tethered&&JSON.stringify(s.tools)===JSON.stringify(before.tools);if(unchanged){assert.ok(replanAttempt<5,'Bounded device re-approach exhausted');return await device(page,id,replanAttempt+1)}}
  if(id.startsWith('mirror')&&(!before.repair.requiresIsolation||!before.circuitPowered)&&s.phaseIndex===before.phaseIndex&&s.solvedPuzzles.length===before.solvedPuzzles.length){const i=Number(id.slice(7));assert.equal(s.angles[i],(before.angles[i]+1)%8,`Intended ${id} dial must turn exactly once`)}
 }finally{await page.keyboard.up('Space')}
}

export async function dock(page,puzzleId,{pointer=false}={}){
 const start=performance.now(),initial=await snapshot(page),button=page.locator('[data-action=brake]');
 const down=async()=>{if(pointer){const b=await button.boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down()}else await page.keyboard.down('Space')};
 await down();try{while(performance.now()-start<120000){const s=await snapshot(page);if(s.elapsed-initial.elapsed>12)break;if(s.solvedPuzzles.includes(puzzleId)||s.status==='completed')return;if(s.modal==='interruption'){await page.evaluate(s=>{(window.testHostInterruptions ||= []).push(s)},s);await page.mouse.up();await page.keyboard.up('Space');await page.evaluate(()=>document.getElementById('resume').click());await down()}else assert.equal(s.modal,null);await page.waitForTimeout(100)}throw Error('Docking did not complete: '+JSON.stringify(await snapshot(page)))}finally{await page.mouse.up();await page.keyboard.up('Space')}
}

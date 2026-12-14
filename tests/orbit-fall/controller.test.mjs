import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {approachFor,routeFor} from './flight.mjs';
import {createRun} from '../../public/games/orbit-fall/rules.js';
import {getCampaign} from '../../public/games/orbit-fall/content.js';
import {resolveRepair} from '../../public/games/orbit-fall/run-variants.js';

test('input controller can reach a clear interaction side for all seeded fixtures and phase transitions',t=>{
 let checked=0;
 for(const seed of [0,123,456,421,17,263]){const run=createRun('story',{seed});for(const room of getCampaign().rooms){const base=getCampaign().puzzles[room.puzzleId];if(!base)continue;let position={x:0,y:1.8,z:5};
 for(let phase=0;phase<base.phases.length;phase++){const p=resolveRepair(run,room.id,phase),devices=[];
 if(room.signalId)devices.push({id:'signal',position:[-5,0,3],range:3});
 const controls=p.type==='reflection'?p.mirrorPositions.map((position,index)=>({id:`mirror-${index}`,position,range:2.6})):p.type==='airlock'?p.valvePositions.map((position,index)=>({id:`valve-${index}`,position,range:2.5})):[];
 devices.push(...controls);if(p.requiresIsolation)devices.push({id:'power',position:p.powerPosition,range:2.5});const s={position,devices,roomId:room.id};if(p.type==='momentum'){for(const goal of [[p.crateStart[0],p.crateStart[1],p.crateStart[2]+1.8],[p.target[0],p.target[1],p.target[2]+1.3]]){assert.ok(routeFor(s,goal).length);s.position=position={x:goal[0],y:goal[1],z:goal[2]};checked++}}
 const order=p.type==='airlock'?p.sequence.map(i=>controls[i]):p.requiresIsolation?[devices.find(d=>d.id==='power'),...controls,devices.find(d=>d.id==='power')]:controls;
 for(const d of order){const a=approachFor(s,d);assert.ok(a.route.length);assert.ok(Math.hypot(...a.goal.map((n,i)=>n-d.position[i]))<d.range);position=s.position={x:a.goal[0],y:a.goal[1],z:a.goal[2]};checked++}
 if(p.requiresIsolation)assert.ok(routeFor(s,[0,1.8,6]).length);
 }} }
 assert.ok(checked>0);t.diagnostic(`${checked} fixture approaches validated`);
});

test('controller treats moving contact hazards separately from solid fixture reachability',async()=>{
 const {obstaclesFor}=await import('./flight.mjs');const s={position:{x:0,y:2,z:5},devices:[{id:'hazard',position:[0,3.5,-1],range:2}],roomId:'debris'};assert.deepEqual(obstaclesFor(s),[]);assert.deepEqual(routeFor(s,[0,2,-5]),[[0,2,-5]]);
});

test('device approaches stay inside range with a margin beyond flight tolerance',()=>{
 const s={position:{x:0,y:1.8,z:5},devices:[{id:'signal',position:[-5,0,3],range:3},{id:'mirror-0',position:[-2,2,0],range:2.6},{id:'mirror-1',position:[0,2,0],range:2.6}]};
 for(const d of s.devices){const {goal}=approachFor(s,d),distance=Math.hypot(...goal.map((v,i)=>v-d.position[i]));assert.ok(distance<=d.range-.25);for(const other of s.devices.filter(o=>o!==d)){const otherDistance=Math.hypot(...goal.map((v,i)=>v-other.position[i]));assert.ok(otherDistance>=other.range||otherDistance>=distance+.35)}}
});

test('precision steering settles the observed 0.125m console near miss in real physics',async()=>{
 const {steeringFor}=await import('./flight.mjs'),{PhysicsRoom,initializePhysics}=await import('../../public/games/orbit-fall/physics.js');await initializePhysics();
 const run=createRun('story',{seed:2474875763}),room=getCampaign().roomById['room-d2-airlock'],p=resolveRepair(run,room.id,2),physics=new PhysicsRoom(p,{player:[-1.4639992714,1.4830904007,.7427383661]},room),goal=[-1.4847,1.5,.8653],forward={x:-.4947370553,z:-.7256143478},fl=Math.hypot(forward.x,forward.z),fx=forward.x/fl,fz=forward.z/fl;let arrived=false;
 try{
  physics.player.setLinvel({x:0,y:-.36724478,z:0},true);physics.refreshSnapshots(true);
  for(let step=0;step<600;step+=6){const position=physics.playerPosition,velocity=physics.playerVelocity;if(Math.hypot(...goal.map((v,i)=>v-position[['x','y','z'][i]]))<.12&&Math.hypot(velocity.x,velocity.y,velocity.z)<.1){arrived=true;break}
   const wants=steeringFor({position,velocity,forward},goal,.12),side=Number(wants.has('d'))-Number(wants.has('a')),ahead=Number(wants.has('w'))-Number(wants.has('s'));let x=-fz*side+fx*ahead,z=fx*side+fz*ahead;const length=Math.hypot(x,z);if(length>1){x/=length;z/=length}const input={x,z,y:Number(wants.has('q'))-Number(wants.has('e')),brake:wants.has('Space')};for(let i=0;i<6;i++)physics.step(input);
  }
  assert.equal(arrived,true,JSON.stringify({position:physics.playerPosition,velocity:physics.playerVelocity,goal}));
 }finally{physics.dispose()}
});

test('precision steering pulses braking at a 5s horizon and retains braking at short horizons',async()=>{
 const {steeringFor}=await import('./flight.mjs');
 const state={position:{x:0,y:2,z:0},velocity:{x:0,y:0,z:0},forward:{x:0,z:-1}},goal=[0,3.1,0];
 assert.deepEqual([...steeringFor(state,goal,.12,{horizon:5})],['q']);
 for(const horizon of [.1,.5])assert.deepEqual([...steeringFor(state,goal,.12,{horizon})],['Space','q']);
 assert.deepEqual([...steeringFor(state,goal,.12,{horizon:.501})],['q']);
 for(const horizon of [.501,1.4,5])assert.equal(steeringFor(state,goal,.12,{horizon}).brakePulseMs,300);
 for(const horizon of [.1,.5])assert.equal(steeringFor(state,goal,.12,{horizon}).brakePulseMs,undefined);
 assert.deepEqual([...steeringFor({...state,velocity:{x:0,y:1,z:0}},goal,.12,{horizon:5})],['Space']);
 assert.deepEqual([...steeringFor({...state,position:{x:0,y:3.05,z:0}},goal,.12,{horizon:5})],['Space']);
});

test('precision pulses converge from 1.3m at a 5s horizon within the 24s cargo budget',async t=>{
 const {steeringFor,thrustPulseMs}=await import('./flight.mjs'),{PhysicsRoom,initializePhysics}=await import('../../public/games/orbit-fall/physics.js');await initializePhysics();
 const physics=new PhysicsRoom(null,{player:[0,2,0]}),goal=[0,3.3,0],horizon=5,budget=24;let elapsed=0,arrived=false;
 try{
  for(;elapsed<=budget;elapsed+=horizon){
   const position=physics.playerPosition,velocity=physics.playerVelocity;
   if(Math.hypot(...goal.map((n,i)=>n-position[['x','y','z'][i]]))<.12&&Math.hypot(velocity.x,velocity.y,velocity.z)<.1){arrived=true;break}
   const wants=steeringFor({position,velocity,forward:{x:0,z:-1}},goal,.12,{horizon}),pulseMs=(wants.thrustMs??thrustPulseMs(horizon,wants.has('Space')));
   for(let i=0;i<horizon*60;i++){
    const brakeTicks=(wants.brakePulseMs??0)/1000*60,pulse=i>=brakeTicks&&i<brakeTicks+pulseMs/1000*60;
    physics.step({x:pulse?(Number(wants.has('d'))-Number(wants.has('a'))):0,y:pulse?(Number(wants.has('q'))-Number(wants.has('e'))):0,z:pulse?(Number(wants.has('s'))-Number(wants.has('w'))):0,brake:wants.has('Space')||i<brakeTicks});
   }
  }
  assert.equal(arrived,true,JSON.stringify({elapsed,position:physics.playerPosition,velocity:physics.playerVelocity}));
  assert.ok(elapsed<=budget);t.diagnostic(`1.3m approach settled within ${elapsed}s (24s budget)`);
 }finally{physics.dispose()}
});

test('precision zone stays at 1.2m and travel pulses respect the speed cap',async()=>{
 const {steeringFor,thrustPulseMs}=await import('./flight.mjs');
 const state={position:{x:0,y:2,z:0},velocity:{x:0,y:0,z:0},forward:{x:0,z:-1}};
 for(const horizon of [.6,1.4,2,5]){
  assert.equal(steeringFor(state,[0,2,-1.19],.12,{horizon}).brakePulseMs,300);
  const travel=steeringFor(state,[0,2,-1.2],.12,{horizon});
  assert.equal(travel.brakePulseMs,undefined);
  assert.ok(travel.thrustMs<=thrustPulseMs(horizon));
  assert.ok(travel.thrustMs/1000*7.5<=1.2/(horizon+.35));
 }
 const diagonal=steeringFor(state,[3,6,-4],.12,{horizon:1.4});
 assert.deepEqual([...diagonal],['d','w','q']);
 assert.ok(diagonal.thrustMs/1000*7.5*Math.sqrt(3)<=3.2+1e-12);
});

test('6m approach at a 2s horizon reaches the stop predicate in under 20 simulated seconds',async t=>{
 const {steeringFor,thrustPulseMs}=await import('./flight.mjs'),{PhysicsRoom,initializePhysics}=await import('../../public/games/orbit-fall/physics.js');await initializePhysics();
 const physics=new PhysicsRoom(null,{player:[0,2,6]}),goal=[0,2,0],horizon=2;let elapsed=0,arrived=false;
 try{
  const travel=steeringFor({position:physics.playerPosition,velocity:physics.playerVelocity,forward:{x:0,z:-1}},goal,.12,{horizon});
  assert.equal(travel.brakePulseMs,undefined,'6m travel must stay outside the fixed precision zone');
  assert.equal(travel.thrustMs,thrustPulseMs(horizon),'clear travel keeps the adaptive pulse ceiling');
  assert.deepEqual([...travel],['w']);
  for(;elapsed<20;elapsed+=horizon){
   const position=physics.playerPosition,velocity=physics.playerVelocity;
   if(Math.hypot(...goal.map((n,i)=>n-position[['x','y','z'][i]]))<.12&&Math.hypot(velocity.x,velocity.y,velocity.z)<.1){arrived=true;break}
   const wants=steeringFor({position,velocity,forward:{x:0,z:-1}},goal,.12,{horizon}),brakeTicks=(wants.brakePulseMs??0)/1000*60,pulseTicks=(wants.thrustMs??thrustPulseMs(horizon,wants.has('Space')))/1000*60;
   for(let i=0;i<horizon*60;i++){
    const pulse=i>=brakeTicks&&i<brakeTicks+pulseTicks;
    physics.step({x:pulse?(Number(wants.has('d'))-Number(wants.has('a'))):0,y:pulse?(Number(wants.has('q'))-Number(wants.has('e'))):0,z:pulse?(Number(wants.has('s'))-Number(wants.has('w'))):0,brake:wants.has('Space')||i<brakeTicks});
   }
  }
  assert.equal(arrived,true,JSON.stringify({elapsed,position:physics.playerPosition,velocity:physics.playerVelocity}));
  assert.ok(elapsed<20);t.diagnostic(`6m approach settled within ${elapsed}s`);
 }finally{physics.dispose()}
});

test('console approach avoids sustained airflow instead of relaxing the stopping-speed assertion',async()=>{
 const s={position:{x:5.24,y:1.45,z:-1.11},roomId:'airflow',devices:[{id:'valve-0',position:[4,1.5,-2.65],range:2.5},{id:'valve-1',position:[-4,1.5,2],range:2.5},{id:'hazard',position:[7,2,-5],range:2}]},d=s.devices[0],a=approachFor(s,d);
 assert.ok(a.goal[0]<=3.8||a.goal[2]>=1.2,JSON.stringify(a));assert.ok(Math.hypot(...a.goal.map((v,i)=>v-d.position[i]))<=d.range-.25);
 const {PhysicsRoom,initializePhysics}=await import('../../public/games/orbit-fall/physics.js');await initializePhysics();const speedAt=point=>{const ph=new PhysicsRoom({type:'airlock',valvePositions:s.devices.filter(d=>d.id.startsWith('valve')).map(d=>d.position)},{player:point});try{for(let i=0;i<180;i++)ph.step({x:0,y:0,z:0,brake:true},{hazard:'leak'});return Math.hypot(ph.playerVelocity.x,ph.playerVelocity.y,ph.playerVelocity.z)}finally{ph.dispose()}};assert.ok(speedAt([5.24,1.45,-1.11])>.1,'old side cannot meet <0.1m/s using brake alone');assert.ok(speedAt(a.goal)<.1,'clean side supports the required stopping speed');
});

test('flight stopSpeed accepts 0.3m/s at 0.35 while the default waits for below 0.1m/s',async()=>{
 const {fly}=await import('./flight.mjs');
 for(const radius of [.12,.45])for(const stopSpeed of [undefined,.35]){
  let pulses=0;
  const held=new Set(),state={position:{x:0,y:2,z:0},velocity:{x:.3,y:0,z:0},forward:{x:0,z:-1},devices:[],roomId:'test',elapsed:0,modal:null,longGaps:[],solvedPuzzles:[]};
  const page={evaluate:async()=>({...state,velocity:{...state.velocity}}),keyboard:{down:async key=>held.add(key),up:async key=>held.delete(key)},waitForTimeout:async()=>{pulses++;state.velocity.x=.09}};
  const result=await fly(page,[0,2,0],{radius,...(stopSpeed===undefined?{}:{stopSpeed})});
  assert.equal(result.velocity.x,stopSpeed===undefined?.09:.3);
  assert.equal(pulses>0,stopSpeed===undefined,'default must continue braking at 0.3m/s');
  assert.equal(held.size,0,'arrival releases held keys');
 }
});

test('flight stable stop accepts three consecutive in-radius decisions at 0.8m/s only when enabled',async()=>{
 const {fly}=await import('./flight.mjs');
 for(const stopStableDecisions of [undefined,3]){
  let snapshots=0;const held=new Set();
  const page={evaluate:async()=>({position:{x:0,y:2,z:0},velocity:{x:.8,y:0,z:0},forward:{x:0,z:-1},devices:[],roomId:'test',elapsed:++snapshots/10,modal:null,longGaps:[],solvedPuzzles:[]}),keyboard:{down:async key=>held.add(key),up:async key=>held.delete(key)},waitForTimeout:async()=>{}};
  const flight=fly(page,[0,2,0],{radius:.45,stopSpeed:.35,timeout:350,...(stopStableDecisions===undefined?{}:{stopStableDecisions})});
  if(stopStableDecisions===undefined){
   await assert.rejects(flight,/Flight simulation budget exhausted/);
   assert.equal(snapshots,7,'fourth decision exhausts the budget, followed by one diagnostic snapshot');
  }else{
   const result=await flight;
   assert.equal(result.velocity.x,.8);
   assert.equal(snapshots,5,'route and initial snapshots precede exactly three decisions');
   assert.equal(result.elapsed,.5);
  }
  assert.equal(held.size,0,'arrival and failure release held keys');
 }
});

test('flight stable stop resets its consecutive decision count outside the radius',async()=>{
 const {fly}=await import('./flight.mjs');let snapshots=0;const held=new Set();
 const page={evaluate:async()=>({position:{x:++snapshots===5?.5:0,y:2,z:0},velocity:{x:.8,y:0,z:0},forward:{x:0,z:-1},devices:[],roomId:'test',elapsed:snapshots/10,modal:null,longGaps:[],solvedPuzzles:[]}),keyboard:{down:async key=>held.add(key),up:async key=>held.delete(key)},waitForTimeout:async()=>{}};
 const result=await fly(page,[0,2,0],{radius:.45,stopSpeed:.35,stopStableDecisions:3});
 assert.equal(snapshots,8,'two in-radius decisions, one outside, then three consecutive inside');
 assert.equal(result.velocity.x,.8);assert.equal(held.size,0);
});

test('flight terminal predicate wins over the simultaneous intended result modal and releases held keys',async()=>{
 const {fly}=await import('./flight.mjs');
 const base={position:{x:0,y:2,z:5},velocity:{x:0,y:0,z:0},forward:{x:0,z:-1},devices:[{id:'signal',position:[0,0,2],range:3}],roomId:'test',elapsed:0,modal:null,longGaps:[],renderer:{renderCount:1},solvedPuzzles:[],phaseIndex:0};
 for(const terminal of [{modal:'result',status:'completed',solvedPuzzles:['intended']},{modal:null,status:'running',phaseIndex:1}]){let calls=0;const held=new Set(),downs=[];const page={evaluate:async()=>{calls++;return {...base,...(calls>=4?terminal:{}),elapsed:calls/10}},keyboard:{down:async key=>{held.add(key);downs.push(key)},up:async key=>held.delete(key)},waitForTimeout:async()=>{}};
 const result=await fly(page,[0,2,-5],{until:s=>s.solvedPuzzles.includes('intended')||s.phaseIndex===1});assert.equal(result.modal,terminal.modal);assert.equal(calls,4,'no subsequent waypoint after phase/repair completion');assert.equal(held.size,0);assert.ok(downs.length>0);
 }
});

test('flight rejects unintended result/failure modals and preserves structured collider diagnostics',async()=>{
 const {fly}=await import('./flight.mjs');for(const modal of ['result','failure']){const held=new Set(),state={position:{x:0,y:2,z:5},velocity:{x:0,y:0,z:0},forward:{x:0,z:-1},devices:[],roomId:'test',elapsed:0,modal,longGaps:[],solvedPuzzles:[]};const page={evaluate:async()=>state,keyboard:{down:async k=>held.add(k),up:async k=>held.delete(k)},screenshot:async()=>{},waitForTimeout:async()=>{}};await assert.rejects(()=>fly(page,[0,2,-5],{until:s=>s.solvedPuzzles.includes('intended')}),error=>{assert.match(error.stack,/Flight interrupted/);assert.equal(error.controllerDiagnostics.snapshot.modal,modal);assert.deepEqual(error.controllerDiagnostics.goal,[0,2,-5]);return true});assert.equal(held.size,0)}
});

test('exit staging remains outside the new optical power-console clearance',()=>{
 const run=createRun('story',{seed:123}),p=resolveRepair(run,'room-d3-work-3',0),devices=[{id:'power',position:p.powerPosition,range:2.5},...p.mirrorPositions.map((position,i)=>({id:`mirror-${i}`,position,range:2.6}))],s={position:{x:1.4940509796142578,y:1.528105616569519,z:2.5423011779785156},roomId:p.roomId,devices};
 assert.throws(()=>routeFor(s,[0,1.8,5]),/No clear route/);assert.ok(routeFor(s,[0,1.8,6]).length);
});

test('competent control approaches avoid live arc volumes and low debris-corridor stops',async()=>{
 const {unsafeControlAt}=await import('./flight.mjs');
 for(const s of [{position:{x:0,y:2,z:5},roomId:'optics',repair:{type:'reflection'},devices:[{id:'mirror-0',position:[0,1.5,-3],range:2.6},{id:'hazard',position:[0,1,-4],range:2}]},{position:{x:-4,y:2,z:3},roomId:'room-d3-airlock',repair:{type:'airlock'},devices:[{id:'valve-0',position:[-4,1.5,-3],range:2.5},{id:'hazard',position:[0,3.5,-1],range:2}]}]){const a=approachFor(s,s.devices[0]);assert.equal(unsafeControlAt(s,a.goal),false);assert.ok(Math.hypot(...a.goal.map((n,i)=>n-s.devices[0].position[i]))<s.devices[0].range)}
});

test('controller watchdog pauses only through the visible control after missing heartbeats',async()=>{
 const {controllerWatchdog}=await import('./controller-watchdog.mjs'),vm=await import('node:vm');let now=0,tick,clicks=0;const overlay={hidden:true},run={status:'running',modal:null,health:100,oxygen:100,elapsed:42},window={__orbitDiagnostics:{snapshot:()=>({...run})}},button={click(){clicks++;overlay.hidden=false}};
 const box=vm.createContext({window,performance:{now:()=>now},document:{querySelector:id=>id==='#overlay'?overlay:button},setInterval:fn=>tick=fn});vm.runInContext('('+controllerWatchdog.toString()+')()',box);now=1400;tick();assert.equal(clicks,0);window.testControllerHeartbeat();now=2500;tick();assert.equal(clicks,0);now=3100;tick();assert.equal(clicks,1);assert.equal(window.testControllerWatchdog.paused,true);assert.equal(window.testControllerWatchdog.events[0].reason,'controller-delay');assert.deepEqual(run,{status:'running',modal:null,health:100,oxygen:100,elapsed:42});now=9000;tick();assert.equal(clicks,1);overlay.hidden=true;window.testControllerHeartbeat();run.status='completed';now=12000;tick();assert.equal(clicks,1);
});


test('semantic stop accepts distance-matched valve-2 near miss and rejects competing device boundaries',async()=>{
 const {canOperate}=await import('./flight.mjs');
 const s={position:{x:-2.267253,y:1.5,z:1.65},devices:[{id:'valve-2',position:[0,1.5,1.65],range:2.5}]};
 assert.equal(canOperate(s,'valve-2'),true);
 s.devices.push({id:'valve-1',position:[-2.2,1.5,1.65],range:2.5});assert.equal(canOperate(s,'valve-2'),false);
 s.devices[1].position=[-4.6,1.5,1.65];assert.equal(canOperate(s,'valve-2'),false,'0.15m competing-device clearance');
});
test('braking drift releases Space and bounds re-approach without a blind F',async()=>{
 const {device}=await import('./flight.mjs');let braking=false,presses=0,brakes=0;
 const base={position:{x:0,y:1.5,z:2},velocity:{x:0,y:0,z:0},devices:[{id:'valve-2',position:[0,1.5,0],range:2.5},{id:'valve-1',position:[4,1.5,2],range:2.5}],phaseIndex:2,solvedPuzzles:[],modal:null};
 const page={evaluate:async()=>({...base,position:braking?{x:4,y:1.5,z:2}:base.position}),keyboard:{down:async key=>{assert.equal(key,'Space');braking=true;brakes++},up:async key=>{assert.equal(key,'Space');braking=false},press:async()=>{presses++}},waitForTimeout:async()=>{}};
 await assert.rejects(()=>device(page,'valve-2'),/Bounded device re-approach exhausted/);assert.equal(presses,0);assert.equal(braking,false);assert.equal(brakes,12,'six bounded attempts, each asserting brake ownership twice');
});

test('initial operable seed17 device skips approach and presses F after braking',async()=>{
 const {device}=await import('./flight.mjs');let presses=0;const keys=[];
 const s={position:{x:-2.267253,y:1.5,z:1.65},velocity:{x:0,y:0,z:0},devices:[{id:'valve-2',position:[0,1.5,1.65],range:2.5}],phaseIndex:2,solvedPuzzles:[],modal:null};
 const page={evaluate:async()=>s,keyboard:{down:async k=>keys.push(k),up:async()=>{},press:async k=>{assert.equal(k,'f');presses++}},waitForTimeout:async()=>{}};
 await device(page,'valve-2');assert.equal(presses,1);assert.ok(keys.every(k=>k==='Space'));
});

test('semantic approach stop rejects transient range at speed and predicted braking drift',async()=>{
 const {canOperate,stoppedForDevice}=await import('./flight.mjs');const s={position:{x:2.44,y:1.5,z:0},velocity:{x:1,y:0,z:0},devices:[{id:'valve-0',position:[0,1.5,0],range:2.5}]};
 assert.equal(canOperate(s,'valve-0'),true);assert.equal(stoppedForDevice(s,'valve-0'),false);
 s.velocity.x=.09;assert.equal(stoppedForDevice(s,'valve-0'),false,'slow drift still leaves safe range');s.position.x=1.8;assert.equal(stoppedForDevice(s,'valve-0'),true);
});

test('replan from isolation failure chooses a central approach clear of competing devices',()=>{
 const run=createRun('story',{seed:123}),p=resolveRepair(run,'room-d3-work-3',0),s={position:{x:-3.313,y:4.666,z:2.653},roomId:'room-d3-work-3',repair:p,devices:[{id:'power',position:p.powerPosition,range:2.5},...p.mirrorPositions.map((position,i)=>({id:`mirror-${i}`,position,range:2.6}))]};
 for(const d of s.devices){const {goal}=approachFor(s,d),distance=Math.hypot(...goal.map((v,i)=>v-d.position[i]));assert.ok(distance<=d.range-.5);for(const other of s.devices.filter(o=>o!==d)){const gap=Math.hypot(...goal.map((v,i)=>v-other.position[i]));assert.ok(gap>=other.range||gap>=distance+.5)}}
});

test('steering caps velocity and brakes predicted goal/crate overshoot under CDP latency',async()=>{
 const {steeringFor}=await import('./flight.mjs'),base={position:{x:0,y:2,z:3},velocity:{x:0,y:0,z:-2},forward:{x:0,z:-1},crate:{x:0,y:2,z:0}};
 assert.deepEqual([...steeringFor(base,[0,2,1.8],.12,{horizon:.7,tetherApproach:true})],['Space']);
 assert.deepEqual([...steeringFor({...base,position:{x:0,y:2,z:1.9},velocity:{x:0,y:0,z:-.3}},[0,2,1.8],.12,{horizon:.5,tetherApproach:true})],['Space']);
 assert.deepEqual([...steeringFor({...base,position:{x:0,y:2,z:2},velocity:{x:0,y:0,z:-.9}},[0,2,1.8],.12)],['Space']);
});

test('latency-aware steering settles tether approach without pushing the crate in real physics',async()=>{
 const {steeringFor}=await import('./flight.mjs'),{PhysicsRoom,initializePhysics}=await import('../../public/games/orbit-fall/physics.js');await initializePhysics();
 for(const ticks of [6,18,30]){const ph=new PhysicsRoom({type:'momentum',crateStart:[0,2,0],target:[4,2,-4]},{player:[0,2,5]});let arrived=false;
 try{for(let step=0;step<7200;step+=ticks){const position=ph.playerPosition,velocity=ph.playerVelocity;
 if(Math.hypot(position.x,position.y-2,position.z-1.8)<.55&&Math.hypot(velocity.x,velocity.y,velocity.z)<.4){arrived=true;break}
 const wants=steeringFor({position,velocity,forward:{x:0,z:-1},crate:{x:0,y:2,z:0}},[0,2,1.8],.55,{horizon:ticks/60,tetherApproach:true});for(let i=0;i<ticks;i++)ph.step({x:Number(wants.has('d'))-Number(wants.has('a')),y:Number(wants.has('q'))-Number(wants.has('e')),z:Number(wants.has('s'))-Number(wants.has('w')),brake:wants.has('Space')});
 }assert.equal(arrived,true,`${ticks}-tick latency: ${JSON.stringify(ph.playerPosition)}`);assert.ok(Math.hypot(ph.cratePosition.x,ph.cratePosition.z)<.01,'crate was not pushed');}finally{ph.dispose()}}
});

test('closed bridge preserves flight failure while recording snapshot and key-release failures',async()=>{
 const {fly}=await import('./flight.mjs');let calls=0;const state={position:{x:0,y:2,z:5},velocity:{x:0,y:0,z:-4},forward:{x:0,z:-1},devices:[],elapsed:0,modal:null};
 const page={evaluate:async()=>{if(++calls>=4)throw Error(calls===4?'original bridge interruption':'browser closed during diagnostics');return state},keyboard:{down:async()=>{},up:async()=>{if(calls>=4)throw Error('browser closed during key release')}},waitForTimeout:async()=>{}};
 await assert.rejects(()=>fly(page,[0,2,-5]),error=>{assert.match(error.message,/original bridge interruption/);assert.match(error.keyReleaseError,/key release/);assert.match(error.controllerDiagnostics.snapshotError,/diagnostics/);return true});
});

test('compact flight reader extracts diagnostics in-page and supports routing, device and phase predicates',async()=>{
 const vm=await import('node:vm'),{flightSnapshot,phaseDone,canOperate,stoppedForDevice}=await import('./flight.mjs');
 let snapshots=0,heartbeats=0;
 const full={position:{x:0,y:1.5,z:2},velocity:{x:0,y:0,z:0},forward:{x:0,z:-1},modal:null,hidden:false,longGaps:[],elapsed:20,simulationSteps:1200,roomId:'test',status:'running',phaseIndex:1,solvedPuzzles:['other'],phaseCompletions:[{serial:9,phaseIndex:1,puzzleId:'repair'}],devices:[{id:'valve-0',position:[0,1.5,0],range:2.5,screen:{x:100,y:100}}],crate:{x:5,y:2,z:0},tethered:false,anchored:false,railIndex:-1,route:'direct',repair:{type:'airlock',largeUnusedField:'omit'},renderer:{largeUnusedField:'omit'},objects:[{largeUnusedField:'omit'}]};
 const box=vm.createContext({window:{testControllerHeartbeat:()=>{heartbeats++},__orbitDiagnostics:{snapshot:()=>{snapshots++;return full}}}});
 const s=await flightSnapshot({evaluate:fn=>vm.runInContext('('+fn.toString()+')()',box)});
 assert.deepEqual(Object.keys(s).sort(),['position','velocity','forward','modal','hidden','longGaps','elapsed','simulationSteps','roomId','status','phaseIndex','solvedCount','phaseCompletions','devices','crate','tethered','anchored','railIndex','route','repair'].sort());
 assert.equal(snapshots,1);assert.equal(heartbeats,1);
 for(const key of ['position','velocity','forward','modal','hidden','longGaps','elapsed','simulationSteps','roomId','status','phaseIndex','phaseCompletions','crate','tethered','anchored','railIndex','route'])assert.deepEqual(s[key],full[key]);
 assert.deepEqual(Array.from(s.devices[0].position),[0,1.5,0]);assert.equal(s.devices[0].id,'valve-0');assert.equal(s.devices[0].range,2.5);assert.equal(s.repair.type,'airlock');
 assert.equal(s.solvedCount,1);assert.equal(s.phaseCompletions[0].serial,9);assert.deepEqual(Object.keys(s.devices[0]).sort(),['id','position','range']);assert.deepEqual(Object.keys(s.repair),['type']);
 assert.equal(phaseDone(s,1,1),false);assert.equal(phaseDone({...s,solvedCount:2},1,1),true);assert.equal(phaseDone({phaseIndex:1,solvedPuzzles:['other']},1,1),false);
 assert.equal(canOperate(s,'valve-0'),true);assert.equal(stoppedForDevice(s,'valve-0'),true);assert.ok(routeFor(s,[0,1.5,3]).length);
});

test('adaptive thrust pulses stay bounded and Space stays down during slow observations',async()=>{
 const {pulseThrust,thrustPulseMs}=await import('./flight.mjs');let time=0;const held=new Set(),physical=new Set(),events=[];
 const page={keyboard:{down:async k=>{physical.add(k);events.push([k,'down',time])},up:async k=>{physical.delete(k);events.push([k,'up',time])}},waitForTimeout:async ms=>{time+=ms}};
 for(const [horizon,expected] of [[.1,50],[.6,270],[1.4,300]]){assert.equal(thrustPulseMs(horizon),expected);const before=time;await pulseThrust(page,new Set(['w','q']),held,horizon);assert.equal(time-before,expected);assert.deepEqual([...physical],[]);time+=horizon*1000-expected;assert.deepEqual([...held],[])}
 for(const horizon of [.1,.6,1.4])assert.ok(thrustPulseMs(horizon)>=50&&thrustPulseMs(horizon)<=300);for(const horizon of [.1,.6,1.4]){const before=time;await pulseThrust(page,new Set(['w','Space']),held,horizon);assert.equal(time-before,50);assert.deepEqual([...physical],['Space']);assert.deepEqual([...held],['Space'])}assert.equal(events.filter(e=>e[0]==='Space'&&e[1]==='down').length,1);
 for(const key of ['w','q']){const e=events.filter(e=>e[0]===key);for(let i=0;i<e.length;i+=2)assert.equal(e[i+1][2]-e[i][2],[50,270,300,50,50,50][i/2])}
 await pulseThrust(page,new Set(),held);assert.equal(physical.size,0);
});

test('adaptive thrust pulses converge at a 1400ms real-physics control interval without pushing cargo',async()=>{
 const {steeringFor,thrustPulseMs}=await import('./flight.mjs'),{PhysicsRoom,initializePhysics}=await import('../../public/games/orbit-fall/physics.js');await initializePhysics();
 for(const [start,goal,radius] of [[[0,2,5],[0,2,1.8],.55],[[3,6,4],[0,1.8,0],.12],[[3,1.8,.5],[3,1.8,0],.12]]){
 const ph=new PhysicsRoom({type:'momentum',crateStart:[0,2,start[0]===0?0:-2],target:[4,2,-4]},{player:start});let arrived=false;const initialCrate={...ph.cratePosition};
 try{for(let step=0;step<7200;step+=84){const position=ph.playerPosition,velocity=ph.playerVelocity;
 if(Math.hypot(...goal.map((n,i)=>n-position[['x','y','z'][i]]))<radius&&Math.hypot(velocity.x,velocity.y,velocity.z)<(radius<=.2?.1:.4)){arrived=true;break}
 const wants=steeringFor({position,velocity,forward:{x:0,z:-1},crate:ph.cratePosition},goal,radius,{horizon:1.4,tetherApproach:start[0]===0});
 for(let i=0;i<84;i++){const brakeTicks=(wants.brakePulseMs??0)/1000*60,pulse=i>=brakeTicks&&i<brakeTicks+(wants.thrustMs??thrustPulseMs(1.4,wants.has('Space')))/1000*60;ph.step({x:pulse?(Number(wants.has('d'))-Number(wants.has('a'))):0,y:pulse?(Number(wants.has('q'))-Number(wants.has('e'))):0,z:pulse?(Number(wants.has('s'))-Number(wants.has('w'))):0,brake:wants.has('Space')||i<brakeTicks})}
 }assert.equal(arrived,true,JSON.stringify({start,goal,position:ph.playerPosition}));assert.ok(Math.hypot(...['x','y','z'].map(k=>ph.cratePosition[k]-initialCrate[k]))<.01,'crate was not pushed');}finally{ph.dispose()}
 }
});


test('predicted stopping uses the arrival radius and thrusts out of the observed slow stall',async()=>{
 const {steeringFor,brakingPoint}=await import('./flight.mjs');
 const state={position:{x:0,y:2,z:.49},velocity:{x:0,y:0,z:-.1},forward:{x:0,z:-1}},goal=[0,2,0],radius=.12,horizon=.6;
 assert.ok(brakingPoint(state,horizon)[2]>radius);
 const wants=steeringFor(state,goal,radius,{horizon});
 assert.ok(wants.has('w'),'slow approach outside the arrival radius must thrust');
 assert.notDeepEqual([...wants],['Space'],'must not brake forever outside the arrival radius');
 assert.deepEqual([...steeringFor({...state,velocity:{x:0,y:0,z:-1}},goal,radius,{horizon})],['Space'],'fast approach above the cap must brake');
 assert.deepEqual([...steeringFor({...state,position:{x:0,y:2,z:.18}},goal,radius,{horizon})],['Space'],'predicted stop inside the arrival radius brakes');
});

test('resume retries locator clicks after watchdog dismissal and retains the final modal assertion',async()=>{
 const {resumeGame}=await import('./flight.mjs');
 for(const successfulClick of [1,3,Infinity]){
  let clicks=0,waits=0,dismissals=0;const state={modal:'pause'};
  const page={evaluate:async fn=>{if(fn.toString().includes('testControllerWatchdog?.paused')){dismissals++;return false}return {...state}},
   waitForFunction:async(fn,arg,options)=>{waits++;assert.equal(options.timeout,5000);assert.match(fn.toString(),/testControllerHeartbeat/);if(state.modal!==null)throw Object.assign(Error('still paused'),{name:'TimeoutError'})},
   locator:selector=>{assert.equal(selector,'.overlay[data-screen="pause"] #resume');return {click:async options=>{assert.equal(options.timeout,5000);if(++clicks===successfulClick)state.modal=null}}}};
  if(successfulClick===Infinity)await assert.rejects(()=>resumeGame(page),{code:'ERR_ASSERTION'});else await resumeGame(page);
  assert.equal(clicks,Math.min(successfulClick,3));assert.equal(waits,clicks*2);assert.equal(dismissals,clicks);
 }
});

test('flight defaults stay unscaled and the runner explicitly selects CDP options',async()=>{
 const {runnerFlightOptions}=await import('./run.mjs');
 assert.deepEqual(runnerFlightOptions({}),{budgetScale:1,timedPulses:false});
 assert.deepEqual(runnerFlightOptions({ORBIT_CDP_URL:''}),{budgetScale:1,timedPulses:false});
 assert.deepEqual(runnerFlightOptions({ORBIT_CDP_URL:'http://transport.test:9222'}),{budgetScale:2,timedPulses:true});
});

test('flight budget error retains only the last 24 steering decisions and releases keys',async()=>{
 const {fly,withFlightOptions}=await import('./flight.mjs');
 // Pin the standalone budget independently of transport; also exercise explicit
 // runner context inheritance and a per-flight override.
 for(const [contextOptions,options,scale] of [[null,{},1],[null,{budgetScale:1},1],[{budgetScale:2},{},2],[{budgetScale:2,timedPulses:true},{budgetScale:1,timedPulses:false},1]]){
  let elapsed=0;const held=new Set(),context={};
  const state={position:{x:0,y:2,z:5},velocity:{x:0,y:0,z:0},forward:{x:0,z:-1},devices:[],modal:null,longGaps:[],roomId:'test'};
  const page={context:()=>context,evaluate:async()=>({...state,elapsed:elapsed++}),keyboard:{down:async k=>held.add(k),up:async k=>held.delete(k)},waitForTimeout:async()=>{}};
  if(contextOptions)await withFlightOptions({newContext:async()=>context},contextOptions).newContext();
  await assert.rejects(()=>fly(page,[0,2,-5],{timeout:30000,recover:false,...options}),error=>{
   assert.match(error.message,/^Flight simulation budget exhausted: /);
   const detail=JSON.parse(error.message.slice(error.message.indexOf('{')));
   assert.equal(detail.budgetMs,30000*scale);assert.equal(detail.decisionTrace.length,24);
   assert.equal(detail.decisionTrace.at(-1).elapsed,30*scale+1);assert.equal(detail.decisionTrace[0].elapsed,30*scale-22);
   for(const d of detail.decisionTrace){assert.equal(d.distance,10);assert.equal(d.speed,0);assert.equal(d.horizon,1);assert.equal(d.action,'thrust');assert.equal(d.key,'w')}
   return true;
  });assert.equal(held.size,0);
 }
});

test('flight evidence screenshot failures preserve the original budget error',async()=>{
 const {fly}=await import('./flight.mjs'),previousEvidence=process.env.ORBIT_TEST_EVIDENCE;
 const evidence=await mkdtemp(join(tmpdir(),'orbit-flight-evidence-'));
 process.env.ORBIT_TEST_EVIDENCE=evidence;
 try{
  for(const capture of ['missing','throws','rejects']){
   let elapsed=0,captures=0;const held=new Set();
   const state={position:{x:0,y:2,z:5},velocity:{x:0,y:0,z:0},forward:{x:0,z:-1},devices:[],modal:null,longGaps:[],roomId:'test'};
   const page={evaluate:async()=>({...state,elapsed:elapsed++}),keyboard:{down:async k=>held.add(k),up:async k=>held.delete(k)},waitForTimeout:async()=>{}};
   if(capture!=='missing')page.screenshot=()=>{captures++;if(capture==='throws')throw Error('Screenshot threw');return Promise.reject(Error('Screenshot rejected'))};
   await assert.rejects(()=>fly(page,[0,2,-5],{timeout:30000,recover:false}),error=>{
    assert.match(error.message,/^Flight simulation budget exhausted: /);
    assert.equal(JSON.parse(error.message.slice(error.message.indexOf('{'))).budgetMs,30000);
    assert.deepEqual(error.controllerDiagnostics.goal,[0,2,-5]);
    return true;
   });
   assert.equal(captures,capture==='missing'?0:1);assert.equal(held.size,0);
  }
 }finally{
  if(previousEvidence===undefined)delete process.env.ORBIT_TEST_EVIDENCE;else process.env.ORBIT_TEST_EVIDENCE=previousEvidence;
  await rm(evidence,{recursive:true,force:true});
 }
});

test('CDP directional pulse uses explicit context options while brake ownership stays with Playwright',async()=>{
 const {pulseThrust,timedThrust,withFlightOptions}=await import('./flight.mjs'),{runnerFlightOptions}=await import('./run.mjs'),held=new Set(),events=[],context={};
 const page={context:()=>context,evaluate:async(fn,arg)=>{assert.equal(fn,timedThrust);events.push(arg)},keyboard:{down:async k=>events.push(['down',k]),up:async k=>events.push(['up',k])}};
 await withFlightOptions({newContext:async()=>context},runnerFlightOptions({ORBIT_CDP_URL:'http://transport.test:9222'})).newContext();
 await pulseThrust(page,new Set(['Space','w']),held,1.4);
 await pulseThrust(page,new Set(['Space','a']),held,.6);
 assert.deepEqual([...held],['Space']);
 await pulseThrust(page,new Set(['w']),held,1.4);
 assert.deepEqual(events,[['down','Space'],{keys:['w'],ms:50},{keys:['a'],ms:50},['up','Space'],{keys:['w'],ms:300}]);
 assert.equal(held.size,0);
});

test('decision trace diagnoses delayed-release oscillation; bounded pulses settle the 0.64m stall in real physics',async t=>{
 const vm=await import('node:vm'),{steeringFor,thrustPulseMs,timedThrust,recordFlightDecision}=await import('./flight.mjs');
 const {PhysicsRoom,initializePhysics}=await import('../../public/games/orbit-fall/physics.js');await initializePhysics();
 const goal=[-2.706329107284546,4.2040581703186035,1.9378602504730225],observed=[-2.1989595890045166,4.577479362487793,1.765080451965332];
 const delta=observed.map((n,i)=>n-goal[i]),length=Math.hypot(...delta),start=goal.map((n,i)=>n+delta[i]*.64/length),forward={x:-.4947370553,z:-.7256143478};
 for(const horizon of [.6,1.4])for(const bounded of [false,true]){
  const physics=new PhysicsRoom(null,{player:start}),trace=[],keys=new Set(),events=[];let elapsed=0,arrived=false;
  const advance=ms=>{for(let i=0;i<Math.round(ms/1000*60);i++){
   const side=Number(keys.has('d'))-Number(keys.has('a')),ahead=Number(keys.has('w'))-Number(keys.has('s')),fl=Math.hypot(forward.x,forward.z),fx=forward.x/fl,fz=forward.z/fl;
   let x=-fz*side+fx*ahead,z=fx*side+fz*ahead;const length=Math.hypot(x,z);if(length>1){x/=length;z/=length}
   physics.step({x,z,y:Number(keys.has('q'))-Number(keys.has('e')),brake:keys.has('Space')});
  }};
  const box=vm.createContext({window:{dispatchEvent:e=>{const key=e.code==='Space'?'Space':e.key;events.push([e.type,key]);if(e.type==='keydown')keys.add(key);else keys.delete(key)}},KeyboardEvent:class{constructor(type,options){this.type=type;Object.assign(this,options)}},setTimeout:(fn,ms)=>{advance(ms);fn()}});
  try{
   physics.player.setLinvel({x:.006989708,y:.00189514,z:.001322376},true);physics.refreshSnapshots(true);
   for(;elapsed<120;elapsed+=horizon){
    const state={position:physics.playerPosition,velocity:physics.playerVelocity,forward,elapsed};
    const distance=Math.hypot(...goal.map((n,i)=>n-state.position[['x','y','z'][i]])),speed=Math.hypot(state.velocity.x,state.velocity.y,state.velocity.z);
    if(distance<.12&&speed<.1){arrived=true;break}
    const wants=steeringFor(state,goal,.12,{horizon});recordFlightDecision(trace,state,goal,horizon,wants);
    if(wants.has('Space'))keys.add('Space');else keys.delete('Space');
    const directional=[...wants].filter(k=>k!=='Space'),pulseMs=(wants.thrustMs??thrustPulseMs(horizon,wants.has('Space')));
    // Old remote key-up adds 300ms of transport delay to the requested pulse.
    // Page-local key-up runs at the requested time even when its reply is late.
    const activeMs=Math.min(horizon*1000-(wants.brakePulseMs??0),pulseMs+(bounded?0:300));
    await vm.runInContext('('+timedThrust.toString()+')',box)({keys:directional,ms:activeMs,brakeMs:wants.brakePulseMs});
    advance(Math.max(0,horizon*1000-activeMs-(wants.brakePulseMs??0)));
   }
   assert.equal(arrived,bounded,JSON.stringify({horizon,bounded,elapsed,trace}));
   assert.ok(trace.length<=24);assert.ok(events.some(([type])=>type==='keyup'));
   if(bounded){assert.ok(elapsed<120,'original unscaled leg budget');assert.ok([...keys].every(k=>k==='Space'));t.diagnostic(`${horizon}s snapshots: settled within ${elapsed.toFixed(1)}s`)}
   else{const distances=trace.map(d=>d.distance);assert.ok(Math.min(...distances)>.12,'repeating near misses never meet the unchanged arrival radius');assert.ok(Math.max(...distances)-Math.min(...distances)>.03,'trace exposes an oscillating position')}
  }finally{physics.dispose()}
 }
});


test('long-horizon precision brakes for 300ms then releases Space before thrust in both transports',async()=>{
 const vm=await import('node:vm'),{steeringFor,pulseThrust}=await import('./flight.mjs');
 for(const timedPulses of [false,true])for(const horizon of [.501,1.4,5]){
  let time=0;const physical=new Set(),held=new Set(['Space']),events=[];
  physical.add('Space');
  const event=(type,key)=>{events.push([type,key,time]);if(type==='down')physical.add(key);else physical.delete(key)};
  const box=vm.createContext({window:{dispatchEvent:e=>event(e.type==='keydown'?'down':'up',e.code==='Space'?'Space':e.key)},KeyboardEvent:class{constructor(type,options){this.type=type;Object.assign(this,options)}},setTimeout:(fn,ms)=>{time+=ms;fn()}});
  const page={keyboard:{down:async key=>event('down',key),up:async key=>event('up',key)},waitForTimeout:async ms=>{time+=ms},evaluate:async(fn,arg)=>vm.runInContext('('+fn.toString()+')',box)(arg)};
  const wants=steeringFor({position:{x:0,y:2,z:0},velocity:{x:0,y:0,z:0},forward:{x:0,z:-1}},[0,3.1,0],.12,{horizon});
  await pulseThrust(page,wants,held,horizon,{timedPulses});
  const brakeDown=events.findIndex(e=>e[0]==='down'&&e[1]==='Space'),brakeUp=events.findIndex((e,i)=>i>brakeDown&&e[0]==='up'&&e[1]==='Space'),thrustDown=events.findIndex(e=>e[0]==='down'&&e[1]==='q');
  assert.equal(events[brakeUp][2]-events[brakeDown][2],300);
  assert.ok(thrustDown>brakeUp);assert.equal(events[thrustDown][2],300);
  assert.equal(time,300+wants.thrustMs);assert.equal(held.size,0);assert.equal(physical.size,0);
  // A subsequent cap/stop decision still owns Space across the observation.
  await pulseThrust(page,new Set(['Space']),held,horizon,{timedPulses});
  assert.deepEqual([...held],['Space']);assert.deepEqual([...physical],['Space']);
 }
});

test('precision brake releases Space when its timer fails in either transport',async()=>{
 const vm=await import('node:vm'),{steeringFor,pulseThrust}=await import('./flight.mjs');
 for(const timedPulses of [false,true]){
  const physical=new Set(),held=new Set(),wants=steeringFor({position:{x:0,y:2,z:0},velocity:{x:0,y:0,z:0},forward:{x:0,z:-1}},[0,3.1,0],.12,{horizon:5});
  const box=vm.createContext({window:{dispatchEvent:e=>{if(e.type==='keydown')physical.add(e.code);else physical.delete(e.code)}},KeyboardEvent:class{constructor(type,options){this.type=type;Object.assign(this,options)}},setTimeout:()=>{throw Error('timer failed')}});
  const page={keyboard:{down:async key=>physical.add(key),up:async key=>physical.delete(key)},waitForTimeout:async()=>{throw Error('timer failed')},evaluate:async(fn,arg)=>vm.runInContext('('+fn.toString()+')',box)(arg)};
  await assert.rejects(()=>pulseThrust(page,wants,held,5,{timedPulses}),/timer failed/);
  assert.equal(held.size,0);assert.equal(physical.size,0);
 }
});


test('tethered-style 8m approach at a 1.4s horizon stops within radius below 3.4m/s',async t=>{
 const {steeringFor,thrustPulseMs}=await import('./flight.mjs'),{PhysicsRoom,initializePhysics}=await import('../../public/games/orbit-fall/physics.js');await initializePhysics();
 const physics=new PhysicsRoom(null,{player:[0,2,5]}),goal=[0,2,-3],horizon=1.4,radius=.12;let elapsed=0,arrived=false,maxSpeed=0;
 try{
  // Exercise the tethered controller cap without a joint/cargo collision masking
  // acceleration or braking in the production PhysicsRoom simulation.
  for(;elapsed<30;elapsed+=horizon){
   const position=physics.playerPosition,velocity=physics.playerVelocity;
   if(Math.hypot(...goal.map((n,i)=>n-position[['x','y','z'][i]]))<radius&&Math.hypot(velocity.x,velocity.y,velocity.z)<.1){arrived=true;break}
   const wants=steeringFor({position,velocity,forward:{x:0,z:-1},tethered:true},goal,radius,{horizon}),brakeTicks=(wants.brakePulseMs??0)/1000*60,pulseTicks=(wants.thrustMs??thrustPulseMs(horizon,wants.has('Space')))/1000*60;
   for(let i=0;i<horizon*60;i++){
    const pulse=i>=brakeTicks&&i<brakeTicks+pulseTicks;
    physics.step({x:pulse?(Number(wants.has('d'))-Number(wants.has('a'))):0,y:pulse?(Number(wants.has('q'))-Number(wants.has('e'))):0,z:pulse?(Number(wants.has('s'))-Number(wants.has('w'))):0,brake:wants.has('Space')||i<brakeTicks});
    const v=physics.playerVelocity;maxSpeed=Math.max(maxSpeed,Math.hypot(v.x,v.y,v.z));
    assert.ok(maxSpeed<=3.4,`speed ${maxSpeed} exceeded 3.4m/s at ${elapsed+i/60}s`);
   }
  }
  assert.equal(arrived,true,JSON.stringify({elapsed,position:physics.playerPosition,velocity:physics.playerVelocity,maxSpeed}));
  assert.ok(elapsed<30);t.diagnostic(`8m tethered-style approach settled within ${elapsed.toFixed(1)}s; peak ${maxSpeed.toFixed(3)}m/s`);
 }finally{physics.dispose()}
});


test('travel uses 3.2m/s beyond 2.5m, tethered uses 2.8m/s, and pulses account for current speed',async()=>{
 const {steeringFor}=await import('./flight.mjs');
 const state={position:{x:0,y:2,z:5},velocity:{x:0,y:0,z:-3},forward:{x:0,z:-1}},goal=[0,2,-3];
 assert.ok(steeringFor(state,goal,.12,{horizon:5}).has('w'),'distant travel retains the 3.2 cap even at long horizons');
 assert.deepEqual([...steeringFor({...state,tethered:true},goal,.12,{horizon:1.4})],['Space'],'tethered speed above 2.8 plus the unchanged margin brakes');
 assert.deepEqual([...steeringFor({...state,velocity:{x:0,y:0,z:-3.36}},goal,.12,{horizon:1.4})],['Space']);
 const moving={...state,velocity:{x:0,y:0,z:-2}},pulse=steeringFor({...moving,tethered:true},goal,.12,{horizon:1.4});
 assert.ok(pulse.has('w'));assert.ok(pulse.thrustMs/1000*7.5+2<=2.8+1e-12,'travel thrust fits the remaining speed margin');
 assert.deepEqual([...steeringFor({...moving,position:{x:0,y:2,z:-.5}},goal,.12,{horizon:2})],['Space'],'at exactly 2.5m the distance/horizon cap still applies');
 assert.ok(steeringFor({...moving,position:{x:0,y:2,z:-.499}},goal,.12,{horizon:2}).has('w'),'beyond 2.5m travel uses the raised cap');
});

test('D3 valve approach keeps the entire stopping radius outside the debris corridor',()=>{
 const valve={id:'valve-2',position:[0,4.5,2],range:2.5};
 for(const position of [{x:-.02064,y:4.48598,z:.45263},{x:-.04762,y:4.48907,z:.49844}]){
  const s={roomId:'room-d3-airlock',repair:{type:'airlock'},position,devices:[valve]};
  const {goal}=approachFor(s,valve);
  assert.ok(Math.abs(goal[2]+1)>=1.5+.12||goal[1]>=6.3+.12,JSON.stringify(goal));
 }
});

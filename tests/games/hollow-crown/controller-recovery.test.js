import test from 'node:test';import assert from 'node:assert/strict';
import {VisibleController,publicView} from '../../hollow-crown/visible-controller.js';
import {createRun,lineClear,shapeHits,step,ROOMS,blocked} from '../../../public/games/hollow-crown/rules.js';
function stuckView(){const run=createRun({seed:72});const s=publicView(run);s.player.x=0;s.player.z=0;s.enemies=[{id:'wall-target',type:'shield',hp:100,radius:.6,x:0,z:-5,shieldBroken:0}];s.objective=null;return s;}
test('public stall watchdog picks reachable two-unit waypoint and expires within one second',()=>{
 const s=stuckView(),bot=new VisibleController('mobility');
 for(let i=0;i<=10;i++){s.time=i*.2;bot.decide(s);}
 assert.ok(bot.recovery);const recoveryInput=bot.decide(s);assert.equal(recoveryInput.attackPressed,false,'recovery allows movement without attack immobilization');assert.equal(recoveryInput.attackHeld,false);const waypoint=bot.recovery;assert.ok(Math.abs(Math.hypot(waypoint.x-s.player.x,waypoint.z-s.player.z)-2)<1e-10);assert.ok(lineClear(s.room,s.player.x,s.player.z,waypoint.x,waypoint.z,s.player.radius+.06));
 s.player.x+=.3;s.time=2.2;bot.decide(s);assert.equal(bot.recovery,waypoint,'partial displacement resets progress but lets the bounded recovery finish');s.time=3;bot.decide(s);assert.equal(bot.recovery,null);
 s.time=3.2;s.enemies[0].id='new-target';bot.decide(s);assert.equal(bot.progress.time,3.2);
});
test('displacement, target HP and objective progress reset the public watchdog',()=>{
 for(const progress of [s=>{s.player.x+=.3;},s=>{s.enemies[0].hp--;},s=>{s.objective={kind:'crossfire',targets:[{progress:1}]};}]){
  const s=stuckView(),bot=new VisibleController('burn');bot.decide(s);s.time=1.8;bot.decide(s);progress(s);s.time=2;bot.decide(s);assert.equal(bot.recovery,null);assert.equal(bot.progress.time,2);
 }
});
test('visible hazard takes precedence over recovery and releases held burn charge',()=>{
 const s=stuckView(),bot=new VisibleController('burn');bot.recovery={x:0,z:-2,until:4};s.time=1;bot.decide(s);bot.recovery={x:0,z:-2,until:4};s.player.heldTime=.6;
 const attack={shape:'circle',x:0,z:0,radius:1};s.objective={kind:'crossfire',targets:[],phase:'telegraph',attack};const before=structuredClone(s),c=bot.decide(s);
 assert.equal(c.attackReleased,true);assert.equal(c.attackHeld,false);assert.equal(shapeHits(attack,{x:s.player.x+c.moveX*2.6,z:s.player.z+c.moveZ*2.6},s.player.radius+.35),false);assert.deepEqual(s,before,'controller never mutates public input');
});
test('wave countdown advances in successive steps without requiring another arrival event',()=>{
 const run=createRun({seed:72});run.enemies.forEach(e=>{e.hp=0;});if(!run.pendingWaves.length)run.pendingWaves.push(['soldier']);step(run,{},.02);
 let last=run.waveArrival;assert.ok(last>0);for(let i=0;i<20;i++){step(run,{},.02);assert.ok(run.waveArrival>0&&run.waveArrival<last);last=run.waveArrival;}
});

test('burn reserves a dodge under a visible distant telegraph while retaining free light attacks',()=>{
 const s=stuckView(),bot=new VisibleController('burn');s.enemies[0].z=-3;s.player.energy=40;s.objective={kind:'crossfire',targets:[],phase:'telegraph',attack:{shape:'circle',x:8,z:8,radius:1}};
 const c=bot.decide(s);assert.equal(c.attackPressed,true);assert.equal(c.attackHeld,true);assert.equal(c.dodge,false);
 s.player.heldTime=.2;s.player.energy=66;const release=bot.decide(s);assert.equal(release.attackReleased,true,'do not finish a charge that would spend the dodge reserve');
});

test('Gate of Names wall-contact recovery can leave the real public radius',()=>{
 const s=stuckView(),bot=new VisibleController('mobility');s.room=ROOMS.find(r=>r.id==='gate-of-names');s.player.x=-.6656850521192412;s.player.z=1.8299999999999998;s.enemies[0].x=1.4773943714455853;s.enemies[0].z=.12;s.enemies[0].type='crossbow';
 for(let i=0;i<=10;i++){s.time=i*.2;bot.decide(s);}assert.ok(bot.recovery,'wall contact must not reject every heading because of the ordinary navigation margin');
 const dx=(bot.recovery.x-s.player.x)/2,dz=(bot.recovery.z-s.player.z)/2;assert.equal(blocked(s.room,s.player.x+dx*.02,s.player.z+dz*.02,s.player.radius),false);assert.equal(lineClear(s.room,s.player.x+dx*.02,s.player.z+dz*.02,bot.recovery.x,bot.recovery.z,s.player.radius),true);
});

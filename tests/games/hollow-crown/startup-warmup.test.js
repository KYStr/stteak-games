import test from 'node:test';
import assert from 'node:assert/strict';
import {warmExpedition} from '../../../public/games/hollow-crown/startup-warmup.js';
import {freshProfile} from '../../../public/games/hollow-crown/storage.js';

test('startup executes disposable expedition and tutorial paths, then restores camp without changing preferences',async()=>{
 const settings=freshProfile().settings,camp={phase:'camp',settings},before=structuredClone(camp),rooms=new Set(),types=new Set(),actions=new Set(),shapes=new Set(),objectives=new Set(),bossPhases=new Set(),compiledBossPhases=new Set(),phases=new Set(),schools=new Set();let yields=0,resets=0,pools=0,lastState,presentations=0,maxWave=0,won=false;
 const previousClock=new Float64Array(11);
 const view={frameClock:previousClock,warmWarningPools(){assert.equal(yields,15);assert.equal(resets,0);pools++;},warmCaptureVariants(state){for(const enemy of state.enemies)if(['regent','arbiter'].includes(enemy.type))compiledBossPhases.add(enemy.type+':'+enemy.phase);},render(state){lastState=state;if(state===camp)return;phases.add(state.phase);schools.add(state.school);maxWave=Math.max(maxWave,state.wave);won||=!!state.result?.won;rooms.add(state.roomIndex);objectives.add(state.objective?.kind);actions.add(state.player.action);for(const enemy of state.enemies){types.add(enemy.type);if(['regent','arbiter'].includes(enemy.type))bossPhases.add(enemy.type+':'+enemy.phase);if(enemy.attack)shapes.add(enemy.attack.shape);}if(state.objective?.attack)shapes.add(state.objective.attack.shape);assert.notEqual(state.settings,settings);},resetStartupPresentation(){resets++;}};
 await warmExpedition(view,camp,()=>presentations++,async()=>{yields++;});
 assert.deepEqual(camp,before);assert.equal(lastState,camp);assert.equal(yields,15);assert.equal(resets,1);assert.equal(pools,1);assert.equal(view.frameClock,previousClock);assert.ok(presentations>=375);
 for(let i=0;i<14;i++)assert.ok(rooms.has(i));
 for(const type of ['soldier','crossbow','beetle','spear','shield','regent','arbiter'])assert.ok(types.has(type),type);
 for(const shape of ['line','cone','circle','ring'])assert.ok(shapes.has(shape),shape);
 for(const action of ['light','charge','block','dodge'])assert.ok(actions.has(action),action);
 for(const phase of ['regent:1','regent:2','arbiter:1','arbiter:2']){assert.ok(bossPhases.has(phase),phase);assert.ok(compiledBossPhases.has(phase),'capture variants '+phase);}
 for(const kind of ['beacons','crossfire','seals'])assert.ok(objectives.has(kind),kind);
 for(const phase of ['combat','tutorial','reward','route','result'])assert.ok(phases.has(phase),phase);
 assert.equal(schools.size,3);assert.ok(maxWave>=5);assert.equal(won,true);
});
test('startup render failure still clears presentation and resets camp',async()=>{
 const camp={phase:'camp',settings:{}};let reset=false,cleared=false;
 await assert.rejects(warmExpedition({render(state){if(state!==camp)throw Error('render failed');},resetStartupPresentation(){reset=true;}},camp,(cue,enabled)=>{if(cue===null&&!enabled)cleared=true;},async()=>{}),/render failed/);
 assert.equal(reset,true);assert.equal(cleared,true);
});

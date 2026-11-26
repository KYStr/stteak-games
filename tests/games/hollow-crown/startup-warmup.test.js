import test from 'node:test';
import assert from 'node:assert/strict';
import {warmExpedition} from '../../../public/games/hollow-crown/startup-warmup.js';
import {freshProfile} from '../../../public/games/hollow-crown/storage.js';

test('startup executes disposable expedition and tutorial paths, then restores camp without changing preferences',async()=>{
 const settings=freshProfile().settings,camp={phase:'camp',settings},before=structuredClone(camp),rooms=new Set(),types=new Set(),actions=new Set(),shapes=new Set(),objectives=new Set();let yields=0,resets=0,lastState,presentations=0;
 const view={render(state){lastState=state;if(state===camp)return;rooms.add(state.roomIndex);objectives.add(state.objective?.kind);actions.add(state.player.action);for(const enemy of state.enemies){types.add(enemy.type);if(enemy.attack)shapes.add(enemy.attack.shape);}if(state.objective?.attack)shapes.add(state.objective.attack.shape);assert.notEqual(state.settings,settings);},resetStartupPresentation(){resets++;}};
 await warmExpedition(view,camp,()=>presentations++,async()=>{yields++;});
 assert.deepEqual(camp,before);assert.equal(lastState,camp);assert.equal(yields,15);assert.equal(resets,1);assert.ok(presentations>=375);
 for(let i=0;i<14;i++)assert.ok(rooms.has(i));
 for(const type of ['soldier','crossbow','beetle','spear','shield','regent','arbiter'])assert.ok(types.has(type),type);
 for(const shape of ['line','cone','circle','ring'])assert.ok(shapes.has(shape),shape);
 for(const action of ['light','charge','block','dodge'])assert.ok(actions.has(action),action);
 for(const kind of ['beacons','crossfire','seals'])assert.ok(objectives.has(kind),kind);
});
test('startup render failure still clears presentation and resets camp',async()=>{
 const camp={phase:'camp',settings:{}};let reset=false,cleared=false;
 await assert.rejects(warmExpedition({render(state){if(state!==camp)throw Error('render failed');},resetStartupPresentation(){reset=true;}},camp,(cue,enabled)=>{if(cue===null&&!enabled)cleared=true;},async()=>{}),/render failed/);
 assert.equal(reset,true);assert.equal(cleared,true);
});

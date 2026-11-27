import test from 'node:test';
import assert from 'node:assert/strict';
import {observeStageExit} from '../../hollow-crown/visible-pilot.mjs';
test('stage endpoints retain combat HP, hits and per-source deltas before reward healing',()=>{
 const stage={index:11,at:400,entryHp:90,entryHits:4,entryKills:20,entryDamageBySource:{spear:12}};
 const run={roomIndex:11,time:440,phase:'combat',player:{hp:48},stats:{hits:6,kills:22,damageSources:{spear:30,'training-hazard':24}}};
 observeStageExit([stage],run);assert.deepEqual(stage.damageBySource,{spear:18,'training-hazard':24});assert.equal(stage.exitHp,48);assert.equal(stage.hits,2);
 run.phase='reward';observeStageExit([stage],run);assert.equal(stage.completed,true);
 run.player.hp=100;run.stats.damageSources.spear=99;observeStageExit([stage],run);assert.equal(stage.exitHp,48);assert.equal(stage.damageBySource.spear,18);
});
test('losing final stage remains an observed loss with damage and HP endpoint',()=>{
 const stage={index:11,at:400,entryHp:48,entryHits:6,entryKills:22,entryDamageBySource:{spear:30}};
 observeStageExit([stage],{roomIndex:11,time:450,phase:'result',result:{won:false},player:{hp:0},stats:{hits:8,kills:22,damageSources:{spear:78}}});
 assert.equal(stage.finished,true);assert.equal(stage.completed,false);assert.equal(stage.exitHp,0);assert.equal(stage.hits,2);assert.deepEqual(stage.damageBySource,{spear:48});
});

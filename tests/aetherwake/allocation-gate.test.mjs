import test from 'node:test';
import assert from 'node:assert/strict';
import {assertRecurringAllocations} from './allocation-attribution.mjs';
const sample=(site,contract=null)=>({frames:900,steps:900,sites:{[site]:32768},siteSamples:{[site]:2},siteContracts:{[site]:contract}});
test('recurring browser gate rejects test-only controls and numeric/native samples without mechanism evidence',()=>{
 for(const site of ['qa-negative-control.js:1:qaAllocate','scene.js:881:updateCourse','main.js:865:tick'])
  assert.throws(()=>assertRecurringAllocations([sample(site)]),/Recurring application allocation/);
 assertRecurringAllocations([{frames:900,steps:900,sites:{},siteSamples:{},siteContracts:{}}]);
});
test('display cache exemption is confined to the exact guarded construction line',()=>{
 const contract={cachedDisplayStrings:true,guardedAllocationLines:[1258],mappedLine:1258};
 assertRecurringAllocations([sample('scene.js:1258:updateLabels',contract)]);
 assert.throws(()=>assertRecurringAllocations([sample('scene.js:1212:updateLabels',{...contract,mappedLine:1212})]),/Recurring application allocation/);
});

test('audio voice allocations need a discrete event contract and observed beat/event deltas',()=>{
 const w=sample('audio.js:55:tone',{discreteAudioOnly:true,mappedLine:55});
 assert.throws(()=>assertRecurringAllocations([{...w,musicBeats:0,audioEvents:0}]));
 assertRecurringAllocations([{...w,musicBeats:18,audioEvents:0}]);
 assert.throws(()=>assertRecurringAllocations([{...w,musicBeats:18,siteContracts:{}}]));
});

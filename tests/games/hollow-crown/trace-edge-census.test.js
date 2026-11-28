import test from 'node:test';
import assert from 'node:assert/strict';
import {traceEdgeCensus} from '../../hollow-crown/trace-edge-census.mjs';
import {retainedNumberCensus} from '../../hollow-crown/retained-number-census.mjs';

function fixture(){return {
 snapshot:{meta:{node_fields:['type','name','id','self_size','edge_count','trace_node_id'],node_types:[['synthetic','number','code']],edge_fields:['type','name_or_index','to_node'],edge_types:[['internal','element']],trace_node_fields:['id','function_info_index','count','size','children'],trace_function_info_fields:['name','script_name','line','column']}},
 strings:['root','heap number','updatePlayer','http://localhost/games/hollow-crown/rules.js','value','instructions','tickFrame'],
 nodes:[0,0,1,0,3,0, 1,1,3,12,0,2, 2,5,5,24,0,2],
 edges:[0,4,6, 1,0,6, 0,5,12],
 trace_function_infos:[0,0,0,0, 2,3,557,1, 6,3,351,1],
 trace_tree:[1,0,0,0,[2,1,5,72,[],3,2,10,120,[]]]
};}
test('census counts identities once, preserves allocator types and incoming edges, and leaves missing nodes untyped',()=>{
 const [player,tick]=traceEdgeCensus(fixture(),['updatePlayer','tickFrame']);
 assert.equal(player.trackedCount,5);assert.equal(player.trackedBytes,72);
 assert.equal(player.liveCount,2);assert.equal(player.liveBytes,36);
 assert.equal(player.missingCount,3);assert.equal(player.missingBytes,36);
 assert.deepEqual(player.sites[0].liveTypes.map(t=>[t.type,t.name,t.count,t.bytes]),[['number','heap number',1,12],['code','instructions',1,24]]);
 assert.equal(player.sites[0].liveTypes[0].examples[0].incoming.length,2);
 assert.match(player.sites[0].missingAllocatorType,/unresolved/);
 assert.equal(tick.trackedCount,10);assert.equal(tick.liveCount,0);assert.equal(tick.missingBytes,120);
 assert.deepEqual(tick.sites[0].liveTypes,[],'12-byte mean must not create a HeapNumber type assignment');
});
test('a leaf with no allocation trace has no reconstructed allocations',()=>{
 const [leaf]=traceEdgeCensus(fixture(),['writeUpdateElapsed']);
 assert.equal(leaf.trackedCount,0);assert.equal(leaf.liveCount,0);assert.deepEqual(leaf.sites,[]);
});
function retainedFixture(){return {
 snapshot:{meta:{node_fields:['type','name','id','self_size','edge_count'],node_types:[['object','number']],edge_fields:['type','name_or_index','to_node'],edge_types:[['context','element']]}},
 strings:['root','retainedNativeResults','Array','heap number','smi number'],
 nodes:[0,0,1,0,1, 0,2,3,16,3, 1,3,5,12,0, 1,4,7,0,0],
 edges:[0,1,5, 1,0,10, 1,1,10, 1,2,15]
};}
test('retained numeric census distinguishes shared heap numbers from zero-size synthetic Smi nodes',()=>{
 const r=retainedNumberCensus(retainedFixture());
 assert.equal(r.elementEdges,3);assert.equal(r.distinctNodes,2);
 assert.deepEqual(r.types.map(t=>[t.name,t.edges,t.distinctNodes,t.bytes]),[['heap number',2,1,12],['smi number',1,1,0]]);
});
test('retained numeric census rejects a nonnumeric result instead of assigning a number type',()=>{
 const heap=retainedFixture();heap.nodes[10]=0;
 assert.throws(()=>retainedNumberCensus(heap),/all retained results must be numbers/);
});

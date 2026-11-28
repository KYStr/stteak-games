import test from 'node:test';
import assert from 'node:assert/strict';
import {allocationTypes} from '../../hollow-crown/allocation-types.mjs';
test('allocation type attribution joins traces and never assigns native children to application ancestors',()=>{
 const heap={snapshot:{meta:{node_fields:['type','name','self_size','trace_node_id'],node_types:[['number','native']],trace_node_fields:['id','function_info_index','count','size','children'],trace_function_info_fields:['name','script_name','line','column']}},strings:['heap number','DOMRect','tickFrame','/games/hollow-crown/main.js','getBoundingClientRect',''],nodes:[0,0,8,1,1,1,64,2,0,0,8,0],trace_function_infos:[2,3,350,1,4,5,0,0],trace_tree:[1,0,2,72,[2,1,1,64,[]]]};
 const rows=allocationTypes(heap);assert.equal(rows.length,2);
 assert.equal(rows.find(r=>r.type==='number').ownership,'application leaf');
 assert.equal(rows.find(r=>r.type==='native').ownership,'unresolved/native or diagnostic');
 assert.equal(rows.find(r=>r.type==='native').stack.length,2);
});

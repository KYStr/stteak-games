import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareWindows} from './allocation-windows.mjs';

function run(optics,cargo){
 const profile=(name,recurringRafCandidates)=>({name,recurringRafCandidates});
 return {sha:'a'.repeat(40),profiles:[profile('optics-before-restart',{}),
  profile('restart',{setup:10}),profile('optics',optics),profile('cargo',cargo)]};
}
test('keep intermittent and shifting RAF sites separate from same-window repeats',()=>{
 const {rows}=compareWindows([run({a:4,b:2},{c:1}),run({a:8},{b:2})]);
 assert.deepEqual(rows.map(r=>[r.site,r.everyRun,r.repeatedIn]),[
  ['a',true,['optics']],['b',true,[]],['c',false,[]]]);
 assert.deepEqual(rows[2].bytes.map(r=>r.cargo),[1,0]);
});
test('reject mismatched allocation candidates and fixture order',()=>{
 const a=run({},{}),b=run({},{});
 assert.throws(()=>compareWindows([a,{...b,sha:'b'.repeat(40)}]));
 assert.throws(()=>compareWindows([a,{...b,profiles:b.profiles.reverse()}]));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {copyNumberWords,sameNumberWords} from '../../../public/games/hollow-crown/scalar-words.js';
import {createRun} from '../../../public/games/hollow-crown/rules.js';
import {numericStorage,numericWords} from '../../../public/games/hollow-crown/numeric-fields.js';

test('word equality matches strict number equality and copies preserve exact IEEE values',()=>{
 const inputs=[0,-0,1,-1,120,119.75,Number.MIN_VALUE,-Number.MIN_VALUE,Number.MAX_VALUE,Infinity,-Infinity,NaN];
 const bits=new Uint16Array(8),slots=new Float64Array(bits.buffer),target=new Uint16Array(8);
 // Include noncanonical NaN payloads and both sign bits.
 const payload=new BigUint64Array(1),numbers=new Float64Array(payload.buffer);
 for(const value of [0x7ff0000000000001n,0xfff8000000000001n]){payload[0]=value;inputs.push(numbers[0]);}
 for(const a of inputs)for(const b of inputs){
  slots[0]=a;slots[1]=b;assert.equal(sameNumberWords(bits,0,bits,1),a===b);
  copyNumberWords(bits,1,target,0);assert.deepEqual([...target.slice(0,4)],[...bits.slice(4,8)]);
 }
});

test('prepared numeric word views share live player stores without public scalar reads',()=>{
 const run=createRun(),values=numericStorage(run.player),words=numericWords(run.player),copy=new Uint16Array(4);
 assert.equal(words,numericWords(run.player));assert.equal(words.buffer,values.buffer);
 for(const value of [1.23456789,-0,Infinity,NaN]){
  values[17]=value;copyNumberWords(words,17,copy,0);assert.ok(Object.is(new Float64Array(copy.buffer)[0],value));
 }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {ownNumericFields} from '../../../public/games/hollow-crown/numeric-fields.js';
test('numeric layout preparation preserves identity, descriptors, absent fields and serialized schema',()=>{
 const value={x:-0,z:.25,time:0,nan:NaN,infinity:Infinity,optional:null,text:'keep'},keys=Object.keys(value),descriptors=Object.getOwnPropertyDescriptors(value),json=JSON.stringify(value);
 assert.equal(ownNumericFields(value,['x','z','time','nan','infinity','optional','text','absent']),value);
 assert.deepEqual(Object.getOwnPropertyDescriptors(value),descriptors);assert.deepEqual(Object.keys(value),keys);assert.equal(JSON.stringify(value),json);assert.equal(Object.hasOwn(value,'absent'),false);assert.ok(Object.is(value.x,-0));
 const other={x:4};ownNumericFields(other,['x']);other.x+=.125;assert.ok(Object.is(value.x,-0));assert.equal(other.x,4.125);
});

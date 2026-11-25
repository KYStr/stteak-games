import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,depart,rescue} from '../../games/tidebound/src/rules.js';
import {ISLANDS} from '../../games/tidebound/src/world.js';
test('random pilot rescue can return to inactive harbor and departure resumes the same time',()=>{
 const s=createState();depart(s);s.time=80;Object.assign(s.boat,ISLANDS[0].dock);rescue(s,'船體失去浮力');assert.equal(s.mode,'harbor');assert.equal(s.records.rescues,1);depart(s);assert.equal(s.mode,'sailing');assert.equal(s.time,80);
});

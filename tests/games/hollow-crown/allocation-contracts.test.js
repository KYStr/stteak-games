import test from 'node:test';import assert from 'node:assert/strict';
import {Controls} from '../../../public/games/hollow-crown/input.js';
import {NumericRing} from '../../../public/games/hollow-crown/ring-buffer.js';
import {createRun,step,findPath,ROOMS,releaseRun} from '../../../public/games/hollow-crown/rules.js';
test('input sampling reuses its owned record and consumes action edges once',()=>{const c=Object.assign(Object.create(Controls.prototype),{record:{},keys:new Set(['KeyD']),touchMove:{x:0,z:0},touchAim:null,aim:{x:5,z:-5},pressed:true,held:true,released:false,block:false,dodge:true,dodgeSources:new Set()});const first=c.read({x:0,z:0},true);assert.equal(first.attackPressed,true);assert.equal(first.dodge,true);const second=c.read({x:0,z:0},false);assert.equal(first,second);assert.equal(second.attackPressed,false);assert.equal(second.dodge,false);assert.equal(second.aimX,5);assert.equal(second.moveX,1);});
test('numeric timing history wraps in fixed storage and preserves chronological order',()=>{const ring=new NumericRing(3),storage=ring.values;for(let i=0;i<10000;i++)ring.push(i);assert.equal(ring.values,storage);assert.equal(ring.length,3);assert.deepEqual(ring.toArray(),[9997,9998,9999]);});
test('navigation reuses caller output and point storage without sharing two navigators',()=>{const a=[],b=[];assert.equal(findPath(ROOMS[0],{x:0,z:6.8},{x:8,z:-8},.5,a),a);const point=a[0],saved=structuredClone(a);findPath(ROOMS[0],{x:0,z:6.8},{x:7,z:-8},.5,a);assert.equal(a[0],point);findPath(ROOMS[0],{x:0,z:6.8},{x:8,z:-8},.5,b);assert.deepEqual(b,saved);assert.notEqual(a[0],b[0]);});
test('effect and projectile expiration compact their existing buffers during combat',()=>{const s=createRun();s.effects.push({id:99,type:'hit',x:0,z:0,life:.01});s.projectiles.push({id:100,x:8,z:8,angle:0,speed:1,life:.01,damage:1,source:'crossbow'});const effects=s.effects,projectiles=s.projectiles;step(s,{},.04);assert.equal(s.effects,effects);assert.equal(s.projectiles,projectiles);assert.equal(effects.length,0);assert.equal(projectiles.length,0);});
test('deferred input scratch belongs to each individual run',()=>{const a=createRun(),b=createRun();a.hitStop=.045;step(a,{dodge:true},.02);step(b,{},.1);assert.equal(b.stats.dodges,0);step(a,{},.1);assert.equal(a.stats.dodges,1);});

test('expedition cache release preserves authoritative state and a subsequent simulation',()=>{const s=createRun({seed:72});step(s,{moveX:1},.1);const before=structuredClone(s);releaseRun(s);assert.deepEqual(s,before);const time=s.time;step(s,{moveX:1},.1);assert.ok(s.time>time);});

test('typed-clock stepping preserves public step results and input edges across hit-stop/substeps',async()=>{
 const {stepFromClock}=await import('../../../public/games/hollow-crown/rules.js');const a=createRun({seed:72}),b=structuredClone(a),clock=new Float64Array(1);
 for(let i=0;i<240;i++){const input={moveX:i%2?.7:0,moveZ:-.3,autoAim:true,attackPressed:i%23===0,attackHeld:i%23<10,attackReleased:i%23===10,dodge:i%61===0};if(i===20){a.hitStop=.045;b.hitStop=.045;}clock[0]=i%5===0?.1:.016;step(a,input,clock[0]);stepFromClock(b,input,clock,0);assert.deepEqual(b,a);}
});
test('typed timing insertion preserves the numeric ring history',()=>{
 const a=new NumericRing(3),b=new NumericRing(3),clock=new Float64Array(1);for(let i=0;i<20;i++){clock[0]=i/7;a.push(clock[0]*1000);b.pushFrom(clock,0,1000);}assert.deepEqual(b.toArray(),a.toArray());
});

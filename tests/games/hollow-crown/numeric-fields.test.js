import test from 'node:test';
import assert from 'node:assert/strict';
import {ownNumericFields,ownTypedNumericFields,numericStorage,numericTypeStorage} from '../../../public/games/hollow-crown/numeric-fields.js';

test('restored entities share accessors while cached numbers and nullable state stay owner-local',()=>{
 const first={x:.25,optional:null},second={x:-0,optional:'second'};
 const a=ownTypedNumericFields(first,['x','optional']),b=ownTypedNumericFields(second,['x','optional']);
 for(const key of ['x','optional']){
  const left=Object.getOwnPropertyDescriptor(first,key),right=Object.getOwnPropertyDescriptor(second,key);
  assert.equal(left.get,right.get);assert.equal(left.set,right.set);
 }
 a[0]=1/7;b[0]=-0;assert.equal(first.x,1/7);assert.ok(Object.is(second.x,-0));
 first.optional=Infinity;second.optional=NaN;assert.equal(first.optional,Infinity);assert.ok(Number.isNaN(second.optional));
 first.optional=null;assert.equal(first.optional,null);assert.ok(Number.isNaN(second.optional));
 assert.equal(numericTypeStorage(first)[1],0);assert.equal(numericTypeStorage(second)[1],1);
 assert.deepEqual(structuredClone(first),{x:1/7,optional:null});
});
test('numeric layout preparation preserves identity, descriptors, absent fields and serialized schema',()=>{
 const value={x:-0,z:.25,time:0,nan:NaN,infinity:Infinity,optional:null,text:'keep'},keys=Object.keys(value),descriptors=Object.getOwnPropertyDescriptors(value),json=JSON.stringify(value);
 assert.equal(ownNumericFields(value,['x','z','time','nan','infinity','optional','text','absent']),value);
 assert.deepEqual(Object.getOwnPropertyDescriptors(value),descriptors);assert.deepEqual(Object.keys(value),keys);assert.equal(JSON.stringify(value),json);assert.equal(Object.hasOwn(value,'absent'),false);assert.ok(Object.is(value.x,-0));
 const other={x:4};ownNumericFields(other,['x']);other.x+=.125;assert.ok(Object.is(value.x,-0));assert.equal(other.x,4.125);
});

test('typed owner storage preserves serialized scalar values and nullable fields',()=>{
 const object={x:-0,z:.25,time:0,optional:null},before=structuredClone(object),keys=Object.keys(object);
 const slots=ownTypedNumericFields(object,['x','z','time','optional']);
 assert.equal(ownTypedNumericFields(object,['x','z','time','optional']),slots);assert.equal(numericStorage(object),slots);
 assert.deepEqual(structuredClone(object),before);assert.deepEqual(Object.keys(object),keys);assert.equal(Object.hasOwn(object,'values'),false);
 slots[1]=1.75;assert.equal(object.z,1.75);object.x=-.5;assert.equal(slots[0],-.5);
 object.optional=2;assert.equal(slots[3],2);object.optional=null;assert.equal(object.optional,null);
 assert.deepEqual(JSON.parse(JSON.stringify(object)),{x:-.5,z:1.75,time:0,optional:null});
 const other={x:3};assert.notEqual(ownTypedNumericFields(other,['x']),slots);assert.equal(object.x,-.5);
});

test('public numeric reads track direct slot changes including signed zero, NaN and type changes',()=>{
 const object={value:.123},slots=ownTypedNumericFields(object,['value']);
 for(const value of [.123,.456,0,-0,NaN,Infinity,-Infinity,.123]){slots[0]=value;for(let i=0;i<3;i++)assert.ok(Object.is(object.value,value));}
 object.value=null;slots[0]=42;assert.equal(object.value,null);
 object.value=-0;assert.ok(Object.is(object.value,-0));slots[0]=0;assert.ok(Object.is(object.value,0));
 object.value=undefined;assert.equal(object.value,undefined);object.value=.789;assert.equal(slots[0],.789);assert.equal(object.value,.789);
});

test('typed shape geometry exactly matches scalar outcomes across boundaries and headings',async()=>{
 const {shapeHits}=await import('../../../public/games/hollow-crown/rules.js');
 const keys=['x','z','heading','range','width','angle','radius','innerRadius','damage','age','activeStart','activeEnd'];
 let seed=72;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(const shape of ['line','cone','circle','ring'])for(let i=0;i<4000;i++){
  const attack={shape,x:random()*4-2,z:random()*4-2,heading:(random()-.5)*Math.PI*4,range:random()*5,width:random()*2,angle:random()*Math.PI,radius:random()*5,innerRadius:random()*2};
  const radius=[0,-0,.43,.9][i%4],distance=[attack.range+radius,attack.radius+radius,attack.innerRadius-radius,random()*8][i%4],heading=attack.heading+(i%3-1)*attack.angle/2;
  const target={x:attack.x+Math.sin(heading)*distance,z:attack.z+Math.cos(heading)*distance,radius};
  const expected=shapeHits(attack,target);ownTypedNumericFields(attack,keys);ownTypedNumericFields(target,['x','z','angle','hp','maxHp','radius']);
  assert.equal(shapeHits(attack,target),expected,`${shape} case ${i}`);
 }
});

test('typed cone spread preserves numeric defaults and inclusive angular boundaries',async()=>{
 const {shapeHits}=await import('../../../public/games/hollow-crown/rules.js');
 const keys=['x','z','heading','range','width','angle','radius','innerRadius'];
 for(const angle of [0,-0,NaN,Infinity,-Infinity,1.2,-1.2,Number.MIN_VALUE])
 for(const heading of [0,-0,Math.PI,1.23456789])
 for(const distance of [.43,1,4,4.43,4.430000000001])
 for(const offset of [-Math.PI,-.6-1e-12,-.6,0,.6,.6+1e-12,Math.PI]){
  const attack={shape:'cone',x:0,z:0,heading,range:4,width:0,angle,radius:4,innerRadius:0};
  const target={x:Math.sin(heading+offset)*distance,z:Math.cos(heading+offset)*distance,radius:.43};
  const expected=shapeHits(attack,target);
  ownTypedNumericFields(attack,keys);ownTypedNumericFields(target,['x','z','angle','hp','maxHp','radius']);
  assert.equal(shapeHits(attack,target),expected,`${angle}/${heading}/${distance}/${offset}`);
 }
});

test('beacon simulation uses target and objective slots while snapshots retain scalar fields',async()=>{
 const {createRun,createObjective,step,ROOMS}=await import('../../../public/games/hollow-crown/rules.js');
 const state=createRun({seed:72,challenge:'crown-pilgrimage'});state.roomIndex=2;state.roomsCleared=2;state.room=structuredClone(ROOMS[2]);state.room.revision=0;state.objective=createObjective(state);state.enemies=[];state.pendingWaves=[];
 const target=state.objective.targets[0],tv=numericStorage(target),ov=numericStorage(state.objective);
 state.player.x=tv[0];state.player.z=tv[1];
 const descriptors=[];for(const [owner,key] of [[target,'x'],[target,'z'],[target,'progress'],[state.objective,'completed']]){descriptors.push([owner,key,Object.getOwnPropertyDescriptor(owner,key)]);Object.defineProperty(owner,key,{get(){throw Error('simulation crossed '+key+' getter');},configurable:true});}
 for(let i=0;i<420;i++)step(state,{},.02);
 assert.equal(target.done,true);assert.equal(ov[0],1);assert.equal(tv[2],ov[1]);
 for(const [owner,key,descriptor] of descriptors)Object.defineProperty(owner,key,descriptor);
 const saved=JSON.parse(JSON.stringify(state));assert.equal(saved.objective.completed,1);assert.equal(saved.objective.targets[0].progress,ov[1]);assert.equal(saved.objective.targets[0].x,tv[0]);
});

test('nullable owner type storage follows setters without reading fractional public values',()=>{
 const object={value:null},slots=ownTypedNumericFields(object,['value']),types=numericTypeStorage(object);
 assert.equal(types[0],0);object.value=.3;assert.equal(types[0],1);assert.equal(slots[0],.3);
 for(const value of [null,undefined,'0.3']){object.value=value;assert.equal(types[0],0);assert.equal(object.value,value);}
 object.value=2;slots[0]=1.125;assert.equal(types[0],1);assert.equal(object.value,1.125);assert.equal(numericTypeStorage(object),types);
});

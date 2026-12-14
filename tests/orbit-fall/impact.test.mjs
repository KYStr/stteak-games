import test from 'node:test';
import assert from 'node:assert/strict';
import {initializePhysics,PhysicsRoom} from '../../public/games/orbit-fall/physics.js';
import * as THREE from '../../public/games/orbit-fall/vendor/three.module.js';
import {ContactEffects,StationView} from '../../public/games/orbit-fall/scene.js';
import {AdaptiveQuality} from '../../public/games/orbit-fall/settings.js';

test('solver impulse identifies the colliding body and ignores intentional braking',async()=>{
 await initializePhysics();
 const room=new PhysicsRoom({type:'momentum',crateStart:[8,2,0]},null);
 const input={x:0,y:0,z:0,brake:true};
 try{
  room.player.setLinvel({x:4,y:0,z:0},true);
  room.refreshSnapshots(true);
  room.step(input);
  assert.ok(room.impactSpeed<.1);
  room.crate.setLinvel({x:4,y:0,z:0},true);
  room.refreshSnapshots(true);
  let contact=false;
  for(let i=0;i<15;i++){
   room.step(input);
   if(room.impactSpeed>.85){assert.equal(room.impactPosition,room.cratePositionData);contact=true;}
  }
  assert.ok(contact);
  input.brake=false;input.z=1;
  let peak=0;
  for(let i=0;i<90;i++){
   room.step(input);
   if(room.impactSpeed>peak){peak=room.impactSpeed;assert.equal(room.impactPosition,room.playerPositionData);}
  }
  assert.ok(peak>3);
 }finally{room.dispose();}
});


function fixture(){
 const marker={dataset:{},removeAttribute(){delete this.dataset.contact}};
 const effects=new ContactEffects(new THREE.Scene(),marker);
 const physics={playerPositionData:[1,2,3],objects:[{positionData:[3,4,5]}]};
 const stars=new THREE.BufferGeometry(),line=new THREE.Line(new THREE.BufferGeometry());
 line.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array([1,2,3,4,5,6]),3));
 return {effects,physics,stars,line};
}
test('all tiers share immutable sparks and count them with beam samples and stars',()=>{
 const {effects,physics,stars,line}=fixture(),pool=effects.positions;
 for(const level of ['high','mid','low']){
  const tier=new AdaptiveQuality(level).level;
  effects.trigger(physics.playerPositionData,1,false,false);
  assert.ok(effects.update(physics,null,tier,stars,.016,false));
  effects.beam(line,2,tier,stars,null);
  assert.equal(stars.drawRange.count+effects.sparks.geometry.drawRange.count+(effects.fringe.visible?effects.fringe.geometry.drawRange.count:0),tier.stars);
  assert.equal(effects.positions,pool);assert.equal(pool.version,0);
  assert.ok(effects.shake&&effects.flash.visible);
  assert.equal(effects.update(physics,null,tier,stars,.016,true),false);
  assert.ok(!effects.shake&&!effects.flash.visible&&!effects.sparks.visible);
  assert.equal(effects.marker.dataset.contact,'impact');
 }
});
test('optics glow changes only on revision or tier change, tether and shadows follow moving bodies',()=>{
 const {effects,physics,stars,line}=fixture(),tier=new AdaptiveQuality('high').level;
 const path={},attribute=effects.fringe.geometry.attributes.position;
 const update=optics=>{
  effects.update(physics,null,tier,stars,.016,false);
  effects.beam(line,2,tier,stars,optics);
 };
 update(path);update(path);
 assert.equal(attribute.version,1);update({});assert.equal(attribute.version,2);
 update(null);
 const oldOpacity=effects.shadows[1].material.opacity;
 physics.objects[0].positionData=[4,2,6];line.geometry.attributes.position.setXYZ(1,7,6,5);
 update(null);
 assert.equal(attribute.version,3);
 assert.deepEqual(new THREE.Vector3(1,0,0).applyMatrix4(effects.fringe.matrix).toArray(),[7,6,5]);
 assert.ok(effects.shadows[1].material.opacity>oldOpacity);
 assert.equal(effects.shadows[1].position.x,4);
});

test('cached rooms share one beam and discard the old path on entry',()=>{
 const view=Object.assign(Object.create(StationView.prototype),{
  scene:new THREE.Scene(),cacheIdentity:'2:v1:42',cache:new Map(),
  createMarkers(){},refresh(){}
 });
 const run={campaignVersion:2,variantVersion:1,seed:42};
 for(const id of ['cargo','optics'])view.cache.set('2:v1:42:'+id,{group:new THREE.Group(),devices:[]});
 view.load({id:'cargo'},null,run);
 const beam=view.beam,positions=beam.geometry.attributes.position;
 let disposals=0;
 beam.geometry.addEventListener('dispose',()=>disposals++);
 for(const id of ['optics','cargo']){
  const previous=view.roomGroup;
  view.beamPath={};beam.visible=true;positions.array.fill(2);
  view.load({id},null,run);
  assert.equal(beam.parent,view.roomGroup);
  assert.ok(!previous.children.includes(beam));
  assert.equal(view.beam.geometry.attributes.position,positions);
  assert.equal(view.beamPath,null);
  assert.ok(positions.array.every(v=>v===0));
  assert.equal(view.beamBoundsPending,true);
  assert.equal(beam.visible,false);
 }
 assert.equal(disposals,0);
});

test('dock spill updates material only when opacity changes',()=>{
 const {effects,physics,stars}=fixture(),dock={pos:new THREE.Vector3(1,2,3)};
 const material=effects.spill.material;
 let writes=0,opacity=material.opacity;
 Object.defineProperty(material,'opacity',{get:()=>opacity,set(v){writes++;opacity=v}});
 for(const quality of ['high','high','mid','mid']){
  const tier=new AdaptiveQuality(quality).level;
  effects.update(physics,dock,tier,stars,.016,false);
  assert.equal(opacity,tier.shadows ? .22 : .11);
  assert.ok(effects.spill.position.equals(dock.pos));
  dock.pos.x++;
 }
 assert.equal(writes,2);
});

test('active cargo keeps its snapshot stores across tow, release and reset',async()=>{
 await initializePhysics();
 const puzzle={type:'momentum',activeObjectId:'tow',crateStart:[0,1.8,3.7],
  objects:[{id:'other',start:[5,2,0]},{id:'tow',start:[0,1.8,3.7]}]};
 const room=new PhysicsRoom(puzzle,null);
 try{
  const active=room.objects[1],expected=room.expectedCargo;
  const input={x:1,y:0,z:0,brake:false};
  assert.equal(room.tether(),'attached');
  for(let i=0;i<20;i++)room.step(input);
  assert.equal(room.tether(),'released');
  const velocity=active.velocityData.slice();
  room.step(input);
  assert.deepEqual(expected,velocity);
  room.reset(puzzle);
  assert.equal(room.expectedCargo,expected);
  assert.equal(room.cratePositionData,active.positionData);
  assert.equal(room.crateVelocityData,active.velocityData);
  assert.equal(room.cratePosition,active.position);
  assert.equal(room.crateVelocity,active.velocity);
  assert.deepEqual([...room.cratePositionData],puzzle.crateStart.map(Math.fround));
 }finally{room.dispose()}
});

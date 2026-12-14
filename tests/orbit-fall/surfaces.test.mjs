import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../public/games/orbit-fall/vendor/three.module.js';
import {StationView} from '../../public/games/orbit-fall/scene.js';
import {dress,createRoomKit,createAstronaut,setDeviceState} from '../../public/games/orbit-fall/models.js';
import {getCampaign} from '../../public/games/orbit-fall/content.js';
import {resolveRepair} from '../../public/games/orbit-fall/run-variants.js';

const run={seed:123,campaignVersion:2,variantVersion:2,solvedPuzzles:[]};
function roomView(id,software=false){
 const view=Object.assign(Object.create(StationView.prototype),{
  software,scene:new THREE.Scene(),cache:new Map(),createMarkers(){},
  canvas:{clientWidth:1280,clientHeight:720,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720})},
  pointer:new THREE.Vector2(),raycaster:new THREE.Raycaster(),camera:new THREE.PerspectiveCamera(44,16/9,.1,300)
 });
 view.load(getCampaign(2).roomById[id],resolveRepair(run,id),run);
 view.scene.updateMatrixWorld(true);
 return view;
}

test('panel maps are shared, mipmapped and absent from ceramic and glass',()=>{
 const suit=dress(createAstronaut()),room=dress(createRoomKit());
 const hull=suit.getObjectByName('forearm-shell').material;
 const glass=suit.getObjectByName('visor').material,ceramic=suit.getObjectByName('helmet-shell').material;
 for(const key of ['map','roughnessMap','normalMap']){
  assert.equal(hull[key],room.getObjectByName('deck-inserts').material[key]);
  assert.ok(hull[key].generateMipmaps);
  assert.equal(glass[key],null);assert.equal(ceramic[key],null);
 }
 assert.ok(glass.roughness<ceramic.roughness&&ceramic.roughness<hull.roughness);
});

for(const software of [false,true]){
 test('instanced panels retain independent lighting and picking, software='+software,()=>{
  const view=roomView('room-d2-airlock',software);
  const valves=view.devices.filter(d=>d.id.startsWith('valve-'));
  assert.ok(view.roomGroup.getObjectByName('console-shells').count>=valves.length);
  const light=d=>d.mesh.children.find(o=>o.name.startsWith('state-light')).material;
  const second=light(valves[1]).color.getHex();
  setDeviceState(valves[0].mesh,'danger');
  assert.notEqual(light(valves[0]).color.getHex(),second);
  assert.equal(light(valves[1]).color.getHex(),second);
  for(const d of valves){
   const point=d.mesh.position.clone();point.y+=.72;
   view.camera.position.copy(point);view.camera.position.z+=2;
   view.camera.lookAt(point);view.camera.updateMatrixWorld();
   assert.equal(view.pick(640,360)?.id,d.id);
  }
  view.clearRoomCache();
 });
 test('docking keeps the original centre and selection volume, software='+software,()=>{
  const view=roomView('room-d2-cargo',software);
  const {mesh,pos}=view.dock,proxy=mesh.getObjectByName('capture-volume');
  assert.equal(proxy.visible,false);
  const box=new THREE.Box3().setFromObject(proxy);
  assert.ok(box.getCenter(new THREE.Vector3()).distanceTo(pos)<1e-5);
  assert.ok(box.getSize(new THREE.Vector3()).distanceTo(new THREE.Vector3(2.1,2.1,2.1))<1e-5);
  assert.ok(mesh.getObjectByName('capture-shoes').geometry.attributes.position.count>100);
  view.camera.position.copy(pos);view.camera.position.z+=2;
  view.camera.lookAt(pos);view.camera.updateMatrixWorld();
  assert.equal(view.pick(640,360)?.id,'target');
  view.clearRoomCache();
 });
}

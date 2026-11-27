import test from 'node:test';import assert from 'node:assert/strict';
import * as THREE from '../../../public/games/hollow-crown/vendor/three.module.js';
import {ownTransforms,ownVector,prepareActorPresentation,prepareActorMatrices} from '../../../public/games/hollow-crown/actor-matrices.js';
import {SceneView} from '../../../public/games/hollow-crown/scene.js';
import {ownTypedNumericFields} from '../../../public/games/hollow-crown/numeric-fields.js';
test('startup capture compilation restores measured viewport after success and failure',()=>{
 for(const fail of [false,true]){
  const state={settings:{quality:'auto'}},clock=new Float64Array(11),sizes=[],buffers=[],qualities=[],submitted=[],deltas=[];clock[8]=1/60;let restored=0,compiled=0;
  const view=Object.assign(Object.create(SceneView.prototype),{
   scene:{},camera:{},preferredQuality:'auto',setQuality(q){qualities.push(q);this.preferredQuality=q;},resizeViewport(w,h){sizes.push([w,h]);},resize(){restored++;},
   render(s,c,enabled){assert.equal(s,state);assert.equal(c,clock);assert.equal(enabled,false);deltas.push(c[8]);return null;},
   renderer:{setDrawingBufferSize(w,h,ratio){buffers.push([w,h,ratio]);},compile(){if(fail)throw Error('compile failed');compiled++;}}
  });
  const action=()=>view.warmCaptureVariants(state,clock,(cue,enabled,s)=>submitted.push(s));
  if(fail)assert.throws(action,/compile failed/);else action();
  assert.equal(restored,1);
  assert.deepEqual(sizes,fail?[[1280,720]]:[[1280,720],[1920,1080],[1280,720],[1920,1080]]);
  assert.equal(compiled,fail?0:8);assert.deepEqual(submitted,fail?[]:Array(8).fill(state));
  assert.deepEqual(buffers,fail?[[1280,720,1]]:[[1280,720,1],[1600,900,1],[1280,720,1],[1600,900,1]]);
  assert.deepEqual(qualities,fail?['high','auto']:['high','low','auto']);assert.equal(state.settings.quality,'auto');assert.equal(view.preferredQuality,'auto');
  assert.deepEqual(deltas,fail?[0]:[0,1/60,0,1/60,0,1/60,0,1/60]);assert.equal(clock[8],1/60);
 }
});
test('objective presentation reads current typed targets and charge without scalar getter crossings',()=>{
 const markers=Array.from({length:2},()=>({group:ownTransforms(new THREE.Group()),core:ownTransforms(new THREE.Object3D()),ring:ownTransforms(new THREE.Mesh(new THREE.RingGeometry(.5,1),new THREE.MeshBasicMaterial()))}));
 const target={x:2,z:-3,progress:.5,done:false},objective={kind:'beacons',targets:[target],chargeRequired:2},tv=ownTypedNumericFields(target,['x','z','progress','hp']),ov=ownTypedNumericFields(objective,['completed','chargeRequired','timer','cycles']);
 for(const key of ['x','z','progress'])Object.defineProperty(target,key,{get(){throw Error('numeric target getter crossed');}});Object.defineProperty(objective,'chargeRequired',{get(){throw Error('numeric objective getter crossed');}});
 const view=Object.assign(Object.create(SceneView.prototype),{objectiveMarkers:markers,hazardActor:{},warningGroups:new Map(),warningList:[],projectileList:[],effectList:[],sparkBatch:{},motionWork:new Float64Array(16)}),state={phase:'combat',objective,effects:[]};
 view.updatePresentation(state,1,false);assert.deepEqual(markers[0].group.position.toArray(),[2,.06,-3]);assert.equal(markers[0].ring.scale.x,.55);assert.equal(markers[1].group.visible,false);
 tv[0]=-4;tv[1]=6;tv[2]=1;ov[1]=4;target.done=true;view.updatePresentation(state,2,false);assert.deepEqual(markers[0].group.position.toArray(),[-4,.06,6]);assert.equal(markers[0].ring.scale.x,.55);assert.equal(markers[0].core.scale.x,.35);
 // Replacing either owner must replace its backing store; mutating slots on an
 // unchanged owner must still update the marker on the next presentation.
 const replacement={x:7,z:-2,progress:2,done:false},replacementSlots=ownTypedNumericFields(replacement,['x','z','progress','hp']);objective.targets[0]=replacement;
 view.updatePresentation(state,3,false);assert.deepEqual(markers[0].group.position.toArray(),[7,.06,-2]);assert.equal(markers[0].ring.scale.x,.7);assert.equal(markers[0].core.scale.x,1);
 const next={kind:'beacons',targets:[replacement],chargeRequired:8},nextSlots=ownTypedNumericFields(next,['completed','chargeRequired','timer','cycles']);state.objective=next;
 view.updatePresentation(state,4,false);assert.equal(markers[0].ring.scale.x,.55);nextSlots[1]=4;replacementSlots[2]=3;view.updatePresentation(state,5,false);assert.equal(markers[0].ring.scale.x,.4+.6*3/4);
 next.kind='seals';view.updatePresentation(state,6,false);assert.equal(markers[0].ring.scale.x,.75);assert.equal(markers[0].core.rotation.y,Math.PI/4);
 next.targets.length=0;view.updatePresentation(state,7,false);assert.equal(markers[0].group.visible,false);assert.equal(markers[0].targetOwner,null);assert.equal(markers[0].objectiveOwner,null);
 state.objective=objective;objective.targets[0]=target;view.updatePresentation(state,8,false);assert.deepEqual(markers[0].group.position.toArray(),[-4,.06,6]);assert.equal(markers[0].core.scale.x,.35);
 for(const m of markers){m.ring.geometry.dispose();m.ring.material.dispose();}
});
test('wave handoff returns obsolete actors first and reuses their exact objects without retaining attack state',()=>{
 let created=0;const view=Object.assign(Object.create(SceneView.prototype),{actors:new Map(),actorList:[],actorPool:new Map(),scene:new THREE.Scene(),softwareRenderer:false,healthGeometry:new THREE.PlaneGeometry(1,1),contactGeometry:new THREE.CircleGeometry(.5),healthBackMaterial:new THREE.MeshBasicMaterial(),healthFrontMaterial:new THREE.MeshBasicMaterial(),contactMaterial:new THREE.MeshBasicMaterial(),kit:{makeActor(){created++;return{group:new THREE.Group(),clips:[]};}}});
 const old=[];for(let i=0;i<4;i++){const a=view.createActor('old-'+i,'infantry');a.lastAttack={obsolete:true};old.push(a);}
 // Dead actors remain authoritative until their wave is actually replaced.
 const next=[{id:'old-0',hp:0},{id:'new-1',hp:100},{id:'new-2',hp:100},{id:'new-3',hp:100}];view.recycleActors(next);assert.equal(view.actors.get('old-0'),old[0]);
 for(let i=1;i<4;i++){const actor=view.createActor(next[i].id,'infantry');assert.ok(old.includes(actor));assert.equal(actor.lastAttack,null);}
 assert.equal(created,4);assert.equal(view.actorList.length,4);view.recycleActors([]);assert.equal(view.actorPool.get('infantry:undefined').length,4);
 for(let i=0;i<4;i++)assert.ok(old.includes(view.createActor('third-'+i,'infantry')));assert.equal(created,4);
});
test('warning fill and instanced ticks keep distinct synchronized materials and release their own resources',()=>{
 const view=Object.assign(Object.create(SceneView.prototype),{warningGroups:new Map(),scene:new THREE.Scene(),elapsed:1});
 const enemy={id:'teacher',x:0,z:0,state:'telegraph',attack:{shape:'cone',range:3,width:1,radius:3,angle:1.5,innerRadius:0}};
 view.warning(enemy);const record=view.warningGroups.get('teacher'),[fill,,ticks]=record.group.children;assert.notEqual(fill.material,ticks.material,'normal and instanced shader flags must not share one material cache');assert.equal(fill.material.opacity,ticks.material.opacity);assert.equal(Object.getOwnPropertyDescriptor(fill.material,'opacity').get,undefined,'vendor receives an ordinary numeric material field');
 const geometry=fill.geometry;enemy.state='attack';view.warning(enemy);assert.equal(record,view.warningGroups.get('teacher'));assert.equal(fill.geometry,geometry);assert.equal(fill.material.opacity,ticks.material.opacity);assert.equal(fill.material.color.getHex(),ticks.material.color.getHex());
 let disposed=0;for(const material of [record.material,record.tickMaterial,record.outlineMaterial])material.addEventListener('dispose',()=>disposed++);view.disposeWarning(record);assert.equal(disposed,3);
});

test('actual identical warnings share immutable geometry while materials and instance buffers remain separate',()=>{
 const view=Object.assign(Object.create(SceneView.prototype),{warningGroups:new Map(),scene:new THREE.Scene(),elapsed:1});
 const attack={shape:'cone',range:3,width:1,radius:3,angle:1.5,innerRadius:0};view.warning({id:'a',x:0,z:0,state:'telegraph',attack});view.warning({id:'b',x:1,z:0,state:'telegraph',attack:{...attack}});
 const a=view.warningGroups.get('a'),b=view.warningGroups.get('b');assert.equal(a.geometries,b.geometries);assert.notEqual(a.material,b.material);assert.notEqual(a.tickMaterial,b.tickMaterial);assert.notEqual(a.group.children[2].instanceMatrix,b.group.children[2].instanceMatrix);
 let disposed=0;for(const g of a.geometries)g.addEventListener('dispose',()=>disposed++);
 view.disposeWarning(a);view.warningGroups.delete('a');view.clearWarningGeometryCache();assert.equal(disposed,0,'live peer retains shared geometry');view.disposeWarning(b);view.warningGroups.clear();view.clearWarningGeometryCache();assert.equal(disposed,3);view.clearWarningGeometryCache();assert.equal(disposed,3,'templates dispose exactly once');assert.equal(view.warningGeometryCache.size,0);
});

test('replacement waves reuse warning objects and release prior attack references',()=>{
 const view=Object.assign(Object.create(SceneView.prototype),{warningGroups:new Map(),actors:new Map(),scene:new THREE.Scene(),elapsed:1});
 const attack={shape:'cone',range:3,width:1,radius:3,angle:1.5,innerRadius:0},old=[];
 for(let i=0;i<4;i++){view.warning({id:'old-'+i,x:i,z:0,state:'telegraph',attack});old.push(view.warningGroups.get('old-'+i));}
 view.warningGroups.forEach(view.pruneWarning,view);assert.equal(view.warningGroups.size,0);assert.ok(old.every(w=>w.attackRef===null));
 for(let i=0;i<4;i++){const current={...attack};view.warning({id:'new-'+i,x:i,z:0,state:'telegraph',attack:current});const record=view.warningGroups.get('new-'+i);assert.ok(old.includes(record));assert.equal(record.attackRef,current);assert.equal(record.group.name,'attack-warning-new-'+i);}
 assert.equal(view.warningGeometryCache.size,1);view.warningGroups.forEach(view.pruneWarning,view);view.clearWarningGeometryCache();assert.equal(view.warningGeometryCache.size,0);assert.ok(old.every(w=>w.disposed));
});

function poseActor(){const group=new THREE.Group(),mixer=new THREE.AnimationMixer(group);return prepareActorPresentation({group,mixer,actions:{idle:mixer.clipAction(new THREE.AnimationClip('idle',1,[])),death:mixer.clipAction(new THREE.AnimationClip('death',1,[]))},current:'idle',lastAttack:null,type:'infantry',positionHistory:new Float64Array([0,0,NaN,NaN,NaN,0]),first:true,contact:new THREE.Object3D(),health:new THREE.Object3D(),healthFront:new THREE.Object3D()});}
test('pose cache restores camp rotation and refreshes health when it becomes visible',()=>{
 const view=Object.assign(Object.create(SceneView.prototype),{quality:'low',camera:new THREE.OrthographicCamera(),playerMarker:ownTransforms(new THREE.Mesh()),facingMarker:ownTransforms(new THREE.Mesh())});
 const player=poseActor(),p={x:0,z:3,angle:Math.PI,hp:120,maxHp:120,action:'idle'};view.animateActor(player,p,.016,true);player.group.rotation.y=-.42;view.animateActor(player,p,.016,true);assert.equal(player.group.rotation.y,Math.PI);
 const actor=poseActor(),e={x:1,z:2,angle:.4,hp:100,maxHp:100,state:'idle'};view.animateActor(actor,e,.016);assert.equal(actor.health.visible,false);
 view.camera.quaternion.setFromAxisAngle(new THREE.Vector3(0,1,0),.2);e.hp=80;view.animateActor(actor,e,.016);assert.equal(actor.health.visible,true);assert.equal(actor.health.position.x,1);assert.equal(actor.health.position.z,2);assert.ok(actor.health.quaternion.equals(view.camera.quaternion));assert.ok(Math.abs(actor.healthFront.scale.x-.568)<1e-12);
 e.hp=100;e.x=5;view.animateActor(actor,e,.016);assert.equal(actor.health.visible,false);e.hp=80;view.animateActor(actor,e,.016);assert.equal(actor.health.position.x,5);assert.ok(Math.abs(actor.healthFront.scale.x-.568)<1e-12);
});

test('stationary actors keep their mixer advancing and warning windups keep pulsing',()=>{
 const view=Object.assign(Object.create(SceneView.prototype),{quality:'low',camera:new THREE.OrthographicCamera(),warningGroups:new Map(),scene:new THREE.Scene(),motionClock:new Float64Array(1)}),actor=poseActor();actor.actions.idle.play();
 const e={id:'stationary',x:0,z:0,angle:0,hp:100,maxHp:100,state:'idle'};view.animateActor(actor,e,.02);const before=actor.mixer.time;view.animateActor(actor,e,.02);assert.equal(actor.mixer.time,before+.02);
 e.state='telegraph';e.attack={shape:'cone',range:3,width:1,radius:3,angle:1.5,innerRadius:0};view.warning(e);const record=view.warningGroups.get(e.id),opacity=record.material.opacity;view.motionClock[0]=.05;view.warning(e);assert.notEqual(record.material.opacity,opacity);assert.equal(record.material.opacity,record.tickMaterial.opacity);
});
test('camera tracking updates world matrices while stationary zoom avoids redundant projection work',()=>{
 const camera=ownTransforms(new THREE.OrthographicCamera()),dustDummy=new THREE.Object3D(),dustNodes=prepareActorMatrices(dustDummy),view=Object.assign(Object.create(SceneView.prototype),{camera,aspect:16/9,lookTarget:ownVector(new THREE.Vector3()),focus:ownVector(new THREE.Vector3()),motionClock:new Float64Array(1),motionWork:new Float64Array(16),cameraWork:new Float64Array(17),projectionWork:new Float64Array(6),cameraShake:{age:.18,duration:.18,strength:0,offset:ownVector(new THREE.Vector3())},obstacles:[],quality:'low',dust:new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial(),38),dustDummy,dustNodes});view.motionWork[0]=NaN;view.motionWork[1]=NaN;
 let projections=0;const original=camera.updateProjectionMatrix.bind(camera);camera.updateProjectionMatrix=()=>{projections++;original();};
 view.cameraZoom=ownTypedNumericFields(camera,['zoom']);
 const state={phase:'combat'},p={x:0,z:0},settings={reducedMotion:true};view.updateSceneMotion(state,p,settings,.02,false);assert.equal(projections,1);const before=camera.matrixWorld.clone();p.x=3;view.updateSceneMotion(state,p,settings,.02,false);assert.equal(projections,1);assert.notDeepEqual(camera.matrixWorld.elements,before.elements);assert.equal(camera.zoom,1.18);
 view.aspect=1;view.updateSceneMotion(state,p,settings,.02,false);assert.equal(projections,2);
});

test('GPU actor batches use indexed storage, reuse batches/ranges and upload exact live matrices',()=>{
 const view=Object.assign(Object.create(SceneView.prototype),{scene:new THREE.Scene(),actorList:[],actorBatches:new Map(),batchList:[]}),geometry=new THREE.BoxGeometry(),material=new THREE.MeshBasicMaterial();
 const group=new THREE.Group(),part=new THREE.Mesh(geometry,material);part.userData.batchKey='shared-part';group.add(part);group.position.set(1,2,3);const actor={group,meshes:[part]};view.prepareActorBatches(actor);view.actorList.push(actor);
 view.updateActorBatches();const batch=view.batchList[0],range=batch.mesh.instanceMatrix.updateRanges[0],storage=batch.mesh.instanceMatrix.array;
 const noIterator=()=>{throw Error('hot batch path must not allocate iterators');};view.actorList[Symbol.iterator]=noIterator;view.batchList[Symbol.iterator]=noIterator;view.actorList[0].meshes[Symbol.iterator]=noIterator;
 group.position.x=4;view.updateActorBatches();assert.equal(view.batchList[0],batch);assert.equal(batch.mesh.instanceMatrix.array,storage);assert.equal(batch.mesh.instanceMatrix.updateRanges[0],range);assert.equal(range.count,16);assert.equal(storage[12],4);assert.equal(storage[13],2);assert.equal(storage[14],3);
 group.visible=false;view.updateActorBatches();assert.equal(batch.mesh.count,0);assert.equal(batch.mesh.visible,false);
});
test('canonical numeric source ids are cached without changing string identity or mutable object conversion',()=>{
 const view=Object.assign(Object.create(SceneView.prototype),{sourceIds:new Map()});assert.equal(view.sourceId(12),'12');assert.equal(view.sourceId('12'),'12');assert.equal(view.sourceId('012'),'012');assert.equal(view.sourceId(-0),'0');assert.equal(view.sourceId(0),'0');assert.equal(view.sourceIds.size,2);
 const id={value:1,toString(){return String(this.value);}};assert.equal(view.sourceId(id),'1');id.value=2;assert.equal(view.sourceId(id),'2');
});
test('presentation prunes warnings, projectiles and effects through stable lists without Map callbacks',()=>{
 const view=Object.assign(Object.create(SceneView.prototype),{scene:new THREE.Scene(),actors:new Map([['a',{}]]),warningGroups:new Map(),warningList:[],warningGeometryCache:new Map(),sourceIds:new Map(),projectileGroups:new Map(),projectileList:[],effectGroups:new Map(),effectList:[],objectiveMarkers:[],hazardActor:{id:'objective-hazard'},boltGeometry:new THREE.BoxGeometry(),boltMaterial:new THREE.MeshBasicMaterial(),sparkDummy:new THREE.Object3D(),sparkBatch:new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial(),196),motionClock:new Float64Array(1)});
 for(let i=0;i<2;i++)view.objectiveMarkers.push({group:new THREE.Group(),core:new THREE.Mesh(),ring:new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial())});
 view.motionWork=new Float64Array(19);view.sparkNodes=prepareActorMatrices(view.sparkDummy);
 view.warning({id:'a',x:0,z:0,state:'telegraph',attack:{shape:'cone',range:3}});const state={phase:'combat',settings:{},projectiles:[{id:1,x:0,z:0,angle:0}],effects:[{id:2,type:'hit',x:0,z:0,life:.4}]};
 for(const map of [view.warningGroups,view.projectileGroups,view.effectGroups])map.forEach=()=>{throw Error('hot pruning must not use Map.forEach');};
 view.liveStamp=1;view.updatePresentation(state,1,false);assert.equal(view.projectileList.length,1);assert.equal(view.effectList.length,1);assert.equal(view.warningList.length,1);assert.ok([...view.sparkBatch.instanceMatrix.array.slice(0,7*16)].every(Number.isFinite));
 state.projectiles=[];state.effects=[];view.actors.clear();view.liveStamp=2;view.updatePresentation(state,2,false);assert.equal(view.projectileList.length,0);assert.equal(view.effectList.length,0);assert.equal(view.warningList.length,0);assert.equal(view.warningGroups.size,0);assert.equal(view.projectileGroups.size,0);assert.equal(view.effectGroups.size,0);
});

test('owned typed render clocks survive the sampler wrapper and preserve animation/timing',async()=>{
 const {NumericRing}=await import('../../../public/games/hollow-crown/ring-buffer.js'),clock=new Float64Array(9),player=poseActor();player.actions.idle.play();
 const view=Object.assign(Object.create(SceneView.prototype),{frameClock:clock,motionWork:new Float64Array(16),motionClock:new Float64Array(1),warningCue:{invalidate(){},begin(){return null;}},renderer:{render(){}},actors:new Map([['player',player]]),actorList:[player],warningList:[],liveStamp:0,frames:new NumericRing(),renderTimes:new NumericRing(),frameCount:0,quality:'low',camera:new THREE.OrthographicCamera(),playerMarker:ownTransforms(new THREE.Mesh()),facingMarker:ownTransforms(new THREE.Mesh()),buildRoom(){},updatePresentation(){},updateSceneMotion(){},updateActorBatches(){}});
 view.motionWords=new Uint16Array(view.motionWork.buffer);
 player.id='player';const state={phase:'combat',enemies:[],player:{x:0,z:3,angle:0,hp:100,maxHp:100,action:'idle'}};
 const original=view.render;view.render=function(state,dt,cue){return original.call(this,state,dt,cue);};
 clock[8]=.02;view.render(state,clock,false);assert.equal(player.mixer.time,.02);assert.equal(view.motionClock[0],.02);assert.deepEqual(view.frames.toArray(),[20]);
 view.render(state,.01,false);assert.equal(player.mixer.time,.03);assert.deepEqual(view.frames.toArray(),[20,10]);clock[8]=0;view.render(state,clock,false);assert.equal(player.mixer.time,.03);assert.deepEqual(view.frames.toArray(),[20,10,0]);
 view.camera=ownTransforms(view.camera);view.billboardOrientation=new Float64Array(8);view.billboardOrientation[0]=NaN;
 const enemy=poseActor(),data={x:1,z:2,angle:0,hp:80,maxHp:100,state:'idle'};
 for(let revision=1;revision<=5;revision++){
  view.camera.rotation.set(revision*.1,-revision*.05,revision*.03);
  view.render(state,clock,false);assert.equal(view.billboardOrientation[7],revision);
  view.animateActor(enemy,data,clock);assert.deepEqual(enemy.health.quaternion.toArray(),view.camera.quaternion.toArray());assert.deepEqual(enemy.health.rotation.toArray(),view.camera.rotation.toArray());
  view.render(state,clock,false);assert.equal(view.billboardOrientation[7],revision,'unchanged camera keeps its orientation revision');
 }
});

test('prepared GPU uploads avoid matrix methods, userData and map lookups in every ordinary frame',()=>{
 const view=Object.assign(Object.create(SceneView.prototype),{scene:new THREE.Scene(),actorList:[],actorBatches:new Map(),batchList:[]}),group=new THREE.Group(),bone=new THREE.Bone(),part=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial());group.add(bone);bone.add(part);part.userData.batchKey='part';const actor={group,meshes:[part]};view.prepareActorBatches(actor);view.actorList.push(actor);
 const batch=view.batchList[0],source=actor.batchParts[0].source,range=batch.range,ranges=batch.attribute.updateRanges;group.updateMatrixWorld=()=>{throw Error('recursive matrix update');};batch.mesh.setMatrixAt=()=>{throw Error('setMatrixAt');};view.actorBatches.get=()=>{throw Error('hot map lookup');};Object.defineProperty(part,'userData',{get(){throw Error('hot userData access');}});
 for(let frame=0;frame<20;frame++){bone.position.x=frame*.25;view.updateActorBatches();assert.equal(batch.attribute.array[12],source[12]);assert.equal(batch.attribute.array[12],frame*.25);assert.equal(batch.mesh.count,1);assert.equal(batch.range,range);assert.equal(batch.attribute.updateRanges,ranges);batch.attribute.clearUpdateRanges();assert.equal(ranges.length,1);}
});
test('prepared GPU batch capacity and populated prefix remain bounded at 512 instances',()=>{
 const view=Object.assign(Object.create(SceneView.prototype),{scene:new THREE.Scene(),actorList:[],actorBatches:new Map(),batchList:[]}),group=new THREE.Group(),geometry=new THREE.BoxGeometry(),material=new THREE.MeshBasicMaterial(),meshes=[];
 for(let i=0;i<520;i++){const mesh=new THREE.Mesh(geometry,material);mesh.userData.batchKey='same';mesh.position.x=i;group.add(mesh);meshes.push(mesh);}const actor={group,meshes};view.prepareActorBatches(actor);view.actorList.push(actor);view.updateActorBatches();const batch=view.batchList[0];assert.equal(batch.mesh.count,512);assert.equal(batch.range.count,512*16);assert.equal(batch.attribute.array[511*16+12],511);assert.equal(batch.attribute.array.length,512*16);
});

test('projection scratch keeps non-finite obstacle projections conservative',()=>{
 const camera=new THREE.OrthographicCamera(),view=Object.assign(Object.create(SceneView.prototype),{camera,projectionWork:new Float64Array(6)});camera.updateMatrixWorld();view.projectMotionPoint({group:{position:{x:NaN,z:0}},height:1},3);assert.equal(Number.isNaN(view.projectionWork[3]),true);assert.equal(Number.isNaN(view.projectionWork[4]),true);
});

test('typed motion projection retains pinned matrix operations and never exposes temporary coordinates',async()=>{
 const {projectMotionSlots}=await import('../../../public/games/hollow-crown/scene.js'),input=new Float64Array(3),out=new Float64Array(6),camera=new THREE.OrthographicCamera(-15,15,10,-10,.1,100),expected=new THREE.Vector3();
 camera.position.set(2,23,22);camera.lookAt(1,0,-2);camera.updateMatrixWorld();camera.zoom=1.18;camera.updateProjectionMatrix();
 for(const [x,y,z] of [[0,.9,0],[3,2,-8],[-4,.1,12],[100,0,-100]]){input[0]=x;input[1]=y;input[2]=z;expected.set(x,y,z).project(camera);projectMotionSlots(input,out,3,camera.matrixWorldInverse.elements,camera.projectionMatrix.elements);assert.deepEqual([...out.slice(3)],expected.toArray());}
 input[0]=Infinity;projectMotionSlots(input,out,0,camera.matrixWorldInverse.elements,camera.projectionMatrix.elements);assert.ok(Number.isNaN(out[0]));
});

test('owned motion frame projects moving obstacles directly and preserves occlusion blending',()=>{
 const camera=ownTransforms(new THREE.OrthographicCamera(-15,15,10,-10,.1,100)),dustDummy=new THREE.Object3D(),dustNodes=prepareActorMatrices(dustDummy),obstacles=[0,1].map(i=>({group:ownTransforms(new THREE.Group()),height:i?2:3,w:2,materials:[new THREE.MeshStandardMaterial()]})),view=Object.assign(Object.create(SceneView.prototype),{camera,aspect:16/9,lookTarget:ownVector(new THREE.Vector3()),focus:ownVector(new THREE.Vector3()),motionClock:new Float64Array(1),motionWork:new Float64Array(16),cameraWork:new Float64Array(17),projectionWork:new Float64Array(6),motionPoint:new Float64Array(3),cameraShake:{age:.18,duration:.18,strength:0,offset:ownVector(new THREE.Vector3())},obstacles,quality:'low',dust:new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial(),38),dustDummy,dustNodes});
 camera.position.set(0,23,22);view.motionWork[0]=NaN;view.motionWork[1]=NaN;view.projectMotionPoint=()=>{throw Error('ordinary frame called polymorphic adapter');};const playerPoint=new THREE.Vector3(),obstaclePoint=new THREE.Vector3();
 view.cameraZoom=ownTypedNumericFields(camera,['zoom']);
 for(const x of [0,2,-3]){const p={x,z:1};obstacles[0].group.position.set(x,0,2);obstacles[1].group.position.set(8,0,-5);const before=obstacles.map(o=>o.materials[0].opacity);view.updateSceneMotion({phase:'combat'},p,{reducedMotion:true},.02,false);playerPoint.set(p.x,.9,p.z).project(camera);assert.deepEqual([...view.projectionWork.slice(0,3)],playerPoint.toArray());
  for(let i=0;i<obstacles.length;i++){const o=obstacles[i];obstaclePoint.set(o.group.position.x,o.height*.55,o.group.position.z).project(camera);const occluded=o.group.position.z>p.z-.3&&Math.abs(obstaclePoint.x-playerPoint.x)<.07+o.w/28&&Math.abs(obstaclePoint.y-playerPoint.y)<.09+o.height/20,expected=before[i]+((occluded?.24:1)-before[i])*Math.min(1,.02*12);assert.equal(o.materials[0].opacity,expected);assert.equal(o.materials[0].depthWrite,expected>.97);}
 }
});

test('finite batch warmup submits live cone instances and restores culling/visibility on success and error',()=>{
 const mesh=new THREE.InstancedMesh(new THREE.ConeGeometry(.2,.5,3),new THREE.MeshBasicMaterial(),4);
 const actor={group:new THREE.Group()},view=Object.assign(Object.create(SceneView.prototype),{actorList:[actor],batchList:[{mesh}],scene:new THREE.Scene(),camera:new THREE.Camera()});
 let renders=0;view.updateActorBatches=()=>{assert.equal(view.actorList[0],actor);mesh.count=4;mesh.visible=true;mesh.frustumCulled=true;};
 view.renderer={render(){renders++;assert.equal(view.actorList[0],actor);assert.equal(mesh.count,4);assert.equal(mesh.visible,true);assert.equal(mesh.frustumCulled,false);}};
 view.warmActorBatches();assert.equal(renders,1);assert.equal(mesh.visible,true);assert.equal(mesh.frustumCulled,true);assert.equal(view.actorList[0],actor);
 view.renderer.render=()=>{throw Error('upload failed');};assert.throws(()=>view.warmActorBatches(),/upload failed/);assert.equal(mesh.frustumCulled,true);assert.equal(view.actorList[0],actor);
 mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();
});

test('warning ownership survives actor handoff and detaches when a warning is removed',()=>{
 const view=Object.assign(Object.create(SceneView.prototype),{scene:new THREE.Scene(),warningGroups:new Map(),warningList:[],motionClock:new Float64Array(1)}),enemy={id:'same',state:'telegraph',attack:{shape:'cone',range:3}},first={id:'same'},second={id:'same'};
 view.warning(enemy,false,first);const record=first.warningRecord;assert.equal(view.warningList.length,1);
 view.warning(enemy,false,second);assert.equal(second.warningRecord,record);assert.equal(first.warningRecord,null);assert.equal(view.warningList.length,1);assert.equal(record.owner,second);
 view.removeWarning('same');assert.equal(second.warningRecord,null);assert.equal(view.warningList.length,0);
 view.warning(enemy,false,second);assert.equal(view.warningList.length,1);assert.equal(view.warningGroups.get('same'),second.warningRecord);
});

test('render roster checks in-place id/type changes and keeps steady actor mixers progressing without ownership lookups',async()=>{
 const {NumericRing}=await import('../../../public/games/hollow-crown/ring-buffer.js');
 const player={skin:undefined,group:{rotation:{}},health:{children:[{}]}},seen=[];
 const view=Object.assign(Object.create(SceneView.prototype),{motionWork:new Float64Array(16),motionClock:new Float64Array(1),warningCue:{begin(){return null;},invalidate(){}},renderer:{render(){}},actors:new Map([['player',player]]),actorList:[player],actorRevision:0,warningList:[],frames:new NumericRing(),renderTimes:new NumericRing(),liveStamp:0,frameCount:0,buildRoom(){},updatePresentation(){},updateSceneMotion(){},updateActorBatches(){},animateActor(actor,data){seen.push([actor,data]);},warning(){},createActor(id,type){const actor={id,type};this.actors.set(id,actor);this.actorList.push(actor);this.actorRevision++;return actor;},removeActor(id){const actor=this.actors.get(id);this.actors.delete(id);this.actorList.splice(this.actorList.indexOf(actor),1);this.actorRevision++;}});
 view.motionWords=new Uint16Array(view.motionWork.buffer);
 player.id='player';const state={phase:'combat',player:{},enemies:[{id:1,type:'soldier'}]};view.motionWork[3]=.02;
 view.renderFrame(state,false);const first=view.rosterActors[0],sourceId=view.sourceId;
 view.sourceId=()=>{throw Error('steady roster crossed sourceId');};view.renderFrame(state,false);assert.equal(view.rosterActors[0],first);assert.equal(seen.filter(([actor])=>actor===first).length,2);
 const get=view.actors.get;view.actors.get=()=>{throw Error('steady actor map lookup');};view.renderFrame(state,false);assert.equal(seen.filter(([actor])=>actor===first).length,3);view.actors.get=get;
 view.sourceId=sourceId;state.enemies[0]={id:2,type:'spear'};view.renderFrame(state,false);assert.equal(view.actors.has('1'),false);assert.equal(view.rosterActors[0].type,'lancer');
 state.enemies[0].type='soldier';view.renderFrame(state,false);assert.equal(view.rosterActors[0].type,'infantry');
 const before=view.rosterActors[0];view.removeActor('2');view.renderFrame(state,false);assert.notEqual(view.rosterActors[0],before);
 state.enemies.length=0;view.renderFrame(state,false);assert.equal(view.rosterActors.length,0);assert.equal(view.actorList.length,1);
});

test('actor backing cache follows replacement entities and late typed preparation',()=>{
 const view=Object.assign(Object.create(SceneView.prototype),{quality:'low',camera:new THREE.OrthographicCamera()}),actor=poseActor(),clock=new Float64Array([0,0,0,0,.02]);
 const keys=['x','z','angle','hp','maxHp'];
 const first={id:'same',x:1,z:2,angle:.4,hp:100,maxHp:100,state:'idle'};
 view.animateActor(actor,first,clock);const firstValues=ownTypedNumericFields(first,keys);firstValues[0]=3;
 Object.defineProperty(first,'x',{get(){throw Error('actor scalar getter crossed');}});
 view.animateActor(actor,first,clock);assert.equal(actor.group.position.x,3);
 const replacement={id:'same',x:-4,z:5,angle:.2,hp:100,maxHp:100,state:'idle'},next=ownTypedNumericFields(replacement,keys);
 view.animateActor(actor,replacement,clock);assert.equal(actor.group.position.x,-4);next[0]=-7;view.animateActor(actor,replacement,clock);assert.equal(actor.group.position.x,-7);assert.equal(actor.numericOwner,replacement);
});

test('actor pose kernels bypass changed public numeric getters while mixer progresses every frame',async()=>{
 const {ownTypedNumericFields}=await import('../../../public/games/hollow-crown/numeric-fields.js');
 const view=Object.assign(Object.create(SceneView.prototype),{quality:'low',camera:new THREE.OrthographicCamera(),billboardOrientation:new Float64Array([0,0,0,1,0,0,0,0])}),actor=poseActor(),data={x:1,z:2,angle:.3,hp:80,maxHp:100,state:'idle'},slots=ownTypedNumericFields(data,['x','z','angle','hp','maxHp']);
 for(const key of ['x','z','angle','hp','maxHp'])Object.defineProperty(data,key,{get(){throw Error('actor getter crossed: '+key);}});
 let updates=0;const clock=new Float64Array([0,0,0,0,.017]);actor.mixer={update(delta){updates++;assert.equal(delta,.017);}};
 for(let i=0;i<120;i++){slots[0]=i/7;slots[1]=-i/11;slots[2]=i/13;slots[3]=70+i/10;view.animateActorFrame(actor,data,clock,false);assert.equal(actor.group.position.x,slots[0]);assert.equal(actor.group.position.z,slots[1]);assert.equal(actor.group.rotation.y,slots[2]);assert.equal(actor.health.position.x,slots[0]);assert.equal(actor.healthFront.scale.x,.71*(slots[3]/100));}
 assert.equal(updates,120);
});

test('spark kernel preserves all seven uploaded transforms as effects age and respects flash setting',()=>{
 const dummy=ownTransforms(new THREE.Object3D()),reference=new THREE.Object3D();
 const view=Object.assign(Object.create(SceneView.prototype),{scene:new THREE.Scene(),objectiveMarkers:[{group:{}},{group:{}}],hazardActor:{},warningGroups:new Map(),warningList:[],projectileList:[],effectGroups:new Map(),effectList:[],sparkDummy:dummy,sparkNodes:prepareActorMatrices(dummy),sparkBatch:new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial(),196),motionWork:new Float64Array(19)});
 const effect={id:1,type:'hit',x:2.3,z:-4.2,life:.45},state={phase:'combat',settings:{},effects:[effect]};
 for(const life of [.45,.4,.2,0]){
  effect.life=life;view.liveStamp=(view.liveStamp||0)+1;view.updatePresentation(state,view.liveStamp,false);assert.equal(view.sparkBatch.count,7);
  const t=Math.max(0,Math.min(1,1-life/.45));
  for(let i=0;i<7;i++){
   const angle=i/7*Math.PI*2,size=(1-t)*.85;
   reference.position.set(effect.x+Math.sin(angle)*t*.8,.38+t*.7,effect.z+Math.cos(angle)*t*.8);reference.scale.setScalar(size);reference.rotation.set(i+t*3,t*2,i);reference.updateMatrix();
   const expected=new Float32Array(reference.matrix.elements),actual=view.sparkBatch.instanceMatrix.array.subarray(i*16,(i+1)*16);
   for(let k=0;k<16;k++)assert.ok(Math.abs(actual[k]-expected[k])<=1e-6,`life ${life}, spark ${i}, matrix ${k}`);
  }
 }
 state.settings.flash=false;view.updatePresentation(state,view.liveStamp,false);assert.equal(view.sparkBatch.count,0);assert.equal(view.sparkBatch.visible,false);
});

test('startup reset releases the surviving player numeric owner and restores camp presentation',()=>{
 const disposable={player:true},actor={numericOwner:disposable,numericValues:new Float64Array([42]),lastAttack:{},current:'charge',first:false,mixer:{stopAllAction(){},setTime(time){assert.equal(time,0);}}};
 const view=Object.assign(Object.create(SceneView.prototype),{focus:{values:new Float64Array([4,5,6])},lookTarget:{values:new Float64Array([1,2,3])},camera:new THREE.OrthographicCamera(),cameraZoom:new Float64Array([1.2]),motionClock:new Float64Array([10]),motionWork:new Float64Array(19).fill(3),cameraShake:{values:new Float64Array([8,9,10]),offset:{values:new Float64Array([1,2,3])}},actorList:[actor],frames:{length:100,cursor:40},renderTimes:{length:100,cursor:40},frameCount:100,warningCue:{invalidate(){this.invalidated=true;}}});
 view.resetStartupPresentation();
 assert.equal(actor.numericOwner,null);assert.equal(actor.numericValues,undefined);assert.equal(actor.lastAttack,null);assert.equal(actor.current,null);assert.equal(actor.first,true);
 assert.deepEqual(view.camera.position.toArray(),[0,23,22]);assert.deepEqual(Array.from(view.focus.values),[0,0,0]);assert.deepEqual(Array.from(view.lookTarget.values),[0,0,0]);assert.equal(view.cameraZoom[0],1);assert.equal(view.motionClock[0],0);assert.ok(Number.isNaN(view.motionWork[0]));assert.ok(Number.isNaN(view.motionWork[1]));assert.ok(view.motionWork.slice(2).every(value=>value===0));assert.equal(view.cameraShake.values[0],9);assert.equal(view.cameraShake.values[2],0);assert.ok(view.cameraShake.offset.values.every(value=>value===0));assert.equal(view.frames.length,0);assert.equal(view.renderTimes.length,0);assert.equal(view.frameCount,0);assert.equal(view.warningCue.invalidated,true);
});

test('camp releases warning owners while retaining bounded reusable programs and geometry',()=>{
 const view=Object.assign(Object.create(SceneView.prototype),{warningGroups:new Map(),actors:new Map(),scene:new THREE.Scene(),sourceIds:new Map(),objectiveMarkers:[{group:{}},{group:{}}],hazardActor:{},projectileList:[],effectList:[],sparkBatch:{}});
 const attack={shape:'cone',range:3,width:1,radius:3,angle:1.5,innerRadius:0};
 view.warning({id:'retired',x:0,z:0,state:'telegraph',attack});
 const record=view.warningGroups.get('retired'),geometry=record.geometries[0],material=record.group.children[0].material;
 view.sourceIds.set(12,'12');view.updatePresentation({phase:'camp'},1,false);
 assert.equal(view.warningGroups.size,0);assert.equal(view.sourceIds.size,0);assert.equal(record.attackRef,null);assert.equal(record.attackValues,undefined);assert.equal(record.owner,undefined);assert.equal(record.disposed,false);
 view.warning({id:'next-run',x:0,z:0,state:'telegraph',attack:{...attack}});
 assert.equal(view.warningGroups.get('next-run'),record);assert.equal(record.geometries[0],geometry);assert.equal(record.group.children[0].material,material);
 view.removeWarning('next-run');view.clearWarningGeometryCache();assert.equal(view.warningGeometryCache.size,0);assert.equal(record.disposed,true);
});

test('startup fills every finite warning pool, uploads missing shield geometry and reuses all resources across restarts',()=>{
 const view=Object.assign(Object.create(SceneView.prototype),{scene:new THREE.Scene(),camera:new THREE.Camera(),warningGroups:new Map(),warningList:[],warningGeometryCache:new Map(),motionClock:new Float64Array(1)});
 const uploaded=new Set();let renders=0;
 view.renderer={render(){renders++;for(const record of view.warningList){assert.equal(record.group.frustumCulled,false);for(const child of record.group.children){assert.equal(child.frustumCulled,false);uploaded.add(child.geometry);}}}};
 // Include a hazard variant generated by normal startup simulation.
 view.warning({id:'hazard',x:0,z:0,state:'telegraph',attack:{shape:'ring',range:18,width:1.2,angle:1.2,radius:8.2,innerRadius:3.1}});view.removeWarning('hazard');
 view.warmWarningPools();assert.ok(renders>0);assert.ok(view.warningGeometryCache.has('cone:2.15:0.8:2.15:1.4:0'));assert.equal(view.warningGroups.size,0);assert.equal(view.warningList.length,0);
 const identities=new Map();
 for(const [signature,entry] of view.warningGeometryCache){assert.equal(entry.pool.length,4);assert.ok(entry.geometries.every(g=>uploaded.has(g)));identities.set(signature,[...entry.pool]);for(const record of entry.pool){assert.equal(record.attackRef,null);assert.equal(record.group.frustumCulled,true);assert.ok(record.group.children.every(child=>child.frustumCulled));}}
 const geometries=uploaded.size;
 for(let restart=0;restart<3;restart++)for(const [signature,entry] of view.warningGeometryCache){
  const [shape,...dims]=signature.split(':'),[range,width,radius,angle,inner]=dims.map(Number);
  for(let i=0;i<4;i++){const record=view.createWarningRecord('live-'+i,shape,range,width,radius,angle,inner,signature,false);assert.ok(identities.get(signature).includes(record));}
  for(let i=0;i<4;i++)view.removeWarning('live-'+i);
  assert.equal(entry.pool.length,4);assert.ok(entry.geometries.every(g=>uploaded.has(g)));
 }
 assert.equal(uploaded.size,geometries);view.clearWarningGeometryCache();assert.equal(view.warningGeometryCache.size,0);
});

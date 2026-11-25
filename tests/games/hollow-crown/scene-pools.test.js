import test from 'node:test';import assert from 'node:assert/strict';
import * as THREE from '../../../public/games/hollow-crown/vendor/three.module.js';
import {ownTransforms,ownVector,prepareActorPresentation,prepareActorMatrices} from '../../../public/games/hollow-crown/actor-matrices.js';
import {SceneView} from '../../../public/games/hollow-crown/scene.js';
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
 view.warning(enemy);const record=view.warningGroups.get('teacher'),[fill,,ticks]=record.group.children;assert.notEqual(fill.material,ticks.material,'normal and instanced shader flags must not share one material cache');assert.equal(fill.material.opacity,ticks.material.opacity);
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
 view.motionWork=new Float64Array(16);view.sparkNodes=prepareActorMatrices(view.sparkDummy);
 view.warning({id:'a',x:0,z:0,state:'telegraph',attack:{shape:'cone',range:3}});const state={phase:'combat',settings:{},projectiles:[{id:1,x:0,z:0,angle:0}],effects:[{id:2,type:'hit',x:0,z:0,life:.4}]};
 for(const map of [view.warningGroups,view.projectileGroups,view.effectGroups])map.forEach=()=>{throw Error('hot pruning must not use Map.forEach');};
 view.liveStamp=1;view.updatePresentation(state,1,false);assert.equal(view.projectileList.length,1);assert.equal(view.effectList.length,1);assert.equal(view.warningList.length,1);
 state.projectiles=[];state.effects=[];view.actors.clear();view.liveStamp=2;view.updatePresentation(state,2,false);assert.equal(view.projectileList.length,0);assert.equal(view.effectList.length,0);assert.equal(view.warningList.length,0);assert.equal(view.warningGroups.size,0);assert.equal(view.projectileGroups.size,0);assert.equal(view.effectGroups.size,0);
});

test('owned typed render clocks survive the sampler wrapper and preserve animation/timing',async()=>{
 const {NumericRing}=await import('../../../public/games/hollow-crown/ring-buffer.js'),clock=new Float64Array(9),player=poseActor();player.actions.idle.play();
 const view=Object.assign(Object.create(SceneView.prototype),{frameClock:clock,motionWork:new Float64Array(16),motionClock:new Float64Array(1),warningCue:{invalidate(){},begin(){return null;}},renderer:{render(){}},actors:new Map([['player',player]]),actorList:[player],warningList:[],liveStamp:0,frames:new NumericRing(),renderTimes:new NumericRing(),frameCount:0,quality:'low',camera:new THREE.OrthographicCamera(),playerMarker:ownTransforms(new THREE.Mesh()),facingMarker:ownTransforms(new THREE.Mesh()),buildRoom(){},updatePresentation(){},updateSceneMotion(){},updateActorBatches(){}});
 player.id='player';const state={phase:'combat',enemies:[],player:{x:0,z:3,angle:0,hp:100,maxHp:100,action:'idle'}};
 const original=view.render;view.render=function(state,dt,cue){return original.call(this,state,dt,cue);};
 clock[8]=.02;view.render(state,clock,false);assert.equal(player.mixer.time,.02);assert.equal(view.motionClock[0],.02);assert.deepEqual(view.frames.toArray(),[20]);
 view.render(state,.01,false);assert.equal(player.mixer.time,.03);assert.deepEqual(view.frames.toArray(),[20,10]);clock[8]=0;view.render(state,clock,false);assert.equal(player.mixer.time,.03);assert.deepEqual(view.frames.toArray(),[20,10,0]);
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
 for(const x of [0,2,-3]){const p={x,z:1};obstacles[0].group.position.set(x,0,2);obstacles[1].group.position.set(8,0,-5);const before=obstacles.map(o=>o.materials[0].opacity);view.updateSceneMotion({phase:'combat'},p,{reducedMotion:true},.02,false);playerPoint.set(p.x,.9,p.z).project(camera);assert.deepEqual([...view.projectionWork.slice(0,3)],playerPoint.toArray());
  for(let i=0;i<obstacles.length;i++){const o=obstacles[i];obstaclePoint.set(o.group.position.x,o.height*.55,o.group.position.z).project(camera);const occluded=o.group.position.z>p.z-.3&&Math.abs(obstaclePoint.x-playerPoint.x)<.07+o.w/28&&Math.abs(obstaclePoint.y-playerPoint.y)<.09+o.height/20,expected=before[i]+((occluded?.24:1)-before[i])*Math.min(1,.02*12);assert.equal(o.materials[0].opacity,expected);assert.equal(o.materials[0].depthWrite,expected>.97);}
 }
});

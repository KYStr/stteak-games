import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../../../public/games/hollow-crown/vendor/three.module.js';
import {prepareActorMatrices,updateActorMatrices} from '../../../public/games/hollow-crown/actor-matrices.js';
import {advanceActorMixer} from '../../../public/games/hollow-crown/animation-clock.js';
function rig(){const root=new T.Group(),bone=new T.Bone(),child=new T.Bone(),mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());bone.name='bone';root.add(bone);bone.add(child);child.add(mesh);root.position.set(1,-2,3);root.rotation.set(.3,.6,-.2);root.scale.set(-2,.7,1.3);bone.position.set(.2,.5,-.7);bone.rotation.set(.8,-.4,.1);child.scale.set(.2,1.7,-.4);mesh.position.set(1,2,3);return root;}
function nodes(root){const list=[];root.traverse(n=>list.push(n));return list;}
test('shared mixer delta preserves advancing bone tracks, loop events and signed-zero calls',()=>{
 const clock=new Float64Array(5),pairs=Array.from({length:4},()=>{
  const root=rig(),reference=root.clone(true),clip=new T.AnimationClip('idle',.2,[new T.NumberKeyframeTrack('bone.position[x]',[0,.2],[.2,2])]),actual=new T.AnimationMixer(root),expected=new T.AnimationMixer(reference),events=[],referenceEvents=[];
  actual.clipAction(clip).play();expected.clipAction(clip).play();actual.addEventListener('loop',e=>events.push(e.loopDelta));expected.addEventListener('loop',e=>referenceEvents.push(e.loopDelta));
  return {root,reference,actual,expected,events,referenceEvents};
 });
 for(let i=0;i<200;i++){
  clock[4]=[.016,.02,0,-0,.0137,.05][i%6];
  for(const pair of pairs){advanceActorMixer(pair.actual,clock);pair.expected.update(clock[4]);assert.equal(pair.actual.time,pair.expected.time);assert.deepEqual(pair.root.getObjectByName('bone').position.toArray(),pair.reference.getObjectByName('bone').position.toArray());assert.deepEqual(pair.events,pair.referenceEvents);}
 }
 const observed=[];for(const dt of [0,-0,-0,0]){clock[4]=dt;advanceActorMixer({update(value){observed.push(value);}},clock);}assert.deepEqual(observed,[0,-0,-0,0]);
});
test('owned scalar rig matrices exactly match Three for hierarchy, signed scales and animated bones',()=>{
 const root=rig(),reference=root.clone(true),actual=nodes(root),expected=nodes(reference),records=prepareActorMatrices(root),storage=actual.map(n=>n.matrixWorld.elements);
 const clip=new T.AnimationClip('moving',1,[new T.NumberKeyframeTrack('bone.position[x]',[0,.5,1],[.2,1.1,-.3])]);const a=new T.AnimationMixer(root),b=new T.AnimationMixer(reference);a.clipAction(clip).play();b.clipAction(clip).play();
 for(let frame=0;frame<100;frame++){a.update(.016);b.update(.016);root.rotation.set(.3,frame*.01,-.2);reference.rotation.set(.3,frame*.01,-.2);updateActorMatrices(records);reference.updateMatrixWorld(true);for(let i=0;i<actual.length;i++){assert.equal(actual[i].matrixWorld.elements,storage[i]);assert.deepEqual([...actual[i].matrix.elements],expected[i].matrix.elements);assert.deepEqual([...actual[i].matrixWorld.elements],expected[i].matrixWorld.elements);assert.equal(actual[i].matrixWorldNeedsUpdate,false);}}
});
test('scalar rig matrices preserve external parents and manual local/world matrix ownership',()=>{
 const parent=new T.Group();parent.position.set(7,2,-1);parent.rotation.set(.2,.1,.4);parent.updateMatrixWorld(true);const root=rig();parent.add(root);const reference=root.clone(true),parent2=parent.clone(false);parent2.add(reference);
 root.children[0].matrixAutoUpdate=reference.children[0].matrixAutoUpdate=false;root.children[0].matrix.makeScale(3,2,1);reference.children[0].matrix.copy(root.children[0].matrix);
 root.children[0].children[0].matrixWorldAutoUpdate=reference.children[0].children[0].matrixWorldAutoUpdate=false;root.children[0].children[0].matrixWorld.makeTranslation(4,5,6);reference.children[0].children[0].matrixWorld.copy(root.children[0].children[0].matrixWorld);
 const records=prepareActorMatrices(root);updateActorMatrices(records);reference.updateMatrixWorld(true);const a=nodes(root),b=nodes(reference);for(let i=0;i<a.length;i++)assert.deepEqual([...a[i].matrixWorld.elements],b[i].matrixWorld.elements);
});

test('owned numeric transforms preserve Three methods, synchronization and clone values',async()=>{
 const {ownTransforms}=await import('../../../public/games/hollow-crown/actor-matrices.js');const object=ownTransforms(new T.Object3D());object.position.set(1.25,-0,4);object.scale.set(.5,2,-1);object.rotation.set(.3,-.7,1.1);
 const expected=new T.Object3D();expected.position.copy(object.position);expected.scale.copy(object.scale);expected.rotation.set(.3,-.7,1.1);object.updateMatrixWorld(true);expected.updateMatrixWorld(true);assert.deepEqual(object.matrixWorld.elements,expected.matrixWorld.elements);assert.deepEqual(object.position.clone().toArray(),expected.position.toArray());
 object.quaternion.setFromAxisAngle(new T.Vector3(0,1,0),.6);expected.quaternion.setFromAxisAngle(new T.Vector3(0,1,0),.6);assert.deepEqual(object.rotation.toArray(),expected.rotation.toArray());assert.equal(ownTransforms(object),object);
});
test('scalar Euler writes and orientation copies exactly match Three including gimbal and signed zeros',async()=>{
 const {ownTransforms,setEulerAxis,copyOrientation}=await import('../../../public/games/hollow-crown/actor-matrices.js');const values=new Float64Array(1);
 for(const order of ['XYZ','YXZ','ZXY','ZYX','YZX','XZY'])for(const axis of [0,1,2])for(const value of [-0,0,.3,-2.7,Math.PI/2,Math.PI,7.2]){
  const a=ownTransforms(new T.Object3D()),b=new T.Object3D();a.rotation.set(.2,-.4,.7,order);b.rotation.set(.2,-.4,.7,order);values[0]=value;setEulerAxis(a,axis,values,0);b.rotation[['x','y','z'][axis]]=value;assert.deepEqual(a.rotation.toArray(),b.rotation.toArray());assert.deepEqual(a.quaternion.toArray(),b.quaternion.toArray());
  const source=ownTransforms(new T.Object3D());source.quaternion.copy(a.quaternion);const target=ownTransforms(new T.Object3D()),reference=new T.Object3D();copyOrientation(target,source);if(!reference.quaternion.equals(source.quaternion))reference.quaternion.copy(source.quaternion);assert.deepEqual(target.quaternion.toArray(),reference.quaternion.toArray());assert.deepEqual(target.rotation.toArray(),reference.rotation.toArray());
 }
});
test('scalar camera lookAt and cached health orientation exactly match pinned Three',async()=>{
 const {ownTransforms,lookAtCamera,copyOrientation}=await import('../../../public/games/hollow-crown/actor-matrices.js');const camera=ownTransforms(new T.OrthographicCamera()),reference=new T.OrthographicCamera(),work=new Float64Array(17),health=ownTransforms(new T.Group()),expectedHealth=new T.Group();
 for(let i=0;i<100;i++){
  const x=Math.sin(i*.31)*3,z=Math.cos(i*.23)*2,target=new T.Vector3(x+(i%3?0:1),i%5*.2,z);camera.position.set(x,14+i*.09,z+22);reference.position.copy(camera.position);lookAtCamera(camera,target,work);reference.lookAt(target);camera.updateMatrixWorld();reference.updateMatrixWorld();assert.deepEqual(camera.quaternion.toArray(),reference.quaternion.toArray());assert.deepEqual(camera.rotation.toArray(),reference.rotation.toArray());assert.deepEqual(camera.matrixWorld.elements,reference.matrixWorld.elements);assert.deepEqual(camera.matrixWorldInverse.elements,reference.matrixWorldInverse.elements);
  copyOrientation(health,camera,work);if(!expectedHealth.quaternion.equals(reference.quaternion))expectedHealth.quaternion.copy(reference.quaternion);assert.deepEqual(health.quaternion.toArray(),expectedHealth.quaternion.toArray());assert.deepEqual(health.rotation.toArray(),expectedHealth.rotation.toArray());
 }
 // Degenerate/parallel axes and a non-default up vector use the full general path.
 for(const position of [new T.Vector3(),new T.Vector3(0,3,0)]){camera.position.copy(position);reference.position.copy(position);lookAtCamera(camera,new T.Vector3(),work);reference.lookAt(new T.Vector3());assert.deepEqual(camera.quaternion.toArray(),reference.quaternion.toArray());}
 camera.up.set(1,0,0);reference.up.copy(camera.up);lookAtCamera(camera,new T.Vector3(1,2,3),work);reference.lookAt(new T.Vector3(1,2,3));assert.deepEqual(camera.quaternion.toArray(),reference.quaternion.toArray());
});

test('scalar particle Euler/matrix writes preserve all populated instance values',async()=>{
 const {setEuler}=await import('../../../public/games/hollow-crown/actor-matrices.js'),dummy=new T.Object3D(),reference=new T.Object3D(),records=prepareActorMatrices(dummy),work=new Float64Array(3),actual=new Float32Array(38*16),expected=new T.InstancedMesh(new T.OctahedronGeometry(.035),new T.MeshBasicMaterial(),38);
 for(const time of [0,.016,1234.567])for(let i=0;i<38;i++){
  const x=Math.sin(i*5.31)*10+Math.sin(time*.25+i)*.3,y=((time*.18+i*.39)%4)+.3,z=Math.cos(i*8.77)*10,size=.5+(i%4)*.3;
  dummy.position.set(x,y,z);reference.position.set(x,y,z);dummy.scale.setScalar(size);reference.scale.setScalar(size);work[0]=i+time*.2;work[1]=i;work[2]=i;setEuler(dummy,work,0);reference.rotation.set(work[0],work[1],work[2]);updateActorMatrices(records);reference.updateMatrix();for(let k=0;k<16;k++)actual[i*16+k]=dummy.matrix.elements[k];expected.setMatrixAt(i,reference.matrix);
 }
 assert.deepEqual(actual,expected.instanceMatrix.array);expected.geometry.dispose();expected.material.dispose();expected.dispose();
});

test('mixer bindings created before numeric ownership keep bone tracks advancing',()=>{
 const root=rig(),reference=root.clone(true),clip=new T.AnimationClip('bound-before-owning',1,[new T.NumberKeyframeTrack('bone.position[x]',[0,1],[.2,2]),new T.QuaternionKeyframeTrack('bone.quaternion',[0,1],[0,0,0,1,Math.sin(.3),0,0,Math.cos(.3)])]),a=new T.AnimationMixer(root),b=new T.AnimationMixer(reference),action=a.clipAction(clip),other=b.clipAction(clip),records=prepareActorMatrices(root);
 action.play();other.play();for(let i=0;i<100;i++){a.update(.013);b.update(.013);updateActorMatrices(records);reference.updateMatrixWorld(true);assert.equal(a.time,b.time);assert.deepEqual(root.getObjectByName('bone').position.toArray(),reference.getObjectByName('bone').position.toArray());assert.deepEqual(root.getObjectByName('bone').quaternion.toArray(),reference.getObjectByName('bone').quaternion.toArray());assert.deepEqual([...root.children[0].matrixWorld.elements],reference.children[0].matrixWorld.elements);}
});

test('typed orientation copies use only persistent slots on the cached frame path',async()=>{
 const {ownTransforms,lookAtCamera,copyOrientationSlots}=await import('../../../public/games/hollow-crown/actor-matrices.js');
 const source=ownTransforms(new T.OrthographicCamera()),target=ownTransforms(new T.Group()),work=new Float64Array(17);source.position.set(0,23,22);lookAtCamera(source,new T.Vector3(),work);
 const q=target.quaternion.values,e=target.rotation.values,s=source.quaternion.values;
 for(const object of [source.quaternion,target.quaternion,target.rotation])for(const key of ['_x','_y','_z'])Object.defineProperty(object,key,{get(){throw Error('frame used numeric object accessor');},set(){throw Error('frame used numeric object setter');}});
 for(let i=0;i<100;i++)copyOrientationSlots(q,e,s,work);
 assert.deepEqual([...q],[...s]);assert.deepEqual([...e],[work[13],work[14],work[15]]);
});

test('typed camera matrices preserve all world, inverse and projection elements',async()=>{
 const {prepareCameraMatrices,lookAtCamera}=await import('../../../public/games/hollow-crown/actor-matrices.js'),actual=prepareCameraMatrices(new T.OrthographicCamera(-15,15,10,-10,.1,100)),expected=new T.OrthographicCamera(-15,15,10,-10,.1,100),work=new Float64Array(17);
 const names=['matrix','matrixWorld','matrixWorldInverse','projectionMatrix','projectionMatrixInverse'],arrays=names.map(name=>actual[name].elements);
 for(let i=0;i<40;i++){const target=new T.Vector3(i*.03,0,-i*.01);actual.position.set(1+i*.1,23+i*.02,22);expected.position.copy(actual.position);lookAtCamera(actual,target,work);expected.lookAt(target);actual.zoom=expected.zoom=1.18+i*.001;actual.updateProjectionMatrix();expected.updateProjectionMatrix();actual.updateMatrixWorld();expected.updateMatrixWorld();for(let j=0;j<names.length;j++){assert.equal(actual[names[j]].elements,arrays[j]);assert.ok(arrays[j] instanceof Float64Array);assert.deepEqual([...arrays[j]],expected[names[j]].elements);}}
});

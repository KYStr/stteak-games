import test from 'node:test';
import assert from 'node:assert/strict';
import {Matrix4,Euler} from '../../../games/neon-drift/node_modules/three/build/three.module.js';
import {writeEulerRotation} from '../../../games/neon-drift/src/transform.js';
test('retained player/steering matrices match Three XYZ rotation and preserve mount translation',()=>{
  for(const x of [-2,-.1,0,.07,Math.PI])for(const y of [-3,-.38,0,1.25])for(const z of [-.075,0,.075]){
    const expected=new Matrix4().makeRotationFromEuler(new Euler(x,y,z,'XYZ')),actual=new Matrix4(),angles=Float64Array.of(99,x,y,z);
    actual.elements[12]=1.75;actual.elements[13]=.35;actual.elements[14]=-1.3;writeEulerRotation(actual.elements,angles,1);
    const typed=Float64Array.from(actual.elements);writeEulerRotation(typed,angles,1);assert.deepEqual(Array.from(typed),actual.elements);
    for(const i of [0,1,2,4,5,6,8,9,10])assert.ok(Math.abs(expected.elements[i]-actual.elements[i])<1e-12,`${i}: ${x},${y},${z}`);
    assert.deepEqual(actual.elements.slice(12),[1.75,.35,-1.3,1]);
  }
});

import * as THREE from '../../../games/neon-drift/node_modules/three/build/three.module.js';
import {GLTFLoader} from '../../../games/neon-drift/node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import {readFile} from 'node:fs/promises';
import {prepareVehicleMatrices,writeGhostMatrices} from '../../../games/neon-drift/src/transform.js';
import {GHOST_VALUE as G} from '../../../games/neon-drift/src/physics.js';
import {makeVehicle} from '../../../assets/games/neon-drift/sources/models.js';
test('ghost fallback and loaded replacement keep mount translations and match Three world matrices',async()=>{
  const anchor=new THREE.Group();anchor.matrix.elements=Float64Array.from(anchor.matrix.elements);
  const n=new Float64Array(9),angles=new Float64Array(9),spin=Float64Array.of(-7.25);
  for(const id of ['comet','stinger','phantom']){
    const text=await readFile(new URL(`../../../public/games/neon-drift/assets/models/${id}.gltf`,import.meta.url),'utf8');
    const previousProgress=globalThis.ProgressEvent;
    globalThis.ProgressEvent??=class extends Event{constructor(type,props){super(type);Object.assign(this,props);}};
    let loaded;try{loaded=(await new GLTFLoader().parseAsync(text,'')).scene;}finally{if(previousProgress===undefined)delete globalThis.ProgressEvent;}
    for(const model of [makeVehicle(THREE,id),loaded]){
      anchor.clear();anchor.add(model);model.userData.wheels=[];model.traverse(o=>{if(o.name.startsWith('wheel-'))model.userData.wheels.push(o);});
      model.updateMatrixWorld(true);prepareVehicleMatrices(model);
      assert.equal(model.userData.wheels.length,4);assert.equal(model.userData.frontWheels.filter(Boolean).length,2);assert.ok(model.matrix.elements instanceof Float64Array);
      const mounts=model.userData.wheels.map(w=>Array.from(w.matrix.elements).slice(12,15));
      for(const [x,y,z,heading,pitch] of [[1.25,2,-3,.7,.2],[-45,0,22,-2.5,-.15],[0,3,0,Math.PI,0]]){
        n[G.x]=x;n[G.y]=y;n[G.z]=z;n[G.heading]=heading;n[G.pitch]=pitch;
        writeGhostMatrices(anchor,model,n,spin,0,angles);anchor.updateMatrixWorld(true);
        const expectedAnchor=new THREE.Matrix4().compose(new THREE.Vector3(x,y+.025,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,heading,0)),new THREE.Vector3(1,1,1));
        const expectedModel=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-pitch,0,0));
        const nearMatrix=(a,b)=>a.elements.forEach((v,i)=>assert.ok(Math.abs(v-b.elements[i])<1e-10,`matrix ${i}`));
        nearMatrix(anchor.matrixWorld,expectedAnchor);nearMatrix(model.matrixWorld,expectedAnchor.clone().multiply(expectedModel));
        for(let i=0;i<model.userData.wheels.length;i++){
          const wheel=model.userData.wheels[i];assert.ok(wheel.matrix.elements instanceof Float64Array);assert.deepEqual(Array.from(wheel.matrix.elements).slice(12,15),mounts[i]);
          const expectedWheel=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(spin[0],0,0));expectedWheel.setPosition(...mounts[i]);nearMatrix(wheel.matrixWorld,expectedAnchor.clone().multiply(expectedModel).multiply(expectedWheel));
        }
      }
    }
  }
});

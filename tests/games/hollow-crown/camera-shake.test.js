import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../../public/games/hollow-crown/vendor/three.module.js';
import {SceneView} from '../../../public/games/hollow-crown/scene.js';
import {ownVector} from '../../../public/games/hollow-crown/actor-matrices.js';
import {prepareCameraShake} from '../../../public/games/hollow-crown/camera-shake.js';
function referenceUpdate(shake,dt,enabled){
 shake.offset.set(0,0,0);if(shake.age>=shake.duration&&dt>=0){shake.age=shake.duration;shake.strength=0;return;}if(!enabled){shake.age=shake.duration;shake.strength=0;return;}shake.age=Math.min(shake.duration,shake.age+dt);if(shake.age>=shake.duration){shake.strength=0;return;}
 const amplitude=shake.strength*(1-shake.age/shake.duration)**2,x=Math.sin(shake.age*83+1.1)*amplitude,z=Math.cos(shake.age*71+.4)*amplitude*.6,length=Math.sqrt(x*x+z*z),reciprocal=1/(length||1),limited=length<.09?length:.09;shake.offset.set(x*reciprocal*limited,0,z*reciprocal*limited);
}
test('typed camera shake preserves queue envelopes, disabling, backwards clocks and settled state exactly',()=>{
 const shake=prepareCameraShake({age:.18,duration:.18,strength:0,offset:ownVector(new T.Vector3())}),reference={age:.18,duration:.18,strength:0,offset:new T.Vector3()},view=Object.assign(Object.create(SceneView.prototype),{cameraShake:shake,motionWork:new Float64Array(16)}),clock=new Float64Array(5),storage=shake.values;
 for(let frame=0;frame<150;frame++){
  if(frame%11===0){const strength=frame%22?.065:.04,remaining=Math.max(0,1-reference.age/reference.duration);reference.strength=Math.min(.085,Math.max(strength,reference.strength*remaining*remaining));reference.age=0;view.queueCameraShake(frame%22?'parry':'hit');}
  const dt=frame%19===0?-.001:frame%7===0?.1:.016,enabled=frame%17!==0;clock[4]=dt;view.updateCameraShake(clock,enabled);referenceUpdate(reference,dt,enabled);assert.equal(shake.values,storage);assert.ok(Object.is(shake.age,reference.age));assert.ok(Object.is(shake.strength,reference.strength));assert.deepEqual(shake.offset.toArray(),reference.offset.toArray());
 }
});
test('ordinary camera shake updates bypass numeric object accessors and keep buffers owner-local',()=>{
 const make=()=>prepareCameraShake({age:0,duration:.18,strength:.04,offset:ownVector(new T.Vector3())}),shake=make(),other=make(),view=Object.assign(Object.create(SceneView.prototype),{cameraShake:shake,motionWork:new Float64Array(16)}),clock=new Float64Array(5);clock[4]=.016;
 for(const key of ['age','duration','strength'])Object.defineProperty(shake,key,{get(){throw Error('numeric field read');},set(){throw Error('numeric field write');}});
 for(let i=0;i<30;i++)view.updateCameraShake(clock,true);assert.equal(shake.values[0],.18);assert.equal(shake.values[2],0);assert.equal(other.values[0],0);assert.notEqual(shake.values,other.values);
});

test('settled shake uses prepared storage, avoids clock scratch and skips positive zero writes',()=>{
 const shake=prepareCameraShake({age:.18,duration:.18,strength:0,offset:ownVector(new T.Vector3())}),view=Object.assign(Object.create(SceneView.prototype),{cameraShake:shake,motionWork:new Float64Array(16)}),clock=new Float64Array([0,0,0,0,.016]);
 view.updateCameraShake(clock,true);let writes=0;
 view.shakeOffset=new Proxy(shake.offset.values,{set(target,key,value){writes++;target[key]=value;return true;}});
 Object.defineProperty(view,'cameraShake',{get(){throw Error('idle owner boundary');}});Object.defineProperty(view,'motionWork',{get(){throw Error('idle scratch boundary');}});
 for(let i=0;i<100;i++)view.updateCameraShake(clock,true);assert.equal(writes,0);
 view.shakeOffset[0]=-0;writes=0;view.updateCameraShake(clock,true);assert.equal(writes,1);assert.ok(Object.is(view.shakeOffset[0],0));
});

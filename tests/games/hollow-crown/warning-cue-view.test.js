import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../../../public/games/hollow-crown/vendor/three.module.js';import {WarningCueView,projectCueBox} from '../../../public/games/hollow-crown/warning-cue-view.js';
function fixture(){const renderer={sortObjects:true,xr:{enabled:false},getRenderTarget:()=>null},scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.1,100);camera.position.set(0,10,10);camera.lookAt(0,0,0);camera.updateMatrixWorld();const material=new T.MeshBasicMaterial({transparent:true,opacity:.3,depthTest:false}),geometry=new T.BoxGeometry(.5,.01,.5),fill=new T.Mesh(geometry,material),outline=new T.LineSegments(new T.EdgesGeometry(geometry),material),ticks=new T.InstancedMesh(geometry,material,16),group=new T.Group();for(const [i,p]of[fill,outline,ticks].entries()){p.renderOrder=10+i;group.add(p);}for(let i=0;i<16;i++)ticks.setMatrixAt(i,new T.Matrix4());scene.add(group);scene.updateMatrixWorld(true);const record={group,shape:'cone',cueKind:'windup'},view=new WarningCueView(renderer,scene,camera);view.attach(record,fill,outline,ticks);const submit=()=>{for(const p of[fill,outline,ticks])p.onAfterRender(renderer,scene,camera,p.geometry,p.material);};return{view,record,submit};}
test('reused warning scratch requires the current numeric generation and a full render receipt',()=>{const {view,record,submit}=fixture();const first=view.begin(record,true);submit();const result=view.finish(first,[]);assert.equal(result.kind,'windup');const second=view.begin(record,true);submit();const again=view.finish(second,[]);assert.equal(again,result);assert.notEqual(first,second);const third=view.begin(record,true);submit();assert.equal(view.finish(first,[]),null);assert.equal(view.finish(third,[]),null);});
test('reentrant begin and incomplete render receipt cannot resurrect an old warning',()=>{const {view,record}=fixture();const first=view.begin(record,true);assert.equal(view.begin(record,true),null);assert.equal(view.finish(first,[]),null);const next=view.begin(record,true);assert.equal(view.finish(next,[]),null);});
test('projection accepts caller-owned output and point storage without changing geometry',()=>{const box=new T.Box3(new T.Vector3(-1,-1,-1),new T.Vector3(1,1,1)),matrix=new T.Matrix4(),camera=new T.OrthographicCamera(-5,5,5,-5,.1,100);camera.position.set(0,10,10);camera.lookAt(0,0,0);camera.updateMatrixWorld();const out={},point=new T.Vector3();assert.equal(projectCueBox(box,matrix,camera,out,point),out);assert.ok(out.right>out.left);assert.equal(box.min.x,-1);});

test('invalidation releases queued scene objects from a conservatively rejected traversal',()=>{const {view}=fixture();view.stack.push(new T.Group(),new T.Mesh());view.invalidate();assert.ok(view.stack.every(value=>value===null));assert.equal(view.receipt.record,null);});

// Independent legacy Vector3 oracle: compare all corner extrema and failure state.
function legacyProjection(box,model,camera,out,point){
 if(!box||box.isEmpty()||![model,camera.matrixWorldInverse,camera.projectionMatrix].every(m=>m.elements.every(Number.isFinite))||!camera.isOrthographicCamera)return null;
 out.left=Infinity;out.right=-Infinity;out.top=Infinity;out.bottom=-Infinity;
 for(let i=0;i<8;i++){
  point.set(i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z).applyMatrix4(model).project(camera);
  const x=point.x,y=-point.y,z=point.z;if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)||z<=-1||z>=1)return null;
  out.left=Math.min(out.left,x);out.right=Math.max(out.right,x);out.top=Math.min(out.top,y);out.bottom=Math.max(out.bottom,y);
 }
 return out.right>out.left&&out.bottom>out.top?out:null;
}
test('typed projection matches legacy sequential projection for every transformed corner and rejection',async()=>{
 const {projectCueBounds}=await import('../../../public/games/hollow-crown/warning-cue-view.js');
 const camera=new T.OrthographicCamera(-5,5,5,-5,.1,100);camera.position.set(0,10,10);camera.lookAt(0,0,0);camera.updateMatrixWorld();
 const boxes=[new T.Box3(new T.Vector3(-1,-2,-3),new T.Vector3(2,3,4)),new T.Box3(new T.Vector3(0,0,0),new T.Vector3(0,0,0)),new T.Box3(new T.Vector3(-0,-0,-0),new T.Vector3(0,0,0))];
 const matrices=[new T.Matrix4(),new T.Matrix4().makeTranslation(2,-1,3),new T.Matrix4().makeRotationFromEuler(new T.Euler(.3,-.8,1.2)),new T.Matrix4().compose(new T.Vector3(1,2,-1),new T.Quaternion().setFromEuler(new T.Euler(.4,.9,-.2)),new T.Vector3(-2,.3,1.7)),new T.Matrix4().makeTranslation(0,1000,0)];
 const invalid=new T.Matrix4();invalid.elements[6]=NaN;matrices.push(invalid);const infinity=new T.Matrix4();infinity.elements[15]=Infinity;matrices.push(infinity);
 for(const box of boxes)for(const model of matrices){
  const expected={left:7,right:8,top:9,bottom:10},actual={...expected},point=new T.Vector3(),work=new Float64Array(3),out=new Float64Array([7,8,9,10]);
  const reference=legacyProjection(box,model,camera,expected,point),okay=projectCueBounds(box,model,camera,out,work);
  assert.equal(okay,!!reference);assert.deepEqual([...out],[expected.left,expected.right,expected.top,expected.bottom]);assert.equal(!!projectCueBox(box,model,camera,actual),!!reference);assert.deepEqual(actual,expected);
 }
 // Exact strict near/far planes, partial extrema, and horizontal screen edge contact.
 const c=new T.OrthographicCamera(-1,1,1,-1,0,2);c.updateMatrixWorld();
 for(const z of [0,-2,-1]){const box=new T.Box3(new T.Vector3(-1,-.2,z),new T.Vector3(1,.2,z));const out=new Float64Array(4);assert.equal(projectCueBounds(box,new T.Matrix4(),c,out,new Float64Array(3)),z===-1);if(z===-1){assert.equal(out[0],-1);assert.equal(out[1],1);}}
});
test('screen-edge contact and invalidated receipts suppress a formerly valid cue',()=>{
 const {view,record,submit}=fixture();const token=view.begin(record,true);submit();view.invalidate();assert.equal(view.finish(token,[]),null);
 record.group.position.x=20;record.group.updateMatrixWorld(true);const edge=view.begin(record,true);submit();assert.equal(view.finish(edge,[]),null);
});

test('health-back edge contact is conservatively suppressed while a separated back is accepted',()=>{
 const {view,record,submit}=fixture(),back=new T.Mesh(new T.BoxGeometry(.5,.01,.5),new T.MeshBasicMaterial({transparent:true,opacity:.5}));back.renderOrder=30;back.position.x=.5;view.scene.add(back);view.scene.updateMatrixWorld(true);
 let token=view.begin(record,true);submit();assert.equal(view.finish(token,[back]),null);
 back.position.x=.51;view.scene.updateMatrixWorld(true);token=view.begin(record,true);submit();assert.equal(view.finish(token,[back])?.kind,'windup');
});

test('every submitted frame still rejects changed ownership, geometry, order and material',()=>{
 const mutations=[
  f=>{f.record.cue.parts[0].geometry.attributes.position.needsUpdate=true;},
  f=>{f.record.cue.parts[2].instanceMatrix.needsUpdate=true;},
  f=>{f.record.cue.parts[1].matrix.elements[12]=.01;},
  f=>{f.record.cue.parts[0].renderOrder=11;},
  f=>{f.record.cue.parts[0].material=[f.record.cue.parts[0].material];},
  f=>{f.record.group.add(new T.Group());},
  f=>{f.view.renderer.sortObjects=false;},
  f=>{f.view.renderer.getRenderTarget=()=>({});},
  f=>{f.view.renderer.xr.enabled=true;},
 ];
 for(const mutate of mutations){const f=fixture();let token=f.view.begin(f.record,true);f.submit();assert.equal(f.view.finish(token)?.kind,'windup');mutate(f);token=f.view.begin(f.record,true);f.submit();assert.equal(f.view.finish(token),null);}
});
test('late unknown transparent objects are rechecked when opacity changes in the next frame',()=>{
 const f=fixture(),object=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial({transparent:true,opacity:0}));object.renderOrder=30;f.view.scene.add(object);f.view.scene.updateMatrixWorld(true);
 let token=f.view.begin(f.record,true);f.submit();assert.equal(f.view.finish(token)?.kind,'windup');object.material.opacity=.5;
 token=f.view.begin(f.record,true);f.submit();assert.equal(f.view.finish(token),null);
});

import {ownTypedNumericFields} from '../../../public/games/hollow-crown/numeric-fields.js';
test('typed warning opacity uses current public type, range and descriptor regardless of slot order',()=>{
 for(const keys of [['opacity'],['roughness','opacity']]){
  const f=fixture(),m=f.record.cue.parts[0].material;m.roughness=.7;ownTypedNumericFields(m,keys);
  for(const value of [.3,undefined,null,'0.3',NaN,Infinity,.05,1.1]){m.opacity=value;const token=f.view.begin(f.record,true);f.submit();assert.equal(f.view.finish(token)?.kind??null,value===.3?'windup':null,String(value));}
  Object.defineProperty(m,'opacity',{value:undefined,configurable:true});const token=f.view.begin(f.record,true);f.submit();assert.equal(f.view.finish(token),null);
 }
});
test('typed late transparent blocker rejects invalid current opacity before skipping zero',()=>{
 for(const keys of [['opacity'],['roughness','opacity']]){
  const f=fixture(),m=new T.MeshBasicMaterial({transparent:true,opacity:0}),back=new T.Mesh(new T.BoxGeometry(),m);m.roughness=0;ownTypedNumericFields(m,keys);back.renderOrder=30;f.view.scene.add(back);f.view.scene.updateMatrixWorld(true);
  for(const value of [0,.3,undefined,null,'0',NaN,Infinity,.05,1.1]){m.opacity=value;const token=f.view.begin(f.record,true);f.submit();assert.equal(f.view.finish(token)?.kind??null,value===0?'windup':null,String(value));}
  Object.defineProperty(m,'opacity',{value:null,configurable:true});const token=f.view.begin(f.record,true);f.submit();assert.equal(f.view.finish(token),null);
 }
});

test('separated typed health back validates opacity before geometry acceptance',()=>{
 const f=fixture(),material=new T.MeshBasicMaterial({transparent:true,opacity:.3}),back=new T.Mesh(new T.BoxGeometry(.5,.01,.5),material);material.roughness=0;ownTypedNumericFields(material,['roughness','opacity']);back.renderOrder=30;back.position.x=.51;f.view.scene.add(back);f.view.scene.updateMatrixWorld(true);
 for(const value of [.3,0,undefined,null,'0.3',NaN,Infinity,.05,1.1]){material.opacity=value;const token=f.view.begin(f.record,true);f.submit();assert.equal(f.view.finish(token,[back])?.kind??null,value===.3||value===0?'windup':null,String(value));}
});

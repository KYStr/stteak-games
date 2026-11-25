import test from 'node:test';
import assert from 'node:assert/strict';
import {createInput,getControlsNumericView,CONTROL_VALUE as C} from '../../../games/neon-drift/src/input.js';

function fixture({dialog=false,editable=false}={}){
  const listeners=new Map(),old={};
  const element={addEventListener(name,fn){listeners.set(name,fn);},removeEventListener(){}};
  for(const key of ['window','document','matchMedia'])old[key]=globalThis[key];
  globalThis.window=element;
  globalThis.document={...element,querySelector:()=>dialog?{}:null,querySelectorAll:()=>[]};
  globalThis.matchMedia=()=>({matches:false});
  let pauses=0,prevented=0;
  const input=createInput({onPause:()=>pauses++,onReset(){},onGesture(){}});
  return {input,send(repeat){listeners.get('keydown')({code:'Escape',repeat,target:{closest:()=>editable?{}:null},preventDefault(){prevented++;}});},get pauses(){return pauses;},get prevented(){return prevented;},close(){input.dispose();for(const key of Object.keys(old)){if(old[key]===undefined)delete globalThis[key];else globalThis[key]=old[key];}}};
}
for(const target of [{dialog:true},{editable:true},{dialog:true,editable:true}])test(`repeated Escape is consumed before target/dialog guards ${JSON.stringify(target)}`,()=>{
  const f=fixture(target);try{f.send(true);assert.equal(f.prevented,1);assert.equal(f.pauses,0);f.send(false);assert.equal(f.prevented,1);assert.equal(f.pauses,0);}finally{f.close();}
});
test('distinct Escape presses retain their own pause actions',()=>{
  const f=fixture();try{f.send(false);f.send(true);f.send(false);assert.equal(f.pauses,2);assert.equal(f.prevented,1);}finally{f.close();}
});

test('control numeric storage retains one view with the existing enumerable number interface',()=>{
  const f=fixture();try{const controls=f.input.sample(),view=getControlsNumericView(controls);assert.ok(view instanceof Float64Array);assert.equal(view,getControlsNumericView(controls));controls.throttle=.375;controls.brake=.125;controls.steer=-.123456789;assert.equal(view[C.throttle],.375);assert.equal(view[C.brake],.125);assert.equal(view[C.steer],-.123456789);assert.deepEqual(JSON.parse(JSON.stringify(controls)),{throttle:.375,brake:.125,steer:-.123456789,handbrake:false});assert.equal(f.input.sample(),controls);}finally{f.close();}
});

test('retained device sampling matches deadzone, validation, keyboard priority and synchronous edges',()=>{
  const originals=Object.fromEntries(['window','document','navigator','matchMedia'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)])),listeners=new Map();
  let changes=0,input;
  const pad={connected:true,mapping:'standard',axes:[0],buttons:Array.from({length:10},()=>({value:0,pressed:false}))};
  const eventTarget={addEventListener(k,v){listeners.set(k,v);},removeEventListener(){}};
  try{
    Object.defineProperties(globalThis,{window:{configurable:true,value:eventTarget},document:{configurable:true,value:{...eventTarget,querySelector:()=>null,querySelectorAll:()=>[]}},navigator:{configurable:true,value:{getGamepads:()=>[pad]}},matchMedia:{configurable:true,value:()=>({matches:false})}});
    input=createInput({onChange:c=>{changes++;assert.equal(c,input.controls);},onPause(){},onReset(){},onGesture(){}});input.setEnabled(true);
    const stable=input.controls;
    for(const axis of [-2,-1,-.5,-.14,0,.14,.5,1,2,NaN,Infinity,-Infinity,'0.7',null,undefined]){
      pad.axes[0]=axis;pad.buttons[7].value=.8;pad.buttons[6].value=.4;
      input.pollGamepad();assert.equal(input.controls,stable);assert.equal(stable.steer,axis===-.14?0:gamepadExpected(axis));assert.equal(stable.throttle,.8);assert.equal(stable.brake,.4);
      const count=changes;assert.equal(input.sample(),stable);assert.equal(changes,count);
    }
    for(const value of [-1,NaN,Infinity,-Infinity,'0.8',null,undefined]){pad.buttons[7].value=pad.buttons[6].value=value;input.pollGamepad();assert.equal(stable.throttle,0);assert.equal(stable.brake,0);}
    pad.axes[0]=.8;pad.buttons[7].value=.2;pad.buttons[6].value=.7;input.pollGamepad();
    const key=(type,code)=>listeners.get(type)({code,repeat:false,target:{closest:()=>null},preventDefault(){}});
    key('keydown','KeyA');assert.equal(stable.steer,-1);key('keydown','KeyD');assert.equal(stable.steer,0);
    key('keydown','KeyW');key('keydown','KeyS');assert.equal(stable.throttle,1);assert.equal(stable.brake,1);
    const before=changes;key('keydown','Space');assert.equal(stable.handbrake,true);assert.equal(changes,before+1);
    input.setEnabled(false);assert.deepEqual({...stable},{throttle:0,brake:0,steer:0,handbrake:false});
    input.pollGamepad();assert.deepEqual({...stable},{throttle:0,brake:0,steer:0,handbrake:false});
  }finally{input?.dispose();for(const [k,d] of Object.entries(originals)){if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k];}}
});
function gamepadExpected(value){if(!Number.isFinite(value)||Math.abs(value)<=.14)return 0;return Math.sign(value)*Math.min(1,(Math.abs(value)-.14)/.86);}

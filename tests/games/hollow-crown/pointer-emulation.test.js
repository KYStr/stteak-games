import test from 'node:test';
import assert from 'node:assert/strict';
import {pointerEmulation} from '../../hollow-crown/pointer-emulation.mjs';

test('touch and mouse emulation stays on its own target and clears native overrides',async()=>{
 const histories=[[],[]],states=[{},{}];
 const page=index=>({context:()=>({newCDPSession:async()=>({
  async send(method,params){histories[index].push({method,params});states[index][method]=params;},
  async detach(){histories[index].push({method:'detach'});}
 })})});
 const touch=await pointerEmulation(page(0),true),mouse=await pointerEmulation(page(1),false);
 const native='Emulation.setTouchEmulationEnabled';
 assert.deepEqual(states[0][native],{enabled:true,maxTouchPoints:1});assert.deepEqual(states[1][native],{enabled:false});
 for(const history of histories)assert.ok(history.every(call=>call.method===native),'media capabilities are never spoofed');
 await mouse.clear();assert.equal(states[0][native].enabled,true,'mouse cleanup leaves touch target intact');
 await touch.apply();await touch.clear();
 for(const index of [0,1]){
assert.deepEqual(states[index][native],{enabled:false});assert.equal(histories[index].at(-1).method,'detach');
 }
});

test('failed emulation initialization still disables touch and detaches',async()=>{
 const calls=[];let failed=false;
 const page={context:()=>({newCDPSession:async()=>({
  async send(method,params){calls.push({method,params});if(method==='Emulation.setTouchEmulationEnabled'&&!failed){failed=true;throw Error('touch rejected');}},
  async detach(){calls.push({method:'detach'});}
 })})};
 await assert.rejects(pointerEmulation(page,true),/touch rejected/);
 assert.deepEqual(calls.slice(-2),[{method:'Emulation.setTouchEmulationEnabled',params:{enabled:false}},{method:'detach'}]);
});

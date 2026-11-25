import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../../games/tidebound/src/main.js',import.meta.url),'utf8');
const setup=source.slice(source.indexOf('function setupMap()'),source.indexOf('function drawMap()'));
function harness(){
 const captures=new Set(),released=[],svg={value:'-290 -290 580 580',setAttribute(k,v){this.value=v}},reset={};
 const wrap={clientWidth:580,querySelectorAll:()=>[],setPointerCapture(id){captures.add(id)},hasPointerCapture:id=>captures.has(id),releasePointerCapture(id){captures.delete(id);released.push(id);wrap.onlostpointercapture({pointerId:id})}};
 const c={mapView:{},mapGesture:null,$:id=>({'#chart':svg,'#map-wrap':wrap,'#map-reset':reset}[id])};vm.createContext(c);vm.runInContext(setup+';setupMap()',c);
 const event=(id,x=0,y=0,extra={})=>({pointerId:id,clientX:x,clientY:y,pointerType:'mouse',button:0,buttons:1,target:{closest:()=>null},preventDefault(){},...extra});
 return {c,wrap,svg,captures,released,down:(...a)=>wrap.onpointerdown(event(...a)),move:(...a)=>wrap.onpointermove(event(...a)),end:id=>wrap.onpointerup(event(id))};
}
test('clear releases every capture before reentrant lostcapture and fresh drag works',()=>{
 const h=harness();h.down(1);h.move(1,10);h.c.mapGesture.clear();assert.equal(h.captures.size,0);assert.deepEqual(h.released,[1]);const value=h.svg.value;h.move(1,100);assert.equal(h.svg.value,value);h.down(1);h.move(1,20);assert.notEqual(h.svg.value,value);
});
test('wrong IDs and duplicate downs preserve active drag and pinch ownership',()=>{
 const h=harness();h.down(1);h.down(1,90);h.end(99);h.move(1,10);assert.equal(h.svg.value,'-300 -290 580 580');h.down(2,100,0,{pointerType:'touch'});h.end(99);assert.deepEqual([...h.captures],[1,2]);h.move(2,110,0,{pointerType:'touch'});assert.equal(h.c.mapView.size,580);
});
test('failed capture, secondary mouse and controls never acquire a gesture',()=>{
 const h=harness();h.wrap.setPointerCapture=()=>{throw Error('capture failed')};h.down(1);h.move(1,50);assert.equal(h.svg.value,'-290 -290 580 580');
 const j=harness();j.down(2,0,0,{button:2});j.down(3,0,0,{target:{closest:()=>true}});assert.equal(j.captures.size,0);
});
test('capture loss and button-free hover terminate stale mouse movement',()=>{
 for(const mode of ['lost','hover','cancel']){const h=harness();h.down(1);if(mode==='lost')h.wrap.releasePointerCapture(1);else if(mode==='cancel')h.wrap.onpointercancel({pointerId:1});else h.move(1,30,0,{buttons:0});h.move(1,80);assert.equal(h.svg.value,'-290 -290 580 580');assert.equal(h.captures.size,0);}
});
test('interrupted touch pinch clears both IDs and new pinch establishes a fresh baseline',()=>{
 const h=harness(),touch={pointerType:'touch',buttons:0};h.down(1,0,0,touch);h.down(2,100,0,touch);h.move(2,120,0,touch);h.move(2,180,0,touch);assert.ok(h.c.mapView.size<580);h.c.mapGesture.clear();assert.equal(h.captures.size,0);const size=h.c.mapView.size,value=h.svg.value;h.move(1,80,0,touch);assert.equal(h.svg.value,value);h.down(3,0,0,touch);h.down(4,50,0,touch);h.move(4,90,0,touch);assert.equal(h.c.mapView.size,size);h.move(4,180,0,touch);assert.ok(h.c.mapView.size<size);
});
test('dispose clears old wrapper and cannot erase a replacement owner',()=>{
 const h=harness();h.down(1);const old=h.c.mapGesture;old.dispose();assert.equal(h.c.mapGesture,null);assert.equal(h.captures.size,0);vm.runInContext('setupMap()',h.c);const next=h.c.mapGesture;old.dispose();assert.equal(h.c.mapGesture,next);
});

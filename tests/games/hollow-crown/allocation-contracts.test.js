import test from 'node:test';import assert from 'node:assert/strict';
import {Controls} from '../../../public/games/hollow-crown/input.js';
import {NumericRing} from '../../../public/games/hollow-crown/ring-buffer.js';
import {createRun,step,findPath,ROOMS,releaseRun} from '../../../public/games/hollow-crown/rules.js';
test('cone numeric kernels preserve legacy doubles at wraps, clamps, signed zero and exceptional inputs',async()=>{
 const {readFile}=await import('node:fs/promises'),{runInNewContext}=await import('node:vm');
 const source=await readFile(new URL('../../../public/games/hollow-crown/rules.js',import.meta.url),'utf8');
 const context={};runInNewContext(source.match(/^function prepareConeArc\(w\).*$/m)[0]+'\n'+source.match(/^function prepareConeRadius\(w\).*$/m)[0],context);
 const numbers=[-Infinity,-Math.PI,-1,-Number.MIN_VALUE,-0,0,Number.MIN_VALUE,.125,1,Math.PI,Infinity,NaN];
 for(const x of numbers)for(const y of numbers){
  const w=new Float64Array(12);w[10]=x;w[11]=y;context.prepareConeArc(w);
  assert.ok(Object.is(w[9],Math.abs(Math.atan2(x,y))),`arc ${x}/${y}`);
  w[0]=x;w[3]=y;context.prepareConeRadius(w);const ratio=Math.min(1,x/y);
  assert.ok(Object.is(w[10],ratio),`clamp ${x}/${y}`);assert.ok(Object.is(w[11],Math.asin(ratio)),`radius ${x}/${y}`);
 }
});
test('input sampling reuses its owned record and consumes action edges once',()=>{const c=Object.assign(Object.create(Controls.prototype),{record:{},keys:new Set(['KeyD']),touchMove:{x:0,z:0},touchAim:null,aim:{x:5,z:-5},pressed:true,held:true,released:false,block:false,dodge:true,dodgeSources:new Set()});const first=c.read({x:0,z:0},true);assert.equal(first.attackPressed,true);assert.equal(first.dodge,true);const second=c.read({x:0,z:0},false);assert.equal(first,second);assert.equal(second.attackPressed,false);assert.equal(second.dodge,false);assert.equal(second.aimX,5);assert.equal(second.moveX,1);});
test('numeric timing history wraps in fixed storage and preserves chronological order',()=>{const ring=new NumericRing(3),storage=ring.values;for(let i=0;i<10000;i++)ring.push(i);assert.equal(ring.values,storage);assert.equal(ring.length,3);assert.deepEqual(ring.toArray(),[9997,9998,9999]);});
test('navigation reuses caller output and point storage without sharing two navigators',()=>{const a=[],b=[];assert.equal(findPath(ROOMS[0],{x:0,z:6.8},{x:8,z:-8},.5,a),a);const point=a[0],saved=structuredClone(a);findPath(ROOMS[0],{x:0,z:6.8},{x:7,z:-8},.5,a);assert.equal(a[0],point);findPath(ROOMS[0],{x:0,z:6.8},{x:8,z:-8},.5,b);assert.deepEqual(b,saved);assert.notEqual(a[0],b[0]);});
test('effect and projectile expiration compact their existing buffers during combat',()=>{const s=createRun();s.effects.push({id:99,type:'hit',x:0,z:0,life:.01});s.projectiles.push({id:100,x:8,z:8,angle:0,speed:1,life:.01,damage:1,source:'crossbow'});const effects=s.effects,projectiles=s.projectiles;step(s,{},.04);assert.equal(s.effects,effects);assert.equal(s.projectiles,projectiles);assert.equal(effects.length,0);assert.equal(projectiles.length,0);});
test('deferred input scratch belongs to each individual run',()=>{const a=createRun(),b=createRun();a.hitStop=.045;step(a,{dodge:true},.02);step(b,{},.1);assert.equal(b.stats.dodges,0);step(a,{},.1);assert.equal(a.stats.dodges,1);});

test('expedition cache release preserves authoritative state and a subsequent simulation',()=>{const s=createRun({seed:72});step(s,{moveX:1},.1);const before=structuredClone(s);releaseRun(s);assert.deepEqual(s,before);const time=s.time;step(s,{moveX:1},.1);assert.ok(s.time>time);});

test('typed-clock stepping preserves public step results and input edges across hit-stop/substeps',async()=>{
 const {stepFromClock}=await import('../../../public/games/hollow-crown/rules.js');const a=createRun({seed:72}),b=structuredClone(a),clock=new Float64Array(1);
 for(let i=0;i<240;i++){const input={moveX:i%2?.7:0,moveZ:-.3,autoAim:true,attackPressed:i%23===0,attackHeld:i%23<10,attackReleased:i%23===10,dodge:i%61===0};if(i===20){a.hitStop=.045;b.hitStop=.045;}clock[0]=i%5===0?.1:.016;step(a,input,clock[0]);stepFromClock(b,input,clock,0);assert.deepEqual(b,a);}
});
test('typed timing insertion preserves the numeric ring history',()=>{
 const a=new NumericRing(3),b=new NumericRing(3),clock=new Float64Array(1);for(let i=0;i<20;i++){clock[0]=i/7;a.push(clock[0]*1000);b.pushFrom(clock,0,1000);}assert.deepEqual(b.toArray(),a.toArray());
});

test('unscaled word timing insertion preserves wraparound, fractional values and IEEE bits',()=>{
 const a=new NumericRing(3),b=new NumericRing(3),clock=new Float64Array(1),words=new Uint16Array(clock.buffer);
 for(const value of [.123456789,0,-0,Infinity,-Infinity,NaN,Number.MIN_VALUE,1/7,9.87654321]){
  clock[0]=value;a.push(clock[0]);b.pushWords(words,0);assert.deepEqual(b.toArray(),a.toArray());
  assert.deepEqual([...new Uint16Array(b.values.buffer)],[...new Uint16Array(a.values.buffer)]);
 }
});

test('prepared input slots preserve fractional controls and fixed-step results',async()=>{
 const {ownTypedNumericFields}=await import('../../../public/games/hollow-crown/numeric-fields.js');
 const {stepFromClock}=await import('../../../public/games/hollow-crown/rules.js');
 const a=createRun({seed:4837}),b=createRun({seed:4837}),clock=new Float64Array([.037]);
 const record={moveX:0,moveZ:0},values=ownTypedNumericFields(record,['moveX','moveZ']);
 const controls=Object.assign(Object.create(Controls.prototype),{record,keys:new Set(['KeyD']),touchMove:{x:-.73,z:.19},touchAim:null,aim:{x:0,z:0},pressed:false,held:false,released:false,block:false,dodge:false,dodgeSources:new Set()});
 // Application sampling/stepping must use the slots, even when public getters
 // would allocate or are unavailable. Aim retains its public undefined meaning.
 for(const key of ['moveX','moveZ'])Object.defineProperty(record,key,{get(){throw Error('numeric input getter crossed');}});
 for(let i=0;i<100;i++){
  controls.pressed=i%19===0;controls.held=i%19<8;controls.released=i%19===8;controls.dodge=i%31===0;
  const sampled=controls.read(a.player,true);assert.equal(sampled,record);assert.equal(record.aimX,undefined);
  const plain={moveX:values[0],moveZ:values[1],aimX:record.aimX,aimZ:record.aimZ,autoAim:record.autoAim,attackPressed:record.attackPressed,attackHeld:record.attackHeld,attackReleased:record.attackReleased,block:record.block,dodge:record.dodge};
  stepFromClock(a,sampled,clock,0);step(b,plain,clock[0]);assert.deepEqual(a,b);
 }
});

test('RAF callback owns one successor and retains fractional timing and full request id in typed slots',async()=>{
 const {readFile}=await import('node:fs/promises'),{runInNewContext}=await import('node:vm');
 const source=await readFile(new URL('../../../public/games/hollow-crown/main.js',import.meta.url),'utf8'),body=source.slice(source.indexOf('function tick(now)'),source.indexOf('function tickFrame()'));
 const frameClock=new Float64Array(11);let requests=0,kernels=0;const context={disposed:false,renderUnavailable:false,frameClock,requestAnimationFrame(callback){assert.equal(callback,context.tick);assert.equal(frameClock[9],1234.56789,'native timestamp is stored before registering the successor');requests++;return 2**32+17;},tickFrame(){kernels++;assert.equal(frameClock[9],1234.56789);}};
 runInNewContext(body,context);context.tick(1234.56789);assert.equal(requests,1);assert.equal(kernels,1);assert.equal(frameClock[10],2**32+17);
 context.disposed=true;context.tick(99);assert.equal(requests,1);assert.equal(kernels,1);context.disposed=false;context.renderUnavailable=true;context.tick(99);assert.equal(requests,1);
});

test('frame orchestration retains independent samples, appended events, HUD cadence and render/present order',async()=>{
 const {readFile}=await import('node:fs/promises'),{runInNewContext}=await import('node:vm');
 const source=await readFile(new URL('../../../public/games/hollow-crown/main.js',import.meta.url),'utf8'),body=source.slice(source.indexOf('function tickFrame()'),source.indexOf('function dispatchEventCue'));
 const calls=[],frameClock=new Float64Array(11);frameClock[0]=100;frameClock[9]=223.456;
 const run={phase:'combat',player:{},events:[],tutorial:true},input={},cue={};let sampled=10;
 const context={frameClock,frameClockBits:new Uint16Array(frameClock.buffer),run,paused:false,overlay:'',disposed:false,document:{hidden:false},profile:{settings:{autoAim:true}},toastUntil:999,toastNode:{hidden:true},camp:{},
  timing:{frames:{pushFrom(clock,index,scale){calls.push('frame');assert.equal(clock[index]*scale,123.45599999999999);}},updates:new NumericRing(3)},
  controls:{read(player,autoAim){calls.push('input');assert.equal(player,run.player);assert.equal(autoAim,true);return input;}},
  performance:{now(){calls.push('now');const value=sampled;sampled+=3;return value;}},
  stepFromClock(state,controls,clock,index){calls.push('step');assert.equal(state,run);assert.equal(controls,input);assert.equal(clock[index],.12345599999999998);run.events.push('first');},
  dispatchEventCue(event){calls.push(event);if(event==='first')run.events.push('appended');},syncPhase(){calls.push('phase');},updateHud(){calls.push('HUD');},
  view:{recordFrame(clock,index){calls.push('budget');assert.equal(index,4);},render(state,clock,enabled){calls.push('render');assert.equal(state,run);assert.equal(clock[8],clock[5]);assert.equal(enabled,true);return cue;}},
  warningCueUI:{present(candidate,enabled){calls.push('present');assert.equal(candidate,cue);assert.equal(enabled,true);}}};
 runInNewContext((await readFile(new URL('../../../public/games/hollow-crown/performance-clock.js',import.meta.url),'utf8')).replaceAll('export function','function')+body,context);context.tickFrame();
 assert.deepEqual(calls,['frame','budget','now','input','step','now','first','appended','phase','HUD','render','present']);assert.equal(context.timing.updates.values[0],3);assert.equal(context.timing.updates.length,1);assert.equal(run.events.length,0);assert.equal(frameClock[1],frameClock[9]);assert.equal(frameClock[3],frameClock[9]);
});

test('effects age before stable compaction and retain the newest 90 positive survivors',async()=>{
 const {startTutorial}=await import('../../../public/games/hollow-crown/rules.js');
 const {ownTypedNumericFields}=await import('../../../public/games/hollow-crown/numeric-fields.js');
 const state=startTutorial(),effects=state.effects;
 for(let i=0;i<150;i++){
  const item={id:i,type:'hit',x:0,z:0,life:i%7===0?.005:1+i/1000};
  if(i%2===0)ownTypedNumericFields(item,['life']);effects.push(item);
 }
 // Non-number setter state must preserve ordinary subtraction/coercion too.
 effects[2].life='1.25';effects[4].life=NaN;effects[6].life=Infinity;
 const expected=effects.map(item=>({item,life:item.life-.01})).filter(entry=>entry.life>0).slice(-90);
 step(state,{},.01);
 assert.equal(state.effects,effects);assert.equal(effects.length,90);
 assert.deepEqual(effects.map(item=>item.id),expected.map(entry=>entry.item.id));
 for(let i=0;i<effects.length;i++)assert.ok(Object.is(effects[i].life,expected[i].life));
});

test('caller effect accessors keep age-all-then-compact ordering',async()=>{
 const {startTutorial}=await import('../../../public/games/hollow-crown/rules.js');
 const state=startTutorial(),calls=[];
 for(let i=0;i<3;i++){let value=i===1?.005:1;state.effects.push({id:i,type:'hit',x:0,z:0,get life(){calls.push('read '+i);return value;},set life(next){calls.push('write '+i);value=next;}});}
 step(state,{},.01);
 assert.deepEqual(calls,['read 0','write 0','read 1','write 1','read 2','write 2','read 0','read 1','read 2']);
 assert.deepEqual(state.effects.map(item=>item.id),[0,2]);
});

test('warning opacity kernel preserves full precision, strike constants and material writes',async()=>{
 const {SceneView}=await import('../../../public/games/hollow-crown/scene.js');
 const owner={motionClock:new Float64Array(1)},record={pose:new Float64Array(5),opacity:new Float64Array(1),tickOpacity:new Float64Array(1),material:{opacity:NaN},tickMaterial:{opacity:NaN}};
 for(let i=0;i<1000;i++)for(const strike of [false,true]){
  owner.motionClock[0]=i/137;
  SceneView.prototype.writeWarningOpacity.call(owner,record,strike);
  const expected=strike?.46:.22+.08*Math.sin(owner.motionClock[0]*12);
  assert.equal(record.material.opacity,expected);assert.equal(record.tickMaterial.opacity,expected);
 }
 owner.motionClock=null;owner.elapsed=12.3456789;SceneView.prototype.writeWarningOpacity.call(owner,record,false);
 assert.equal(record.material.opacity,.22+.08*Math.sin(owner.elapsed*12));
});

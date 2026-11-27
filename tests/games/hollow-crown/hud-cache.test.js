import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {createRun} from '../../../public/games/hollow-crown/rules.js';
import {numericStorage,numericTypeStorage,numericWords} from '../../../public/games/hollow-crown/numeric-fields.js';
import {copyNumberWords,sameNumberWords} from '../../../public/games/hollow-crown/scalar-words.js';
import {journeyPlan,objectiveInstruction,ENEMIES,TALENTS,ROUTES,chapterName} from '../../../public/games/hollow-crown/content.js';

test('numeric HUD comparisons retain strict number equality at exceptional boundaries',async()=>{
 const source=await readFile(new URL('../../../public/games/hollow-crown/main.js',import.meta.url),'utf8');
 const body=source.slice(source.indexOf('function hudHpChanged('),source.indexOf('function hudHpLabel('));
 for(const a of [0,-0,1,119.75,Infinity,-Infinity,NaN])for(const b of [0,-0,1,119.75,Infinity,-Infinity,NaN]){
  const hudNumbers=new Float64Array([a,a]),hudWork=new Float64Array(6);hudWork[3]=b;
  const context={hudNumbers,hudWork,hudNumberBits:new Uint16Array(hudNumbers.buffer),hudWorkBits:new Uint16Array(hudWork.buffer),copyNumberWords,sameNumberWords};runInNewContext(body,context);
  assert.equal(context.hudHpChanged(new Uint16Array(new Float64Array([0,0,0,0,b]).buffer)),!(a===b));
  assert.ok(Object.is(hudNumbers[0],a===b?a:b));assert.ok(Object.is(hudNumbers[1],a===b?a:b));
 }
});

test('HUD caches primitive display values and refreshes instructions after objective changes',async()=>{
 const source=await readFile(new URL('../../../public/games/hollow-crown/main.js',import.meta.url),'utf8');
 const body=source.slice(source.indexOf('const hudTalentIds='),source.indexOf("$('overlay').addEventListener('click'"));
 const nodes=new Map(),writes=[];let plans=0,instructions=0;
 const node=id=>{if(!nodes.has(id)){const n={hidden:false,dataset:{},style:{}};for(const key of ['textContent','innerHTML'])Object.defineProperty(n,key,{set(value){writes.push({id,key,value});},get(){return undefined;}});nodes.set(id,n);}return nodes.get(id);};
 const run=createRun({seed:72,challenge:'crown-pilgrimage'}),context={run,numericStorage,numericTypeStorage,numericWords,copyNumberWords,sameNumberWords,objectiveInstruction(objective){instructions++;return objectiveInstruction(objective);},journeyPlan(state){plans++;return journeyPlan(state);},ENEMIES,TALENTS,ROUTES,chapterName,overlay:'',profile:{settings:{autoAim:true}},$:node,esc:String,formatTime:time=>String(Math.floor(time))};
 runInNewContext(body,context);context.updateHud();const initial=writes.length,initialPlans=plans;assert.ok(initial>0);
 context.updateHud();assert.equal(writes.length,initial);assert.equal(plans,initialPlans,'unchanged display must not traverse journey plan');assert.equal(instructions,1);
 run.objective.shape='ring';context.updateHud();assert.ok(writes.some((w,i)=>i>=initial&&w.id==='combat-tip'&&w.value==='外環：進入空心區'));
 assert.ok(writes.some((w,i)=>i>=initial&&w.id==='journey'&&w.value.includes('外環：進入空心區')));
 const changed=writes.length;context.updateHud();assert.equal(writes.length,changed);
 run.player.hp-=.25;context.updateHud();assert.equal(writes.filter(w=>w.id==='hp-text').length,1,'unchanged rounded HP text is reused');
 run.player.hp-=1;context.updateHud();assert.equal(writes.filter(w=>w.id==='hp-text').length,2);
 run.player.maxHp=150;run.player.hp=130.25;context.updateHud();assert.equal(writes.filter(w=>w.id==='hp-text').at(-1).value,'131 / 150');const maxWrites=writes.length;context.updateHud();assert.equal(writes.length,maxWrites);
 run.player.hp=130.1;context.updateHud();assert.equal(writes.length,maxWrites,'same displayed non-120 HP uses its prepared table');run.player.maxHp=120;run.player.hp=119;context.updateHud();assert.equal(writes.filter(w=>w.id==='hp-text').at(-1).value,'119 / 120');
 run.time=1.1;context.updateHud();assert.equal(writes.filter(w=>w.id==='room-status').length,2);
 const objective=run.objective,values=numericStorage(objective);Object.defineProperty(objective,'completed',{get(){throw Error('HUD crossed numeric objective getter');}});
 objective.targets.push({},{});values[0]=1;context.updateHud();assert.ok(writes.at(-1).value.includes('1/2'));const afterCount=instructions;context.updateHud();assert.equal(instructions,afterCount);
 objective.kind='crossfire';objective.mastered=true;context.updateHud();assert.ok(writes.some(w=>w.id==='combat-tip'&&w.value.startsWith('穿越交火，清除所有守衛')));
 run.objective=null;context.updateHud();assert.equal(writes.filter(w=>w.id==='combat-tip').at(-1).value,'清除守衛 → 選擇餘燼 → 前往王座');
 run.objective={kind:'beacons',shape:'line',completed:0,targets:[],mastered:false};context.updateHud();assert.ok(writes.filter(w=>w.id==='combat-tip').at(-1).value.startsWith('守住燈台'));
 const combatStatus=writes.filter(w=>w.id==='room-status').at(-1).value;run.tutorial={step:0,text:'練習'};context.updateHud();assert.equal(writes.filter(w=>w.id==='room-status').at(-1).value,'跟隨下方引導，失誤可繼續練習');run.tutorial=null;context.updateHud();assert.equal(writes.filter(w=>w.id==='room-status').at(-1).value,combatStatus);
});

test('objective numeric kernel preserves fractional, NaN and signed-zero display equality',async()=>{
 const source=await readFile(new URL('../../../public/games/hollow-crown/main.js',import.meta.url),'utf8');
 const body=source.slice(source.indexOf('function hudObjectiveCountsChanged('),source.indexOf('function hudEnemyAlive('));
 const hudNumbers=new Float64Array(17);hudNumbers.fill(NaN);const hudWork=new Float64Array(6);
 const context={hudNumbers,hudWork,hudNumberBits:new Uint16Array(hudNumbers.buffer),hudWorkBits:new Uint16Array(hudWork.buffer),numericStorage,copyNumberWords,sameNumberWords};runInNewContext(body,context);
 const run=createRun({seed:72,challenge:'crown-pilgrimage'}),obj=run.objective,values=numericStorage(obj);Object.defineProperty(obj,'completed',{get(){throw Error('owned fractional getter crossed');}});
 for(const value of [1.25,1.25,0,-0,Infinity,Infinity,NaN,NaN,2]){
  const before=hudNumbers[15],count=hudNumbers[16];values[0]=value;
  assert.equal(context.hudObjectiveCountsChanged(obj),!(before===value&&count===obj.targets.length));
  assert.ok(hudNumbers[15]===value||Number.isNaN(hudNumbers[15])&&Number.isNaN(value));
 }
 assert.equal(context.hudObjectiveCountsChanged(null),true);assert.equal(context.hudObjectiveCountsChanged(null),false);
 assert.equal(context.hudObjectiveCountsChanged({completed:.375,targets:[{}]}),true);assert.equal(hudNumbers[15],.375);assert.equal(hudNumbers[16],1);
});

test('HUD time cache compares and copies the displayed second with scalar equality',async()=>{
 const source=await readFile(new URL('../../../public/games/hollow-crown/main.js',import.meta.url),'utf8');
 const hudNumbers=new Float64Array(17),hudWork=new Float64Array(6);
 const context={hudNumberBits:new Uint16Array(hudNumbers.buffer),hudWorkBits:new Uint16Array(hudWork.buffer),copyNumberWords,sameNumberWords};
 runInNewContext(source.slice(source.indexOf('function hudTimeChanged('),source.indexOf('function hudEnemyAlive(')),context);
 for(const value of [0,-0,1,1,123.456,Infinity,Infinity,NaN,NaN]){
  const previous=hudNumbers[4];hudWork[5]=value;assert.equal(context.hudTimeChanged(),!(previous===value));
  context.hudRememberTime();assert.ok(Object.is(hudNumbers[4],value));
 }
});

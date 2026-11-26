import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {createRun} from '../../../public/games/hollow-crown/rules.js';
import {numericStorage} from '../../../public/games/hollow-crown/numeric-fields.js';
import {journeyPlan,objectiveInstruction,ENEMIES,TALENTS,ROUTES,chapterName} from '../../../public/games/hollow-crown/content.js';

test('HUD caches primitive display values and refreshes instructions after objective changes',async()=>{
 const source=await readFile(new URL('../../../public/games/hollow-crown/main.js',import.meta.url),'utf8');
 const body=source.slice(source.indexOf('const hudTalentIds='),source.indexOf("$('overlay').addEventListener('click'"));
 const nodes=new Map(),writes=[];let plans=0,instructions=0;
 const node=id=>{if(!nodes.has(id)){const n={hidden:false,dataset:{},style:{}};for(const key of ['textContent','innerHTML'])Object.defineProperty(n,key,{set(value){writes.push({id,key,value});},get(){return undefined;}});nodes.set(id,n);}return nodes.get(id);};
 const run=createRun({seed:72,challenge:'crown-pilgrimage'}),context={run,numericStorage,objectiveInstruction(objective){instructions++;return objectiveInstruction(objective);},journeyPlan(state){plans++;return journeyPlan(state);},ENEMIES,TALENTS,ROUTES,chapterName,overlay:'',profile:{settings:{autoAim:true}},$:node,esc:String,formatTime:time=>String(Math.floor(time))};
 runInNewContext(body,context);context.updateHud();const initial=writes.length,initialPlans=plans;assert.ok(initial>0);
 context.updateHud();assert.equal(writes.length,initial);assert.equal(plans,initialPlans,'unchanged display must not traverse journey plan');assert.equal(instructions,1);
 run.objective.shape='ring';context.updateHud();assert.ok(writes.some((w,i)=>i>=initial&&w.id==='combat-tip'&&w.value==='外環：進入空心區'));
 assert.ok(writes.some((w,i)=>i>=initial&&w.id==='journey'&&w.value.includes('外環：進入空心區')));
 const changed=writes.length;context.updateHud();assert.equal(writes.length,changed);
 run.player.hp-=.25;context.updateHud();assert.equal(writes.filter(w=>w.id==='hp-text').length,1,'unchanged rounded HP text is reused');
 run.player.hp-=1;context.updateHud();assert.equal(writes.filter(w=>w.id==='hp-text').length,2);
 run.time=1.1;context.updateHud();assert.equal(writes.filter(w=>w.id==='room-status').length,2);
 const objective=run.objective,values=numericStorage(objective);Object.defineProperty(objective,'completed',{get(){throw Error('HUD crossed numeric objective getter');}});
 objective.targets.push({},{});values[0]=1;context.updateHud();assert.ok(writes.at(-1).value.includes('1/2'));const afterCount=instructions;context.updateHud();assert.equal(instructions,afterCount);
 objective.kind='crossfire';objective.mastered=true;context.updateHud();assert.ok(writes.some(w=>w.id==='combat-tip'&&w.value.startsWith('穿越交火，清除所有守衛')));
 run.objective=null;context.updateHud();assert.equal(writes.filter(w=>w.id==='combat-tip').at(-1).value,'清除守衛 → 選擇餘燼 → 前往王座');
 run.objective={kind:'beacons',shape:'line',completed:0,targets:[],mastered:false};context.updateHud();assert.ok(writes.filter(w=>w.id==='combat-tip').at(-1).value.startsWith('守住燈台'));
 const combatStatus=writes.filter(w=>w.id==='room-status').at(-1).value;run.tutorial={step:0,text:'練習'};context.updateHud();assert.equal(writes.filter(w=>w.id==='room-status').at(-1).value,'跟隨下方引導，失誤可繼續練習');run.tutorial=null;context.updateHud();assert.equal(writes.filter(w=>w.id==='room-status').at(-1).value,combatStatus);
});

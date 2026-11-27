// Fixed-step reproduction of the actual acceptance factory and its keyboard
// events. This is rules/host evidence, not browser or compositor evidence.
import vm from 'node:vm';
import * as rules from '../../public/games/hollow-crown/rules.js';
import {preparePilot} from './browser-pilot.js';
export async function keyboardPilotRepro({seed=72,captureIdleSeconds=0,captureDefenseSeconds=0}={}){
 const run=rules.createRun({seed,difficulty:'pilgrim',challenge:'crown-pilgrimage',startTalent:'fleet-ash'});
 const keys=new Set(),edges={};let nextId=0,paused=false;
 const callbacks=new Map(),boundaries=[],history=[];
 const release=()=>{keys.clear();for(const key of Object.keys(edges))delete edges[key];rules.clearInputEdges(run);};
 const context={rules,window:{},KeyboardEvent:class{constructor(type,props){Object.assign(this,props,{type});}},
  requestAnimationFrame(fn){const id=++nextId;callbacks.set(id,fn);return id;},cancelAnimationFrame(id){callbacks.delete(id);},
  hollowCrownDiagnostics:{snapshot:()=>({run:structuredClone(run),runId:'repro',paused,overlay:paused?'pause':['reward','route'].includes(run.phase)?run.phase:''})},
  document:{querySelector(selector){
   if(selector.includes('reward'))return {click:()=>rules.chooseReward(run,'restore')};
   if(selector.includes('story'))return run.story?{click:()=>rules.chooseStory(run,run.story.choices[0].id)}:null;
   if(selector.includes('room'))return {click:()=>rules.enterRoom(run,run.routeOptions[0].roomId,run.routeOptions[0].risk)};
   throw Error('Unexpected pilot selector '+selector);
  }}};
 context.window.dispatchEvent=event=>{
  if(event.type==='keydown'){keys.add(event.code);if(event.code==='KeyJ')edges.attackPressed=true;if(event.code==='Space')edges.dodge=true;}
  else{keys.delete(event.code);if(event.code==='KeyJ')edges.attackReleased=true;}
 };
 const sandbox=vm.createContext(context);
 await preparePilot({evaluate:async fn=>vm.runInContext('('+fn.toString().replace("await import('./rules.js')",'rules')+')()',sandbox)});
 const install=options=>context.window.createAcceptancePilot(options);install();
 const advance=()=>{const pending=[...callbacks];callbacks.clear();for(const [,fn]of pending)fn();const input={autoAim:true,moveX:+keys.has('KeyD')-keys.has('KeyA'),moveZ:+keys.has('KeyS')-keys.has('KeyW'),attackHeld:keys.has('KeyJ'),block:keys.has('KeyK'),...edges};for(const name of Object.keys(edges))delete edges[name];rules.step(run,input,.02);run.events.length=0;};
 for(let tick=0;tick<90000&&run.phase!=='result';tick++){
  const boss=run.enemies.find(e=>e.hp>0&&rules.ENEMIES[e.type].boss),key=boss&&boss.type+'-'+boss.phase;
  if(key&&!boundaries.includes(key)){
   boundaries.push(key);paused=true;context.window.acceptancePilot.stop();release();
   // Model the old host's live capture interval while its pilot was stopped.
   for(let i=0;i<captureIdleSeconds/.02&&run.phase!=='result';i++)rules.step(run,{},.02);
   paused=false;
   if(captureDefenseSeconds){
    install({defensive:true});for(let i=0;i<captureDefenseSeconds/.02;i++)advance();
    if(!run.enemies.some(e=>e.hp>0&&e.type+'-'+e.phase===key))throw Error('Defensive capture changed phase '+key);
    if(run.phase==='result')throw Error('Defensive capture ended run '+key);
    context.window.acceptancePilot.stop();release();
   }
   install();
  }
  const pending=[...callbacks];callbacks.clear();for(const [,fn]of pending)fn();
  const input={autoAim:true,moveX:+keys.has('KeyD')-keys.has('KeyA'),moveZ:+keys.has('KeyS')-keys.has('KeyW'),attackHeld:keys.has('KeyJ'),block:keys.has('KeyK'),...edges};
  for(const key of Object.keys(edges))delete edges[key];
  rules.step(run,input,.02);run.events.length=0;
  if(tick%50===0)history.push({time:run.time,room:run.roomIndex+1,hp:run.player.hp,bossHp:boss?.hp});
 }
 context.window.acceptancePilot?.stop();
 return {mode:'fixed-step actual acceptance keyboard factory; not browser evidence',seed,captureIdleSeconds,captureDefenseSeconds,won:run.result?.won===true,phase:run.phase,room:run.roomIndex+1,hp:run.player.hp,time:run.time,rooms:run.roomHistory.length,boundaries,history};
}
if(process.argv[1]===new URL(import.meta.url).pathname){
 const {writeFile}=await import('node:fs/promises');
 const results=[];for(const captureIdleSeconds of [20,0]){const result=await keyboardPilotRepro({captureIdleSeconds});results.push(result);console.log(JSON.stringify({...result,history:undefined}));}
 await writeFile('/tmp/hollow-r9-keyboard-repro.json',JSON.stringify(results,null,2));
 if(!results[1].won)process.exitCode=1;
}

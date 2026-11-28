// Isolated adversarial policy controls. Never changes the release validator.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {harness,url,artifact} from './test-config.mjs';
const root=new URL('../../public/games/hollow-crown/',import.meta.url);
const sources=Object.fromEntries(await Promise.all(['warning-cue-ui.js','index.html','style.css'].map(async name=>[name,await readFile(new URL(name,root),'utf8')])));
const report={gatePassClaim:false,sourceMode:'exact local sources compiled directly in isolated DOM; stable-array overrides are diagnostic controls only',hashes:Object.fromEntries(Object.entries(sources).map(([k,v])=>[k,createHash('sha256').update(v).digest('hex')])),cases:[]};
let runner;
try{
 runner=await harness();const page=await runner.browser.newPage();await page.goto(new URL('countdown-fixture.html',url).href);
 for(const scenario of ['initial','resized','restarted','charge','resumed'])for(const control of ['native','callbackOnly','animationEventsOnly']){
  await page.setViewportSize({width:scenario==='resized'?561:1280,height:scenario==='resized'?721:720});
  const row=await page.evaluate(async({sources,scenario,control})=>{
   document.documentElement.innerHTML=sources['index.html'];document.querySelector('link[rel="stylesheet"]').remove();const sheet=document.createElement('style');sheet.textContent=sources['style.css'];document.head.append(sheet);
   document.body.dataset.menu='false';document.body.dataset.tutorial='true';document.getElementById('overlay').replaceChildren();
   for(const id of ['hud','tutorial','action-feedback'])document.getElementById(id).hidden=false;
   document.getElementById('tutorial-copy').textContent='觀察守衛的蓄勢與出招';document.getElementById('charge-track').hidden=scenario!=='charge';
   const UI=Function(sources['warning-cue-ui.js'].replaceAll('export ','')+';return WarningCueUI;')();let ui=new UI(document,window);
   if(scenario==='restarted'){ui.dispose();ui=new UI(document,window);}if(scenario==='resumed')ui.present(null,false);
   const candidate={kind:'windup',rect:new Float64Array([-.1,.1,-.3,-.1])},empty=[];
   let animationEvents=0;const onAnimation=()=>animationEvents++;for(const name of ['animationstart','animationend','animationcancel','transitionrun','transitionend'])document.addEventListener(name,onAnimation,true);
   if(control==='callbackOnly')ui.observer.takeRecords=()=>empty;
   if(control==='animationEventsOnly')document.getAnimations=()=>empty;
   const present=()=>{ui.present(candidate,true);return ui.text.textContent==='扇形提示：蓄勢';};
   try{
    const baseline=present();if(!baseline)throw Error('Baseline rejected '+scenario+'/'+control);
    await Promise.resolve(); // deliver the observer callback before the attack
    const afterCallback=present();if(!afterCallback)throw Error('Callback baseline rejected');
    const animation=ui.canvas.animate([{opacity:1},{opacity:1}],{duration:100000});
    const addedAccepted=present(),eventsAtDecision=animationEvents;
    animation.cancel();const removedAccepted=present();
    // Object-created and pre-existing Animation.play() both lack CSS events.
    const reused=new Animation(new KeyframeEffect(ui.canvas,[{opacity:1},{opacity:1}],{duration:100000}),document.timeline);
    reused.play();const playedAccepted=present();reused.cancel();const cancelledAccepted=present();
    // A fixed descendant does not expand its root's layout rectangle. Insert
    // after callback delivery and present in the same task, without a checkpoint.
    const cover=document.createElement('div');cover.style.cssText='position:fixed;inset:0;background:black;pointer-events:none';document.getElementById('hud').append(cover);
    const mutationAccepted=present();cover.remove();const removedMutationAccepted=present();
    await Promise.resolve();const afterDeliveryAccepted=present();
    return {scenario,control,baseline,eventsAtDecision,addedAccepted,removedAccepted,playedAccepted,cancelledAccepted,mutationAccepted,removedMutationAccepted,afterDeliveryAccepted};
   }finally{ui.dispose();delete document.getAnimations;for(const name of ['animationstart','animationend','animationcancel','transitionrun','transitionend'])document.removeEventListener(name,onAnimation,true);}
  },{sources,scenario,control});
  assert.equal(row.eventsAtDecision,0,'Events cannot supply the synchronous WAAPI inventory');
  assert.equal(row.addedAccepted,control==='animationEventsOnly');assert.equal(row.playedAccepted,control==='animationEventsOnly');
  assert.equal(row.removedAccepted,true);assert.equal(row.cancelledAccepted,true);
  assert.equal(row.mutationAccepted,control==='callbackOnly');
  assert.equal(row.removedMutationAccepted,control==='callbackOnly','Unknown descendant mutation is a permanent latch even if removed before delivery');
  assert.equal(row.afterDeliveryAccepted,false,'Callback eventually rejects the mutation, too late for the earlier receipt');
  report.cases.push(row);await writeFile(artifact('warning-synchronous-policy.json'),JSON.stringify(report,null,2));
 }
 report.completed=true;console.log('PASS synchronous native decisions and expected event/callback counterexamples across 5 scenarios');
}catch(e){report.failure=e.stack;process.exitCode=1;console.error(e);}finally{await writeFile(artifact('warning-synchronous-policy.json'),JSON.stringify(report,null,2));await runner?.cleanup();}

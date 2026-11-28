import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {sampleAllocations} from './browser-instrumentation.mjs';
import {allocationMapper,assertRecurringAllocations} from './allocation-attribution.mjs';

// Uses timer-driven ordinary key events only. No RAF/prototype instrumentation,
// no snapshots inside the sampling windows, no gameplay or quality changes.
function squarePattern() {
 const keys=['KeyW','KeyD','KeyS','KeyA'];let index=0;
 const target=document.querySelector('#world');
 const key=(type,code)=>target.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}));
 const turn=()=>{key('keyup',keys[index]);index=(index+1)%keys.length;key('keydown',keys[index]);};
 key('keydown',keys[index]);window.allocationSquare=setInterval(turn,1000);
}
function inThermal(s) {
 assert.equal(s.status,'running');assert.equal(s.player.grounded,false);assert.equal(s.player.gliding,true);
 assert.ok(Math.hypot(s.player.x,s.player.z)<49,'Square remains in camp thermal');
 assert.equal(s.stalls,0);assert.equal(s.activeCampaignCircuit,null);assert.equal(s.activeChallenge,null);
 assert.deepEqual(s.mainSamples,[0,0,0]);assert.deepEqual(s.activated,[]);
}
export async function allocationWindows(browser,{ready,watch,output}) {
 const map=await allocationMapper(output),attempts=[];let windows;
 for(let attempt=0;attempt<3;attempt++) {
  const context=await browser.newContext({viewport:{width:1280,height:720}});
  const current=[];
  try {
   const page=await context.newPage();watch(page);await ready(page);await page.click('#start');await page.keyboard.press('KeyC');
   // Begin on the south half of camp using ordinary walking. The outbound
   // tailwind otherwise drifts a square started at the origin beyond the
   // thermal during the second window. No saved/player state is modified.
   await page.keyboard.down('KeyS');await page.waitForFunction(()=>__aetherwake.snapshot().player.z>=20);await page.keyboard.up('KeyS');
   await page.keyboard.press('Space');await page.addScriptTag({content:`(${squarePattern.toString()})();\n//# sourceURL=aetherwake-qa:allocation-square`});
   await page.waitForTimeout(30000);inThermal(await page.evaluate(()=>__aetherwake.snapshot()));
   const cdp=await context.newCDPSession(page);
   for(let i=0;i<2;i++) {
    const before=await page.evaluate(()=>__aetherwake.snapshot());inThermal(before);
    const sample=map(await sampleAllocations(cdp,page,15000));
    const after=await page.evaluate(()=>__aetherwake.snapshot());
    current.push({...sample,beforeFlight:before,afterFlight:after,suitable:sample.events===0});
    inThermal(after);
    if(sample.events!==0)break;
   }
   attempts.push({attempt,windows:current});
   await writeFile(`${output}/flight-allocation-attempts.json`,JSON.stringify(attempts));
   if(current.length===2 && current.every(w=>w.suitable)){windows=current;break;}
  } catch(error) {
   attempts.push({attempt,windows:current,unsuitableReason:error.stack});
   await writeFile(`${output}/flight-allocation-attempts.json`,JSON.stringify(attempts));
  } finally {await context.close();}
 }
 assert.ok(windows,'Three bounded warmed setups must yield two event-free windows');
 await writeFile(`${output}/flight-allocations.json`,JSON.stringify(windows));
 try {assertRecurringAllocations(windows);} catch(error) {
  // Preserve residual stacks and run a separate mechanism/scaling experiment.
  // A probe result never automatically exempts a production application site.
  throw error;
 }
 return windows;
}
export async function negativeAllocationControl(browser,{ready,watch,output}) {
 const context=await browser.newContext({viewport:{width:1280,height:720}});
 try {
  const page=await context.newPage();watch(page);await ready(page);await page.click('#start');
  await page.route('**/qa-negative-control.js',route=>route.fulfill({contentType:'application/javascript',body:`window.qaRetained=[];let frame=0;function qaAllocate(){frame++;qaRetained.push({frame,values:new Array(32).fill(frame)});requestAnimationFrame(qaAllocate);}requestAnimationFrame(qaAllocate);`}));
  await page.addScriptTag({url:new URL('qa-negative-control.js',page.url()).href});
  const cdp=await context.newCDPSession(page);
  const map=await allocationMapper(output,{testOnlySources:['qa-negative-control.js']});
  const sample=map(await sampleAllocations(cdp,page,15000));
  await writeFile(`${output}/negative-allocation-control.json`,JSON.stringify(sample));
  assert.ok(Object.keys(sample.sites).some(site=>site.includes('qa-negative-control.js')),'Control must be sampled as test-only application');
  const controlSites=Object.fromEntries(Object.entries(sample.sites).filter(([site])=>site.includes('qa-negative-control.js')));
  assert.throws(()=>assertRecurringAllocations([{...sample,sites:controlSites,nativeCallerSites:Object.fromEntries(Object.entries(sample.nativeCallerSites||{}).filter(([site])=>site.includes('qa-negative-control.js')))}]),/Recurring application allocation/,'Per-RAF retained containers must FAIL the production gate');
 } finally {await context.close();}
}

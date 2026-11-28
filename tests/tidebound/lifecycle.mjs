import assert from 'node:assert/strict';
import {createState,serialize} from '../../games/tidebound/src/rules.js';

export async function backCheckpoint({page,base}){
 const snap=()=>page.evaluate(()=>tidebound.snapshot());
 // Observe the actual pagehide checkpoint, including a held input at departure.
 await page.keyboard.down('w');await page.keyboard.down('d');await page.waitForTimeout(400);
 await page.evaluate(()=>addEventListener('pagehide',()=>sessionStorage.setItem('qa.lifecycle.back',JSON.stringify(tidebound.snapshot())),{once:true}));
 await page.route(base+'qa-back.html',r=>r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><title>Back fixture</title>'}));
 await page.goto(base+'qa-back.html',{waitUntil:'domcontentloaded'});
 await page.keyboard.up('w');await page.keyboard.up('d');
 await page.goBack({waitUntil:'commit'});
 await page.waitForURL(base,{waitUntil:'commit'});
 await page.waitForFunction(()=>window.tidebound&&window.__qa?.pageShows.length>0);
 const before=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('qa.lifecycle.back'))),after=await snap();
 const metrics=await page.evaluate(()=>tidebound.metrics());
 assert.ok(before,'pagehide checkpoint exists');
 assert.ok(Math.abs(after.boat.x-before.boat.x)<2,'Back x checkpoint');
 assert.ok(Math.abs(after.boat.z-before.boat.z)<2,'Back z checkpoint');
 assert.ok(Math.abs(after.time-before.time)<.1,'Back time checkpoint');
 assert.equal(metrics.paused,true);assert.notEqual(metrics.phase,'running');
 await page.waitForTimeout(500);const frozen=await snap();
 assert.equal(frozen.time,after.time);assert.deepEqual(frozen.boat,after.boat);
 await page.keyboard.press('Escape');
 assert.equal((await page.evaluate(()=>tidebound.metrics())).paused,false);
 await page.waitForFunction(t=>tidebound.snapshot().time>t,after.time);
 await page.waitForTimeout(350);const resumed=await snap();
 assert.equal(resumed.boat.sail,after.boat.sail,'held W cleared on Back');
 assert.equal(resumed.boat.heading,after.boat.heading,'held D cleared on Back');
 return{before,after,frozen,resumed,paused:metrics.paused,phase:metrics.phase,pageshow:await page.evaluate(()=>__qa.pageShows),method:'goBack(commit), game URL, runtime and pageshow; snapshot freeze and neutral resume'};
}
export async function runLifecycle({page,base,report,check}){
 const snap=()=>page.evaluate(()=>tidebound.snapshot());
 const fixture=async state=>{await page.evaluate(raw=>sessionStorage.setItem('tidebound.test.fixture',raw),JSON.stringify(state));await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.tidebound);};
 const test=async(name,fn)=>{const row={name,status:'running'};(report.lifecycle??=[]).push(row);try{row.data=await fn();row.status='passed';check(name);}catch(e){row.status='failed';row.failure=e.stack;throw e;}};
 await test('schema0 reload retains permanent progress in safe harbor and can depart',async()=>{
  const legacy=createState();legacy.schemaVersion=0;legacy.discoveries=['tern','fan-coral'];legacy.parts=['prism'];legacy.boat.x=999;legacy.mode='sailing';
  await fixture(legacy);const migrated=await snap();assert.deepEqual(migrated.discoveries,['tern','fan-coral']);assert.deepEqual(migrated.parts,['prism']);assert.equal(migrated.mode,'harbor');assert.deepEqual(migrated.boat,createState().boat);
  // Exercise the migrated save through a second ordinary reload.
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.tidebound);const reloaded=await snap();assert.deepEqual(reloaded.discoveries,['tern','fan-coral']);assert.deepEqual(reloaded.parts,['prism']);assert.equal(reloaded.mode,'harbor');
  await page.click('#depart');assert.equal((await snap()).mode,'sailing');return{legacy,migrated,reloaded,departed:await snap()};
 });
 await test('schema1 missing optional fields retains progress and can depart',async()=>{
  const state=createState();state.discoveries=['tern','fan-coral'];state.parts=['prism'];delete state.diveTasks;delete state.voyage.variantId;delete state.voyage.variantVersion;delete state.records.byVariant;
  await fixture(state);const after=await snap();assert.deepEqual(after.discoveries,state.discoveries);assert.deepEqual(after.parts,state.parts);assert.equal(after.mode,'harbor');await page.click('#depart');assert.equal((await snap()).mode,'sailing');return{before:state,after};
 });
 await test('browser Back checkpoint freezes x z time and resumes with neutral input',async()=>{await fixture(JSON.parse(serialize(createState())));await page.click('#depart');return backCheckpoint({page,base});});
}

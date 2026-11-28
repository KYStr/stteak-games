import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {harness,url,artifact} from './test-config.mjs';
import {sampleMotion,emulateMotion,waitForMotionMedia,bootMotionPage,recoverMotionPage,clearMotion} from './motion-observations.mjs';
const KEY='stteak.hollow-crown.v1',report={samples:[],errors:[]};
let runner,page;
const ready=()=>page.waitForFunction(()=>window.hollowCrownDiagnostics?.metrics().render.frameSamples>=3,null,{timeout:60000});
async function verify(stage,explicit){
  const sample=await sampleMotion(page,report.samples,stage);
  if(explicit===undefined){assert.notEqual(sample.settings.reducedMotionExplicit,true,stage+' implicit preference');assert.equal(sample.settings.reducedMotion,sample.media,stage+' media/settings mismatch');}
  else{assert.equal(sample.settings.reducedMotionExplicit,true,stage+' override flag');assert.equal(sample.settings.reducedMotion,explicit,stage+' explicit choice');}
  assert.equal(sample.effective,String(sample.settings.reducedMotion),stage+' effective CSS policy');
  if(sample.settings.reducedMotion)assert.ok(sample.transitions.length>0&&sample.transitions.every(value=>value.split(',').every(part=>parseFloat(part)===0)),stage+' zero CSS durations');
  else assert.ok(sample.transitions.some(value=>value.split(',').some(part=>parseFloat(part)>0)),stage+' explicit/default full motion CSS');
  await writeFile(artifact('motion-progress.json'),JSON.stringify(report,null,2));
}
async function measurePresentation(stage){
 const overlay=await page.evaluate(()=>hollowCrownDiagnostics.snapshot().overlay);
 if(overlay==='settings')await page.keyboard.press('Escape');
 const origin=await page.evaluate(()=>hollowCrownDiagnostics.snapshot().overlay);
 if(origin==='camp')await page.click('[data-action="tutorial"]');
 else if(origin==='pause')await page.click('[data-action="resume"]');
 await page.waitForFunction(()=>!hollowCrownDiagnostics.snapshot().overlay&&!hollowCrownDiagnostics.snapshot().paused);

 await page.evaluate(async()=>{if(window.motionView)return;const {SceneView}=await import('./scene.js'),render=SceneView.prototype.render;SceneView.prototype.render=function(...args){window.motionView=this;return render.apply(this,args);};});
 await page.waitForFunction(()=>!!window.motionView);
 const transforms=()=>page.evaluate(()=>({dust:Array.from(motionView.dust.instanceMatrix.array),shake:motionView.cameraShake.offset.toArray(),effective:document.documentElement.dataset.reducedMotion,transitions:[...document.querySelectorAll('button,.meter i')].flatMap(element=>['', '::before','::after'].map(pseudo=>getComputedStyle(element,pseudo||null).transitionDuration))}));
 const before=await transforms();await page.waitForTimeout(250);const after=await transforms();
 assert.equal(after.effective,'true',stage+' effective CSS setting');
 assert.deepEqual(after.dust,before.dust,stage+' freezes dust');assert.deepEqual(after.shake,[0,0,0],stage+' disables shake');
 assert.ok(after.transitions.length>0&&after.transitions.every(value=>value.split(',').every(part=>parseFloat(part)===0)),stage+' zero CSS transitions');
 (report.presentation||=[]).push({stage,dustDelta:0,...after});
}
async function boot(stage){await bootMotionPage(page,url,report.samples,stage,ready);await verify(stage);}
try{
  runner=await harness();page=await runner.browser.newPage({reducedMotion:'reduce'});
  page.on('pageerror',e=>report.errors.push(e.message));page.on('console',e=>{if(e.type()==='error')report.errors.push(e.text());});
  await boot('fresh system reduce');await page.click('[data-action="begin"]');
  await page.evaluate(()=>document.querySelector('#world').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await page.waitForFunction(()=>hollowCrownDiagnostics.snapshot().overlay==='graphics-error');await verify('context lost');
  await page.click('[data-action="reload"]');await recoverMotionPage(page,'reduce',report.samples,'graphics recovery',ready);await verify('graphics reload');
  await page.evaluate(KEY=>{const raw=localStorage.getItem(KEY);localStorage.setItem(KEY+'.backup',raw);localStorage.setItem(KEY,'broken');},KEY);
  await boot('corrupt primary backup recovery');
  for(const malformed of ['[]','null']){
    await page.evaluate(({KEY,malformed})=>{localStorage.setItem(KEY,malformed);localStorage.setItem(KEY+'.backup',malformed);},{KEY,malformed});
    await boot('primary and backup '+malformed+' rebuilt');
  }
  for(const preference of ['no-preference','reduce']){await emulateMotion(page,preference,report.samples);await verify('dynamic '+preference);}
  await page.click('[data-action="tutorial"]');await measurePresentation('implicit reduce');
  await page.keyboard.press('Escape');await page.click('[data-action="settings"]');
  for(const explicit of [false,true]){
    await page.locator('[data-setting="reducedMotion"]').setChecked(explicit);
    await emulateMotion(page,explicit?'no-preference':'reduce',report.samples);await verify('explicit '+explicit+' after media',explicit);
    if(explicit)await measurePresentation('explicit true OS no-preference');
    await page.reload();await recoverMotionPage(page,explicit?'no-preference':'reduce',report.samples,'explicit '+explicit,ready);await verify('explicit '+explicit+' after reload',explicit);
    if(explicit){await measurePresentation('explicit true after reload');await emulateMotion(page,'reduce',report.samples);await verify('explicit true dynamic reduce',true);await emulateMotion(page,'no-preference',report.samples);await verify('explicit true dynamic no-preference',true);await measurePresentation('explicit true after dynamic OS change');}
    if(!explicit)await page.click('[data-action="settings"]');
  }
  assert.deepEqual(report.errors,[]);report.passed=true;
}catch(error){report.passed=false;report.failure=error.stack;console.error(error);process.exitCode=1;}
finally{try{await writeFile(artifact('motion-lifecycle.json'),JSON.stringify(report,null,2));}finally{try{if(page)await clearMotion(page);}finally{await runner?.cleanup();}}}

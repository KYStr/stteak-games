import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {harness,url,artifact} from './test-config.mjs';
import {sampleMotion,emulateMotion,waitForMotionMedia} from './motion-observations.mjs';
const KEY='stteak.hollow-crown.v1',report={samples:[],errors:[]};
let runner,page;
const ready=()=>page.waitForFunction(()=>window.hollowCrownDiagnostics?.metrics().render.frameSamples>=3,null,{timeout:60000});
async function verify(stage,explicit){
  const sample=await sampleMotion(page,report.samples,stage);
  if(explicit===undefined){assert.notEqual(sample.settings.reducedMotionExplicit,true,stage+' implicit preference');assert.equal(sample.settings.reducedMotion,sample.media,stage+' media/settings mismatch');}
  else{assert.equal(sample.settings.reducedMotionExplicit,true,stage+' override flag');assert.equal(sample.settings.reducedMotion,explicit,stage+' explicit choice');}
  await writeFile(artifact('motion-progress.json'),JSON.stringify(report,null,2));
}
async function boot(stage){await page.goto(url);await ready();await waitForMotionMedia(page,true,report.samples,stage);await verify(stage);}
try{
  runner=await harness();page=await runner.browser.newPage({reducedMotion:'reduce'});
  page.on('pageerror',e=>report.errors.push(e.message));page.on('console',e=>{if(e.type()==='error')report.errors.push(e.text());});
  await boot('fresh system reduce');await page.click('[data-action="begin"]');
  await page.evaluate(()=>document.querySelector('#world').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await page.waitForFunction(()=>hollowCrownDiagnostics.snapshot().overlay==='graphics-error');await verify('context lost');
  await page.click('[data-action="reload"]');await ready();await waitForMotionMedia(page,true,report.samples,'graphics reload');await verify('graphics reload');
  await page.evaluate(KEY=>{const raw=localStorage.getItem(KEY);localStorage.setItem(KEY+'.backup',raw);localStorage.setItem(KEY,'broken');},KEY);
  await boot('corrupt primary backup recovery');
  for(const malformed of ['[]','null']){
    await page.evaluate(({KEY,malformed})=>{localStorage.setItem(KEY,malformed);localStorage.setItem(KEY+'.backup',malformed);},{KEY,malformed});
    await boot('primary and backup '+malformed+' rebuilt');
  }
  for(const preference of ['no-preference','reduce']){await emulateMotion(page,preference,report.samples);await verify('dynamic '+preference);}
  // Capture actual view-owned transforms, without introducing a runtime test API.
  await page.evaluate(async()=>{const {SceneView}=await import('./scene.js'),render=SceneView.prototype.render;SceneView.prototype.render=function(...args){window.motionView=this;return render.apply(this,args);};});
  await page.click('[data-action="tutorial"]');await page.waitForFunction(()=>!!window.motionView);
  const transforms=()=>page.evaluate(()=>({dust:Array.from(motionView.dust.instanceMatrix.array),shake:motionView.cameraShake.offset.toArray(),transitions:[...document.querySelectorAll('*')].map(element=>getComputedStyle(element).transitionDuration)}));
  const before=await transforms();await page.waitForTimeout(250);const after=await transforms();
  assert.deepEqual(after.dust,before.dust,'reduced motion freezes dust');assert.deepEqual(after.shake,[0,0,0],'reduced motion disables camera shake');
  assert.ok(after.transitions.every(value=>value.split(',').every(part=>parseFloat(part)===0)),'reduced motion has zero CSS transition durations');report.presentation={dustDelta:0,shake:after.shake,transitions:after.transitions};
  await page.keyboard.press('Escape');await page.click('[data-action="settings"]');
  for(const explicit of [false,true]){
    await page.locator('[data-setting="reducedMotion"]').setChecked(explicit);
    await emulateMotion(page,explicit?'no-preference':'reduce',report.samples);await verify('explicit '+explicit+' after media',explicit);
    await page.reload();await ready();await verify('explicit '+explicit+' after reload',explicit);
    if(!explicit)await page.click('[data-action="settings"]');
  }
  assert.deepEqual(report.errors,[]);report.passed=true;
}catch(error){report.passed=false;report.failure=error.stack;console.error(error);process.exitCode=1;}
finally{try{await writeFile(artifact('motion-lifecycle.json'),JSON.stringify(report,null,2));}finally{await runner?.cleanup();}}

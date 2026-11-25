import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const execute=promisify(execFile);
test('CDP transport owns only new contexts and preserves the raw sampler response',async()=>{
 const folder=await mkdtemp(join(tmpdir(),'hollow-transport-'));
 try{
  const fake=join(folder,'playwright.mjs');await writeFile(fake,`
   import assert from 'node:assert/strict';
   const contexts=[];let disconnected=false;
   export const chromium={async connectOverCDP(endpoint){assert.equal(endpoint,'http://bridge.invalid:9222');return {async newContext(options){const context={async newPage(){return {context:()=>context}},async newCDPSession(){return {async send(method){return {profile:{head:{id:1},samples:[{size:42}]}}}}},async close(){context.closed=true}};contexts.push(context);return context},version(){return 'mock'},async close(){assert.equal(contexts.length,2);assert.ok(contexts.every(c=>c.closed));assert.equal(disconnected,false);disconnected=true}}},launch(){throw Error('CDP must not launch local Chrome')}};
  `);
  const config=new URL('../../hollow-crown/test-config.mjs',import.meta.url).href;
  const result=await execute(process.execPath,['--input-type=module','-e',`
   import assert from 'node:assert/strict';
   import {writeSync} from 'node:fs';
   const {harness,url,origin,artifactDir}=await import(${JSON.stringify(config)});
   assert.equal(url,'http://bridge.invalid:8122/games/hollow-crown/');assert.equal(origin,'http://bridge.invalid:8122');
   const runner=await harness(),page=await runner.browser.newPage({viewport:{width:1280,height:720}});await runner.browser.newContext({hasTouch:true});
   const session=await page.context().newCDPSession(page);assert.equal((await session.send('HeapProfiler.stopSampling')).profile.samples[0].size,42);
   await runner.cleanup();await runner.cleanup();writeSync(1,artifactDir+'\\n');
  `],{env:{...process.env,HOLLOW_CDP_URL:'http://bridge.invalid:9222',HOLLOW_BASE_URL:'http://bridge.invalid:8122/games/hollow-crown/',PLAYWRIGHT_PATH:fake,HOLLOW_CAPTURE_PROFILE:'1',HOLLOW_ARTIFACT_DIR:folder,HOLLOW_EVIDENCE_DIR:''}});
  const artifacts=result.stdout.trim();assert.deepEqual(JSON.parse(await readFile(join(artifacts,'allocation-profile-0.json'),'utf8')),{profile:{head:{id:1},samples:[{size:42}]}});assert.equal((await readdir(artifacts)).length,1);
 }finally{await rm(folder,{recursive:true,force:true});}
});

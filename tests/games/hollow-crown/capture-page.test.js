import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {capturePage} from '../../hollow-crown/capture-page.mjs';

for(const failure of [null,'protocol','timeout'])test(`compositor capture ${failure||'success'} preserves artifact/error contract`,async()=>{
 const directory=await mkdtemp(join(tmpdir(),'hollow-capture-')),path=join(directory,'moment.png'),calls=[];
 const png=Buffer.from('89504e470d0a1a0a','hex');let detached=0;
 const page={url:()=> 'http://fixture/game',viewportSize:()=>({width:1280,height:720}),evaluate:async()=>({hidden:false,fonts:'loaded'}),context:()=>({newCDPSession:async()=>({
  async send(method,params){calls.push({method,params});if(failure==='protocol')throw Error('surface unavailable');if(failure==='timeout')return new Promise(()=>{});return {data:png.toString('base64')};},
  async detach(){detached++;}
 })})};
 try{
  if(failure){
   await assert.rejects(capturePage(page,{path,timeout:20,attempts:1}),failure==='timeout'?/timed out after 20ms/:/surface unavailable/);
   const diagnostic=JSON.parse(await readFile(path+'.failure.json','utf8'));
   assert.equal(diagnostic.path,path);assert.equal(diagnostic.url,'http://fixture/game');assert.equal(diagnostic.page.fonts,'loaded');assert.ok(diagnostic.elapsedMs>=0);
   await assert.rejects(readFile(path),{code:'ENOENT'});
  }else{await capturePage(page,{path});assert.deepEqual(await readFile(path),png);}
  assert.equal(detached,1);assert.deepEqual(calls,[{method:'Page.captureScreenshot',params:{format:'png',fromSurface:true,captureBeyondViewport:false}}]);
 }finally{await rm(directory,{recursive:true,force:true});}
});

test('bounded retries use fresh sessions and retain diagnostics when the window surface recovers',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'hollow-capture-retry-')),path=join(directory,'moment.png');
 const calls=[];let sessions=0,detached=0;
 const page={url:()=> 'http://fixture/game',viewportSize:()=>({width:390,height:844}),evaluate:async()=>({hidden:false}),context:()=>({newCDPSession:async()=>{
  sessions++;return {send:async(method,params)=>{calls.push(params);if(params.fromSurface)throw Error('compositor busy');return {data:Buffer.from('PNG fixture').toString('base64')};},detach:async()=>{detached++;}};
 }})};
 try{
  await capturePage(page,{path,timeout:20});
  assert.equal(sessions,3);assert.equal(detached,3);assert.deepEqual(calls.map(p=>p.fromSurface),[true,true,false]);
  assert.equal(await readFile(path,'utf8'),'PNG fixture');
  const report=JSON.parse(await readFile(path+'.capture.json','utf8'));assert.equal(report.attempts.length,3);assert.match(report.attempts[0].error,/compositor busy/);assert.equal(report.attempts[2].passed,true);
 }finally{await rm(directory,{recursive:true,force:true});}
});

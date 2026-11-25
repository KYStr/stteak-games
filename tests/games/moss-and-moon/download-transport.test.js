import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import vm from 'node:vm';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {downloadFromUI} from '../../moss-and-moon/downloads.mjs';

// Exercise real Blob URL capture/transfer with early CDP events, independently
// of browser availability. These tests do not claim a remote Chrome verification.
function fixture({state='completed',extraBytes=0,contextId='owned'}={}) {
 const calls=[],cdp=new EventEmitter();let detached=0;
 cdp.send=async(method,params)=>{calls.push({method,params});};
 cdp.detach=async()=>{detached++;};
 const target={send:async()=>({targetInfo:{browserContextId:contextId}}),detach:async()=>{}};
 const browser={newBrowserCDPSession:async()=>cdp,contexts:()=>[context]};
 const context={browser:()=>browser,newCDPSession:async()=>target};
 const sandbox=vm.createContext({URL:class extends URL {},Blob,fetch,btoa,navigator:{platform:'Win32'}});
 sandbox.window=sandbox;
 let pendingDownload;
 const page={context:()=>context,waitForEvent:()=>new Promise(r=>{pendingDownload=r;}),evaluate:async(fn,arg)=>{
  sandbox.argument=arg;return vm.runInContext('('+fn.toString()+')(argument)',sandbox);
 }};
 const payload=JSON.stringify({game:'moss-and-moon',state:{festival:true,unicode:'月光'}});
 const trigger=async()=>{
  const url=vm.runInContext('URL.createObjectURL(new Blob(['+JSON.stringify(payload)+'],{type:"application/json"}))',sandbox);
  cdp.emit('Browser.downloadWillBegin',{guid:'ours',url});
  cdp.emit('Browser.downloadProgress',{guid:'foreign',state:'canceled'});
  cdp.emit('Browser.downloadProgress',{guid:'ours',state,receivedBytes:Buffer.byteLength(payload)+extraBytes});
  pendingDownload({url:()=>url,suggestedFilename:()=> 'export.json'});
  // This is safe because capture's fetch began before the UI revoke timer.
  URL.revokeObjectURL(url);
 };
 return {page,trigger,calls,payload,detached:()=>detached,sandbox};
}
async function remote(run) {
 const prior=process.env.MOSS_CDP_URL,transport=process.env.MOSS_DOWNLOAD_TRANSPORT;
 process.env.MOSS_CDP_URL='http://test.invalid';delete process.env.MOSS_DOWNLOAD_TRANSPORT;
 try {await run();} finally {
  if(prior===undefined)delete process.env.MOSS_CDP_URL;else process.env.MOSS_CDP_URL=prior;
  if(transport===undefined)delete process.env.MOSS_DOWNLOAD_TRANSPORT;else process.env.MOSS_DOWNLOAD_TRANSPORT=transport;
 }
}
test('CDP UI export saves exact Blob bytes after owned download completion, including early events',()=>remote(async()=>{
 const f=fixture(),dir=await mkdtemp(join(tmpdir(),'moss-download-test-'));
 try {
  const download=await downloadFromUI(f.page,f.trigger);
  await download.saveAs(join(dir,'export.json'));
  assert.equal(await readFile(join(dir,'export.json'),'utf8'),f.payload);
  const behavior=f.calls.find(c=>c.method==='Browser.setDownloadBehavior').params;
  assert.equal(behavior.browserContextId,'owned');assert.equal(behavior.behavior,'allowAndName');
  assert.match(behavior.downloadPath,/^[A-Z]:\\/);assert.equal(f.detached(),1);
  assert.equal(vm.runInContext('Object.keys(window).some(k=>k.startsWith("__mossDownload_"))',f.sandbox),false);
 } finally {await rm(dir,{recursive:true,force:true});}
}));
test('CDP canceled UI download remains a raw failure',()=>remote(async()=>{
 const f=fixture({state:'canceled'});
 await assert.rejects(downloadFromUI(f.page,f.trigger),/download canceled/);assert.equal(f.detached(),1);
}));
test('CDP completion cannot pass with missing exported bytes',()=>remote(async()=>{
 const f=fixture({extraBytes:1});
 await assert.rejects(downloadFromUI(f.page,f.trigger),/all bytes of the completed download/);
}));
test('CDP transport refuses the shared default context',()=>remote(async()=>{
 const f=fixture({contextId:undefined});
 // Explicitly override the default fixture value.
 f.page.context().newCDPSession=async()=>({send:async()=>({targetInfo:{}}),detach:async()=>{}});
 await assert.rejects(downloadFromUI(f.page,f.trigger),/owned isolated context/);
 assert.equal(f.calls.length,0);
}));
test('local transport retains native Download.saveAs',async()=>{
 const prior=process.env.MOSS_CDP_URL;delete process.env.MOSS_CDP_URL;
 try {
  let saved,triggered=false;
  const page={waitForEvent:async event=>{assert.equal(event,'download');return {saveAs:async path=>{saved=path;}};}};
  const download=await downloadFromUI(page,async()=>{triggered=true;});
  await download.saveAs('/tmp/native-export.json');assert.equal(saved,'/tmp/native-export.json');assert.equal(triggered,true);
 } finally {if(prior!==undefined)process.env.MOSS_CDP_URL=prior;}
});

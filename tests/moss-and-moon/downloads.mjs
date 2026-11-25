import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import {writeFile} from 'node:fs/promises';

// A CDP connection controls Chrome on another host. Playwright's artifact path
// belongs to Node's host, so neither its download directory nor file copy is a
// usable transport. Keep the real UI download and require Chrome completion;
// carry its Blob bytes back through the page's existing CDP connection.
export async function downloadFromUI(page, trigger) {
 if(!process.env.MOSS_CDP_URL || process.env.MOSS_DOWNLOAD_TRANSPORT==='native') {
  const pending=page.waitForEvent('download');
  pending.catch(()=>{});
  await trigger();
  const download=await pending;
  return {saveAs:path=>download.saveAs(path),evidence:{transport:'playwright-native'}};
 }
 const context=page.context(),cdp=await context.browser().newBrowserCDPSession();
 const key='__mossDownload_'+randomUUID().replaceAll('-','');
 let timer,resolveProgress,rejectProgress,guid;
 const events=[];
 const progress=new Promise((resolve,reject)=>{resolveProgress=resolve;rejectProgress=reject;});
 // Attach immediately: a canceled download must never become an unhandled rejection.
 progress.catch(()=>{});
 const began=e=>{if(e.url===expectedURL)guid=e.guid;events.push({kind:'begin',...e});};
 let expectedURL;
 const changed=e=>{
  events.push({kind:'progress',...e});
  if(e.guid!==guid)return;
  if(e.state==='completed')resolveProgress(e);
  if(e.state==='canceled')rejectProgress(new Error('CDP UI export download canceled: '+JSON.stringify(e)));
 };
 try {
  const target=await context.newCDPSession(page);
  let targetInfo;
  try {({targetInfo}=await target.send('Target.getTargetInfo'));} finally {await target.detach();}
  assert.ok(targetInfo.browserContextId,'download transport requires an owned isolated context');
  assert.ok(context.browser().contexts().includes(context),'context is owned by this connection');
  const platform=await page.evaluate(()=>navigator.platform);
  const root=process.env.MOSS_CDP_DOWNLOAD_DIR || (platform.startsWith('Win')?'C:\\Windows\\Temp':'/tmp');
  const downloadPath=root+(platform.startsWith('Win')?'\\':'/')+'moss-export-'+randomUUID();
  // This override is scoped to our context, never the shared/default context.
  await cdp.send('Browser.setDownloadBehavior',{behavior:'allowAndName',browserContextId:targetInfo.browserContextId,downloadPath,eventsEnabled:true});
  cdp.on('Browser.downloadWillBegin',began);
  cdp.on('Browser.downloadProgress',changed);
  // Start reading the actual Blob URL synchronously when the UI creates it,
  // before its 1-second revoke timer. No save/game state is read or changed.
  await page.evaluate(key=>{
   const original=URL.createObjectURL;
   const capture={original,url:null,bytes:null};window[key]=capture;
   URL.createObjectURL=function(blob){
    const url=original.call(this,blob);
    if(blob.type==='application/json'&&!capture.url){
     capture.url=url;
     capture.bytes=fetch(url).then(r=>{if(!r.ok)throw new Error('Export Blob fetch HTTP '+r.status);return r.arrayBuffer();})
      .then(buffer=>{let value='';for(const byte of new Uint8Array(buffer))value+=String.fromCharCode(byte);return btoa(value);});
     capture.bytes.catch(()=>{});
    }
    return url;
   };
  },key);
  // Playwright's event identifies the exact UI-generated URL and filename.
  // Start events can arrive before the click acknowledgement/URL read, so match
  // the retained begin event after obtaining the native Download object.
  timer=setTimeout(()=>rejectProgress(new Error('CDP UI export completion timed out: '+JSON.stringify(events))),90000);
  const pending=page.waitForEvent('download');
  pending.catch(()=>{});
  await trigger();
  const download=await pending;
  expectedURL=download.url();
  const begin=events.find(e=>e.kind==='begin'&&e.url===expectedURL);
  if(begin)guid=begin.guid;
  for(const e of events)if(e.kind==='progress')changedReplay(e);
  function changedReplay(e){
   if(e.guid!==guid)return;
   if(e.state==='completed')resolveProgress(e);
   if(e.state==='canceled')rejectProgress(new Error('CDP UI export download canceled: '+JSON.stringify(e)));
  }
  const completion=await progress;
  const captured=await page.evaluate(async key=>({url:window[key].url,base64:await window[key].bytes}),key);
  assert.equal(captured.url,expectedURL,'captured bytes belong to the actual UI download');
  const bytes=Buffer.from(captured.base64,'base64');
  assert.ok(bytes.length>0,'UI export is nonempty');
  assert.equal(bytes.length,completion.receivedBytes,'all bytes of the completed download transported');
  const evidence={transport:'cdp-page-blob',url:expectedURL,filename:download.suggestedFilename(),downloadPath,events,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
  return {saveAs:async path=>{await writeFile(path,bytes);},evidence};
 } catch(error) {
  error.message+='\nCDP download events: '+JSON.stringify(events);
  throw error;
 } finally {
  clearTimeout(timer);
  await page.evaluate(key=>{const c=window[key];if(c){URL.createObjectURL=c.original;delete window[key];}},key).catch(()=>{});
  cdp.off('Browser.downloadWillBegin',began);cdp.off('Browser.downloadProgress',changed);
  await cdp.detach();
 }
}

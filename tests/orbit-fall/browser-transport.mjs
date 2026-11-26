import {createWriteStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {access,writeFile} from 'node:fs/promises';
import {isAbsolute} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';

export async function resolvePlaywright(){
 const candidates=[process.env.ORBIT_PLAYWRIGHT_CORE,'/workspace/stteak8/tools/node_modules/playwright-core/index.mjs',fileURLToPath(new URL('../../../../tools/node_modules/playwright-core/index.mjs',import.meta.url)),'/opt/muse/assets/spaces/ts-runtime/dist/node_modules/playwright-core/index.mjs'].filter(Boolean);
 for(const path of candidates){const url=path.startsWith('file:')?new URL(path):pathToFileURL(isAbsolute(path)?path:fileURLToPath(new URL(path,pathToFileURL(process.cwd()+'/'))));try{await access(url)}catch{continue}return import(url.href)}
 throw Error('playwright-core unavailable; set ORBIT_PLAYWRIGHT_CORE to its index.mjs');
}
// For a CDP connection Playwright Browser.close() disconnects the client. Close
// only contexts created through this wrapper before that disconnect, never the
// default context, unrelated contexts, or a Browser.close CDP command.
export function ownConnectedBrowser(browser){
 const owned=new Set();let closing=false,closePromise;
 return new Proxy(browser,{get(target,key){
  if(key==='contexts')return ()=>[...owned];
  if(key==='newContext')return async options=>{if(closing)throw Error('Browser transport is closing');const context=await target.newContext(options);if(closing){await context.close();throw Error('Browser transport closed during context creation')}owned.add(context);context.on('close',()=>owned.delete(context));return context};
  if(key==='close')return ()=>closePromise??=(async()=>{closing=true;try{const results=await Promise.allSettled([...owned].map(c=>c.close()));const failure=results.find(r=>r.status==='rejected');if(failure)throw failure.reason}finally{owned.clear();await target.close()}})();
  if(key==='newPage')return async()=>{throw Error('Create pages in an owned newContext()')};
  const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;
 }});
}
export async function openBrowser(){
 const {chromium}=await resolvePlaywright();
 if(process.env.ORBIT_CDP_URL)return ownConnectedBrowser(await chromium.connectOverCDP(process.env.ORBIT_CDP_URL));
 return chromium.launch({executablePath:process.env.ORBIT_CHROME_EXECUTABLE||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--renderer-process-limit=1','--num-raster-threads=1','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
}

// Prefer the artifact; only a canceled remote artifact may use the captured blob.
export async function saveDownload(download,path,canceledFallback){
 try{
 const stream=typeof download.createReadStream==='function'?await download.createReadStream():null;
 if(stream){await pipeline(stream,createWriteStream(path));return}
 await download.saveAs(path);
 }catch(error){
  if(!canceledFallback||! /canceled|cancelled/i.test(error.message))throw error;
  await writeFile(path,await canceledFallback());
 }
}

export async function downloadDiagnostics(page,button,path){
 await page.evaluate(()=>{
  const create=URL.createObjectURL,click=HTMLAnchorElement.prototype.click,blobs=new Map();
  let captured=null;
  URL.createObjectURL=function(blob){const url=create.call(this,blob);blobs.set(url,blob);return url};
  HTMLAnchorElement.prototype.click=function(){if(this.download&&blobs.has(this.href))captured={filename:this.download,blob:blobs.get(this.href)};return click.call(this)};
  window.testDiagnosticsDownload={read:async()=>{if(!captured)throw Error('No diagnostics export blob captured');return captured.blob.text()},restore:()=>{URL.createObjectURL=create;HTMLAnchorElement.prototype.click=click;delete window.testDiagnosticsDownload}};
 });
 try{
  const [download]=await Promise.all([page.waitForEvent('download'),button.click()]);
  await saveDownload(download,path,()=>page.evaluate(()=>window.testDiagnosticsDownload.read()));
 }finally{await page.evaluate(()=>window.testDiagnosticsDownload.restore())}
}

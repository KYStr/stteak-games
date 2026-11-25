// Run the normal profile with a separately owned renderer allocating concurrently.
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdir,writeFile} from 'node:fs/promises';
import {openBrowser} from './browser.mjs';
const artifacts=process.env.MOSS_ARTIFACTS||'/tmp/moss-r7-profile-foreign';
await mkdir(artifacts,{recursive:true});
let browser,context;
const report={};
try {
 browser=await openBrowser();context=await browser.newContext();
 const foreign=await context.newPage();
 await foreign.goto('data:text/html,<title>Foreign allocation control</title>');
 await foreign.evaluate(()=>{window.__foreignRing=[];setInterval(()=>{
  for(let i=0;i<10000;i++)window.__foreignRing[i%128]={i,payload:new Array(100).fill(i)};
 },10);});
 report.foreignAllocating=true;
 const child=spawn(process.execPath,[new URL('./profile.mjs',import.meta.url).pathname],{stdio:'inherit',env:process.env});
 const [code,signal]=await once(child,'exit');report.profileExit=code;report.signal=signal;process.exitCode=code??1;
} catch(error) {report.error=String(error);process.exitCode=1;console.error(error);}
finally {await context?.close();await browser?.close();await writeFile(artifacts+'/foreign-control.json',JSON.stringify(report,null,2));}

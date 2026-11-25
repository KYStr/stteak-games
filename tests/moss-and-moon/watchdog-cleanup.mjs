import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {once} from 'node:events';
import {openBrowser} from './browser.mjs';
import {base} from './server.mjs';
import {spawn} from 'node:child_process';
import {createHostBudget,startHostWatchdog} from './host-budget.mjs';
const artifacts=process.env.MOSS_ARTIFACTS||'/tmp/moss-and-moon-acceptance';
await mkdir(artifacts,{recursive:true});
let server,browser,watchdog;
const timers=new Set(),report={};let scratch,context,page;
try {
 server=spawn(process.execPath,['-e',"const s=require('http').createServer((q,r)=>r.end('owned watchdog resource'));s.listen(0,'127.0.0.1',()=>console.log(s.address().port))"],{stdio:['ignore','pipe','pipe']});
 const port=await new Promise((resolve,reject)=>{server.stdout.once('data',d=>resolve(Number(String(d).trim())));server.once('error',reject);server.once('exit',(code,signal)=>reject(new Error('Scratch server exited before port: '+JSON.stringify({code,signal}))));});
 scratch='http://127.0.0.1:'+port;
 assert.equal((await fetch(scratch)).status,200);
 browser=await openBrowser({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 context=await browser.newContext();page=await context.newPage();assert.equal((await page.goto(base)).status(),200,'game response is HTTP 200');
 const clock=createHostBudget();
 await new Promise((resolve,reject)=>{
  watchdog=startHostWatchdog(clock,{limitMs:2000,
   schedule:fn=>{const id=setInterval(fn,1000);timers.add(id);return id;},
   cancel:id=>{clearInterval(id);timers.delete(id);},
   onExhausted:async budget=>{
    report.stopReason='charged-watchdog-exhausted';report.budget=budget;
    try {await browser.close();resolve();}catch(error){reject(error);}
   }});
 });
 assert.equal(browser.isConnected(),false);assert.equal(timers.size,0);assert.equal(page.isClosed(),true);
 report.ownedContextClosed=page.isClosed();
 if(process.env.MOSS_CDP_URL){report.sharedChromeStatus=(await fetch(new URL('/json/version',process.env.MOSS_CDP_URL))).status;assert.equal(report.sharedChromeStatus,200);}
 report.browserDisconnected=true;report.remainingTimers=timers.size;
} finally {
 watchdog?.stop();await browser?.close();
 if(server&&server.exitCode===null){const exited=once(server,'exit');server.kill('SIGTERM');await exited;}
 report.serverExit=server?.exitCode;report.serverSignal=server?.signalCode;
 await writeFile(artifacts+'/watchdog-cleanup.json',JSON.stringify(report,null,2));
}
await assert.rejects(fetch(scratch,{signal:AbortSignal.timeout(1000)}),'owned HTTP server must be closed');
report.serverClosed=true;
await writeFile(artifacts+'/watchdog-cleanup.json',JSON.stringify(report,null,2));
console.log('PASS forced watchdog closes browser, both timers and owned HTTP server',JSON.stringify(report));

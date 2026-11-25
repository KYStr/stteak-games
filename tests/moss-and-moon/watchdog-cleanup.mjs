import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {once} from 'node:events';
import {chromium,executablePath} from './browser.mjs';
import {base,ensureServer} from './server.mjs';
import {createHostBudget,startHostWatchdog} from './host-budget.mjs';
const artifacts=process.env.MOSS_ARTIFACTS||'/tmp/moss-and-moon-acceptance';
await mkdir(artifacts,{recursive:true});
let server,browser,watchdog;
const timers=new Set(),report={};
try {
 server=await ensureServer();assert.ok(server,'cleanup probe requires its own server');
 browser=await chromium.launch({executablePath,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage();await page.goto(base);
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
 assert.equal(browser.isConnected(),false);assert.equal(timers.size,0);
 report.browserDisconnected=true;report.remainingTimers=timers.size;
} finally {
 watchdog?.stop();await browser?.close();
 if(server&&server.exitCode===null){const exited=once(server,'exit');server.kill('SIGTERM');await exited;}
 report.serverExit=server?.exitCode;report.serverSignal=server?.signalCode;
 await writeFile(artifacts+'/watchdog-cleanup.json',JSON.stringify(report,null,2));
}
await assert.rejects(fetch(base,{signal:AbortSignal.timeout(1000)}),'owned HTTP server must be closed');
report.serverClosed=true;
await writeFile(artifacts+'/watchdog-cleanup.json',JSON.stringify(report,null,2));
console.log('PASS forced watchdog closes browser, both timers and owned HTTP server',JSON.stringify(report));

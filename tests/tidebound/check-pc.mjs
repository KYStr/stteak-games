import {spawn} from 'node:child_process';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createWriteStream} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {cdpEndpoint,pcBase,playwright,servedHash,disconnect} from './browser-runner.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const output=resolve(process.env.TIDEBOUND_ARTIFACTS||root+'games/tidebound/test-results/pc');
await mkdir(output,{recursive:true});
const report={passed:false,status:'running',startedAt:new Date().toISOString(),requiredScopes:['unit','smoke','regressions','story','bots','performance','lifecycle'],scopes:[],errors:[]};
const persist=()=>writeFile(output+'/check-pc.json',JSON.stringify(report,null,2)+'\n');
await persist();
let child,interrupted=false;
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{interrupted=true;report.interrupted=signal;child?.kill(signal);process.exitCode=130;});
async function probe(){
 const {chromium}=await playwright();let browser,context;
 try{
  browser=await chromium.connectOverCDP(cdpEndpoint);context=await browser.newContext();const page=await context.newPage();page.setDefaultNavigationTimeout(120000);
  // An owned same-origin document lets fetch run on the PC, without assuming
  // that the VM also forwards port 8122. The runtime request is not intercepted.
  await page.route(pcBase+'qa-hash.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><title>Runtime hash probe</title>'}));
  await page.goto(pcBase+'qa-hash.html',{waitUntil:'domcontentloaded'});
  const server=await page.evaluate(async base=>{const r=await fetch(base,{cache:'no-store'});return{status:r.status,isGame:(await r.text()).includes('逐潮')};},pcBase);
  if(server.status!==200)throw Error('PC server HTTP '+server.status);
  return{sha256:await servedHash(page,pcBase),server};
 }finally{await context?.close();await disconnect(browser);}
}
async function run(command,args,env,log){
 const stream=createWriteStream(log);
 try{return await new Promise(resolve=>{child=spawn(command,args,{cwd:root,env:{...process.env,...env},stdio:['ignore','pipe','pipe']});child.stdout.pipe(stream,{end:false});child.stderr.pipe(stream,{end:false});child.once('error',e=>{stream.write(e.stack+'\n');resolve(1)});child.once('exit',(code,signal)=>resolve(code??(signal?130:1)));});}
 finally{child=null;await new Promise(r=>stream.end(r));}
}
try{
 if(!cdpEndpoint)throw Error('check:pc requires TIDEBOUND_CDP (for example http://127.0.0.1:9222)');
 report.bridgeBefore={version:await (await fetch(cdpEndpoint+'/json/version')).json(),targets:await (await fetch(cdpEndpoint+'/json/list')).json()};
 report.runtimeSha256=createHash('sha256').update(await readFile(root+'public/games/tidebound/game.js')).digest('hex');await persist();
 for(const name of report.requiredScopes){
  if(interrupted)break;
  const row={name,status:'running',exitCode:null,startedAt:new Date().toISOString(),beforeServedRuntimeSha256:'MISSING',afterServedRuntimeSha256:'MISSING'};report.scopes.push(row);await persist();
  try{
   row.beforeServedRuntimeSha256=(await probe()).sha256;
   const scopeOutput=output+'/'+name;await mkdir(scopeOutput,{recursive:true});row.log=scopeOutput+'/scope.log';
   row.exitCode=await run(name==='unit'?'npm':process.execPath,name==='unit'?['--prefix','games/tidebound','test']:[root+'tests/tidebound/acceptance.mjs'],{TIDEBOUND_SCENARIO:name,TIDEBOUND_ARTIFACTS:scopeOutput},row.log);
   row.afterServedRuntimeSha256=(await probe()).sha256;
   if(name!=='unit'){
    const result=JSON.parse(await readFile(scopeOutput+'/acceptance.json','utf8'));
    row.summary={passed:result.passed,phase:result.phase,checks:result.checks,failure:result.failure,errors:result.errors,requests:result.requests,networkFailures:result.networkFailures,performance:result.performance?.map(p=>({label:p.label,beforeHeap:p.before.heap,afterHeap:p.after.heap,growthPercent:(p.after.heap-p.before.heap)/p.before.heap*100}))};
    row.scopePassed=result.passed===true&&result.status==='passed';
   }else{const log=await readFile(row.log,'utf8');const count=key=>Number(log.match(new RegExp('(?:ℹ |# )'+key+' (\\d+)'))?.[1]??NaN);row.summary={tests:count('tests'),passed:count('pass'),failed:count('fail'),skipped:count('skipped')};row.scopePassed=row.exitCode===0&&row.summary.passed>0&&row.summary.failed===0&&row.summary.skipped===0;}
   row.hashMatched=row.beforeServedRuntimeSha256===report.runtimeSha256&&row.afterServedRuntimeSha256===report.runtimeSha256;
   row.status=row.exitCode===0&&row.scopePassed&&row.hashMatched?'passed':'failed';
  }catch(e){row.status='failed';row.failure=e.stack;row.exitCode=row.exitCode||1;}
  row.finishedAt=new Date().toISOString();await persist();console.log(JSON.stringify(row));
 }
 report.bridgeAfter={version:await (await fetch(cdpEndpoint+'/json/version')).json(),targets:await (await fetch(cdpEndpoint+'/json/list')).json()};
 report.passed=!interrupted&&report.scopes.length===report.requiredScopes.length&&report.scopes.every(s=>s.status==='passed'&&s.exitCode===0);
}catch(e){report.errors.push(e.stack);}
finally{report.status=report.passed?'passed':'failed';report.finishedAt=new Date().toISOString();await persist();process.exitCode=report.passed?0:(report.scopes.find(s=>s.exitCode)?.exitCode||1);console.log('check:pc',report.status,'report',output+'/check-pc.json');}

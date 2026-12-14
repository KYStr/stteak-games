import {test} from 'node:test';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {browserConfig,gateUpdatePhases,releasePassed,verifyServedBundle} from '../../neon-drift/runner-contract.mjs';
import {openBrowserSession,collectBrowserErrors,browserErrorsEmpty} from '../../neon-drift/browser-env.mjs';

test('runner aggregate rejects normal p95=7 even when ghost p95=1',()=>{
  const report={normalUpdate:{count:200,p95:7},ghostUpdate:{count:200,p95:1},failures:[]};
  assert.equal(gateUpdatePhases(report),false);assert.equal(report.failures.length,1);assert.match(report.failures[0],/normal/);
  const phases=Array.from({length:7},()=>({complete:true,passed:true}));
  phases[6].passed=report.failures.length===0;assert.equal(releasePassed(phases),false);
});
test('CPU phases need samples, finite timing and both p95 gates',()=>{
  for(const [normal,ghost,passed] of [[6,6,true],[1,7,false],[NaN,1,false]]){
    assert.equal(gateUpdatePhases({normalUpdate:{count:10,p95:normal},ghostUpdate:{count:10,p95:ghost},failures:[]}),passed);
  }
  assert.equal(gateUpdatePhases({normalUpdate:{count:0,p95:0},ghostUpdate:{count:1,p95:1},failures:[]}),false);
  assert.equal(releasePassed(Array.from({length:6},()=>({complete:true,passed:true}))),false);
});
test('CDP requires explicit HTTP game URL',()=>{
  assert.throws(()=>browserConfig({NEON_CDP_URL:'http://localhost:9232'}),/requires/);
  assert.throws(()=>browserConfig({NEON_GAME_URL:'file:///tmp/game'}),/HTTP/);
  assert.deepEqual(browserConfig({NEON_CDP_URL:'http://localhost:9232',NEON_GAME_URL:'http://localhost:8132/games/neon-drift/'}),{cdpURL:'http://localhost:9232',gameURL:'http://localhost:8132/games/neon-drift/',external:true});
});
test('CDP page and signal cleanup own contexts, never shared browser',async()=>{
  let attached=0,pages=0,contextsClosed=0,browserClosed=0,launched=0;
  const context={newPage:async()=>{pages++;return {};},close:async()=>{contextsClosed++;}};
  const browser={newContext:async()=>context,close:async()=>{browserClosed++;}};
  const driver={connectOverCDP:async url=>{assert.equal(url,'bridge');attached++;return browser;},launch:async()=>{launched++;return browser;}};
  const session=await openBrowserSession({cdpURL:'bridge'},driver);await session.newPage();
  process.emit('SIGTERM');await session.close();process.exitCode=0;
  assert.deepEqual({attached,pages,contextsClosed,browserClosed,launched},{attached:1,pages:1,contextsClosed:1,browserClosed:0,launched:0});
  const local=await openBrowserSession({},driver);await local.newPage();await local.close();assert.equal(browserClosed,1);assert.equal(launched,1);
});
test('served bundle hash accepts fresh bytes and rejects stale copies',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'neon-hash-'));const candidate=join(dir,'game.js');
  try{
    await writeFile(candidate,'candidate');
    const fresh=await verifyServedBundle('http://bridge/games/neon-drift/',candidate,async(url,options)=>{assert.equal(url,'http://bridge/games/neon-drift/game.js');assert.equal(options.cache,'no-store');return new Response('candidate');});
    assert.equal(fresh.match,true);
    await assert.rejects(verifyServedBundle('http://bridge/games/neon-drift/',candidate,async()=>new Response('old')),/Stale served bundle/);
    await assert.rejects(verifyServedBundle('http://bridge/games/neon-drift/',candidate,async()=>new Response('',{status:404})),/Bundle HTTP status/);
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('shutdown closes a context that finishes creation after the signal',async()=>{
  let resolveContext,closed=0,browserClosed=0;
  const context={close:async()=>{closed++;},newPage:async()=>{throw Error('must not create a page after shutdown');}};
  const session=await openBrowserSession({cdpURL:'bridge'},{connectOverCDP:async()=>({newContext:()=>new Promise(resolve=>{resolveContext=resolve;}),close:async()=>{browserClosed++;}})});
  const creating=session.newPage();await session.close();resolveContext(context);
  await assert.rejects(creating,/closed during context creation/);
  assert.equal(closed,1);assert.equal(browserClosed,0);
});

test('release aggregate rejects any incomplete or failing phase',()=>{
  for(let index=0;index<7;index++)for(const field of ['complete','passed']){
    const phases=Array.from({length:7},()=>({complete:true,passed:true}));
    phases[index][field]=false;assert.equal(releasePassed(phases),false);
  }
  assert.equal(releasePassed(Array.from({length:7},()=>({complete:true,passed:true}))),true);
});
test('all browser error collectors are installed before navigation',async()=>{
  const handlers={},report={};let exposed=false,initialized=false;
  const page={on:(name,handler)=>{handlers[name]=handler;},exposeFunction:async(name,handler)=>{assert.equal(name,'__neonPolicyViolation');handlers.policy=handler;exposed=true;},addInitScript:async()=>{assert.equal(exposed,true);initialized=true;}};
  await collectBrowserErrors(page,report);assert.equal(initialized,true);assert.equal(browserErrorsEmpty(report),true);
  handlers.console({type:()=> 'error',text:()=> 'console'});handlers.pageerror(Error('page'));
  handlers.requestfailed({url:()=> 'asset',failure:()=>({errorText:'failed'})});handlers.response({url:()=> 'missing',status:()=>404});handlers.policy({directive:'script-src'});
  for(const key of ['consoleErrors','pageErrors','failedRequests','httpErrors','policyViolations'])assert.equal(report[key].length,1);
  assert.equal(browserErrorsEmpty(report),false);
});

test('CDP CLI exits with its result after flushing even with a live client handle',()=>{
  const moduleURL=new URL('../../neon-drift/browser-env.mjs',import.meta.url).href;
  const result=spawnSync(process.execPath,['--input-type=module','-e',`import {finishBrowserProcess} from ${JSON.stringify(moduleURL)};setInterval(()=>{},1000);process.exitCode=7;process.stdout.write('flushed');await finishBrowserProcess({cdpURL:'bridge'});`],{encoding:'utf8',timeout:10000});
  assert.equal(result.error,undefined);assert.equal(result.status,7);assert.equal(result.stdout,'flushed');
});

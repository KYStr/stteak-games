import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {browserConfig,verifyServedBundle} from './runner-contract.mjs';
import {openBrowserSession,collectBrowserErrors,browserErrorsEmpty,finishBrowserProcess} from './browser-env.mjs';
const config=browserConfig(),output=process.env.NEON_ARTIFACT_DIR||'/tmp/neon-drift-smoke';
const candidate=fileURLToPath(new URL('../../public/games/neon-drift/game.js',import.meta.url));
await mkdir(output,{recursive:true});
const report={complete:false,passed:false,consoleErrors:[],pageErrors:[],failedRequests:[],httpErrors:[],policyViolations:[]};let session;
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{report.interrupted=true;process.exitCode=1;});
const checkpoint=async phase=>{report.phase=phase;await writeFile(join(output,'smoke.json'),JSON.stringify(report,null,2));};
try{
  assert.ok(config.cdpURL,'Bounded bridge smoke requires NEON_CDP_URL');
  report.bundleHash=await verifyServedBundle(config.gameURL,candidate);await checkpoint('hash-verified');
  session=await openBrowserSession(config);const page=await session.newPage();
  await collectBrowserErrors(page,report);await checkpoint('collectors-ready');
  const response=await page.goto(config.gameURL,{timeout:60000});assert.equal(response.status(),200);await checkpoint('loaded');
  await page.waitForFunction(()=>window.neonDrift?.snapshot().renderer.loadedCarAsset,null,{timeout:60000});
  await page.waitForTimeout(1000);
  report.snapshot=await page.evaluate(()=>neonDrift.snapshot());
  await page.screenshot({path:join(output,'smoke.png')});
  assert.ok(browserErrorsEmpty(report),'Zero console/page/request/HTTP/CSP errors');
  assert.ok(!report.interrupted,'Smoke interrupted');report.complete=report.passed=true;
}catch(error){report.exception=error.stack;process.exitCode=1;}
finally{await session?.close();if(report.interrupted)report.complete=report.passed=false;await writeFile(join(output,'smoke.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));}

await finishBrowserProcess(config);

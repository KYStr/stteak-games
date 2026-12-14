// Use one transport for independent contexts on a high-latency CDP bridge.
// Limit live WebGL contexts. A shared GPU reset pauses all active races.
import {runCases} from './acceptance.mjs';
import {chromium,finishBrowserProcess} from './browser-env.mjs';
import {browserConfig} from './runner-contract.mjs';
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const config=browserConfig(),output=process.env.NEON_ARTIFACT_DIR;
const groups=['matrix','tour','learning','opponents','lifecycle','controls'];
const report={cases:'all',complete:false,passed:false,groups:{},regressions:[]};
try{
  const browser=await chromium.connectOverCDP(config.cdpURL,{timeout:150000});
  const shared={queue:Promise.resolve(),driver:{connectOverCDP:()=>browser}};
  // Start the two longest drives first. Close each suite's contexts before
  // taking another group. Keep every failure, including unexpected pauses.
  const runs=[];
  let next=0;
  async function worker(){
    while(next<groups.length){
      const index=next++,group=groups[index];
      try{runs[index]={value:await runCases(group,join(output,group),shared)};}
      catch(reason){runs[index]={reason};}
    }
  }
  await Promise.all([worker(),worker(),worker()]);
  const results={};
  for(const [i,run] of runs.entries()){
    const group=groups[i],data=results[group]=run.value;
    report.groups[group]={path:group+'/acceptance.json',passed:data?.passed===true&&data.complete===true&&data.cases===group,exception:data?.exception||run.reason?.stack};
    if(data)report.regressions.push(...data.regressions);
  }
  assert.ok(groups.every(group=>report.groups[group].passed),'Every functional suite must complete and pass');
  // Cross-suite assertion from tourCompletion, now using independent saves.
  assert.ok(results.opponents.randomDrift.score<results.tour.tourStages[1].score);
  report.bundleHash=await shared.bundle;
  report.rebuild=await shared.rebuild;
  report.complete=report.passed=true;
}catch(error){report.exception=error.stack;process.exitCode=1;console.error(error);}
await writeFile(join(output,'acceptance.json'),JSON.stringify(report,null,2));
await finishBrowserProcess(config);

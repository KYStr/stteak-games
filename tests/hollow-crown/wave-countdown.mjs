// Supplemental sampling only: the original four allocation windows are unchanged.
import assert from 'node:assert/strict';
import {harness,url,artifact} from './test-config.mjs';
import {durableReport} from './durable-report.mjs';
import {inclusiveWindow} from './allocation-classifier.mjs';
const report={case:'successive isolated wave countdown steps',errors:[]},persist=durableReport(report,'wave-countdown.json');
let runner;
try{
 runner=await harness();const page=await runner.browser.newPage();page.on('pageerror',error=>report.errors.push(error.message));await page.goto(new URL('countdown-fixture.html',url).href);await page.waitForFunction(()=>!!window.countdownRules);
 await page.evaluate(async()=>{
  if(window.hollowCrownDiagnostics||document.querySelector('canvas'))throw Error('Countdown fixture booted the game renderer');
  const {createRun,step}=window.countdownRules;
  const run=createRun({seed:72});run.enemies.forEach(e=>{e.hp=0;});
  if(!run.pendingWaves.length)run.pendingWaves.push(['soldier']);
  step(run,{},.02);window.countdownSample={run,step,observations:[]};
  for(let i=0;i<5;i++){step(run,{},.02);countdownSample.observations.push(run.waveArrival);}
 });
 report.warmupObservations=await page.evaluate(()=>{const samples=countdownSample.observations.slice();countdownSample.observations.length=0;return samples;});
 report.resources=await page.evaluate(()=>performance.getEntriesByType('resource').map(entry=>entry.name));
 assert.ok(report.resources.every(name=>!/\/(main|scene)\.js(?:$|[?#])/.test(name)),'module fixture never loads main/SceneView');
 const cdp=await page.context().newCDPSession(page);
 await cdp.send('HeapProfiler.startSampling',{samplingInterval:16384,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});
 report.observations=await page.evaluate(()=>{
  const {run,step,observations}=countdownSample;
  for(let i=0;i<20;i++){step(run,{},.02);observations.push(run.waveArrival);}
  return observations;
 });
 const {profile}=await cdp.send('HeapProfiler.stopSampling');
 const allocationStacks=[];
 function walk(node,stack=[]){const next=[...stack,{function:node.callFrame.functionName,url:node.callFrame.url}];if(node.selfSize){const leaf=next.at(-1);allocationStacks.push({bytes:node.selfSize,leafOwner:/\/games\/hollow-crown\/(?!vendor\/|assets\/)[^/]+\.js$/.test(leaf.url)?'application':'browser/test',category:'other',stack:next});}for(const child of node.children||[])walk(child,next);}
 walk(profile.head);report.classified=inclusiveWindow({mode:'wave-countdown-supplement',frames:20,applicationHotLoopBytes:0,allocationStacks});report.allocationStacks=allocationStacks;persist();
 assert.equal(report.warmupObservations.length,5);assert.equal(report.observations.length,20);
 assert.ok([...report.warmupObservations,...report.observations].every((value,i,all)=>Number.isFinite(value)&&value>0&&(i===0||value<all[i-1])),'successive countdown steps exercised');
 assert.ok(!allocationStacks.some(row=>row.stack.some(frame=>/\/(main|scene)\.js$/.test(frame.url))),'no camp renderer/main stacks');
 assert.deepEqual(report.errors,[]);
 assert.equal(report.classified.additionalHotBytes,0,'supplement retains the zero additional-hot-byte gate');
 report.incomplete=false;report.passed=true;
}catch(error){report.failure=error.stack;process.exitCode=1;}finally{persist();await runner?.cleanup();}

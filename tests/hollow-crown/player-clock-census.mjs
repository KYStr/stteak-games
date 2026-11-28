// Isolate the production player kernel without any native JS clock calls.
// Cold/warm 100k-call diagnostics are not gameplay windows or a release gate.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {harness,url,artifact} from './test-config.mjs';
import {traceEdgeCensus} from './trace-edge-census.mjs';
import {retainedNumberCensus} from './retained-number-census.mjs';
const root=new URL('../../public/games/hollow-crown/',import.meta.url),report={gatePassClaim:false,scope:'Isolated updatePlayer; native performance.now throws during calls. Retained-dt instrumentation can force scalar boxing and cannot reconstruct old collected objects.',trackingScope:'Tracking totals are cumulative within each mode; warm census includes cold allocations. Sampling profiles measure separate loops.',probes:[],sources:{}};
let runner,cdp,tracing=false;
const hash=value=>createHash('sha256').update(value).digest('hex');
try{
 runner=await harness();report.browser=runner.browser.version();
 for(const mode of ['original','reload','retainedDt']){
  const page=await runner.browser.newPage();report.sources[mode]={};
  await page.route('**/games/hollow-crown/**',async route=>{
   const path=new URL(route.request().url()).pathname.split('/games/hollow-crown/')[1];
   if(path==='player-census.html')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Isolated player census</title>'});
   if(!path?.endsWith('.js'))return route.continue();
   let source=await readFile(new URL(path,root),'utf8');report.sources[mode][path]={original:hash(source)};
   if(path==='rules.js'){
    const start=source.indexOf('function updatePlayer('),end=source.indexOf('\nfunction beginAttack(',start);let body=source.slice(start,end);
    assert.ok(body.includes('const dt=numeric[4],p='));
    if(mode==='reload')body=body.replace('const dt=numeric[4],p=','const p=').replace(/\bdt\b/g,'numeric[4]');
    if(mode==='retainedDt')body=body.replace('const dt=numeric[4],p=','const dt=window.retainPlayerDelta(numeric[4]),p=');
    source=source.slice(0,start)+body+source.slice(end)+'\nexport {updatePlayer,scratch};\n';
   }
   report.sources[mode][path].delivered=hash(source);await route.fulfill({contentType:'text/javascript',body:source});
  });
  await page.goto(new URL('player-census.html',url).href);
  await page.evaluate(async()=>{
   const {startTutorial,scratch,updatePlayer}=await import('./rules.js'),{numericStorage}=await import('./numeric-fields.js');
   const state=startTutorial(),work=scratch(state),input=work.controls,values=numericStorage(input),retainedPlayerDeltas=new Array(100000).fill(null);
   values[0]=values[1]=0;values[2]=values[3]=NaN;input.autoAim=true;let cursor=0;
   window.retainPlayerDelta=value=>{retainedPlayerDeltas[cursor++]=value;return value;};
   // A JS native-clock call inside the isolated rules loop is a hard failure.
   performance.now=()=>{throw Error('Native clock called by isolated player probe');};
   window.playerProbe={clear(){retainedPlayerDeltas.fill(null);cursor=0;},run(){for(let i=0;i<100000;i++){work.numeric[4]=.011111020000000053+(i%7)*1e-10;updatePlayer(state,input,work.numeric);}},state(){return structuredClone(state);}};
  });
  cdp=await page.context().newCDPSession(page);await cdp.send('HeapProfiler.startTrackingHeapObjects',{trackAllocations:true});
  for(const temperature of ['cold','warm']){
   await page.evaluate(()=>playerProbe.clear());await cdp.send('HeapProfiler.collectGarbage');
   await cdp.send('HeapProfiler.startSampling',{samplingInterval:1024,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});
   const events=[],listener=e=>events.push(...e.value);cdp.on('Tracing.dataCollected',listener);
   await cdp.send('Tracing.start',{categories:'v8,devtools.timeline,disabled-by-default-v8.gc',transferMode:'ReportEvents'});tracing=true;
   await page.evaluate(()=>playerProbe.run());const done=new Promise(resolve=>cdp.once('Tracing.tracingComplete',resolve));await cdp.send('Tracing.end');await done;tracing=false;cdp.off('Tracing.dataCollected',listener);
   const raw=await cdp.send('HeapProfiler.stopSampling'),name=mode+'-'+temperature;
   await writeFile(artifact(name+'.sampling.json'),JSON.stringify(raw));await writeFile(artifact(name+'.trace.json'),JSON.stringify({traceEvents:events}));
   const chunks=[],onChunk=({chunk})=>chunks.push(chunk);cdp.on('HeapProfiler.addHeapSnapshotChunk',onChunk);
   await cdp.send('HeapProfiler.takeHeapSnapshot',{reportProgress:false,captureNumericValue:true});cdp.off('HeapProfiler.addHeapSnapshotChunk',onChunk);
   const heap=JSON.parse(chunks.join(''));await writeFile(artifact(name+'.heapsnapshot'),chunks.join(''));
   const leaves=[];function visit(node,stack=[]){const path=[...stack,node.callFrame];if(node.selfSize)leaves.push({bytes:node.selfSize,stack:path});for(const child of node.children||[])visit(child,path);}visit(raw.profile.head);
   const row={mode,temperature,calls:100000,samplingInterval:1024,leaves:leaves.filter(r=>/\/games\/hollow-crown\//.test(r.stack.at(-1).url)),census:traceEdgeCensus(heap,['updatePlayer'])};
   if(mode==='retainedDt')row.retained=retainedNumberCensus(heap,'retainedPlayerDeltas');
   report.probes.push(row);console.log(JSON.stringify(row));await writeFile(artifact('player-census.json'),JSON.stringify(report,null,2));
  }
  const state=await page.evaluate(()=>playerProbe.state());
  if(mode==='original')report.expectedState=state;else assert.deepEqual(state,report.expectedState,mode+' preserves complete fixture state');
  await cdp.send('HeapProfiler.stopTrackingHeapObjects');await cdp.detach();cdp=null;await page.context().close();
 }
 report.completed=true;
}catch(error){report.failure=error.stack;process.exitCode=1;console.error(error);}
finally{if(tracing)try{await cdp.send('Tracing.end');}catch{}try{await cdp?.detach();}catch{}await writeFile(artifact('player-census.json'),JSON.stringify(report,null,2));await runner?.cleanup();}

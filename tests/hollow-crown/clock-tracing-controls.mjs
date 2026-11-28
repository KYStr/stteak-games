// Matched native clock controls. This neither changes nor replaces the gate.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {harness,url,artifact} from './test-config.mjs';
const source=await readFile(new URL('../../public/games/hollow-crown/performance-clock.js',import.meta.url),'utf8'),ring=await readFile(new URL('../../public/games/hollow-crown/ring-buffer.js',import.meta.url),'utf8');
const originalSourceSHA256=createHash('sha256').update(source).digest('hex');
const measuredSource=process.env.HOLLOW_BOUND_NATIVE==='1'?'const readNativeNow=performance.now.bind(performance);\n'+source.replaceAll('performance.now()','readNativeNow()'):source;
const report={boundNative:process.env.HOLLOW_BOUND_NATIVE==='1',originalSourceSHA256,sourceSHA256:createHash('sha256').update(measuredSource).digest('hex'),gatePassClaim:false,probes:[]},runner=await harness();let cdp,tracing=false;
try{
 const page=await runner.browser.newPage();await page.goto(new URL('countdown-fixture.html',url).href);
 await page.evaluate(({source,ring})=>{window.clockLoop=Function(source.replaceAll('export function','function')+ring.replace(/^import .*;\n/,'').replace('export class','class')+';const slots=new Float64Array(11),words=new Uint16Array(slots.buffer),ring=new NumericRing(720);return function clockLoop(){for(let i=0;i<100000;i++){writePerformanceStart(slots,6);writeUpdateElapsed(slots,ring,words);writePerformanceStart(slots,5);writeRenderElapsed(slots,ring,words);}return slots[7];};')();},{source:measuredSource,ring});
 cdp=await page.context().newCDPSession(page);
 for(const mode of ['off','on','already-on','off-again']){
  if(mode==='already-on'){await cdp.send('Tracing.start',{categories:'v8,devtools.timeline,disabled-by-default-v8.gc',transferMode:'ReportEvents'});tracing=true;}
  await page.evaluate(()=>clockLoop());await cdp.send('HeapProfiler.collectGarbage');await cdp.send('HeapProfiler.startSampling',{samplingInterval:1024,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});
  const events=[],listener=e=>events.push(...e.value);cdp.on('Tracing.dataCollected',listener);
  if(mode==='on'){await cdp.send('Tracing.start',{categories:'v8,devtools.timeline,disabled-by-default-v8.gc',transferMode:'ReportEvents'});tracing=true;}
  const lastDelta=await page.evaluate(()=>clockLoop());
  if(mode==='on'||mode==='already-on'){const done=new Promise(r=>cdp.once('Tracing.tracingComplete',r));await cdp.send('Tracing.end');await done;tracing=false;}
  cdp.off('Tracing.dataCollected',listener);const raw=await cdp.send('HeapProfiler.stopSampling');await writeFile(artifact(mode+'.sampling.json'),JSON.stringify(raw));await writeFile(artifact(mode+'.trace.json'),JSON.stringify({traceEvents:events}));
  const leaves=[];function walk(n,path=[]){const stack=[...path,n.callFrame];if(n.selfSize)leaves.push({bytes:n.selfSize,stack});for(const c of n.children||[])walk(c,stack);}walk(raw.profile.head);
  const row={mode,iterations:100000,nativeReads:400000,calls:{writePerformanceStart:200000,writeUpdateElapsed:100000,writeRenderElapsed:100000},lastDelta,leaves,clockLeaves:leaves.filter(r=>/^(clockLoop|writePerformanceStart|writeUpdateElapsed|writeRenderElapsed|writeUpdateDelta|writeRenderDelta)$/.test(r.stack.at(-1).functionName)),deoptimizations:events.filter(e=>e.name==='V8.DeoptimizeCode').length};report.probes.push(row);console.log(JSON.stringify({...row,leaves:undefined,clockLeaves:row.clockLeaves.map(r=>[r.stack.at(-1).functionName,r.bytes])}));await writeFile(artifact('clock-tracing.json'),JSON.stringify(report,null,2));
 }
 report.completed=true;
}catch(e){report.failure=e.stack;process.exitCode=1;console.error(e);}finally{await writeFile(artifact('clock-tracing.json'),JSON.stringify(report,null,2));if(tracing)try{await cdp.send('Tracing.end');}catch{}try{await cdp?.detach();}catch{}await runner.cleanup();}

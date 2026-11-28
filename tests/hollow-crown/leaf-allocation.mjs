// Node/V8 diagnostic supplement, never a browser or release-gate result.
// Each leaf gets its own warmed process. GC statistics supply process-wide
// collected-object types; snapshots supply surviving types per allocation trace.
// Neither assigns a type to a collected sample by stack ownership alone.
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {Session} from 'node:inspector';
import {fileURLToPath} from 'node:url';
import {allocationTypes} from './allocation-types.mjs';
import {inclusiveWindow,additionalHot} from './allocation-classifier.mjs';
const root=new URL('../../public/games/hollow-crown/',import.meta.url);
const kind=process.env.HOLLOW_LEAF;
const kinds=['control','present','readBounds','copyNativeBounds','still','tickFrame','constantUpdateElapsed','constantRenderElapsed','coneSpreadWithin','writeUpdateElapsed','writeRenderElapsed','writeWarningPose','activeTeacherCombat'];
if(!kind){
 const folder=process.env.HOLLOW_LEAF_EVIDENCE||'/tmp/hollow-r11-leaf-allocation';await mkdir(folder,{recursive:true});
 const report={runtime:process.version,v8:process.versions.v8,scope:'Node isolated production kernels only; native DOM leaves unresolved pending browser allocator probes',typeEvidence:'allocatorTypes joins surviving snapshot nodes to traces. types is a separate process-wide dead-object histogram, never a type assignment to a sampled leaf. Collected sampled objects remain unknown.',probes:[],passed:false};
 for(const name of kinds){
  const child=spawnSync(process.execPath,['--expose-gc','--trace-gc-object-stats',fileURLToPath(import.meta.url)],{env:{...process.env,HOLLOW_LEAF:name,HOLLOW_LEAF_RESULT:`${folder}/${name}.json`},encoding:'utf8',maxBuffer:32*1024*1024});
  await writeFile(`${folder}/${name}.log`,child.stdout+child.stderr);
  assert.equal(child.status,0,name+' child');
  const probe=JSON.parse(await readFile(`${folder}/${name}.json`,'utf8'));
  // Report all actual allocator types from the measured forced GC, including
  // engine/inspector noise; never infer type solely from a sampled frame name.
  const records=[];
  for(const line of child.stdout.split('\n')){try{const row=JSON.parse(line);if(row.type==='instance_type_data')records.push(row);}catch{}}
  const lastGC=Math.max(...records.map(row=>row.id));
  const types=records.filter(row=>row.id===lastGC&&row.key==='dead'&&row.count).map(row=>({type:row.instance_type_name,count:row.count,bytes:row.overall}));
  report.probes.push({...probe,types,exitCode:child.status});
 }
 await writeFile(`${folder}/report.json`,JSON.stringify(report,null,2));
 for(const probe of report.probes)assert.equal(probe.classified.totalHotBytes,0,probe.kind+' inclusive zero application hot bytes');
 report.passed=true;await writeFile(`${folder}/report.json`,JSON.stringify(report,null,2));console.log('PASS Node isolated allocator probes '+folder);
}else{
 const warning=await readFile(new URL('warning-cue-ui.js',root),'utf8'),fixtureFile=await readFile(new URL('../games/hollow-crown/warning-cue-ui.test.js',import.meta.url),'utf8'),main=await readFile(new URL('main.js',root),'utf8');
 const fixtureSource=fixtureFile.slice(fixtureFile.indexOf('function fixture()'),fixtureFile.indexOf("test('owned journey"));
 const fixture=Function(warning.replaceAll('export ','')+';'+fixtureSource+';return fixture;')(),f=fixture(),empty=[];
 f.document.getAnimations=()=>empty;f.ui.observer.takeRecords=()=>empty;
 const still=Function(warning.match(/^function still\(element,animations\)\{[\s\S]*?^\}/m)[0]+';return still;')();
 const copyBounds=Function(warning.match(/^function copyNativeBounds\(element,out\)\{[\s\S]*?^\}/m)[0]+';return copyNativeBounds;')();
 const element=f.nodes.get('world'),fractionalMask=f.nodes.get('action-feedback');fractionalMask.hidden=false;fractionalMask.box={left:.123456789,right:23.580245789,top:12.3456789,bottom:30.2370369,width:23.456789,height:17.891358};
 assert.equal(f.present(),'扇形提示：蓄勢','fractional plain fixture accepts current candidate');
 const rules=await readFile(new URL('rules.js',root),'utf8'),clock=await readFile(new URL('performance-clock.js',root),'utf8');
 const {SceneView}=await import(root+'scene.js'),{NumericRing}=await import(root+'ring-buffer.js');
 const {startTutorial,step}=await import(root+'rules.js');
 const cone=Function(rules.match(/^function coneSpreadWithin\(a,w\)\{[\s\S]*?^\}/m)[0]+';return coneSpreadWithin;')();
 const clocks=Function(clock.replaceAll('export function','function')+';return {writeUpdateElapsed,writeRenderElapsed};')();
 const constantClocks=Function('performance',clock.replaceAll('export function','function')+';return {writeUpdateElapsed,writeRenderElapsed};')({now:()=>2345.678901});
 const mainBody=main.slice(main.indexOf('function tickFrame()'),main.indexOf('function dispatchEventCue'));
 const tickFrame=Function('performance','NumericRing',clock.replaceAll('export function','function')+';const frameClock=new Float64Array(11),frameClockBits=new Uint16Array(frameClock.buffer),timing={frames:new NumericRing(720),updates:new NumericRing(720)};const run={phase:"combat",player:{},events:[]},camp={},document={hidden:false},overlay="",paused=false,disposed=false,profile={settings:{autoAim:true}},controls={read(){return input;}},input={},toastUntil=Infinity,toastNode={hidden:true},warningCueUI={present(){}},view={recordFrame(){},render(){}};function stepFromClock(){}function syncPhase(){}function updateHud(){}function dispatchEventCue(){}'+mainBody+';return ()=>{frameClock[9]+=16.666666667;tickFrame();};')(performance,NumericRing);
 const values=new Float64Array(19),words=new Uint16Array(values.buffer),ring=new NumericRing(720),a=new Float64Array([0,0,0,0,0,1.23456789]),w=new Float64Array(12);
 w[9]=.67890123;w[11]=.12345678;
 const attack=new Float64Array([1.23456789,-2.3456789,.123456789]);
 const position={values:new Float64Array(3)},rotation={values:new Float64Array([0,.123456789,0]),_order:'XYZ'};
 const record={attackRef:{},attackValues:attack,pose:new Float64Array(5),group:{position,rotation,quaternion:{values:new Float64Array(4)}},opacity:new Float64Array(1),tickOpacity:new Float64Array(1),colorState:'telegraph',material:{opacity:NaN,color:{set(){}}},tickMaterial:{opacity:NaN,color:{copy(){}}}};
 const enemy={state:'telegraph'},owner={numericOwner:enemy,numericValues:new Float64Array(3)},view={motionClock:new Float64Array(1),writeWarningOpacity:SceneView.prototype.writeWarningOpacity};
 const teacher=startTutorial(),input={};teacher.tutorial.step=3;
 const sink=new Int32Array(1);
 function probe(){for(let i=0;i<100000;i++){
  if(kind==='present')f.present();
  else if(kind==='readBounds'){f.ui.boundsVersion++;f.ui.readBounds(fractionalMask,f.ui.maskBounds[10]);}
  else if(kind==='copyNativeBounds')copyBounds(fractionalMask,values);
  else if(kind==='still')sink[0]=still(element,empty);
  else if(kind==='tickFrame')tickFrame();
  else if(kind==='constantUpdateElapsed'){values[6]=1234.56789;constantClocks.writeUpdateElapsed(values,ring,words);}
  else if(kind==='constantRenderElapsed'){values[5]=1234.56789;constantClocks.writeRenderElapsed(values,ring,words);}
  else if(kind==='coneSpreadWithin')sink[0]=cone(a,w);
  else if(kind==='writeUpdateElapsed'){values[6]=1234.56789;clocks.writeUpdateElapsed(values,ring,words);}
  else if(kind==='writeRenderElapsed'){values[5]=1234.56789;clocks.writeRenderElapsed(values,ring,words);}
  else if(kind==='writeWarningPose'){attack[0]=i/137;attack[1]=-i/139;attack[2]=i/143;view.motionClock[0]=i/149;SceneView.prototype.writeWarningPose.call(view,record,enemy,owner);}
  else if(kind==='activeTeacherCombat'){step(teacher,input,.016666666667);teacher.events.length=0;}
  else sink[0]=i&1;
 }}
 for(let i=0;i<4;i++)probe();global.gc();
 const session=new Session();session.connect();const send=(method,params)=>new Promise((resolve,reject)=>session.post(method,params,(error,result)=>error?reject(error):resolve(result)));
 await send('HeapProfiler.startTrackingHeapObjects',{trackAllocations:true});
 for(let i=0;i<4;i++)probe();global.gc();
 await send('HeapProfiler.startSampling',{samplingInterval:1024,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});
 probe();const {profile}=await send('HeapProfiler.stopSampling');
 const chunks=[];session.on('HeapProfiler.addHeapSnapshotChunk',({params})=>chunks.push(params.chunk));
 await send('HeapProfiler.takeHeapSnapshot',{reportProgress:false});
 await writeFile(process.env.HOLLOW_LEAF_RESULT+'.heapsnapshot',chunks.join(''));
 await writeFile(process.env.HOLLOW_LEAF_RESULT+'.sampling.json',JSON.stringify(profile));
 const allocatorTypes=allocationTypes(JSON.parse(chunks.join('')),{applicationFunctions:[...additionalHot]});
 await send('HeapProfiler.stopTrackingHeapObjects');
 const sampler=await readFile(new URL('./allocation.mjs',import.meta.url),'utf8'),hot=Function('return '+sampler.match(/^const hot=(.*);$/m)[1])(),events=Function('return '+sampler.match(/^const eventSites=(.*);$/m)[1])();
 const allocationStacks=[];
 function walk(node,path=[]){const stack=[...path,node.callFrame];if(node.selfSize){const leaf=stack.at(-1),app=/\/games\/hollow-crown\/(?!vendor\/)/.test(leaf.url)||(additionalHot.has(leaf.functionName)||hot.has(leaf.functionName));allocationStacks.push({bytes:node.selfSize,leafOwner:app?'application':'engine/diagnostic',category:stack.some(frame=>events.has(frame.functionName))?'event/transition':app&&hot.has(leaf.functionName)?'application-hot-loop':'other',stack:stack.map(f=>({function:f.functionName,url:f.url}))});}for(const child of node.children||[])walk(child,stack);}
 walk(profile.head);const classified=inclusiveWindow({mode:kind,frames:100000,applicationHotLoopBytes:allocationStacks.filter(row=>row.category==='application-hot-loop').reduce((sum,row)=>sum+row.bytes,0),allocationStacks});
 // A separate measured interval excludes sampling/profile serialization from
 // allocator-type counts. Control process uses the identical orchestration.
 global.gc();probe();global.gc();
 assert.equal(teacher.phase,'tutorial');assert.equal(teacher.tutorial.step,3);
 await writeFile(process.env.HOLLOW_LEAF_RESULT,JSON.stringify({kind,calls:100000,fractionalValues:[...a],classified,allocationStacks,allocatorTypes:allocatorTypes.filter(row=>row.stack.some(frame=>frame.function===kind)).map(row=>({...row,objectOwnership:['code','hidden'].includes(row.type)?'V8 engine metadata; allocation trace alone does not assign application ownership':'unresolved; compare allocator type with matched controls'})),collectedSampleType:'unknown; sampling profiles do not contain object types',ownership:['present','readBounds','copyNativeBounds','still'].includes(kind)?'plain DOM/API control only; native browser result type and ownership UNRESOLVED':kind==='control'?'diagnostic':kind==='activeTeacherCombat'?'application rules; native clock not used':kind.startsWith('constant')?'application arithmetic with fractional constant clock control':['writeUpdateElapsed','writeRenderElapsed','tickFrame'].includes(kind)?'application arithmetic plus Node native performance.now; compare clock controls before native attribution':'isolated application kernel; no native APIs'}));session.disconnect();
}

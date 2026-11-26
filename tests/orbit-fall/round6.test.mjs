import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {ownConnectedBrowser,resolvePlaywright} from './browser-transport.mjs';
import {protectedPhaseEvent,solveRepair} from './campaign-bots.mjs';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
test('momentum direct and rail-clearance flies pass radius 0.8 before brake-hold docking',async()=>{
 for(const route of ['direct','rail']){
  const p={id:'cargo',roomId:'cargo',type:'momentum',phaseCount:1,phases:[{type:'momentum'}],routeEnabled:true,target:[5,2,0],targetRadius:.45,railPoints:[[1,2,0],[2,2,0],[3,2,0]]};
  const s={repair:p,roomId:'cargo',phaseIndex:0,solvedPuzzles:[],position:{x:0,y:2,z:0},crate:{x:0,y:2,z:0},tethered:true,elapsed:0,activeBrowserSeconds:0,stats:{hazardExposureSeconds:0}};
  const calls=[];let rail=0;
  const box=vm.createContext({assert,performance,console:{log(){}},snapshot:async()=>structuredClone(s),
   device:async()=>{},press:async()=>{},
   fly:async(page,goal,options)=>{calls.push({event:'fly',goal,options});return s},
   waitActive:async(page,predicate,options)=>{
    calls.push({event:'wait',options});
    if(!options.brake){const [x,y,z]=p.railPoints[rail++];s.position={x,y,z}}
    else if(options.timeout===5000)s.elapsed+=2.5;
    else s.solvedPuzzles.push(p.id);
    assert.equal(predicate(s),true);return s;
   }});
  await vm.runInContext('('+solveRepair.toString()+')',box)({}, {route});
  const flights=calls.filter(c=>c.event==='fly');assert.equal(flights.length,1,route);
  const {options}=flights[0];assert.equal(options.radius,.8,route);assert.equal(options.stopSpeed,.35);assert.equal(options.stopStableDecisions,3);assert.equal(typeof options.until,'function');
  assert.deepEqual(Array.from(flights[0].goal),route==='direct'?[5,2,1.3]:[3.5,2,.6]);
  assert.equal(calls.at(-2),flights[0]);assert.equal(calls.at(-1).event,'wait');assert.equal(calls.at(-1).options.brake,true);assert.equal(calls.at(-1).options.timeout,20000);
 }
});
test('CDP wrapper closes only owned contexts and disconnects once, including exception cleanup',async()=>{
 const unrelated=new EventEmitter();unrelated.close=()=>{throw Error('Unrelated context closed')};let disconnects=0,closed=0;
 const remote={contexts:()=>[unrelated],isConnected:()=>true,newContext:async()=>{const c=new EventEmitter();c.close=async()=>{closed++;c.emit('close')};return c},close:async()=>{disconnects++}};
 const browser=ownConnectedBrowser(remote);assert.deepEqual(browser.contexts(),[]);assert.equal(browser.isConnected(),true);const a=await browser.newContext(),b=await browser.newContext();await a.close();assert.deepEqual(browser.contexts(),[b]);await Promise.all([browser.close(),browser.close()]);assert.equal(closed,2);assert.equal(disconnects,1);assert.equal(remote.contexts()[0],unrelated);await assert.rejects(()=>browser.newContext(),/closing/);
});
test('portable Playwright resolution supplies Chromium without launching',async()=>{assert.equal(typeof (await resolvePlaywright()).chromium.connectOverCDP,'function')});
test('exact bypass boundary permits approach exposure and rejects any protected damage or exposure',()=>{
 const start={bypass:true,roomId:'cargo',elapsed:20,stats:{hazardHits:1,hazardExposureSeconds:2.8}},boundary={serial:1,roomId:'cargo',puzzleId:'repair',phaseIndex:1,bypass:true,elapsed:30,hazardHits:1,hazardExposureSeconds:2.8},end={stats:{hazardHits:2,hazardExposureSeconds:3.1},phaseCompletions:[boundary]};
 assert.equal(protectedPhaseEvent(start,end,'repair',1).protectedExposure,0);
 for(const field of ['hazardHits','hazardExposureSeconds'])assert.throws(()=>protectedPhaseEvent(start,{...end,phaseCompletions:[{...boundary,[field]:boundary[field]+1}]},'repair',1));
 assert.throws(()=>protectedPhaseEvent(start,{...end,phaseCompletions:[]},'repair',1));assert.throws(()=>protectedPhaseEvent({...start,bypass:false},end,'repair',1));assert.throws(()=>protectedPhaseEvent({...start,phaseCompletions:[boundary]},end,'repair',1),'Previous attempt completion cannot satisfy the current phase');
});
test('completion records are frozen and bounded and capture counters before reset',async()=>{
 const s=await readFile(new URL('../../games/orbit-fall/src/main.js',import.meta.url),'utf8'),start=s.indexOf('const phaseCompletions=[];'),end=s.indexOf('\nfunction completePuzzle',start),box=vm.createContext({run:{campaignVersion:2,roomId:'cargo',elapsed:20,stats:{hazardHits:0,hazardExposureSeconds:2.8}},state:{phaseIndex:2,bypass:true},completePuzzle:()=>{}});
 vm.runInContext(s.slice(start,end)+';globalThis.records=phaseCompletions',box);for(let i=0;i<70;i++)box.completePhase({id:'repair',phaseCount:3});assert.equal(box.records.length,64);assert.ok(box.records.every(Object.isFrozen));box.run.stats.hazardExposureSeconds+=.1;assert.equal(box.records.at(-1).hazardExposureSeconds,2.8);
});
test('numeric nearest reader matches the public object reader at device boundaries',async()=>{
 const source=await readFile(new URL('../../games/orbit-fall/src/scene.js',import.meta.url),'utf8');
 const methods={};for(const name of ['nearest','nearestData']){const start=source.indexOf('  '+name+'('),end=source.indexOf('\n',start);methods[name]=vm.runInNewContext('(function '+source.slice(start,end).trim()+')')}
 const devices=[{id:'valve-0',pos:{x:0,y:1.5,z:0},range:2.5},{id:'valve-1',pos:{x:2,y:1.5,z:0},range:2.5},{id:'hazard',pos:{x:1,y:1.5,z:0},range:2}];
 for(const x of [-2.5,-2.49,0,.99,1,1.01,2,4.49,4.5])assert.equal(methods.nearestData.call({devices},new Float64Array([x,1.5,0]))?.id,methods.nearest.call({devices},{x,y:1.5,z:0})?.id);
});
test('typed marker workspace preserves eight-pixel separation and 24-pixel avoidance retention',async()=>{
 const {placeRuntimeMarkers,MARKER_STRIDE}=await import('../../public/games/orbit-fall/marker-layout.js'),items=[{hidden:false},{hidden:false}],data=new Float64Array(MARKER_STRIDE*2).fill(NaN);
 for(let i=0;i<2;i++){const at=i*MARKER_STRIDE;data[at]=data[at+2]=640;data[at+1]=300;data[at+3]=80;data[at+4]=24}
 placeRuntimeMarkers(items,1280,data);const first=data[10];assert.ok(Math.abs(data[10]-data[0])>=88);data[2]=639.99;placeRuntimeMarkers(items,1280,data);assert.ok(Math.abs(data[10]-first)<1);data[2]=400;placeRuntimeMarkers(items,1280,data);assert.equal(data[10],640);assert.equal('x' in items[1],false);
});

test('diagnostics download streams exact JSON, falls back only when unavailable, and surfaces failures',async()=>{
 const {saveDownload}=await import('./browser-transport.mjs'),{Readable}=await import('node:stream'),{mkdtemp,rm,writeFile}=await import('node:fs/promises'),{tmpdir}=await import('node:os'),{join}=await import('node:path');
 const dir=await mkdtemp(join(tmpdir(),'orbit-download-')),path=join(dir,'diagnostics-export.json'),json='{"frameMs":[16.7],"snapshots":[{"renderer":{},"room":"cargo"}]}';
 try{await saveDownload({createReadStream:async()=>Readable.from([json.slice(0,20),json.slice(20)]),saveAs:async()=>assert.fail('stream must be preferred')},path);assert.equal(await readFile(path,'utf8'),json);
 for(const createReadStream of [undefined,async()=>null]){let saved=false;await saveDownload({createReadStream,saveAs:async p=>{saved=true;await writeFile(p,json)}},path);assert.equal(saved,true);assert.equal(await readFile(path,'utf8'),json)}
 await assert.rejects(()=>saveDownload({createReadStream:async()=>Readable.from((async function*(){yield '{';throw Error('CDP stream interrupted')})()),saveAs:async()=>assert.fail('must retain stream failure')},path),/CDP stream interrupted/);
 }finally{await rm(dir,{recursive:true,force:true})}
});

test('owned CDP cleanup disconnects on context failure without touching unrelated contexts',async()=>{
 let disconnects=0;const unrelated={close:async()=>assert.fail('shared context')},context=new EventEmitter();context.close=async()=>{throw Error('owned context closed remotely')};
 const browser=ownConnectedBrowser({contexts:()=>[unrelated],newContext:async()=>context,close:async()=>{disconnects++}});await browser.newContext();await assert.rejects(()=>browser.close(),/owned context closed remotely/);assert.equal(disconnects,1);
});

test('CDP canceled artifact writes the exact captured export blob and restores browser hooks',async()=>{
 const {downloadDiagnostics}=await import('./browser-transport.mjs'),{mkdtemp,rm}=await import('node:fs/promises'),{tmpdir}=await import('node:os'),{join}=await import('node:path');
 const dir=await mkdtemp(join(tmpdir(),'orbit-blob-')),path=join(dir,'diagnostics-export.json'),json='{"frameMs":[16.7],"snapshots":[{"renderer":{},"room":"cargo"}]}';
 class Anchor{click(){} }
 const create=()=> 'blob:diagnostics',click=Anchor.prototype.click,box=vm.createContext({window:{},URL:{createObjectURL:create},HTMLAnchorElement:Anchor});let installed=false;
 const page={evaluate:async fn=>{const result=await vm.runInContext('('+fn.toString()+')()',box);installed=!!box.window.testDiagnosticsDownload;return result},waitForEvent:async event=>{assert.equal(event,'download');return {createReadStream:async()=>{throw Error('download.createReadStream: canceled')},saveAs:async()=>assert.fail('canceled stream should use blob')}}};
 try{await downloadDiagnostics(page,{click:async()=>{assert.equal(installed,true);const blob={text:async()=>json},anchor=new Anchor();anchor.href=box.URL.createObjectURL(blob);anchor.download='orbit-diagnostics.json';anchor.click()}},path);assert.equal(await readFile(path,'utf8'),json);assert.equal(box.URL.createObjectURL,create);assert.equal(Anchor.prototype.click,click);assert.equal(installed,false)}finally{await rm(dir,{recursive:true,force:true})}
});

test('blob fallback cannot hide non-cancellation failures or a missing captured export',async()=>{
 const {saveDownload}=await import('./browser-transport.mjs');let reads=0;
 await assert.rejects(()=>saveDownload({createReadStream:async()=>{throw Error('bridge disconnected')}},'/tmp/unused-orbit-export',async()=>{reads++;return '{}'}),/bridge disconnected/);assert.equal(reads,0);
 await assert.rejects(()=>saveDownload({createReadStream:async()=>{throw Error('canceled')}},'/tmp/unused-orbit-export',async()=>{throw Error('No diagnostics export blob captured')}),/No diagnostics export blob captured/);
});

test('compact flight extraction handles inactive devices and repair without installing page hooks',async()=>{
 const {flightSnapshot}=await import('./flight.mjs');let calls=0;
 const window={__orbitDiagnostics:{snapshot:()=>{calls++;return {position:null,velocity:null,forward:null,modal:'title',hidden:true,longGaps:[],elapsed:0,simulationSteps:0,roomId:'start',status:'ready',phaseIndex:0,solvedPuzzles:[],phaseCompletions:[],devices:undefined,crate:null,tethered:undefined,anchored:undefined,railIndex:-1,route:null,repair:null,renderer:{unused:true}}}}};
 const box=vm.createContext({window});
 const s=await flightSnapshot({evaluate:fn=>vm.runInContext('('+fn.toString()+')()',box)});
 assert.equal(calls,1);assert.equal(s.solvedCount,0);assert.equal(s.devices,undefined);assert.equal(s.repair,null);assert.equal(s.position,null);assert.equal(s.modal,'title');assert.equal(s.hidden,true);
 assert.equal('renderer' in s,false);assert.deepEqual(Object.keys(window),['__orbitDiagnostics']);
});

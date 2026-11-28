import {auditAllocationContract} from './allocation-contract.mjs';
import {build} from '../../games/aetherwake/node_modules/esbuild/lib/main.js';
import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

// An external map generated from exactly the shipped bytes, never a debug build.
export async function allocationMapper(output,{testOnlySources=[]}={}) {
  const contract=await auditAllocationContract();
  const root=fileURLToPath(new URL('../../',import.meta.url));
  const result=await build({entryPoints:[`${root}/games/aetherwake/src/main.js`],outfile:`${root}/public/games/aetherwake/game.js`,bundle:true,minify:true,format:'esm',target:'es2022',legalComments:'eof',sourcemap:'external',write:false});
  const js=result.outputFiles.find(f=>f.path.endsWith('.js'));
  assert.deepEqual(Buffer.from(js.contents),await readFile(`${root}/public/games/aetherwake/game.js`),'Allocation source map describes exact served bundle');
  const map=JSON.parse(result.outputFiles.find(f=>f.path.endsWith('.map')).text);
  await writeFile(`${output}/allocation-game.js.map`,JSON.stringify(map));
  const alpha='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';let source=0,line=0,column=0;
  const vlq=s=>{let value=0,shift=0;const values=[];for(const c of s){const n=alpha.indexOf(c);value|=(n&31)<<shift;if(n&32)shift+=5;else{values.push(value&1?-(value>>1):value>>1);value=shift=0;}}return values;};
  const rows=map.mappings.split(';').map(row=>{let generated=0;return row.split(',').filter(Boolean).map(segment=>{const v=vlq(segment);generated+=v[0];if(v.length<4)return {generated};source+=v[1];line+=v[2];column+=v[3];return {generated,source:map.sources[source],line:line+1,column:column+1};});});
  return sample=>{
    const totals={application:0,three:0,instrumentation:0,engine:0},sites={},siteSamples={},nodeSites=new Map(),siteContracts={},nativeCallerSites={},nativeCallerSiteSamples={},nativeCallerSiteContracts={},nativeNodeSites=new Map(),auditClasses={numericOrNative:0,cachedDisplay:0,transitionsAndOther:0};
    function walk(node,owner=null){
      const f=node.callFrame;let category='engine',mapped;
      if(testOnlySources.some(source=>f.url.endsWith('/'+source))){category='application';mapped={source:f.url,line:f.lineNumber+1};}
      else if(f.url.endsWith('/games/aetherwake/game.js')){
        for(const item of rows[f.lineNumber]||[]){if(item.generated>f.columnNumber)break;if(item.source)mapped=item;}
        category=mapped?.source.includes('/src/')?'application':'three';
      }else if(/\/qa-(?:native-probe|quality-repro|timing-repro)\.js$/.test(f.url)||f.url.startsWith('aetherwake-qa:'))category='instrumentation';
      totals[category]+=node.selfSize;
      if(category==='application') {
        const key=`${mapped.source}:${mapped.line}:${f.functionName}`;
        const audit=contract.find(item=>mapped.source.endsWith('/'+item.file)&&mapped.line>=item.line&&mapped.line<=item.endLine);
        owner={key,contract:audit?{...audit,mappedLine:mapped.line}:null};
      } else if(category==='three'||category==='instrumentation')owner=null;
      if(category==='engine'&&!f.url&&node.selfSize&&owner) {
        nativeCallerSites[owner.key]=(nativeCallerSites[owner.key]||0)+node.selfSize;
        nativeCallerSiteContracts[owner.key]=owner.contract;nativeNodeSites.set(node.id,owner.key);
      }
      if(node.selfSize&&category==='application'){
        const key=`${mapped.source}:${mapped.line}:${f.functionName}`;
        sites[key]=(sites[key]||0)+node.selfSize;nodeSites.set(node.id,key);
        const audit=contract.find(item=>mapped.source.endsWith('/'+item.file)&&mapped.line>=item.line&&mapped.line<=item.endLine);
        siteContracts[key]=audit?{...audit,mappedLine:mapped.line}:null;
        auditClasses[audit?.explicitAllocations===0?'numericOrNative':audit?.cachedDisplayStrings||audit?.transitionOnlyContainers?'cachedDisplay':'transitionsAndOther']+=node.selfSize;
      }
      for(const child of node.children||[])walk(child,owner);
    }
    walk(sample.profile.head);
    for(const item of sample.profile.samples||[]){const key=nodeSites.get(item.nodeId);if(key)siteSamples[key]=(siteSamples[key]||0)+1;const nativeKey=nativeNodeSites.get(item.nodeId);if(nativeKey)nativeCallerSiteSamples[nativeKey]=(nativeCallerSiteSamples[nativeKey]||0)+1;}
    return {...sample,totals,sites,siteSamples,siteContracts,nativeCallerSites,nativeCallerSiteSamples,nativeCallerSiteContracts,auditClasses,contract,classificationNote:'Sampling reports bytes and stacks, not allocated types. Raw totals are unchanged; nativeCallerSites separately charges native self bytes to the nearest source-owned application caller and participates in the recurring gate without double-counting totals. Numeric/native-call samples are retained in application totals. AST contracts separately reject explicit containers/strings in numeric loops and enforce label/HUD cache guards.',applicationBytesPerStep:totals.application/Math.max(1,sample.steps),applicationBytesPerFrame:totals.application/Math.max(1,sample.frames),applicationBytesPerSecond:totals.application/(sample.durationMs/1000)};
  };
}

// No byte/frame allowance: recurring numeric/native sites remain application
// evidence and fail pending an isolated mechanism reproduction. Cache contracts
// permit only cadence/value-change display writes, never an every-frame string.
export function assertRecurringAllocations(windows) {
  const recurring=new Set();
  for(const w of windows) {
    assert.ok(w.frames>0 && w.steps>0,'Sampling requires running frames and steps');
    for(const site of new Set([...Object.keys(w.sites),...Object.keys(w.nativeCallerSites||{})])) {
      const contract=w.siteContracts[site]||w.nativeCallerSiteContracts?.[site];
      const guardedDisplay=contract?.guardedAllocationLines?.includes(contract.mappedLine);
      const discreteAudio=(contract?.discreteAudioOnly||contract?.guardedAudioLines?.includes(contract.mappedLine)) && (w.musicBeats>0||w.audioEvents>0);
      if(!guardedDisplay && !discreteAudio && (((w.siteSamples[site]||0)+(w.nativeCallerSiteSamples?.[site]||0))>1 || windows.length>1 && windows.every(other=>((other.sites[site]||0)+(other.nativeCallerSites?.[site]||0))>0)))recurring.add(site);
    }
  }
  assert.deepEqual([...recurring],[],'Recurring application allocation requires removal or isolated mechanism evidence');
}

// Preserve the independent sampler parameters and assertions; cover new hot helpers too, so a
// refactor cannot turn an existing recurring allocation into an unclassified pass.
import {spawn} from 'node:child_process';
import {readFile,writeFile} from 'node:fs/promises';
import {artifact,artifactDir} from './test-config.mjs';
import {nativeFloorRegistry} from './native-floor-registry.mjs';
import {additionalHot,inclusiveWindow} from './allocation-classifier.mjs';
let child,interrupted=false;
const interrupt=signal=>{interrupted=true;child?.kill(signal);};
const sigint=()=>interrupt('SIGINT'),sigterm=()=>interrupt('SIGTERM');
process.on('SIGINT',sigint);process.on('SIGTERM',sigterm);
let exitCode=1;
try{
 exitCode=await new Promise(resolve=>{child=spawn(process.execPath,[new URL('./allocation.mjs',import.meta.url).pathname],{stdio:'inherit',env:{...process.env,HOLLOW_EVIDENCE_DIR:artifactDir,HOLLOW_CAPTURE_PROFILE:'1'}});child.once('error',e=>{console.error(e);resolve(1);});child.once('exit',code=>resolve(code??1));});child=null;
 const original=JSON.parse(await readFile(artifact('allocation.json'),'utf8'));
 const windows=original.windows.map(w=>inclusiveWindow(w));
 const report={method:'Four-window sampler with unchanged parameters and assertions; application hot bytes and proof-registered native-return floor are counted separately. Raw allocationStacks remain available for audit.',nativeFloorRegistry:{valid:nativeFloorRegistry.valid,errors:nativeFloorRegistry.errors,sourceHashes:nativeFloorRegistry.sourceHashes},originalExitCode:exitCode,interrupted,additionalHot:[...additionalHot],windows,passed:nativeFloorRegistry.valid&&!interrupted&&exitCode===0&&original.passed&&windows.length===4&&windows.every(w=>w.applicationHotLoopBytes===0&&w.nativeFloorOnlyRegistered&&w.nativeFloorRegistryValid)};
 await writeFile(artifact('allocation-inclusive.json'),JSON.stringify(report,null,2));console.log('INCLUSIVE ALLOCATION '+JSON.stringify(windows.map(w=>({mode:w.mode,frames:w.frames,original:w.originalHotBytes,additional:w.additionalHotBytes,application:w.applicationHotLoopBytes,nativeFloor:w.nativeFloorBytes}))));if(!report.passed)exitCode=1;
}catch(error){console.error(error);exitCode=1;await writeFile(artifact('allocation-inclusive.json'),JSON.stringify({passed:false,originalExitCode:exitCode,interrupted,failure:error.stack,additionalHot:[...additionalHot]},null,2));}finally{process.off('SIGINT',sigint);process.off('SIGTERM',sigterm);}
process.exitCode=interrupted?130:exitCode;

import assert from 'node:assert/strict';
import {isAbsolute} from 'node:path';
import {spawn,spawnSync} from 'node:child_process';
import {mkdir,writeFile,readdir,rename} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {openBrowser} from './browser-transport.mjs';
import {withFlightOptions} from './flight.mjs';
import {campaignAcceptance,routeAndSeedBots} from './campaign-bots.mjs';
import {regressions} from './regressions.mjs';
import {reproduceBuild} from './build-repro.mjs';
import {round5Regressions} from './round5-regressions.mjs';
import {round4Regressions} from './round4-regressions.mjs';
import {legacyLifecycle} from './legacy.mjs';
import {costAcceptance} from './cost-acceptance.mjs';
export const runnerFlightOptions=(env=process.env)=>({budgetScale:env.ORBIT_CDP_URL?2:1,timedPulses:Boolean(env.ORBIT_CDP_URL)});
async function main(){
const root=fileURLToPath(new URL('../../',import.meta.url)),evidence=process.env.ORBIT_TEST_EVIDENCE?pathToFileURL(process.env.ORBIT_TEST_EVIDENCE.replace(/\/$/,'')+'/'):new URL(`./evidence/${new Date().toISOString().replace(/[:.]/g,'-')}/`,import.meta.url);
if(process.env.ORBIT_TEST_EVIDENCE)assert.ok(isAbsolute(process.env.ORBIT_TEST_EVIDENCE),'ORBIT_TEST_EVIDENCE must be absolute');
await mkdir(evidence,{recursive:true});
let server,browser,currentGroup,checkpointTimer,checkpointBusy=false,stopping=false,sequence=0,writes=Promise.resolve();
const results={passed:false,fullAcceptance:false,failures:[],groups:{}};
async function atomic(name,value){const temp=new URL(`${name}.${process.pid}.${sequence++}.tmp`,evidence),json=JSON.stringify(value,null,2);const task=writes.catch(()=>{}).then(async()=>{await writeFile(temp,json);await rename(temp,new URL(name,evidence))});writes=task;await task}
async function flush(){await atomic('acceptance.json',results);if(currentGroup)await atomic(`group-${currentGroup}.json`,results.groups[currentGroup])}
async function readLastSnapshot(){if(!browser)return;const pages=browser.contexts().flatMap(c=>c.pages());for(const page of pages){let timer;try{const snapshot=await Promise.race([page.evaluate(()=>window.__orbitDiagnostics?.snapshot()),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Snapshot timeout')),3000)})]);if(snapshot)results.lastSnapshot=snapshot}catch(error){results.lastSnapshotError=error.message}finally{clearTimeout(timer)}}}
async function cleanup(){clearInterval(checkpointTimer);await browser?.close();if(server){server.kill();await new Promise(resolve=>server.exitCode!==null?resolve():server.once('exit',resolve))}}
for(const [signal,code]of [['SIGTERM',143],['SIGINT',130]])process.once(signal,async()=>{if(stopping)return;stopping=true;clearInterval(checkpointTimer);results.interrupted=signal;results.passed=false;results.fullAcceptance=false;if(currentGroup)Object.assign(results.groups[currentGroup],{status:'interrupted',passed:false,signal});try{await readLastSnapshot();await flush()}finally{await cleanup().catch(error=>console.error(error));process.exit(code)}});
async function group(name,fn){currentGroup=name;const started=performance.now();results.groups[name]={status:'running',startedAt:new Date().toISOString()};await flush();try{const result=await fn();if(stopping)return;results.groups[name]={...results.groups[name],status:'passed',passed:true,result,wallSeconds:(performance.now()-started)/1000};console.log(`${name}: PASS`);return result}catch(error){if(stopping)return;results.groups[name]={...results.groups[name],status:'failed',passed:false,failure:error.stack,wallSeconds:(performance.now()-started)/1000};results.failures.push({category:name,exception:error.stack});console.error(`${name}: FAIL retained; continuing independent groups`,error.message)}finally{await flush();currentGroup=null}}
try{
 if(process.env.ORBIT_TEST_SKIP_BUILD!=='1'){const build=spawnSync('npm',['--prefix','games/orbit-fall','run','build'],{cwd:root,stdio:'inherit'});assert.ifError(build.error);assert.equal(build.status,0)}
 await group('unit',async()=>{
  const oldTests=(await readdir(new URL('../games/orbit-fall/',import.meta.url))).filter(n=>n.endsWith('.test.js')).map(n=>`tests/games/orbit-fall/${n}`),newTests=(await readdir(new URL('./',import.meta.url))).filter(n=>n.endsWith('.test.mjs')).map(n=>`tests/orbit-fall/${n}`);
  const unit=spawnSync(process.execPath,['--test',...oldTests,...newTests],{cwd:root,encoding:'utf8'});await writeFile(new URL('unit.log',evidence),(unit.stdout||'')+(unit.stderr||'')+(unit.error?.stack||''));assert.ifError(unit.error);assert.equal(unit.status,0,'Unit tests; failures retained in unit.log');return {log:'unit.log'};
 });
 await group('build',()=>reproduceBuild(evidence));
 const url=process.env.ORBIT_TEST_URL||'http://127.0.0.1:8106/games/orbit-fall/';
 if(!process.env.ORBIT_TEST_URL){server=spawn('python3',['-m','http.server','8106','--bind','127.0.0.1','--directory',`${root}public`],{stdio:'ignore'});await new Promise(r=>setTimeout(r,500));assert.equal(server.exitCode,null,'Port 8106 must be free')}
 currentGroup='transport';results.groups.transport={status:'running'};await flush();browser=withFlightOptions(await openBrowser(),runnerFlightOptions());results.groups.transport={status:'passed',passed:true};await flush();currentGroup=null;
 const groups={campaign:campaignAcceptance,round5:round5Regressions,round4:round4Regressions,regressions,legacy:legacyLifecycle,performance:costAcceptance,bots:routeAndSeedBots};
 const selected=process.env.ORBIT_TEST_GROUPS?.split(',')||Object.keys(groups);results.developmentSubset=selected.length!==Object.keys(groups).length;
 checkpointTimer=setInterval(async()=>{if(stopping||checkpointBusy)return;checkpointBusy=true;try{await readLastSnapshot();if(currentGroup){results.groups[currentGroup].checkpointAt=new Date().toISOString();results.groups[currentGroup].lastSnapshot=results.lastSnapshot}await flush()}catch(error){console.error('Checkpoint write failed',error)}finally{checkpointBusy=false}},15000);
 for(const name of selected){if(stopping)break;await group(name,async()=>{assert.ok(groups[name],`Unknown group ${name}`);return groups[name](browser,url,evidence)})}
 results.passed=!stopping&&results.failures.length===0;results.fullAcceptance=results.passed&&!results.developmentSubset&&!results.groups.performance?.result?.soak?.developmentShortRun;process.exitCode=results.passed?0:1;
}catch(error){results.failure=error.stack;results.failures.push({category:currentGroup||'setup',exception:error.stack});if(currentGroup)Object.assign(results.groups[currentGroup],{status:'failed',passed:false,failure:error.stack});process.exitCode=1}
finally{try{await cleanup()}catch(error){results.passed=false;results.fullAcceptance=false;results.failures.push({category:'cleanup',exception:error.stack});process.exitCode=1}await flush()}

}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await main();

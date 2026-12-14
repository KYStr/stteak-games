// Offline comparison only. Keep the runner's exact site keys and every
// intermittent site. An absent sample does not demonstrate zero allocation.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {analyzeAllocation} from './allocation-analysis.mjs';
import {costBars} from './cost-acceptance.mjs';

export function compareWindows(runs){
 assert.ok(runs.length>=2,'need repeated windows');
 const names=runs[0].profiles.map(p=>p.name);
 const sites=new Set();
 for(const run of runs){
  assert.equal(run.sha,runs[0].sha,'different candidates');
  assert.deepEqual(run.profiles.map(p=>p.name),names);
  for(const p of run.profiles)if(p.name!=='restart'){
   for(const key of Object.keys(p.recurringRafCandidates))sites.add(key);
  }
 }
 const rows=[...sites].sort().map(site=>{
  const bytes=runs.map(run=>Object.fromEntries(run.profiles.filter(p=>p.name!=='restart')
   .map(p=>[p.name,p.recurringRafCandidates[site]??0])));
  const repeatedIn=Object.keys(bytes[0]).filter(name=>bytes.every(row=>row[name]>0));
  return {site,bytes,repeatedIn,everyRun:bytes.every(row=>Object.values(row).some(n=>n>0))};
 });
 return {sha:runs[0].sha,runs:runs.map(r=>r.directory),rows};
}

async function loadRun(directory){
 const read=async file=>JSON.parse(await readFile(join(directory,file),'utf8'));
 const {sha,data}=await read('raw.json');
 assert.match(sha,/^[0-9a-f]{40}$/);
 assert.equal(costBars('cost.profiles',data).cargoMotion.pass,true);
 assert.deepEqual(data.errors,[]);
 for(const p of data.profiles){
  const {profile}=await read('allocation-profile-'+p.name+'.json');
  assert.deepEqual(analyzeAllocation(profile).recurringRafCandidates,p.recurringRafCandidates);
 }
 return {directory,sha,profiles:data.profiles};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const dirs=process.argv.slice(2);
 assert.equal(new Set(dirs.map(d=>resolve(d))).size,dirs.length,'duplicate directory');
 console.log(JSON.stringify(compareWindows(await Promise.all(dirs.map(loadRun))),null,2));
}

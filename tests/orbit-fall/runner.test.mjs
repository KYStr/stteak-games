import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,cp,rm,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {execute,suite} from './run.mjs';
import {costBars,yes} from './cost-acceptance.mjs';

async function setup(t){
 const dir=await mkdtemp(join(tmpdir(),'orbit-run-'));
 t.after(()=>rm(dir,{force:true,recursive:true}));
 const jobs=[{id:'cost.hud',judge:data=>costBars('cost.hud',data),files:['counter.json']}];
 const runJob=async(_job,folder)=>{
  await writeFile(new URL('counter.json',folder),'{}');
  return {windows:[{steps:300,sites:{}},{steps:301,sites:{}}]};
 };
 const options={dir,jobs,sha:'a'.repeat(40),scope:'test',runJob};
 assert.equal((await execute(options)).passed,true);
 return {...options,verifyOnly:true};
}

test('DUPLICATE_JOB rejects duplicate receipts, including copies under another name',async t=>{
 const options=await setup(t),base=join(options.dir,'results');
 await cp(join(base,'cost.hud'),join(base,'copy'),{recursive:true});
 await assert.rejects(execute(options),/DUPLICATE_JOB: cost.hud/);
});
test('MISSING_EVIDENCE rejects a missing raw attachment',async t=>{
 const options=await setup(t);
 await rm(join(options.dir,'results/cost.hud/counter.json'));
 await assert.rejects(execute(options),/MISSING_EVIDENCE: cost.hud\/counter.json/);
});
test('SHORTENED_RUN rejects a truncated motion window even with a green receipt',async t=>{
 const options=await setup(t),file=join(options.dir,'results/cost.hud/raw.json');
 const raw=JSON.parse(await readFile(file));
 raw.data.windows.pop();
 await writeFile(file,JSON.stringify(raw));
 await assert.rejects(execute(options),/SHORTENED_RUN: HUD motion windows/);
});
test('STALE_EVIDENCE rejects a previous build SHA on resume',async t=>{
 const options=await setup(t);
 await assert.rejects(execute({...options,verifyOnly:false,sha:'b'.repeat(40)}),/STALE_EVIDENCE/);
});
test('partial attempts are ignored and completed red and green jobs survive resume',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'orbit-resume-'));
 t.after(()=>rm(dir,{force:true,recursive:true}));
 const calls=[];
 const jobs=['red','green'].map(id=>({id,judge:d=>({result:yes(d.ok)})}));
 const options={dir,scope:'test',sha:'a'.repeat(40),jobs,runJob:job=>{calls.push(job.id);return {ok:job.id==='green'}}};
 const first=await execute({...options,only:'red'});
 assert.equal(first.complete,false);
 await mkdir(join(dir,'.partial-green-test'));
 await writeFile(join(dir,'.partial-green-test/raw.json'),'{');
 await assert.rejects(execute({...options,verifyOnly:true}),/MISSING_EVIDENCE/);
 const next=await execute(options);
 assert.equal(next.complete,true);assert.equal(next.passed,false);
 assert.deepEqual(next.results.map(x=>x.passed),[false,true]);
 assert.deepEqual(await execute(options),next);
 assert.deepEqual(calls,['red','green']);
});
test('the exact plan has distinct journeys, bot cases, route repetitions and tier seeds',()=>{
 const ids=suite(false).map(j=>j.id);
 assert.equal(ids.length,66);assert.equal(new Set(ids).size,66);
 assert.equal(suite(true).length,19);
 for(const tier of ['cargo','engineering','core'])assert.equal(ids.filter(id=>id.startsWith('seed.'+tier+'.')).length,10);
 for(const route of ['direct','rail','bypass'])assert.equal(ids.filter(id=>id.startsWith('route.'+route+'.')).length,3);
 assert.equal(ids.filter(id=>id.startsWith('journey.')).length,3);
});

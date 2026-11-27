import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,readdir,copyFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const execute=promisify(execFile);
test('isolated release runner continues independent failures, keeps logs and rejects source changes',async()=>{
 const root=await mkdtemp(join(tmpdir(),'hollow-release-contract-'));
 try{
  const game=join(root,'games/hollow-crown'),runtime=join(root,'public/games/hollow-crown'),bin=join(root,'bin'),artifacts=join(root,'evidence');
  for(const path of [game,runtime,bin])await mkdir(path,{recursive:true});
  await copyFile(new URL('../../../games/hollow-crown/release.mjs',import.meta.url),join(game,'release.mjs'));
  const module=join(runtime,'module.js');await writeFile(module,'initial fixture');
  await writeFile(join(bin,'npm'),`#!${process.execPath}
import {appendFileSync,writeSync} from 'node:fs';
const command=process.argv.at(-1);writeSync(1,'isolated fixture command '+command+'\\n');
if(process.env.CONTRACT_TAMPER==='1'&&command==='build')appendFileSync(process.env.CONTRACT_MODULE,' changed');
process.exitCode=process.env.CONTRACT_TAMPER==='1'?0:command==='test:feedback'?7:0;
`,{mode:0o755});
  for(const tamper of ['0','1']){
   await assert.rejects(execute(process.execPath,[join(game,'release.mjs')],{env:{...process.env,PATH:bin+':'+process.env.PATH,HOLLOW_ARTIFACT_DIR:artifacts,CONTRACT_TAMPER:tamper,CONTRACT_MODULE:module}}),e=>e.code===1);
   const folders=await readdir(artifacts),folder=join(artifacts,folders.sort().at(-1)),report=JSON.parse(await readFile(join(folder,'release-checks.json'),'utf8'));
   assert.equal(report.passed,false);assert.equal(report.results.length,13);assert.equal(report.results.at(-1).command,'test:polish');assert.equal(report.sourceStable,tamper==='0');
   assert.equal(report.results.find(r=>r.command==='test:feedback').exitCode,tamper==='0'?7:0);
   const repro=report.results.find(r=>r.command==='test:repro');assert.ok(repro);assert.match(await readFile(join(repro.artifacts,'command.log'),'utf8'),/isolated fixture command test:repro/);
   assert.ok(await readFile(join(folder,'runtime-before.sha256.json'),'utf8'));assert.ok(await readFile(join(folder,'runtime-after.sha256.json'),'utf8'));
  }
  assert.equal((await readdir(artifacts)).length,2,'new invocation preserves earlier failure evidence');
 }finally{await rm(root,{recursive:true,force:true});}
});

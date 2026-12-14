import {spawn} from 'node:child_process';
// On Windows npm.cmd cannot be spawned directly without a shell.
const childCommand=(cmd,args)=>cmd==='npm'&&process.platform==='win32'&&process.env.npm_execpath
  ?[process.execPath,[process.env.npm_execpath,...args]]:[cmd,args];
import {mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {releasePassed,browserConfig} from './runner-contract.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const output=process.env.NEON_ARTIFACT_DIR||'/tmp/neon-drift-acceptance';
await mkdir(output,{recursive:true});
const env={...process.env,NEON_RESUME:'0',NEON_CASES:'all',NEON_ARTIFACT_DIR:output,NEON_TRACE_OUT:process.env.NEON_TRACE_OUT||join(output,'physics'),NEON_CALIBRATION_OUT:process.env.NEON_CALIBRATION_OUT||join(output,'calibration.json')};
const report={complete:false,passed:false,phases:[],startedAt:new Date().toISOString()};
let saved=Promise.resolve();
const save=()=>saved=saved.then(()=>writeFile(join(output,'release.json'),JSON.stringify(report,null,2)));
const parallel=Boolean(env.NEON_CDP_URL&&env.NEON_PARALLEL==='1');
const children=new Set();
await save();let interrupted=false;
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{interrupted=true;process.exitCode=1;for(const child of children)child.kill(signal);});
try{
  browserConfig(env);
  const steps=[
    ['clean rebuild','npm',['--prefix','games/neon-drift','run','build']],
    ['all units','npm',['--prefix','games/neon-drift','test']],
    ['36 golden traces','node',['tests/neon-drift/physics-trace.mjs']],
    ['calibration','node',['tests/neon-drift/calibration.mjs']],
    ['baselines','node',['tests/neon-drift/baselines.mjs']],
    ['functional browser','node',[parallel?'tests/neon-drift/cdp-suite.mjs':'tests/neon-drift/acceptance.mjs']],
    ['allocation performance','node',['tests/neon-drift/performance.mjs']],
  ];
  async function run([name,cmd,args]){
    if(interrupted)throw Error('Release interrupted');
    const phase={startedAt:new Date().toISOString(),name,complete:false,passed:false};const number=report.phases.push(phase);await save();
    const dir=parallel&&name==='allocation performance'?join(output,'allocation'):output;
    if(name==='clean rebuild'){
      const dir=join(root,'public/games/neon-drift');
      const attributes=await readFile(join(dir,'.gitattributes')).catch(error=>{if(error.code!=='ENOENT')throw error;});
      await rm(dir,{recursive:true,force:true});
      if(attributes){await mkdir(dir,{recursive:true});await writeFile(join(dir,'.gitattributes'),attributes);}
    }
    const log=[];
    phase.exitCode=await new Promise((resolve,reject)=>{
      const child=spawn(...childCommand(cmd,args),{cwd:root,env:{...env,NEON_ARTIFACT_DIR:dir},stdio:['ignore','pipe','pipe']});
      children.add(child);child.once('close',()=>children.delete(child));
      child.stdout.on('data',b=>{log.push(b);process.stdout.write(b);});child.stderr.on('data',b=>{log.push(b);process.stderr.write(b);});
      child.on('error',reject);child.on('close',resolve);
    });
    await writeFile(join(output,`release-${number}.log`),Buffer.concat(log));
    phase.finishedAt=new Date().toISOString();
    phase.durationMs=Date.parse(phase.finishedAt)-Date.parse(phase.startedAt);
    phase.complete=phase.exitCode!==null;phase.passed=phase.exitCode===0;
    if(phase.passed&&['functional browser','allocation performance'].includes(name)){
      const result=JSON.parse(await readFile(join(dir,name==='functional browser'?'acceptance.json':'performance.json'),'utf8'));
      phase.complete=result.complete===true;phase.passed=result.passed===true;
    }
    await save();if(!phase.complete||!phase.passed)throw Error(`Release phase failed: ${name}`);
  }
  // Allocation tracing is browser-wide. Run it after all functional
  // contexts close, even when the functional groups themselves overlap.
  for(const step of steps)await run(step);
  report.complete=true;report.passed=releasePassed(report.phases)&&!interrupted;
}catch(error){report.exception=error.stack;process.exitCode=1;}
finally{
  report.finishedAt=new Date().toISOString();await save();
  let acceptance={};try{acceptance=JSON.parse(await readFile(join(output,'acceptance.json'),'utf8'));}catch{}
  acceptance.release=report;acceptance.complete=report.complete;acceptance.passed=report.passed;
  await writeFile(join(output,'acceptance.json'),JSON.stringify(acceptance,null,2));
  if(!report.passed)process.exitCode=1;
}

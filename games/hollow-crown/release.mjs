import {spawn} from 'node:child_process';
import {createWriteStream} from 'node:fs';
import {mkdir,writeFile,readdir,readFile} from 'node:fs/promises';
import {resolve,join,relative} from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
const directory=new URL('.',import.meta.url),root=resolve(new URL('../../',directory).pathname),folder=join(resolve(process.env.HOLLOW_ARTIFACT_DIR||new URL('../../tests/hollow-crown/artifacts/',directory).pathname),`release-${Date.now()}-${randomUUID()}`);
const commands=['build','test','test:repro','test:regressions','test:feedback','test:allocation','test:allocation:countdown','test:motion','test:performance','test:matrix','test:pacing','test:acceptance','test:polish'];
await mkdir(folder,{recursive:true});const results=[];let child,interrupted=false;
async function manifest(){const values={};async function walk(path){for(const e of (await readdir(path,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){const p=join(path,e.name);if(e.isDirectory())await walk(p);else values[relative(root,p)]=createHash('sha256').update(await readFile(p)).digest('hex');}}await walk(join(root,'public/games/hollow-crown'));return values;}
const before=await manifest();await writeFile(join(folder,'runtime-before.sha256.json'),JSON.stringify(before,null,2));
const interrupt=signal=>{interrupted=true;child?.kill(signal);};const sigint=()=>interrupt('SIGINT'),sigterm=()=>interrupt('SIGTERM');process.on('SIGINT',sigint);process.on('SIGTERM',sigterm);
async function save(stable=null){await writeFile(join(folder,'release-checks.json'),JSON.stringify({passed:stable===true&&!interrupted&&results.length===commands.length&&results.every(r=>r.exitCode===0),interrupted,sourceStable:stable,runtimeManifest:'runtime-before.sha256.json',results},null,2));}
try{
 for(const command of commands){if(interrupted)break;const started=Date.now(),artifacts=join(folder,command.replace(':','-'));await mkdir(artifacts,{recursive:true});const result=await new Promise(resolve=>{const log=createWriteStream(join(artifacts,'command.log'));child=spawn('npm',['run',command],{cwd:directory,stdio:['ignore','pipe','pipe'],env:{...process.env,HOLLOW_ARTIFACT_DIR:artifacts,HOLLOW_EVIDENCE_DIR:''}});child.stdout.on('data',data=>{process.stdout.write(data);log.write(data);});child.stderr.on('data',data=>{process.stderr.write(data);log.write(data);});let launchError;child.once('error',error=>{launchError=error.message;});child.once('close',(code,signal)=>log.end(()=>resolve({command,exitCode:code??1,signal,...(launchError?{error:launchError}:{})})));});results.push({...result,artifacts,wallMs:Date.now()-started});child=null;await save();}
}finally{process.off('SIGINT',sigint);process.off('SIGTERM',sigterm);const after=await manifest();await writeFile(join(folder,'runtime-after.sha256.json'),JSON.stringify(after,null,2));const stable=JSON.stringify(before)===JSON.stringify(after);await save(stable);process.exitCode=interrupted?130:stable&&results.length===commands.length&&results.every(r=>r.exitCode===0)?0:1;}
console.log('RELEASE CHECKS '+JSON.stringify({folder,results:results.map(r=>({command:r.command,exitCode:r.exitCode}))}));

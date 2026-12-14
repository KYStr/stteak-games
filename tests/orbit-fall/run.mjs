import {createHash,randomUUID} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
import {mkdir,readFile,readdir,rename,writeFile,stat} from 'node:fs/promises';
import {join,resolve,isAbsolute} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {openBrowser} from './browser-transport.mjs';
import {withFlightOptions} from './flight.mjs';
import {browserJobs} from './jobs.mjs';
import {reproduceBuild} from './build-repro.mjs';
import {yes} from './cost-acceptance.mjs';

export const runnerFlightOptions=(env=process.env)=>({budgetScale:env.ORBIT_CDP_URL?2:1,timedPulses:Boolean(env.ORBIT_CDP_URL)});
const root=fileURLToPath(new URL('../../',import.meta.url));
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const directory=path=>pathToFileURL(resolve(path)+'/');
const fail=(code,detail)=>{throw Error(code+': '+detail)};
const read=async path=>{
 try{return await readFile(path)}
 catch(e){if(e.code==='ENOENT')fail('MISSING_EVIDENCE',path);throw e}
};
const json=async path=>JSON.parse(await read(path));
async function atomic(path,value){
 const temp=path+'.'+randomUUID()+'.tmp';
 await writeFile(temp,JSON.stringify(value,null,2)+'\n',{flag:'wx'});
 await rename(temp,path);
}
async function hashes(dir){
 const files={};
 for(const name of (await readdir(dir,{recursive:true})).sort()){
  const path=join(dir,name);
  if((await stat(path)).isDirectory())continue;
  const bytes=await read(path);
  if(!bytes.length)fail('MISSING_EVIDENCE',path);
  files[name.replaceAll('\\','/')]=digest(bytes);
 }
 return files;
}
function unique(ids){
 const seen=new Set();
 for(const id of ids){
  if(seen.has(id))fail('DUPLICATE_JOB',id);
  if(!/^[a-zA-Z0-9][a-zA-Z0-9.-]*$/.test(id))fail('INVALID_JOB',id);
  seen.add(id);
 }
}

function judge(job,raw){
 if(raw.exception)return {failure:raw.exception,passed:false};
 const bars=job.judge(raw.data);
 if(!bars||!Object.keys(bars).length)fail('MISSING_EVIDENCE',job.id);
 return {bars,passed:Object.values(bars).every(v=>v.pass===true)};
}

async function verify(dir,job,manifest,receipt){
 if(receipt.id!==job.id||receipt.run!==manifest.run||receipt.sha!==manifest.sha)fail('STALE_EVIDENCE',job.id);
 const raw=await json(join(dir,'raw.json'));
 if(raw.id!==job.id||raw.sha!==manifest.sha||raw.run!==manifest.run)fail('STALE_EVIDENCE',job.id);
 const verdict=judge(job,raw);
 const files=await hashes(dir);delete files['receipt.json'];
 for(const file of [...Object.keys(receipt.files),...(!raw.exception?job.files||[]:[])]){
  if(!files[file])fail('MISSING_EVIDENCE',job.id+'/'+file);
  if(file.endsWith('.png')){
   const png=await read(join(dir,file)),width=job.id.startsWith('graphics.')?Number(job.id.split('.')[1]):0;
   if(png.toString('ascii',1,4)!=='PNG'||png.toString('ascii',png.length-8,png.length-4)!=='IEND'||
    width&&(png.readUInt32BE(16)!==width||png.readUInt32BE(20)!==width*9/16))fail('INVALID_SCREENSHOT',file);
  }
 }
 if(!isDeepStrictEqual(files,receipt.files)||!isDeepStrictEqual(verdict,receipt.verdict))fail('EVIDENCE_MISMATCH',job.id);
 return {id:job.id,data:raw.data||{},...verdict,files,receiptHash:digest(await read(join(dir,'receipt.json')))};
}

// A directory rename publishes all files and the receipt together. A partial
// attempt is never a receipt. The progress index detects deleted commits and
// may lag a rename if interrupted between the two atomic operations.
export async function loadRows(dir,jobs,manifest){
 const base=join(dir,'results');
 const entries=[];
 for(const name of await readdir(base)){
  const receipt=await json(join(base,name,'receipt.json'));
  entries.push({name,receipt});
 }
 unique(entries.map(e=>e.receipt.id));
 const byId=new Map(jobs.map(j=>[j.id,j]));
 const rows=[];
 for(const {name,receipt} of entries){
  if(name!==receipt.id||!byId.has(name))fail('UNEXPECTED_JOB',name);
  rows.push(await verify(join(base,name),byId.get(name),manifest,receipt));
 }
 const index=await json(join(dir,'progress.json'));
 unique(index.map(r=>r.id));
 for(const item of index){
  const row=rows.find(r=>r.id===item.id);
  if(!row)fail('MISSING_EVIDENCE',item.id);
  if(row.receiptHash!==item.receiptHash)fail('EVIDENCE_MISMATCH',item.id);
 }
 return rows.sort((a,b)=>manifest.jobs.indexOf(a.id)-manifest.jobs.indexOf(b.id));
}

export async function execute({dir,jobs,sha,scope,runJob,only,verifyOnly=false}){
 const ids=jobs.map(j=>j.id);
 unique(ids);
 if(!ids.length||only&&!ids.includes(only))fail('INVALID_JOB',only||'empty plan');
 console.log(JSON.stringify({scope,sha,count:ids.length,jobs:ids,only}));
 await mkdir(dir,{recursive:true});
 const filename=join(dir,'manifest.json'),base=join(dir,'results');
 const names=await readdir(dir);
 if(!names.includes('manifest.json')){
  if(verifyOnly||names.some(n=>!n.endsWith('.tmp')&&!['progress.json','results'].includes(n))||names.includes('results')&&(await readdir(base)).length)fail('MISSING_EVIDENCE',filename);
  await mkdir(base,{recursive:true});
  await atomic(join(dir,'progress.json'),[]);
  await atomic(filename,{version:8,run:randomUUID(),sha,scope,jobs:ids});
 }
 const manifest=await json(filename);
 unique(manifest.jobs);
 if(!manifest.run||manifest.version!==8||manifest.sha!==sha||manifest.scope!==scope||!isDeepStrictEqual(manifest.jobs,ids))fail('STALE_EVIDENCE',filename);
 const rows=await loadRows(dir,jobs,manifest);
 if(!verifyOnly&&rows.length!==jobs.length)await atomic(join(dir,'progress.json'),rows.map(({id,receiptHash})=>({id,receiptHash})));
 if(names.includes('acceptance.json')&&rows.length!==jobs.length)fail('MISSING_EVIDENCE','completed run');
 for(const job of jobs){
  if(verifyOnly||rows.some(r=>r.id===job.id)||only&&only!==job.id)continue;
  if(job.id==='matrix'&&rows.length!==jobs.length-1)fail('MISSING_EVIDENCE','matrix prerequisites');
  const attempt=join(dir,'.partial-'+job.id+'-'+randomUUID());
  await mkdir(attempt);
  const raw={id:job.id,sha,run:manifest.run,start:new Date().toISOString()};
  console.log('START',job.id,raw.start);
  try{raw.data=await runJob(job,directory(attempt),rows)}
  catch(e){raw.exception=e.stack||String(e)}
  raw.end=new Date().toISOString();
  await atomic(join(attempt,'raw.json'),raw);
  const stored=await json(join(attempt,'raw.json'));
  let verdict;
  try{verdict=judge(job,stored)}
  catch(e){
   // Keep malformed capture data for diagnosis. A later read must never
   // reinterpret an incomplete capture as a successful job.
   stored.exception=e.stack||String(e);
   await atomic(join(attempt,'raw.json'),stored);
   verdict=judge(job,stored);
  }
  const receipt={id:job.id,sha,run:manifest.run,files:await hashes(attempt),verdict};
  await atomic(join(attempt,'receipt.json'),receipt);
  const row=await verify(attempt,job,manifest,receipt);
  await rename(attempt,join(base,job.id));
  rows.push(row);
  await atomic(join(dir,'progress.json'),rows.map(({id,receiptHash})=>({id,receiptHash})));
  console.log(job.id,row.passed?'PASS':'FAIL',row.failure||'');
 }
 const verified=await loadRows(dir,jobs,manifest);
 const complete=verified.length===jobs.length;
 if(verifyOnly&&!complete)fail('MISSING_EVIDENCE','incomplete run');
 const passed=complete&&verified.every(r=>r.passed);
 const result={...manifest,complete,passed,fullAcceptance:scope==='full'&&passed,
  results:verified.map(({data,...row})=>({...row,path:'results/'+row.id+'/raw.json'}))};
 const summary=join(dir,'acceptance.json');
 if(names.includes('acceptance.json')){
  const previous=await json(summary);
  unique(previous.results.map(r=>r.id));
  if(!isDeepStrictEqual(previous,result))fail('EVIDENCE_MISMATCH',summary);
 }else if(verifyOnly)fail('MISSING_EVIDENCE',summary);
 else if(complete)await atomic(summary,result);
 return result;
}

async function unit(_browser,_url,dir){
 const tests=[];
 for(const path of ['tests/games/orbit-fall','tests/orbit-fall']){
  for(const name of await readdir(join(root,path)))if(/\.test\.m?js$/.test(name))tests.push(join(path,name));
 }
 const run=spawnSync(process.execPath,['--test',...tests],{cwd:root,encoding:'utf8'});
 const log=run.stdout+run.stderr;
 await writeFile(new URL('unit.log',dir),log);
 return {tests,status:run.status,count:Number(log.match(/(?:ℹ|#) tests (\d+)/)?.[1]),passed:Number(log.match(/(?:ℹ|#) pass (\d+)/)?.[1])};
}
async function served(browser,url,_dir,rows){
 const expected=rows.find(r=>r.id==='build')?.data.runtime;
 if(!expected)fail('MISSING_EVIDENCE','build hashes');
 const context=await browser.newContext();
 try{
  const page=await context.newPage();
  await page.goto(new URL('style.css',url).href);
  const actual=await page.evaluate(async files=>{
   const hashes={};
   for(const path of files){
    const response=await fetch('./'+path,{cache:'no-store'});
    if(!response.ok)throw Error('HTTP '+response.status+' '+path);
    const bytes=await crypto.subtle.digest('SHA-256',await response.arrayBuffer());
    hashes[path]=Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
   }
   return hashes;
  },Object.keys(expected));
  return {expected,actual};
 }finally{await context.close()}
}

export function suite(baseline){
 return [
  {id:'unit',files:['unit.log'],run:unit,judge:d=>({units:yes(d.status===0&&d.count>=158&&d.passed===d.count)})},
  {id:'build',files:['build-reproduction.json'],run:async(_b,_u,dir)=>({...await reproduceBuild(dir),runtime:await hashes(join(root,'public/games/orbit-fall'))}),judge:d=>({reproduced:yes(d.passed&&d.generatedFiles>0)})},
  {id:'served',run:served,judge:d=>({identity:yes(Object.keys(d.expected).length>=84&&isDeepStrictEqual(d.actual,d.expected))})},
  ...browserJobs(baseline)
 ];
}

async function testSources(){
 const path=join(root,'tests/orbit-fall');
 const files=(await readdir(path)).filter(name=>name.endsWith('.mjs')).sort();
 return JSON.stringify(await Promise.all(files.map(async f=>[f,digest(await read(join(path,f)))])));
}
async function main(){
 const env=process.env,args=process.argv.slice(2);
 if(args.some(a=>!['--baseline','--list','--verify'].includes(a)&&!/^--job=[\w.-]+$/.test(a)))fail('INVALID_OPTION',args);
 for(const name of ['ORBIT_TEST_GROUPS','ORBIT_MATRIX_SEEDS','ORBIT_SOAK_SECONDS'])if(env[name])fail('SHORTENED_RUN',name);
 const baseline=args.includes('--baseline'),scope=baseline?'baseline':'full',jobs=suite(baseline);
 if(args.includes('--list'))return console.log(JSON.stringify({scope,count:jobs.length,jobs:jobs.map(j=>j.id)},null,2));
 const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
 const dirty=execFileSync('git',['status','--porcelain','--','games/orbit-fall','public/games/orbit-fall','tests/orbit-fall','tests/games/orbit-fall','assets/games/orbit-fall'],{cwd:root,encoding:'utf8'});
 const candidate=dirty?sha+'-'+digest(JSON.stringify(await Promise.all(
  ['games/orbit-fall/src','public/games/orbit-fall','tests/games/orbit-fall'].map(path=>hashes(join(root,path)))
 ))+dirty+await testSources()):sha;
 const dir=env.ORBIT_TEST_EVIDENCE||join(root,'tests/orbit-fall/evidence',candidate+'-'+scope);
 if(!isAbsolute(dir))fail('INVALID_PATH',dir);
 const url=env.ORBIT_TEST_URL||'http://127.0.0.1:8172/games/orbit-fall/';
 env.ORBIT_CDP_URL||='http://127.0.0.1:9272';
 let browser;
 async function close(){await browser?.close()}
 for(const signal of ['SIGTERM','SIGINT'])process.once(signal,async()=>{try{await close()}finally{process.exit(signal==='SIGTERM'?143:130)}});
 try{
  const result=await execute({dir,jobs,sha:candidate,scope,only:args.find(a=>a.startsWith('--job='))?.slice(6),verifyOnly:args.includes('--verify'),
   async runJob(job,folder,rows){
    if(job.id==='unit'&&env.ORBIT_TEST_SKIP_BUILD!=='1')execFileSync(process.execPath,['games/orbit-fall/build.mjs'],{cwd:root,stdio:'inherit'});
    if(!['unit','build','matrix'].includes(job.id))browser??=withFlightOptions(await openBrowser(),runnerFlightOptions());
    return job.run(browser,url,folder,rows);
   }});
  console.log(JSON.stringify({dir,complete:result.complete,passed:result.passed,fullAcceptance:result.fullAcceptance}));
  process.exitCode=result.passed?0:1;
 }finally{await close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await main();

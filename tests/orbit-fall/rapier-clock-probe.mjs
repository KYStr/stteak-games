// Isolated real JS/WASM clock-adapter audit. Never used by the game or gates.
import {readFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import inspector from 'node:inspector';
const dir=await mkdtemp(join(tmpdir(),'orbit-native-clock-'));
const session=new inspector.Session();session.connect();
const post=(method,params={})=>new Promise((resolve,reject)=>session.post(method,params,(e,r)=>e?reject(e):resolve(r)));
try{
 const source=await readFile(new URL('../../public/games/orbit-fall/vendor/rapier.mjs',import.meta.url),'utf8');
 const adapter='function(A){return g(A).now()}';
 if(source.split(adapter).length!==2)throw Error('Expected exactly one native clock adapter');
 // Count at the actual imported adapter, forwarding receiver and return intact.
 globalThis.orbitNativeClockCalls=0;
 await writeFile(join(dir,'rapier.mjs'),source.replace(adapter,'function(A){globalThis.orbitNativeClockCalls++;return g(A).now()}'));
 const {default:R}=await import(pathToFileURL(join(dir,'rapier.mjs')));await R.init();
 const results=[];
 for(const profiler of [false,true]){
  const world=new R.World({x:0,y:0,z:0});world.timestep=1/60;world.profilerEnabled=profiler;
  const body=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(0,2,0));world.createCollider(R.ColliderDesc.ball(.4),body);
  const gravity=R.VectorOps.intoRaw(world.gravity);globalThis.orbitNativeClockCalls=0;
  await post('HeapProfiler.startSampling',{samplingInterval:128,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});
  for(let i=0;i<600;i++)world.physicsPipeline.raw.step(gravity,world.integrationParameters.raw,world.islands.raw,world.broadPhase.raw,world.narrowPhase.raw,world.bodies.raw,world.colliders.raw,world.impulseJoints.raw,world.multibodyJoints.raw,world.ccdSolver.raw);
  const {profile}=await post('HeapProfiler.stopSampling');const sites=[];
  function visit(n){if(n.selfSize)sites.push({function:n.callFrame.functionName,url:n.callFrame.url,line:n.callFrame.lineNumber+1,sampledBytes:n.selfSize});for(const child of n.children)visit(child)}visit(profile.head);
  results.push({profiler,fixedSteps:600,timestep:world.timestep,nativeClockCalls:globalThis.orbitNativeClockCalls,position:body.translation(),sites,profile});gravity.free();world.free();
 }
 console.log(JSON.stringify({scope:'Native adapter calls and allocation sampling estimates, not retained leaks or browser RAF evidence. Native performance.now forwarded unchanged.',results},null,2));
}finally{session.disconnect();delete globalThis.orbitNativeClockCalls;await rm(dir,{recursive:true,force:true})}

import {bar,max,yes,requireSamples,costBars} from './cost-acceptance.mjs';
import {coldLoad,renderSweep,timing,lifetime,restore,hudAllocations,profiles} from './performance.mjs';
import {sceneShots} from './graphics-probe.mjs';
import {firstAction,feedback} from './observers.mjs';
import {campaign,cargoBot,challenge,routes,seeds,tiers} from './campaign-bots.mjs';
import {busyRoom} from './probe-page.mjs';

function sceneBars({width,shots},expected){
 requireSamples(width===expected&&shots.length===3,'three screenshots at '+expected);
 const checks={};
 for(const [i,scene] of ['title','action','busy'].entries()){
  const {before:a,after:b,file,scene:name}=shots[i];
  requireSamples(name===scene&&file===scene+'-'+width+'.png','scene identity '+scene);
  if(i){
   const smoke=shots[i].flicker;
   requireSamples(smoke.frames===5&&smoke.pixels===36864,'flicker samples');
   checks[scene+'Flicker']=max(smoke.reversals,0);
  }
  const stable=['room','phase','seed','camera','quality','modal','status'].every(k=>a[k]===b[k]);
  checks[scene]=yes(stable&&a.renderCount>0&&(i===0?a.modal==='start':
   a.room===(i===1?'room-d2-cargo':busyRoom)&&a.seed===123&&!a.modal&&a.status==='running'&&
   b.renderCount>a.renderCount&&b.steps>a.steps&&[a,b].every(s=>s.input.includes('w')&&s.calls>0&&Math.hypot(...Object.values(s.velocity))>.01)));
  checks[scene+'GL']=yes([a,b].every(s=>!s.lost&&s.glError===0&&!s.missingImages.length));
 }
 return checks;
}

function feedbackBars({samples,audio}){
 requireSamples(samples.length===8&&new Set(samples.map(s=>s.input)).size===8,'eight feedback events');
 const onset=(key,limit)=>max(Math.max(...samples.map(s=>s[key]-s.input)),limit);
 return {trusted:yes(samples.every(s=>s.trusted&&s.after!==s.before&&s.gain>0&&s.js>=s.input&&s.visual>=s.input&&s.audio>=s.input)),
  audioReady:yes(audio.ready&&audio.state==='running'&&!audio.errors.length&&!audio.playbackErrors.length),
  inputMs:onset('js',50),visualMs:onset('visual',100),audioMs:onset('audio',100)};
}

function cargoBars(d,kind,rate){
 const {start,end,events,inputs,log,retry}=d,win=kind==='competent';
 requireSamples(d.kind===kind&&d.rate===rate&&start.seed===421&&end.seed===421&&events.length>1,'cargo 421 '+kind);
 const checks={start:yes(start.challengeId==='challenge-cargo'&&!start.solvedPuzzles.length),
  outcome:bar(end.status,win?'completed':'failed',end.status===(win?'completed':'failed')),
  repairs:yes(end.solvedPuzzles.length===(win?1:0)&&(!win||end.phaseCompletions.length===3)),
  input:yes(kind==='idle'?inputs===0:inputs>0&&!!log.action)};
 if(rate===4){
  checks.low=yes(events.every(e=>e.quality==='low'&&e.dpr<=1));
  checks.restart=yes(retry?.after.status==='running'&&!retry.after.modal&&retry.after.simulationSteps>retry.before.simulationSteps&&
   retry.after.renderer.quality==='low'&&Math.hypot(...['x','y','z'].map(k=>retry.after.position[k]-retry.before.position[k]))>.01);
 }
 return checks;
}

function trialBars(d,spec){
 const {start,end,stages,events,tasks}=d;
 const deadline=[150,270,315][tiers.indexOf(spec.tier)];
 const checks={identity:yes(Object.keys(spec).every(k=>spec[k]===d[k])&&start.seed===spec.seed&&end.seed===spec.seed&&
  start.challengeId==='challenge-'+spec.tier&&Math.abs(start.elapsed+start.challengeTime-deadline)<.1),
  controller:yes(!d.controllerFailure&&!!d.log.action),
  stages:yes(stages.length===(spec.route?1:tasks.length)&&stages.length>0&&stages.every(s=>s.win&&s.seconds>0))};
 if(!spec.route)checks.win=yes(end.status==='completed'&&end.elapsed<=deadline);
 if(spec.route==='bypass'){
  const protectedEvents=events.filter(e=>e.event==='bypass-protection');
  checks.protection=yes(protectedEvents.length===stages[0]?.before.repair.phaseCount&&protectedEvents.every(e=>!e.protectedHits&&!e.protectedExposure));
 }
 return checks;
}

export function matrixSummary(rows){
 const trials=rows.filter(r=>r.id.startsWith('seed.')).map(r=>r.data);
 const legs=rows.filter(r=>r.id.startsWith('route.')).map(r=>r.data);
 const stages=tiers.map(tier=>{
  const cases=trials.filter(t=>t.tier===tier&&['completed','failed'].includes(t.end?.status));
  const failures=cases.filter(t=>t.end.status==='failed').length;
  return {tier,count:cases.length,failures,fraction:cases.length===10?failures/10:null};
 });
 const medians={};
 for(const route of routes){
  const samples=legs.filter(d=>d.route===route&&d.stages[0]?.win).map(d=>d.stages[0]);
  if(samples.length!==3)continue;
  medians[route]=Object.fromEntries(['seconds','oxygen','thrust'].map(k=>[k,samples.map(s=>s[k]).sort((a,b)=>a-b)[1]]));
 }
 const layouts=[123,456].map(seed=>{
  const p=trials.find(t=>t.seed===seed&&t.tier==='cargo')?.stages[0]?.before.repair;
  return p&&[p.crateStart,p.target,p.mirrorPositions,p.sequence];
 });
 return {stages,medians,layouts};
}
function matrixBars({stages,medians:{direct,rail,bypass},layouts}){
 return {curve:yes(stages.length===3&&stages.every((s,i)=>s.count===10&&(!i||s.fraction-stages[i-1].fraction<=.4))),
  distinctSeeds:yes(layouts.every(Boolean)&&JSON.stringify(layouts[0])!==JSON.stringify(layouts[1])),
  time:yes(direct?.seconds<=bypass?.seconds*.85),oxygen:yes(rail?.oxygen<=direct?.oxygen*.8),thrust:yes(rail?.thrust<=direct?.thrust*.8)};
}

// Each entry owns a fresh context and its own artifact directory.
export function browserJobs(baseline=false){
 const jobs=[];
 function add(id,run,judge,files=[]){
  jobs.push({id,run,files,judge:d=>({...judge(d),browser:yes(Array.isArray(d.errors)&&!d.errors.length)})});
 }
 for(const [id,run] of Object.entries({
  'cost.load':coldLoad,'cost.render':renderSweep,'cost.timing':(b,u)=>timing(b,u,1),
  'cost.hud':hudAllocations,'cost.profiles':profiles,'cost.lifetime':lifetime,'cost.restore':restore,
  'lowEnd.timing':(b,u)=>timing(b,u,4)
 }))add(id,run,d=>costBars(id,d),id==='cost.profiles'?['optics-before-restart','restart','optics','cargo'].map(n=>'allocation-profile-'+n+'.json'):[]);
 add('observer.first',firstAction,({log})=>({
  guidance:yes(log.trusted&&log.action?.trusted&&!!log.objective&&log.guidance.some(t=>/WASD|Space/.test(t))),
  firstMs:max(log.action?.firstMs,15000),responseMs:max(log.action?.responseMs,50)}));
 add('observer.feedback',feedback,feedbackBars);
 for(const width of [1280,1920])add('graphics.'+width,(b,u,dir)=>sceneShots(b,u,dir,width),d=>sceneBars(d,width),['title','action','busy'].map(s=>s+'-'+width+'.png'));
 for(const [kind,rate] of [['competent',4],['competent',1],['idle',1],['random',1]]){
  add((rate===4?'lowEnd':'bot')+'.'+kind+'.421',(b,u)=>cargoBot(b,u,kind,rate),d=>cargoBars(d,kind,rate));
 }
 if(baseline)return jobs;
 for(const [id,name] of [['round4','round4Regressions'],['round5','round5Regressions'],['regressions','regressions'],['legacy','legacyLifecycle']]){
  jobs.push({id,run:async(...args)=>{
   const mod=await import('./'+(id.startsWith('round')?id+'-regressions':id)+'.mjs');
   return mod[name](...args);
  },judge:d=>({regression:yes(id==='regressions'?d.checks.length>0&&!d.errors.length:d.passed)})});
 }
 for(const seed of [null,3095359210,1853268288]){
  add('journey.'+(seed??'fresh'),(b,u,dir)=>campaign(b,u,dir,{seed}),d=>({
   completion:yes(d.passed&&d.firstEnding.solvedPuzzles.length===18&&d.stages.length===3&&(seed===null||d.seed===seed)),
   duration:yes(d.simulationSeconds>=600&&d.activeBrowserSeconds>=600),cadence:max(Math.max(...d.exposureGaps),180)
  }),['campaign.json','campaign-storage.json','new-ending-1280.png','new-ending-1920.png']);
 }
 function trial(id,spec){add(id,(b,u)=>challenge(b,u,spec),d=>trialBars(d,spec))}
 for(const route of routes)for(let n=1;n<=3;n++)trial('route.'+route+'.123.'+n,{tier:'engineering',seed:123,route,trial:n});
 for(const tier of tiers)for(const seed of seeds)trial('seed.'+tier+'.'+seed,{tier,seed});
 jobs.push({id:'matrix',run:(_b,_u,_dir,rows)=>matrixSummary(rows),judge:matrixBars});
 return jobs;
}

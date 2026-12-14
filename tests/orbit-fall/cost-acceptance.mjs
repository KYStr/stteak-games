// Recompute verdicts from raw observations on every read, including resume.
import {busyRoom,optics} from './probe-page.mjs';

export function requireSamples(ok,detail){
 if(!ok)throw Error('SHORTENED_RUN: '+detail);
}
export function bar(actual,limit,pass){
 if(typeof actual==='number'&&!Number.isFinite(actual))actual=null;
 return {actual:actual??'MISSING',limit,pass:actual!=null&&pass===true};
}
export const yes=value=>bar(value,true,value===true);
export const max=(value,limit)=>bar(value,'<= '+limit,Number.isFinite(value)&&value>=0&&value<=limit);
const peak=(rows,key)=>Math.max(...rows.map(x=>x[key]));
const percentile=a=>[...a].sort((x,y)=>x-y)[Math.ceil(a.length*.95)-1];
const finite=a=>a.every(n=>Number.isFinite(n)&&n>=0);

export function renderBars({rooms,series,textures}){
 requireSamples(rooms.length===24&&new Set(rooms).size===24&&series.length===100,'room sweep');
 for(const quality of ['high','low']){
  for(const room of rooms){
   const pair=series.filter(s=>s.room===room&&s.quality===quality&&!s.moving);
   requireSamples(pair.length===2&&new Set(pair.map(s=>s.frames[0].camera)).size===2,'camera pair '+room);
  }
  for(const room of [busyRoom,optics])requireSamples(series.some(s=>s.room===room&&s.quality===quality&&s.moving),'moving '+room);
 }
 for(const s of series){
  requireSamples(s.frames.length===(s.moving?100:12)&&s.frames.every(f=>f.room===s.room&&f.quality===s.quality&&f.seed===123&&!f.modal),'sweep frames '+s.room);
 }
 const frames=series.flatMap(s=>s.frames);
 const calls=peak(frames,'calls'),triangles=peak(frames,'triangles');
 const peakFrame=frames.find(x=>x.calls===calls);
 const accounting=frames.every(f=>f.calls>0&&f.triangles>0&&['calls','triangles'].every(key=>
  f[key]===f.passes.main[key]+f.passes.shadow[key]+f.passes.post[key])&&
  [f.passes.main.calls,f.calls].includes(f.renderer.drawCalls));
 const shadow=q=>peak(frames.filter(f=>f.quality===q).map(f=>f.passes.shadow),'calls');
 return {drawCalls:{...max(calls,180),peakFrame},triangles:max(triangles,900000),wholeFrame:yes(accounting),
  shadows:yes(shadow('high')>shadow('low')),textures:max(textures.peakBytes,160000000),
  ledger:yes(textures.unknown.length===0&&textures.uploads>0&&textures.peakBytes>=textures.bytes&&textures.bytes>0&&
   textures.entries.flat().reduce((n,e)=>n+e.bytes,0)===textures.bytes)};
}

export function timingBars(d,rate){
 requireSamples(d.rate===rate&&d.runs.length===2&&d.stalls.length===4&&d.injected.ms===999,'timing cases');
 const checks={},low=rate===4;
 for(const [i,r] of d.runs.entries()){
  requireSamples(r.room===[busyRoom,optics][i]&&r.responses.length===32&&r.residency.length===32&&
   r.count===r.end.totalActiveFrames-r.begin.totalActiveFrames&&r.count>=64&&r.count<=54000&&
   r.updates.length===r.count&&r.intervals.length===r.count&&finite(r.updates)&&finite(r.intervals),'timing '+r.room);
  checks[r.room]=yes(r.end.roomId===r.room&&!r.end.modal&&r.end.status==='running'&&r.responses.every(s=>s.changed&&s.steps>0&&s.input.includes(s.k)));
 }
 const runs=d.runs,all=runs.flatMap(r=>r.residency);
 checks.updateP95=max(Math.max(...runs.map(r=>percentile(r.updates))),low?8:4);
 checks.inputMs=max(peak(runs.flatMap(r=>r.responses),'ms'),low?100:50);
 for(const [i,s] of d.stalls.entries())requireSamples(s.ms===[250,900,999,1100][i]&&s.series.length===12,'stall '+i);
 const bursts=d.stalls.flatMap(s=>s.series.map((f,i)=>f.steps-(s.series[i-1]?.steps||0)));
 checks.clamp999=max(d.injected.steps,6);
 checks.clampLive=max(Math.max(...bursts),6);
 checks.recovery=yes(d.stalls.every(s=>!s.series.at(-1).modal&&s.series.at(-1).steps>s.series[0].steps));
 if(!low)checks.dpr=max(Math.max(d.initial.renderer.dpr,peak(all,'dpr')),1.5);
 else{
  requireSamples(d.auto.length>=24&&d.auto.at(-1).ms>=12000,'automatic tier window');
  const residency=d.auto.filter(r=>r.ms>=7000);
  checks.forcedLow=yes(all.every(r=>r.quality==='low'&&r.dpr<=1));
  checks.pixelRatio=yes(d.initial.renderer.dpr>peak(all,'dpr'));
  checks.tiers=bar(d.tiers,'>= 3',new Set(d.tiers).size>=3);
  checks.autoDown=yes(d.initial.renderer.quality!=='low'&&d.auto.some(r=>r.quality==='low'));
  checks.autoHold=yes(residency.length>=10&&residency.every(r=>r.quality==='low'));
  for(const field of ['effects','particleCap']){
   const values=[...new Set([...d.auto,...all].map(r=>r[field]).filter(x=>x!=null))];
   checks[field]=bar(values.length?values:null,'tier dependent',values.length>=2);
  }
  checks.timing=yes(d.auto.some(r=>Number.isFinite(r.emaMs)&&r.reason));
  const transitions=d.auto.filter((r,i)=>i&&d.auto[i-1].quality!==r.quality);
  checks.hysteresis=yes(transitions.length>0&&transitions.every((r,i)=>r.reason&&(!i||r.ms-transitions[i-1].ms>=5000)));
 }
 return checks;
}

export function lifetimeBars({before,after,series,restarted,windows,gc}){
 const duration=after.activeBrowserSeconds-before.activeBrowserSeconds;
 requireSamples(duration>=180&&series.length>=30&&series.at(-1).activeBrowserSeconds-before.activeBrowserSeconds>=180&&
  windows.length===3&&gc.length&&series.every((p,i)=>p.Timestamp>(series[i-1]||before).Timestamp),'180 active seconds with GC');
 const growth=100*(after.JSHeapUsedSize/before.JSHeapUsedSize-1);
 const checks={heapGrowthPct:bar(growth,'< 10',Number.isFinite(growth)&&growth<10),activeSeconds:bar(duration,'>= 180',duration>=180),
  restart:yes(restarted?.before.activeBrowserSeconds>=before.activeBrowserSeconds+90&&restarted?.after.activeBrowserSeconds<after.activeBrowserSeconds&&
   restarted.after.physicsSteps<restarted.before.physicsSteps&&[before,after,restarted.after].every(s=>s.roomId===optics&&!s.modal&&s.renderer.quality===before.renderer.quality))};
 for(const name of ['JSEventListeners','pending','geometries','textures']){
  const value=s=>s[name]??s.renderer[name];
  const delta=value(after)-value(before);
  checks[name]=bar(delta,'<= 0',Number.isFinite(delta)&&delta<=0);
 }
 checks.gcStable=bar(windows,'no sustained doubling',windows[0].MinorGC>0&&windows[2].MinorGC<=windows[0].MinorGC*2+1&&windows[2].MajorGC<=windows[0].MajorGC+1);
 const troughs=windows.map((_,i)=>Math.min(...series.filter(p=>Math.floor((p.activeBrowserSeconds-before.activeBrowserSeconds)/60)===i).map(p=>p.JSHeapUsedSize)));
 checks.sawtooth=bar(troughs,'last trough < 110% of first',finite(troughs)&&troughs[2]<troughs[0]*1.1);
 return checks;
}

export function costBars(id,d){
 switch(id){
  case 'cost.load':{
   const requests=Object.values(d.requests);
   requireSamples(requests.length>=45&&requests.every(x=>x.status===200&&!x.cached&&x.bytes>0),'cold transfer');
   return {interactive:yes(d.interactive),transferBytes:max(requests.reduce((n,x)=>n+x.bytes,0),20000000)};
  }
  case 'cost.render':return renderBars(d);
  case 'cost.lifetime':return lifetimeBars(d);
  case 'cost.timing':return timingBars(d,1);
  case 'lowEnd.timing':return timingBars(d,4);
  case 'cost.restore':return {recovery:yes(d.lost.modal==='context'&&d.restored.modal==='pause'&&!d.after.modal&&!d.isLost&&d.textures.restores===1&&
   d.after.roomId===d.before.roomId&&d.after.simulationSteps>d.restored.simulationSteps&&d.counts.calls>0&&Math.hypot(...Object.values(d.after.velocity))>.01)};
  case 'cost.hud':{
   requireSamples(d.windows.length===2&&d.windows.every(w=>w.steps>=240&&!w.modal),'HUD motion windows');
   return {hudStrings:max(d.windows.flatMap(w=>Object.values(w.sites)).reduce((n,x)=>n+x,0),0)};
  }
  case 'cost.profiles':{
   requireSamples(d.profiles.length===4&&d.profiles.every((p,i)=>p.name===['optics-before-restart','restart','optics','cargo'][i]&&
    (i===1||p.end.activeBrowserSeconds-p.begin.activeBrowserSeconds>=15)),'allocation profiles');
   const steady=d.profiles.filter(p=>p.name!=='restart'),cargo=steady.at(-1);
   const bytes=steady.map(p=>p.rafSampledBytesByFamily['authored application']||0);
   const sites=steady.flatMap(p=>Object.keys(p.recurringRafCandidates));
   return {authoredRafBytes:max(Math.max(...bytes),0),unresolvedSites:max(new Set(sites).size,0),
    cargoMotion:yes(cargo.begin.tethered&&Math.hypot(...[...'xyz'].map(k=>cargo.end.crate[k]-cargo.begin.crate[k]))>1)};
  }
  default:throw Error('Unknown cost job '+id);
 }
}

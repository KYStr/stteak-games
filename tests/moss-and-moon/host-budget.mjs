import {performance} from 'node:perf_hooks';

// Only a missing Node heartbeat exempts time. A slow/hung page with a
// responsive Node event loop continues to consume its finite allowance.
export function createHostBudget(now = () => performance.now()) {
 let last=now(),excludedMs=0;
 const interruptions=[];
 function sample() {
  const at=now(),gap=Math.max(0,at-last);
  if(gap>=60000) {
   const excluded=gap-1000;
   excludedMs+=excluded;
   interruptions.push({from:last,to:at,gapMs:gap,excludedMs:excluded});
  }
  last=at;
  return {at,excludedMs};
 }
 function elapsed(origin) {
  const current=sample(),wallMs=current.at-origin.at;
  const hostInterruptionMs=current.excludedMs-origin.excludedMs;
  return {wallMs,hostInterruptionMs,chargedMs:wallMs-hostInterruptionMs};
 }
 return {sample,elapsed,interruptions};
}

// Terminal and protective-pause observations must be handled before a local
// deadline. The independent global watchdog still bounds repeated pauses.
export function journeyObservation(d,budget,limitMs) {
 const status=d.campaign.status;
 if(status==='won'||status==='lost')return 'terminal';
 if(status==='stage-result')return 'stage-result';
 if(d.paused)return 'pause';
 return budget.chargedMs>=limitMs?'charged-budget-exhausted':'playing';
}

export function startHostWatchdog(clock,{limitMs,onExhausted,
 schedule=setInterval,cancel=clearInterval}) {
 const origin=clock.sample();
 let stopped=false;
 const heartbeat=schedule(()=>clock.sample(),1000);
 const deadline=schedule(()=>{
  if(stopped)return;
  const budget={...clock.elapsed(origin),limitMs};
  if(budget.chargedMs>=limitMs) {
   stop();
   void onExhausted(budget);
  }
 },1000);
 function stop() {
  if(stopped)return;
  stopped=true;cancel(heartbeat);cancel(deadline);
 }
 return {origin,stop};
}

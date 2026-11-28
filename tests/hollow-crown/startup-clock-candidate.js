// Diagnostic candidate inserted into main's existing startup try, before controls
// installation and the first RAF. Never loaded by the shipped game.
{
 const saved={run,overlay,paused,lastPhase,controls,clock:frameClock.slice(),updates:timing.updates.values.slice(),frames:timing.frames.values.slice(),uc:timing.updates.cursor,ul:timing.updates.length,fc:timing.frames.cursor,fl:timing.frames.length};
 const budget=view.budget,budgetBefore={slots:budget.slots.slice(),samples:budget.samples.slice(),ordered:budget.ordered.slice(),work:budget.work.slice()};
 const state=startTutorial(),warmControls=new Controls($('world'),view,{pause(){},gesture(){},enabled(){return false;}});
 const profileBefore=JSON.stringify(profile),campBefore=JSON.stringify(camp);
 try{
  run=state;overlay='';paused=false;lastPhase='tutorial';controls=warmControls;
  updateVisibility();warningCueUI.flushMutations();
  for(let i=0;i<8192;i++){
   // Full tickFrame entry and its native clocks; no RAF or live input.
   frameClock[0]=1234.56789;frameClock[9]=1245.67891;
   warningCueUI.flushMutations();tickFrame();
  }
  if(state.phase!=='tutorial'||state.tutorial.step!==0)throw Error('Startup clock fixture advanced');
 }finally{
  warmControls.dispose();releaseRun(state);run=saved.run;overlay=saved.overlay;paused=saved.paused;lastPhase=saved.lastPhase;controls=saved.controls;
  frameClock.set(saved.clock);timing.updates.values.set(saved.updates);timing.frames.values.set(saved.frames);
  timing.updates.cursor=saved.uc;timing.updates.length=saved.ul;timing.frames.cursor=saved.fc;timing.frames.length=saved.fl;
  view.resetStartupPresentation();
  budget.slots.set(budgetBefore.slots);budget.samples.set(budgetBefore.samples);budget.ordered.set(budgetBefore.ordered);budget.work.set(budgetBefore.work);
  updateVisibility();warningCueUI.flushMutations();
 }
 if(JSON.stringify(profile)!==profileBefore||JSON.stringify(camp)!==campBefore)throw Error('Startup clocks changed live owners');
}

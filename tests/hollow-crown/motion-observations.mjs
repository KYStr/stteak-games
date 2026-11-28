const sessions=new WeakMap();let nextSession=0;
export async function motionSession(page,session){
 let owner=sessions.get(page);if(owner)return owner;
 const cdp=session||await page.context().newCDPSession(page);
 owner={cdp,owned:!session,session:++nextSession,requested:'reduce'};sessions.set(page,owner);
 const {targetInfo}=await cdp.send('Target.getTargetInfo');owner.target=targetInfo.targetId;return owner;
}
export async function clearMotion(page){
 const owner=sessions.get(page);if(!owner)return;sessions.delete(page);
 // Caller-owned sessions remain under the caller's lifetime and override policy.
 if(owner.owned)try{await owner.cdp.send('Emulation.setEmulatedMedia',{features:[]});}finally{await owner.cdp.detach();}
}
export async function sampleMotion(page,samples,stage){
  const sample={stage,...await page.evaluate(()=>{
    const raw=localStorage.getItem('stteak.hollow-crown.v1'),backup=localStorage.getItem('stteak.hollow-crown.v1.backup');
    let saved;try{saved=JSON.parse(raw);}catch{}
    return {media:matchMedia('(prefers-reduced-motion: reduce)').matches,
      settings:window.hollowCrownDiagnostics?.snapshot().profile.settings,
      effective:document.documentElement.dataset.reducedMotion,
      transitions:[...document.querySelectorAll('button,.meter i')].map(element=>getComputedStyle(element).transitionDuration),
      savedExplicitOverride:saved?.settings?.reducedMotionExplicit===true?saved.settings.reducedMotion:null,raw,backup};
  })};
  const owner=sessions.get(page);Object.assign(sample,{target:owner?.target,session:owner?.session,requested:owner?.requested,delivered:sample.media,explicit:sample.settings?.reducedMotionExplicit,dataset:sample.effective});
  samples.push(sample);return sample;
}

export async function waitForMotionMedia(page,expected,samples,stage){
  try{await page.waitForFunction(value=>matchMedia('(prefers-reduced-motion: reduce)').matches===value,expected,{timeout:30000,polling:100});}
  catch(cause){const sample=await sampleMotion(page,samples,stage+' media delivery timeout');sample.mediaDeliveryTimeout=true;sample.requested=expected;console.error('MOTION DELIVERY '+JSON.stringify(sample));throw new Error('Browser reduced-motion media delivery timeout',{cause});}
  return sampleMotion(page,samples,stage+' media delivered');
}

export async function emulateMotion(page,reducedMotion,samples){
  await sampleMotion(page,samples,'before emulate '+reducedMotion);
  const owner=await motionSession(page);owner.requested=reducedMotion;
  await owner.cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reducedMotion}]});
  await sampleMotion(page,samples,'after emulate '+reducedMotion);
  return waitForMotionMedia(page,reducedMotion==='reduce',samples,'after emulate '+reducedMotion);
}

// Navigate first so every storage observation belongs to the game origin.
// Media delivery remains independently bounded before renderer readiness.
export async function bootMotionPage(page,url,samples,stage,ready){
  await page.goto(url);
  await emulateMotion(page,sessions.get(page)?.requested||'reduce',samples);
  await ready();
}

// Reload can replace the target's media state on the PC bridge. Re-deliver and
// acknowledge it before interpreting the application's OS-derived preference.
export async function recoverMotionPage(page,reducedMotion,samples,stage,ready){
 await emulateMotion(page,reducedMotion,samples);
 await ready();
}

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
  samples.push(sample);return sample;
}

export async function waitForMotionMedia(page,expected,samples,stage){
  try{await page.waitForFunction(value=>matchMedia('(prefers-reduced-motion: reduce)').matches===value,expected,{timeout:30000,polling:100});}
  catch(cause){const sample=await sampleMotion(page,samples,stage+' media delivery timeout');sample.mediaDeliveryTimeout=true;sample.requested=expected;throw new Error('Browser reduced-motion media delivery timeout',{cause});}
  return sampleMotion(page,samples,stage+' media delivered');
}

export async function emulateMotion(page,reducedMotion,samples){
  await sampleMotion(page,samples,'before emulate '+reducedMotion);
  await page.emulateMedia({reducedMotion});
  await sampleMotion(page,samples,'after emulate '+reducedMotion);
  return waitForMotionMedia(page,reducedMotion==='reduce',samples,'after emulate '+reducedMotion);
}

// Navigate first so every storage observation belongs to the game origin.
// Media delivery remains independently bounded before renderer readiness.
export async function bootMotionPage(page,url,samples,stage,ready){
  await page.goto(url);
  await emulateMotion(page,'reduce',samples);
  await waitForMotionMedia(page,true,samples,stage+' navigation');
  await ready();
}

// Reload can replace the target's media state on the PC bridge. Re-deliver and
// acknowledge it before interpreting the application's OS-derived preference.
export async function recoverMotionPage(page,reducedMotion,samples,stage,ready){
 await emulateMotion(page,reducedMotion,samples);
 await waitForMotionMedia(page,reducedMotion==='reduce',samples,stage+' reload');
 await ready();
}

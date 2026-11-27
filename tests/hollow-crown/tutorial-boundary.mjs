// Start and observe in one page evaluation; no CDP round trip at the boundary.
export function stopAtTutorialBoundary(timeout=90000){
 window.createAcceptancePilot();
 return new Promise((resolve,reject)=>{
  let settled=false,raf=0;
  const release=()=>{
   window.acceptancePilot?.stop();
   for(const code of ['KeyW','KeyA','KeyS','KeyD','KeyJ','KeyK','Space'])window.dispatchEvent(new KeyboardEvent('keyup',{code,key:code==='Space'?' ':code.replace('Key','').toLowerCase(),bubbles:true}));
  };
  const timer=setTimeout(()=>{if(settled)return;settled=true;cancelAnimationFrame(raf);release();reject(Error('Tutorial did not reach step 3 within '+timeout+'ms'));},timeout);
  const observe=()=>{
   if(settled)return;
   const snapshot=hollowCrownDiagnostics.snapshot();
   if(snapshot.run?.tutorial?.step>=3){
    settled=true;clearTimeout(timer);release();
    resolve({step:snapshot.run.tutorial.step,time:snapshot.run.time});return;
   }
   raf=requestAnimationFrame(observe);
  };
  observe();
 });
}

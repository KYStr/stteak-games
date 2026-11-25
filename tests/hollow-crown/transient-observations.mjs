// Browser-side synchronous observations: a transient UI state must be measured
// in the task that observes it, before CDP round trips can outlive the state.
export function watchLowEnergy(){
 const feedback=window.feedback,label=document.getElementById('action-label'),panel=document.getElementById('action-feedback'),instructions=document.getElementById('tutorial-copy');
 feedback.lowEnergyObserver?.disconnect();feedback.lowEnergySample=null;
 function capture(){
  if(feedback.lowEnergySample||!label.textContent.includes('精力不足')||panel.hidden)return;
  const run=window.hollowCrownDiagnostics.snapshot().run,player=run?.player,style=getComputedStyle(panel);
  if(!player||!(player.energy<24)||style.display==='none'||style.visibility!=='visible')return;
  const a=panel.getBoundingClientRect(),b=instructions.getBoundingClientRect();if(!(a.width>0&&a.height>0&&b.width>0&&b.height>0))return;
  feedback.lowEnergySample={energy:player.energy,dodges:run.stats?.dodges,action:player.action,label:label.textContent,visible:true,actionBox:{left:a.left,right:a.right,top:a.top,bottom:a.bottom},instructions:{left:b.left,right:b.right,top:b.top,bottom:b.bottom}};
  feedback.lowEnergyObserver.disconnect();
 }
 feedback.lowEnergyObserver=new MutationObserver(capture);
 feedback.lowEnergyObserver.observe(label,{childList:true,subtree:true,characterData:true});
 feedback.lowEnergyObserver.observe(panel,{attributes:true,attributeFilter:['hidden','style','class']});capture();
}
export function captureFreshNotice(){
 window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM',bubbles:true}));
 window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyM',bubbles:true}));
 const measure=id=>{const element=document.getElementById(id),rect=element.getBoundingClientRect(),style=getComputedStyle(element);return {x:rect.x,y:rect.y,width:rect.width,height:rect.height,right:rect.right,visible:!element.hidden&&style.display!=='none'&&style.visibility==='visible',text:element.textContent};};
 return {toast:measure('toast'),boss:measure('boss-hud')};
}
// The existing acceptance pilot uses these ordinary keyboard events too. Keep
// dodge scheduling in the page so CDP latency cannot regenerate between inputs.
export function drainLowEnergy(){
 const baseline=window.hollowCrownDiagnostics.snapshot().run.stats.dodges,deadline=performance.now()+30000;
 let issued=0,pending=-1;
 return new Promise((resolve,reject)=>{
  function frame(){
   const sample=window.feedback.lowEnergySample;if(sample){resolve({issued,baseline,sample});return;}
   const snapshot=window.hollowCrownDiagnostics.snapshot(),run=snapshot.run,player=run?.player;
   if(!player||snapshot.paused||snapshot.overlay){reject(Error('Low-energy input requires live unpaused tutorial play'));return;}
   if(performance.now()>deadline){reject(Error('Ordinary dodges did not produce visible low-energy feedback'));return;}
   if(pending>=0&&run.stats.dodges>pending)pending=-1;
   if(pending<0&&player.action!=='dodge'&&player.actionTime<=0&&player.energy>=24){
    if(issued>=5){reject(Error('Five ordinary dodges did not drain energy enough to show feedback'));return;}
    pending=run.stats.dodges;issued++;
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',key:' ',bubbles:true}));
    window.dispatchEvent(new KeyboardEvent('keyup',{code:'Space',key:' ',bubbles:true}));
   }
   requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
 });
}

// Observe both ends of the cue transition in one page task. A slow screenshot
// or host/CDP round trip must not consume the short strike/neutral interval.
export function observeTutorialCue({timeout=25000,engage=false}={}){
 return new Promise((resolve,reject)=>{
  const cue=document.querySelector('#warning-cue'),text=document.querySelector('#warning-cue-text');
  const samples=[],seen={windup:0,strike:0,neutral:0,hidden:0};let raf=0,settled=false,last='',windup=false;
  // Drive only ordinary movement. Never attack, block, dodge, or mutate run/cue
  // state: step three must remain a live parry lesson throughout observation.
  const held=new Set(),moves=['KeyW','KeyA','KeyS','KeyD'];
  const key=(code,down)=>{if(held.has(code)===down)return;if(down)held.add(code);else held.delete(code);window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,key:code.slice(3).toLowerCase(),bubbles:true}));};
  const release=()=>{for(const code of moves)key(code,false);};
  const drive=()=>{
   if(!engage)return;
   const s=window.hollowCrownDiagnostics?.snapshot(),run=s?.run,p=run?.player;
   if(s?.paused||s?.overlay||!p||run.tutorial?.step!==3){release();return;}
   const enemy=run.enemies?.find(e=>e.type==='soldier'&&e.hp>0);
   if(!enemy){release();return;}
   const dx=enemy.x-p.x,dz=enemy.z-p.z;
   // Stop well within the soldier's reach; don't oscillate through its body.
   const near=dx*dx+dz*dz<=1.35*1.35;
   key('KeyD',!near&&dx>.15);key('KeyA',!near&&dx<-.15);
   key('KeyS',!near&&dz>.15);key('KeyW',!near&&dz<-.15);
  };
  const diagnostic=()=>{
   const s=window.hollowCrownDiagnostics?.snapshot();
   return {overlay:s?.overlay,paused:s?.paused,step:s?.run?.tutorial?.step,player:s?.run?.player,enemies:s?.run?.enemies,hidden:document.hidden,
    roots:Array.from(document.body.children).slice(0,20).map(e=>({id:e.id,tag:e.tagName,className:e.className})),
    masks:['world','vignette','tutorial','action-feedback','overlay'].map(id=>{const e=document.getElementById(id);if(!e)return {id,missing:true};const c=getComputedStyle(e),r=e.getBoundingClientRect();return {id,hidden:e.hidden,style:e.getAttribute('style'),display:c.display,visibility:c.visibility,transform:c.transform,animation:c.animationName,box:{left:r.left,top:r.top,width:r.width,height:r.height}};})};
  };
  const finish=error=>{if(settled)return;settled=true;release();clearTimeout(timer);cancelAnimationFrame(raf);observer.disconnect();const result={seen,samples,diagnostics:diagnostic()};if(error)reject(Error(error+' '+JSON.stringify(result)));else resolve(result);};
  const sample=()=>{
   if(settled)return;
   const style=cue&&getComputedStyle(cue),box=cue?.getBoundingClientRect();
   const visible=!!box&&box.width>0&&box.height>0&&style.display!=='none'&&style.visibility==='visible',value=visible?text?.textContent:'hidden';
   const kind=value==='扇形提示：蓄勢'?'windup':value==='扇形提示：出招'?'strike':value==='觀察場上動作'?'neutral':'hidden';
   seen[kind]++;if(kind!==last){if(samples.length<100)samples.push({kind,time:performance.now()});last=kind;}
   if(kind==='windup')windup=true;
   else if(windup&&(kind==='strike'||kind==='neutral'))finish();
  };
  const frame=()=>{drive();sample();if(!settled)raf=requestAnimationFrame(frame);};
  const observer=new MutationObserver(sample);if(cue)observer.observe(cue,{subtree:true,childList:true,attributes:true,characterData:true});
  const timer=setTimeout(()=>finish('Tutorial cue transition timed out after '+timeout+'ms'),timeout);
  frame();
 });
}

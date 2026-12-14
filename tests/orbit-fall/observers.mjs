import {probePage} from './probe-page.mjs';

// All timestamps share the page performance time origin. Track the effect
// of the input, including simulation advancement, not just key dispatch.
export function observeStart(){
 window.actionLog={};
 addEventListener('click',e=>{
  if(!e.target.closest('#story,#continue,[data-challenge]'))return;
  const log=window.actionLog={start:e.timeStamp,trusted:e.isTrusted};
  requestAnimationFrame(()=>{
   log.objective=document.querySelector('#objective').innerText;
   log.guidance=['#tutorial','#toast'].map(s=>document.querySelector(s).innerText);
  });
 },true);
 addEventListener('keydown',e=>{
  const log=window.actionLog;
  if(!log.start||log.action||!/^([wasdqe ]|Shift|t|f)$/i.test(e.key))return;
  const before=__orbitDiagnostics.snapshot();
  if(before.modal)return;
  const observe=()=>{
   const s=__orbitDiagnostics.snapshot();
   if(log.action||log!==window.actionLog)return;
   const movement=Math.hypot(...['x','y','z'].map(k=>s.velocity[k]-before.velocity[k]));
   if(movement>.001||s.braking!==before.braking||s.tethered!==before.tethered||s.tools.length!==before.tools.length){
    const now=performance.now();
    log.action={key:e.key,trusted:e.isTrusted,input:e.timeStamp,now,firstMs:now-log.start,responseMs:now-e.timeStamp,movement,velocity:s.velocity};
   }else if(performance.now()-e.timeStamp<1000)requestAnimationFrame(observe);
  };
  requestAnimationFrame(observe);
 },true);
}

export function firstAction(browser,url){
 return probePage(browser,url,{init:[observeStart]},async page=>{
  await page.click('#story');
  await page.waitForFunction(()=>window.actionLog?.guidance);
  await page.keyboard.down('w');
  try{await page.waitForFunction(()=>window.actionLog.action,null,{timeout:3000}).catch(()=>{})}
  finally{await page.keyboard.up('w')}
  return page.evaluate(()=>({log:actionLog,after:snap()}));
 });
}

function brakeObserver(){
 const button=()=>document.querySelector('[data-action=brake]');
 const style=()=>getComputedStyle(button()).backgroundColor;
 window.feedback=[];
 let pending;
 addEventListener('keydown',e=>{
  if(e.code!=='Space'||e.repeat)return;
  const sample=pending={input:e.timeStamp,trusted:e.isTrusted,before:style(),handler:performance.now()};
  feedback.push(sample);
  const observer=new MutationObserver(()=>{
   if(button().getAttribute('aria-pressed')==='true'&&snap().braking){
    sample.js=performance.now();observer.disconnect();
   }
  });
  observer.observe(button(),{attributes:true,attributeFilter:['aria-pressed']});
  setTimeout(()=>observer.disconnect(),500);
  function observe(){
   const after=style();
   if(button().checkVisibility()&&button().getAttribute('aria-pressed')==='true'&&after!==sample.before){
    sample.after=after;sample.visual=performance.now();
   }else if(performance.now()-sample.input<500)requestAnimationFrame(observe);
  }
  requestAnimationFrame(observe);
 },true);
 // Confirm a non-silent decoded sample on a live, connected SFX path.
 const links=new WeakMap(),connect=AudioNode.prototype.connect;
 AudioNode.prototype.connect=function(target,...args){
  const value=connect.call(this,target,...args);links.set(this,target);return value;
 };
 const start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(when=0,...args){
  const value=start.call(this,when,...args),c=this.context;
  if(!pending||this.loop||c.state!=='running'||pending.audio)return value;
  let node=this,gain=1;
  for(let i=0;node&&node!==c.destination&&i<12;i++){
   if(node.gain)gain*=node.gain.value;
   node=links.get(node);
  }
  const buffer=this.buffer,first=buffer.getChannelData(0).findIndex(x=>Math.abs(x*gain)>.0001);
  if(node===c.destination&&first>=0){
   const scheduled=performance.now(),offset=first/buffer.sampleRate;
   Object.assign(pending,{scheduled,when,clock:c.currentTime,gain,offset,audio:scheduled+1000*(Math.max(0,when-c.currentTime)+offset)});
  }
  return value;
 };
}
export function feedback(browser,url){
 return probePage(browser,url,{init:[brakeObserver]},async page=>{
  await page.click('#story');
  await page.waitForFunction(()=>snap().audio.ready);
  await page.focus('#world');
  for(let i=0;i<8;i++){
   await page.keyboard.down('Space');await page.waitForTimeout(180);
   await page.keyboard.up('Space');await page.waitForTimeout(220);
  }
  return page.evaluate(()=>({samples:feedback,audio:snap().audio}));
 });
}

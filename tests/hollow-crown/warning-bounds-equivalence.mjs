// Isolated real DOM proof, not a release gate. Compile local module bodies into
// the CDP page so the bridge server's independent source version cannot intrude.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {harness,url,artifact} from './test-config.mjs';
const root=new URL('../../public/games/hollow-crown/',import.meta.url);
const source=await readFile(new URL('warning-cue-ui.js',root),'utf8');
const html=await readFile(new URL('index.html',root),'utf8'),css=await readFile(new URL('style.css',root),'utf8');
const report={passed:false,sourceSHA256:createHash('sha256').update(source).digest('hex'),sourceMode:'local warning-cue-ui.js, index.html and style.css injected directly; rect reference reads fresh native geometry on every call',cases:[]};
let runner;
try{
 runner=await harness();const page=await runner.browser.newPage();await page.goto(new URL('countdown-fixture.html',url).href);
 for(const scenario of [
  {name:'desktop',width:1280,height:720},
  {name:'resized',width:561,height:721},
  {name:'mobile',width:393,height:851,touch:true},
  {name:'landscape',width:851,height:393,touch:true},
  {name:'restarted',width:1280,height:720,restart:true},
  {name:'charge',width:1280,height:720,charge:true},
  {name:'resumed',width:561,height:721,resume:true},
  {name:'fractional',width:561,height:721,fractional:true},
  {name:'transformed',width:561,height:721,transformed:true},
  {name:'individual-transform',width:561,height:721,individual:true},
  {name:'scrolled',width:561,height:721,scroll:true},
  {name:'zoomed',width:561,height:721,zoom:true},
 ]){
  await page.setViewportSize({width:scenario.width,height:scenario.height});
  const result=await page.evaluate(({source,html,css,scenario})=>{
   document.documentElement.innerHTML=html;document.querySelector('link[rel="stylesheet"]').remove();
   const sheet=document.createElement('style');sheet.textContent=css;document.head.append(sheet);
   document.body.dataset.menu='false';document.body.dataset.tutorial='true';document.getElementById('overlay').replaceChildren();
   for(const id of ['hud','tutorial','action-feedback','boss-hud','journey','loadout','touch-controls'])document.getElementById(id).hidden=id==='touch-controls'&&!scenario.touch;
   document.getElementById('loadout').textContent='旅裝';document.getElementById('action-label').textContent='蓄力';
   document.getElementById('tutorial-copy').textContent='觀察守衛的蓄勢與出招';document.getElementById('charge-track').hidden=!scenario.charge;
   // CSSOM edits exercise current layout without adding inline style exemptions.
   const extra=document.createElement('style');document.head.append(extra);
   if(scenario.fractional)extra.sheet.insertRule('#action-feedback { left:28.125px!important;top:123.375px!important;width:230.6875px!important; }');
   if(scenario.transformed)extra.sheet.insertRule('#tutorial { transform:translateX(calc(-50% + .00001px))!important; }');
   if(scenario.individual)extra.sheet.insertRule('#action-feedback { translate:.125px .375px; }');
   if(scenario.scroll){extra.sheet.insertRule('html,body { overflow:auto!important;height:1600px!important; }');window.scrollTo(0,31);}
   if(scenario.zoom)extra.sheet.insertRule('body { zoom:1.1; }');
   const UI=Function(source.replaceAll('export ','')+';return WarningCueUI;')();
   let ui=new UI(document,window),reference=new UI(document,window);
   reference.readBounds=function(element,entry){const r=element.getBoundingClientRect(),o=entry.values;o[0]=r.left;o[1]=r.right;o[2]=r.top;o[3]=r.bottom;o[4]=r.width;o[5]=r.height;return o;};
   if(scenario.restart){ui.dispose();reference.dispose();ui=new UI(document,window);reference=new UI(document,window);reference.readBounds=function(element,entry){const r=element.getBoundingClientRect(),o=entry.values;o[0]=r.left;o[1]=r.right;o[2]=r.top;o[3]=r.bottom;o[4]=r.width;o[5]=r.height;return o;};}
   if(scenario.resume){ui.present(null,false);reference.present(null,false);}
   const result={name:scenario.name,bounds:0,decisions:0,accepted:0,rejected:0,witnessed:[],offsetCounterexamples:[],animations:[]};
   const bounded=[ui.canvas,...ui.masks,...ui.extensions];
   for(const element of bounded){
    ui.boundsVersion++;const actual=ui.boundsFor(element),rect=element.getBoundingClientRect(),expected=[rect.left,rect.right,rect.top,rect.bottom,rect.width,rect.height];
    if(expected.some((v,i)=>!Object.is(v,actual[i])))throw Error(scenario.name+' exact native lanes differ '+element.id+' '+JSON.stringify({actual:[...actual],expected}));result.bounds++;
    if(ui.bounds.get(element).witnessed)result.witnessed.push(element.id);
    if(rect.width!==element.offsetWidth||rect.height!==element.offsetHeight||element.offsetParent===null&&(rect.left!==element.offsetLeft||rect.top!==element.offsetTop))result.offsetCounterexamples.push({id:element.id,offset:[element.offsetLeft,element.offsetTop,element.offsetWidth,element.offsetHeight],rect:[rect.left,rect.top,rect.width,rect.height]});
   }
   // Count native calls separately from allocator sampling. These temporary
   // wrappers never enter a sampled application profile.
   result.nativeCalls={};
   for(const element of [ui.canvas,document.getElementById('tutorial')]){
    ui.boundsVersion++;ui.boundsFor(element);const entry=ui.bounds.get(element),witnessed=entry.witnessed,native=element.getBoundingClientRect;let calls=0;
    element.getBoundingClientRect=function(){calls++;return native.call(this);};
    for(let i=0;i<100;i++){ui.boundsVersion++;ui.boundsFor(element);}
    delete element.getBoundingClientRect;
    if(calls!==(witnessed?0:100))throw Error('Unexpected native fallback count '+element.id+' '+calls);
    result.nativeCalls[element.id]={invalidatedReads:100,witnessed,calls};
   }
   const moving=document.getElementById('action-feedback');result.synchronousFractionalMoves=0;
   if(ui.bounds.get(moving).witnessed){
    const index=extra.sheet.cssRules.length;extra.sheet.insertRule('#action-feedback { left:28.125px!important;right:auto!important; }',index);
    const rule=extra.sheet.cssRules[index];
    for(const left of ['28.125px','28.375px','28.4375px']){
     rule.style.setProperty('left',left,'important');const actual=ui.boundsFor(moving),native=moving.getBoundingClientRect(),expected=[native.left,native.right,native.top,native.bottom,native.width,native.height];
     if(expected.some((v,i)=>!Object.is(v,actual[i])))throw Error('Same-generation CSSOM geometry was stale '+scenario.name);result.synchronousFractionalMoves++;
    }
    extra.sheet.deleteRule(index);
   }
   const canvas=document.getElementById('world').getBoundingClientRect();
   const targets=[[canvas.width*.45,canvas.width*.55,canvas.height*.35,canvas.height*.45]];
   for(const element of bounded.slice(1)){
    if(element.hidden)continue;const r=element.getBoundingClientRect();if(!r.width||!r.height)continue;
    for(const delta of [-.125,-.000001,0,.000001,.125]){
     targets.push([r.left-30+delta,r.left+delta,r.top,r.top+16]);
     targets.push([r.right+delta,r.right+30+delta,r.top,r.top+16]);
    }
   }
   for(const [left,right,top,bottom] of targets){
    const rect=new Float64Array([left/canvas.width*2-1,right/canvas.width*2-1,top/canvas.height*2-1,bottom/canvas.height*2-1]),candidate={kind:'windup',rect};
    // Model invalidations from current HUD/text/charge changes on each frame.
    ui.boundsDirty=true;reference.boundsDirty=true;reference.present(candidate,true);
    const expected=[document.getElementById('warning-cue-text').textContent,ui.element.style.visibility];
    // Remove only cross-validator cue writes made by the reference above.
    // Both validators share the same reserved cue row in this isolated proof.
    ui.lastKind=reference.lastKind;ui.observer.takeRecords();
    ui.present(candidate,true);const actual=[document.getElementById('warning-cue-text').textContent,ui.element.style.visibility];
    if(actual.some((v,i)=>v!==expected[i]))throw Error(scenario.name+' obstruction mismatch '+JSON.stringify({left,right,top,bottom,actual,expected}));
    result.decisions++;if(actual[0]==='扇形提示：蓄勢')result.accepted++;else result.rejected++;
   }
   // WAAPI starts and finishes in the same task, with no DOM mutation delivery.
   const candidate={kind:'windup',rect:new Float64Array([-.1,.1,-.3,-.1])};
   for(const element of [document.documentElement,document.body,ui.canvas,ui.vignette,ui.masks[0]]){
    ui.lastKind=reference.lastKind;ui.observer.takeRecords();
    const animation=element.animate([{opacity:1},{opacity:1}],{duration:100000});
    ui.present(candidate,true);if(ui.text.textContent!=='觀察場上動作')throw Error('Current arbitrary animation accepted '+element.id);animation.cancel();
    result.animations.push(element.id||element.tagName);
   }
   const inventory={document:0,element:0,records:0},nativeDocument=document.getAnimations,nativeElement=Element.prototype.getAnimations,nativeRecords=ui.observer.takeRecords;
   document.getAnimations=function(){inventory.document++;return nativeDocument.call(this);};
   Element.prototype.getAnimations=function(...args){inventory.element++;return nativeElement.apply(this,args);};
   ui.observer.takeRecords=function(){inventory.records++;return nativeRecords.call(this);};
   ui.present(candidate,true);
   document.getAnimations=nativeDocument;Element.prototype.getAnimations=nativeElement;ui.observer.takeRecords=nativeRecords;
   if(inventory.document!==1||inventory.element!==0||inventory.records!==1)throw Error('Current inventory budget differs '+JSON.stringify(inventory));result.inventory=inventory;
   // Prove why serialized transforms must retain the native fallback: CSSOM
   // can serialize two distinct native translations to the same matrix string.
   if(scenario.transformed){const rule=extra.sheet.cssRules[0],e=document.getElementById('tutorial');rule.style.transform='translateX(calc(-50% + .0001px))';const first={matrix:getComputedStyle(e).transform,left:e.getBoundingClientRect().left};rule.style.transform='translateX(calc(-50% + .0002px))';const second={matrix:getComputedStyle(e).transform,left:e.getBoundingClientRect().left};result.transformSerialization={first,second};if(first.matrix!==second.matrix||first.left===second.left)throw Error('Expected transform serialization collision was not reproduced');}
   ui.dispose();reference.dispose();window.scrollTo(0,0);return result;
  },{source,html,css,scenario});
  assert.ok(result.bounds===14);assert.ok(result.decisions>0);report.cases.push(result);await writeFile(artifact('warning-bounds-equivalence.json'),JSON.stringify(report,null,2));
 }
 report.passed=true;console.log('PASS warning bounds exact lanes, obstruction decisions and current arbitrary animation rejection');
}catch(error){report.failure=error.stack;process.exitCode=1;}finally{await writeFile(artifact('warning-bounds-equivalence.json'),JSON.stringify(report,null,2));await runner?.cleanup();}

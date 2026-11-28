// An unchanged current DOM cannot encode mutation history. The native policy is
// the oracle; these assertions preserve its historical and overflow rejection.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {harness,url,artifact} from './test-config.mjs';
const root=new URL('../../public/games/hollow-crown/',import.meta.url);
const sources=Object.fromEntries(await Promise.all(['warning-cue-ui.js','index.html','style.css'].map(async n=>[n,await readFile(new URL(n,root),'utf8')])));
const report={gatePassClaim:false,hashes:Object.fromEntries(Object.entries(sources).map(([n,s])=>[n,createHash('sha256').update(s).digest('hex')])),cases:[]};let runner;
try{
 runner=await harness();report.phase='connected';await writeFile(artifact('mutation-history.json'),JSON.stringify(report,null,2));const page=await runner.browser.newPage();await page.goto(new URL('countdown-fixture.html',url).href);
 for(const scenario of ['initial','resized','restarted','charge','resumed'])for(const mutation of ['style','class','hidden','id','subtree','head','overflow']){
  await page.setViewportSize({width:scenario==='resized'?561:1280,height:scenario==='resized'?721:720});
  const row=await page.evaluate(async({sources,scenario,mutation})=>{
   document.documentElement.innerHTML=sources['index.html'];document.querySelector('link[rel="stylesheet"]').remove();const sheet=document.createElement('style');sheet.textContent=sources['style.css'];document.head.append(sheet);
   document.body.dataset.menu='false';document.body.dataset.tutorial='true';document.getElementById('overlay').replaceChildren();for(const id of ['hud','tutorial','action-feedback'])document.getElementById(id).hidden=false;
   document.getElementById('tutorial-copy').textContent='觀察守衛的蓄勢與出招';document.getElementById('charge-track').hidden=scenario!=='charge';
   const UI=Function(sources['warning-cue-ui.js'].replaceAll('export ','')+';return WarningCueUI;')();let ui=new UI(document,window);
   if(scenario==='restarted'){ui.dispose();ui=new UI(document,window);}if(scenario==='resumed')ui.present(null,false);
   const candidate={kind:'windup',rect:new Float64Array([-.1,.1,-.3,-.1])},present=()=>{ui.present(candidate,true);return ui.text.textContent==='扇形提示：蓄勢';};
   try{
    if(!present())throw Error('Baseline rejected');await Promise.resolve();if(!present())throw Error('Delivered baseline rejected');
    const before=document.documentElement.outerHTML;
    if(['style','class','hidden','id'].includes(mutation)){
     const e=document.getElementById('hp-text'),previous=e.getAttribute(mutation);e.setAttribute(mutation,mutation==='style'?'position:fixed;inset:0;background:black':'unexpected');if(previous===null)e.removeAttribute(mutation);else e.setAttribute(mutation,previous);
    }else if(mutation==='overflow'){
     const e=document.getElementById('hp-fill'),previous=e.getAttribute('style');for(let i=0;i<34;i++)e.setAttribute('style','width: '+(i%2?90:91)+'%;');if(previous===null)e.removeAttribute('style');else e.setAttribute('style',previous);
    }else{
     const e=document.createElement(mutation==='head'?'meta':'div');if(mutation==='subtree')e.style.cssText='position:fixed;inset:0;background:black';(mutation==='head'?document.head:document.getElementById('hud')).append(e);e.remove();
    }
    const sameCurrentState=before===document.documentElement.outerHTML,accepted=present();await Promise.resolve();const acceptedAfterDelivery=present();return {scenario,mutation,sameCurrentState,accepted,acceptedAfterDelivery,headChanged:ui.headChanged,structureUncertain:ui.structureUncertain};
   }finally{ui.dispose();}
  },{sources,scenario,mutation});
  assert.equal(row.sameCurrentState,true,'Exact current watched state is identical');assert.equal(row.accepted,false,'Historical mutation must synchronously reject');assert.equal(row.acceptedAfterDelivery,false);report.cases.push(row);await writeFile(artifact('mutation-history.json'),JSON.stringify(report,null,2));
 }
 report.completed=true;report.conclusion='Current attribute/style/subtree reads cannot replace historical rejection for restored unknown attributes, removed descendants/head children, or >32 safe writes. The pending-record queue remains necessary for these classes; no observer or assertion weakened.';console.log('PASS 35 indistinguishable-current-state historical counterexamples');
}catch(e){report.failure=e.stack;process.exitCode=1;console.error(e);}finally{await writeFile(artifact('mutation-history.json'),JSON.stringify(report,null,2));await runner?.cleanup();}

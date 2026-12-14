import {unlockFixture} from './fixtures.mjs';

export const busyRoom='room-d2-airlock';
export const optics='room-d3-optics';

// In-page timing avoids charging the CDP round trip to the simulation.
function controls(){
 window.snap=()=>window.__orbitDiagnostics.snapshot();
 window.wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 window.frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 window.key=(key,down=true)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key,code:key===' '?'Space':key,bubbles:true}));
 window.tap=k=>{key(k);key(k,false)};
 window.clickSel=s=>document.querySelector(s).click();
 window.restartTo=room=>{
  tap('Escape');clickSel('#checkpoint');tap('m');clickSel('[data-room="'+room+'"]');
  if(snap().roomId!==room||snap().modal)throw Error('Failed restart '+room);
 };
 window.selectLow=()=>{
  tap('Escape');
  const low=document.querySelector('#low');
  if(!low.checked)low.click();
  clickSel('#resume');
 };
}

export async function probePage(browser,url,{init=[],room,rate=1,scale=1,width=1280,beforeLoad}={},probe){
 const context=await browser.newContext({viewport:{width,height:width*9/16},deviceScaleFactor:scale});
 const errors=[];
 let session;
 try{
  const page=await context.newPage();
  page.setDefaultTimeout(90000);
  session=await context.newCDPSession(page);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',r=>errors.push(r.url()));
  page.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
  page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|incomplete texture|z-fighting/i.test(m.text()))errors.push(m.text())});
  for(const script of [controls,...init])await page.addInitScript(script);
  await beforeLoad?.(session);
  await page.goto(url);
  await page.locator('#story').waitFor();
  if(room){
   await unlockFixture(page,{room});
   await page.click('#continue');
   await page.waitForTimeout(1000);
  }
  if(rate!==1)await session.send('Emulation.setCPUThrottlingRate',{rate});
  const raw=await probe(page,session);
  return {...raw,rate,errors};
 }finally{
  try{if(rate!==1&&session)await session.send('Emulation.setCPUThrottlingRate',{rate:1})}
  finally{await context.close()}
 }
}

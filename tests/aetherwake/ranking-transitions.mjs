import assert from 'node:assert/strict';
import {defaultSave} from '../../games/aetherwake/src/storage.js';
import {STATIONS} from '../../games/aetherwake/src/world.js';
export function installFirstStationPilot() {
    let approach = null, held = new Set(), errorX = 0, errorZ = 0;
    const key = (type, code) => document.querySelector('#world').dispatchEvent(new KeyboardEvent(type, {code, key:code==='Space'?' ':code, bubbles:true}));
    const press = code => { key('keydown', code); key('keyup', code); };
    window.flightPilot = () => {
      const s = __aetherwake.snapshot(), p = s.player;
      if (s.activated.length>0 || ['complete','failed'].includes(s.status)) { for(const c of held)key('keyup',c); held.clear(); return; }
      if (s.status === 'paused') { document.querySelector('#modal-actions button')?.click(); return; }
      if (s.nearby?.canInteract) { press('KeyE'); return; }
      const target = s.surveyHint || s.objective;
      const d = Math.hypot(target.x-p.x,target.z-p.z), landing = !s.surveyHint || target.landing;
      let aim = target;
      if (approach?.id !== target.id) approach = null;
      if (!landing && target.heading && d < target.radius*1.6 && !approach) {
        const len=Math.hypot(target.heading.x,target.heading.z), speed=Math.hypot(p.vx,p.vz);
        const dot=(p.vx*target.heading.x+p.vz*target.heading.z)/Math.max(.001,speed*len);
        if(dot<(target.heading.minDot??.5))approach={id:target.id,x:target.x-target.heading.x/len*65,z:target.z-target.heading.z/len*65};
      }
      if(approach){if(Math.hypot(p.x-approach.x,p.z-approach.z)<12)approach=null;else aim=approach;}
      const ad=Math.max(.001,Math.hypot(aim.x-p.x,aim.z-p.z));
      const x=(aim.x-p.x)/ad,z=(aim.z-p.z)/ad;
      // Pulse axis keys to preserve the analog course direction at fixed-step speed.
      errorX+=Math.abs(x);errorZ+=Math.abs(z);
      const next = new Set();
      if(errorX>=.7){next.add(x<0?'KeyA':'KeyD');errorX-=1;}
      if(errorZ>=.7){next.add(z<0?'KeyW':'KeyS');errorZ-=1;}
      const brake=landing?!p.grounded&&d<Math.max(26,Math.max(0,p.y-target.y)/7*5.2+9):p.y>target.y+(target.radius||15)*.65&&d<55;
      if(brake)next.add('ShiftLeft');
      for(const c of held)if(!next.has(c))key('keyup',c);
      for(const c of next)if(!held.has(c))key('keydown',c);
      held=next;
      if(p.grounded&&(!landing||d>50||Math.abs(p.y-target.y)>2)||!p.grounded&&!p.gliding)press('Space');
    };
}

export async function verifyRankingTransitions(browser,{watch,ready,snap}) {
 const empty=async page=>{
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('aetherwake-save')));
  assert.deepEqual(saved.records,{});assert.deepEqual(saved.routeRecords,{});return saved;
 };
 const fresh=s=>{
  assert.equal(s.mode,'expedition');assert.equal(s.status,'running');assert.ok(s.elapsed<20);
  assert.ok(s.activeSeconds<20);assert.deepEqual(s.mainSamples,[0,0,0]);
  assert.deepEqual(s.campaignCircuitStages,[0,0,0]);assert.deepEqual(s.activated,[]);assert.equal(s.returnSamples,0);
 };
 const context=await browser.newContext({viewport:{width:1280,height:720}});
 try {
  const fixture={...defaultSave(),mode:'exploration',activated:[...STATIONS],mainSamples:[8,8,8],campaignCircuitStages:[3,3,3],returnSamples:6,checkpoint:'island-camp',elapsed:3600,activeSeconds:3600,completed:true,records:{},routeRecords:{}};
  await context.addInitScript(save=>{if(new URLSearchParams(location.search).has('ranking-fixture'))localStorage.setItem('aetherwake-save',JSON.stringify(save));},fixture);
  const page=await context.newPage();watch(page);await ready(page,'?ranking-fixture=1');await page.click('#continue');
  assert.equal((await snap(page)).mode,'exploration');assert.equal((await snap(page)).status,'complete');
  assert.match(await page.locator('#modal').innerText(),/不列入排名|不計排名|不排名|未排名|不列榜|不列入.*紀錄/);await empty(page);
  await page.getByRole('button',{name:'換模組與風況',exact:true}).click();await page.selectOption('#mode','expedition');await page.click('#start');
  fresh(await snap(page));await empty(page);
  await page.keyboard.press('Space');await page.keyboard.down('KeyW');await page.waitForFunction(()=>__aetherwake.snapshot().distance>1);await page.keyboard.up('KeyW');await page.keyboard.press('Escape');
  await ready(page);await page.click('#continue');fresh(await snap(page));await empty(page);
  console.log('PASS completed exploration public UI transition, persistence and reload');
 } finally {await context.close();}
 const partial=await browser.newContext({viewport:{width:640,height:360}});
 try {
  // Same bounded ordinary-key pilot used by the campaign; no state mutation.
  await partial.addInitScript(()=>{
   const request=requestAnimationFrame.bind(window);let previous,clock;
   window.requestAnimationFrame=callback=>request(t=>{clock??=t;clock+=(t-(previous??t))*(window.flightPilot?6:1);previous=t;window.flightPilot?.();callback(clock);});
  });
  const page=await partial.newPage();watch(page);await ready(page);await page.selectOption('#mode','exploration');await page.click('#start');
  await page.evaluate(installFirstStationPilot);
  await page.waitForFunction(()=>__aetherwake.snapshot().activated.length===1,null,{timeout:180000});
  await page.evaluate(()=>{window.flightPilot=null;});
  const state=await snap(page);assert.equal(state.routeTimes.length,1);assert.equal(state.stalls,0);
  // A real station delivery opens its story dialog and pauses flight. Close
  // that dialog through its public action before opening the pause menu.
  if((await snap(page)).status==='paused')await page.getByRole('button',{name:'繼續航程 / 跳過',exact:true}).click();
  await page.keyboard.press('Escape');await empty(page);
  await page.getByRole('button',{name:'返回準備畫面',exact:true}).click();await page.selectOption('#mode','expedition');await page.click('#start');fresh(await snap(page));await empty(page);
  await page.keyboard.press('Space');await page.keyboard.down('KeyW');await page.waitForFunction(()=>__aetherwake.snapshot().distance>1);await page.keyboard.up('KeyW');await page.keyboard.press('Escape');
  await ready(page);await page.click('#continue');fresh(await snap(page));await empty(page);
  console.log('PASS actually flown exploration first-station transition, persistence and reload');
 } finally {await partial.close();}
}

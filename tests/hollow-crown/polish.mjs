import {observeSmallHud} from './small-hud-observer.mjs';
import {capturePage} from './capture-page.mjs';
import {pointerEmulation} from './pointer-emulation.mjs';
import {observeLoadout} from './loadout-observations.mjs';
import {captureFreshNotice} from './transient-observations.mjs';
// Targeted visual assertions; the boss checkpoint is an offline fixture, not victory evidence.
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {createRun,createObjective,startTutorial,step,chooseReward,chooseStory,enterRoom,checkpoint,restoreRun} from '../../public/games/hollow-crown/rules.js';
import {freshProfile} from '../../public/games/hollow-crown/storage.js';
import {installPilot} from './browser-pilot.js';
import {origin,url,artifact,harness} from './test-config.mjs';
const fixture=createRun({seed:4837,challenge:'long-watch',difficulty:'pilgrim'});
for(let i=0;i<6;i++){for(const enemy of fixture.enemies)enemy.hp=0;fixture.pendingWaves=[];step(fixture,{},.02);if(fixture.story)chooseStory(fixture,fixture.story.choices[0].id);chooseReward(fixture,i<3?fixture.rewardOptions[0].id:'restore');const next=fixture.routeOptions[0];enterRoom(fixture,next.roomId,next.risk);}
const profile=freshProfile();profile.tutorialDone=true;profile.checkpoint={run:checkpoint(fixture),runId:'polish-fixture',credited:{rooms:0,parries:0,flawless:0}};
let runner,browser,touchPointer,mousePointer;const errors=[];const report={};
try{
  runner=await harness();browser=runner.browser;
  const page=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true});page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
  touchPointer=await pointerEmulation(page,true);
  const ready=()=>page.waitForFunction(()=>window.hollowCrownDiagnostics&&hollowCrownDiagnostics.metrics().render.frameSamples>=3);
  const shot=async(name,expectedLive)=>{
    const s=await page.evaluate(()=>window.hollowCrownDiagnostics?.snapshot());
    const boss=expectedLive?.boss||s?.run?.enemies.find(e=>e.hp>0&&['regent','arbiter'].includes(e.type));
    return capturePage(page,{path:artifact(name+'.png'),expectedLive,expectedBoss:boss?{id:boss.id,boss:boss.type,phase:boss.phase,overlay:s.overlay,viewport:page.viewportSize()}:undefined});
  };
  const live=state=>({overlay:'',paused:false,phase:state.phase,room:state.room.id,journey:!state.tutorial,boss:state.enemies.find(e=>e.hp>0&&['regent','arbiter'].includes(e.type))});
  await page.goto(url);await ready();
  report.camp=await page.locator('.camp-panel').evaluate(el=>({height:el.clientHeight,content:el.scrollHeight}));
  assert.ok(report.camp.content<=report.camp.height+2,'camp choices and instructions fit at 1280×720');
  assert.ok(await page.locator('.camp-panel').evaluate(el=>{const r=el.getBoundingClientRect();return el.scrollTop===0&&[...el.querySelectorAll('.menu-main button,.menu-links button,.subnote:last-child')].every(n=>{const b=n.getBoundingClientRect();return b.top>=r.top&&b.bottom<=r.bottom;});}),'all camp actions and control note are visible without scrolling');
  assert.equal(await page.locator('button.primary').evaluate(el=>el===document.activeElement),true);
  await shot('camp-1280',{overlay:'camp',paused:false});await page.setViewportSize({width:1920,height:1080});await shot('camp-1920',{overlay:'camp',paused:false});
  await page.setViewportSize({width:390,height:844});await shot('camp-mobile',{overlay:'camp',paused:false});
  await page.setViewportSize({width:1280,height:720});await page.evaluate(value=>localStorage.setItem('stteak.hollow-crown.v1',JSON.stringify(value)),profile);
  await touchPointer.apply();await page.reload();await ready();await page.tap('[data-action="continue"]');
  await page.waitForFunction(()=>document.querySelector('#room-status').textContent.includes('王座守衛'));
  assert.doesNotMatch(await page.locator('#room-status').innerText(),/0 \/ 0/);
  const notice=await page.evaluate(captureFreshNotice),{toast,boss}=notice;report.bossNotice=notice;
  assert.ok(toast.visible&&boss.visible&&toast.width>0&&toast.height>0&&boss.width>0&&boss.height>0&&toast.x+toast.width<boss.x,'notices do not obscure the boss HUD');
  // The fixture stays live for both contrast viewports; no hidden-text image is
  // substituted for a normal gameplay screenshot.
  report.hudContrast=[];report.hudLayouts=[];
  for(const viewport of [{width:1280,height:720},{width:1920,height:1080},{width:390,height:844},{width:800,height:450}]){
    await page.setViewportSize(viewport);
    // Each unpiloted layout starts at the same live boss entrance. Capture
    // latency must not turn a later viewport into a result-screen measurement.
    await page.evaluate(value=>localStorage.setItem('stteak.hollow-crown.v1',JSON.stringify(value)),profile);
    await touchPointer.apply();await page.reload();await ready();await page.tap('[data-action="continue"]');
    await page.waitForFunction(()=>hollowCrownDiagnostics.snapshot().run?.phase==='combat'&&hollowCrownDiagnostics.snapshot().overlay==='');
    await page.waitForTimeout(150);
    const measurements=await page.evaluate(()=>{
      const selectors=['#room-status','#boss-name','#boss-move',...Array.from(document.querySelectorAll('#loadout .chip'),(_,i)=>'#loadout .chip:nth-child('+(i+1)+')')],roots=['.room-label','#boss-hud'];
      const color=text=>{const numbers=text.match(/[\d.]+/g)?.map(Number);if(!numbers||numbers.length<3)throw Error('Unsupported computed color: '+text);return [numbers[0],numbers[1],numbers[2],numbers[3]??1];};
      const luminance=c=>c.slice(0,3).map(n=>{const v=n/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);
      const composite=(c,under)=>c.slice(0,3).map((v,i)=>v*c[3]+under[i]*(1-c[3]));
      const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
      const bounds=el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
      const labels=selectors.map(selector=>{
        const el=document.querySelector(selector),parent=el.matches('#loadout .chip')?el:el.parentElement,foreground=color(getComputedStyle(el).color),backdrop=color(getComputedStyle(parent).backgroundColor),range=document.createRange();range.selectNodeContents(el);const text=range.getBoundingClientRect(),box=parent.getBoundingClientRect();
        return {selector,foreground,backdrop,text:{left:text.left,right:text.right,top:text.top,bottom:text.bottom,width:text.width,height:text.height},box:bounds(parent),covered:text.width>0&&text.height>0&&box.left<=text.left&&box.right>=text.right&&box.top<=text.top&&box.bottom>=text.bottom,contrasts:[[255,255,255],[173,170,164]].map(under=>{const bg=composite(backdrop,under);return {under,ratio:contrast(composite(foreground,bg),bg)};})};
      });
      // Temporarily remove only the new paint declarations, then measure the
      // original layout at the same live viewport. Restore before capture.
      const elements=roots.map(selector=>document.querySelector(selector)),before=elements.map(bounds),saved=elements.map(el=>el.getAttribute('style'));
      for(const el of elements){el.style.background='transparent';el.style.borderRadius='0px';}
      const original=elements.map(bounds);
      elements.forEach((el,i)=>saved[i]===null?el.removeAttribute('style'):el.setAttribute('style',saved[i]));
      const visible=['.room-label','#boss-hud','.vitals','#journey','#action-feedback','#tutorial','#loadout','#touch-controls'];
      const panels=visible.map(selector=>{const el=document.querySelector(selector),style=el&&getComputedStyle(el);return el&&!el.hidden&&style.display!=='none'&&style.visibility!=='hidden'?{selector,...bounds(el)}:null;}).filter(Boolean);
      const overlaps=[];for(let i=0;i<panels.length;i++)for(let j=i+1;j<panels.length;j++){const a=panels[i],b=panels[j];if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)overlaps.push([a.selector,b.selector]);}
      const touch=document.getElementById('touch-controls'),touchStyle=getComputedStyle(touch),touchVisible=!touch.hidden&&touchStyle.display!=='none'&&touchStyle.visibility==='visible';
      const touchTargets=touchVisible?['#move-stick','#aim-stick','#guard','#attack','#evade'].map(selector=>({selector,...bounds(document.querySelector(selector))})):[];
      return {labels,before,original,panels,overlaps,touchTargets,touchHidden:touch.hidden,coarse:matchMedia('(pointer: coarse)').matches,fine:matchMedia('(pointer: fine)').matches,maxTouchPoints:navigator.maxTouchPoints};
    });
    const smallHud=await page.evaluate(observeSmallHud);(report.smallHud||=[]).push({input:'touch',kind:'boss',...smallHud});await writeFile(artifact('polish.json'),JSON.stringify(report,null,2));assert.deepEqual(smallHud.footerOverlaps,[],'boss footer clears visible action small labels');for(const label of smallHud.labels)if(label.visible)assert.ok(label.ratios.every(r=>r>=4.5),label.selector+' boss contrast >=4.5');
    report.hudLayouts.push({viewport,...measurements}); // Preserve failing viewport measurements too.
    assert.deepEqual(measurements.before,measurements.original,'backdrop leaves HUD rectangles unchanged');
    for(const panel of measurements.panels){assert.ok(panel.left>=0&&panel.right<=viewport.width+.5&&panel.top>=0&&panel.bottom<=viewport.height+.5,`${panel.selector} stays in ${viewport.width}×${viewport.height}`);}
    assert.deepEqual(measurements.overlaps,[],`HUD panels do not overlap at ${viewport.width}×${viewport.height}`);
    assert.equal(measurements.touchHidden,false,'touch input shows the control root');
    assert.ok(measurements.maxTouchPoints>0,'touch boss page has native touch emulation');
    assert.equal(measurements.touchTargets.length,5,'all five touch targets are visible in live boss play');
    const chips=measurements.labels.filter(label=>label.selector.startsWith('#loadout'));assert.ok(chips.length,'live loadout chips measured');for(const chip of chips){assert.ok(chip.covered,'chip backdrop covers text');for(const sample of chip.contrasts)assert.ok(sample.ratio>=4.5,'chip contrast >=4.5');for(const target of measurements.touchTargets){const box=chip.box;assert.ok(box.right<=target.left||box.left>=target.right||box.bottom<=target.top||box.top>=target.bottom,`${chip.selector} clears ${target.selector}`);}}
    const journey=measurements.panels.find(panel=>panel.selector==='#journey');assert.ok(journey,'journey remains visible');
    for(const target of measurements.touchTargets){
      assert.ok(target.width>0&&target.height>0&&target.left>=0&&target.right<=viewport.width+.5&&target.top>=0&&target.bottom<=viewport.height+.5,`${target.selector} stays visible in ${viewport.width}×${viewport.height}`);
      assert.ok(journey.right<=target.left||journey.left>=target.right||journey.bottom<=target.top||journey.top>=target.bottom,`journey clears ${target.selector} at ${viewport.width}×${viewport.height}`);
    }
    if(viewport.width>=1280){for(const label of measurements.labels){assert.ok(label.covered,`${label.selector} backdrop covers DOM Range`);for(const sample of label.contrasts)assert.ok(sample.ratio>=4.5,`${label.selector} contrast ${sample.ratio} over ${sample.under}`);}report.hudContrast.push({viewport,labels:measurements.labels});}
    await installPilot(page,{defensive:true});await shot(`boss-hud-${viewport.width}x${viewport.height}`,live(fixture));
  }
  await page.setViewportSize({width:1280,height:720});
  // Screenshot/CDP work can leave this unpiloted boss fixture near death.
  // Re-enter the same saved entrance for the independent navigation assertion.
  // Death can clear localStorage's checkpoint; reload alone cannot restore it.
  // This remains an offline fixture, never a campaign progression capture.
  await page.evaluate(value=>localStorage.setItem('stteak.hollow-crown.v1',JSON.stringify(value)),profile);
  await touchPointer.apply();await page.reload();await ready();await page.tap('[data-action="continue"]');
  await page.waitForFunction(()=>hollowCrownDiagnostics.snapshot().run?.phase==='combat'&&hollowCrownDiagnostics.snapshot().overlay==='');
  await installPilot(page,{defensive:true});await shot('boss-combat',live(fixture));
  report.settingsNavigation=[await page.evaluate(()=>hollowCrownDiagnostics.snapshot())];
  assert.equal(report.settingsNavigation[0].overlay,'','boss remains live before Escape');
  assert.equal(report.settingsNavigation[0].run.phase,'combat');
  await page.keyboard.press('Escape');report.settingsNavigation.push(await page.evaluate(()=>hollowCrownDiagnostics.snapshot()));
  assert.equal(report.settingsNavigation.at(-1).overlay,'pause','Escape enters pause before opening settings');
  await page.click('[data-action="settings"]');report.settingsNavigation.push(await page.evaluate(()=>hollowCrownDiagnostics.snapshot()));
  assert.equal(report.settingsNavigation.at(-1).overlay,'settings');await page.keyboard.press('Escape');assert.equal((await page.evaluate(()=>hollowCrownDiagnostics.snapshot())).overlay,'pause');
  // Stable tutorial play allows 30 seconds of real adaptation at each desktop size.
  const load=async state=>{
    const p=freshProfile();p.tutorialDone=true;p.checkpoint={run:checkpoint(state),runId:'visual-fixture',credited:{rooms:0,parries:0,flawless:0}};
    assert.ok(restoreRun(p.checkpoint.run),'visual fixture passes production checkpoint validation');
    // Pause and seed in one page task. The previous live room must not settle
    // and overwrite this checkpoint between seeding and navigation.
    await page.evaluate(p=>{window.acceptancePilot?.stop();const s=hollowCrownDiagnostics.snapshot();if(s.run&&!s.paused&&s.run.phase!=='result')document.querySelector('#pause-button').click();localStorage.setItem('stteak.hollow-crown.v1',JSON.stringify(p));},p);
    await touchPointer.apply();await page.reload();await ready();
    const boot=await page.evaluate(()=>hollowCrownDiagnostics.snapshot());
    (report.fixtureLoads||=[]).push({room:state.room.id,phase:state.phase,overlay:boot.overlay,checkpoint:boot.profile.checkpoint});
    await writeFile(artifact('polish.json'),JSON.stringify(report,null,2));
    assert.equal(boot.overlay,'camp');assert.equal(boot.profile.checkpoint?.present,true,'seeded checkpoint survives until camp');
    await page.tap('[data-action="continue"]');
    if(state.phase==='combat')await installPilot(page,{defensive:true});
    await page.waitForTimeout(600);
    assert.equal((await page.evaluate(()=>hollowCrownDiagnostics.snapshot())).runId,'visual-fixture');
  };
  report.loadoutLayouts=[];
  // Hardware capabilities can remain coarse even on a mouse-driven page.
  // Exercise actual pointer events and assert the game's visible modality.
  const mouseContext=await browser.newContext({viewport:{width:1280,height:720},hasTouch:false,isMobile:false});
  const mouse=await mouseContext.newPage();
  const pointer=()=>({coarse:matchMedia('(pointer: coarse)').matches,fine:matchMedia('(pointer: fine)').matches,maxTouchPoints:navigator.maxTouchPoints});
  report.mouseContextPointerBefore=await mouse.evaluate(pointer);
  mousePointer=await pointerEmulation(mouse,false);
  report.mouseContextPointerAfter=await mouse.evaluate(pointer);
  await writeFile(artifact('polish.json'),JSON.stringify(report,null,2));
  try{
    for(const [input,target] of [['touch',page],['mouse',mouse]])for(const [kind,state] of [['full',fixture],['tutorial',startTutorial()],['combat',createRun({seed:72})]]){
      const p=freshProfile();p.tutorialDone=true;p.checkpoint={run:checkpoint(state),runId:'loadout-'+kind,credited:{rooms:0,parries:0,flawless:0}};
      await target.goto(url);
      for(const viewport of [{width:1280,height:720},{width:1920,height:1080},{width:390,height:844},{width:800,height:450}]){
        await target.setViewportSize(viewport);await (input==='touch'?touchPointer:mousePointer).apply();
        await target.evaluate(p=>localStorage.setItem('stteak.hollow-crown.v1',JSON.stringify(p)),p);
        await target.reload();await target.waitForFunction(()=>window.hollowCrownDiagnostics?.metrics().render.frameSamples>=3);await target.locator('[data-action="continue"]')[input==='touch'?'tap':'click']();
        await target.waitForFunction(()=>{const s=hollowCrownDiagnostics.snapshot();return !s.overlay&&(s.run?.phase==='combat'||s.run?.phase==='tutorial');});
        await target.waitForFunction(()=>document.querySelectorAll('#loadout .chip').length>0);
        const smallHud=await target.evaluate(observeSmallHud);(report.smallHud||=[]).push({input,kind,...smallHud});
        await writeFile(artifact('polish.json'),JSON.stringify(report,null,2));
        assert.deepEqual(smallHud.footerOverlaps,[],'footer clears visible action small labels');
        for(const label of smallHud.labels)if(label.visible){
          assert.ok(label.box.left>=0&&label.box.right<=viewport.width+.5&&label.box.top>=0&&label.box.bottom<=viewport.height+.5,label.selector+' inside viewport');
          assert.ok(label.ratios.every(r=>r>=4.5),label.selector+' contrast including ancestor opacity >=4.5');
          if(label.nubOverlap)assert.ok(label.background[3]===1&&label.badgeAboveNub,label.selector+' opaque badge paints above nub');
        }
        const measurement=await target.evaluate(observeLoadout);report.loadoutLayouts.push({input,kind,...measurement});
        await writeFile(artifact('polish.json'),JSON.stringify(report,null,2));
        assert.equal(measurement.touchHidden,input==='mouse','control root follows the last real pointer input');
        assert.equal(measurement.visible,true);assert.equal(measurement.chips.length,kind==='full'?4:1);assert.equal(measurement.overflow,false);
        assert.ok(measurement.box.left>=0&&measurement.box.right<=viewport.width+.5&&measurement.box.top>=0&&measurement.box.bottom<=viewport.height+.5,'loadout inside viewport');
        for(const chip of measurement.chips){assert.deepEqual(chip.intersections,[]);for(const ratio of chip.contrasts)assert.ok(ratio>=4.5,'painted chip text contrast >=4.5');}
        if(input==='touch')assert.equal(measurement.controls.length,5);else assert.equal(measurement.controls.length,0,'ordinary mouse layout keeps touch controls hidden');
      }
    }
  }finally{try{await mousePointer.clear();}finally{mousePointer=null;await mouseContext.close();}}
  // The same touch-capable page must follow real mouse -> touch use, even if
  // the host keeps reporting a coarse primary pointer throughout.
  await page.evaluate(value=>localStorage.setItem('stteak.hollow-crown.v1',JSON.stringify(value)),profile);
  await touchPointer.apply();await page.reload();await ready();await page.tap('[data-action="continue"]');
  await page.waitForFunction(()=>hollowCrownDiagnostics.snapshot().run?.phase==='combat'&&hollowCrownDiagnostics.snapshot().overlay==='');
  await page.keyboard.press('Escape');
  report.modalitySwitches=[];
  for(const input of ['mouse','touch']){
    if(input==='touch')await page.keyboard.press('Escape');
    await page.locator('.primary[data-action="resume"]')[input==='touch'?'tap':'click']();
    const state=await page.evaluate(observeLoadout);const smallHud=await page.evaluate(observeSmallHud);report.modalitySwitches.push({input,touchHidden:state.touchHidden,targets:state.controls.length,pointer:state.pointer,smallHud});await writeFile(artifact('polish.json'),JSON.stringify(report,null,2));assert.deepEqual(smallHud.footerOverlaps,[],'switched modality footer clears actions');for(const label of smallHud.labels)if(label.visible)assert.ok(label.ratios.every(r=>r>=4.5),'switched modality small label contrast');
    assert.equal(state.touchHidden,input==='mouse','same-page controls follow last real pointer');
    assert.equal(state.controls.length,input==='mouse'?0:5,'same-page target visibility follows last real pointer');
  }
  report.adapted=[];
  for(const width of [1280,1920]){
    await page.setViewportSize({width,height:width*9/16});await load(startTutorial());await page.waitForTimeout(30000);const m=await page.evaluate(()=>hollowCrownDiagnostics.metrics());assert.ok(m.render.drawingBuffer[0]>=768);assert.ok(m.render.drawingBuffer[1]>=432);report.adapted.push({width,...m});await shot('adapted-'+width,live(startTutorial()));
  }
  // load() starts ordinary defensive input before the room can age during CDP
  // observations/capture. Captures still reject any actual phase/state change.
  const tour=createRun({seed:72,challenge:'crown-pilgrimage',difficulty:'pilgrim'});report.rooms=[];
  for(let i=0;i<14;i++){
    await load(tour);if(tour.objective?.attack)await page.waitForFunction(()=>hollowCrownDiagnostics.snapshot().run.objective?.phase==='telegraph',null,{timeout:15000});report.rooms.push({id:tour.room.id,index:i,render:await page.evaluate(()=>hollowCrownDiagnostics.metrics().render)});await shot('room-'+String(i+1).padStart(2,'0')+'-'+tour.room.id,live(tour));if(tour.objective?.kind!=='clear'){for(const width of [1280,1920]){await page.setViewportSize({width,height:width*9/16});await load(tour);await shot(`mechanic-${i+1}-${tour.objective?.kind||'boss'}-${width}`,live(tour));}}
    if(i===0){await page.setViewportSize({width:390,height:844});await load(tour);assert.ok(await page.locator('#journey').evaluate(el=>{const r=el.getBoundingClientRect();const style=getComputedStyle(el);return !el.hidden&&style.display!=='none'&&style.visibility==='visible'&&r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;}));await shot('journey-mobile',live(tour));await page.setViewportSize({width:1920,height:1080});}
    for(const enemy of tour.enemies)enemy.hp=0;tour.pendingWaves=[];if(tour.objective){for(const t of tour.objective.targets){t.done=true;t.hp=0;t.progress=tour.objective.chargeRequired;}tour.objective.completed=tour.objective.targets.length;}step(tour,{},.02);
    if(tour.phase==='result')break;
    if(tour.story)chooseStory(tour,tour.story.choices[0].id);
    if(i===3){await load(tour);await shot('reward-comparison');const card=page.locator('[data-action="reward"]').first();await card.click();}
    chooseReward(tour,'restore');enterRoom(tour,tour.routeOptions[0].roomId,tour.routeOptions[0].risk);
  }
  // Naturally generated warning overlaps, observed through the functional pilot.
  await load(fixture);await installPilot(page,{defensive:true});await page.waitForTimeout(5000);await shot('boss-warnings-1920',live(fixture));await page.evaluate(()=>acceptancePilot.stop());
  // Read-only rendering fixture: verify overlapping authoritative-sized warnings
  // at the minimum buffer, and the tutorial callback after material batching.
  await page.route(origin+'/',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><title>Read-only warning fixture</title>'}));
  await page.goto(origin);
  await page.evaluate(async()=>{
    const {SceneView}=await import('/games/hollow-crown/scene.js'),{startTutorial}=await import('/games/hollow-crown/rules.js');
    document.body.style.margin='0';const canvas=document.createElement('canvas');canvas.style.cssText='width:100vw;height:100vh;display:block';document.body.replaceChildren(canvas);
    const view=new SceneView(canvas),s=startTutorial();view.budget.scale=.8;view.resize();
    const enemy=s.enemies[0];enemy.state='telegraph';enemy.attack={shape:'cone',x:0,z:0,heading:0,range:3,width:1,radius:3,innerRadius:0,angle:1.5};
    const cue=view.render(s,1/60,true);window.warningVisual={view,s,cue};
  });
  assert.equal(await page.evaluate(()=>warningVisual.cue?.kind),'windup','tutorial cue callback recognizes batched environment');
  await page.waitForFunction(()=>warningVisual.view.kit.shared.textures.every(t=>t.image?.width>0));
  report.warningCue='windup';
  await page.evaluate(()=>{const {s}=warningVisual,base=s.enemies[0];s.phase='combat';s.enemies=[base,{...base,id:'visual-line',x:3,z:-1,attack:{...base.attack,shape:'line',x:3,z:-1,heading:-.8,range:6,width:1.1}},{...base,id:'visual-ring',type:'regent',x:-3,z:-2,attack:{...base.attack,shape:'ring',x:-3,z:-2,radius:5,innerRadius:2.8}}];});
  for(const width of [1280,1920]){await page.setViewportSize({width,height:width*9/16});await page.evaluate(()=>{warningVisual.view.resize();warningVisual.view.render(warningVisual.s,1/60);});await shot('overlapping-warnings-'+width);}
  await page.evaluate(()=>warningVisual.view.dispose());
  assert.deepEqual(errors,[]);report.passed=true;console.log('PASS responsive layouts, adapted resolution, all rooms/crowns, reward comparisons, warning overlap and tutorial cue callback');
}catch(e){report.passed=false;report.failure=e.stack;process.exitCode=1;console.error(e);
}finally{
  const cleared=await Promise.allSettled([touchPointer?.clear(),mousePointer?.clear()]);
  for(const result of cleared)if(result.status==='rejected'){errors.push('pointer cleanup: '+String(result.reason));report.passed=false;process.exitCode=1;}
  report.errors=errors;await writeFile(artifact('polish.json'),JSON.stringify(report,null,2)+'\n');await runner?.cleanup();
}

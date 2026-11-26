import {captureFreshNotice} from './transient-observations.mjs';
// Targeted visual assertions; the boss checkpoint is an offline fixture, not victory evidence.
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {createRun,createObjective,startTutorial,step,chooseReward,chooseStory,enterRoom,checkpoint} from '../../public/games/hollow-crown/rules.js';
import {freshProfile} from '../../public/games/hollow-crown/storage.js';
import {installPilot} from './browser-pilot.js';
import {origin,url,artifact,harness} from './test-config.mjs';
const fixture=createRun({seed:4837,challenge:'long-watch',difficulty:'pilgrim'});
for(let i=0;i<6;i++){for(const enemy of fixture.enemies)enemy.hp=0;fixture.pendingWaves=[];step(fixture,{},.02);if(fixture.story)chooseStory(fixture,fixture.story.choices[0].id);chooseReward(fixture,'restore');const next=fixture.routeOptions[0];enterRoom(fixture,next.roomId,next.risk);}
const profile=freshProfile();profile.tutorialDone=true;profile.checkpoint={run:checkpoint(fixture),runId:'polish-fixture',credited:{rooms:0,parries:0,flawless:0}};
let runner,browser;const errors=[];const report={};
try{
  runner=await harness();browser=runner.browser;
  const page=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true});page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
  const ready=()=>page.waitForFunction(()=>window.hollowCrownDiagnostics&&hollowCrownDiagnostics.metrics().render.frameSamples>=3);
  const shot=name=>page.screenshot({path:artifact(name+'.png')});
  await page.goto(url);await ready();
  report.camp=await page.locator('.camp-panel').evaluate(el=>({height:el.clientHeight,content:el.scrollHeight}));
  assert.ok(report.camp.content<=report.camp.height+2,'camp choices and instructions fit at 1280×720');
  assert.ok(await page.locator('.camp-panel').evaluate(el=>{const r=el.getBoundingClientRect();return el.scrollTop===0&&[...el.querySelectorAll('.menu-main button,.menu-links button,.subnote:last-child')].every(n=>{const b=n.getBoundingClientRect();return b.top>=r.top&&b.bottom<=r.bottom;});}),'all camp actions and control note are visible without scrolling');
  assert.equal(await page.locator('button.primary').evaluate(el=>el===document.activeElement),true);
  await shot('camp-1280');await page.setViewportSize({width:1920,height:1080});await shot('camp-1920');
  await page.setViewportSize({width:390,height:844});await shot('camp-mobile');
  await page.setViewportSize({width:1280,height:720});await page.evaluate(value=>localStorage.setItem('stteak.hollow-crown.v1',JSON.stringify(value)),profile);
  await page.reload();await ready();await page.click('[data-action="continue"]');
  await page.waitForFunction(()=>document.querySelector('#room-status').textContent.includes('王座守衛'));
  assert.doesNotMatch(await page.locator('#room-status').innerText(),/0 \/ 0/);
  const notice=await page.evaluate(captureFreshNotice),{toast,boss}=notice;report.bossNotice=notice;
  assert.ok(toast.visible&&boss.visible&&toast.width>0&&toast.height>0&&boss.width>0&&boss.height>0&&toast.x+toast.width<boss.x,'notices do not obscure the boss HUD');
  // The fixture stays live for both contrast viewports; no hidden-text image is
  // substituted for a normal gameplay screenshot.
  report.hudContrast=[];report.hudLayouts=[];
  for(const viewport of [{width:1280,height:720},{width:1920,height:1080},{width:390,height:844},{width:800,height:450}]){
    await page.setViewportSize(viewport);await page.waitForTimeout(150);
    const measurements=await page.evaluate(()=>{
      const selectors=['#room-status','#boss-name','#boss-move'],roots=['.room-label','#boss-hud'];
      const color=text=>{const numbers=text.match(/[\d.]+/g)?.map(Number);if(!numbers||numbers.length<3)throw Error('Unsupported computed color: '+text);return [numbers[0],numbers[1],numbers[2],numbers[3]??1];};
      const luminance=c=>c.slice(0,3).map(n=>{const v=n/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);
      const composite=(c,under)=>c.slice(0,3).map((v,i)=>v*c[3]+under[i]*(1-c[3]));
      const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
      const bounds=el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
      const labels=selectors.map(selector=>{
        const el=document.querySelector(selector),parent=el.parentElement,foreground=color(getComputedStyle(el).color),backdrop=color(getComputedStyle(parent).backgroundColor),range=document.createRange();range.selectNodeContents(el);const text=range.getBoundingClientRect(),box=parent.getBoundingClientRect();
        return {selector,foreground,backdrop,text:{left:text.left,right:text.right,top:text.top,bottom:text.bottom,width:text.width,height:text.height},box:bounds(parent),covered:text.width>0&&text.height>0&&box.left<=text.left&&box.right>=text.right&&box.top<=text.top&&box.bottom>=text.bottom,contrasts:[[255,255,255],[173,170,164]].map(under=>{const bg=composite(backdrop,under);return {under,ratio:contrast(composite(foreground,bg),bg)};})};
      });
      // Temporarily remove only the new paint declarations, then measure the
      // original layout at the same live viewport. Restore before capture.
      const elements=roots.map(selector=>document.querySelector(selector)),before=elements.map(bounds),saved=elements.map(el=>el.getAttribute('style'));
      for(const el of elements){el.style.background='transparent';el.style.borderRadius='0px';}
      const original=elements.map(bounds);
      elements.forEach((el,i)=>saved[i]===null?el.removeAttribute('style'):el.setAttribute('style',saved[i]));
      const visible=['.room-label','#boss-hud','.vitals','#journey','#action-feedback','#tutorial','#touch-controls'];
      const panels=visible.map(selector=>{const el=document.querySelector(selector),style=el&&getComputedStyle(el);return el&&!el.hidden&&style.display!=='none'&&style.visibility!=='hidden'?{selector,...bounds(el)}:null;}).filter(Boolean);
      const overlaps=[];for(let i=0;i<panels.length;i++)for(let j=i+1;j<panels.length;j++){const a=panels[i],b=panels[j];if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)overlaps.push([a.selector,b.selector]);}
      const touch=document.getElementById('touch-controls'),touchStyle=getComputedStyle(touch),touchVisible=!touch.hidden&&touchStyle.display!=='none'&&touchStyle.visibility==='visible';
      const touchTargets=touchVisible?['#move-stick','#aim-stick','#guard','#attack','#evade'].map(selector=>({selector,...bounds(document.querySelector(selector))})):[];
      return {labels,before,original,panels,overlaps,touchTargets,coarse:matchMedia('(pointer: coarse)').matches};
    });
    report.hudLayouts.push({viewport,...measurements}); // Preserve failing viewport measurements too.
    assert.deepEqual(measurements.before,measurements.original,'backdrop leaves HUD rectangles unchanged');
    for(const panel of measurements.panels){assert.ok(panel.left>=0&&panel.right<=viewport.width+.5&&panel.top>=0&&panel.bottom<=viewport.height+.5,`${panel.selector} stays in ${viewport.width}×${viewport.height}`);}
    assert.deepEqual(measurements.overlaps,[],`HUD panels do not overlap at ${viewport.width}×${viewport.height}`);
    assert.equal(measurements.coarse,true,'polish exercises coarse-pointer HUD layouts');
    assert.equal(measurements.touchTargets.length,5,'all five touch targets are visible in live boss play');
    const journey=measurements.panels.find(panel=>panel.selector==='#journey');assert.ok(journey,'journey remains visible');
    for(const target of measurements.touchTargets){
      assert.ok(target.width>0&&target.height>0&&target.left>=0&&target.right<=viewport.width+.5&&target.top>=0&&target.bottom<=viewport.height+.5,`${target.selector} stays visible in ${viewport.width}×${viewport.height}`);
      assert.ok(journey.right<=target.left||journey.left>=target.right||journey.bottom<=target.top||journey.top>=target.bottom,`journey clears ${target.selector} at ${viewport.width}×${viewport.height}`);
    }
    if(viewport.width>=1280){for(const label of measurements.labels){assert.ok(label.covered,`${label.selector} backdrop covers DOM Range`);for(const sample of label.contrasts)assert.ok(sample.ratio>=4.5,`${label.selector} contrast ${sample.ratio} over ${sample.under}`);}report.hudContrast.push({viewport,labels:measurements.labels});}
    await shot(`boss-hud-${viewport.width}x${viewport.height}`);
  }
  await page.setViewportSize({width:1280,height:720});
  // Screenshot/CDP work can leave this unpiloted boss fixture near death.
  // Re-enter the same saved entrance for the independent navigation assertion.
  await page.reload();await ready();await page.click('[data-action="continue"]');
  await page.waitForFunction(()=>hollowCrownDiagnostics.snapshot().run?.phase==='combat'&&hollowCrownDiagnostics.snapshot().overlay==='');
  await shot('boss-combat');
  report.settingsNavigation=[await page.evaluate(()=>hollowCrownDiagnostics.snapshot())];
  assert.equal(report.settingsNavigation[0].overlay,'','boss remains live before Escape');
  assert.equal(report.settingsNavigation[0].run.phase,'combat');
  await page.keyboard.press('Escape');report.settingsNavigation.push(await page.evaluate(()=>hollowCrownDiagnostics.snapshot()));
  assert.equal(report.settingsNavigation.at(-1).overlay,'pause','Escape enters pause before opening settings');
  await page.click('[data-action="settings"]');report.settingsNavigation.push(await page.evaluate(()=>hollowCrownDiagnostics.snapshot()));
  assert.equal(report.settingsNavigation.at(-1).overlay,'settings');await page.keyboard.press('Escape');assert.equal((await page.evaluate(()=>hollowCrownDiagnostics.snapshot())).overlay,'pause');
  // Stable tutorial play allows 30 seconds of real adaptation at each desktop size.
  const load=async state=>{const p=freshProfile();p.tutorialDone=true;p.checkpoint={run:checkpoint(state),runId:'visual-fixture',credited:{rooms:0,parries:0,flawless:0}};await page.evaluate(p=>localStorage.setItem('stteak.hollow-crown.v1',JSON.stringify(p)),p);await page.reload();await ready();await page.click('[data-action="continue"]');await page.waitForTimeout(600);};
  report.adapted=[];
  for(const width of [1280,1920]){
    await page.setViewportSize({width,height:width*9/16});await load(startTutorial());await page.waitForTimeout(30000);const m=await page.evaluate(()=>hollowCrownDiagnostics.metrics());assert.ok(m.render.drawingBuffer[0]>=768);assert.ok(m.render.drawingBuffer[1]>=432);report.adapted.push({width,...m});await shot('adapted-'+width);
  }
  const tour=createRun({seed:72,challenge:'crown-pilgrimage',difficulty:'pilgrim'});report.rooms=[];
  for(let i=0;i<14;i++){
    await load(tour);if(tour.objective?.attack)await page.waitForFunction(()=>hollowCrownDiagnostics.snapshot().run.objective?.phase==='telegraph',null,{timeout:15000});report.rooms.push({id:tour.room.id,index:i,render:await page.evaluate(()=>hollowCrownDiagnostics.metrics().render)});await shot('room-'+String(i+1).padStart(2,'0')+'-'+tour.room.id);if(tour.objective?.kind!=='clear'){for(const width of [1280,1920]){await page.setViewportSize({width,height:width*9/16});await shot(`mechanic-${i+1}-${tour.objective?.kind||'boss'}-${width}`);}}
    if(i===0){await page.setViewportSize({width:390,height:844});await page.waitForTimeout(300);assert.ok(await page.locator('#journey').evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth;}));await shot('journey-mobile');await page.setViewportSize({width:1920,height:1080});}
    for(const enemy of tour.enemies)enemy.hp=0;tour.pendingWaves=[];if(tour.objective){for(const t of tour.objective.targets){t.done=true;t.hp=0;t.progress=tour.objective.chargeRequired;}tour.objective.completed=tour.objective.targets.length;}step(tour,{},.02);
    if(tour.phase==='result')break;
    if(tour.story)chooseStory(tour,tour.story.choices[0].id);
    if(i===3){await load(tour);await shot('reward-comparison');const card=page.locator('[data-action="reward"]').first();await card.click();}
    chooseReward(tour,'restore');enterRoom(tour,tour.routeOptions[0].roomId,tour.routeOptions[0].risk);
  }
  // Naturally generated warning overlaps, observed through the functional pilot.
  await load(fixture);await installPilot(page);await page.waitForTimeout(5000);await shot('boss-warnings-1920');await page.evaluate(()=>acceptancePilot.stop());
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
}finally{report.errors=errors;await writeFile(artifact('polish.json'),JSON.stringify(report,null,2)+'\n');await runner?.cleanup();}

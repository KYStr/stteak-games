import {ownTypedNumericFields} from './numeric-fields.js';
import {createRun,enterRoom,stepFromClock,checkpoint,restoreRun,releaseRun,startTutorial,chooseReward,chooseStory} from './rules.js';
import {ROOMS,BOSS_ROOM} from './content.js';
import {WarningCueUI} from './warning-cue-ui.js';

// Private, disposable runs only: no profile, storage, audio, bridge or live input.
// Exercise the same simulation and presentation entry points used by expeditions.
export async function warmExpedition(view,camp,present=()=>{},yieldStartup=()=>new Promise(resolve=>setTimeout(resolve,0))){
  if(typeof document!=='undefined')warmCueAnimations(document);
  const clock=new Float64Array(11);clock[4]=clock[5]=clock[8]=1/60;
  const compiledWarnings=new Set();
  const input={moveX:0,moveZ:0,autoAim:true};ownTypedNumericFields(input,['moveX','moveZ']);
  // Use the production typed-clock branch during private presentation as well.
  const previousClock=view.frameClock;view.frameClock=clock;
  const render=state=>{const tutorial=!!state.tutorial;present(view.render(state,clock,tutorial),tutorial,state);};
  try{
    for(let index=0;index<15;index++){
      let state=index===14?startTutorial():createRun({seed:4837,challenge:'crown-pilgrimage',difficulty:'pilgrim',startTalent:['fleet-ash','wide-oath','kindling'][index%3]});
      try{
        if(index<14){
          // Repeated resumes exercise the same restore descriptors and feedback
          // as restart/continue without retaining any serialized run.
          for(let resume=0;resume<3;resume++){
            const restored=restoreRun(checkpoint(state));
            if(!restored)throw Error('Startup room restore failed');
            releaseRun(state);state=restored;
          }
          state.phase='camp';state.roomsCleared=index;
          enterRoom(state,index>=12?BOSS_ROOM.id:ROOMS[index%ROOMS.length].id,index%2?'perilous':'steady');
        }
        state.settings={...camp.settings,flash:true,shake:true};
        render(state);view.warmCaptureVariants?.(state,clock,present);
        let capturedPhaseTwo=false;
        const frameLimit=index===12||index===13?1200:600;
        for(let frame=0;frame<frameLimit;frame++){
          const cycle=frame%120;
          input.moveX=frame%240<120?1:-1;input.moveZ=frame%180<90?-.5:.5;
          input.attackPressed=cycle===0;input.attackHeld=cycle<50;input.attackReleased=cycle===50;
          input.block=cycle>=60&&cycle<95;input.dodge=cycle===100;
          if(frame===600)for(const enemy of state.enemies)if(enemy.type==='regent'||enemy.type==='arbiter')enemy.hp=enemy.maxHp*.49;
          state.player.invuln=100;stepFromClock(state,input,clock,5);state.events.length=0;
          if(!capturedPhaseTwo&&state.enemies.some(enemy=>(enemy.type==='regent'||enemy.type==='arbiter')&&enemy.phase===2)){
            view.warmCaptureVariants?.(state,clock,present);capturedPhaseTwo=true;
          }
          // Normal render (including warning receipt validation), bounded startup only.
          if(frame%12===0||cycle===100||cycle===101){
            // Submit each real warning material/shape/state combination once,
            // rather than multiplying all simulation frames by capture variants.
            let newVariant=false;
            for(const enemy of state.enemies)if(enemy.attack){const key=enemy.type+':'+enemy.phase+':'+warningVariant(enemy.attack)+':'+enemy.state;if(!compiledWarnings.has(key)){compiledWarnings.add(key);newVariant=true;}}
            const hazard=state.objective?.attack;
            if(hazard){const key='objective:'+warningVariant(hazard)+':'+state.objective.hazardPhase;if(!compiledWarnings.has(key)){compiledWarnings.add(key);newVariant=true;}}
            if(newVariant||frame%24===0||cycle===100||cycle===101)render(state);
            if(newVariant)view.warmCaptureVariants?.(state,clock,present);
          }
        }
        // Cover damage meters, recovery/death poses and completed marker variants
        // on these disposable fixtures, after their real simulation has run.
        for(const pose of ['hurt','recover','dead']){
          for(const enemy of state.enemies){enemy.state=pose;enemy.hp=pose==='dead'?0:enemy.maxHp-1;}
          state.player.action=pose==='dead'?'hurt':pose;
          if(pose==='dead'&&state.objective)for(const target of state.objective.targets)target.done=true;
          render(state);view.warmCaptureVariants?.(state,clock,present);
        }
        if(!state.tutorial){
          // Finish the real wave countdown/room-clear entry points too. These
          // are disposable fixtures: retiring enemies and completing objectives
          // here never changes live rules, victory conditions or user progress.
          if(state.objective){state.objective.completed=state.objective.targets.length;for(const target of state.objective.targets)target.done=true;}
          input.attackPressed=input.attackHeld=input.attackReleased=input.block=input.dodge=false;
          for(let frame=0;frame<900&&state.phase==='combat';frame++){
            for(const enemy of state.enemies){enemy.hp=0;enemy.state='dead';}
            state.player.invuln=100;stepFromClock(state,input,clock,5);state.events.length=0;
            if(frame%12===0||state.phase!=='combat')render(state);
          }
          if(state.phase==='combat')throw Error('Startup wave completion failed');
          if(state.phase==='reward'){
            const reward=state.rewardOptions.find(choice=>choice.kind==='talent');
            chooseReward(state,reward?.id||'restore',state.talents[0]);
            render(state); // Route/story panel before and after its real choice.
            if(state.story){chooseStory(state,state.story.choices[0].id);render(state);}
            const next=state.routeOptions[0];if(next)enterRoom(state,next.roomId,next.risk);
          }
          // Only the first fixture has a complete history. The later fixtures
          // intentionally jump to a room and must never pass as valid saves.
          if(index===0){
            const restored=restoreRun(checkpoint(state));
            if(!restored)throw Error('Startup progressed restore failed');
            releaseRun(state);state=restored;state.settings={...camp.settings};
          }
          render(state);
        }
      }finally{releaseRun(state);}
      // Let pending compilation and media events run before becoming interactive.
      await yieldStartup();
    }
    view.warmWarningPools?.();
  }finally{
    view.frameClock=previousClock;
    try{present(null,false);view.render(camp,0,false);}
    finally{view.resetStartupPresentation();}
  }
}

// Startup-only keys include every geometry dimension used by the renderer.
// Different moves with the same shape must not bypass compilation.
function warningVariant(attack){return attack.shape+':'+attack.range+':'+attack.width+':'+attack.radius+':'+attack.angle+':'+attack.innerRadius;}

// Use the unchanged validator in a disposable rendered document. The live
// world's startup visibility and overlay would otherwise stop present before
// the nonempty animation inventory's effect/target branch can run.
function warmCueAnimations(document){
  const frame=document.createElement('iframe');
  const body=document.body.innerHTML;
  const css=Array.from(document.styleSheets,sheet=>Array.from(sheet.cssRules,rule=>rule.cssText).join('\n')).join('\n');
  frame.setAttribute('aria-hidden','true');frame.tabIndex=-1;
  frame.style.cssText='position:fixed;left:0;top:0;width:1280px;height:720px;visibility:hidden;pointer-events:none;border:0;';
  let ui,animation;
  try{
    document.getElementById('overlay').append(frame);
    const fixture=frame.contentDocument,window=frame.contentWindow;
    const style=fixture.createElement('style');style.textContent=css;fixture.head.append(style);
    fixture.body.innerHTML=body; // Scripts copied through innerHTML stay inert.
    fixture.body.dataset.menu='false';fixture.body.dataset.tutorial='true';
    fixture.getElementById('overlay').replaceChildren();
    fixture.getElementById('world').removeAttribute('style');
    for(const id of ['hud','tutorial','action-feedback','boss-hud','journey','loadout','touch-controls'])fixture.getElementById(id).hidden=true;
    ui=new WarningCueUI(fixture,window);
    const candidate={kind:'windup',rect:{left:-.1,right:.1,top:-.3,bottom:-.1}};
    // One prior present per inventory was the minimum measured zero-still
    // warmup; each accepted candidate checks several elements through still.
    for(const target of [null,fixture.getElementById('warning-cue-text'),fixture.getElementById('world')]){
      if(target)animation=target.animate([{opacity:1},{opacity:1}],{duration:100000,iterations:Infinity});
      ui.present(null,true);ui.present(candidate,true);
      animation?.cancel();animation=null;
    }
  }finally{
    animation?.cancel();ui?.dispose();frame.remove();
  }
}

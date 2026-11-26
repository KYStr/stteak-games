import {createRun,enterRoom,step,checkpoint,restoreRun,releaseRun,startTutorial} from './rules.js';
import {ROOMS,BOSS_ROOM} from './content.js';

// Private, disposable runs only: no profile, storage, audio, bridge or live input.
// Exercise the same simulation and presentation entry points used by expeditions.
export async function warmExpedition(view,camp,present=()=>{},yieldStartup=()=>new Promise(resolve=>setTimeout(resolve,0))){
  const clock=new Float64Array(11);clock[4]=clock[5]=clock[8]=1/60;
  const input={moveX:0,moveZ:0,autoAim:true};
  try{
    for(let index=0;index<15;index++){
      let state=index===14?startTutorial():createRun({seed:4837,challenge:'crown-pilgrimage',difficulty:'pilgrim'});
      try{
        if(index<14){
          const restored=restoreRun(checkpoint(state));
          if(!restored)throw Error('Startup room restore failed');
          releaseRun(state);state=restored;
          state.phase='camp';state.roomsCleared=index;
          enterRoom(state,index>=12?BOSS_ROOM.id:ROOMS[index%ROOMS.length].id,index%2?'perilous':'steady');
        }
        state.settings={...camp.settings,flash:true,shake:true};
        for(let frame=0;frame<600;frame++){
          const cycle=frame%120;
          input.moveX=frame%240<120?1:-1;input.moveZ=frame%180<90?-.5:.5;
          input.attackPressed=cycle===0;input.attackHeld=cycle<50;input.attackReleased=cycle===50;
          input.block=cycle>=60&&cycle<95;input.dodge=cycle===100;
          state.player.invuln=100;step(state,input,1/60);state.events.length=0;
          // Normal render (including warning receipt validation), bounded startup only.
          if(frame%24===0||cycle===100||cycle===101)present(view.render(state,clock,!!state.tutorial),!!state.tutorial);
        }
        // Cover damage meters, recovery/death poses and completed marker variants
        // on these disposable fixtures, after their real simulation has run.
        for(const pose of ['hurt','recover','dead']){
          for(const enemy of state.enemies){enemy.state=pose;enemy.hp=pose==='dead'?0:enemy.maxHp-1;}
          state.player.action=pose==='dead'?'hurt':pose;
          if(pose==='dead'&&state.objective)for(const target of state.objective.targets)target.done=true;
          present(view.render(state,clock,!!state.tutorial),!!state.tutorial);
        }
      }finally{releaseRun(state);}
      // Let pending compilation and media events run before becoming interactive.
      await yieldStartup();
    }
  }finally{
    try{present(null,false);view.render(camp,0,false);}
    finally{view.resetStartupPresentation();}
  }
}

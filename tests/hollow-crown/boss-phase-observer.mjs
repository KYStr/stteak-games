// Runs entirely in the page. It only observes diagnostics and uses ordinary UI.
export function observeBossPhases(){
    const state=window.bossPhaseObservation={observed:[],pending:null,errors:[],raf:0,stopped:false};
    function observe(){
      if(state.stopped)return;
      if(!state.pending&&state.observed.length===4){state.stopped=true;return;}
      const snap=hollowCrownDiagnostics.snapshot();
      if(!state.pending&&!snap.paused&&!snap.overlay)for(const boss of snap.run?.enemies||[]){
        if(boss.hp<=0||!['regent','arbiter'].includes(boss.type))continue;
        const key=boss.type+'-phase-'+boss.phase;if(state.observed.some(p=>p.key===key))continue;
        const boundary={key,id:boss.id,boss:boss.type,phase:boss.phase,at:snap.run.time};state.observed.push(boundary);
        // stop releases every held key before the ordinary pause UI is invoked.
        window.acceptancePilot?.stop();document.querySelector('#pause-button').click();
        state.pending=boundary;break;
      }
      state.raf=requestAnimationFrame(observe);
    }
    observe();

}

export function stopBossObservation(){
 const state=window.bossPhaseObservation;if(!state)return null;
 state.stopped=true;cancelAnimationFrame(state.raf);
 const result={observed:state.observed,pending:state.pending,errors:state.errors};delete window.bossPhaseObservation;return result;
}

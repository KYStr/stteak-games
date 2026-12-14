import {readClock,clockReadCount} from './clock.js';
import {createTour,recordStageResult,retryStage,advanceStage,abandonTour,tourSummary} from './tour.js';
import {saveSession,loadSession,clearSession,SESSION_KEY} from './session.js';
import {trackMenuLabel,resultNextStep} from './presentation.js'; // 純資料標籤保持插入與重排後的選單正確。
import { FIXED_DT,TRACKS,CARS,COLORS,DECALS,sampleTrack,sampleTrackBufferAt,TRACK_SAMPLE as T,TOUR_STAGES,resolveTourTrack,PHYSICS_VERSION } from './content.js';
import { createRace,stepRaceFrom,resetCar,getGhostPoseFrom,finishTutorial,getRaceNumericView,RACE_VALUE as N } from './physics.js';
import { loadSave,prepareRaceSave,saveRace,saveSettings,saveTourStage,saveTourBest,SAVE_KEY,BACKUP_KEY } from './storage.js';
import { createRenderer,RENDER_VALUE as R } from './renderer.js';
import { createInput,getControlsNumericView,CONTROL_VALUE as I } from './input.js';
import { createBridge } from './bridge.js';
import { DriveAudio } from './audio.js';
import { createFrameProfiler,FRAME_PHASE } from './profiler.js';
import { createFrameHistory } from './frame-history.js';
import { createNotifications } from './notifications.js';

const BUILD='neon-drift-rebuild-r6',VERSION='1.6.0'; // 教學進度提示使用獨立候選身分，不沿用0014的驗收證據或分數。
const $=s=>document.querySelector(s);
const fmt=t=>`${String(Math.floor(Math.max(0,t)/60)).padStart(2,'0')}:${(Math.max(0,t)%60).toFixed(2).padStart(5,'0')}`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const audio=new DriveAudio();
const motionPreference=matchMedia('(prefers-reduced-motion:reduce)');
const applyMotion=()=>{const reducedMotion=!!(settings.reducedMotion||motionPreference.matches);document.body.classList.toggle('reduced-motion',reducedMotion);renderer?.setOptions({reducedMotion,speedFov:settings.speedFov!==false});};
motionPreference.addEventListener('change',applyMotion);
let tour=null,tourReward='',hudDirty=true;const hudSample=new Float64Array(8),mapSample=new Float64Array(8);
let encodedGhosts,save=loadSave(),settings={...save.settings};
let trackId=settings.trackId||'harbor',carId=settings.carId||'comet',mode=settings.mode==='drift'?'drift':'time';
let pendingSession=loadSession(),lastSessionAttempt=0,lastSessionSave=0,lastCheckpointResult={kind:'not-started',elapsed:0},contextLost=false,contextResultModal=null,lastRaceEvent=0,raceEventUntil=0;
let phase='menu',race=null,raceNumbers=null,renderer=null,rendererTiming=null,resultSaved=false,modalKind='',previousFocus=null;
const notifications=createNotifications({dialog:$('#modal'),modalNotice:$('#modal-notice'),toast:$('#toast')});
const updateSamples=createFrameHistory(4096);
const frameSamples=createFrameHistory(),frameGaps=[],events=[];let runFrames=0;const timing=new Float64Array(26);timing[4]=NaN;const updateCpu={count:0,get totalMs(){return timing[5];},get maxMs(){return timing[6];}};
const params=new URLSearchParams(location.search),profilingEnabled=params.get('profile')==='1',diagnosticsEnabled=profilingEnabled||params.get('diagnostics')==='1';
const omittedProfile=()=>({profilingEnabled:false,omitted:true,note:'Detailed samples require ?profile=1; normal play retains bounded frame history only.'});
const profiler=profilingEnabled?createFrameProfiler(54000):{reset(){},snapshot:omittedProfile,summary:omittedProfile},profileRow=profilingEnabled?new Float64Array(13):null,renderContext={phase:'menu',frameSeq:0,numbers:null};
let previousFrame=0,frameSeq=0,profileActive=false,profileCompleted=false,profileStartedAt=0,profileEndedAt=0,completedFrameProfile=null,lastCompletedRun=null;
const browserTimingTypes=[],observedRuns=[];
const newBrowserTiming=()=>({supported:browserTimingTypes,longTasks:[],longAnimationFrames:[],totalCounts:{longtask:0,'long-animation-frame':0},retention:'Latest 1200 entries per type; totalCounts includes overwritten entries. Late deliveries are routed by entry startTime to the current or immediately previous run; older runs are not retained. Run interval includes pauses, so these entries alone are not gameplay-only measurements.'});
let browserTiming=newBrowserTiming(),observedRun=null;
// Browser work outside our callback is recorded separately; none of these
// counters alone identifies GPU cost or the reason for scheduler delays.
if(profilingEnabled&&typeof PerformanceObserver!=='undefined')for(const type of ['longtask','long-animation-frame']){
  if(!PerformanceObserver.supportedEntryTypes?.includes(type))continue;
  try{const observer=new PerformanceObserver(list=>{
    for(const entry of list.getEntries()){
      const run=observedRuns.findLast(item=>entry.startTime>=item.start&&entry.startTime<=item.end);if(!run)continue;
      const target=type==='longtask'?run.timing.longTasks:run.timing.longAnimationFrames;
      const item={startTime:entry.startTime,duration:entry.duration,deliveryPhase:phase};
      if(type==='long-animation-frame')Object.assign(item,{blockingDuration:entry.blockingDuration,renderStart:entry.renderStart,styleAndLayoutStart:entry.styleAndLayoutStart});
      run.timing.totalCounts[type]++;target.push(item);if(target.length>1200)target.shift();
    }
  });observer.observe({type,buffered:false});browserTimingTypes.push(type);}catch{/* Unsupported observers do not prevent play. */}
}
function preserveCompletedRun(){if(!profileCompleted)return;completedFrameProfile??=profiler.snapshot();if(lastCompletedRun?.startedAt===completedFrameProfile.metadata.startedAt)return;lastCompletedRun={startedAt:completedFrameProfile.metadata.startedAt,buildId:BUILD,result:race?.result,frameProfile:completedFrameProfile,browserTiming,renderer:renderer?.stats,capturedPhase:phase};}
function recordEvent(type,details={}){events.push({type,...details,at:Date.now()});if(events.length>400)events.shift();}
function diagnostics(){return {profilingEnabled,gameId:'neon-drift',buildId:BUILD,version:VERSION,userAgent:navigator.userAgent,viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,phase,frameMs:frameSamples.snapshot(),frameGaps,frameSampling:'Running frames after countdown, 0 < delta <= 2000 ms; gaps over 2000 ms pause before physics and are recorded separately, not counted as playable frames.',events,renderer:renderer?.stats,frameProfile:completedFrameProfile||profiler.snapshot(),browserTiming,lastCompletedRun};}
function diagnosticsSummary(){
  // This UI path reads only bounded summaries and lengths of existing arrays.
  // Full profiler/renderer snapshots are reserved for diagnostics file export.
  return diagnosticsPreview({gameId:'neon-drift',buildId:BUILD,version:VERSION,userAgent:navigator.userAgent,viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,phase,frameMs:frameSamples.summary(),frameGaps,frameSampling:'Running frames after countdown, 0 < delta <= 2000 ms; gaps over 2000 ms pause before physics and are recorded separately, not counted as playable frames.',events,renderer:renderer?.summary,frameProfile:completedFrameProfile||profiler.summary(),browserTiming,lastCompletedRun});
}
function diagnosticsPreview(data){
  // Whitelist bounded metadata; raw captures remain untouched for file export.
  const scalar=value=>typeof value==='string'?(value.length>320?value.slice(0,320)+'…（摘要截短；完整值見匯出）':value):typeof value==='boolean'||Number.isFinite(value)?value:null;
  const pick=(value,keys)=>Object.fromEntries(keys.map(key=>[key,scalar(value?.[key])]));
  const omitted=value=>({omitted:true,retainedCount:Array.isArray(value)?value.length:value?.omitted===true&&Number.isSafeInteger(value.retainedCount)&&value.retainedCount>=0?value.retainedCount:null,note:'完整資料保留於診斷匯出檔'});
  const size=value=>({width:scalar(value?.[0]),height:scalar(value?.[1])});
  const totals=value=>Object.fromEntries(['renderer','gpuPoll','sceneUpdate','submit'].map(key=>[key,pick(value?.[key],['count','totalMs','maxMs','lastMs'])]));
  const capture=value=>pick(value,['captureFrozen','freezeReason','freezeRenderSeq','freezeHostFrameSeq','freezeElapsed','freezeCountdown','capturePhase','captureThroughRenderSeq','ignoredRenderCount']);
  const profile=value=>{if(!value)return null;const rows=omitted(value.rows);return {...pick(value,['schemaVersion','capacity','totalCount','overwritten']),retainedCount:rows.retainedCount,capturePartial:value.capturePartial??(Number.isFinite(value.overwritten)?value.overwritten>0:null),metadata:{...pick(value.metadata,['buildId','startedAt','performanceTimeOrigin','mode','trackId','carId','dpr','notes']),viewport:size(value.metadata?.viewport)},rows};};
  const browser=value=>value?{totalCounts:pick(value.totalCounts,['longtask','long-animation-frame']),longTasks:omitted(value.longTasks),longAnimationFrames:omitted(value.longAnimationFrames),retention:scalar(value.retention)}:null;
  const render=value=>value?{...pick(value,['quality','adapter','calls','triangles','geometries','textures','pixelRatio','resizeCount','renderSubmitMs','renderSubmitMaxMs','renderSubmitTiming','gpuTimer']),drawingBufferSize:size(value.drawingBufferSize),
    cpuTiming:value.cpuTiming?{...pick(value.cpuTiming,['epoch','resetReason','epochQuality','phase','capturePartial','discardedEpochCount','renderCount','recordedCount','sampleLimit','retainedCount','overwrittenCount','sampling','scope','resetPolicy']),...capture(value.cpuTiming),totals:totals(value.cpuTiming.totals),byPhase:Object.fromEntries(['boot','menu','running','paused','result','unknown'].filter(phase=>Object.hasOwn(value.cpuTiming.byPhase||{},phase)).map(phase=>[phase,totals(value.cpuTiming.byPhase[phase])])),samples:omitted(value.cpuTiming.samples)}:null,
    gpuTimingDetails:value.gpuTimingDetails?{...pick(value.gpuTimingDetails,['epoch','resetReason','epochQuality','capturePartial','discardedEpochCount','sampleLimit','sampleTotal','retainedCount','overwrittenCount','pendingQueries','unresolvedQueries','pollCount','disjointCount','sampling']),...capture(value.gpuTimingDetails)}:null,gpuMsSamples:value.gpuMsSamples===null?null:omitted(value.gpuMsSamples),gpuSamples:value.gpuSamples===null?null:omitted(value.gpuSamples)}:null;
  return {notice:'這是診斷摘要；逐幀樣本與事件未放入畫面。完整且未降精度的資料請用「匯出此版本的效能紀錄」。',
    ...pick(data,['gameId','buildId','version','userAgent','phase','dpr','frameSampling']),viewport:size(data.viewport),frameMs:omitted(data.frameMs),frameGaps:omitted(data.frameGaps),events:omitted(data.events),frameProfile:profile(data.frameProfile),renderer:render(data.renderer),browserTiming:browser(data.browserTiming),
    lastCompletedRun:data.lastCompletedRun?{...pick(data.lastCompletedRun,['startedAt','buildId','capturedPhase']),result:pick(data.lastCompletedRun.result,['mode','trackId','carId','time','score','medal','success','collisions','resets']),frameProfile:profile(data.lastCompletedRun.frameProfile),renderer:render(data.lastCompletedRun.renderer),browserTiming:browser(data.lastCompletedRun.browserTiming)}:null};
}
const track=()=>TRACKS.find(t=>t.id===trackId)||TRACKS[0],car=()=>CARS.find(c=>c.id===carId)||CARS[0];
const record=()=>save.records?.[`${trackId}:${mode}`];
const bridge=createBridge({start:()=>startRace(),pause:()=>pauseRace(true,'host'),resume:()=>resumeRace(),restart:()=>startRace(race?.mode||mode)});
const steeringText=new Text(),steeringLabels=['◀','', '▶'];
$('#steer-cue').append(steeringText);
let steeringDirection=0;
function steerFeedback(axis){
  const direction=axis<-.08?-1:axis>.08?1:0;
  if(direction===steeringDirection)return;
  steeringDirection=direction;
  steeringText.data=steeringLabels[direction+1];
  audio.steering=direction!==0;
}
const controlStateNode=$('#control-state');let controlStateText=controlStateNode.textContent;const input=createInput({onChange:controls=>{const c=getControlsNumericView(controls);steerFeedback(c[I.steer]);const text=controls.handbrake?'手煞車 · 漂移':c[I.brake]>0?'煞車':c[I.throttle]>0?'油門':'滑行';if(controlStateText!==text){controlStateText=text;controlStateNode.textContent=text;hudDirty=true;}audio.controlFeedback(controls,phase==='running'&&raceNumbers?.[N.countdown]===0&&!race?.finished);},onPause:()=>phase==='running'?pauseRace():phase==='paused'?resumeRace():null,onReset:()=>recover(),onGesture:()=>audio.unlock()});
function toast(message){notifications.show(message);}
function commitSettings(patch){const result=saveSettings(save,patch);save=result.save;settings={...save.settings};if(!result.ok)toast(result.notice||'瀏覽器無法保存設定，本次仍可遊玩。');else notifications.clearModal();applySettings();}
function applySettings(){const effectiveReducedMotion=!!(settings.reducedMotion||motionPreference.matches);document.body.classList.toggle('reduced-motion',effectiveReducedMotion);const touch=typeof settings.touchControls==='boolean'?settings.touchControls:matchMedia('(pointer:coarse)').matches;input.setOptions({autoThrottle:settings.autoThrottle!==false,touch});audio.setOptions({sfx:settings.volume??.65,music:settings.musicVolume??.3});renderer?.setOptions({quality:settings.quality||'auto',ghost:settings.ghost!==false,reducedMotion:effectiveReducedMotion,speedFov:settings.speedFov!==false});$('#touch-controls').hidden=!(input.touch&&phase==='running');}
function trackPath(t){const pts=Array.from({length:100},(_,i)=>sampleTrack(t,i/99*t.length));const xs=pts.map(p=>p.x),zs=pts.map(p=>p.z),minX=Math.min(...xs),minZ=Math.min(...zs),scale=25/Math.max(Math.max(...xs)-minX,Math.max(...zs)-minZ);return pts.map((p,i)=>`${i?'L':'M'}${(p.x-minX)*scale+4},${(p.z-minZ)*scale+2}`).join(' ');}
function refreshMenu(){
  const active=document.activeElement;
  const focusKey=active?.matches('[data-track]')?['track',active.dataset.track]:active?.matches('[data-car]')?['car',active.dataset.car]:null;
  const resume=$('#continue-race');resume.hidden=!pendingSession;
  if(pendingSession?.tour){resume.textContent=`繼續午夜巡迴 · ${pendingSession.tour.stageIndex+1}/6 · 種子 ${pendingSession.tour.seed}`;}else if(pendingSession){const r=pendingSession.race;resume.textContent=`繼續上次比賽 ↗ · ${r.track.name} · ${r.mode==='time'?'計時':r.mode==='drift'?'漂移':'學堂'} · ${fmt(r.elapsed)}`;}
  $('#track-options').innerHTML=TRACKS.map((t,i)=>`<button data-track="${t.id}" class="${t.id===trackId?'selected':''}" aria-pressed="${t.id===trackId}"><span class="track-number">${trackMenuLabel(t,i)}</span><svg viewBox="0 0 40 30" aria-hidden="true"><path d="${trackPath(t)}" fill="none" stroke="${t.id===trackId?'#b5ffd9':'#738b9d'}" stroke-width="1.1"/></svg>${t.name}</button>`).join(''); // 原HTML結構不變，僅難度與編號改由資料函式提供。
  $('#car-options').innerHTML=CARS.map(c=>`<button data-car="${c.id}" class="${c.id===carId?'selected':''}" aria-pressed="${c.id===carId}">${c.name.split(' ')[0]}<small>${c.name.split(' ').slice(1).join(' ')} / ${c.role}</small></button>`).join('');
  document.querySelectorAll('[data-mode]').forEach(b=>{b.classList.toggle('selected',b.dataset.mode===mode);b.setAttribute('aria-pressed',b.dataset.mode===mode);});
  $('#car-description').textContent=car().description;
  const r=record();$('#record-label').textContent=r?(mode==='time'?`個人最佳 ${fmt(r.bestTime||0)}`:`個人最佳 ${(r.bestScore||0).toLocaleString()} 分`):'尚無本機紀錄';
  $('#targets').textContent=`金 / 銀 / 銅 ${track().medals[mode].map(v=>mode==='time'?fmt(v):v.toLocaleString()+' 分').join(' · ')}`;
  $('#scene-track').textContent=track().subtitle.split(' / ')[0];
  const tutorialProgress=save.tutorialComplete===true?'教學進度：已完成（目前進度）':'教學進度：尚未完成'; // 只讀既有正規存檔狀態；目前進度不代表本機寫入一定成功。
  const progressNode=$('#tutorial-progress');if(progressNode.textContent!==tutorialProgress)progressNode.textContent=tutorialProgress;
  if(focusKey)document.querySelector(`[data-${focusKey[0]}="${CSS.escape(focusKey[1])}"]`)?.focus({preventScroll:true}); // 只在狀態文字改變時更新，避免切換車款或賽道重複播報。
}
function showPreview(){race=createRace({trackId,carId,mode});raceNumbers=getRaceNumericView(race);resetPresentation();renderer.setRace(track(),car(),COLORS.find(c=>c.id===settings.colorId)||COLORS[0],settings.decalId||'none');}
function menu(){if(tour)abandonTour(tour);tour=null;clearRaceFeedback();audio.resetSuccess();if(phase==='paused'||phase==='result')clearSession();pendingSession=loadSession();preserveCompletedRun();if(profileActive){profileEndedAt=performance.now();observedRun.end=profileEndedAt;}profileActive=false;phase='menu';input.setEnabled(false);audio.pause();closeModal();$('#garage').hidden=false;$('#scene-label').hidden=false;$('#hud').hidden=true;$('#touch-controls').hidden=true;$('#pause-button').hidden=true;bridge.state('ready');refreshMenu();showPreview();}
function deleteAllLocalProgress(){
  const failed=[];
  for(const key of [SESSION_KEY,BACKUP_KEY,SAVE_KEY]){
    try{localStorage.removeItem(key);if(localStorage.getItem(key)!==null)failed.push(key);}catch{failed.push(key);}
  }
  if(failed.length){toast('部分本機資料未能清除，請檢查瀏覽器儲存權限後重試。');return;}
  pendingSession=null;save=loadSave();settings={...save.settings};trackId=settings.trackId||'harbor';carId=settings.carId||'comet';mode=settings.mode==='drift'?'drift':'time';
  applySettings();menu();toast('本機紀錄與未完成比賽已清除。');
}
function selectedGhost(){if(tour)return null;return settings.ghost===false?null:save.records?.[`${trackId}:time`]?.ghost||null;}
function checkpointSession(){
  if(!race||race.finished||(race.elapsed<=0&&!tour))return lastCheckpointResult={kind:'not-started',elapsed:race?.elapsed??0};
  lastSessionAttempt=race.elapsed;const ok=saveSession(race,undefined,tour);if(ok)lastSessionSave=race.elapsed;
  return lastCheckpointResult={kind:ok?'saved':'failed',elapsed:race.elapsed};
}
function checkpointCopy(result){
  if(result.kind==='failed')return '本次暫停的進度未能保存。重新載入可能遺失本次進度；請先恢復儲存空間或權限，再繼續遊玩並暫停重試。';
  if(result.kind==='not-started')return '比賽與聲音已暫停。倒數尚未結束，本次倒數尚未暫存；重新載入會回到車庫。';
  return '比賽與聲音已暫停。已自動保存本場進度，可重新載入後繼續。返回車庫或重新挑戰會放棄這一場。';
}

function continueRace(){if(!pendingSession)return;if(pendingSession.tour){tour=pendingSession.tour;carId=tour.carId;if(tour.status!=='running'){showTourStage();return;}}else tour=null;const restored=pendingSession.race;trackId=restored.mode==='tutorial'?settings.trackId:restored.trackId;carId=restored.carId;mode=restored.mode==='tutorial'?mode:restored.mode;startRace(restored.mode,restored);pauseRace(true,'restored');}
function startSchool(){
  if(tour)abandonTour(tour);
  tour=null;startRace('tutorial');
}
function startRace(selectedMode=mode,restored=null){
  flushResult();
  audio.resetSuccess();audio.resetControls();audio.lastHit=-1;
  if(contextLost)return;if(restored)restored.ghost=selectedGhost();if(!restored)clearSession();pendingSession=null;lastSessionAttempt=lastSessionSave=restored?.elapsed??0;lastCheckpointResult={kind:restored?'saved':'not-started',elapsed:lastSessionSave};clearRaceFeedback();
  preserveCompletedRun();if(profileActive)observedRun.end=performance.now();completedFrameProfile=null;profileCompleted=false;profileStartedAt=performance.now();profileEndedAt=Infinity;profileActive=profilingEnabled;browserTiming=newBrowserTiming();observedRun={start:profileStartedAt,end:profileEndedAt,timing:browserTiming};observedRuns.push(observedRun);if(observedRuns.length>2)observedRuns.shift();
  profiler.reset({buildId:BUILD,startedAt:Date.now(),performanceTimeOrigin:performance.timeOrigin,mode:selectedMode,trackId,carId,viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,notes:'Every callback entered while running, including countdown rows (elapsed=0). totalCpuMs excludes the final profiler record and export. outsideCallbackMs includes browser rendering, scheduling, other tasks and idle time, not a measured GPU or scheduler duration. Long-gap rows are retained even when physics pauses.'});
  closeModal();phase='running';resultSaved=false;input.clear();input.setEnabled(true);
  race=restored||createRace({trackId,carId,mode:selectedMode,sensitivity:settings.sensitivityByCar?.[carId]??settings.sensitivity??1,ghost:selectedGhost(),...(tour?{seed:tour.seed,track:resolveTourTrack(trackId,tour.seed,tour.version)}:{})});
  raceNumbers=getRaceNumericView(race);resetPresentation();
  encodedGhosts=prepareRaceSave(save);
  if(restored)lastRaceEvent=restored.lastEvent?.id||0;
  renderer.setRace(race.track,car(),COLORS.find(c=>c.id===settings.colorId)||COLORS[0],settings.decalId||'none');
  $('#garage').hidden=true;$('#scene-label').hidden=true;$('#hud').hidden=false;$('#pause-button').hidden=false;$('#tutorial-hint').hidden=selectedMode!=='tutorial';$('#finish-school').hidden=true;
  hudDirty=true;$('#hud-title').textContent=selectedMode==='tutorial'?'駕駛學堂 · 90 秒練習':track().name;
  $('#timer-label').textContent=selectedMode==='time'?(tour?`用時 / 限 ${race.track.timeLimit??300} 秒`:'總用時 / 2 圈'):'剩餘時間';
  applySettings();$('#world').tabIndex=-1;$('#world').focus({preventScroll:true});audio.unlock();audio.click();bridge.state('running');previousFrame=performance.now();
  recordEvent('start',{mode:selectedMode,trackId,carId,raceTrackId:race.track.id});
}
function recover(){if(phase==='running'&&resetCar(race)){toast('已回正到合法檢查點 · +2.00 秒，連段清除');audio.tone(220,.18,.14);}}
function openModal(title,content,kind){
  const dialog=$('#modal'),body=$('#modal-content');
  if(!dialog.open)previousFocus=document.activeElement;
  notifications.open(kind);modalKind=kind;
  $('#modal-title').textContent=title;
  $('#close-modal').hidden=kind==='result'||kind==='error';
  body.innerHTML=content;
  if(kind==='result'&&!dialog.open){
    // showModal synchronously lays out its focus target. Keep the action
    // row connected and insert the rest before the browser's first paint.
    const actions=body.querySelector('.modal-buttons');
    if(actions&&actions===body.lastElementChild){
      const details=document.createDocumentFragment();
      while(body.firstChild!==actions)details.appendChild(body.firstChild);
      dialog.showModal();
      actions.querySelector('button')?.focus({preventScroll:true});
      body.prepend(details);
      return;
    }
  }
  if(!dialog.open)dialog.showModal();
  if(kind==='result'||!document.activeElement?.isConnected||document.activeElement===dialog||!dialog.contains(document.activeElement))
    body.querySelector('button, input, select')?.focus({preventScroll:true});
}
function closeModal(){notifications.close();if($('#modal').open)$('#modal').close();modalKind='';if(previousFocus?.isConnected)previousFocus.focus();}
function pauseRace(show=true,reason='manual',details={}){if(phase!=='running')return;const checkpoint=checkpointSession();recordEvent('pause',{reason,...details,elapsed:race?.elapsed,visibility:document.visibilityState,hasFocus:document.hasFocus()});phase='paused';input.setEnabled(false);audio.pause();$('#touch-controls').hidden=true;bridge.state('paused');if(show)showPause(checkpoint);}
function showPause(result=lastCheckpointResult){openModal('讓午夜等一下',`<p>${esc(checkpointCopy(result))}</p><div class="modal-buttons"><button class="primary" data-action="resume">繼續疾行</button><button data-action="retry">重新挑戰</button><button data-action="garage">放棄並回車庫</button></div>`,'pause');if(result.kind==='failed')toast(checkpointCopy(result));}
function resumeRace(){if(phase!=='paused'||contextLost)return;closeModal();phase='running';input.clear();input.setEnabled(true);applySettings();audio.unlock();bridge.state('running');previousFrame=performance.now();recordEvent('resume',{elapsed:race?.elapsed,visibility:document.visibilityState,hasFocus:document.hasFocus()});}
function help(){if(phase==='running')pauseRace(false,'help');openModal('讀懂下一個彎',`<p>計時賽按順序通過檢查點、限時內完成兩圈（單場 300 秒，巡迴依各關時限），逾時失敗；漂移挑戰在 120 秒內入袋至少銅牌目標分數才算勝利。黃色支線是更窄、抓地較低的風險捷徑。</p><p class="pulse-copy">巡迴限定 ／ 粉紅脈衝門<br>依箭頭選邊，時速超過 40 km/h 壓過粉紅條紋。計時賽可加速，漂移挑戰需側滑過線，回穩後額外入袋 60 分。剛撞牆時無法觸發。</p><div class="help-grid"><div><kbd>W / ↑</kbd>油門，加速到 40 km/h 以上</div><div><kbd>S / ↓</kbd>煞車；停止後繼續按會倒車</div><div><kbd>A D / ← →</kbd>轉向；按住越久，車頭轉得越多</div><div><kbd>Space</kbd>配合轉向入彎，穩住側滑後再放開</div><div><kbd>R</kbd>回到最後合法點，+2 秒並清連段</div><div><kbd>手把</kbd>左搖桿轉向 · RT 油門 · LT 煞車 · A 漂移 · Y 回正 · Start 暫停</div><div><kbd>Esc</kbd>暫停／繼續，離開分頁自動暫停</div></div><h3>第一個左彎 · COMET／中靈敏度示範</h3><p>從全新教學開始，使用鍵盤與手動油門；以下時間從倒數結束的 GO 算起。</p><ol><li>先按住 W 約 4 秒。</li><li>保持 W，加按 A＋Space 約 0.8 秒。</li><li>放開 A，續按 W＋Space 約 2.5 秒，確認兩秒維持目標完成。</li><li>放開 W／Space，按 S 約 0.8 秒後放開，再按 R 完成回正。</li></ol><p>其他車型、靈敏度與觸控操作要依彎道調整持鍵時間。觀察教學的「當段乾淨漂移」進度，先穩住側滑，再收束出彎。</p><p>一般賽道先煞車準備入彎。漂移需要速度與側滑角，乾淨側滑最高 ×4；撞牆會中斷並折損本段。回頭繞圈、倒車和低速原地轉不能刷分。</p><p>手機預設自動油門，左側左右轉向、右側煞車／手煞車。設定可切手動油門及顯示觸控鍵。直式可玩，橫式視野更寬。</p><div class="modal-buttons"><button class="primary" data-action="close">了解，回到遊戲</button><button data-action="tutorial">${tour?'放棄巡迴並開始 90 秒學堂':'開始 90 秒教學'}</button>${tour?'<p>開始學堂會放棄目前巡迴；學堂使用獨立練習場。</p>':''}</div>`,'help');}
function showSettings(){if(phase==='running')pauseRace(false,'settings');const check=(v)=>v?'checked':'';openModal('把手感調成你的',`
  <label class="setting"><span>音效<small>引擎、輪胎與碰撞</small></span><input data-setting="volume" type="range" min="0" max="1" step=".05" value="${settings.volume??.65}" aria-label="音效音量"></label>
  <label class="setting"><span>音樂<small>原創午夜合成器節拍</small></span><input data-setting="musicVolume" type="range" min="0" max="1" step=".05" value="${settings.musicVolume??.3}" aria-label="音樂音量"></label>
  <label class="setting"><span>${esc(car().name)} 轉向靈敏度</span><select data-setting="sensitivity"><option value="0">低 · 穩定</option><option value="1">中 · 標準</option><option value="2">高 · 靈敏</option></select></label>
  <label class="setting"><span>畫質<small>低畫質降低像素密度與遠景</small></span><select data-setting="quality"><option value="auto">自動</option><option value="low">低</option><option value="medium">中</option><option value="high">高</option></select></label>
  <label class="setting"><span>顯示自己的最佳圈幽靈車</span><input data-setting="ghost" type="checkbox" ${check(settings.ghost!==false)}></label>
  <label class="setting"><span>顯示觸控控制</span><input data-setting="touchControls" type="checkbox" ${check(input.touch)}></label>
  <label class="setting"><span>觸控自動油門</span><input data-setting="autoThrottle" type="checkbox" ${check(settings.autoThrottle!==false)}></label>
  <label class="setting"><span>減少動態<small>穩定相機，停用速度視野變化</small></span><input data-setting="reducedMotion" type="checkbox" ${check(settings.reducedMotion)}></label>
  <label class="setting"><span>速度視野變化</span><input data-setting="speedFov" type="checkbox" ${check(settings.speedFov!==false)}></label>
  <p>設定與紀錄只保存在此瀏覽器。每台車的轉向靈敏度各自保存。進行中的比賽會每 5 秒及暫停時自動暫存；車庫的「繼續上次比賽」可接著跑。</p><details><summary>效能與本機診斷</summary><p id="diagnostics"></p><button data-action="export-diagnostics">匯出此版本的效能紀錄</button><button data-action="show-diagnostics">顯示診斷摘要</button><p>摘要省略逐幀樣本與事件；完整資料請使用上方匯出按鈕下載。</p><pre id="diagnostics-json" hidden style="max-height:220px;overflow:auto;font-size:10px;white-space:pre-wrap;word-break:break-all"></pre></details><div class="modal-buttons"><button class="primary" data-action="close">完成</button><button data-action="export">匯出本機紀錄</button><button data-action="confirm-reset">清除紀錄…</button></div>`,'settings');
  $('[data-setting="sensitivity"]').value=settings.sensitivityByCar?.[carId]??settings.sensitivity??1;$('[data-setting="quality"]').value=settings.quality||'auto';
  const renderSummary=renderer?.summary,sorted=frameSamples.snapshot().sort((a,b)=>a-b),p95=sorted.length?sorted[Math.floor((sorted.length-1)*.95)]:null;$('#diagnostics').textContent=`${BUILD} · 已量測 ${sorted.length} 遊玩影格，p95 ${p95?.toFixed(1)??'—'} ms。${renderSummary?.calls??0} draw calls / ${renderSummary?.triangles??0} triangles。樣本 ${sorted.length<120?'不足，不能判定穩定性。':'僅代表目前遊玩片段。'}較高 p95 代表畫面更新較慢；${frameGaps.length} 次超過 2 秒的停頓另列原始診斷，背景時間不計入比賽。`;
}
function medalCount(){return save.unlocks.medals;}
function customize(){const medals=medalCount();openModal('午夜塗裝工坊',`<p>已獲得 ${medals} 張挑戰卡獎牌。外觀解鎖不影響速度或抓地。</p><h3>車色</h3><div class="swatches">${COLORS.map(c=>`<button data-color="${c.id}" style="background:${c.hex}" class="${c.id===settings.colorId?'selected':''}" title="${c.name}${c.unlock>medals?` · 需要 ${c.unlock} 張獎牌`:''}" aria-label="${c.name}${c.unlock>medals?`，需要 ${c.unlock} 張獎牌`:''}" ${c.unlock>medals?'disabled':''}>${c.name}</button>`).join('')}</div><h3>車身貼花</h3><div class="segmented">${DECALS.map(d=>`<button data-decal="${d.id}" class="${d.id===settings.decalId?'selected':''}" ${d.unlock>medals?'disabled':''}>${d.name}<small>${d.unlock>medals?`需要 ${d.unlock} 張獎牌`:'已解鎖'}</small></button>`).join('')}</div><div class="modal-buttons"><button class="primary" data-action="close">完成塗裝</button></div>`,'customize');}
function finishRace(){
  if(resultSaved)return;
  if(tour&&!recordStageResult(tour,race.result)){tour=null;menu();toast('本關身分無法核對，已返回車庫；上次有效巡迴暫存與紀錄保留。');return;}
  clearSession();pendingSession=null;resultSaved=true;phase='result';input.setEnabled(false);
  const successGeneration=audio.successGeneration,won=race.result.success;
  const cue=()=>won?audio.success(successGeneration):audio.failure(successGeneration);
  audio.resetControls();
  if(audio.contextRunning)cue();else audio.unlock().then(cue);
  $('#touch-controls').hidden=true;bridge.state('paused');
  // Give the player the result and working controls before storage and
  // history formatting. Keep the focused action connected during enrichment.
  if(tour){
    const title=tour.status==='complete'?'午夜巡迴完成':tour.status==='failed'?'本關目標未達':'本關完成';
    openModal(title,tourButtons(),'result');
  }else{
    const r=race.result,medal={gold:'金牌 / GOLD',silver:'銀牌 / SILVER',bronze:'銅牌 / BRONZE',none:'未達獎牌 · 下一圈再試'}[r.medal];
    const title=race.mode==='tutorial'?(r.success?'你已掌握午夜的節奏':'練習完成，接著磨好下一步'):r.success?'這一圈，屬於你':race.mode==='drift'?race.reason:'未完成 · 重新找回節奏';
    openModal(title,`<div class="finish-line"><div class="result-medal" data-rank="${r.medal}">${medal}</div><div class="result-value">${race.mode==='time'?fmt(r.time):Math.floor(r.score).toLocaleString()+'<small style="font-size:15px"> 分</small>'}</div></div><div class="modal-buttons"><button class="primary" data-action="retry">同配置再跑一場 ↗</button><button data-action="garage">返回車庫</button></div>`,'result');
  }
  resultTimer=setTimeout(flushResult,0);
  if(race.mode==='tutorial')flushResult();
}
let resultTimer=null;
function appendResultDetails(html){
  $('#modal-content .modal-buttons').insertAdjacentHTML('beforebegin',html);
}
function flushResult(){
  if(resultTimer===null)return;
  clearTimeout(resultTimer);resultTimer=null;
  const previous=save.records?.[`${trackId}:${race.mode}`];const oldMedals=medalCount();const result=tour?saveTourStage(save,race,undefined,encodedGhosts):saveRace(save,race,undefined,encodedGhosts);save=result.save;settings={...save.settings};if(!result.ok&&race.result.success)toast(result.notice||'無法保存紀錄，請匯出後重試。');
  // Tour has its own result screen. Build only the dialog that stays visible.
  if(tour){
    const rewards=[...save.unlocks.colors.filter(id=>!COLORS.filter(c=>c.unlock<=oldMedals).some(c=>c.id===id)).map(id=>COLORS.find(c=>c.id===id).name),...save.unlocks.decals.filter(id=>!DECALS.filter(d=>d.unlock<=oldMedals).some(d=>d.id===id)).map(id=>DECALS.find(d=>d.id===id).name)];
    tourReward=medalCount()>oldMedals?`${result.ok?'新獎牌已保存':'新獎牌本次取得，尚未保存'} · ${medalCount()}/6 張挑戰卡。${rewards.length?'新外觀：'+rewards.join('、'):'外觀已全數解鎖，繼續挑戰金牌。'}`:'';
    if(tour.status==='complete'){
      const saved=saveTourBest(save,tourSummary(tour),undefined,encodedGhosts);
      save=saved.save;
      if(!saved.ok)toast(saved.notice);
    }
    showTourStage(true); // Persists the stage after updating its controls.
    recordEvent('finish',{result:race.result});
    return;
  }
  const r=race.result;
  const improvement=race.mode==='time'&&previous?.bestTime?(r.time-previous.bestTime):race.mode==='drift'&&previous?.bestScore?(r.score-previous.bestScore):null;
  const best=save.records?.[`${trackId}:${race.mode}`];
  const delta=r.bestLap&&previous?.ghost?r.bestLap-previous.ghost.time:null;
  const comparison=race.mode==='tutorial'?'':`<div class="comparison"><span>個人最佳　${race.mode==='time'?(best?.bestTime?fmt(best.bestTime):'—'):(best?.bestScore??'—')}</span>${race.mode==='time'?`<span>最快圈 vs 幽靈　${delta===null?'—':(delta>0?'+':'')+delta.toFixed(2)+' s'}</span>`:''}</div>`;
  const tutorialList=race.mode==='tutorial'?`<p>${Object.entries({accelerate:'40 km/h 加速',entry:'入彎側滑',control:'連續 2 秒乾淨漂移',exit:'收束出彎',recover:'按 R 回正'}).map(([k,v])=>`${r.tutorial[k]?'✓':'○'} ${v}`).join('<br>')}</p>`:'';
  const sectorRows=(r.sectors||[]).slice(-8).map((s,i)=>{const best=previous?.sectors?.find(v=>v.sector===s.sector);return `<div class="result-sector"><span>扇區 ${s.sector||i+1}</span><span>${fmt(s.time)}${best?` / ${s.time-best.time>=0?'+':''}${(s.time-best.time).toFixed(2)}s`:''}</span></div>`;}).join('');
  appendResultDetails(`${comparison}<p>${result.newBest?'新本機最佳紀錄。':improvement!==null?`與上一個最佳${race.mode==='time'?`差 ${improvement>=0?'+':''}${improvement.toFixed(2)} 秒`:`差 ${improvement>=0?'+':''}${improvement} 分`}。`:'這次路線已成為下一局的參考。'} ${r.success?'':'結果未達目標，不會覆蓋較佳紀錄。'}</p><div class="result-grid"><div>最快合法圈<strong>${r.bestLap?fmt(r.bestLap):'—'}</strong></div><div>碰撞 / 回正<strong>${r.collisions} / ${r.resets}</strong></div><div>回正罰時<strong>+${r.penalty.toFixed(0)} s</strong></div></div>${tutorialList}${sectorRows?`<details><summary style="margin-top:16px;font-size:12px;cursor:pointer">檢視最後一圈扇區</summary>${sectorRows}</details>`:''}<p>${esc(resultNextStep(r))}</p>${medalCount()>oldMedals?`<p class="unlock">${result.ok?'新獎牌已保存 · 到塗裝工坊查看新外觀。':'本次已取得新獎牌 · 尚未保存，重新載入後可能遺失。'}</p>`:''}<p class="subtle">${esc(result.notice||'結算已保存至此瀏覽器。')}${result.ok&&race.mode==='time'&&r.success&&save.records?.[`${race.trackId}:time`]?.ghost?' 已保存的最佳合法圈可作為下次的無碰撞幽靈車。':''}</p>`);
  recordEvent('finish',{result:r});
}
const eventNode=$('#race-event'),eventText=new Text(),pulseHint=$('#pulse-hint');
const driftFill=$('#drift-fill'),driftPanel=$('.drift-panel');
const driftLevels=Array.from({length:41},(_,i)=>`scaleX(${i/40})`);
eventNode.append(eventText);
function clearRaceFeedback(){lastRaceEvent=0;raceEventUntil=0;eventText.data='';eventNode.className='';}
// Native HUD work is capped at 10 Hz; event/tutorial transitions flush immediately.
// Compare numeric displays before formatting, with nodes retained across races.
// All continuously changing displays use retained strings or digit nodes.
const speedLabels=Array.from({length:401},(_,i)=>String(i).padStart(3,'0'));
const meterWidths=Array.from({length:151},(_,i)=>i+'px');
const timeLabels=Array.from({length:3031},(_,i)=>fmt(i/10));
const comboLabels=Array.from({length:82},(_,i)=>`DRIFT / ×${(Math.floor(i/2)/10).toFixed(1)}${i%2?' · 尚未入袋':''}`);
const sectorLabels=Array.from({length:8},(_,i)=>i?`下一個檢查點 ${i} / 7`:'下一個：終點線');
const digits=Array.from({length:10},(_,i)=>String(i));
const speedMeter=$('#speed-meter'),reasonNode=$('#reason'),reasonText=new Text();
function digitNodes(parent,grouped){
  const nodes=[];
  for(let i=0;i<10;i++){
    const node=new Text();
    parent.prepend(node);nodes.push(node);
    if(grouped&&i%3===2){const separator=new Text();parent.prepend(separator);nodes.push(separator);}
  }
  return nodes;
}
function displayInteger(nodes,value,grouped){
  let index=0;
  for(let i=0;i<10;i++){
    const text=value||!i?digits[value%10]:'',node=nodes[index++];
    node.data=text;
    value=Math.floor(value/10);
    if(grouped&&i%3===2){const sep=nodes[index++],comma=value?',':'';sep.data=comma;}
  }
}
$('#score').replaceChildren();
const scoreNodes=digitNodes($('#score'),true),bankBox=document.createElement('span'),pendingBox=document.createElement('span');
const bankNodes=digitNodes(bankBox,false),pendingNodes=digitNodes(pendingBox,false);
const hudFields=new Map();
for(const id of ['speed','timer','hud-progress','combo','sector','route-cue','countdown']){
  const node=new Text();$('#'+id).replaceChildren(node);hudFields.set(id,node);
}
const progressLabels=['','',''];
const presentationCounts={hud:0,map:0,events:0};
const hudValues=new Float64Array(16);let progressPrefix='',reasonPrefix='',lastReason='',lastTutorial=-1,lastTutorialProgress=-1,lastTutorialState='',lastTurn='';
const tutorialLabels=Array.from({length:21},(_,i)=>({value:String(i/10),text:`當段乾淨漂移 ${(i/10).toFixed(1)} / 2.0 秒`}));
let tutorialStep=-1,demoHints=false,tutorialBar,tutorialState;
function resetPresentation(){
  pulseHint.hidden=!race.track.pads;
  pulseHint.textContent=race.mode==='time'?'40 km/h ↑　壓粉紅條紋加速':'40 km/h ↑　側滑過粉紅條紋 +60 分';
  tutorialStep=-1;hudValues.fill(NaN);timing[3]=0;lastReason='';lastTutorial=-1;lastTutorialProgress=-1;lastTutorialState='';lastTurn='';progressPrefix=tour?`巡迴 ${tour.stageIndex+1}/6 · `:'';reasonPrefix=race.mode==='drift'?`目標 ${race.track.medals.drift[2]} 分 · 已入袋 `:'';
  if(race.mode==='drift')reasonNode.replaceChildren(reasonPrefix,bankBox,' / 待入袋 ',pendingBox,' · ',reasonText);
  else reasonNode.replaceChildren(reasonText);
  for(let i=1;i<=2;i++)progressLabels[i]=progressPrefix+(race.mode==='time'?`第 ${i} / 2 圈`:race.mode==='tutorial'?'練習 · 不計最佳紀錄':'漂移挑戰 · 120 秒');
}
function hudText(id,text){const node=hudFields.get(id);node.data=text;}
function updateHUD(){
  presentationCounts.hud++;
  const n=raceNumbers,absoluteSpeed=Math.abs(n[N.speed]),speed=Math.round(absoluteSpeed*3.6),meter=Math.round(Math.min(150,absoluteSpeed*3));
  if(speed!==hudValues[0]){hudValues[0]=speed;hudText('speed',speedLabels[speed]);}
  if(meter!==hudValues[1]){hudValues[1]=meter;speedMeter.style.width=meterWidths[meter];}
  const time=Math.floor(Math.max(0,race.mode==='time'?n[N.elapsed]:n[N.timeRemaining])*10);
  if(time!==hudValues[2]){hudValues[2]=time;hudText('timer',timeLabels[time]);}
  const lap=Math.min(2,n[N.lap]);
  if(lap!==hudValues[3]){hudValues[3]=lap;hudText('hud-progress',progressLabels[lap]);}
  const score=Math.floor(n[N.score]+n[N.pendingScore]),combo=Math.round(n[N.combo]*10),pending=n[N.pendingScore]>0;
  if(score!==hudValues[4]){hudValues[4]=score;displayInteger(scoreNodes,score,true);}
  if(combo!==hudValues[5]||Number(pending)!==hudValues[6]){hudValues[5]=combo;hudValues[6]=Number(pending);hudText('combo',comboLabels[combo*2+Number(pending)]);
    driftFill.style.transform=driftLevels[pending?Math.min(combo,40):0];}
  const sliding=Number(race.drifting);
  if(sliding!==hudValues[11]){hudValues[11]=sliding;driftPanel.classList.toggle('sliding',!!sliding);}
  if(!pulseHint.hidden&&n[N.elapsed]>5)pulseHint.hidden=true;
  const banked=Math.floor(n[N.score]),unbanked=Math.floor(n[N.pendingScore]);
  if(lastReason!==race.reason||banked!==hudValues[7]||unbanked!==hudValues[8]){lastReason=race.reason;hudValues[7]=banked;hudValues[8]=unbanked;if(race.mode==='drift'){displayInteger(bankNodes,banked,false);displayInteger(pendingNodes,unbanked,false);}reasonText.data=race.reason;}
  if(n[N.nextCheckpoint]!==hudValues[9]){hudValues[9]=n[N.nextCheckpoint];hudText('sector',sectorLabels[n[N.nextCheckpoint]]);}
  hudSample[T.s]=n[N.s]+Math.max(25,absoluteSpeed*1.8);
  sampleTrackBufferAt(race.track,hudSample,T.s,hudSample);
  const remaining=n[N.countdown],bend=hudSample[T.curvature],turn=remaining>0?'W 油門 · A/D 轉向 · Space 漂移':Math.abs(bend)<.003?'↑ 直線加速':bend>0?'↖ 左彎 · 提早煞車':'↗ 右彎 · 提早煞車';
  const gate=n[N.nextCheckpoint],pads=race.track.pads;
  const toGate=pads&&gate?race.track.checkpoints[gate]-n[N.s]%race.track.length:Infinity;
  const cue=remaining<=0&&toGate>0&&toGate<85?(pads[gate]>0?'↖ 左側脈衝門':'↗ 右側脈衝門'):turn;
  if(cue!==lastTurn){lastTurn=cue;hudText('route-cue',cue);}
  const event=race.lastEvent;
  if(event&&event.id!==lastRaceEvent){
    presentationCounts.events++;lastRaceEvent=event.id;raceEventUntil=timing[23]+2500;
    eventText.data=event.type==='boost'?(race.mode==='time'?'脈衝門　+ BOOST':'脈衝漂移　+60 分 · 回穩入袋'):event.text;
    // Alternate keyframes so consecutive awards restart without a forced layout.
    eventNode.className=event.id%2?'show odd':'show';
    eventNode.classList.add(event.type);
    if(event.type==='boost')audio.tone(1320,.18,.11);
    else if(event.type==='checkpoint')audio.tone(880,.10,.08);
    else if(event.type==='lap')audio.tone(1100,.25,.12);
    else if(event.type==='drift-bank')audio.tone(660,.13,.09);
  }
  if(raceEventUntil&&timing[23]>=raceEventUntil){raceEventUntil=0;eventNode.className='';eventText.data='';}
  const countdown=remaining>0?Math.ceil(remaining):n[N.elapsed]<.7?-1:-2;if(countdown!==hudValues[10]){hudValues[10]=countdown;hudText('countdown',countdown===-1?'GO':countdown===-2?'':digits[countdown]);}
  if(race.mode==='tutorial'){
    const t=race.tutorial,cometDemo=race.carId==='comet'&&n[N.sensitivity]===1&&!input.touch;
    const step=Number(t.accelerate)+Number(t.entry)*2+Number(t.control)*4+Number(t.exit)*8+Number(t.recover)*16;
    const cleanSeconds=Math.max(0,n[N.cleanDriftTime]),progress=Math.floor(Math.min(2,cleanSeconds)*10)/10;
    const progressState=t.control?'✓ 兩秒任務已完成':race.drifting?'維持中':cleanSeconds>0?'等待側滑':'從入彎開始';
    if(step!==lastTutorial||progress!==lastTutorialProgress||progressState!==lastTutorialState){lastTutorial=step;lastTutorialProgress=progress;lastTutorialState=progressState;
    if(step!==tutorialStep||cometDemo!==demoHints){
      tutorialStep=step;demoHints=cometDemo;
    const hint=!t.accelerate?['01 / 油門',cometDemo?'COMET／中靈敏度：GO 後先按住 W 約 4 秒，準備第一個左彎。':'按住油門加速到 40 km/h 以上。觸控預設自動油門，先看前方彎道。']:
      !t.entry?['02 / 入彎',cometDemo?'GO 約 4 秒時，保持 W，加按 A＋Space 約 0.8 秒。':'維持油門，朝彎內按住方向＋手煞車，讓車尾滑出；依彎度調整持鍵時間。']:
      !t.control?['03 / 維持',cometDemo?'A 合計按約 0.8 秒後放開；續按 W＋Space，等下方進度達 2.0 秒。':'車頭轉入彎後放鬆方向，維持油門與手煞車；看下方進度，側滑不足再補方向。']:
      !t.exit?['04 / 出彎',cometDemo?'維持已達標：放開 W／Space，按 S 約 0.8 秒後放開，讓車身回穩。':'放開手煞車並收油，必要時輕煞或反打；車身回穩後分數入袋。']:
      !t.recover?['05 / 回正','按 R（觸控：回正）回到合法點，會增加 2 秒並清連段。']:
      ['全部步驟已完成','巡迴技巧：超過 40 km/h 壓粉紅條紋加速，漂移過線待入袋 +60。按「完成學堂」保存進度。'];
      const completed=Number(t.accelerate)+Number(t.entry)+Number(t.control)+Number(t.exit)+Number(t.recover);
      $('#finish-school').hidden=completed!==5;
      $('#tutorial-hint').innerHTML=`<b>${hint[0]}</b>${hint[1]}<br><span role="progressbar" aria-label="當段乾淨漂移秒數" aria-valuemin="0" aria-valuemax="2"></span> · <span class="step-state"></span><br><span class="subtle">${completed} / 5 完成 · 回正會清除當段進度</span>`;
      tutorialBar=$('#tutorial-hint [role=progressbar]');tutorialState=$('#tutorial-hint .step-state');
    }
    const label=tutorialLabels[Math.round(progress*10)];
    tutorialBar.setAttribute('aria-valuenow',label.value);tutorialBar.textContent=label.text;tutorialState.textContent=progressState;
    }
  }
  drawMap();
}
let minimapCache=null;
function drawMap(){
  presentationCounts.map++;
  const c=minimapCache?.canvas||$('#minimap'),t=race.track,pts=t.points;
  if(!minimapCache){const route=document.createElement('canvas'),legend=document.createElement('canvas');minimapCache={bounds:new Float64Array(3),canvas:c,context:c.getContext('2d'),route,routeContext:route.getContext('2d'),legend,legendContext:legend.getContext('2d')};}
  const cache=minimapCache,bounds=cache.bounds;
  if(cache.track!==t||cache.points!==pts||cache.width!==c.width||cache.height!==c.height){
    cache.track=t;cache.points=pts;cache.width=c.width;cache.height=c.height;
    for(const layer of [cache.route,cache.legend]){if(layer.width!==c.width)layer.width=c.width;if(layer.height!==c.height)layer.height=c.height;layer.getContext('2d').clearRect(0,0,c.width,c.height);}
    const xs=pts.map(p=>p.x),zs=pts.map(p=>p.z);bounds[0]=Math.min(...xs);bounds[1]=Math.min(...zs);bounds[2]=Math.min(145/(Math.max(...xs)-bounds[0]),115/(Math.max(...zs)-bounds[1]));
    const route=cache.routeContext;route.lineWidth=3;route.strokeStyle='#5d7687';route.beginPath();
    for(let i=0;i<pts.length;i+=8){
      const p=pts[i],x=17+(p.x-bounds[0])*bounds[2],y=17+(p.z-bounds[1])*bounds[2];
      if(i===0)route.moveTo(x,y);else route.lineTo(x,y);
    }
    route.closePath();route.stroke();
    // 圖例改為相鄰DOM文字，避免canvas縮字；透明legend層與其餘地圖繪製契約保留。
  }
  const ctx=cache.context;
  ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(cache.route,0,0);
  mapSample[T.s]=t.checkpoints[raceNumbers[N.nextCheckpoint]];const cp=sampleTrackBufferAt(t,mapSample,T.s,mapSample);ctx.fillStyle='#ffd77e';ctx.fillRect(14+(cp[T.x]-bounds[0])*bounds[2],14+(cp[T.z]-bounds[1])*bounds[2],6,6);
  ctx.fillStyle='#b5ffd9';ctx.beginPath();ctx.arc(17+(raceNumbers[N.x]-bounds[0])*bounds[2],17+(raceNumbers[N.z]-bounds[1])*bounds[2],4,0,Math.PI*2);ctx.fill();
  // Keep the original route -> checkpoint/car -> legend paint order, including off-road markers.
  ctx.drawImage(cache.legend,0,0);
}
function download(data,name){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('#track-options').addEventListener('click',e=>{const b=e.target.closest('[data-track]');if(!b)return;trackId=b.dataset.track;commitSettings({trackId});refreshMenu();showPreview();audio.click();});
$('#car-options').addEventListener('click',e=>{const b=e.target.closest('[data-car]');if(!b)return;carId=b.dataset.car;commitSettings({carId});refreshMenu();showPreview();audio.click();});
$('#mode-options').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b)return;mode=b.dataset.mode;commitSettings({mode});refreshMenu();audio.click();});
$('#finish-school').onclick=()=>{if(phase==='running'&&finishTutorial(race))finishRace();};
$('#continue-race').onclick=continueRace;
$('#launch').onclick=()=>{tour=null;startRace();};$('#tour-launch').onclick=()=>newTour();$('#tutorial-button').onclick=()=>startSchool();$('#customize-button').onclick=customize;
$('#settings-button').onclick=()=>{if(!contextLost)showSettings();};$('#help-button').onclick=()=>{if(!contextLost)help();};$('#pause-button').onclick=()=>pauseRace();$('#touch-reset').onclick=recover;
$('#close-modal').onclick=()=>{if(phase==='paused')resumeRace();else closeModal();};
// Keep keyboard traversal inside the active dialog, including Chrome's browser-UI boundary.
$('#modal').addEventListener('keydown',e=>{
  if(e.key!=='Tab')return;
  const targets=Array.from($('#modal').querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),summary,a[href],[tabindex="0"]')).filter(el=>el.getClientRects().length);
  const first=targets[0],last=targets.at(-1),active=document.activeElement;
  if(e.shiftKey&&(active===first||active===$('#modal'))){e.preventDefault();last?.focus();}
  else if(!e.shiftKey&&(active===last||active===$('#modal'))){e.preventDefault();first?.focus();}
});
$('#modal').addEventListener('cancel',e=>{e.preventDefault();if(contextLost||phase==='result')return;if(phase==='paused')resumeRace();else closeModal();});
$('#modal-content').addEventListener('input',e=>{const key=e.target.dataset.setting;if(!key)return;const value=e.target.type==='checkbox'?e.target.checked:e.target.tagName==='SELECT'?e.target.value:Number(e.target.value);const patch=key==='sensitivity'?{sensitivity:Number(value),sensitivityByCar:{...settings.sensitivityByCar,[carId]:Number(value)}}:{[key]:value};commitSettings(patch);if(key==='sensitivity'&&race)race.sensitivity=Number(value);});
$('#modal-content').addEventListener('click',e=>{
  flushResult();
  if(contextLost)return;
  const b=e.target.closest('button');if(!b)return;audio.unlock();audio.click();
  if(b.dataset.color||b.dataset.decal){const key=b.dataset.color?'color':'decal',id=b.dataset[key];commitSettings({[key==='color'?'colorId':'decalId']:id});showPreview();customize();$(`[data-${key}="${CSS.escape(id)}"]:not(:disabled)`)?.focus({preventScroll:true});return;}
  switch(b.dataset.action){case'resume':resumeRace();break;case'close':if(phase==='paused')resumeRace();else closeModal();break;case'tour-start':tour.status='running';trackId=TOUR_STAGES[tour.stageIndex].trackId;startRace(TOUR_STAGES[tour.stageIndex].mode);checkpointSession();break;case'tour-next':tourReward='';advanceStage(tour);showTourStage();break;case'tour-retry':retryStage(tour);showTourStage();break;case'tour-again':newTour(tour.seed);break;case'retry':if(tour){retryStage(tour);showTourStage();}else startRace(race?.mode||mode);break;case'garage':menu();break;case'tutorial':startSchool();break;case'export':download({gameId:'neon-drift',buildId:BUILD,physicsVersion:PHYSICS_VERSION,save},'neon-drift-local-save.json');toast('紀錄已匯出；尚未傳送到任何服務。');break;case'show-diagnostics':$('#diagnostics-json').hidden=false;$('#diagnostics-json').textContent=JSON.stringify(diagnosticsSummary(),null,2);break;case'export-diagnostics':download(diagnostics(),'neon-drift-diagnostics.json');break;case'confirm-reset':openModal('確定清除本機紀錄？','<p>這會刪除所有未完成比賽、設定、教學進度、本機最佳成績、幽靈車與已解鎖外觀。可先返回設定匯出。此操作無法復原。</p><div class="modal-buttons"><button data-action="settings">保留紀錄</button><button data-action="delete-save">清除所有本機紀錄</button></div>','confirm');break;case'settings':showSettings();break;case'delete-save':deleteAllLocalProgress();break;}
});
addEventListener('blur',()=>{if(phase==='running')pauseRace(true,'window-blur');else{input.clear();audio.pause();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){flushResult();if(phase==='running')pauseRace(true,'document-hidden');else{input.clear();audio.pause();}}});
addEventListener('resize',()=>renderer?.resize());
addEventListener('pagehide',()=>{flushResult();if(phase==='running'||phase==='paused')checkpointSession();audio.pause();});
$('#world').addEventListener('webglcontextlost',e=>{e.preventDefault();flushResult();if(phase==='result'&&$('#modal').open)contextResultModal={title:$('#modal-title').textContent,content:$('#modal-content').innerHTML,kind:modalKind};contextLost=true;input.setEnabled(false);audio.pause();pauseRace(false,'webgl-context-lost');openModal('顯示裝置暫時中斷',`<p>${esc(phase==='paused'?checkpointCopy(lastCheckpointResult):'顯示裝置恢復後可繼續操作。')}</p><div class="modal-buttons"><button id="reload-context">重新載入</button></div>`,'error');if(phase==='paused'&&lastCheckpointResult.kind==='failed')toast(checkpointCopy(lastCheckpointResult));$('#reload-context').onclick=()=>location.reload();recordEvent('context-lost');});
$('#world').addEventListener('webglcontextrestored',()=>{contextLost=false;renderer.resetAutoQuality();renderer.setRace(race.track,car(),COLORS.find(c=>c.id===settings.colorId)||COLORS[0],settings.decalId||'none');previousFrame=performance.now();recordEvent('context-restored');if(phase==='paused')showPause();else if(phase==='result'&&contextResultModal){const previous=contextResultModal;contextResultModal=null;openModal(previous.title,previous.content,previous.kind);}else closeModal();});
function tutorialChanged(){if(race.mode!=='tutorial')return false;const t=race.tutorial;return Number(t.accelerate)+Number(t.entry)*2+Number(t.control)*4+Number(t.exit)*8+Number(t.recover)*16!==lastTutorial;}
// Physics retains only its sub-tick remainder. Discard excess wall time
// before adding to that accumulator, even on a long foreground stall.
const MAX_STEPS_PER_FRAME=12;
const MAX_SIMULATION_DT=MAX_STEPS_PER_FRAME*FIXED_DT;
function updateSimulation(){
      if(profileActive)readClock(timing,18);
      if(timing[10]>2&&renderer.pauseAfterGap()){const rs=renderer.summary,gap={ms:timing[10]*1000,countdown:raceNumbers[N.countdown],elapsed:raceNumbers[N.elapsed],visibility:document.visibilityState,hasFocus:document.hasFocus(),renderer:{adapter:rs.adapter,quality:rs.quality,drawingBufferSize:rs.drawingBufferSize,resizeCount:rs.resizeCount,renderSubmitMs:rs.renderSubmitMs,renderSubmitMaxMs:rs.renderSubmitMaxMs},at:Date.now()};frameGaps.push(gap);if(frameGaps.length>60)frameGaps.shift();pauseRace(true,'frame-gap',{frameGapMs:gap.ms});toast('畫面停頓超過 2 秒，比賽已自動暫停。可降低畫質後繼續。');}
      else{
        timing[19]=Math.min(timing[10],MAX_SIMULATION_DT);
        stepRaceFrom(race,input.controls,timing,19);
      }
      if(profileActive){readClock(timing,21);timing[13]=timing[21]-timing[18];}
      if(phase==='running'&&timing[10]>0&&raceNumbers[N.countdown]<=0){timing[0]=timing[10]*1000;frameSamples.pushFrom(timing,0);runFrames++;}
      if(phase==='running'&&raceNumbers[N.elapsed]-lastSessionAttempt>=5){const checkpoint=checkpointSession();if(checkpoint.kind==='failed')toast('本場進度暫存失敗；已結算紀錄不受影響。');}
      if(race.finished){if(profileActive)readClock(timing,18);finishRace();if(profileActive){readClock(timing,21);timing[17]=timing[21]-timing[18];}}
}
function updatePresentation(){const now=timing[23];
    if(profileActive)readClock(timing,18);audio.update(race,phase==='running'&&raceNumbers[N.countdown]===0,raceNumbers);if(profileActive){readClock(timing,21);timing[15]=timing[21]-timing[18];}
    if(phase!=='menu'&&phase!=='result'&&(hudDirty||Number(race.drifting)!==hudValues[11]||race.lastEvent?.id!==lastRaceEvent||tutorialChanged()||now-timing[3]>=100)){if(profileActive)readClock(timing,18);updateHUD();timing[3]=now;hudDirty=false;if(profileActive){readClock(timing,21);timing[16]=timing[21]-timing[18];}}
    race.preview=phase==='menu';renderContext.phase=phase;renderContext.frameSeq=frameSeq;renderContext.numbers=raceNumbers;
    if(profileActive)readClock(timing,18);renderer.render(race,phase==='menu'||!race.ghost?null:getGhostPoseFrom(race.ghost,raceNumbers,N.ghostTime),timing,11,renderContext);if(profileActive){readClock(timing,21);timing[14]=timing[21]-timing[18];}
}
function frame(now){
  timing[23]=now;
  // Auto needs live cost even when the optional CPU history is disabled.
  const measure=diagnosticsEnabled||!settings.quality||settings.quality==='auto';
  if(measure)readClock(timing,8);
  input.pollGamepad();if(profileActive){readClock(timing,21);timing[9]=timing[21]-timing[8];}
  const phaseAtStart=phase;const delta=Math.max(0,(now-previousFrame)/1000);
  timing[10]=delta;timing[11]=Math.min(delta,.1);
  if(profileActive){
    timing[12]=Number.isNaN(timing[4])?0:Math.max(0,timing[8]-timing[4]);
    timing[13]=timing[14]=timing[15]=timing[16]=timing[17]=0;
  }
  previousFrame=now;frameSeq++;
  if(renderer&&race&&!contextLost){
    if(phase==='running')updateSimulation();
    updatePresentation();
  }
  if(measure)readClock(timing,20);
  if(phaseAtStart==='running'){
    if(measure){
      const submit=rendererTiming[R.submitMs],duration=timing[20]-timing[8];
      const cost=duration-(Number.isNaN(submit)?0:submit)-(profilingEnabled?rendererTiming[R.gpuPollMs]:0);
      timing[1]=cost;timing[24]=duration;
      if(diagnosticsEnabled){
        updateSamples.pushFrom(timing,1);
        updateCpu.count++;timing[5]+=cost;timing[6]=Math.max(timing[6],cost);
      }
    }
    renderer.recordUpdateCostFrom(timing,1,23,24,10);
  }
  if(profileActive)readClock(timing,20);
  if(profileActive&&phaseAtStart==='running'){
    profileRow[0]=frameSeq;profileRow[1]=timing[23];profileRow[2]=timing[10]*1000;profileRow[3]=Math.max(0,timing[8]-timing[23]);profileRow[4]=timing[13];profileRow[5]=timing[14];profileRow[6]=timing[15];profileRow[7]=timing[16];profileRow[8]=timing[17];profileRow[9]=timing[20]-timing[8];profileRow[10]=timing[12];profileRow[11]=raceNumbers?.[N.elapsed]||0;profileRow[12]=FRAME_PHASE[phaseAtStart];profiler.record(profileRow);
    if(race?.finished){profileEndedAt=timing[20];observedRun.end=profileEndedAt;profileCompleted=true;profileActive=false;}
  }
  if(profilingEnabled)readClock(timing,4);requestAnimationFrame(frame);
}
try{renderer=createRenderer($('#world'),{...settings,profilingEnabled,diagnosticsEnabled});rendererTiming=renderer.getTimingNumericView();applySettings();refreshMenu();showPreview();$('#boot').hidden=true;$('#garage').hidden=false;$('#build-label').textContent=`${VERSION} / ${BUILD.split('-').at(-1)}`;bridge.ready();if(save.notice)toast(save.notice);previousFrame=performance.now();requestAnimationFrame(frame);}
catch(error){$('#boot').innerHTML='<b>無法啟動 3D 街道</b><span>需要支援 WebGL 2 的瀏覽器。請開啟硬體加速或重新載入。</span><button id="retry-load">重新載入</button>';$('#retry-load').onclick=()=>location.reload();bridge.error(error.message);console.error(error);}
// Read-only diagnostics: supports reproducible review without granting game-state mutation.
Object.defineProperty(window,'neonDrift',{value:Object.freeze({snapshot:(options={})=>({tour:tour?structuredClone(tour):null,layoutId:race?.layoutId,seed:race?.seed,buildId:BUILD,version:VERSION,phase,mode:race?.mode,trackId,carId,elapsed:race?.elapsed,s:race?.s,speed:race?.speed,lateral:race?.lateral,lap:race?.lap,checkpoint:race?.nextCheckpoint,lastEventType:race?.lastEvent?.type,lastEventTime:race?.lastEvent?.time,score:race?.score,pendingScore:race?.pendingScore,drifting:race?.drifting,result:race?.result,tutorial:race?.tutorial,yaw:race?.yaw,velocityYaw:race?.velocityYaw,steer:race?.steer,countdown:race?.countdown,collisions:race?.collisions,timeRemaining:race?.timeRemaining,renderer:options.renderer===false?undefined:renderer?.summary,audio:audio.status,resumable:!!pendingSession,storageNotice:save.notice}),performance:()=>({buildId:BUILD,nativeClockReads:clockReadCount(),presentationCounts:{...presentationCounts},frames:frameSamples.snapshot(),count:runFrames,updateCpu:{...updateCpu,p95:percentile(updateSamples.snapshot(),.95)},updateSamples:updateSamples.snapshot(),renderer:renderer?.stats}),events:()=>structuredClone(events)})});

function newTour(seed){
  tourReward='';
  try{const raw=$('#tour-seed').value;if(seed===undefined)seed=raw===''?crypto.getRandomValues(new Uint32Array(1))[0]:Number(raw);tour=createTour(seed,carId);$('#tour-seed').value=seed;showTourStage();}catch(e){toast(e.message);$('#tour-seed').focus();}
}
function tourButtons(){
  const done=tour.status==='complete';
  const actions=done?'<button class="primary" data-action="tour-again">重跑此種子</button>':tour.status==='between'?'<button class="primary" data-action="tour-next">下一關</button>':tour.status==='failed'?'<button class="primary" data-action="tour-retry">重試本關</button>':'<button class="primary" data-action="tour-start">準備好了 · 開始本關</button>';
  return `<div class="modal-buttons">${actions}<button data-action="garage">${done?'返回車庫':'放棄巡迴並回車庫'}</button></div>`;
}
function showTourStage(completing=false){
  phase='result';input.setEnabled(false);if(tour.status==='intro')audio.pause();$('#garage').hidden=true;
  const stage=TOUR_STAGES[tour.stageIndex],t=resolveTourTrack(stage.trackId,tour.seed,tour.version),last=tour.results.at(-1),done=tour.status==='complete',summary=tourSummary(tour);
  const goal=stage.mode==='time'?`${t.timeLimit??300} 秒內完成兩圈。`:`120 秒內入袋至少 ${t.medals.drift[2]} 分。`;
  const padHint=t.pads?'粉紅脈衝門：時速超過 40 km/h，'+(stage.mode==='time'?'壓線加速，彎前留意煞車。':'側滑壓線，待入袋 +60 分。'):'';
  const best=save.tourBests[summary.signature];
  const bestLine=best?`<p class="tour-best">此路線組合最佳駕駛時間 ${fmt(best.activeSeconds)} · 該次總分 ${best.score} · 種子 ${best.seed}</p>`:'';
  const title=done?'午夜巡迴完成':tour.status==='failed'?'本關目標未達':tour.status==='between'?'本關完成':`巡迴 ${tour.stageIndex+1}/6 · ${t.name}`;
  const details=`<p>種子 ${tour.seed} · ${t.layoutId.includes('mirrored')?'鏡像路線':'原向路線'} · ${tour.carId.toUpperCase()}</p><p>${done?`六關總駕駛時間 ${fmt(summary.activeSeconds)} · 總分 ${summary.score} · 碰撞 ${summary.collisions}<br>獎牌 ${summary.medals.join(' / ')}`:goal+stage.hint+padHint}</p><p>${tour.status==='failed'?race?.reason||'重新調整路線再試一次。':last?`已完成 ${tour.results.length}/6 關 · 駕駛時間 ${fmt(tour.activeSeconds)} · 最近獎牌 ${last.medal} · ${fmt(last.activeSeconds)} · ${last.score} 分 · 碰撞 ${last.collisions}`:'三個街區，六次考驗；先練煞車與路線，再學連段入袋。'}</p>${bestLine}${save.notice?`<p class="subtle">${esc(save.notice)}</p>`:''}${tourReward?`<p class="unlock">${esc(tourReward)}</p>`:''}`;
  if(completing)appendResultDetails(details);
  else openModal(title,details+tourButtons(),'result');
  if(!saveSession(null,undefined,tour))toast('巡迴暫存失敗；離開前請檢查儲存空間。');
}

function percentile(values,p){values.sort((a,b)=>a-b);return values.length?values[Math.floor((values.length-1)*p)]:0;}

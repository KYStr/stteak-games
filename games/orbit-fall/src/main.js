import * as THREE from './vendor/three.module.js';
import {getCampaign,signals,endings,challenges} from './content.js';
import {resolveRepair,freshSeed,challengeRecordKey} from './run-variants.js';
let {rooms,roomById,puzzles,decks}=getCampaign();let activePuzzle=null,requiredCount=0;
import {createRun,enableRunCounters,enterRoom,grantTool,advanceRun,damage,setPaused,solvePuzzle,collectSignal,getProgress,finishEnding,continueRun,respawn,resetPuzzle,storeSnapshot,startChallenge,recordChallenge} from './rules.js';
import {loadRun,saveRun} from './storage.js';
import {initializeSettings} from './settings.js';
import {initializePhysics,PhysicsRoom} from './physics.js';
import {StationView} from './scene.js';
import {loadAssetLibrary} from './models.js';
import {AudioEngine} from './audio.js';
import {createBridge} from './bridge.js';
import {operatePressure} from './pressure.js';
import {traceOptics} from './optics.js';
import {arcPhase,hazardContactData} from './hazards.js';
import {createMeasurementPanel} from './measurement.js';
import {createPlayerBackupUI} from './player-backup-ui.js'; // 正式故事備份UI，無QA入口或遠端上傳。

export const BUILD_ID='orbit-fall-0024'; // Final-round interlocks, isolated optics and cost fixes.
let storyBackup=null; // 提交鎖由玩家備份層持有，所有舊run入口先核鎖。
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const timeText=n=>`${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,'0')}`;
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
let {settings,storage}=initializeSettings(()=>localStorage,motionPreference.matches);
motionPreference.addEventListener('change',e=>{
  settings.reducedMotion=e.matches;
  if($('reduced'))$('reduced').checked=e.matches;
  view?.resize();
});
let hintFocus=null;
const menuPath=[];
const focusable='button:enabled,input:enabled,select:enabled,a[href]';
function focusPanel(kind,opener){
 if(modal!==kind)return;
 const root=$('panel'), target=opener&&root.querySelector(opener);
 (target&&!target.disabled?target:root.querySelector(focusable)||root).focus({preventScroll:true});
 if(opener||document.activeElement.getBoundingClientRect().top>root.getBoundingClientRect().bottom)document.activeElement.scrollIntoView({block:'nearest'});
}
let challengeSaved=loadRun(storage,'challenge');
let modelReport;
let saved=loadRun(storage),run=saved.run||createRun('story'),storyRun=run,view,physics,audio,ready=false,started=false,modal='start',state={angles:[],sequence:[],hold:0},frameSamples=new Float64Array(54000),sampleCursor=0;
const frameClock=new Float64Array(9);
// A hidden toast has no pending deadline. Touch the DOM once per expiry.
frameClock[0]=Infinity;
const movement={x:0,y:0,z:0,brake:false,thrusting:false},zeroInput=Object.freeze({x:0,y:0,z:0,brake:false,thrusting:false});
const forwardScratch=new THREE.Vector3(),rightScratch=new THREE.Vector3(),moveScratch=new THREE.Vector3(),upAxis=new THREE.Vector3(0,1,0),tickResult={steps:0,low25:false,low10:false,failed:false,reason:null},physicsOptions={assist:true,hazard:null};
const activePointers=new Map();const longGaps=[],updateSamples=new Float64Array(54000);let simulationSteps=0,totalActiveFrames=0;
function capturePointer(element,id){element.setPointerCapture(id);activePointers.set(id,element)}
addEventListener('pointerup',e=>activePointers.delete(e.pointerId));addEventListener('pointercancel',e=>activePointers.delete(e.pointerId));
const keys=new Set(),holds=new Set(),brakes=new Set();
const brakeButtons=[...document.querySelectorAll('[data-action="brake"],[data-hold="brake"]')];
function syncBrake(){const active=keys.has(' ')||brakes.size>0;for(const b of brakeButtons)b.setAttribute('aria-pressed',String(active))}
function brakeStart(source){if(modal||!started||run.status!=='running')return;brakes.add(source);syncBrake();audio.unlock().catch(()=>{});audio.play('brake')}let joy={x:0,y:0};
const saveFailures=new Map();
const bridge=createBridge({start:()=>start(),pause:()=>pause(),resume:()=>resume(),restart:()=>checkpointRestart()});
function clearInput(){drag=null;for(const [id,element] of activePointers){if(element.hasPointerCapture(id))element.releasePointerCapture(id)}activePointers.clear();keys.clear();holds.clear();brakes.clear();syncBrake();joy={x:0,y:0};const knob=$('joystick').firstElementChild;knob.style.transform='';}
function toast(text,seconds=4){$('toast').textContent=text;$('toast').classList.add('visible');frameClock[0]=performance.now()+seconds*1000;}
function reportSave(result,slot){if(result.ok)saveFailures.delete(slot);else saveFailures.set(slot,result.message||'本機儲存失敗。');const status=$('save-status');status.hidden=saveFailures.size===0;status.textContent=saveFailures.size?`${[...saveFailures.keys()].map(key=>({story:'故事進度',challenge:'挑戰進度',settings:'設定'}[key])).join('、')}尚未保存。${[...new Set(saveFailures.values())].join(' ')}`:'';return result}
function applyVolume(){
 audio?.setVolumes(settings.muted?0:settings.music,settings.muted?0:settings.sfx);
}
function savePrefs(){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */try{storage.setItem('stteak:orbit-fall:settings',JSON.stringify(settings));reportSave({ok:true},'settings')}catch{reportSave({ok:false,message:'設定無法寫入本機；目前分頁仍會套用。'},'settings')}applyVolume();view?.resize()}
function persist(){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return {ok:false,reason:'backup-commit-locked'};/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */if(physics)storeSnapshot(run,run.roomId,{...physics.snapshot(),angles:state.angles,sequence:state.sequence,phaseIndex:state.phaseIndex,activeObjectId:activePuzzle?.activeObjectId,route:state.route,bypass:state.bypass,railIndex:state.railIndex,circuitPowered:state.circuitPowered});const slot=run.challengeId?'challenge':'story';return reportSave(saveRun(storage,run,slot),slot)}
function freeze(){frameClock[3]=0;view?.quality.reset();if(started&&ready&&run.status==='running')persist();clearInput();setPaused(run,true);audio?.setPaused(true);bridge.state('paused')}
function panel(kind,html,wide=false){const active=document.activeElement;
 if(!modal){hintFocus=active.closest('button')||$('world');menuPath.length=0}
 const parent=menuPath.at(-1);
 let opener=null;
 if(parent?.kind===kind)opener=menuPath.pop().selector;
 else if(modal&&kind!==modal&&$('panel').contains(active)){
   menuPath.push({kind:modal,selector:active.id?'#'+CSS.escape(active.id):null});
 }
 if(kind==='start')menuPath.length=0;
 modal=kind;freeze();$('overlay').dataset.screen=kind;$('overlay').hidden=false;for(const el of document.querySelectorAll('.hud,.controls,#touch-controls,#world,.objective'))el.inert=true;$('panel').className=`panel ${kind}-panel${wide?' wide':''}`;$('panel').innerHTML=html;$('panel').tabIndex=-1;
 $('panel').scrollTop=0;
 requestAnimationFrame(()=>focusPanel(kind,opener))}
function closePanel(){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */if(view?.contextLost)return;frameClock[4]=performance.now();modal=null;menuPath.length=0;if(view.title)view.frameTitle(false);for(const el of document.querySelectorAll('.hud,.controls,#touch-controls,#world,.objective'))el.inert=false;$('overlay').hidden=true;$('panel').replaceChildren();clearInput();setPaused(run,false);audio?.setPaused(false);audio?.unlock().catch(()=>{});bridge.state('running');(hintFocus?.isConnected&&!hintFocus.inert?hintFocus:$('world')).focus();hintFocus=null}
function settingsHtml(){return `<div class="settings"><label>音樂 <input type="range" id="music" min="0" max="1" step="0.05" value="${settings.music}" aria-label="音樂音量"></label><label>音效 <input type="range" id="sfx" min="0" max="1" step="0.05" value="${settings.sfx}" aria-label="音效音量"></label><label><input type="checkbox" id="muted" ${settings.muted?'checked':''}>全部靜音</label><label><input type="checkbox" id="assist" ${settings.assist?'checked':''}>高度輔助（停止上下推進時減速）</label><label><input type="checkbox" id="reduced" ${settings.reducedMotion?'checked':''}>減少鏡頭與裝飾動態</label><label>畫質 <select id="quality">${[['auto','自動'],['high','高'],['mid','中'],['low','低']].map(([value,label])=>`<option value="${value}" ${settings.quality===value?'selected':''}>${label}</option>`).join('')}</select></label><label><input type="checkbox" id="low" ${settings.quality==='low'?'checked':''}>節能捷徑（低畫質，取消回到自動）</label><label><input type="checkbox" id="directHints" ${settings.directHints?'checked':''}>直接顯示解答提示</label><small id="buffer-size" role="status">目前繪圖緩衝：${view?.canvas.width||0} × ${view?.canvas.height||0}（${Math.round((view?.renderer.getPixelRatio()||1)*100)}%）</small></div>`}
function bindSettings(){for(const id of ['music','sfx','muted','assist','reduced','quality','low','directHints'])$(id)?.addEventListener('input',e=>{if(id==='music'||id==='sfx')settings[id]=Number(e.target.value);else if(id==='low'||id==='quality'){
  settings.quality=id==='quality'?e.target.value:(e.target.checked?'low':'auto');
  $('quality').value=settings.quality;
  $('low').checked=settings.quality==='low';
 }else settings[id==='reduced'?'reducedMotion':id]=e.target.checked;savePrefs();if($('buffer-size')&&view)$('buffer-size').textContent=`目前繪圖緩衝：${view.canvas.width} × ${view.canvas.height}（${Math.round(view.renderer.getPixelRatio()*100)}%）`})}
function startScreen(){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */view.frameTitle(true);panel('start',`<span class="eyebrow">一座等待你喚醒的太空站</span><h2>失落軌道<br><span style="color:#b9cfd7;font-size:.52em;letter-spacing:6px">ORBIT / FALL</span></h2><div class="mission-strip"><span>01 / 探索</span><span>02 / 修復</span><span>03 / 返航</span></div><p class="lead">推進一小步。讓慣性帶你前行。<br>在空氣耗盡以前，重新接通回家的路。</p><p>修復 18 部設備，到能源終端決定訊號的去向。氧氣或艙服歸零時，從安全氣閘重新出發。</p>${saved.message?`<p class="warning">${esc(saved.message)}</p>`:''}<div class="actions">${saved.run?'<button class="primary" id="continue">繼續旅程</button>':''}${challengeSaved.run&&storyRun.endings.length&&challengeSaved.run.status!=='completed'?'<button id="challenge-continue">繼續維修挑戰</button>':''}<button id="story" ${!saved.run?'class="primary"':''}>故事探索 · 充足氧氣</button><button id="standard">標準維修 · 氧氣壓力</button><button id="instructions">飛行教學與操作</button><button id="preferences">設定</button><button id="story-backup">故事模式備份與還原</button></div><p class="meta">三個甲板 · 十八項修復 · 兩個結局<br>依你的步調探索、閱讀與維修。自動保存於此瀏覽器。</p>`);$('challenge-continue')?.addEventListener('click',()=>{run=challengeSaved.run;started=true;loadRoom();audio.unlock();if(run.status==='failed')failureScreen();else closePanel()});$('continue')?.addEventListener('click',()=>start());$('story').onclick=()=>newJourney('story');$('standard').onclick=()=>newJourney('standard');$('preferences').onclick=()=>{panel('preferences',`<span class="eyebrow">飛行偏好</span><h2>準備你的旅程</h2>${settingsHtml()}<div class="actions"><button id="preferences-back" class="primary">返回</button></div>`);bindSettings();$('preferences-back').onclick=startScreen};$('instructions').onclick=()=>help();$('story-backup').onclick=()=>storyBackup.open()} // 開始畫面的可見版本與本次候選中繼資料保持一致。
function newJourney(mode){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */if(saved.run&&saved.run.elapsed>1){panel('confirm',`<span class="eyebrow">新的出發</span><h2>重新開始旅程？</h2><p>這會以新的${mode==='story'?'故事探索':'標準維修'}旅程取代本機故事進度。音量與畫質設定會保留。</p><div class="actions"><button id="confirm-new" class="primary">開始新旅程</button><button id="cancel-new">返回</button></div>`);$('confirm-new').onclick=()=>beginFresh(mode);$('cancel-new').onclick=startScreen}else beginFresh(mode)}
function beginFresh(mode){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */run=createRun(mode);storyRun=run;started=true;loadRoom();closePanel();audio.unlock();persist();toast('短推進，再煞停。暫停選單可略過或重開教學。',8)}
function start(){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */if(!ready)return;if(!started){started=true;loadRoom()}audio.unlock();if(run.status==='completed'){resultScreen();return}if(run.status==='failed'){failureScreen();return}closePanel()}
function returnTitle(){
 persist();
 saved=loadRun(storage);
 challengeSaved=loadRun(storage,'challenge');
 if(saved.run)storyRun=saved.run;
 run=storyRun;
 started=false;
 hintFocus=null;
 view.mode='fixed';
 view.yaw=0;
 frameClock[0]=Infinity;$('toast').classList.remove('visible');
 loadRoom();
 startScreen();
}
function pause(){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */if(!ready)return;if(!started){startScreen();return}if(run.status==='failed'){failureScreen();return}if(run.status==='completed'){resultScreen();return}panel('pause',`<span class="eyebrow">艙外時間已凍結</span><h2>暫停維修</h2><p>氧氣、危險與挑戰計時均已暫停。你可以調整設定、查看操作，或回到最近安全氣閘。</p><div class="actions"><button id="resume" class="primary">繼續</button><button id="help">飛行教學與操作</button>${run.challengeId?'':'<button id="guide-toggle">'+(guideText()?'略過教學':'重開教學')+'</button>'}<button id="map">航行圖</button><button id="checkpoint">返回安全氣閘</button><button id="local-reset">重設本房謎題</button><button id="save-now">保存進度</button><button id="story-backup">匯出故事備份</button><button id="title-back">返回標題</button></div>${settingsHtml()}<p class="meta">每 20 秒、換艙與暫停時自動保存</p>`);$('save-now').onclick=()=>{const result=persist();toast(result.ok?'進度已保存。':'進度尚未保存，請保留此分頁。')};$('title-back').onclick=returnTitle;$('resume').onclick=resume;$('help').onclick=help;
 $('guide-toggle')?.addEventListener('click',()=>{
   run.tutorial=guideText()?['skipped']:[];
   persist();updateHud();resume();
 });$('map').onclick=mapScreen;$('checkpoint').onclick=checkpointRestart;$('local-reset').onclick=resetLocal;$('story-backup').onclick=()=>storyBackup.open();bindSettings()}
function resume(){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */if(!ready||!started)return start();if(run.status!=='running')return;closePanel()}
function checkpointRestart(){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */if(!ready)return;started=true;if(run.challengeId){launchChallenge(run.challengeId);return}respawn(run,'recovery');loadRoom();closePanel();persist();toast('已回到安全氣閘。永久修復與訊號保留。')}
function help(){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */const fromPause=modal==='pause',wasStarted=started,endingRoom=rooms.find(room=>room.endingTerminal);panel('help',`<span class="eyebrow">飛行員手冊 // 隨時可重開</span><h2>太空不會替你停下來。</h2><p>你的目標是修復各甲板的 ${decks[0].puzzleIds.length} 部設備，再到下一座氣閘補給。修復三個甲板後，前往 ${esc(endingRoom.name)} 能源終端。</p><div class="keygrid"><b>W A S D / 搖桿</b><span>相機方向的水平推進。放開後保有慣性。</span><b>Q / E</b><span>上升 / 下降；高度輔助會緩慢穩住高度。</span><b>Space / 煞停</b><span>按住煞車。拖運電池到位後煞停 1.5 秒。</span><b>Shift / 磁靴</b><span>靠近地板或金屬艙壁時固定；再次按下解開。</span><b>T / 滑鼠 / 牽引</b><span>點選 4.2 m 內電池，或按牽引鍵。一次搬一件；超過 5.5 m 斷開。</span><b>F / 互動</b><span>接近裝備、鏡面、閥門或訊號後操作。</span><b>C / 視角</b><span>艙室 / 跟隨切換。跟隨時拖曳空白區環視。</span><b>H / ?</b><span>維修提示 / 操作手冊。提示可再選擇顯示完整步驟。</span><b>M / Esc</b><span>航行圖 / 暫停。航行圖在艙門或安全房可換艙。</span></div><p>▧ 方框是電池接點，編號是光路與閥門線索。電弧閃爍前有文字提醒；碎片與洩漏可繞行。氧氣或艙服歸零會返回安全氣閘，永久進度保留。重設謎題可救回卡住的電池。</p><div class="actions"><button id="help-back" class="primary">${fromPause?'返回暫停選單':wasStarted?'返回':'返回開始畫面'}</button>${!wasStarted?'<button id="learn">開始飛行教學</button>':''}</div>`);$('learn')?.addEventListener('click',()=>{
 if(!saved.run)return beginFresh('story');
 run.tutorial=[];
 start();
 persist();
 updateHud();
});$('help-back').onclick=()=>fromPause?pause():!wasStarted?startScreen():run.status==='failed'?failureScreen():run.status==='completed'?resultScreen():resume()}
function puzzleHint(){if(!started||modal)return;const p=activePuzzle;hintFocus=document.activeElement;panel('hint',`<span class="eyebrow">維修筆記 · H</span><h2>${p?.name||'探索方向'}</h2><p>${p?.briefing||roomById[run.roomId].description}</p><div id="hint-detail" hidden><h3>完整步驟</h3><p>${p?.hint||'靠近裝備架或訊號終端按 F；在艙門按 M 查看航行圖。'}</p></div><div class="actions"><button id="hint-reveal">顯示完整步驟</button><button id="hint-back" class="primary">繼續探索</button></div>`);$('hint-reveal').onclick=()=>{$('hint-detail').hidden=false;$('hint-reveal').disabled=true;$('hint-back').focus()};$('hint-back').onclick=resume;}
function guideText(){
 const done=run.tutorial;
 if(run.challengeId||done.includes('skipped')||done.includes('dock'))return '';
 if(!done.includes('thrust'))return '飛行練習 1/4 · 短按 WASD 或輕推搖桿，放開後仍會漂移。';
 if(!done.includes('brake'))return '飛行練習 2/4 · 按住 Space 或煞停，減速至 0.3 m/s 以下。';
 if(!run.tools.includes('tether'))return '飛行練習 3/4 · 到 A1 裝備架按 F 或點互動。';
 if(activePuzzle?.type!=='momentum'||(run.solvedPuzzles.includes(activePuzzle.id)&&!state.practice))
   return '飛行練習 3/4 · 從航行圖選 A2 貨艙。已修復可暫停重設練習。';
 if(!physics.tethered)return '飛行練習 3/4 · 靠近電芯至 4.2 m 內，按 T 或點牽引。';
 return '飛行練習 4/4 · 拖到金色插座，煞停讓電芯穩定 1.5 秒。';
}
function tutorialDone(id){if(!run.tutorial.includes(id)){run.tutorial.push(id);persist()}}
function mapScreen(){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */if(!started)return;const p=physics.playerPositionData,r=roomById[run.roomId],nearDoor=Math.hypot(p[0],p[2]-6.7)<4.3&&p[1]<4;const canTravel=r.type==='safe'||nearDoor;panel('map',`<span class="eyebrow">凱普勒九號 // 站體航行圖</span><h2>沿著逐漸亮起的路。</h2><p>${canTravel?'艙門已對接。選擇房間前往。':'航行圖可隨時查看；請返回標示「艙門」處或安全氣閘，再切換房間。'} 每個甲板完成指定修復後解鎖下一甲板。◈ 安全氣閘補滿氧氣並保存。</p>${decks.map(d=>`<h3>${d.name} ${getProgress(run).repairedDecks.includes(d.id)?'✓ 修復':''}</h3><div class="grid">${rooms.filter(r=>r.deck===d.id).map(r=>`<button data-room="${r.id}" ${!canTravel||!run.unlockedDecks.includes(d.id)?'disabled':''}>${esc(r.name)}${r.id===run.roomId?' · 目前':''}<small>${r.type==='safe'?'◈ 補給 / 保存':r.puzzleId?(run.solvedPuzzles.includes(r.puzzleId)?'✓ 修復完成':puzzles[r.puzzleId].name):'≋ 訊號 / 故事'}</small></button>`).join('')}</div>`).join('')}<div class="actions"><button id="map-back" class="primary">回到艙室</button><button id="logbook">訊號紀錄 ${run.signals.length}/6</button>${storyRun.endings.length?'<button id="challenge-menu">維修挑戰</button>':''}</div>`,true);$('map-back').onclick=resume;$('logbook').onclick=logbook;$('challenge-menu')?.addEventListener('click',challengeMenu);document.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>travel(b.dataset.room))}
function travel(id){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */persist();closePanel();const r=enterRoom(run,id);if(!r.ok){toast('這個甲板尚未開通。');return}loadRoom();persist();audio.play('door');if(r.safe){const saved=persist();toast(saved.ok?'安全氣閘：氧氣與艙服補滿，進度已保存。':'安全氣閘：氧氣與艙服補滿，進度尚未保存。')}else toast(roomById[id].description,6)}
function logbook(){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */panel('log',`<span class="eyebrow">站內記憶 // ${run.signals.length} / 6</span><h2>留給後來的人</h2>${run.signals.length?run.signals.map(id=>`<h3>${signals[id].title} · ${signals[id].speaker}</h3><p class="signal-text">${signals[id].text}</p>`).join(''):'<p>靠近各房的訊號終端按 F，留下他們的聲音與文字。</p>'}<div class="actions"><button id="log-back" class="primary">返回航行圖</button></div>`);$('log-back').onclick=mapScreen}
function challengeMenu(){if(storyBackup?.locked)return;
 panel('challenges',`<span class="eyebrow">維修之後 // 個人最佳</span><h2>再快一點，再穩一點。</h2><p>改善時間、推進秒數與耗氧；相同難度、種子的紀錄才會互相比較。</p><label>重播種子 <input id="challenge-seed" type="number" min="0" max="4294967295" step="1" required value="${run.seed}"></label><label>難度 <select id="challenge-mode"><option value="standard">標準</option><option value="story">故事 · 較長時限</option></select></label><div class="grid">${challenges.map(c=>`<button data-challenge="${c.id}">${c.title}<small>${c.objective}</small><small data-record-for="${c.id}" aria-live="polite"></small></button>`).join('')}</div><div class="actions"><button id="challenge-back">返回故事</button></div>`);
 const seedInput=$('challenge-seed'),modeInput=$('challenge-mode');
 function refreshChallengeRecordLabels(){
  const valid=seedInput.checkValidity()&&seedInput.value!=='';
  for(const c of challenges){
   const record=valid?storyRun.challengeRecords[challengeRecordKey({challengeId:c.id,campaignVersion:storyRun.campaignVersion,variantVersion:storyRun.variantVersion,mode:modeInput.value,seed:Number(seedInput.value)>>>0})]:undefined;
   document.querySelector(`[data-record-for="${c.id}"]`).textContent=!valid?'請輸入有效種子（0–4294967295）':record!==undefined?`最佳 ${timeText(record.elapsed)} / 耗氧 ${record.oxygenUsed.toFixed(1)} / 推進 ${record.thrustSeconds.toFixed(1)} s`:'尚無紀錄';
  }
 }
 seedInput.addEventListener('input',refreshChallengeRecordLabels);modeInput.addEventListener('change',refreshChallengeRecordLabels);refreshChallengeRecordLabels();
 document.querySelectorAll('[data-challenge]').forEach(b=>b.onclick=()=>{if(!seedInput.checkValidity())return seedInput.reportValidity();launchChallenge(b.dataset.challenge,{seed:Number(seedInput.value)>>>0,mode:modeInput.value})});$('challenge-back').onclick=returnStory;
}
function launchChallenge(id,options){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */const result=startChallenge(id,storyRun,options||{seed:run.seed,mode:run.mode});if(!result.ok)return toast('完成任一故事結局後解鎖。');run=result.run;loadRoom();started=true;persist();closePanel();audio.unlock();toast(result.challenge.objective,7)}
function returnStory(){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */run=storyRun;continueRun(run);loadRoom();closePanel();toast('已回到故事進度。')}
function loadRoom(){
 enableRunCounters(run);
 physics?.dispose();({rooms,roomById,puzzles,decks}=getCampaign(run.campaignVersion));
 requiredCount=run.challengeId?challenges.find(c=>c.id===run.challengeId).puzzleIds.length:getCampaign(run.campaignVersion).requiredPuzzleIds.length;
 const room=roomById[run.roomId],snapshot=run.snapshots[room.id],base=puzzles[room.puzzleId];
 const phaseIndex=run.campaignVersion===1?0:Math.min(snapshot?.phaseIndex||0,base?.phases?.length||0);
 activePuzzle=resolveRepair(run,room.id,phaseIndex);const puzzle=activePuzzle;
 physics=new PhysicsRoom(puzzle,snapshot,room);
 state={phaseIndex,circuitPowered:snapshot?.circuitPowered!==false,angles:puzzle?.type==='reflection'&&snapshot?.angles?.length===puzzle.initialAngles.length?[...snapshot.angles]:[...(puzzle?.initialAngles||[])],sequence:[],hold:0,contactCooldown:0,revision:0,route:snapshot?.route||'direct',bypass:snapshot?.bypass||false,railIndex:snapshot?.railIndex??-1};
 if(puzzle?.type==='airlock'&&snapshot?.sequence?.every((n,i)=>n===puzzle.sequence[i])&&snapshot.sequence.length<puzzle.sequence.length)state.sequence=[...snapshot.sequence];
 const rejectedPressurePrefix=puzzle?.type==='airlock'&&snapshot?.sequence?.length>0&&state.sequence.length===0&&!run.solvedPuzzles.includes(puzzle.id);
 if(run.solvedPuzzles.includes(puzzle?.id)){state.angles=[...(puzzle?.targetAngles||[])];state.circuitPowered=true}
 view.load(room,puzzle,run);frameClock[1]=0;frameClock[3]=0;frameClock[2]=0;updateHud();
 if(rejectedPressurePrefix){persist();toast('氣閘操作順序已更新；本腔舊步驟安全重設，已完成作業與其他進度保留。',8)}
}
function resetLocal(){if(storyBackup?.locked)return;const p=activePuzzle;if(!p){resume();return toast('安全房沒有需要重設的謎題。')}const practice=run.solvedPuzzles.includes(p.id);resetPuzzle(run,p.id);loadRoom();state.practice=practice;state.angles=[...(activePuzzle.initialAngles||[])];state.revision++;persist();resume();toast('本項修復已重設；其他房間與永久進度保留。')}

function action(name){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */if(name==='help')return help();if(name==='hint')return puzzleHint();if(name==='camera'){if(!view)return;view.mode=view.mode==='fixed'?'follow':'fixed';view.yaw=0;toast(view.mode==='fixed'?'艙室視角':'跟隨視角 · 拖曳空白區環視');return}if(modal||!started||run.status!=='running')return;if(name==='magnet'){if(!run.tools.includes('boots'))return toast('到 A1 裝備架取得磁靴。');if(physics.magnet()){updateToolLabel();audio.play('magnet')}else toast('磁靴需靠近地板或艙壁。')}if(name==='tether'){if(!run.tools.includes('tether'))return toast('到 A1 裝備架取得牽引束。');const r=physics.tether();if(r==='attached')tutorialDone('tether');toast({missing:'這個艙室沒有可牽引電池。',far:'距離過遠；接近電池 4.2 m 以內。',attached:'牽引連接。帶電池到方框，按住煞車穩定停靠。',released:'牽引已釋放。'}[r]);audio.play('tether')}if(name==='interact'){const nearest=physics.anchored&&physics.railGoal&&state.railIndex<2?view.rails[state.railIndex+1]:view.nearestData(physics.playerPositionData,physics.tethered);if(nearest)interact(nearest);else toast('靠近高亮設備，再按 F。')}}
function interact(d){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */if(modal)return;const pos=physics.playerPositionData;if(Math.hypot(d.pos.x-pos[0],d.pos.y-pos[1],d.pos.z-pos[2])>(d.range||3)){toast('請靠近設備再互動。');return}const room=roomById[run.roomId],p=activePuzzle;audio.play('interact');if(d.id==='exit')return mapScreen();if(d.id==='crate')return action('tether');if(d.id==='bypass'){state.bypass=true;state.route='bypass';persist();audio.play('power');toast('上層旁路已隔離。本次搬運不再暴露於危險。');return}if(d.id.startsWith('rail-')){if(!run.tools.includes('boots'))return toast('需要磁靴。');if(d.index!==state.railIndex+1)return toast('依序操作亮起的下一段磁軌。');if(d.index===0&&!physics.tethered)return toast('先連接電芯，再操作磁軌。');state.route='rail';state.railIndex=d.index;physics.rail(d.index);persist();audio.play('magnet');toast('磁軌轉運中。抵達後按 F 操作下一段；Shift 可離開磁軌。');return}if(d.id==='tools'){grantTool(run,'boots');grantTool(run,'tether');tutorialDone('tools');const saved=persist();toast(room.deck===1?'磁靴與牽引束已裝備。到艙門開航行圖，前往 A2。':saved.ok?'氣閘已保存。':'氣閘進度尚未保存。',7);return}if(d.id==='oxygen'){persist();toast('安全氣閘會自動補滿氧氣與艙服。');return}if(d.id==='signal'){const r=collectSignal(run,room.signalId);if(!r.ok)return;persist();panel('signal',`<span class="eyebrow">訊號已讀取 // ${signals[room.signalId].speaker}</span><h2>${signals[room.signalId].title}</h2><p class="signal-text">${signals[room.signalId].text}</p><div class="actions"><button id="signal-back" class="primary">繼續前行</button></div>`);$('signal-back').onclick=resume;audio.play('signal');return}if(d.id==='ending')return endingScreen();if(run.solvedPuzzles.includes(p?.id)&&!state.practice){toast('此設備已修復。可從暫停選單重設練習。');return}if(d.id==='power'){state.circuitPowered=!state.circuitPowered;state.revision++;audio.play('power');if(state.circuitPowered&&traceOptics(p,state.angles).powered)completePhase(p);else{persist();toast(state.circuitPowered?'已復電；接收器未亮，請斷電後繼續調整。':'光路已斷電。調整鏡面後，返回此站復電確認接收器。',6)}return}if(d.id.startsWith('mirror')){if(p.requiresIsolation&&state.circuitPowered){toast('先斷電再調整鏡面。到光路供電站按 F。');return}state.angles[d.index]=(state.angles[d.index]+1)%p.angleSteps;state.revision++;toast(`鏡面 ${d.index+1}：刻度 ${state.angles[d.index]}${settings.directHints?' / 目標 '+p.targetAngles[d.index]:''}`);if((!p.requiresIsolation||state.circuitPowered)&&traceOptics(p,state.angles).powered)completePhase(p);else persist()}if(d.id.startsWith('valve')){if(run.campaignVersion===1?d.index===p.sequence[state.sequence.length]:operatePressure(p,state.sequence,d.index).ok){if(run.campaignVersion===1)state.sequence.push(d.index);toast(`氣閘順序 ${state.sequence.length}/${p.sequence.length} ✓`);if(state.sequence.length===p.sequence.length)completePhase(p);else persist()}else{state.sequence=[];persist();toast('順序不符，壓差已安全重設。觀察閥門功能，或按 H 查看提示。');audio.play('damage')}}}
// Bounded, immutable diagnostic records captured at the exact protected boundary.
const phaseCompletions=[];let phaseCompletionSerial=0;
function completePhase(p){
 phaseCompletions.push(Object.freeze({serial:++phaseCompletionSerial,roomId:run.roomId,puzzleId:p.id,phaseIndex:state.phaseIndex,bypass:state.bypass,hazardHits:run.stats.hazardHits,hazardExposureSeconds:run.stats.hazardExposureSeconds,elapsed:run.elapsed}));
 if(phaseCompletions.length>64)phaseCompletions.shift();
 if(run.campaignVersion===1)return completePuzzle(p);
 if(state.phaseIndex+1>=p.phaseCount)return completePuzzle(p);
 const practice=state.practice;const physical=physics.snapshot();state.phaseIndex++;state.angles=[];state.sequence=[];state.hold=0;state.route='direct';state.bypass=false;state.railIndex=-1;
 storeSnapshot(run,run.roomId,{...physical,phaseIndex:state.phaseIndex});
 // Save the new phase identity without accidentally serializing old dial state.
 const slot=run.challengeId?'challenge':'story';reportSave(saveRun(storage,run,slot),slot);
 loadRoom();state.practice=practice;audio.play('power');toast(`✓ 作業 ${state.phaseIndex} 已保存。下一組：${activePuzzle.phaseLabel}`,6);
}
function completePuzzle(p){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */state.hold=0;if(state.practice){state.practice=false;physics.tethered=false;audio.play('power');toast('練習完成。永久進度保留。');return}const result=solvePuzzle(run,p.id);if(!result.ok)return;physics.tethered=false;view.refresh(run);persist();toast(`✓ ${p.reward}。返回艙門繼續探索。`,7);if(result.challengeComplete){recordChallenge(storyRun,run);reportSave(saveRun(storage,storyRun),'story');resultScreen()}audio.play(result.challengeComplete?'success':'power')}
function endingScreen(){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */if(!getProgress(run).canFinish){toast('先修復三個甲板的全部設備，再決定能源去向。',6);return}panel('ending',`<span class="eyebrow">最後一組能源 // 沒有唯一正解</span><h2>你想讓什麼回到群星之間？</h2><p>返航信標會連接救援船。記憶核心會保存這座站曾經的生活。兩種選擇都有完整結尾；結束後可回到此處體驗另一個選擇。</p><div class="actions">${Object.values(endings).map(e=>`<button data-ending="${e.id}" class="primary">${e.action}</button>`).join('')}<button id="ending-back">再想一想</button></div>`);$('ending-back').onclick=resume;document.querySelectorAll('[data-ending]').forEach(b=>b.onclick=()=>{closePanel();finishEnding(run,b.dataset.ending);persist();resultScreen();audio.play('ending')})}
function resultScreen(){if(typeof storyBackup!=='undefined'&&storyBackup?.locked)return ;/* 玩家匯入提交已鎖，禁止舊run或host繼續與寫回。 */const end=endings[run.result?.id],challenge=challenges.find(c=>c.id===run.challengeId);panel('result',`<span class="eyebrow">${challenge?'維修挑戰完成':'任務完成 // 終章'}</span><h2>${end?.title||challenge?.title||'旅程完成'}</h2>${end?`<p class="signal-text">${end.text}</p><p>${end.epilogue}</p>`:'<p>每一次短推進，都比上一次更接近你想去的地方。</p>'}<p class="meta">種子 ${run.seed} · ${run.mode==='story'?'故事':'標準'}${challenge?` · 同種子最佳 ${timeText(storyRun.challengeRecords[challengeRecordKey(run)]?.elapsed??run.elapsed)} / 耗氧 ${(storyRun.challengeRecords[challengeRecordKey(run)]?.oxygenUsed??0).toFixed(1)} / 推進 ${(storyRun.challengeRecords[challengeRecordKey(run)]?.thrustSeconds??0).toFixed(1)} s`: ""}</p><div class="stats"><div><strong>${timeText(run.elapsed)}</strong><small>任務時間</small></div><div><strong>${Math.round(run.stats.thrustSeconds)} s</strong><small>推進時間</small></div><div><strong>${Math.round(run.stats.oxygenUsed)}</strong><small>累計耗氧</small></div></div><div class="actions"><button id="result-continue" class="primary">${challenge?'回到故事':'返回終端 · 另一個結局'}</button><button id="result-challenges">三項維修挑戰</button><button id="title-back">返回標題</button>${challenge?'<button id="result-retry">再試一次</button>':''}</div><p class="meta">${saveFailures.has('story')||saveFailures.has('challenge')?'結果與紀錄尚未完整保存，請保留目前分頁。':'結果與紀錄保存於本機。'}未接入雲端或公開排行榜。</p>`);$('title-back').onclick=returnTitle;$('result-continue').onclick=()=>challenge?returnStory():(continueRun(run),resume());$('result-challenges').onclick=challengeMenu;$('result-retry')?.addEventListener('click',()=>launchChallenge(run.challengeId))}
function failureScreen(){const reason={oxygen:'氧氣耗盡。請先規劃回氣閘的路線。',arc:'週期電弧損壞了艙服。等待閃爍空檔或繞行。',debris:'移動碎片損壞了艙服。先觀察軌跡，再穿越。','challenge-time':'本次挑戰的維修時間已到。'}[run.lastFailure]||'艙服失去完整性。';persist();panel('failure',`<span class="eyebrow">緊急回收 // 進度保護</span><h2>我們把你帶回來了。</h2><p>${reason}</p><p>${run.challengeId?'重試會重新開始本次挑戰。也可放棄本次挑戰返回故事；故事進度與已完成挑戰紀錄保留。':'已修復設備、訊號與捷徑仍在。當前房間的物件會回到可解位置。'}</p><div class="actions"><button id="recover" class="primary">${run.challengeId?'重新挑戰':'返回安全氣閘'}</button>${run.challengeId?'<button id="challenge-return">放棄本次挑戰，返回故事</button>':''}<button id="failure-help">查看操作</button><button id="title-back">返回標題</button></div>`);$('title-back').onclick=returnTitle;$('recover').onclick=checkpointRestart;if(run.challengeId)$('challenge-return').onclick=returnStory;$('failure-help').onclick=help;audio.play('fail')}
function inputState(out){
 const horizontal=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0)+joy.x;
 const vertical=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0)-joy.y;
 if(horizontal||vertical){
  view.camera.getWorldDirection(forwardScratch);forwardScratch.y=0;forwardScratch.normalize();
  rightScratch.crossVectors(forwardScratch,upAxis);
  moveScratch.copy(rightScratch).multiplyScalar(horizontal).addScaledVector(forwardScratch,vertical);
  if(moveScratch.lengthSq()>1)moveScratch.normalize();
  out.x=moveScratch.x;out.z=moveScratch.z;
 }else out.x=out.z=0;
 out.y=(keys.has('q')||holds.has('up')?1:0)-(keys.has('e')||holds.has('down')?1:0);
 out.brake=keys.has(' ')||brakes.size>0;
 out.thrusting=!physics.anchored&&(out.x!==0||out.z!==0||out.y!==0);
 return out;
}

function chargeTime(seconds,input){const t=advanceRun(run,seconds,input.thrusting,tickResult);if(t.low25||t.low10){toast(`氧氣 ${t.low10?10:25}% · 請返回安全氣閘。`,7);audio.play('low-oxygen')}return t.failed;}
function contact(position,strength,dock=false){
 state.contactCooldown=14;
 view.effects.trigger(position,strength,dock,settings.reducedMotion);
 audio.contact(strength,dock);
}
function step(input){simulationSteps++;frameClock[2]+=1/60;frameClock[1]=Math.max(0,frameClock[1]-1/60);const room=roomById[run.roomId],p=activePuzzle;physicsOptions.assist=settings.assist;physicsOptions.hazard=room.hazard;physics.step(input,physicsOptions);
    if(state.contactCooldown)state.contactCooldown--;
    if(physics.impactSquared>.85*.85&&state.contactCooldown<=0)
      contact(physics.impactPosition,Math.min(1,.28+physics.impactSpeed*.18));
    tickResult.onRail=Boolean(physics.anchored&&physics.railGoal);if(chargeTime(1/60,input))return failureScreen();const pos=physics.playerPositionData;if(input.thrusting&&!physics.anchored)tutorialDone('thrust');if(input.brake&&run.tutorial.includes('thrust')){state.brakeTime=(state.brakeTime||0)+1/60;const v=physics.playerVelocityData;if(state.brakeTime>.25&&Math.hypot(v[0],v[1],v[2])<.3)tutorialDone('brake')}else state.brakeTime=0;const hazardProtected=state.bypass||(physics.anchored&&Boolean(physics.railGoal));const hit=!hazardProtected&&hazardContactData(room.hazard,pos,frameClock[2],p?.stage);if(!hazardProtected&&room.hazard==='debris'&&Math.abs(pos[2]+1)<1.5)run.hotCounters[6]+=1/60;if(hit&&frameClock[1]===0){frameClock[1]=1.5;const r=damage(run,p?.stage?.damage||18,room.hazard);run.stats.hazardHits=(run.stats.hazardHits||0)+1;contact(pos,1);audio.play('damage');toast('艙服受損！離開危險區。');if(r.failed)return failureScreen()}
    if(p?.type==='momentum'&&(!run.solvedPuzzles.includes(p.id)||state.practice)){const c=physics.cratePositionData,v=physics.crateVelocityData;const x=c[0]-p.target[0],y=c[1]-p.target[1],z=c[2]-p.target[2];
    if(x*x+y*y+z*z<p.targetRadius*p.targetRadius&&v[0]*v[0]+v[1]*v[1]+v[2]*v[2]<p.maxDockSpeed*p.maxDockSpeed){
      if(!state.hold&&state.contactCooldown<=0)contact(c,.52,true);
      state.hold+=1/60;
    }else state.hold=0;
    if(state.hold>=p.holdSeconds){
      if(!run.challengeId&&!run.tutorial.includes('skipped')&&!run.tutorial.includes('dock')){
        run.tutorial.push('dock');
        if(state.practice)persist();
      }
      completePhase(p);
      // The next repair may already own a new PhysicsRoom. Use the old
      // cell's last typed snapshot to place the latch at the completed socket.
      contact(c,1,true);
    }}
}
// Build labels once. Allow headroom above the 4.2 m/s thrust cap and
// the 8 m ceiling for solver impulses and contact correction.
const speedLabels=Array.from({length:101},(_,i)=>`${(i/10).toFixed(1)} m/s`);
const heightLabels=Array.from({length:101},(_,i)=>`高度 ${(i/10).toFixed(1)} m`);
const percentages=Array.from({length:101},(_,i)=>String(i));
const dockLabels=percentages.map(value=>`停靠穩定 ${value}%`);
const hudValues=Object.create(null);
function hudText(id,text){if(hudValues[id]!==text){hudValues[id]=text;$(id).textContent=text}}
function updateToolLabel(){hudText('tool',physics.anchored?(physics.railGoal?'磁軌固定 · 接管供氧':'磁靴固定'):physics.tethered?'牽引連接':'推進器');}
function updateHud(){ // 每次同步介面時，依目前房間與練習狀態選擇提示。
    // Detailed snapshots are explicitly pulled by development tools, never the production hot loop.
    const room=roomById[run.roomId],p=activePuzzle; // 取得房間、謎題與永久進度。
    const repaired=run.solvedPuzzles.includes(p?.id)&&!state.practice; // 已修復房間進入練習時，仍須顯示原始解題目標與線索。
    hudText('tutorial',guideText());hudText('room',room.name); // 顯示目前艙室名稱。
    hudText('deck-label',decks[room.deck-1].name); // 顯示目前甲板名稱。
    hudText('objective',room.id==='room-d1-safe'?(run.tools.includes('tether')?'裝備就緒。前往 A2 漂流貨艙。':'靠近右前方裝備架，按 F 取得工具。'):repaired?'修復完成。下一段路亮起了。':p?.objective||room.objective||'聽見留下來的訊號'); // 練習優先顯示謎題目標，結束後恢復永久完成訊息。
    hudText('hint',room.id==='room-d1-safe'?(run.tools.includes('tether')?'按 M 開啟航行圖，選擇 A2。短推進、長煞車，讓電池穩定停靠。':'WASD 移動 · Q 上升 / E 下降 · 按住 Space 煞停。點選靠近的設備也可互動。'):repaired?'返回艙門按 F，選擇下一個房間。':(settings.directHints?p?.hint:p?.briefing)||room.description); // 練習期間保留閥門順序、鏡面刻度或電池停靠線索。
    const progressKey=run.campaignVersion*1e8+requiredCount*1e6+run.solvedPuzzles.length*1e4+run.signals.length*1e3+(run.challengeId?Math.floor(run.challengeTime):0);if(hudValues.progressKey!==progressKey){hudValues.progressKey=progressKey;hudText('progress',`修復 ${run.solvedPuzzles.length}/${requiredCount} · 訊號 ${run.signals.length}/6${run.challengeId?' · 倒數 '+timeText(run.challengeTime):''}`)} // 練習不改動永久修復數與挑戰倒數。
    hudText('oxygen',percentages[Math.ceil(run.oxygen)]??Math.ceil(run.oxygen)); // 顯示剩餘氧氣整數。
    hudText('health',percentages[Math.ceil(run.health)]??Math.ceil(run.health)); // 顯示艙服完整度整數。
    $('oxygen-meter').value=run.oxygen; // 同步氧氣量表。
    if(hudValues.healthMeter!==run.health)$('health-meter').value=hudValues.healthMeter=run.health; // 同步艙服量表。
    const warningClass=run.oxygen<25?'warning':'';
    if(hudValues.warningClass!==warningClass)$('oxygen').className=hudValues.warningClass=warningClass; // 保留低氧警示樣式。
    if(!physics)return; // 物理場景尚未建立時略過即時運動資訊。
    const pos=physics.playerPositionData,vel=physics.playerVelocityData; // 讀取玩家位置與速度。
    const speed=Math.round(Math.hypot(vel[0],vel[1],vel[2])*10);if(hudValues.speed!==speed){hudValues.speed=speed;hudText('velocity',speedLabels[speed]??`${speed/10} m/s`)} // 顯示三軸合速度。
    const altitude=Math.round(pos[1]*10);if(hudValues.altitude!==altitude){hudValues.altitude=altitude;hudText('altitude',heightLabels[altitude]??`高度 ${altitude/10} m`)} // 顯示當前高度。
    updateToolLabel(); // 顯示正在使用的移動工具。
    hudText('camera-label',view.mode==='fixed'?'艙室視角':'跟隨視角'); // 顯示目前相機模式。
    const nearby=view.nearestData(pos,physics.tethered); // 尋找可互動的鄰近設備。
    const hold=state.hold>0?Math.min(100,Math.round(state.hold/1.5*100)):0,angle=nearby?.id.startsWith('mirror')?state.angles[nearby.index]:-1,warning=room.hazard==='arc'&&arcPhase(frameClock[2],p?.stage)==='warning';if(hudValues.nearby!==nearby||hudValues.nearbyLabel!==nearby?.label||hudValues.hold!==hold||hudValues.angle!==angle||hudValues.warning!==warning){hudValues.nearby=nearby;hudValues.nearbyLabel=nearby?.label;hudValues.hold=hold;hudValues.angle=angle;hudValues.warning=warning;hudText('proximity',hold?dockLabels[hold]:nearby?(angle>=0?`${nearby.label} [${angle}]`:nearby.label):warning?'⚡ 電弧即將放電 · 請離開中央線路':'')} // 保留停靠、互動與電弧預警的既有優先順序。
} // 結束介面同步；永久進度與練習狀態仍由既有流程管理。
function animate(now){
 requestAnimationFrame(animate);if(measurement&&!measurement.shouldRender(now))return;
 const rawDt=Math.max(0,(now-frameClock[4])/1000);const dt=Math.min(rawDt,1);frameClock[4]=now;
 if(!ready)return;
 const updateStart=performance.now();
 if(started&&!modal&&run.status==='running'){totalActiveFrames++;frameClock[7]+=rawDt<=1?rawDt:0;updateSamples[(totalActiveFrames-1)%54000]=0;frameSamples[sampleCursor]=rawDt*1000;sampleCursor=(sampleCursor+1)%54000}
 if(rawDt>1&&started&&!modal&&!document.hidden){longGaps.push({ms:rawDt*1000,wall:Date.now(),elapsed:run.elapsed,hidden:document.hidden});if(longGaps.length>64)longGaps.shift();panel('interruption','<span class="eyebrow">飛行時鐘暫停</span><h2>畫面暫時中斷</h2><p>瀏覽器超過一秒未更新。氧氣與倒數已暫停，準備好後繼續。</p><div class="actions"><button id="resume" class="primary">繼續</button></div>');$('resume').onclick=resume;return;}
 let input=zeroInput;
 if(started&&!modal&&run.status==='running'){
  input=inputState(movement);measurement?.frame(rawDt*1000);measurement?.observe();
  // Discard excess whole physics ticks, retaining only the fractional tick.
  // Charge elapsed time, oxygen and challenge timers in one constant-time call.
  frameClock[3]+=dt;
  const ticks=Math.floor(frameClock[3]*60+1e-9);
  frameClock[3]=Math.max(0,frameClock[3]-ticks/60);
  const extra=ticks-6;
  if(extra>0){
    const skipped=extra/60;
    frameClock[8]+=skipped;
    tickResult.onRail=Boolean(physics.anchored&&physics.railGoal);
    if(chargeTime(skipped,input))return failureScreen();
  }
  for(let i=0;i<Math.min(ticks,6)&&!modal;i++)step(input);
  audio.update(input.thrusting&&!physics.anchored?1:0);
 }else frameClock[3]=0;
 frameClock[6]=performance.now()-updateStart;
 if(physics)view.update(physics,run,state,frameClock[2],dt,input);
 if(Math.floor(now/120)!==Math.floor((now-dt*1000)/120))updateHud();
 if(now>frameClock[0]){frameClock[0]=Infinity;$('toast').classList.remove('visible')}
 frameClock[5]=performance.now()-updateStart;
 if(started&&!modal&&run.status==='running')updateSamples[(totalActiveFrames-1)%54000]=frameClock[5];
 view?.render(now,rawDt*1000,updateStart,started&&!modal&&run.status==='running');
}

addEventListener('keydown',e=>{if(typeof storyBackup!=='undefined'&&storyBackup?.locked){storyBackup.handleLockedKey(e);return}/* 提交後只允許結果頁鍵盤操作，舊快捷鍵不得離開。 */const k=e.code==='Space'?' ':e.key.toLowerCase();if(ready&&modal==='start'&&innerWidth>900&&(k==='arrowleft'||k==='arrowright')){
 e.preventDefault();view.frameTitle(true,view.titleAngle+(k==='arrowleft'?-.08:.08));return
}
if(k==='escape'){e.preventDefault();if(e.repeat)return;audio?.play('cancel');if(!modal)pause();
 else if(modal==='help')$('help-back').click();
 else if(modal==='log')mapScreen();
 else if(modal==='map'&&menuPath.at(-1)?.kind==='pause')pause();
 else if(modal==='challenges'&&menuPath.at(-1)?.kind==='result')resultScreen();
 else if(modal==='challenges')mapScreen();
 else if(modal==='backup')$('panel').querySelector('[data-backup-back]')?.click();
 else if(modal==='confirm'||modal==='preferences')startScreen();
 else if(modal==='failure'||modal==='result')returnTitle();
 else if(started&&run.status==='running'&&modal!=='context')resume();return}if(modal){if(modal==='backup'&&typeof storyBackup!=='undefined'){storyBackup.handlePanelKey(e);return}/* 備份面板含隱藏控制與下載link，使用專用可見焦點環。 */if(k==='tab'){const all=[...$('panel').querySelectorAll(focusable)].filter(el=>el.getClientRects().length);const first=all[0],lastFocusable=all.at(-1);if(e.shiftKey&&document.activeElement===first){lastFocusable?.focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===lastFocusable){first?.focus();e.preventDefault()}}return}if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;const focusedButton=e.target instanceof Element&&e.target.closest('button');if(focusedButton&&(e.code==='Space'||e.code==='Enter'))return;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();keys.add(k);if(e.repeat)return;if(k===' '){syncBrake();audio.play('brake');}if(k==='t')action('tether');if(k==='shift')action('magnet');if(k==='f')action('interact');if(k==='c')action('camera');if(k==='m')mapScreen();if(k==='?')help();if(k==='h')puzzleHint()}); // Escape沿用其他離散快捷鍵的單次按下契約；只忽略repeat，仍保留preventDefault與首按／重按。
document.addEventListener('click',e=>{
  const button=e.target.closest?.('button');
  if(!button||button.disabled||!audio||button.dataset.action)return;
  audio.unlock().catch(()=>{});
  audio.play(/back$|^cancel|^resume$/.test(button.id)?'cancel':'click');
},true);
addEventListener('keyup',e=>{keys.delete(e.code==='Space'?' ':e.key.toLowerCase());syncBrake()});addEventListener('blur',()=>{clearInput();if(started&&!modal)pause()});document.addEventListener('visibilitychange',()=>{audio?.setHidden(document.hidden);if(document.hidden&&started){clearInput();if(!modal)pause()}});addEventListener('pageshow',e=>{if(e.persisted){audio?.setHidden(document.hidden);if(started)pause()}});addEventListener('pagehide',e=>{clearInput();audio?.setHidden(true);if(started)persist();if(e.persisted){if(started&&!modal)pause()}else{started=false;ready=false;audio?.dispose();physics?.dispose();physics=null;view?.dispose();view=null;bridge.dispose()}});
$('pause-button').onclick=pause;$('map-button').onclick=mapScreen;document.querySelectorAll('[data-action]:not([data-action=brake])').forEach(b=>b.onclick=()=>{action(b.dataset.action);if(!modal)$('world').focus()});document.querySelectorAll('[data-hold]:not([data-hold=brake])').forEach(b=>{b.onpointerdown=e=>{if(storyBackup?.locked)return;/* 提交鎖不接受觸控持鍵。 */e.preventDefault();capturePointer(b,e.pointerId);holds.add(b.dataset.hold)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>holds.delete(b.dataset.hold)});
for(const b of brakeButtons){
 b.onclick=e=>e.preventDefault();
 b.onpointerdown=e=>{if(e.button!==0||modal||storyBackup?.locked)return;e.preventDefault();capturePointer(b,e.pointerId);brakeStart(`pointer:${e.pointerId}`)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{brakes.delete(`pointer:${e.pointerId}`);syncBrake()};
 b.onkeydown=e=>{if(!['Enter','Space'].includes(e.code))return;e.preventDefault();e.stopPropagation();if(!e.repeat)brakeStart(`button:${e.code}`)};
 b.onkeyup=e=>{if(!['Enter','Space'].includes(e.code))return;e.preventDefault();e.stopPropagation();brakes.delete(`button:${e.code}`);syncBrake()};
 b.onblur=()=>{for(const key of [...brakes])if(key.startsWith('button:'))brakes.delete(key);syncBrake()};
}
const joystick=$('joystick');joystick.onpointerdown=e=>{if(modal)return;e.preventDefault();capturePointer(joystick,e.pointerId);moveJoy(e)};joystick.onpointermove=e=>{if(joystick.hasPointerCapture(e.pointerId))moveJoy(e)};joystick.onpointerup=joystick.onpointercancel=joystick.onlostpointercapture=()=>{joy={x:0,y:0};joystick.firstElementChild.style.transform=''};function moveJoy(e){const r=joystick.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width*.35),y=(e.clientY-r.top-r.height/2)/(r.height*.35);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy={x,y};joystick.firstElementChild.style.transform=`translate(${x*30}px,${y*30}px)`}
const overlay=$('overlay');
let titleDrag=null;
overlay.onpointerdown=e=>{
 if(modal!=='start'||innerWidth<=900||e.target!==overlay||e.button!==0)return;
 titleDrag={id:e.pointerId,x:e.clientX,angle:view.titleAngle};
 capturePointer(overlay,e.pointerId);
};
overlay.onpointermove=e=>{
 if(modal==='start'&&titleDrag?.id===e.pointerId&&overlay.hasPointerCapture(e.pointerId))
   view.frameTitle(true,titleDrag.angle+(e.clientX-titleDrag.x)*.004);
};
overlay.onlostpointercapture=()=>{titleDrag=null};
let drag=null;$('world').onpointerdown=e=>{if(modal)return;audio.unlock();drag={x:e.clientX,y:e.clientY,last:e.clientX};capturePointer($('world'),e.pointerId)};$('world').onpointermove=e=>{if(drag&&view.mode==='follow'){view.yaw-=(e.clientX-drag.last)*.008;drag.last=e.clientX}};$('world').onpointerup=e=>{if(!drag)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8){const d=view.pick(e.clientX,e.clientY);if(d)interact(d)}drag=null};$('world').onpointercancel=()=>{drag=null;clearInput()};$('world').onlostpointercapture=()=>{drag=null};$('world').tabIndex=0;
window.__orbitDiagnostics={snapshot:()=>({models:modelReport,phaseCompletions:phaseCompletions.slice(),campaignVersion:run.campaignVersion,seed:run.seed,variantVersion:run.variantVersion,phaseIndex:state.phaseIndex,circuitPowered:state.circuitPowered,phaseCount:activePuzzle?.phaseCount,repair:activePuzzle,route:state.route,bypass:state.bypass,railIndex:state.railIndex,objects:physics?.snapshot().objects,buildId:BUILD_ID,hidden:document.hidden,simulationSteps,droppedSeconds:frameClock[8],residualSeconds:frameClock[3],totalActiveFrames,lastUpdateMs:frameClock[5],lastSimulationMs:frameClock[6],activeBrowserSeconds:frameClock[7],longGaps:[...longGaps],elapsed:run.elapsed,stats:{...run.stats},challengeId:run.challengeId,challengeTime:run.challengeTime,input:[...keys],braking:keys.has(' ')||brakes.size>0,brakeSources:[...brakes],tutorial:[...run.tutorial],audio:{musicGain:audio?.musicGain?.gain.value,sfxGain:audio?.sfxGain?.gain.value,ready:audio?.ready,state:audio?.context?.state,paused:audio?.paused,voices:audio?.voices?.size,errors:audio?.loadErrors,playbackErrors:audio?.playbackErrors},roomId:run.roomId,status:run.status,paused:run.paused,oxygen:run.oxygen,health:run.health,tools:[...run.tools],solvedPuzzles:[...run.solvedPuzzles],signals:[...run.signals],endings:[...run.endings],position:physics?{...physics.playerPosition}:null,velocity:physics?{...physics.playerVelocity}:null,crate:physics?.crate?{...physics.cratePosition}:null,angles:[...state.angles],sequence:[...state.sequence],modal,renderer:view?.telemetry(),devices:view?.devices.map(d=>({id:d.id,position:d.pos.toArray(),range:d.range,screen:view.screenPosition(d.pos)})),forward:view?(()=>{const f=new THREE.Vector3();view.camera.getWorldDirection(f);return {x:f.x,z:f.z}})():null,tethered:physics?.tethered,anchored:physics?.anchored,physicsSteps:physics?.steps}),performance:()=>{const f=[...frameSamples.slice(0,Math.min(totalActiveFrames,54000))].sort((a,b)=>a-b);return {samples:f.length,p50:f[Math.floor(f.length*.5)],p95:f[Math.floor(f.length*.95)],max:f.at(-1),...view?.telemetry()}},updates:()=>totalActiveFrames<54000?[...updateSamples.slice(0,totalActiveFrames)]:[...updateSamples.slice(sampleCursor),...updateSamples.slice(0,sampleCursor)],frames:()=>totalActiveFrames<54000?[...frameSamples.slice(0,totalActiveFrames)]:[...frameSamples.slice(sampleCursor),...frameSamples.slice(0,sampleCursor)]};
const diagnosticsEnabled=new URLSearchParams(location.search).has('diagnostics');
const measurement=diagnosticsEnabled?createMeasurementPanel($('game'),()=>({buildId:BUILD_ID,room:run.roomId,status:run.status,paused:run.paused,renderer:view?.telemetry(),viewport:{width:innerWidth,height:innerHeight},agent:navigator.userAgent,elapsed:run.elapsed})):null;

storyBackup=createPlayerBackupUI({storage,build:BUILD_ID,openPanel:()=>{panel('backup','');return $('panel')},back:()=>started?pause():startScreen(),isStarted:()=>started,isOpen:()=>modal==='backup',beforeExport:()=>{if(started&&!run.challengeId){const result=persist();if(!result.ok)throw Object.assign(new Error('save-before-export-failed'),{code:'save-before-export-failed'})}}}); // 只正式故事遊玩先保存；挑戰與設定不碰，匯入僅開始畫面。
async function boot(){try{await initializePhysics();$('boot-status').textContent='正在載入可重用艙室模型…';modelReport=await loadAssetLibrary();audio=new AudioEngine();applyVolume();view=new StationView($('world'),settings);
$('world').addEventListener('webglcontextlost',e=>{e.preventDefault();view.contextLost=true;clearInput();if(started)persist();panel('context','<span class="eyebrow">圖形連線暫停</span><h2>正在重新連接艙室</h2><p>進度已保留。圖形裝置恢復後可繼續；若長時間沒有回應，可重新載入。</p><div class="actions"><button id="context-reload">重新載入</button></div>');$('context-reload').onclick=()=>location.reload()});
$('world').addEventListener('webglcontextrestored',()=>{view.contextLost=false;view.resize();if(started)pause();else startScreen();toast('圖形裝置已恢復。')});
loadRoom();ready=true;$('boot').hidden=true;startScreen();bridge.ready();requestAnimationFrame(animate)}catch(e){console.error(e);$('boot-status').textContent=`載入未完成：${e.message}。請按下重試重新建立場景。`;const b=document.createElement('button');b.textContent='重新載入';b.onclick=()=>location.reload();$('boot').append(b);bridge.error(e.message)}}
setInterval(()=>{if(started&&!modal&&run.status==='running')persist()},20000);
boot();

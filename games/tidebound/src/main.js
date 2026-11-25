import * as World from './world.js';
import { __tideClock,createState,tideAt,currentAt,step,depart,interact,startDive,surface,advanceTide,serialize,restore,rescue,contractProgress,collectObservation,skipObservation,nearestRouteChoice,chooseRoute,activeNavigation,cancelRoute } from './rules.js';
import { createScene } from './scene.js';
import { SeaAudio } from './audio.js';
import { createPhysicsScheduler } from './physics-scheduler.js';

function __tideEligible(){return !paused&&!overlay&&phase==="running"&&(state.mode==='sailing'||state.mode==='diving');}
let pendingInputAt=-1,pendingRenderAt=0,inputCount=0;const inputLatencySamples=new Float32Array(256),inputProcessingSamples=new Float32Array(256);let inputProcessingCount=0;
function __tideInput(){const now=performance.now();__tideClock.input(now,__tideEligible(),state.mode);const start=performance.now();input();if(__tideEligible()){inputProcessingSamples[inputProcessingCount++%256]=performance.now()-start;if(pendingInputAt<0){pendingInputAt=now;pendingRenderAt=scene?.renderTotal()||0;}physicsScheduler.schedule();}}

const BUILD='tidebound-r4-20261112';
const SAVE='stteak.tidebound.save.v1',PREFS='stteak.tidebound.preferences.v1';
const $=s=>document.querySelector(s),byId=id=>World.ISLANDS.find(i=>i.id===id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const audio=new SeaAudio();
const rigById=Object.fromEntries(World.RIGS.map(r=>[r.id,r]));
let prefs={music:.35,sfx:.65,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,quality:'auto',camera:matchMedia('(pointer:coarse)').matches?'follow':'overhead'},state=createState(1),storageAvailable=true,recoveryMessage='';
try{const raw=localStorage.getItem(SAVE);if(raw){const r=restore(raw);state=r.state;recoveryMessage=r.message;}}catch{recoveryMessage='保存資料無法讀取，已安全建立新航海日誌。';storageAvailable=false;}
try{const rawPrefs=localStorage.getItem(PREFS);let p={};try{p=JSON.parse(rawPrefs||'{}');}catch{ /* Damaged preferences use defaults without invalidating recovered voyage progress. */ }if(!p||typeof p!=='object'||Array.isArray(p))p={};for(const k of ['music','sfx'])if(Number.isFinite(p[k]))prefs[k]=Math.max(0,Math.min(1,p[k]));if(typeof p.reducedMotion==='boolean')prefs.reducedMotion=p.reducedMotion;if(['auto','low','high'].includes(p.quality))prefs.quality=p.quality;if(['overhead','follow'].includes(p.camera))prefs.camera=p.camera;}catch{storageAvailable=false;}
let scene,phase='ready',initialized=window.parent===window,paused=false,overlay=null,panelKey='',toastUntil=0,discoveryUntil=0,frameCount=0,uiTime=0,routeIndex=0,selectedContract=state.contractId||World.CONTRACTS[0].id,selectedRig=state.rigId||World.RIGS[0].id,selectedSeed=World.voyageVariant(state.seed).id,ready=false,gesture=false,lastFocus=null;
const keys=new Set(),holds=new Map(),samples=[];let helmInput={x:0,y:0},helmPointer=null,orbitPointer=null,mapGesture=null;
const holdOwners=new Map();
let markedObservation=null,shownObservation=null,shownObservationDistance=Infinity;
let shownRouteChoice=null;
const session=new URLSearchParams(location.search).get('session');
function emit(type,payload={}){if(session&&window.parent!==window)window.parent.postMessage({protocol:'stteak-game',version:1,sessionId:session,type,payload},location.origin);}
function clearInput(){mapGesture?.clear();physicsScheduler.invalidate();pendingInputAt=-1;__tideClock.reset();keys.clear();
 const oldOrbit=orbitPointer;orbitPointer=null;
 if(oldOrbit){const canvas=$('#sea');try{if(canvas.hasPointerCapture(oldOrbit.id))canvas.releasePointerCapture(oldOrbit.id);}catch{}}
 const owners=[...holdOwners];holdOwners.clear();holds.clear();
 for(const [id,el] of owners)try{if(el.hasPointerCapture(id))el.releasePointerCapture(id);}catch{}
 helmInput={x:0,y:0};input();
 // Clear ownership before releasing capture: a resulting lostpointercapture
 // event must not revive or clear a later, independently owned gesture.
 const pointer=helmPointer;helmPointer=null;const control=$('#helm');
 $('#helm-knob')?.style.setProperty('transform','translate(0px,0px)');control?.setAttribute('aria-valuenow','0');
 if(pointer!==null){try{if(control?.hasPointerCapture?.(pointer))control.releasePointerCapture(pointer);}catch{ /* Input is already neutral even if capture ended outside this document. */ }}}
function notify(text,duration=4500,priority=false){if(!text||(!priority&&performance.now()<discoveryUntil))return;$('#toast').textContent=text;$('#toast').classList.add('visible');toastUntil=performance.now()+duration;}
function storageError(){storageAvailable=false;$('#storage-warning').hidden=false;$('#storage-warning').textContent='本機儲存不可用：此航程仍可玩，關閉頁面後進度可能消失。';}
function save(){try{localStorage.setItem(SAVE,serialize(state));storageAvailable=true;$('#storage-warning').hidden=true;return true;}catch{storageError();return false;}}
function savePrefs(){try{localStorage.setItem(PREFS,JSON.stringify(prefs));}catch{storageError();}audio.setPrefs(prefs);document.body.classList.toggle('reduced',prefs.reducedMotion);}
async function unlock(){gesture=true;try{await audio.unlock();updateAudio();}catch{notify('音訊尚未載入；仍可使用畫面提示遊玩。');}}
let audioActive=null,audioAmbient=null;
function updateAudio(){const active=phase==='running'&&!paused&&!overlay,ambient=state.mode==='sailing'||state.mode==='diving';if(active!==audioActive||ambient!==audioAmbient){audioActive=active;audioAmbient=ambient;audio.setActive(active,ambient);}}
function setPhase(p){__tideClock.reset();phase=p;emit('game:state',{state:p});}
function invalidate(){choiceRevision++;panelKey='';render();updateMiniChart();updateTargetCue();}
function processEvents(events){
 if(!events||events.length===0)return;
 const batch=Array.isArray(events)?events:[events];let names='',urgent=false;
 for(const e of batch)if(e.type==='discovery'){const item=World.DISCOVERIES.find(d=>d.id===e.discoveryId);if(item)names+=(names?'、':'')+item.name;}
 for(const e of batch){
  if(e.type==='depart'){lastCuedSail=state.boat.sail;lastSailCueAt=-Infinity;}
  const danger=/^(damage|collision|rescue|warning|oxygen)$/.test(e.type);
  if(e.text&&(!names||danger)){notify(e.text,4500,danger);if(danger)urgent=true;}
  if(e.type==='bubble'||e.type==='station'){audio.play('bubble');flashControl('oxygen');}
  if(e.type==='valve-warning')audio.play('helm');
  if(danger)audio.play('danger');
  else if(/^(part|complete|lighthouse|ending|observation)$/.test(e.type)&&!names)audio.play('discovery');
  else if(/^(dock|deliver|delivery|result)$/.test(e.type))audio.play('dock');
  else if(/^(depart|dive|surface)$/.test(e.type))audio.play('sail');
  if(/^(dock|deliver|delivery|rescue|discovery|part|complete|lighthouse|observation|station)$/.test(e.type))save();
 }
 if(names){audio.play('discovery');if(!urgent){notify(`圖鑑新增：${names}。`,5000,true);discoveryUntil=performance.now()+5000;}}
 updateAudio();
}
function doAction(fn){try{discoveryUntil=0;if(phase==='ready')begin();const before=state.mode;const __events=fn();if(state.mode!==before)__tideClock.reset();processEvents(__events);if(state.mode!==before||['harbor','island','result'].includes(state.mode))save();invalidate();}catch(e){notify('這個動作未完成，請再試一次。');console.error(e);}}
function pause(value=true){if(!ready)return;paused=value;clearInput();if(value){setPhase('paused');showModal('pause');save();}else{closeModal(false);setPhase('running');}updateAudio();invalidate();}
function begin(){if(!initialized)return;lastCuedSail=state.boat.sail;lastSailCueAt=-Infinity;setPhase('running');paused=false;closeModal(false);invalidate();if(recoveryMessage){notify(recoveryMessage,6500);recoveryMessage='';}}
function restartVoyage(){if(!ready)return;clearInput();processEvents(rescue(state,'restart'));state.mode='harbor';state.currentIsland='harbor';state.lastSafeIsland='harbor';const home=byId('harbor');state.boat.x=home.dock.x;state.boat.z=home.dock.z;state.boat.sail=0;state.boat.speed=0;state.boat.hull=100;state.result=null;save();paused=false;closeModal(false);setPhase('running');invalidate();notify('已免費修復並返回母港。圖鑑、零件與交付紀錄保留。');}
function closeModal(resume=true){mapGesture?.dispose();overlay=null;setBackgroundInert(false);$('#modal').hidden=true;$('#modal-content').innerHTML='';clearInput();if(resume&&paused){paused=false;setPhase('running');}if(lastFocus?.isConnected)lastFocus.focus();else $('#pause-button').focus();updateAudio();}
function header(title,eyebrow='航海手冊'){return `<div class="modal-top"><div><span class="eyebrow">${eyebrow}</span><h2 id="modal-title">${title}</h2></div><button class="close" data-close aria-label="關閉">×</button></div>`;}
function setBackgroundInert(value){for(const el of document.body.children)if(!['modal','toast','storage-warning','loading'].includes(el.id)&&el.tagName!=='SCRIPT')el.inert=value;}
function showModal(type){mapGesture?.dispose();if(!overlay)lastFocus=document.activeElement;setBackgroundInert(true);overlay=type;clearInput();$('#modal').hidden=false;const box=$('#modal-content');
 if(type==='map'){box.innerHTML=header('七島海圖','YOUR CHART · 北方在上')+`<div class="map-layout"><div class="map-wrap" id="map-wrap"><svg id="chart" viewBox="-290 -290 580 580" role="img" aria-label="七島海圖，橙色虛線為選定航線"><defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#a3c3b7" stroke-width=".6"/></pattern></defs><rect x="-500" y="-500" width="1000" height="1000" fill="url(#grid)"/><g id="map-world"></g></svg><div class="map-actions"><button data-zoom="1.2" aria-label="放大海圖">＋</button><button data-zoom="0.8" aria-label="縮小海圖">−</button><button id="map-reset">復位</button></div></div><div class="map-copy"><span class="eyebrow">航前讀海</span><h3>順流，也要看潮。</h3><p id="map-forecast"></p><label class="field">本趟航線<select id="route-choice"><option value="0">安全外海路</option><option value="1">潮窗捷徑</option></select></label><p id="route-description"></p><div id="map-branch-options"></div><div id="map-mission"></div><ul><li>△ 你的船，朝尖端前進</li><li>○ 港口外側可靠泊</li><li>▰ 礁石：漲潮可越、退潮繞行</li><li>↝ 海流：箭頭為流向</li><li>◎ 旋流：可由外側繞開</li><li>◇ 淺水潛點：靠岸後下潛</li><li>● 觀測浮標：可略過；取樣佔貨艙，返港 +3 印記</li></ul><p class="note">開啟海圖時暫停潮汐與氧氣。可單指拖曳、雙指縮放，或使用 ＋／−。</p></div></div>`;$('#route-choice').value=routeIndex;$('#route-choice').onchange=e=>{routeIndex=+e.target.value;drawMap();};setupMap();drawMap();
 }else if(type==='journal'){box.innerHTML=header('把發現畫進海圖。','FIELD JOURNAL')+`<p>已登錄 ${state.discoveries.length}/${World.DISCOVERIES.length} · 燈塔零件 ${state.parts.length}/3 · 委託 ${state.completed.length}/${World.CONTRACTS.length}。${state.storyComplete?'燈塔已點亮；自由航程開放。':'把三個淺水點的零件帶往北方燈塔，再回母港。'}</p><div class="journal-grid">${World.DISCOVERIES.map(d=>`<article class="journal-entry ${state.discoveries.includes(d.id)?'':'locked'}"><span class="eyebrow">${esc(d.kind)} · ${esc(byId(d.islandId)?.name)}</span><h3>${state.discoveries.includes(d.id)?esc(d.name):'尚未記錄'}</h3><p>${state.discoveries.includes(d.id)?esc(d.description):'在對應島嶼調查或完成淺水探索。'}</p></article>`).join('')}</div><div class="rule"></div><h3>自己的航程紀錄</h3><p>${recordText()}</p><button id="export-journal">匯出航海誌 JSON</button>`;$('#export-journal').onclick=()=>{const savedLocally=save();download('tidebound-journal.json',{buildId:BUILD,state:JSON.parse(serialize(state)),savedLocally});};
 }else if(type==='help'){box.innerHTML=header('第一次出海。','HOW TO SAIL')+`<p>先選一份委託與帆裝，升帆出港。沿海圖到達目標島外的碼頭，收帆減速，按 E 靠岸與調查。在同一趟航程完成清單的每項調查，再回母港交付；中途返母港會結束本趟，下趟需重新調查，永久圖鑑與零件仍保留。第一份要比較珊瑚灣、青根島、琉璃礁與白羽島，兩次淺潛同時取得燈塔零件。</p><p>海上金色浮標是可選觀測。取樣需距離 9 公尺內、速度不超過 1.4 m/s，佔 1 格普通貨艙，回港可換 3 印記；也可繼續直航挑戰最快紀錄。浮標不會撞傷船。</p><table class="controls-table"><tr><td>A / D、← / →</td><td>轉舵，船首決定前進方向</td></tr><tr><td>W / S、↑ / ↓</td><td>增加 / 減少帆力；不是前進 / 後退</td></tr><tr><td>Space</td><td>快速收帆，降低慣性</td></tr><tr><td>E</td><td>靠岸 / 調查 / 潛水取得物件</td></tr><tr><td>M / C / Esc</td><td>海圖 / 鏡頭 / 暫停</td></tr><tr><td>潛水 WASD</td><td>在淺水區移動；靠近發光目標按 E，浮出鍵隨時返船</td></tr></table><p>觸控使用左側轉舵鍵及右側帆力三檔；潛水會增加上下鍵。拖曳海面右半部或滑鼠右鍵拖曳可繞船看景。</p><p>▰ 退潮露礁，順流加速，◎ 旋流有週期。港口「等下一潮」可直接推進時間。所有危險都有外海安全路。船體低於 25% 時請返最近港；船沉或氧氣耗盡會救援，普通貨物減半，主線零件與圖鑑保留。</p><p>三段淺潛依序為珊瑚→琉璃→星盤。先完成觀察站，再操作每 6 秒開關的潮汐閥，最後預判每 8 秒橫掃的守鐘洋流。青綠標記是下一站；完成站會補滿氧氣。標準航程補給 15 分鐘，新零件補滿，120／60／15 秒會提醒；耗盡救援。母港可選悠遊模式。</p><p>離線不扣資源。每 15 秒、暫停、靠港與發現後自動保存；重載後按「繼續航程」恢復船位與氧氣。基礎修復免費。</p><button class="primary" data-close>明白了，去看海</button>`;
 }else if(type==='restart'){box.innerHTML=header('結束這趟航程？','RETURN TO HARBOR')+`<p>返回母港並免費修船。未交付普通貨物減半，主線零件、圖鑑和完成紀錄保留。</p><div class="actions"><button data-close>繼續航行</button><button id="confirm-restart" class="primary">確認返港</button></div>`;$('#confirm-restart').onclick=restartVoyage;
 }else if(type==='reset'){box.innerHTML=header('清除整本航海誌？','ERASE LOCAL PROGRESS')+`<p>此操作會清除本機的零件、圖鑑、委託與最佳紀錄。可先從航海誌匯出備份。</p><div class="actions"><button data-close>保留進度</button><button id="confirm-reset">清除並重新開始</button></div>`;$('#confirm-reset').onclick=()=>{state=createState(1);save();closeModal();invalidate();notify('已建立全新航海誌。');};
 }else{box.innerHTML=header(paused?'把時間留給海。':'聲音與畫面','PAUSED · 已暫停')+`<p>潮汐、船體與氧氣均已停止。關閉此視窗即可繼續。</p><div class="settings-grid"><label>音樂 <input id="music" type="range" min="0" max="1" step="0.05" value="${prefs.music}"></label><label>音效 <input id="sfx" type="range" min="0" max="1" step="0.05" value="${prefs.sfx}"></label><label><input id="reduced" type="checkbox" ${prefs.reducedMotion?'checked':''}> 減少浪高與鏡頭動態</label><label>畫質 <select id="quality"><option value="auto">自動 · 適合此裝置</option><option value="high">標準 · 陰影</option><option value="low">節能 · 低 DPR</option></select></label></div><div class="actions"><button class="primary" data-close>繼續</button><button id="show-help">操作說明</button><button id="save-voyage">儲存航程</button><button id="restart-button">重新準備出海</button></div><div class="rule"></div><p class="note">${BUILD} · 保存 schema 1 · 進度只存此瀏覽器，無雲端同步。</p><button id="reset-button">清除本機進度…</button>`;$('#quality').value=prefs.quality;for(const k of ['music','sfx'])$('#'+k).oninput=e=>{prefs[k]=+e.target.value;savePrefs();};$('#reduced').onchange=e=>{prefs.reducedMotion=e.target.checked;savePrefs();};$('#quality').onchange=e=>{prefs.quality=e.target.value;savePrefs();};$('#save-voyage').onclick=()=>notify(save()?'航程已儲存。下次可從此刻繼續。':'航程未能儲存。請保留此頁，或先匯出航海誌備份。',6500);$('#show-help').onclick=()=>showModal('help');$('#restart-button').onclick=()=>showModal('restart');$('#reset-button').onclick=()=>showModal('reset');}
 box.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>closeModal());box.querySelector('button')?.focus();updateAudio();
}
function recordText(){const r=state.records||{},id=state.contractId,record=r.byContract?.[id],name=World.CONTRACTS.find(c=>c.id===id)?.name||'本委託';const time=Number.isFinite(record?.bestTime)?`${Math.floor(Math.round(record.bestTime)/60)} 分 ${Math.round(record.bestTime)%60} 秒`:'尚無';const current=r.byVariant?.[id]?.[state.rigId]?.[state.voyage.variantId||1],variantText=current?`本帆裝／海圖 ${state.voyage.variantId||1}：${Math.round(current.bestTime)} 秒 · ${current.rank} · 最多取樣 ${current.optionalSamples}。`:'本帆裝／海圖尚無紀錄。';return `${variantText} 重航目標：順風帆最快航程、穩定帆無損金牌、遠航帆最大取樣。舊版／跨帆裝綜合：${name}：完整航程最佳 ${time} · 最少損傷 ${Number.isFinite(record?.bestDamage)?Math.round(record.bestDamage)+'%':'尚無'}。僅比較本委託完成且無救援的航程；不同帆裝可挑戰。歷來返航 ${r.voyages||0} 次 · 救援 ${r.rescues||0} 次。航海印記 ${state.credits||0} 枚（僅供收藏，帆裝與修復免費）。`;}
function download(name,data){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
let mapView={x:-290,z:-290,size:580};
function setupMap(){mapView={x:-290,z:-290,size:580};const svg=$('#chart'),wrap=$('#map-wrap'),pointers=new Map();let previousDistance=0;
 const zoom=f=>{const old=mapView.size;mapView.size=Math.max(180,Math.min(800,old/f));mapView.x+=(old-mapView.size)/2;mapView.z+=(old-mapView.size)/2;svg.setAttribute('viewBox',`${mapView.x} ${mapView.z} ${mapView.size} ${mapView.size}`);};
 // Logical ownership ends before capture release, which may dispatch lostcapture.
 const owner={
  clear(){const ids=[...pointers.keys()];pointers.clear();previousDistance=0;for(const id of ids)try{if(wrap.hasPointerCapture(id))wrap.releasePointerCapture(id);}catch{}},
  dispose(){this.clear();if(mapGesture===this)mapGesture=null;}
 };mapGesture=owner;
 function endPointer(e){if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);previousDistance=0;try{if(wrap.hasPointerCapture(e.pointerId))wrap.releasePointerCapture(e.pointerId);}catch{}}
 wrap.onpointerdown=e=>{if(e.target.closest('button')||pointers.has(e.pointerId)||(e.pointerType==='mouse'&&e.button!==0))return;try{wrap.setPointerCapture(e.pointerId);}catch{return;}e.preventDefault();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});previousDistance=0;};
 wrap.onpointermove=e=>{const p=pointers.get(e.pointerId);if(!p)return;if(e.pointerType==='mouse'&&e.buttons===0){endPointer(e);return;}const dx=e.clientX-p.x,dy=e.clientY-p.y;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1){const f=mapView.size/wrap.clientWidth;mapView.x-=dx*f;mapView.z-=dy*f;svg.setAttribute('viewBox',`${mapView.x} ${mapView.z} ${mapView.size} ${mapView.size}`);}else{const [a,b]=[...pointers.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(previousDistance)zoom(d/previousDistance);previousDistance=d;}};
 wrap.onpointerup=wrap.onpointercancel=wrap.onlostpointercapture=endPointer;
 wrap.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>zoom(+b.dataset.zoom));$('#map-reset').onclick=()=>{mapView={x:-290,z:-290,size:580};zoom(1);};
}
function drawMap(){if(overlay!=='map')return;const planning=['harbor','result'].includes(state.mode),c=World.CONTRACTS.find(c=>c.id===(planning?selectedContract:state.contractId)),route=c?.routes?.[routeIndex],t=tideAt(state.time);let s='';
 for(const r of World.REEFS)s+=`<ellipse cx="${r.x}" cy="${r.z}" rx="${r.radius||r.r||15}" ry="${r.radius||r.r||15}" fill="#e6c997" opacity=".6"/><text x="${r.x-5}" y="${r.z+4}" style="font-size:14px">▰</text>`;
 for(const r of World.WHIRLS)s+=`<text x="${r.x-6}" y="${r.z+5}" style="font-size:20px">◎</text>`;
 for(const r of World.CURRENTS){const flow=currentAt(r.x,r.z,state.time,planning?selectedSeed:state.seed),angle=Math.atan2(flow.z,flow.x)*180/Math.PI;s+=`<text x="0" y="5" text-anchor="middle" transform="translate(${r.x},${r.z}) rotate(${angle})" style="font-size:19px">${flow.strength>.02?'↝':'·'}</text>`;}
 if(route?.waypoints)s+=`<polyline class="route" points="${route.waypoints.map(p=>`${p.x},${p.z}`).join(' ')}"/>`;
 if(!planning&&route?.legs){const goal=contractProgress(state).nextObjective,leg=route.legs.find(l=>l.toIslandId===(goal?.islandId||'harbor'));if(leg)s+=`<polyline class="active-leg" points="${leg.waypoints.map(p=>`${p.x},${p.z}`).join(' ')}"/>`;}
 for(const i of World.ISLANDS)s+=`<circle cx="${i.x}" cy="${i.z}" r="${i.radius}" fill="${typeof i.color==='string'?i.color:'#8cae88'}" stroke="#ede4bc" stroke-width="6"/><circle cx="${i.dock.x}" cy="${i.dock.z}" r="4" fill="#fff9dc" stroke="#285d60"/><text x="${i.x}" y="${i.z-i.radius-9}" text-anchor="middle">${esc(i.name)}</text>`;
 for(const p of World.voyageVariant(planning?selectedSeed:state.voyage.variantId||state.seed).observations)s+=`<g class="map-survey" data-observation="${p.id}"><title>${esc(p.name)}</title><circle cx="${p.x}" cy="${p.z}" r="3" fill="#b58030"/></g>`;
 for(const d of World.DIVE_SITES){const p=d.target||byId(d.islandId).dock;s+=`<text x="${p.x}" y="${p.z+4}" style="font-size:14px">◇</text>`;}
 s+=`<path id="map-boat" d="M0 -9L6 7L0 4L-6 7Z" transform="translate(${state.boat.x} ${state.boat.z}) rotate(${state.boat.heading*180/Math.PI})"/>`;
 const choice=state.mode==='sailing'?nearestRouteChoice(state):null,navigation=activeNavigation(state);if(choice)for(const option of choice.options)s+=`<polyline class="branch-${option.kind}" points="${[state.boat,...option.waypoints].map(p=>`${p.x},${p.z}`).join(' ')}"/>`;if(navigation)s+=`<polyline class="branch-selected" points="${[state.boat,...navigation.waypoints.slice(navigation.index)].map(p=>`${p.x},${p.z}`).join(' ')}"/>`;renderRouteButtons($('#map-branch-options'),choice,true);
 $('#map-world').innerHTML=s;$('#map-forecast').textContent=`現在 ${t.label} · ${Math.ceil(t.secondsToChange)} 秒後 ${t.nextLabel}。接著 ${(t.forecast||[]).map(f=>`${f.label}（${Math.ceil(f.startsIn??f.secondsUntil)}秒後）`).join(' → ')}`;$('#route-description').textContent=route?.description||'選擇委託後顯示航線。安全路永遠開放。';$('#map-mission').innerHTML=contractChecklist(c?.id,planning);
}
function renderPanel(){const key=`${state.mode}|${phase}|${state.currentIsland}|${state.discoveries.length}|${state.parts.length}|${state.completed.length}|${state.voyage.observed?.length}|${state.lighthouseFixed}|${state.storyComplete}|${paused}`;if(panelKey===key)return;panelKey=key;const panel=$('#panel'),menu=['harbor','island','result'].includes(state.mode)||phase==='ready';panel.hidden=!menu;document.body.classList.toggle('in-menu',menu);if(!menu)return;
 if(phase==='ready'&&['sailing','diving'].includes(state.mode)){panel.innerHTML=`<span class="eyebrow">WELCOME BACK · 航程已保存</span><h2>海風，等你回來。</h2><p>已恢復船位、航海誌與本趟調查。離線期間潮汐與氧氣均已停止。</p><div class="progress-line"><span>船體 ${Math.ceil(state.boat.hull)}%</span><span>零件 ${state.parts.length}/3</span></div><button id="continue-voyage" class="primary">繼續航程 ↗</button><button id="continue-map" class="secondary">先看海圖</button>`;$('#continue-voyage').onclick=()=>{unlock();begin();};$('#continue-map').onclick=()=>showModal('map');return;}
 if(state.mode==='result'&&phase!=='ready'){panel.innerHTML=`<span class="eyebrow">VOYAGE COMPLETE</span><h2>${esc(state.result?.title||'又一段航程，寫進海圖。')}</h2><p>${esc(state.result?.text||'已安全返航，進度與最佳紀錄保存在此裝置。')} ${state.result?.rank?`本趟 ${esc(state.result.rank.toUpperCase())} · 可選取樣 ${state.result.optionalSamples}`:''}</p><div class="progress-line"><span>圖鑑 ${state.discoveries.length}/${World.DISCOVERIES.length}</span><span>零件 ${state.parts.length}/3</span><span>委託 ${state.completed.length}/${World.CONTRACTS.length}</span></div><p class="note">${recordText()}</p><button class="primary" id="next-voyage">${state.storyComplete?'展開自由航程':'準備下一趟航程'} ↗</button><button class="secondary" id="result-journal">翻閱航海誌</button>`;$('#next-voyage').onclick=()=>{state.mode='harbor';state.result=null;invalidate();};$('#result-journal').onclick=()=>showModal('journal');return;}
 if(state.mode==='island'){const i=byId(state.currentIsland),site=World.DIVE_SITES.find(s=>s.islandId===i.id);panel.innerHTML=`<span class="eyebrow">ASHORE · 已安全靠泊</span><h2>${esc(i.name)}</h2><p>${i.id==='lighthouse'?'三份深海記憶，能讓這座燈塔再次發光。修復後返回母港，完成故事。':'收起帆，聽一聽島的聲音。調查岸邊的物種與遺跡，把發現寫入航海誌。'}</p>${i.id==='gull'||i.id==='mangrove'?`<p class="note" id="island-lesson">${i.id==='gull'?'燕鷗避開橫掃的洋流。星盤水庭的守鐘洋流每 8 秒循環，琥珀色預警 2 秒後橫掃；繞開有色圓圈即可安全通過。':'青根航誌：下一站琉璃礁有潮汐閥門，每 6 秒開關，青綠色可操作，琥珀色預告開啟。每個閥門都能補滿氧氣。'}</p>`:''}${contractChecklist()}<div class="progress-line"><span>船體 ${Math.round(state.boat.hull)}%</span><span>零件 ${state.parts.length}/3</span></div><button class="primary" id="investigate">${i.id==='lighthouse'?'調查 / 修復燈塔':'調查此島'} <kbd>E</kbd></button>${site?`<button class="primary" id="dive">淺水探索 · ${esc(site.name)}</button><p class="note">${site.oxygen} 秒氧氣 · ${World.diveStage(state,site.id).name}。${esc(diveShoreGuidance(site))}${site.id==='reef-dive'?'閥門每 6 秒循環，青綠時按 E。':site.id==='ruin-dive'?'入水有 2 秒緩衝，可先離開洋流圈。繞開珊瑚色洋流圈；琥珀色為 2 秒預警。':'觀察庇護、食物與育幼場。'}</p>`:''}<div class="actions"><button id="leave-island">回船，繼續航行 ↗</button><button id="island-map">查看海圖</button></div><p class="note">已在此安全港保存；重載回到這裡。</p>`;$('#investigate').onclick=()=>doAction(()=>interact(state));$('#dive')?.addEventListener('click',()=>{unlock();doAction(()=>startDive(state,site.id));});$('#leave-island').onclick=()=>{unlock();doAction(()=>depart(state,state.contractId||selectedContract,state.rigId||selectedRig));};$('#island-map').onclick=()=>showModal('map');return;}
 panel.innerHTML=`<span class="eyebrow">CHAPTER 01 · THE LIGHT WE BRING HOME</span><h2>${state.storyComplete?'海，仍有新故事。':'給海一盞燈。'}</h2><p>${phase==='ready'?'你是七島的新任航海員。選一份委託，沿海流尋找島嶼，讓北方燈塔重新發光。':'母港為你免費修船。選擇目的地、帆裝與航線，再把下一個發現帶回來。'}</p><button class="primary" id="depart">出港 · 開始航程 ↗</button><p class="note">W 升帆 · A D 轉舵 · 空白鍵收帆 · E 靠岸<br>也可在下方調整委託、帆裝與海流。</p><label class="field">01 / 這趟想帶回什麼<select id="contract">${World.CONTRACTS.map((c,i)=>`<option value="${c.id}">${state.completed.includes(c.id)?'✓ ':''}${String(i+1).padStart(2,'0')} ${esc(c.name)}</option>`).join('')}</select></label><p class="note" id="contract-note"></p><div id="contract-objectives"></div><label class="field">02 / 選一張帆<select id="rig">${World.RIGS.map(r=>`<option value="${r.id}">${esc(r.name)} · ${esc(r.description)}</option>`).join('')}</select></label><label class="field">03 / 遭遇海圖<select id="seed"><option value="1">01 · 信風晨航</option><option value="2">02 · 島間季流</option><option value="3">03 · 回聲航線</option></select></label><label class="field">04 / 遠航補給<select id="difficulty"><option value="standard">標準 · 15 分鐘補給</option><option value="relaxed">悠遊 · 不限遠航補給</option></select></label><p class="note">標準補給僅航行與潛水時消耗；首次完成每個零件補滿。耗盡會救援，永久進度保留。潛水仍需氧氣。</p><div class="actions"><button id="wait-tide">等下一潮</button><button id="plan-route">規劃航線</button><button id="help">操作說明</button></div><div class="rule"></div><div class="progress-line"><span>圖鑑 ${state.discoveries.length}/${World.DISCOVERIES.length}</span><span>零件 ${state.parts.length}/3</span><span>委託 ${state.completed.length}/${World.CONTRACTS.length}</span></div><p class="note">7 島手工海域 · 單人本機保存<br>${esc(recoveryMessage||'碰礁可修復，失敗可救援。放心出發。')}</p>`;
 $('#contract').value=selectedContract;$('#rig').value=selectedRig;$('#seed').value=selectedSeed;$('#difficulty').value=state.difficulty;$('#difficulty').onchange=e=>{state.difficulty=e.target.value;save();};const desc=()=>{$('#contract-note').textContent=World.CONTRACTS.find(c=>c.id===selectedContract)?.description||'';$('#contract-objectives').innerHTML=contractChecklist(selectedContract,true);};desc();$('#contract').onchange=e=>{selectedContract=e.target.value;desc();};$('#rig').onchange=e=>selectedRig=e.target.value;$('#seed').onchange=e=>selectedSeed=+e.target.value;$('#depart').onclick=()=>{unlock();audio.setActive(true,true);audio.play('sail',true);begin();state.seed=selectedSeed;markedObservation=null;doAction(()=>depart(state,selectedContract,selectedRig));notify('先按 W 升帆，A / D 轉舵。按 M 看海圖；到島外金色泊位收帆按 E。',6500);};$('#wait-tide').onclick=()=>{doAction(()=>advanceTide(state));save();};$('#plan-route').onclick=()=>showModal('map');$('#help').onclick=()=>showModal('help');
}
function contractChecklist(id=state.contractId,planning=false){
  const progress=contractProgress(state,id);
  if(!progress?.objectives)return '';
  return `<ol class="contract-checklist" aria-label="${planning?'委託要求':'本趟調查進度'}">${progress.objectives.map(o=>`<li class="${!planning&&o.done?'done':''}">${!planning&&o.done?'✓ ':''}${esc(o.name)}${o.kind==='dive'?' · 淺潛':''}</li>`).join('')}</ol>${!planning&&progress.readyToDeliver?'<p class="note">本趟調查齊備，返回潮音港交付。</p>':''}`;
}
let advicePoint=null,adviceSecond=-1,adviceSeed=-1,adviceText='';
function displayedObservationAdvice(point){const second=Math.floor(state.time);if(advicePoint!==point||adviceSecond!==second||adviceSeed!==state.seed){advicePoint=point;adviceSecond=second;adviceSeed=state.seed;adviceText=observationAdvice(point);}return adviceText;}
function observationAdvice(point){
  const flow=currentAt(point.x,point.z,state.time,state.seed);
  if(flow.strength>.12){
    const north=flow.z<0?'北':'南',east=flow.x<0?'西':'東';
    return `此處正向${Math.abs(flow.z)>Math.abs(flow.x)*2?north:Math.abs(flow.x)>Math.abs(flow.z)*2?east:north+east}流 ${flow.strength.toFixed(1)} m/s；靠近時收帆仍會漂移。可留在流道借力，或向外緣走穩定水路。`;
  }
  const reef=World.REEFS.find(r=>Math.hypot(r.x-point.x,r.z-point.z)<65);
  if(reef)return `${reef.name}${tideAt(state.time).height>reef.safeHeight?'目前水位可通行；仍要看下一潮預報':'目前露礁；沿海圖外側深水路繞行'}。`;
  return point.note;
}
function selectRoute(choice,optionId){
  markedObservation=null;doAction(()=>chooseRoute(state,choice.id,optionId));save();if(activeNavigation(state))$('#route-cancel').focus({preventScroll:true});
}
function renderRouteButtons(container,choice,inMap=false){
  const key=choice?`${choice.id}:${choice.direction}:${choice.entryIndex??0}:${choice.options.map(o=>`${o.id}:${o.available}`).join(',')}`:'';
  if(container.dataset.choice!==key){
    container.dataset.choice=key;container.replaceChildren();
    for(const option of choice?.options||[]){
      const button=document.createElement('button');button.type='button';button.disabled=option.available===false;
      const label=document.createElement('span');label.textContent=option.label;const cost=document.createElement('em'),detail=document.createElement('small');
      button.append(label,cost,detail);button.dataset.option=option.id;
      button.onclick=()=>{if(inMap)closeModal();selectRoute(choice,option.id);button.blur();};container.append(button);
    }
  }
  for(const option of choice?.options||[]){const button=container.querySelector(`[data-option="${option.id}"]`);if(button){button.querySelector('small').textContent=`${option.reason} ${option.condition||''}`;button.querySelector('em').textContent=`路點 ${option.distanceMetres} m · 約 ${option.estimatedSeconds} s`;}}
  if(inMap&&choice&&!container.querySelector('.route-estimate-note')){const note=document.createElement('p');note.className='route-estimate-note note';note.textContent='秒數按滿帆與目前流況估算到各自路點，不含轉舵、停船與後續航程。';container.append(note);}
}
const harvestedObservations=new Set(),skippedObservations=new Set();let harvestedSource=null,skippedSource=null,harvestedLength=-1,skippedLength=-1;
function refreshSurveySets(){
 const harvested=state.voyage.harvested,skipped=state.voyage.skippedObservations;
 if(harvestedSource!==harvested||harvestedLength!==harvested.length){harvestedSource=harvested;harvestedLength=harvested.length;harvestedObservations.clear();for(let i=0;i<harvested.length;i++)if(harvested[i].startsWith('observation:'))harvestedObservations.add(harvested[i].slice(12));}
 if(skippedSource!==skipped||skippedLength!==skipped.length){skippedSource=skipped;skippedLength=skipped.length;skippedObservations.clear();for(let i=0;i<skipped.length;i++)skippedObservations.add(skipped[i]);}
}
const routeCache={x:NaN,z:NaN,heading:NaN,second:-1,revision:-1,value:null};let choiceRevision=0;
function cachedRouteChoice(){
 const c=routeCache,b=state.boat,second=Math.floor(state.time);
 if(c.x!==b.x||c.z!==b.z||c.heading!==b.heading||c.second!==second||c.revision!==choiceRevision){c.x=b.x;c.z=b.z;c.heading=b.heading;c.second=second;c.revision=choiceRevision;c.value=nearestRouteChoice(state);}
 return c.value;
}
function renderRouteChoice(){
  const card=$('#route-choice-card');shownRouteChoice=null;
  if(state.mode!=='sailing'||phase!=='running'||paused||overlay){card.hidden=true;return;}
  const nearSample=state.cargo.length<rigById[state.rigId].capacity&&World.encounterVariant(state).observations.some(p=>Math.hypot(p.x-state.boat.x,p.z-state.boat.z)<=20&&(p.id===markedObservation||state.boat.speed<=1.4)&&!state.voyage.harvested.includes(`observation:${p.id}`)&&!state.voyage.skippedObservations?.includes(p.id));
  // Passing an unmarked sample must not hide a new route decision. Give a
  // deliberately targeted sample, or a boat already slowing to collect, priority.
  if(nearSample&&!activeNavigation(state)){card.hidden=true;return;}
  const navigation=activeNavigation(state),choice=cachedRouteChoice();card.hidden=!choice&&!navigation;$('#route-cancel').hidden=!navigation;if(navigation&&!choice){$('#route-choice-title').textContent=navigation.label;$('#route-choice-context').textContent='依藍色路點手動掌舵；取消引導可恢復原本任務目標。';renderRouteButtons($('#route-options'),null);return;}if(!choice)return;shownRouteChoice=choice;
  $('#route-choice-title').textContent=choice.name;
  $('#route-choice-context').textContent=navigation?`目前沿「${navigation.label}」。可比較前方海況與進港角度，改選下一段藍色引導；仍需手動掌舵。`:'選擇後依左上方位手動掌舵；藍色路點只提供引導，不會自動操船。';
  renderRouteButtons($('#route-options'),choice);
}
$('#route-branch-map').onclick=()=>showModal('map');$('#route-cancel').onclick=()=>{doAction(()=>cancelRoute(state));save();};
function renderSurveyChoice(){
  const card=$('#survey-choice');shownObservation=null;
  if(state.mode!=='sailing'||phase!=='running'||paused||overlay||shownRouteChoice||activeNavigation(state)){card.hidden=true;return;}
  const observations=World.encounterVariant(state).observations;refreshSurveySets();let point=null,distance2=Infinity;
  for(let i=0;i<observations.length;i++){const p=observations[i];if(harvestedObservations.has(p.id)||skippedObservations.has(p.id))continue;const dx=p.x-state.boat.x,dz=p.z-state.boat.z,d2=dx*dx+dz*dz;if(d2>2025)continue;if(p.id===markedObservation){point=p;distance2=d2;break;}if(d2<distance2){point=p;distance2=d2;}}
  card.hidden=!point;if(!point)return;shownObservation=point;shownObservationDistance=Math.sqrt(distance2);
  const capacity=rigById[state.rigId].capacity,full=state.cargo.length>=capacity;
  setText('#survey-title',`${point.name} · ${Math.round(shownObservationDistance)} m`);
  setText('#survey-detail',displayedObservationAdvice(point));
  setText('#survey-tradeoff',`取樣佔 1 格貨艙，返港 +3 印記；直航可省停船時間。貨艙 ${state.cargo.length}/${capacity}。`);
  const button=$('#survey-sample');button.disabled=full;
  setText('#survey-sample',full?'貨艙已滿':shownObservationDistance>9?(markedObservation===point.id?'已標記 · 依方位前進':'標記取樣點'):state.boat.speed>1.4?'收帆減速':'取得取樣 E');
}
$('#survey-sample').onclick=()=>{
  const point=shownObservation;if(!point)return;unlock();
  if(shownObservationDistance>9){markedObservation=point.id;notify('取樣點已標記。依左上方位航行，接近浮標後收帆減速。');}
  else if(state.boat.speed>1.4){clearInput();state.boat.sail=0;notify('已收帆。航速降到 1.4 m/s 後按 E 取樣。');}
  else doAction(()=>collectObservation(state,point.id));
  $('#survey-sample').blur();render();
};
$('#survey-pass').onclick=()=>{if(!shownObservation)return;const id=shownObservation.id;if(markedObservation===id)markedObservation=null;doAction(()=>skipObservation(state,id));$('#survey-pass').blur();};
function diveShoreGuidance(site){
 const tasks=state.diveTasks[site.id],name=World.DISCOVERIES.find(d=>d.id===site.discoveryId).name;
 if(state.voyage.observed.includes(site.discoveryId))return '本趟調查完成，可再次入水欣賞，或回船繼續航行。';
 if(tasks.opened)return state.parts.includes(site.partId)?`各站保持解鎖，沿引導前往${name}，按 E 記錄本趟重新調查。`:`各站已解鎖，前往金色目標取得零件：${site.partName}。`;
 return '依序完成發光站，每站補滿氧氣，再取零件。';
}
function targetInfo(){
  if(state.mode==='diving'){
    const site=World.DIVE_SITES.find(s=>s.id===state.activeDive)||World.DIVE_SITES.find(s=>s.islandId===state.currentIsland),target=World.diveTarget(state),stage=World.diveStage(state),tasks=state.diveTasks[site.id];
    const finalAction=state.parts.includes(site.partId)?`本趟重新調查：${World.DISCOVERIES.find(d=>d.id===site.discoveryId).name}`:`取得零件：${site.partName}`;
    return{title:`${stage.name} · ${tasks.completedStationIds.length}/${stage.stations.length}`,text:`${site.name} · ${state.diveCollected?'本趟調查完成，可浮出回船。':`目標約 ${Math.round(Math.hypot(target.x-state.diver.x,target.z-state.diver.z))} m；${tasks.opened?finalAction:target.name}，4.5 m 內按 E。${stage.mechanic==='valves'?`閥門${World.valvePhase(state.time,state.voyage.variantId)<3?'開啟 ✓':'關閉'} · 每 6 秒循環。`:stage.mechanic==='guardian'?'避開移動圓圈；琥珀色為預警。':''}`} 氣泡補氧。`};
  }
  const navigation=activeNavigation(state);
  if(state.mode==='sailing'&&navigation){
    const p=navigation.target,d=Math.hypot(p.x-state.boat.x,p.z-state.boat.z),bearing=(Math.atan2(p.x-state.boat.x,-(p.z-state.boat.z))*180/Math.PI+360)%360;
    return{title:navigation.label,text:`路點 ${navigation.index+1}/${navigation.waypoints.length} · 約 ${Math.round(d)} 公尺 · 方位 ${Math.round(bearing)}°。依藍色路點掌舵，完成後繼續委託。`};
  }
  if(state.lighthouseFixed&&!state.storyComplete)return{title:'帶著光，回家。',text:'燈塔已修復。返回南方母港，完成故事。'};
  if(state.mode==='sailing'&&markedObservation){
    const point=World.encounterVariant(state).observations.find(p=>p.id===markedObservation);
    if(point&&!state.voyage.harvested.includes(`observation:${point.id}`)){
      const distance=Math.hypot(point.x-state.boat.x,point.z-state.boat.z),bearing=(Math.atan2(point.x-state.boat.x,-(point.z-state.boat.z))*180/Math.PI+360)%360;
      return{title:`取樣 · ${point.name}`,text:`約 ${Math.round(distance)} 公尺 · 方位 ${Math.round(bearing)}°。金色浮標 9 公尺內收帆，低速按 E；可隨時略過。`};
    }
    markedObservation=null;
  }
  if(state.parts.length===3&&!state.lighthouseFixed)return{title:'點亮北方燈塔。',text:'三個零件已齊備。前往北方燈塔靠泊，調查修復。'};
  if(state.mode==='harbor'){
    const planned=World.CONTRACTS.find(c=>c.id===selectedContract);
    return{title:planned?.name||'準備出海。',text:`準備前往${byId(planned?.islandId)?.name||'七島'}。先看航線與潮汐，再按 W 升帆。`};
  }
  const c=World.CONTRACTS.find(c=>c.id===state.contractId);
  if(c&&state.mode==='sailing'){
    const progress=contractProgress(state),has=progress.readyToDeliver,next=progress.nextObjective,i=byId(has?'harbor':next?.islandId||c.islandId),d=Math.hypot(state.boat.x-i.dock.x,state.boat.z-i.dock.z);
    return{title:has?'把發現帶回母港。':c.name,text:`${i.name} · ${Math.round((Math.atan2(i.dock.x-state.boat.x,-(i.dock.z-state.boat.z))*180/Math.PI+360)%360)}° · ${Math.round(d)} m · ${has?'靠泊交付後結算':`調查 ${progress.completedCount}/${progress.total} · ${next?.kind==='dive'?'靠岸後下潛':'到金色泊位收帆，按 E 靠岸'}`}`};
  }
  return{title:state.storyComplete?'七島，繼續探索。':'給海一盞燈。',text:state.storyComplete?'自由航程已開放。補齊圖鑑，或換帆裝與航線挑戰紀錄。':'尋找三個淺水零件，修復燈塔並安全返航。'};
}
function setText(selector,value){const el=$(selector);if(el.textContent!==String(value))el.textContent=value;}
let uiTideSecond=-1,uiTide=null;
function displayedTide(){const second=Math.floor(state.time);if(second!==uiTideSecond){uiTideSecond=second;uiTide=tideAt(state.time);}return uiTide;}
function render(){
 setText('#supply-clock',state.difficulty==='relaxed'||state.storyComplete?'補給 ∞ · 悠遊':`補給 ${Math.floor(Math.ceil(state.supplyRemaining)/60)}:${String(Math.ceil(state.supplyRemaining)%60).padStart(2,'0')} · 新零件補滿`);$('#supply-clock').classList.toggle('urgent',state.difficulty==='standard'&&state.supplyRemaining<120);const tasksEl=$('#dive-checklist');tasksEl.hidden=state.mode!=='diving'||phase!=='running';if(!tasksEl.hidden){const stage=World.diveStage(state),tasks=state.diveTasks[state.activeDive],key=state.activeDive+':'+tasks.completedStationIds.join(',')+state.diveCollected+':'+state.parts.join(',');if(tasksEl.dataset.key!==key){tasksEl.dataset.key=key;const site=World.DIVE_SITES.find(s=>s.id===state.activeDive),discovery=World.DISCOVERIES.find(d=>d.id===site.discoveryId),finalLabel=state.diveCollected?'✓ 本趟調查完成 · 可浮出回船':!tasks.opened?'完成各站解開零件':state.parts.includes(site.partId)?`◇ 本趟重新調查：${discovery.name}`:`◇ 前往零件：${site.partName}`;tasksEl.innerHTML=`<span class="eyebrow">${esc(stage.name)} · 每站補滿氧氣</span><ol>${stage.stations.map(p=>`<li class="${tasks.completedStationIds.includes(p.id)?'done':''}">${tasks.completedStationIds.includes(p.id)?'✓ ':''}${esc(p.name)}</li>`).join('')}<li class="${state.diveCollected?'done':''}">${esc(finalLabel)}</li></ol>`;}}
 const hint=state.mode==='diving'?'W A S D / 方向鍵 游動 · E 取得物件 · 浮出回船 返回船上 · M 海圖 · Esc 暫停':'A D 轉舵 · W S 帆力 · SPACE 收帆 · E 靠岸 · M 海圖 · C 視角';if($('#keyboard-hint').textContent!==hint)$('#keyboard-hint').textContent=hint;renderPanel();renderRouteChoice();renderSurveyChoice();const t=displayedTide(),goal=targetInfo();setText('#objective',goal.title);setText('#objective-detail',goal.text);setText('#hull-label',`${Math.ceil(state.boat.hull)}%`);$('#hull-meter').value=state.boat.hull;const diving=state.mode==='diving';document.body.classList.toggle('diving',diving);$('#oxygen-row').hidden=!diving;setText('#oxygen-label',`${Math.ceil(state.oxygen||0)} 秒`);$('#oxygen-meter').max=World.DIVE_SITES.find(s=>s.id===state.activeDive)?.oxygen||55;$('#oxygen-meter').value=state.oxygen||0;$('#surface-button').hidden=!diving;$('#sail-label').textContent=diving?'潛水 · WASD 方向移動':`帆力 ${Math.round(state.boat.sail*100)}% · ${Math.abs(state.boat.speed||0).toFixed(1)} m/s`;$('#tide-label').textContent=`${t.label} · ${Math.ceil(t.secondsToChange)}s`;$('#forecast').textContent=`接著 ${t.nextLabel} → ${t.forecast?.[1]?.label||''}`;$('#voyage-time').textContent=`${String(Math.floor((state.elapsed||0)/60)).padStart(2,'0')}:${String(Math.floor((state.elapsed||0)%60)).padStart(2,'0')}`;$('#compass-arrow').style.transform=`rotate(${state.boat.heading*180/Math.PI}deg)`;$('#bearing-label').textContent=`${((Math.round(state.boat.heading*180/Math.PI)%360)+360)%360}°`;const current=currentAt(state.boat.x,state.boat.z,state.time,state.seed);$('#flow-arrow').style.display='inline-block';$('#flow-arrow').style.transform=`rotate(${Math.atan2(current.z||0,current.x||0)*180/Math.PI}deg)`;$('#safety-warning').textContent=state.boat.hull<25?'⚠ 船體低於 25%，請靠最近港口免費修復。':'';const nearSurvey=state.mode==='sailing'&&World.encounterVariant(state).observations.some(p=>!state.voyage.harvested.includes(`observation:${p.id}`)&&Math.hypot(p.x-state.boat.x,p.z-state.boat.z)<=9),nearDock=World.ISLANDS.some(i=>Math.hypot(i.dock.x-state.boat.x,i.dock.z-state.boat.z)<=13);const action=diving?'調查 / 取得 <kbd>E</kbd>':nearSurvey&&!nearDock?'觀測取樣 <kbd>E</kbd>':'靠岸 / 調查 <kbd>E</kbd>';const interactButton=$('#interact-button');if(interactButton.dataset.action!==action){interactButton.dataset.action=action;interactButton.innerHTML=action;}document.querySelectorAll('[data-sail]').forEach(b=>b.classList.toggle('selected',Math.abs(state.boat.sail-+b.dataset.sail)<.08));document.querySelectorAll('.dive-control').forEach(b=>b.hidden=!diving);}
function actionInteract(){if(paused||overlay||phase!=='running')return;doAction(()=>interact(state));}
function toggleCamera(){prefs.camera=prefs.camera==='overhead'?'follow':'overhead';scene?.setCamera(prefs.camera);savePrefs();notify(prefs.camera==='overhead'?'斜俯瞰鏡頭':'追船鏡頭');}
// Prepare the output graph on the press gesture, before the button commits on click.
document.addEventListener('pointerdown',e=>{if(ready&&!gesture&&e.target.closest('button'))unlock();},true);
document.addEventListener('keydown',e=>{if(!ready)return;if(e.ctrlKey||e.altKey||e.metaKey)return;const key=e.key.toLowerCase();if(!gesture&&e.target.tagName==='BUTTON'&&(key==='enter'||key===' '))unlock();if(e.repeat&&(key==='escape'||key==='m'||key==='c')){e.preventDefault();return;}if(overlay){if(key==='escape'||(key==='m'&&overlay==='map')){e.preventDefault();closeModal();}if(key==='tab'){const f=[...$('#modal-content').querySelectorAll('button,input,select')].filter(x=>!x.disabled&&x.getClientRects().length);if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f.at(-1)?.focus();}else if(!e.shiftKey&&document.activeElement===f.at(-1)){e.preventDefault();f[0]?.focus();}}return;}if(['input','select','textarea'].includes(e.target.tagName.toLowerCase())&&key!=='escape')return;if(e.target.tagName==='BUTTON'&&key===' '&&!['sailing','diving'].includes(state.mode))return;if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','e','m','c','escape'].includes(key)){e.preventDefault();if(!gesture)unlock();}if(!e.repeat){if(key==='escape')pause(!paused);if(key==='m')showModal('map');if(key==='c')toggleCamera();if(key==='e')actionInteract();}if(!keys.has(key)){if(!e.repeat&&__tideEligible())cueKeyIntent(key);keys.add(key);__tideInput();}});document.addEventListener('keyup',e=>{if(keys.delete(e.key.toLowerCase()))__tideInput();});
const steer=$('.steering');for(const [dir,label]of [['forward','↑'],['back','↓']]){const b=document.createElement('button');b.dataset.hold=dir;b.textContent=label;b.className='dive-control';b.setAttribute('aria-label',dir==='forward'?'向前潛游':'向後潛游');b.hidden=true;steer.append(b);}
const helm=document.createElement('div');helm.id='helm';helm.setAttribute('role','slider');helm.tabIndex=0;helm.setAttribute('aria-label','轉舵搖桿，潛水時可向四方游動');helm.setAttribute('aria-valuemin','-100');helm.setAttribute('aria-valuemax','100');helm.setAttribute('aria-valuenow','0');helm.innerHTML='<span id="helm-knob">✦</span>';steer.prepend(helm);
function moveHelm(e){if(e.pointerId!==helmPointer||paused||overlay)return;const rect=helm.getBoundingClientRect(),dx=e.clientX-rect.left-rect.width/2,dy=e.clientY-rect.top-rect.height/2;const radius=rect.width*.32,scale=Math.max(radius,Math.hypot(dx,dy));if(helmInput.x!==dx/scale||helmInput.y!==dy/scale){helmInput={x:dx/scale,y:dy/scale};__tideInput();}$('#helm-knob').style.transform=`translate(${helmInput.x*radius}px,${helmInput.y*radius}px)`;helm.setAttribute('aria-valuenow',String(Math.round(helmInput.x*100)));}
helm.onpointerdown=e=>{if(paused||overlay||helmPointer!==null)return;e.preventDefault();unlock();try{helm.setPointerCapture(e.pointerId);}catch{return;}helmPointer=e.pointerId;if(__tideEligible()){audio.play('helm');flashControl('helm');}moveHelm(e);};helm.onpointermove=e=>{if(e.pointerId===helmPointer)moveHelm(e);};helm.onpointerup=helm.onpointercancel=helm.onlostpointercapture=e=>{if(e.pointerId!==helmPointer)return;helmPointer=null;if(helmInput.x!==0||helmInput.y!==0){helmInput={x:0,y:0};__tideInput();}$('#helm-knob').style.transform='translate(0px,0px)';helm.setAttribute('aria-valuenow','0');};
document.querySelectorAll('[data-hold]').forEach(b=>{b.onpointerdown=e=>{if(paused||overlay||holdOwners.has(e.pointerId))return;e.preventDefault();unlock();try{b.setPointerCapture(e.pointerId);}catch{return;}if(__tideEligible()){audio.play('helm');flashControl('helm');}holdOwners.set(e.pointerId,b);holds.set(e.pointerId,b.dataset.hold);__tideInput();};b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{if(holdOwners.get(e.pointerId)!==b)return;holdOwners.delete(e.pointerId);if(holds.delete(e.pointerId))__tideInput();};});document.querySelectorAll('[data-sail]').forEach(b=>b.onclick=()=>{if(!__tideEligible()||state.mode!=='sailing')return;unlock();const before=state.boat.sail;if(state.boat.sail!==+b.dataset.sail){state.boat.sail=+b.dataset.sail;__tideInput();}if(before!==state.boat.sail)cueSailIntent('preset',performance.now());b.blur();});$('#interact-button').onclick=()=>{unlock();actionInteract();$('#interact-button').blur();};$('#surface-button').onclick=()=>doAction(()=>surface(state));$('#mini-chart').onclick=()=>showModal('map');$('#map-button').onclick=()=>showModal('map');$('#journal-button').onclick=()=>showModal('journal');$('#camera-button').onclick=toggleCamera;$('#pause-button').onclick=()=>pause(!paused);
$('#sea').oncontextmenu=e=>e.preventDefault();$('#sea').onpointerdown=e=>{if(paused||overlay||orbitPointer)return;if(e.button===2||(e.pointerType==='touch'&&e.clientX>innerWidth/2)){try{$('#sea').setPointerCapture(e.pointerId);}catch{return;}orbitPointer={id:e.pointerId,x:e.clientX};}};$('#sea').onpointermove=e=>{if(orbitPointer?.id===e.pointerId){scene?.orbit((e.clientX-orbitPointer.x)*.006);orbitPointer.x=e.clientX;}};$('#sea').onpointerup=$('#sea').onpointercancel=$('#sea').onlostpointercapture=e=>{if(orbitPointer?.id!==e.pointerId)return;orbitPointer=null;try{if($('#sea').hasPointerCapture(e.pointerId))$('#sea').releasePointerCapture(e.pointerId);}catch{}};

window.addEventListener('blur',()=>{clearInput();if(phase==='running')pause();});document.addEventListener('visibilitychange',()=>{clearInput();if(document.hidden&&phase==='running')pause();});window.addEventListener('pagehide',e=>{clearInput();save();if(!e.persisted){__tideClock.dispose();physicsScheduler.dispose();audio.dispose();scene?.dispose();}});window.addEventListener('pageshow',e=>{if(e.persisted)pause();});
window.addEventListener('message',e=>{if(e.source!==window.parent||e.origin!==location.origin||!session)return;const m=e.data;if(!m||m.protocol!=='stteak-game'||m.version!==1||m.sessionId!==session||!m.payload||typeof m.payload!=='object'||Array.isArray(m.payload))return;if(m.type==='host:init'){if(m.payload.gameId!=='tidebound'||typeof m.payload.title!=='string'||typeof m.payload.image!=='string')return;initialized=true;if(ready)emit('game:ready',{capabilities:['pause','resume','restart','keyboard','touch']});return;}if(!initialized||!ready)return;if(m.type==='host:start'&&phase==='ready')begin();if(m.type==='host:pause')pause();if(m.type==='host:resume')pause(false);if(m.type==='host:restart')restartVoyage();});
const controls={turn:0,sailDelta:0,brake:false,diveX:0,diveZ:0};
function input(){let left=keys.has('a')||keys.has('arrowleft'),right=keys.has('d')||keys.has('arrowright'),forward=keys.has('w')||keys.has('arrowup'),back=keys.has('s')||keys.has('arrowdown');for(const h of holds.values()){if(h==='left')left=true;else if(h==='right')right=true;else if(h==='forward')forward=true;else if(h==='back')back=true;}controls.turn=controls.diveX=Math.max(-1,Math.min(1,Number(right)-Number(left)+helmInput.x));controls.sailDelta=Number(forward)-Number(back);controls.brake=keys.has(' ');controls.diveZ=Math.max(-1,Math.min(1,Number(back)-Number(forward)+helmInput.y));return controls;}
const cueExpiry={sail:0,helm:0,oxygen:0};
function flashControl(kind,now=performance.now()){const el=$(kind==='oxygen'?'#oxygen-row':kind==='helm'?'#bearing-label':'#sail-label');cueExpiry[kind]=now+350;el?.classList.add('action-cue');if(el)el.dataset.cueAt=String(now);}
function cueSailIntent(kind,now){audio.play('sail',true);flashControl('sail',now);lastSailCueAt=now;lastCuedSail=state.boat.sail;}
function cueKeyIntent(key){const forward=key==='w'||key==='arrowup',back=key==='s'||key==='arrowdown',left=key==='a'||key==='arrowleft',right=key==='d'||key==='arrowright';if(state.mode==='sailing'&&(forward||back||key===' ')){if(forward&&(keys.has('w')||keys.has('arrowup')))return;if(back&&(keys.has('s')||keys.has('arrowdown')))return;cueSailIntent(key===' '?'brake':forward?'raise':'lower',performance.now());}else if(left||right||state.mode==='diving'&&(forward||back)){if(left&&(keys.has('a')||keys.has('arrowleft'))||right&&(keys.has('d')||keys.has('arrowright')))return;audio.play('helm');flashControl('helm');}}
let lastSailCueAt=-Infinity,lastCuedSail=state.boat.sail;
function sailFeedback(before,after,userControlled,now){
 if(!userControlled||before===after)return;
 if((Math.abs(after-lastCuedSail)>=.1||(before>0&&after===0))&&now-lastSailCueAt>=500){audio.play('sail');lastSailCueAt=now;lastCuedSail=after;}
}
const cpu={step:{count:0,total:0,max:0,samples:new Float32Array(2048)},scene:{count:0,total:0,max:0,samples:new Float32Array(2048)},hud:{count:0,total:0,max:0,samples:new Float32Array(2048)}};
function timing(key,start){const v=performance.now()-start,m=cpu[key];m.samples[m.count%2048]=v;m.count++;m.total+=v;m.max=Math.max(m.max,v);}
const stepEvents=[],sceneOptions={...prefs,paused:false};
let autoSaveAt=0,perfTotal=0,perfCount=0,contextLost=false;
// Both task and RAF admission use performance.now(), never a stale RAF timestamp.
function advancePhysics(now){
 const eligible=__tideEligible()&&!contextLost,before=state.mode,admit=__tideClock.frame(now,eligible,state.mode);
 if(eligible&&admit.dt>0){__tideClock.begin();const beforeSail=state.boat.sail,start=performance.now();const events=step(state,admit.dt,controls,stepEvents);timing('step',start);if(pendingInputAt>=0){inputLatencySamples[inputCount++%256]=Math.max(0,performance.now()-pendingInputAt-((scene?.renderTotal()||0)-pendingRenderAt));pendingInputAt=-1;}__tideClock.end();sailFeedback(beforeSail,state.boat.sail,state.mode==='sailing'&&(controls.sailDelta!==0||controls.brake),now);processEvents(events);if(state.mode!==before){physicsScheduler.invalidate();__tideClock.reset();save();invalidate();}}
 return eligible&&admit.dt>0;
}
const physicsScheduler=createPhysicsScheduler({advance:advancePhysics,eligible:()=>__tideEligible()&&!contextLost});
let previousRAF=null;
function frame(now){
 if(__tideClock.isDisposed())return;
 const raw=previousRAF===null?0:(now-previousRAF)/1000;previousRAF=now;
 const dt=Number.isFinite(raw)&&raw>0?Math.min(.1,raw):0;
 advancePhysics(performance.now());
 if(!contextLost){const start=performance.now();sceneOptions.quality=prefs.quality;sceneOptions.reducedMotion=prefs.reducedMotion;sceneOptions.paused=paused||!!overlay||phase!=='running';const sceneMs=scene.update(state,dt,sceneOptions);timing('scene',performance.now()-sceneMs);}
 if(frameCount++%8===0||now-uiTime>180){const start=performance.now();render();updateMiniChart();updateTargetCue();timing('hud',start);uiTime=now;}
 if(now>toastUntil&&$('#toast').classList.contains('visible'))$('#toast').classList.remove('visible');if(now>cueExpiry.sail)$('#sail-label').classList.remove('action-cue');if(now>cueExpiry.helm)$('#bearing-label').classList.remove('action-cue');if(now>cueExpiry.oxygen)$('#oxygen-row').classList.remove('action-cue');
 if(phase==='running'&&now-autoSaveAt>15000){save();autoSaveAt=now;}
 if(frameCount>30&&Number.isFinite(raw)&&raw>0&&raw<1){const ms=raw*1000;samples.push(ms);if(samples.length>3600)samples.shift();perfTotal+=ms;perfCount++;}
 requestAnimationFrame(frame);
}
function updateMiniChart(){
 const mini=$('#mini-chart');mini.hidden=!['sailing','diving'].includes(state.mode)||phase!=='running';if(mini.hidden)return;
 const progress=contractProgress(state),goal=byId(state.parts.length===3&&!state.lighthouseFixed?'lighthouse':state.lighthouseFixed&&!state.storyComplete?'harbor':progress.nextObjective?.islandId||'harbor');
 const boat=state.mode==='diving'?state.diver:state.boat;
 if(!mini.dataset.built){$('#mini-world').innerHTML=World.ISLANDS.map(i=>`<circle data-island="${i.id}" cx="${i.x}" cy="${i.z}" r="${i.radius}" fill="#8eaf99" stroke="#eff3d7" stroke-width="4"/>`).join('')+World.REEFS.map(i=>`<circle cx="${i.x}" cy="${i.z}" r="${i.radius}" fill="#edab73" opacity=".6"/>`).join('')+'<line id="mini-line" stroke="#f9d295" stroke-width="3" stroke-dasharray="10 7"/><path id="mini-boat" d="M0 -12L8 10L0 6L-8 10Z" fill="#fff8df" stroke="#173e45" stroke-width="2"/>';mini.dataset.built='true';}
 const line=$('#mini-line');for(const [k,v]of Object.entries({x1:boat.x,y1:boat.z,x2:goal.dock.x,y2:goal.dock.z}))line.setAttribute(k,v);
 $('#mini-boat').setAttribute('transform',`translate(${boat.x},${boat.z}) rotate(${state.boat.heading*180/Math.PI})`);
 if(mini.dataset.goal!==goal.id){mini.dataset.goal=goal.id;for(const el of mini.querySelectorAll('[data-island]'))el.setAttribute('fill',el.dataset.island===goal.id?'#ffd595':'#8eaf99');$('#mini-goal').textContent=goal.name;}

}

const supplyClock=document.createElement('span');supplyClock.id='supply-clock';$('#voyage-time').parentElement.append(supplyClock);const diveChecklist=document.createElement('div');diveChecklist.id='dive-checklist';diveChecklist.hidden=true;$('#objective-detail').parentElement.append(diveChecklist);
const cueProjection={x:0,y:0,z:0};
const targetCue=document.createElement('div');targetCue.id='dive-direction';targetCue.hidden=true;targetCue.innerHTML='<span aria-hidden="true">➜</span><small></small>';document.body.append(targetCue);
function updateTargetCue(){
 const diving=state.mode==='diving';targetCue.hidden=!diving||state.diveCollected||phase!=='running'||paused||!!overlay;if(targetCue.hidden)return;
 const target=World.diveTarget(state),p=scene.project(target.x,-6.8,target.z,cueProjection),left=340,right=innerWidth-90,top=130,bottom=innerHeight-230;
 const x=Math.max(left,Math.min(right,p.x)),y=Math.max(top,Math.min(bottom,p.y));targetCue.hidden=p.z<1&&p.x>=left&&p.x<=right&&p.y>=top&&p.y<=bottom;if(targetCue.hidden)return;
 targetCue.style.left=x+'px';targetCue.style.top=y+'px';targetCue.querySelector('span').style.transform=`rotate(${Math.atan2(p.y-y,p.x-x)}rad)`;targetCue.querySelector('small').textContent=`目標 ${Math.round(Math.hypot(target.x-state.diver.x,target.z-state.diver.z))} m`;
}

const audioPreparation=audio.prepare().catch(()=>{recoveryMessage='音訊無法準備，已靜音；仍可依畫面提示遊玩。';prefs.music=0;prefs.sfx=0;});
try{scene=createScene($('#sea'),World);scene.setCamera(prefs.camera);document.body.classList.toggle('software',scene.stats().software);$('#sea').addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;pause();notify('繪圖暫停，正在等待顯示裝置恢復。',20000);});$('#sea').addEventListener('webglcontextrestored',()=>{contextLost=false;scene.resize();notify('海域已恢復。按繼續返回航程。');});window.addEventListener('resize',()=>scene.resize());scene.resize();await audioPreparation;savePrefs();$('#loading').hidden=true;ready=true;render();if(initialized)emit('game:ready',{capabilities:['pause','resume','restart','keyboard','touch']});if(!storageAvailable)storageError();requestAnimationFrame(frame);window.tidebound=Object.freeze({buildId:BUILD,snapshot:()=>structuredClone(state),metrics:()=>{const sorted=[...samples].sort((a,b)=>a-b);return{inputResponse:{method:'control update during input dispatch',count:inputProcessingCount,p95:Array.from(inputProcessingSamples.subarray(0,Math.min(inputProcessingCount,256))).sort((a,b)=>a-b)[Math.floor(Math.min(inputProcessingCount,256)*.95)]||0},physicsInputQueue:{method:'event to positive physics step minus actual rendering duration',count:inputCount,p50:Array.from(inputLatencySamples.subarray(0,Math.min(inputCount,256))).sort((a,b)=>a-b)[Math.floor(Math.min(inputCount,256)*.5)]||0,max:Math.max(0,...inputLatencySamples),p95:Array.from(inputLatencySamples.subarray(0,Math.min(inputCount,256))).sort((a,b)=>a-b)[Math.floor(Math.min(inputCount,256)*.95)]||0},frames:samples.length,average:perfCount?perfTotal/perfCount:null,contextLost,cpu:Object.fromEntries(Object.entries(cpu).map(([k,v])=>[k,{average:v.total/(v.count||1),max:v.max,count:v.count,p95:Array.from(v.samples.subarray(0,Math.min(v.count,2048))).sort((a,b)=>a-b)[Math.floor(Math.min(v.count,2048)*.95)]||0}])),p50:sorted[Math.floor(sorted.length*.5)]||null,p95:sorted[Math.floor(sorted.length*.95)]||null,renderer:scene.stats(),audio:audio.stats(),phase,paused,overlay,storageAvailable};}});}catch(e){console.error(e);$('#loading').innerHTML='<span>≈</span><h1>海域暫時無法開啟。</h1><p>此遊戲需要支援 WebGL 2 的瀏覽器。請確認硬體加速已開啟後重試。</p><button onclick="location.reload()">重新載入</button>';emit('game:error',{message:'3D 海域初始化失敗。請使用支援 WebGL 2 的瀏覽器並重試。'});}

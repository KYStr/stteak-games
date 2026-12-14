import { CARS,TRACKS,COLORS,DECALS,PHYSICS_VERSION,TRACK_VERSION } from './content.js';
import { validGhost } from './physics.js';

export const SAVE_KEY='stteak:neon-drift:save';
export const BACKUP_KEY=`${SAVE_KEY}:backup`;
export const SAVE_VERSION=2;
export const DEFAULT_SETTINGS=Object.freeze({
  carId:'comet',trackId:'harbor',mode:'time',colorId:'cyan',decalId:'none',sensitivity:1,
  sensitivityByCar:{comet:1,stinger:1,phantom:1},autoThrottle:true,ghost:true,volume:.55,musicVolume:.28,
  reducedMotion:false,speedFov:true,quality:'auto',touchControls:null,
});
const rank={none:0,bronze:1,silver:2,gold:3};
const plain=value=>value&&typeof value==='object'&&!Array.isArray(value);
const finite=value=>typeof value==='number'&&Number.isFinite(value);
const positive=value=>finite(value)&&value>0;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function emptySave(){return {schemaVersion:SAVE_VERSION,physicsVersion:PHYSICS_VERSION,trackVersion:TRACK_VERSION,
  settings:{...DEFAULT_SETTINGS,sensitivityByCar:{...DEFAULT_SETTINGS.sensitivityByCar}},records:{},tourRecords:{},tourBests:{},unlocks:{medals:0,colors:['cyan','rose'],decals:['none']},tutorialComplete:false,notice:''};}
function getStorage(storage) {
  if(storage)return storage;
  try{return globalThis.localStorage||null;}catch{return null;}
}
function settingsFrom(raw={}) {
  const out={...DEFAULT_SETTINGS,sensitivityByCar:{...DEFAULT_SETTINGS.sensitivityByCar}};
  if(CARS.some(c=>c.id===raw.carId))out.carId=raw.carId;
  if(TRACKS.some(t=>t.id===raw.trackId))out.trackId=raw.trackId;
  if(['time','drift'].includes(raw.mode))out.mode=raw.mode;
  if(COLORS.some(c=>c.id===raw.colorId))out.colorId=raw.colorId;
  if(DECALS.some(d=>d.id===raw.decalId))out.decalId=raw.decalId;
  for(const key of ['autoThrottle','ghost','reducedMotion','speedFov','touchControls'])if(typeof raw[key]==='boolean')out[key]=raw[key];
  for(const key of ['volume','musicVolume'])if(finite(raw[key]))out[key]=clamp(raw[key],0,1);
  if(['auto','low','medium','high'].includes(raw.quality))out.quality=raw.quality;
  if(raw.quality==='balanced')out.quality='medium';
  if([0,1,2].includes(raw.sensitivity))out.sensitivity=raw.sensitivity;
  if(plain(raw.sensitivityByCar)) {
    for(const car of CARS)if([0,1,2].includes(raw.sensitivityByCar[car.id]))out.sensitivityByCar[car.id]=raw.sensitivityByCar[car.id];
  }else out.sensitivityByCar[out.carId]=out.sensitivity;
  out.sensitivity=out.sensitivityByCar[out.carId];
  return out;
}
function unlocksFor(records,tourRecords={},previous={}) {
  const cards=new Set();
  for(const track of TRACKS)for(const mode of ['time','drift']){const key=`${track.id}:${mode}`;if(rank[records[key]?.medal]>0||Object.keys(tourRecords).some(k=>k.startsWith(`tour:${key}:${track.id}:`)&&rank[tourRecords[k]?.medal]>0))cards.add(key);}
  const earned=cards.size;
  // Cosmetics remain readable even if a damaged or migrated record loses its detailed timing data.
  const retained=Number.isInteger(previous.medals)?clamp(previous.medals,0,6):0;
  const medals=Math.max(earned,retained);
  return {medals,colors:COLORS.filter(c=>c.unlock<=medals).map(c=>c.id),decals:DECALS.filter(c=>c.unlock<=medals).map(c=>c.id)};
}
function sanitize(raw) {
  const out=emptySave();let droppedGhost=false;
  if(!plain(raw))return out;
  out.settings=settingsFrom(plain(raw.settings)?raw.settings:{});out.tutorialComplete=raw.tutorialComplete===true;
  if(plain(raw.records))for(const track of TRACKS)for(const mode of ['time','drift']) {
    const key=`${track.id}:${mode}`,r=raw.records[key];if(!plain(r))continue;
    const record={bestTime:positive(r.bestTime)?r.bestTime:null,bestScore:finite(r.bestScore)&&r.bestScore>=0?Math.floor(r.bestScore):0,
      bestLap:positive(r.bestLap)?r.bestLap:null,medal:Object.hasOwn(rank,r.medal)?r.medal:'none',
      carId:CARS.some(c=>c.id===r.carId)?r.carId:'comet',attempts:Number.isInteger(r.attempts)&&r.attempts>=0?r.attempts:0,
      updatedAt:typeof r.updatedAt==='string'?r.updatedAt.slice(0,40):'',ghost:null,
      sectors:Array.isArray(r.sectors)?r.sectors.filter(s=>plain(s)&&positive(s.time)&&Number.isInteger(s.sector)&&s.sector>=1&&s.sector<=8).slice(0,8).map(s=>({sector:s.sector,time:s.time})):[]};
    if(r.ghost) {
      if(validGhost(r.ghost,track.id)&&r.ghost.samples.length<=7000)record.ghost=r.ghost;
      else droppedGhost=true;
    }
    out.records[key]=record;
  }
  if(plain(raw.tourRecords))for(const [key,r] of Object.entries(raw.tourRecords).slice(-204)){if(/^tour:(harbor|skyway|oldtown):(time|drift):(harbor|skyway|oldtown):(original|mirrored):(v1|v2-([0-9]|1[0-5]))$/.test(key)&&key.split(':')[1]===key.split(':')[3]&&plain(r)&&positive(r.bestTime)&&finite(r.bestScore)&&Object.hasOwn(rank,r.medal))out.tourRecords[key]={bestTime:r.bestTime,bestScore:r.bestScore,medal:r.medal};}
  if(plain(raw.tourBests))for(const [key,r] of Object.entries(raw.tourBests).slice(-136)){if(plain(r)&&positive(r.activeSeconds)&&finite(r.score)&&finite(r.seed))out.tourBests[key]={...r};}
  out.unlocks=unlocksFor(out.records,out.tourRecords,plain(raw.unlocks)?raw.unlocks:{});
  if(!out.unlocks.colors.includes(out.settings.colorId))out.settings.colorId='cyan';
  if(!out.unlocks.decals.includes(out.settings.decalId))out.settings.decalId='none';
  if(droppedGhost)out.notice='物理／賽道版本更新或幽靈資料損壞：舊幽靈已停用，獎牌與最佳紀錄保留。';
  if(raw.schemaVersion!==SAVE_VERSION)out.notice=out.notice||'已轉換可讀的舊存檔，獎牌與設定保留。';
  return out;
}
// Only skip backup validation for byte-identical, already validated main data.
// A cross-tab write or corruption always goes through JSON.parse again.
let readablePayload=null;
export function loadSave(storage) {
  const target=getStorage(storage);if(!target){const save=emptySave();save.notice='此瀏覽器無法使用本機儲存；本次進度僅保留至離開。';return save;}
  try {
    const text=target.getItem(SAVE_KEY);
    if(!text){const backup=target.getItem(BACKUP_KEY);if(!backup)return emptySave();try{const parsed=JSON.parse(backup);if(!plain(parsed))throw Error('Invalid backup');const save=sanitize(parsed);save.notice='主要存檔遺失，已恢復上次可讀備份。';return save;}catch{const save=emptySave();save.notice='本機存檔無法讀取，已安全建立新進度。';return save;}}
    try {
      const parsed=JSON.parse(text);if(!plain(parsed))throw Error('Invalid save');readablePayload=text;return sanitize(parsed);
    }catch {
      const backup=target.getItem(BACKUP_KEY);
      if(backup){try {const parsed=JSON.parse(backup);if(!plain(parsed))throw Error('Invalid backup');const save=sanitize(parsed);save.notice='主要存檔損壞，已恢復上次可讀備份。';return save;}catch{ /* use clean fallback */ }}
      const save=emptySave();save.notice='本機存檔無法讀取，已安全建立新進度。';return save;
    }
  }catch {const save=emptySave();save.notice='瀏覽器封鎖本機儲存；本次進度僅保留至離開。';return save;}
}
// A running race reads saved ghosts without modifying them. Encode these
// large arrays once at launch. A faster lap replaces the ghost by identity.
export function prepareRaceSave(save){
  const encoded=new WeakMap();
  for(const record of Object.values(save.records))if(record.ghost)encoded.set(record.ghost,JSON.stringify(record.ghost));
  return encoded;
}
function payload(save,encoded){
  const {notice,records,...rest}=save;
  if(!encoded)return JSON.stringify({...rest,records});
  const parts=[];
  for(const [key,record] of Object.entries(records)){
    const {ghost,...fields}=record;
    const data=encoded.get(ghost)??JSON.stringify(ghost);
    parts.push(JSON.stringify(key)+':'+JSON.stringify(fields).slice(0,-1)+',"ghost":'+data+'}');
  }
  return JSON.stringify(rest).slice(0,-1)+',"records":{'+parts.join(',')+'}}';
}
function persist(save,storage,encoded) {
  const target=getStorage(storage);if(!target)return {ok:false,save,notice:'無法儲存：瀏覽器未提供本機儲存，進度暫留本次遊玩。'};
  let readableMain=false;
  try {
    const old=target.getItem(SAVE_KEY);
    if(old){try{readableMain=old===readablePayload||Boolean(plain(JSON.parse(old)));if(readableMain)target.setItem(BACKUP_KEY,old);}catch{/* Main write remains atomic if backup is unavailable. */}}
    const text=payload(save,encoded);target.setItem(SAVE_KEY,text);readablePayload=text;save.notice='';return {ok:true,save,notice:''};
  }catch(error) {
    if(error?.name==='QuotaExceededError') {
      const reduced=sanitize(save);for(const record of Object.values(reduced.records))record.ghost=null;
      // A failed main write must not discard the only readable recovery copy.
      try {if(readableMain)target.removeItem(BACKUP_KEY);target.setItem(SAVE_KEY,payload(reduced));reduced.notice='儲存空間不足：已保存獎牌、成績與設定，本次幽靈未保存。';return {ok:true,save:reduced,notice:reduced.notice};}catch{/* Fall through to visible failure. */}
    }
    save.notice='儲存失敗：進度暫留本次遊玩，重新載入前請檢查瀏覽器儲存權限。';return {ok:false,save,notice:save.notice};
  }
}
/** Only a legally finished race reaches storage. Incomplete laps never replace a record. */
export function saveRace(current,state,storage,encoded) {
  const save=sanitize(current);
  if(!state?.finished||!state.result||!state.result.success)return {ok:false,save:current,notice:'本場未合法完成，最佳紀錄保持不變。',newBest:false};
  if(state.mode==='tutorial') {save.tutorialComplete=true;return {...persist(save,storage,encoded),newBest:false};}
  const key=`${state.trackId}:${state.mode}`,old=save.records[key]||{bestTime:null,bestScore:0,bestLap:null,medal:'none',ghost:null,attempts:0,sectors:[]};
  const result=state.result;
  const newBest=state.mode==='time'?old.bestTime===null||result.time<old.bestTime:result.score>old.bestScore;
  const bestLap=positive(result.bestLap)&&(old.bestLap===null||result.bestLap<old.bestLap);
  const replaceGhost=validGhost(state.completedGhost,state.trackId)&&(!old.ghost||state.completedGhost.time<old.ghost.time);
  const rebuiltGhost=replaceGhost&&!old.ghost&&positive(old.bestLap);
  const fastestLap=result.lapTimes?.indexOf(result.bestLap)+1;
  save.records[key]={...old,bestTime:state.mode==='time'&&newBest?result.time:old.bestTime,
    bestScore:state.mode==='drift'?Math.max(result.score,old.bestScore):old.bestScore,
    bestLap:bestLap?result.bestLap:old.bestLap,
    medal:rank[result.medal]>rank[old.medal]?result.medal:old.medal,
    ghost:replaceGhost?state.completedGhost:old.ghost,
    sectors:bestLap?result.sectors.filter(s=>s.lap===fastestLap).map(s=>({sector:s.sector,time:s.time})):old.sectors,
    carId:newBest?state.carId:old.carId||state.carId,attempts:old.attempts+1,updatedAt:new Date().toISOString()};
  save.unlocks=unlocksFor(save.records,save.tourRecords,save.unlocks);
  const persisted=persist(save,storage,encoded);
  if(rebuiltGhost&&persisted.ok&&!persisted.notice)persisted.notice='已建立目前物理版本的最佳圈幽靈；歷史最佳成績與獎牌保留。';
  return {...persisted,newBest};
}
export function saveSettings(current,patch,storage) {
  const save=sanitize(current),combined={...save.settings,...patch,sensitivityByCar:{...save.settings.sensitivityByCar,...patch.sensitivityByCar}};
  if([0,1,2].includes(patch.sensitivity))combined.sensitivityByCar[combined.carId]=patch.sensitivity;
  save.settings=settingsFrom(combined);
  if(!save.unlocks.colors.includes(save.settings.colorId))save.settings.colorId='cyan';
  if(!save.unlocks.decals.includes(save.settings.decalId))save.settings.decalId='none';
  return persist(save,storage);
}

export function saveTourStage(current,state,storage,encoded){
  const save=sanitize(current),r=state.result;if(!r?.success)return {ok:false,save:current,newBest:false,notice:'本關未達目標，巡迴紀錄保持不變。'};
  const key=`tour:${r.trackId}:${r.mode}:${r.layoutId}`,old=save.tourRecords[key];
  const newBest=!old||(r.mode==='time'?r.time<old.bestTime:r.score>old.bestScore);
  save.tourRecords[key]={bestTime:Math.min(old?.bestTime??Infinity,r.time),bestScore:Math.max(old?.bestScore??0,r.score),medal:rank[old?.medal]>rank[r.medal]?old.medal:r.medal};
  save.unlocks=unlocksFor(save.records,save.tourRecords,save.unlocks);
  return {...persist(save,storage,encoded),newBest};
}
export function saveTourBest(current,summary,storage,encoded){const save=sanitize(current),old=save.tourBests[summary.signature];if(!old||summary.activeSeconds<old.activeSeconds)save.tourBests[summary.signature]=summary;return persist(save,storage,encoded);}

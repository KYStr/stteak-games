import { length2, length3 } from './math.js';
import { WORLD, MODULES, islandById, EXPEDITION_LIMIT_SECONDS } from "./world.js";
import { FlightSimulation } from "./simulation.js";
import { SaveStore } from "./storage.js";
import { AetherScene } from "./scene.js";
import { FlightInput } from "./input.js";
import { AudioEngine } from "./audio.js";
import { HostBridge } from "./bridge.js";
import { TimingSamples } from "./timing.js";
import { BUILD } from "./version.js";
const textNodes=new Map();
const $ = (s) => document.querySelector(s),
  show = (s, on = true) => $(s).classList.toggle("hidden", !on),
  text = (s, value) => {
    let cached=textNodes.get(s);
    if(!cached){cached={element:$(s),value:undefined};textNodes.set(s,cached);}
    if(cached.value!==value){cached.element.textContent=value;cached.value=value;}
  };
const clock = (t) =>
  `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const conditionsCache=new WeakMap();
function sampleConditions(hint) {
  if(conditionsCache.has(hint))return conditionsCache.get(hint);
  const items = [];
  if (hint.minSpeed) items.push(`速度 ≥${hint.minSpeed}m/s`);
  if (hint.maxSpeed) items.push(`速度 ≤${hint.maxSpeed}m/s`);
  if (hint.minEnergy) items.push(`能量 ≥${hint.minEnergy}%`);
  if (hint.maxVerticalSpeed) items.push(`升降 ≤${hint.maxVerticalSpeed}m/s`);
  if (hint.heading) items.push("順環上箭頭通過");
  const description=items.join(" · ");conditionsCache.set(hint,description);return description;
}
const coarsePointer=matchMedia('(pointer: coarse)');
let coarse=coarsePointer.matches;
const pointerChanged=event=>{coarse=event.matches;};
coarsePointer.addEventListener('change',pointerChanged);
const routeById=new Map(WORLD.routes.map(route=>[route.id,route]));
const courseById=new Map(WORLD.challenges.map(course=>[course.id,course]));
const displayValues=new Map();
function numericText(selector,value,prefix='',suffix='') {
  if(displayValues.get(selector)===value)return;
  displayValues.set(selector,value);text(selector,prefix+value+suffix);
}
const hudCache={hint:null,distance:-1,touch:null,grounded:null,braking:null,gliding:null,checkpoint:null,activated:-1,conditionHint:null,conditionNodes:[],conditionStates:new Int8Array(6),altitude:NaN,detailBand:NaN,cargo:NaN,seconds:-1,weatherSeconds:NaN};
const mapIslandLabels=WORLD.islands.map((_,index)=>String(index+1));
const mapScale=.48/(WORLD.mapScale||1),mapDash=[5,5],mapSolid=[];
let mapCanvas,mapContext;
let mapCallClearRect,mapCallStroke,mapCallSetLineDash,mapCallFill,mapCallDrawImage,mapCallSave,mapCallSetTransform,mapCallBeginPath,mapCallMoveTo,mapCallLineTo,mapCallClosePath,mapCallRestore,mapSetStrokeStyle,mapSetLineWidth,mapSetFillStyle,mapSetFont,mapSetTextAlign;

const mapX=x=>mapCanvas.width*.3+x*mapScale;
const mapZ=z=>mapCanvas.height*.6+z*mapScale;
const escape = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
let scene,
  input,
  sim,
  audio,
  bridge,
  settings,
  loaded,
  currentStorageWarning = null,
  selectedModule = "turn",
  started = false,
  modalKind = "",
  returnFocus = null,
  toastTimer = 0,
  resultAudioTimer = 0,
  lastRoute = "",
  guideHidden = false,
  contextLost = false,
  raf,
  accumulator = 0,
  previous = performance.now(),
  uiClock = 0;
const store = new SaveStore();
const timing = new TimingSamples(["simulationMs", "sceneUpdateMs", "renderCpuMs", "hudMapMs", "rafIntervalMs", "applicationUpdateMs"]);
const frames = new Float64Array(9000);
let simulationSteps=0;
let frameIndex = 0, frameSamples = 0, acknowledgedGlide = 0, queuedGlide = 0, warningLevel = 0;
const audioSample = { speed: 0, energy: 100, wind: false };
const timingSample = new Float64Array(6);
const feedback = { accepted: 0, applied: 0, receipt: 0, acknowledged: 0, processed: 0, consumed: 0, maxProcessingMs: 0, submitted: 0, submittedId: 0, maxConsumptionProcessingMs: 0, maxAcknowledgementMs: 0, eventCount: 0, maxEventAcknowledgementMs: 0 };
const terminal = () => sim.status === 'complete' || sim.status === 'failed';
const terminalResults = () => sim.status === 'failed' ? showFailure() : showResults();
let frameCount = 0,
  elapsedSample = 0,
  longFrames = 0;
function notify(message) {
  text("#toast", message);
  $("#toast").classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("visible"), 4200);
}
function resultStorageLabel() {
  if (sim?.state.mode === "exploration") return "自由探索完成 / 不計排名";
  return currentStorageWarning
    ? "遠征完成 / 本次保存未完成"
    : "遠征完成 / 個人成績已保存";
}
function storageWarning(warning) {
  currentStorageWarning = warning || null;
  show("#storage-warning", !!warning);
  if (warning) text("#storage-warning", warning);
  if (modalKind === "result") text("#modal-kicker", resultStorageLabel());
}
function persist() {
  const result = store.save({ ...sim.saveData(), settings });
  storageWarning(result.warning);
  loaded = store.load().save;
  return result;
}
function applySettings() {
  scene.setQuality(settings.quality);
  scene.reduced = settings.reducedMotion;
  scene.overhead = settings.camera === "overhead";
  audio.setVolumes({ music: settings.music, sfx: settings.sfx });
  text("#camera", scene.overhead ? "追隨 V" : "俯瞰 V");
}
function updateModuleButtons() {
  for (const b of document.querySelectorAll(".module"))
    b.setAttribute("aria-pressed", String(b.dataset.module === selectedModule));
}
function selectModule(id) {
  selectedModule = id;
  updateModuleButtons();
  audio?.play("ui");
}
function begin(resume = false) {
  if (contextLost) return;
  clearTimeout(resultAudioTimer);
  closeModal(false);
  audio.unlock();
  if (resume) {
    sim = new FlightSimulation({ save: loaded });
    selectedModule = loaded.module;
  } else {
    sim.persisted = loaded;
    sim.reset({
      seed: Number($("#seed").value) || 2718,
      module: selectedModule,
      mode: $("#mode").value,
    });
  }
  if (terminal()) {
    started = true;
    scene.menu = false;
    scene.recenter({ immediate: true });
    input.setEnabled(false);
    show("#landing", false);
    show("#flight-hud");
    updateHud();
    terminalResults();
    return;
  }
  sim.launch();
  started = true;
  scene.menu = false;
  scene.recenter({ immediate: true });
  accumulator = 0;
  previous = performance.now();
  input.setEnabled(true);
  show("#landing", false);
  show("#flight-hud");
  audio.setPaused(false);
  bridge.state("running");
  show("#guide", !guideHidden);
  $("#world").focus();
  persist();
  updateHud();
  notify(
    resume
      ? "已回到上次的安全落點。"
      : coarse
        ? "先點展帆起跳，再用左搖桿沿地圖風線前進。"
        : "先按 Space 起跳，再沿地圖上的風線前進。",
  );
}
function pause(reason = "pause") {
  clearTimeout(resultAudioTimer);
  if (!started || terminal()) return;
  sim.setPaused(true);
  input.setEnabled(false);
  if (reason === "dialogue")
    resultAudioTimer = setTimeout(() => audio.setPaused(true), 1200);
  else audio.setPaused(true);
  accumulator = 0;
  bridge.state("paused");
  persist();
  if (reason === "pause" || reason === "blur")
    openPause(reason === "blur" ? "航程已安全暫停" : "在風停下來的地方");
}
function resume() {
  if (contextLost) return;
  clearTimeout(resultAudioTimer);
  if (!started || terminal()) return;
  closeModal(false);
  sim.setPaused(false);
  input.setEnabled(true);
  audio.unlock();
  audio.setPaused(false);
  previous = performance.now();
  accumulator = 0;
  bridge.state("running");
  $("#world").focus();
}
function togglePause() {
  if (modalKind) return dismissModal();
  if (!started) return openHelp();
  if (sim.status === "paused") resume();
  else pause();
}
function dismissModal() {
  if (!modalKind) return;
  if (modalKind === "context") return;
  if (modalKind === "erase") return openSettings();
  if (modalKind === "settings") return openHelp();
  if (modalKind === "courses") return started && terminal() ? terminalResults() : openHelp();
  if (modalKind === "journal")
    return started && terminal() ? terminalResults() : openHelp();
  if (modalKind === "restart") return openPause();
  if (modalKind === "result" || modalKind === "failure") {
    menu();
    $("#start").focus();
    return;
  }
  if (modalKind === "help") {
    if (!started) return closeModal();
    return terminal() ? terminalResults() : openPause();
  }
  if (started) {
    if (terminal()) return terminalResults();
    return resume();
  }
  closeModal();
}
let modalFocusGeneration = 0;
function setModal(
  kind,
  title,
  body,
  buttons = [],
  kicker = "AETHERWAKE / 航行誌",
) {
  const focusGeneration = ++modalFocusGeneration;
  if (!modalKind) returnFocus = document.activeElement;
  modalKind = kind;
  text("#modal-kicker", kicker);
  text("#modal-title", title);
  $("#modal").append($("#storage-warning"));
  $("#modal-body").innerHTML = body;
  $("#modal-actions").replaceChildren();
  for (const b of buttons) {
    const el = document.createElement("button");
    el.textContent = b.label;
    el.disabled = !!b.disabled;
    if (b.primary) el.className = "primary";
    el.onclick = () => {
      audio.play("ui");
      b.action();
    };
    $("#modal-actions").append(el);
  }
  show("#modal");
  for (const child of $("#game").children)
    if (!["modal", "toast", "storage-warning", "fatal"].includes(child.id)) child.inert = true;
  requestAnimationFrame(() => {
    if (focusGeneration !== modalFocusGeneration || !modalKind) return;
    const panel = $("#modal .modal-panel");
    const primary = $("#modal-actions button"), close = $("#close-modal");
    const longContent = panel.scrollHeight > panel.clientHeight;
    const readingDialog = ["help", "journal", "courses"].includes(kind);
    panel.scrollTop = 0;
    (readingDialog || longContent ? close : primary || close).focus({ preventScroll: true });
  });
}
function closeModal(restore = true) {
  ++modalFocusGeneration;
  show("#modal", false);
  $("#toast").after($("#storage-warning"));
  modalKind = "";
  for (const child of $("#game").children) child.inert = false;
  if (restore) {
    const canRestore =
      returnFocus?.isConnected &&
      returnFocus !== document.body &&
      !returnFocus.closest(".hidden");
    (canRestore ? returnFocus : $(started ? "#world" : "#start")).focus();
  }
  returnFocus = null;
  $("#modal-body").replaceChildren();
  $("#modal-actions").replaceChildren();
}
function settingsHTML() {
  return `<div class="settings-grid"><label>環境與音樂 <input id="music-volume" type="range" min="0" max="1" step="0.05" value="${settings.music}"></label><label>動作音效 <input id="sfx-volume" type="range" min="0" max="1" step="0.05" value="${settings.sfx}"></label><label>畫質 <select id="quality"><option value="auto">自動 · 依效能調整解析度</option><option value="low">節能 · 關閉即時陰影</option><option value="high">精緻 · 即時陰影</option></select></label><label>鏡頭 <select id="camera-setting"><option value="follow">受控追隨</option><option value="overhead">俯瞰航線</option></select></label><label class="check"><input id="reduced-motion" type="checkbox" ${settings.reducedMotion ? "checked" : ""}>減少動態／視差</label><label class="check"><input id="assist" type="checkbox" ${sim.assist ? "checked" : ""}>風線輔助（獨立標記成績）</label></div><p class="modal-note">將兩個音量滑桿調至 0 可完全靜音。設定會自動保存。</p>`;
}
function bindSettings() {
  if (sim.state.mode === 'expedition') {
    const b = document.createElement('button'); b.textContent = '永久改為自由探索（本次不排名）';
    b.onclick = () => { sim.setExploration(); persist(); openSettings(); };
    $('#modal-body').append(b);
  }
  $("#quality").value = settings.quality;
  $("#camera-setting").value = settings.camera;
  for (const [id, key] of [
    ["music-volume", "music"],
    ["sfx-volume", "sfx"],
  ])
    $("#" + id).oninput = (e) => {
      settings[key] = Number(e.target.value);
      audio.unlock();
      applySettings();
      persist();
    };
  $("#quality").onchange = (e) => {
    settings.quality = e.target.value;
    applySettings();
    persist();
  };
  $("#camera-setting").onchange = (e) => {
    settings.camera = e.target.value;
    applySettings();
    persist();
  };
  $("#reduced-motion").onchange = (e) => {
    settings.reducedMotion = e.target.checked;
    applySettings();
    persist();
  };
  $("#assist").onchange = (e) => {
    sim.setAssist(e.target.checked);
    persist();
  };
}
function returnToSessionMenu() {
  if (!started) return closeModal();
  if (terminal()) return terminalResults();
  return openPause();
}
function openPause(title = "在風停下來的地方") {
  if (started && terminal()) return terminalResults();
  setModal(
    "pause",
    title,
    `<p>飛行、帆能量與計時已凍結。安全落島與取得碎片時會自動儲存；重新載入會回到最後的安全島。</p>${settingsHTML()}`,
    [
      { label: "繼續航程", primary: true, action: resume },
      { label: "操作與航行誌", action: openHelp },
      { label: "選擇測風遠征", action: openCourses },
      { label: "重新遠征", action: confirmRestart },
      { label: "返回準備畫面", action: menu },
    ],
    "Ⅱ / 航程暫停",
  );
  bindSettings();
}
function confirmRestart() {
  setModal(
    "restart",
    "重新迎接這陣風？",
    "<p>本趟觀測台、主線觀測與時間會重新計算。文明碎片、已交付的測風階段、已發現島嶼與個人成績保留。若要換模組或種子，請返回準備畫面。</p>",
    [
      { label: "重新遠征", primary: true, action: () => begin(false) },
      { label: "保留航程", action: () => openPause() },
    ],
  );
}
function menu() {
  clearTimeout(resultAudioTimer);
  if (started && !terminal()) {
    pause("silent");
    persist();
  }
  started = false;
  input.setEnabled(false);
  audio.setPaused(true);
  scene.menu = true;
  closeModal();
  show("#flight-hud", false);
  show("#landing");
  show("#continue", loaded.elapsed > 0);
  text("#continue", loaded.failed ? "查看撤回紀錄" : loaded.completed ? "查看結算／繼續探索" : "繼續上次航程");
  bridge.state("ready");
  text("#objective", "讓沉睡的星圖再次發光");
  text("#objective-sub", "依序修復三座觀測台，返回營地。");
}
function openHelp() {
  if (started && sim.status === "running") pause("silent");
  setModal(
    "help",
    "讀懂風，找到回家的路",
    `<p class="modal-note">遠征的天候窗口為 45 分鐘（僅實際航程計時，地面亦計時）；逾時遠征失敗，可重啟或永久轉為不排名的自由探索。三段主線分別是測風校準、穩定貨運、霧中定位。每座觀測台交付後，必須完成三段九門巡測：蓄風預算、側流定向、霧海復核。每段落島按 E 保存，之後才能接續主線。最後沿六座返航航標回營地結算。依序通過帶條件的觀測環，再落到蘆光庭 → 雷雲天文台 → 歸星臺按 E 交付，最後返回晨風營地結算。環上箭頭表示進入方向，直柱表示交付點。</p><div class="control-table"><b>WASD / 方向鍵</b><span>依畫面方向移動。空中放開會保持滑翔。</span><b>Space / 展帆</b><span>地面起跳，空中切換展帆。不必一直按住。</span><b>Shift / 減速</b><span>按住收帆下降。抵島上空時減速，落地後放開。</span><b>E / 互動鍵</b><span>交付觀測資料／測風階段，或回營地結算。</span><b>右鍵拖曳 / 滾輪</b><span>調整鏡頭；C 回正，V 切換俯瞰。</span><b>手機</b><span>左側搖桿＋右側展帆／減速可同時操作；空白場景拖動鏡頭。</span></div><h3>讀風與選路</h3><ul><li>長帶＋箭頭＝順風，持續補能並加速；螺旋環＝熱流，抬升高度。</li><li>橫向擺動標記＝間歇側風；雷心脈動時繞行外緣，霧中參考島名和地圖。</li><li>安全風道較寬，途經補給島；穿雲捷徑路短，需要更精準的方向修正。</li><li>沒有能量或掉落時回最後安全島，加計 8 秒，碎片保留。連續三次失速會提示可開啟輔助。</li><li>碎片靠近自動拾取，航行誌提供地標線索。先在安全地面從「六趟測風遠征」選課，沿安全接駁風標到金環開始。完成本段航門後到指定島中央按 E 交付；已交付階段永久保存。退出會返回最後安全島，不計失速，只放棄未交付段。</li></ul><h3>本機進度與個人成績</h3><p>只有這個瀏覽器保存進度，沒有雲端同步或全球排行榜。種子可重現相同風況；今日風況以台北日期計算。結算分別顯示速度、平穩與探索評級。</p>`,
    [
      {
        label: started ? "回到航程" : "回到準備",
        primary: true,
        action: () =>
          started
            ? terminal()
              ? terminalResults()
              : resume()
            : closeModal(),
      },
      { label: "文明碎片", action: openJournal },
      { label: "六趟測風遠征", action: openCourses },
      { label: "設定與存檔", action: openSettings },
    ],
  );
}
function openCourses() {
  if (started && sim.status === "running") pause("silent");
  const mandatory = sim.state.activeCampaignCircuit != null;
  const canChoose = (!started || sim.player.grounded) && !mandatory && sim.status !== "failed";
  setModal("courses", "帶回下一份風的答案",
    `<p class="modal-note">${mandatory ? "目前必修巡測進行中，請先完成三段交付，再選擇選修遠征。" : canChoose ? "在安全地面選擇一趟遠征，再沿安全接駁風標到指定島金環開始。" : "請先安全落島，再選擇遠征；空中可先閱讀各課程。"}完成一段後落島按 E 交付；已交付階段保存。退出會返回最後安全島，只放棄未交付段。</p><div class="journal-list">${WORLD.challenges.map(c => `<div><b>${escape(c.name)} · ${sim.state.courseStages[c.id] || 0}/${c.stages?.length || 1} 段</b><p>${escape(c.description)}<br>下一出發點：${escape(islandById(sim.courseStage(c)?.fromIslandId || c.islandId).name)}${sim.state.completedChallenges.includes(c.id) ? " · 已取得完成徽記" : ""}</p></div>`).join("")}</div>`,
    [{ label: sim.state.activeChallenge || sim.state.trackedHint ? "退出遠征並自由探索（保留進度）" : "自由探索（保留進度）", primary: true, action: () => {
      if (!started) begin(loaded.elapsed > 0);
      if (sim.state.activeChallenge || sim.state.trackedHint) {
        sim.cancelChallenge();
        handleEvents();
      }
      sim.setExploration();
      if (terminal()) { sim.status = "paused"; guideHidden = true; }
      resume(); persist(); updateHud();
    } }, ...WORLD.challenges.filter(c => !sim.challenges.includes(c.id)).map(c => ({ label: `標記 ${c.name}`, disabled: !canChoose, action: () => {
      if (!started) begin(loaded.elapsed > 0);
      if (!sim.trackChallenge(c.id)) return;
      if (terminal()) { sim.setExploration(); sim.status = "paused"; guideHidden = true; }
      resume(); updateHud();
    } })), { label: "返回航行誌", action: openHelp }], "測風遠征 / 階段永久保存");
}
function openSettings() {
  setModal(
    "settings",
    "調整你的航程",
    `${settingsHTML()}<h3>安全保存</h3><p>存檔格式 v4；落島、觀測樣本、碎片、階段交付、結算及設定變更時保存。舊版短程成績與徽記保留在歷史紀錄，新航程獨立計分。損壞存檔不會讓遊戲卡住，儲存失敗會明確提示。</p>${legacyHistoryHTML()}`,
    [
      {
        label: "完成",
        primary: true,
        action: returnToSessionMenu,
      },
      {
        label: "重設全部進度",
        action: () =>
          setModal(
            "erase",
            "確定清除全部本機進度？",
            "<p>這會清除文明碎片、島嶼、觀測台、個人成績與本局 checkpoint，無法復原。音量與畫面偏好保留。</p>",
            [
              { label: "取消", primary: true, action: openSettings },
              {
                label: "清除全部進度",
                action: () => {
                  const r = store.clearProgress();
                  storageWarning(r.warning);
                  loaded = store.load().save;
                  sim = new FlightSimulation({ save: loaded });
                  menu();
                  notify("本機進度已重設。");
                },
              },
            ],
          ),
      },
    ],
  );
  bindSettings();
}
function legacyHistoryHTML() {
  const saved = sim.persisted;
  const records = Object.entries(saved.legacyRecords || {}).map(([id, item]) => `${escape(MODULES.find(m => m.id === id)?.name || id)} · ${clock(item.time)}${item.assisted ? " · 已使用輔助" : ""}`);
  const routes = Object.entries(saved.legacyRouteRecords || {}).map(([id, item]) => `${escape(WORLD.routes.find(r => r.id === id)?.name || id)} · ${clock(item.time)}`);
  const badges = (saved.legacyChallenges || []).map(id => escape(WORLD.challenges.find(c => c.id === id)?.name || id));
  if (!records.length && !routes.length && !badges.length) return "";
  return `<h3>舊版短程紀錄</h3><p>以下成績屬於改版前航程，獨立保留。</p>${records.length ? `<p>${records.join("<br>")}</p>` : ""}${routes.length ? `<p>${routes.join("<br>")}</p>` : ""}${badges.length ? `<p>舊徽記：${badges.join("、")}</p>` : ""}`;
}
function openJournal() {
  const ids = sim.relics;
  setModal(
    "journal",
    "風留下的航信",
    `<p>已發現 ${ids.length} / ${WORLD.relics.length}。靠近各浮島上的金色立體碎片即可拾取。</p><div class="journal-list">${WORLD.relics.map((r, i) => `<div><b><img src="${escape(r.icon || `./assets/icons/${r.id}.svg`)}" width="24" height="24" alt=""> ${String(i + 1).padStart(2, "0")} · ${ids.includes(r.id) ? escape(r.name) : "尚未發現"}</b><p>${ids.includes(r.id) ? escape(r.text) : escape(islandById(r.islandId).name) + " · " + escape(r.hint || "搜尋島面的金色光芒。")}</p></div>`).join("")}</div>`,
    [{ label: "返回航行誌", primary: true, action: openHelp }],
  );
}
function showDialogue(dialogue) {
  pause("dialogue");
  setModal(
    "dialogue",
    dialogue.title,
    `<p class="modal-note">${escape(dialogue.text)}</p><p><strong>接續必修巡測：${escape(sim.campaignStage()?.name || "返航")}</strong><br>${escape(sim.campaignStage()?.description || "沿金色航標回家。")}</p><p>這段故事可跳過；下一個航標已在地圖上亮起。</p>`,
    [{ label: "繼續航程 / 跳過", primary: true, action: resume }],
    "✧ / 觀測台記錄",
  );
}
function showFailure(playCue = false) {
  input.setEnabled(false); accumulator = 0;
  clearTimeout(resultAudioTimer);
  if (playCue) { audio.setPaused(false); audio.play('stall'); resultAudioTimer = setTimeout(() => audio.setPaused(true), 1400); }
  else audio.setPaused(true);
  bridge.state('paused');
  setModal('failure', '天候窗口已關閉', `<p>已飛行 ${clock(sim.state.activeSeconds)}。強風封閉了航域，本次遠征結束。已交付資料、碎片與選修徽記已保存；本次不寫入勝利成績。</p>`, [
    { label: '重新遠征', primary: true, action: () => begin(false) },
    { label: '改為自由探索', action: () => { sim.setExploration(); persist(); resume(); updateHud(); } },
    { label: '設定與存檔', action: openSettings },
    { label: '返回準備畫面', action: menu }
  ], '遠征未完成 / 安全撤回');
}
function showResults(playCue = false) {
  const s = sim.state,
    r = s.rating;
  input.setEnabled(false);
  if (!playCue) audio.setPaused(true);
  if (playCue) {
    audio.setPaused(false);
    audio.play("finish");
    resultAudioTimer = setTimeout(() => audio.setPaused(true), 1800);
  }
  bridge.state("paused");
  setModal(
    "result",
    WORLD.ending.title,
    `<p>${escape(WORLD.ending.text)}</p><div class="stats-grid"><div><strong>${r.speed}</strong><small>速度 · ${clock(s.elapsed)}</small></div><div><strong>${r.stability}</strong><small>平穩 · ${s.stalls} 次失速</small></div><div><strong>${r.exploration}</strong><small>探索 · ${s.relics.length}/${WORLD.relics.length}</small></div></div><p>選修測風 ${s.challenges.length}/${WORLD.challenges.length} · 本局航跡 ${Math.round(s.distance)}m · 種子 ${s.seed}<br>模組：${MODULES.find((m) => m.id === s.module).name} · ${r.assisted ? "風線輔助已使用，成績獨立標示" : "未使用風線輔助"}</p><p class="modal-note">下一趟目標：${escape(r.next)}</p>`,
    [
      { label: "再飛一趟", primary: true, action: () => begin(false) },
      { label: "繼續探索", action: openCourses },
      { label: "換模組與風況", action: menu },
      { label: "讀文明碎片", action: openJournal },
    ],
    resultStorageLabel(),
  );
}
function toggleView() {
  settings.camera = settings.camera === "overhead" ? "follow" : "overhead";
  applySettings();
  persist();
  if (sim.status === "running") $("#world").focus();
  notify(
    settings.camera === "overhead"
      ? "俯瞰模式 · V 返回追隨"
      : "追隨模式 · C 回正鏡頭",
  );
}
function routeToggle() {
  if (sim.state.trackedHint || sim.state.surveyHint?.mainTransit || sim.state.activeChallenge || sim.state.activeCampaignCircuit != null) return;
  sim.setRouteStyle(sim.routeStyle === "safe" ? "shortcut" : "safe");
  persist();
  updateHud();
  if (sim.status === "running") $("#world").focus();
  notify(
    WORLD.routes.find((r) => r.id === sim.state.objective.routeId)
      ?.description || "航線已切換",
  );
}
function updateHud() {
  const s = sim.state,
    p = s.player,
    objective = s.objective,
    route = routeById.get(objective.routeId),
    course = courseById.get(s.activeChallenge),
    hint = s.challengeHint || s.trackedHint || s.surveyHint,
    navigation = hint || objective,
    distance = Math.round(length2(p.x - navigation.x, p.z - navigation.z)),
    touch = coarse,
    glideControl = touch ? "展帆鍵" : "Space",
    brakeControl = touch ? "減速鍵" : "Shift",
    interactControl = touch ? "互動鍵" : "E";
  if (started && (hudCache.hint!==hint||hudCache.distance!==distance||hudCache.touch!==touch||hudCache.grounded!==p.grounded||hudCache.checkpoint!==s.checkpoint||hudCache.activated!==s.activated.length)) {
    text(
      "#objective",
      `${hint?.campaign ? `第 ${s.activeCampaignCircuit + 1} 航區 / 測風 ${hint.stage}/3 · ` : s.challengeHint || s.trackedHint ? `測風 ${hint.stage}/${hint.stageTotal} · ` : s.activated.length < 3 ? `${s.activated.length + 1}/3 · ` : "返航 · "}${hint?.stageName || hint?.name || objective.name}  ${distance}m`,
    );
    text(
      "#objective-sub",
      s.nearby?.canInteract
        ? `安全落地 · 按 ${interactControl} ${(s.activeChallenge || s.activeCampaignCircuit != null) ? "交付本階段" : "啟動航標"}`
        : p.grounded
          ? `${glideControl} 起航 · ${s.surveyHint ? "依序完成觀測環" : "地圖可切換航線"}`
          : hint?.landing ? `抵島上空按住 ${brakeControl} 下降` : hint ? sampleConditions(hint) || "穿過前方觀測環，記錄風況" : `抵島上空按住 ${brakeControl} 下降`,
    );
  }
  if(hudCache.checkpoint!==s.checkpoint)text("#region",islandById(s.checkpoint).region+" / "+islandById(s.checkpoint).name);
  text(
    "#flight-mode",
    p.grounded
      ? "安全地面"
      : p.braking
        ? "收帆下降"
        : p.gliding
          ? "乘風滑翔"
          : `自由落體 · ${glideControl} 展帆`,
  );
  numericText("#altitude",Math.round(p.y),""," m 高度");
  numericText("#speed",Math.round(length2(p.vx,p.vz)),""," m/s");
  const seconds=Math.floor(s.elapsed);
  if(hudCache.seconds!==seconds){text("#clock",clock(seconds));hudCache.seconds=seconds;}
  text(
    "#flight-tip",
    touch
      ? "左搖桿移動 · 展帆切換 · 按住減速下降"
      : "Space 起跳／展帆　·　Shift 收帆減速　·　E 互動",
  );
  const energy=Math.round(p.energy);
  if(displayValues.get("#energy-value")!==energy){numericText("#energy-value",energy,"","%");$("#energy-bar").style.width=energy+"%";}
  $(".energy-panel").classList.toggle("low", p.energy < 22);
  text(
    "#wind-label",
    s.hazard === "thunder"
      ? "⚡ 雷雲 · 向外繞行"
      : s.hazard === "fog"
        ? "≋ 雲霧 · 看航標"
        : s.wind.includes("thermal")
          ? "↑ 熱流抬升"
          : s.wind.includes("tailwind")
            ? "↗ 順風補能"
            : s.wind.includes("crosswind")
              ? "↔ 側風修正"
              : "風帶外 · 持續耗能",
  );
  const remaining = Math.max(0, EXPEDITION_LIMIT_SECONDS - s.activeSeconds);
  const weatherSeconds=s.mode==='exploration'?-1:Math.floor(remaining);
  if(hudCache.weatherSeconds!==weatherSeconds){text('#weather-clock',s.mode==='exploration'?'自由探索 · 不限時':`天候 ${clock(remaining)}`);hudCache.weatherSeconds=weatherSeconds;}
  $('#weather-clock').classList.toggle('weather-warning', s.mode === 'expedition' && remaining <= 300);
  const level = remaining <= 60 ? 2 : remaining <= 300 ? 1 : 0;
  if (s.status === 'running' && s.mode === 'expedition' && level > warningLevel) notify(level === 2 ? '天候窗口剩 1 分鐘：請盡快返航。' : '天候窗口剩 5 分鐘：可在設定轉為自由探索。');
  warningLevel = level;
  numericText("#station-count",s.activated.length,"觀測台 "," / 3");
  numericText("#relic-count",s.relics.length,"碎片 "," / 12");
  numericText("#challenge-count",s.challenges.length,"選修 "," / 6");
  text("#route-label", s.activeCampaignCircuit != null ? "必修巡測風廊" : s.activeChallenge ? "測風遠征航道" : s.trackedHint || s.surveyHint?.mainTransit ? "安全接駁風道" : s.routeStyle === "safe" ? "安全風道" : "穿雲捷徑");
  $("#route-toggle").disabled = !!s.trackedHint || !!s.surveyHint?.mainTransit || !!s.activeChallenge || s.activeCampaignCircuit != null;
  text(
    "#route-toggle",
    s.activeChallenge ? "跟隨本段航門" : s.trackedHint || s.surveyHint?.mainTransit ? "接駁使用安全風道" : s.routeStyle === "safe" ? "切換：技巧捷徑" : "切換：安全風道",
  );
  show("#interact", !!s.nearby?.canInteract && s.status === "running");
  text(
    "#interact",
    s.activeChallenge || s.activeCampaignCircuit != null
      ? `${touch ? "" : "E · "}交付本階段`
      : s.activated.length === 3
      ? `${touch ? "" : "E · "}返回營地結算`
      : `${touch ? "" : "E · "}啟動觀測台`,
  );
  const routeKey = s.surveyHint?.mainTransit ? s.mainTransit : objective.routeId;
  if (lastRoute !== routeKey) {
    scene.setRoute(s.surveyHint?.mainTransit ? { waypoints: s.mainTransit, style: 'safe' } : route);
    lastRoute = routeKey;
  }
  show("#course", !!hint);
  show("#leave-course", !!s.activeChallenge || !!s.trackedHint);
  show("#guide", !guideHidden && !hint);
  if (hint) {
    const h = hint;
    const kind=course?.kind;
    const carrying=s.activeChallenge?(kind==="crosswind"||kind==="stability"):s.activated.length===1;
    text("#course-kicker", h.mainTransit ? "主線安全接駁 · 觀測進度保留" : h.campaign ? "必修巡測 · 每段落島交付" : s.activeChallenge || s.trackedHint ? "選擇性測風遠征" : "主線觀測 · 不需停留等待");
    if(hudCache.hint!==h)text("#course-title", h.mainTransit ? `安全接駁 ${h.step}/${h.total}` : h.transit ? `安全接駁 ${h.transitStep}/${h.transitTotal}` : `${hint?.campaign ? `第 ${s.activeCampaignCircuit + 1} 航區 / 測風 ${hint.stage}/3 · ` : h.campaign || s.challengeHint || s.trackedHint ? `${h.stageName} · ` : "航線觀測 · "}${h.entry ? "前往入口" : `${h.step}/${h.total}`}`);
    const detailBand=p.y<h.y-h.radius?-1:p.y>h.y+h.radius?1:0,cargo=Math.round(s.cargoStability);
    if(hudCache.hint!==h||hudCache.touch!==touch||hudCache.grounded!==p.grounded||hudCache.detailBand!==detailBand||hudCache.cargo!==cargo)text(
      "#course-detail",
      `${p.grounded && !h.landing ? `${glideControl} 展帆起航，${touch ? "左搖桿" : "WASD"} 對準金環。` : ""}${h.transit ? `沿風標前進，目標高度 ${Math.round(h.y)}m。抵島後進金環。` : h.entry ? h.instruction : h.landing ? `落到島中央，按 ${interactControl} 交付；已完成階段保留。` : `目標高度 ${Math.round(h.y)}m；${p.y < h.y - h.radius ? "保持展帆，沿青色風帶抬升。" : p.y > h.y + h.radius ? `按住 ${brakeControl} 降低高度。` : "高度已對準，穿過金環中央。"}`}${carrying && !h.entry && !h.transit ? ` 儀器穩定 ${Math.round(s.cargoStability)}%。` : ""}`,
    );
    const speed = length2(p.vx, p.vz);
    if(hudCache.conditionHint!==h) {
      const container=$('#gate-conditions');container.replaceChildren();hudCache.conditionNodes.length=0;hudCache.conditionStates.fill(-1);
      const add=(kind,label)=>{const el=document.createElement('span');container.append(el);hudCache.conditionNodes.push({kind,label,el});};
      if(!h.landing)add(0,'');
      if(h.minSpeed)add(1,`速度 ≥${h.minSpeed}m/s`);
      if(h.maxSpeed)add(2,`速度 ≤${h.maxSpeed}m/s`);
      if(h.minEnergy)add(3,`能量 ≥${h.minEnergy}%`);
      if(h.maxVerticalSpeed)add(4,`升降 ≤${h.maxVerticalSpeed}m/s`);
      if(h.heading)add(5,'順箭頭入環');
      hudCache.conditionHint=h;hudCache.altitude=NaN;
    }
    const altitude=Math.round(p.y);
    for(let i=0;i<hudCache.conditionNodes.length;i++) {
      const node=hudCache.conditionNodes[i],kind=node.kind;
      const ok=kind===0?Math.abs(p.y-h.y)<(h.radius||15):kind===1?speed>=h.minSpeed:kind===2?speed<=h.maxSpeed:kind===3?p.energy>=h.minEnergy:kind===4?Math.abs(p.vy)<=h.maxVerticalSpeed:(p.vx*h.heading.x+p.vz*h.heading.z)/Math.max(.001,speed*length2(h.heading.x,h.heading.z))>=(h.heading.minDot??.5);
      if(hudCache.conditionStates[i]!==Number(ok)||kind===0&&hudCache.altitude!==altitude){
        node.el.className=ok?'met':'unmet';
        node.el.textContent=(ok?'✓ ':'○ ')+(kind===0?`高度 ${altitude} / ${Math.round(h.y)}m`:node.label);
        hudCache.conditionStates[i]=Number(ok);
      }
    }
    hudCache.altitude=altitude;hudCache.detailBand=detailBand;hudCache.cargo=cargo;
  }
  if (!guideHidden && !hint) {
    let step, title, detail;
    const destination = islandById(objective.islandId);
    if (p.grounded && s.checkpoint === objective.islandId) {
      step = "03 · 啟動航標";
      title =
        s.activated.length === 3
          ? `回營地中央按 ${interactControl}`
          : `靠近觀測台按 ${interactControl}`;
      detail = "安全落地已保存。走向島中央的金色航標完成這段航程。";
    } else if (!p.grounded && !p.gliding) {
      step = "飛行提示 · 收帆中";
      title = `按 ${glideControl} 重新展帆`;
      detail = `目前在自由落體。${glideControl} 是切換，不需要一直按住；展帆後風帶才會抬升你。`;
    } else if (!p.grounded && distance < 75 && p.y < destination.y + 3) {
      step = "飛行提示 · 高度不足";
      title = "先抬升，再降落";
      detail = `保持展帆，沿島邊螺旋熱流上升。先放開 ${brakeControl}；高過島面後再移向中央。`;
    } else if (
      !p.grounded &&
      distance < destination.radius - 4 &&
      p.y >= destination.y + 3
    ) {
      step = "02 · 安全落島";
      title = `現在按住 ${brakeControl} 下降`;
      detail = `你已在島面上方。持續修正方向，落地後放開 ${brakeControl}，走到觀測台按 ${interactControl}。`;
    } else if (s.activated.length) {
      step = "03 · 接續航程";
      title = objective.name;
      detail = route.description;
    } else if (p.grounded && s.checkpoint === "island-camp") {
      step = "01 · 讓風接住你";
      title = `按 ${glideControl} 起跳展帆`;
      detail = `${touch ? "左搖桿" : "WASD"} 朝前方金色航標移動，沿航線圖的安全風道前進。`;
    } else if (distance < 75) {
      step = "02 · 對準島面";
      title = "飛到島面上方再減速";
      detail =
        "保持展帆，朝金色直柱修正方向。到達島面上方後，提示會告訴你何時降落。";
    } else {
      step = "02 · 沿風帶前進";
      title = "順風補能，熱流抬升";
      detail = `沿地圖虛線到達蘆光庭。空中不用持續按 ${glideControl}；放開方向仍會滑翔。`;
    }
    text("#guide-step", step);
    text("#guide-text", title);
    text("#guide-detail", detail);
  }
  hudCache.hint=hint;hudCache.distance=distance;hudCache.touch=touch;hudCache.grounded=p.grounded;hudCache.checkpoint=s.checkpoint;hudCache.activated=s.activated.length;
  prepareMapSignature(s,objective,route,hint,course);prepareMapRender();drawMap();
}
let mapNorthSprite;const mapSprites=[],mapSpriteCoords=new Int32Array(WORLD.islands.length*2),mapSpriteSize=new Int32Array(2);function prepareMapSprites(c){mapNorthSprite=document.createElement("canvas");mapNorthSprite.width=c.width;mapNorthSprite.height=40;const north=mapNorthSprite.getContext("2d");north.fillStyle="#adccbf";north.font="14px Segoe UI";north.textAlign="center";north.fillText("N ↑",c.width-24,22);mapSpriteSize[0]=c.width;mapSpriteSize[1]=c.height;for(let n=0;n<WORLD.islands.length;n++){const i=WORLD.islands[n],x=(c.width*.3+i.x*mapScale),y=(c.height*.6+i.z*mapScale)+6,left=Math.floor(x)-100,top=Math.floor(y)-30,sprite=document.createElement('canvas');sprite.width=200;sprite.height=40;const ctx=sprite.getContext('2d');ctx.fillStyle='#f0e5ba';ctx.font='17px Segoe UI';ctx.textAlign='center';ctx.fillText(mapIslandLabels[n],x-left,y-top);mapSprites[n]=sprite;mapSpriteCoords[n*2]=left;mapSpriteCoords[n*2+1]=top;}}
const mapSignatureValues=new Float64Array(24),mapSignatureBits=new Uint32Array(mapSignatureValues.buffer),mapPreviousBits=new Uint32Array(mapSignatureBits.length);
const mapObjectIds=new WeakMap();let mapNextObjectId=1,mapSignatureReady=false;
function mapIdentity(value){if(!value)return 0;let id=mapObjectIds.get(value);if(id===undefined){id=mapNextObjectId++;mapObjectIds.set(value,id);}return id;}
const mapHintPixels=new Float64Array(8);let mapHintTarget,mapHintEntry,mapHintWidth=0,mapHintHeight=0;
function prepareMapHintPixels(c,entry,target){
 const resized=mapHintWidth!==c.width||mapHintHeight!==c.height;
 if(resized||mapHintTarget!==target||mapHintPixels[4]!==(target?.x??Infinity)||mapHintPixels[5]!==(target?.z??Infinity)){mapHintTarget=target;mapHintPixels[4]=target?.x??Infinity;mapHintPixels[5]=target?.z??Infinity;if(target){mapHintPixels[0]=c.width*.3+target.x*mapScale;mapHintPixels[1]=c.height*.6+target.z*mapScale;}}
 if(resized||mapHintEntry!==entry||mapHintPixels[6]!==(entry?.x??Infinity)||mapHintPixels[7]!==(entry?.z??Infinity)){mapHintEntry=entry;mapHintPixels[6]=entry?.x??Infinity;mapHintPixels[7]=entry?.z??Infinity;if(entry){mapHintPixels[2]=c.width*.3+entry.x*mapScale;mapHintPixels[3]=c.height*.6+entry.z*mapScale;}}
 mapHintWidth=c.width;mapHintHeight=c.height;
}
const mapGeometrySize=new Int32Array(2),mapGeometryBuilds=new Uint32Array(5);
let mapGridPaths=[],mapIslandPaths=[],mapRelicSprites=[],mapRelicSpriteCoords=new Int32Array(WORLD.relics.length*2),mapRoutePath=null,mapTargetPath=null,mapViewport=null;
const mapViewportCache=new Map(),mapNoStage={};
const mapSteadySlots=new Float64Array(8);let mapSteadyReady=false,mapSteadyPoints,mapSteadyStage,mapSteadyTracked,mapSteadyTarget,mapSteadyRoute;
function prepareMapGeometry(c,s,tracked,transit,points,entry,target,stage){
 const start=transit?(s.surveyHint?.mainTransit?s.mainTransitIndex:s.transitIndex):0,ex=entry?.x??Infinity,ez=entry?.z??Infinity,tx=target?.x??Infinity,tz=target?.z??Infinity;
 if(mapSteadyReady&&mapSteadyPoints===points&&mapSteadyStage===stage&&mapSteadyTracked===tracked&&mapSteadyTarget===target&&mapSteadySlots[0]===c.width&&mapSteadySlots[1]===c.height&&mapSteadySlots[2]===start&&mapSteadySlots[3]===ex&&mapSteadySlots[4]===ez&&mapSteadySlots[5]===(transit?1:0)&&mapSteadySlots[6]===tx&&mapSteadySlots[7]===tz){if(transit&&mapSteadyRoute)mapRoutePath=prepareMapTransit(c,s,mapSteadyRoute);return;}
 mapLookupGeometry(c,s,tracked,transit,points,entry,target,stage);
 mapSteadyPoints=points;mapSteadyStage=stage;mapSteadyTracked=tracked;mapSteadyTarget=target;mapSteadySlots[0]=c.width;mapSteadySlots[1]=c.height;mapSteadySlots[2]=start;mapSteadySlots[3]=ex;mapSteadySlots[4]=ez;mapSteadySlots[5]=transit?1:0;mapSteadySlots[6]=tx;mapSteadySlots[7]=tz;mapSteadyReady=true;
}
function mapLookupGeometry(c,s,tracked,transit,points,entry,target,stage){
 const key=c.width*65536+c.height;
 if(mapGeometrySize[0]!==c.width||mapGeometrySize[1]!==c.height){
  mapGeometrySize[0]=c.width;mapGeometrySize[1]=c.height;mapViewport=mapViewportCache.get(key);
  if(!mapViewport){
   mapGridPaths=[];mapIslandPaths=[];mapRelicSprites=[];mapRelicSpriteCoords=new Int32Array(WORLD.relics.length*2);
    for(let x=20;x<c.width;x+=40){const path=new Path2D();path.moveTo(x,0);path.lineTo(x,c.height);mapGridPaths.push(path);}
    for(let y=0;y<c.height;y+=40){const path=new Path2D();path.moveTo(0,y);path.lineTo(c.width,y);mapGridPaths.push(path);}
    for(let n=0;n<WORLD.islands.length;n++){const i=WORLD.islands[n],path=new Path2D();path.arc(c.width*.3+i.x*mapScale,c.height*.6+i.z*mapScale,Math.max(5,i.radius*mapScale*.7),0,Math.PI*2);mapIslandPaths[n]=path;}
    for(let n=0;n<WORLD.relics.length;n++){const i=WORLD.relics[n];
      const x=c.width*.3+i.x*mapScale-2,y=c.height*.6+i.z*mapScale-2,left=Math.floor(x)-2,top=Math.floor(y)-2,sprite=document.createElement('canvas');sprite.width=8;sprite.height=8;const ctx=sprite.getContext('2d');ctx.fillStyle='#eac277';ctx.fillRect(x-left,y-top,4,4);mapRelicSprites[n]=sprite;mapRelicSpriteCoords[n*2]=left;mapRelicSpriteCoords[n*2+1]=top;}
    prepareMapSprites(c);

   mapViewport={grid:mapGridPaths,islands:mapIslandPaths,relics:mapRelicSprites,relicCoords:mapRelicSpriteCoords,sprites:mapSprites.slice(),spriteCoords:mapSpriteCoords.slice(),north:mapNorthSprite,routes:new WeakMap(),targets:new WeakMap()};mapViewportCache.set(key,mapViewport);mapGeometryBuilds[0]++;
  }else{mapGridPaths=mapViewport.grid;mapIslandPaths=mapViewport.islands;mapRelicSprites=mapViewport.relics;mapRelicSpriteCoords=mapViewport.relicCoords;for(let n=0;n<mapSprites.length;n++)mapSprites[n]=mapViewport.sprites[n];mapSpriteCoords.set(mapViewport.spriteCoords);mapNorthSprite=mapViewport.north;}
 }
 mapRoutePath=null;mapSteadyRoute=null;
 if(points){
  let stages=mapViewport.routes.get(points);if(!stages){stages=new WeakMap();mapViewport.routes.set(points,stages);}
  const identity=stage||tracked||mapNoStage;let entries=stages.get(identity);if(!entries){entries=[];stages.set(identity,entries);}
  const start=transit?(s.surveyHint?.mainTransit?s.mainTransitIndex:s.transitIndex):0,ex=entry?.x??Infinity,ez=entry?.z??Infinity;let record;
  for(let n=0;n<entries.length;n++){const v=entries[n].slots;if(v[0]===start&&v[1]===ex&&v[2]===ez&&v[3]===(transit?1:0)){record=entries[n];break;}}
  if(!record){record=prepareMapRoute(c,points,start,tracked,transit,entry);entries.push(record);}
  mapSteadyRoute=record;mapRoutePath=transit?prepareMapTransit(c,s,record):record.path;
 }
 mapTargetPath=null;
 if(target){let entries=mapViewport.targets.get(target);if(!entries){entries=[];mapViewport.targets.set(target,entries);}let record;
  for(let n=0;n<entries.length;n++)if(entries[n].slots[0]===target.x&&entries[n].slots[1]===target.z){record=entries[n];break;}
  if(!record){record=prepareMapTarget(c,target);entries.push(record);}mapTargetPath=record.path;
 }
}
function prepareMapRoute(c,points,start,tracked,transit,entry){
 const coords=new Float64Array((points.length-start+(tracked?1:0))*2);let i=0;const path=new Path2D();
 for(let n=start;n<points.length;n++){const p=points[n],x=c.width*.3+p.x*mapScale,z=c.height*.6+p.z*mapScale;coords[i++]=x;coords[i++]=z;if(n===0&&!transit)path.moveTo(x,z);else path.lineTo(x,z);}
 if(tracked){const x=mapHintPixels[2],z=mapHintPixels[3];coords[i++]=x;coords[i++]=z;path.lineTo(x,z);}
 mapGeometryBuilds[1]++;return {slots:new Float64Array([start,entry?.x??Infinity,entry?.z??Infinity,transit?1:0]),coords,path};
}
function prepareMapTransit(c,s,record){const path=new Path2D();path.moveTo(c.width*.3+sim.playerMirror[0]*mapScale,c.height*.6+sim.playerMirror[1]*mapScale);for(let n=0;n<record.coords.length;n+=2)path.lineTo(record.coords[n],record.coords[n+1]);mapGeometryBuilds[3]++;return path;}
function prepareMapTarget(c,target){const path=new Path2D();path.arc(mapHintPixels[0],mapHintPixels[1],6,0,Math.PI*2);mapGeometryBuilds[2]++;return {slots:new Float64Array([target.x,target.z]),path};}
let mapPreparedStage,mapPreparedTracked,mapPreparedTransit,mapPreparedPoints,mapPreparedEntry,mapPreparedTarget;
let mapPreparedCourse,mapPreparedCampaign,mapPreparedCampaignIndex,mapPreparedCourseIndex,mapPreparedTrackedIndex,mapPreparedRoute,mapPreparedObjective;
let mapActivatedArray,mapRelicsArray;const mapMaskCache=new Int32Array([-1,-1,0,0]);
function prepareMapSignature(s,objective,route,hint,course){
 const campaign=s.activeCampaignCircuit,campaignIndex=campaign==null?-1:s.campaignCircuitStages[campaign],courseIndex=course?(s.courseStages[course.id]||0):-1;
 if(mapPreparedCourse!==course||mapPreparedCampaign!==campaign||mapPreparedCampaignIndex!==campaignIndex||mapPreparedCourseIndex!==courseIndex){mapPreparedStage=sim.campaignStage()||sim.courseStage(course);mapPreparedCourse=course;mapPreparedCampaign=campaign;mapPreparedCampaignIndex=campaignIndex;mapPreparedCourseIndex=courseIndex;}
 const tracked=courseById.get(s.trackedHint?.id),trackedIndex=tracked?(s.courseStages[tracked.id]||0):-1;
 if(mapPreparedTracked!==tracked||mapPreparedTrackedIndex!==trackedIndex){mapPreparedTracked=tracked;mapPreparedTrackedIndex=trackedIndex;mapPreparedEntry=tracked?sim.courseEntry(tracked):null;}
 const transit=s.surveyHint?.mainTransit?s.mainTransit:tracked?s.transitWaypoints:null;
 if(mapPreparedTransit!==transit||mapPreparedRoute!==route||mapPreparedPoints!==(mapPreparedStage?mapPreparedStage.waypoints:transit||route?.waypoints)){mapPreparedTransit=transit;mapPreparedRoute=route;mapPreparedPoints=mapPreparedStage?mapPreparedStage.waypoints:transit||route?.waypoints;}
 if(mapPreparedTarget!==hint)mapPreparedTarget=hint;
 if(mapActivatedArray!==s.activated||mapMaskCache[0]!==s.activated.length){mapActivatedArray=s.activated;mapMaskCache[0]=s.activated.length;mapMaskCache[2]=0;for(let n=0;n<WORLD.islands.length;n++)if(s.activated.includes(WORLD.islands[n].id))mapMaskCache[2]|=1<<n;}
 if(mapRelicsArray!==s.relics||mapMaskCache[1]!==s.relics.length){mapRelicsArray=s.relics;mapMaskCache[1]=s.relics.length;mapMaskCache[3]=0;for(let n=0;n<WORLD.relics.length;n++)if(s.relics.includes(WORLD.relics[n].id))mapMaskCache[3]|=1<<n;}
 if(mapPreparedObjective!==objective){mapPreparedObjective=objective;mapSignatureValues[15]=0;for(let n=0;n<WORLD.islands.length;n++)if(WORLD.islands[n].id===objective.islandId)mapSignatureValues[15]=n+1;}
 mapSignatureValues[0]=mapCanvas.width;mapSignatureValues[1]=mapCanvas.height;mapSignatureValues[2]=sim.playerMirror[0];mapSignatureValues[3]=sim.playerMirror[1];mapSignatureValues[4]=sim.playerMirror[2];
 mapSignatureValues[5]=mapMaskCache[2];mapSignatureValues[6]=mapMaskCache[3];mapSignatureValues[7]=hint?.x??Infinity;mapSignatureValues[8]=hint?.z??Infinity;
 mapSignatureValues[9]=s.mainTransitIndex;mapSignatureValues[10]=s.transitIndex;mapSignatureValues[17]=s.routeStyle==='safe'?1:0;mapSignatureValues[18]=s.surveyHint?.mainTransit?1:0;
 mapSignatureValues[19]=mapPreparedEntry?.x??Infinity;mapSignatureValues[20]=mapPreparedEntry?.z??Infinity;mapSignatureValues[21]=hint?1:0;
}
let mapPreviousStage,mapPreviousTracked,mapPreviousTransit,mapPreviousPoints;
function mapSignatureChanged(){
 let changed=!mapSignatureReady||mapPreviousStage!==mapPreparedStage||mapPreviousTracked!==mapPreparedTracked||mapPreviousTransit!==mapPreparedTransit||mapPreviousPoints!==mapPreparedPoints;
 for(let n=0;n<mapSignatureBits.length;n++)if(mapSignatureBits[n]!==mapPreviousBits[n])changed=true;
 if(changed){mapPreviousBits.set(mapSignatureBits);mapPreviousStage=mapPreparedStage;mapPreviousTracked=mapPreparedTracked;mapPreviousTransit=mapPreparedTransit;mapPreviousPoints=mapPreparedPoints;mapSignatureReady=true;}return changed;
}
const mapRenderSlots=new Float64Array(12),mapRenderIntSlots=new Int32Array(12),mapMarkerTransform=new Float64Array(6),mapRenderIslandCoords=new Int32Array(WORLD.islands.length*2),mapRenderRelicCoords=new Int32Array(WORLD.relics.length*2);let mapRenderDirty=false;
const mapIslandFillArgs=new Array(WORLD.islands.length),mapIslandStrokeArgs=new Array(WORLD.islands.length),mapIslandWidthArgs=new Int32Array(WORLD.islands.length),mapIslandXArgs=new Int32Array(WORLD.islands.length),mapIslandYArgs=new Int32Array(WORLD.islands.length),mapRelicXArgs=new Int32Array(WORLD.relics.length),mapRelicYArgs=new Int32Array(WORLD.relics.length),mapRelicSkipArgs=new Int32Array(WORLD.relics.length);let mapRouteStrokeArg;
const mapStaticLayers=new WeakMap();let mapStaticLayer;
function prepareMapStaticLayer(){
 const identity=mapRoutePath||mapViewport;let entries=mapStaticLayers.get(identity);
 if(!entries){entries=[];mapStaticLayers.set(identity,entries);}
 for(let n=0;n<entries.length;n++){const e=entries[n];if(e.viewport===mapViewport&&e.activated===mapRenderIntSlots[5]&&e.objective===mapRenderIntSlots[7]&&e.routeStyle===mapRenderIntSlots[9]){mapStaticLayer=e.canvas;return;}}
 const canvas=document.createElement('canvas');canvas.width=mapRenderIntSlots[0];canvas.height=mapRenderIntSlots[1];const ctx=canvas.getContext('2d');
 ctx.strokeStyle='#bfd3bd14';ctx.lineWidth=1;
 for(let n=0;n<mapGridPaths.length;n++)ctx.stroke(mapGridPaths[n]);
 if(mapRenderIntSlots[8]){ctx.strokeStyle=mapRouteStrokeArg;ctx.lineWidth=2;ctx.setLineDash(mapDash);ctx.stroke(mapRoutePath);ctx.setLineDash(mapSolid);}
 for(let index=0;index<mapIslandPaths.length;index++){
  ctx.fillStyle=mapIslandFillArgs[index];ctx.fill(mapIslandPaths[index]);
  ctx.strokeStyle=mapIslandStrokeArgs[index];ctx.lineWidth=mapIslandWidthArgs[index];ctx.stroke(mapIslandPaths[index]);
  ctx.fillStyle='#f0e5ba';ctx.font='17px Segoe UI';ctx.textAlign='center';ctx.drawImage(mapSprites[index],mapIslandXArgs[index],mapIslandYArgs[index]);
 }
 entries.push({viewport:mapViewport,activated:mapRenderIntSlots[5],objective:mapRenderIntSlots[7],routeStyle:mapRenderIntSlots[9],canvas});mapStaticLayer=canvas;
}
let mapFrameLayer,mapFrameContext;
function prepareMapFrame(){
 if(!mapFrameLayer){mapFrameLayer=document.createElement('canvas');mapFrameContext=mapFrameLayer.getContext('2d',{alpha:true});}
 if(mapFrameLayer.width!==mapRenderIntSlots[0]||mapFrameLayer.height!==mapRenderIntSlots[1]){mapFrameLayer.width=mapRenderIntSlots[0];mapFrameLayer.height=mapRenderIntSlots[1];}
 mapFrameContext.clearRect(0,0,mapRenderIntSlots[0],mapRenderIntSlots[1]);
 mapFrameContext.strokeStyle='#bfd3bd14';mapFrameContext.lineWidth=1;
 for(let n=0;n<mapGridPaths.length;n++)mapFrameContext.stroke(mapGridPaths[n]);
 if(mapRenderIntSlots[8]){mapFrameContext.strokeStyle=mapRouteStrokeArg;mapFrameContext.lineWidth=2;mapFrameContext.setLineDash(mapDash);mapFrameContext.stroke(mapRoutePath);mapFrameContext.setLineDash(mapSolid);}
 for(let index=0;index<mapIslandPaths.length;index++){
  mapFrameContext.fillStyle=mapIslandFillArgs[index];mapFrameContext.fill(mapIslandPaths[index]);
  mapFrameContext.strokeStyle=mapIslandStrokeArgs[index];mapFrameContext.lineWidth=mapIslandWidthArgs[index];mapFrameContext.stroke(mapIslandPaths[index]);
  mapFrameContext.fillStyle='#f0e5ba';mapFrameContext.font='17px Segoe UI';mapFrameContext.textAlign='center';mapFrameContext.drawImage(mapSprites[index],mapIslandXArgs[index],mapIslandYArgs[index]);
 }

 for(let i=0;i<mapRelicSprites.length;i++){if(mapRelicSkipArgs[i])continue;mapFrameContext.fillStyle='#eac277';mapFrameContext.drawImage(mapRelicSprites[i],mapRelicXArgs[i],mapRelicYArgs[i]);}
 if(mapRenderIntSlots[10]){mapFrameContext.strokeStyle='#ffe6a7';mapFrameContext.lineWidth=2;mapFrameContext.beginPath();mapFrameContext.arc(mapHintPixels[0],mapHintPixels[1],6,0,Math.PI*2);mapFrameContext.stroke();}
 mapFrameContext.save();mapFrameContext.translate(mapRenderSlots[2],mapRenderSlots[3]);mapFrameContext.rotate(mapRenderSlots[4]);
 mapFrameContext.beginPath();mapFrameContext.moveTo(0,-9);mapFrameContext.lineTo(6,7);mapFrameContext.lineTo(0,3);mapFrameContext.lineTo(-6,7);mapFrameContext.closePath();
 mapFrameContext.fillStyle='#fff9dc';mapFrameContext.strokeStyle='#24565a';mapFrameContext.lineWidth=2;mapFrameContext.fill();mapFrameContext.stroke();mapFrameContext.restore();
 mapFrameContext.drawImage(mapNorthSprite,0,0);
}
function prepareMapRender(){
 if(!mapSignatureChanged())return;
 const c=mapCanvas,s=sim.state;
 prepareMapHintPixels(c,mapPreparedEntry,mapPreparedTarget);
 prepareMapGeometry(c,s,mapPreparedTracked,mapPreparedTransit,mapPreparedPoints,mapPreparedEntry,mapPreparedTarget,mapPreparedStage);
 mapRenderSlots[0]=mapSignatureValues[0];mapRenderSlots[1]=mapSignatureValues[1];
 mapRenderSlots[2]=mapSignatureValues[0]*.3+sim.playerMirror[0]*mapScale;mapRenderSlots[3]=mapSignatureValues[1]*.6+sim.playerMirror[1]*mapScale;mapRenderSlots[4]=sim.playerMirror[2];
 mapRenderSlots[5]=mapSignatureValues[5];mapRenderSlots[6]=mapSignatureValues[6];mapRenderSlots[7]=mapSignatureValues[15];
 mapRenderSlots[8]=mapPreparedPoints?1:0;mapRenderSlots[9]=mapPreparedTracked||mapSignatureValues[17]===1?1:0;mapRenderSlots[10]=mapPreparedTarget?1:0;
 mapRenderIntSlots[0]=mapRenderSlots[0];mapRenderIntSlots[1]=mapRenderSlots[1];
 mapRenderIntSlots[5]=mapRenderSlots[5];mapRenderIntSlots[6]=mapRenderSlots[6];mapRenderIntSlots[7]=mapRenderSlots[7];mapRenderIntSlots[8]=mapRenderSlots[8];mapRenderIntSlots[9]=mapRenderSlots[9];mapRenderIntSlots[10]=mapRenderSlots[10];
 
 for(let i=0;i<mapSpriteCoords.length;i++)mapRenderIslandCoords[i]=mapSpriteCoords[i]|0;
 for(let i=0;i<mapRelicSpriteCoords.length;i++)mapRenderRelicCoords[i]=mapRelicSpriteCoords[i]|0;
 mapRouteStrokeArg=mapRenderIntSlots[9]?'#bcdfd0':'#e6c17e';
 for(let index=0;index<WORLD.islands.length;index++){mapIslandFillArgs[index]=(mapRenderIntSlots[5]&(1<<index))?'#cdb97855':'#6e97836b';mapIslandStrokeArgs[index]=index+1===mapRenderIntSlots[7]?'#ffdc8e':'#b3cdb061';mapIslandWidthArgs[index]=index+1===mapRenderIntSlots[7]?2:1;mapIslandXArgs[index]=mapRenderIslandCoords[index*2];mapIslandYArgs[index]=mapRenderIslandCoords[index*2+1];}
 for(let i=0;i<WORLD.relics.length;i++){mapRelicSkipArgs[i]=mapRenderIntSlots[6]&(1<<i);mapRelicXArgs[i]=mapRenderRelicCoords[i*2];mapRelicYArgs[i]=mapRenderRelicCoords[i*2+1];}
 prepareMapFrame();
 mapRenderDirty=true;
}
function drawMap(){if(!mapRenderDirty)return;mapRenderDirty=false;mapRedraw();}
function mapRedraw(){const composite=mapContext.globalCompositeOperation;mapContext.globalCompositeOperation='copy';mapContext.drawImage(mapFrameLayer,0,0);mapContext.globalCompositeOperation=composite;}

function handleEvents() {
  const events = sim.drainEvents();
  for (let eventIndex = 0; eventIndex < events.length; eventIndex++) {
    const e = events[eventIndex];
    if (e.type === "save") persist();
    const eventStart = e.emittedAt || performance.now();
    if (e.type === 'glide') {
      if (!e.requestId || e.requestId !== acknowledgedGlide) audio.play('glide');
      feedback.applied = e.requestId; feedback.consumed = performance.now();
      if (queuedGlide === e.requestId) { queuedGlide = 0; text('#sail-feedback', e.open ? '已展帆' : '已收帆'); $('#touch-glide').removeAttribute('data-queued'); }
    }
    if (e.type === "wind") audio.play("tailwind");
    if (e.type === "land") {
      audio.play("land");
      notify(
        `${e.precise ? "精準落地" : "已安全落島"} · ${e.name} · checkpoint 已保存`,
      );
    }
    if (e.type === "stall") {
      audio.play("stall");
      notify(e.message);
    }
    if (["hint", "edge", "assist-offer", "low-energy"].includes(e.type)) {
      notify(e.message);
      if (e.type === "low-energy") audio.play("energy");
    }
    if (e.type === "relic") {
      audio.play("unlock");
      notify(`文明碎片 · ${e.name}｜${e.text}`);
    }
    if (e.type === "challenge") {
      audio.play("unlock");
      notify(`測風挑戰完成 · ${e.name} · 全部階段已保存`);
    }
    if (e.type === "challenge-start") { audio.play("ui"); notify(e.message); }
    if (e.type === "challenge-gate") { audio.play("relic"); if (e.message) notify(e.message); }
    if (e.type === "survey") { audio.play("relic"); notify(e.message); }
    if (e.type === "challenge-stage") { audio.play("unlock"); notify(e.message); }
    if (e.type === "challenge-reset" && e.reason === "cancel")
      notify(e.message);
    if (e.type === "station") {
      audio.play("unlock");
      showDialogue(e.dialogue);
    }
    if (e.type === 'campaign-stage') { audio.play('unlock'); notify(e.message); }
    if (e.type === 'failed') { persist(); updateHud(); showFailure(true); }
    if (e.type === "complete") {
      persist();
      showResults(true);
    }
    if (['glide','survey','land','stall','station','complete','failed'].includes(e.type)) {
      feedback.eventCount++; feedback.maxEventAcknowledgementMs = Math.max(feedback.maxEventAcknowledgementMs, performance.now()-eventStart);
    }
  }
}
function tick(now) {
  const rawFrameMs = now - previous;
  const dt = Math.min(rawFrameMs / 1000, 0.15);
  previous = now;
  if (contextLost) { raf = requestAnimationFrame(tick); return; }
  if (!document.hidden) scene.sampleFrame(rawFrameMs);
  const simulationStart = performance.now();
  if (sim.status === "running") {
    accumulator += dt;
    let steps = 0;
    while (accumulator >= 1 / 60 && steps++ < 9) {
      const sample = input.read(scene.yaw), processingStart = performance.now();
      sim.step(sample, 1 / 60);simulationSteps++;
      if (sample.glide) feedback.maxConsumptionProcessingMs = Math.max(feedback.maxConsumptionProcessingMs,performance.now()-processingStart);
      accumulator -= 1 / 60;
    }
    handleEvents();
  }
  const simulationMs = performance.now() - simulationStart;
  scene.update(sim.state, Math.min(dt, 0.05), now / 1000, sim.state.objective);
  if (feedback.applied !== feedback.submittedId) { feedback.submittedId = feedback.applied; feedback.submitted = performance.now(); }
  const audioStart = performance.now();
  audioSample.speed = length2(sim.player.vx, sim.player.vz); audioSample.energy = sim.player.energy; audioSample.wind = sim.state.wind.length > 0;
  audio.update(audioSample);
  const audioMs = performance.now()-audioStart;
  const hudStart = performance.now();
  uiClock += dt;
  if (uiClock > 0.1) {
    updateHud();
    uiClock = 0;
  }
  if (started && sim.status === "running") {
    const hudMs = performance.now() - hudStart;
    timingSample[0] = simulationMs; timingSample[1] = scene.phase.sceneUpdateMs;
    timingSample[2] = scene.phase.renderCpuMs; timingSample[3] = hudMs;
    timingSample[4] = rawFrameMs; timingSample[5] = simulationMs + scene.phase.sceneUpdateMs + audioMs + hudMs;
    timing.push(timingSample);
    frameCount++;
    elapsedSample += dt;
    frames[frameIndex] = rawFrameMs; frameIndex = (frameIndex + 1) % frames.length; frameSamples = Math.min(frameSamples+1,frames.length);
    if (dt > 0.0333) longFrames++;
  }
  raf = requestAnimationFrame(tick);
}
async function initialize() {
  mapCanvas=$("#map");mapContext=mapCanvas.getContext("2d");mapCallClearRect=mapContext.clearRect.bind(mapContext);mapCallStroke=mapContext.stroke.bind(mapContext);mapCallSetLineDash=mapContext.setLineDash.bind(mapContext);mapCallFill=mapContext.fill.bind(mapContext);mapCallDrawImage=mapContext.drawImage.bind(mapContext);mapCallSave=mapContext.save.bind(mapContext);mapCallSetTransform=mapContext.setTransform.bind(mapContext);mapCallBeginPath=mapContext.beginPath.bind(mapContext);mapCallMoveTo=mapContext.moveTo.bind(mapContext);mapCallLineTo=mapContext.lineTo.bind(mapContext);mapCallClosePath=mapContext.closePath.bind(mapContext);mapCallRestore=mapContext.restore.bind(mapContext);mapSetStrokeStyle=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"strokeStyle").set.bind(mapContext);mapSetLineWidth=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"lineWidth").set.bind(mapContext);mapSetFillStyle=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"fillStyle").set.bind(mapContext);mapSetFont=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"font").set.bind(mapContext);mapSetTextAlign=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"textAlign").set.bind(mapContext);
  loaded = store.load();
  storageWarning(loaded.warning);
  loaded = loaded.save;
  settings = { ...loaded.settings };
  if (!loaded.elapsed && matchMedia("(prefers-reduced-motion: reduce)").matches)
    settings.reducedMotion = true;
  selectedModule = loaded.module;
  sim = new FlightSimulation({ save: loaded });
  scene = new AetherScene($("#world"));
  audio = new AudioEngine();
  applySettings();
  input = new FlightInput($("#world"), {
    glideQueued: (id) => {
      if (sim.status !== 'running') return;
      feedback.receipt = performance.now(); feedback.accepted = id; queuedGlide = id;
      const count = audio.stats.events; audio.play('glide');
      if (audio.stats.events > count) acknowledgedGlide = id;
      text('#sail-feedback', sim.player.gliding ? '收帆指令已接收' : '展帆指令已接收');
      $('#touch-glide').setAttribute('data-queued', 'true');
      feedback.acknowledged = performance.now(); feedback.processed = performance.now();
      feedback.maxAcknowledgementMs = Math.max(feedback.maxAcknowledgementMs,feedback.acknowledged-feedback.receipt);
      feedback.maxProcessingMs = Math.max(feedback.maxProcessingMs,feedback.processed-feedback.receipt);
    },
    glideCleared: () => { queuedGlide = 0; text('#sail-feedback', ''); $('#touch-glide').removeAttribute('data-queued'); },
    pause: togglePause,
    help: () => { if (!modalKind) openHelp(); },
    view: () => { if (!modalKind) toggleView(); },
    recenter: () => { if (!modalKind) scene.recenter(); },
    interact: () => {
      sim.interact();
      handleEvents();
    },
    blur: () => {
      clearTimeout(resultAudioTimer);
      audio.setPaused(true);
      if (sim.status === "running") pause("blur");
    },
    rotate: (x, y) => scene.rotate(x, y),
    zoom: (d) => scene.zoom(d),
  });
  bridge = new HostBridge({
    "host:start": () => {
      if (!started) begin(loaded.elapsed > 0 || loaded.completed);
      else if (sim.status === "paused") resume();
    },
    "host:pause": () => pause(),
    "host:resume": resume,
    "host:restart": () => begin(false),
  });
  $("#modules").innerHTML = MODULES.map(
    (m, i) =>
      `<button class="module" data-module="${m.id}" aria-pressed="${m.id === selectedModule}"><span class="symbol">${["⌁", "◈", "↗"][i]}</span><strong>${m.name}</strong><small>${["轉向靈活 · 巡航較慢", "持久蓄能 · 轉向較緩", "順風加速 · 離風耗能"][i]}</small></button>`,
  ).join("");
  document
    .querySelectorAll(".module")
    .forEach((b) => (b.onclick = () => selectModule(b.dataset.module)));
  $("#mode").value = loaded.mode;
  $("#seed").value = loaded.elapsed ? loaded.seed : 2718;
  $("#start").onclick = () => begin(false);
  $("#continue").onclick = () => begin(true);
  show("#continue", loaded.elapsed > 0);
  text("#continue", loaded.failed ? "查看撤回紀錄" : loaded.completed ? "查看結算／繼續探索" : "繼續上次航程");
  $("#daily-seed").onclick = () => {
    $("#seed").value =
      Number(
        new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Taipei",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        })
          .format(new Date())
          .replace(/-/g, ""),
      ) % 999999;
    notify("今日風況僅供本機重現，沒有全球排名。");
  };
  $("#new-seed").onclick = () => {
    $("#seed").value =
      (crypto.getRandomValues(new Uint32Array(1))[0] % 999999) + 1;
  };
  $("#pause").onclick = togglePause;
  $("#help").onclick = openHelp;
  $("#camera").onclick = toggleView;
  $("#route-toggle").onclick = routeToggle;
  $("#leave-course").onclick = () => {
    sim.cancelChallenge();
    handleEvents();
    updateHud();
    if (sim.status === "running") $("#world").focus();
  };
  $("#interact").onclick = () => {
    sim.interact();
    handleEvents();
  };
  $("#hide-guide").onclick = () => {
    guideHidden = true;
    show("#guide", false);
    if (sim.status === "running") $("#world").focus();
  };
  $("#close-modal").onclick = dismissModal;
  text("#build-label", `Aetherwake ${BUILD.version} · 原創風境探索`);
  $("#world").addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    contextLost = true;
    if (started && !terminal()) pause("silent");
    input.setEnabled(false);
    audio.setPaused(true);
    setModal("context", "正在重新接住這陣風", "<p>繪圖裝置暫時中斷，航程已凍結。恢復後可從目前位置繼續；若需重新載入，會返回最後安全島，保留已取得的觀測與碎片。</p>", [{label: "從安全島重新載入", primary: true, action: () => location.reload()}], "繪圖裝置恢復中");
  });
  $("#world").addEventListener("webglcontextrestored", () => {
    contextLost = false;
    previous = performance.now();
    accumulator = 0;
    applySettings();
    if (started && !terminal()) openPause("風已回來，準備繼續航程");
    else if (started) terminalResults();
    else { closeModal(); notify("繪圖裝置已恢復，可準備啟程。"); }
  });
  $("#modal").addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      const items = [
          ...$("#modal").querySelectorAll("button,input,select"),
        ].filter((x) => !x.disabled),
        first = items[0],
        last = items.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  // Read-only inspection contract. No automation, teleport, or score mutation is exposed.
  Object.defineProperty(window, "__aetherwake", {
    value: Object.freeze({
      build: Object.freeze({ ...BUILD }),
      snapshot: () => sim.snapshot(),
      metrics: () => {
        const sorted = Array.from(frames.subarray(0,frameSamples)).sort((a, b) => a - b);
        const gl = scene.renderer.getContext(),
          debug = gl.getExtension("WEBGL_debug_renderer_info");
        return {
          ...scene.metrics,
          simulationSteps, totalEvents: sim.totalEvents, feedback: { ...feedback },
          phases: timing.summary(),
          camera: scene.inspectCamera(sim.player),
          frameCount,
          averageMs: frameSamples ? sorted.reduce((a, b) => a + b, 0) / frameSamples : null,
          contextLost,
          quality: scene.quality,
          inputListeners: input.listeners.length,
          resolutionScale: scene.renderer.getPixelRatio(),
          elapsedSample,
          p50: sorted[Math.floor(sorted.length * 0.5)] || null,
          p95: sorted[Math.floor(sorted.length * 0.95)] || null,
          longFrames,
          renderer: scene.renderer
            .getContext()
            .getParameter(scene.renderer.getContext().RENDERER),
          unmaskedRenderer: debug
            ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
            : null,
          audio: {
            contextState: audio.context?.state || "uninitialized",
            activeVoices: audio.active.size,
            events: audio.stats.events,
            musicBeats: audio.noteIndex,
            peakVoices: audio.stats.peakVoices,
            musicVolume: audio.musicVolume,
            sfxVolume: audio.sfxVolume,
            loadedSamples: audio.sampleBuffers.size,
            sampleFailed: audio.sampleFailed,
          },
        };
      },
    }),
  });
  window.addEventListener("pagehide", () => {
    if (started) persist();
    input.clear();
    audio.setPaused(true);
  });
  window.addEventListener("beforeunload", () => {
    coarsePointer.removeEventListener("change",pointerChanged);
    cancelAnimationFrame(raf);
    input.dispose();
    audio.dispose();
    scene.dispose();
    bridge.dispose();
  });
  updateHud();
  bridge.setReady();
  raf = requestAnimationFrame(tick);
}
initialize().catch((error) => {
  console.error(error);
  show("#fatal");
  text(
    "#fatal-message",
    `無法建立 3D 場景。請確認瀏覽器已啟用 WebGL，並重新載入。${error.message}`,
  );
  bridge?.send("game:error", { message: String(error.message).slice(0, 300) });
});

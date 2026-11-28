function trimmedEquals(text,expected){let start=0,end=text.length;while(start<end&&isCssSpace(text.charCodeAt(start)))start++;while(end>start&&isCssSpace(text.charCodeAt(end-1)))end--;if(end-start!==expected.length)return false;for(let i=0;i<expected.length;i++)if(text.charCodeAt(start+i)!==expected.charCodeAt(i))return false;return true;}
function isCssSpace(c){return c===32||c>=9&&c<=13||c===160||c===5760||c>=8192&&c<=8202||c===8232||c===8233||c===8239||c===8287||c===12288||c===65279;}
const PSEUDOS=Object.freeze(['::before','::after']);
const SUBTREE_ANIMATIONS=Object.freeze({subtree:true});
// Non-global matcher: reuse its compiled form without per-inspection RegExp objects.
const TRANSPARENT_COLOR=/^rgba\(\s*0,\s*0,\s*0,\s*0\s*\)$|^transparent$/;
function blank(text){if(typeof text!=='string')return false;for(let i=0;i<text.length;i++)if(!isCssSpace(text.charCodeAt(i)))return false;return true;}
function emptyAttribute(element,name){const value=element.getAttribute(name);return value===null||value==='';}
function zeroTransitions(text){
  if(typeof text!=='string'||text.length>128)return false;let i=0;
  for(;;){while(i<text.length&&isCssSpace(text.charCodeAt(i)))i++;if(text.charCodeAt(i++)!==48||text.charCodeAt(i++)!==115)return false;while(i<text.length&&isCssSpace(text.charCodeAt(i)))i++;if(i===text.length)return true;if(text.charCodeAt(i++)!==44)return false;}
}

const MASK_IDS = ['hud', 'boss-hud', 'tutorial', 'loadout', 'combat-tip', 'touch-controls', 'toast', 'save-notice', 'build-label', 'journey', 'action-feedback']; // 固定十一個正常玩家介面遮罩。
const ROOT_IDS = ['world', 'vignette', ...MASK_IDS, 'overlay']; // 僅此原頁面固定根，不掃未知大DOM樹。
const SHAPE_CLASSES=Object.freeze({none:'warning-cue-shape cue-none',windup:'warning-cue-shape cue-windup',strike:'warning-cue-shape cue-strike'});
const WORDS = Object.freeze({ none: '觀察場上動作', windup: '扇形提示：蓄勢', strike: '扇形提示：出招' }); // 三態全是玩家可見文字，不洩露倒數或最佳按鍵。
const plain = style => style && style.opacity === '1' && style.filter === 'none' && (!style.backdropFilter || style.backdropFilter === 'none') && style.mixBlendMode === 'normal' && style.transform === 'none' && style.clipPath === 'none'; // 未知全頁效果不能推定可見。
function still(element,animations){
  if(animations&&!Object.hasOwn(element,'getAnimations')){
    for(let i=0;i<animations.length;i++){const effect=animations[i].effect;if(!effect)return false;const target=effect.target;if(!target)return false;if(target===element||target.element===element)return false;}return true;
  }
  return typeof element.getAnimations!=='function'||element.getAnimations().length===0;
}
const effectsOkay = style => style && style.filter === 'none' && (!style.backdropFilter || style.backdropFilter === 'none') && style.clipPath === 'none' && style.mixBlendMode === 'normal' && style.boxShadow === 'none' && style.textShadow === 'none' && style.outlineStyle === 'none' && (!style.perspective || style.perspective === 'none'); // 未知外伸filter/陰影/outline不得只看layout框。
const transformCache=new WeakMap();
const CENTERED=Object.freeze(['tutorial','boss-hud','toast','save-notice','action-feedback','room-label']);
const GRADIENTS=Object.freeze(['radial-gradient(at 55% 40%, rgba(0, 0, 0, 0) 35%, rgba(7, 16, 11, 0.6) 100%)','radial-gradient(ellipse at 55% 40%, rgba(0, 0, 0, 0) 35%, rgba(7, 16, 11, 0.6) 100%)','radial-gradient(ellipse at 55% 40%, transparent 35%, rgba(7, 16, 11, 0.6) 100%)']);
const expectedClass = role => role === 'tutorial' ? 'tutorial' : role === 'aim-stick' ? 'stick aim-stick' : role === 'room-label' ? 'room-label' : ''; // 只沿固定來源的正常根與外伸類名。
const noInline = element => {const value=element.getAttribute('style');return value===null||blank(value);}; // 正常遮罩根沒有inline樣式，不接受未知覆蓋變體。
function maskStyleOkay(element, style, box, role=element.id) { // 有限CSSOM平移白名單，不自動接受scale/rotate或任意filter。
  if (!effectsOkay(style) || !noInline(element) || element.className !== expectedClass(role)) return false; // 不明類名及外伸效果一律抑制。
  // Gameplay toast and training feedback have source-owned untransformed layouts.
  const menu=element.ownerDocument?.body?.dataset.menu==='true',training=element.ownerDocument?.body?.dataset.tutorial==='true';
  if(role==='toast'&&!menu || role==='action-feedback'&&training)return style.transform==='none';
  if(!CENTERED.includes(role))return style.transform==='none';
  let cached=transformCache.get(element);
  if(!cached){cached={numbers:new Float64Array([NaN,NaN]),transform:null,valid:false};transformCache.set(element,cached);}
  if(cached.numbers[0]!==box[4]||cached.transform!==style.transform){const value=style.transform,prefix='matrix(1, 0, 0, 1, ',suffix=', 0)';const numbers=cached.numbers;numbers[0]=box[4];numbers[1]=NaN;if(value.startsWith(prefix)&&value.endsWith(suffix))numbers[1]=Number(value.slice(prefix.length,-suffix.length));cached.transform=value;cached.valid=Number.isFinite(numbers[1])&&Math.abs(numbers[1]+box[4]/2)<.01;}
  return cached.valid;

} // 結束固定樣式守門。
// Parse the source-owned width declaration without a RegExp match array per HUD write.
function meterStyle(text){
  let start=0,end=text.length;while(start<end&&isCssSpace(text.charCodeAt(start)))start++;while(end>start&&isCssSpace(text.charCodeAt(end-1)))end--;if(!text.startsWith('width:',start))return false;let i=start+6;while(text.charCodeAt(i)===32)i++;
  let value=0,fraction=0,digits=0,dot=false;
  for(;i<text.length;i++){const c=text.charCodeAt(i);if(c===46&&!dot){dot=true;fraction=1;continue;}if(c<48||c>57)break;digits++;if(dot){fraction*=10;value+=(c-48)/fraction;}else value=value*10+c-48;}
  if(!digits||text.charCodeAt(i++)!==37||value>100)return false;if(text.charCodeAt(i)===59)i++;return i===end;
}
function withinNubRadius(out){
  const x=out[0],y=out[1],limit=27.000001;
  if(x< -limit||x>limit||y< -limit||y>limit)return false;
  const delta=x*x+y*y-limit*limit;
  if(delta< -1e-10)return true;if(delta>1e-10)return false;
  // Preserve Math.hypot's rounding at the exact compatibility boundary. Normal
  // source sticks stop at radius 27 and never enter this exceptional band.
  return Math.hypot(x,y)<=limit;
}
function nubStyle(text,out){
  let start=0,end=text.length;while(start<end&&isCssSpace(text.charCodeAt(start)))start++;while(end>start&&isCssSpace(text.charCodeAt(end-1)))end--;if(!text.startsWith('transform:',start))return false;let i=start+10;while(text.charCodeAt(i)===32)i++;
  if(!text.startsWith('translate(',i))return false;i+=10;
  for(let axis=0;axis<2;axis++){
    while(text.charCodeAt(i)===32)i++;let sign=1;if(text.charCodeAt(i)===45){sign=-1;i++;}else if(text.charCodeAt(i)===43)i++;
    let value=0,denominator=1,digits=0,dot=false;
    for(;i<text.length;i++){const c=text.charCodeAt(i);if(c===46&&!dot){dot=true;continue;}if(c<48||c>57)break;digits++;value=value*10+c-48;if(dot)denominator*=10;}
    if(!digits)return false;value=value/denominator*sign;
    if(text.charCodeAt(i)===101){i++;let exponentSign=1;if(text.charCodeAt(i)===45){exponentSign=-1;i++;}else if(text.charCodeAt(i)===43)i++;let exponent=0,count=0;while(text.charCodeAt(i)>=48&&text.charCodeAt(i)<=57){count++;exponent=exponent*10+text.charCodeAt(i++)-48;}if(!count)return false;value*=10**(exponentSign*exponent);}
    if(!Number.isFinite(value)||!text.startsWith('px',i))return false;i+=2;out[axis]=value;
    if(axis===0){if(text.charCodeAt(i++)!==44)return false;}else if(text.charCodeAt(i++)!==41)return false;
  }
  if(text.charCodeAt(i)===59)i++;return i===end&&withinNubRadius(out);
}
const shown = style => style && style.display !== 'none' && style.visibility === 'visible' && Number(style.opacity) > 0; // pointer-events完全不參與可見性判斷。
function validRect(r){return !!r&&r[0]-r[0]===0&&r[1]-r[1]===0&&r[2]-r[2]===0&&r[3]-r[3]===0&&r[4]-r[4]===0&&r[5]-r[5]===0&&r[4]>0&&r[5]>0;} // 空框及非有限框不放行。
function overlap(a,b){return a[0]<=b[1]&&a[1]>=b[0]&&a[2]<=b[3]&&a[3]>=b[2];} // 相觸亦保守抑制。
function unite(a,b,out){out[0]=a[0]<b[0]?a[0]:b[0];out[1]=a[1]>b[1]?a[1]:b[1];out[2]=a[2]<b[2]?a[2]:b[2];out[3]=a[3]>b[3]?a[3]:b[3];return out;} // 合併已知外伸子框，不漏手機絕對定位。
export const CUE_UI_LIMITS = Object.freeze({ rectangles: 14, rootElements: 19, auxiliaryRoots: 4, auxiliaryComputed: 12, auxiliaryGeometry: 8, auxiliaryAnimations: 4 }); // 十四個正常根、一個boot及最多四個窄附屬根；固定十四次矩形預算。
function auxiliaryKind(element, document, window) { // 只判本次body直接附屬根是否為兩種窄非繪製形狀，不修改它。
  if (!element || element.parentElement !== document.body || element.ownerDocument !== document || element.namespaceURI !== 'http://www.w3.org/1999/xhtml' || element.tagName!=='SCRIPT'&&element.tagName!=='IFRAME' || element.id || element.className || element.hidden || element.childElementCount !== 0 || element.shadowRoot) return null; // 不是任意hidden根或來源白名單，未知子樹也拒。
  if (!emptyAttribute(element,'src') || element.hasAttribute('srcdoc') || element.tagName === 'SCRIPT' && !emptyAttribute(element,'type') || typeof element.getAnimations !== 'function') return null; // 不取script文字、frame文件或動畫時間。
  const animations = element.getAnimations(SUBTREE_ANIMATIONS); if (!Array.isArray(animations) || animations.length !== 0) return null; // 包含pseudo的當前動畫必為零；不遍歷任何動畫物件，也不停止它。
  const style = window.getComputedStyle(element), script = element.tagName === 'SCRIPT', visibility = script ? 'visible' : 'hidden'; // 一次本體CSSOM，另兩次pseudo，沒有全頁動畫掃描。
  if (!plain(style) || !effectsOkay(style) || style.contentVisibility !== 'visible' || style.display !== (script ? 'none' : 'block') || style.visibility !== visibility || style.position !== (script ? 'static' : 'absolute') || style.backgroundImage !== 'none' || !TRANSPARENT_COLOR.test(style.backgroundColor) || (style.borderTopWidth!=='0px'||style.borderRightWidth!=='0px'||style.borderBottomWidth!=='0px'||style.borderLeftWidth!=='0px') || style.animationName !== 'none' || !zeroTransitions(style.transitionDuration)) return null; // 非原形狀或外伸樣式立即拒，不用透明/位置小當藉口。
  for (let i=0;i<PSEUDOS.length;i++) { const value = window.getComputedStyle(element, PSEUDOS[i]); if (value.content!=='none'&&value.content!=='normal' || value.display !== 'inline' || value.visibility !== visibility || value.backgroundImage !== 'none' || value.boxShadow !== 'none') return null; } // 只判不生成pseudo內容，不讀其文字或圖網址。
  const rects = element.getClientRects(), box = element.getBoundingClientRect(); if (rects.length !== (script ? 0 : 1) || !box || !Number.isFinite(box.left)||!Number.isFinite(box.top)||!Number.isFinite(box.right)||!Number.isFinite(box.bottom)||!Number.isFinite(box.width)||!Number.isFinite(box.height)) return null; // 每根只兩次幾何API，非finite一律拒。
  return script ? (box.left===0&&box.top===0&&box.right===0&&box.bottom===0&&box.width===0&&box.height===0) ? 'script-nonpaint' : null : box.left === 0 && box.top === 0 && box.right === 1 && box.bottom === 1 && box.width === 1 && box.height === 1 ? 'iframe-hidden-1px' : null; // 嚴格原角落1px及hidden，移動或放大不容差救援。
} // 不讀frame內部、不移除停用附屬節點、不攔截任何網路。
// Typed receipt loads stay inside a numeric kernel rather than a DOM-heavy
// caller. Every component retains its original type and finite validation.
function readCandidateRect(rect,out){
  if(!rect)return false;
  if(ArrayBuffer.isView(rect)){for(let i=0;i<4;i++){if(typeof rect[i]!=='number')return false;out[i]=rect[i];}}
  else{if(!Number.isFinite(rect.left)||!Number.isFinite(rect.right)||!Number.isFinite(rect.top)||!Number.isFinite(rect.bottom))return false;out[0]=rect.left;out[1]=rect.right;out[2]=rect.top;out[3]=rect.bottom;}
  for(let i=0;i<4;i++)if(out[i]-out[i]!==0)return false;return true;
}
// Keep fresh native dimensions and finite arithmetic inside one small kernel.
function readViewport(window,canvas,out){
  const width=window.innerWidth,height=window.innerHeight;if(!Number.isFinite(width)||!Number.isFinite(height))return false;
  out[0]=width;out[1]=height;
  return validRect(canvas)&&Number.isFinite(out[0])&&Number.isFinite(out[1])&&canvas[0]===0&&canvas[2]===0&&Math.abs(canvas[1]-out[0])<=.5&&Math.abs(canvas[3]-out[1])<=.5&&!window.scrollX&&!window.scrollY;
}
// Keep fractional CSS projection inside one numeric kernel.
function projectCandidateRect(target,canvas,viewport){
  target[0]=canvas[0]+(target[0]+1)*canvas[4]/2;target[1]=canvas[0]+(target[1]+1)*canvas[4]/2;target[2]=canvas[2]+(target[2]+1)*canvas[5]/2;target[3]=canvas[2]+(target[3]+1)*canvas[5]/2; // 正交NDC轉CSS像素。
  return !(target[0]<2||target[2]<2||target[1]>viewport[0]-2||target[3]>viewport[1]-2||target[1]-target[0]<24||target[3]-target[2]<12);
}
// Copy the native snapshot in a numeric kernel. The DOMRect returned by the
// browser is still fresh and remains an allocation in the unchanged sampler.
function copyNativeBounds(element,out){
  const rect=element.getBoundingClientRect();
  out[0]=+rect.left;out[1]=+rect.right;out[2]=+rect.top;out[3]=+rect.bottom;out[4]=+rect.width;out[5]=+rect.height;
}
// A live resolved-box witness avoids allocating a DOMRect again when a HUD
// text/meter mutation invalidates the generation but leaves its geometry intact.
// Only viewport-fixed border boxes qualify. CSSOM left/top are fractional used
// values; offsetLeft/Top alone round them and are not an equivalent witness.
// Unsupported layouts retain the exact native path. This is geometry reuse,
// never animation trust: present still inventories animations on every receipt.
const BOX_WITNESS=Object.freeze(['left','right','top','bottom','width','height','marginLeft','marginRight','marginTop','marginBottom','direction']);
function witnessedBounds(element,entry,style,htmlStyle,bodyStyle){
  if(style.position!=='fixed'||style.boxSizing!=='border-box'||style.transform!=='none'||style.translate!=='none'||style.rotate!=='none'||style.scale!=='none'||style.offsetPath!=='none'||element.offsetParent!==null||
    style.zoom!=='1'||htmlStyle.zoom!=='1'||bodyStyle.zoom!=='1'||
    htmlStyle.willChange!=='auto'||bodyStyle.willChange!=='auto'||
    htmlStyle.contain!=='none'||bodyStyle.contain!=='none'||
    htmlStyle.contentVisibility!=='visible'||bodyStyle.contentVisibility!=='visible'||
    style.left==='auto'||style.top==='auto'||style.width==='auto'||style.height==='auto')return false;
  // The source's small CSS pixel boxes serialize each distinct layout unit
  // distinctly. Large-coordinate and zoomed layouts use native geometry.
  if(element.offsetWidth>8192||element.offsetHeight>8192||Math.abs(element.offsetLeft)>8192||Math.abs(element.offsetTop)>8192)return false;
  const witness=entry.witness;let same=entry.witnessed;
  const x=element.offsetLeft,y=element.offsetTop,width=element.offsetWidth,height=element.offsetHeight;
  if(entry.offsets[0]!==x||entry.offsets[1]!==y||entry.offsets[2]!==width||entry.offsets[3]!==height)same=false;
  entry.offsets[0]=x;entry.offsets[1]=y;entry.offsets[2]=width;entry.offsets[3]=height;
  for(let i=0;i<BOX_WITNESS.length;i++){const value=style[BOX_WITNESS[i]];if(typeof value!=='string')return false;if(witness[i]!==value)same=false;witness[i]=value;}
  entry.witnessed=true;
  if(!same)copyNativeBounds(element,entry.values);
  return true;
}
// Do all four fractional operations before returning to style/DOM inspection.
// Preserve the full source nub radius and the original arithmetic order.
function expandTouchBounds(box,out){out[0]=box[0]-49;out[1]=box[1]+49;out[2]=box[2]-49;out[3]=box[3]+49;return out;}

// Rebuild current membership on every inspection without Set.clear/add's new
// backing table. The four references are scratch, never retained validation.
class RootAuxiliaries {
  constructor(){this.items=new Array(CUE_UI_LIMITS.auxiliaryRoots).fill(null);this.size=0;}
  rootAuxClear(){for(let i=0;i<this.size;i++)this.items[i]=null;this.size=0;}
  rootAuxHas(element){for(let i=0;i<this.size;i++)if(this.items[i]===element)return true;return false;}
  rootAuxAdd(element){if(!this.rootAuxHas(element))this.items[this.size++]=element;}
}

export class WarningCueUI { // 正常教學可見文字與形狀，不提供QA專用方法或window接口。
  constructor(document, window) { // DOM依賴可用純mock測，正式由main傳真頁面。
    this.document = document; this.window = window; this.disposed = false; this.dirty = true; this.headChanged = false; this.rootsOkay = false; this.lastKind = null; this.structureUncertain = false; // 不保存遊戲資料或上一招倒數。
    this.bounds=new WeakMap();this.boundsVersion=1;this.boundsDirty=true;this.invalidateBounds=()=>{this.boundsDirty=true;this.clear();};
    this.bodyChildren=document.body.children;
    this.rootSnapshot={valid:false,auxiliaries:new RootAuxiliaries()};this.styleCache=new WeakMap();this.style=element=>{let value=this.styleCache.get(element);if(!value){value=this.window.getComputedStyle(element);this.styleCache.set(element,value);}return value;};this.viewport=new Float64Array(2);this.translationWork=new Float64Array(2);this.target=new Float64Array(4);this.maskBox=new Float64Array(4);
    this.canvas = document.getElementById('world'); this.element = document.getElementById('warning-cue'); this.text = document.getElementById('warning-cue-text'); this.shape = document.getElementById('warning-cue-shape'); // 全為一般玩家看得到的節點。
    this.primaryElements=[document.documentElement,document.body,this.canvas];this.overlay = document.getElementById('overlay'); this.vignette = document.getElementById('vignette'); this.masks = MASK_IDS.map(id => document.getElementById(id)); // 固定引用避免每幀query整棵樹。
    this.extensions = [document.querySelector('.room-label'), document.getElementById('aim-stick')];
    const bounded=[this.canvas,...this.masks,...this.extensions];for(let i=0;i<bounded.length;i++)if(bounded[i])this.bounds.set(bounded[i],{version:0,values:new Float64Array(6),witness:new Array(BOX_WITNESS.length).fill(null),witnessed:false,offsets:new Float64Array(4)}); // 只有source已證兩個外伸子框。
    // Stable entries avoid repeated ownership lookups within present. Geometry
    // still refreshes against the current version after synchronous mutations.
    this.canvasBounds=this.bounds.get(this.canvas);this.maskBounds=this.masks.map(element=>this.bounds.get(element));this.extensionBounds=this.extensions.map(element=>this.bounds.get(element));
    this.allowedMutations = new Set(['hp-text', 'energy-text', 'room-name', 'chapter', 'room-status', 'boss-name', 'boss-move', 'tutorial-copy', 'loadout', 'toast', 'save-notice', 'build-label', 'warning-cue-text', 'combat-tip', 'journey', 'action-label'].map(id => document.getElementById(id))); // 僅原正常文字更新不視為新遮罩。
    this.rootIndices=new WeakMap();for(let i=0;i<ROOT_IDS.length;i++){const root=document.getElementById(ROOT_IDS[i]);if(root)this.rootIndices.set(root,i);}this.fixedRootsPresent=this.masks.every(Boolean)&&this.extensions.every(Boolean)&&!!this.element&&!!this.text&&!!this.shape;
    this.rootNodes = new Set([document.body, document.documentElement, ...ROOT_IDS.map(id => document.getElementById(id)), ...this.extensions]); // 固定可重驗樣式集合，不掃全DOM。
    this.chargeFill=document.getElementById('charge-fill');this.chargeTrack=document.getElementById('charge-track');this.meterFills=new Set(['hp-fill','energy-fill','boss-fill','charge-fill'].map(id=>document.getElementById(id)));this.actionButtons=new Set(['attack','guard','evade'].map(id=>document.getElementById(id)));
    this.nubs = new Set(['move-stick', 'aim-stick'].map(id => document.getElementById(id)?.querySelector?.('i')).filter(Boolean)); // 原搖桿只容許正常27px位移，不增加rect讀取。
    const Observer = window.MutationObserver; this.observer = Observer ? new Observer(records => this.consume(records)) : null; // 事件回調立即清未知舊提示。
    const attributes = { attributes: true, attributeFilter: ['style', 'class', 'hidden', 'id'] }; // 只關注可能改可見性的四種屬性。
    this.resizeObserver=window.ResizeObserver?new window.ResizeObserver(this.invalidateBounds):null;for(const element of [this.canvas,...this.masks,...this.extensions])if(element)this.resizeObserver?.observe(element);window.addEventListener?.('resize',this.invalidateBounds);window.addEventListener?.('scroll',this.invalidateBounds,true);
    this.observer?.observe(document.body, { childList: true, subtree: true, ...attributes }); this.observer?.observe(document.head, { childList: true }); this.observer?.observe(document.documentElement, attributes); this.clear(); // body子樹有限records，非全DOM layout引擎。
  } // 結束有限DOM初始化。
  attributeSafe(record) { // 只豁免正常程式自己會寫的固定可見屬性。
    const element=record.target,name=record.attributeName;
    if(element===this.element){if(name!=='style'||element.hidden)return false;const inline=(element.getAttribute('style')||'');return trimmedEquals(inline,'visibility: visible;')||trimmedEquals(inline,'visibility: hidden;')||trimmedEquals(inline,'visibility: visible')||trimmedEquals(inline,'visibility: hidden');}
    if(element===this.shape)return name==='class'&&element.className===SHAPE_CLASSES[this.lastKind]&&noInline(element)&&!element.hidden;
    if(this.meterFills.has(element))return name==='style'&&meterStyle((element.getAttribute('style')||''));
    if(element===this.chargeTrack)return name==='hidden'&&element.className==='meter'&&noInline(element);
    if(this.actionButtons.has(element))return name==='class'&&(element.className===''||element.className==='held')&&noInline(element);
    if(this.nubs.has(element)&&name==='style'){const inline=(element.getAttribute('style')||'');return blank(inline)||nubStyle(inline,this.translationWork);}

    return false; // 所有其他內層style/class/hidden都未知抑制。
  } // 結束固定屬性白名單。
  boundsChanged(record, safe) {
    // Only fixed-size source-owned meter writes and our own reserved cue row
    // leave root rectangles unchanged. Unknown mutations always invalidate.
    if(record.type==='attributes'){
      const element=record.target;
      if(this.meterFills.has(element)&&record.attributeName==='style'&&(safe===undefined?this.attributeSafe(record):safe))return false;
      if((element===this.element||element===this.shape)&&(safe===undefined?this.attributeSafe(record):safe))return false;
    }
    if(record.type==='childList'&&record.target===this.text)return false;
    return true;
  }
  invalidateEntry(target){
    if(!this.allowedMutations.has(target))return false;let found=false;
    for(let i=0;i<this.masks.length;i++)if(this.masks[i]===target||this.masks[i]?.contains(target)){this.maskBounds[i].version=0;found=true;}
    for(let i=0;i<this.extensions.length;i++)if(this.extensions[i]===target||this.extensions[i]?.contains(target)){this.extensionBounds[i].version=0;found=true;}
    return found;
  }
  consume(records, validating, snapshot) { // callback與present共用一次當前有限快照，最多32筆，不借延時追認。
    if(records.length>32)this.boundsDirty=true;
    let changed = records.length > 32, boundsChanged=changed; if (changed) this.structureUncertain = true; const current = snapshot || this.inspectRoots(); // 超量仍永久拒；每批最多一次body快照，不按record倍增。
    for(let i=0;i<Math.min(records.length,32);i++){const record=records[i],safe=record.type==='attributes'&&!this.rootNodes.has(record.target)?this.attributeSafe(record):false;if(this.boundsChanged(record,safe)){if(!this.invalidateEntry(record.target))this.boundsDirty=true;boundsChanged=true;} // 固定資料工作上限。
      if (record.target === this.document.head) { this.headChanged = true; changed = true; continue; } // head政策原文保留，連非繪製script也無例外。
      if (current.valid && current.auxiliaries.rootAuxHas(record.target) && (record.type==='attributes'||record.type==='childList')) continue; // 只當次驗得的直接body同根例外；未知後代或element子樹不會進集合。
      if (record.type === 'attributes') { if (this.rootNodes.has(record.target)) changed = true; else if (!safe && !this.overlay.contains(record.target)) { this.structureUncertain = true; changed = true; } continue; } // 根樣式下次重驗，未知內層保守鎖住。
      if (record.target === this.document.body) changed = true; else if (!this.allowedMutations.has(record.target) && !this.overlay.contains(record.target)) { this.structureUncertain = true; changed = true; } // 正常文字不造成自清循環。
    } // 結束有界mutation分類。
    if (changed) this.dirty = true; if(!validating&&(changed||boundsChanged))this.clear(); // callback在呈現後遇新遮罩會立即移除動態語義。
  } // 結束mutation處理。
  setKind(kind) { // 只在語義改變時寫同一可見文字。
    if (!Object.hasOwn(WORDS, kind)) kind = 'none'; if (kind === this.lastKind) return; // 未知語義只能中性。
    this.lastKind = kind; if (this.text) this.text.textContent = WORDS[kind]; if (this.shape) this.shape.className = SHAPE_CLASSES[kind]; // class只控制公開形狀，無額外隱藏資料。
  } // 結束三態UI更新。
  clear() { this.setKind('none'); if (this.element && this.element.style.visibility !== 'hidden') this.element.style.visibility = 'hidden'; } // 清舊語義且保留固定行高，避免反覆顯示改變遮罩尺寸。
  dispose() { this.disposed = true; this.observer?.disconnect();this.resizeObserver?.disconnect();this.window.removeEventListener?.('resize',this.invalidateBounds);this.window.removeEventListener?.('scroll',this.invalidateBounds,true); this.clear(); } // pagehide後永不恢復。
  boundsFor(element){
    return this.readBounds(element,this.bounds.get(element));
  }
  readBounds(element,entry){
    if(!entry)return null;const out=entry.values;
    // Check the live witness even within a generation: CSSOM stylesheet edits
    // and layout changes need not produce a MutationObserver record.
    if(witnessedBounds(element,entry,this.style(element),this.style(this.document.documentElement),this.style(this.document.body))){entry.version=this.boundsVersion;return out;}
    entry.witnessed=false;
    if(entry.version!==this.boundsVersion){copyNativeBounds(element,out);entry.version=this.boundsVersion;}return out;
  }
  inspectRoots() { // 每次present或observer批次重新核原根與最多四附屬根，不跨幀用cache。
    const snapshot=this.rootSnapshot;snapshot.valid=false;if(snapshot.auxiliaries.size)snapshot.auxiliaries.rootAuxClear();
    try {
      const roots=this.bodyChildren,count=roots.length;if(this.headChanged||this.structureUncertain||!Number.isInteger(count)||count>CUE_UI_LIMITS.rootElements)return snapshot;
      let seen=0,scripts=0;
      for(let i=0;i<count;i++){const element=roots[i];if(!element)return snapshot;if(element.tagName==='SCRIPT'&&element.getAttribute('type')==='module'&&element.getAttribute('src')==='./boot.js'){scripts++;continue;}const index=this.rootIndices.get(element);if(index!==undefined){const bit=1<<index;if(seen&bit||element.id!==ROOT_IDS[index])return snapshot;seen|=bit;continue;}if(snapshot.auxiliaries.size>=CUE_UI_LIMITS.auxiliaryRoots||!auxiliaryKind(element,this.document,this.window))return snapshot;snapshot.auxiliaries.rootAuxAdd(element);}
      snapshot.valid=seen===(1<<ROOT_IDS.length)-1&&scripts===1&&this.fixedRootsPresent;return snapshot;
    }catch{return snapshot;}

  } // 當前快照只在同步呼叫內傳遞，不保存來源信任或歷史動畫狀態。
  rootsValid(snapshot) { this.dirty = false; this.rootsOkay = !this.headChanged && !this.structureUncertain && snapshot?.valid === true; return this.rootsOkay; } // 不再有跨present的dirty早退；既有永久旗標絕不清空。
  flushMutations() {
    // Startup's synchronous HUD batches must pass the same validation before
    // the room's async yield. Do not defer them into one oversized callback.
    if(!this.disposed&&this.observer)this.consume(this.observer.takeRecords(),true);
  }
  present(candidate, enabled) { // 在本幀HUD與main render之後同步完成，不排延時工作。
    if(this.disposed||!enabled||this.document.hidden){this.clear();return;}
    const hasCandidate=!!candidate&&(candidate.kind==='windup'||candidate.kind==='strike');
    let result = 'none', visible = false; // 統一在finally一次寫語義，避免同幀none再windup造成ARIA重播。
    try { // 提示計算錯誤可降級，不吞renderer錯誤。
      const snapshot = this.inspectRoots(); if (this.observer&&(hasCandidate||this.dirty)) this.consume(this.observer.takeRecords(), true, snapshot); // 同步吸收本幀HUD並只共用本次快照；下一present必重新核CSS/幾何/動畫。
      if (this.disposed || !enabled || this.document.hidden || !this.rootsValid(snapshot) || !this.observer || this.overlay.children.length || !blank(this.overlay.textContent)) { this.clear(); return; } // overlay/hidden/未知根不播動態字。
      if(this.boundsDirty){this.boundsVersion++;this.boundsDirty=false;}
      const style = this.style; // 固定次數樣式讀取，非全DOM搜尋。
      if (style(this.overlay).display !== 'none') { this.clear(); return; } // 空文字overlay也可能有背景，必須真正display:none才放行。
      // One current document inventory replaces many per-element empty arrays.
      // It is never cached across renders: WAAPI can start without a DOM mutation.
      const animations=hasCandidate&&typeof this.document.getAnimations==='function'?this.document.getAnimations():null;if(animations&&!Array.isArray(animations))return;
      for(let i=0;i<this.primaryElements.length;i++){const element=this.primaryElements[i],currentStyle=style(element);if(hasCandidate&&!still(element,animations)||!shown(currentStyle)||!plain(currentStyle)||!effectsOkay(currentStyle)||!noInline(element)||element.className){this.boundsDirty=true;this.clear();return;}} // 全頁裁剪、透明、filter未知拒絕。
      const vignette = style(this.vignette), gradient = vignette.backgroundImage; // 僅允許原exact裝飾，不能把任意覆蓋層列白名單。
      if (hasCandidate&&!still(this.vignette,animations)||!shown(vignette) || !plain(vignette) || !effectsOkay(vignette) || !noInline(this.vignette) || this.vignette.className || !GRADIENTS.includes(gradient)) { this.boundsDirty=true;this.clear(); return; } // 原最大alpha.6只保不完全遮去，不宣稱對比達標。
      if (this.element.style.visibility !== 'visible') this.element.style.visibility = 'visible'; visible = true; // 中性列占相同行高；本幀不合格也不保留上一招。
      if (!hasCandidate) return; // 無當幀main receipt只有中性提示。
      const canvas = this.readBounds(this.canvas,this.canvasBounds), viewport=this.viewport;
      if(!readViewport(this.window,canvas,viewport))return; // Fresh native dimensions and scroll validation on every candidate.
      const target=this.target;if(!readCandidateRect(candidate.rect,target))return; // Current finite receipt only; no saved trust.
      if(!projectCandidateRect(target,canvas,viewport))return;
      for (let i = 0; i < this.masks.length; i++) { // 最多九根及兩已知外伸框。
        const mask = this.masks[i], maskStyle = style(mask); if (mask.hidden || !shown(maskStyle)) continue; // hidden不畫，pointer-events:none仍照常檢查。
        if(!still(mask,animations)){this.boundsDirty=true;return;}
        let box = this.readBounds(mask,this.maskBounds[i]); if (!validRect(box) || !maskStyleOkay(mask, maskStyle, box)) return; // 不把未知遮罩當空。
        if (mask.id === 'hud' || mask.id === 'touch-controls') { const extension = this.extensions[mask.id === 'hud' ? 0 : 1]; const extensionStyle=style(extension); if (!extension.hidden && shown(extensionStyle)) { if(!still(extension,animations)){this.boundsDirty=true;return;}const child = this.readBounds(extension,this.extensionBounds[mask.id === 'hud' ? 0 : 1]); if (!validRect(child) || !maskStyleOkay(extension, extensionStyle, child, mask.id === 'hud' ? 'room-label' : 'aim-stick')) return; box = unite(box, child,this.maskBox); } } // 手機外伸room-label及aim-stick不能漏掉。
        else if (mask.scrollWidth > mask.clientWidth + 1 || mask.scrollHeight > mask.clientHeight + 1) return; // 其他未知overflow先拒，絕不擴DOM掃描。
        if (mask.id === 'touch-controls') {box=expandTouchBounds(box,this.maskBox);} // 原nub半徑22加位移27，保守擴49px而不讀更多DOM。
        if (overlap(target, box)) return; // DOM遮罩包含新提示所在tutorial卡，重疊則中性。
      } // 結束最多十二rect的有限觀察。
      result = candidate.kind; // 所有可見充分條件過後才顯示同義文字。
    } catch { visible = false; this.clear(); } finally { if (visible) this.setKind(result); } // 無論哪個守門早停都清舊語義，仍只寫一次。
  } // 結束本幀UI呈現。
} // 結束一般玩家提示元件。

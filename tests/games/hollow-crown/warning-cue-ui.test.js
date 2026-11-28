import test from 'node:test';
import assert from 'node:assert/strict';
import {WarningCueUI,CUE_UI_LIMITS} from '../../../public/games/hollow-crown/warning-cue-ui.js';
// Small DOM/CSSOM fixture exercises the same conservative validator as the page.
function fixture(){
 const ids=['world','vignette','hud','boss-hud','tutorial','loadout','combat-tip','touch-controls','toast','save-notice','build-label','journey','action-feedback','overlay','warning-cue','warning-cue-text','warning-cue-shape','aim-stick','charge-fill','charge-track','action-label'];
 const nodes=new Map(),document={hidden:false},style={display:'block',visibility:'visible',opacity:'1',filter:'none',backdropFilter:'none',mixBlendMode:'normal',transform:'none',clipPath:'none',boxShadow:'none',textShadow:'none',outlineStyle:'none',perspective:'none'};
 const rect=(left=0,top=0,width=100,height=30)=>({left,top,width,height,right:left+width,bottom:top+height});
 const make=id=>{const n={id,className:id==='tutorial'?'tutorial':id==='aim-stick'?'stick aim-stick':'',hidden:false,style:{visibility:'hidden'},computed:{...style},dataset:{},children:[],textContent:'',ownerDocument:document,scrollWidth:100,clientWidth:100,scrollHeight:30,clientHeight:30,box:rect(),attrs:{},getAttribute(k){return k==='style'?this.attrs.style||'':this.attrs[k]??null;},contains(){return false;},querySelector(){return null;},getBoundingClientRect(){return this.box;}};nodes.set(id,n);return n;};
 for(const id of ids)make(id);document.documentElement=make('html');document.body=make('body');document.body.dataset={menu:'false',tutorial:'true'};
 document.body.children=ids.slice(0,14).map(id=>nodes.get(id));document.body.children.push({tagName:'SCRIPT',getAttribute:k=>k==='type'?'module':k==='src'?'./boot.js':null});
 for(const id of ids.slice(2,13))nodes.get(id).hidden=true;
 nodes.get('world').box=rect(0,0,1280,720);nodes.get('vignette').computed.backgroundImage='radial-gradient(ellipse at 55% 40%, transparent 35%, rgba(7, 16, 11, 0.6) 100%)';nodes.get('overlay').computed.display='none';nodes.get('charge-track').className='meter';
 const room=make('room-label');room.className='room-label';room.hidden=true;document.getElementById=id=>nodes.get(id)||null;document.querySelector=()=>room;
 const window={innerWidth:1280,innerHeight:720,scrollX:0,scrollY:0,getComputedStyle:n=>n.computed,MutationObserver:class{observe(){}disconnect(){}takeRecords(){return [];}}};
 const ui=new WarningCueUI(document,window),candidate={kind:'windup',rect:{left:-.1,right:.1,top:-.3,bottom:-.1}};
 return{ui,document,nodes,candidate,present(){ui.present(candidate,true);return nodes.get('warning-cue-text').textContent;}};
}
test('owned journey and training action roots, text and meter updates preserve the actual cue',()=>{
 const f=fixture();assert.equal(CUE_UI_LIMITS.rectangles,14);assert.equal(CUE_UI_LIMITS.rootElements,19);assert.equal(f.present(),'扇形提示：蓄勢');
 for(const id of ['journey','action-label'])f.ui.consume([{type:'childList',target:f.nodes.get(id)}]);
 const fill=f.nodes.get('charge-fill');fill.attrs.style='width: 100%;';assert.equal(f.ui.attributeSafe({target:fill,attributeName:'style'}),true);
 const track=f.nodes.get('charge-track');assert.equal(f.ui.attributeSafe({target:track,attributeName:'hidden'}),true);
 const action=f.nodes.get('action-feedback');action.hidden=false;action.box={left:28,right:258,top:100,bottom:170,width:230,height:70};assert.equal(f.present(),'扇形提示：蓄勢');
 f.ui.consume([{type:'attributes',target:fill,attributeName:'style'},{type:'attributes',target:track,attributeName:'hidden'}]);assert.equal(f.present(),'扇形提示：蓄勢');
});
test('disabled startup presentations validate bounded HUD batches before the next async yield',async()=>{
 const f=fixture(),pending=[];let reads=0;
 f.ui.observer.takeRecords=()=>{reads++;return pending.splice(0);};
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../../../public/games/hollow-crown/main.js',import.meta.url),'utf8');
 const start=main.indexOf('(cue,enabled,state)=>{',main.indexOf('await warmExpedition(')),end=main.indexOf('});}',start);
 const updateHud=()=>pending.push({type:'childList',target:f.nodes.get('journey')},{type:'childList',target:f.nodes.get('loadout')});
 // Execute the shipped startup callback, including its temporary run restoration.
 const original={},owner=Function('warningCueUI','updateHud','renderPanel','run','return {callback:'+main.slice(start,end)+'},current(){return run;}};')(f.ui,updateHud,()=>'',original);
 for(let frame=0;frame<100;frame++){
  owner.callback(null,false,{phase:'combat'});assert.equal(owner.current(),original);
  assert.equal(f.nodes.get('warning-cue').style.visibility,'hidden');
 }
 assert.equal(reads,100);assert.equal(pending.length,0);assert.equal(f.ui.structureUncertain,false);
 assert.equal(f.present(),'扇形提示：蓄勢');f.candidate.kind='strike';assert.equal(f.present(),'扇形提示：出招');
 f.ui.present(null,true);assert.equal(f.nodes.get('warning-cue-text').textContent,'觀察場上動作');assert.equal(f.nodes.get('warning-cue').style.visibility,'visible');
});
test('startup mutation flushing retains unknown mutation and overflow rejection',()=>{
 for(const hidden of [false,true])for(const overflow of [false,true]){
  const f=fixture();f.document.hidden=hidden;
  const records=overflow?Array.from({length:33},()=>({type:'childList',target:f.nodes.get('journey')})):[{type:'attributes',attributeName:'style',target:{}}];
  f.ui.observer.takeRecords=()=>records;f.ui.flushMutations();f.ui.present(null,false);
  assert.equal(f.ui.structureUncertain,true);f.document.hidden=false;
  assert.equal(f.present(),'觀察場上動作');assert.equal(f.nodes.get('warning-cue').style.visibility,'hidden');
 }
});
test('real tutorial attacks reach windup, strike and neutral through warning receipt and UI validation',async()=>{
 const {startTutorial,step}=await import('../../../public/games/hollow-crown/rules.js');
 const {SceneView}=await import('../../../public/games/hollow-crown/scene.js');
 const {WarningCueView}=await import('../../../public/games/hollow-crown/warning-cue-view.js');
 const T=await import('../../../public/games/hollow-crown/vendor/three.module.js');
 const run=startTutorial();
 for(let i=0;i<120&&run.tutorial.step===0;i++)step(run,{moveZ:-1},1/60);
 for(let i=0;i<600&&run.tutorial.step===1;i++){
  const e=run.enemies[0];step(run,{moveX:Math.sign(e.x-run.player.x),moveZ:Math.sign(e.z-run.player.z),autoAim:true,attackPressed:i%30===0},1/60);
 }
 for(let i=0;i<120&&run.tutorial.step===2;i++)step(run,{moveX:1,dodge:true},1/60);
 assert.equal(run.tutorial.step,3);
 const f=fixture(),scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.1,100);
 camera.position.set(0,10,10);camera.lookAt(0,0,0);camera.updateMatrixWorld();
 const renderer={sortObjects:true,xr:{enabled:false},getRenderTarget:()=>null},receipt=new WarningCueView(renderer,scene,camera);
 const view=Object.assign(Object.create(SceneView.prototype),{scene,warningCue:receipt,warningGroups:new Map(),motionClock:new Float64Array(1)}),owner={id:'teacher'};
 const card=f.nodes.get('tutorial');card.hidden=false;card.box={left:365,right:915,top:480,bottom:632,width:550,height:152};card.computed.transform='matrix(1, 0, 0, 1, -275, 0)';
 let windup=false,strike=false,neutral=false;
 try{
  for(let i=0;i<1500&&!neutral;i++){
   const enemy=run.enemies[0],dx=enemy.x-run.player.x,dz=enemy.z-run.player.z,approach=Math.hypot(dx,dz)>1.3;
   step(run,{moveX:approach?Math.sign(dx):0,moveZ:approach?Math.sign(dz):0},1/60);run.events.length=0;
   view.warning(enemy,true,owner);scene.updateMatrixWorld(true);
   const record=owner.warningRecord,token=receipt.begin(record,true);let candidate=null;
   if(token){
    // Model only renderer submission callbacks. This is a Node contract test,
    // not a browser render or visibility measurement.
    for(const part of record.group.children)part.onAfterRender(renderer,scene,camera,part.geometry,part.material);
    candidate=receipt.finish(token,[]);assert.ok(candidate,'genuine submitted warning has a current receipt');
   }
   receipt.invalidate();f.ui.present(candidate,true);
   const text=f.nodes.get('warning-cue-text').textContent;
   windup ||= text==='扇形提示：蓄勢';strike ||= windup&&text==='扇形提示：出招';neutral ||= strike&&text==='觀察場上動作';
  }
  assert.equal(windup,true);assert.equal(strike,true);assert.equal(neutral,true);assert.equal(f.nodes.get('warning-cue').style.visibility,'visible');assert.equal(run.tutorial.step,3);
 }finally{for(const record of view.warningGroups.values())view.disposeWarning(record);view.warningGroups.clear();view.clearWarningGeometryCache();}
});
test('unknown direct body root and a substituted same-ID root suppress cues',()=>{
 for(const substitute of [false,true]){const f=fixture();if(substitute)f.document.body.children[11]={...f.nodes.get('journey')};else f.document.body.children.push({id:'unowned',tagName:'DIV'});assert.equal(f.ui.inspectRoots().valid,false);assert.equal(f.present(),'觀察場上動作');assert.equal(f.nodes.get('warning-cue').style.visibility,'hidden');}
});
test('illegal meter widths and arbitrary charge-track mutations stay rejected',()=>{
 for(const width of ['101%','-1%','50px','NaN%']){const f=fixture(),fill=f.nodes.get('charge-fill');fill.attrs.style='width: '+width+';';f.ui.consume([{type:'attributes',target:fill,attributeName:'style'}]);assert.equal(f.ui.structureUncertain,true);assert.equal(f.present(),'觀察場上動作');}
 const f=fixture(),track=f.nodes.get('charge-track');track.attrs.style='opacity: 0;';assert.equal(f.ui.attributeSafe({target:track,attributeName:'hidden'}),false);
});
test('visible overlays and a legitimate mask covering the warning remain conservative',()=>{
 const overlay=fixture();overlay.nodes.get('overlay').computed.display='block';assert.equal(overlay.present(),'觀察場上動作');
 const covering=fixture(),mask=covering.nodes.get('action-feedback');mask.hidden=false;mask.box={left:400,right:900,top:150,bottom:400,width:500,height:250};assert.equal(covering.present(),'觀察場上動作');
});
test('owned root bounds refresh after mutation and resize invalidation, clearing stale semantics immediately',()=>{
 const f=fixture(),mask=f.nodes.get('action-feedback');mask.hidden=false;mask.box={left:28,right:258,top:100,bottom:170,width:230,height:70};assert.equal(f.present(),'扇形提示：蓄勢');
 mask.box={left:400,right:900,top:150,bottom:400,width:500,height:250};f.ui.consume([{type:'attributes',target:mask,attributeName:'hidden'}]);assert.equal(f.nodes.get('warning-cue').style.visibility,'hidden');assert.equal(f.present(),'觀察場上動作');
 mask.box={left:28,right:258,top:100,bottom:170,width:230,height:70};f.ui.invalidateBounds();assert.equal(f.present(),'扇形提示：蓄勢');
});
test('animated owned roots cannot reuse static cached mask bounds',()=>{
 const f=fixture(),mask=f.nodes.get('action-feedback');mask.hidden=false;mask.box={left:28,right:258,top:100,bottom:170,width:230,height:70};mask.getAnimations=()=>[];assert.equal(f.present(),'扇形提示：蓄勢');mask.getAnimations=()=>[{}];assert.equal(f.present(),'觀察場上動作');
});

test('fixed-size meter writes retain rectangle generation while moving panels invalidate it',()=>{
 const f=fixture(),mask=f.nodes.get('action-feedback');mask.hidden=false;mask.box={left:28,right:258,top:100,bottom:170,width:230,height:70};
 assert.equal(f.present(),'扇形提示：蓄勢');const version=f.ui.boundsVersion;
 const meter=f.nodes.get('charge-fill');meter.attrs.style='width: 25%;';const update={type:'attributes',target:meter,attributeName:'style'};
 assert.equal(f.ui.boundsChanged(update),false);f.ui.consume([update]);assert.equal(f.present(),'扇形提示：蓄勢');assert.equal(f.ui.boundsVersion,version);
 mask.box={left:400,right:900,top:150,bottom:400,width:500,height:250};const moved={type:'attributes',target:mask,attributeName:'class'};assert.equal(f.ui.boundsChanged(moved),true);f.ui.consume([moved]);assert.equal(f.present(),'觀察場上動作');assert.ok(f.ui.boundsVersion>version);
});
test('typed private projection has the same UI semantics as object fixtures',()=>{
 const f=fixture();f.candidate.rect=new Float64Array([-.1,.1,-.3,-.1]);assert.equal(f.present(),'扇形提示：蓄勢');
});
test('a completed animation cannot restore stale pre-animation bounds',()=>{
 const f=fixture(),mask=f.nodes.get('action-feedback');mask.hidden=false;mask.box={left:28,right:258,top:100,bottom:170,width:230,height:70};mask.getAnimations=()=>[];assert.equal(f.present(),'扇形提示：蓄勢');
 mask.getAnimations=()=>[{}];assert.equal(f.present(),'觀察場上動作');mask.box={left:400,right:900,top:150,bottom:400,width:500,height:250};mask.getAnimations=()=>[];assert.equal(f.present(),'觀察場上動作');
});

test('allowed text changes clear immediately if they can move a mask',()=>{
 const f=fixture(),mask=f.nodes.get('action-feedback');mask.hidden=false;mask.box={left:28,right:258,top:100,bottom:170,width:230,height:70};assert.equal(f.present(),'扇形提示：蓄勢');
 mask.box={left:400,right:900,top:150,bottom:400,width:500,height:250};f.ui.consume([{type:'childList',target:f.nodes.get('action-label')}]);assert.equal(f.nodes.get('warning-cue').style.visibility,'hidden');assert.equal(f.present(),'觀察場上動作');
});

test('one fresh document animation inventory catches starts and finishes without DOM mutations',()=>{
 const f=fixture(),mask=f.nodes.get('action-feedback');mask.hidden=false;mask.box={left:28,right:258,top:100,bottom:170,width:230,height:70};let active=false,calls=0;
 f.document.getAnimations=()=>{calls++;return active?[{effect:{target:mask}}]:[];};assert.equal(f.present(),'扇形提示：蓄勢');assert.equal(calls,1);active=true;assert.equal(f.present(),'觀察場上動作');assert.equal(calls,2);
 mask.box={left:400,right:900,top:150,bottom:400,width:500,height:250};active=false;assert.equal(f.present(),'觀察場上動作');assert.equal(calls,3);
});
test('source touch translations are checked without capture arrays and reject unknown transforms',()=>{
 const f=fixture(),nub=f.nodes.get('aim-stick');f.ui.nubs.add(nub);
 for(const text of ['transform: translate(-1.25px, 2e+0px);','transform:translate(+0px, -27px)','transform: translate(.5px, 1px);']){nub.attrs.style=text;assert.equal(f.ui.attributeSafe({target:nub,attributeName:'style'}),true,text);}
 for(const text of ['transform: translate(28px, 0px);','transform: translate(NaNpx, 0px);','transform: translate(1px, 0px) rotate(1deg);','transform: translate(1e+px, 0px);']){nub.attrs.style=text;assert.equal(f.ui.attributeSafe({target:nub,attributeName:'style'}),false,text);}
});

test('root animations invalidate canvas rectangles even when they finish without a mutation',()=>{
 const f=fixture(),canvas=f.nodes.get('world');let moving=false;f.document.getAnimations=()=>moving?[{effect:{target:canvas}}]:[];
 assert.equal(f.present(),'扇形提示：蓄勢');moving=true;assert.equal(f.present(),'觀察場上動作');canvas.box={left:50,right:1330,top:0,bottom:720,width:1280,height:720};moving=false;assert.equal(f.present(),'觀察場上動作');
});

test('settled neutral presentation avoids empty mutation arrays and retains root validation',()=>{
 const f=fixture();f.ui.present(null,true);f.ui.observer.takeRecords=()=>{throw Error('neutral frame must not request an empty array');};f.ui.present(null,true);assert.equal(f.nodes.get('warning-cue').style.visibility,'visible');f.document.body.children.push({id:'unknown',tagName:'DIV'});f.ui.present(null,true);assert.equal(f.nodes.get('warning-cue').style.visibility,'hidden');
});

test('bounded source nub arithmetic retains hypot decisions at the exact radius boundary',()=>{
 const f=fixture(),nub=f.nodes.get('aim-stick');f.ui.nubs.add(nub);
 for(const [x,y] of [[27,0],[0,-27],[27.000001,0],[27.000001,1e-7],[27.000002,0],[19.091883799,19.091883799],[1e100,0]]){nub.attrs.style=`transform: translate(${x}px, ${y}px);`;const actual=f.ui.attributeSafe({target:nub,attributeName:'style'});const parsed=f.ui.translationWork;assert.equal(actual,Math.hypot(parsed[0],parsed[1])<=27.000001);}
});

test('fixed root membership still checks the current id and mutation validation reads each inline style once',()=>{
 const f=fixture();assert.equal(f.present(),'扇形提示：蓄勢');const root=f.nodes.get('journey');root.id='renamed';assert.equal(f.ui.inspectRoots().valid,false);root.id='journey';assert.equal(f.ui.inspectRoots().valid,true);
 const fill=f.nodes.get('charge-fill');fill.attrs.style='width: 25%;';const get=fill.getAttribute;let reads=0;fill.getAttribute=function(name){if(name==='style')reads++;return get.call(this,name);};
 f.ui.consume([{type:'attributes',target:fill,attributeName:'style'}],true);assert.equal(reads,1);assert.equal(f.ui.structureUncertain,false);
 const unknown={getAttribute(){throw Error('unknown nodes need no style query');}};assert.equal(f.ui.attributeSafe({target:unknown,attributeName:'style'}),false);
});

test('non-string overlay content fails closed while CSS whitespace remains empty',()=>{
 const f=fixture(),overlay=f.nodes.get('overlay');for(const text of [' \t\n','\u00a0\u2000\ufeff']){overlay.textContent=text;assert.equal(f.present(),'扇形提示：蓄勢');}overlay.textContent=null;assert.equal(f.present(),'觀察場上動作');assert.equal(f.nodes.get('warning-cue').style.visibility,'hidden');
});

test('touch mask expansion preserves fractional bounds and aliasing without shrinking safety radius',async()=>{
 const {readFile}=await import('node:fs/promises'),{runInNewContext}=await import('node:vm');
 const source=await readFile(new URL('../../../public/games/hollow-crown/warning-cue-ui.js',import.meta.url),'utf8');
 const context={};runInNewContext(source.slice(source.indexOf('function expandTouchBounds('),source.indexOf('export class WarningCueUI')),context);
 for(const box of [[.125,100.375,200.625,300.875],[-0,0,-49,49],[-Infinity,Infinity,NaN,Number.MAX_VALUE]])for(const alias of [false,true]){
  const input=new Float64Array(box),out=alias?input:new Float64Array(4),expected=[box[0]-49,box[1]+49,box[2]-49,box[3]+49];
  assert.equal(context.expandTouchBounds(input,out),out);assert.deepEqual([...out],expected);
 }
});

test('root inventory refreshes auxiliary membership and validation with fixed scratch storage',()=>{
 const f=fixture(),snapshot=f.ui.rootSnapshot,aux=snapshot.auxiliaries,items=aux.items;
 const makeScript=()=>({tagName:'SCRIPT',parentElement:f.document.body,ownerDocument:f.document,namespaceURI:'http://www.w3.org/1999/xhtml',id:'',className:'',hidden:false,childElementCount:0,shadowRoot:null,
  getAttribute(){return null;},hasAttribute(){return false;},getAnimations(){return [];},getClientRects(){return [];},getBoundingClientRect(){return {left:0,right:0,top:0,bottom:0,width:0,height:0};},
  computed:{...f.nodes.get('world').computed,display:'none',visibility:'visible',contentVisibility:'visible',position:'static',backgroundImage:'none',backgroundColor:'transparent',borderTopWidth:'0px',borderRightWidth:'0px',borderBottomWidth:'0px',borderLeftWidth:'0px',animationName:'none',transitionDuration:'0s',content:'none'}});
 f.ui.window.getComputedStyle=(element,pseudo)=>pseudo?{...element.computed,display:'inline'}:element.computed;
 const roots=Array.from({length:4},makeScript);f.document.body.children.push(...roots);
 for(let i=0;i<20;i++){
  assert.equal(f.ui.inspectRoots(),snapshot);assert.equal(snapshot.valid,true);assert.equal(aux.items,items);assert.equal(aux.size,4);
  for(const root of roots)assert.equal(aux.rootAuxHas(root),true);
 }
 // A previously accepted root must be rechecked without a mutation callback.
 roots[0].computed.backgroundImage='url(unknown)';assert.equal(f.ui.inspectRoots().valid,false);assert.equal(aux.size,0);
 roots[0].computed.backgroundImage='none';assert.equal(f.ui.inspectRoots().valid,true);
 f.document.body.children.pop();assert.equal(f.ui.inspectRoots().valid,true);assert.equal(aux.size,3);assert.equal(aux.rootAuxHas(roots[3]),false);assert.equal(items[3],null);
 f.document.body.children.push(roots[3],makeScript());assert.equal(f.ui.inspectRoots().valid,false,'fifth auxiliary exceeds the unchanged root budget');
 f.document.body.children.splice(-5);assert.equal(f.ui.inspectRoots().valid,true);assert.equal(aux.size,0);assert.ok(items.every(item=>item===null));
});

test('known text invalidates only its owning entry and reads its native bounds once',()=>{
 const f=fixture(),mask=f.nodes.get('action-feedback'),label=f.nodes.get('action-label');
 mask.contains=target=>target===mask||target===label;mask.hidden=false;mask.box={left:28,right:258,top:100,bottom:170,width:230,height:70};
 let maskReads=0,canvasReads=0;mask.getBoundingClientRect=()=>{maskReads++;return mask.box;};const canvas=f.nodes.get('world');canvas.getBoundingClientRect=()=>{canvasReads++;return canvas.box;};
 assert.equal(f.present(),'扇形提示：蓄勢');assert.equal(maskReads,1);assert.equal(canvasReads,1);
 f.ui.consume([{type:'childList',target:label}]);assert.equal(f.nodes.get('warning-cue').style.visibility,'hidden');
 assert.equal(f.present(),'扇形提示：蓄勢');assert.equal(maskReads,2);assert.equal(canvasReads,1,'unaffected canvas retains its scalar entry');
 f.present();assert.equal(maskReads,2);assert.equal(canvasReads,1);
});

test('live fractional fixed-box witness reuses exact native lanes across invalidations and detects synchronous geometry changes',()=>{
 const f=fixture(),e=f.nodes.get('world'),style=e.computed;
 Object.assign(style,{position:'fixed',boxSizing:'border-box',zoom:'1',transform:'none',translate:'none',rotate:'none',scale:'none',offsetPath:'none',left:'0px',right:'0px',top:'0px',bottom:'0px',width:'1280px',height:'720px',marginLeft:'0px',marginRight:'0px',marginTop:'0px',marginBottom:'0px',direction:'ltr'});
 for(const root of [f.document.documentElement,f.document.body])Object.assign(root.computed,{zoom:'1',willChange:'auto',contain:'none',contentVisibility:'visible'});
 Object.assign(e,{offsetParent:null,offsetLeft:0,offsetTop:0,offsetWidth:1280,offsetHeight:720});
 let reads=0;e.getBoundingClientRect=()=>{reads++;return e.box;};
 const entry=f.ui.canvasBounds,lanes=f.ui.readBounds(e,entry);assert.equal(reads,1);
 for(let i=0;i<100;i++){f.ui.boundsVersion++;assert.equal(f.ui.readBounds(e,entry),lanes);assert.equal(reads,1);}
 // Same rounded offset, distinct fractional current geometry, no mutation flush.
 style.left='.125px';e.box={left:.125,right:1280.125,top:0,bottom:720,width:1280,height:720};
 assert.equal(f.ui.readBounds(e,entry)[0],.125);assert.equal(reads,2);
 // Different native integer geometry with identical serialized declarations.
 e.offsetLeft=1;e.box={left:1,right:1281,top:0,bottom:720,width:1280,height:720};
 assert.equal(f.ui.readBounds(e,entry)[0],1);assert.equal(reads,3);
 for(const change of [{transform:'matrix(1, 0, 0, 1, -.00001, 0)'},{translate:'.00001px'},{zoom:'1.1'},{position:'absolute'}]){
  const old={...style},before=reads;Object.assign(style,change);f.ui.boundsVersion++;f.ui.readBounds(e,entry);assert.equal(entry.witnessed,false);assert.equal(reads,before+1);Object.assign(style,old);
 }
});

test('same-task restored state cannot replace historical mutation and overflow rejection',()=>{
 for(const mutation of ['style','class','hidden','id','subtree','head','overflow']){
  const f=fixture();assert.equal(f.present(),'扇形提示：蓄勢');
  // The current DOM is unchanged. Only the pending record history differs.
  const target={getAttribute:()=>null,className:'',hidden:false};
  const records=mutation==='overflow'?Array.from({length:34},()=>({type:'attributes',target:f.nodes.get('charge-track'),attributeName:'hidden'})):
   mutation==='head'?[{type:'childList',target:f.document.head={}},{type:'childList',target:f.document.head}]:
   mutation==='subtree'?[{type:'childList',target:f.nodes.get('hud')},{type:'childList',target:f.nodes.get('hud')}]:
   [{type:'attributes',target,attributeName:mutation},{type:'attributes',target,attributeName:mutation}];
  let pending=records;f.ui.observer.takeRecords=()=>{const current=pending;pending=[];return current;};
  assert.equal(f.present(),'觀察場上動作',mutation);
  assert.equal(mutation==='head'?f.ui.headChanged:f.ui.structureUncertain,true,mutation);
  assert.equal(f.present(),'觀察場上動作','historical rejection survives queue drainage');
 }
});

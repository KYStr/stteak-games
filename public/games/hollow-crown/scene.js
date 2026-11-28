import {writePerformanceStart,writeRenderElapsed} from './performance-clock.js';
import {prepareCameraShake} from './camera-shake.js';
import {advanceActorMixer} from './animation-clock.js';
import {ownNumericFields,ownTypedNumericFields,numericStorage,numericTypeStorage} from './numeric-fields.js';
import {clamp} from './numeric.js';
import {prepareCameraMatrices,prepareActorMatrices,updateActorMatrices,setEulerAxis,copyOrientation,copyOrientationSlots,writeEulerQuaternion,ownTransforms,ownVector,prepareActorPresentation,lookAtCamera,setEuler} from './actor-matrices.js';
import { NumericRing } from './ring-buffer.js';
import { ROOMS, BOSS_ROOM, ENEMIES } from './content.js';
import * as THREE from './vendor/three.module.js';
import { RigidBatch, uploadRange, prepareUploadRange } from './rigid-batch.js';
import { mergePropGeometry, bakeColorGeometry, collectMeshParts } from './merge-prop.js';
import { RenderBudget } from './render-budget.js';
import { WarningCueView } from './warning-cue-view.js'; // 公開扇形的只讀呈現守門，不接simulation。
import { createKit, KIT_VERSION } from './assets/models/kit.js';
const ONE_SHOT_ACTIONS=Object.freeze(['light','attack','hurt','dodge','death','recover']);
const EMPTY_SETTINGS=Object.freeze({});
const DEFAULT_PLAYER=Object.freeze({x:0,z:3,angle:Math.PI,hp:100,maxHp:100});
const SHAKE_STRENGTH=Object.freeze({hit:.04,parry:.065,hurt:.085});
const EMPTY_ARRAY=Object.freeze([]);
const ACTIVE_PHASES=Object.freeze(['combat','tutorial']);


const ALIASES = { soldier:'infantry', grunt:'infantry', footman:'infantry', guard:'lancer', spear:'lancer', spearman:'lancer', crossbow:'arbalest', archer:'arbalest', bug:'cinderbug', beetle:'cinderbug', bomber:'cinderbug', shield:'shieldguard', bastion:'shieldguard', regent:'crown', arbiter:'bellwarden', warden:'crown', king:'crown', ash:'crown', ashKing:'crown', 'ash-king':'crown', bell:'bellwarden', ivory:'bellwarden', 'bell-keeper':'bellwarden', 'bell-warden':'bellwarden', bellkeeper:'bellwarden' };
const THEME = {
  ash:{floor:0x505c5c,light:0xe6b08b,fog:0x10191f,mark:0xbd6946,fill:0x9eb4c3},
  ivory:{floor:0x60605a,light:0xffdfac,fog:0x111b20,mark:0xbba77d,fill:0xb6d3e4},
  tutorial:{floor:0x59656a,light:0xf3c48a,fog:0x152129,mark:0xb4a16e,fill:0xc4dfe9},
  ember:{floor:0x665044,light:0xffaa72,fog:0x211818,mark:0xe78c52,fill:0x9aaab4},
  blue:{floor:0x465c66,light:0xbdd9e9,fog:0x10212b,mark:0x80a9b1,fill:0x99c4e0},
  crown:{floor:0x595352,light:0xf9cf8b,fog:0x19151e,mark:0xccb178,fill:0xb0a5c5},
};
const finite=(v,f=0)=>Number.isFinite(v)?v:f;
const actionAliases={idle:'idle',moving:'run',move:'run',approach:'run',chase:'run',light:'light',attack:'attack',thrust:'light',charged:'light',heavy:'light',counter:'light',charge:'charge',charging:'charge',block:'block',blocking:'block',parry:'block',dodge:'dodge',dodging:'dodge',hurt:'hurt',stagger:'hurt',stunned:'hurt',dead:'death',death:'death',telegraph:'telegraph',recover:'recover'};

/** Read-only view: simulation owns every collision, damage and state transition. */
export function projectMotionSlots(input,out,at,m,p){
  const x=input[0],y=input[1],z=input[2];
  const w=1/(m[3]*x+m[7]*y+m[11]*z+m[15]),a=(m[0]*x+m[4]*y+m[8]*z+m[12])*w,b=(m[1]*x+m[5]*y+m[9]*z+m[13])*w,c=(m[2]*x+m[6]*y+m[10]*z+m[14])*w;
  const v=1/(p[3]*a+p[7]*b+p[11]*c+p[15]);out[at]=(p[0]*a+p[4]*b+p[8]*c+p[12])*v;out[at+1]=(p[1]*a+p[5]*b+p[9]*c+p[13])*v;out[at+2]=(p[2]*a+p[6]*b+p[10]*c+p[14])*v;
}
// Numeric kernels have no object-field numeric stores or vendor calls.
function shakeIdle(values,clock){
  if(values[0]<values[1]||!(typeof clock==='number'?clock>=0:clock[4]>=0))return false;
  // NaN ages retain the active path's original propagation.
  if(!(values[0]>=values[1]))return false;
  if(values[0]!==values[1])values[0]=values[1];if(values[2]!==0)values[2]=0;return true;
}
function readActorPose(work,values,data,history,first){
  work[0]=values?values[0]:Number.isFinite(data.x)?data.x:0;work[1]=values?values[1]:Number.isFinite(data.z)?data.z:0;work[2]=values?values[2]:Number.isFinite(data.angle)?data.angle:0;
  for(let i=0;i<3;i++)if(work[i]-work[i]!==0)work[i]=0;
  return first||work[0]!==history[0]||work[1]!==history[1];
}
function writeActorPose(pose,history,work){
  history[0]=work[0];history[1]=work[1];
  const position=pose.position,rotation=pose.rotation;
  if(position[0]!==work[0]||position[1]!==.015||position[2]!==work[1]){position[0]=work[0];position[1]=.015;position[2]=work[1];}
  if(rotation[1]!==work[2]){rotation[1]=work[2];writeEulerQuaternion(rotation,pose.quaternion);}
}
// Return only an action name; fractional pose arithmetic never stays live
// across mixer/presentation calls in the orchestration method.
function actorAction(work,values,data,history,first,isPlayer){
  const raw=isPlayer?data.action:data.state;let action=actionAliases[raw]||'idle';
  if(isPlayer&&raw==='charge'&&data.attack)action='light';
  if((!raw||raw==='idle')&&!first&&((work[0]-history[0])**2+(work[1]-history[1])**2)>.000001)action='run';
  if(values)work[3]=values[3];else work[3]=data.hp;
  return work[3]<=0?'death':action;
}
function readSparkAge(effect,record,work){
  // No fractional scalar arguments/returns at the finite/clamp call boundary.
  const values=numericTypeStorage(effect)?.[0]?numericStorage(effect):null;if(values)work[16]=values[0];else work[16]=effect.life;
  if(work[16]-work[16]!==0)work[16]=0;
  work[16]=1-work[16]/record.start;
  work[16]=Math.max(0,Math.min(1,work[16]));
}
function writeSparkPose(effect,position,scale,work,index){
  work[17]=index/7*Math.PI*2;work[18]=(1-work[16])*.85;
  position[0]=finite(effect.x)+Math.sin(work[17])*work[16]*.8;
  position[1]=.38+work[16]*.7;
  position[2]=finite(effect.z)+Math.cos(work[17])*work[16]*.8;
  scale[0]=work[18];scale[1]=work[18];scale[2]=work[18];
  work[11]=index+work[16]*3;work[12]=work[16]*2;work[13]=index;
}
// A single numeric kernel owns the active envelope and limiter. Its boolean
// return keeps fractional intermediates out of the object/presentation boundary.
function updateCameraShake(values,work){
  values[0]=Math.min(values[1],values[0]+work[7]);
  if(values[0]>=values[1]){values[2]=0;return false;}
  work[14]=(1-values[0]/values[1])**2;work[15]=values[2]*work[14];
  work[8]=Math.sin(values[0]*83+1.1)*work[15];work[9]=Math.cos(values[0]*71+.4)*work[15]*.6;
  work[10]=Math.sqrt(work[8]*work[8]+work[9]*work[9]);if(work[10]===0)work[7]=1;else work[7]=1/work[10];work[14]=work[10]<.09?work[10]:.09;
  work[8]=work[8]*work[7]*work[14];work[9]=work[9]*work[7]*work[14];return true;
}
function positiveRenderDelta(work){return work[3]>0;}
function captureBillboardOrientation(orientation,cameraQ,cameraE){
  if(orientation[0]!==cameraQ[0]||orientation[1]!==cameraQ[1]||orientation[2]!==cameraQ[2]||orientation[3]!==cameraQ[3]){for(let i=0;i<4;i++)orientation[i]=cameraQ[i];for(let i=0;i<3;i++)orientation[i+4]=cameraE[i];orientation[7]++;}
}
export class SceneView {
  constructor(canvas,options={}) {
    this.canvas=canvas;this.options=options;this.frameClock=options.frameClock||null;this.preferredQuality=options.quality||'auto';this.quality='high';this.disposed=false;
    this.renderer=new THREE.WebGLRenderer({canvas,alpha:false,antialias:options.antialias??false,powerPreference:'high-performance'});
    const gl=this.renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
    this.softwareRenderer=/swiftshader|llvmpipe|software/i.test(debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'');
    this.budget=new RenderBudget(this.softwareRenderer);this.quality=this.preferredQuality==='low'||this.preferredQuality==='auto'&&this.softwareRenderer?'low':'high';
    this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.22;
    this.renderer.shadowMap.enabled=this.quality!=='low';this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    this.scene=new THREE.Scene();this.scene.background=new THREE.Color(0x111a20);this.scene.fog=new THREE.FogExp2(0x111a20,.014);
    this.camera=prepareCameraMatrices(new THREE.OrthographicCamera(-15,15,10,-10,.1,100));this.camera.position.set(0,23,22);this.cameraZoom=ownTypedNumericFields(this.camera,['zoom']);
    this.lookTarget=ownVector(new THREE.Vector3());this.focus=ownVector(new THREE.Vector3());this.camera.lookAt(0,0,0);this.raycaster=new THREE.Raycaster();this.ground=new THREE.Plane(new THREE.Vector3(0,1,0),0);
    this.warningCue=new WarningCueView(this.renderer,this.scene,this.camera); // 同一主renderer的私有提交receipt，不增加畫面或pass。
    this.cameraShake=prepareCameraShake({age:.18,duration:.18,strength:0,offset:ownVector(new THREE.Vector3())});this.shakeValues=this.cameraShake.values;this.shakeOffset=this.cameraShake.offset.values;
    this.assetErrors=new Set();this.kit=createKit(THREE,{simpleLighting:this.softwareRenderer,simpleGeometry:this.softwareRenderer,textureBaseUrl:new URL('./assets/textures/',import.meta.url),onTextureError:file=>this.handleTextureError(file)});this.actors=new Map();this.playerActor=null;this.playerActorRevision=-1;this.actorList=[];this.actorRevision=0;this.rosterIds=[];this.rosterTypes=[];this.rosterActors=[];this.rosterRevision=-1;this.healthRevision=-1;this.actorBatches=new Map();this.batchList=[];this.sourceIds=new Map();this.warningList=[];this.projectileList=[];this.effectList=[];this.warningGroups=new Map();this.warningGeometryCache=new Map();this.projectileGroups=new Map();this.effectGroups=new Map();this.extraGeometries=[];this.extraMaterials=[];
    this.actorGeometryCache=new Map();this.propGeometryCache=new Map();this.roomRoot=new THREE.Group();this.roomRoot.name='room-visuals';this.scene.add(this.roomRoot);this.decorationRoot=new THREE.Group();this.decorationRoot.name='room-theme-decoration';this.scene.add(this.decorationRoot);this.obstacles=[];this.roomSignature='';this.frames=new NumericRing(720);this.renderTimes=new NumericRing(720);this.healthBacks=[];this.actorPool=new Map();this.motionClock=new Float64Array(1);this.actorTime=new Float64Array(5);this.motionWork=new Float64Array(19);this.motionWords=new Uint16Array(this.motionWork.buffer);this.motionWork[0]=NaN;this.motionWork[1]=NaN;this.projectionWork=new Float64Array(6);this.motionPoint=new Float64Array(3);this.billboardOrientation=new Float64Array(8);this.billboardOrientation[0]=NaN;this.cameraWork=new Float64Array(17);this.frameCount=0;this.liveStamp=0;
    this.ambient=new THREE.HemisphereLight(0xb6d3e4,0x24222a,2.5);this.scene.add(this.ambient);
    this.sun=new THREE.DirectionalLight(0xffd4a1,3.1);this.sun.position.set(-7,16,-6);this.sun.castShadow=true;
    Object.assign(this.sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:.5,far:45});this.sun.shadow.bias=-.0004;this.sun.shadow.normalBias=.035;this.sun.shadow.mapSize.set(1024,1024);this.scene.add(this.sun);
    const rim=new THREE.DirectionalLight(0x7ca3b6,1.6);rim.position.set(5,7,9);this.scene.add(rim);
    this.lanternLight=new THREE.PointLight(0xff8038,4,12,2);this.lanternLight.position.set(0,3,-7);this.scene.add(this.lanternLight);
    this.staticRoot=new THREE.Group();this.scene.add(this.staticRoot);this.buildEnvironment();
    if(this.softwareRenderer){this.bakeStatic(this.staticRoot);this.rigidStream=new RigidBatch(THREE);this.scene.add(this.rigidStream.mesh);}
    this.playerMarker=ownTransforms(this.makeRing(.68,.77,0xd7c28d,.85));ownNumericFields(this.playerMarker.material,['opacity']);this.playerMarker.rotation.x=-Math.PI/2;this.playerMarker.position.y=.035;this.scene.add(this.playerMarker);
    this.facingMarker=new THREE.Mesh(this.ownGeometry(new THREE.ConeGeometry(.12,.35,3)),this.ownMaterial(new THREE.MeshBasicMaterial({color:0xf2d5a4,depthTest:false})));ownTransforms(this.facingMarker);this.facingMarker.rotation.x=Math.PI/2;this.facingMarker.renderOrder=21;this.scene.add(this.facingMarker);
    // 圖形context切換只清呈現receipt，恢復後必等下一個主render。
    this.onContextLost=e=>{e.preventDefault();this.contextLost=true;this.warningCue.invalidate();options.onCueClear?.();options.onContextLost?.();};this.onContextRestored=()=>{this.contextLost=false;this.warningCue.invalidate();options.onCueClear?.();options.onContextRestored?.();}; // 僅新增公開提示的清除、版位或單教學呈現接線；原玩法流程不變。
    canvas.addEventListener('webglcontextlost',this.onContextLost);canvas.addEventListener('webglcontextrestored',this.onContextRestored);
    this.objectiveMarkers=[];this.hazardActor={id:'objective-hazard',state:'idle',attack:null};
    for(let i=0;i<2;i++){const group=new THREE.Group(),ring=this.makeRing(1.38,1.6,0x94d9d3,.8),core=new THREE.Mesh(this.ownGeometry(new THREE.OctahedronGeometry(.5)),this.ownMaterial(new THREE.MeshBasicMaterial({color:0xffd39b,wireframe:true})));ring.rotation.x=-Math.PI/2;core.position.y=.8;group.add(ring,core);this.scene.add(group);ownTransforms(group);ownTransforms(core);ownTransforms(ring);this.objectiveMarkers.push({group,ring,core});}
    // Initialize each finite model and its declared animation bindings once before play.
    // Every warmed rig is the same bounded pool later borrowed by real encounters.
    if(this.rigidStream)this.rigidStream.mesh.visible=false;
    for(const room of [...ROOMS,BOSS_ROOM]){this.buildRoom(room);this.renderer.render(this.scene,this.camera);}
    for(const type of ['infantry','lancer','arbalest','cinderbug','shieldguard','crown','bellwarden']){
      const count=type==='crown'||type==='bellwarden'?1:4;
      for(let i=0;i<count;i++){const actor=this.createActor('warm-'+i,type);for(const action of Object.values(actor.actions)){action.reset().play();actor.mixer.update(1/60);actor.mixer.stopAllAction();}for(const action of Object.values(actor.actions))action.reset().play().fadeIn(.07);actor.mixer.update(.08);actor.mixer.stopAllAction();}
      try{this.warmActorBatches();}
      finally{for(let i=0;i<count;i++)this.removeActor('warm-'+i);this.updateActorBatches();}
    }
    this.buildRoom(ROOMS[0]);
    if(this.rigidStream)this.rigidStream.mesh.visible=false;
    // These shared shapes are otherwise first uploaded by a real bolt and enemy damage.
    // Warm only the two combat-owned shapes, then detach without disposing them.
    const warmBolt=new THREE.Mesh(this.boltGeometry,this.boltMaterial),warmHealth=new THREE.Mesh(this.healthGeometry,this.healthBackMaterial);
    warmBolt.frustumCulled=false;warmHealth.frustumCulled=false;this.scene.add(warmBolt,warmHealth);
    this.renderer.render(this.scene,this.camera);this.scene.remove(warmBolt,warmHealth);
    this.resizeObserver=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>this.resize()):null;this.resizeObserver?.observe(canvas);this.setQuality(this.preferredQuality); // 初次由品質套用帶一次resize，原觀察器仍保留。
  }
  warmCaptureVariants(state,clock,present){
    // Bound startup to the real capture projections, both exact drawing buffers
    // and both material/LOD qualities. Restore preferences even if compilation fails.
    const elapsed=clock[8],settings=state.settings,quality=settings.quality,preferred=this.preferredQuality;
    try{
      for(const variant of ['high','low']){
        settings.quality=variant;this.setQuality(variant);
        for(const width of [1280,1920]){
          this.resizeViewport(width,width*9/16);
          const bufferWidth=width===1280?1280:1600;
          this.renderer.setDrawingBufferSize(bufferWidth,bufferWidth*9/16,1);
          this.appliedViewport=null;
          for(const delta of [0,elapsed]){
            clock[8]=delta;const cue=this.render(state,clock,false);
            this.renderer.compile(this.scene,this.camera);
            present(cue,false,state);
          }
        }
      }
    }finally{clock[8]=elapsed;settings.quality=quality;this.setQuality(preferred);this.resize();}
  }
  resetStartupPresentation(){
    // Restore the constructor's camera/clock state; first interactive camp frame
    // must not inherit the disposable expedition's focus, shake or animation age.
    this.focus.values.fill(0);this.lookTarget.values.fill(0);this.camera.position.set(0,23,22);
    this.cameraZoom[0]=1;this.camera.updateProjectionMatrix();this.camera.lookAt(0,0,0);this.camera.updateMatrixWorld();
    this.motionClock[0]=0;this.motionWork.fill(0);this.motionWork[0]=NaN;this.motionWork[1]=NaN;
    this.cameraShake.values[0]=this.cameraShake.values[1];this.cameraShake.values[2]=0;this.cameraShake.offset.values.fill(0);
    for(const actor of this.actorList){actor.mixer.stopAllAction();actor.mixer.setTime(0);actor.current=null;actor.first=true;actor.lastAttack=null;actor.numericOwner=null;actor.numericValues=undefined;}
    this.frames.length=this.frames.cursor=this.renderTimes.length=this.renderTimes.cursor=this.frameCount=0;
    this.warningCue.invalidate();
  }
  warmWarningPools(){
    // Simulation can miss a tell when its disposable player kills/staggers the
    // actor. Enumerate the finite source moves too, including the shield cone.
    // Use warning() itself so dimension defaults stay identical to live play.
    for(const spec of Object.values(ENEMIES))for(const move of spec.moves||[null]){
      const attack={shape:move?.shape||spec.shape,range:move?.range||spec.reach,width:move?.width||spec.width||.8,angle:move?.angle||spec.angle||1.2,radius:move?.radius||spec.reach,innerRadius:move?.innerRadius||0};
      this.warning({id:'startup-warning',x:0,z:0,angle:0,state:'telegraph',attack},false);
      this.removeWarning('startup-warning');
    }
    // Every retained template gets its full bounded pool now, including hazard
    // variants discovered by the real startup simulation. Upload all three
    // geometries and material programs before returning to the camp baseline.
    for(const [signature,entry] of this.warningGeometryCache){
      const [shape,...dimensions]=signature.split(':');const [range,width,radius,angle,inner]=dimensions.map(Number);
      const borrowed=[],culling=[];
      try{
        for(let i=0;i<4;i++){
          const record=this.createWarningRecord('startup-pool-'+i,shape,range,width,radius,angle,inner,signature,false);
          borrowed.push(record);
          for(const node of [record.group,...record.group.children]){culling.push([node,node.frustumCulled]);node.frustumCulled=false;}
        }
        this.renderer.render(this.scene,this.camera);
      }finally{for(const [node,flag] of culling)node.frustumCulled=flag;for(const record of borrowed)this.removeWarning(record.id);}
      if(entry.pool.length!==4)throw Error('Incomplete startup warning pool');
    }
  }
  warmActorBatches(){
    // Finite startup only. Upload while the borrowed rigs still populate every
    // prepared batch, including the arbalest cone. Restore flags even on failure.
    this.updateActorBatches();
    const meshes=this.rigidStream?[this.rigidStream.mesh]:this.batchList.map(batch=>batch.mesh);
    const flags=meshes.map(mesh=>[mesh.visible,mesh.frustumCulled]);
    try{for(const mesh of meshes){mesh.frustumCulled=false;mesh.visible=mesh===this.rigidStream?.mesh?this.rigidStream.count>0:mesh.count>0;}this.renderer.render(this.scene,this.camera);}
    finally{for(let i=0;i<meshes.length;i++){meshes[i].visible=flags[i][0];meshes[i].frustumCulled=flags[i][1];}}
  }
  ownGeometry(g){this.extraGeometries.push(g);return g;}
  ownMaterial(m){this.extraMaterials.push(m);return m;}
  queueCameraShake(type){
    const strength=SHAKE_STRENGTH[type];if(!strength)return;
    const shake=prepareCameraShake(this.cameraShake),values=shake.values,remaining=Math.max(0,1-values[0]/values[1]);
    values[2]=Math.min(.085,Math.max(strength,values[2]*remaining*remaining));values[0]=0;
  }
  updateCameraShake(clock,enabled){
    // Constructor-owned references keep the ordinary idle path out of accessors.
    // The fallback prepares caller-created test/embed views once, never per frame.
    if(!this.shakeValues){const shake=prepareCameraShake(this.cameraShake);this.shakeValues=shake.values;this.shakeOffset=shake.offset.values;}
    const values=this.shakeValues,offset=this.shakeOffset;
    if(offset){if(offset[0]!==0||1/offset[0]<0)offset[0]=0;if(offset[1]!==0||1/offset[1]<0)offset[1]=0;if(offset[2]!==0||1/offset[2]<0)offset[2]=0;}else this.cameraShake.offset.set(0,0,0);
    if(shakeIdle(values,clock))return;
    const work=this.motionWork;if(typeof clock==='number')work[7]=clock;else work[7]=clock[4];
    if(!enabled){values[0]=values[1];values[2]=0;return;}
    if(!updateCameraShake(values,work))return;
    if(offset){offset[0]=work[8];offset[2]=work[9];}else this.cameraShake.offset.set(work[8],0,work[9]);
  }

  handleTextureError(file){
    if(this.disposed)return;
    this.scene.traverse(node=>{for(const m of Array.isArray(node.material)?node.material:node.material?[node.material]:[]){if(m.userData.stoneFallbackRoughness===undefined)continue;m.map=null;m.normalMap=null;m.roughnessMap=null;m.roughness=m.userData.stoneFallbackRoughness;m.needsUpdate=true;}});
    if(!this.assetErrors.has(file)){this.assetErrors.add(file);this.options.onAssetError?.(file);}
  }
  instanceProp(id,positions,low=false){
    const cacheKey=id+':'+low;let batches=this.propGeometryCache.get(cacheKey);
    if(!batches){
      const template=this.kit.makeProp(id,low);template.updateMatrixWorld(true);const materials=new Map();
      template.traverse(node=>{if(!node.isMesh)return;const key=node.material.uuid;if(!materials.has(key))materials.set(key,{material:node.material,parts:[]});materials.get(key).parts.push({geometry:node.geometry,matrix:node.matrixWorld.clone()});});
      batches=[...materials.values()].map(batch=>({material:batch.material,geometry:this.ownGeometry(mergePropGeometry(THREE,batch.parts))}));this.propGeometryCache.set(cacheKey,batches);
    }
    const group=new THREE.Group();group.name='instanced-'+id+(low?'-low':'');const placement=new THREE.Matrix4();
    for(const batch of batches){const mesh=new THREE.InstancedMesh(batch.geometry,batch.material,positions.length);let i=0;for(const p of positions){placement.makeRotationY(p[3]||0);placement.setPosition(p[0],p[1],p[2]);mesh.setMatrixAt(i++,placement);}mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);}return group;
  }
  simpleMaterial(options){
    if(!this.softwareRenderer)return new THREE.MeshStandardMaterial(options);
    const {metalness,roughness,...simple}=options;return new THREE.MeshLambertMaterial(simple);
  }
  bakeStatic(root){
    // Water and other translucent layers retain blending and their own material.
    const translucent=[];root.traverse(n=>{if(n.isMesh&&n.material.transparent)translucent.push(n);});
    for(const mesh of translucent){root.attach(mesh);root.remove(mesh);}
    const parts=collectMeshParts(THREE,root);if(!parts.length){if(translucent.length)root.add(...translucent);return;}
    const geometry=bakeColorGeometry(THREE,parts),material=this.staticColorMaterial||(this.staticColorMaterial=this.ownMaterial(new THREE.MeshBasicMaterial({vertexColors:true})));
    root.traverse(n=>{if(n.isInstancedMesh)n.dispose();});root.clear();const mesh=new THREE.Mesh(geometry,material);root.add(mesh,...translucent);root.userData.bakedGeometry=geometry;
  }
  makeRing(inner,outer,color,opacity=1){const m=new THREE.Mesh(this.ownGeometry(new THREE.RingGeometry(inner,outer,64)),this.ownMaterial(new THREE.MeshBasicMaterial({color,transparent:opacity<1,opacity,side:THREE.DoubleSide,forceSinglePass:true,depthWrite:false})));m.renderOrder=2;return m;}
  buildEnvironment() {
    const floorGeo=this.kit.makeProp('floor-tile').children[0].geometry;
    const floorMat=this.ownMaterial(this.softwareRenderer?new THREE.MeshBasicMaterial({map:this.kit.materials.stone.map,color:0x606766}):this.kit.materials.stone.clone());floorMat.color.set(0x606766);
    this.floor=new THREE.InstancedMesh(floorGeo,floorMat,121);this.floor.name='instanced-basalt-floor';this.floor.receiveShadow=true;
    const dummy=new THREE.Object3D(),color=new THREE.Color();let n=0;
    for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++){dummy.position.set(x*2,-.14+Math.sin(x*7+z*11)*.012,z*2);dummy.rotation.y=((x+z)%2)*Math.PI/2;dummy.scale.set(1.96,.18,1.96);dummy.updateMatrix();this.floor.setMatrixAt(n,dummy.matrix);const shade=.82+((x*13+z*7+101)%11)*.028;color.setRGB(shade,shade,shade);this.floor.setColorAt(n++,color);}
    this.scene.add(this.floor);
    const base=new THREE.Mesh(this.ownGeometry(new THREE.BoxGeometry(23.2,.9,23.2)),this.ownMaterial(this.simpleMaterial({color:0x202c31,roughness:.91})));base.position.y=-.65;base.receiveShadow=true;this.staticRoot.add(base);
    for(const radius of [6.2,6.32,9.6]){const ring=this.makeRing(radius,radius+.035,0xa59870,.3);ring.rotation.x=-Math.PI/2;ring.position.y=-.035;this.scene.add(ring);}
    const compassMaterial=this.ownMaterial(this.simpleMaterial({color:0xa49166,metalness:.6,roughness:.72}));
    for(let i=0;i<8;i++){const a=i*Math.PI/4;const bar=new THREE.Mesh(this.ownGeometry(new THREE.BoxGeometry(.045,.012,i%2?1:1.65)),compassMaterial);bar.position.set(Math.sin(a)*7.65,-.035,Math.cos(a)*7.65);bar.rotation.y=a;this.staticRoot.add(bar);}
    const wallPositions=[];for(let i=-5;i<=5;i++)for(const z of [-11,11]){if(z===11&&Math.abs(i)<1)continue;wallPositions.push([i*2,-.15,z,0]);}for(let i=-5;i<=5;i++)for(const x of [-11,11])wallPositions.push([x,-.15,i*2,Math.PI/2]);this.staticRoot.add(this.instanceProp('wall',wallPositions));
    // The distant colonnade has a real low-poly LOD, never a billboard replacement.
    const pillarPositions=[-10.5,-7,-3.5,3.5,7,10.5].map(x=>[x,0,-10.5]);const columnLOD=new THREE.LOD();columnLOD.name='colonnade-lod';columnLOD.addLevel(this.instanceProp('pillar',pillarPositions),0);columnLOD.addLevel(this.instanceProp('pillar',pillarPositions,true),42);this.staticRoot.add(columnLOD);this.colonnades=[columnLOD];
    const candlePositions=[];for(const x of [-8,8])for(const z of [-8,0,8])candlePositions.push([x,0,z]);this.candleProps=this.instanceProp('candelabrum',candlePositions);this.staticRoot.add(this.candleProps);
    for(const x of [-8.5,8.5]){const b=this.instanceProp('banner',[[0,0,0]]);b.position.set(x,0,-9.3);this.staticRoot.add(b);}
    this.altar=this.instanceProp('altar',[[0,0,0]]);this.altar.position.set(0,0,-9.15);this.staticRoot.add(this.altar);
    const dustGeo=this.ownGeometry(new THREE.OctahedronGeometry(.035,0));const dustMat=this.ownMaterial(new THREE.MeshBasicMaterial({color:0xc99563,transparent:true,opacity:.42}));this.dust=new THREE.InstancedMesh(dustGeo,dustMat,38);this.dust.name='instanced-floating-embers';this.dust.frustumCulled=false;this.scene.add(this.dust);this.dustDummy=new THREE.Object3D();this.dustNodes=prepareActorMatrices(this.dustDummy);
    this.sparkDummy=new THREE.Object3D();this.sparkNodes=prepareActorMatrices(this.sparkDummy);
    this.effectGeometry=this.ownGeometry(new THREE.OctahedronGeometry(.11,0));this.effectMaterial=this.ownMaterial(new THREE.MeshBasicMaterial({color:0xffbd75,transparent:true,opacity:.85}));
    this.sparkBatch=new THREE.InstancedMesh(this.effectGeometry,this.effectMaterial,196);this.sparkBatch.frustumCulled=false;prepareUploadRange(this.sparkBatch.instanceMatrix);this.scene.add(this.sparkBatch);
    this.boltGeometry=this.ownGeometry(new THREE.ConeGeometry(.065,.7,4));this.boltGeometry.name='shared-crossbow-bolt';this.boltMaterial=this.ownMaterial(this.simpleMaterial({color:0xffc28d,emissive:0xb54724,emissiveIntensity:.8,metalness:.5,roughness:.4}));
    this.contactGeometry=this.ownGeometry(new THREE.CircleGeometry(.6,20));this.contactMaterial=this.ownMaterial(new THREE.MeshBasicMaterial({color:0x040c10,transparent:true,opacity:.27,depthWrite:false}));
    this.healthGeometry=this.ownGeometry(new THREE.PlaneGeometry(1,1));this.healthGeometry.name='shared-actor-health-plane';this.healthBackMaterial=this.ownMaterial(new THREE.MeshBasicMaterial({color:0x071218,transparent:true,opacity:.8,depthTest:false,depthWrite:false}));ownNumericFields(this.healthBackMaterial,['opacity']);this.healthFrontMaterial=this.ownMaterial(new THREE.MeshBasicMaterial({color:0xee9869,depthTest:false,depthWrite:false}));
    this.puddleGeometry=this.ownGeometry(new THREE.CylinderGeometry(1,1,.014,24));this.puddleMaterial=this.ownMaterial(this.simpleMaterial({color:0x578797,metalness:.45,roughness:.22,transparent:true,opacity:.24,depthWrite:false}));
    this.emberVeinGeometry=this.ownGeometry(new THREE.BoxGeometry(.035,.012,1));this.emberVeinMaterial=this.ownMaterial(this.simpleMaterial({color:0xa85b34,emissive:0xc64d1f,emissiveIntensity:.7,roughness:.8}));
    this.rubblePositions=[[-9.8,0,-7],[9.8,0,-5],[-9.7,0,5],[9.8,0,7],[-7,0,-10],[6,0,-10],[-6,0,10],[7,0,10]];
    this.staticRoot.add(this.instanceProp('rubble',this.rubblePositions));
  }
  buildRoom(room=EMPTY_SETTINGS,phase='combat') {
    if(this.lastRoomObject===room&&this.lastRoomRevision===(room.revision||0)&&this.lastRoomQuality===this.quality)return;this.lastRoomObject=room;this.lastRoomRevision=room.revision||0;this.lastRoomQuality=this.quality;this.roomSignature=room.id;
    for(const o of this.obstacles)for(const m of o.materials)m.dispose();this.obstacles=[];this.roomRoot.traverse(n=>{if(n.isInstancedMesh)n.dispose();});this.roomRoot.clear();this.decorationRoot.traverse(n=>{if(n.isInstancedMesh)n.dispose();});this.decorationRoot.clear();this.decorationRoot.userData.bakedGeometry?.dispose();this.decorationRoot.userData.bakedGeometry=null;
    const themeId=THEME[room.theme]?room.theme:phase==='tutorial'?'tutorial':'ash';const theme=THEME[themeId];this.floor.material.color.set(theme.floor);this.sun.color.set(theme.light);this.ambient.color.set(theme.fill);this.scene.background.set(theme.fog);this.scene.fog.color.set(theme.fog);this.lanternLight.color.set(themeId==='blue'?0x93d8ee:0xff8038);
    const obstacles=room.obstacles||[];
    for(let index=0;index<obstacles.length;index++){
      const o=obstacles[index];const group=new THREE.Group();group.name='obstacle-'+index;group.position.set(finite(o.x),0,finite(o.z));const materials=[];
      const radius=finite(o.r,.7),w=finite(o.w,radius*2),d=finite(o.d,radius*2),height=finite(o.h,o.r?1.7:.9);
      const template=this.instanceProp(o.r?'pillar':'wall',[[0,0,0]],this.quality==='low');template.scale.set(w/(o.r?1.15:2),height/(o.r?3.02:1.1),d/(o.r?1.15:.5));
      template.traverse(node=>{if(node.isMesh){node.material=node.material.clone();node.material.transparent=true;materials.push(node.material);}});group.add(template);group.userData.collisionSource=o;this.roomRoot.add(group);ownTransforms(group);const opacitySlots=[];for(let i=0;i<materials.length;i++){ownNumericFields(materials[i],['opacity']);opacitySlots.push(new Float64Array([materials[i].opacity]));}this.obstacles.push(ownNumericFields({group,materials,opacitySlots,w,d,height},['w','d','height']));
    }
    this.altar.visible=true;
    if(themeId==='ember'){
      this.decorationRoot.add(this.instanceProp('brazier',[[-9.9,0,-6],[9.9,0,-6],[-9.9,0,6],[9.9,0,6]]));
      const veins=new THREE.InstancedMesh(this.emberVeinGeometry,this.emberVeinMaterial,18),d=new THREE.Object3D();for(let i=0;i<18;i++){const side=i%2?1:-1;d.position.set(side*(7.7+(i%3)*.55),-.027,Math.sin(i*2.3)*8.5);d.rotation.y=i*.78;d.scale.z=.3+(i%4)*.18;d.updateMatrix();veins.setMatrixAt(i,d.matrix);}this.decorationRoot.add(veins);
    }else if(themeId==='blue'){
      const pools=new THREE.InstancedMesh(this.puddleGeometry,this.puddleMaterial,9),d=new THREE.Object3D();for(let i=0;i<9;i++){d.position.set(Math.sin(i*2.7)*8.4,-.026,Math.cos(i*3.2)*8.1);d.scale.set(.55+(i%3)*.35,1,.4+(i%2)*.42);d.rotation.y=i*.7;d.updateMatrix();pools.setMatrixAt(i,d.matrix);}this.decorationRoot.add(pools);
      this.decorationRoot.add(this.instanceProp('pillar',[[-10.3,0,0],[10.3,0,0]],true));
    }else if(themeId==='crown'){
      this.decorationRoot.add(this.instanceProp('banner',[[-6.8,0,-10.3],[-3.3,0,-10.3],[3.3,0,-10.3],[6.8,0,-10.3]]));this.decorationRoot.add(this.instanceProp('brazier',[[-4.5,0,-10.3],[4.5,0,-10.3]]));
    }else if(themeId==='ash'){
      this.decorationRoot.add(this.instanceProp('rubble',[[-8.8,0,-8.6],[8.8,0,8.6],[-8.7,0,7.4],[8.5,0,-7.8]]));
    }
    // Perimeter silhouettes stay beyond all authoritative collision bounds.
    const id=room.id||'';
    if(/archive|reliquary/.test(id)){
      for(const x of [-10.1,10.1]){const shelves=this.instanceProp('wall',[[x,.3,-5,Math.PI/2],[x,1.35,-5,Math.PI/2],[x,.3,4,Math.PI/2],[x,1.35,4,Math.PI/2]],true);this.decorationRoot.add(shelves);}
    }else if(/forge|furnace/.test(id)){
      const forge=this.instanceProp('altar',[[0,0,-10.3]]);forge.scale.y=1.8;this.decorationRoot.add(forge);
      this.decorationRoot.add(this.instanceProp('pillar',[[-2.6,0,-10.4],[2.6,0,-10.4]],true));
    }else if(/garden/.test(id)){
      this.decorationRoot.add(this.instanceProp('altar',[[-10.3,0,-4],[10.3,0,4],[-10.3,0,4],[10.3,0,-4]]));
    }else if(/cistern|vault/.test(id)){
      this.decorationRoot.add(this.instanceProp('wall',[[-10.4,-.2,-4,Math.PI/2],[10.4,-.2,4,Math.PI/2],[-10.4,-.2,4,Math.PI/2],[10.4,-.2,-4,Math.PI/2]],true));
    }else if(/cloister|crossing/.test(id)){
      const pillars=[];for(const x of [-10.3,10.3])for(const z of [-6,-3,0,3,6])pillars.push([x,0,z]);this.decorationRoot.add(this.instanceProp('pillar',pillars,true));
      for(const x of [-10.3,10.3]){const lintels=this.instanceProp('wall',[[x,2.1,-4.5,Math.PI/2],[x,2.1,1.5,Math.PI/2]],true);this.decorationRoot.add(lintels);}
    }else if(/names|watch/.test(id))this.decorationRoot.add(this.instanceProp('banner',[[-10.1,0,-6],[10.1,0,-6],[-10.1,0,6],[10.1,0,6]]));
    if(this.softwareRenderer)this.bakeStatic(this.decorationRoot);
  }
  createActor(id,type,skin) {
    const resolved=ALIASES[type]||type||'infantry';const key=resolved+':'+skin,pool=this.actorPool.get(key);if(pool?.length){const a=pool.pop();a.id=id;a.first=true;a.current=null;a.lastAttack=null;this.actors.set(id,a);this.actorList.push(a);this.actorRevision=(this.actorRevision||0)+1;this.scene.add(a.health,a.contact);return a;}const model=this.kit.makeActor(resolved,{skin});model.group.position.y=.015;
    // Logical rigs feed the world-space instance matrices below. Keep them detached
    // so the renderer does not traverse and recompute their invisible meshes again.
    const mixer=ownNumericFields(new THREE.AnimationMixer(model.group),['time','timeScale']),actions={};for(const clip of model.clips)actions[clip.name]=mixer.clipAction(clip);
    const health=ownTransforms(new THREE.Group());health.name='health-meter';const back=new THREE.Mesh(this.healthGeometry,this.healthBackMaterial);back.scale.set(.75,.075,1);const front=ownTransforms(new THREE.Mesh(this.healthGeometry,this.healthFrontMaterial));front.scale.set(.71,.037,1);front.position.z=.003;back.renderOrder=30;front.renderOrder=31;health.add(back,front);this.scene.add(health);
    const meshes=[];model.group.traverse(node=>{if(node.isMesh){meshes.push(node);node.userData.batchKey=node.geometry.uuid+node.material.uuid;node.visible=false;}});
    const contact=ownTransforms(new THREE.Mesh(this.contactGeometry,this.contactMaterial));contact.rotation.x=-Math.PI/2;contact.position.y=.01;this.scene.add(contact);
    let bakedParts=[];
    if(this.softwareRenderer){
      const cacheKey=resolved+':'+skin;let templates=this.actorGeometryCache.get(cacheKey);
      model.group.updateMatrixWorld(true);
      if(!templates){
        const bones=new Map();
        for(const mesh of meshes){let bone=mesh.parent;while(bone&&!bone.isBone)bone=bone.parent;if(!bone)bone=model.group;
          if(!bones.has(bone))bones.set(bone,[]);bones.get(bone).push({geometry:mesh.geometry,material:mesh.material,matrix:bone.matrixWorld.clone().invert().multiply(mesh.matrixWorld)});
        }
        templates=[...bones].map(([bone,parts])=>({boneName:bone.name,geometry:bakeColorGeometry(THREE,parts)}));this.actorGeometryCache.set(cacheKey,templates);
      }
      bakedParts=templates.map(t=>({...t,bone:model.group.getObjectByName(t.boneName)}));
    }
    for(const action of Object.values(actions))ownNumericFields(action,['time','timeScale','weight','_effectiveTimeScale','_effectiveWeight']);
    let boneCount=0;model.group.traverse(node=>{if(node.isBone)boneCount++;});const a={...model,bakedParts,contact,boneCount,id,type:resolved,skin,mixer,actions,current:null,health,healthFront:front,meshes,positionHistory:new Float64Array([0,0,NaN,NaN,NaN,0]),matrixNodes:prepareActorMatrices(model.group),batchParts:null,first:true,lastAttack:null};prepareActorPresentation(a);if(!this.softwareRenderer)this.prepareActorBatches(a);this.actors.set(id,a);this.actorList.push(a);this.actorRevision=(this.actorRevision||0)+1;return a;
  }
  setActorAction(a,data,action,isPlayer){
    const prev=a.actions[a.current],next=a.actions[action]||a.actions.idle;next.reset();next.enabled=true;next.setEffectiveWeight(1);const speed=isPlayer&&action==='light'?.17/Math.max(.05,finite(data.attack?.activeStart,.095)):!isPlayer&&action==='attack'?1.8:1;next.setEffectiveTimeScale(speed);const oneShot=ONE_SHOT_ACTIONS.includes(action);next.setLoop(oneShot?THREE.LoopOnce:THREE.LoopRepeat,oneShot?1:Infinity);next.clampWhenFinished=oneShot;if(!isPlayer&&action==='attack')next.time=.17;next.play();if(prev&&prev!==next)prev.crossFadeTo(next,action==='attack'?.025:.07,false);a.current=action;
  }
  animateActor(a,data,clock,isPlayer){
    if(typeof clock==='number'){const time=this.actorTime||(this.actorTime=new Float64Array(5));time[4]=clock;this.animateActorFrame(a,data,time,isPlayer);}
    else this.animateActorFrame(a,data,clock,isPlayer);
  }
  animateActorFrame(a,data,clock,isPlayer){
    // Backing stores are immutable for an owner; pooled actors must invalidate
    // on data identity, including replacement entities with an unchanged id.
    if(a.numericOwner!==data||!a.numericValues){a.numericOwner=data;a.numericValues=numericStorage(data);}
    const pose=a.presentation,values=a.numericValues,work=pose.numeric;
    const first=a.first,translated=readActorPose(work,values,data,a.positionHistory,first);
    const action=actorAction(work,values,data,a.positionHistory,first,isPlayer);
    writeActorPose(pose,a.positionHistory,work);a.first=false;
    if(action!==a.current||isPlayer&&data.attack&&data.attack!==a.lastAttack)this.setActorAction(a,data,action,isPlayer);
    a.lastAttack=data.attack;advanceActorMixer(a.mixer,clock);
    this.presentActorPose(a,data,isPlayer,translated);
  }
  presentActorPose(a,data,isPlayer,translated){
    const pose=a.presentation,values=a.numericValues,work=pose.numeric;
    const contactWasVisible=a.contact.visible;a.contact.visible=this.quality==='low'&&work[3]>0;
    if(a.contact.visible&&(translated||!contactWasVisible)){pose.contactPosition[0]=work[0];pose.contactPosition[1]=.01;pose.contactPosition[2]=work[1];const size=a.type==='crown'||a.type==='bellwarden'?1.6:1;pose.contactScale[0]=size;pose.contactScale[1]=size;pose.contactScale[2]=size;}
    const dead=work[3]<=0;a.group.visible=!dead||this.deathVisible(a);
    const healthWasVisible=a.health.visible;
    if(isPlayer||dead)a.health.visible=false;
    else{
      if(values){work[4]=values[4];work[5]=work[3];if(work[5]-work[5]!==0)work[5]=1;}else{work[4]=Number.isFinite(data.maxHp)?data.maxHp:1;work[5]=Number.isFinite(data.hp)?data.hp:1;}if(work[4]-work[4]!==0||work[4]<1)work[4]=1;a.health.visible=work[5]<work[4];
      if(a.health.visible){
        if(translated||!healthWasVisible){pose.healthPosition[0]=work[0];pose.healthPosition[1]=a.type==='crown'?3.2:a.type==='bellwarden'?3:a.type==='cinderbug'?1.1:2;pose.healthPosition[2]=work[1];}
        if(this.billboardOrientation){const orientation=this.billboardOrientation,q=pose.healthQuaternion,e=pose.healthRotation;
          if(q[0]!==orientation[0]||q[1]!==orientation[1]||q[2]!==orientation[2]||q[3]!==orientation[3]){for(let i=0;i<4;i++)q[i]=orientation[i];for(let i=0;i<3;i++)e[i]=orientation[i+4];}
        }else if(this.camera.quaternion.values)copyOrientationSlots(pose.healthQuaternion,pose.healthRotation,this.camera.quaternion.values,this.cameraWork);else copyOrientation(a.health,this.camera,this.cameraWork);
        if(a.positionHistory[2]!==work[5]||a.positionHistory[3]!==work[4]){work[6]=work[5]/work[4];a.positionHistory[2]=work[5];a.positionHistory[3]=work[4];pose.frontScale[0]=.71*work[6];pose.frontPosition[0]=-.355*(1-work[6]);}
      }
    }
    if(isPlayer){if(translated){const marker=this.playerMarker.position.values;marker[0]=work[0];marker[1]=.035;marker[2]=work[1];}if(translated||a.positionHistory[4]!==work[2]){a.positionHistory[4]=work[2];const facing=this.facingMarker.position.values;facing[0]=work[0]+Math.sin(work[2])*.93;facing[1]=.07;facing[2]=work[1]+Math.cos(work[2])*.93;a.positionHistory[5]=-work[2];setEulerAxis(this.facingMarker,2,a.positionHistory,5);}if(values)work[7]=values[8];else work[7]=data.invuln;this.playerMarker.material.opacity=work[7]>0?.45:.85;}
  }
  deathVisible(a){return a.actions.death.time<.8;}

  sourceId(value){
    if(typeof value==='string')return value;
    if(typeof value!=='number')return String(value);
    const ids=this.sourceIds||(this.sourceIds=new Map());let id=ids.get(value);
    if(id===undefined){id=String(value);ids.set(value,id);}return id;
  }
  recycleActors(enemies){
    for(let i=this.actorList.length-1;i>=0;i--){const actor=this.actorList[i];if(actor.id==='player')continue;let present=false;for(let j=0;j<enemies.length;j++)if(this.sourceId(enemies[j].id)===actor.id){present=true;break;}if(!present)this.removeActor(actor.id);}
  }
  removeActor(id){const a=this.actors.get(id);if(!a)return;a.mixer.stopAllAction();a.lastAttack=null;a.numericOwner=null;a.numericValues=undefined;if(a.warningRecord){a.warningRecord.owner=null;a.warningRecord=null;}this.scene.remove(a.group,a.health,a.contact);this.actors.delete(id);if(id==='player'){this.playerActor=null;this.playerActorRevision=-1;}this.actorRevision=(this.actorRevision||0)+1;const index=this.actorList.indexOf(a);if(index>=0){for(let i=index+1;i<this.actorList.length;i++)this.actorList[i-1]=this.actorList[i];this.actorList.length--;}const key=a.type+':'+a.skin;let pool=this.actorPool.get(key);if(!pool){pool=[];this.actorPool.set(key,pool);}if(pool.length<8)pool.push(a);else a.mixer.uncacheRoot(a.group);}
  prepareActorBatches(actor){
    if(!actor.matrixNodes)actor.matrixNodes=prepareActorMatrices(actor.group);
    const parts=[];
    for(let i=0;i<actor.meshes.length;i++){
      const part=actor.meshes[i],key=part.userData.batchKey;let batch=this.actorBatches.get(key);
      if(!batch){
        const mesh=new THREE.InstancedMesh(part.geometry,part.material,512);mesh.name='animated-rigid-bone-batch';mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
        const attribute=mesh.instanceMatrix;attribute.setUsage(THREE.DynamicDrawUsage);
        batch={mesh,attribute,range:prepareUploadRange(attribute),count:0,capacity:512};this.scene.add(mesh);this.actorBatches.set(key,batch);this.batchList.push(batch);
      }
      parts.push({source:part.matrixWorld.elements,target:batch.attribute.array,batch});
    }
    actor.batchParts=parts;
  }
  updateActorBatches(){
    if(this.rigidStream){this.rigidStream.update(this.actorList);return;}
    for(let i=0;i<this.batchList.length;i++)this.batchList[i].count=0;
    for(let ai=0;ai<this.actorList.length;ai++){
      const actor=this.actorList[ai];if(!actor.group.visible)continue;
      updateActorMatrices(actor.matrixNodes);
      const parts=actor.batchParts;
      for(let pi=0;pi<parts.length;pi++){
        const part=parts[pi],batch=part.batch;
        if(batch.count<batch.capacity){const at=batch.count*16,source=part.source,target=part.target;batch.count++;for(let k=0;k<16;k++)target[at+k]=source[k];}
      }
    }
    for(let i=0;i<this.batchList.length;i++){
      const batch=this.batchList[i],count=batch.count;batch.mesh.count=count;batch.mesh.visible=count>0;
      if(count>0){const prefix=count*16;if(batch.range.count!==prefix)batch.range.count=prefix;batch.attribute.version++;}
    }
  }
  // Stable lists mirror ownership maps. Removal compacts in place, with no
  // iterator results, callback closures or discarded splice-result arrays.
  removeWarning(id){
    const record=this.warningGroups.get(id);if(!record)return;
    if(record.owner){record.owner.warningRecord=null;record.owner=null;}this.scene.remove(record.group);this.releaseWarning(record);this.warningGroups.delete(id);
    const list=this.warningList;if(list)for(let i=0;i<list.length;i++)if(list[i]===record){for(let j=i+1;j<list.length;j++)list[j-1]=list[j];list.length--;break;}
  }
  pruneWarning(w,id){if(id!=='objective-hazard'&&!this.actors.has(id))this.removeWarning(id);}
  pruneProjectile(obj,id){if(obj.userData.stamp!==this.liveStamp){this.scene.remove(obj);this.projectileGroups.delete(id);const list=this.projectileList;for(let i=0;i<list.length;i++)if(list[i]===obj){for(let j=i+1;j<list.length;j++)list[j-1]=list[j];list.length--;break;}}}
  pruneEffect(record,id){if(record.stamp!==this.liveStamp){this.effectGroups.delete(id);const list=this.effectList;for(let i=0;i<list.length;i++)if(list[i]===record){for(let j=i+1;j<list.length;j++)list[j-1]=list[j];list.length--;break;}}}
  releaseWarning(w){
    if(w.disposed)return;w.group.visible=false;w.attackRef=null;w.attackValues=undefined;w.cueKind='none';const entry=this.warningGeometryCache?.get(w.signature);
    if(w.sharedGeometries&&entry?.geometries===w.geometries&&entry.pool.length<4)entry.pool.push(w);else this.disposeWarning(w);
  }
  clearWarningGeometryCache(){
    if(!this.warningGeometryCache?.size||this.warningGroups.size)return;
    for(const entry of this.warningGeometryCache.values()){for(const record of entry.pool)this.disposeWarning(record);entry.pool.length=0;for(const geometry of entry.geometries)geometry.dispose();}this.warningGeometryCache.clear();
  }
  disposeWarning(w){if(w.disposed)return;w.disposed=true;w.group.traverse(n=>{if(n.isInstancedMesh)n.dispose();});if(!w.sharedGeometries)w.geometries.forEach(g=>g.dispose());w.material.dispose();w.tickMaterial?.dispose();w.outlineMaterial.dispose();w.attackRef=null;w.attackValues=undefined;}
  getWarningGeometry(shape,range,width,radius,angle,inner,signature){
    const cache=this.warningGeometryCache||(this.warningGeometryCache=new Map());let entry=cache.get(signature);if(entry)return entry;
    // Templates are created only for actual attacks, bounded, and released at camp.
    if(cache.size>=64)for(const [key,value]of cache){let used=false;for(const warning of this.warningGroups.values())if(warning.signature===key){used=true;break;}if(!used){for(const record of value.pool)this.disposeWarning(record);value.pool.length=0;for(const g of value.geometries)g.dispose();cache.delete(key);break;}}
    let geometry;
    if(shape==='line'){geometry=new THREE.PlaneGeometry(width,range);geometry.rotateX(-Math.PI/2);geometry.translate(0,0,range*.5);}
    else if(shape==='cone'){const outline=new THREE.Shape();outline.moveTo(0,0);for(let i=0;i<=32;i++){const a=-angle/2+i/32*angle;outline.lineTo(Math.sin(a)*range,-Math.cos(a)*range);}outline.closePath();geometry=new THREE.ShapeGeometry(outline);geometry.rotateX(-Math.PI/2);}
    else{geometry=new THREE.RingGeometry(shape==='ring'?Math.max(0,inner):.02,radius,64);geometry.rotateX(-Math.PI/2);}
    entry={geometries:[geometry,new THREE.EdgesGeometry(geometry,45),new THREE.BoxGeometry(.08,.015,.22)],shared:cache.size<64,pool:[]};if(entry.shared)cache.set(signature,entry);return entry;
  }
  createWarningRecord(id,shape,range,width,radius,angle,inner,signature,cueEligible){
    const list=this.warningList||(this.warningList=[]);const template=this.getWarningGeometry(shape,range,width,radius,angle,inner,signature);if(template.pool.length){const record=template.pool.pop();record.id=id;record.group.name='attack-warning-'+id;record.group.visible=true;this.scene.add(record.group);this.warningGroups.set(id,record);list.push(record);if(cueEligible&&record.cue===undefined)this.warningCue.attach(record,record.group.children[0],record.group.children[1],record.group.children[2]);return record;}const [geometry,outlineGeometry,tickGeometry]=template.geometries,group=new THREE.Group();group.name='attack-warning-'+id;
    const material=new THREE.MeshBasicMaterial({color:0xec8858,transparent:true,opacity:.27,depthWrite:false,depthTest:false,side:THREE.DoubleSide,forceSinglePass:true}),fill=new THREE.Mesh(geometry,material);fill.renderOrder=10;group.add(fill);
    const outline=new THREE.LineSegments(outlineGeometry,new THREE.LineBasicMaterial({color:0xffc99c,transparent:true,opacity:.75,depthTest:false,depthWrite:false}));outline.renderOrder=11;group.add(outline);
    const tickMaterial=material.clone(),tick=new THREE.InstancedMesh(tickGeometry,tickMaterial,shape==='line'?6:16),dummy=new THREE.Object3D();
    for(let i=0;i<tick.count;i++){if(shape==='line'){dummy.position.set((i%2?1:-1)*width*.44,.02,range*(.2+Math.floor(i/2)*.27));dummy.rotation.y=0;}else{const a=shape==='cone'?(-angle/2+i/15*angle):i/16*Math.PI*2;dummy.position.set(Math.sin(a)*(shape==='cone'?range:radius)*.92,.02,Math.cos(a)*(shape==='cone'?range:radius)*.92);dummy.rotation.y=a;}dummy.updateMatrix();tick.setMatrixAt(i,dummy.matrix);}tick.renderOrder=12;group.add(tick);this.scene.add(group);
    // Vendor uniform refresh reads ordinary double fields; typed opacity accessors
    // received recurring allocation attribution in r7. Scratch remains record-owned.
    ownTransforms(group);ownNumericFields(outline.material,['opacity']);ownNumericFields(material,['opacity']);ownNumericFields(tickMaterial,['opacity']);const opacity=new Float64Array([material.opacity]),tickOpacity=new Float64Array([tickMaterial.opacity]);group.position.y=.045;const record={id,colorState:null,dimensions:new Float64Array([range,width,radius,angle,inner]),pose:new Float64Array(5),opacity,tickOpacity,group,geometries:template.geometries,sharedGeometries:template.shared,material,tickMaterial,outlineMaterial:outline.material,signature,shape,attackRef:null,cueKind:'none',cue:undefined,disposed:false};this.warningGroups.set(id,record);list.push(record);if(cueEligible)this.warningCue.attach(record,fill,outline,tick);return record;
  }
  warning(enemy,cueEligible,owner){
    const attack=enemy.attack,visible=enemy.state==='telegraph'||enemy.state==='attack',id=owner?owner.id:this.sourceId(enemy.id);let record=owner?.warningRecord;if(!record)record=this.warningGroups.get(id);
    if(!attack||!visible){if(record){record.group.visible=false;record.cueKind='none';record.attackRef=null;record.attackValues=undefined;}return;}
    if(!record||record.attackRef!==attack){
      const shape=attack.shape||'circle',range=Number.isFinite(attack.range)?attack.range:Number.isFinite(attack.radius)?attack.radius:3,width=Number.isFinite(attack.width)?attack.width:1,radius=Number.isFinite(attack.radius)?attack.radius:range,angle=Number.isFinite(attack.angle)?attack.angle:Math.PI/3,inner=Number.isFinite(attack.innerRadius)?attack.innerRadius:radius*.6;
      const dimensions=record&&record.dimensions;
      if(!record||record.shape!==shape||dimensions[0]!==range||dimensions[1]!==width||dimensions[2]!==radius||dimensions[3]!==angle||dimensions[4]!==inner){const signature=shape+':'+range+':'+width+':'+radius+':'+angle+':'+inner;if(record)this.removeWarning(id);record=this.createWarningRecord(id,shape,range,width,radius,angle,inner,signature,cueEligible);}
    }
    if(owner){if(record.owner&&record.owner!==owner)record.owner.warningRecord=null;owner.warningRecord=record;record.owner=owner;}
    if(cueEligible&&record.cue===undefined)this.warningCue.attach(record,record.group.children[0],record.group.children[1],record.group.children[2]);
    if(record.attackRef!==attack||!record.attackValues){record.attackValues=numericStorage(attack);record.attackRef=attack;}
    record.cueKind=enemy.state==='attack'?'strike':'windup';record.group.visible=true;
    this.writeWarningPose(record,enemy,owner);
  }
  writeWarningPose(record,enemy,owner){
    const attack=record.attackRef,attackValues=record.attackValues,enemyValues=owner?.numericOwner===enemy?owner.numericValues:numericStorage(enemy),pose=record.pose;
    if(attackValues){pose[1]=attackValues[0];pose[2]=attackValues[1];pose[3]=attackValues[2];}
    else{pose[1]=Number.isFinite(attack.x)?attack.x:NaN;pose[2]=Number.isFinite(attack.z)?attack.z:NaN;pose[3]=Number.isFinite(attack.heading)?attack.heading:NaN;}
    if(pose[1]-pose[1]!==0){if(enemyValues)pose[1]=enemyValues[0];else pose[1]=Number.isFinite(enemy.x)?enemy.x:NaN;}
    if(pose[2]-pose[2]!==0){if(enemyValues)pose[2]=enemyValues[1];else pose[2]=Number.isFinite(enemy.z)?enemy.z:NaN;}
    if(pose[3]-pose[3]!==0){if(enemyValues)pose[3]=enemyValues[2];else pose[3]=Number.isFinite(enemy.angle)?enemy.angle:NaN;}
    for(let i=1;i<=3;i++)if(pose[i]-pose[i]!==0)pose[i]=0;const position=record.group.position.values;if(position[0]!==pose[1]||position[1]!==.045||position[2]!==pose[2]){position[0]=pose[1];position[1]=.045;position[2]=pose[2];}if(record.group.rotation.values[1]!==pose[3]){pose[0]=pose[3];setEulerAxis(record.group,1,pose,0);}if(record.colorState!==enemy.state){record.material.color.set(enemy.state==='attack'?0xffb377:0xe77c50);record.tickMaterial.color.copy(record.material.color);record.colorState=enemy.state;}this.writeWarningOpacity(record,enemy.state==='attack');
  }
  // Keep fractional opacity work after color/vendor calls, in a fixed numeric
  // kernel. Materials retain ordinary double fields for vendor uniform reads.
  writeWarningOpacity(record,strike){
    const pose=record.pose,opacity=record.opacity,tickOpacity=record.tickOpacity,material=record.material,tickMaterial=record.tickMaterial;
    pose[4]=this.motionClock?this.motionClock[0]:this.elapsed;
    opacity[0]=strike?.46:.22+.08*Math.sin(pose[4]*12);
    tickOpacity[0]=opacity[0];material.opacity=opacity[0];tickMaterial.opacity=tickOpacity[0];
  }
  createEffectRecord(effect,shakeEnabled){if(shakeEnabled)this.queueCameraShake(effect.type);const record={id:effect.id,start:Math.max(.05,finite(effect.life,.4)),stamp:0};this.effectGroups.set(effect.id,record);this.effectList.push(record);return record;}
  updatePresentation(state,stamp,shakeEnabled,warningsPruned=false){
    const settings=state.settings||EMPTY_SETTINGS;
    const objective=state.objective;
    for(let i=0;i<2;i++){
      const m=this.objectiveMarkers[i],t=objective?.targets[i];m.group.visible=!!t&&state.phase==='combat';
      if(t){
        // Owner identity covers replacement objectives and in-place target array
        // edits. The slots themselves stay live: progress and positions are read
        // on every presentation, including unchanged objective identities.
        if(m.targetOwner!==t){m.targetOwner=t;m.targetValues=numericStorage(t);}
        if(m.objectiveOwner!==objective){m.objectiveOwner=objective;m.objectiveValues=numericStorage(objective);}
        const position=m.group.position.values,rotation=m.core.rotation.values,scale=m.core.scale.values,corePosition=m.core.position.values;
        this.updateObjectiveMarkerPose(m,position,m.ring.scale.values);
        if(!m.initialized||m.kind!==objective.kind){rotation[1]=objective.kind==='seals'?Math.PI/4:0;writeEulerQuaternion(rotation,m.core.quaternion.values);m.kind=objective.kind;}
        if(!m.initialized||m.done!==t.done){const done=t.done;this.writeObjectiveCoreScale(scale,done);corePosition[1]=done?.2:.8;m.ring.material.color.set(done?0x94d9d3:0xffd39b);m.done=done;m.initialized=true;}
      }else{m.targetOwner=null;m.targetValues=null;m.objectiveOwner=null;m.objectiveValues=null;}
    }

    this.hazardActor.state=state.phase==='combat'?(objective?.phase||'idle'):'idle';this.hazardActor.attack=objective?.attack;if(this.hazardActor.attack)this.warning(this.hazardActor);else {const w=this.warningGroups.get('objective-hazard');if(w)this.removeWarning('objective-hazard');}
    if(!warningsPruned&&this.warningList)for(let wi=this.warningList.length-1;wi>=0;wi--){const w=this.warningList[wi];this.pruneWarning(w,w.id);}if(state.phase==='camp'&&this.sourceIds.size)this.sourceIds.clear(); // Keep the bounded, owner-free warning pool and its compiled programs reusable across expeditions.
    for(let bi=0;bi<(state.projectiles?.length||0);bi++){const b=state.projectiles[bi];const id=b.id;let obj=this.projectileGroups.get(id);if(!obj){obj=ownTransforms(new THREE.Mesh(this.boltGeometry,this.boltMaterial));obj.name='physical-crossbow-bolt';this.scene.add(obj);this.projectileGroups.set(id,obj);obj.userData.id=id;this.projectileList.push(obj);}obj.userData.stamp=stamp;const position=obj.position.values,rotation=obj.rotation.values;position[0]=finite(b.x);position[1]=.68;position[2]=finite(b.z);rotation[0]=Math.PI/2;rotation[1]=0;rotation[2]=-finite(b.angle);writeEulerQuaternion(rotation,obj.quaternion.values);}
    for(let i=this.projectileList.length-1;i>=0;i--){const obj=this.projectileList[i];this.pruneProjectile(obj,obj.userData.id);}
    let sparkCount=0;const effects=state.effects;
    for(let ei=Math.max(0,(effects?.length||0)-28);ei<(effects?.length||0);ei++){const e=effects[ei];const id=e.id;let record=this.effectGroups.get(id);if(!record)record=this.createEffectRecord(e,shakeEnabled);record.stamp=stamp;readSparkAge(e,record,this.motionWork);
      if(settings.flash!==false)for(let i=0;i<7;i++){const d=this.sparkDummy,work=this.motionWork;
        writeSparkPose(e,d.position.values,d.scale.values,work,i);setEuler(d,work,11);updateActorMatrices(this.sparkNodes);
        const target=this.sparkBatch.instanceMatrix.array,source=d.matrix.elements,at=sparkCount++*16;for(let k=0;k<16;k++)target[at+k]=source[k];
      }
    }
    for(let i=this.effectList.length-1;i>=0;i--){const record=this.effectList[i];this.pruneEffect(record,record.id);}
    this.sparkBatch.count=sparkCount;this.sparkBatch.visible=sparkCount>0;if(sparkCount){uploadRange(this.sparkBatch.instanceMatrix,sparkCount*16);}
  }
  writeObjectiveCoreScale(scale,done){scale[0]=done?.35:1;scale[1]=scale[0];scale[2]=scale[0];}
  updateObjectiveMarkerPose(marker,position,ringScale){
    const t=marker.targetOwner,objective=marker.objectiveOwner,tv=marker.targetValues,ov=marker.objectiveValues;
    position[0]=tv?tv[0]:t.x;position[1]=.06;position[2]=tv?tv[1]:t.z;
    ringScale[0]=objective.kind==='beacons'?.4+.6*(tv?tv[2]:t.progress)/(ov?ov[1]:objective.chargeRequired):.75;
    ringScale[1]=ringScale[0];ringScale[2]=ringScale[0];
  }
  projectMotionPoint(source,at){
    const input=this.motionPoint||(this.motionPoint=new Float64Array(3));
    if(at===0){input[0]=Number.isFinite(source.x)?source.x:0;input[1]=.9;input[2]=Number.isFinite(source.z)?source.z:0;}
    else{const position=source.group.position,values=position.values;input[0]=values?values[0]:position.x;input[1]=source.height*.55;input[2]=values?values[2]:position.z;}
    projectMotionSlots(input,this.projectionWork,at,this.camera.matrixWorldInverse.elements,this.camera.projectionMatrix.elements);
  }

  updateSceneMotion(state,p,settings,clock,shakeEnabled){
    if(typeof clock==='number')this.motionWork[4]=clock;else this.motionWork[4]=clock[4];const dt=this.motionWork[4];
    const playerValues=this.playerActor?.numericOwner===p?this.playerActor.numericValues:numericStorage(p),playerPoint=this.motionPoint||(this.motionPoint=new Float64Array(3));if(playerValues){playerPoint[0]=playerValues[0];playerPoint[2]=playerValues[1];}else{playerPoint[0]=Number.isFinite(p.x)?p.x:0;playerPoint[2]=Number.isFinite(p.z)?p.z:0;}const playerX=playerPoint[0],playerZ=playerPoint[2];
    const focus=this.focus.values,cameraPosition=this.camera.position.values,targetPosition=this.lookTarget.values;const px=Number.isFinite(playerX)?playerX:0,pz=Number.isFinite(playerZ)?playerZ:0,camp=state.phase==='camp',tracking=this.aspect<1?.35:.12,tx=px*tracking,tz=pz*tracking,targetX=camp&&this.aspect>=1?px-3.9:tx< -3.4?-3.4:tx>3.4?3.4:tx,targetZ=camp&&this.aspect>=1?pz-.6:tz< -3.2?-3.2:tz>3.2?3.2:tz;const smooth=settings.reducedMotion?1:1-Math.exp(-dt*5);focus[0]+=(targetX-focus[0])*smooth;focus[2]+=(targetZ-focus[2])*smooth;const zoom=camp&&this.aspect>=1?2.7:this.aspect>=1?1.18:1;const motion=this.motionWork;const cameraZoom=this.cameraZoom||ownTypedNumericFields(this.camera,['zoom']);motion[2]=cameraZoom[0]+(zoom-cameraZoom[0])*smooth;cameraZoom[0]=motion[2];if(motion[0]!==cameraZoom[0]||motion[1]!==this.aspect){this.camera.updateProjectionMatrix();motion[0]=cameraZoom[0];motion[1]=this.aspect;}
    this.updateCameraShake(this.motionWork,shakeEnabled);const shake=this.cameraShake.offset.values;
    const cameraY=cameraPosition[1]+((camp&&this.aspect>=1?14:23)-cameraPosition[1])*smooth;cameraPosition[0]=focus[0]+shake[0];cameraPosition[1]=cameraY;cameraPosition[2]=focus[2]+22+shake[2];targetPosition[0]=focus[0]+shake[0];targetPosition[1]=0;targetPosition[2]=focus[2]+shake[2];lookAtCamera(this.camera,this.lookTarget,this.cameraWork);this.camera.updateMatrixWorld();
    const points=this.projectionWork,input=this.motionPoint||(this.motionPoint=new Float64Array(3)),inverse=this.camera.matrixWorldInverse.elements,projection=this.camera.projectionMatrix.elements;input[0]=px;input[1]=.9;input[2]=pz;projectMotionSlots(input,points,0,inverse,projection);
    for(let oi=0;oi<this.obstacles.length;oi++){const o=this.obstacles[oi],position=o.group.position.values;input[0]=position[0];input[1]=o.height*.55;input[2]=position[2];projectMotionSlots(input,points,3,inverse,projection);const occluded=position[2]>pz-.3&&Math.abs(points[3]-points[0])<.07+o.w/28&&Math.abs(points[4]-points[1])<.09+o.height/20;const alpha=occluded?.24:1;for(let mi=0;mi<o.materials.length;mi++){const m=o.materials[mi],opacity=o.opacitySlots?o.opacitySlots[mi]:null;if(opacity){opacity[0]+=(alpha-opacity[0])*Math.min(1,dt*12);m.opacity=opacity[0];m.depthWrite=opacity[0]>.97;}else{m.opacity+=(alpha-m.opacity)*Math.min(1,dt*12);m.depthWrite=m.opacity>.97;}}}
    const dustCount=this.quality==='low'?10:38;this.dust.count=dustCount;const dustArray=this.dust.instanceMatrix.array,dustMatrix=this.dustDummy.matrix.elements;
    for(let i=0;i<dustCount;i++){const t=settings.reducedMotion?0:this.motionClock[0],d=this.dustDummy,size=.5+(i%4)*.3;
      d.position.values[0]=Math.sin(i*5.31)*10+Math.sin(t*.25+i)*.3;d.position.values[1]=((t*.18+i*.39)%4)+.3;d.position.values[2]=Math.cos(i*8.77)*10;
      motion[11]=i+t*.2;motion[12]=i;motion[13]=i;setEuler(d,motion,11);d.scale.values[0]=size;d.scale.values[1]=size;d.scale.values[2]=size;updateActorMatrices(this.dustNodes);
      for(let k=0;k<16;k++)dustArray[i*16+k]=dustMatrix[k];
    }this.dust.instanceMatrix.version++;
  }
  render(state,dt,cueEnabled) {
    if(state===undefined)state=EMPTY_SETTINGS;if(dt===undefined)dt=1/60; // 第三參數只控制普通提示，不改step或輸入。
    this.warningCue.invalidate(); // 每幀立即丟棄前次receipt，不能跨幀追認。
    if(this.disposed||this.contextLost)return null;
    const work=this.motionWork;writePerformanceStart(work,5);
    this.readRenderDelta(dt);
    return this.renderFrame(state,cueEnabled);
  }
  renderFrame(state,cueEnabled){
    const work=this.motionWork;this.advanceMotionClock();const settings=state.settings||EMPTY_SETTINGS;const shakeEnabled=settings.shake===true&&!settings.reducedMotion&&!state.paused&&positiveRenderDelta(work)&&ACTIVE_PHASES.includes(state.phase);if(settings.quality&&settings.quality!==this.preferredQuality)this.setQuality(settings.quality); // 僅新增公開提示的清除、版位或單教學呈現接線；原玩法流程不變。
    // Camera Euler slots already follow the pinned quaternion convention. Capture
    // one orientation revision before actors, preserving the original frame order.
    if(this.billboardOrientation)captureBillboardOrientation(this.billboardOrientation,this.camera.quaternion.values,this.camera.rotation.values);
    const room=state.room||EMPTY_SETTINGS;if(this.lastRoomObject!==room||this.lastRoomRevision!==(room.revision||0)||this.lastRoomQuality!==this.quality)this.buildRoom(room,state.phase);
    const p=state.player||DEFAULT_PLAYER;let player=this.playerActor&&this.playerActorRevision===this.actorRevision?this.playerActor:this.actors.get('player');if(player&&player.skin!==p.skin){this.removeActor('player');player=null;}if(!player)player=this.createActor('player','guardian',p.skin);this.playerActor=player;this.playerActorRevision=this.actorRevision;this.animateActor(player,p,work,true);if(state.phase==='camp'&&player.presentation.rotation[1]!==-.42){player.presentation.rotation[1]=-.42;writeEulerQuaternion(player.presentation.rotation,player.presentation.quaternion);}
    // Return the outgoing wave before borrowing its replacements. Dead authoritative
    // actors stay until the rules remove them, preserving their death animation.
    const enemies=state.enemies||EMPTY_ARRAY;
    // Check every authoritative id/type each frame, including in-place roster
    // edits. Only membership changes cross the ownership maps or prune warnings.
    const rosterIds=this.rosterIds||(this.rosterIds=[]),rosterTypes=this.rosterTypes||(this.rosterTypes=[]),rosterActors=this.rosterActors||(this.rosterActors=[]);
    let rosterChanged=this.rosterRevision!==this.actorRevision||rosterIds.length!==enemies.length;
    for(let i=0;i<enemies.length;i++){const e=enemies[i];if(typeof e.id!=='number'&&typeof e.id!=='string'||rosterIds[i]!==e.id||rosterTypes[i]!==(ALIASES[e.type]||e.type||'infantry'))rosterChanged=true;}
    if(rosterChanged){
      this.recycleActors(enemies);
      if(this.warningList)for(let wi=this.warningList.length-1;wi>=0;wi--){const w=this.warningList[wi];this.pruneWarning(w,w.id);}
      for(let i=0;i<enemies.length;i++){const e=enemies[i],id=this.sourceId(e.id),type=ALIASES[e.type]||e.type||'infantry';let actor=this.actors.get(id);
        if(actor&&actor.type!==type){this.removeActor(id);actor=null;}if(!actor)actor=this.createActor(id,type);
        rosterIds[i]=e.id;rosterTypes[i]=type;rosterActors[i]=actor;
      }
      rosterIds.length=enemies.length;rosterTypes.length=enemies.length;rosterActors.length=enemies.length;this.rosterRevision=this.actorRevision;
    }
    const stamp=++this.liveStamp|| (this.liveStamp=1);
    for(let i=0;i<enemies.length;i++){const e=enemies[i],actor=rosterActors[i];this.animateActor(actor,e,work);this.warning(e,state.phase==='tutorial'&&enemies.length===1,actor);}
    this.updatePresentation(state,stamp,shakeEnabled,true); // No actor removals since the prune above; hazard is always exempt.
    this.updateSceneMotion(state,p,settings,work,shakeEnabled);
    this.updateActorBatches();const cueRecord=state.phase==='tutorial'&&state.enemies?.length===1?rosterActors[0].warningRecord:null; // 僅單教學警示，ID不離開view。
    return this.submitFrame(cueRecord,cueEnabled);
  }
  submitFrame(cueRecord,cueEnabled){
    const cueToken=this.warningCue.begin(cueRecord,cueEnabled);let cue=null; // token只涵蓋下一個主render呼叫。
    try{this.renderer.render(this.scene,this.camera);if(cueToken){if(this.healthRevision!==this.actorRevision){for(let i=0;i<this.actorList.length;i++)this.healthBacks[i]=this.actorList[i].health.children[0];this.healthBacks.length=this.actorList.length;this.healthRevision=this.actorRevision;}cue=this.warningCue.finish(cueToken,this.healthBacks);}}finally{this.warningCue.invalidate();} // renderer錯誤照原路拋出，只有helper計算降級。
    this.recordRenderTiming();return cue; // 返回只讀呈現候選，非GPU像素證明。
  }
  readRenderDelta(dt){if(this.frameClock&&dt===this.frameClock)this.motionWork[3]=dt[8];else this.motionWork[3]=finite(dt,1/60);}
  advanceMotionClock(){const work=this.motionWork;work[4]=work[3]<=0?0:work[3]>.1?.1:work[3];this.motionClock[0]+=work[4];}

  recordRenderTiming(){const work=this.motionWork;writeRenderElapsed(work,this.renderTimes,this.motionWords);this.frames.pushFrom(work,3,1000);this.frameCount++;}

  recordFrame(ms,index){if(index===undefined)index=-1;if(this.budget.record(ms,index))this.resize();}
  resize(){ // 只去除重複畫布尺寸提交，不改原清cue或投影。
    this.warningCue?.invalidate();this.options.onCueClear?.();if(this.disposed)return; // 原失效與生命週期順序保持。
    const bounds=this.canvas.getBoundingClientRect();const w=Math.max(1,Math.floor(bounds.width||this.canvas.clientWidth||640)),h=Math.max(1,Math.floor(bounds.height||this.canvas.clientHeight||360));this.resizeViewport(w,h);
  }
  resizeViewport(w,h){
    this.aspect=w/h; // Same projection and pixel budget for measured and startup capture sizes.
    const ceiling=this.quality==='low'?960:1600;
    const ratio=Math.min(globalThis.devicePixelRatio||1,this.quality==='low'?1:1.5,ceiling/w)*this.budget.scale,prior=this.appliedViewport; // 與原品質像素上限完全相同。
    const changed=!prior||prior.w!==w||prior.h!==h||prior.ratio!==ratio||this.canvas.width!==Math.floor(w*ratio)||this.canvas.height!==Math.floor(h*ratio); // 不只信快取，外部尺寸改動仍需修復。
    if(changed)this.renderer.setDrawingBufferSize(w,h,ratio); // 固定Three一次更新logicalsize、ratio、canvas與viewport，原兩路亦皆不寫CSSstyle。
    const half=this.aspect<1?8.7/this.aspect:12;this.camera.left=-half*this.aspect;this.camera.right=half*this.aspect;this.camera.top=half;this.camera.bottom=-half;if(this.motionWork[0]!==this.camera.zoom||this.motionWork[1]!==this.aspect){this.camera.updateProjectionMatrix();this.motionWork[0]=this.camera.zoom;this.motionWork[1]=this.aspect;} // Projection changes only with zoom/aspect; tracking still updates world matrices.
    if(changed)this.appliedViewport={w,h,ratio}; // 包含投影在內全部成功才記；錯誤照拋，無假成功。
  } // 下一次合法resize可再嘗試，不保證瀏覽器或GPU已完成繪圖。
  screenToGround(clientX,clientY){const b=this.canvas.getBoundingClientRect();const mouse=new THREE.Vector2((clientX-b.left)/Math.max(1,b.width)*2-1,-(clientY-b.top)/Math.max(1,b.height)*2+1);this.raycaster.setFromCamera(mouse,this.camera);const hit=new THREE.Vector3();if(this.raycaster.ray.intersectPlane(this.ground,hit))return{x:hit.x,z:hit.z};return{x:0,z:0};}
  setQuality(quality){ // 首次與真正品質改變才套既有陰影與LOD。
    if(this.disposed)return;this.preferredQuality=quality;const next=quality==='low'||quality==='auto'&&this.softwareRenderer?'low':'high';if(this.appliedQuality===next)return; // 初次sentinel未設，不會漏套constructor已有的quality。
    this.appliedQuality=undefined;this.quality=next;this.renderer.shadowMap.enabled=this.quality==='high';this.sun.castShadow=this.quality==='high';this.sun.shadow.mapSize.set(this.quality==='high'?1024:512,this.quality==='high'?1024:512); // 開始轉換先失效舊成功marker，避免半途throw後請求舊品質被誤略；陰影值不變。
    for(const lod of this.colonnades||[]){lod.autoUpdate=this.quality!=='low';lod.levels.forEach((l,i)=>l.object.visible=this.quality==='low'?i===1:i===0);} // 保原兩級遠景可見性。
    this.resize();this.appliedQuality=next; // resize與投影全成功才記；throw後只允下次合法setQuality重試，不聲稱render會自動重入。
  } // 不重建房間、不改畫面動畫或simulation。
  metrics(){
    const frameStats=this.frames.summary(),submitStats=this.renderTimes.summary();let instances=0,activeBones=0;this.scene.traverse(node=>{if(node.isInstancedMesh&&node.visible)instances++;});for(let i=0;i<this.actorList.length;i++)activeBones+=this.actorList[i].boneCount;
    const textureBytes=this.kit.shared.textures.reduce((n,t)=>n+(t.image?.width||0)*(t.image?.height||0)*4*(t.generateMipmaps?4/3:1),0),shadow=this.sun.shadow.map;
    return{engine:'three@0.180.0',kitVersion:KIT_VERSION,quality:this.quality,frameSamples:this.frames.length,frameP95Ms:frameStats.p95===null?null:Number(frameStats.p95.toFixed(2)),frameAvgMs:frameStats.length?Number(frameStats.mean.toFixed(2)):null,renderScale:this.budget.scale,softwareRenderer:this.softwareRenderer,renderSubmitP95Ms:submitStats.p95===null?null:Number(submitStats.p95.toFixed(2)),drawCalls:this.renderer.info.render.calls,triangles:this.renderer.info.render.triangles,geometries:this.renderer.info.memory.geometries,textures:this.renderer.info.memory.textures,textureMemoryBytes:Math.round(textureBytes),renderTargetColorMemoryBytes:shadow?shadow.width*shadow.height*4:0,memoryIsEstimate:true,activeRigs:this.actors.size,activeBones,pointLights:1,directionalLights:2,shadowMaps:this.quality==='high'?1:0,shadowResolution:this.quality==='high'?1024:0,transparentEffects:this.effectGroups.size,warningTemplates:this.warningGeometryCache.size,pooledWarnings:[...this.warningGeometryCache.values()].reduce((n,e)=>n+e.pool.length,0),instancedMeshes:instances,contextLost:!!this.contextLost,drawingBuffer:[this.canvas.width,this.canvas.height],rendererInfo:this.renderer.getContext().getParameter(this.renderer.getContext().RENDERER)};
  }
  dispose(){this.warningCue.invalidate();this.options.onCueClear?.();if(this.disposed)return;this.disposed=true;this.resizeObserver?.disconnect();this.canvas.removeEventListener('webglcontextlost',this.onContextLost);this.canvas.removeEventListener('webglcontextrestored',this.onContextRestored);for(const id of [...this.actors.keys()])this.removeActor(id);for(const w of this.warningGroups.values())this.disposeWarning(w);this.warningGroups.clear();this.clearWarningGeometryCache();for(const o of this.obstacles)for(const m of o.materials)m.dispose();this.scene.traverse(n=>{if(n.isInstancedMesh)n.dispose();});this.extraGeometries.forEach(g=>g.dispose());this.extraMaterials.forEach(m=>m.dispose());this.staticRoot.userData.bakedGeometry?.dispose();this.decorationRoot.userData.bakedGeometry?.dispose();for(const parts of this.actorGeometryCache.values())parts.forEach(p=>p.geometry.dispose());this.rigidStream?.dispose();this.kit.dispose();this.scene.clear();this.renderer.dispose();this.actorPool.clear();this.sourceIds.clear();this.warningList.length=0;this.projectileList.length=0;this.effectList.length=0;this.projectileGroups.clear();this.effectGroups.clear();this.healthBacks.length=0;this.rosterIds.length=0;this.rosterTypes.length=0;this.rosterActors.length=0;} // 僅新增公開提示的清除、版位或單教學呈現接線；原玩法流程不變。
}

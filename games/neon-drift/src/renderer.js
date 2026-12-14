export const RENDER_VALUE=Object.freeze({sceneUpdateMs:4,submitMs:5,gpuPollMs:15});
import {readClock} from './clock.js';
import {writeEulerRotation,prepareVehicleMatrices,writeGhostMatrices} from './transform.js';
import {getRaceNumericView,getGhostNumericView,getGhostVehicleId,GHOST_VALUE as G,RACE_VALUE as N} from './physics.js';
import {createAutoQuality,TIERS,WINDOW_FRAMES,POLICY} from './quality.js';
import {resolveTrackTheme,DISTRICT_LOD} from './presentation.js'; // 資料主題與資產配方共用契約，原場景佈局不變。
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EDGE_SHADER as FXAAShader } from './edge-shader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { TRACKS, COLORS, sampleTrack,sampleTrackInto,sampleTrackBufferAt,TRACK_SAMPLE as T } from './content.js';
import { makeVehicle, VEHICLE_SPECS } from '../../../assets/games/neon-drift/sources/models.js';

const PALETTE={mint:0x21e6ce,cyan:0x26dff4,coral:0xff5677,red:0xff5677,violet:0xa283ff,purple:0xa283ff,gold:0xffc45b,yellow:0xffc45b,white:0xe5edf5,blue:0x409dff,orange:0xff8e4b};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const temp=new THREE.Object3D();

// With +Y up / +Z forward, chase-view screen-right is the road's negative
// lateral axis. The chevron tip is placed toward the actual heading change;
// the camera projection then agrees with the approaching driver's view.
export function roadChevronDirection(curvature){const turn=Math.sign(curvature)||1;return {outside:-turn,upperRotation:turn*.65,lowerRotation:-turn*.65};}
export function ghostVehicleId(pose){return getGhostVehicleId(pose);}

// One deterministic atlas set per renderer. Track changes only replace geometry.
function makeSurfaceMaps(){
  let seed=7351;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const maps={},inventory=[];
  function canvas(name,w,h,paint,linear=false,tile=false){
    const image=document.createElement('canvas');image.width=w;image.height=h;
    const ctx=image.getContext('2d');paint(ctx,w,h);
    const texture=new THREE.CanvasTexture(image);texture.name=name;
    if(!linear)texture.colorSpace=THREE.SRGBColorSpace;
    if(tile)texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    let bytes=0;
    for(let x=w,y=h;;x=Math.max(1,x>>1),y=Math.max(1,y>>1)){
      bytes+=4*x*y;if(x===1&&y===1)break;
    }
    inventory.push({name,size:[w,h],bytes});maps[name]=texture;
  }
  function grit(c,w,h,amount){
    const pixels=c.getImageData(0,0,w,h),data=pixels.data;
    for(let i=0;i<data.length;i+=4){
      const delta=(random()-.5)*amount;
      data[i]+=delta;data[i+1]+=delta;data[i+2]+=delta;
    }
    c.putImageData(pixels,0,0);
  }
  function paving(c,w,h,paint){
    c.fillStyle='#37394a';c.fillRect(0,0,w,h);
    for(let i=0;i<3000;i++){
      c.fillStyle=random()<.5?'#090d1b12':'#c1a2bc0b';
      c.fillRect(random()*w,random()*h,1+random()*38,1+random()*6);
    }
    for(const x of [.18,.31,.69,.82]){
      const g=c.createLinearGradient(w*x-54,0,w*x+54,0);
      g.addColorStop(0,'#08081100');g.addColorStop(.5,'#08081177');g.addColorStop(1,'#08081100');
      c.fillStyle=g;c.fillRect(x*w-54,0,108,h);
    }
    if(paint){
      c.fillStyle='#afbfca';for(const x of [25,w-35])c.fillRect(x,0,10,h);
      c.fillStyle='#8f9dad';for(let y=70;y<h;y+=512)c.fillRect(w/2-6,y,12,171);
      for(let i=0;i<12500;i++){
        c.fillStyle='#22233599';c.fillRect(random()*w,random()*h,1+random()*7,1+random()*4);
      }
    }
    grit(c,w,h,48);
  }
  canvas('asphalt',1024,1024,(c,w,h)=>paving(c,w,h,true),false,true);
  canvas('service',512,512,(c,w,h)=>paving(c,w,h,false),false,true);
  canvas('rain',512,512,(c,w,h)=>{
    c.fillStyle='#bbbbbb';c.fillRect(0,0,w,h);
    for(let i=0;i<9000;i++){
      c.fillStyle=random()<.5?'#0a0a0a28':'#ffffff35';
      c.fillRect(random()*w,random()*h,random()*42,random()*4);
    }
    grit(c,w,h,92);
  },true,true);
  canvas('concrete',256,256,(c,w,h)=>{
    c.fillStyle='#c3c7d5';c.fillRect(0,0,w,h);
    c.fillStyle='#454759';for(let i=0;i<w;i+=64)c.fillRect(i,0,2,h);
    c.fillRect(0,0,w,6);c.fillRect(0,244,w,12);grit(c,w,h,60);
  },false,true);
  canvas('facade',512,512,(c,w,h)=>{
    c.fillStyle='#070a14';c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=64){
      const warmth=random();
      for(let x=0;x<w;x+=32){
        c.fillStyle='#191e2a';c.fillRect(x,y,31,60);
        c.fillStyle='#0a1020';c.fillRect(x+2,y+6,28,39);
        const lit=random()<.32;
        c.fillStyle=lit?(warmth>.68?'#ffd597':warmth>.27?'#89deff':'#f69fc6'):'#34496a';
        c.globalAlpha=lit?.24+random()*.74:.38+random()*.35;
        c.fillRect(x+4,y+9,24,30);c.globalAlpha=1;
        c.fillStyle='#070d2088';c.fillRect(x+15,y+9,2,30);
        c.fillRect(x+4,y+9,24,Math.floor(random()*16));
        c.fillStyle='#7783a142';c.fillRect(x,y+48,32,2);
      }
    }
  },false,true);
  canvas('dock',256,128,(c,w,h)=>{
    c.fillStyle='#85899b';c.fillRect(0,0,w,h);
    for(let x=4;x<w;x+=14){
      c.fillStyle='#343444';c.fillRect(x,4,4,h-8);
      c.fillStyle='#b3bdd5';c.fillRect(x+4,4,2,h-8);
    }
    c.lineWidth=7;c.strokeStyle='#303040';c.strokeRect(2,2,w-4,h-4);
    c.fillStyle='#fff';c.font='italic 900 38px sans-serif';c.fillText('N / D',21,53);
    grit(c,w,h,32);
  });
  canvas('ripples',512,512,(c,w,h)=>{
    c.fillStyle='#16142c';c.fillRect(0,0,w,h);
    for(let i=0;i<14000;i++){
      const x=random()*512,y=random()*512;
      c.fillStyle=x<160?'#417eca':x>340?'#e35393':'#505387';
      c.globalAlpha=.3*random()*(.52+.48*Math.cos(.044*x+Math.sin(y*.05)));
      c.fillRect(x,y,random()*24,1+random()*2);
    }
  },false,true);
  maps.ripples.repeat.set(14,18);
  canvas('marquee',512,128,(c,w,h)=>{
    c.fillStyle='#03030c';c.fillRect(0,0,w,h);
    c.strokeStyle='#ec4087';c.lineWidth=5;c.strokeRect(7,7,w-14,h-14);
    c.fillStyle='#ff7caa';c.font='italic 900 72px sans-serif';c.textAlign='center';
    c.fillText('N / D   24H',256,90,462);
  });
  function radial(c,stops){
    const g=c.createRadialGradient(128,128,0,128,128,128);
    for(const [p,a] of stops)g.addColorStop(p,'rgba(255,255,255,'+a+')');
    c.fillStyle=g;c.fillRect(0,0,256,256);
  }
  canvas('halo',256,256,c=>radial(c,[[0,1],[.14,.62],[.45,.18],[1,0]]));
  canvas('shadow',256,256,c=>radial(c,[[0,1],[.46,.96],[.72,.45],[1,0]]));
  canvas('streak',256,256,c=>{
    radial(c,[[0,.95],[.4,.48],[1,0]]);c.globalCompositeOperation='destination-out';
    for(let i=0;i<450;i++){c.fillStyle='rgba(0,0,0,'+random()*.9+')';c.fillRect(random()*256-35,random()*256,85,1+random()*3);}
  });
  canvas('beam',256,256,c=>{
    for(let y=0;y<256;y++){
      const r=12+y*.44,g=c.createLinearGradient(128-r,0,128+r,0);
      g.addColorStop(0,'#ffffff00');g.addColorStop(.5,'#ffffff');g.addColorStop(1,'#ffffff00');
      c.globalAlpha=(1-y/256)**2;c.fillStyle=g;c.fillRect(0,y,256,1);
    }
  });
  // Equirectangular miniature skyline with long luminous panels for body reflections.
  canvas('horizon',512,256,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h);
    for(const [p,color] of [[0,'#222553'],[.32,'#617cc2'],[.48,'#f1a4cd'],[.53,'#30364b'],[1,'#080c24']])sky.addColorStop(p,color);
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=16){
      const y=80+random()*43;c.fillStyle='#101632';c.fillRect(x,y,15,142-y);
      c.fillStyle=random()<.5?'#ff4086':'#49faff';c.fillRect(x,y,14,3);
      for(let j=y+7;j<132;j+=6)c.fillRect(x+3,j,8,1);
    }
    c.fillStyle='#d8faff';for(let x=0;x<w;x+=128)c.fillRect(x,48,72,10);
  });
  return {maps,inventory,bytes:inventory.reduce((sum,t)=>sum+t.bytes,0)};
}

export function createRenderer(canvas,initialOptions={}){
  const autoQuality=createAutoQuality();
  let options={quality:'auto',speedFov:true,reducedMotion:false,...initialOptions};
  const renderer=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
  renderer.info.autoReset=false;
  const edgeTarget=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true});edgeTarget.texture.colorSpace=THREE.SRGBColorSpace;
  const edgeMaterial=new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.clone(FXAAShader.uniforms),vertexShader:FXAAShader.vertexShader,fragmentShader:FXAAShader.fragmentShader.replace('#include <colorspace_fragment>',`
    gl_FragColor.rgb *= 1.-.36*dot(vUv-.5,vUv-.5);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>`),depthTest:false,depthWrite:false});
  edgeMaterial.uniforms.tDiffuse.value=edgeTarget.texture;
  const edgeScene=new THREE.Scene(),edgeCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const edgeQuad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),edgeMaterial);edgeScene.add(edgeQuad);
  const gl=renderer.getContext();
  const adapterInfo=gl.getExtension('WEBGL_debug_renderer_info');const adapter=adapterInfo?gl.getParameter(adapterInfo.UNMASKED_RENDERER_WEBGL):null;
  const software=new URLSearchParams(location.search).get('software')==='1'||/swiftshader|llvmpipe|software/i.test(adapter||'');
  const profilingEnabled=initialOptions.profilingEnabled===true,diagnosticsEnabled=profilingEnabled||initialOptions.diagnosticsEnabled===true;
  const gpuTimer=profilingEnabled?gl.getExtension('EXT_disjoint_timer_query_webgl2'):null;
  const gpuMsSamples=[],gpuSamples=[],gpuQueries=[],gpuSampleLimit=5000;
  let renderedFrames=0,gpuSampleTotal=0,gpuPollCount=0,gpuDisjointCount=0;
  const cpuSampleLimit=profilingEnabled?6000:0,cpuSamples=Array.from({length:cpuSampleLimit},()=>({}));
  const cpuSegments=['renderer','gpuPoll','sceneUpdate','submit'],cpuFields={renderer:'rendererMs',gpuPoll:'gpuPollMs',sceneUpdate:'sceneUpdateMs',submit:'submitMs'},timingPhases=['menu','running','paused','result','unknown'];
  const makeCpuTotals=()=>Object.fromEntries(cpuSegments.map(key=>[key,{count:0,totalMs:0,maxMs:null,lastMs:null}]));
  const addCpuMetric=(metric,ms)=>{metric.count++;metric.totalMs+=ms;metric.maxMs=Math.max(metric.maxMs??0,ms);metric.lastMs=ms;};
  let cpuTotals=makeCpuTotals(),cpuByPhase={},cpuSampleCount=0,cpuSampleCursor=0,timingEpoch=0,timingResetReason='created',timingPhase='unknown',epochQuality=quality(),discardedEpochCount=0;
  let timingFrozenAt=null,capturePhase='unknown',captureThroughRenderSeq=0,ignoredRenderCount=0;
  const captureDetails=()=>({captureFrozen:timingFrozenAt!==null,freezeReason:timingFrozenAt?.reason??null,freezeRenderSeq:timingFrozenAt?.renderSeq??null,freezeHostFrameSeq:timingFrozenAt?.hostFrameSeq??null,freezeElapsed:timingFrozenAt?.raceElapsed??null,freezeCountdown:timingFrozenAt?.countdown??null,capturePhase,captureThroughRenderSeq,ignoredRenderCount});
  function resetGpuTiming(){for(const entry of gpuQueries)gl.deleteQuery(entry.query);gpuQueries.length=0;gpuMsSamples.length=0;gpuSamples.length=0;gpuSampleTotal=0;gpuPollCount=0;gpuDisjointCount=0;}
  function resetRenderTiming(reason){
    if(reason==='setRace')discardedEpochCount=0;else if(reason==='quality-change')discardedEpochCount++;
    resetGpuTiming();renderedFrames=0;renderNumbers[5]=renderNumbers[6]=NaN;
    timingEpoch++;timingResetReason=reason;timingPhase='unknown';epochQuality=quality();cpuSampleCount=0;cpuSampleCursor=0;cpuTotals=makeCpuTotals();cpuByPhase={};
    timingFrozenAt=null;capturePhase='unknown';captureThroughRenderSeq=0;ignoredRenderCount=0;
  }
  function recordCpuTiming(renderSeq,hostFrameSeq,phase,raceElapsed,countdown,start,sceneUpdateMs,gpuPollMs,submitMs){
    // Fixed slots are reused: no shift(), array copy or diagnostic snapshot in the frame path.
    const sample=cpuSamples[cpuSampleCursor];
    sample.renderSeq=renderSeq;sample.hostFrameSeq=hostFrameSeq;sample.phase=phase;sample.raceElapsed=raceElapsed;sample.countdown=countdown;
    sample.sceneUpdateMs=sceneUpdateMs;sample.gpuPollMs=gpuPollMs;sample.submitMs=submitMs;
    capturePhase=phase;captureThroughRenderSeq=renderSeq;
    cpuSampleCursor=(cpuSampleCursor+1)%cpuSampleLimit;cpuSampleCount=Math.min(cpuSampleCount+1,cpuSampleLimit);
    const phaseTotals=cpuByPhase[phase]??(cpuByPhase[phase]=makeCpuTotals());
    sample.rendererMs=performance.now()-start;
    for(const key of cpuSegments){const ms=sample[cpuFields[key]];addCpuMetric(cpuTotals[key],ms);addCpuMetric(phaseTotals[key],ms);}
  }
  const omittedSamples=retainedCount=>({omitted:true,retainedCount,note:'完整資料保留於診斷匯出檔'});
  function cpuTimingSnapshot(includeSamples=true){
    if(!profilingEnabled)return {profilingEnabled:false,omitted:true,note:'Detailed CPU samples disabled; enable ?profile=1.'};
    const copyTotals=totals=>Object.fromEntries(cpuSegments.map(key=>[key,{...totals[key]}]));
    return {epoch:timingEpoch,resetReason:timingResetReason,epochQuality,discardedEpochCount,...captureDetails(),capturePartial:discardedEpochCount>0||cpuTotals.renderer.count>cpuSampleCount,phase:timingPhase,renderCount:renderedFrames,recordedCount:cpuTotals.renderer.count,sampleLimit:cpuSampleLimit,retainedCount:cpuSampleCount,overwrittenCount:Math.max(0,cpuTotals.renderer.count-cpuSampleCount),
      sampling:'Every render before the first result-phase render; latest 6000 samples in chronological order. Counts/totals/max cover that capture, including paused/menu renders. Result and later renders are ignored until timing reset; filter samples or byPhase for gameplay.',
      scope:'Synchronous CPU wall ms, not GPU time. renderer includes scene update, GPU query lifecycle and submit; excludes final metric aggregation, stats snapshots, async GLTF callbacks and setRace/buildWorld.',
      resetPolicy:'setRace clears discardedEpochCount; each quality-change reset increments it. Both unfreeze capture. Only the current epoch is retained; overwritten samples remain partial after freezing. First result phase freezes without copying samples. renderCount/phase stay live; captureThroughRenderSeq/capturePhase mark the evidence boundary. renderSeq is epoch-local; hostFrameSeq comes from the caller.',
      totals:copyTotals(cpuTotals),byPhase:Object.fromEntries(Object.entries(cpuByPhase).map(([phase,totals])=>[phase,copyTotals(totals)])),
      samples:includeSamples?Array.from({length:cpuSampleCount},(_,i)=>({...cpuSamples[(cpuSampleCursor-cpuSampleCount+i+cpuSampleLimit)%cpuSampleLimit]})):omittedSamples(cpuSampleCount)};
  }
  function pollGpuTiming(renderSeq){
    // Only one timer is issued every 60 renders. An empty queue needs no WebGL
    // state read; getParameter/getQueryParameter may cross the driver boundary.
    if(!gpuTimer||gpuQueries.length===0)return;
    gpuPollCount++;if(gl.isContextLost())return;
    const disjoint=gl.getParameter(gpuTimer.GPU_DISJOINT_EXT);
    for(let i=gpuQueries.length-1;i>=0;i--){const entry=gpuQueries[i],q=entry.query;if(!disjoint&&!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))continue;
      if(!disjoint){const nanoseconds=gl.getQueryParameter(q,gl.QUERY_RESULT);const milliseconds=nanoseconds/1e6;if(Number.isFinite(milliseconds)&&milliseconds>=0){gpuMsSamples.push(milliseconds);gpuSamples.push({renderSeq:entry.renderSeq,hostFrameSeq:entry.hostFrameSeq,phase:entry.phase,raceElapsed:entry.raceElapsed,countdown:entry.countdown,gpuMs:milliseconds,polledAtRenderSeq:renderSeq});gpuSampleTotal++;if(gpuMsSamples.length>gpuSampleLimit){gpuMsSamples.shift();gpuSamples.shift();}}}
      gl.deleteQuery(q);gpuQueries.splice(i,1);
    }
    // Clock disjoint makes all timings from this interval unreliable; discard them.
    if(disjoint){gpuMsSamples.length=0;gpuSamples.length=0;gpuSampleTotal=0;gpuDisjointCount++;}
  }
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;
  const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x282544,.00465);
  const camera=new THREE.PerspectiveCamera(61,1,.15,650);
  const {maps,inventory,bytes}=makeSurfaceMaps();
  maps.asphalt.anisotropy=maps.rain.anisotropy=software?1:4;
  let environment;
  function regenerateEnvironment(){
    const generator=new THREE.PMREMGenerator(renderer);
    environment?.dispose();
    environment=generator.fromEquirectangular(maps.horizon);
    scene.environment=environment.texture;scene.environmentIntensity=.44;
    generator.dispose();
  }
  regenerateEnvironment();
  canvas.addEventListener('webglcontextrestored',regenerateEnvironment);
  const sky=new THREE.Group();scene.add(sky);
  const dome=new THREE.Mesh(new THREE.SphereGeometry(520,48,40),new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,
    vertexShader:`varying float elevation;
      void main(){elevation=position.y/520.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying float elevation;
      void main(){
        vec3 base=mix(vec3(.069,.038,.113),vec3(.007,.015,.055),smoothstep(-.02,.23,elevation));
        gl_FragColor=vec4(base*mix(1.,.18,smoothstep(.13,.55,elevation)),1.);
        #include <colorspace_fragment>
      }`
  }));
  dome.renderOrder=10;sky.add(dome);
  const starPositions=[];
  for(let i=0;i<1400;i++){
    const a=i*2.39996323,y=.04+.75*((i*73)%1401)/1401,r=Math.sqrt(1-y*y);
    starPositions.push(Math.sin(a)*r*460,y*460,Math.cos(a)*r*460);
  }
  const stars=new THREE.BufferGeometry();stars.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));
  const starField=new THREE.Points(stars,new THREE.PointsMaterial({size:1.45,sizeAttenuation:false,color:0x8a98d6,fog:false}));
  starField.renderOrder=11;sky.add(starField);
  function glow(parent,x,y,z,w,h,color,opacity,texture=maps.halo){
    const material=new THREE.SpriteMaterial({map:texture,color,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
    const sprite=new THREE.Sprite(material);sprite.scale.set(w,h,1);sprite.position.set(x,y,z);parent.add(sprite);return sprite;
  }
  const orb=new THREE.Mesh(new THREE.SphereGeometry(14,40,24),new THREE.MeshBasicMaterial({color:0xffefd6,fog:false}));
  orb.position.set(396,67,-112);sky.add(orb);glow(sky,396,67,-112,145,145,0xffadce,.6);
  scene.add(new THREE.HemisphereLight(0xa4bdff,0x634369,1.18));
  const moon=new THREE.DirectionalLight(0xc3ddff,1.82);moon.position.set(-90,150,70);scene.add(moon);
  const warm=new THREE.DirectionalLight(0xff538a,1.45);warm.position.set(80,29,-40);scene.add(warm);
  const world=new THREE.Group();world.name='race-environment';scene.add(world);
  const carAnchor=new THREE.Group();scene.add(carAnchor);
  const ghostAnchor=new THREE.Group();ghostAnchor.matrix.elements=Float64Array.from(ghostAnchor.matrix.elements);scene.add(ghostAnchor);ghostAnchor.visible=false;
  const headlight=new THREE.SpotLight(0xa4e4ff,55,48,Math.PI*.19,.6,1.2);headlight.position.set(0,1.3,1.7);headlight.target.position.set(0,.1,20);carAnchor.add(headlight,headlight.target);
  const carLight=new THREE.PointLight(0x14ddd1,1.65,7,2);carLight.position.set(0,.55,0);carAnchor.add(carLight);
  if(software){headlight.visible=false;carLight.visible=false;}
  const contactShadow=new THREE.Group();contactShadow.name='soft-vehicle-contact-shadow';carAnchor.add(contactShadow);carAnchor.matrix.elements=Float64Array.from(carAnchor.matrix.elements);contactShadow.matrix.elements=Float64Array.from(contactShadow.matrix.elements);
  function groundCard(map,w,d,x,y,z,color,opacity,additive=true){
    const material=new THREE.MeshBasicMaterial({map,color,transparent:true,opacity,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending});
    const card=new THREE.Mesh(new THREE.PlaneGeometry(w,d),material);
    card.rotation.x=-Math.PI/2;card.position.set(x,y,z);contactShadow.add(card);return card;
  }
  const shade=groundCard(maps.shadow,3.45,6.15,0,.018,0,0x01020a,.92,false);
  shade.renderOrder=1;
  const wash=groundCard(maps.halo,4.8,6.2,0,.024,0,0x29cdaa,.14);wash.renderOrder=2;
  const tireShadows=[];
  for(const side of [-1,1])for(const wheel of [-1,1]){
    const patch=groundCard(maps.shadow,.96,1.24,side*.91,.022,wheel*1.32,0x01030a,.94,false);
    patch.renderOrder=3;tireShadows.push(patch);
  }
  const beams=[];
  for(const side of [-1,1]){
    const beam=groundCard(maps.beam,3.7,7,side*.54,.61,5.5,0x98dfff,.22);
    beam.rotation.x=-Math.PI/2+.082;beam.material.side=THREE.DoubleSide;
    const front=glow(contactShadow,side*.54,.61,2.15,2.25,.85,0x98edff,.64);
    const rear=glow(contactShadow,side*.53,.68,-2.15,1.8,.69,0xff164a,.84);
    const spill=groundCard(maps.halo,1.42,3.85,side*.55,.033,-2.28,0xff1043,.24);
    beams.push({beam,front,rear,spill});
  }
  groundCard(maps.halo,8.6,15,0,.042,8,0x9bcfff,software?.29:.18);
  let carModel=null,ghostModel=null,track=null,lastRace=0,cameraReady=false,currentColor=0x21e6ce,currentDecal='stripes';
  let ghostGeneration=0,ghostCarId=null,ghostCarAsset=null;
  const callbacks=new Float64Array(WINDOW_FRAMES),lastWindow=new Float64Array(7);
  let slowFrames=0;
  const costs=new Float64Array(WINDOW_FRAMES);let costIndex=0,costCalls=0,costTriangles=0;
  const desired=new THREE.Vector3(),desiredTarget=new THREE.Vector3(),right=new THREE.Vector3(),forwardVector=new THREE.Vector3(),cameraRight=new THREE.Vector3(),cameraTarget=new THREE.Vector3();
  const renderNumbers=new Float64Array(24);renderNumbers[1]=-1;renderNumbers[5]=renderNumbers[6]=NaN;
  const aheadSample=new Float64Array(8),behindSample=new Float64Array(8),centerSample=new Float64Array(8),previewSample={},previewState={x:0,y:0,z:0,heading:0,pitch:0,s:36,speed:0,steer:0,yaw:0,velocityYaw:0,drifting:false,preview:true};
  // Two fixed-size point batches. Age drives screen radius and opacity on the GPU.
  function plume(count,sparks){
    const geometry=new THREE.BufferGeometry(),xyz=new Float32Array(count*3),life=new Float32Array(count);
    geometry.setAttribute('position',new THREE.BufferAttribute(xyz,3));
    geometry.setAttribute('life',new THREE.BufferAttribute(life,1));
    const material=new THREE.PointsMaterial({map:maps.halo,color:sparks?0xffa336:0xc5c8ed,size:sparks?.23:2.75,
      transparent:true,opacity:sparks?1:.17,depthWrite:false,blending:sparks?THREE.AdditiveBlending:THREE.NormalBlending});
    material.onBeforeCompile=shader=>{
      shader.vertexShader='attribute float life; varying float fade;\n'+shader.vertexShader.replace('gl_PointSize = size;',
        'fade=life;gl_PointSize=size*'+(sparks?'(.5+life)':'(1.45-life)')+';');
      shader.fragmentShader='varying float fade;\n'+shader.fragmentShader.replace('#include <map_particle_fragment>',
        '#include <map_particle_fragment>\n diffuseColor.a *= fade;');
    };
    material.customProgramCacheKey=()=>sparks?'sparks':'smoke';
    const points=new THREE.Points(geometry,material);points.frustumCulled=false;scene.add(points);
    // Previous xyz, fractional particle credit, circular cursor.
    return {points,count,xyz,life,sparks,trail:new Float64Array(5),continuing:false};
  }
  const smoke=plume(240,false),sparks=plume(64,true);
  function clearTrails(){
    smoke.trail.fill(0);sparks.trail.fill(0);smoke.life.fill(0);sparks.life.fill(0);smoke.continuing=sparks.continuing=false;
  }
  function updateTrail(batch,n,emit){
    const dt=renderNumbers[7];
    const {points,count,xyz,life,sparks,trail}=batch;
    points.visible=!sparks||!options.reducedMotion;
    if(!points.visible){life.fill(0);batch.continuing=false;return;}
    if(emit){
      const sin=Math.sin(n[N.heading]),cos=Math.cos(n[N.heading]);
      const x=n[N.x]-sin*1.3,y=n[N.y],z=n[N.z]-cos*1.3;
      const dx=trail[0]-x,dy=trail[1]-y,dz=trail[2]-z;
      const distance=Math.sqrt(dx*dx+dy*dy+dz*dz);
      const samples=batch.continuing&&!sparks&&distance<7?clamp(Math.ceil(distance/.29),1,8):1;
      // Keep fractional pairs across frames so even single-pair sparks scale.
      trail[3]+=samples*preset().particles;
      const steps=Math.floor(trail[3]);
      trail[3]-=steps;
      for(let j=0;j<steps;j++)for(let side=-1;side<=1;side+=2){
        const i=trail[4]++%count,p=i*3,t=j/steps;
        xyz[p]=x+dx*t+cos*side*.85;xyz[p+1]=y+dy*t+(sparks?.1:.21);xyz[p+2]=z+dz*t-sin*side*.85;
        life[i]=1;
      }
      trail[0]=x;trail[1]=y;trail[2]=z;
    }
    batch.continuing=emit;
    for(let i=0;i<count;i++){
      const remaining=life[i];if(remaining<=0)continue;
      const p=i*3;
      life[i]=Math.max(0,remaining-dt*(sparks?3.75:.86));
      xyz[p+1]+=dt*(sparks?(life[i]-.5)*(3+i%6):.49);
      xyz[p]+=dt*((i*13%17)-8)*(sparks?.6:.055);
      xyz[p+2]+=dt*((i*7%13)-6)*(sparks?.65:.06);
    }
    points.geometry.attributes.position.needsUpdate=points.geometry.attributes.life.needsUpdate=true;
  }
  let lastPreview=false;
  let worldGeneration=0,landmarkInstances=0,loadedCarAsset=null;
  const materialCache=new Map();
  function mat(key,color,roughness=.6,metalness=.1,emissive=0,intensity=0,extra={}){
    if(!materialCache.has(key)){
      const material=new THREE.MeshStandardMaterial({name:key,color,roughness,metalness,emissive,emissiveIntensity:intensity,...extra});
      // Instance tint also controls emitted rail and roof light.
      if(emissive===0xffffff)material.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance *= vColor.rgb;\n#endif');
      };
      if(software&&key!=='wet-asphalt'&&key!=='shortcut-road'&&key!=='puddle'){
        // Retain the Standard texture, fog and emission paths. Bake fixed light
        // at vertices for scenery, avoiding per-pixel PMREM on the CPU.
        const emission=material.onBeforeCompile;
        material.onBeforeCompile=shader=>{
          emission(shader);
          shader.vertexShader=shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 cityLight;')
            .replace('#include <defaultnormal_vertex>',`
              #include <defaultnormal_vertex>
              vec3 n=normalize(inverseTransformDirection(transformedNormal,viewMatrix));
              cityLight=vec3(.19,.21,.37)+vec3(.27,.39,.53)*max(0.,dot(n,vec3(-.47,.8,.37)))+
                vec3(.42,.06,.13)*max(0.,dot(n,vec3(.84,.31,-.43)));`);
          shader.fragmentShader='varying vec3 cityLight;\n'+shader.fragmentShader.replace(
            'totalDiffuse + totalSpecular + totalEmissiveRadiance','diffuseColor.rgb * cityLight + totalEmissiveRadiance');
        };
        material.customProgramCacheKey=()=>emissive===0xffffff?'vertex-tint':'vertex';
      }
      materialCache.set(key,material);
    }
    return materialCache.get(key);
  }
  function haloMaterial(key,map,opacity){
    if(!materialCache.has(key)){
      const material=new THREE.MeshBasicMaterial({map,opacity,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,side:THREE.DoubleSide});
      material.forceSinglePass=true;materialCache.set(key,material);
    }
    return materialCache.get(key);
  }
  let invalidated=true,settleUntil=0,lastPhase='';
  function invalidate(){invalidated=true;settleUntil=performance.now()+450;}

  function preset(){
    if(options.quality==='auto')return TIERS[autoQuality.tier];
    return TIERS[options.quality==='low'?3:options.quality==='medium'?2:0];
  }
  function quality(){return preset().tier;}
  let lampHalos,recoveryFrames=0,softwareFallback=false;
  function applyTier(){
    const q=preset();
    headlight.intensity=q.headlight;
    for(const patch of tireShadows)patch.visible=q.shadow==='tires+body';
    for(const pair of beams)pair.front.visible=pair.rear.visible=q.halos;
    if(lampHalos)lampHalos.visible=q.halos;
    renderNumbers[1]=-1;
    invalidate();
    resize();
  }
  let resizeWidth=0,resizeHeight=0,resizePixelRatio=0,resizePost=false,resizeCount=0;
  const drawingBufferSize=new THREE.Vector2();
  function resize(){
    const width=Math.max(1,canvas.clientWidth||window.innerWidth||1),height=Math.max(1,canvas.clientHeight||window.innerHeight||1);
    const cap=Math.min(window.devicePixelRatio||1,preset().pixel_ratio);
    const softwareWidth=softwareFallback&&quality()==='low'?320:720*preset().pixel_ratio;
    const pixelRatio=software?Math.min(cap,softwareWidth/width,softwareWidth*.5625/height):cap;
    if(width===resizeWidth&&height===resizeHeight&&pixelRatio===resizePixelRatio&&preset().post===resizePost)return;
    // Three.js 0.170.0 setPixelRatio() calls setSize() internally. The combined
    // API sets CSS-independent dimensions, DPR and viewport in one buffer pass.
    renderer.setDrawingBufferSize(width,height,pixelRatio);
    const bufferWidth=Math.floor(width*pixelRatio),bufferHeight=Math.floor(height*pixelRatio);edgeTarget.setSize(preset().post?bufferWidth:1,preset().post?bufferHeight:1);edgeMaterial.uniforms.resolution.value.set(1/bufferWidth,1/bufferHeight);
    resizeWidth=width;resizeHeight=height;resizePixelRatio=pixelRatio;resizePost=preset().post;resizeCount++;invalidate();
    const aspect=width/height;if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix();}
  }
  function disposeObjects(roots,materials=false){
    const geometry=new Set(),ownedMaterials=new Set(),textures=new Set();
    for(const root of roots.filter(Boolean)){root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)geometry.add(o.geometry);if(materials&&o.material)for(const m of Array.isArray(o.material)?o.material:[o.material]){ownedMaterials.add(m);for(const value of Object.values(m))if(value?.isTexture&&!value.isRenderTargetTexture&&!Object.values(maps).includes(value))textures.add(value);}});root.clear();}
    for(const item of geometry)item.dispose();for(const item of ownedMaterials)item.dispose();for(const item of textures)item.dispose();
  }
  function disposeTree(root,materials=false){disposeObjects([root],materials);}
  const lodMeshes=[];
  function instance(name,geometry,material,items){if(!items.length){geometry.dispose();return;}const mesh=new THREE.InstancedMesh(geometry,material,items.length);mesh.name=name;items.forEach((p,i)=>{temp.position.set(p.x,p.y,p.z);temp.rotation.set(p.rx||0,p.heading||0,p.rz||0,"YXZ");temp.scale.set(p.w??1,p.h??1,p.d??1);temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix);if(p.color!==undefined){p.cachedColor??=new THREE.Color(p.color);mesh.setColorAt(i,p.cachedColor);}});mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.userData.lod={items,distance:185};world.add(mesh);return mesh;}
  function ribbon(points,width,key,material,yOffset=0){const vertices=[],uvs=[],indices=[];for(let i=0;i<points.length;i++){const p=points[i],w=typeof width==='function'?width(p,i):width;const nx=Math.cos(p.heading),nz=-Math.sin(p.heading);vertices.push(p.x-nx*w/2,p.y+yOffset,p.z-nz*w/2,p.x+nx*w/2,p.y+yOffset,p.z+nz*w/2);const v=i*Math.round((points.length-1)/8)/(points.length-1);uvs.push(0,v,1,v);if(i<points.length-1){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();const mesh=new THREE.Mesh(g,material);mesh.name=key;mesh.receiveShadow=true;world.add(mesh);return mesh;}
  function offset(p,d){return {...p,x:p.x+Math.cos(p.heading)*d,z:p.z-Math.sin(p.heading)*d};}
  function resolveTrack(t){return typeof t==='string'?(Array.isArray(TRACKS)?TRACKS.find(v=>v.id===t):TRACKS[t]):t;}
  function buildWorld(){
    const generation=++worldGeneration;lodMeshes.length=0;disposeTree(world);clearTrails();
    const points=[],stride=3,n=Math.ceil(track.length/stride);for(let i=0;i<=n;i++)points.push(sampleTrack(track,i/n*track.length));
    const xs=points.map(p=>p.x),zs=points.map(p=>p.z);const cx=(Math.max(...xs)+Math.min(...xs))/2,cz=(Math.max(...zs)+Math.min(...zs))/2;
    const asphalt=mat('wet-asphalt',0xffffff,.56,.26,0,0,{map:maps.asphalt,roughnessMap:maps.rain});
    const shoulder=mat('concrete-shoulder',0x5c6174,.7,.05,0,0,{map:maps.concrete});
    const teal=mat('cyan-neon',0x3cf4e4,.25,.3,0x15cabf,1.7);
    ribbon(points,p=>p.width+2.4,'road-foundation',shoulder,-.13);
    ribbon(points,p=>p.width,'wet-road',asphalt,.005).renderOrder=-2;
    const kerbs=[],barriers=[],poles=[],lamps=[],posts=[],signPanels=[],signArrows=[],puddles=[],pillars=[],drains=[],drainBars=[];
    const halos=[],reflections=[],rails=[],boards=[],gates=[],gateFrames=[];
    const floorPlane=()=>new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
    for(let i=0;i<points.length-1;i++){
      const p=points[i],edge=p.width/2,s=track.shortcut;
      for(const side of [-1,1]){
        const gap=s&&side===s.side&&p.s>=s.start&&p.s<=s.end;
        const color=side===1?0xff2464:0x19e5fa;
        if(!gap&&i%2===0){
          kerbs.push({...offset(p,side*(edge+.5)),y:p.y+.13,w:.38,h:.25,d:5.7,color:i%4===0?0xa2d0da:0x29344e});
          reflections.push({...offset(p,side*edge*(.74+.09*Math.sin(i))),y:p.y+.033,w:3.7,h:1,d:6+4*Math.cos(i*.53),color,rx:-Math.atan(p.slope)});
        }
        if(!gap&&i%3===0){
          const q=offset(p,side*(edge+1.1));
          barriers.push({...q,y:p.y+.72,w:.22,h:.14,d:8.65,color});
          rails.push({...q,y:p.y+.43,w:.26,h:.34,d:8.65});
          posts.push({...q,y:p.y+.36,w:.13,h:.72,d:.13});
        }
        if(!gap&&i%13===0){
          const q=offset(p,side*(edge+2.9));
          poles.push({...q,y:p.y+3.1,w:.13,h:6.2,d:.13});
          lamps.push({...q,y:p.y+6.2,w:2,h:.12,d:.6});
          halos.push({...q,y:p.y+6.18,w:8,h:5,color:0x77dfff});
          reflections.push({...offset(p,side*edge*.62),y:p.y+.04,w:2,h:1,d:15,color:0x99deff,rx:-Math.atan(p.slope)});
          if(side===(i%2?1:-1)&&i%3===0){
            const b=offset(p,side*(edge+6.2));
            for(const dx of [-2,2])posts.push({...offset(b,dx),y:p.y+1.65,w:.19,h:3.5,d:.21});
            boards.push({...b,y:p.y+4.1,w:6.4,h:1.6,d:.16});
            halos.push({...b,y:p.y+4,w:12,h:5,color:0xde1761});
          }
        }
      }
      if(i%17===0&&Math.abs(p.curvature||0)>.006){const direction=roadChevronDirection(p.curvature);const p2=offset(p,direction.outside*(edge+1.8));signPanels.push({...p2,y:p.y+1.9,w:2.5,h:1.15,d:.12});for(let q=0;q<2;q++){const sign=offset(p2,(q-.5)*.82);signArrows.push({...sign,y:p.y+1.95,w:.13,h:.63,d:.13,rz:direction.upperRotation});signArrows.push({...sign,y:p.y+1.55,w:.13,h:.63,d:.13,rz:direction.lowerRotation});}}
      if(i%23===0){const p2=offset(p,Math.sin(i)*edge*.65);puddles.push({...p2,y:p.y+.024,w:3.4,h:1,d:6.4,rx:-Math.atan(p.slope)});}
      if(i%15===0){const p2=offset(p,edge-.95);drains.push({...p2,y:p.y+.035,w:.68,h:.035,d:1.4});for(let j=0;j<5;j++){const f=(j-2)*.24;drainBars.push({...p2,x:p2.x+Math.sin(p.heading)*f,z:p2.z+Math.cos(p.heading)*f,y:p.y+.06,w:.61,h:.025,d:.055});}}
      if(p.y>2&&i%10===0)pillars.push({...p,y:(p.y-1)/2,w:2.2,h:Math.max(1,p.y+1),d:2.2});
    }
    // Offset the arch at split gates so both legal paths stay clear of posts.
    const pulseBars=[];
    for(let gate=1;gate<track.checkpoints.length;gate++){
      const distance=track.checkpoints[gate];
      if(track.pads){
        // Three narrowing gaps lead to the exact trigger stripe. Sample each
        // bar on the road so the markings follow bends and grades.
        for(const gap of [10,5,2,0]){
          const at=sampleTrack(track,distance-gap),q=offset(at,track.pads[gate]);
          pulseBars.push({...q,y:q.y+.085,w:track.padWidth,h:.06,d:gap===0?.95:.35,rx:-Math.atan(at.slope)});
        }
      }
      const p=sampleTrack(track,distance),s=track.shortcut;
      let left=-p.width/2-1.65,right=-left;
      if(s&&distance>s.start&&distance<s.end){
        const line=s.side*s.offset*Math.sin(Math.PI*(distance-s.start)/(s.end-s.start));
        left=Math.min(left,line-s.width/2-1);right=Math.max(right,line+s.width/2+1);
      }
      for(const edge of [left,right]){
        const q=offset(p,edge);
        gateFrames.push({...q,y:p.y+3.4,w:.54,h:6.8,d:.64});
        gates.push({...q,y:p.y+3.4,w:.61,h:6.8,d:.24});
        halos.push({...q,y:p.y+3.7,w:3,h:11,color:0x27edce});
      }
      const top=offset(p,(left+right)/2);
      gateFrames.push({...top,y:p.y+6.8,w:right-left+1,h:.64,d:.8});
      gates.push({...top,y:p.y+6.51,w:right-left,h:.17,d:.91});
      halos.push({...top,y:p.y+6.4,w:right-left+3,h:3.3,color:0x10c9ad});
      for(let j=-2;j<=2;j++)gates.push({...offset(top,j*.72),y:p.y+6.91,w:.34,h:.34,d:.85,rz:-.38});
    }
    if(pulseBars.length)instance('pulse-gates',new THREE.BoxGeometry(),mat('pulse-neon',0xff558c,.3,.2,0xff145e,2),pulseBars);
    instance('gate-housings',new THREE.BoxGeometry(),mat('anodized',0x252d4b,.4,.54),gateFrames);
    instance('checkpoint-lights',new THREE.BoxGeometry(),teal,gates);
    instance('neon-marquees',new THREE.BoxGeometry(),mat('marquee',0x332539,.4,.2,0xffebff,2,{emissiveMap:maps.marquee}),boards);
    lampHalos=instance('lamp-halos',new THREE.PlaneGeometry(),haloMaterial('glow',maps.halo,.53),halos);
    if(lampHalos)lampHalos.visible=preset().halos;
    instance('road-reflections',floorPlane(),haloMaterial('reflection',maps.streak,.47),reflections);
    instance('steel-rails',new THREE.BoxGeometry(),mat('rail',0x556080,.43,.46,0,0,{map:maps.concrete}),rails);
    instance('alternating-kerbs',new THREE.BoxGeometry(1,1,1),mat('kerb',0xffffff,.61,.15,0,0,{map:maps.concrete}),kerbs);
    instance('neon-armco',new THREE.BoxGeometry(1,1,1),mat('barrier',0xffffff,.35,.5,0xffffff,1.25),barriers);
    instance('road-metalwork',new THREE.BoxGeometry(1,1,1),mat('posts',0x334256),posts.concat(poles));
    instance('lamp-heads',new THREE.BoxGeometry(1,1,1),mat('lamp-head',0xcefaff,.3,.2,0x77bbdd,2.0),lamps);
    instance('curve-warning-boards',new THREE.BoxGeometry(1,1,1),mat('sign-board',0x101723),signPanels);
    instance('curve-chevrons',new THREE.BoxGeometry(1,1,1),mat('chevron',0xffd878,.5,.1,0xf7a51b,.6),signArrows);
    instance('rain-puddles',floorPlane(),mat('puddle',0x3b4969,.09,.79,0,0,{map:maps.streak,transparent:true,opacity:.74,depthWrite:false}),puddles);
    instance('drain-recesses',new THREE.BoxGeometry(1,1,1),mat('drain-recess',0x090f1b,.8),drains);
    instance('drain-grates',new THREE.BoxGeometry(1,1,1),mat('drain-steel',0x6a7a8a,.5,.45),drainBars);
    instance('flyover-supports',new THREE.BoxGeometry(1,1,1),mat('pillar',0x3a4558,.8),pillars);
    // A narrower, offset corridor is an optional route through the same ordered checkpoint interval.
    if(track.shortcut){
      const s=track.shortcut,pts=[],count=Math.max(12,Math.ceil((s.end-s.start)/3));
      for(let i=0;i<=count;i++){
        const u=i/count,p=sampleTrack(track,s.start+(s.end-s.start)*u);
        pts.push(offset(p,s.side*s.offset*Math.sin(Math.PI*u)));
      }
      // Route slips beneath the main deck at each merge, leaving only amber studs.
      ribbon(pts,s.width+1,'shortcut-foundation',shoulder,-.15);
      ribbon(pts,s.width,'risk-shortcut',mat('shortcut-road',0xffd5af,.54,.25,0,0,{map:maps.service,roughnessMap:maps.rain}),-.052);
      const dots=pts.filter((_,i)=>i%3===0).map(p=>({...p,y:p.y+.04,w:.16,h:.02,d:1.5}));
      instance('shortcut-amber-guide',new THREE.BoxGeometry(),mat('amber-guide',0xffbf57,.3,.4,0xff8714,1.1),dots);
    }
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(1500,1500),mat('ground',0x111c2d,.45,.45));ground.rotation.x=-Math.PI/2;ground.position.set(cx,-1.3,cz);ground.name='city-ground';ground.renderOrder=4;world.add(ground);
    // The waterfront is physical horizontal geometry; buildings, gantries and containers remain 3D.
    const theme=resolveTrackTheme(track); // 明示theme優先，讓新ID也能沿用既有環境資產。
    if(theme==='harbor'&&track.waterfront!==false) // 練習場的資料明示無水面，保持0011原佈局。
     {const water=new THREE.Mesh(new THREE.PlaneGeometry(850,850),mat('harbor-water',0x162346,.27,.76,0xffeeff,.62,{roughnessMap:maps.rain,emissiveMap:maps.ripples}));water.rotation.x=-Math.PI/2;water.position.set(cx,-1.16,cz);water.renderOrder=3;world.add(water);}
    const building=[],cornices=[],windows=[],containers=[],gantry=[],distant=[];
    const urban=theme==='oldtown',high=theme==='skyway'; // 原三道與練習場的環境分支保持相同。
    let seed=(track?.seed??731);const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    const routeProbe=points.filter((_,i)=>i%3===0);
    if(track.shortcut){const s=track.shortcut;for(let i=0;i<=24;i++){const u=i/24,p=sampleTrack(track,s.start+(s.end-s.start)*u);routeProbe.push({...offset(p,s.side*s.offset*Math.sin(Math.PI*u)),width:s.width});}}
    const clear=(x,z,padding)=>routeProbe.every(p=>(p.x-x)**2+(p.z-z)**2>((p.width||track.width)/2+padding)**2);
    // Reserve foreground space so the district silhouettes are visible rather
    // than buried inside procedural building blocks, including the garage view.
    const landmarkAnchors=[];
    for(const checkpoint of [46,...track.checkpoints]){
      const approach=sampleTrack(track,checkpoint-30);
      for(const side of [-1,1]){const b=offset(approach,side*((approach.width||track.width)/2+26));if(clear(b.x,b.z,22))landmarkAnchors.push(b);}
    }
    for(let i=0;i<points.length-1;i+=7){const p=points[i];for(const side of [-1,1]){const distance=(p.width||track.width)/2+19+random()*17;const b=offset(p,side*distance);const w=urban?8+random()*7:high?12+random()*9:13+random()*15,d=9+random()*9,h=urban?7+random()*14:high?20+random()*65:7+random()*14;if(!clear(b.x,b.z,Math.max(w,d)*.75+7)||landmarkAnchors.some(a=>(a.x-b.x)**2+(a.z-b.z)**2<(Math.max(w,d)*.75+15)**2))continue;building.push({...b,y:h/2-1,w,h,d,color:[0x243650,0x172942,0x384459,0x273248][i%4]});cornices.push({...b,y:h-.8,w:w+.25,h:.17,d:d+.25,color:side>0?0x16a3b2:0xa63477});for(let floor=4;floor<h-1;floor+=4)for(const edge of [-1,1]){const q=offset(b,edge*w*.503);windows.push({...q,lodAnchor:b,y:floor,w:.035,h:.105,d:d*.87,color:random()>.5?0x478ba7:0xbe955e});}if(!urban&&!high&&random()>.4)for(let j=0;j<3;j++){const q=offset(b,(j-1)*3.2);containers.push({...q,z:q.z+d*.8,y:.5,w:2.7,h:2.6,d:6.4,color:j%2?0xb05273:0x3faabb});}}}
    // Distant skyline density is reduced by quality; near route modules are retained for readability.
    for(let i=0;i<65;i++){const a=i*.618*Math.PI*2,r=190+random()*140,x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;if(!clear(x,z,22))continue;const h=25+random()*90;distant.push({x,z,y:h/2-1,w:14+random()*20,h,d:15+random()*15,color:0x16243a});}
    function facade(key,intensity){
      const material=mat(key,0xffffff,.61,.22,0xfff4ff,intensity,{map:maps.facade,emissiveMap:maps.facade});
      if(material.userData.facade)return material;
      const shade=material.onBeforeCompile;
      // Window pitch follows metres, with a different grid origin on each block.
      material.onBeforeCompile=shader=>{
        shade(shader);
        shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
          #include <uv_vertex>
          vec2 scaleUV=vec2(max(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz))/26.,length(instanceMatrix[1].xyz)/24.);
          vMapUv=uv*scaleUV+floor(abs(instanceMatrix[3].xz)) / vec2(16.,8.);
          if(abs(normal.y)>.8)vMapUv=vec2(.001,.001);
          vEmissiveMapUv=vMapUv;`);
      };
      material.customProgramCacheKey=()=>'facade';
      material.userData.facade=true;
      return material;
    }
    const crowns=[],aerials=[],beacons=[];
    for(const b of distant){
      const h=b.h*.15;
      crowns.push({...b,y:b.h-1+h*.5,w:b.w*.72,h,d:b.d*.72});
      if(b.h<65)continue;
      aerials.push({...b,y:b.h+h+4,w:.38,h:11,d:.38});
      beacons.push({...b,y:b.h+h+9.6,w:.95,h:1,d:.95});
    }
    instance('radio-spires',new THREE.BoxGeometry(),mat('spire',0x202741),aerials);
    instance('air-lights',new THREE.BoxGeometry(),mat('beacon',0xff3355,.4,0,0xff234a,1.7),beacons.map(p=>({...p,color:0xffffff})));
    instance('roof-plant',new THREE.BoxGeometry(),facade('roofs',.28),crowns);
    const distantMesh=instance('far-skyline-lod',new THREE.BoxGeometry(1,1,1),facade('skyline',.51),distant);if(distantMesh)distantMesh.userData.lod={distance:400,policy:'frustum-and-distance-fog'};
    instance('district-buildings',new THREE.BoxGeometry(1,1,1),facade('building',.75),building);
    instance('neon-rooflines',new THREE.BoxGeometry(1,1,1),mat('roofline',0xffffff,.35,.4,0xffffff,.27),cornices);
    // Exported district meshes are the production source for the instanced modules.
    // The initial unit boxes keep first-frame feedback immediate during local IO.
    const district=urban?'oldtown-shop':high?'highway-tower':'dock-warehouse';
    new GLTFLoader().load(`./assets/models/${district}.gltf`,gltf=>{
      if(generation!==worldGeneration){disposeTree(gltf.scene,true);return;}
      const dimensions=urban?[9,9,9]:high?[13,38,13]:[21,9,13];
      for(const [sourceName,targetName,size] of [['structure','district-buildings',dimensions],['neon-cornice','neon-rooflines',[dimensions[0]+.35,.22,dimensions[2]+.35]]]){
        const source=gltf.scene.getObjectByName(sourceName),target=world.getObjectByName(targetName);
        if(source&&target){const geometry=source.geometry.clone();geometry.scale(1/size[0],1/size[1],1/size[2]);target.geometry.dispose();target.geometry=geometry;invalidate();}
      }
      disposeTree(gltf.scene,true);
    },undefined,()=>{});
    instance('window-bands',new THREE.BoxGeometry(1,1,1),mat('windows',0xffffff,.3,.3,0xffffff,.27),windows);
    instance('shipping-containers',new THREE.BoxGeometry(1,1,1),mat('container',0xffffff,.58,.18,0,0,{map:maps.dock}),containers);
    for(const [name,items,distance] of [['far-skyline-lod',distant,DISTRICT_LOD.skylineDefault],['district-buildings',building,DISTRICT_LOD.rooflines],['neon-rooflines',cornices,DISTRICT_LOD.rooflines],['window-bands',windows,DISTRICT_LOD.windowBands]]){ // 與產生器共用原170/220公尺距離，不改實際配置。
      const mesh=world.getObjectByName(name);if(mesh)mesh.userData.lod={items,distance,policy:'compact-visible-instances'};
    }
    const landmarkFrames=[],landmarkDetails=[];
    for(const b of landmarkAnchors){
        const add=(target,dx,y,w,h,d,color,rz=0)=>{const q=offset(b,dx);target.push({...q,lodAnchor:b,y:b.y+y,w,h,d,color,rz});};
        if(theme==='harbor'){
          // A cantilever dock crane and hanging cable; all parts stay offshore.
          add(landmarkFrames,-5,11,.8,24,.8,0x6c8192);add(landmarkFrames,1,22,15,.7,.8,0x6c8192);
          add(landmarkDetails,6,15.5,.14,13,.14,0xffc45b);add(landmarkDetails,6,9,2,.45,1,0xffc45b);
          for(let rib=-4;rib<=4;rib+=2)add(landmarkFrames,rib,1,.14,3,5,0x527c86);
        }else if(theme==='skyway'){
          for(const dx of [-6,6])add(landmarkFrames,dx,13,.65,28,.9,0x34495c);
          add(landmarkFrames,0,27,13,.7,.9,0x34495c);
          for(const y of [19,23,27])add(landmarkDetails,0,y,12,.22,.35,0x26dff4);
        }else{
          add(landmarkFrames,0,4,12,8,7,0x4d3848);add(landmarkFrames,0,7,14,.4,9,0x4d3848);
          add(landmarkDetails,0,4.5,12,.3,3.2,0xff8e4b,.12);
          add(landmarkDetails,5,9,1.2,6,.3,0xff5677);
          for(const y of [7,9,11])add(landmarkFrames,5,y,.7,.13,.36,0x172333);
        }
    }
    landmarkInstances=landmarkFrames.length+landmarkDetails.length;
    instance('district-landmark-frames',new THREE.BoxGeometry(1,1,1),mat('landmark-frame',0xffffff),landmarkFrames);
    instance('district-landmark-neon',new THREE.BoxGeometry(1,1,1),mat('landmark-neon',0xffffff,.5,.1,0xffffff,1),landmarkDetails);
    const start=sampleTrack(track,0);const sw=(start.width||track.width)+2.1;
    for(const side of [-1,1]){const p=offset(start,side*sw/2);gantry.push({...p,y:p.y+3.4,w:.55,h:6.8,d:.55});}gantry.push({...start,y:start.y+6.6,w:sw+.7,h:.65,d:.55});instance('start-finish-gantry',new THREE.BoxGeometry(1,1,1),teal,gantry);
    const checkers=[];for(let i=0;i<14;i++)for(let j=0;j<2;j++){const p=offset(start,(i-6.5)*sw/14);p.x+=Math.sin(start.heading)*(j-.5)*.7;p.z+=Math.cos(start.heading)*(j-.5)*.7;checkers.push({...p,y:start.y+.03,w:sw/14,h:.025,d:.7,color:(i+j)%2===0?0xdfedf4:0x0a1425});}instance('finish-checkers',new THREE.BoxGeometry(1,1,1),mat('checker',0xffffff),checkers);
    // Compound props share one world-space range test, even across material batches.
    world.traverse(mesh=>{
      const lod=mesh.userData.lod;if(!mesh.isInstancedMesh||!lod?.items)return;
      const positions=new Float32Array(lod.items.length*3);
      for(let i=0;i<lod.items.length;i++){const p=lod.items[i].lodAnchor??lod.items[i];positions[i*3]=p.x;positions[i*3+1]=p.y;positions[i*3+2]=p.z;}
      lodMeshes.push({mesh,distance:lod.distance,positions,matrices:new Float32Array(mesh.instanceMatrix.array),colors:mesh.instanceColor?new Float32Array(mesh.instanceColor.array):null});
    });
  }
  let vehicleSpec=VEHICLE_SPECS.comet;
  // Reuse the original vehicle materials so the additional trim batches with the shell.
  function detailVehicle(model){
    const materials={};
    model.traverse(o=>{if(o.isMesh)materials[o.material.name]=o.material;});
    const {trim,rim,paint,brake}=materials;
    const {length:l,width:w,roof,axle}=vehicleSpec;
    function part(parent,g,x,y,z,m){
      const mesh=new THREE.Mesh(g,m);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
    }
    model.traverse(o=>{
      if(o.name.startsWith('door-sill-')){o.scale.y=.29;o.position.y=.687;}
    });
    const bar=(x,y,z,a,b,c,m=trim)=>part(model,new THREE.BoxGeometry(a,b,c),x,y,z,m);
    bar(0,.431,l*.472,w*.88,.182,l*.065,paint);
    bar(0,.48,l*.507,w*.63,.139,.029);
    bar(0,.327,l*.493,w*.92,.042,.154);
    bar(0,.478,-l*.479,w*.86,.181,.22,paint);
    for(let j=0;j<3;j++)bar(0,.44+j*.042,l*.511,w*.48,.008,.015,rim);
    bar(0,.53,-l*.502,w*.72,.145,.036);
    bar(0,.54,-l*.508,.34,.088,.019,rim);
    for(const side of [-1,1]){
      bar(side*w*.55,1.064,.54,.236,.047,.315,paint);
      bar(side*.826,.964,.54,.226,.045,.062);
      for(let i=0;i<3;i++){
        const z=l*(.307+i*.021);
        bar(side*.412,.76-(z/l-.25)*.76,z,.182,.013,.045).rotation.x=Math.atan(.76/l);
      }
      const hatch=vehicleSpec.style==='hatch';
      const front=hatch?.44:l*.12,end=hatch?1.01:l*.27;
      const rise=roof-.79;
      bar(side*.636,roof-rise*.5,(front+end)/2,.045,.047,Math.hypot(rise,end-front),paint).rotation.x=Math.atan2(rise,end-front);
      bar(side*.684,(roof+.79)*.5,-.23,.043,roof-.79,.068);
      bar(side*.687,.823,.032,.047,.035,1.32);
      bar(side*w*.28,.68,-l*.504,w*.23,.034,.026,brake);
      bar(side*w*.38,.44,l*.503,.164,.069,.033);
      bar(side*w*.284,.616,l*.48,w*.287,.167,.034);
      bar(side*w*.487,.54,.26,.027,.056,.46);
      for(let j=0;j<4;j++)bar(side*(.32+j*.062),.335,-l*.49,.027,.14,.205);
      for(const frontWheel of [false,true]){
        const wheel=model.getObjectByName('wheel-'+(frontWheel?'front':'rear')+'-'+(side===1?'right':'left'));
        const arch=part(model,new THREE.TorusGeometry(.39,.039,6,24,Math.PI),side*w*.498,.35,(frontWheel?1:-1)*axle*.5,paint);
        arch.rotation.y=Math.PI/2;
        if(!wheel)continue;
        for(const child of wheel.children)if(child.material===rim)child.material=trim;
        const lip=part(wheel,new THREE.TorusGeometry(.243,.017,6,24),side*.123,0,0,rim);
        lip.rotation.y=Math.PI/2;
        for(let j=0;j<5;j++){
          const angle=j*Math.PI*.4;
          part(wheel,new THREE.BoxGeometry(.018,.48,.026),side*.135,0,0,rim).rotation.x=angle;
        }
        part(wheel,new THREE.CylinderGeometry(.074,.074,.027,18),side*.146,0,0,trim).rotation.z=Math.PI/2;
      }
    }
  }
  function recolor(model,ghost=false){
    const clones=new Map();
    function finish(m){
      if(clones.has(m))return clones.get(m);
      const c=m.clone();
      if(ghost){
        c.transparent=true;c.opacity=.28;c.depthWrite=false;c.color.setHex(0x89edff);
        c.emissive.setHex(0x278caf);c.emissiveIntensity=.7;
      }else if(c.name==='paint'){
        c.color.setHex(currentColor);c.metalness=.63;c.roughness=.22;c.envMapIntensity=1.18;
      }else if(c.name==='glass'){
        c.color.setHex(0x5489ae);c.metalness=.76;c.roughness=.12;c.envMapIntensity=.96;
        c.emissive.setHex(0x102441);
      }else if(c.name==='rubber'){
        c.color.setHex(0x181725);c.roughness=.96;c.metalness=.03;
      }else if(c.name==='rim')c.envMapIntensity=1.75;
      if(!ghost&&(c.name==='paint'||c.name==='glass'||c.name==='rim'))c.envMap=scene.environment;
      clones.set(m,c);return c;
    }
    model.traverse(o=>{
      if(o.name.startsWith('decal-'))o.visible=o.name==='decal-'+currentDecal;
      if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(finish):finish(o.material);
    });
  }
  function batchVehicle(model){
    model.updateMatrixWorld(true);const groups=new Map(),remove=[];
    const inverse=model.matrixWorld.clone().invert();
    model.traverse(mesh=>{if(!mesh.isMesh||Array.isArray(mesh.material))return;
      let parent=mesh,visible=true,animated=false;while(parent&&parent!==model){if(!parent.visible)visible=false;if(parent.name.startsWith('wheel-'))animated=true;parent=parent.parent;}
      if(animated)return;
      remove.push(mesh);if(!visible)return;
      const geometry=mesh.geometry.clone();geometry.applyMatrix4(inverse.clone().multiply(mesh.matrixWorld));
      if(!groups.has(mesh.material))groups.set(mesh.material,[]);groups.get(mesh.material).push(geometry);
    });
    for(const [material,parts] of groups){const geometry=mergeGeometries(parts,false);for(const part of parts)part.dispose();if(geometry){const mesh=new THREE.Mesh(geometry,material);mesh.name='batched-'+material.name;model.add(mesh);}}
    model.traverse(pivot=>{
      if(!pivot.name.startsWith('wheel-'))return;
      const parts=new Map();pivot.updateMatrixWorld(true);const inv=pivot.matrixWorld.clone().invert();const children=[];
      pivot.traverse(m=>{if(!m.isMesh||Array.isArray(m.material))return;const g=m.geometry.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld));if(!parts.has(m.material))parts.set(m.material,[]);parts.get(m.material).push(g);children.push(m);});
      for(const m of children)m.removeFromParent();
      for(const [material,geometries] of parts){const geometry=mergeGeometries(geometries,false);for(const g of geometries)g.dispose();if(geometry)pivot.add(new THREE.Mesh(geometry,material));}
      for(const m of children)m.geometry.dispose();
    });
    const oldGeometry=new Set();for(const mesh of remove){mesh.removeFromParent();oldGeometry.add(mesh.geometry);}for(const geometry of oldGeometry)geometry.dispose();
  }
  function prepareVehicleMaterial(model,ghost=false){
    const sourceMaterials=new Set();model.traverse(o=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])sourceMaterials.add(m);});
    if(!ghost)detailVehicle(model);
    recolor(model,ghost);for(const m of sourceMaterials)m.dispose();batchVehicle(model);
  }
  function installPlayerModel(model){
    if(carModel)carAnchor.remove(carModel);disposeObjects([carModel],true);
    carModel=model;prepareVehicleMaterial(carModel);carModel.userData.wheels=[];carModel.traverse(o=>{if(o.name.startsWith('wheel-'))carModel.userData.wheels.push(o);});carAnchor.add(carModel);prepareVehicleMatrices(carModel);
  }
  function installGhostModel(model){
    if(ghostModel)ghostAnchor.remove(ghostModel);disposeObjects([ghostModel],true);
    ghostModel=model;prepareVehicleMaterial(ghostModel,true);ghostModel.userData.wheels=[];ghostModel.traverse(o=>{if(o.name.startsWith('wheel-'))ghostModel.userData.wheels.push(o);});ghostAnchor.add(ghostModel);prepareVehicleMatrices(ghostModel);
  }
  function clearGhostModel(){
    ghostGeneration++;if(ghostModel)ghostAnchor.remove(ghostModel);disposeObjects([ghostModel],true);
    ghostModel=null;ghostCarId=null;ghostCarAsset=null;renderNumbers[3]=0;ghostAnchor.visible=false;
  }
  function ensureGhostModel(id){
    if(!id)return false;
    if(id===ghostCarId)return true;
    const generation=++ghostGeneration,race=lastRace;ghostCarId=id;ghostCarAsset=null;renderNumbers[3]=0;
    // Recorded vehicle identity owns a separate model and geometry lifetime.
    // No collider or physics object is created for this visual-only replay.
    installGhostModel(makeVehicle(THREE,id));
    new GLTFLoader().load(`./assets/models/${id}.gltf`,gltf=>{
      if(race===lastRace&&generation===ghostGeneration&&id===ghostCarId){installGhostModel(gltf.scene);ghostCarAsset=id;invalidate();}
      else disposeTree(gltf.scene,true);
    },undefined,()=>{});
    return true;
  }
  function setRace(nextTrack,car='comet',color='mint',decal='stripes'){recoveryFrames=0;
    invalidate();clearTrails();
    resetRenderTiming('setRace');
    const previousTrack=track;track=resolveTrack(nextTrack);if(!track)throw new Error('Unknown Neon Drift track');
    const race=++lastRace;clearGhostModel();renderNumbers[1]=-1;
    const carId=typeof car==='string'?car:car.id;const rawColor=typeof color==='object'?(color.hex??color.color??color.value):color;
    currentColor=typeof rawColor==='number'?rawColor:PALETTE[rawColor]??(COLORS.find(c=>c.id===rawColor)?new THREE.Color(COLORS.find(c=>c.id===rawColor).hex).getHex():undefined)??(typeof rawColor==='string'&&rawColor.startsWith('#')?new THREE.Color(rawColor).getHex():0x21e6ce);
    currentDecal=typeof decal==='object'?decal.id:decal;currentDecal=({dual:'stripes',stripe:'stripes',pulse:'circuit',slash:'slash',none:'none'}[currentDecal]||currentDecal);
    vehicleSpec=VEHICLE_SPECS[carId]||VEHICLE_SPECS.comet;
    const half=vehicleSpec.length*.5;
    for(const patch of tireShadows){
      patch.position.x=Math.sign(patch.position.x)*vehicleSpec.width*.49;
      patch.position.z=Math.sign(patch.position.z)*vehicleSpec.axle*.5;
    }
    for(const {beam,front,rear,spill} of beams){
      beam.position.z=half+3.5;front.position.z=half+.05;rear.position.z=-half-.05;spill.position.z=-half-.21;
    }
    wash.material.color.setHex(currentColor);
    loadedCarAsset=null;if(previousTrack!==track)buildWorld();installPlayerModel(makeVehicle(THREE,carId));cameraReady=false;renderNumbers[2]=0;
    // Direct-to-screen ACES uses different shader programs. Queue them at
    // scene setup so switching off FXAA does not compile the world mid-race.
    if(options.quality==='auto'&&preset().post)renderer.compile(scene,camera);
    new GLTFLoader().load(`./assets/models/${carId}.gltf`,gltf=>{if(race===lastRace){installPlayerModel(gltf.scene);loadedCarAsset=carId;invalidate();}else disposeTree(gltf.scene,true);},undefined,()=>{});
    resize();
  }
  let numericRace=null,playerNumbers=null;
  const poseAngles=new Float64Array(9),previewNumbers=new Float64Array(Object.keys(N).length);
  // Running vehicles write retained matrices; the garage preview uses Object3D.
  function posePlayer(anchor,model,n){
    if(!model)return;
    anchor.matrixAutoUpdate=model.matrixAutoUpdate=false;
    const e=anchor.matrix.elements;e[12]=n[N.x];e[13]=n[N.y]+.025;e[14]=n[N.z];
    poseAngles[0]=0;poseAngles[1]=n[N.heading];poseAngles[2]=0;writeEulerRotation(e,poseAngles);
    const steer=n[N.steer];poseAngles[3]=-n[N.pitch];poseAngles[4]=0;poseAngles[5]=steer*Math.abs(n[N.speed])*-.0018;if(poseAngles[5]<-.075)poseAngles[5]=-.075;else if(poseAngles[5]>.075)poseAngles[5]=.075;writeEulerRotation(model.matrix.elements,poseAngles,3);
    anchor.matrixWorldNeedsUpdate=model.matrixWorldNeedsUpdate=true;
    poseAngles[6]=renderNumbers[2];poseAngles[8]=0;
    for(let i=0;i<model.userData.wheels.length;i++){const o=model.userData.wheels[i];o.matrixAutoUpdate=false;poseAngles[7]=0;if(model.userData.frontWheels[i]){poseAngles[7]=steer;if(poseAngles[7]<-1)poseAngles[7]=-1;else if(poseAngles[7]>1)poseAngles[7]=1;poseAngles[7]*=-.38;}writeEulerRotation(o.matrix.elements,poseAngles,6);o.matrixWorldNeedsUpdate=true;}
  }
  function poseGhostFrom(anchor,model,numericPose){writeGhostMatrices(anchor,model,numericPose,renderNumbers,3,poseAngles);}
  function posePreview(anchor,model,pose){if(!pose||!model)return;anchor.matrixAutoUpdate=model.matrixAutoUpdate=true;const wheels=model.userData.wheels;for(let i=0;i<wheels.length;i++)wheels[i].matrixAutoUpdate=true;anchor.position.set(pose.x||0,(pose.y||0)+.025,pose.z||0);anchor.rotation.y=pose.heading||0;model.rotation.x=-(pose.pitch||0);model.rotation.z=clamp((pose.steer||0)*Math.abs(pose.speed||0)*-.0018,-.075,.075);for(let i=0;i<wheels.length;i++){const o=wheels[i];o.rotation.x=renderNumbers[2];if(o.name.includes('front'))o.rotation.y=-clamp(pose.steer||0,-1,1)*.38;}}
  function updateLod(){
    const multiplier=preset().lod_scale;
    for(let b=0;b<lodMeshes.length;b++){
      const batch=lodMeshes[b],mesh=batch.mesh,positions=batch.positions,matrices=batch.matrices,colors=batch.colors;
      const target=mesh.instanceMatrix.array,tints=mesh.instanceColor?.array,distance=batch.distance*multiplier,limit=distance*distance;
      let active=0;const cameraX=camera.position.x,cameraZ=camera.position.z;
      for(let i=0;i<positions.length/3;i++){
        const dx=positions[i*3]-cameraX,dz=positions[i*3+2]-cameraZ;if(dx*dx+dz*dz>limit)continue;
        for(let j=0;j<16;j++)target[active*16+j]=matrices[i*16+j];
        if(colors)for(let j=0;j<3;j++)tints[active*3+j]=colors[i*3+j];
        active++;
      }
      mesh.count=active;mesh.instanceMatrix.needsUpdate=true;if(tints)mesh.instanceColor.needsUpdate=true;
    }
  }
  function render(state,ghostPose,frameTimes,dtIndex,context=null){if(!track||!state)return;
    const nextPhase=context?.phase||'unknown';if(nextPhase!==lastPhase){invalidate();lastPhase=nextPhase;}
    if(nextPhase!=='running'&&!invalidated){readClock(renderNumbers,12);if(renderNumbers[12]>settleUntil)return;}
    invalidated=false;
    if(diagnosticsEnabled)readClock(renderNumbers,8);const renderSeq=++renderedFrames;
    const phase=timingPhases.includes(context?.phase)?context.phase:state.preview?'menu':'unknown';timingPhase=phase;
    const hostFrameSeq=Number.isFinite(context?.frameSeq)?context.frameSeq:null;
    // The host marks the finishing callback as result before this call. Freeze
    // in place: result-page drawing must not evict gameplay from the bounded ring.
    // Already-issued GPU queries still resolve below with their original phase.
    if(phase==='result'&&!timingFrozenAt)timingFrozenAt={reason:'phase-result',renderSeq,hostFrameSeq,raceElapsed:context?.numbers?context.numbers[N.elapsed]:null,countdown:context?.numbers?context.numbers[N.countdown]:null};
    const recordTiming=timingFrozenAt===null;if(!recordTiming)ignoredRenderCount++;
    const rawDt=frameTimes[dtIndex],dt=rawDt<=0?0:rawDt>.1?.1:rawDt;
    renderNumbers[7]=dt;renderNumbers[0]+=dt;
    const preview=!!state.preview;if(preview!==lastPreview){cameraReady=false;lastPreview=preview;
      // Reuse the road lighting rig and contact card in the showroom.
      moon.intensity=preview?2.25:1.82;warm.intensity=preview?2.7:1.45;
      carLight.intensity=preview?3.6:1.65;wash.material.opacity=preview?.36:.14;
      wash.scale.setScalar(preview?1.22:1);
    }
    if(preview){const p=sampleTrackInto(track,36,previewSample);previewState.x=p.x;previewState.y=p.y;previewState.z=p.z;previewState.heading=p.heading;state=previewState;state.s=36;state.heading=p.heading;state.pitch=Math.atan(p.slope);state.speed=state.steer=state.yaw=state.velocityYaw=0;state.drifting=false;ghostPose=null;previewNumbers[N.x]=p.x;previewNumbers[N.y]=p.y;previewNumbers[N.z]=p.z;previewNumbers[N.heading]=p.heading;previewNumbers[N.pitch]=state.pitch;previewNumbers[N.s]=36;}
    if(state!==numericRace){numericRace=state;playerNumbers=getRaceNumericView(state);}
    const n=playerNumbers||previewNumbers;
    const speed=n[N.speed],magnitude=Math.abs(speed);renderNumbers[16]=magnitude;
    renderNumbers[2]-=speed*dt/.35;contactShadow.matrixAutoUpdate=false;poseAngles[0]=-n[N.pitch];poseAngles[1]=poseAngles[2]=0;writeEulerRotation(contactShadow.matrix.elements,poseAngles);contactShadow.matrixWorldNeedsUpdate=true;
    if(preview)posePreview(carAnchor,carModel,state);else posePlayer(carAnchor,carModel,n);const ghostId=ghostPose&&options.ghost!==false?ghostVehicleId(ghostPose):null;
    ghostAnchor.visible=!!ghostId&&(ghostId===ghostCarId||ensureGhostModel(ghostId));
    if(ghostAnchor.visible){const g=getGhostNumericView(ghostPose);renderNumbers[3]-=g[G.speed]*dt/.35;poseGhostFrom(ghostAnchor,ghostModel,g);}
    updateChaseCamera(n,preview);
    carLight.color.setHex(currentColor);
    sky.position.copy(camera.position);
    shade.scale.y=1+Math.min(.22,magnitude*.004);
    const emit=state.drifting&&renderNumbers[16]>7;
    updateTrail(smoke,n,emit);
    updateTrail(sparks,n,emit);
    if(diagnosticsEnabled){readClock(renderNumbers,9);renderNumbers[4]=renderNumbers[9]-renderNumbers[8];}
    if(profilingEnabled){pollGpuTiming(renderSeq);
      readClock(renderNumbers,10);renderNumbers[15]=renderNumbers[10]-renderNumbers[9];}
    let query=null;
    if(recordTiming&&gpuTimer&&(renderSeq-1)%60===0&&gpuQueries.length<4&&!gl.isContextLost()&&!gl.getQuery(gpuTimer.TIME_ELAPSED_EXT,gl.CURRENT_QUERY)){
      query=gl.createQuery();if(query)gl.beginQuery(gpuTimer.TIME_ELAPSED_EXT,query);
    }
    // Synchronous CPU wall time for command submission; this is not GPU time.
    const measureSubmit=diagnosticsEnabled||options.quality==='auto';if(measureSubmit)readClock(renderNumbers,11);
    try{
      renderer.info.reset();
      if(preset().post){
        renderer.setRenderTarget(edgeTarget);renderer.render(scene,camera);
        renderer.setRenderTarget(null);renderer.render(edgeScene,edgeCamera);
      }else renderer.render(scene,camera);
    }finally{
      if(measureSubmit){
        readClock(renderNumbers,13);renderNumbers[5]=renderNumbers[13]-renderNumbers[11];
        if(diagnosticsEnabled)renderNumbers[6]=Math.max(renderNumbers[6]||0,renderNumbers[5]);
      }
      if(query){gl.endQuery(gpuTimer.TIME_ELAPSED_EXT);gpuQueries.push({query,renderSeq,hostFrameSeq,phase,raceElapsed:context?.numbers?context.numbers[N.elapsed]:null,countdown:context?.numbers?context.numbers[N.countdown]:null});}
      if(profilingEnabled&&recordTiming)recordCpuTiming(renderSeq,hostFrameSeq,phase,context?.numbers?context.numbers[N.elapsed]:null,context?.numbers?context.numbers[N.countdown]:null,renderNumbers[8],renderNumbers[9]-renderNumbers[8],renderNumbers[10]-renderNumbers[9],renderNumbers[5]);
    }
  }
  function updateChaseCamera(n,preview){
    const x=n[N.x],y=n[N.y],z=n[N.z],distance=n[N.s],dt=renderNumbers[7];
    aheadSample[T.s]=distance+15+renderNumbers[16]*.17;behindSample[T.s]=distance-12;centerSample[T.s]=distance;const pAhead=sampleTrackBufferAt(track,aheadSample,T.s,aheadSample),pBehind=sampleTrackBufferAt(track,behindSample,T.s,behindSample);sampleTrackBufferAt(track,centerSample,T.s,centerSample);
    renderNumbers[17]=centerSample[T.heading]+n[N.velocityYaw];
    // Route-height clamping and generous scenery exclusion keep the chase camera above ramps and clear of buildings.
    if(options.reducedMotion)renderNumbers[17]=centerSample[T.heading];
    let dx=x-Math.sin(renderNumbers[17])*10.8,dy=Math.max(y+5.7,pBehind[T.y]+4.4),dz=z-Math.cos(renderNumbers[17])*10.8;
    let tx=x*.42+pAhead[T.x]*.58,ty=Math.max(y,pAhead[T.y])+1.25,tz=z*.42+pAhead[T.z]*.58;
    if(preview){
      const angle=.73+(options.reducedMotion?0:.22*Math.sin(renderNumbers[0]*.22));
      const radius=camera.aspect<1.5?11:8.6;
      right.set(Math.cos(n[N.heading]),0,-Math.sin(n[N.heading]));
      forwardVector.set(Math.sin(n[N.heading]),0,Math.cos(n[N.heading]));
      desired.set(x,y+2.85,z).addScaledVector(right,radius*Math.sin(angle)).addScaledVector(forwardVector,radius*Math.cos(angle));
      cameraRight.copy(right).multiplyScalar(Math.cos(angle)).addScaledVector(forwardVector,-Math.sin(angle));
      desiredTarget.set(x,y+.73,z).addScaledVector(cameraRight,camera.aspect<1.2?0:camera.aspect<1.5?-3.45:-2.85);
      dx=desired.x;dy=desired.y;dz=desired.z;tx=desiredTarget.x;ty=desiredTarget.y;tz=desiredTarget.z;
    }
    const position=camera.position,target=cameraTarget;
    const xGap=dx-position.x,yGap=dy-position.y,zGap=dz-position.z;
    if(!cameraReady||xGap*xGap+yGap*yGap+zGap*zGap>(software?21:64)){
      position.set(dx,dy,dz);target.set(tx,ty,tz);camera.userData.target=target;cameraReady=true;
    }else{
      const alpha=1-Math.exp(-dt*(options.reducedMotion?9:5.5)),targetAlpha=1-Math.exp(-dt*7);
      position.x+=xGap*alpha;position.y+=yGap*alpha;position.z+=zGap*alpha;
      target.x+=(tx-target.x)*targetAlpha;target.y+=(ty-target.y)*targetAlpha;target.z+=(tz-target.z)*targetAlpha;
    }
    if(!preview)camera.position.y=Math.max(camera.position.y,(y)+3.7,pBehind[T.y]+3.7);camera.lookAt(camera.userData.target);
    if(renderNumbers[0]-renderNumbers[1]>.4){renderNumbers[1]=renderNumbers[0];updateLod();}
    renderNumbers[14]=43;if(!preview){renderNumbers[14]=61;if(options.speedFov!==false&&!options.reducedMotion)renderNumbers[14]+=(renderNumbers[16]>=55?1:renderNumbers[16]/55)*7;}if(Math.abs(camera.fov-renderNumbers[14])>.06){camera.fov=renderNumbers[14];camera.updateProjectionMatrix();}
  }
  function setOptions(next){
    invalidate();
    const old=quality();
    if(next.quality&&next.quality!==options.quality){
      autoQuality.reset();
      costIndex=costCalls=costTriangles=slowFrames=0;
    }
    options={...options,...next};
    if(old!==quality()){
      if(track)resetRenderTiming('quality-change');
      applyTier();
    }else resize();
  }
  function dispose(){lastRace++;worldGeneration++;clearGhostModel();resetGpuTiming();disposeTree(world);disposeObjects([carAnchor,ghostAnchor],true);canvas.removeEventListener('webglcontextrestored',regenerateEnvironment);
    disposeObjects([sky,smoke.points,sparks.points],true);environment.dispose();
    for(const texture of Object.values(maps))texture.dispose();
    for(const material of materialCache.values())material.dispose();edgeTarget.dispose();edgeMaterial.dispose();edgeQuad.geometry.dispose();renderer.dispose();}
  applyTier();
  function readStats(includeSamples=true){return {autoWindow:Array.from(lastWindow),autoTier:autoQuality.tier,lastSceneUpdateMs:diagnosticsEnabled?renderNumbers[4]:null,cameraFov:camera.fov,reducedMotion:!!options.reducedMotion,profilingEnabled,renderedFrames,landmarkInstances,antialias:preset().post?'FXAA / compact seven-tap tangent filter':'off',staticShading:software?'Standard / PMREM + vertex-lit scenery':'Standard / PMREM',calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,quality:quality(),software,loadedCarAsset,ghostCarId,ghostCarAsset,pixelRatio:renderer.getPixelRatio(),drawingBufferSize:renderer.getDrawingBufferSize(drawingBufferSize).toArray(),resizeCount,renderSubmitMs:Number.isNaN(renderNumbers[5])?null:renderNumbers[5],renderSubmitMaxMs:Number.isNaN(renderNumbers[6])?null:renderNumbers[6],renderSubmitTiming:'Auto or diagnostics last, diagnostics max CPU wall time of synchronous renderer.render since timing reset; continues after cpuTiming capture freezes; not GPU duration.',cpuTiming:cpuTimingSnapshot(includeSamples),camera:[camera.position.x,camera.position.y,camera.position.z],lightCount:software?3:5,shadowMaps:0,textureInventory:inventory,pmremBytes:environment.width*environment.height*8,textureBytes:bytes+environment.width*environment.height*8+(preset().post?edgeTarget.width*edgeTarget.height*8:0),gpuMsSamples:gpuTimer?(includeSamples?[...gpuMsSamples]:omittedSamples(gpuMsSamples.length)):null,gpuSamples:gpuTimer?(includeSamples?gpuSamples.map(sample=>({...sample})):omittedSamples(gpuSamples.length)):null,gpuTimingDetails:gpuTimer?{epoch:timingEpoch,resetReason:timingResetReason,epochQuality,discardedEpochCount,...captureDetails(),capturePartial:discardedEpochCount>0||gpuSampleTotal>gpuSamples.length||gpuDisjointCount>0||(timingFrozenAt!==null&&gpuQueries.length>0),sampleLimit:gpuSampleLimit,sampleTotal:gpuSampleTotal,retainedCount:gpuSamples.length,overwrittenCount:Math.max(0,gpuSampleTotal-gpuSamples.length),pendingQueries:gpuQueries.length,unresolvedQueries:gpuQueries.length,pollCount:gpuPollCount,disjointCount:gpuDisjointCount,sampling:'Sparse submit-only GPU timer every 60 renders before capture freezes; not full-frame timing. Pending queries continue resolving after result with their issuing phase. Latest 5000 valid samples. capturePartial flags discarded quality epochs, overwritten samples, disjoint, or frozen capture with unresolved queries; unresolved alone clears when results arrive. discardedEpochCount counts quality resets since setRace.'}:null,gpuTimer:gpuTimer?'EXT_disjoint_timer_query_webgl2 / render GPU elapsed ms / every 60 frames before result':null,adapter,renderer:'Three.js 0.170.0 / WebGL2'};}
  // A software frame can take longer than the pause threshold even in the
  // countdown. Require explicit resume once, then allow clamped progress
  // until eight consecutive responsive frames re-arm gap detection.
  function pauseAfterGap(){
    if(!software||document.visibilityState!=='visible')return true;
    const first=recoveryFrames===0;
    recoveryFrames=8;
    if(options.quality==='auto'&&(!softwareFallback||quality()!=='low')){
      softwareFallback=true;
      autoQuality.dropToLow(performance.now());
      costIndex=costCalls=costTriangles=slowFrames=0;
      applyTier();
    }
    return first;
  }
  function recordUpdateCostFrom(buffer,index,timeIndex,callbackIndex,deltaIndex){
    if(recoveryFrames)recoveryFrames=buffer[deltaIndex]<.5?recoveryFrames-1:8;
    if(options.quality!=='auto')return;
    callbacks[costIndex]=buffer[callbackIndex];
    if(buffer[deltaIndex]*1000>POLICY.slow_frame_ms)slowFrames++;
    costs[costIndex++]=buffer[index];
    costCalls=Math.max(costCalls,renderer.info.render.calls);
    costTriangles=Math.max(costTriangles,renderer.info.render.triangles);
    if(costIndex<WINDOW_FRAMES)return;
    costs.sort();callbacks.sort();
    const previous=autoQuality.tier;
    const rank=Math.ceil(WINDOW_FRAMES*.95)-1;
    autoQuality.window(costs[rank],costCalls,costTriangles,buffer[timeIndex],callbacks[rank],slowFrames);
    lastWindow[0]++;lastWindow[1]=costs[rank];lastWindow[2]=costCalls;lastWindow[3]=costTriangles;
    lastWindow[4]=callbacks[rank];lastWindow[5]=slowFrames;lastWindow[6]=autoQuality.tier;
    costIndex=costCalls=costTriangles=slowFrames=0;
    if(previous!==autoQuality.tier)applyTier();
  }
  return {pauseAfterGap,resetAutoQuality(){recoveryFrames=0;softwareFallback=false;autoQuality.reset();lastWindow.fill(0);costIndex=costCalls=costTriangles=slowFrames=0;applyTier();},recordUpdateCostFrom,getTimingNumericView(){return renderNumbers;},copyRenderExclusions(buffer,submit,poll){buffer[submit]=0;if(renderNumbers[5]===renderNumbers[5])buffer[submit]=renderNumbers[5];buffer[poll]=renderNumbers[15];},copySceneUpdateCost(buffer,index){buffer[index]=renderNumbers[4];},get sceneUpdateMs(){return renderNumbers[4];},setRace,render,resize,setOptions,dispose,get stats(){return readStats();},get summary(){return readStats(false);}};
}

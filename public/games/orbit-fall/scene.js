import {AdaptiveQuality} from './settings.js';
import * as THREE from './vendor/three.module.js';
import {dress,createAstronaut,animateAstronaut,createRoomKit,createDevice,setDeviceState,animateDevice,cacheDeviceNodes,createRoomDetails} from './models.js';
import {pressureState} from './pressure.js';
import {traceOptics} from './optics.js';
import {arcPhase,debrisPosition} from './hazards.js';
import {mergeGeometries} from './assets/runtime/buffer-geometry-utils.js';
import {placeRuntimeMarkers,MARKER_STRIDE} from './marker-layout.js'; // 近停靠pair與分離貼邊避讓分開處理，保留既有契約。
// Room architecture never animates. Batch by material, retaining instanced transforms.
function batchArchitecture(group,role) {
  dress(group,role).updateMatrixWorld(true);
  const buckets=new Map(), matrix=new THREE.Matrix4(), combined=new THREE.Matrix4();
  group.traverse(object=>{
    if(!object.visible||!object.isMesh||Array.isArray(object.material))return;
    const list=buckets.get(object.material)||[];buckets.set(object.material,list);
    for(let i=0;i<(object.isInstancedMesh?object.count:1);i++){
      if(object.isInstancedMesh){object.getMatrixAt(i,matrix);combined.multiplyMatrices(object.matrixWorld,matrix)}else combined.copy(object.matrixWorld);
      const geometry=object.geometry.index?object.geometry.toNonIndexed():object.geometry.clone();
      geometry.applyMatrix4(combined);
      if(object.material.name==='deck'){
        const p=geometry.attributes.position,colors=new Float32Array(p.count*3);
        for(let j=0;j<p.count;j++){
          const x=Math.abs(p.getX(j)),z=p.getZ(j);
          const value=(x<3 ? 1.22 : x<6 ? .86 : .55)*(1-.27*Math.max(0,(-z-4)/4));
          colors[j*3]=value*.86;colors[j*3+1]=value;colors[j*3+2]=value;
        }
        geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
        object.material.vertexColors=true;
      }
      list.push(geometry);
    }
  });
  const result=new THREE.Group();
  for(const [material,list] of buckets){
    const mesh=new THREE.Mesh(mergeGeometries(list),material);
    for(const item of list)item.dispose();
    mesh.castShadow=['bulkhead','porcelain','joint'].includes(material.name);
    mesh.receiveShadow=true;
    result.add(mesh);
  }
  return result;
}
const lightMaterials=new WeakMap();
function useVertexLighting(root){
  root.traverse(object=>{if(!object.isMesh)return;const convert=material=>{
    if(!material.isMeshStandardMaterial)return material;
    if(!lightMaterials.has(material))lightMaterials.set(material,new THREE.MeshLambertMaterial({name:material.name,map:material.map,color:material.color,emissive:material.emissive,emissiveIntensity:material.emissiveIntensity,transparent:material.transparent,opacity:material.opacity,side:material.side,depthWrite:material.depthWrite}));
    return lightMaterials.get(material);
  };object.material=Array.isArray(object.material)?object.material.map(convert):convert(object.material)});return root;
}
// Merge immutable software-lit surfaces with vertex colours; emission and
// transparency remain separate compatible material groups.
const vertexMaterials=new Map(),skinnedTransparentMaterials=new WeakMap();
function colouredGeometry(object,matrix,baked=true){
 const geometry=object.geometry.index?object.geometry.toNonIndexed():object.geometry.clone();
 geometry.applyMatrix4(matrix);
 const {normal,position,color}=geometry.attributes,c=object.material.color;
 const colors=new Float32Array(position.count*3);
 for(let i=0;i<position.count;i++){
  const x=normal.getX(i),y=normal.getY(i),z=normal.getZ(i);
  const shade=baked?(object.material.emissive?.getHex()?1.2:.62+.58*Math.max(0,x*.25+y*.85+z*.46)):1;
  const light=shade*(.92+.12*y);
  // A cool window reflection survives even without an environment map.
  // Compensate for the visor tint when using the physical material.
  const glint=object.name==='visor'?Math.pow(Math.max(0,-x*.44+y*.53+z*.72),32):0;
  colors[i*3]=(baked?c.r:1)*light*(color?color.getX(i):1)+glint*(baked?1.6:65);
  colors[i*3+1]=(baked?c.g:1)*light*(color?color.getY(i):1)+glint*(baked?2.4:14);
  colors[i*3+2]=(baked?c.b:1)*light*(color?color.getZ(i):1)+glint*(baked?3:8);
 }
 geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
 for(const key of Object.keys(geometry.attributes))if(!['position','normal','uv','color'].includes(key))geometry.deleteAttribute(key);
 return geometry;
}
function compatibleMaterial(material,family='static'){
 if(material.transparent){
  if(family==='static')return material;
  if(!skinnedTransparentMaterials.has(material))skinnedTransparentMaterials.set(material,material.clone());
  return skinnedTransparentMaterials.get(material);
 }
 const key=`${family}:${material.map?.name}:${material.emissive?.getHex()||0}:${material.emissiveIntensity||0}:${material.side}:${material.alphaTest}:${material.toneMapped}`;
 if(!vertexMaterials.has(key))vertexMaterials.set(key,new THREE.MeshBasicMaterial({map:material.map||null,color:0xffffff,vertexColors:true,side:material.side,alphaTest:material.alphaTest,toneMapped:material.toneMapped}));
 return vertexMaterials.get(key);
}
function batchDevice(root,software){
 const buckets=new Map(),remove=[];root.updateMatrixWorld(true);
 root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||o.material.transparent)return;
  let node=o;while(node!==root){if(/^(mirror-pivot|mirror-stalk|rotation-knob|state-light|gate-status|terminal-face|memory-|arc-segment|airflow-stream|gate-leaf)/.test(node.name))return;node=node.parent;}
  const material=software?compatibleMaterial(o.material):o.material,list=buckets.get(material)||[];buckets.set(material,list);list.push(software?colouredGeometry(o,o.matrixWorld):o.geometry.clone().applyMatrix4(o.matrixWorld));remove.push(o);
 });
 for(const o of remove)o.removeFromParent();
 for(const [material,list] of buckets){
  const mesh=new THREE.Mesh(mergeGeometries(list),material);
  mesh.userData.shell=true;
  mesh.castShadow=['hull','joint','door','dark','trim','porcelain'].includes(material.name);
  mesh.receiveShadow=true;root.add(mesh);
  for(const g of list)g.dispose();
 }
 if(software){const pivots=[];root.traverse(o=>{if(o!==root&&/^(mirror-pivot|gate-leaf)/.test(o.name))pivots.push(o)});for(const pivot of pivots){const parent=pivot.parent,position=pivot.position.clone(),quaternion=pivot.quaternion.clone();pivot.removeFromParent();pivot.position.set(0,0,0);pivot.quaternion.identity();batchDevice(pivot,true);pivot.position.copy(position);pivot.quaternion.copy(quaternion);parent.add(pivot);}}batchSharedAnimations(root);cacheDeviceNodes(root);return root;
}
function batchSharedAnimations(root){
 const parents=[];root.traverse(o=>{if(o.children.length)parents.push(o)});
 for(const parent of parents){const buckets=new Map();for(const o of [...parent.children]){if(!o.isMesh||o.material.transparent)continue;const name=o.name.startsWith('arc-segment')?'arc-segment':/^(state-light|gate-status|terminal-face)/.test(o.name)?'state-light':null;if(!name)continue;const key=o.material,list=buckets.get(key)||[];list.push({o,name});buckets.set(key,list);}for(const [material,list] of buckets){if(list.length<2)continue;const geometries=list.map(({o})=>{o.updateMatrix();return o.geometry.clone().applyMatrix4(o.matrix)});const mesh=new THREE.Mesh(mergeGeometries(geometries),material);mesh.name=list[0].name+'-batch';mesh.userData.uniqueStateMaterial=true;parent.add(mesh);for(const {o} of list)o.removeFromParent();for(const g of geometries)g.dispose();}}
}
// Bake rigid bone attachments once. Keep the garment's original skeleton,
// independent animated plumes and separate glass, metal and ceramic shaders.
function batchSuit(root,software){
 root.updateMatrixWorld(true);
 let skeleton;
 root.traverse(o=>{if(o.isSkinnedMesh)skeleton=o.skeleton});
 if(!skeleton)return root;
 const buckets=new Map(),remove=[];
 root.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh||o.name.startsWith('thruster-plume'))return;
  let bone=o.parent;
  while(bone&&!bone.isBone)bone=bone.parent;
  const index=skeleton.bones.indexOf(bone);
  if(index<0)return;
  const geometry=colouredGeometry(o,o.matrixWorld,software);
  const count=geometry.attributes.position.count;
  const indices=new Uint16Array(count*4),weights=new Float32Array(count*4);
  for(let i=0;i<count;i++){indices[i*4]=index;weights[i*4]=1}
  geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(indices,4));
  geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
  const material=software?compatibleMaterial(o.material,'skinned'):o.material;
  const list=buckets.get(material)||[];
  buckets.set(material,list);list.push(geometry);remove.push(o);
 });
 for(const o of remove)o.removeFromParent();
 for(const [source,list] of buckets){
  const material=source.clone();material.vertexColors=true;
  const mesh=new THREE.SkinnedMesh(mergeGeometries(list),material);
  mesh.name='suit-'+source.name;
  mesh.castShadow=!software&&['porcelain','dark','hull','trim'].includes(source.name);
  mesh.receiveShadow=true;
  root.add(mesh);mesh.bind(skeleton);mesh.frustumCulled=false;
  for(const g of list)g.dispose();
 }
 return root;
}

// Only identical stationary shells share a draw. Their original local meshes
// stay under each interaction root as exact, non-rendering raycast proxies.
function instanceShells(group,devices,kind){
 const roots=devices.filter(d=>d.kind===kind&&d.id!=='exit').map(d=>d.mesh);
 if(roots.length<2)return;
 const shells=roots.map(root=>root.children.filter(o=>o.userData.shell));
 for(const [i,source] of shells[0].entries()){
  const batch=new THREE.InstancedMesh(source.geometry,source.material.clone(),roots.length);
  batch.name=kind+'-shells';batch.userData.uniqueStateMaterial=true;
  batch.castShadow=source.castShadow;batch.receiveShadow=true;
  for(let j=0;j<roots.length;j++){
   roots[j].updateMatrix();batch.setMatrixAt(j,roots[j].matrix);
   const proxy=shells[j][i];
   proxy.visible=false;
   if(proxy!==source){
    proxy.geometry.dispose();
    proxy.geometry=source.geometry;
   }
  }
  group.add(batch);
 }
}

// Eight chamfered corner shoes on the original 2.1 m capture envelope.
function addDock(receiver){
 const root=receiver.mesh, corners=[];
 // Picking uses the original closed volume, including the open space between shoes.
 const proxy=new THREE.Mesh(new THREE.BoxGeometry(2.1,2.1,2.1),new THREE.MeshBasicMaterial());
 proxy.name='capture-volume';proxy.visible=false;proxy.position.y=.72;
 proxy.userData.uniqueStateMaterial=true;root.add(proxy);
 const outline=new THREE.Shape();
 outline.moveTo(0,.12);outline.lineTo(.12,0);outline.lineTo(.58,0);
 outline.lineTo(.58,.11);outline.lineTo(.18,.11);outline.lineTo(.11,.18);
 outline.lineTo(.11,.58);outline.lineTo(0,.58);outline.closePath();
 const shoe=new THREE.ExtrudeGeometry(outline,{depth:.12,bevelThickness:.025,bevelSize:.025,bevelSegments:2});
 shoe.rotateX(-Math.PI/2);shoe.translate(-1.025,.025,-1.025);
 for(const y of [-.33,1.60])for(let i=0;i<4;i++){
  corners.push(shoe.clone().rotateY(i*Math.PI/2).translate(0,y,0));
 }
 shoe.dispose();
 const frame=new THREE.Mesh(mergeGeometries(corners),new THREE.MeshStandardMaterial({
  color:0xffbb56,metalness:.52,roughness:.29,emissive:0xfa8021,emissiveIntensity:.68
 }));
 for(const part of corners)part.dispose();
 frame.name='capture-shoes';frame.userData.uniqueStateMaterial=true;root.add(frame);
 const arc=new THREE.Mesh(new THREE.RingGeometry(.78,.88,64,1,Math.PI/2),
  new THREE.MeshBasicMaterial({color:0xffdc81,side:THREE.DoubleSide}));
 arc.name='hold-arc';arc.rotation.x=-Math.PI/2;arc.position.y=.32;
 arc.userData.uniqueStateMaterial=true;root.add(arc);receiver.arc=arc;
 const body=new THREE.BoxGeometry(.38,.26,.09),loop=new THREE.TorusGeometry(.125,.038,5,16,Math.PI);
 loop.translate(0,.13,0);
 const lock=new THREE.Mesh(mergeGeometries([body,loop]),arc.material);
 body.dispose();loop.dispose();lock.name='dock-lock';lock.position.set(0,1.67,1.01);
 root.add(lock);receiver.lock=lock;
 // Status graphics stay out of ray tests, including the hidden lock.
 frame.raycast=arc.raycast=lock.raycast=()=>{};
}
// These authored architecture/detail trees never animate or move with devices.
function freezeArchitecture(root){root.updateMatrixWorld(true);root.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false})}
// One linear falloff map for deck occlusion, light spill and the impact core.
function falloffMap(){
  const pixels=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const x=((i%64)-31.5)/32,y=((i>>6)-31.5)/32;
    pixels.fill(255,i*4,i*4+3);
    pixels[i*4+3]=255*Math.max(0,1-x*x-y*y)**3;
  }
  const map=new THREE.DataTexture(pixels,64,64);
  map.magFilter=map.minFilter=THREE.LinearFilter;map.needsUpdate=true;
  return map;
}

export class ContactEffects {
  constructor(scene,marker){
    this.marker=marker;
    const map=falloffMap(),plane=new THREE.PlaneGeometry();
    this.shadows=[];this.heights=new Float64Array(5).fill(NaN);
    // The largest cargo manifest has four cells. Reserve an extra slot for the suit.
    for(let i=0;i<5;i++){
      const mesh=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({
        map,color:0x010911,transparent:true,depthWrite:false
      }));
      mesh.rotation.x=-Math.PI/2;mesh.visible=false;
      this.shadows.push(mesh);scene.add(mesh);
    }
    const glow={map,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending};
    this.flash=new THREE.Sprite(new THREE.SpriteMaterial({...glow,depthTest:false}));
    this.flash.renderOrder=5;
    this.spill=new THREE.Sprite(new THREE.SpriteMaterial({...glow,color:0xff9f46}));
    this.spill.scale.setScalar(4.3);
    const geometry=new THREE.BufferGeometry();
    // Unit burst directions are immutable. Only the transform and draw range
    // change on impact, including the first frame after a tier change.
    this.positions=new THREE.BufferAttribute(new Float32Array(900),3);
    for(let i=0;i<this.positions.count;i++){
      const a=i*2.39996,r=.7+.1*(i%7);
      this.positions.setXYZ(i,r*Math.cos(a),r*Math.sin(i*4.1),r*Math.sin(a));
    }
    geometry.setAttribute('position',this.positions);
    this.sparks=new THREE.Points(geometry,new THREE.PointsMaterial({
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,size:.17
    }));
    this.sparks.frustumCulled=false;
    this.fringe=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({...glow,size:.62}));
    this.fringe.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(240),3));
    this.fringe.frustumCulled=false;this.fringe.matrixAutoUpdate=false;
    scene.add(this.flash,this.spill,this.sparks,this.fringe);
    this.spill.visible=this.fringe.visible=false;
    this.reset();
  }
  reset(){
    this.path=null;this.beamTier=null;this.age=2;this.shake=0;this.flash.visible=this.sparks.visible=false;
    this.marker.removeAttribute('data-contact');
  }
  trigger(p,strength,dock,reduced){
    this.age=0;this.strength=strength;this.still=reduced;
    this.marker.dataset.contact=dock?'dock':'impact';
    this.flash.position.fromArray(p);
    this.flash.material.color.setHex(dock?0x66ffec:0xff993d);
    this.sparks.material.color.setHex(dock?0xadffff:0xffdb83);
  }
  update(physics,dock,tier,stars,dt,reduced){
    const objects=physics.objects;
    for(let i=0;i<this.shadows.length;i++){
      const mesh=this.shadows[i];
      mesh.visible=i<=objects.length;
      if(!mesh.visible)continue;
      const p=i?objects[i-1].positionData:physics.playerPositionData;
      if(mesh.position.x!==p[0]||mesh.position.z!==p[2])mesh.position.set(p[0],.034,p[2]);
      if(this.heights[i]===p[1])continue;
      this.heights[i]=p[1];
      const lift=Math.max(0,p[1]-(i ? .55 : .74)),size=(i?2.7:2.1)+lift*.38;
      mesh.scale.set(size,size*.88,1);
      mesh.material.opacity=.86/(1+lift*.55);
    }
    this.spill.visible=!!dock&&tier.ring;
    if(this.spill.visible){
      if(!this.spill.position.equals(dock.pos))this.spill.position.copy(dock.pos);
      const opacity=tier.shadows ? .22 : .11;
      if(this.spill.material.opacity!==opacity)this.spill.material.opacity=opacity;
    }
    const age=this.age;
    if(age<1){
      this.age+=dt;
      if(this.age>=1)this.marker.removeAttribute('data-contact');
    }
    if(reduced)this.still=true;
    const active=!this.still&&age<.36;
    this.shake=active&&age<.19 ? .068*this.strength*Math.cos(age*62)*(1-age/.19)**2:0;
    this.flash.visible=active&&age<.15;
    if(this.flash.visible){
      this.flash.scale.setScalar((1.8+age*12)*this.strength);
      this.flash.material.opacity=.88*(1-age/.15)**2;
    }
    const count=active?Math.ceil(tier.stars*.16*this.strength):0;
    this.sparks.visible=count>0;
    if(count){
      this.sparks.position.copy(this.flash.position);
      this.sparks.position.y-=age*age;
      this.sparks.scale.setScalar(.5+this.strength*(1-(1-age/.36)**3));
      this.sparks.geometry.setDrawRange(0,count);
      this.sparks.material.opacity=(1-age/.36)**2;
    }
    stars.setDrawRange(0,tier.stars-count);
    return active&&age<.055;
  }
  beam(line,n,tier,stars,path){
    const glow=this.fringe;
    glow.visible=n>1&&tier.ring;
    if(!glow.visible)return;
    // Optics paths are replaced on puzzle revision. For a moving tether,
    // transform a unit strip instead of interpolating each sample again.
    const src=line.geometry.attributes.position.array;
    if(this.path!==path||this.beamTier!==tier){
      this.path=path;this.beamTier=tier;
      const steps=tier.shadows?16:8,dst=glow.geometry.attributes.position;
      let k=0;
      for(let j=0;j<3*(n-1);j+=3)for(let i=0;i<steps;i++){
        const t=i/steps;
        if(path)dst.setXYZ(k++,src[j]*(1-t)+src[j+3]*t,src[j+1]*(1-t)+src[j+4]*t,src[j+2]*(1-t)+src[j+5]*t);
        else dst.setXYZ(k++,t,0,0);
      }
      dst.needsUpdate=true;glow.geometry.setDrawRange(0,k);
      glow.material.color.copy(line.material.color);
      glow.material.opacity=tier.shadows ? .34 : .18;
      glow.matrix.identity();glow.matrixWorldNeedsUpdate=true;
    }
    if(!path){
      const m=glow.matrix.elements;
      m[0]=src[3]-src[0];m[1]=src[4]-src[1];m[2]=src[5]-src[2];
      m[12]=src[0];m[13]=src[1];m[14]=src[2];
      glow.matrixWorldNeedsUpdate=true;
    }
    stars.setDrawRange(0,stars.drawRange.count-glow.geometry.drawRange.count);
  }
}

export class StationView {
  constructor(canvas,settings){
    this.canvas=canvas;this.settings=settings;this.scene=new THREE.Scene();this.scene.background=new THREE.Color('#06131f');this.scene.fog=new THREE.FogExp2('#091928',.011);
    this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.09;
    const gl=this.renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');this.software=/swiftshader|llvmpipe|software/i.test(debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'');
    this.quality=new AdaptiveQuality(settings.quality);this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    this.camera=new THREE.PerspectiveCamera(44,1,.1,300);this.camera.position.set(15,17,22);this.target=new THREE.Vector3(0,2,0);this.cameraPose=new Float64Array(6).fill(NaN);this.mode='fixed';this.yaw=0;this.title=false;this.titleAngle=0;
    this.scene.add(new THREE.HemisphereLight('#c6e9ee','#334564',1.55));
    this.key=new THREE.DirectionalLight('#fff1d9',3.45);this.key.position.set(-6,15,7);this.key.castShadow=true;this.key.shadow.mapSize.set(1024,1024);Object.assign(this.key.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:34});this.key.shadow.bias=-.00045;this.key.shadow.normalBias=.025;this.scene.add(this.key);
    const rim=new THREE.DirectionalLight(0x78dfff,1.85);
    rim.position.set(5,4,-9);this.scene.add(rim);
    const amber=new THREE.PointLight('#ffb86d',35,30,2);amber.position.set(-6,7,-5);this.scene.add(amber);const cyan=new THREE.PointLight('#71c4d8',32,28,2);cyan.position.set(7,4,4);this.scene.add(cyan);
    const stars=new Float32Array(900);for(let i=0;i<300;i++){const a=i*2.39996,r=65+(i%17);stars[i*3]=Math.cos(a)*r;stars[i*3+1]=10+(i%31)*2;stars[i*3+2]=Math.sin(a)*r}
    const sg=this.stars=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(stars,3));this.scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:'#bfd3e7',size:.14,sizeAttenuation:true})));
    const planet=new THREE.Mesh(new THREE.SphereGeometry(24,40,24),new THREE.MeshStandardMaterial({color:'#253f56',roughness:.95,metalness:.1}));planet.position.set(-45,-11,-70);this.scene.add(planet);
    const ring=this.planetRing=new THREE.Mesh(new THREE.TorusGeometry(32,.2,8,120),new THREE.MeshBasicMaterial({color:'#7a9bab'}));ring.rotation.x=1.2;ring.position.copy(planet.position);this.scene.add(ring);
    this.skinnedDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
    this.astronaut=dress(createAstronaut());
    if(this.software)useVertexLighting(this.astronaut);
    batchSuit(this.astronaut,this.software);
    this.astronaut.traverse(o=>{
      if(!o.isSkinnedMesh)o.castShadow=false;
      if(o.isSkinnedMesh&&o.castShadow)o.customDepthMaterial=this.skinnedDepthMaterial;
    });
    this.astronaut.scale.setScalar(.75);this.scene.add(this.astronaut);this.raycaster=new THREE.Raycaster();this.pointer=new THREE.Vector2();this.devices=[];this.cache=new Map();this.roomGroup=null;this.beam=null;
    this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(canvas);
    // Reserve painted HUD bounds. Only measure after content or viewport changes.
    this.hudBlocks=Array.from(document.querySelectorAll('.objective,.telemetry,.proximity,#joystick,.vertical,#toast'),element=>({element,fixed:true}));
    this.hudObserver=new ResizeObserver(()=>{this.hudDirty=true});
    for(const block of this.hudBlocks)this.hudObserver.observe(block.element);
    this.bodyBlock={fixed:true};
    this.markerLayer=document.createElement('div');this.markerLayer.id='world-markers';canvas.parentElement.append(this.markerLayer);
    this.playerMarker=document.createElement('span');this.playerMarker.className='player-marker';this.playerMarker.textContent='▽ 你';this.markerLayer.append(this.playerMarker);
    this.effects=new ContactEffects(this.scene,this.playerMarker);this.resize();
    this.altitudeLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:'#8dc5d0',transparent:true,opacity:.5,depthTest:false}));this.scene.add(this.altitudeLine);this.labels=[];this.projection=new THREE.Vector3();this.playerPosition=new THREE.Vector3();this.debrisScratch=[0,0,0];this.pressureScratch={};
  }
  frameTitle(enabled,angle=0){
    this.title=enabled;
    this.titleAngle=THREE.MathUtils.clamp(angle,-.48,.48);
    const {width,height}=this.viewport;
    if(enabled&&width>900)this.camera.setViewOffset(width,height,-width*.202,0,width,height);
    else this.camera.clearViewOffset();
    this.dirty=true;
  }
  resize(){
    this.quality.select(this.settings.quality);
    const tier=this.quality.level,w=this.canvas.clientWidth,h=this.canvas.clientHeight;
    if(!w||!h||this.contextLost)return;
    this.hudDirty=true;this.viewport={width:w,height:h};this.markerSizesDirty=true;
    const limit=this.software?Math.min(1,(tier.name==='low'?640:tier.name==='mid'?800:Math.max(960,w*2/3))/w):Infinity;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,tier.dpr,limit));
    this.renderer.setSize(w,h,false);
    this.camera.aspect=w/h;this.camera.updateProjectionMatrix();if(this.title)this.frameTitle(true,this.titleAngle);
    this.key.castShadow=this.renderer.shadowMap.enabled=tier.shadows&&!this.software;
    this.canvas.dataset.tier=tier.name;
    this.canvas.parentElement.classList.toggle('reduce-motion',this.settings.reducedMotion);
    if(this.settings.reducedMotion)this.effects.still=true;
    // An automatic switch can occur between update and the GL submission.
    this.effects.fringe.visible=this.effects.sparks.visible=false;
    if(!tier.ring)this.effects.spill.visible=false;
    this.stars.setDrawRange(0,tier.stars);
    this.planetRing.visible=tier.ring;
    this.dirty=true;
  }

  addDevice(kind,pos,data={},state='offline'){const mesh=dress(createDevice(kind,state));
    mesh.traverse(o=>{if(o.isMesh)o.castShadow=o.name.startsWith('door-panel')});
    if(this.software)useVertexLighting(mesh);batchDevice(mesh,this.software);mesh.position.fromArray(pos);this.roomGroup.add(mesh);const d={kind,mesh,pos:new THREE.Vector3(...pos),anchor:{x:0,y:0,anchorX:0,width:100,height:24,hidden:false,displaced:false,avoidX:NaN},...data};mesh.userData.interaction=d;this.devices.push(d);return d}
  createMarkers(){for(const l of this.labels)l.remove();this.labels=[];this.dockingMarkerOrder=0;this.dockingMarkerCenter=null;this.clampedMarkerCenters={target:null,crate:null};this.markerSizesDirty=true;this.markerItems=this.hudBlocks.slice();this.hudDirty=true;this.playerAnchor={x:0,y:0,anchorX:0,width:45,height:20,hidden:false};this.markerItems.push(this.playerAnchor,this.bodyBlock);for(const d of this.devices){if(d.id==='oxygen'||d.id==='light-target')continue;const el=document.createElement('span');el.className='world-marker';el.dataset.device=d.id;el.textContent=d.id==='tools'?'◆ 裝備架 · F':d.id==='exit'?'↗ 艙門':d.id==='signal'?'≋ 訊號':d.id==='crate'?`▣ ${this.puzzle?.activeObjectId?.replace('crate-cell-','電芯 ')||'電池'}`:d.id==='target'?`▧ 插座 ${this.puzzle?.phaseIndex!==undefined?this.puzzle.phaseIndex+1:''}`:d.id==='ending'?'◆ 能源終端':d.id==='hazard'?(this.room.hazard==='arc'?'⚡ 電弧':this.room.hazard==='debris'?'◇ 碎片':'≋ 洩漏'):d.id.startsWith('mirror')?`鏡 ${d.index+1}`:d.id.startsWith('valve')?`閥 ${d.index+1}`:d.label;if(d.id==='crate'||d.id==='target'){const line=document.createElement('span');line.className='marker-leader';line.dataset.marker=d.id;line.hidden=true;line.setAttribute('aria-hidden','true');this.markerLayer.append(line);this.labels.push(line);d.markerLeader=line}this.markerLayer.append(el);this.labels.push(el);d.marker=el;d.markerPower=undefined;d.markerAngle=undefined;d.direct=undefined;d.anchor.avoidX=NaN;d.anchor.lastX=NaN;d.anchor.lastY=NaN;d.anchor.element=el;d.anchor.device=d;this.initMarkerTransform(d.anchor);if(d.markerLeader)this.markerItems.splice(this.hudBlocks.length+2,0,d.anchor);
      else this.markerItems.push(d.anchor)}this.playerAnchor.element=this.playerMarker;this.initMarkerTransform(this.playerAnchor);this.markerInputs=new Float64Array(19+3*this.devices.length);this.leaderData=new Float64Array(this.markerItems.length*4).fill(NaN);this.markerData=new Float64Array(this.markerItems.length*MARKER_STRIDE);for(let i=0;i<this.markerItems.length;i++){this.markerItems[i].offset=i*MARKER_STRIDE;this.markerData[i*MARKER_STRIDE+5]=NaN;this.markerData[i*MARKER_STRIDE+8]=NaN;this.markerData[i*MARKER_STRIDE+9]=NaN}} // 換房時同時清除貼邊避讓記憶，其他文字及leader建立方式不變。
  initMarkerTransform(point){if(typeof CSSTranslate!=='function')return;point.cssX=CSS.px(0);point.cssY=CSS.px(0);point.cssTransform=new CSSTransformValue([new CSSTranslate(point.cssX,point.cssY),new CSSTranslate(CSS.percent(-50),CSS.percent(-100))]);const d=point.device;if(d?.markerLeader){d.leaderX=CSS.px(0);d.leaderY=CSS.px(0);d.leaderAngle=CSS.rad(0);d.leaderScale=new CSSScale(1,1);d.leaderTransform=new CSSTransformValue([new CSSTranslate(d.leaderX,d.leaderY),new CSSRotate(d.leaderAngle),d.leaderScale])}}
  projectMarker(position,lift,out){const data=this.markerData,oi=out.offset,v=this.projection;v.copy(position);v.y+=lift;v.project(this.camera);const {width,height}=this.viewport;const x=(v.x*.5+.5)*width,y=(-v.y*.5+.5)*height;data[oi+0]=data[oi+2]=THREE.MathUtils.clamp(x,55,width-55);data[oi+1]=THREE.MathUtils.clamp(y,130,height-100);out.hidden=v.z>1;data[oi+6]=x;data[oi+7]=y}
  placeMarker(point){const data=this.markerData,pi=point.offset,el=point.element;if(el.hidden!==point.hidden)el.hidden=point.hidden;const x=Math.round(data[pi+0]),y=Math.round(data[pi+1]);if(x!==data[pi+8]||y!==data[pi+9]){if(point.cssTransform){point.cssX.value=x;point.cssY.value=y;el.attributeStyleMap.set('transform',point.cssTransform)}else el.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-100%)`;data[pi+8]=x;data[pi+9]=y}}
  // Projection and collision resolution are deterministic for unchanged
  // camera, subject positions, labels and HUD bounds. Resize invalidates
  // marker sizes as well as the projection matrix.
  markersChanged(player,state){
    const a=this.markerInputs,m=this.camera.matrixWorld.elements;
    let dirty=this.markerSizesDirty||this.hudDirty;
    for(let i=0;i<16;i++)if(a[i]!==m[i]){a[i]=m[i];dirty=true}
    for(let i=0;i<3;i++)if(a[16+i]!==player[i]){a[16+i]=player[i];dirty=true}
    for(let i=0;i<this.devices.length;i++){
      const d=this.devices[i],k=19+i*3;
      if(!d.marker)continue;
      if(d.id.startsWith('mirror')&&(d.markerAngle!==state.angles[d.index]||d.direct!==this.settings.directHints))dirty=true;
      if(d.id==='power'&&d.markerPower!==state.circuitPowered)dirty=true;
      if(a[k]!==d.pos.x||a[k+1]!==d.pos.y||a[k+2]!==d.pos.z){
        a[k]=d.pos.x;a[k+1]=d.pos.y;a[k+2]=d.pos.z;dirty=true;
      }
    }
    return dirty;
  }
  updateMarkers(player,puzzleState){
    if(ArrayBuffer.isView(player))this.playerPosition.fromArray(player);else this.playerPosition.set(player.x,player.y,player.z);this.projectMarker(this.playerPosition,1.4,this.playerAnchor);
    for(let i=0;i<this.devices.length;i++){const d=this.devices[i];if(!d.marker)continue;
      if(d.id.startsWith('mirror')&&(d.markerAngle!==puzzleState.angles[d.index]||d.direct!==this.settings.directHints)){d.markerAngle=puzzleState.angles[d.index];d.direct=this.settings.directHints;d.marker.textContent=`鏡 ${d.index+1} · 刻度 ${d.markerAngle}${d.direct?' / '+this.puzzle.targetAngles[d.index]:''}`;this.markerSizesDirty=true}
      if(d.id==='power'&&d.markerPower!==puzzleState.circuitPowered){d.markerPower=puzzleState.circuitPowered;d.marker.textContent=d.markerPower?'光路供電 · F 斷電':'光路供電 · F 復電';this.markerSizesDirty=true}
      this.projectMarker(d.pos,d.id.startsWith('mirror')||d.id.startsWith('valve')?1.2:2.8,d.anchor);
    }
    if(this.markerSizesDirty){for(let i=0;i<this.markerItems.length;i++){const p=this.markerItems[i],pi=p.offset,data=this.markerData;if(p.fixed)continue;p.element.hidden=false;data[pi+3]=p.element.offsetWidth+2;data[pi+4]=p.element.offsetHeight}this.markerSizesDirty=false}
    const data=this.markerData,{width,height}=this.viewport;
    if(this.hudDirty){
      for(let i=0;i<this.hudBlocks.length;i++){
        const b=this.hudBlocks[i],k=b.offset,r=b.element.getBoundingClientRect();
        b.hidden=!r.width||!r.height;
        data[k]=r.left+r.width/2;data[k+1]=r.bottom;data[k+3]=r.width;data[k+4]=r.height;
      }
      this.hudDirty=false;
    }
    // Keep labels off the suit even while easing between the two cameras.
    const center=this.projection.copy(this.playerPosition).project(this.camera);
    const k=this.bodyBlock.offset,scale=height/Math.max(1,this.camera.position.distanceTo(this.playerPosition));
    data[k]=(center.x+1)*width/2;data[k+1]=(1-center.y)*height/2+scale;
    data[k+3]=scale*1.4;data[k+4]=scale*2;
    placeRuntimeMarkers(this.markerItems,width,data,height);
    for(let i=0;i<this.markerItems.length;i++){const p=this.markerItems[i],pi=p.offset,data=this.markerData;if(p.fixed)continue;this.placeMarker(p);const d=p.device;if(!d?.markerLeader)continue;const hidden=!p.displaced||p.hidden;if(d.markerLeader.hidden!==hidden)d.markerLeader.hidden=hidden;if(!d.markerLeader.hidden){const dx=data[pi+6]-data[pi+0],dy=data[pi+7]-data[pi+1];const angle=Math.atan2(dy,dx),length=Math.sqrt(dx*dx+dy*dy),li=i*4,cache=this.leaderData;if(cache[li]===data[pi]&&cache[li+1]===data[pi+1]&&cache[li+2]===angle&&cache[li+3]===length)continue;cache[li]=data[pi];cache[li+1]=data[pi+1];cache[li+2]=angle;cache[li+3]=length;if(d.leaderTransform){d.leaderX.value=data[pi+0];d.leaderY.value=data[pi+1];d.leaderAngle.value=angle;d.leaderScale.x=length;d.markerLeader.attributeStyleMap.set('transform',d.leaderTransform)}else d.markerLeader.style.transform=`translate3d(${data[pi+0]}px,${data[pi+1]}px,0) rotate(${angle}rad) scaleX(${length})`}}
  }

  load(room,puzzle,run){
    this.effects?.reset();
    // Detach before evicting the old group. The beam belongs to the view.
    this.beam?.removeFromParent();
    const identity=`${run.campaignVersion}:v${run.variantVersion}:${run.seed}`;if(this.cacheIdentity!==identity){this.clearRoomCache();this.cacheIdentity=identity}this.dirty=true;this.opticsKey=-1;this.optics=null;
    if(this.roomGroup)this.scene.remove(this.roomGroup);
    // Only one room is rendered. Cached rooms and work phases bound allocation to authored campaign content.
    const cacheKey=puzzle?.cacheKey||`${run.campaignVersion}:v${run.variantVersion}:${run.seed}:${room.id}`;if(this.cache.has(cacheKey)){const cached=this.cache.get(cacheKey);this.roomGroup=cached.group;this.devices=cached.devices;this.scene.add(this.roomGroup);this.room=room;this.puzzle=puzzle;this.refresh(run);this.createMarkers();this.cacheReferences();return}
    this.room=room;this.puzzle=puzzle;this.roomGroup=new THREE.Group();this.devices=[];this.scene.add(this.roomGroup);
    const theme=room.type==='safe'?'airlock':room.type==='signal'?'habitat':room.deck===3?'core':'maintenance';const architecture=batchArchitecture(createRoomKit(theme),room.visualRole);if(this.software){useVertexLighting(architecture);batchDevice(architecture,true);}this.roomGroup.add(architecture);freezeArchitecture(architecture);
    const details=batchArchitecture(createRoomDetails(room));if(this.software){useVertexLighting(details);batchDevice(details,true);}this.roomGroup.add(details);freezeArchitecture(details);
    const exit=this.addDevice('gate',[0,0,6.7],{id:'exit',label:'艙門 · 開啟航行圖',range:3.3},'powered');exit.mesh.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=o.name.startsWith('state-light') ? .35 : .13;o.userData.uniqueStateMaterial=true;o.castShadow=false;o.material.depthWrite=false}});
    if(room.type==='safe'){
      this.addDevice('oxygen',[-5,0,-3],{id:'oxygen',label:'安全補給 · 氧氣與艙服已回復',range:3},'powered');
      this.addDevice('console',[3,0,-2],{id:'tools',label:'裝備架 · 取得磁靴與牽引束',range:3},'powered');
    }
    if(room.signalId)this.addDevice('console',[-5,0,3],{id:'signal',label:'文字訊號 · F 讀取',range:3},'powered');
    if(room.endingTerminal)this.addDevice('beacon',[3,0,-3],{id:'ending',label:'能源終端 · 選擇訊號的去向',range:3.5},'powered');
    if(puzzle?.type==='momentum'){
      for(const object of puzzle.objects||[{id:'crate-battery',start:puzzle.crateStart}])this.addDevice('crate',object.start,{id:object.id===(puzzle.activeObjectId||'crate-battery')?'crate':object.id,objectId:object.id,label:object.id===(puzzle.activeObjectId||'crate-battery')?'目前電芯 · T 連接':`${Number(object.id.split('-').at(-1))<puzzle.phaseIndex+1?'✓':'▣'} 電芯 ${object.id.split('-').at(-1)} · ${Number(object.id.split('-').at(-1))<puzzle.phaseIndex+1?'已接通':'待運'}`,range:object.id===(puzzle.activeObjectId||'crate-battery')?4.2:0}).mesh.scale.setScalar(.7333);
      const receiver=this.addDevice('receiver',[puzzle.target[0],puzzle.target[1]-.72,puzzle.target[2]],{id:'target',label:'低速停靠接點 · 煞車保持 1.5 秒',range:3});receiver.pos.fromArray(puzzle.target);
      addDock(receiver);
      if(puzzle.routeEnabled){
        puzzle.railPoints.forEach((goal,index)=>{const pos=index===0?puzzle.railStartPosition||goal:goal;const d=this.addDevice('magnetic',[pos[0],pos[1]-.4,pos[2]],{id:`rail-${index}`,index,label:index===0?'磁軌升降 · F 進入上層 / Shift 離軌':`磁軌 ${index+1} · F 轉運 / Shift 離軌`,range:index===0?3.2:16},'ready');d.pos.fromArray(pos)});
        const line=new THREE.BufferGeometry().setFromPoints((puzzle.railStartPosition?[puzzle.railStartPosition,...puzzle.railPoints]:puzzle.railPoints).map(p=>new THREE.Vector3(...p)));this.roomGroup.add(new THREE.Line(line,new THREE.LineBasicMaterial({color:'#83d4e4'})));
        this.addDevice('console',[0,4.9,3],{id:'bypass',label:'上層旁路 · F 隔離本次危險',range:2.5},'ready').pos.fromArray(puzzle.bypassPosition);
      }
    }
    if(puzzle?.type==='reflection'){
      puzzle.mirrorPositions.forEach((pos,i)=>{const d=this.addDevice('mirror',[pos[0],0,pos[2]],{id:`mirror-${i}`,index:i,label:`鏡面 ${i+1} · F 旋轉刻度`,range:2.6});d.pos.fromArray(pos);const pivot=d.mesh.getObjectByName('mirror-pivot');if(pivot)pivot.position.y=pos[1];const stalk=d.mesh.getObjectByName('mirror-stalk');if(stalk){stalk.scale.y=pos[1]/1.65;stalk.position.y=pos[1]/2}const knob=d.mesh.getObjectByName('rotation-knob');if(knob)knob.position.y=pos[1];});
      const endpoint=[6,puzzle.mirrorPositions.at(-1)[1],-6];this.addDevice('receiver',[endpoint[0],endpoint[1]-.72,endpoint[2]],{id:'light-target',label:'光路接收器',range:0});
      if(puzzle.requiresIsolation){const d=this.addDevice('console',[0,-.1,4],{id:'power',label:'光路供電 · 斷電 → 調整鏡面 → 復電確認接收器',range:2.5},'powered');d.pos.fromArray(puzzle.powerPosition)}
      const emitter=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.7,12),new THREE.MeshStandardMaterial({color:'#e4b978',emissive:'#ad682a',emissiveIntensity:1}));emitter.position.set(-7,puzzle.mirrorPositions[0][1],-5);emitter.rotation.z=Math.PI/2;emitter.name='optical-emitter';this.roomGroup.add(emitter);
    }
    if(puzzle?.type==='airlock')puzzle.valvePositions.forEach((pos,i)=>{const d=this.addDevice('console',[pos[0],pos[1]-1.6,pos[2]],{id:`valve-${i}`,index:i,label:`閥 ${i+1} · ${puzzle.valveLabels[i]}`,range:2.5});d.pos.fromArray(pos)});
    if(puzzle?.type==='airlock'&&run.campaignVersion===2){for(let i=0;i<2;i++)this.addDevice('gate',[i?4:-4,0,-6.5],{id:`chamber-${i}`,label:i?'內腔 · 互鎖門':'外腔 · 互鎖門',range:0})}
    if(room.hazard)this.addDevice(room.hazard,room.hazard==='leak'?[7,2,-5]:room.hazard==='arc'?[0,1,-4]:[0,4,0],{id:'hazard',label:room.hazard==='arc'?'電弧 · 等待脈衝空檔':room.hazard==='debris'?'碎片 · 避開移動軌跡':'洩漏 · 遠離吸流區',range:2});
    instanceShells(this.roomGroup,this.devices,'console');
    instanceShells(this.roomGroup,this.devices,'gate');
    this.cache.set(cacheKey,{group:this.roomGroup,devices:this.devices});if(this.cache.size>16){const key=this.cache.keys().next().value,cached=this.cache.get(key);this.releaseRoom(cached.group);this.cache.delete(key)}this.refresh(run);this.createMarkers();this.cacheReferences();
  }
  cacheReferences(){
    if(!this.beam){
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(18),3));
      geometry.boundingSphere=new THREE.Sphere();
      this.beam=new THREE.Line(geometry,new THREE.LineBasicMaterial({color:'#ffc078',transparent:true,opacity:.95}));
      this.beam.frustumCulled=false;
      this.tetherColor=false;
    }
    // Three sorts transparent lines by their first visible bounds. Reset
    // unused vertices too when switching from a longer path to a tether.
    this.beam.geometry.attributes.position.array.fill(0);
    this.beamBoundsPending=true;
    this.beam.visible=false;
    this.beamPath=null;
    this.roomGroup.add(this.beam);
    this.scene.traverse(o=>{if(o.isMesh)o.matrixWorld.orbitCacheWinding=true});this.objectDevices=new Map(this.devices.filter(d=>d.objectId).map(d=>[d.objectId,d]));this.rails=this.devices.filter(d=>d.id.startsWith('rail-'));this.dock=this.devices.find(d=>d.id==='target');this.crateDevice=this.devices.find(d=>d.id==='crate');this.hazardDevice=this.devices.find(d=>d.id==='hazard');this.powerDevice=this.devices.find(d=>d.id==='power');this.emitter=this.roomGroup.getObjectByName('optical-emitter');this.mirrors=this.devices.filter(d=>d.id.startsWith('mirror'));for(const d of this.mirrors)d.pivot=d.mesh.getObjectByName('mirror-pivot');}
  refresh(run){for(const d of this.devices)if(['target','ending','light-target'].includes(d.id)||d.id.startsWith('mirror')||d.id.startsWith('valve'))setDeviceState(d.mesh,run.solvedPuzzles.includes(this.puzzle?.id)?'powered':'offline')}
  screenPosition(pos){const point=this.screenScratch ||=new THREE.Vector3();point.copy(pos).project(this.camera);return {x:(point.x*.5+.5)*this.canvas.clientWidth,y:(-.5*point.y+.5)*this.canvas.clientHeight};}
  nearest(pos,ignoreCargo=false){let best=null,min=Infinity;for(let i=0;i<this.devices.length;i++){const d=this.devices[i];if((ignoreCargo&&d.id==='crate')||d.id==='hazard'||d.id==='target'||d.id==='light-target'||d.id.startsWith('crate-cell-')||d.id.startsWith('chamber-')||d.disabled)continue;const dx=d.pos.x-pos.x,dy=d.pos.y-pos.y,dz=d.pos.z-pos.z,dist=dx*dx+dy*dy+dz*dz,range=d.range??3;if(dist<range*range&&dist<min){best=d;min=dist}}return best}
  nearestData(pos,ignoreCargo=false){let best=null,min=Infinity;for(let i=0;i<this.devices.length;i++){const d=this.devices[i];if((ignoreCargo&&d.id==='crate')||d.id==='hazard'||d.id==='target'||d.id==='light-target'||d.id.startsWith('crate-cell-')||d.id.startsWith('chamber-')||d.disabled)continue;const dx=d.pos.x-pos[0],dy=d.pos.y-pos[1],dz=d.pos.z-pos[2],dist=dx*dx+dy*dy+dz*dz,range=d.range??3;if(dist<range*range&&dist<min){best=d;min=dist}}return best}
  pick(x,y){const rect=this.canvas.getBoundingClientRect();this.pointer.set((x-rect.left)/rect.width*2-1,-(y-rect.top)/rect.height*2+1);this.raycaster.setFromCamera(this.pointer,this.camera);const hits=this.raycaster.intersectObjects(this.devices.map(d=>d.mesh),true);for(const hit of hits){let p=hit.object;while(p){if(p.userData.interaction)return p.userData.interaction;p=p.parent}}return null}
  update(physics,run,puzzleState,time,dt,input){
    const stamp=performance.now();
    this.needsRender=false;if(this.contextLost||(run.paused&&!this.dirty))return;this.dirty=false;this.needsRender=true;
    const p=physics.playerPositionData,v=physics.playerVelocityData;this.astronaut.position.set(p[0],p[1],p[2]);const moving=v[0]*v[0]+v[2]*v[2]>.15*.15;if(moving)this.astronaut.rotation.y=Math.atan2(v[0],v[2]);
    const reduced=this.settings.reducedMotion,tier=this.quality.level;
    const held=this.effects.update(physics,this.dock,tier,this.stars,run.paused?0:dt,reduced);
    if(!held)animateAstronaut(this.astronaut,run.status==='failed'?'damaged':physics.anchored?'anchored':input.brake?'brake':input.thrusting?'thrust':'idle',reduced?0:time,run.paused||reduced?0:dt);
    for(let i=0;i<physics.objects.length;i++){const object=physics.objects[i];const d=this.objectDevices.get(object.id);if(d){const c=object.positionData;d.mesh.position.set(c[0],c[1]-.5133,c[2]);d.pos.set(c[0],c[1],c[2])}}
    for(let i=0;i<this.rails.length;i++)this.rails[i].disabled=this.rails[i].index!==puzzleState.railIndex+1;
    if(this.dock){
      const locked=!puzzleState.practice&&run.solvedPuzzles.includes(this.puzzle.id);
      const progress=locked?1:Math.min(1,puzzleState.hold/this.puzzle.holdSeconds);
      this.dock.arc.geometry.setDrawRange(0,6*Math.floor(progress*64));
      this.dock.arc.visible=progress>0;
      this.dock.lock.visible=locked;
    }
    const key=puzzleState.revision;
    if(this.puzzle?.type==='reflection'&&key!==this.opticsKey){this.opticsKey=key;this.optics=traceOptics(this.puzzle,puzzleState.angles);if(this.puzzle.requiresIsolation&&!puzzleState.circuitPowered){this.optics.powered=false;this.optics.hitCount=0}if(this.emitter)this.emitter.visible=!this.puzzle.requiresIsolation||puzzleState.circuitPowered;if(this.powerDevice){setDeviceState(this.powerDevice.mesh,puzzleState.circuitPowered?'powered':'offline');this.powerDevice.label=(puzzleState.circuitPowered?'光路供電 · F 斷電':'光路供電 · F 復電')+' · 斷電 → 調整鏡面 → 復電確認接收器'}for(const d of this.mirrors)setDeviceState(d.mesh,this.optics.powered?'powered':d.index<this.optics.hitCount?'ready':'offline');const receiver=this.devices.find(d=>d.id==='light-target');if(receiver)setDeviceState(receiver.mesh,this.optics.powered?'powered':'offline');const n=this.normalScratch ||= new THREE.Vector3(),axis=this.axisScratch ||=new THREE.Vector3(0,0,1);for(const d of this.mirrors){const pivot=d.pivot;if(pivot&&this.optics.normals[d.index]){n.fromArray(this.optics.normals[d.index]);pivot.quaternion.setFromUnitVectors(axis,n);pivot.position.set(-n.x*.12,this.puzzle.mirrorPositions[d.index][1]-n.y*.12,-n.z*.12);}}}
    const optics=this.optics;
    if(this.puzzle?.type==='airlock'){const chamber=pressureState(puzzleState.sequence,this.pressureScratch,this.puzzle.sequence.length);for(let i=0;i<this.devices.length;i++){const d=this.devices[i];if(d.id==='chamber-0'||d.id==='chamber-1')setDeviceState(d.mesh,(d.id==='chamber-0'?chamber.outerOpen:chamber.innerOpen)?'powered':chamber.isolated?'ready':'offline')}}
    for(let i=0;i<this.devices.length;i++){const d=this.devices[i];if(d.id==='hazard'&&this.room.hazard==='arc')setDeviceState(d.mesh,arcPhase(time,this.puzzle?.stage)==='active'?'danger':arcPhase(time,this.puzzle?.stage)==='warning'?'ready':'offline');animateDevice(d.mesh,this.settings.reducedMotion?0:time);if(d.id==='hazard'&&this.room.hazard==='debris'){d.mesh.visible=!puzzleState.bypass;d.mesh.position.fromArray(debrisPosition(time,this.debrisScratch,this.puzzle?.stage));d.pos.copy(d.mesh.position)}}
    const beamPosition=this.beam.geometry.attributes.position;let count=0;
    if(physics.tethered&&physics.crate){const c=physics.cratePositionData;beamPosition.setXYZ(0,p[0],p[1],p[2]);beamPosition.setXYZ(1,c[0],c[1],c[2]);count=2}
    else if(this.puzzle?.type==='reflection'&&optics&&(!this.puzzle.requiresIsolation||puzzleState.circuitPowered)){if(this.beamPath!==optics)for(let i=0;i<optics.path.length;i++){const point=optics.path[i];beamPosition.setXYZ(i,point[0],point[1],point[2])}count=optics.path.length}
    this.beam.visible=count>0;
    const path=physics.tethered?null:optics;
    if(count&&(!path||path!==this.beamPath)){
      beamPosition.needsUpdate=true;
      if(this.beam.geometry.drawRange.count!==count)this.beam.geometry.setDrawRange(0,count);
      if(this.beamBoundsPending){
        this.beam.geometry.computeBoundingSphere();
        this.beamBoundsPending=false;
      }
    }
    if(count&&this.tetherColor!==physics.tethered){
      this.tetherColor=physics.tethered;
      this.beam.material.color.setHex(physics.tethered?0x83d4e4:0xffc078);
    }
    this.beamPath=path;
    this.effects.beam(this.beam,count,tier,this.stars,path);
    const goal=this.goalScratch ||=new THREE.Vector3(),look=this.lookScratch ||=new THREE.Vector3();
    if(this.title&&this.viewport.width>900){
      const a=this.titleAngle;
      goal.set(15*Math.cos(a)+22*Math.sin(a),17,22*Math.cos(a)-15*Math.sin(a));
      look.set(0,2.5,0);
    }else if(this.mode==='fixed'){const narrow=this.camera.aspect<.85;goal.set(narrow?22:15,narrow?25:17,narrow?32:22);look.set(0,2.5,0)}
    else {goal.set(p[0]+Math.sin(this.yaw)*7,p[1]+4,p[2]+Math.cos(this.yaw)*7);goal.x=THREE.MathUtils.clamp(goal.x,-8,8);goal.y=Math.min(goal.y,7.7);goal.z=THREE.MathUtils.clamp(goal.z,-7.7,12);look.set(p[0],p[1],p[2])}
    const blend=this.title||this.settings.reducedMotion?1:1-Math.exp(-dt*6);this.camera.position.lerp(goal,blend);this.target.lerp(look,blend);
    const pose=this.cameraPose,cp=this.camera.position,ct=this.target;
    if(pose[0]!==cp.x||pose[1]!==cp.y||pose[2]!==cp.z||pose[3]!==ct.x||pose[4]!==ct.y||pose[5]!==ct.z){this.camera.lookAt(ct);pose[0]=cp.x;pose[1]=cp.y;pose[2]=cp.z;pose[3]=ct.x;pose[4]=ct.y;pose[5]=ct.z}
    // Apply recoil after tracking. Never integrate it into the next camera goal.
    if(this.effects.shake){
      this.camera.rotateZ(this.effects.shake*.085);
      this.camera.rotateX(this.effects.shake*.04);
      pose[0]=NaN;
    }
    this.camera.updateMatrixWorld();if(this.markersChanged(p,puzzleState))this.updateMarkers(p,puzzleState);
    const altitude=this.altitudeLine.geometry.attributes.position;if(altitude.array[3]!==p[0]||altitude.array[4]!==p[1]||altitude.array[5]!==p[2]){altitude.setXYZ(0,p[0],.05,p[2]);altitude.setXYZ(1,p[0],p[1],p[2]);altitude.needsUpdate=true}this.altitudeLine.frustumCulled=false;
    this.updateMs=performance.now()-stamp;
  }
  releaseRoom(group){
    const geometries=new Set(),materials=new Set();
    group.traverse(o=>{
      if(o.isInstancedMesh)o.dispose();
      if(o.geometry)geometries.add(o.geometry);
      if(o.userData.uniqueStateMaterial&&o.material)materials.add(o.material);
    });
    for(const g of geometries)g.dispose();
    for(const m of materials)m.dispose();
    group.removeFromParent();
  }
  clearRoomCache(){for(const item of this.cache.values())this.releaseRoom(item.group);this.cache.clear()}
  render(now,interval,start,active){
    if(!this.needsRender||this.contextLost)return;
    // Pair the previous frame's CPU cost with its presentation interval.
    // Resize before drawing so the switch never presents a cleared buffer.
    if(active&&this.quality.sample(now,interval,this.lastWork||0))this.resize();
    this.renderCount=(this.renderCount||0)+1;
    this.renderer.render(this.scene,this.camera);
    this.lastWork=active?performance.now()-start:0;
    this.needsRender=false;
  }
  dispose(){this.resizeObserver.disconnect();this.hudObserver.disconnect();this.markerLayer.remove();const gs=new Set(),ms=new Set(),ts=new Set();const collect=g=>g.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v)}});collect(this.scene);for(const c of this.cache.values())collect(c.group);for(const t of ts)t.dispose();for(const m of ms)m.dispose();for(const g of gs)g.dispose();this.cache.clear();this.skinnedDepthMaterial?.dispose();this.renderer.dispose()}
  telemetry(){if(!this.gpu){const gl=this.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');this.gpu={vendor:ext?gl.getParameter(ext.UNMASKED_VENDOR_WEBGL):gl.getParameter(gl.VENDOR),renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)}}return {updateMs:this.updateMs,renderCount:this.renderCount,roomCache:this.cache.size,gpu:this.gpu,drawCalls:this.renderer.info.render.calls,triangles:this.renderer.info.render.triangles,geometries:this.renderer.info.memory.geometries,textures:this.renderer.info.memory.textures,quality:this.quality.level.name,qualityMode:this.quality.mode,
    emaMs:this.quality.emaMs,workMs:this.quality.workMs,reason:this.quality.reason,
    effects:this.planetRing.visible?'planet-ring':'minimal',shadows:this.renderer.shadowMap.enabled,
    particleCap:this.quality.level.stars,software:this.software,drawingBuffer:[this.canvas.width,this.canvas.height],dpr:this.renderer.getPixelRatio(),camera:this.mode,titleAngle:this.titleAngle,yaw:this.yaw}}
}

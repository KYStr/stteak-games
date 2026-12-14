import {fileURLToPath} from 'node:url';
import {unlockFixture} from './fixtures.mjs';
import {busyRoom,probePage} from './probe-page.mjs';

// Installed before Three creates the world context. Count submissions between
// animate boundaries, independent of renderer.info's mid-frame reset.
export function graphicsProbe(){
 const native=HTMLCanvasElement.prototype.getContext;
 HTMLCanvasElement.prototype.getContext=function(kind,...args){
  const gl=native.call(this,kind,...args);
  if(this.id!=='world'||kind!=='webgl2'||!gl||gl.__orbitTracked)return gl;
  gl.__orbitTracked=true;
  const budget=window.testTextureBudget={bytes:0,peakBytes:0,uploads:0,renderbufferBytes:0,unknown:[],restores:0};
  const live=new Map(),bound=new Map(),buffers=new Map(),shaders=new WeakMap(),programs=new WeakMap();
  let unit=gl.TEXTURE0,rb,shader,offscreen=false;
  const hook=(name,fn)=>{
   if(!gl[name])return;
   const original=gl[name].bind(gl);
   gl[name]=function(...a){const value=original(...a);fn(...a);return value};
  };
  const sizes=new Map();
  for(const [bytes,names] of [[1,'R8 ALPHA LUMINANCE RED'],[2,'RG8 RG R16F DEPTH_COMPONENT16 RGB565 RGBA4'],[3,'RGB8 RGB SRGB8'],[4,'RGBA8 RGBA SRGB8_ALPHA8 R32F RG16F DEPTH_COMPONENT24 DEPTH24_STENCIL8 DEPTH_COMPONENT32F'],[8,'RGBA16F RG32F'],[12,'RGB32F'],[16,'RGBA32F']]){
   for(const name of names.split(' '))if(gl[name]!=null)sizes.set(gl[name],bytes);
  }
  function size(format,type){
   if(!sizes.has(format)){budget.unknown.push(format);return 0}
   const scalar=[gl.RGBA,gl.RGB,gl.RED,gl.RG].includes(format);
   return sizes.get(format)*(!scalar?1:type===gl.FLOAT?4:type===gl.HALF_FLOAT?2:1);
  }
  hook('activeTexture',u=>unit=u);
  hook('bindTexture',(t,x)=>bound.set(unit+':'+t,x));
  hook('deleteTexture',x=>{
   for(const entry of live.get(x)?.values()||[])budget.bytes-=entry.bytes;
   live.delete(x);
  });
  function allocate(t,level,format,w,h,depth,type){
   const x=bound.get(unit+':'+(t>=34069&&t<=34074?gl.TEXTURE_CUBE_MAP:t));
   if(!x||!(w*h*depth>0)){budget.unknown.push([t,w,h,depth]);return}
   if(!live.has(x))live.set(x,new Map());
   const entries=live.get(x),key=t+':'+level,bytes=w*h*depth*size(format,type);
   budget.bytes+=bytes-(entries.get(key)?.bytes||0);
   entries.set(key,{unit,t,level,format,type,w,h,depth,bytes});
   budget.peakBytes=Math.max(budget.bytes,budget.peakBytes);
   budget.uploads++;
  }
  for(const dim of [2,3]){
   hook('texImage'+dim+'D',(...a)=>{
    const [t,l,f,w,h,source]=a;
    if(a.length===6)allocate(t,l,f,source.width,source.height,1,h);
    else allocate(t,l,f,w,h,dim===3?a[5]:1,a[dim+5]);
   });
   hook('texStorage'+dim+'D',(t,n,f,w,h,d=1)=>{
    for(let i=0;i<n;i++)for(let face=0;face<(t===gl.TEXTURE_CUBE_MAP?6:1);face++)
     allocate(t===gl.TEXTURE_CUBE_MAP?34069+face:t,i,f,Math.max(1,w>>i),Math.max(1,h>>i),t===gl.TEXTURE_3D?Math.max(1,d>>i):d,null);
   });
   hook('compressedTexImage'+dim+'D',()=>budget.unknown.push('compressed storage'));
  }
  hook('generateMipmap',t=>{
   const entries=live.get(bound.get(unit+':'+t));
   for(const e of [...entries?.values()||[]].filter(e=>!e.level)){
    for(let i=1;i<=Math.floor(Math.log2(Math.max(e.w,e.h,t===gl.TEXTURE_3D?e.depth:1)));i++)
     allocate(e.t,i,e.format,Math.max(1,e.w>>i),Math.max(1,e.h>>i),t===gl.TEXTURE_3D?Math.max(1,e.depth>>i):e.depth,e.type);
   }
  });
  hook('bindRenderbuffer',(_,x)=>rb=x);
  function storage(_,samples,format,w,h){
   const bytes=w*h*Math.max(1,samples)*size(format);
   budget.renderbufferBytes+=bytes-(buffers.get(rb)?.bytes||0);
   buffers.set(rb,{samples,format,w,h,bytes});
  }
  hook('renderbufferStorage',(t,...a)=>storage(t,1,...a));
  hook('renderbufferStorageMultisample',storage);
  hook('deleteRenderbuffer',x=>{budget.renderbufferBytes-=buffers.get(x)?.bytes||0;buffers.delete(x)});
  this.addEventListener('webglcontextrestored',()=>{
   live.clear();bound.clear();buffers.clear();unit=gl.TEXTURE0;
   budget.bytes=budget.renderbufferBytes=0;budget.restores++;
  });
  window.ledger=()=>({...budget,entries:[...live.values()].map(m=>[...m.values()]),renderbuffers:[...buffers.values()]});
  hook('shaderSource',(x,s)=>shaders.set(x,s.match(/#define SHADER_TYPE (\w+)/)?.[1]));
  hook('attachShader',(p,x)=>programs.set(p,shaders.get(x)));
  hook('useProgram',p=>shader=programs.get(p));
  hook('bindFramebuffer',(t,x)=>{if(t!==gl.READ_FRAMEBUFFER)offscreen=!!x});
  function pass(){return {calls:0,triangles:0,lines:0,points:0,instances:0}}
  const passes={main:pass(),shadow:pass(),post:pass()};
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=fn=>fn.name!=='animate'?raf(fn):raf(t=>{
   for(const p of Object.values(passes))Object.assign(p,pass());
   fn(t);
  });
  for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
   hook(name,(...a)=>{
    const [mode]=a,n=a[name.includes('Arrays')?2:1],instances=name.endsWith('Instanced')?a.at(-1):1;
    const p=/^Mesh(Depth|Distance)Material$/.test(shader)&&offscreen?passes.shadow:
     /ShaderMaterial/.test(shader)&&n<=6?passes.post:passes.main;
    p.calls++;p.instances+=instances;
    if(mode===gl.TRIANGLES)p.triangles+=Math.floor(n/3)*instances;
    else if(mode>=gl.TRIANGLE_STRIP)p.triangles+=Math.max(0,n-2)*instances;
    else if(mode===gl.POINTS)p.points+=n*instances;
    else p.lines+=(mode===gl.LINES?Math.floor(n/2):mode===gl.LINE_LOOP?n:n-1)*instances;
   });
  }
  window.frameCounts=()=>{
   const s=snap(),{renderCount,drawCalls,triangles,camera,quality}=s.renderer;
   return {room:s.roomId,phase:s.phaseIndex,seed:s.seed,modal:s.modal,renderCount,camera,quality,renderer:{drawCalls,triangles},
    passes:structuredClone(passes),calls:Object.values(passes).reduce((n,p)=>n+p.calls,0),triangles:Object.values(passes).reduce((n,p)=>n+p.triangles,0)};
  };
  return gl;
 };
}

export function sceneShots(browser,url,dir,width){
 return probePage(browser,url,{width,init:[graphicsProbe]},async page=>{
  const shots=[];
  for(const scene of ['title','action','busy']){
   if(scene==='action'){
    await unlockFixture(page,{room:'room-d2-cargo'});
    await page.click('#continue');
   }
   if(scene==='busy')await page.evaluate(room=>{key('w',false);restartTo(room)},busyRoom);
   await page.waitForTimeout(1100);
   // Screen-space smoke diagnostic. High-contrast A/B/A reversals with
   // a fixed camera merit review. Animated lights can also cause these.
   const flicker=scene==='title'?null:await page.evaluate(async()=>{
    const gl=document.querySelector('#world').getContext('webgl2'),pixels=new Uint8Array(256*144*4);
    const frames=[];
    for(let i=0;i<5;i++){
     await frame();
     gl.readPixels((gl.drawingBufferWidth-256)>>1,(gl.drawingBufferHeight-144)>>1,256,144,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
     frames.push(pixels.slice());
    }
    let reversals=0;
    for(let i=0;i<pixels.length;i+=4){
     const values=frames.map(f=>(f[i]+2*f[i+1]+f[i+2])/4);
     if(Math.abs(values[0]-values[1])>60&&values.every((v,j)=>Math.abs(v-values[j%2])<10))reversals++;
    }
    return {frames:frames.length,pixels:pixels.length/4,reversals};
   });
   if(scene!=='title')await page.evaluate(async()=>{key('w');await wait(420)});
   const state=()=>page.evaluate(async()=>{
    await frame();
    const s=snap(),gl=document.querySelector('#world').getContext('webgl2');
    return {...frameCounts(),status:s.status,velocity:s.velocity,steps:s.simulationSteps,input:s.input,
     glError:gl.getError(),lost:gl.isContextLost(),missingImages:[...document.images].filter(x=>!x.naturalWidth).map(x=>x.src)};
   });
   const before=await state(),file=scene+'-'+width+'.png';
   await page.screenshot({path:fileURLToPath(new URL(file,dir)),scale:'css'});
   shots.push({scene,file,flicker,before,after:await state()});
  }
  return {width,shots};
 });
}

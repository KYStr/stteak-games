import {numericStorage} from './numeric-fields.js';
import * as THREE from './vendor/three.module.js'; // 只沿用正式渲染數學，不建立額外renderer或狀態通道。
const EMPTY_HEALTH=Object.freeze([]);
const finite = value => Number.isFinite(value); // 非有限數值一律不能證明可見。
function matrixOkay(matrix){
  if(!matrix)return false;const e=matrix.elements;if(!e||e.length!==16)return false;
  for(let i=0;i<16;i++){const n=e[i];if(typeof n!=='number'||n-n!==0)return false;}return true;
}
const sameMatrix = (matrix,values) => {if(!matrixOkay(matrix))return false;for(let i=0;i<16;i++)if(matrix.elements[i]!==values[i])return false;return true;}; // 快取失效不可沿用舊界。
export const CUE_VIEW_LIMITS = Object.freeze({ nodes: 512, health: 2, vertices: 2048 }); // 這是有限工作量，不是實測耗時承諾。
function geometryStamp(geometry) { // 只接受普通不可變警示幾何，不接受未知shader變形。
  const position = geometry?.attributes?.position, index = geometry?.index; // 讀取實際將提交的geometry。
  if (!position || !Number.isSafeInteger(position.count) || position.count < 3 || position.count > CUE_VIEW_LIMITS.vertices || position.itemSize !== 3 || position.isInterleavedBufferAttribute) return null; // 拒絕超限或未知格式。
  const start = geometry.drawRange.start, count = geometry.drawRange.count, available = index?.count ?? position.count; // Infinity是Three正式預設drawRange，以下用有限實際數量裁切。
  if (!Number.isSafeInteger(available) || available < 2 || !finite(start) || start < 0 || !Number.isSafeInteger(start) || !(count === Infinity || Number.isSafeInteger(count) && count > 0) || Math.min(count, available - start) < 2) return null; // 空draw不可作提交證據。
  for (let i = 0; i < position.count; i++) if (![position.getX(i), position.getY(i), position.getZ(i)].every(finite)) return null; // 僅建快取時掃有限頂點。
  geometry.computeBoundingBox(); // 只更新幾何呈現快取，不改遊戲資料。
  if (!geometry.boundingBox || geometry.boundingBox.isEmpty() || ![...geometry.boundingBox.min, ...geometry.boundingBox.max].every(finite)) return null; // 無有效界即不播。
  return { geometry, position, index, version: position.version, indexVersion: index?.version, count: position.count, indexCount: index?.count, start, drawCount: count, box: geometry.boundingBox.clone() }; // 私有呈現快取不進DOM。
} // 結束一次性幾何驗證。
function stampCurrent(stamp, object) { // 每幀只核固定欄位，避免重掃頂點。
  const geometry = object?.geometry, position = geometry?.attributes?.position, index = geometry?.index; // 取當前提交引用。
  return !!stamp && geometry === stamp.geometry && position === stamp.position && index === stamp.index && position.version === stamp.version && position.count === stamp.count && index?.version === stamp.indexVersion && index?.count === stamp.indexCount && geometry.drawRange.start === stamp.start && geometry.drawRange.count === stamp.drawCount; // 任一改變都須重新建立。
} // 結束快取有效性。
function warningMaterial(material) { // 與原扇形可見材質的窄契約一致。
  if(!material)return false;
  const values=numericStorage(material);
  // Keep the typed value out of a tagged value/undefined conditional merge.
  if(values){if(!Number.isFinite(values[0])||values[0]<.1||values[0]>1)return false;}
  else if(!Number.isFinite(material.opacity)||material.opacity<.1||material.opacity>1)return false;
  return !!material && !Array.isArray(material) && material.visible && material.transparent && material.depthTest === false && material.colorWrite && material.blending === THREE.NormalBlending && !material.map && !material.alphaMap && !material.alphaTest && !material.clippingPlanes?.length && !material.transmission && !material.wireframe; // 不把未知貼圖或裁剪當有可見填色。
} // 結束警示材質守門。
// Sequential homogeneous divides deliberately match Vector3.applyMatrix4/project.
export function projectCueBounds(box,model,camera,out,work) {
  if(!box||box.isEmpty()||!model||!camera||!camera.isOrthographicCamera||!camera.matrixWorldInverse||!camera.projectionMatrix)return false;
  const modelElements=model.elements,inverse=camera.matrixWorldInverse.elements,projection=camera.projectionMatrix.elements;
  if(!modelElements||modelElements.length!==16||!inverse||inverse.length!==16||!projection||projection.length!==16)return false;
  // Validate the actual matrices before touching output, including boxed input
  // rejection. No numeric values cross a helper-call boundary in this kernel.
  for(let i=0;i<16;i++){
    const a=modelElements[i],b=inverse[i],c=projection[i];
    if(typeof a!=='number'||a-a!==0||typeof b!=='number'||b-b!==0||typeof c!=='number'||c-c!==0)return false;
  }
  out[0]=Infinity;out[1]=-Infinity;out[2]=Infinity;out[3]=-Infinity;
  const minX=box.min.x,minY=box.min.y,minZ=box.min.z,maxX=box.max.x,maxY=box.max.y,maxZ=box.max.z;
  for(let i=0;i<8;i++){
    work[0]=i&1?maxX:minX;work[1]=i&2?maxY:minY;work[2]=i&4?maxZ:minZ;
    for(let stage=0;stage<3;stage++){
      const m=stage===0?modelElements:stage===1?inverse:projection,x=work[0],y=work[1],z=work[2],w=1/(m[3]*x+m[7]*y+m[11]*z+m[15]);
      work[0]=(m[0]*x+m[4]*y+m[8]*z+m[12])*w;work[1]=(m[1]*x+m[5]*y+m[9]*z+m[13])*w;work[2]=(m[2]*x+m[6]*y+m[10]*z+m[14])*w;
    }
    const x=work[0],y=-work[1],z=work[2];
    if(x-x!==0||y-y!==0||z-z!==0||z<=-1||z>=1)return false;
    if(x<out[0]||x===0&&out[0]===0&&1/x===-Infinity)out[0]=x;
    if(x>out[1]||x===0&&out[1]===0&&1/x!==-Infinity)out[1]=x;
    if(y<out[2]||y===0&&out[2]===0&&1/y===-Infinity)out[2]=y;
    if(y>out[3]||y===0&&out[3]===0&&1/y!==-Infinity)out[3]=y;
  }
  return out[1]>out[0]&&out[3]>out[2];
}
// Compatibility adapter is intentionally allocating; production uses owned slots.
export function projectCueBox(box,matrix,camera,result={left:0,right:0,top:0,bottom:0},point=new THREE.Vector3()) {
  if(!box||box.isEmpty()||!matrixOkay(matrix)||!camera?.isOrthographicCamera||!matrixOkay(camera.matrixWorldInverse)||!matrixOkay(camera.projectionMatrix))return null;
  const out=new Float64Array([result.left,result.right,result.top,result.bottom]),work=new Float64Array([point.x,point.y,point.z]);
  const okay=projectCueBounds(box,matrix,camera,out,work);
  result.left=out[0];result.right=out[1];result.top=out[2];result.bottom=out[3];point.set(work[0],work[1],work[2]);
  return okay?result:null;
}
export class WarningCueView { // 一般產品呈現helper，不接觸simulation timer或測試接口。
  constructor(renderer, scene, camera) { this.renderer = renderer; this.scene = scene; this.camera = camera; this.token = null; this.sequence=0;this.receipt={record:null,valid:false,active:false,seen:0};this.stack=[];this.projectionWork=new Float64Array(3);this.projected=new Float64Array(4);this.blocker=new Float64Array(4);this.result={kind:'none',rect:this.projected};this.healthCache = new WeakMap(); } // 唯一渲染實例的私有receipt。
  invalidate() { this.receipt.valid=false;this.receipt.active=false;this.receipt.record=null;this.token=null;this.stack.fill(null); } // 生命週期切換立即廢棄舊幀。
  attach(record, fill, outline, tick) { // 只有warning()新建cone的同一批物件可註冊。
    const parts = [fill, outline, tick], box = new THREE.Box3(), stamps = []; // 合併全部三類實際繪製幾何，而不只fill。
    try { // 只有提示計算可降級，renderer本身例外不在此處吞掉。
      if (record.shape !== 'cone' || tick.count !== 16) throw Error('unsupported-warning'); // 第一版只支援既有教學cone。
      for (const part of parts) { // 固定三個物件。
        part.updateMatrix(); const stamp = geometryStamp(part.geometry); if (!stamp || !matrixOkay(part.matrix)) throw Error('invalid-geometry'); // 建立不可變幾何快取。
        stamps.push({ ...stamp, matrix: [...part.matrix.elements], instanceVersion: part.instanceMatrix?.version, instanceArray: part.instanceMatrix?.array }); // 快取版本而不暴露坐標。
        for (let i = 0; i < (part.isInstancedMesh ? part.count : 1); i++) { // 至多1+1+16個有限部件。
          const matrix = part.matrix.clone(); if (part.isInstancedMesh) { const instance = new THREE.Matrix4(); part.getMatrixAt(i, instance); if (!matrixOkay(instance)) throw Error('invalid-instance'); matrix.multiply(instance); } // tick必須包含其真實instance矩陣。
          box.union(stamp.box.clone().applyMatrix4(matrix)); // 合併警示local界，最多144角。
        } // 結束固定部件。
      } // 結束三幾何快取。
      record.cue = { parts, stamps, box }; // 只在正常view物件保存，不寫遊戲state。
      parts.forEach((part, index) => { part.onAfterRender = (renderer, scene, camera, geometry, material) => { const token = this.receipt; if (this.token!==null&&token.valid && token.active && token.record === record && renderer === this.renderer && scene === this.scene && camera === this.camera && geometry === part.geometry && material === part.material) token.seen|=1<<index; }; }); // 僅同次主畫面提交可記receipt，不代表GPU讀回。
    } catch { record.cue = null; } // 不支持的提示保持原遊戲渲染，不假造可見性。
  } // 結束警示註冊。
  begin(record,enabled) {
    const reentered=this.receipt.active;this.invalidate();
    if(!enabled||reentered||!record?.cue||record.cueKind!=='windup'&&record.cueKind!=='strike')return null;
    // Numeric generations cannot turn an old receipt valid when scratch is reused.
    const receipt=this.receipt;receipt.record=record;receipt.valid=true;receipt.active=true;receipt.seen=0;this.token=++this.sequence;return this.token;
  }
  finish(token, healthBacks = EMPTY_HEALTH) { // 只在同一renderer.render正常返回後呼叫。
    if (token===null || token !== this.token || !this.receipt.valid) { this.invalidate(); return null; } // 舊回調或未建立的幀不得播報。
    const receipt=this.receipt;receipt.active = false; this.token = null; // 先封存，後續任何回調不能補成有效。
    try { // 此段只做呈現計算，錯誤failclosed。
      const record=receipt.record, cue = record.cue; // 同一幀警示引用。
      if (receipt.seen!==7 || !record.group.visible || !cue || this.renderer.sortObjects !== true || this.scene.overrideMaterial !== null || this.renderer.getRenderTarget() !== null || this.renderer.xr?.enabled) return null; // 保留單main pass及標準排序。
      if (healthBacks.length > CUE_VIEW_LIMITS.health || cue.parts.length !== 3 || record.group.children.length !== 3) return null; // 未知子物件或多教官結構不播。
      for (let i = 0; i < cue.parts.length; i++) { // 固定三項版本及材質檢查。
        const part = cue.parts[i], stamp = cue.stamps[i]; // 取建置時快取。
        if (part.parent!==record.group || !part.visible || part.renderOrder !== 10 + i || !warningMaterial(part.material) || !stampCurrent(stamp, part) || !sameMatrix(part.matrix, stamp.matrix) || i === 2 && (part.count !== 16 || part.instanceMatrix.version !== stamp.instanceVersion || part.instanceMatrix.array !== stamp.instanceArray)) return null; // 幾何或排序變化不能偷偷放行。
      } // 結束警示契約。
      const rect=this.projected; if (!projectCueBounds(cue.box,record.group.matrixWorld,this.camera,rect,this.projectionWork) || rect[0] <= -1 || rect[1] >= 1 || rect[2] <= -1 || rect[3] >= 1) return null; // 必須完整投影入畫面。
      const stack=this.stack;let stackCount=1;stack[0]=this.scene;let visited=0; // 有限scene契約核對，不做全場遮蔽引擎。
      while (stackCount) { // 最多512個節點。
        const object=stack[--stackCount];stack[stackCount]=null; if (++visited > CUE_VIEW_LIMITS.nodes) return null; if (!object.visible) continue; // 隱藏祖先的子樹不提交。
        if (object.isGroup && object.renderOrder !== 0) return null; // groupOrder在renderOrder之前，不能忽略。
        if (object.children.length + stackCount + visited > CUE_VIEW_LIMITS.nodes) return null; for(let i=0;i<object.children.length;i++)stack[stackCount++]=object.children[i]; // 入stack前也守固定量上限。
        if (!object.material) continue; const material = object.material; if (Array.isArray(material) || material.transmission > 0) return null; // 未知排序/傳輸變體不推論。
        if (!material.visible || !material.transparent || object.renderOrder < 10 || cue.parts.includes(object)) continue; // 原opaque及早透明不會蓋過depthTest:false警示。
        const opacityValues=numericStorage(material);
        if(opacityValues){if(opacityValues[0]===0)continue;if(!Number.isFinite(opacityValues[0]))return null;}
        else{if(material.opacity===0)continue;if(!Number.isFinite(material.opacity))return null;}
        if (!healthBacks.includes(object) || object.renderOrder !== 30 || object.isInstancedMesh) return null; // 唯一已核晚透明為healthBack30。
        let stamp = this.healthCache.get(object.geometry); if (!stamp) { stamp = geometryStamp(object.geometry); if (stamp) this.healthCache.set(object.geometry, stamp); } // 平面界只建立一次。
        if (!stampCurrent(stamp, object)) return null; const blocker=this.blocker;const projected=projectCueBounds(stamp.box,object.matrixWorld,this.camera,blocker,this.projectionWork); // 只比較保守矩形，不推深度或血量。
        if (!projected || rect[0]<=blocker[1]&&rect[1]>=blocker[0]&&rect[2]<=blocker[3]&&rect[3]>=blocker[2]) return null; // 遮蔽不確定即抑制，不宣稱身體可見。
      } // 結束有限scene檢查。
      this.result.kind=record.cueKind;return this.result; // 僅私有view→UI傳遞，本版DOM只會收到同義可見文字。
    } catch { return null; } // 提示降級不可影響正常戰鬥。
  } // 結束本幀封存。
} // 結束公開警示呈現helper。

/** Original hand-authored courses. Units: metres, seconds, radians; +Y up, +Z forward.
 * Positive lateral points toward +X / the driver's left. D is positive input and negative world yaw. */
export const PHYSICS_VERSION = 'neon-tire-1.0.1';
export const TRACK_VERSION = 'neon-courses-1.0.1';
export const FIXED_DT = 1 / 120;
export const COLORS = [
  { id: 'cyan', name: '電流青', hex: '#3df7ff', unlock: 0 },
  { id: 'rose', name: '午夜桃', hex: '#ff508f', unlock: 0 },
  { id: 'amber', name: '港灣金', hex: '#ffba4b', unlock: 1 },
  { id: 'violet', name: '電離紫', hex: '#ae7cff', unlock: 2 },
  { id: 'lime', name: '酸性綠', hex: '#b8fa63', unlock: 3 },
  { id: 'pearl', name: '月光白', hex: '#dceaff', unlock: 4 },
];
export const DECALS = [
  { id: 'none', name: '素色', unlock: 0 },
  { id: 'stripe', name: '雙競速線', unlock: 1 },
  { id: 'slash', name: '斜切編號', unlock: 2 },
  { id: 'pulse', name: '脈衝側紋', unlock: 3 },
];
export const CARS = [
  { id: 'comet', name: 'COMET 彗星', role: '穩定', description: '抓地回復快，入門容易；急彎需要提早煞車。',
    acceleration: 11.5, topSpeed: 48, brake: 21, steerRate: 1.56, grip: 8.7, cornerGrip:10.8, driftGrip: 2.5, drag: 0.0055, dimensions: [1.86, 1.2, 4.25], color: '#3df7ff' },
  { id: 'stinger', name: 'STINGER 刺蜂', role: '靈活', description: '低速轉向俐落、出彎加速快；高速較敏感。',
    acceleration: 15.5, topSpeed: 43, brake: 23, steerRate: 1.95, grip: 7.7, cornerGrip:9.5, driftGrip: 2.2, drag: 0.0059, dimensions: [1.78, 1.3, 3.8], color: '#ffba4b' },
  { id: 'phantom', name: 'PHANTOM 幻影', role: '長漂', description: '高速與長漂有利；回正較慢、出彎要提早反打。',
    acceleration: 12.5, topSpeed: 52, brake: 19, steerRate: 1.6, grip: 6.1, cornerGrip:8.5, driftGrip: 1.6, drag: 0.003, dimensions: [1.96, 1.16, 4.65], color: '#ae7cff' },
];

const rawTracks = [
  { id: 'harbor', name: '碼頭髮夾彎', subtitle: 'DOCKSIDE / 技術入門', theme: 'harbor', difficulty: '技術入門', width: 19, // 難度屬於賽道資料，不再與選單索引綁定。
    description: '長直線後提早煞車，內側貨櫃通道更短也更窄。',
    nodes: [[0,0,0],[0,0,115],[55,0,170],[112,0,123],[88,0,40],[160,1,-6],[225,3,55],[235,3,160],[302,2,180],[332,0,75],[277,0,-98],[123,0,-130],[-20,0,-75]],
    shortcutRange: [0.145,0.27], shortcutOffset: 20,
    medals: { time: [112,140,185], drift: [5500,2200,600] } },
  { id: 'skyway', name: '高架高速彎', subtitle: 'SKYWAY / 高速節奏', theme: 'skyway', difficulty: '高速節奏', width: 20, // 插入或重排時仍保留本賽道的標籤。
    description: '坡頂前穩住方向；斜坡內線是高風險高速捷徑。',
    nodes: [[0,3,0],[-20,5,145],[75,16,255],[235,20,270],[335,16,180],[360,9,20],[295,3,-135],[120,3,-195],[-35,3,-110]],
    shortcutRange: [0.2,0.37], shortcutOffset: 26,
    medals: { time: [95,120,160], drift: [1000,450,50] } },
  { id: 'oldtown', name: '舊城連續彎', subtitle: 'OLD TOWN / 連段考驗', theme: 'oldtown', difficulty: '連段考驗', width: 17, // 原三賽道的幾何與物理數值均不修改。
    description: '兩組反向彎提早換重心；巷道切線需要精準控制。',
    nodes: [[0,1,0],[-15,2,90],[40,5,145],[130,6,120],[165,4,200],[250,3,205],[285,2,135],[235,0,55],[290,0,-25],[230,1,-100],[120,3,-65],[55,2,-125],[-30,1,-100]],
    shortcutRange: [0.47,0.58], shortcutOffset: 19,
    medals: { time: [115,145,190], drift: [6000,2400,650] } },
];

const trackSamples=new WeakMap();
const modulo = (n, m) => ((n % m) + m) % m;
const angleDelta = (a, b) => Math.atan2(Math.sin(a-b), Math.cos(a-b));
function catmull(p0,p1,p2,p3,t) {
  const t2=t*t,t3=t2*t;
  return p1.map((v,i)=>0.5*((2*v)+(-p0[i]+p2[i])*t+(2*p0[i]-5*v+4*p2[i]-p3[i])*t2+(-p0[i]+3*v-3*p2[i]+p3[i])*t3));
}
export function buildTrack(raw) { // 讓新增資料使用唯一的正式賽道編譯器，不複製規則。
  const points=[]; let length=0;
  for(let segment=0;segment<raw.nodes.length;segment++) {
    const p=raw.nodes; const n=p.length;
    for(let j=0;j<80;j++) {
      const [x,y,z]=catmull(p[modulo(segment-1,n)],p[segment],p[(segment+1)%n],p[(segment+2)%n],j/80);
      const last=points.at(-1);
      if(last) length+=Math.hypot(x-last.x,z-last.z);
      points.push({x,y,z,s:length});
    }
  }
  const last=points.at(-1),first=points[0];
  length+=Math.hypot(first.x-last.x,first.z-last.z);
  points.push({...first,s:length});
  for(let i=0;i<points.length-1;i++) {
    const before=points[modulo(i-1,points.length-1)],after=points[(i+1)%(points.length-1)];
    points[i].heading=Math.atan2(after.x-before.x,after.z-before.z);
  }
  points.at(-1).heading=points[0].heading;
  const track={...raw,length,points,version:TRACK_VERSION,checkpoints:[0,.125,.25,.375,.5,.625,.75,.875].map(f=>f*length)};
  track.shortcut=null;
  if(raw.shortcutRange){
    const start=raw.shortcutRange[0]*length,end=raw.shortcutRange[1]*length;
    const middle=sampleTrack(track,(start+end)/2);
    track.shortcut={start,end,side:Math.sign(middle.curvature)||1,offset:raw.shortcutOffset,width:9,name:raw.theme==='harbor'?'貨櫃內線':raw.theme==='skyway'?'高架切線':'夜市巷道'};
  }
  const numericPoints=new Float64Array(points.length*5);
  for(let i=0;i<points.length;i++){const p=points[i],j=i*5;numericPoints[j]=p.x;numericPoints[j+1]=p.y;numericPoints[j+2]=p.z;numericPoints[j+3]=p.s;numericPoints[j+4]=p.heading;}
  trackSamples.set(track,numericPoints);return track;
}

/** s is arc distance, wrapping around a closed course. Never a normalized percentage. */
export function sampleTrack(trackOrId,s) {return sampleTrackInto(trackOrId,s,{});}
export const TRACK_SAMPLE=Object.freeze({x:0,y:1,z:2,heading:3,width:4,curvature:5,slope:6,s:7});
export function sampleTrackInto(trackOrId,s,out) {
  const track=typeof trackOrId==='string'?TRACKS.find(t=>t.id===trackOrId):trackOrId;
  if(!track) throw new Error('Unknown track');
  const distance=modulo(Number.isFinite(s)?s:0,track.length),p=track.points;
  let lo=0,hi=p.length-1;
  while(lo+1<hi) { const mid=(lo+hi)>>1;if(p[mid].s<=distance)lo=mid;else hi=mid; }
  const a=p[lo],b=p[hi],span=b.s-a.s||1,t=(distance-a.s)/span;
  const heading=a.heading+angleDelta(b.heading,a.heading)*t;
  if(out instanceof Float64Array){out[0]=a.x+(b.x-a.x)*t;out[1]=a.y+(b.y-a.y)*t;out[2]=a.z+(b.z-a.z)*t;out[3]=heading;out[4]=track.width;out[5]=angleDelta(b.heading,a.heading)/span;out[6]=(b.y-a.y)/span;out[7]=distance;return out;}
  out.x=a.x+(b.x-a.x)*t;out.y=a.y+(b.y-a.y)*t;out.z=a.z+(b.z-a.z)*t;out.heading=heading;
  out.width=track.width;out.curvature=angleDelta(b.heading,a.heading)/span;out.slope=(b.y-a.y)/span;out.s=distance;return out;
}
export const TRACKS=rawTracks.map(buildTrack);
/** A separate, broad and speed-limited driving school; never a seventh challenge card. */
export const PRACTICE_TRACK=buildTrack({id:'practice',name:'港灣駕駛練習場',subtitle:'DRIFT SCHOOL / 90 秒',theme:'harbor',waterfront:false,width:32, // 練習場沿用港灣資產但原佈局沒有水面，明示保留此差異。
  description:'封閉寬道、緩彎與 79 km/h 限速。沿五項提示練習入彎、維持側滑、出彎與回正。',
  nodes:[[0,0,0],[0,0,80],[11.7,.5,108.3],[40,1,120],[68.3,.5,108.3],[80,0,80],[80,0,0],[68.3,0,-28.3],[40,0,-40],[11.7,0,-28.3]],
  medals:{time:[80,100,130],drift:[500,250,80]}});
export function createChallenges(tracks=TRACKS){return tracks.flatMap(track=>[ // 新增賽道以同一份資料派生兩種挑戰，不複製主循環。
  {id:`${track.id}-time`,trackId:track.id,mode:'time',name:`${track.name} · 雙圈計時`,description:'按順序過點，完成兩圈。越快越好。',medals:track.medals.time},
  {id:`${track.id}-drift`,trackId:track.id,mode:'drift',name:`${track.name} · 120 秒漂移`,description:'超過 40 km/h，按住手煞車入彎，再放開並反打。',medals:track.medals.drift},
]);} // 結束資料派生，既有六張挑戰保持相同。
export const CHALLENGES=createChallenges(); // 正式版本仍只有原本三條賽道。
export function shortcutOffset(track,s) {
  const q=track.shortcut,d=modulo(s,track.length);
  if(!q)return null;
  if(d<q.start||d>q.end)return null;
  return q.side*q.offset*Math.sin(Math.PI*(d-q.start)/(q.end-q.start));
}
export function roadStatus(track,s,lateral) {return roadStatusInto(track,s,lateral,{});}
export function roadStatusInto(track,s,lateral,out) {
  const offset=shortcutOffset(track,s);
  const main=Math.abs(lateral)<=track.width/2-0.9;
  const shortcut=offset!==null&&Math.abs(lateral-offset)<=track.shortcut.width/2-0.9;
  out.legal=main||shortcut;out.main=main;out.shortcut=shortcut&&!main;out.offset=offset;return out;
}

// Tour v2 uses a bounded set of route identities. Keep v1 geometry and
// thresholds available for in-progress runs and recorded poses.
const timeLimits=[165,144,127],driftGoals=[680,85,955];
export const TOUR_STAGES=TRACKS.flatMap((t,i)=>[
  {trackId:t.id,mode:'time',limit:timeLimits[i],hint:t.description+' 按順序通過八個檢查點。'},
  {trackId:t.id,mode:'drift',limit:120,target:driftGoals[i],hint:(i===1?'高速考驗：入彎前保持約 90–100 km/h。':'')+'放開手煞車並回穩即可入袋。'}
]);
const tourLayouts=new Map();
export function resolveTourTrack(id,seed,version=2){
  const index=TRACKS.findIndex(t=>t.id===id);if(index<0)throw Error('Unknown Tour district');
  const mirrored=!!((seed>>>index)&1);
  const variant=(seed^(seed>>>4)^(seed>>>8)^(seed>>>12)^(seed>>>16)^(seed>>>20)^(seed>>>24)^(seed>>>28))&15;
  return tourLayout(index,mirrored,version===1?null:variant);
}
// Ghost geometry is identified by its recorded layout, independent of the
// optional seed field (even Free Drive recordings can contain a Tour seed).
export function recordedTourTrack(id,layoutId){
  const index=TRACKS.findIndex(t=>t.id===id);
  const match=/^(harbor|skyway|oldtown):(original|mirrored):(v1|v2-([0-9]|1[0-5]))$/.exec(layoutId);
  if(index<0||!match||match[1]!==id)return null;
  return tourLayout(index,match[2]==='mirrored',match[3]==='v1'?null:Number(match[4]));
}
function tourLayout(index,mirrored,variant){
  const id=TRACKS[index].id,version=variant===null?1:2;
  const layoutId=id+':'+(mirrored?'mirrored':'original')+(version===1?':v1':':v2-'+variant);
  if(!tourLayouts.has(layoutId)){
    const raw=rawTracks[index];
    const stretch=version===1?1:1+(variant-7)*.018;
    const built=buildTrack({...raw,nodes:raw.nodes.map(([x,y,z])=>[mirrored?-x:x,y,z*stretch])});
    built.layoutId=layoutId;
    if(version===2){
      built.timeLimit=timeLimits[index];
      built.medals={...raw.medals,drift:[...raw.medals.drift.slice(0,2),driftGoals[index]]};
      built.padWidth=4.8-index*.6;
      built.pads=new Float64Array(8);
      // Keep the start/finish fixed and shift gates by at most 2% of a lap.
      for(let i=1;i<8;i++){
        const hash=Math.imul(variant+17*index+31*i,0x9e3779b1)>>>0;
        built.checkpoints[i]+=((hash>>>24)/255-.5)*.04*built.length;
        built.pads[i]=(hash&0x10000000?1:-1)*(4.6+index*.25);
      }
    }
    tourLayouts.set(layoutId,built);
  }
  return tourLayouts.get(layoutId);
}

// Physics scratch buffers avoid boxed numeric stores in generic sample objects.
export const ROAD_SAMPLE=Object.freeze({legal:0,main:1,shortcut:2,offset:3});
export function roadStatusBufferInto(track,s,lateral,out){
  const offset=shortcutOffset(track,s),main=Math.abs(lateral)<=track.width/2-0.9;
  const shortcut=offset!==null&&Math.abs(lateral-offset)<=track.shortcut.width/2-0.9;
  out[0]=Number(main||shortcut);out[1]=Number(main);out[2]=Number(shortcut&&!main);out[3]=offset===null?NaN:offset;return out;
}

/** Physics-only sampler takes a reusable position buffer, avoiding boxed float call arguments. */
export function sampleTrackBufferAt(track,positions,index,out){
  const p=trackSamples.get(track),length=p[p.length-2],s=positions[index],distance=(((Number.isFinite(s)?s:0)%length)+length)%length;
  let lo=0,hi=p.length/5-1;
  while(lo+1<hi){const mid=(lo+hi)>>1;if(p[mid*5+3]<=distance)lo=mid;else hi=mid;}
  const a=lo*5,b=hi*5,span=p[b+3]-p[a+3]||1,t=(distance-p[a+3])/span;
  const delta=p[b+4]-p[a+4],turn=Math.atan2(Math.sin(delta),Math.cos(delta));
  out[0]=p[a]+(p[b]-p[a])*t;out[1]=p[a+1]+(p[b+1]-p[a+1])*t;out[2]=p[a+2]+(p[b+2]-p[a+2])*t;
  out[3]=p[a+4]+turn*t;out[4]=track.width;out[5]=turn/span;out[6]=(p[b+1]-p[a+1])/span;out[7]=distance;return out;
}
export function roadStatusBufferAt(track,positions,sIndex,lateralIndex,out){
  const s=positions[sIndex],lateral=positions[lateralIndex],q=track.shortcut,length=track.length,d=((s%length)+length)%length,offset=!q||d<q.start||d>q.end?NaN:q.side*q.offset*Math.sin(Math.PI*(d-q.start)/(q.end-q.start)),main=Math.abs(lateral)<=track.width/2-0.9,shortcut=!Number.isNaN(offset)&&Math.abs(lateral-offset)<=q.width/2-0.9;out[0]=Number(main||shortcut);out[1]=Number(main);out[2]=Number(shortcut&&!main);out[3]=offset;return out;
}

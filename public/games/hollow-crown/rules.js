import {ownTypedNumericFields,numericStorage,numericTypeStorage} from './numeric-fields.js';
import {clamp,minimumRadius} from './numeric.js';
import { OBJECTIVES, objectiveInstruction, roomPool, journeyPlan, crownType, ARENA, RULE_VERSION, ROOMS, TUTORIAL_ROOM, BOSS_ROOM, ROUTES, TALENTS, STARTING_TALENTS, CHALLENGES, DIFFICULTIES, STORIES, ENDINGS, ENEMIES } from './content.js';
const ROOM_ENTRY_PHASES=Object.freeze(['camp', 'route']);
const COMMITTED_STATES=Object.freeze(['telegraph', 'attack']);
const IMMOBILE_ACTIONS=Object.freeze(['dodge', 'hurt']);
const RESTING_ACTIONS=Object.freeze(['block', 'idle', 'run']);
const AIM_LOCK_ACTIONS=Object.freeze(['light', 'charge', 'dodge', 'block']);
const RECOVERY_STATES=Object.freeze(['recover', 'stagger']);
const CHOICE_PHASES=Object.freeze(['reward', 'route']);
const ACTIVE_PHASES=Object.freeze(['combat', 'tutorial']);
const SAVE_PHASES=Object.freeze(['combat', 'tutorial', 'reward', 'route', 'result']);
const PLAYER_ACTIONS=Object.freeze(['idle', 'run', 'light', 'charge', 'block', 'dodge', 'hurt', 'death']);
const ENEMY_STATES=Object.freeze(['idle', 'approach', 'telegraph', 'attack', 'recover', 'stagger', 'dead']);
const ATTACK_SHAPES=Object.freeze(['line', 'cone', 'circle', 'ring']);
const ROUTE_RISKS=Object.freeze(['steady', 'perilous']);
const HAZARD_PHASES=Object.freeze(['recover','telegraph','attack']);


const MODIFIER_NUMERIC=Object.freeze(['moveMultiplier','dodgeMultiplier','dodgeCost','afterDodgeBonus','regenMultiplier','maxEnergy','parryWindow','counterMultiplier','blockMultiplier','parryHeal','burnDamage','chargeMultiplier','chargeCost','burningBonus','lowHpBonus']);
const STATS_NUMERIC=Object.freeze(['damageDealt','damageTaken','parries','blocks','hits','attacks','dodges','kills','rooms','flawlessRooms','maxCommittedMelee']);
const TUTORIAL_NUMERIC=Object.freeze(['distance']);
const OBJECTIVE_NUMERIC=Object.freeze(['completed','chargeRequired','timer','cycles']);
const TARGET_NUMERIC=Object.freeze(['x','z','progress','hp']);
// Run scratch: 19 timer result; 20/21 movement; 22 magnitude;
// 23/24 aim deltas; 25 candidate distance; 26 movement speed.
const RUN_NUMERIC=Object.freeze(['time','roomElapsed','hitStop','waveArrival']);
const PLAYER_NUMERIC=Object.freeze(['x','z','angle','hp','maxHp','energy','maxEnergy','actionTime','invuln','charge','radius','blockAge','cooldown','dodgeX','dodgeZ','afterDodge','healCooldown','heldTime']);
const PX=0,PZ=1,PANGLE=2,PENERGY=5,PMAX_ENERGY=6,PACTION_TIME=7,PINVULN=8,PCHARGE=9,PRADIUS=10,PBLOCK_AGE=11,PCOOLDOWN=12,PDODGE_X=13,PDODGE_Z=14,PAFTER_DODGE=15,PHEAL_COOLDOWN=16,PHELD_TIME=17;
const ENEMY_NUMERIC=Object.freeze(['x','z','angle','hp','maxHp','radius','timer','stateDuration','burn','burnTick','shieldBroken','staggerCooldown']);
const ATTACK_NUMERIC=Object.freeze(['x','z','heading','range','width','angle','radius','innerRadius','damage','age','activeStart','activeEnd']);
const AAGE=9,AACTIVE_START=10,AACTIVE_END=11;
const EMPTY_INPUT = Object.freeze({});
const runScratch = new WeakMap(), navigation = new WeakMap(), topologies = new WeakMap();
const knownRooms=new WeakSet(),lineCaches=new WeakMap(),colliderCaches=new WeakMap();
const topologyPool=new Map(),NAV_RADII=Object.freeze([ARENA.playerRadius,.4,.42,.48,.6,.86,.9]);
const EDGES = ['attackPressed','attackReleased','dodge'];
const SEEK_OFFSETS = [0,.65,-.65,1.2,-1.2,Math.PI*.5];
function scratch(state){let s=runScratch.get(state);if(!s){ownTypedNumericFields(state,RUN_NUMERIC);ownTypedNumericFields(state.player,PLAYER_NUMERIC);ownTypedNumericFields(state.stats,STATS_NUMERIC);ownTypedNumericFields(state.modifiers,MODIFIER_NUMERIC);if(state.tutorial)ownTypedNumericFields(state.tutorial,TUTORIAL_NUMERIC);if(state.objective){ownTypedNumericFields(state.objective,OBJECTIVE_NUMERIC);for(const target of state.objective.targets)ownTypedNumericFields(target,TARGET_NUMERIC);}s={pending:{attackPressed:false,attackReleased:false,dodge:false},controls:{moveX:NaN,moveZ:NaN,aimX:NaN,aimZ:NaN,autoAim:false,attackHeld:false,block:false,attackPressed:false,attackReleased:false,dodge:false},segment:{shape:'line',width:.18,x:0,z:0,heading:0,range:0},origin:{x:0,z:0},numeric:new Float64Array(27),living:[]};ownTypedNumericFields(s.segment,ATTACK_NUMERIC);ownTypedNumericFields(s.origin,['x','z']);ownTypedNumericFields(s.controls,['moveX','moveZ','aimX','aimZ']);runScratch.set(state,s);}return s;}
// The cross-room topology LRU belongs to an expedition. Returning to camp releases
// its graph buffers; a new expedition still warms its actual entrance normally.
export function releaseRun(state){
  topologyPool.clear();if(!state)return;runScratch.delete(state);if(state.room){topologies.delete(state.room);lineCaches.delete(state.room);colliderCaches.delete(state.room);knownRooms.delete(state.room);}
  for(let i=0;i<(state.enemies?.length||0);i++)navigation.delete(state.enemies[i]);
}
export function clearInputEdges(state){const work=runScratch.get(state);if(work)for(let i=0;i<EDGES.length;i++)work.pending[EDGES[i]]=false;state.pendingInput=null;}
function enemyAlive(enemy){const values=numericStorage(enemy);if(values)return values[3]>0;return enemy.hp>0;}

function committedCount(state){let n=0;for(let i=0;i<state.enemies.length;i++){const e=state.enemies[i];if(enemyAlive(e)&&!ENEMIES[e.type].ranged&&(e.state==='telegraph'||e.state==='attack'))n++;}return n;}
function allDefeated(enemies){for(let i=0;i<enemies.length;i++)if(enemyAlive(enemies[i]))return false;return true;}
function compact(items){let n=0;for(let i=0;i<items.length;i++){const values=numericTypeStorage(items[i])?.[0]?numericStorage(items[i]):null;if(values?values[0]>0:items[i].life>0)items[n++]=items[i];}items.length=n;}

const length = (x, z) => Math.sqrt(x*x+z*z);
const distance = (a, b) => length(a.x - b.x, a.z - b.z);
const heading = (x, z) => Math.atan2(x, z);
const difference = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const copy = value => JSON.parse(JSON.stringify(value));
const byId = (list,id) => {for(let i=0;i<list.length;i++)if(list[i].id===id)return list[i];};
const uid = state => ++state.serial;
const event = (state, type, data = {}) => { state.events.push({ type, ...data }); };
const EFFECT_NUMERIC=Object.freeze(['life']);
const effect = (state, type, x, z, extra = {}) => {const item={ id: uid(state), type, x, z, life: .45, ...extra };ownTypedNumericFields(item,EFFECT_NUMERIC);return state.effects.push(item);};

export function random(state) {
  let x = state.rng | 0; x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
  state.rng = x >>> 0;
  return state.rng / 4294967296;
}

export function combineModifiers(talents = []) {
  const result = { moveMultiplier: 1, dodgeMultiplier: 1, dodgeCost: 24, afterDodgeBonus: 0, regenMultiplier: 1, maxEnergy: 100, parryWindow: 0, counterMultiplier: 1, blockMultiplier: 1, parryHeal: 0, burnDamage: 0, chargeMultiplier: 1, chargeCost: 32, burningBonus: 0, lowHpBonus: 0 };
  for (const id of [...new Set(talents)].slice(0, 4)) {
    const talent = byId(TALENTS, id);
    for (const [key, value] of Object.entries(talent?.modifiers || {})) {
      if (key.endsWith('Multiplier')) result[key] *= value;
      else result[key] += value;
    }
  }
  ownTypedNumericFields(result,MODIFIER_NUMERIC);return result;
}

function refreshStats(state) {
  state.modifiers = combineModifiers(state.talents);
  state.player.maxEnergy = state.modifiers.maxEnergy;
  state.player.energy = Math.min(state.player.energy, state.player.maxEnergy);
}

export function createRun({ seed = Date.now() >>> 0, route = 'ash', startTalent = 'fleet-ash', challenge = 'normal', difficulty = 'standard', skin = 'ivory' } = {}) {
  const challengeData = byId(CHALLENGES, challenge) || CHALLENGES[0];
  const validSeed = challengeData.seed ?? (Number(seed) >>> 0 || 1);
  const talent = byId(STARTING_TALENTS, startTalent) || STARTING_TALENTS[0];
  const state = {
    schema: RULE_VERSION, seed: validSeed, rng: validSeed || 1, serial: 0, time: 0,
    phase: 'camp', route: byId(ROUTES, route)?.id || 'ash', difficulty: byId(DIFFICULTIES, difficulty)?.id || 'standard', challenge: challengeData.id,
    room: null, roomIndex: -1, roomHistory: [], roomsCleared: 0, roomElapsed: 0, roomHits: 0, roomRisk: 'steady',
    player: { x: 0, z: 6.8, angle: Math.PI, hp: 120, maxHp: 120, energy: 100, maxEnergy: 100, action: 'idle', actionTime: 0, invuln: 0, charge: 0, skin, radius: ARENA.playerRadius, blockAge: 0, wasBlocking: false, cooldown: 0, dodgeX: 0, dodgeZ: -1, afterDodge: 0, healCooldown: 0, attack: null, heldTime: 0 },
    talents: [talent.id], startTalent: talent.id, school: talent.school,
    enemies: [], projectiles: [], effects: [], events: [], pendingWaves: [], wave: 0,
    rewardOptions: [], rewardChoices: [], routeOptions: [], routeChoices: [], stories: [], story: null,
    stats: { damageDealt: 0, damageTaken: 0, damageSources: {}, damageByAction: {}, parries: 0, blocks: 0, hits: 0, attacks: 0, dodges: 0, kills: 0, rooms: 0, flawlessRooms: 0, maxCommittedMelee: 0 },
    result: null, tutorial: null, settings: {}, entrySnapshot: null,
  };
  if(!Object.hasOwn(state,'waveArrival'))state.waveArrival=null;
  ownTypedNumericFields(state,RUN_NUMERIC);ownTypedNumericFields(state.player,PLAYER_NUMERIC);
  ownTypedNumericFields(state.stats,STATS_NUMERIC);refreshStats(state);
  enterRoom(state, ROOMS[0].id, 'steady');
  return state;
}

function enemyAt(state, type, x, z, index = 0) {
  const spec = ENEMIES[type];
  const hpMultiplier = byId(DIFFICULTIES, state.difficulty).enemyHp * (state.roomRisk === 'perilous' ? 1.15 : 1);
  const hp = Math.round(spec.hp * hpMultiplier);
  const e = { id: `e${uid(state)}`, type, x, z, angle: 0, hp, maxHp: hp, radius: spec.radius, state: 'idle', timer: .6 + index * .24, stateDuration: .6 + index * .24, attack: null, phase: 1, moveIndex: 0, burn: 0, burnTick: 0, shieldBroken: 0, staggerCooldown: 0, damaged: false, attackHit: false };
  ownTypedNumericFields(e,ENEMY_NUMERIC);
  const numeric=scratch(state).numeric;numeric[14]=e.radius;pushOut(state.room,e,numeric);
  return e;
}

const spawnPoints = [[-5.8, -5.4], [5.6, -4.8], [0, -6.8], [-6, 2], [6, 2], [-3, -6.5], [3, -6.5], [0, -3.8]];
function spawnWave(state, types) {
  if(allDefeated(state.enemies))state.enemies.length=0;
  types.forEach((type, i) => {
    const offset=(i+state.wave*2)%spawnPoints.length;
    const point=Array.from({length:spawnPoints.length},(_,n)=>spawnPoints[(offset+n)%spawnPoints.length]).find(([x,z])=>length(x-state.player.x,z-state.player.z)>3&&!state.enemies.some(e=>e.hp>0&&length(x-e.x,z-e.z)<1.5))||spawnPoints[offset];
    state.enemies.push(enemyAt(state, type, point[0], point[1], i));
  });
  state.wave++;
}

export function createObjective(state){
 const spec=state.challenge==='crown-pilgrimage'&&state.room.id!=='crown-arena'?OBJECTIVES[state.roomIndex]:null;
 if(!spec)return null;
 const o={kind:spec.kind,shape:spec.shape||null,completed:0,chargeRequired:spec.chargeRequired||0,targets:[],phase:'recover',timer:3,cycles:0,mastered:false,attack:null};
 if(spec.kind==='beacons'||spec.kind==='seals')for(let i=0;i<2;i++){
  const t={id:`objective-${i}`,x:i?6.8:-6.8,z:i?-5:4.8,progress:0,hp:spec.hp||0,done:false};ownTypedNumericFields(t,TARGET_NUMERIC);o.targets.push(t);
  if(spec.kind==='seals')state.room.obstacles.push({x:t.x,z:t.z,w:1.3,d:1.3,sealId:t.id});
 }
 if(spec.shape)o.attack={shape:spec.shape,x:0,z:0,heading:0,range:18,width:1.2,angle:1.2,radius:8.2,innerRadius:3.1,damage:15,source:'training-hazard',name:spec.shape==='ring'?'外環：進入空心區':spec.shape==='circle'?'圓形：離開圓心':'交火：橫移離開直線',windup:spec.shape==='line'?1.4:2.4,recovery:2,activeTime:.18};
 ownTypedNumericFields(o,OBJECTIVE_NUMERIC);if(o.attack)ownTypedNumericFields(o.attack,ATTACK_NUMERIC);
 return o;
}
function objectiveDone(state){const o=state.objective;if(!o||o.kind==='clear'||o.kind==='crossfire')return true;const values=numericStorage(o);return (values?values[0]:o.completed)===o.targets.length;}
// Preserve sqrt and comparison order at the boundary; squared-distance tests
// can change hits at adjacent doubles. Only the boolean leaves this kernel.
function typedDistanceWithin(a,b,limit,strict){
 const dx=a[0]-b[0],dz=a[1]-b[1],d=Math.sqrt(dx*dx+dz*dz);return strict?d<limit:d<=limit;
}
function updateObjective(state,numeric){
 const o=state.objective;if(!o)return;const ov=numericStorage(o)||ownTypedNumericFields(o,OBJECTIVE_NUMERIC);
 if(o.kind==='beacons')for(let ti=0;ti<o.targets.length;ti++){const t=o.targets[ti],tv=numericStorage(t)||ownTypedNumericFields(t,TARGET_NUMERIC),pv=numericStorage(state.player);if(!t.done&&typedDistanceWithin(tv,pv,1.6,false)){
  let safe=true;for(let ei=0;ei<state.enemies.length;ei++){const e=state.enemies[ei];const ev=numericStorage(e)||ownTypedNumericFields(e,ENEMY_NUMERIC);if(ev[3]>0&&typedDistanceWithin(ev,tv,3,true)){safe=false;break;}}
  if(safe){tv[2]=Math.min(ov[1],tv[2]+numeric[4]);if(tv[2]>=ov[1]){t.done=true;ov[0]++;pv[5]=Math.min(pv[6],pv[5]+15);event(state,'objective',{text:`燈台已點燃 · ${ov[0]}/2`});effect(state,'parry',tv[0],tv[1]);}}
 }
 }
 if(!o.attack)return;
 ov[2]-=numeric[4];if(ov[2]>0)return;
 if(o.phase==='recover'){
  o.phase='telegraph';ov[2]=o.attack.windup;const a=o.attack;
  if(a.shape==='line'){a.x=ov[3]%2?-5:3;a.z=-9;a.heading=0;}
  else if(a.shape==='circle'){a.x=state.player.x;a.z=state.player.z;a.radius=3.2;}
  else {a.x=0;a.z=0;}
  event(state,'hazard',{text:o.mastered?null:a.name});
 }else if(o.phase==='telegraph'){
  o.phase='attack';ov[2]=.18;
  if(shapeHits(o.attack,state.player)&&lineClearActors(state.room,o.attack,state.player))playerDamage(state,o.attack.damage,'training-hazard',o.attack);
  else o.mastered=true;
 }else {o.phase='recover';ov[2]=2;ov[3]++;}
}

export function enterRoom(state, roomId, risk = 'steady') {
  if (!state || !ROOM_ENTRY_PHASES.includes(state.phase)) return false;
  if (state.phase === 'route' && !state.routeOptions.some(option => option.roomId === roomId && option.risk === risk)) return false;
  const boss = roomId === BOSS_ROOM.id;
  const template = boss ? BOSS_ROOM : byId(ROOMS, roomId);
  const plan = journeyPlan(state);
  if (!template || (boss && (state.roomsCleared < plan.rooms || state.roomsCleared >= plan.rooms + plan.crowns)) || (!boss && state.roomsCleared >= plan.rooms)) return false;
  state.room = copy(template);state.room.revision=0;
  state.roomIndex = state.roomsCleared;
  state.roomRisk = risk === 'perilous' ? 'perilous' : 'steady';
  state.phase = 'combat'; state.roomElapsed = 0; state.roomHits = 0; state.wave = 0;
  state.enemies = []; state.projectiles = []; state.effects = []; state.pendingWaves = [];state.waveArrival=null;
  Object.assign(state.player, { x: 0, z: 6.8, angle: Math.PI, action: 'idle', actionTime: 0, attack: null, invuln: .7, charge: 0, cooldown: 0, heldTime: 0, wasBlocking: false, energy: state.player.maxEnergy });
  if (boss && state.difficulty === 'standard' && state.player.hp < state.player.maxHp * 0.5) state.player.hp = state.player.maxHp * 0.5;
  state.rewardOptions = []; state.rewardChoices = []; state.routeOptions = []; state.routeChoices = [];
  if (boss) {
    state.enemies.push(enemyAt(state, crownType(state), 0, -4.7));
  } else {
    spawnWave(state, template.roster);
    state.pendingWaves.push([...template.extra, ...(state.roomRisk === 'perilous' ? [template.roster[0]] : [])]);
    if (state.challenge==='long-watch-extended'&&state.roomsCleared>=6) state.pendingWaves.push([template.roster.find(t=>!ENEMIES[t].ranged),[...template.roster,...template.extra].find(t=>ENEMIES[t].ranged)||'crossbow','beetle']);
    else if(state.roomsCleared>=2)state.pendingWaves.push([template.roster[0],template.extra[0],template.roster[template.roster.length-1]]);
  }
  if(state.challenge==='crown-pilgrimage'&&!boss){
    // Small staggered squads extend tactical play; health/simulation speed stay unchanged.
    const roster=template.roster;
    state.pendingWaves=[];
    for(let w=0;w<4;w++){const types=[roster[w%roster.length],template.extra[w%template.extra.length],w%3===0?'crossbow':w%3===1?'soldier':'spear'];if(w===0&&state.roomRisk==='perilous')types.push(roster[0]);state.pendingWaves.push(types);}
  }
  state.objective=createObjective(state);warmNavigation(state.room);scratch(state);
  if(state.objective)event(state,'objective',{text:objectiveInstruction(state.objective)});
  event(state, 'ui', { text: `${template.name} · ${boss ? '王座守衛' : '清除敵人'}`, cue: boss ? 'boss' : 'room' });
  state.entrySnapshot = snapshot(state);
  return true;
}

export function startTutorial({ practiceWindow = .5 } = {}) {
  const state = createRun({ seed: 1001, difficulty: 'pilgrim', startTalent: 'wide-oath' });
  state.objective=null;state.phase = 'tutorial'; state.room = copy(TUTORIAL_ROOM); state.enemies = []; state.pendingWaves = []; state.events = [];
  state.player.x = 0; state.player.z = 4; state.player.hp = state.player.maxHp;
  warmNavigation(state.room);state.tutorial = { step: 0, text: '以 WASD 或左搖桿移動。先在庭院移動一小段。', done: false, distance: 0, start: { x: 0, z: 4 } };
  ownTypedNumericFields(state.tutorial,TUTORIAL_NUMERIC);
  state.settings.practiceWindow = clamp(Number(practiceWindow) || .5, .18, .8);
  state.enemies.push(enemyAt(state, 'soldier', 0, 0));
  state.entrySnapshot = snapshot(state);
  return state;
}

// Room-owned immutable numeric bounds, rebuilt only at a managed revision.
// External rooms deliberately never enter this cache.
function colliderBounds(room){
  if(!knownRooms.has(room))return null;
  let cache=colliderCaches.get(room);
  if(!cache||cache.revision!==room.revision||cache.obstacles!==room.obstacles||cache.count!==room.obstacles.length){
    const values=new Float64Array(room.obstacles.length*7);
    for(let i=0;i<room.obstacles.length;i++){const o=room.obstacles[i],at=i*7;values[at]=o.x;values[at+1]=o.z;values[at+2]=Number.isFinite(o.r)?o.r:NaN;values[at+3]=o.x-o.w/2;values[at+4]=o.x+o.w/2;values[at+5]=o.z-o.d/2;values[at+6]=o.z+o.d/2;}
    cache={revision:room.revision,obstacles:room.obstacles,count:room.obstacles.length,values};colliderCaches.set(room,cache);
  }
  return cache.values;
}
function circleBoundsOverlap(x,z,radius,b,at){
  const obstacleRadius=b[at+2];if(obstacleRadius===obstacleRadius){const dx=x-b[at],dz=z-b[at+1],r=radius+obstacleRadius;return dx*dx+dz*dz<r*r;}
  const left=b[at+3],right=b[at+4],top=b[at+5],bottom=b[at+6];
  const dx=x-(x<left?left:x>right?right:x),dz=z-(z<top?top:z>bottom?bottom:z);return dx*dx+dz*dz<radius*radius;
}
// Collider geometry is shared by attack tests, projectile obstruction, and actor movement.
function circleOverlaps(x, z, radius, obstacle) {
  if(Number.isFinite(obstacle.r)){const dx=x-obstacle.x,dz=z-obstacle.z,r=radius+obstacle.r;return dx*dx+dz*dz<r*r;}
  const dx=x-clamp(x,obstacle.x-obstacle.w/2,obstacle.x+obstacle.w/2),dz=z-clamp(z,obstacle.z-obstacle.d/2,obstacle.z+obstacle.d/2);return dx*dx+dz*dz<radius*radius;
}

export function blocked(room, x, z, radius = 0) {
  if(!room)return false;const bounds=colliderBounds(room);if(bounds&&Number.isFinite(x)&&Number.isFinite(z)&&typeof radius==='number'){const r=minimumRadius(radius);for(let at=0;at<bounds.length;at+=7)if(circleBoundsOverlap(x,z,r,bounds,at))return true;return false;}if(typeof radius==='number'){const r=minimumRadius(radius);for(let i=0;i<room.obstacles.length;i++)if(circleOverlaps(x,z,r,room.obstacles[i]))return true;}else for(let i=0;i<room.obstacles.length;i++)if(circleOverlaps(x,z,Math.max(.001,radius),room.obstacles[i]))return true;return false;
}

function blockedAt(room,numeric){
  const bounds=colliderBounds(room),x=numeric[0],z=numeric[1],radius=numeric[14];
  if(!bounds||x-x!==0||z-z!==0||radius-radius!==0)return blocked(room,x,z,radius);
  const r=radius<.001?.001:radius;
  for(let at=0;at<bounds.length;at+=7){
    const obstacleRadius=bounds[at+2];
    if(obstacleRadius===obstacleRadius){const dx=x-bounds[at],dz=z-bounds[at+1],reach=r+obstacleRadius;if(dx*dx+dz*dz<reach*reach)return true;}
    else{const left=bounds[at+3],right=bounds[at+4],top=bounds[at+5],bottom=bounds[at+6],dx=x-(x<left?left:x>right?right:x),dz=z-(z<top?top:z>bottom?bottom:z);if(dx*dx+dz*dz<r*r)return true;}
  }
  return false;
}
function pushOut(room, actor, numeric) {
  const radius=numeric[14],bounds=colliderBounds(room),slots=numericStorage(actor);
  slots[0] = clamp(slots[0], ARENA.min + radius, ARENA.max - radius);
  slots[1] = clamp(slots[1], ARENA.min + radius, ARENA.max - radius);
  for (let iteration = 0; iteration < 3; iteration++) {
    for (let obstacleIndex=0;obstacleIndex<room.obstacles.length;obstacleIndex++) {const obstacle=room.obstacles[obstacleIndex];
      if (!(bounds?circleBoundsOverlap(slots[0],slots[1],radius,bounds,obstacleIndex*7):circleOverlaps(slots[0], slots[1], radius, obstacle))) continue;
      if (Number.isFinite(obstacle.r)) {
        const dx = slots[0] - obstacle.x, dz = slots[1] - obstacle.z, d = length(dx, dz) || 1;
        slots[0] = obstacle.x + (dx || .001) / d * (obstacle.r + radius + .01);
        slots[1] = obstacle.z + (dz || 1) / d * (obstacle.r + radius + .01);
      } else {
        const left = obstacle.x - obstacle.w / 2 - radius, right = obstacle.x + obstacle.w / 2 + radius;
        const top = obstacle.z - obstacle.d / 2 - radius, bottom = obstacle.z + obstacle.d / 2 + radius;
        let d=Math.abs(slots[0]-left),axis='x',n=left;if(Math.abs(slots[0]-right)<d){d=Math.abs(slots[0]-right);n=right;}if(Math.abs(slots[1]-top)<d){d=Math.abs(slots[1]-top);axis='z';n=top;}if(Math.abs(slots[1]-bottom)<d){axis='z';n=bottom;}slots[axis==='x'?0:1]=n;
      }
    }
  }
}

function move(state, actor, numeric) {
  const slots=numericStorage(actor),dx=numeric[12],dz=numeric[13],radius=numeric[14];numeric[0]=slots[0];numeric[1]=slots[1];const x=numeric[0],z=numeric[1];
  if(dx===0&&dz===0&&x>=ARENA.min+radius&&x<=ARENA.max-radius&&z>=ARENA.min+radius&&z<=ARENA.max-radius&&!blockedAt(state.room,numeric)){numeric[5]=0;return;}
  slots[0] += dx; pushOut(state.room, actor, numeric);
  slots[1] += dz; pushOut(state.room, actor, numeric);
  const travelledX=slots[0]-x,travelledZ=slots[1]-z;numeric[5]=Math.sqrt(travelledX*travelledX+travelledZ*travelledZ);
}

// Compare squared distances inside the helper: only a boolean crosses the
// call boundary, rather than boxing a temporary distance for the caller.
function pointSegmentWithin(px,pz,ax,az,dx,dz,lenSq,limit){
  let t=lenSq?((px-ax)*dx+(pz-az)*dz)/lenSq:0;if(t<0)t=0;else if(t>1)t=1;
  const x=px-ax-t*dx,z=pz-az-t*dz;return x*x+z*z<limit;
}
function pointBoxWithin(x,z,left,right,top,bottom,limit){
  if(!(Number.isFinite(x)&&Number.isFinite(z)&&Number.isFinite(left)&&Number.isFinite(right)&&Number.isFinite(top)&&Number.isFinite(bottom)&&left<=right&&top<=bottom)){const dx=x-clamp(x,left,right),dz=z-clamp(z,top,bottom);return dx*dx+dz*dz<limit;}
  const dx=x-(x<left?left:x>right?right:x),dz=z-(z<top?top:z>bottom?bottom:z);return dx*dx+dz*dz<limit;
}
function segmentBox(ax,az,dx,dz,left,right,top,bottom){
  let near=0,far=1;
  if(dx===0){if(ax<left||ax>right)return false;}
  else{const a=(left-ax)/dx,b=(right-ax)/dx;near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));if(near>far)return false;}
  if(dz===0)return az>=top&&az<=bottom;
  const a=(top-az)/dz,b=(bottom-az)/dz;return Math.max(near,Math.min(a,b))<=Math.min(far,Math.max(a,b));
}
function rayResult(cache,slot,visible){
 if(cache){cache.values[slot+5]=visible?1:0;cache.last=cache.next;cache.next=(cache.next+1)%8;cache.used=Math.min(8,cache.used+1);}return visible;
}
// The common player/target query can hit the owned-room cache without boxing
// four coordinates into generic numeric call arguments. Misses retain the full
// typed LOS path; caller-owned mutable rooms still bypass result caching.
function lineClearActors(room,from,to,radius=.04){
  const f=numericStorage(from),t=numericStorage(to),cache=lineCaches.get(room);
  if(f&&t&&cache&&cache.revision===room.revision&&cache.obstacles===room.obstacles&&cache.count===room.obstacles.length){
    const values=cache.values;
    for(let i=0;i<cache.used;i++){const at=((cache.last-i+cache.used)%cache.used)*6;if(values[at]===f[0]&&values[at+1]===f[1]&&values[at+2]===t[0]&&values[at+3]===t[1]&&values[at+4]===radius){cache.last=at/6;return values[at+5]===1;}}
  }
  if(f&&t)return lineClearTyped(room,f,t,radius);
  return lineClear(room,from,to,undefined,undefined,radius);
}
export function lineClear(room, ax, az, bx, bz, radius = .04) {
  // Internal actor calls carry owners across the call boundary. Public scalar
  // callers retain the exact same geometry path and strict collision tests.
  if(typeof ax==='object'&&ax!==null){const from=ax,to=az,f=numericStorage(from),t=numericStorage(to);ax=f?f[0]:from.x;az=f?f[1]:from.z;bx=t?t[0]:to.x;bz=t?t[1]:to.z;}
  if(!room||room.obstacles.length===0)return true;
  const r=typeof radius==='number'?(radius<.001?.001:radius):Math.max(.001,radius);let cache=null,slot=0;
  // Only rule-owned rooms have a managed revision. Caller-owned geometry stays
  // uncached, so arbitrary external edits cannot reuse an unprovable result.
  if(knownRooms.has(room)&&(room.revision===undefined||Number.isSafeInteger(room.revision))){
    cache=lineCaches.get(room);
    if(!cache){cache={revision:room.revision,obstacles:room.obstacles,count:room.obstacles.length,next:0,last:0,used:0,values:new Float64Array(48)};lineCaches.set(room,cache);}
    if(cache.revision!==room.revision||cache.obstacles!==room.obstacles||cache.count!==room.obstacles.length){cache.revision=room.revision;cache.obstacles=room.obstacles;cache.count=room.obstacles.length;cache.next=0;cache.last=0;cache.used=0;}
    const values=cache.values;
    for(let i=0;i<cache.used;i++){const at=((cache.last-i+cache.used)%cache.used)*6;if(values[at]===ax&&values[at+1]===az&&values[at+2]===bx&&values[at+3]===bz&&values[at+4]===r){cache.last=at/6;return values[at+5]===1;}}
    slot=cache.next*6;values[slot]=ax;values[slot+1]=az;values[slot+2]=bx;values[slot+3]=bz;values[slot+4]=r;
  }
  const dx=bx-ax,dz=bz-az,lenSq=dx*dx+dz*dz,rSq=r*r,bounds=colliderBounds(room);
  for(let i=0;i<room.obstacles.length;i++){
    const o=room.obstacles[i];
    if(Number.isFinite(o.r)){
      const reach=o.r+r;if(pointSegmentWithin(o.x,o.z,ax,az,dx,dz,lenSq,reach*reach))return rayResult(cache,slot,false);
    }else{
      const at=i*7,left=bounds?bounds[at+3]:o.x-o.w/2,right=bounds?bounds[at+4]:o.x+o.w/2,top=bounds?bounds[at+5]:o.z-o.d/2,bottom=bounds?bounds[at+6]:o.z+o.d/2;
      if(segmentBox(ax,az,dx,dz,left,right,top,bottom))return rayResult(cache,slot,false);
      // Disjoint closed segments attain their minimum at an endpoint of either
      // segment. Test endpoint-to-box and each corner-to-segment distance; unlike
      // an expanded AABB this preserves the rounded corners and strict tangency.
      if(pointBoxWithin(ax,az,left,right,top,bottom,rSq)||pointBoxWithin(bx,bz,left,right,top,bottom,rSq)||
         pointSegmentWithin(left,top,ax,az,dx,dz,lenSq,rSq)||pointSegmentWithin(right,top,ax,az,dx,dz,lenSq,rSq)||
         pointSegmentWithin(left,bottom,ax,az,dx,dz,lenSq,rSq)||pointSegmentWithin(right,bottom,ax,az,dx,dz,lenSq,rSq))return rayResult(cache,slot,false);
    }
  }
  return rayResult(cache,slot,true);
}

// Actor callers keep their coordinates in owner-local typed scratch across the
// cache-miss boundary. Public scalar LOS remains independently compatible.
function lineClearTyped(room,from,to,radius){
  if(!room||room.obstacles.length===0)return true;
  const r=typeof radius==='number'?(radius<.001?.001:radius):Math.max(.001,radius);let cache=null,slot=0;
  // Only rule-owned rooms have a managed revision. Caller-owned geometry stays
  // uncached, so arbitrary external edits cannot reuse an unprovable result.
  if(knownRooms.has(room)&&(room.revision===undefined||Number.isSafeInteger(room.revision))){
    cache=lineCaches.get(room);
    if(!cache){cache={revision:room.revision,obstacles:room.obstacles,count:room.obstacles.length,next:0,last:0,used:0,values:new Float64Array(48)};lineCaches.set(room,cache);}
    if(cache.revision!==room.revision||cache.obstacles!==room.obstacles||cache.count!==room.obstacles.length){cache.revision=room.revision;cache.obstacles=room.obstacles;cache.count=room.obstacles.length;cache.next=0;cache.last=0;cache.used=0;}
    const values=cache.values;
    for(let i=0;i<cache.used;i++){const at=((cache.last-i+cache.used)%cache.used)*6;if(values[at]===from[0]&&values[at+1]===from[1]&&values[at+2]===to[0]&&values[at+3]===to[1]&&values[at+4]===r){cache.last=at/6;return values[at+5]===1;}}
    slot=cache.next*6;values[slot]=from[0];values[slot+1]=from[1];values[slot+2]=to[0];values[slot+3]=to[1];values[slot+4]=r;
  }
  const dx=to[0]-from[0],dz=to[1]-from[1],lenSq=dx*dx+dz*dz,rSq=r*r,bounds=colliderBounds(room);
  for(let i=0;i<room.obstacles.length;i++){
    const o=room.obstacles[i];
    if(Number.isFinite(o.r)){
      const reach=o.r+r;if(pointSegmentWithin(o.x,o.z,from[0],from[1],dx,dz,lenSq,reach*reach))return rayResult(cache,slot,false);
    }else{
      const at=i*7,left=bounds?bounds[at+3]:o.x-o.w/2,right=bounds?bounds[at+4]:o.x+o.w/2,top=bounds?bounds[at+5]:o.z-o.d/2,bottom=bounds?bounds[at+6]:o.z+o.d/2;
      if(segmentBox(from[0],from[1],dx,dz,left,right,top,bottom))return rayResult(cache,slot,false);
      // Disjoint closed segments attain their minimum at an endpoint of either
      // segment. Test endpoint-to-box and each corner-to-segment distance; unlike
      // an expanded AABB this preserves the rounded corners and strict tangency.
      if(pointBoxWithin(from[0],from[1],left,right,top,bottom,rSq)||pointBoxWithin(to[0],to[1],left,right,top,bottom,rSq)||
         pointSegmentWithin(left,top,from[0],from[1],dx,dz,lenSq,rSq)||pointSegmentWithin(right,top,from[0],from[1],dx,dz,lenSq,rSq)||
         pointSegmentWithin(left,bottom,from[0],from[1],dx,dz,lenSq,rSq)||pointSegmentWithin(right,bottom,from[0],from[1],dx,dz,lenSq,rSq))return rayResult(cache,slot,false);
    }
  }
  return rayResult(cache,slot,true);
}

export function shapeHits(attack, target, targetRadius) {
  const a=numericStorage(attack),t=numericStorage(target);
  // Rule-owned default-radius attacks keep geometry numeric throughout. Mixing
  // the optional public argument into this branch boxes the radius on V8.
  // Explicit caller radii retain the scalar compatibility path below.
  if(a&&t&&targetRadius===undefined)return typedShapeHits(attack.shape,a,t,Object.hasOwn(target,'maxEnergy')?10:5,Object.hasOwn(attack,'range'),Object.hasOwn(attack,'radius'));
  if(targetRadius===undefined)targetRadius=target.radius||.43;
  const dx = (t?t[0]:target.x) - (a?a[0]:attack.x), dz = (t?t[1]:target.z) - (a?a[1]:attack.z), d = length(dx, dz);
  const range = attack.range ?? attack.radius ?? 0;
  if (attack.shape === 'circle') return d <= (attack.radius ?? range) + targetRadius;
  if (attack.shape === 'ring') return d <= attack.radius + targetRadius && d + targetRadius >= attack.innerRadius;
  const aim = attack.heading || 0;
  const forward = dx * Math.sin(aim) + dz * Math.cos(aim);
  if (attack.shape === 'line') {
    const side = Math.abs(dx * Math.cos(aim) - dz * Math.sin(aim));
    return forward >= -targetRadius && forward <= range + targetRadius && side <= (attack.width || .8) / 2 + targetRadius;
  }
  if (attack.shape === 'cone') {
    if (d > range + targetRadius) return false;
    if (d <= targetRadius) return true;
    const delta=Math.atan2(dx,dz)-aim;
    return Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta))) <= (attack.angle || 1.2) / 2 + Math.asin(Math.min(1, targetRadius / d));
  }
  return false;
}

// Synchronous geometry has no callbacks after reading the shape. Scratch slots
// keep fractional intermediates inside the kernel; only the boolean escapes.
const shapeWork=new Float64Array(12);
function typedShapeHits(shape,a,t,radiusSlot,hasRange,hasRadius){
    prepareShapeDistance(shape,a,t,radiusSlot,hasRange,hasRadius);
    if(shape==='circle')return typedCircleHits(a,shapeWork,hasRadius);
    if(shape==='ring')return typedRingHits(a,shapeWork);
    if(shape==='line')return typedLineHits(a,shapeWork);
    if(shape==='cone')return typedConeHits(a,shapeWork);
    return false;
}
function prepareShapeDistance(shape,a,t,radiusSlot,hasRange,hasRadius){
    const w=shapeWork;
    w[0]=t[radiusSlot];if(w[0]===0||w[0]!==w[0])w[0]=.43;
    w[1]=t[0]-a[0];w[2]=t[1]-a[1];
    // Line hits use projected distances only. Keep the exact sqrt arithmetic
    // for circular/conical boundaries, without calculating it for every line.
    if(shape!=='line')w[3]=Math.sqrt(w[1]*w[1]+w[2]*w[2]);
    if(hasRange)w[4]=a[3];else if(hasRadius)w[4]=a[6];else w[4]=0;
    w[5]=a[2];if(!w[5])w[5]=0;
}
function typedCircleHits(a,w,hasRadius){if(hasRadius)w[10]=a[6];else w[10]=w[4];return w[3]<=w[10]+w[0];}
function typedRingHits(a,w){return w[3]<=a[6]+w[0]&&w[3]+w[0]>=a[7];}

// Complete cone arithmetic in one numeric kernel; no fractional values cross calls.
// Arithmetic order and inclusive shape boundaries match the public scalar path.
function typedLineHits(a,w){
  w[10]=Math.sin(w[5]);w[11]=Math.cos(w[5]);w[6]=w[1]*w[10]+w[2]*w[11];
  w[7]=Math.abs(w[1]*w[11]-w[2]*w[10]);
  w[10]=a[4];if(!w[10])w[10]=.8;
  return w[6]>=-w[0]&&w[6]<=w[4]+w[0]&&w[7]<=w[10]/2+w[0];
}
function typedConeHits(a,w){
  if(w[3]>w[4]+w[0])return false;if(w[3]<=w[0])return true;
  prepareConeAngle(w);prepareConeTrig(w);prepareConeArc(w);prepareConeRadius(w);
  return coneSpreadWithin(a,w);
}
function prepareConeAngle(w){w[8]=Math.atan2(w[1],w[2])-w[5];}
function prepareConeTrig(w){w[10]=Math.sin(w[8]);w[11]=Math.cos(w[8]);}
function prepareConeArc(w){w[9]=Math.abs(Math.atan2(w[10],w[11]));}
// Clamp the stored quotient before asin, without passing the fractional divide
// through a generic Math.min argument. Preserve NaN and signed zero unchanged.
function prepareConeRadius(w){w[10]=w[0]/w[3];if(w[10]>1)w[10]=1;w[11]=Math.asin(w[10]);}
function coneSpreadWithin(a,w){
  // Numeric falsey values are exactly zero and NaN. Compare as doubles rather
  // than sending a fractional typed load through the generic truthiness path.
  w[10]=a[5];if(w[10]===0||w[10]!==w[10])w[10]=1.2;return w[9]<=w[10]/2+w[11];
}

function killEnemy(state, enemy) {
  if (enemy.state === 'dead') return;
  enemy.hp = 0; enemy.state = 'dead'; enemy.timer = .75; enemy.attack = null;
  numericStorage(state.stats)[7]++; effect(state, 'death', enemy.x, enemy.z); event(state, 'death', { target: enemy.type });
}

function damageEnemy(state, enemy, damage, source, { stagger = true, burn = true, bypassShield = false } = {}) {
  if (enemy.state === 'dead' || enemy.hp <= 0) return 0;
  const spec = ENEMIES[enemy.type];
  const shieldFront = spec.shield && enemy.shieldBroken <= 0 && Math.abs(difference(heading(state.player.x - enemy.x, state.player.z - enemy.z), enemy.angle)) < Math.PI * .45;
  if (shieldFront && !bypassShield && source !== 'charge' && source !== 'burn' && source !== 'counter') {
    effect(state, 'shield', enemy.x, enemy.z); event(state, 'hit', { material: 'shield', damage: 0 }); return 0;
  }
  if (spec.shield && source === 'charge') { enemy.shieldBroken = 4; effect(state, 'break', enemy.x, enemy.z); }
  let amount = damage;
  const bossFront = spec.boss && Math.abs(difference(heading(state.player.x - enemy.x, state.player.z - enemy.z), enemy.angle)) < Math.PI * .45;
  if (bossFront && source === 'light' && COMMITTED_STATES.includes(enemy.state)) amount *= .55;
  if (source !== 'burn' && enemy.burn > 0) amount *= 1 + state.modifiers.burningBonus;
  const actual = Math.min(enemy.hp, Math.max(0, amount));
  enemy.hp -= actual; enemy.damaged = true;
  numericStorage(state.stats)[0] += actual;
  state.stats.damageByAction[source] = (state.stats.damageByAction[source] || 0) + actual;
  if (burn && state.modifiers.burnDamage && source !== 'burn') enemy.burn = 3;
  effect(state, source === 'burn' ? 'burn' : 'hit', enemy.x, enemy.z, { damage: Math.round(actual) });
  if (source !== 'burn') { event(state, 'hit', { material: spec.material, damage: Math.round(actual), x: enemy.x, z: enemy.z }); state.hitStop = .045; }
  if (enemy.hp <= 0) killEnemy(state, enemy);
  else if (stagger && !spec.boss && source !== 'burn' && (source !== 'light' || (enemy.staggerCooldown || 0) <= 0)) {
    enemy.state = 'stagger'; enemy.timer = source === 'counter' ? .85 : .34; enemy.stateDuration = enemy.timer; enemy.attack = null;
    enemy.staggerCooldown = 1.05;
  }
  return actual;
}

function playerDamage(state, damage, source, origin, enemy = null) {
  const player = state.player;
  if (player.invuln > 0 || player.hp <= 0) return false;
  const faces = Math.abs(difference(player.angle, heading(origin.x - player.x, origin.z - player.z))) < Math.PI * .58;
  const blockable = source !== 'cinder-fall' && source !== 'crown-ring' && source !== 'pale-verdict' && source !== 'beetle' && source !== 'training-hazard';
  if (player.action === 'block' && faces && blockable) {
    const parryWindow = state.tutorial
      ? clamp(Number(state.settings.practiceWindow) || .5, .18, .8)
      : byId(DIFFICULTIES, state.difficulty).parryWindow + state.modifiers.parryWindow;
    if (player.blockAge <= parryWindow) {
      numericStorage(state.stats)[2]++; player.energy = Math.min(player.maxEnergy, player.energy + 18); player.invuln = .16;
      event(state, 'parry'); effect(state, 'parry', player.x, player.z);
      if (enemy) damageEnemy(state, enemy, 29 * state.modifiers.counterMultiplier, 'counter', { bypassShield: true });
      if (state.modifiers.parryHeal && player.healCooldown <= 0) { player.hp = Math.min(player.maxHp, player.hp + state.modifiers.parryHeal); player.healCooldown = 3; }
      return true;
    }
    numericStorage(state.stats)[3]++;
    damage *= .25 * state.modifiers.blockMultiplier;
    event(state, 'hit', { material: 'shield', damage: 0 });
  }
  const amount = Math.min(player.hp, damage * byId(DIFFICULTIES, state.difficulty).enemyDamage);
  player.hp -= amount; player.invuln = .55; state.roomHits++; numericStorage(state.stats)[4]++; numericStorage(state.stats)[1] += amount;
  state.stats.damageSources[source] = (state.stats.damageSources[source] || 0) + amount;
  event(state, 'hurt', { source, damage: Math.round(amount) }); effect(state, 'hurt', player.x, player.z);
  if (player.action !== 'dodge') { player.action = 'hurt'; player.actionTime = .2; player.attack = null; player.charge = 0; }
  if (state.tutorial && player.hp <= 0) { player.hp = player.maxHp; event(state, 'ui', { text: '教學不會死亡。再看一次前搖，接近命中時才格擋。' }); }
  else if (player.hp <= 0) finishRun(state, false, ENEMIES[source]?.name || source);
  return true;
}

function attackPlayer(state, charged) {
  const player = state.player;
  if (player.cooldown > 0 || IMMOBILE_ACTIONS.includes(player.action)) return false;
  if (charged && player.energy < state.modifiers.chargeCost) { event(state, 'ui', { text: '能量不足，改用不耗能的輕刺。' }); charged = false; }
  if (charged) player.energy -= state.modifiers.chargeCost;
  let damage = charged ? 55 * state.modifiers.chargeMultiplier : 25;
  if (player.afterDodge > 0) { damage *= 1 + state.modifiers.afterDodgeBonus; player.afterDodge = 0; }
  if (player.hp / player.maxHp < .4) damage *= 1 + state.modifiers.lowHpBonus;
  player.action = charged ? 'charge' : 'light'; player.actionTime = charged ? .52 : .36;
  player.cooldown = player.actionTime; player.charge = 0;
  player.attack = { shape: 'line', x: player.x, z: player.z, heading: player.angle, range: charged ? 4.2 : 3.15, width: charged ? 1.1 : .82, damage, hitIds: [], age: 0, activeStart: charged ? .16 : .095, activeEnd: charged ? .32 : .21, charged };
  ownTypedNumericFields(player.attack,ATTACK_NUMERIC);
  numericStorage(state.stats)[5]++; event(state, charged ? 'charge' : 'light'); return true;
}

function sealVisible(room,p,t){const pv=numericStorage(p);if(pv){const x=pv[0],z=pv[1],dx=x-t.x,dz=z-t.z,d=Math.sqrt(dx*dx+dz*dz)||1;return lineClear(room,x,z,t.x+dx/d*.98,t.z+dz/d*.98);}const d=distance(p,t)||1;return lineClear(room,p.x,p.z,t.x+(p.x-t.x)/d*.98,t.z+(p.z-t.z)/d*.98);}
function hitSeals(state,attack){
      for(let ti=0;ti<(state.objective?.targets.length||0);ti++){const t=state.objective.targets[ti];if(state.objective.kind==='seals'&&!t.done&&!attack.hitIds.includes(t.id)&&shapeHits(attack,t,.65)&&sealVisible(state.room,attack,t)){
        attack.hitIds.push(t.id);t.hp=Math.max(0,t.hp-attack.damage);effect(state,'hit',t.x,t.z);event(state,'hit',{material:'stone'});
        if(t.hp===0){t.done=true;state.objective.completed++;const obstacle=state.room.obstacles.find(o=>o.sealId===t.id);if(obstacle){state.room.obstacles.splice(state.room.obstacles.indexOf(obstacle),1);state.room.revision++;colliderBounds(state.room);topologies.delete(state.room);}state.pendingWaves.push(['soldier','spear']);event(state,'objective',{text:'封印已破 · 兩名守衛即將增援'});}
      }
      }
}

// Cache heading arithmetic in the run's own numeric slots. Restoring an angle
// changed by another action still happens even when the aiming vector is steady.
function aimPlayer(player,numeric){
  const slots=numericStorage(player);
  const dx=numeric[6],dz=numeric[7];
  if(!numeric[11]||((numeric[8]!==dx&&(numeric[8]===numeric[8]||dx===dx))||(dx===0&&1/numeric[8]!==1/dx))||((numeric[9]!==dz&&(numeric[9]===numeric[9]||dz===dz))||(dz===0&&1/numeric[9]!==1/dz))){
    numeric[8]=dx;numeric[9]=dz;numeric[10]=Math.atan2(dx,dz);numeric[11]=1;
  }
  slots[PANGLE]=numeric[10];
}
function updatePlayer(state, input, numeric) {
  const dt=numeric[4],p=state.player,slots=numericStorage(p)||ownTypedNumericFields(p,PLAYER_NUMERIC),inputSlots=numericStorage(input),modifiers=numericStorage(state.modifiers)||ownTypedNumericFields(state.modifiers,MODIFIER_NUMERIC);
  if(slots[PINVULN]!==0||1/slots[PINVULN]<0){numeric[19]=slots[PINVULN]-dt;slots[PINVULN]=numeric[19]>0?numeric[19]:numeric[19]===numeric[19]?0:NaN;}
  if(slots[PCOOLDOWN]!==0||1/slots[PCOOLDOWN]<0){numeric[19]=slots[PCOOLDOWN]-dt;slots[PCOOLDOWN]=numeric[19]>0?numeric[19]:numeric[19]===numeric[19]?0:NaN;}
  if(slots[PAFTER_DODGE]!==0||1/slots[PAFTER_DODGE]<0){numeric[19]=slots[PAFTER_DODGE]-dt;slots[PAFTER_DODGE]=numeric[19]>0?numeric[19]:numeric[19]===numeric[19]?0:NaN;}
  if(slots[PHEAL_COOLDOWN]!==0||1/slots[PHEAL_COOLDOWN]<0){numeric[19]=slots[PHEAL_COOLDOWN]-dt;slots[PHEAL_COOLDOWN]=numeric[19]>0?numeric[19]:numeric[19]===numeric[19]?0:NaN;}
  if(slots[PACTION_TIME]!==0||1/slots[PACTION_TIME]<0){numeric[19]=slots[PACTION_TIME]-dt;slots[PACTION_TIME]=numeric[19]>0?numeric[19]:numeric[19]===numeric[19]?0:NaN;}
  if(slots[PENERGY]!==slots[PMAX_ENERGY]||!(modifiers[4]>=0))slots[PENERGY] = Math.min(slots[PMAX_ENERGY], slots[PENERGY] + 20 * modifiers[4] * dt * (p.action === 'dodge' || slots[PCHARGE] > 0 ? .25 : 1));
  if (slots[PACTION_TIME] <= 0 && p.action!=='block'&&p.action!=='idle'&&p.action!=='run') { p.action = 'idle'; p.attack = null; }
  // advance receives only this run's prepared controls record.
  numeric[20]=inputSlots[0];numeric[21]=inputSlots[1];
  if(!numeric[20])numeric[20]=0;if(!numeric[21])numeric[21]=0;if(numeric[20]<-1)numeric[20]=-1;else if(numeric[20]>1)numeric[20]=1;if(numeric[21]<-1)numeric[21]=-1;else if(numeric[21]>1)numeric[21]=1;
  numeric[22]=Math.sqrt(numeric[20]*numeric[20]+numeric[21]*numeric[21]);if(numeric[22]>1){numeric[20]/=numeric[22];numeric[21]/=numeric[22];}
  numeric[23]=inputSlots[2]-slots[PX];numeric[24]=inputSlots[3]-slots[PZ];
  if (inputSlots[2]-inputSlots[2]===0 && inputSlots[3]-inputSlots[3]===0 && Math.sqrt(numeric[23]*numeric[23]+numeric[24]*numeric[24]) > .05) {
    if (!p.attack && p.action !== 'dodge'){numeric[6]=numeric[23];numeric[7]=numeric[24];aimPlayer(p,numeric);}
  } else if (input.autoAim) {
    let target=null;numeric[15]=Infinity;for(let ei=0;ei<state.enemies.length;ei++){const e=state.enemies[ei],ev=numericStorage(e)||ownTypedNumericFields(e,ENEMY_NUMERIC);numeric[23]=slots[PX]-ev[0];numeric[24]=slots[PZ]-ev[1];numeric[25]=numeric[23]*numeric[23]+numeric[24]*numeric[24];if(ev[3]>0&&numeric[25]<numeric[15]&&lineClearActors(state.room,p,e)){target=e;numeric[15]=numeric[25];}}const objective=state.objective;if(objective&&objective.kind==='seals')for(let ti=0;ti<objective.targets.length;ti++){const t=objective.targets[ti],tv=numericStorage(t)||ownTypedNumericFields(t,TARGET_NUMERIC);numeric[23]=slots[PX]-tv[0];numeric[24]=slots[PZ]-tv[1];numeric[25]=numeric[23]*numeric[23]+numeric[24]*numeric[24];if(!t.done&&numeric[25]<numeric[15]&&sealVisible(state.room,p,t)){target=t;numeric[15]=numeric[25];}}
    if (target && !p.attack && p.action !== 'dodge'){const tv=numericStorage(target);if(tv){numeric[6]=tv[0]-slots[PX];numeric[7]=tv[1]-slots[PZ];}else{numeric[6]=target.x-slots[PX];numeric[7]=target.z-slots[PZ];}aimPlayer(p,numeric);}
    else if (numeric[22] > .05){numeric[6]=numeric[20];numeric[7]=numeric[21];aimPlayer(p,numeric);}
  } else if (numeric[22] > .05 && p.action!=='light'&&p.action!=='charge'&&p.action!=='dodge'&&p.action!=='block'){numeric[6]=numeric[20];numeric[7]=numeric[21];aimPlayer(p,numeric);}
  // Dodge resolves before all attack windows in this simulation step, including same-frame impacts.
  if (input.dodge && slots[PENERGY] >= modifiers[2] && p.action !== 'dodge' && p.action !== 'death') {
    slots[PENERGY] -= modifiers[2]; p.action = 'dodge'; slots[PACTION_TIME] = .3; slots[PINVULN] = .32; p.attack = null; slots[PCHARGE] = 0; slots[PHELD_TIME] = 0;
    slots[PDODGE_X] = numeric[22] > .05 ? numeric[20] / Math.max(numeric[22], 1) : Math.sin(slots[PANGLE]); slots[PDODGE_Z] = numeric[22] > .05 ? numeric[21] / Math.max(numeric[22], 1) : Math.cos(slots[PANGLE]);
    slots[PAFTER_DODGE] = 1.5; numericStorage(state.stats)[6]++; event(state, 'dodge'); effect(state, 'dodge', slots[PX], slots[PZ]);
  }
  if (p.action === 'dodge'){numeric[12]=slots[PDODGE_X]*12*modifiers[1]*dt;numeric[13]=slots[PDODGE_Z]*12*modifiers[1]*dt;numeric[14]=slots[PRADIUS];move(state,p,numeric);}
  else {
    numeric[26] = 4.5 * modifiers[0] * (p.action === 'block' ? .52 : p.attack ? .35 : slots[PCHARGE] > .25 ? .64 : 1);
    numeric[12]=numeric[20]*numeric[26]*dt;numeric[13]=numeric[21]*numeric[26]*dt;numeric[14]=slots[PRADIUS];move(state,p,numeric);
    if (state.tutorial) {const tutorial=numericStorage(state.tutorial);tutorial[0]+=numeric[5];}
    if (slots[PACTION_TIME] <= 0) {
      if (input.block) {
        if (!p.wasBlocking) {slots[PBLOCK_AGE] = 0;event(state,'guard');}
        p.action = 'block'; slots[PBLOCK_AGE] += dt;
      } else { p.action = numeric[22] > .05 ? 'run' : 'idle'; slots[PBLOCK_AGE] = 0; }
    }
    if (input.attackPressed && !input.block && slots[PACTION_TIME] <= 0) { slots[PHELD_TIME] = 0; attackPlayer(state, false); }
    if (input.attackHeld && !input.block) {
      slots[PHELD_TIME] += dt;
      if (slots[PHELD_TIME] > .34 && slots[PACTION_TIME] <= 0) { const ready=slots[PHELD_TIME]>=.65;if(ready&&!p.chargeReady){event(state,'charge-ready');effect(state,'parry',slots[PX],slots[PZ]);}p.chargeReady=ready;slots[PCHARGE] = clamp((slots[PHELD_TIME] - .34) / .8, 0, 1); p.action = 'charge'; }
    }
    if (input.attackReleased) {
      if (!input.block && slots[PHELD_TIME] >= .65 && p.action !== 'dodge') { slots[PCOOLDOWN] = Math.max(0, slots[PCOOLDOWN]); attackPlayer(state, true); }
      slots[PHELD_TIME] = 0; slots[PCHARGE] = 0;
      if (!p.attack && p.action === 'charge') p.action = 'idle';
    }
    if (!input.attackHeld && !input.attackReleased && slots[PCHARGE] && !p.attack) { slots[PCHARGE] = 0; slots[PHELD_TIME] = 0; p.action = 'idle'; }
  }
  if(!input.attackHeld)p.chargeReady=false;
  p.wasBlocking = Boolean(input.block) && p.action === 'block';
  if (p.attack) {
    const attack = p.attack,attackValues=numericStorage(attack)||ownTypedNumericFields(attack,ATTACK_NUMERIC);const oldAge=attackValues[AAGE];attackValues[AAGE]+=dt;
    if (attackValues[AAGE] >= attackValues[AACTIVE_START] && oldAge <= attackValues[AACTIVE_END]) {
      if(state.objective?.kind==='seals')hitSeals(state,attack);
      for (let ei=0;ei<state.enemies.length;ei++) {const enemy=state.enemies[ei];
        if ((numericStorage(enemy)?.[3]??enemy.hp) <= 0 || attack.hitIds.includes(enemy.id)) continue;
        if (shapeHits(attack, enemy) && lineClearActors(state.room,attack,enemy)) {
          attack.hitIds.push(enemy.id); damageEnemy(state, enemy, attack.damage, attack.charged ? 'charge' : 'light');
        }
      }
    }
  }
}

function beginAttack(state, enemy) {
  const spec = ENEMIES[enemy.type],difficulty=byId(DIFFICULTIES,state.difficulty);
  const move = spec.boss ? spec.moves[enemy.moveIndex++ % spec.moves.length] : null;
  enemy.angle = heading(state.player.x - enemy.x, state.player.z - enemy.z);
  const attack = {
    shape: move?.shape || spec.shape, x: enemy.x, z: enemy.z, heading: enemy.angle,
    range: move?.range || spec.reach, width: move?.width || spec.width || .8,
    angle: move?.angle || spec.angle || 1.2, radius: move?.radius || spec.reach,
    innerRadius: move?.innerRadius || 0, damage: (move?.damage || spec.damage)*(spec.boss?difficulty.bossDamageMultiplier:1),
    source: move?.id || enemy.type, name: move?.name || spec.name,
    windup: (move?.windup || spec.windup) * (enemy.phase === 2 ? .85 : 1)*(spec.boss?difficulty.bossWindupMultiplier:1),
    recovery: (move?.recover || spec.recover) * (spec.boss?difficulty.bossRecoveryMultiplier:1),
    activeTime: .18, projectiles: move?.projectiles || (spec.ranged ? 1 : 0), targeted: Boolean(move?.targeted),
  };
  if (attack.targeted) { attack.x = state.player.x; attack.z = state.player.z; }
  // No heavy tell is shortened below 650 ms, including the second boss phase.
  attack.windup = Math.max(spec.boss || spec.damage >= 23 ? .65 : .35, attack.windup);
  ownTypedNumericFields(attack,ATTACK_NUMERIC);
  enemy.attack = attack; enemy.attackHit = false; enemy.state = 'telegraph'; enemy.timer = attack.windup; enemy.stateDuration = attack.windup;
  event(state, 'ui', { cue: 'telegraph', text: spec.boss ? attack.name : null, source: enemy.type });
}

// Fixed indexed grid; topology is cached by room identity and radius. No per-search cells/Maps.
function topology(room,radius){
  let cache=topologies.get(room);if(!cache){cache=new Map();topologies.set(room,cache);}let g=cache.get(radius);
  if(!g){const key=JSON.stringify(room.obstacles)+'|'+radius;g=topologyPool.get(key);if(g){cache.set(radius,g);return g;}const valid=new Uint8Array(361),links=new Int16Array(361*4);links.fill(-1);for(let i=0;i<361;i++){const x=(i/19|0)-9,z=i%19-9;valid[i]=Math.abs(x)<=ARENA.max-radius&&Math.abs(z)<=ARENA.max-radius&&!blocked(room,x,z,radius+.08);}
    for(let i=0;i<361;i++)if(valid[i])for(let d=0;d<4;d++){const x=(i/19|0)-9,z=i%19-9,nx=x+(d===0?1:d===1?-1:0),nz=z+(d===2?1:d===3?-1:0),n=(nx+9)*19+nz+9;if(nx>=-9&&nx<=9&&nz>=-9&&nz<=9&&valid[n]&&lineClear(room,x,z,nx,nz,radius))links[i*4+d]=n;}
    g={valid,links,parents:new Int16Array(361),queue:new Int16Array(361),reverse:new Int16Array(361)};cache.set(radius,g);topologyPool.set(key,g);if(topologyPool.size>32)topologyPool.delete(topologyPool.keys().next().value);}
  return g;
}
function warmNavigation(room){knownRooms.add(room);colliderBounds(room);for(const radius of NAV_RADII)topology(room,radius);}
export function findPath(room,from,to,radius=.5,output=[]){
  const g=topology(room,radius),f=numericStorage(from),t=numericStorage(to),fx=f?f[0]:from.x,fz=f?f[1]:from.z,tx=t?t[0]:to.x,tz=t?t[1]:to.z;
  let start=-1,goal=-1,sd=Infinity,gd=Infinity;for(let i=0;i<361;i++)if(g.valid[i]){const x=(i/19|0)-9,z=i%19-9,ds=length(x-fx,z-fz),dg=length(x-tx,z-tz);if(ds<sd&&lineClear(room,fx,fz,x,z,radius)){start=i;sd=ds;}if(dg<gd&&lineClear(room,tx,tz,x,z,radius)){goal=i;gd=dg;}}
  output.length=0;if(start<0||goal<0)return output;g.parents.fill(-2);g.parents[start]=-1;g.queue[0]=start;let end=1;
  for(let q=0;q<end&&g.parents[goal]===-2;q++){const i=g.queue[q];for(let d=0;d<4;d++){const n=g.links[i*4+d];if(n>=0&&g.parents[n]===-2){g.parents[n]=i;g.queue[end++]=n;}}}
  if(g.parents[goal]===-2)return output;let count=0;for(let i=goal;i!==start&&i>=0;i=g.parents[i])g.reverse[count++]=i;
  // Output owns its point records, reused on the next search for the same navigator.
  const pool=output._pool||(Object.defineProperty(output,'_pool',{value:[],enumerable:false}),output._pool);
  for(let n=0;n<count;n++){const i=g.reverse[count-1-n],p=pool[n]||(pool[n]={x:0,z:0}),values=numericStorage(p)||ownTypedNumericFields(p,['x','z']);values[0]=(i/19|0)-9;values[1]=i%19-9;output.push(p);}const p=pool[count]||(pool[count]={x:0,z:0}),values=numericStorage(p)||ownTypedNumericFields(p,['x','z']),target=numericStorage(to);if(target){values[0]=target[0];values[1]=target[1];}else{values[0]=to.x;values[1]=to.z;}output.push(p);return output;
}

function seek(state, enemy, numeric, flee) {
  const slots=numericStorage(enemy);
  const dx=numeric[16],dz=numeric[17],dt=numeric[18];
  const spec = ENEMIES[enemy.type], d = length(dx, dz) || 1;
  const speed = spec.speed * (enemy.phase === 2 ? 1.12 : 1) * dt;
  let angle = heading(dx, dz) + (flee ? Math.PI : 0);
  if (!flee && !lineClear(state.room, slots[0], slots[1], slots[0] + dx, slots[1] + dz, spec.radius + .08)) {
    let nav=navigation.get(enemy);if(!nav){nav={values:new Float64Array(3),target:{x:0,z:0},points:[],head:0};ownTypedNumericFields(nav.target,['x','z']);navigation.set(enemy,nav);}nav.values[0]-=dt;
    if(nav.values[0]<=0||length(nav.values[1]-slots[0]-dx,nav.values[2]-slots[1]-dz)>1.5){nav.values[0]=.8;nav.values[1]=slots[0]+dx;nav.values[2]=slots[1]+dz;const target=numericStorage(nav.target);target[0]=nav.values[1];target[1]=nav.values[2];findPath(state.room,enemy,nav.target,spec.radius,nav.points);nav.head=0;}
    const points=nav.points;
    while(points.length-nav.head>1&&distance(enemy,points[nav.head])<.35)nav.head++;
    let next = points[nav.head];
    for (let i = points.length - 1; i >= nav.head; i--) if (lineClearActors(state.room, enemy, points[i], spec.radius + .06)) { next = points[i]; break; }
    if (next) angle = heading(next.x - slots[0], next.z - slots[1]);
  }
  const preferred = enemy.id.charCodeAt(enemy.id.length - 1) % 2 ? 1 : -1;
  for (let i=0;i<SEEK_OFFSETS.length;i++) {const offset=SEEK_OFFSETS[i]*preferred;
    const x = slots[0] + Math.sin(angle + offset) * speed, z = slots[1] + Math.cos(angle + offset) * speed;
    if (!blocked(state.room, x, z, spec.radius + .05) && x > ARENA.min + spec.radius && x < ARENA.max - spec.radius && z > ARENA.min + spec.radius && z < ARENA.max - spec.radius) {
      numeric[12]=x-slots[0];numeric[13]=z-slots[1];numeric[14]=spec.radius;move(state,enemy,numeric);break;
    }
  }
  slots[2] = heading(dx / d, dz / d);
}

function updateEnemy(state, enemy, numeric) {
  const dt=numeric[4],slots=numericStorage(enemy)||ownTypedNumericFields(enemy,ENEMY_NUMERIC),player=numericStorage(state.player);
  const spec = ENEMIES[enemy.type];
  slots[6] -= dt;slots[10]-=dt;if(slots[10]<=0)slots[10]=0;
  // These are Math.max(0, value) in slots: preserve NaN and turn -0 into +0.
  if(!slots[11])slots[11]=0;slots[11]-=dt;if(slots[11]<=0)slots[11]=0;
  if (slots[3] <= 0) return;
  if (slots[8] > 0) {
    slots[8] -= dt; slots[9] += dt;
    if (slots[9] >= .5) { slots[9] -= .5; damageEnemy(state, enemy, state.modifiers.burnDamage * .5, 'burn', { stagger: false, burn: false, bypassShield: true }); }
  } else slots[9] = 0;
  if (slots[3] <= 0) return;
  if (spec.boss && enemy.phase === 1 && slots[3] <= slots[4] / 2) {
    const response=Math.max(1.8*byId(DIFFICULTIES,state.difficulty).bossRecoveryMultiplier,enemy.state==='recover'?slots[6]:0,enemy.attack?.recovery||0);enemy.phase = 2; enemy.state = 'recover'; slots[6] = response; slots[7] = slots[6]; enemy.attack = null;
    effect(state, 'phase', slots[0], slots[1], { life: 1.2 }); event(state, 'ui', { text: `${spec.name} · 第二誓式`, cue: 'phase' });
  }
  if (state.tutorial && state.tutorial.step < 3) { enemy.state = 'idle'; slots[6] = .5; return; }
  if (enemy.state === 'idle' && slots[6] <= 0) enemy.state = 'approach';
  if (RECOVERY_STATES.includes(enemy.state)) {
    if (slots[6] <= 0) { enemy.state = 'approach'; enemy.attack = null; }
    return;
  }
  if (enemy.state === 'telegraph') {
    if (slots[6] <= 0) {
      enemy.state = 'attack'; slots[6] = enemy.attack.activeTime; slots[7] = slots[6];
      if (enemy.attack.projectiles) {
        for (let i = 0; i < enemy.attack.projectiles; i++) {
          const angle = enemy.attack.heading + (i - (enemy.attack.projectiles - 1) / 2) * .24;
          state.projectiles.push({ id: uid(state), x: slots[0], z: slots[1], angle, speed: spec.boss ? 9 : 8, life: 2.5, source: enemy.attack.source, damage: enemy.attack.damage, ownerId: enemy.id });
        }
        event(state, 'ui', { cue: 'bolt' });
      }
    } else return;
  }
  if (enemy.state === 'attack') {
    if (!enemy.attack.projectiles && !enemy.attackHit && shapeHits(enemy.attack, state.player) && lineClearActors(state.room,enemy.attack,state.player)) {
      enemy.attackHit = true;
      playerDamage(state, enemy.attack.damage, enemy.attack.source, enemy, enemy);
    }
    if (slots[6] <= 0 && enemy.state === 'attack') { enemy.state = 'recover'; slots[6] = enemy.attack.recovery; slots[7] = slots[6]; enemy.attack = null; }
    return;
  }
  if (enemy.state !== 'approach') return;
  const dx = player[0] - slots[0], dz = player[1] - slots[1], d = length(dx, dz);
  const visible = lineClearActors(state.room, enemy, state.player, .15);
  const committed = committedCount(state);
  const nextMove = spec.boss ? spec.moves[enemy.moveIndex % spec.moves.length] : null;
  const range = nextMove ? (nextMove.targeted || nextMove.projectiles ? 13 : nextMove.range) : spec.reach;
  if (d <= range * .9 && visible && (spec.ranged || committed < 2)) beginAttack(state, enemy);
  else if (spec.ranged && d < 4){numeric[16]=dx;numeric[17]=dz;numeric[18]=dt;seek(state,enemy,numeric,true);}
  else if (d > (spec.ranged ? 7 : spec.reach * .7) || !visible){numeric[16]=dx;numeric[17]=dz;numeric[18]=dt;seek(state,enemy,numeric,false);}
  else {
    // Waiting melee combatants circle without committing additional attacks.
    const side = enemy.id.charCodeAt(enemy.id.length-1) % 2 ? 1 : -1;
    numeric[16]=dz*side;numeric[17]=-dx*side;numeric[18]=dt*.3;seek(state,enemy,numeric,false);
    slots[2] = heading(dx, dz);
  }
}

function updateProjectiles(state, numeric) {
  const dt=numeric[4];
  for (let pi=0;pi<state.projectiles.length;pi++) {const projectile=state.projectiles[pi];
    if (projectile.life <= 0) continue;
    const oldX = projectile.x, oldZ = projectile.z;
    projectile.x += Math.sin(projectile.angle) * projectile.speed * dt;
    projectile.z += Math.cos(projectile.angle) * projectile.speed * dt; projectile.life -= dt;
    if (!lineClear(state.room, oldX, oldZ, projectile.x, projectile.z, .1)) { projectile.life = 0; effect(state, 'stone', oldX, oldZ); event(state, 'hit', { material: 'stone', damage: 0 }); continue; }
    const segment=scratch(state).segment,segmentValues=numericStorage(segment);segmentValues[0]=oldX;segmentValues[1]=oldZ;segmentValues[2]=projectile.angle;segmentValues[3]=projectile.speed*dt;
    if (shapeHits(segment, state.player)) {
      projectile.life = 0;
      // An inline predicate captures projectile, creating a context even on
      // frames with no projectiles. Preserve find's first-match semantics.
      let enemy;for(let ei=0;ei<state.enemies.length;ei++)if(state.enemies[ei].id===projectile.ownerId){enemy=state.enemies[ei];break;}
      const origin=scratch(state).origin,originValues=numericStorage(origin);originValues[0]=oldX-Math.sin(projectile.angle);originValues[1]=oldZ-Math.cos(projectile.angle);playerDamage(state,projectile.damage,projectile.source,origin,enemy);
    }
  }
  compact(state.projectiles);
}

const movableEnemy = enemy => !COMMITTED_STATES.includes(enemy.state);
function separateActors(state) {
  const work=scratch(state),numeric=work.numeric,living=work.living;let livingCount=0;for(let i=0;i<state.enemies.length;i++)if(enemyAlive(state.enemies[i]))living[livingCount++]=state.enemies[i];for(let i=livingCount;i<living.length;i++)living[i]=null;
  const movable = movableEnemy;
  for (let iteration = 0; iteration < 2; iteration++) {
    for (let i = 0; i < livingCount; i++) {
      const a = living[i],av=numericStorage(a)||ownTypedNumericFields(a,ENEMY_NUMERIC);
      for (let j = i + 1; j < livingCount; j++) {
        const b = living[j],bv=numericStorage(b)||ownTypedNumericFields(b,ENEMY_NUMERIC), dx = bv[0] - av[0], dz = bv[1] - av[1], d = length(dx, dz), minimum = av[5] + bv[5] + .04;
        if (d >= minimum || !movable(a) && !movable(b)) continue;
        const nx = d > .0001 ? dx / d : 1, nz = d > .0001 ? dz / d : 0;
        const part = movable(a) && movable(b) ? .5 : 1, correction = (minimum - d) * part;
        if (movable(a)) {numeric[12]=-nx * correction;numeric[13]=-nz * correction;numeric[14]=av[5];move(state,a,numeric);}
        if (movable(b)) {numeric[12]=nx * correction;numeric[13]=nz * correction;numeric[14]=bv[5];move(state,b,numeric);}
      }
      const p = state.player,pv=numericStorage(p), dx = av[0] - pv[0], dz = av[1] - pv[1], d = length(dx, dz), minimum = pv[10] + av[5];
      if (d < minimum && p.action !== 'dodge') {
        const nx = d > .0001 ? dx / d : 1, nz = d > .0001 ? dz / d : 0;
        if (movable(a)) {numeric[12]=nx * (minimum - d);numeric[13]=nz * (minimum - d);numeric[14]=av[5];move(state,a,numeric);}
        else {numeric[12]=-nx * (minimum - d);numeric[13]=-nz * (minimum - d);numeric[14]=pv[10];move(state,p,numeric);}
      }
    }
  }
}

const TUTORIAL_MESSAGES=Object.freeze([
    '以 WASD 或左搖桿移動。先在庭院移動一小段。',
    '瞄準教官，按一下攻擊輕刺。長按再放開可蓄力刺；槍尖能打到比身體更遠的目標。',
    '按 Space 或閃避鍵移位。閃避消耗能量，但輕刺永遠不耗能。',
    '教官開始進攻。看紅色扇形前搖，在命中前按住右鍵／格擋鍵，完成一次反擊；太早只會普通格擋。',
    '反擊成功！用槍的距離擊敗教官。正式遠征清房後選擇餘燼，再依旅程進度挑戰王座；營地可選長程或短程誓約。',
  ]);
function updateTutorial(state) {
  const tutorial = state.tutorial;
  if (!tutorial || tutorial.done) return;
  const tutorialValues=numericStorage(tutorial),statsValues=numericStorage(state.stats);
  let complete=false;switch(tutorial.step){case 0:complete=(tutorialValues?tutorialValues[0]:tutorial.distance)>1.5;break;case 1:complete=(statsValues?statsValues[0]:state.stats.damageDealt)>0;break;case 2:complete=(statsValues?statsValues[6]:state.stats.dodges)>0;break;case 3:complete=(statsValues?statsValues[2]:state.stats.parries)>0;break;case 4:complete=true;for(let i=0;i<state.enemies.length;i++){const enemy=state.enemies[i],values=numericStorage(enemy);if((values?values[3]:enemy.hp)>0)complete=false;}}
  if (complete) {
    tutorial.step++;
    tutorial.text = TUTORIAL_MESSAGES[tutorial.step] || '試煉完成。回到營地選擇路線，開始你的守誓之旅。';
    event(state, 'ui', { text: tutorial.text, cue: 'tutorial' });
    if (tutorial.step === 4) {
      const teacher = state.enemies[0]; if (teacher) { teacher.hp = Math.max(35, teacher.hp); teacher.state = 'approach'; teacher.timer = .8; teacher.attack = null; }
    }
    if (tutorial.step >= 5) { tutorial.done = true; finishRun(state, true, 'tutorial'); }
  }
  if (tutorial.step < 4) for (let i=0;i<state.enemies.length;i++){const enemy=state.enemies[i],values=numericStorage(enemy);if ((values?values[3]:enemy.hp) <= 0) { if(values){values[3]=12;values[6]=.8;}else{enemy.hp=12;enemy.timer=.8;}enemy.state = 'idle'; }}
}

function makeRewards(state) {
  const candidates = TALENTS.filter(t => !state.talents.includes(t.id) && (state.challenge !== 'single-school' || t.school === state.school));
  for (let i = candidates.length - 1; i > 0; i--) { const j = Math.floor(random(state) * (i + 1)); [candidates[i], candidates[j]] = [candidates[j], candidates[i]]; }
  if(state.challenge==='crown-pilgrimage'){const i=candidates.findIndex(t=>t.school===state.school);if(i>0)[candidates[0],candidates[i]]=[candidates[i],candidates[0]];}
  state.rewardOptions = candidates.slice(0, 3).map(talent => ({ ...talent, kind: 'talent', healAmount: state.roomRisk === 'perilous' ? 18 : 12 }));
  state.rewardOptions.push({ id: 'restore', name: '休憩餘火', description: `恢復 ${state.roomRisk === 'perilous' ? 45 : 32} 生命與全部能量。`, kind: 'heal', amount: state.roomRisk === 'perilous' ? 45 : 32 });
  state.rewardChoices = state.rewardOptions;
}

function clearRoom(state) {
  state.roomsCleared++; state.stats.rooms = state.roomsCleared;
  if (!state.roomHits) numericStorage(state.stats)[9]++;
  state.roomHistory.push({ id: state.room.id, name: state.room.name, risk: state.roomRisk, hits: state.roomHits, time: Math.round(state.roomElapsed),entryHp:state.entrySnapshot?.player.hp,exitHp:state.player.hp,kills:state.stats.kills-(state.entrySnapshot?.stats.kills||0),build:[...state.talents],objective:state.objective?.kind||'clear',mechanic:state.objective?.shape||state.objective?.kind||'clear' });
  state.projectiles = []; state.player.attack = null; state.player.action = 'idle'; state.player.actionTime = 0; state.player.charge = 0;
  event(state, 'room-clear', { flawless: state.roomHits === 0 });
  const plan = journeyPlan(state);
  if (state.room.id === BOSS_ROOM.id && state.roomsCleared >= plan.rooms + plan.crowns) { finishRun(state, true, 'boss'); return; }
  state.phase = 'reward'; makeRewards(state);
  const storyIndex=plan.acts===3?({1:0,4:1,12:2})[state.roomsCleared]:plan.acts===2?({1:0,6:1,12:2})[state.roomsCleared]:plan.crowns===2?({1:0,3:1,6:2})[state.roomsCleared]:state.roomsCleared-1;
  state.story = storyIndex !== undefined && storyIndex < STORIES.length ? copy(STORIES[storyIndex]) : null;
}

function makeRoutes(state) {
  if (state.roomsCleared >= journeyPlan(state).rooms) {
    state.routeOptions = [{ roomId: BOSS_ROOM.id, id: BOSS_ROOM.id, risk: 'steady', name: BOSS_ROOM.name, label: ENEMIES[crownType(state)].name, reward: '擊敗守衛，完成誓約', description: `${ENEMIES[crownType(state)].name} · ${journeyPlan(state).crowns===2 && state.roomsCleared===journeyPlan(state).rooms ? '第一頂王冠。擊敗攝政後可休憩，再前往最後的審判。' : byId(ROUTES, crownType(state) === 'arbiter' ? 'ivory' : 'ash').description}` }];
  } else {
    const available = roomPool(state).filter(room => !state.roomHistory.some(visit => visit.id === room.id));
    for (let i = available.length - 1; i > 0; i--) { const j = Math.floor(random(state) * (i + 1)); [available[i], available[j]] = [available[j], available[i]]; }
    state.routeOptions = available.slice(0, 2).map((room, index) => ({ id: room.id, roomId: room.id, name: room.name, label: `${room.name} · ${index ? '險途' : '穩途'}`, risk: index ? 'perilous' : 'steady', reward: index ? '第二波多 1 名敵人、生命 +15%；天賦附帶回復 18，休憩回復 45' : '標準敵群；天賦附帶回復 12，休憩回復 32', description: room.description }));
  }
  state.routeChoices = state.routeOptions;
}

export function chooseReward(state, id, replaceId = null) {
  if (state.phase !== 'reward') return false;
  const choice = byId(state.rewardOptions, id);
  if (!choice) return false;
  if (choice.kind === 'heal') state.player.hp = Math.min(state.player.maxHp, state.player.hp + choice.amount);
  else {
    if (state.talents.length >= 4) {
      if (!state.talents.includes(replaceId)) { state.pendingReward = id; return false; }
      state.talents.splice(state.talents.indexOf(replaceId), 1);
    }
    state.talents.push(id); refreshStats(state);
    // Persist the offered amount: older reward checkpoints keep their original offer.
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + (choice.healAmount || 0));
  }
  state.pendingReward = null; state.player.energy = state.player.maxEnergy;
  state.phase = 'route'; makeRoutes(state); state.rewardOptions = []; state.rewardChoices = [];
  event(state, 'ui', { cue: 'reward', text: choice.name }); state.entrySnapshot = snapshot(state);
  return true;
}

export function chooseStory(state, id) {
  if (!state.story || !CHOICE_PHASES.includes(state.phase)) return false;
  const choice = byId(state.story.choices, id); if (!choice) return false;
  state.stories.push({ storyId: state.story.id, choiceId: choice.id, text: choice.text });
  state.story = null; event(state, 'ui', { cue: 'story', text: choice.text }); return true;
}

function finishRun(state, won, reason) {
  if (state.phase === 'result') return;
  state.phase = 'result'; state.player.action = won ? 'idle' : 'death'; state.player.attack = null; state.projectiles = [];
  const finalChoice = state.stories.find(s => s.storyId === 'crown')?.choiceId || 'default';
  const unlocked = STARTING_TALENTS.filter(t => t.requirement === 'default' || t.requirement === 'room' && state.roomsCleared > 0 || t.requirement === 'flawless' && state.stats.flawlessRooms > 0 || t.requirement === 'parry' && state.stats.parries >= 3 || t.requirement === 'win' && won && !state.tutorial).map(t => t.id);
  state.result = { won, reason, tutorial: Boolean(state.tutorial), seed: state.seed, route: state.route, challenge: state.challenge, challengeComplete: won && (state.challenge !== 'unbroken' || state.stats.flawlessRooms > 0), talents: [...state.talents], rooms: copy(state.roomHistory), damageSources: copy(state.stats.damageSources), damageByAction: copy(state.stats.damageByAction), parries: state.stats.parries, hits: state.stats.hits, time: Math.round(state.time), kills: state.stats.kills, flawlessRooms: state.stats.flawlessRooms, unlocked, skinUnlock: won && !state.tutorial ? 'ember' : null, ending: won ? ENDINGS[finalChoice] : '誓言尚未熄滅。回到營地，記住這次受擊的來源，再換一條路。', rewardId: `${state.seed}:${state.route}:${won ? 'win' : 'loss'}` };
  event(state, won ? 'win' : 'loss'); state.entrySnapshot = snapshot(state);
}

function advanceRunClock(values,numeric){values[0]+=numeric[4];values[1]+=numeric[4];}

// Isolate fractional effect aging from the orchestration calls below. The same
// objects and subtraction order remain visible to compaction and presentation.
// Source-owned effects age in their existing slots. Caller-supplied effects
// keep ordinary property arithmetic, including coercion and accessors.
function ageEffects(effects,numeric){for(let i=0;i<effects.length;i++){const item=effects[i],values=numericTypeStorage(item)?.[0]?numericStorage(item):null;if(values)values[0]-=numeric[4];else item.life-=numeric[4];}}

// Nullable countdown is installed before numeric ownership. Initialize through
// the public setter, then keep fractional countdown work in its owned slot.
function advanceWaveArrival(state,numeric){const values=numericStorage(state);numeric[19]=Math.max(0,values[3]-numeric[4]);values[3]=numeric[19];return numeric[19]<=0;}

function advance(state, input, numeric) {
  if (!ACTIVE_PHASES.includes(state.phase)) return;
  advanceRunClock(numericStorage(state),numeric);
  ageEffects(state.effects,numeric);
  compact(state.effects);if(state.effects.length>90){const skip=state.effects.length-90;for(let i=0;i<90;i++)state.effects[i]=state.effects[i+skip];state.effects.length=90;}
  updatePlayer(state, input, numeric);
  separateActors(state);
  for (let ei=0;ei<state.enemies.length;ei++) {const enemy=state.enemies[ei];
    if (!ACTIVE_PHASES.includes(state.phase)) break;
    updateEnemy(state, enemy, numeric);
  }
  if (!ACTIVE_PHASES.includes(state.phase)) return;
  updateProjectiles(state, numeric);updateObjective(state,numeric);
  if(state.phase!=='combat'&&state.phase!=='tutorial')return;
  const committed = committedCount(state);
  const statsValues=numericStorage(state.stats);if(statsValues[10]<=committed)statsValues[10]=committed;
  if (state.tutorial) { updateTutorial(state); return; }
  if (allDefeated(state.enemies)) {
    if (state.pendingWaves.length) {
      if(!numericTypeStorage(state)[3]){state.waveArrival=1;event(state,'ui',{text:`第 ${state.wave+1} 波即將進場 · 移動至開闊處`,cue:'wave'});}
      if(advanceWaveArrival(state,numeric)){spawnWave(state,state.pendingWaves.shift());state.waveArrival=null;event(state,'ui',{text:`第 ${state.wave} 波守衛進場 · 清除敵人`,cue:'wave'});}
    } else if(objectiveDone(state))clearRoom(state);
  }
}

/** Mutates the supplied state. Input edges apply once; simulation divides slow frames into 20 ms steps. */
export function step(state, input = EMPTY_INPUT, dt = 1 / 60) {
  if (!state || !Number.isFinite(dt) || dt <= 0 || state.paused || !ACTIVE_PHASES.includes(state.phase)) return state;
  const work=scratch(state);work.numeric[2]=dt<.5?dt:.5;return stepRun(state,input,work);
}
// The RAF clock stays in typed storage across the large simulation call. The
// public numeric step API above keeps its original validation and behavior.
export function stepFromClock(state,input,clock,index){
  if(!state||state.paused||!ACTIVE_PHASES.includes(state.phase))return state;
  if(clock instanceof Float64Array){
    const work=scratch(state),numeric=work.numeric;numeric[2]=clock[index];
    if(numeric[2]-numeric[2]!==0||numeric[2]<=0)return state;
    if(numeric[2]>.5)numeric[2]=.5;return stepRun(state,input,work);
  }
  const dt=clock[index];if(!Number.isFinite(dt)||dt<=0)return state;
  const work=scratch(state);work.numeric[2]=dt<.5?dt:.5;return stepRun(state,input,work);
}
function stepRun(state,input,work){
  const pending=work.pending,numeric=work.numeric;const count=Math.ceil(numeric[2]/.02);numeric[3]=numeric[2]/count;
  for(let i=0;i<EDGES.length;i++){const key=EDGES[i];pending[key]=Boolean(pending[key]||input[key]);}
  let edgesConsumed = false;
  for (let i = 0; i < count; i++) {
    if(!prepareSubstep(state,numeric))continue;
    const controls=work.controls,cv=numericStorage(controls),iv=numericStorage(input);cv[0]=iv?iv[0]:Number(input.moveX);cv[1]=iv?iv[1]:Number(input.moveZ);cv[2]=typeof input.aimX==='number'?input.aimX:NaN;cv[3]=typeof input.aimZ==='number'?input.aimZ:NaN;controls.autoAim=input.autoAim;controls.attackHeld=input.attackHeld;controls.block=input.block;for(let ei=0;ei<EDGES.length;ei++){const key=EDGES[ei];controls[key]=!edgesConsumed&&pending[key];}
    advance(state, controls, numeric);
    edgesConsumed=true;for(let ei=0;ei<EDGES.length;ei++)pending[EDGES[ei]]=false;
  }
  return state;
}
// The slice must survive advance and the next controls/ownership lookups. Keep
// it in scratch, and finish hit-stop arithmetic before crossing those calls.
function prepareSubstep(state,numeric){
  const frozen=Math.min(numeric[3],Math.max(0,state.hitStop||0));
  state.hitStop=Math.max(0,(state.hitStop||0)-frozen);
  numeric[4]=numeric[3]-frozen;return !(numeric[4]<=.000001);
}

function snapshot(state) {
  const { entrySnapshot, events, effects, pendingInput, ...save } = state;
  return copy({ ...save, events: [], effects: [], entrySnapshot: null });
}

/** Active rooms recover from their entry. Rewards, choices, and completed results recover exactly. */
export function checkpoint(state) {
  if (!state || !state.player) return null;
  const active = ACTIVE_PHASES.includes(state.phase);
  return { schema: RULE_VERSION, savedAt: new Date().toISOString(), run: active && state.entrySnapshot ? copy(state.entrySnapshot) : snapshot(state) };
}

export function restoreRun(saved) {
  try {
    const record = value => value !== null && typeof value === 'object' && !Array.isArray(value); // 落盤物件必須是真正record，primitive或array不可進入可變字典與欄位consumer。
    const within = (value, min, max) => Number.isFinite(value) && value >= min && value <= max; // 計時／幾何採有限且有語意的界限，不讓極大有限值拖死同步步驟。
    const count = value => Number.isSafeInteger(value) && value >= 0; // 計數不可是負數、小數或精度已失真的整數。
    const arenaSpan = ARENA.max - ARENA.min, uidReserve = 86400 * 1000; // 每秒1000個ID遠高於30敵、出招冷卻、燃燒與彈幕的總生成率，替完整24小時續局保留安全整數餘量。
    if (!saved || saved.schema !== RULE_VERSION || !saved.run) return null;
    const state = copy(saved.run);
    if (state.schema !== RULE_VERSION || !SAVE_PHASES.includes(state.phase)) return null;
    if (!Number.isInteger(state.seed) || !Number.isInteger(state.rng) || !byId(ROUTES, state.route) || !byId(DIFFICULTIES, state.difficulty) || !byId(CHALLENGES, state.challenge)) return null;
    if (!within(state.seed, 1, 0xffffffff) || !within(state.rng, 0, 0xffffffff) || !byId(STARTING_TALENTS, state.startTalent)) return null; // createRun產生非零uint32種子與已知起始天賦，還原再玩配置前同樣驗證，避免合法run外殼仍攜帶不可重現的配置。
    const playerNumbers = ['x', 'z', 'angle', 'hp', 'maxHp', 'energy', 'maxEnergy', 'actionTime', 'invuln', 'charge', 'radius', 'blockAge', 'cooldown', 'dodgeX', 'dodgeZ', 'afterDodge', 'healCooldown', 'heldTime'];
    if (!state.player || !playerNumbers.every(key => Number.isFinite(state.player[key])) || ![state.time, state.serial, state.roomElapsed, state.roomHits, state.wave].every(Number.isFinite)) return null;
    if (!PLAYER_ACTIONS.includes(state.player.action) || state.player.radius !== ARENA.playerRadius || Math.abs(state.player.x) > 10 || Math.abs(state.player.z) > 10) return null;
    if (state.player.maxHp !== 120 || state.player.hp < 0 || state.player.hp > 120 || state.time < 0 || state.time > 86400) return null;
    if (!count(state.serial) || state.serial > Number.MAX_SAFE_INTEGER - uidReserve || !count(state.wave) || !count(state.roomHits)) return null; // serial允許0／1／2，不猜測既有敵人的ID下界；wave負值會令spawnPoints索引變負。
    if (state.hitStop !== undefined && !within(state.hitStop, 0, .045)) return null; // 舊檔可完全缺hitStop；唯一正式賦值是45ms，不能恢復成NaN或永凍。
    if (state.player.attack != null) { // 非空攻擊即使action是idle仍會在updatePlayer被消費，不能只驗light／charge狀態。
      const attack = state.player.attack, numbers = ['x', 'z', 'heading', 'range', 'width', 'damage', 'age', 'activeStart', 'activeEnd']; // 僅包含正式玩家槍刺實際讀寫的必要欄位。
      if (!record(attack) || attack.shape !== 'line' || !numbers.every(key => Number.isFinite(attack[key])) || typeof attack.charged !== 'boolean' || !Array.isArray(attack.hitIds) || attack.hitIds.some(id => typeof id !== 'string')) return null; // 避免age寫入primitive與hitIds.includes／push崩潰。
      if (Math.abs(attack.x) > 10 || Math.abs(attack.z) > 10 || !within(attack.range, 0, arenaSpan) || !within(attack.width, 0, arenaSpan) || attack.damage < 0 || !within(attack.age, 0, 1) || !within(attack.activeStart, 0, attack.activeEnd) || !within(attack.activeEnd, 0, 1)) return null; // 場內槍刺須在幾何與時窗寬界內；傷害只要求有限非負，不任意拒絕合法四天賦加成。
    } // 空攻擊沿用歷史null／缺欄位相容行為。
    if (!Array.isArray(state.talents) || state.talents.length > 4 || state.talents.some(id => !byId(TALENTS, id)) || new Set(state.talents).size !== state.talents.length) return null;
    const enemyNumbers = ['x', 'z', 'angle', 'hp', 'maxHp', 'radius', 'timer', 'stateDuration', 'phase', 'moveIndex', 'burn', 'burnTick', 'shieldBroken'];
    if (!Array.isArray(state.enemies) || state.enemies.length > 30 || state.enemies.some(e => !ENEMIES[e.type] || !enemyNumbers.every(key => Number.isFinite(e[key])) || !ENEMY_STATES.includes(e.state) || ![1, 2].includes(e.phase) || Math.abs(e.x) > 11 || Math.abs(e.z) > 11)) return null;
    if (state.enemies.some(enemy => typeof enemy.id !== 'string' || !enemy.id.length || enemy.radius !== ENEMIES[enemy.type].radius || !count(enemy.moveIndex) || (enemy.staggerCooldown !== undefined && !within(enemy.staggerCooldown, 0, 1.05)))) return null; // seek讀字串ID；半徑必須跟正式類型一致；舊檔可缺staggerCooldown但錯型與無限期硬直不可進算術。
    const attackNumbers = ['x', 'z', 'heading', 'range', 'width', 'angle', 'radius', 'innerRadius', 'damage', 'windup', 'recovery', 'activeTime']; // 前搖／落招會直接消費的必要攻擊數值。
    if (state.enemies.some(enemy => { // 狀態與攻擊資料必須一致，不能恢復成下一幀必崩的敵人。
      if (!COMMITTED_STATES.includes(enemy.state)) return false; // 非活動攻擊狀態保留既有相容行為。
      const attack = enemy.attack, spec = ENEMIES[enemy.type]; // 只驗證目前敵人實際可產生的攻擊來源與彈數。
      const sources = [enemy.type, ...(spec.moves || []).map(move => move.id)], projectileCounts = [spec.ranged ? 1 : 0, ...(spec.moves || []).map(move => move.projectiles || 0)]; // 沿用內容資料，不另複製招式表。
      return !attack || !ATTACK_SHAPES.includes(attack.shape) || !attackNumbers.every(key => Number.isFinite(attack[key])) // 空物件或壞幾何／計時一律走損壞降級。
        || ['range', 'width', 'angle', 'radius', 'windup', 'activeTime'].some(key => attack[key] <= 0) || ['innerRadius', 'damage', 'recovery'].some(key => attack[key] < 0) // 防止負尺寸、負傷害與無效活動窗口。
        || attack.innerRadius > attack.radius || !sources.includes(attack.source) || !projectileCounts.includes(attack.projectiles); // 外環與彈數也必須符合已定義攻擊契約。
    })) return null; // 保留main既有安全回營地、保留解鎖與偏好的恢復路徑。
    if (!state.room || ![...ROOMS, TUTORIAL_ROOM, BOSS_ROOM].some(r => r.id === state.room.id) || !Array.isArray(state.roomHistory) || !state.stats || !Number.isInteger(state.roomsCleared) || state.roomsCleared < 0 || state.roomsCleared > journeyPlan(state).rooms + journeyPlan(state).crowns) return null;
    if(state.challenge==='crown-pilgrimage'){
      const settled=state.phase==='reward'||state.phase==='route'||state.phase==='result'&&state.result?.won===true,index=state.roomsCleared-(settled?1:0),plan=journeyPlan(state);
      if(state.roomIndex!==index||index<0||index>=plan.rooms+plan.crowns)return null;
      if(index>=plan.rooms?state.room.id!==BOSS_ROOM.id:!plan.pools[Math.floor(index/4)].includes(state.room.id))return null;
      const visited=new Set();for(let i=0;i<state.roomHistory.length;i++){const id=state.roomHistory[i]?.id;if(i>=plan.rooms){if(id!==BOSS_ROOM.id)return null;}else{if(!plan.pools[Math.floor(i/4)].includes(id)||visited.has(id))return null;visited.add(id);}}
    }
    const statNumbers = ['damageDealt', 'damageTaken', 'parries', 'blocks', 'hits', 'attacks', 'dodges', 'kills', 'rooms', 'flawlessRooms', 'maxCommittedMelee'];
    if (!statNumbers.every(key => Number.isFinite(state.stats[key]) && state.stats[key] >= 0) || state.roomHistory.length !== state.roomsCleared || !state.stats.damageSources || !state.stats.damageByAction) return null;
    if (state.roomHistory.some(visit => !record(visit) || ![...ROOMS, BOSS_ROOM].some(room => room.id === visit.id)) || !record(state.stats.damageSources) || !record(state.stats.damageByAction)) return null; // reward確認會讀visit.id，受傷與槍刺會寫damage字典，truthy primitive不能冒充record。
    if (Object.values(state.stats.damageSources).some(n => !Number.isFinite(n) || n < 0) || Object.values(state.stats.damageByAction).some(n => !Number.isFinite(n) || n < 0)) return null;
    if (!Array.isArray(state.routeOptions) || !Array.isArray(state.rewardOptions) || !Array.isArray(state.stories) || !Array.isArray(state.projectiles)) return null;
    if (state.stories.some(choice => !record(choice) || !STORIES.some(story => story.id === choice.storyId && story.choices.some(option => option.id === choice.choiceId)))) return null; // boss自然死亡結算會find故事欄位，陣列中的null不可留到finishRun才崩潰。
    if (state.story != null && (!record(state.story) || !STORIES.some(story => story.id === state.story.id) || !Array.isArray(state.story.choices) || state.story.choices.some(choice => !record(choice) || !STORIES.find(story => story.id === state.story.id).choices.some(option => option.id === choice.id)))) return null; // route畫面會直接map choices，保存故事ID與選項契約但不覆寫歷史文字。
    if (state.routeOptions.some(r => ![...ROOMS, BOSS_ROOM].some(room => room.id === r.roomId) || !ROUTE_RISKS.includes(r.risk))) return null;
    if (state.rewardOptions.some(r => r.id === 'restore' ? r.kind !== 'heal' || ![32, 45].includes(r.amount) : !byId(TALENTS, r.id) || r.kind !== 'talent')) return null; // 休憩只接受既有32／45回復量，種類損壞不可造成NaN或漏發天賦。
    if (state.rewardOptions.some(r => r.healAmount !== undefined && (r.kind !== 'talent' || ![12, 18].includes(r.healAmount)))) return null;
    if (state.projectiles.some(p => ![p.x, p.z, p.angle, p.speed, p.life, p.damage].every(Number.isFinite))) return null;
    if (state.phase === 'result' && (!state.result || typeof state.result.won !== 'boolean')) return null;
    if (state.phase === 'tutorial' && (!state.tutorial || !Number.isInteger(state.tutorial.step) || state.tutorial.step < 0 || state.tutorial.step > 5)) return null;
    state.room = copy([...ROOMS, TUTORIAL_ROOM, BOSS_ROOM].find(r => r.id === state.room.id));
    if(state.challenge==='crown-pilgrimage'&&state.room.id!=='crown-arena'){
      const o=state.objective,spec=OBJECTIVES[state.roomIndex];
      if(!spec||!record(o)||o.kind!==spec.kind||o.shape!==(spec.shape||null)||!count(o.completed)||!Array.isArray(o.targets)||o.targets.length!==(spec.kind==='beacons'||spec.kind==='seals'?2:0)||o.completed!==o.targets.filter(t=>t.done).length||!HAZARD_PHASES.includes(o.phase)||!within(o.timer,0,3)||!count(o.cycles)||typeof o.mastered!=='boolean'||o.chargeRequired!==(spec.chargeRequired||0))return null;
      if(o.targets.some((t,i)=>!record(t)||t.id!==`objective-${i}`||t.x!==(i?6.8:-6.8)||t.z!==(i?-5:4.8)||typeof t.done!=='boolean'||!within(t.progress,0,spec.chargeRequired||0)||!within(t.hp,0,spec.hp||0)||spec.kind==='seals'&&t.done!==(t.hp===0)||spec.kind==='beacons'&&t.done!==(t.progress===spec.chargeRequired)))return null;
      if(!spec.shape&&o.attack!==null)return null;
      if(spec.shape&&(!record(o.attack)||o.attack.shape!==spec.shape||!['x','z','heading','radius','innerRadius','range','width','damage','windup','recovery','activeTime'].every(k=>within(o.attack[k],0,30)||((k==='x'||k==='z'||k==='heading')&&within(o.attack[k],-30,30)))||o.attack.source!=='training-hazard'||o.attack.damage!==15||o.attack.windup!==(spec.shape==='line'?1.4:2.4)||o.attack.recovery!==2||o.attack.activeTime!==.18||o.attack.innerRadius!==3.1||o.attack.width!==1.2||o.attack.range!==18))return null;
      for(const t of o.targets)if(o.kind==='seals'&&!t.done)state.room.obstacles.push({x:t.x,z:t.z,w:1.3,d:1.3,sealId:t.id});
    }else state.objective=null;
    state.room.revision=0;
    state.settings ||= {}; state.events = []; state.effects = []; state.projectiles ||= []; state.pendingWaves ||= [];
    if(state.waveArrival!=null&&(!Number.isFinite(state.waveArrival)||state.waveArrival<0||state.waveArrival>1))return null;
    if (state.pendingWaves.some(wave => !Array.isArray(wave) || wave.some(type => !ENEMIES[type]))) return null;
    const plan = journeyPlan(state);
    if (state.phase === 'reward' && (state.roomsCleared < 1 || state.roomsCleared >= plan.rooms + plan.crowns || !state.rewardOptions.length || !state.rewardOptions.some(o => o.id === 'restore' && o.kind === 'heal'))) return null;
    if (state.phase === 'route') {
      if (state.roomsCleared < 1 || state.roomsCleared >= plan.rooms + plan.crowns || !state.routeOptions.length) return null;
      if (state.roomsCleared >= plan.rooms && state.routeOptions.some(o => o.roomId !== BOSS_ROOM.id)) return null;
      if (state.roomsCleared < plan.rooms && state.routeOptions.some(o => o.roomId === BOSS_ROOM.id || state.roomHistory.some(v => v.id === o.roomId))) return null;
      if(state.challenge==='crown-pilgrimage'&&state.roomsCleared<plan.rooms&&state.routeOptions.some(o=>!roomPool(state).some(r=>r.id===o.roomId)))return null;
    }
    state.rewardChoices = state.rewardOptions || []; state.routeChoices = state.routeOptions || [];
    if(!Object.hasOwn(state,'waveArrival'))state.waveArrival=null;
    ownTypedNumericFields(state,RUN_NUMERIC);ownTypedNumericFields(state.player,PLAYER_NUMERIC);ownTypedNumericFields(state.stats,STATS_NUMERIC);if(state.tutorial)ownTypedNumericFields(state.tutorial,TUTORIAL_NUMERIC);if(state.objective){ownTypedNumericFields(state.objective,OBJECTIVE_NUMERIC);for(const target of state.objective.targets)ownTypedNumericFields(target,TARGET_NUMERIC);}
    if(state.player.attack)ownTypedNumericFields(state.player.attack,ATTACK_NUMERIC);
    if(state.objective?.attack)ownTypedNumericFields(state.objective.attack,ATTACK_NUMERIC);
    for(let i=0;i<state.enemies.length;i++){const enemy=state.enemies[i];ownTypedNumericFields(enemy,ENEMY_NUMERIC);if(enemy.attack)ownTypedNumericFields(enemy.attack,ATTACK_NUMERIC);}
    state.paused = false; warmNavigation(state.room);scratch(state);refreshStats(state); state.entrySnapshot = snapshot(state);
    return state;
  } catch { return null; }
}

export { ROOMS, TALENTS, STARTING_TALENTS, ROUTES, CHALLENGES, DIFFICULTIES, STORIES, ENEMIES };

// Direct rules consumers also need the countdown movement path tiered before
// their first live steps. Keep all simulation work in one disposable expedition.
function warmRulesCountdown(){
  const run=createRun({seed:72});
  try{
    warmRulesCombatShapes(run.player);
    run.enemies.length=0;
    if(!run.pendingWaves.length)run.pendingWaves.push(['soldier']);
    // The entrance has circles; a disposable box covers the other collider arm.
    run.room.obstacles.push({x:0,z:0,w:2,d:2});run.room.revision++;
    for(let i=0;i<2000;i++){
      const position=i%4;
      // Circle hit, box hit, and misses that visit both collider branches.
      run.player.x=position===0?-3.9:position===1?.1:0;
      run.player.z=position===0?-2:position===1?.2:6.8;
      run.waveArrival=1;
      step(run,EMPTY_INPUT,.02);
      run.events.length=0;
    }
  }finally{releaseRun(run);}
}
// Use disposable typed owners so the same shape dispatch and numeric kernels
// tier before live combat. No gameplay, random source or persistence is involved.
function warmRulesCombatShapes(player){
  const attack={shape:'cone',x:0,z:0,heading:0,range:4,width:.8,angle:1.2};
  const a=ownTypedNumericFields(attack,ATTACK_NUMERIC),t=numericStorage(player);
  for(let i=0;i<1008;i++){
    const branch=i%12;
    a[2]=branch===9?Math.PI*2:0;
    a[4]=branch===10?0:.8;
    a[5]=branch===6?0:branch===7?NaN:1.2;
    t[10]=branch===8?0:.43;
    // Range miss, radius overlap, angular miss/hit, projected line bounds,
    // and both sides of the inclusive cone edge with the original arithmetic.
    t[0]=branch===2?3:branch===3?-3:branch===4?2*Math.sin(.6+Math.asin(.43/2)):branch===5?2*Math.sin(.6+Math.asin(.43/2)+1e-10):0;
    t[1]=branch===0?6:branch===1?.2:branch===4?2*Math.cos(.6+Math.asin(.43/2)):branch===5?2*Math.cos(.6+Math.asin(.43/2)+1e-10):branch===11?-2:2;
    attack.shape='cone';shapeHits(attack,player);
    attack.shape='line';shapeHits(attack,player);
    // Valid cone hits return early for radius overlap. Exercise the clamp
    // directly as well, without changing that gameplay short circuit.
    shapeWork[0]=branch===1?2:.43;shapeWork[3]=1;
    prepareConeRadius(shapeWork);
  }
}

warmRulesCountdown();

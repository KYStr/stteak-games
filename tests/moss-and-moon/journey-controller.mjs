const readDecision=({strategy,lastWalk,lastNode})=>{const d=window.mossDiagnostics({summary:true}),c=d.campaign,pos=d.world.position;d.firstTaskMs=window.__journeyOnboarding?.firstTaskMs??null;d.browserInputAt=window.__journeyOnboarding?.lastInputAt??null;let selector=null,kind=null,node=null;
if(c.status==='stage-result')selector='[data-campaign-next]';else if(c.status!=='playing')return {d};else if(d.paused||d.panel) return {d,resume:true};else{
const distance=n=>Math.hypot(n.x-pos[0],n.z-pos[2]);const near=c.taskNodes.filter(n=>!n.done).sort((a,b)=>distance(a)-distance(b));
const urgent=c.hazards.filter(h=>h.attached||Math.hypot(h.x-c.taskNodes[h.node].x,h.z-c.taskNodes[h.node].z)<1.65).sort((a,b)=>Number(b.attached)-Number(a.attached)||distance(c.taskNodes[a.node])-distance(c.taskNodes[b.node]));
let h=urgent[0];node=c.carried?c.carried%4:h&&(c.integrity<95||!near.length)?h.node:near[0]?.id??h?.node;

if(node!==undefined){const n=c.taskNodes[node],on=c.hazards.filter(h=>h.node===node),close=on.some(h=>Math.hypot(h.x-n.x,h.z-n.z)<1.7),attached=on.some(h=>h.attached);
if(distance(n)>1.6){if(node!==lastNode||c.activeMs-lastWalk>2500){kind='walk';selector='[data-task-walk="'+node+'"]';}}
else{kind=c.carried&&node===c.carried%4?'auto':close?'water':!n.done?'auto':null;if(kind)selector='[data-task-action="'+kind+'"][data-node="'+node+'"]';}}
}if(!selector)return {d};const el=document.querySelector(selector),rect=el?.getBoundingClientRect();if(!el||el.disabled||!rect.width||!rect.height)return {d,invalid:selector};const x=rect.x+rect.width/2,y=rect.y+rect.height/2;return {d,selector,kind,node,x,y,hit:document.elementFromPoint(x,y)?.closest('button')===el};};
export async function observeCompetent(page, {lastWalk, lastNode}) {
 return page.evaluate(readDecision, {strategy:'nearest-water',lastWalk,lastNode});
}
export async function dispatchDecision(page, next) {
 if (!next.selector) return false;
 if (next.invalid || !next.hit) throw new Error('Blocked control: '+next.selector);
 await page.mouse.click(next.x,next.y);
 return true;
}

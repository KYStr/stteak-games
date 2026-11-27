// Deterministic supplement only. Compare complete rules campaigns with the
// requested handoff revision; this supplies no live/browser pacing credit.
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const execute=promisify(execFile);
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as current from '../../public/games/hollow-crown/rules.js';
import {VisibleController,publicView} from './visible-controller.js';
import {artifactDir,artifact,root} from './test-config.mjs';
const revision=process.env.HOLLOW_EQUIVALENCE_BASE||'ffb4c98',temporary=await mkdtemp(join(tmpdir(),'hollow-rules-equivalence-'));
const report={revision,mode:'deterministic rules equivalence; no live evidence',cases:[],passed:false};
await mkdir(artifactDir,{recursive:true});
try{
 await writeFile(join(temporary,'package.json'),'{"type":"module"}');
 const names=(await execute('git',['ls-tree','-r','--name-only',revision,'public/games/hollow-crown'],{cwd:root,encoding:'utf8'})).stdout.trim().split('\n').filter(name=>/^public\/games\/hollow-crown\/[^/]+\.js$/.test(name));
 for(const name of names)await writeFile(join(temporary,name.split('/').at(-1)),(await execute('git',['show',`${revision}:${name}`],{cwd:root,encoding:'buffer'})).stdout);
 const baseline=await import(pathToFileURL(join(temporary,'rules.js')));
 const Controller=new Function('findPath','lineClear','shapeHits','blocked','return ('+VisibleController.toString()+')')(baseline.findPath,baseline.lineClear,baseline.shapeHits,baseline.blocked);
 const starts={mobility:'fleet-ash',counter:'wide-oath',burn:'kindling'};
 function menus(rules,s,strategy){
  if(s.phase==='reward'){
   const school=s.rewardOptions.find(t=>t.school===strategy),replace=s.talents.find(id=>id!==s.startTalent&&rules.TALENTS.find(t=>t.id===id).school!==strategy);
   if(s.player.hp<75||!school||s.talents.length===4&&!replace)rules.chooseReward(s,'restore');else rules.chooseReward(s,school.id,replace);
  }
  if(s.phase==='route'){if(s.story)rules.chooseStory(s,s.story.choices[0].id);rules.enterRoom(s,s.routeOptions[0].roomId,s.routeOptions[0].risk);}
 }
 for(const difficulty of ['pilgrim','standard'])for(const seed of [72,4837,271828])for(const strategy of Object.keys(starts)){
  const options={seed,difficulty,startTalent:starts[strategy],challenge:'crown-pilgrimage'},a=baseline.createRun(options),b=current.createRun(options),oldBot=new Controller(strategy),bot=new VisibleController(strategy);let controls={},previous={},comparisons=0,tick=0;
  for(;tick<180000&&a.phase!=='result';tick++){
   menus(baseline,a,strategy);menus(current,b,strategy);
   if(tick%10===0){previous=oldBot.decide(publicView(a));controls=bot.decide(publicView(b));assert.deepEqual(controls,previous,`input ${difficulty}/${seed}/${strategy}/${tick}`);}
   const edge=c=>({...c,attackPressed:tick%10===0&&c.attackPressed,attackReleased:tick%10===0&&c.attackReleased,dodge:tick%10===0&&c.dodge});
   baseline.step(a,edge(previous),.02);current.step(b,edge(controls),.02);a.events.length=0;b.events.length=0;
   if(tick%1000===0){assert.deepEqual(structuredClone(b),structuredClone(a),`state ${difficulty}/${seed}/${strategy}/${tick}`);comparisons++;}
  }
  assert.deepEqual(structuredClone(b),structuredClone(a));assert.equal(b.phase,'result');
  const record={difficulty,seed,strategy,ticks:tick,comparisons:comparisons+1,rooms:b.roomHistory.length,won:b.result.won,hp:b.player.hp};report.cases.push(record);console.log(JSON.stringify(record));
 }
 report.passed=true;
}catch(error){report.failure=error.stack;process.exitCode=1;console.error(error);}
finally{await writeFile(artifact('equivalence.json'),JSON.stringify(report,null,2));await rm(temporary,{recursive:true,force:true});}

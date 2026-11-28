import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {startupClockInjection} from '../../hollow-crown/startup-clock-injection.mjs';
import {startTutorial,stepFromClock,releaseRun} from '../../../public/games/hollow-crown/rules.js';
import {ownTypedNumericFields,numericStorage} from '../../../public/games/hollow-crown/numeric-fields.js';
import {RenderBudget} from '../../../public/games/hollow-crown/render-budget.js';
import {NumericRing} from '../../../public/games/hollow-crown/ring-buffer.js';
const main=readFileSync(new URL('../../../public/games/hollow-crown/main.js',import.meta.url),'utf8');
const clocks=readFileSync(new URL('../../../public/games/hollow-crown/performance-clock.js',import.meta.url),'utf8').replaceAll('export function','function');
const controlsSource=readFileSync(new URL('../../../public/games/hollow-crown/input.js',import.meta.url),'utf8').replace(/^import .*;\n/,'').replace('export class Controls','class Controls');
const candidate=readFileSync(new URL('../../hollow-crown/startup-clock-candidate.js',import.meta.url),'utf8');
const frameSource=main.slice(main.indexOf('function tick(now)'),main.indexOf('function dispatchEventCue'));
for(const iterations of [8192,32768])for(const hudCycle of [false,true])for(const warmTick of [false,true])for(const fail of [false,true])test('diagnostic startup candidate restores live owners and full timing histories'+(fail?' after render failure':'')+' iterations='+iterations+' hudCycle='+hudCycle+' warmTick='+warmTick,()=>{
 const originalRun={phase:'camp'},originalControls={},frameClock=new Float64Array([12.345,-0,0,0,0,0,0,0,0,0,0]),timing={updates:new NumericRing(9),frames:new NumericRing(9)};
 for(let i=0;i<17;i++){timing.updates.push(i/7);timing.frames.push(i/13);}
 const clockBefore=Buffer.from(frameClock.buffer).toString('hex'),rings=structuredClone(timing),profile={settings:{autoAim:true}},camp={phase:'camp',settings:profile.settings};
 const budget=new RenderBudget();for(let i=0;i<257;i++)budget.record(30+i/137);
 const budgetBefore=Object.fromEntries(['slots','samples','ordered','work'].map(key=>[key,budget[key].slice()]));
 let scheduled=0,cancelled=0;let ticks=0,reads=0,presents=0,resets=0,flushes=0,hudUpdates=0,lastDelta,fixture;
 const {candidate:measuredCandidate,source:delivered}=startupClockInjection(main,candidate,{iterations,hudCycle,warmTick});
 assert.ok(delivered.includes(measuredCandidate+'\n  controls=new Controls('));
 const context={renderUnavailable:false,requestAnimationFrame(){return ++scheduled;},cancelAnimationFrame(){cancelled++;},run:originalRun,controls:originalControls,overlay:'camp',paused:true,lastPhase:'camp',disposed:false,frameClock,frameClockBits:new Uint16Array(frameClock.buffer),timing,profile,camp,document:{hidden:false},toastUntil:Infinity,toastNode:{hidden:true},performance:{now(){return 1234.56789+(reads++%2)*11.111020000000053;}},
  startTutorial(){fixture=startTutorial();return fixture;},releaseRun,stepFromClock(state,input,clock,index){assert.equal(state,fixture);lastDelta=clock[index];stepFromClock(state,input,clock,index);},
  syncPhase(){assert.equal(fixture.phase,'tutorial');assert.equal(context.lastPhase,'tutorial');},dispatchEventCue(){assert.fail('Warmup dispatched an event');},updateHud(){hudUpdates++;},updateVisibility(){},
  view:{budget,recordFrame(clock,index){budget.record(clock,index);},render(state){assert.equal(state,fixture);ticks++;if(fail)throw Error('render failed');return null;},resetStartupPresentation(){resets++;}},warningCueUI:{flushMutations(){flushes++;},present(){presents++;}}};
 const node={addEventListener(){},classList:{remove(){}},querySelector(){return {style:{}};}};
 Object.assign(context,{ownTypedNumericFields,numericStorage,AbortController,$:()=>node,window:{addEventListener(){}},document:{hidden:false,getElementById:()=>node,querySelectorAll:()=>[]}});
 vm.createContext(context);vm.runInContext(controlsSource+clocks+frameSource,context);
 if(fail)assert.throws(()=>vm.runInContext(measuredCandidate,context),/render failed/);else vm.runInContext(measuredCandidate,context);
 assert.equal(context.run,originalRun);assert.equal(context.controls,originalControls);assert.equal(context.overlay,'camp');assert.equal(context.paused,true);assert.equal(context.lastPhase,'camp');
 assert.equal(Buffer.from(frameClock.buffer).toString('hex'),clockBefore);
 for(const key of ['updates','frames']){assert.deepEqual(timing[key].values,rings[key].values);assert.equal(timing[key].cursor,rings[key].cursor);assert.equal(timing[key].length,rings[key].length);}
 for(const key of ['slots','samples','ordered','work'])assert.deepEqual(budget[key],budgetBefore[key]);
 assert.deepEqual(profile,{settings:{autoAim:true}});assert.deepEqual(camp,{phase:'camp',settings:profile.settings});
 assert.equal(scheduled,warmTick?(fail?1:iterations):0);assert.equal(cancelled,scheduled);
 assert.equal(hudUpdates,fail?1:hudCycle?iterations/8:1);
 assert.equal(lastDelta,11.111020000000053/1000);assert.equal(ticks,fail?1:iterations);assert.equal(presents,fail?0:iterations);assert.equal(resets,1);assert.equal(flushes,fail?3:iterations+2);
});

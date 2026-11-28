import assert from 'node:assert/strict';

// Transform before insertion: the delivered module must exercise the candidate
// whose hash and options the probe reports.
export function startupClockInjection(main,candidate,{iterations=8192,hudCycle=false,warmTick=false}={}){
 assert.ok(Number.isInteger(iterations)&&iterations>=8192&&iterations<=65536);
 assert.ok(candidate.includes('i<8192'));
 candidate=candidate.replace('i<8192','i<'+iterations);
 if(hudCycle){
  assert.ok(candidate.includes('warningCueUI.flushMutations();tickFrame();'));
  candidate=candidate.replace('warningCueUI.flushMutations();tickFrame();','if(i%8===0)frameClock[1]=0;warningCueUI.flushMutations();tickFrame();');
 }
 if(warmTick){
  assert.ok(candidate.includes('tickFrame();'));
  candidate=candidate.replace('tickFrame();','try{tick(1245.67891);}finally{cancelAnimationFrame(frameClock[10]);}');
 }
 const marker='  controls=new Controls(';
 assert.equal(main.split(marker).length,2,'one startup installation point');
 return {candidate,source:main.replace(marker,candidate+'\n'+marker)};
}

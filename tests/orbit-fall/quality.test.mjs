import test from 'node:test';
import assert from 'node:assert/strict';
import {AdaptiveQuality, sanitizeSettings} from '../../public/games/orbit-fall/settings.js';

function driver(mode='auto'){
  const manager=new AdaptiveQuality(mode),changes=[];
  let now=0;
  function feed(count,interval,work=1){
    for(let i=0;i<count;i++){
      now+=interval;
      if(manager.sample(now,interval,work))changes.push({now,name:manager.level.name});
    }
  }
  return {manager,changes,feed};
}

test('automatic quality descends, holds under load and recovers one level at a time',()=>{
  const {manager,feed,changes}=driver();
  assert.equal(manager.level.name,'high');
  feed(600,32);
  assert.deepEqual(changes.map(x=>x.name),['mid','low']);
  feed(400,16);
  assert.equal(manager.level.name,'low');
  feed(800,16);
  assert.deepEqual(changes.map(x=>x.name),['mid','low','mid','high']);
  assert.ok(changes.slice(1).every((x,i)=>x.now-changes[i].now>=5000));
});

test('isolated stalls, boundary jitter and paused samples do not accumulate pressure',()=>{
  const {manager,feed,changes}=driver();
  feed(1,999);
  for(let i=0;i<20;i++){feed(10,21);feed(12,18)}
  assert.equal(changes.length,0);
  for(let i=0;i<10;i++){manager.reset();feed(25,32)}
  assert.equal(changes.length,0);
});

test('fixed levels ignore frame pressure and survive settings sanitation',()=>{
  for(const mode of ['high','mid','low']){
    const {manager,feed}=driver(sanitizeSettings({quality:mode}).quality);
    feed(400,40,30);feed(1200,16);
    assert.equal(manager.level.name,mode);
    manager.select('auto');
    assert.equal(manager.mode,'auto');
  }
});

test('sustained CPU submission pressure at vsync triggers adaptation without flapping',()=>{
  const {manager,feed,changes}=driver();
  feed(60,1000/60);
  feed(500,1000/60,4);
  assert.equal(manager.level.name,'low');
  feed(700,1000/60,2);
  assert.equal(changes.length,2);
  feed(1200,1000/60,1);
  assert.equal(manager.level.name,'high');
});

test('warm restart preserves quality during ordinary vsync submission noise',()=>{
  const {manager,feed,changes}=driver();
  for(let second=0;second<180;second++){
    if(second===90)manager.reset();
    feed(60,1000/60,second%3===0?3.3:2.6);
  }
  assert.equal(manager.level.name,'high');
  assert.equal(changes.length,0);
  feed(480,1000/60,6);
  assert.equal(manager.level.name,'low');
  manager.reset();
  feed(60,1000/60,1);
  assert.equal(manager.level.name,'low');
});

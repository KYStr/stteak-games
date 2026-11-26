import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceActorMixer} from '../../../public/games/hollow-crown/animation-clock.js';
import * as THREE from '../../../public/games/hollow-crown/vendor/three.core.js';

test('interned deltas preserve every scalar bit, collisions and one mixer call per presentation',()=>{
  const clock=new Float64Array(5),bits=new BigUint64Array(clock.buffer),received=new Float64Array(1),receivedBits=new BigUint64Array(received.buffer);
  let calls=0;const mixer={update(value){calls++;received[0]=value;assert.equal(receivedBits[0],bits[4]);}};
  const words=[0n,0x8000000000000000n,0x7ff0000000000000n,0xfff0000000000000n,0x7ff8000000000001n,0x3f916872b020c49bn];
  for(let i=0;i<20000;i++){bits[4]=i<words.length?words[i]:0x3f90000000000000n+BigInt((i*137)%1024);advanceActorMixer(mixer,clock);}
  assert.equal(calls,20000);
});

test('real mixer poses, time, loops and finished events match native update for changing fractional clocks',()=>{
  const make=()=>{const root=new THREE.Object3D(),mixer=new THREE.AnimationMixer(root),clip=new THREE.AnimationClip('motion',.37,[new THREE.NumberKeyframeTrack('.position[x]',[0,.17,.37],[0,3,-2])]),action=mixer.clipAction(clip),events=[];action.setLoop(THREE.LoopRepeat,3);action.clampWhenFinished=true;action.play();mixer.addEventListener('loop',e=>events.push(['loop',e.loopDelta]));mixer.addEventListener('finished',e=>events.push(['finished',e.direction]));return {root,mixer,action,events};};
  const a=make(),b=make(),clock=new Float64Array(5);
  for(let i=0;i<5000;i++){
    clock[4]=i%7===0?0:i%13===0?-.0037:i%2?.016666666666666666:.019123456789;
    if(i%47===0){a.mixer.timeScale=b.mixer.timeScale=i%94===0?.83:1.2;}
    if(i%179===0){a.action.reset().play();b.action.reset().play();}
    a.mixer.update(clock[4]);advanceActorMixer(b.mixer,clock);
    assert.equal(b.mixer.time,a.mixer.time);assert.equal(b.action.time,a.action.time);assert.equal(b.root.position.x,a.root.position.x);assert.deepEqual(b.events,a.events);
  }
});

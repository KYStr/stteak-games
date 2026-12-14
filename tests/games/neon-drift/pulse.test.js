import test from 'node:test';
import assert from 'node:assert/strict';
import {TRACKS,FIXED_DT,resolveTourTrack,recordedTourTrack} from '../../../games/neon-drift/src/content.js';
import {createRace,stepRace,resetCar} from '../../../games/neon-drift/src/physics.js';
import {createTour,tourSummary} from '../../../games/neon-drift/src/tour.js';
import {saveSession,loadSession} from '../../../games/neon-drift/src/session.js';

function crossing(mode,lateral,speed=20,slip=0){
  const track=resolveTourTrack('harbor',7);
  const race=createRace({track,seed:7,mode});
  Object.assign(race,{countdown:0,s:track.checkpoints[1]-.02,lateral,speed,yaw:slip});
  stepRace(race,{},FIXED_DT);
  assert.equal(race.checkpointCount,1);
  return race;
}
test('only an ordered on-pad crossing at speed grants a pulse, recovery cannot farm it',()=>{
  const pad=resolveTourTrack('harbor',7).pads[1];
  const r=crossing('time',pad);
  assert.equal(r.lastEvent.type,'boost');
  assert.ok(r.speed>28);
  assert.equal(crossing('time',0).lastEvent.type,'checkpoint');
  assert.equal(crossing('time',pad,8).lastEvent.type,'checkpoint');
  assert.equal(crossing('time',pad,47).speed,r.car.topSpeed);
  resetCar(r);
  r.s=r.track.checkpoints[1]-.02;r.lateral=pad;r.speed=20;r.wallCooldown=0;
  stepRace(r,{},FIXED_DT);
  assert.equal(r.checkpointCount,1);
  assert.ok(r.speed<21);
});
test('pulse drift bonus requires actual slip and must be banked',()=>{
  const pad=resolveTourTrack('harbor',7).pads[1];
  assert.equal(crossing('drift',pad).pendingScore,0);
  const r=crossing('drift',pad,20,.32);
  assert.equal(r.pendingScore,60);assert.equal(r.score,0);
  resetCar(r);assert.equal(r.pendingScore,0);assert.equal(r.score,0);
});
test('layout identity round-trips without seed, gates stay ordered on both directions',()=>{
  for(const {id} of TRACKS){
    const base=resolveTourTrack(id,0);
    assert.notEqual(base.length,resolveTourTrack(id,7).length);
    assert.notDeepEqual(base.pads,resolveTourTrack(id,7).pads);
    for(let seed=0;seed<32;seed++){
      const t=resolveTourTrack(id,seed);
      assert.equal(recordedTourTrack(id,t.layoutId),t);
      for(let i=1;i<=7;i++){
        assert.ok(t.checkpoints[i]>t.checkpoints[i-1]&&t.checkpoints[i]<t.length);
        assert.ok(Math.abs(t.pads[i])+t.padWidth/2<t.width/2-.9);
      }
    }
  }
  assert.equal(recordedTourTrack('harbor','skyway:original:v2-0'),null);
});
test('legacy Tour retains v1 route, targets and session on reload',()=>{
  const tour={...createTour(7),version:1,status:'running'};
  const track=resolveTourTrack('harbor',7,1);
  const r=createRace({track,seed:7});
  r.countdown=0;r.elapsed=175;
  const storage={setItem(k,v){this[k]=v;},getItem(k){return this[k];}};
  assert.ok(saveSession(r,storage,tour));
  const old=loadSession(storage);
  assert.deepEqual(old.tour,tour);
  assert.equal(old.race.track,track);assert.equal(track.pads,undefined);
  assert.equal(track.medals.drift[2],600);
  assert.match(tourSummary(tour).signature,/harbor:mirrored:v1/);
  stepRace(old.race);assert.equal(old.race.finished,false);
});
test('Tour limits include recovery penalties and leave single-event time trials unchanged',()=>{
  for(const {id} of TRACKS){
    const track=resolveTourTrack(id,7),r=createRace({track,trackId:id});
    r.countdown=0;r.elapsed=track.timeLimit-1;resetCar(r);stepRace(r);
    assert.equal(r.result.success,false);assert.equal(r.penalty,2);
    const single=createRace({trackId:id});
    single.countdown=0;single.elapsed=track.timeLimit+1;stepRace(single);
    assert.equal(single.finished,false);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {TRACKS,PHYSICS_VERSION,TRACK_VERSION,resolveTourTrack,sampleTrack} from '../../../games/neon-drift/src/content.js';
import {getGhostPose,getGhostPoseFrom,getGhostNumericView,GHOST_VALUE as G} from '../../../games/neon-drift/src/physics.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
test('public ghost pose stays stable through original/mirrored interpolation and lap seam',()=>{
  for(const track of [TRACKS[0],resolveTourTrack('harbor',7)]){
    const ghost={schemaVersion:1,physicsVersion:PHYSICS_VERSION,trackVersion:TRACK_VERSION,trackId:'harbor',layoutId:track.layoutId||'harbor:original:v1',seed:1337,carId:'viper',time:2,samples:[[0,track.length-10,2,3,20],[2,10,-2,-3,30]]};
    const times=Float64Array.of(0),pose=getGhostPoseFrom(ghost,times,0),view=getGhostNumericView(pose);assert.ok(view instanceof Float64Array);
    for(const time of [0,.5,1,1.5,2]){
      times[0]=time;assert.equal(getGhostPoseFrom(ghost,times,0),pose);assert.equal(getGhostPose(ghost,time),pose);assert.equal(getGhostNumericView(pose),view);
      const s=track.length-10+10*time,lateral=2-2*time,yaw=3+Math.atan2(Math.sin(-6),Math.cos(-6))*time/2,p=sampleTrack(track,s);
      near(pose.x,p.x+Math.cos(p.heading)*lateral);near(pose.z,p.z-Math.sin(p.heading)*lateral);near(pose.y,p.y);near(pose.heading,p.heading+yaw);near(pose.pitch,Math.atan(p.slope));near(pose.speed,20+5*time);near(view[G.s],s);assert.equal(pose.carId,'viper');
      assert.deepEqual(JSON.parse(JSON.stringify(pose)),{carId:'viper',...Object.fromEntries(Object.entries(G).map(([k,i])=>[k,view[i]]))});
    }
    for(const invalid of [-1,2.01,NaN,Infinity,-Infinity,'1'])assert.equal(getGhostPose(ghost,invalid),null);
    assert.equal(getGhostPose({...ghost,physicsVersion:'old'},1),null);
    assert.notEqual(getGhostPose({...ghost,carId:'comet'},1),pose);
  }
});

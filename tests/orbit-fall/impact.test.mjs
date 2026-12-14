import test from 'node:test';
import assert from 'node:assert/strict';
import {initializePhysics,PhysicsRoom} from '../../public/games/orbit-fall/physics.js';

test('solver impulse identifies the colliding body and ignores intentional braking',async()=>{
 await initializePhysics();
 const room=new PhysicsRoom({type:'momentum',crateStart:[8,2,0]},null);
 const input={x:0,y:0,z:0,brake:true};
 try{
  room.player.setLinvel({x:4,y:0,z:0},true);
  room.refreshSnapshots(true);
  room.step(input);
  assert.ok(room.impactSpeed<.1);
  room.crate.setLinvel({x:4,y:0,z:0},true);
  room.refreshSnapshots(true);
  let contact=false;
  for(let i=0;i<15;i++){
   room.step(input);
   if(room.impactSpeed>.85){assert.equal(room.impactPosition,room.cratePositionData);contact=true;}
  }
  assert.ok(contact);
  input.brake=false;input.z=1;
  let peak=0;
  for(let i=0;i<90;i++){
   room.step(input);
   if(room.impactSpeed>peak){peak=room.impactSpeed;assert.equal(room.impactPosition,room.playerPositionData);}
  }
  assert.ok(peak>3);
 }finally{room.dispose();}
});

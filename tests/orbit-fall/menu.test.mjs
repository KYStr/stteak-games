import test from 'node:test';
import assert from 'node:assert/strict';
import {placeRuntimeMarkers} from '../../public/games/orbit-fall/marker-layout.js';
import {sanitizeRun} from '../../public/games/orbit-fall/storage.js';
import {createRun} from '../../public/games/orbit-fall/rules.js';
import {sanitizeSettings} from '../../public/games/orbit-fall/settings.js';

test('a filled follow band moves down without moving the HUD or anchor',()=>{
 const hud={fixed:true,x:640,y:140,width:1280,height:40};
 const label={anchorX:600,y:130,width:114,height:30,endpointX:598,endpointY:110};
 placeRuntimeMarkers([hud,label],1280,undefined,720);
 assert.equal(hud.x,640);
 assert.ok(label.y-label.height>=148);
 assert.ok(label.displaced&&!label.crowded);
 assert.deepEqual([label.endpointX,label.endpointY],[598,110]);
});
test('skip and successful dock survive story sanitation independently',()=>{
 const run=createRun('story',{seed:421});
 assert.deepEqual(run.tutorial,[]);
 for(const id of ['skipped','dock'])assert.deepEqual(sanitizeRun({...run,tutorial:[id,'other']}).tutorial,[id]);
});
test('muting retains both volume levels and rejects truthy strings',()=>{
 const raw={muted:true,music:.3,sfx:.6};
 const settings=sanitizeSettings(raw);
 assert.deepEqual([settings.muted,settings.music,settings.sfx],[true,.3,.6]);
 assert.ok(!sanitizeSettings({...raw,muted:'true'}).muted);
});

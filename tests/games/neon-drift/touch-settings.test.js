import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {SAVE_KEY,loadSave,saveSettings} from '../../../games/neon-drift/src/storage.js';

function memoryStorage(settings){
  const values=new Map(settings===undefined?[]:[[SAVE_KEY,JSON.stringify({schemaVersion:2,settings})]]);
  return {getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
}

for(const preference of [false,true,null,undefined])test(`touch preference ${preference} survives settings validation and reload`,()=>{
  const raw=preference===undefined?{}:{touchControls:preference};
  const storage=memoryStorage(raw),save=loadSave(storage);
  assert.equal(save.settings.touchControls,preference??null);
  assert.equal(save.settings.autoThrottle,true);
  const result=saveSettings(save,{volume:.4},storage);
  assert.equal(result.ok,true);
  assert.equal(result.save.settings.touchControls,preference??null);
  assert.equal(loadSave(storage).settings.touchControls,preference??null);
});

test('fresh saves use automatic touch selection and retain automatic throttle',()=>{
  const save=loadSave(memoryStorage());
  assert.equal(save.settings.touchControls,null);
  assert.equal(save.settings.autoThrottle,true);
});

// Execute the production settings function with DOM/device boundaries stubbed.
const main=readFileSync(new URL('../../../games/neon-drift/src/main.js',import.meta.url),'utf8');
const applySettings=main.slice(main.indexOf('function applySettings(){'),main.indexOf('\n',main.indexOf('function applySettings(){')));
for(const coarse of [false,true])for(const preference of [false,true,null,undefined])test(`applySettings respects saved ${preference} on ${coarse?'coarse':'fine'} pointer`,()=>{
  const settings=loadSave(memoryStorage(preference===undefined?{}:{touchControls:preference})).settings;
  const controls={hidden:null},input={setOptions(options){Object.assign(this,options);}};
  runInNewContext(`${applySettings}\napplySettings();`,{
    settings,input,phase:'running',motionPreference:{matches:false},
    matchMedia(query){assert.equal(query,'(pointer:coarse)');return {matches:coarse};},
    document:{body:{classList:{toggle(){}}}},
    $:selector=>{assert.equal(selector,'#touch-controls');return controls;},
    audio:{setOptions(){}},renderer:{setOptions(){}},
  });
  const expected=typeof preference==='boolean'?preference:coarse;
  assert.equal(input.touch,expected);
  assert.equal(controls.hidden,!expected);
  assert.equal(input.autoThrottle,true);
});

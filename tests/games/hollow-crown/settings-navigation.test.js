import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {SaveStore} from '../../../public/games/hollow-crown/storage.js';
const source=await readFile(new URL('../../../public/games/hollow-crown/main.js',import.meta.url),'utf8');

test('real settings change handler persists both explicit motion choices through load and OS changes',()=>{
 for(const value of [false,true]){
  const data=new Map(),store=new SaveStore({getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)});
  const handlers={},context={document:{documentElement:{dataset:{}}},profile:store.load(),NUMERIC_SETTINGS:['music','effects','practiceWindow'],sound:{update(){}},view:{setQuality(){}},persist(){assert.equal(store.save(context.profile),true);},$:()=>({addEventListener:(type,fn)=>handlers[type]=fn})};
  runInNewContext(source.slice(source.indexOf('function syncMotionPresentation(){'),source.indexOf('syncMotionPresentation();')) ,context);
  runInNewContext(source.slice(source.indexOf("$('overlay').addEventListener('change'"),source.indexOf("$('overlay').addEventListener('input'")),context);
  context.profile.settings.reducedMotion=!value;
  handlers.change({target:{dataset:{setting:'reducedMotion'},type:'checkbox',checked:value}});
  assert.equal(context.document.documentElement.dataset.reducedMotion,String(value));
  context.profile=store.load();assert.equal(context.profile.settings.reducedMotionExplicit,true);assert.equal(context.profile.settings.reducedMotion,value);
  context.motionPreference={matches:!value};context.document={querySelector(){throw Error('explicit choice must not track OS');}};
  runInNewContext(source.slice(source.indexOf('const onMotionChange='),source.indexOf("motionPreference.addEventListener"))+'onMotionChange();',context);
  assert.equal(context.profile.settings.reducedMotion,value);assert.equal(store.load().settings.reducedMotionExplicit,true);
 }
});

test('native checkbox input marks explicit and persists before its later change event',()=>{
 const handlers={},context={profile:{settings:{reducedMotion:false,reducedMotionExplicit:false}},VOLUME_SETTINGS:[],document:{documentElement:{dataset:{}}},sound:{update(){}},persist(){context.saved=structuredClone(context.profile);},$:()=>({addEventListener:(type,fn)=>handlers[type]=fn})};
 runInNewContext(source.slice(source.indexOf('function syncMotionPresentation(){'),source.indexOf('syncMotionPresentation();')),context);
 runInNewContext(source.slice(source.indexOf("$('overlay').addEventListener('input'"),source.indexOf("$('pause-button').onclick")),context);
 for(const checked of [true,false]){
  context.profile.settings.reducedMotionExplicit=false;
  handlers.input({target:{dataset:{setting:'reducedMotion'},checked}});
  assert.equal(context.profile.settings.reducedMotionExplicit,true);
  assert.equal(context.saved.settings.reducedMotionExplicit,true);
  assert.equal(context.saved.settings.reducedMotion,checked);
  assert.equal(context.document.documentElement.dataset.reducedMotion,String(checked));
 }
});

test('settings Escape returns to actual pause or camp origin; confirm return stays independent',()=>{
 for(const origin of ['pause','camp']){
  const handlers={},context={overlay:origin,run:origin==='pause'?{phase:'combat'}:null,returnTo:'stale',confirmReturn:'camp',renderUnavailable:false,paused:origin==='pause',SECONDARY_PANELS:['help','settings','progress'],GESTURE_ACTIONS:[],BACK_PANELS:['settings','help','progress'],sound:{unlock(){},cue(){}},pause(){},setOverlay(name){context.overlay=name;},$:()=>({addEventListener:(type,fn)=>handlers[type]=fn})};
  runInNewContext(source.slice(source.indexOf("$('overlay').addEventListener('click'"),source.indexOf("$('overlay').addEventListener('change'")),context);
  runInNewContext(source.slice(source.indexOf('function back(){'),source.indexOf('function syncMuteControl')),context);
  handlers.click({target:{closest:()=>({dataset:{action:'settings'}})}});assert.equal(context.overlay,'settings');assert.equal(context.returnTo,origin);
  context.back();assert.equal(context.overlay,origin);assert.equal(context.confirmReturn,'camp');
 }
});

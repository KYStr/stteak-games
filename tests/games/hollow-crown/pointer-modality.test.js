import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../../../public/games/hollow-crown/main.js',import.meta.url),'utf8');

test('coarse boot default yields to mouse/pen and touch restores controls in live play',()=>{
 for(const coarse of [false,true]){
  const nodes=new Map(),handlers={};let clears=0;
  const context={matchMedia(query){assert.equal(query,'(pointer: coarse)');return {matches:coarse};},window:{addEventListener(type,callback){handlers[type]=callback;}},document:{body:{dataset:{}}},run:{phase:'combat'},overlay:'',clearWarningCue(){clears++;},$(id){if(!nodes.has(id))nodes.set(id,{hidden:false});return nodes.get(id);}};
  const boot=source.match(/let touchActive=matchMedia\('\(pointer: coarse\)'\).matches;/)[0];
  const visibility=source.slice(source.indexOf('function updateVisibility()'),source.indexOf('// DOM writes'));
  const handler=source.slice(source.indexOf("window.addEventListener('pointerdown'"),source.indexOf("window.addEventListener('pointerdown'" )+source.slice(source.indexOf("window.addEventListener('pointerdown'")).indexOf('\n});')+4);
  runInNewContext(boot+visibility+handler+';updateVisibility();',context);
  assert.equal(nodes.get('touch-controls').hidden,!coarse);
  for(const pointerType of ['mouse','touch','pen','touch','mouse','touch']){
   handlers.pointerdown({pointerType});assert.equal(nodes.get('touch-controls').hidden,pointerType!=='touch');
   const previous=clears;handlers.pointerdown({pointerType});assert.equal(clears,previous,'same modality does not invalidate fresh warnings');
  }
  const previous=clears;handlers.pointerdown({pointerType:''});assert.equal(clears,previous,'unknown pointer leaves modality intact');
  context.overlay='pause';handlers.pointerdown({pointerType:'mouse'});handlers.pointerdown({pointerType:'touch'});assert.equal(nodes.get('touch-controls').hidden,true,'menus keep controls hidden');
  context.overlay='';runInNewContext('updateVisibility()',context);assert.equal(nodes.get('touch-controls').hidden,false);
  context.run.phase='result';handlers.pointerdown({pointerType:'pen'});handlers.pointerdown({pointerType:'touch'});assert.equal(nodes.get('touch-controls').hidden,true,'results keep controls hidden');
 }
});

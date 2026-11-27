import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';import vm from 'node:vm';
import {resumePrimary} from '../../hollow-crown/durable-report.mjs';
test('signal handlers persist actual interruption and completed checkpoints before cleanup',async()=>{
 const source=await readFile(new URL('../../hollow-crown/durable-report.mjs',import.meta.url),'utf8');
 const body=source.slice(source.indexOf('export function durableReport('),source.indexOf('export async function resumePrimary(')).replace('export function','function');
 for(const signal of ['SIGTERM','SIGINT']){
  const handlers=new Map(),writes=[],order=[];
  const context={artifactDir:'/fixture',artifact:name=>name,mkdirSync(){},writeFileSync(name,text){writes.push(JSON.parse(text));order.push('persist');},process:{prependOnceListener(signal,fn){handlers.set(signal,fn);}}};
  vm.runInNewContext(body,context);const report={stages:[{room:11,completed:true}],retention:{growth:.05}};context.durableReport(report,'report.json');
  handlers.get(signal)();order.push('cleanup');const stored=writes.at(-1);
  assert.equal(stored.signal,signal);assert.equal(stored.passed,false);assert.equal(stored.incomplete,true);assert.equal(stored.stages[0].room,11);assert.equal(stored.retention.growth,.05);assert.deepEqual(order,['persist','persist','cleanup']);
 }
});
test('primary resume requires exactly one matching UI control',async()=>{
 let clicks=0;for(const count of [0,2])await assert.rejects(resumePrimary({locator(selector){assert.equal(selector,'.primary[data-action="resume"]');return {count:async()=>count,click:async()=>{clicks++;}};}}),/exactly one/);
 await resumePrimary({locator(){return{count:async()=>1,click:async()=>{clicks++;}};}});assert.equal(clicks,1);
});

import {parse} from '../../games/aetherwake/node_modules/acorn/dist/acorn.mjs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

// Sampling cannot identify object types. Independently reject explicit JS
// containers, closures and string construction in numeric per-frame routines.
// HUD strings have a separate displayed-value/cadence cache; events may allocate.
export function allocationExpressions(node, result=[]) {
  if(!node||typeof node!=='object')return result;
  if(['NewExpression','ArrayExpression','ObjectExpression','TemplateLiteral','ArrowFunctionExpression','FunctionExpression','SpreadElement','ForOfStatement'].includes(node.type))result.push({type:node.type,line:node.loc?.start.line});
  if(node.type==='BinaryExpression'&&node.operator==='+'&&(typeof node.left.value==='string'||typeof node.right.value==='string'))result.push({type:'string-concatenation',line:node.loc?.start.line});
  if(node.type==='CallExpression'&&node.callee.type==='Identifier'&&node.callee.name==='String')result.push({type:'String',line:node.loc?.start.line});
  if(node.type==='CallExpression'&&node.callee.type==='MemberExpression'&&['map','filter','slice','flatMap','bind','matchMedia'].includes(node.callee.property.name))result.push({type:node.callee.property.name,line:node.loc?.start.line});
  for(const [key,value] of Object.entries(node))if(!['loc','start','end'].includes(key)){
    if(Array.isArray(value))for(const child of value)allocationExpressions(child,result);
    else if(value&&typeof value==='object')allocationExpressions(value,result);
  }
  return result;
}
export function auditCoursePrefix(fn,code) {
  const body=fn.body.body;
  const boundary=body.findIndex(n=>n.type==='IfStatement' && code.slice(n.test.start,n.test.end)==='this.courseVisual === visual');
  assert.ok(boundary>=0,'Course transition requires visual identity guard');
  assert.equal(body[boundary].consequent.type,'ReturnStatement');
  assert.deepEqual(allocationExpressions({type:'BlockStatement',body:body.slice(0,boundary+1)}),[],'Course steady prefix cannot allocate');
  return boundary;
}
export function auditEventTraversal(fn) {
  const index=fn.body.body.findIndex(n=>n.type==='ForStatement');
  assert.ok(index>=0,'Event drain uses indexed traversal');
  const traversal=fn.body.body[index];
  assert.deepEqual(allocationExpressions({type:'BlockStatement',body:[...fn.body.body.slice(0,index),traversal.init,traversal.test,traversal.update]}),[],'Empty event traversal cannot allocate');
}
const contracts={
  'scene.js':['AetherScene.sampleFrame','AetherScene.update','AetherScene.updateModels','AetherScene.updateCamera','AetherScene.updateWorldWinds','ForegroundOcclusion.blockers','NavigationLabelOcclusion.apply'],
  'simulation.js':['FlightSimulation._nearby','FlightSimulation._sampleSatisfied','FlightSimulation._score'],
  'wind-physics.js':['accumulateWinds'],
  'main.js':['drawMap'],
  'input.js':['FlightInput.read'],
  'timing.js':['TimingSamples.push'],
  'math.js':['length2','length3'],
  'audio.js':[],
};
export async function auditAllocationContract(){
  const report=[];
  for(const [file,names] of Object.entries(contracts)){
    const code=await readFile(new URL(`../../games/aetherwake/src/${file}`,import.meta.url),'utf8');
    const ast=parse(code,{ecmaVersion:'latest',sourceType:'module',locations:true});
    const candidates=[];
    for(const entry of ast.body){const node=entry.declaration||entry;
      if(node.type==='ClassDeclaration')for(const method of node.body.body)candidates.push({name:node.id.name+'.'+method.key.name,node:method.value});
      if(node.type==='FunctionDeclaration')candidates.push({name:node.id.name,node});
    }
    if(file==='audio.js') {
      const update=candidates.find(f=>f.name==='AudioEngine.update');
      const guardedAudioLines=[];
      const check=(node,musicGuard=false)=>{
        if(!node||typeof node!=='object')return;
        const guarded=musicGuard||node.type==='IfStatement'&&code.slice(node.test.start,node.test.end)==='this.nextNote<=now+.13';
        if(node.type==='CallExpression'&&node.callee.type==='MemberExpression'&&node.callee.property.name==='tone') {
          assert.ok(guarded,'Music voices require the beat scheduler guard');guardedAudioLines.push(node.loc.start.line);
        }
        for(const [key,value] of Object.entries(node))if(!['loc','start','end'].includes(key)){
          if(Array.isArray(value))for(const child of value)check(child,guarded);else if(value&&typeof value==='object')check(value,guarded);
        }
      };check(update.node.body);
      assert.ok(guardedAudioLines.length>0);
      report.push({file,name:update.name,line:update.node.loc.start.line,endLine:update.node.loc.end.line,guardedAudioLines});
      for(const name of ['AudioEngine.tone','AudioEngine.register','AudioEngine.play']) {
        const fn=candidates.find(f=>f.name===name);assert.ok(fn);
        report.push({file,name,line:fn.node.loc.start.line,endLine:fn.node.loc.end.line,discreteAudioOnly:true});
      }
    }
    if(file==='scene.js') {
      const course=candidates.find(f=>f.name==='AetherScene.updateCourse');
      const boundary=auditCoursePrefix(course.node,code);
      report.push({file,name:course.name,line:course.node.loc.start.line,endLine:course.node.body.body[boundary].loc.end.line,explicitAllocations:0});
      for(const name of ['AetherScene.updateLabels','positionLabel']) {
        const fn=candidates.find(f=>f.name===name);assert.ok(fn);
        const guardedAllocationLines=[];
        const check=(node,guards=[])=>{
          if(!node||typeof node!=='object')return;
          const next=node.type==='IfStatement'?[...guards,code.slice(node.test.start,node.test.end)]:guards;
          if(['NewExpression','ArrayExpression','ObjectExpression','ArrowFunctionExpression','FunctionExpression','SpreadElement','ForOfStatement'].includes(node.type))assert.fail(`${name} recurring container/iterator at ${node.loc.start.line}`);
          if(node.type==='TemplateLiteral'||node.type==='CallExpression'&&node.callee.name==='String'){
            assert.ok(next.some(test=>/textTick|textDistance|textLabel|textHeading|record.opacity/.test(test)),`${name} strings require cadence/value-change guards`);
            guardedAllocationLines.push(node.loc.start.line);
          }
          for(const [key,value] of Object.entries(node))if(!['loc','start','end'].includes(key)){
            if(Array.isArray(value))for(const child of value)check(child,next);else if(value&&typeof value==='object')check(value,next);
          }
        };check(fn.node.body);
        assert.ok(!allocationExpressions(fn.node.body).some(e=>e.type==='ForOfStatement'),`${name} cannot construct per-frame iterators`);
        report.push({file,name,line:fn.node.loc.start.line,endLine:fn.node.loc.end.line,cachedDisplayStrings:true,guardedAllocationLines});
      }
    }
    if(file==='main.js') {
      const events=candidates.find(f=>f.name==='handleEvents');
      auditEventTraversal(events.node);
      // Payloads inside an actual event are discrete work, not steady work.
      report.push({file,name:'handleEvents',line:events.node.loc.start.line,endLine:events.node.loc.end.line,eventOnlyContainers:true});
      const fn=candidates.find(f=>f.name==='updateHud');assert.ok(fn);
      const guardedAllocationLines=[];
      const tick=candidates.find(f=>f.name==='tick');
      const cadence=(node,guarded=false)=>{
        if(!node||typeof node!=='object')return;
        const next=guarded||node.type==='IfStatement'&&code.slice(node.test.start,node.test.end)==='uiClock > 0.1';
        if(node.type==='CallExpression'&&node.callee.name==='updateHud')assert.ok(next,'Per-frame HUD calls require the 10 Hz guard');
        for(const [key,value] of Object.entries(node))if(!['loc','start','end'].includes(key)){
          if(Array.isArray(value))for(const child of value)cadence(child,next);else if(value&&typeof value==='object')cadence(value,next);
        }
      };cadence(tick.node.body);
      const check=(node,guards=[])=>{
        if(!node||typeof node!=='object')return;
        const next=node.type==='IfStatement'?[...guards,code.slice(node.test.start,node.test.end)]:guards;
        if(node.type==='TemplateLiteral'||node.type==='CallExpression'&&node.callee.name==='String')guardedAllocationLines.push(node.loc.start.line);
        if(['NewExpression','ArrayExpression','ObjectExpression','ArrowFunctionExpression'].includes(node.type))assert.ok(next.some(test=>/hudCache.conditionHint|lastRoute/.test(test)),`HUD container at ${node.loc.start.line} must be a hint/route transition`);
        for(const [key,value] of Object.entries(node))if(!['loc','start','end'].includes(key)){
          if(Array.isArray(value))for(const child of value)check(child,next);else if(value&&typeof value==='object')check(value,next);
        }
      };check(fn.node.body);
      report.push({file,name:'updateHud',line:fn.node.loc.start.line,endLine:fn.node.loc.end.line,transitionOnlyContainers:true,guardedAllocationLines});
    }
    for(const name of names){const fn=candidates.find(f=>f.name===name);assert.ok(fn,`${file}:${name} exists`);
      const expressions=allocationExpressions(fn.node.body);
      assert.deepEqual(expressions,[],`${file}:${name} contains recurring explicit allocation expressions`);
      report.push({file,name,line:fn.node.loc.start.line,endLine:fn.node.loc.end.line,explicitAllocations:0});
    }
  }
  // A negative control proves the check detects the class of regressions it gates.
  assert.equal(allocationExpressions(parse('function f(){return [new Map(),{},`${1}`];}',{ecmaVersion:'latest',locations:true})).length,4);
  for(const source of ['for(const x of xs) use(x);','const x={frame:1};','const x=`frame ${1}`;'])
    assert.ok(allocationExpressions(parse(source,{ecmaVersion:'latest'})).length>0);
  const courseControl='function course(){let visual=null;if(this.courseVisual === visual)return;const transition={points:[]};}';
  const eventControl='function events(){const events=drain();for(let i=0;i<events.length;i++){audio.play({type:events[i].type});}}';
  const fixture=source=>parse(source,{ecmaVersion:'latest',locations:true}).body[0];
  auditCoursePrefix(fixture(courseControl),courseControl);
  auditEventTraversal(fixture(eventControl));
  auditEventTraversal(fixture(eventControl.replace('audio.play({type:events[i].type});','for(const note of events[i].notes)audio.play({note});')));
  for(const expression of ['const frame={};','const frame=`frame ${1}`;','for(const frame of frames)consume(frame);']) {
    const mutant=courseControl.replace('let visual=null;',expression+'let visual=null;');
    assert.throws(()=>auditCoursePrefix(fixture(mutant),mutant));
  }
  assert.throws(()=>auditEventTraversal(fixture(eventControl.replace('for(let i=0;i<events.length;i++)','for(const e of events)'))));
  assert.throws(()=>auditEventTraversal(fixture(eventControl.replace('const events=drain();','const events=drain();const perFrame={};'))));
  return report;
}

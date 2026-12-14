import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {buildSync} from '../../../games/neon-drift/node_modules/esbuild/lib/main.js';
import {auditAllocations} from '../../neon-drift/allocation-gate.mjs';

const root=fileURLToPath(new URL('../../../',import.meta.url));
const {outputFiles}=buildSync({absWorkingDir:root,entryPoints:['games/neon-drift/src/main.js'],bundle:true,
  format:'esm',target:'es2022',minify:true,legalComments:'eof',outfile:'public/games/neon-drift/game.js',sourcemap:'external',write:false});
const map=JSON.parse(outputFiles.find(f=>f.path.endsWith('.map')).text);
const generated=outputFiles.find(f=>f.path.endsWith('.js')).text;
const registry=JSON.parse(readFileSync(root+'tests/neon-drift/allocation-registry.json','utf8'));
const frame=line=>({location:{file:'../../../games/neon-drift/src/physics.js',line}});
function audit(change){
  const r=structuredClone(registry);
  const sample={category:'continuous',bytes:1_179_852,ancestry:[frame(225)]};
  change(r,sample);
  const windows=[1,2,3,4].map(index=>({index,activeSeconds:30,sites:[sample],otherSites:[]}));
  return auditAllocations(r,generated,map,windows);
}

test('allocation gate requires complete unique stack reviews and zero recurring constructions',()=>{
  assert.deepEqual(audit(()=>{}).failures,[]);
  assert.match(audit(r=>r.traces.asm.resolved.pop()).failures.join(),/Unclassified/);
  assert.match(audit(r=>r.traces.v8.resolved[1]=r.traces.v8.resolved[0]).failures.join(),/duplicate/);
  assert.match(audit(r=>r.recurringConstructions++).failures.join(),/Recurring/);
  assert.match(audit((r,s)=>{s.ancestry=[frame(999)];s.bytes=1;}).failures.join(),/Unclassified/);
});

test('guarded checkpoint samples need a caller and remain inside the frozen allocation budget',()=>{
  assert.match(audit((r,s)=>s.ancestry=[frame(126)]).failures.join(),/Unclassified/);
  for(const caller of [108,144]){
    const result=audit((r,s)=>{s.ancestry=[frame(caller),frame(126)];s.bytes++;});
    assert.equal(result.checks[0].eventBytes,1_179_853);
    assert.equal(result.checks[0].unclassified.length,0);
    assert.match(result.failures.join(),/regression/);
  }
  assert.match(audit(r=>{r.ceilingBytes++;r.captures[0]++;}).failures.join(),/frozen/);
});
